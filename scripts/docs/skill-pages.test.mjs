import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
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
    "background-agents",
    "background-agents-2",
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

test("background workers replace orchestration routing without requiring specialist definitions", () => {
  const text = localInstructions("background-agents");
  assert.match(text, /launch asynchronously/i);
  assert.match(text, /yield the turn/i);
  assert.match(text, /general-purpose workers/i);
  assert.match(
    text,
    /ready independent work, dependencies, available resources, and verified effective runtime limits/,
  );
  assert.match(text, /There is no task-wide launch quota/);
  assert.doesNotMatch(text, /at most three workers and two reviewers/);
  assert.match(text, /Prohibit child delegation/);
  assert.match(text, /durable task/);
  assert.match(text, /inspection/);
  assert.match(text, /failed launch is a blocker/i);
  assert.match(text, /final acceptance/);
  assert.doesNotMatch(text, /^requires:/m);
  const routing = readFileSync(join(root, "AGENTS.md"), "utf8");
  assert.match(routing, /\.agents\/skills\/utility\/background-agents\/SKILL\.md/);
  assert.doesNotMatch(routing, /subagent-orchestration/);
  assert.equal(catalog().byName.has("subagent-orchestration"), false);
  const page = generatedPages().get("skills/background-agents.md");
  assert.match(page, /asynchronous runtime support/);
  assert.match(page, /unsupported inspection or steering/);
});

test("background writers use parent-owned current-worktree assignments", () => {
  const text = localInstructions("background-agents");
  assert.match(text, /The parent assigns the current worktree, branch, and exact writable paths/);
  assert.match(text, /Workers must not create, switch, or remove worktrees or branches/);
  assert.match(text, /references\/write-ownership\.md/);
  const directory = join(root, ".agents/skills/utility/background-agents");
  const ownership = readFileSync(join(directory, "references/write-ownership.md"), "utf8");
  assert.match(ownership, /one active writer per working directory/i);
  assert.match(ownership, /Tests, builds, formatters, and generators that write/);
  assert.match(ownership, /The parent owns commits/);
  assert.match(ownership, /before assigning the next writer/);
  assert.doesNotMatch(
    text + ownership,
    /one isolated sibling workspace|--lane-|temporary-lane cleanup/,
  );
  const entry = catalog().byName.get("background-agents");
  assert.equal(entry.safety, "bounded-child-agents-and-parent-owned-writes");
  assert.ok(
    entry.runtime.includes(
      "Writable workers require a parent-assigned working directory and exclusive write ownership.",
    ),
  );
  const page = generatedPages().get("skills/background-agents.md");
  assert.match(page, /parent-assigned paths/);
  assert.doesNotMatch(page, /Writable lanes require|isolated write ownership/);
});

test("background safeguards define orchestration operations without harness-specific guides", () => {
  const text = localInstructions("background-agents");
  const directory = join(root, ".agents/skills/utility/background-agents");
  assert.match(text, /Prefer integrated tools, actions, or MCPs/);
  assert.match(text, /before choosing external sources/);
  assert.match(text, /Launch a background child/);
  assert.match(text, /Answer a worker question/);
  assert.match(text, /confirm settlement/i);
  assert.match(text, /Verify effective child tools and permissions/);
  for (const name of ["pi", "claude-code", "other"])
    assert.equal(existsSync(join(directory, `references/harnesses/${name}.md`)), false);
  for (const file of [
    "SKILL.md",
    "references/protocol.md",
    "references/acceptance.md",
    "references/write-ownership.md",
  ])
    assert.doesNotMatch(
      readFileSync(join(directory, file), "utf8"),
      /references\/harnesses|pi-subagents|contact_supervisor|subagent_supervisor|Claude Code|OpenCode/,
    );
});

test("background communication uses correlated parent-mediated tools and durable checkpoints", () => {
  const text = localInstructions("background-agents");
  const directory = join(root, ".agents/skills/utility/background-agents");
  const protocol = readFileSync(join(directory, "references/protocol.md"), "utf8");
  assert.match(text, /references\/protocol\.md/);
  for (const field of ["assignment", "run", "request", "ownership", "checkpoint", "next action"])
    assert.match(protocol, new RegExp(field, "i"));
  assert.match(protocol, /queue acceptance, consumption, compliance/);
  assert.match(protocol, /Duplicate, stale, or late/);
  assert.match(protocol, /full transcript/i);
  assert.match(protocol, /last valid checkpoint/i);
  assert.match(protocol, /any natural language, pseudocode, or structured notation/);
});

