import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { test } from "node:test";
import { parse } from "yaml";
import { catalog, localInstructions, root, sourceUrl } from "./data.mjs";
import { generatedPages, installCommand } from "./generate.mjs";
import { notes } from "./skill-notes.mjs";
import { workflows } from "./workflows.mjs";

const read = (path) => readFileSync(join(root, path), "utf8");

test("external grill-me installs its exact upstream pin and not a local adaptation", () => {
  const entry = catalog().byName.get("grill-me");
  assert.equal(
    installCommand(entry),
    "npx -y skills@1.7.4 add https://github.com/mattpocock/skills/tree/fcf0071560d32913c9d4f820e0d7ca467c881619/skills/productivity/grill-me --skill grill-me",
  );
  assert.equal(
    sourceUrl(entry),
    "https://raw.githubusercontent.com/mattpocock/skills/fcf0071560d32913c9d4f820e0d7ca467c881619/skills/productivity/grill-me/SKILL.md",
  );
  assert.deepEqual(entry.prerequisites, ["grilling"]);
  assert.throws(() => localInstructions("grill-me"), /No local instructions/);
});
test("every local install URL names the actual grouped source directory and declared skill", () => {
  const c = catalog();
  const local = c.skills.filter((entry) => entry.source.type === "local");
  assert.equal(local.length, 25);
  for (const entry of local) {
    const expected = `${c.repository}/tree/${c.ref}/${entry.source.path}`;
    assert.equal(entry.install.argv[4], expected, entry.name);
    assert.equal(basename(entry.source.path), entry.name);
    const metadata = parse(localInstructions(entry.name).match(/^---\r?\n([\s\S]*?)\r?\n---/)[1]);
    assert.equal(metadata.name, entry.name);
    assert.ok(installCommand(entry).includes(expected));
  }
});

test("external install URLs retain their immutable source revisions and exact paths", () => {
  for (const entry of catalog().skills.filter((item) => item.source.type !== "local")) {
    const source = entry.source;
    assert.match(source.revision, /^[a-f0-9]{40}$/);
    assert.equal(
      entry.install.argv[4],
      `${source.repository}/tree/${source.revision}/${source.path}`,
    );
  }
});

test("published skill commands and source links match every catalog acquisition source", () => {
  const c = catalog();
  for (const entry of c.skills) {
    const page = read(`docs/skills/${entry.name}.md`);
    assert.ok(page.includes(installCommand(entry)), entry.name);
    assert.ok(page.includes(sourceUrl(entry)), entry.name);
  }
  for (const name of ["writing-for-agents"]) {
    const entry = c.byName.get(name);
    assert.equal(entry.source.type, "github", name);
    assert.equal(entry.source.repository, "https://github.com/mattpocock/skills", name);
    const page = read(`docs/skills/${name}.md`);
    assert.doesNotMatch(
      page,
      /https:\/\/github\.com\/dragoscirjan\/ai\/(?:tree|blob)\/[^\s)]+\/\.agents\/skills\//,
    );
  }
});
test("single-skill recipes remain project-local unless catalogued exclusively personal", () => {
  for (const entry of catalog().skills) {
    const argv = entry.install.argv;
    assert.deepEqual(argv.slice(0, 4), ["npx", "-y", "skills@1.7.4", "add"]);
    assert.equal(argv.filter((part) => part === "--skill").length, 1);
    assert.equal(argv[argv.indexOf("--skill") + 1], entry.name);
    assert.equal(argv.includes("--all"), false);
    assert.equal(argv.includes("--global"), entry.scope === "personal");
  }
});

test("published direct-install examples use grouped URLs and npx consent flags", () => {
  for (const path of ["AGENTS.md", "README.md", "docs/guide/install.md"]) {
    const text = read(path);
    assert.doesNotMatch(text, /npx(?: -y)? skills@1\.7\.4 add dragoscirjan\/ai(?:\s|$)/);
    for (const command of text.matchAll(/^npx[^\n]+/gm))
      assert.match(
        command[0],
        /^npx -y (?:skills@1\.7\.4 add |github:dragoscirjan\/ai#<tag-or-commit> )/,
        path,
      );
  }
});

test("all maintained overviews have usage and independent pinned install examples", () => {
  const coding = read(".agents/skills/coding/coding-with-rules/README.md");
  assert.match(coding, /Requires `coding`/);
  const own = catalog().skills.filter((entry) => entry.source.type === "local");
  assert.equal(own.length, 25);
  for (const entry of own) {
    const path = `${entry.source.path}/README.md`,
      text = read(path);
    assert.match(text, /## Usage\n/);
    assert.match(text, /## Install\n/);
    assert.match(text, /ref="<published-tag-or-commit>"/);
    assert.deepEqual(
      [...text.matchAll(/^npx[^\n]+/gm)].map((match) => match[0]),
      [
        `npx -y skills@1.7.4 add "https://github.com/dragoscirjan/ai/tree/$ref/${entry.source.path}" --skill ${entry.name}`,
      ],
    );
    assert.doesNotMatch(text, /\.claude\/|sync-skills|sync-my-skills|LICENSE|## Uninstall/i, path);
  }
});

test("no other skill depends on or hands off to the personal instruction skill", () => {
  const pages = generatedPages();
  for (const entry of catalog().skills.filter((item) => item.name !== "sync-my-agents-md")) {
    assert.ok(!entry.prerequisites.includes("sync-my-agents-md"), entry.name);
    assert.equal(Object.hasOwn(notes[entry.name], "companions"), false, entry.name);
    assert.ok(
      !pages.get(`skills/${entry.name}.md`).includes("/skills/sync-my-agents-md"),
      entry.name,
    );
  }
  for (const recipe of workflows)
    if (
      recipe.steps.some((step) => step.skill === "sync-my-agents-md") ||
      recipe.optional.includes("sync-my-agents-md")
    )
      assert.equal(
        recipe.id,
        "install-selected-skills",
        "Instruction review belongs only to its explicitly requested standalone workflow",
      );
  assert.deepEqual(catalog().byName.get("coding-with-rules").prerequisites, ["coding"]);
});

test("startup and reader guidance hard-stop on missing instructions and require user installation", () => {
  const policy = read("AGENTS.md");
  assert.match(
    policy,
    /If a selected skill or one of its declared requirements is not installed, stop the task/,
  );
  assert.match(policy, /List the missing skills and ask the user to install them/);
  assert.match(
    policy,
    /Do not fetch, install, synchronize, substitute, or continue without those instructions/,
  );
  assert.match(
    policy,
    /Resume only after the user confirms installation and availability is verified/,
  );
  assert.match(
    policy,
    /Do not add `sync-my-agents-md` as another skill's prerequisite, companion, handoff, or recovery step/,
  );
  assert.match(policy, /Invoke it only when the user explicitly requests instruction maintenance/);
  assert.match(
    policy,
    /Use a dedicated task branch based on `origin\/main` unless the owner approves otherwise\./,
  );
  assert.match(
    policy,
    /Use `isolated-workspace` to establish the task branch and owner-selected checkout or worktree\./,
  );
  assert.doesNotMatch(read("CONTRIBUTING.md"), /isolated-workspace/);
  assert.doesNotMatch(policy, /With owner approval, install it/);
  for (const [path, text] of generatedPages())
    if (path.startsWith("skills/") && path !== "skills/index.md") {
      assert.match(text, /Missing instructions stop the task/, path);
      assert.match(text, /The agent must ask you to install them/, path);
    }
});
