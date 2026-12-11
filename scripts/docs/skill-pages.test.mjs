import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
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
  utility: ["init-project", "isolated-workspace", "cleanup-workspaces", "background-agents"],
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
  const pi = readFileSync(join(directory, "references/harnesses/pi.md"), "utf8");
  const claude = readFileSync(join(directory, "references/harnesses/claude-code.md"), "utf8");
  assert.match(pi, /worktree: false/);
  assert.match(claude, /Do not request `isolation: worktree`/);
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

test("background harness guidance selects one guide without loading other runtimes", () => {
  const text = localInstructions("background-agents");
  const directory = join(root, ".agents/skills/utility/background-agents");
  assert.match(text, /Read only the guide for the active harness/);
  assert.match(text, /Do not load the other harness guides/);
  assert.doesNotMatch(text, /references\/harnesses\.md/);
  const references = [...text.matchAll(/\]\((references\/harnesses\/[^)]+)\)/g)].map(
    (match) => match[1],
  );
  for (const name of ["pi", "claude-code", "other"])
    assert.ok(references.includes(`references/harnesses/${name}.md`), name);
  for (const reference of references) assert.ok(existsSync(join(directory, reference)), reference);
  assert.equal(existsSync(join(directory, "references/harnesses.md")), false);
  const pi = readFileSync(join(directory, "references/harnesses/pi.md"), "utf8");
  const claude = readFileSync(join(directory, "references/harnesses/claude-code.md"), "utf8");
  const other = readFileSync(join(directory, "references/harnesses/other.md"), "utf8");
  assert.doesNotMatch(pi, /code\.claude\.com|^## Claude Code/m);
  assert.doesNotMatch(claude, /subagents_enable|pi-subagents/);
  assert.match(other, /Inspect the available tools/);
  assert.match(other, /Do not invent commands/);
});

test("background communication uses correlated parent-mediated tools and durable checkpoints", () => {
  const text = localInstructions("background-agents");
  const directory = join(root, ".agents/skills/utility/background-agents");
  const protocol = readFileSync(join(directory, "references/protocol.md"), "utf8");
  const pi = readFileSync(join(directory, "references/harnesses/pi.md"), "utf8");
  assert.match(text, /references\/protocol\.md/);
  for (const field of ["assignment", "run", "request", "ownership", "checkpoint", "next action"])
    assert.match(protocol, new RegExp(field, "i"));
  assert.match(protocol, /queue acceptance, consumption, compliance/);
  assert.match(protocol, /Duplicate, stale, or late/);
  assert.match(protocol, /full transcript/i);
  assert.match(protocol, /last valid checkpoint/i);
  assert.match(protocol, /any natural language, pseudocode, or structured notation/);
  for (const tool of ["contact_supervisor", "subagent_supervisor", "replyTo"])
    assert.ok(pi.includes(tool), tool);
  assert.match(pi, /mode: "auto"/);
  assert.match(pi, /compaction abort/i);
  assert.match(pi, /compatibility.*blocked/i);
  assert.match(pi, /not.*end-to-end tested/i);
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
  assert.match(
    text,
    /Automatic steering recovery and automatic retained-session relaunch after a compaction abort are prohibited/,
  );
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
    assert.match(text, /compatibility remains blocked/);
  }
  assert.match(guide, /no lifetime launch quota/);
  assert.match(guide, /checkpoints must work without context telemetry/);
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
    const commands = [...page.matchAll(/```sh\n([^]*?)\n```/g)].map((match) => match[1]);
    assert.equal(commands.length, 1, entry.name);
    assert.equal(commands[0], entry.install.argv.join(" "), entry.name);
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
