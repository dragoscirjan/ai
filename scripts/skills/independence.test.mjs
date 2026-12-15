import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { CATALOG_PATH, PACKAGE_ROOT, loadCatalog } from "./catalog.mjs";
import { buildPlan } from "./install.mjs";
import { verifyMarkdownIndependence, verifySkillIndependence } from "./independence.mjs";

const catalog = loadCatalog(CATALOG_PATH, PACKAGE_ROOT);
function fixture(t, name = "coding") {
  const target = mkdtempSync(join(tmpdir(), "skill-independence-"));
  t.after(() => rmSync(target, { recursive: true, force: true }));
  const plan = buildPlan({ target, skills: [name], agents: ["pi"] }, catalog);
  return { target, plan, entry: plan.entries.find((entry) => entry.name === name) };
}
for (const [label, body] of [
  ["reverse caller link", "[Router](../coding-with-rules/SKILL.md)"],
  ["optional companion", "Optionally use `code-review`."],
  ["negated peer", "`scaffold` is not a dependency."],
  ["plain negated peer", "This does not require scaffold."],
  ["sync skill handoff", "Next run `sync-my-agents-md`."],
  ["Pi invocation", "/skill:code-review Inspect the changes."],
  ["Skill tool invocation", '`Skill("scaffold")`'],
  ["example helper import", '```js\nimport helper from "../coding-with-rules/helper.mjs";\n```'],
  ["side-effect helper import", '```js\nimport "../coding-with-rules/helper.mjs";\n```'],
  ["install example", "```sh\nnpx -y skills@1.7.4 add source --skill code-review\n```"],
  ["unknown skill invocation", "Use unknown-helper skill before continuing."],
  [
    "unknown external skill",
    "[Advice](https://github.com/cursor/plugins/blob/commit/pstack/skills/technical-writing/SKILL.md)",
  ],
  ["unknown relative skill", "[Missing](../unknown-helper/SKILL.md)"],
  ["hidden HTML pointer", '<a href="../coding-with-rules/SKILL.md">Router</a>'],
  ["second invocation", "Use this skill, then invoke code-review skill."],
])
  test(`independence rejects ${label}`, (t) => {
    const f = fixture(t);
    assert.throws(
      () => verifyMarkdownIndependence(body, f.entry, f.plan, "README.md"),
      /Undeclared skill reference/,
    );
  });
for (const [label, body] of [
  ["sync CLI", "Use sync-skills to prepare this skill."],
  ["legacy manager", "The old sync-my-skills manager supplies setup."],
  ["catalog file", "[Setup](../../../../catalog/skill-catalog.yaml)"],
  ["collection setup guide", "[Install](../../../../docs/guide/install.md)"],
  ["collection source policy", "[Rules](../../../../CONTRIBUTING.md)"],
  ["GitHub CLI shortcut", "```sh\nnpx -y github:dragoscirjan/ai#main\n```"],
])
  test(`portable packages reject ${label}`, (t) => {
    const f = fixture(t);
    assert.throws(
      () => verifyMarkdownIndependence(body, f.entry, f.plan, "README.md"),
      /Collection guidance/,
    );
  });
for (const body of [
  "Use this skill for the task. Follow project coding standards and inspect research findings.",
  "Use coding standards from the project. Review the existing scaffold as input.",
  "Invoke the Excalidraw CLI with the `@excalidraw/cli` package and a `.excalidraw` file.",
  "[Runtime docs](https://docs.excalidraw.com/docs/codebase) and [Own instructions](SKILL.md).",
  "The local [code-review.js](scripts/code-review.js) module is a same-package file, not another skill.",
  "The harness syntax is `/skill:name`. Example: `/skill:coding`.",
  "A task may specify its own scope. No initiative document is needed as input.",
])
  test(`ordinary technical wording is not a skill dependency: ${body.slice(0, 35)}`, (t) => {
    const f = fixture(t);
    verifyMarkdownIndependence(body, f.entry, f.plan, "notes.md");
  });
