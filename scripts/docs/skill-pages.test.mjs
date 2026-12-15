import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { catalog, groups, localInstructions, root } from "./data.mjs";
import { availability, generatedPages, installCommand } from "./generate.mjs";
import { workflowGuides, workflows } from "./workflows.mjs";
import { verifyMarkdownIndependence, verifySkillIndependence } from "../skills/independence.mjs";
import { notes } from "./skill-notes.mjs";

const expected = {
  productivity: [
    "initiative",
    "research",
    "specify",
    "plan-tasks",
    "retro",
    "grill-me",
    "grilling",
    "wait-what",
  ],
  coding: [
    "coding",
    "coding-with-rules",
    "scaffold",
    "code-review",
    "systematic-debugging",
    "tdd",
    "debloat",
  ],
  documentation: [
    "asd-ste100-technical",
    "caveman",
    "document-project",
    "unslop",
    "excalidraw",
    "archify",
  ],
  "agentic-work": ["writing-for-agents", "sync-my-agents-md"],
  utility: [
    "init-project",
    "isolated-workspace",
    "cleanup-workspaces",
    "vcs-workflow",
    "background-agents",
    "background-agents-router",
  ],
  unpolished: ["instruction-maintenance"],
};

test("documentation uses the owner's six groups, external memberships and utility initializer", () => {
  assert.deepEqual(
    groups.map((group) => group.id),
    Object.keys(expected),
  );
  for (const group of groups) {
    assert.deepEqual([...group.skills].sort(), [...expected[group.id]].sort(), group.id);
  }
  const documented = groups.flatMap((group) => group.skills);
  assert.equal(documented.length, new Set(documented).size);
  assert.deepEqual(new Set(documented), new Set(catalog().skills.map((entry) => entry.name)));
});

test("model-visible background router adds tier selection to the core", () => {
  const entry = catalog().byName.get("background-agents-router");
  assert.deepEqual(entry.prerequisites, ["background-agents"]);
  const instructions = localInstructions(entry.name);
  assert.match(instructions, /^requires: \["background-agents"\]$/m);
  assert.match(instructions, /^disable-model-invocation: false$/m);
  assert.doesNotMatch(instructions, /`(?:economy|standard|advanced|expert)`/);
  const bundled = readFileSync(join(root, entry.source.path, "MODEL_DELEGATION.md"), "utf8");
  const project = readFileSync(join(root, "MODEL_DELEGATION.md"), "utf8");
  const routes = (map) =>
    map
      .split("\n")
      .filter((line) => line.startsWith("|"))
      .slice(2)
      .map((line) => {
        const cells = line.split("|").map((cell) => cell.trim());
        assert.equal(cells.length, 5, line);
        const [, tier, assignment, pool] = cells;
        assert.ok(tier && assignment, line);
        const models = pool.split(",").map((id) => id.trim());
        for (const id of models) assert.match(id, /^(?:parent|[^\s/]+(?:\/[^\s/]+)+)$/, tier);
        assert.equal(new Set(models).size, models.length, tier);
        return [tier, models];
      });
  assert.ok(routes(bundled).length > 0);
  assert.ok(routes(project).length > 0);
  const custom = `| Tier | Assignment | Models |
| --- | --- | --- |
| quick | Extract | a/b, a/c |
| deep | Review | parent |`;
  assert.deepEqual(routes(custom), [
    ["quick", ["a/b", "a/c"]],
    ["deep", ["parent"]],
  ]);
  for (const invalid of ["", "alias", "a/b,", "a/b, a/b"]) {
    assert.throws(() => routes(custom.replace("a/b, a/c", invalid)), assert.AssertionError);
  }
});

