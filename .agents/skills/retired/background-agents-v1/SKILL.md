---
name: background-agents
description: "When background delegation is authorized, keep the main agent available by assigning substantial work to task-scoped workers, tracking progress, and assessing concise results."
compatibility: Requires asynchronous child-agent execution, completion delivery, correlated parent-worker communication, stop confirmation, and approved durable task storage. The selected mode must prevent automatic relaunches. Writable workers require a parent-assigned working directory and exclusive write ownership.
metadata:
  author: dragoscirjan
  version: "1.1.0"
  opencode/slash: "true"
---

# Background agents

Delegate substantial execution to focused, fresh-context, general-purpose workers. The parent keeps conversation, coordination, decisions, integration, and final acceptance. Delegate tightly coupled work together; parallelism and a specialist roster are not required.

## 1. Confirm authority and capabilities

Require delegation authority from the user or applicable project instructions. Installation grants no delegation, edits, experiments, setup, or publication authority. Require workers to obey every approval gate and permission ceiling. Verify effective child tools and permissions; do not assume the runtime inherits those restrictions.

Use the harness's default child-delegation interfaces for orchestration. Prefer integrated tools, actions, or MCPs for each operation below before choosing external sources.

| Operation                             | Required evidence                                      |
| ------------------------------------- | ------------------------------------------------------ |
| Launch a background child             | Child/run identity and return before completion        |
| Receive completion and inspect status | Outcome associated with that child                     |
| Receive a worker question             | Request identity and parent delivery                   |
| Answer a worker question              | Reply correlated with the pending request              |
| Send changed instructions             | Targeted child and delivery receipt                    |
| Request a stop and confirm settlement | Stop result and confirmation that write activity ended |
| Preserve task state                   | Approved persistent artifact storage                   |

Verify the selected interfaces meet these requirements and effective execution limits before dispatch. Check live inspection separately.

Missing required support or a failed launch is a blocker. Preserve run state and partial effects; ask for an execution-mode decision rather than silently using foreground execution, another launcher, or a long parent-owned job. Source documentation is not runtime proof.

## 2. Bound and record assignments

Choose staffing from ready independent work, dependencies, available resources, and verified effective runtime limits. Record the applicable constraints and every launch attempt, including failures, cancellations, and replacements. There is no task-wide launch quota. If a safe execution limit cannot be established, stop dispatch and ask the owner. Respect configured budgets and permission ceilings; failure never authorizes a retry, an increased limit, or a different execution mode. Prohibit child delegation in every assignment.

The parent assigns the current worktree, branch, and exact writable paths. Workers must not create, switch, or remove worktrees or branches. Use one active writer per working directory, including mutating tests and builds. Run readers concurrently only against stable inputs; keep dependencies sequential. Before assigning writes, follow [parent-owned write assignments](references/write-ownership.md).

Use the parent model by default; record justification for alternatives and respect access restrictions. Verify effective context/model settings rather than assuming a worker profile inherits them. Use fresh contexts, including independent reviews.

Before launch, follow the [communication and durable task contract](references/protocol.md). Record the assignment, authority, acceptance criteria, limits, dependencies, ownership, and next action in approved storage. Give each worker a self-contained brief and supported parent communication tools. No nested delegation, direct owner questions, commits, workspace management, pushing, merging, releasing, or final acceptance.

## 3. Launch, yield, and communicate

Launch asynchronously with the assigned directory. Record the run ID, tell the user what is running and how supported inspection and controls work, then yield the turn. Do not block or busy-poll for completion, or duplicate the worker's investigation. For authorized headless execution, use the runtime's documented event loop instead of claiming interactive availability.

Completion delivery is a wake-up event, not automatic acceptance. Reconcile the task record and dispatch ready dependent work within authority and effective limits. If only workers remain active, record the next wake-up event and yield.

Answer user questions at supported runtime boundaries. Distinguish a separate question from a changed assignment. Use correlated parent-mediated questions and replies; steering is not a reply to a pending question. Record revised scope, target, request, receipt, and resulting behavior. Queue acceptance, consumption, and compliance are different facts. Report unsupported controls, missing receipts, and uncertain effects.

Stop affected work before conflicting reassignment. A stop request does not prove settlement. Keep progress concise and evidence-backed; detailed logs belong in artifacts. A read-only observer is not interactive attachment.

## 4. Checkpoint and transfer control

Checkpoint at milestones and before planned handoff or replacement. Optional context telemetry can trigger an earlier checkpoint; absence of telemetry must not prevent progress. Follow the durable record and handoff contract, keeping secrets and full transcripts out.

Only the parent may authorize and launch a successor. Automatic worker relaunch is prohibited, regardless of trigger. An uncertain stop blocks write-ownership transfer.

Inspect the previous worker's checkpoint, settlement evidence, and partial changes before transfer. A fresh successor receives the concise handoff and relevant references, not the full predecessor transcript. Revalidate changing state and reconcile uncertain effects before continuing. After a crash, use the last valid checkpoint; after parent reconnection, inspect recorded runs before relaunching anything.

## 5. Assess and close

Assess each handoff against its assignment, diff, and evidence. Distinguish worker-reported checks from independently verified results. The parent retains version-control operations, ownership decisions, integration, and acceptance.

Use fresh-context, read-only review for complex mutations. A requested Standards and Spec review uses separate reviewers. Resolve findings through bounded assignments under effective limits; reviewers do not become writers implicitly.

Before completion, reconcile runs, launch attempts, accepted and partial changes, pending questions, verification, and unresolved limitations. No worker may remain active for work declared finished. Close the durable task record with outcomes and artifacts; preserve unrelated work. Cleanup requires separate authority.

When validating or claiming compatibility, use the [acceptance scenarios](references/acceptance.md). Report passed, failed, blocked, and unrun checks separately. Instruction checks do not establish runtime compatibility.