test("synchronizer output templates may reference target-project skills", (t) => {
  const f = fixture(t, "sync-my-agents-md");
  for (const name of [
    "AGENTS",
    "ARCHITECTURE",
    "CLAUDE",
    "CONTRIBUTING",
    "DOCUMENTATION",
    "VALIDATION",
  ]) {
    const file = `templates/${name}.template.md`;
    assert.doesNotThrow(() =>
      verifyMarkdownIndependence(
        "Use `grilling`. /skill:code-review\n\n[Required](../unknown-helper/SKILL.md)",
        f.entry,
        f.plan,
        file,
      ),
    );
    assert.doesNotThrow(() =>
      verifyMarkdownIndependence(
        readFileSync(join(PACKAGE_ROOT, f.entry.source.path, file), "utf8"),
        f.entry,
        f.plan,
        file,
      ),
    );
  }
  assert.deepEqual(f.entry.prerequisites, []);
});
test("output-template exception cannot hide operational or profile dependencies", (t) => {
  const f = fixture(t, "sync-my-agents-md");
  for (const file of [
    "SKILL.md",
    "README.md",
    "references/policy-coverage.md",
    "AGENTS.template.md",
    "templates/AGENTS.md",
    "templates/OTHER.template.md",
    "templates/nested/AGENTS.template.md",
  ])
    assert.throws(
      () =>
        verifyMarkdownIndependence(
          "---\nname: sync-my-agents-md\ndescription: Fixture skill.\n---\n\nUse `grilling`.",
          f.entry,
          f.plan,
          file,
        ),
      /Undeclared skill reference/,
    );
  assert.throws(
    () =>
      verifyMarkdownIndependence(
        "Use `grilling`.",
        f.entry,
        f.plan,
        "templates/AGENTS.template.md",
        { profile: true },
      ),
    /Undeclared skill reference/,
  );
  const other = fixture(t);
  assert.throws(
    () =>
      verifyMarkdownIndependence(
        "Use `grilling`.",
        other.entry,
        other.plan,
        "templates/AGENTS.template.md",
      ),
    /Undeclared skill reference/,
  );
});
test("output templates retain collection-guidance and reference-encoding checks", (t) => {
  const f = fixture(t, "sync-my-agents-md");
  for (const [body, error] of [
    ["Use sync-skills to prepare this skill.", /Collection guidance/],
    ["[Setup](../../../../../catalog/skill-catalog.yaml)", /Collection guidance/],
    ["[Data](./value%file.md)", /Invalid reference encoding/],
  ])
    assert.throws(
      () => verifyMarkdownIndependence(body, f.entry, f.plan, "templates/AGENTS.template.md"),
      error,
    );
});
test("frontmatter compatibility cannot hide a skill invocation", (t) => {
  const f = fixture(t);
  assert.throws(
    () =>
      verifyMarkdownIndependence(
        "---\nname: coding\ndescription: Fixture skill.\ncompatibility: Load scaffold skill before continuing.\n---\n# Fixture\n",
        f.entry,
        f.plan,
        "SKILL.md",
      ),
    /Undeclared skill reference/,
  );
});
test("declared dependencies are permitted in names, instruction links, and install examples", (t) => {
  const f = fixture(t, "coding-with-rules");
  verifyMarkdownIndependence(
    "Load `coding`. [Base](../coding/SKILL.md)\n\n```sh\nnpx -y skills@1.7.4 add source --skill coding\n```",
    f.entry,
    f.plan,
    "usage.md",
  );
});
test("source category names do not create a coding dependency", (t) => {
  const f = fixture(t, "init-project");
  verifyMarkdownIndependence(
    "[Own source](https://github.com/dragoscirjan/ai/tree/main/.agents/skills/coding/init-project)\n\n```sh\nnpx -y skills@1.7.4 add https://github.com/dragoscirjan/ai/tree/main/.agents/skills/coding/init-project --skill init-project\n```",
    f.entry,
    f.plan,
    "usage.md",
  );
});
test("self upstream provenance does not become an external prerequisite", (t) => {
  const f = fixture(t, "code-review");
  verifyMarkdownIndependence(
    "[Pinned source](https://github.com/mattpocock/skills/tree/59db609eb1e18aaf59b63284d0e52255aff0c63c/skills/engineering/code-review)",
    f.entry,
    f.plan,
    "README.md",
  );
});
test("individual profiles link only to self and declared skill requirements", (t) => {
  const f = fixture(t, "coding-with-rules");
  verifyMarkdownIndependence(
    "[Coding group](/groups/coding) [Base](/skills/coding#install-this-skill) [Self](/skills/coding-with-rules)",
    f.entry,
    f.plan,
    "profile.md",
    { profile: true },
  );
  assert.throws(
    () =>
      verifyMarkdownIndependence("[Optional](/skills/code-review)", f.entry, f.plan, "profile.md", {
        profile: true,
      }),
    /Undeclared skill reference/,
  );
});
test("helper imports may cross packages only through a declared dependency", (t) => {
  const f = fixture(t, "cleanup-workspaces"),
    root = join(f.target, "acquired");
  mkdirSync(join(root, "scripts"), { recursive: true });
  writeFileSync(
    join(root, "scripts/helper.ts"),
    'import { helper } from "../../isolated-workspace/scripts/lib.ts";\n',
  );
  verifySkillIndependence(root, f.entry, f.plan);
  writeFileSync(
    join(root, "scripts/helper.ts"),
    'import { helper } from "../../../coding/coding-with-rules/helper.mjs";\n',
  );
  assert.throws(() => verifySkillIndependence(root, f.entry, f.plan), /Undeclared skill reference/);
});
for (const [label, body] of [
  ["literal percent in a local helper", 'require("./value%file.cjs");\n'],
  [
    "generated import with a modulo expression",
    'const source = `import "./f${(i + 1) % 22}.mjs";`;\n',
  ],
])
  test(`helper path normalization accepts ${label}`, (t) => {
    const f = fixture(t),
      root = join(f.target, "acquired");
    mkdirSync(root);
    writeFileSync(join(root, "helper.cjs"), body);
    assert.doesNotThrow(() => verifySkillIndependence(root, f.entry, f.plan));
  });
