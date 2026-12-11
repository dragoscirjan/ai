# Pi background execution

Pi requires a child-agent extension. The inspected `pi-subagents` 0.79.1 documentation describes the tools below; verify the installed contract and selected mode before use. These capabilities are documentation-inspected, not end-to-end tested for this skill.

## Compatibility gate

For the inspected version, full compatibility is blocked until the selected mode is shown to prevent automatic retained-session relaunch after a compaction abort. Its documentation describes that recovery, and this investigation has not established a supported way to disable it. Non-recovering steering alone does not resolve that blocker. Report it before dispatch; do not modify the runtime or weaken the parent-only rule.

Also verify async launch, completion delivery, status, supervisor tools, correlated receipts, stop confirmation, effective execution limits, and approved durable task storage. Documented parallel defaults are not a verified global resource ceiling. Inspect effective settings and capability restrictions; do not invent a safe limit.

## Tool mapping after the gate passes

| Need | Documented candidate |
| --- | --- |
| Expose existing tools | `subagents_enable`, only when delegation is authorized |
| Launch | `subagent` with `async: true`, explicit assigned `cwd`, fresh context, and verified parent-model selection |
| Worker question or progress | `contact_supervisor`, using the appropriate reason |
| Inspect pending questions | `subagent_supervisor({ action: "pending" })` |
| Answer a question | `subagent_supervisor({ action: "reply", replyTo, message })` |
| Non-recovering direction change | `subagent({ action: "steer", id, message, options: { mode: "auto" } })` |
| Observe or stop | Recorded IDs with `status` and `stop`; inspect settlement and partial effects before transferring writes |

Despite its name, documented `mode: "auto"` uses native steering without automatic pause-and-revive recovery. Default `steer` may launch a replacement after a missed acknowledgment, so it does not satisfy this contract. Verify the current version rather than assuming these semantics persist.

Async steering delivery reports correlated consumption, not model compliance. `follow_up` initially acknowledges queue acceptance; consumption is separate. Preserve per-child outcomes and request IDs. Supervisor replies resolve pending questions; steering is not a substitute. Native supervisor coordination does not require optional generic `intercom`; do not assume that provider exists.

Keep automatic per-worker worktree creation disabled. For workflow children, `worktree: false` overrides inherited isolation. For direct launches, inspect effective settings rather than inventing fields. Verify actual directory/ref before writes; keep one writer per directory and workspace/version-control management parent-owned.

## Yield and recoverable evidence

Yield after async launch; native completion notifications wake the parent. Do not use a blocking wait just because a worker remains active. Input is processed at documented turn/tool boundaries, not instantly.

Use the returned artifact locations and machine-readable lifecycle evidence. Completion result files can be consumed and deleted; replay records expire. They are not a permanent task ledger. Keep the durable task record and checkpoints in approved storage with sufficient retention, and inspect recorded runs after reconnecting.

Use the installed fleet inspector for on-demand inspection only after verifying availability. An observer is not interactive attachment. Installation or configuration of optional views requires separate approval.

Sources for the inspected release: [supervisor coordination](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/workflows.md#supervisor-coordination-child-asks-parent), [steering and stop](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/tool-reference.md#steer), [artifact retention](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/observability.md#async-run-artifacts), [models and compaction recovery](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/models.md), and [Pi input boundaries](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/usage.md#change-direction). Portable instructions cannot enable missing runtime capabilities.
