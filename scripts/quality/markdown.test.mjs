import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFile, mkdtemp, mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import {
  formatMarkdown,
  formatSources,
  isSourceMarkdown,
  lintSources,
  trackedMarkdown,
} from "./markdown.mjs";

async function repository(t, sources) {
  const root = await mkdtemp(join(tmpdir(), "ai-markdown-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  execFileSync("git", ["init", "--quiet", root]);
  for (const [path, content] of Object.entries(sources)) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), content);
  }
  execFileSync("git", ["add", "--", ...Object.keys(sources)], { cwd: root });
  return root;
}

test("Markdown normalizes inline links and aligned tables without editing prose", async () => {
  const source =
    '# Example\n\nSee [the docs][guide] and ![a diagram][image].\n\n| a | longer |\n| - | - |\n|one|two|\n\n[guide]: https://example.test/a_(b) "Reference title"\n[image]: images/diagram.png "Image title"\n';
  const result = await formatMarkdown(source);
  assert.ok(result.includes('[the docs](<https://example.test/a_(b)> "Reference title")'));
  assert.match(result, /!\[a diagram\]\(images\/diagram\.png "Image title"\)/);
  assert.doesNotMatch(result, /\[guide\]:|\[image\]:/);
  assert.match(result, /\| a {3}\| longer \|/);
  assert.equal(await formatMarkdown(result), result);
});

test("Markdown preserves frontmatter requirements, embedded code, and placeholders", async () => {
  const frontmatter =
    '---\nname: sample\ndescription: "Keep these exact words."\nrequires: ["coding"]\n---\n';
  const code = "const value={a:1,b:[2,3]};\n// [not a link][definition]\n";
  const source = frontmatter + "\n# Sample\n\n{{PROJECT_NAME}}\n\n```js\n" + code + "```\n";
  const result = await formatMarkdown(source);
  assert.ok(result.startsWith(frontmatter));
  assert.ok(result.includes(code));
  assert.ok(result.includes("{{PROJECT_NAME}}"));
  assert.equal(await formatMarkdown(result), result);
});

test("Markdown preserves escaped labels, destinations, and link titles", async () => {
  const source =
    '# Links\n\n[Read **carefully**][a]\n\n[a]: <https://example.test/a%20b?q=one&next=two> "A title"\n';
  const result = await formatMarkdown(source);
  assert.ok(result.includes("Read **carefully**"));
  assert.ok(result.includes("https://example.test/a%20b?q=one&next=two"));
  assert.ok(result.includes('"A title"'));
  assert.equal(await formatMarkdown(result), result);
});

test("Markdown preserves footnotes, task states, and code containing pipes", async () => {
  const source =
    "# Tasks\n\n- [x] Done\n- [ ] Pending\n\n| Meaning | Code |\n| --- | --- |\n| Pipe | `a\\|b` |\n\nNote[^one].\n\n[^one]: The original note.\n";
  const result = await formatMarkdown(source);
  assert.ok(result.includes("[x] Done"));
  assert.ok(result.includes("[ ] Pending"));
  assert.ok(result.includes("The original note."));
  assert.equal(await formatMarkdown(result), result);
});

test("Markdown refuses unused or duplicate definitions rather than deleting information", async () => {
  await assert.rejects(
    formatMarkdown("# Example\n\n[unused]: https://example.test\n"),
    /Unused link definitions/,
  );
  await assert.rejects(
    formatMarkdown("# Example\n\n[one][a]\n\n[a]: https://one.test\n[a]: https://two.test\n"),
    /Duplicate link definitions/,
  );
});

test("Markdown scope includes grouped retired skills, not generated pages or flat installations", () => {
  for (const path of [
    "AGENTS.md",
    "CONTRIBUTING.md",
    ".agents/skills/coding/coding/SKILL.md",
    ".agents/skills/retired/old/references/file.md",
  ]) {
    assert.equal(isSourceMarkdown(path), true, path);
  }
  for (const path of [
    "docs/skills/coding.md",
    ".agents/skills/unslop/SKILL.md",
    ".agents/skills/other/SKILL.md",
    "../AGENTS.md",
    "package.json",
  ]) {
    assert.equal(isSourceMarkdown(path), false, path);
  }
});

test("Markdown checks are read-only and fixes are idempotent on tracked source files", async (t) => {
  const root = await repository(t, {
    "AGENTS.md": "# Heading\n\n|a|long|\n|-|-|\n|b|c|\n",
    ".agents/skills/retired/old/SKILL.md": "# Old\n\nText.\n",
    "docs/skills/generated.md": "Unformatted generated content.",
    ".agents/skills/external/SKILL.md": "Unformatted external content.",
  });
  assert.deepEqual(trackedMarkdown(root), [".agents/skills/retired/old/SKILL.md", "AGENTS.md"]);
  const original = await readFile(join(root, "AGENTS.md"), "utf8");
  const checked = await formatSources({ root });
  assert.equal(checked.changes.length, 1);
  assert.equal(await readFile(join(root, "AGENTS.md"), "utf8"), original);
  await formatSources({ root, fix: true });
  assert.equal((await formatSources({ root })).changes.length, 0);
  assert.equal(
    await readFile(join(root, "docs/skills/generated.md"), "utf8"),
    "Unformatted generated content.",
  );
});