for (const [label, body, error] of [
  [
    "literal percent in another skill",
    'require("../coding-with-rules/helper%file.cjs");\n',
    /Undeclared skill reference/,
  ],
  [
    "encoded package traversal",
    'require("./%2e%2e/coding-with-rules/helper.cjs");\n',
    /Undeclared skill reference/,
  ],
  [
    "encoded traversal mixed with a literal percent",
    'require("./%2e%2e/coding-with-rules/helper%file.cjs");\n',
    /Undeclared skill reference/,
  ],
  [
    "unknown external helper with a literal percent",
    'require("../../../outside/helper%file.cjs");\n',
    /Helper import leaves the independent package/,
  ],
])
  test(`helper path normalization still rejects ${label}`, (t) => {
    const f = fixture(t),
      root = join(f.target, "acquired");
    mkdirSync(root);
    writeFileSync(join(root, "helper.cjs"), body);
    assert.throws(() => verifySkillIndependence(root, f.entry, f.plan), error);
  });
test("malformed percent encoding remains invalid in Markdown URLs", (t) => {
  const f = fixture(t);
  assert.throws(
    () => verifyMarkdownIndependence("[Data](./value%file.md)", f.entry, f.plan, "support.md"),
    /Invalid reference encoding/,
  );
});
test("NUL-containing executable text is inspected, while binary data and legal bytes are preserved", (t) => {
  const f = fixture(t),
    root = join(f.target, "acquired");
  mkdirSync(root);
  const notice = "[Prior work](../code-review/SKILL.md)";
  writeFileSync(join(root, "LICENSE"), notice);
  const binary = Buffer.from([255, 0, 254]);
  writeFileSync(join(root, "image.bin"), binary);
  verifySkillIndependence(root, f.entry, f.plan);
  assert.equal(readFileSync(join(root, "LICENSE"), "utf8"), notice);
  assert.deepEqual(readFileSync(join(root, "image.bin")), binary);
  writeFileSync(
    join(root, "helper.mjs"),
    '//\u0000\nimport helper from "../coding-with-rules/helper.mjs";\n',
  );
  assert.throws(() => verifySkillIndependence(root, f.entry, f.plan), /Undeclared skill reference/);
});
test("invalid instruction text and symlinks stop validation", (t) => {
  const f = fixture(t),
    root = join(f.target, "acquired");
  mkdirSync(root);
  writeFileSync(join(root, "README.md"), Buffer.from([255]));
  assert.throws(() => verifySkillIndependence(root, f.entry, f.plan), /Invalid text encoding/);
  rmSync(join(root, "README.md"));
  symlinkSync(join(f.target, "private"), join(root, "outside.md"));
  assert.throws(() => verifySkillIndependence(root, f.entry, f.plan), /Symlink/);
});
for (const [label, body] of [
  ["Claude deployment", "# coding\n\nClaude Code uses `.claude/skills/coding`."],
  ["installation command", "# coding\n\n```sh\nnpx -y skills@1.7.4 add source --skill coding\n```"],
  ["operating workflow section", "# coding\n\n## Workflow\n\nDescribe each operating step."],
  ["uninstall section", "# coding\n\n## Uninstall\n\nRemove the installed folder."],
  ["workflow steps", "# coding\n\n1. Review the input.\n2. Make the change."],
  ["license reference", "# coding\n\nSee [LICENSE](LICENSE)."],
  ["encoded legal-file reference", "# coding\n\nSee [source](LICEN%53E)."],
  [
    "procedural attribution",
    "# coding\n\n## Origin\n\nInspired by [scaffold](../scaffold/SKILL.md). Use it before starting.",
  ],
])
  test(`overview rejects ${label}`, (t) => {
    const f = fixture(t);
    assert.throws(
      () => verifyMarkdownIndependence(body, f.entry, f.plan, "README.md"),
      /overview/i,
    );
  });
