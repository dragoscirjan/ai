import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const hooks = ["pre-commit", "commit-msg", "pre-push"];

async function hookRepository(t) {
  const root = await mkdtemp(join(tmpdir(), "ai-hooks-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  execFileSync("git", ["init", "--quiet", root]);
  await mkdir(join(root, ".husky"));
  await mkdir(join(root, "bin"));
  for (const hook of hooks) {
    await writeFile(join(root, ".husky", hook), await readFile(join(ROOT, ".husky", hook)));
  }
  await writeFile(
    join(root, "bin", "mise"),
    '#!/bin/sh\nprintf "%s\\n" "$MISE_AUTO_INSTALL" "$@" >> "$HOOK_LOG"\nexit "${HOOK_EXIT:-0}"\n',
    { mode: 0o755 },
  );
  const installed = spawnSync(process.execPath, [join(ROOT, "node_modules/husky/bin.js")], {
    cwd: root,
    env: { ...process.env, HUSKY: "1", HOME: root, XDG_CONFIG_HOME: join(root, "config") },
    encoding: "utf8",
  });
  assert.equal(installed.status, 0, installed.stderr);
  assert.equal(
    execFileSync("git", ["config", "--local", "--get", "core.hooksPath"], {
      cwd: root,
      encoding: "utf8",
    }).trim(),
    ".husky/_",
  );
  return {
    root,
    env: {
      ...process.env,
      HUSKY: "1",
      HOME: root,
      XDG_CONFIG_HOME: join(root, "config"),
      PATH: `${join(root, "bin")}:${process.env.PATH}`,
      HOOK_LOG: join(root, "hook.log"),
    },
  };
}

test("quality tasks cover source Markdown and preserve opt-in hook setup", async () => {
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  assert.equal(pkg.scripts.prepare, undefined);
  assert.equal(pkg.scripts["hooks:install"], "husky");
  assert.match(pkg.scripts["format:check"], /format:markdown:check/);
  assert.match(pkg.scripts.lint, /lint:markdown/);
  assert.match(pkg.scripts.lint, /lint:instructions/);
  assert.match(pkg.scripts["lint:js"], /--max-warnings 0/);
  assert.match(pkg.scripts.test, /scripts\/quality\/\*\.test\.mjs/);
  assert.match(pkg.scripts.validate, /docs:build/);
  assert.doesNotMatch(pkg.scripts.validate, /pnpm run docs(?:$| &&)/);
  assert.equal(pkg.scripts["docs:build"], "vitepress build docs");
  const config = JSON.parse(await readFile(join(ROOT, ".markdownlint.json"), "utf8"));
  assert.equal(config.default, false);
  assert.equal(config.MD054.inline, true);
  for (const form of ["full", "collapsed", "shortcut", "autolink", "url_inline"]) {
    assert.equal(config.MD054[form], false, form);
  }
  assert.equal(config.MD060.style, "aligned");
});

test("hook scripts are checks-only and disable mise automatic installation", async () => {
  for (const hook of hooks) {
    const source = await readFile(join(ROOT, ".husky", hook), "utf8");
    assert.match(source, /export MISE_AUTO_INSTALL=0/);
    assert.doesNotMatch(source, /--fix|--write|deps:sync|pnpm install|mise install|husky\.sh/);
  }
});

test("Husky pre-commit runs formatting and lint checks without activating the working checkout", async (t) => {
  const { root, env } = await hookRepository(t);
  const result = spawnSync("sh", [join(root, ".husky/_/pre-commit")], {
    cwd: root,
    env,
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual((await readFile(env.HOOK_LOG, "utf8")).trim().split("\n"), [
    "0",
    "run",
    "format:check",
    "0",
    "run",
    "lint",
  ]);
});

test("Husky pre-commit propagates failure and stops before later checks", async (t) => {
  const { root, env } = await hookRepository(t);
  const result = spawnSync("sh", [join(root, ".husky/_/pre-commit")], {
    cwd: root,
    env: { ...env, HOOK_EXIT: "7" },
    encoding: "utf8",
  });
  assert.equal(result.status, 7);
  assert.deepEqual((await readFile(env.HOOK_LOG, "utf8")).trim().split("\n"), [
    "0",
    "run",
    "format:check",
  ]);
});

test("Husky commit-msg forwards a message path containing spaces as one argument", async (t) => {
  const { root, env } = await hookRepository(t);
  const message = join(root, "message with spaces.txt");
  await writeFile(message, "docs: example\n");
  const result = spawnSync("sh", [join(root, ".husky/_/commit-msg"), message], {
    cwd: root,
    env,
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual((await readFile(env.HOOK_LOG, "utf8")).trim().split("\n"), [
    "0",
    "exec",
    "--",
    "pnpm",
    "exec",
    "commitlint",
    "--edit",
    message,
  ]);
});

test("Husky pre-push runs validation without source-fixing commands", async (t) => {
  const { root, env } = await hookRepository(t);
  const result = spawnSync("sh", [join(root, ".husky/_/pre-push")], {
    cwd: root,
    env,
    encoding: "utf8",
    input: "refs/heads/example 123 refs/heads/example 456\n",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual((await readFile(env.HOOK_LOG, "utf8")).trim().split("\n"), [
    "0",
    "run",
    "validate",
  ]);
});

test("shared Conventional Commits configuration accepts valid messages and rejects invalid ones", () => {
  for (const [message, valid] of [
    ["docs(markdown): normalize links and tables\n", true],
    ["a message without a conventional type\n", false],
  ]) {
    const result = spawnSync(
      process.execPath,
      [join(ROOT, "node_modules/@commitlint/cli/cli.js")],
      { cwd: ROOT, encoding: "utf8", input: message },
    );
    assert.equal(result.status === 0, valid, result.stderr || result.stdout);
  }
});
