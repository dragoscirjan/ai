---
name: plan-tasks
disable-model-invocation: true
description: Divide an agreed specification or clear scope into bounded, verifiable tasks with explicit dependencies and completion evidence.
---

# Plan tasks

Slice agreed work into bounded tasks that another implementer can finish and verify without repeating the design discussion.

1. **Load scope and labels.** Read the spec or scope and affected code. For project work, load the project root's `TASK_LABELING.md` if present, otherwise load [TASK_LABELING.md](TASK_LABELING.md), never both. Stop and ask if the selected file is unreadable or contradictory.
2. **Slice by deliverable.** Size each task as one independently reviewable **vertical slice**, keeping setup, tests, and docs inside the slice that needs them. Small scope can stay a single task. For compatibility-sensitive refactors, use **expand-contract** steps and name the shared integration check when intermediate steps cannot pass alone.
3. **Define every task.** Give each task:
   - **Deliverable.** What ships and its explicit boundaries.
   - **Anchors.** Covered requirement IDs and inspected paths or interfaces.
   - **Proof.** Exact, project-verified commands or checks that prove completion.
   - **Dependencies.** Hard **blockers**, distinct from preferred order, and outputs needed by later tasks.
4. **Audit, record, and stop.** Verify every in-scope requirement maps to a task, dependencies have no cycles, and every proof tests its deliverable.

Draft in chat by default and confirm sizing before writing to a tracker. When writing, apply the loaded labeling policy and use native parent-child and blocking links where supported, or task IDs in descriptions otherwise. Stop at the plan and name the first ready task.
