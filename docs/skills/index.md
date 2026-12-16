---
title: "Find a skill"
---

# Find a skill

The catalog contains **30 skills**: 25 local entries and 5 remote-source entries. Search by an exact skill name or start with your task.

![The collection's six groups include local and external skills; grouping is not a runtime dependency.](/diagrams/skill-groups.svg)

[Open interactive diagram](/diagrams/skill-groups.html){class="vp-raw"} · [Download SVG](/diagrams/skill-groups.svg) · [Editable candidate](/diagram-sources/skill-groups.json)

## [Productivity](/groups/productivity)

Research questions, shape initiatives, specify behavior, plan tasks, and learn from results.

- [`initiative`](/skills/initiative) — Turn an idea or research into an agreed brief covering the problem, outcomes, scope, constraints, and success measures.
- [`research`](/skills/research) — Research a question, compare alternatives, or investigate feasibility; report verified evidence, uncertainty, and limits.
- [`specify`](/skills/specify) — Turn agreed decisions into a compact specification with observable behavior, acceptance criteria, constraints, and test boundaries.
- [`plan-tasks`](/skills/plan-tasks) — Divide an agreed specification or clear scope into bounded, verifiable tasks with explicit dependencies and completion evidence.
- [`retro`](/skills/retro) — Review a bounded work period for evidence-backed process improvements, including workflow, instructions, tools, and handoffs.
- [`grill-me`](/skills/grill-me) — A relentless interview to sharpen a plan or design.
- [`grilling`](/skills/grilling) — Stress-test a plan or decision through an explicit interview.
- [`wait-what`](/skills/wait-what) — Explain the current proposal again with simpler language and missing context.

## [Coding](/groups/coding)

Scaffold, implement, test, diagnose, simplify, and review code.

- [`coding`](/skills/coding) — Design, implement, refactor, review, or test code under project conventions, risk-based security, and behavior-focused checks.
- [`coding-with-rules`](/skills/coding-with-rules) — Language-aware coding: resolve the base workflow, then select rules for the languages and file extensions being changed.
- [`scaffold`](/skills/scaffold) — Create source skeletons for an approved feature, validate their structure, and stop before implementing behavior.
- [`code-review`](/skills/code-review) — Review the changes since a fixed point (commit, branch, tag, or merge-base) along two axes: Standards (does the code follow this repo's documented coding standards?) and Spec (does the code match what the originating issue/spec asked for?). Runs both reviews in parallel sub-agents and reports them side by side. Use when the user wants to review a branch, a PR, work-in-progress changes, or asks to "review since X".
- [`systematic-debugging`](/skills/systematic-debugging) — Diagnose bugs, failing tests, regressions, flaky behavior, and unexpected results through evidence, root-cause tracing, and single-hypothesis experiments before proposing fixes. Use for debugging in any language, including failures across component or environment boundaries.
- [`tdd`](/skills/tdd) — Test-driven development. Use when the user wants to build features or fix bugs test-first, mentions "red-green-refactor", or wants integration tests.
- [`debloat`](/skills/debloat) — Prevent overengineering during design; simplify existing code, configuration, or dependencies while preserving required behavior, contracts, security, and operational needs.

## [Documentation](/groups/documentation)

Write technical documentation and explanations, or create editable and interactive diagrams.

- [`asd-ste100-technical`](/skills/asd-ste100-technical) — Technical writing: use ASD-STE100-inspired plain language for software responses and documentation.
- [`caveman`](/skills/caveman) — Concise communication that preserves complete technical substance.
- [`document-project`](/skills/document-project) — Maintain task-based developer documentation during implementation; create or refactor VitePress/MkDocs documentation within approved scope.
- [`unslop`](/skills/unslop) — Remove AI-generated prose patterns while preserving meaning.
- [`excalidraw`](/skills/excalidraw) — Generate paired light and dark SVG diagrams with local Excalidraw rendering and retain editable scene JSON.
- [`archify`](/skills/archify) — Create validated diagrams, explainers, stories, and source-backed Code Analysis workbenches with Archify 3.3.2, including image/SVG/WebM exports.

## [Agentic work](/groups/agentic-work)

Maintain project instructions and write agent-facing guidance.

- [`writing-for-agents`](/skills/writing-for-agents) — Writing documents for agents. Use when creating or editing skills, or modifying AGENTS.md or CLAUDE.md.
- [`sync-my-agents-md`](/skills/sync-my-agents-md) — Generate or update AGENTS.md and selected instruction documents from project evidence and maintained templates.
- [`instruction-maintenance`](/skills/instruction-maintenance) — Audit and propose exact fixes when project instructions, routing metadata, dependencies, or active skills conflict, break, or go stale; wait for human approval before editing.

## [Utility](/groups/utility)

Run background agents, initialize projects, isolate changes, and clean approved workspaces.

- [`init-project`](/skills/init-project) — Initialize or adopt project foundations, TypeScript tooling, or Godot GDScript tooling only when explicitly requested.
- [`isolated-workspace`](/skills/isolated-workspace) — Create a dedicated task branch or bookmark before repository edits. Choose the current checkout or an isolated Git worktree or Jujutsu workspace; ask the user when the location is unclear.
- [`cleanup-workspaces`](/skills/cleanup-workspaces) — Audit integrated Git/Jujutsu workspaces, stale registrations, or authorized temporary lanes; apply only an approved exact cleanup plan.
- [`vcs-workflow`](/skills/vcs-workflow) — Apply Conventional Commits, issue-linked task refs, shared-history safeguards, and PR merge consent when committing or synchronizing Git, Jujutsu, or Mercurial changes.
- [`background-agents`](/skills/background-agents) — Compact background delegation with parent-owned decisions, worker handoffs, and recoverable task state.
- [`background-agents-router`](/skills/background-agents-router) — Route authorized background work to models by task tier.

## [Unpolished](/groups/unpolished)

Staging area for draft skills before promotion to a main category.

This group currently contains no skills.

The YAML catalog is the only authored inventory. Grouping and learning prose reference its IDs; generated pages do not define a second installable collection. See the [catalog reference](/reference/catalog).