async function markdownCli(t, sources) {
  const root = await repository(t, sources);
  const script = join(root, "scripts/quality/markdown.mjs");
  await mkdir(dirname(script), { recursive: true });
  await copyFile(new URL("./markdown.mjs", import.meta.url), script);
  await symlink(
    join(import.meta.dirname, "../../node_modules"),
    join(root, "node_modules"),
    "junction",
  );

  return (mode, status) => {
    const cli = spawnSync(process.execPath, [script, mode], { cwd: root, encoding: "utf8" });
    assert.equal(cli.status, status, cli.stderr);
    return cli.stdout.trimEnd().split(/\r?\n/);
  };
}

test("Markdown CLI reports each tracked source and explicit check and fix totals", async (t) => {
  const skill = ".agents/skills/utility/example/SKILL.md";
  const cli = await markdownCli(t, {
    [skill]: "# Example\n",
    "README.md": "# Heading",
    "docs/generated.md": "Not a source",
  });
  function run(mode, status, result, summary) {
    assert.deepEqual(cli(mode, status), [`${skill} (unchanged)`, `README.md (${result})`, summary]);
  }
  run(
    "--check",
    1,
    "needs formatting",
    "Markdown check: 2 checked, 1 unchanged, 1 needs formatting.",
  );
  run("--fix", 0, "formatted", "Markdown format: 2 checked, 1 unchanged, 1 formatted.");
  run("--check", 0, "unchanged", "Markdown check: 2 checked, 2 unchanged, 0 need formatting.");
});

test(
  "Markdown CLI keeps control characters in paths on one line",
  { skip: process.platform === "win32" },
  async (t) => {
    const cli = await markdownCli(t, { "notes\n\x1b[31m.md": "# Notes\n" });
    assert.deepEqual(cli("--check", 0), [
      "notes\\u{a}\\u{1b}[31m.md (unchanged)",
      "Markdown check: 1 checked, 1 unchanged, 0 need formatting.",
    ]);
  },
);

test("Markdown formatting preserves a UTF-8 BOM and remains idempotent", async () => {
  const source = "\uFEFF# Heading\n\n|a|long|\n|-|-|\n|b|c|\n";
  const formatted = await formatMarkdown(source);
  assert.ok(formatted.startsWith("\uFEFF# Heading\n"));
  assert.notEqual(formatted, source);
  assert.equal(await formatMarkdown(formatted), formatted);
});

test("Markdown fixes a BOM-prefixed file without a false concurrent-change error", async (t) => {
  const source = "\uFEFF# Heading\n\n|a|long|\n|-|-|\n|b|c|\n";
  const root = await repository(t, { "AGENTS.md": source });
  const result = await formatSources({ root, fix: true });
  assert.equal(result.changes.length, 1);
  const bytes = await readFile(join(root, "AGENTS.md"));
  assert.deepEqual(bytes.subarray(0, 3), Buffer.from([0xef, 0xbb, 0xbf]));
  assert.equal((await formatSources({ root })).changes.length, 0);
});

test("Markdown fix preflights every file before writing any file", async (t) => {
  const source = "# Heading\n\n|a|long|\n|-|-|\n|b|c|\n";
  const root = await repository(t, {
    "AGENTS.md": source,
    "README.md": "# Readme\n\n[unused]: https://example.test\n",
  });
  await assert.rejects(formatSources({ root, fix: true }), /Unused link definitions/);
  assert.equal(await readFile(join(root, "AGENTS.md"), "utf8"), source);
});

test("Markdown refuses invalid UTF-8 rather than replacing source bytes", async (t) => {
  const root = await repository(t, { "AGENTS.md": Buffer.from([0xff, 0xfe, 0x41]) });
  await assert.rejects(formatSources({ root, fix: true }), /encoded data/);
  assert.deepEqual(await readFile(join(root, "AGENTS.md")), Buffer.from([0xff, 0xfe, 0x41]));
});

test("Markdown refuses tracked symlinks", async (t) => {
  const root = await repository(t, { "README.md": "# Readme\n" });
  await symlink("README.md", join(root, "AGENTS.md"));
  execFileSync("git", ["add", "--", "AGENTS.md"], { cwd: root });
  await assert.rejects(formatSources({ root }), /symbolic-link source/);
});

test("Markdownlint remains compatible with inline and display math after the KaTeX patch", async (t) => {
  const root = await repository(t, {
    "AGENTS.md": "# Math\n\nInline $x^2$.\n\n$$\ny = \\frac{1}{2}\n$$\n",
  });
  await writeFile(
    join(root, ".markdownlint.json"),
    JSON.stringify({ default: false, MD054: { full: false } }),
  );
  const result = await lintSources(root);
  assert.equal(result.errors, 0, result.message);
});

test("Markdownlint uses exactly the same tracked scope as the formatter", async (t) => {
  const root = await repository(t, {
    "AGENTS.md": "# Heading\n\n[one][a]\n\n[a]: https://example.test\n",
    "docs/skills/generated.md": "[two][b]\n\n[b]: https://example.test\n",
  });
  await writeFile(
    join(root, ".markdownlint.json"),
    JSON.stringify({ default: false, MD054: { full: false } }),
  );
  const result = await lintSources(root);
  assert.equal(result.files, 1);
  assert.equal(result.errors, 1);
  assert.match(result.message, /AGENTS\.md:\d+ MD054/);
});