test("background acceptance covers all agreed criteria without claiming live proof", () => {
  const text = localInstructions("background-agents");
  const directory = join(root, ".agents/skills/utility/background-agents");
  const acceptance = readFileSync(join(directory, "references/acceptance.md"), "utf8");
  assert.match(text, /references\/acceptance\.md/);
  assert.deepEqual(
    [...acceptance.matchAll(/^\| (AC-\d+) \|/gm)].map((match) => match[1]),
    Array.from({ length: 13 }, (_, index) => `AC-${String(index + 1).padStart(2, "0")}`),
  );
  assert.match(acceptance, /separate.*authoriz/i);
  assert.match(acceptance, /not.*runtime proof/i);
  assert.match(text, /Automatic worker relaunch is prohibited, regardless of trigger/);
  const routing = readFileSync(join(root, "AGENTS.md"), "utf8");
  assert.match(
    routing,
    /When background delegation is authorized, before substantial execution or any child launch/,
  );
});

test("background package remains standalone and generated guides preserve its gates", () => {
  const c = catalog();
  const entry = c.byName.get("background-agents");
  verifySkillIndependence(join(root, entry.source.path), entry, {
    repository: c.repository,
    ref: c.ref,
    linkSources: c.skills,
  });
  const pages = generatedPages();
  const guide = pages.get("workflows/delegate-bounded-work.md");
  const profile = pages.get("skills/background-agents.md");
  for (const text of [guide, profile]) {
    assert.match(text, /correlated parent-worker/);
    assert.match(text, /stop confirmation/);
    assert.match(text, /automatic.*relaunch/);
    assert.match(text, /[Ii]nstruction checks do not replace/);
  }
  assert.match(guide, /no lifetime launch quota/);
  assert.match(guide, /checkpoints must work without context telemetry/);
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

test("compact background variant is independent, explicit-only and below the instruction word budget", () => {
  const c = catalog();
  const entry = c.byName.get("background-agents-2");
  assert.ok(entry);
  assert.deepEqual(entry.prerequisites, []);
  assert.equal(entry.selection, "optional");
  const directory = join(root, entry.source.path);
  assert.deepEqual(readdirSync(directory).sort(), ["LICENSE", "README.md", "SKILL.md"]);
  const text = localInstructions(entry.name);
  assert.match(text, /^name: background-agents-2$/m);
  assert.match(text, /^disable-model-invocation: true$/m);
  assert.doesNotMatch(
    text,
    /^requires:|references\/|pi-subagents|contact_supervisor|subagent_supervisor|Claude Code|OpenCode/m,
  );
  assert.ok(
    text.trim().split(/\s+/).length < 2000,
    "Instruction word budget excludes README and license",
  );
  const original = join(root, ".agents/skills/utility/background-agents");
  const originalInstructions = [
    localInstructions("background-agents"),
    ...["acceptance.md", "protocol.md", "write-ownership.md"].map((file) =>
      readFileSync(join(original, "references", file), "utf8"),
    ),
  ].join("\n");
  assert.ok(text.length < originalInstructions.length);
  verifySkillIndependence(directory, entry, {
    repository: c.repository,
    ref: c.ref,
    linkSources: c.skills,
  });
  assert.equal(
    readFileSync(join(directory, "LICENSE"), "utf8"),
    readFileSync(join(root, ".agents/skills/utility/background-agents/LICENSE"), "utf8"),
  );
  const page = generatedPages().get("skills/background-agents-2.md");
  assert.ok(page.includes(notes["background-agents"].details));
  assert.match(page, /Use background-agents-2/);
  assert.ok(
    workflows.find((recipe) => recipe.id === "delegate-bounded-work").optional.includes(entry.name),
  );
  const routing = readFileSync(join(root, "AGENTS.md"), "utf8");
  assert.doesNotMatch(routing, /background-agents-2/);
});

test("compact background variant preserves intent through a central parent-decision rule", () => {
  const text = localInstructions("background-agents-2");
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
