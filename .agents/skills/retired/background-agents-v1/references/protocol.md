# Communication and durable task contract

Read before recording an assignment or launching a worker. Use existing approved task/artifact storage; do not add a service. Confirm retention covers the task's recovery window, including parent compaction and reconnection. Expiring completion notices alone are insufficient. If suitable approved storage is unavailable, stop dispatch and request a storage decision.

## Task record and worker brief

Maintain these fields, using runtime identifiers and artifact references rather than copying logs:

| Record        | Required content                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Assignment    | Task/assignment ID and revision, objective, acceptance criteria, dependencies, source references                             |
| Authority     | Allowed operations, tools, approvals, stop conditions, forbidden actions, parent contact route                               |
| Execution     | Run IDs, launch attempts/outcomes, effective runtime/resource limits, model and any alternative justification                |
| Ownership     | Working directory/ref, starting changes, exact writable paths or read-only boundary, current writer                          |
| Evidence      | Lifecycle status and supporting observations, checkpoints, completed work, partial effects, verification/artifact references |
| Communication | Pending questions, request/correlation IDs, replies, control receipts, unresolved delivery or compliance                     |
| Continuation  | Uncertainty, blockers, remaining work, next action or wake-up event, parent acceptance                                       |

Give the worker the relevant fields as a self-contained brief. Require a concise return containing status, result, changed files/ref, verification, uncertainty, blockers, and artifact paths. Workers escalate decisions to the parent rather than guessing or asking the owner directly.

Update the record on launch, meaningful progress, questions, control requests/receipts, checkpoints, settlement, handoff, and acceptance. Lifecycle status is evidence-backed; failure or completion does not prove absence of writes. Mark unknown or expired evidence unresolved.

## Messages and control

Use parent-mediated tools for worker questions, progress, parent replies, direction changes, and stopping. No direct peer messaging is included.

A message identifies its kind, assignment/run target, facts and evidence, uncertainty, and requested action. Replies and control operations identify the corresponding request. Reuse identifiers supplied by the transport. A reply resolves its specific pending question; steering does not substitute for that reply.

Distinguish send attempt, queue acceptance, consumption, compliance, stop request, and settled worker. A missing receipt is unresolved. Verify behavior and side effects separately from delivery. Duplicate, stale, or late messages cannot silently revise the current assignment or transfer ownership. Reconcile them against the recorded assignment revision, run, and request before acting; a duplicate receipt is not a new authorization.

Keep messages concise without dropping constraints, evidence, uncertainty, or ownership. Skill instructions may use any natural language, pseudocode, or structured notation to reduce token use. Preserve behavioral intent, constraints, identifiers, and observable acceptance criteria. Expand ambiguous notation. Compression is not permission to hide missing evidence.

## Checkpoint and successor handoff

At milestones and before planned replacement, retain completed work and exclusions, partial changes, checks and their provenance, pending questions, uncertainties, artifact references, remaining work, and the next required observation.

For planned replacement, request a checkpoint and worker return. The parent verifies that the predecessor can no longer write and accounts for its changes before assigning a successor. Preserve partial work; cancellation does not authorize discarding it. An uncertain stop blocks ownership transfer.

The parent launches a fresh successor only after that check. Pass the checkpoint and relevant source/artifact references, not the full transcript. The successor revalidates changing branches, files, permissions, limits, and dependencies. Completed effects stay excluded; uncertain effects are reconciled before retry.

After a crash, recover the last valid checkpoint and inspect current effects. Do not assume a final handoff exists. After parent reconnection, inspect recorded runs before launching replacements. Missing artifacts or unknown ownership are blockers, not successful recovery.
