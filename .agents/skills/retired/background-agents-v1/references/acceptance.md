# Acceptance scenarios

Use when validating an instruction revision or claiming compatibility for a selected runtime. Record runtime/version, execution mode, effective limits, storage retention, and evidence. Instruction checks are not runtime proof.

Live scenarios require separate owner authorization for launches, fixtures, writes, failure injection, stopping, and artifact retention. Use safe fixtures without credentials or private data. Do not install tools or change runtime configuration to make a scenario pass without approval.

| ID | Instruction check | Separately authorized runtime observation |
| --- | --- | --- |
| AC-01 | Authority and required-capability gates precede dispatch. | Missing authority or each required capability prevents launch and reports a blocker, without an alternate launcher. |
| AC-02 | Staffing follows readiness and effective limits, not lifetime quotas. | Ready independent work changes staffing within capacity. Exhausted capacity queues work; dependencies and the one-writer rule prevent unsafe overlap. |
| AC-03 | Async launch records the wake-up event and yields. | While a worker runs, the parent handles a question and changed direction at a recorded supported boundary, without promising instant response. |
| AC-04 | Questions and correlated replies use parent-mediated tools. | A worker question reaches its spawning parent; a reply resolves that exact request without expanding authority or crossing sessions. |
| AC-05 | Delivery, compliance, revisions, and request identity remain distinct. | Queue acceptance does not imply consumption or compliance. Missing, duplicate, stale, and late receipts do not revise assignments or imply success. |
| AC-06 | Write transfer requires settlement and change accounting. | Stop a fixture writer after partial progress. Preserve its changes and prevent a successor from writing while settlement is uncertain. |
| AC-07 | Milestones work without context telemetry; successors use concise handoffs. | With optional telemetry absent, checkpoint and transfer to a fresh successor without the full transcript or repeated completed effects. |
| AC-08 | Durable state is independent of expiring completion notices. | Reconnect the parent after notice expiry; recover assignments, questions, ownership, and next actions. Missing evidence remains unresolved. |
| AC-09 | Parent authorization precedes every relaunch. | Failed control delivery, context compaction failure, and other recovery triggers cause no unapproved relaunch. Inability to enforce this blocks compatibility. |
| AC-10 | Failures do not authorize retries, model substitutions, or execution-mode changes. | Failed launches, unavailable models/tools, and lost artifacts produce explicit outcomes and blockers without hidden fallback. |
| AC-11 | Child delegation is prohibited; model alternatives require recorded justification. | Verify no nested launch, effective model/context selection, and meaningful compressed handoffs with constraints and evidence intact. |
| AC-12 | Parent acceptance reconciles runs, partial changes, questions, and checks. | A success report alone cannot finish work; active or unresolved runs and effects remain visible. |
| AC-13 | Review implementation evidence for the approved agent-writing workflow. Any natural language, pseudocode, or structured notation must preserve intent, constraints, identifiers, and acceptance criteria. | Review compressed messages and handoffs for ambiguity; expand ambiguous notation before acting. |

For every scenario, retain request/receipt IDs, status evidence, durable record/artifact references, actual effects, and parent assessment where applicable. Distinguish worker-reported checks from independently observed results.

Report each check as passed, failed, blocked, or unrun with a reason. Missing capability is a blocker, not a pass. A text assertion proves only the instruction contract; it does not prove scheduling, stopping, recovery, responsiveness, discovery, or inter-agent delivery. Do not mark the runtime compatible until its required live observations pass.