test("background package is complete, model-visible and below the instruction word budget", () => {
  const c = catalog();
  const entry = c.byName.get("background-agents");
  assert.ok(entry);
  assert.equal(c.byName.has("background-agents-2"), false);
  assert.deepEqual(entry.prerequisites, []);
  assert.equal(entry.selection, "optional");
  assert.equal(entry.safety, "bounded-child-agents-and-parent-owned-writes");
  const directory = join(root, entry.source.path);
  assert.deepEqual(readdirSync(directory).sort(), ["LICENSE", "README.md", "SKILL.md"]);
  const text = localInstructions(entry.name);
  assert.match(text, /^name: background-agents$/m);
  assert.match(text, /^disable-model-invocation: false$/m);
  assert.doesNotMatch(
    text,
    /^requires:|references\/|pi-subagents|contact_supervisor|subagent_supervisor|Claude Code|OpenCode/m,
  );
  assert.ok(
    text.trim().split(/\s+/).length < 2000,
    "Instruction budget excludes README and license",
  );
  const readme = readFileSync(join(directory, "README.md"), "utf8");
  assert.match(readme, /^# background-agents$/m);
  assert.match(readme, /--skill background-agents\s*$/m);
  assert.doesNotMatch(readme, /background-agents-2/);
  assert.equal(
    readFileSync(join(directory, "LICENSE"), "utf8"),
    readFileSync(join(root, ".agents/skills/retired/background-agents-v1/LICENSE"), "utf8"),
  );
  verifySkillIndependence(directory, entry, {
    repository: c.repository,
    ref: c.ref,
    linkSources: c.skills,
  });
});

test("background safeguards and profiles use only the canonical active package", () => {
  const supporting = readFileSync(join(root, "docs/workflows/supporting-tools.md"), "utf8");
  assert.match(supporting, /Use parent-mediated worker questions and correlated parent replies/);
  assert.doesNotMatch(supporting, /Use native worker questions/);
  const c = catalog();
  assert.ok(c.skills.every((entry) => !entry.source.path.startsWith(".agents/skills/retired/")));
  const pages = generatedPages();
  const profile = pages.get("skills/background-agents.md");
  assert.equal(pages.has("skills/background-agents-2.md"), false);
  const guide = pages.get("workflows/delegate-bounded-work.md");
  for (const text of [guide, profile]) {
    assert.match(text, /correlated parent-worker/);
    assert.match(text, /stop confirmation/);
    assert.match(text, /automatic.*relaunch/);
    assert.match(text, /[Ii]nstruction checks do not replace/);
  }
  assert.match(guide, /no lifetime launch quota/);
  assert.match(guide, /checkpoints must work without context telemetry/);
  assert.ok(
    !workflows
      .find((recipe) => recipe.id === "delegate-bounded-work")
      .optional.includes("background-agents-2"),
  );
  const routing = readFileSync(join(root, "AGENTS.md"), "utf8");
  assert.match(
    routing,
    /Use an available background-delegation skill when useful, authorized, and permitted by its invocation rules\./,
  );
  assert.doesNotMatch(routing, /background-agents-2/);
});

test("background harness setup and smoke limits stay on the existing skill page", () => {
  const page = generatedPages().get("skills/background-agents.md");
  for (const heading of [
    "### Pi",
    "### Claude Code",
    "### OpenCode",
    "## Basic harness smoke tests",
  ])
    assert.ok(page.includes(heading), heading);
  for (const evidence of [
    "pi install npm:pi-subagents",
    "replyTo",
    'mode: "auto"',
    "worktree: false",
    "isolation: worktree",
    "V1",
    "V2",
    "npx -y",
    "OpenRouter",
  ])
    assert.ok(page.includes(evidence), evidence);
  assert.match(page, /does not prove.*orchestration/);
  assert.match(page, /not.*live-tested/i);
  assert.match(page, /harness-smoke\.mjs/);
  assert.doesNotMatch(page, /\/guide\/background-execution|references\/harnesses/);
  assert.equal(generatedPages().has("guide/background-execution.md"), false);
});

test("background delegation preserves intent through a central parent-decision rule", () => {
  const text = localInstructions("background-agents");
  for (const contract of [
    /Prefer integrated tools, actions, or MCPs/,
    /failure, missing capability, uncertain outcome, retry, fallback/,
    /parent.*decision/i,
    /one writer per working directory/i,
    /including the parent/,
    /symlinks or path traversal/,
    /no task-wide launch quota/i,
    /parent model by default/i,
    /No nested delegation/,
    /yield the turn/,
    /queue acceptance, consumption, and compliance/i,
    /duplicate, stale, or late/i,
    /checkpoint at milestones/i,
    /telemetry is optional/i,
    /Automatic worker relaunch is prohibited/,
    /full transcript/,
    /inspect recorded runs/,
    /Standards and Spec/,
    /passed, failed, blocked, or unrun/,
    /Static checks.*do not prove/,
  ])
    assert.match(text, contract);
});

test("goal-based navigation keeps every existing recipe reachable without changing its URL", () => {
  const pages = generatedPages();
  for (const id of [...workflowGuides.map((guide) => guide.id), "supporting-tools"])
    pages.set(`workflows/${id}.md`, readFileSync(join(root, "docs/workflows", `${id}.md`), "utf8"));
  const reachable = new Set(["index"]);
  for (const id of reachable) {
    const page = pages.get(`workflows/${id}.md`);
    assert.ok(page, `Missing reachable workflow: ${id}`);
    for (const [, target] of page.matchAll(/\]\(\/workflows\/([a-z-]+)(?:#[^)]*)?\)/g))
      reachable.add(target);
  }
  assert.equal(workflows.length, 25);
  for (const recipe of workflows) {
    assert.ok(groups.some((group) => group.id === recipe.group));
    assert.ok(reachable.has(recipe.id), recipe.id);
    assert.ok(pages.has(`workflows/${recipe.id}.md`), recipe.id);
    assert.ok(
      pages.get(`groups/${recipe.group}.md`).includes(`/workflows/${recipe.id}`),
      recipe.id,
    );
  }
});

test("each skill page has exactly one command selecting only its own catalog skill", () => {
  const pages = generatedPages();
  for (const entry of catalog().skills) {
    const page = pages.get(`skills/${entry.name}.md`);
    const installation = page.split("\n## Install this skill\n")[1]?.split("\n## ")[0];
    assert.ok(installation, entry.name);
    const commands = [...installation.matchAll(/```sh\n([^]*?)\n```/g)].map((match) => match[1]);
    assert.equal(commands.length, 1, entry.name);
    assert.equal(commands[0], entry.install.argv.join(" "), entry.name);
    const skillAcquisitions = [...page.matchAll(/^npx -y skills@[^\n]+$/gm)].map(
      (match) => match[0],
    );
    assert.deepEqual(skillAcquisitions, [entry.install.argv.join(" ")], entry.name);
    const argv = commands[0].split(/\s+/);
    assert.deepEqual(argv.slice(0, 2), ["npx", "-y"]);
    assert.equal(argv.filter((arg) => arg === "--skill").length, 1);
    const selector = argv.indexOf("--skill");
    assert.equal(argv[selector + 1], entry.name);
    assert.ok(!argv[selector + 2] || argv[selector + 2].startsWith("--"));
    assert.equal(argv.includes("--all"), false);
    assert.match(page, /## Install this skill/);
    assert.ok(page.includes(`This command selects only \`${entry.name}\``));
  }
});

test("instruction review is explicit, evidence-based, and separate from installation", () => {
  const page = generatedPages().get("skills/sync-my-agents-md.md");
  assert.match(page, /Inspect project evidence/);
  assert.match(page, /explicit policy coverage/);
  for (const policy of ["simplicity/reuse", "installed-skill selection", "orchestration"]) {
    assert.ok(page.includes(policy), policy);
  }
  assert.match(page, /show exact diffs before editing/);
  assert.match(page, /Do not install skills or impose a template bundle/);
  assert.match(page, /Missing required skills stop the affected phase/);
});

test("every individual profile contains only self and declared required-skill references", () => {
  const c = catalog(),
    pages = generatedPages(),
    plan = { repository: c.repository, ref: c.ref, linkSources: c.skills };
  for (const entry of c.skills) {
    const page = pages.get(`skills/${entry.name}.md`);
    assert.equal(Object.hasOwn(notes[entry.name], "companions"), false);
    assert.doesNotMatch(page, /Useful combinations|optional companions|\/workflows\//);
    verifyMarkdownIndependence(page, entry, plan, `skills/${entry.name}.md`, { profile: true });
  }
});
test("required instructions have separate install links instead of widening the selected command", () => {
  const pages = generatedPages();
  assert.match(pages.get("skills/coding-with-rules.md"), /\/skills\/coding#install-this-skill/);
  assert.match(pages.get("skills/research.md"), /\/skills\/grilling#install-this-skill/);
  assert.match(pages.get("skills/sync-my-agents-md.md"), /personal installation/);
});

test("installation commands reject broadened selection and quote source arguments", () => {
  const entry = {
    name: "example",
    install: { argv: ["npx", "-y", "skills@1.7.4", "add", "owner/repo", "--skill", "example"] },
  };
  for (const argv of [
    entry.install.argv.slice(0, 5),
    [...entry.install.argv, "second-skill"],
    [...entry.install.argv, "--all"],
    [...entry.install.argv.slice(0, 4), "--all", ...entry.install.argv.slice(5)],
    [...entry.install.argv.slice(0, 4), "owner/repo\n--all", ...entry.install.argv.slice(5)],
    [...entry.install.argv.slice(0, 6), "different"],
  ])
    assert.throws(() => installCommand({ ...entry, install: { argv } }), /select only example/);
  const quoted = [...entry.install.argv];
  quoted[4] = "owner's source";
  assert.equal(
    installCommand({ ...entry, install: { argv: quoted } }),
    "npx -y skills@1.7.4 add 'owner'\"'\"'s source' --skill example",
  );
});

test("reviewed variants identify maintained files while unchanged interview and writing guidance stay upstream", () => {
  const c = catalog(),
    pages = generatedPages();
  for (const name of ["code-review", "tdd"]) {
    const entry = c.byName.get(name),
      page = pages.get(`skills/${name}.md`);
    assert.equal(entry.source.type, "local");
    assert.match(entry.upstream.revision, /^[a-f0-9]{40}$/);
    assert.match(page, /Upstream-derived; maintained here/);
    assert.match(page, /Read the authoritative skill instructions/);
    assert.match(page, /maintained local copy/);
    assert.doesNotMatch(page, /not a reviewed installed adaptation/);
    assert.match(localInstructions(name), new RegExp("^name: " + name + "$", "m"));
  }
  const grill = c.byName.get("grill-me");
  assert.equal(grill.kind, "upstream");
  assert.equal(grill.source.type, "github");
  assert.equal(grill.adaptation, undefined);
  assert.match(pages.get("skills/grill-me.md"), /Upstream-only; approved external setup/);
  assert.match(
    pages.get("skills/grill-me.md"),
    /fcf0071560d32913c9d4f820e0d7ca467c881619\/skills\/productivity\/grill-me --skill grill-me/,
  );
  assert.throws(() => localInstructions("grill-me"), /No local instructions/);
  const writing = c.byName.get("writing-for-agents");
  assert.equal(writing.kind, "upstream");
  assert.equal(writing.source.type, "github");
  assert.equal(writing.adaptation, undefined);
  assert.match(pages.get("skills/writing-for-agents.md"), /Upstream-only; approved external setup/);
  assert.throws(() => localInstructions("writing-for-agents"), /No local instructions/);
});
test("future unprepared remote variants still show a review-required warning", () => {
  assert.equal(
    availability({ kind: "adapted", source: { type: "github" } }),
    "Pinned upstream input; adaptation required",
  );
});

test("native recipe labels fit the pinned renderer node budget", () => {
  // Conservative ASCII budget for native workflow nodes capped at 200px.
  for (const recipe of workflows) {
    for (const step of recipe.steps) {
      assert.match(step.label, /^[\x20-\x7E]+$/);
      assert.ok(step.label.length <= 28, recipe.id + ": " + step.label);
    }
  }
});

test("source inspection follows grouped catalog paths even when the documentation group differs", () => {
  assert.match(localInstructions("coding"), /^name: coding$/m);
  assert.match(localInstructions("init-project"), /^name: init-project$/m);
  assert.throws(() => localInstructions("grilling"), /No local instructions/);
});