test("overview permits a short skill-specific usage request", (t) => {
  const f = fixture(t);
  verifyMarkdownIndependence(
    "# coding\n\nDevelop code.\n\n## Usage\n\nExample request:\n\n```text\nUse coding to implement this approved change.\n```",
    f.entry,
    f.plan,
    "README.md",
  );
});
test("overview permits standalone installation without the sync script", (t) => {
  const f = fixture(t);
  const body =
    '# coding\n\nDevelop code.\n\n## Install\n\n```sh\nref="<published-tag-or-commit>"\nnpx -y skills@1.7.4 add "https://github.com/dragoscirjan/ai/tree/$ref/.agents/skills/coding/coding" --skill coding\n```';
  verifyMarkdownIndependence(body, f.entry, f.plan, "README.md");
});
for (const [label, command] of [
  [
    "unpinned installer",
    'npx -y skills@latest add "https://github.com/dragoscirjan/ai/tree/$ref/.agents/skills/coding/coding" --skill coding',
  ],
  [
    "wrong source for the same name",
    'npx -y skills@1.7.4 add "https://github.com/other/repo/tree/$ref/skills/coding" --skill coding',
  ],
  [
    "additional shell execution",
    'npx -y skills@1.7.4 add "https://github.com/dragoscirjan/ai/tree/$ref/.agents/skills/coding/coding" --skill coding; touch /tmp/unwanted',
  ],
  [
    "harness-specific installation",
    'npx -y skills@1.7.4 add "https://github.com/dragoscirjan/ai/tree/$ref/.agents/skills/coding/coding" --skill coding --agent claude-code',
  ],
])
  test(`standalone README installation rejects ${label}`, (t) => {
    const f = fixture(t),
      body =
        '# coding\n\nDevelop code.\n\n## Install\n\n```sh\nref="<published-tag-or-commit>"\n' +
        command +
        "\n```";
    assert.throws(
      () => verifyMarkdownIndependence(body, f.entry, f.plan, "README.md"),
      /overview/i,
    );
  });
