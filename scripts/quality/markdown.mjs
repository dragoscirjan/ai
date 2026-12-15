import { execFileSync } from "node:child_process";
import { lstat, readFile, realpath, writeFile } from "node:fs/promises";
import { isDeepStrictEqual, TextDecoder } from "node:util";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lint } from "markdownlint/promise";
import * as prettier from "prettier";
import { remark } from "remark";
import frontmatter from "remark-frontmatter";
import gfm from "remark-gfm";
import inlineLinks from "remark-inline-links";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const parser = remark().use(frontmatter, ["yaml", "toml"]).use(gfm);
const printer = parser().use(inlineLinks).data("settings", {
  bullet: "-",
  emphasis: "*",
  strong: "*",
  fences: true,
  listItemIndent: "one",
  resourceLink: true,
});

function visit(node, callback) {
  callback(node);
  for (const child of node.children ?? []) visit(child, callback);
}

function contentTree(source) {
  const tree = printer.runSync(parser.parse(source));
  visit(tree, (node) => {
    delete node.position;
    delete node.spread;
    if (node.type === "text") node.value = node.value.replace(/\s+/gu, " ");
  });
  return tree;
}

export function isSourceMarkdown(path) {
  return (
    path.endsWith(".md") && (!path.includes("/") || /^\.agents\/skills\/[^/]+\/[^/]+\//u.test(path))
  );
}

export function trackedMarkdown(root = ROOT) {
  return execFileSync("git", ["ls-files", "-z", "--", "*.md"], {
    cwd: root,
    encoding: "utf8",
  })
    .split("\0")
    .filter((path) => path && isSourceMarkdown(path))
    .sort();
}

export async function formatMarkdown(source, filename = join(ROOT, "example.md")) {
  const tree = parser.parse(source);
  const references = new Set();
  const definitions = [];
  visit(tree, (node) => {
    if (node.type === "linkReference" || node.type === "imageReference") {
      references.add(node.identifier);
    } else if (node.type === "definition") {
      definitions.push(node);
    }
  });
  if (new Set(definitions.map((node) => node.identifier)).size !== definitions.length) {
    throw new Error(
      "Duplicate link definitions need review; refusing to discard source information",
    );
  }
  if (definitions.some((node) => !references.has(node.identifier))) {
    throw new Error("Unused link definitions need review; refusing to discard source information");
  }
  const rendered = printer.stringify(printer.runSync(tree));
  const config = (await prettier.resolveConfig(filename)) ?? {};
  const formatted = await prettier.format(rendered, {
    ...config,
    filepath: filename,
    parser: "markdown",
    embeddedLanguageFormatting: "off",
    proseWrap: "preserve",
  });
  if (!isDeepStrictEqual(contentTree(source), contentTree(formatted))) {
    throw new Error("Formatting would change Markdown content, frontmatter, or code examples");
  }
  return source.startsWith("\uFEFF") ? `\uFEFF${formatted}` : formatted;
}

export async function markdownSources(root = ROOT) {
  const base = await realpath(root);
  const files = [];
  for (const path of trackedMarkdown(base)) {
    const filename = join(base, path);
    if ((await lstat(filename)).isSymbolicLink() || (await realpath(filename)) !== filename) {
      throw new Error(`Refusing a symbolic-link source: ${path}`);
    }
    files.push({
      path,
      filename,
      source: new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
        await readFile(filename),
      ),
    });
  }
  return files;
}

export async function formatSources({ root = ROOT, fix = false } = {}) {
  const files = await markdownSources(root);
  const changes = [];
  for (const file of files) {
    try {
      const formatted = await formatMarkdown(file.source, file.filename);
      if (formatted !== file.source) changes.push({ ...file, formatted });
    } catch (error) {
      throw new Error(`${file.path}: ${error.message}`, { cause: error });
    }
  }
  if (fix) {
    for (const file of changes) {
      if ((await readFile(file.filename, "utf8")) !== file.source) {
        throw new Error(`Source changed during formatting: ${file.path}`);
      }
    }
    for (const file of changes) await writeFile(file.filename, file.formatted);
  }
  return { files: files.length, changes, paths: files.map((file) => file.path) };
}

export async function lintSources(root = ROOT) {
  const files = await markdownSources(root);
  const config = JSON.parse(await readFile(join(root, ".markdownlint.json"), "utf8"));
  const results = await lint({
    files: files.map((file) => file.filename),
    config,
  });
  return {
    files: files.length,
    errors: Object.values(results).flat().length,
    message: Object.entries(results)
      .flatMap(([path, errors]) =>
        errors.map(
          (error) =>
            `${relative(root, path)}:${error.lineNumber} ${error.ruleNames.join("/")} ${error.errorDescription}${error.errorDetail ? `: ${error.errorDetail}` : ""}`,
        ),
      )
      .join("\n"),
  };
}

async function main(args) {
  if (args.length !== 1 || !["--check", "--fix", "--lint"].includes(args[0])) {
    throw new Error("Usage: node scripts/quality/markdown.mjs --check|--fix|--lint");
  }
  if (args[0] === "--lint") {
    const result = await lintSources();
    if (result.errors) console.error(result.message);
    console.log(`Markdown lint: ${result.files} files, ${result.errors} errors`);
    process.exitCode = result.errors ? 1 : 0;
  } else {
    const fix = args[0] === "--fix";
    const { files, changes, paths } = await formatSources({ fix });
    const changed = new Set(changes.map((file) => file.path));
    const status = fix ? "formatted" : "needs formatting";
    for (const path of paths) {
      const display = path.replace(
        /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu,
        (char) => `\\u{${char.codePointAt(0).toString(16)}}`,
      );
      console.log(`${display} (${changed.has(path) ? status : "unchanged"})`);
    }
    const count = changes.length;
    const action = fix || count === 1 ? status : "need formatting";
    console.log(
      `Markdown ${fix ? "format" : "check"}: ${files} checked, ${files - count} unchanged, ${count} ${action}.`,
    );
    process.exitCode = !fix && count ? 1 : 0;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
