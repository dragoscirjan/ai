import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { parse, stringify } from "yaml";
import {
  CATALOG_PATH,
  PACKAGE_ROOT,
  closure,
  frontmatter,
  loadCatalog,
  parseYaml,
  safeRelative,
} from "./catalog.mjs";

test("maintained packages contain their own complete legal files for standalone acquisition", () => {
  const c = loadCatalog(CATALOG_PATH, PACKAGE_ROOT),
    own = c.skills.filter((entry) => entry.source.type === "local");
  assert.equal(own.length, 25);
  for (const entry of own) {
    assert.ok(
      readFileSync(join(PACKAGE_ROOT, entry.source.path, "README.md"), "utf8").includes("## Usage"),
    );
    for (const file of entry.legal ?? []) {
      assert.deepEqual(
        readFileSync(join(PACKAGE_ROOT, file.path)),
        readFileSync(join(PACKAGE_ROOT, entry.source.path, file.target)),
      );
    }
  }
});
function changed(t, mutate) {
  const directory = mkdtempSync(join(tmpdir(), "skill-catalog-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const data = parse(readFileSync(CATALOG_PATH, "utf8"));
  mutate(data);
  const path = join(directory, "catalog.yaml");
  writeFileSync(path, stringify(data));
  return path;
}
function retirementFixture(t, useGit = false) {
  const directory = mkdtempSync(join(tmpdir(), "retired-skill-inventory-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const catalog = loadCatalog();
  const writeSkill = (path, text) => {
    const file = join(directory, path, "SKILL.md");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  for (const entry of catalog.skills.filter((entry) => entry.source.type === "local"))
    writeSkill(
      entry.source.path,
      `---\nname: ${entry.name}\ndescription: "Inventory fixture"\n${entry.prerequisites.length ? `requires: ${JSON.stringify(entry.prerequisites)}\n` : ""}---\n`,
    );
  const archived = ".agents/skills/retired/background-agents-v1";
  writeSkill(archived, "Archived historical content, intentionally invalid as an active skill.\n");
  if (useGit) {
    for (const args of [
      ["init", "--quiet", directory],
      ["-C", directory, "add", "--", ".agents/skills"],
    ]) {
      const git = spawnSync("git", args, { encoding: "utf8" });
      assert.equal(git.status, 0, git.stderr);
    }
  }
  writeSkill(".agents/skills/retired/another-archive", "Another inactive snapshot.\n");
  return { directory, catalog, writeSkill, archived };
}

for (const useGit of [false, true])
  test(`retired skills are excluded from ${useGit ? "Git-backed" : "filesystem"} source inventory and CLI output`, (t) => {
    const fixture = retirementFixture(t, useGit);
    const actual = loadCatalog(CATALOG_PATH, fixture.directory);
    assert.deepEqual(
      actual.skills.map((entry) => entry.name),
      fixture.catalog.skills.map((entry) => entry.name),
    );
    const cli = spawnSync(
      process.execPath,
      [
        join(PACKAGE_ROOT, "scripts/skills/sync.mjs"),
        "list",
        "--source-root",
        fixture.directory,
        "--json",
      ],
      { cwd: fixture.directory, encoding: "utf8" },
    );
    assert.equal(cli.status, 0, cli.stderr);
    const result = JSON.parse(cli.stdout);
    assert.deepEqual(
      result.skills.map((entry) => entry.name),
      fixture.catalog.skills.map((entry) => entry.name),
    );
    assert.doesNotMatch(cli.stdout, /background-agents-v1|another-archive/);
    assert.match(
      readFileSync(join(fixture.directory, fixture.archived, "SKILL.md"), "utf8"),
      /Archived historical content/,
    );
  });

test("retired skill exclusion does not hide other unregistered source directories", (t) => {
  const fixture = retirementFixture(t);
  fixture.writeSkill(
    ".agents/skills/retired-tools/not-in-catalog",
    "---\nname: not-in-catalog\ndescription: A normal unregistered skill\n---\n",
  );
  assert.throws(() => loadCatalog(CATALOG_PATH, fixture.directory), /Catalog coverage differs/);
});

for (const [label, name, path] of [
  ["local archive", "background-agents", ".agents/skills/retired/background-agents"],
  ["root archive", "background-agents", ".agents/skills/retired"],
  ["remote archive", "archify", ".agents/skills/retired/archify"],
])
  test(`retired skills cannot enter the published catalog through a ${label}`, (t) => {
    const pathToCatalog = changed(t, (data) => {
      const entry = data.skills[name];
      entry.source.path = path;
      entry.install.argv[4] = `${entry.source.repository ?? data.repository}/tree/${entry.source.revision ?? data.ref}/${path}`;
    });
    assert.throws(() => loadCatalog(pathToCatalog), /Retired skills cannot be catalogued/);
  });

test("catalog covers every tracked/local skill and six shared groups", () => {
  const c = loadCatalog(CATALOG_PATH, PACKAGE_ROOT);
  assert.equal(c.skills.length, 30);
  assert.equal(Object.keys(c.groups).length, 6);
  assert.equal(c.byName.has("sync-my-skills"), false);
  assert.equal(c.byName.get("sync-my-agents-md").scope, "both");
  assert.deepEqual(c.byName.get("sync-my-agents-md").prerequisites, []);
  assert.deepEqual(closure(["coding-with-rules"], c), ["coding", "coding-with-rules"]);
});
test("vcs-workflow is a model-invoked independent skill with four backend references", () => {
  const c = loadCatalog(CATALOG_PATH, PACKAGE_ROOT);
  const entry = c.byName.get("vcs-workflow");
  assert.deepEqual(entry.source, {
    type: "local",
    path: ".agents/skills/coding/vcs-workflow",
  });
  assert.equal(entry.category, "version-control");
  assert.deepEqual(entry.prerequisites, []);
  assert.deepEqual(closure(["vcs-workflow"], c), ["vcs-workflow"]);
  const source = readFileSync(join(PACKAGE_ROOT, entry.source.path, "SKILL.md"), "utf8");
  const metadata = parse(source.match(/^---\r?\n([\s\S]*?)\r?\n---/)[1]);
  assert.equal(metadata.name, "vcs-workflow");
  assert.notEqual(metadata["disable-model-invocation"], true);
  assert.deepEqual(readdirSync(join(PACKAGE_ROOT, entry.source.path, "references")).sort(), [
    "git.md",
    "jj+git.md",
    "jj.md",
    "mercurial.md",
  ]);
});
for (const [label, text] of [
  ["duplicates", "key: 1\nkey: 2"],
  ["aliases", "one: &a [1]\ntwo: *a"],
  ["tags", "key: !unknown value"],
  ["merge", "key: {<<: {other: 1}}"],
  ["unsafe keys", '"__proto__": value'],
])
  test(`YAML rejects ${label}`, () => assert.throws(() => parseYaml(text)));
test("Archify 3.3.2 is pinned with complete legal records and no extra skill dependency", () => {
  const c = loadCatalog(),
    entry = c.byName.get("archify");
  assert.equal(entry.kind, "upstream");
  assert.deepEqual(entry.source, {
    type: "github",
    repository: "https://github.com/tt-a1i/archify",
    revision: "a0199aab7bc1e87821c286f9b297afb8f98894ec",
    path: "archify",
  });
  assert.ok(
    entry.install.argv.includes(
      "https://github.com/tt-a1i/archify/tree/a0199aab7bc1e87821c286f9b297afb8f98894ec/archify",
    ),
  );
  assert.deepEqual(entry.prerequisites, []);
  assert.equal(c.byName.has("archify-pr"), false);
  assert.deepEqual(
    entry.legal.map((file) => file.target),
    [
      "LICENSE",
      "LICENSE-MIT",
      "NOTICE",
      "THIRD_PARTY_NOTICES.md",
      "assets/JetBrainsMono-OFL.txt",
      "explainer/vendor/pele/LICENSE",
      "modules/code-analysis/LICENSE",
      "modules/code-analysis/NOTICE",
      "modules/code-analysis/extract/py/upstream/LICENSE.txt",
      "modules/code-analysis/import/vendor/CODEQL-LICENSE.txt",
      "modules/code-analysis/import/vendor/OASIS-LICENSE.md",
      "modules/code-analysis/overlay/vendor/THREE-LICENSE.txt",
      "modules/code-analysis/test/fixtures/vue-2532.LICENSE",
      "modules/code-analysis/vendor/LICENSES.txt",
      "story/vendor/entities-LICENSE.txt",
      "story/vendor/parse5-LICENSE.txt",
    ],
  );
});
test("instruction synchronization keeps workflow in the skill and content guidance in templates", () => {
  const directory = join(PACKAGE_ROOT, ".agents/skills/agentic-work/sync-my-agents-md");
  const text = readFileSync(join(directory, "SKILL.md"), "utf8");
  const meta = frontmatter(text, "sync-my-agents-md");

  assert.equal(meta["disable-model-invocation"], true);
  assert.equal(meta.requires, undefined);
  assert.equal((text.match(/^\d+\. /gm) ?? []).length, 2);
  assert.ok(text.includes("templates/*.template.md"));
  assert.match(text, /relative to this skill/);
  assert.doesNotMatch(
    text,
    /starting with the authoring instructions in|^# Authoring instructions$|^## This output$/m,
  );
  assert.doesNotMatch(text, /templates\/README\.md/);

  for (const requirement of [
    "Only `AGENTS.md` is mandatory.",
    "ask whether to keep or delete",
    "exact diff",
    "explicit approval",
    "Use no remote substitutes.",
    "No change is a valid result.",
  ]) {
    assert.ok(text.includes(requirement), requirement);
  }

  const templates = join(directory, "templates");
  const names = readdirSync(templates).filter((name) => name.endsWith(".template.md"));

  assert.ok(names.includes("AGENTS.template.md"));
  assert.throws(() => readFileSync(join(templates, "README.md"), "utf8"), { code: "ENOENT" });

  for (const name of names) {
    const template = readFileSync(join(templates, name), "utf8");
    assert.doesNotMatch(
      template,
      /^# (?:Authoring instructions|Output)$|Generation contract|Generation prerequisites?:|Applicability:/im,
      name,
    );
    for (const [, field] of template.matchAll(/\{\{([A-Z_]+)\}\}/g)) {
      assert.match(template, new RegExp(`<!-- ${field}: [^\\n]+ -->`), `${name}: ${field}`);
    }
  }
});
test("instruction synchronization accounts for policy without adding skill dependencies", () => {
  const directory = join(PACKAGE_ROOT, ".agents/skills/agentic-work/sync-my-agents-md");
  const instructions = readFileSync(join(directory, "SKILL.md"), "utf8");
  const coverage = readFileSync(join(directory, "references/policy-coverage.md"), "utf8");
  const template = readFileSync(join(directory, "templates/AGENTS.template.md"), "utf8");

  assert.match(instructions, /\[policy coverage review\]\(references\/policy-coverage\.md\)/);
  assert.match(instructions, /Recheck the policy coverage record and mandatory-route availability/);
  assert.equal(frontmatter(instructions, "sync-my-agents-md").requires, undefined);
  for (const status of ["Inherited", "Approved new", "Inapplicable", "Unresolved"]) {
    assert.ok(coverage.includes(`**${status}:**`), status);
  }
  for (const policy of ["Simplicity and reuse", "Installed-skill selection", "Orchestration"]) {
    const rows = coverage.split("\n").filter((line) => line.startsWith(`| ${policy} `));
    assert.equal(rows.length, 3, `${policy}: review and both examples`);
  }
  for (const policy of ["simplicity/reuse", "installed-skill selection", "orchestration"]) {
    assert.ok(template.includes(policy), policy);
  }
  assert.match(coverage, /It is not a new mandatory project document/);
  assert.match(coverage, /Existing policy can be inherited but blocked/);
  assert.match(coverage, /conflicts with template defaults/);
  assert.match(coverage, /A no-change result is valid/);
  assert.match(coverage, /not an executed generation test/);
});
test("background delegation guidance preserves authorization and invocation limits", () => {
  const entry = readFileSync(join(PACKAGE_ROOT, "AGENTS.md"), "utf8");
  const template = readFileSync(
    join(
      PACKAGE_ROOT,
      ".agents/skills/agentic-work/sync-my-agents-md/templates/AGENTS.template.md",
    ),
    "utf8",
  );
  assert.match(
    entry,
    /When background delegation is authorized, before substantial execution or any child launch/,
  );
  assert.match(
    entry,
    /Read and follow `\.agents\/skills\/utility\/background-agents\/SKILL\.md`\./,
  );
  assert.match(
    entry,
    /Respect its explicit-selection and runtime requirements; this route does not authorize delegation\./,
  );
  assert.match(
    template,
    /Use an available background-delegation skill when useful, authorized, and permitted by its invocation rules\./,
  );
});
test("license defaults stay data-only and contributor rules are emitted outside placeholders", () => {
  const coding = join(PACKAGE_ROOT, ".agents/skills/coding/coding");
  assert.deepEqual(
    readFileSync(join(coding, "PERMITED_LICENSES.md"), "utf8").trim().split(/\r?\n/),
    [
      "- 0BSD",
      "- Apache-2.0",
      "- BSD-2-Clause",
      "- BSD-3-Clause",
      "- BlueOak-1.0.0",
      "- CC-BY-3.0",
      "- CC-BY-4.0",
      "- CC0-1.0",
      "- ISC",
      "- MIT",
      "- Python-2.0",
      "- Unlicense",
    ],
  );
  const template = readFileSync(
    join(
      PACKAGE_ROOT,
      ".agents/skills/agentic-work/sync-my-agents-md/templates/CONTRIBUTING.template.md",
    ),
    "utf8",
  ).replace(/<!--[\s\S]*?-->/g, "");
  assert.match(template, /^- Prefer .*maintained modules over writing replacements\./m);
  assert.match(
    template,
    /^- Before adopting third-party code, use the project-root `PERMITED_LICENSES\.md`\./m,
  );
  assert.match(
    template,
    /License eligibility grants neither installation approval nor permission to change project policy or enforcement\./,
  );
  const instructions = readFileSync(join(coding, "SKILL.md"), "utf8");
  assert.match(
    instructions,
    /Prefer adequate existing project code, platform features, and maintained modules over writing replacements\./,
  );
  assert.doesNotMatch(instructions, /PERMITED_LICENSES\.md/);
});
test("the old instruction skill name is deprecated without an automatic migration", () => {
  const c = loadCatalog(CATALOG_PATH, PACKAGE_ROOT);
  assert.equal(c.byName.has("sync-my-agents"), false);
  assert.deepEqual(c.deprecations["sync-my-agents"].replacements, ["sync-my-agents-md"]);
  assert.match(c.deprecations["sync-my-agents"].reason, /Do not migrate or remove/);
});

test("YAML size and nesting are bounded", () => {
  assert.throws(() => parseYaml("x".repeat(1024 * 1024 + 1)), /size/);
  assert.throws(() => parseYaml("[".repeat(45) + "0" + "]".repeat(45)), /nested/);
});
for (const path of [
  "../secret",
  "/absolute",
  "C:/private",
  "foo\\bar",
  "one//two",
  "./one",
  "one/../two",
  "a\nfile",
])
  test(`relative paths reject ${JSON.stringify(path)}`, () =>
    assert.throws(() => safeRelative(path)));
for (const [label, mutate] of [
  [
    "schema",
    (c) => {
      c.schemaVersion = 99;
    },
  ],
  [
    "unknown field",
    (c) => {
      c.installEverything = true;
    },
  ],
  [
    "credential URL",
    (c) => {
      c.repository = "https://token@github.com/owner/repo";
    },
  ],
  [
    "unpinned source",
    (c) => {
      c.skills.archify.source.revision = "main";
    },
  ],
  [
    "unsafe source",
    (c) => {
      c.skills.coding.source.path = "../../bad";
    },
  ],
  [
    "shell recipe",
    (c) => {
      c.skills.coding.install.argv[0] = "sh";
    },
  ],
  [
    "missing npx consent",
    (c) => {
      c.skills.coding.install.argv.splice(1, 1);
    },
  ],
  [
    "incorrect recipe source",
    (c) => {
      c.skills.coding.install.argv[4] = "https://github.com/elsewhere/other";
    },
  ],
  [
    "project global install",
    (c) => {
      c.skills.coding.install.argv.push("--global");
    },
  ],
  [
    "unknown prerequisite",
    (c) => {
      c.skills.coding.prerequisites = ["missing"];
    },
  ],
  [
    "dependency cycle",
    (c) => {
      c.skills.coding.prerequisites = ["coding-with-rules"];
    },
  ],
  [
    "group omission",
    (c) => {
      c.groups.coding.skills.pop();
    },
  ],
  [
    "duplicate group member",
    (c) => {
      c.groups.utility.skills.push("coding");
    },
  ],
  [
    "unknown group",
    (c) => {
      c.groups.another = c.groups.coding;
    },
  ],
  [
    "unknown group member",
    (c) => {
      c.groups.coding.skills.push("missing");
    },
  ],
  [
    "invalid replacement",
    (c) => {
      c.deprecations["sync-my-skills"].replacements = ["missing"];
    },
  ],
  [
    "removed bundle configuration",
    (c) => {
      c.instructionTemplates = { enabled: true };
    },
  ],
])
  test(`catalog rejects ${label}`, (t) => assert.throws(() => loadCatalog(changed(t, mutate))));
test("ambiguous source URLs and missing personal global scope are rejected", (t) => {
  assert.throws(
    () =>
      loadCatalog(
        changed(t, (c) => {
          c.skills.coding.source.path = "skill#other";
        }),
      ),
    /unambiguous/,
  );
  assert.throws(
    () =>
      loadCatalog(
        changed(t, (c) => {
          c.skills["sync-my-agents-md"].install.argv.pop();
        }),
      ),
    /catalogued source/,
  );
});
test("source coverage rejects undeclared frontmatter prerequisites", (t) => {
  const path = changed(t, (c) => {
    c.skills["coding-with-rules"].prerequisites = [];
  });
  assert.throws(() => loadCatalog(path, PACKAGE_ROOT), /declared prerequisite/);
});
for (const requires of [
  "requires: []",
  "requires: [coding]",
  "requires:\n  - coding",
  'require: ["coding"]',
])
  test(`frontmatter rejects ${JSON.stringify(requires)}`, () =>
    assert.throws(() =>
      frontmatter(`---\nname: example\ndescription: Example.\n${requires}\n---\n`, "example"),
    ));
test("frontmatter accepts one inline JSON requirement array", () => {
  assert.deepEqual(
    frontmatter('---\nname: example\ndescription: Example.\nrequires: ["coding"]\n---\n', "example")
      .requires,
    ["coding"],
  );
});