test("source revision assignment cannot execute a command", (t) => {
  const f = fixture(t);
  assert.throws(
    () =>
      verifyMarkdownIndependence(
        '# coding\n\n## Install\n\n```sh\nref="$(printenv)"\nnpx -y skills@1.7.4 add "https://github.com/dragoscirjan/ai/tree/$ref/.agents/skills/coding/coding" --skill coding\n```',
        f.entry,
        f.plan,
        "README.md",
      ),
    /overview/i,
  );
});
test("usage cannot invoke an undeclared skill", (t) => {
  const f = fixture(t);
  assert.throws(
    () =>
      verifyMarkdownIndependence(
        "# coding\n\n## Usage\n\n```text\nUse scaffold before making changes.\n```",
        f.entry,
        f.plan,
        "README.md",
      ),
    /Undeclared skill reference/,
  );
});
test("install permission does not leak into attribution or executable usage", (t) => {
  const f = fixture(t);
  for (const section of ["Origin", "Usage"])
    assert.throws(
      () =>
        verifyMarkdownIndependence(
          "# coding\n\n## " +
            section +
            '\n\n```sh\nref="<published-tag-or-commit>"\nnpx -y skills@1.7.4 add "https://github.com/dragoscirjan/ai/tree/$ref/.agents/skills/coding/coding" --skill coding\n```',
          f.entry,
          f.plan,
          "README.md",
        ),
      /overview/i,
    );
});
test("overview permits factual inspiration without adding a dependency", (t) => {
  const f = fixture(t);
  verifyMarkdownIndependence(
    "# coding\n\nDevelop code under project conventions.\n\n## Inspiration\n\nInspired by [scaffold](../scaffold/SKILL.md) and [an external source](https://example.com/skills/other-skill/SKILL.md).",
    f.entry,
    f.plan,
    "README.md",
  );
  assert.deepEqual(f.entry.prerequisites, []);
  assert.deepEqual(
    f.plan.entries.map((entry) => entry.name),
    ["coding"],
  );
});
test("factual attribution does not require a fixed heading template", (t) => {
  const f = fixture(t);
  verifyMarkdownIndependence(
    "# coding\n\nDevelop code.\n\nInspired by [scaffold](../scaffold/SKILL.md).",
    f.entry,
    f.plan,
    "README.md",
  );
});
test("attribution reference definitions cannot hide an operational reference", (t) => {
  const f = fixture(t);
  verifyMarkdownIndependence(
    "# coding\n\nDevelop code.\n\n## Origin\n\nInspired by [scaffold][origin].\n\n[origin]: ../scaffold/SKILL.md",
    f.entry,
    f.plan,
    "README.md",
  );
  assert.throws(
    () =>
      verifyMarkdownIndependence(
        "# coding\n\nLoad [scaffold][origin].\n\n## Origin\n\nInspired by [scaffold][origin].\n\n[origin]: ../scaffold/SKILL.md",
        f.entry,
        f.plan,
        "README.md",
      ),
    /Undeclared skill reference/,
  );
});
test("attribution permission does not leak into supporting documents or dependency sections", (t) => {
  const f = fixture(t),
    body = "## Origin\n\nInspired by [scaffold](../scaffold/SKILL.md).";
  assert.throws(
    () => verifyMarkdownIndependence(body, f.entry, f.plan, "references.md"),
    /Undeclared skill reference/,
  );
  assert.throws(
    () =>
      verifyMarkdownIndependence(
        "## Dependencies\n\n[scaffold](../scaffold/SKILL.md)",
        f.entry,
        f.plan,
        "README.md",
      ),
    /Undeclared skill reference/,
  );
});
test("overview rule leaves nested technical READMEs unchanged", (t) => {
  const f = fixture(t);
  verifyMarkdownIndependence(
    "# Renderer\n\n## Usage\n\n```js\nrender(scene);\n```",
    f.entry,
    f.plan,
    "renderers/README.md",
  );
});
test("all 25 local packages are independent with exactly the eight approved requirement edges", (t) => {
  const f = fixture(t),
    plan = buildPlan(
      { target: f.target, categories: Object.keys(catalog.groups), agents: ["pi"] },
      catalog,
    );
  assert.deepEqual(
    catalog.skills
      .filter((entry) => entry.prerequisites.length)
      .map((entry) => [entry.name, entry.prerequisites])
      .sort((a, b) => a[0].localeCompare(b[0])),
    [
      ["background-agents-router", ["background-agents"]],
      ["cleanup-workspaces", ["isolated-workspace"]],
      ["coding-with-rules", ["coding"]],
      ["debloat", ["coding"]],
      ["grill-me", ["grilling"]],
      ["initiative", ["grilling"]],
      ["research", ["grilling"]],
      ["specify", ["grilling"]],
    ],
  );
  const local = plan.entries.filter((entry) => entry.source.type === "local");
  assert.equal(local.length, 25);
  for (const entry of local)
    verifySkillIndependence(join(PACKAGE_ROOT, entry.source.path), entry, plan);
});
