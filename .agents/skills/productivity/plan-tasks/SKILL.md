---
name: plan-tasks
disable-model-invocation: true
description: Divide an agreed specification or clear scope into bounded, verifiable tasks with explicit dependencies and completion evidence.
---

# Plan tasks

Break agreed work into bounded tasks that another implementer can complete and verify without repeating the design discussion.

## 1. Load scope and labeling rules

Read the full specification or agreed scope, relevant comments, and affected code and tests. A separate specification document is optional when direct scope is clear.

For a project-bound plan, load `TASK_LABELING.md` from the project root if it exists. Otherwise load this skill's bundled [TASK_LABELING.md](TASK_LABELING.md). Load only the selected file; project policy replaces the bundled default. If the selected file is unreadable or contradictory, stop and ask.

Draft the task breakdown in chat by default. If recording tasks in a file or tracker per the request or project policy, confirm the exact destination and format before writing.

## 2. Slice into reviewable deliverables

Size each task around one deliverable worth reviewing on its own. Prefer thin, working end-to-end slices over horizontal layers, and keep setup, tests, and documentation with the deliverable that needs them. Small work can stay a single task.

For every task, state:

- The deliverable and its boundaries.
- Covered requirements and inspected paths or interfaces where useful.
- Concrete completion evidence using commands or checks supported by project evidence.
- Outputs needed by later tasks, plus any genuine blockers or unresolved decisions.

For wide refactors that require compatibility, use expand-then-contract sequencing. When intermediate steps cannot pass alone, name their shared integration check instead of claiming each passes independently.

## 3. Check coverage, record, and stop

Confirm that every in-scope requirement maps to a task, dependencies have no cycles, and every completion check actually verifies its deliverable. Keep hard blocking dependencies separate from preferred ordering.

Present the breakdown for review of task sizing and dependencies before writing to a tracker. When recording tasks in an agreed destination, apply the selected labeling policy and use native parent-child and blocking relationships where supported, or task IDs and links in descriptions otherwise.

Stop at the plan and name the first ready task. Planning does not authorize starting implementation or launching workers.
