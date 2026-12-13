import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const hooks = ["pre-commit", "commit-msg", "pre-push"];

function gitEnvironment() {
  const env = { ...process.env };
  const names = execFileSync("git", ["rev-parse", "--local-env-vars"], { encoding: "utf8" });
  for (const name of names.trim().split(/\s+/u)) delete env[name];
  return env;
}

async function hookRepository(t) {
  const root = await mkdtemp(join(tmpdir(), "ai-hooks-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  execFileSync("git", ["init", "--quiet", root], { env: gitEnvironment() });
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
    env: { ...gitEnvironment(), HUSKY: "1", HOME: root, XDG_CONFIG_HOME: join(root, "config") },
    encoding: "utf8",
  });
  assert.equal(installed.status, 0, installed.stderr);
  assert.equal(
    execFileSync("git", ["config", "--local", "--get", "core.hooksPath"], {
      cwd: root,
      env: gitEnvironment(),
      encoding: "utf8",
    }).trim(),
    ".husky/_",
  );
  return {
    root,
    env: {
      ...gitEnvironment(),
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

for (const hook of ["pre-commit", "pre-push"]) {
  test(`Husky ${hook} preserves a linked-worktree index when fixture Git commands run`, async (t) => {
    const { root, env } = await hookRepository(t);
    const emptyHooks = join(root, "no-hooks");
    await mkdir(emptyHooks);
    execFileSync(
      "git",
      [
        "-c",
        `core.hooksPath=${emptyHooks}`,
        "-c",
        "user.name=Hook test",
        "-c",
        "user.email=hooks@example.test",
        "commit",
        "--quiet",
        "--allow-empty",
        "-m",
        "test: fixture",
      ],
      { cwd: root, env },
    );
    const worktree = await mkdtemp(join(tmpdir(), "ai-hook-worktree-"));
    t.after(() => rm(worktree, { recursive: true, force: true }));
    execFileSync("git", ["worktree", "add", "--quiet", "--detach", worktree, "HEAD"], {
      cwd: root,
      env,
    });
    await writeFile(join(worktree, "AGENTS.md"), "# Contributor changes\n");
    execFileSync("git", ["add", "--", "AGENTS.md"], { cwd: worktree, env });
    const gitDir = execFileSync("git", ["rev-parse", "--absolute-git-dir"], {
      cwd: worktree,
      env,
      encoding: "utf8",
    }).trim();
    const index = join(gitDir, "index");
    const before = await readFile(index);
    await writeFile(
      join(root, "bin", "mise"),
      '#!/bin/sh\nset -eu\ngit init --quiet "$CHILD_FIXTURE"\nprintf "# Disposable fixture\\n" > "$CHILD_FIXTURE/AGENTS.md"\ngit -C "$CHILD_FIXTURE" add -- AGENTS.md\n',
      { mode: 0o755 },
    );
    const result = spawnSync("sh", [join(root, ".husky/_", hook)], {
      cwd: worktree,
      env: {
        ...env,
        GIT_DIR: gitDir,
        GIT_INDEX_FILE: index,
        CHILD_FIXTURE: join(root, "child-fixture"),
      },
      encoding: "utf8",
    });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(
      await readFile(index),
      before,
      "Hook validation changed the contributor index",
    );
  });
}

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
