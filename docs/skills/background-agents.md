---
title: "background-agents"
---

# background-agents

Compact background delegation with parent-owned decisions, worker handoffs, and recoverable task state.

**Group:** [Utility](/groups/utility) · **Availability:** Authored here · **Scope:** project

## When to choose it

You explicitly select the compact delegation workflow for authorized work.

**Expected result:** A self-contained instruction set with bounded workers, parent-owned decisions, recoverable state, and concise evidence-backed handoffs.

## Install this skill

You need Node.js 22.20 or newer, Git, and npm/npx. Run this command from the target project after reviewing its instructions and the skill source.

```sh
npx -y skills@1.7.4 add https://github.com/dragoscirjan/ai/tree/main/.agents/skills/utility/background-agents --skill background-agents
```

This command selects only `background-agents`.

Before applying a skill, the agent must verify that it and its declared requirements are installed. Missing instructions stop the task. The agent must ask you to install them rather than fetch, synchronize, substitute, or continue automatically.

See [installation choices](/guide/install) for prerequisites and direct install examples.

## Try it

Load the installed skill in your harness, then adapt this request to your project. This is a prompt, not a shell command.

```text
Use background-agents for this authorized task. Keep the parent available, assign bounded workers, and return evidence-backed handoffs.
```

## Requirements and boundaries

**Catalogued instruction requirements:** None recorded in the catalog.

Resolve required instructions in their declared order before applying the skill. The project-specific `requires` extension is not a native harness installation guarantee. A missing requirement stops the affected phase; it does not authorize a download.

**Runtime and setup:**

- Requires asynchronous child execution, completion delivery, correlated parent-worker controls, confirmed stopping, durable task storage, and parent-controlled recovery.
- Writable workers require a parent-assigned working directory and exclusive write ownership.

Delegation needs task or project authority and asynchronous runtime support. Installation grants neither. Require correlated parent-worker communication, stop confirmation, durable recovery state, and a mode without automatic relaunches. Preserve effective execution limits, parent-assigned paths, one writer per directory, and final acceptance by the parent. Workers do not manage worktrees or branches. Report unsupported inspection or steering and unresolved capability gaps. Instruction checks do not replace runtime verification.

## Harness setup and limits

Prepare your chosen harness before authorizing workers. Installing this skill does not install its runtime or change permissions. Every harness must satisfy the same delegation, messaging, stopping, storage, and ownership contract. The following requirements were documentation-inspected, not live-tested.

### Pi

Pi needs a child-agent extension. The inspected `pi-subagents` 0.79.1 release documents asynchronous execution, supervisor communication, status, controls, and lifecycle artifacts.

After reviewing and approving the plugin, its upstream installation command is:

```sh
pi install npm:pi-subagents
```

This downloads a plugin; it does not install this skill or authorize delegation. Start a fresh Pi session and check the installed version and tool contract before use. The inspected release is evidence, not a promise about another version.

- Tool activation may initially expose only `subagents_enable`. It enables existing tools without launching a worker. Use the plugin's own guide for current arguments.
- Workers ask through `contact_supervisor`. The parent inspects pending requests and replies through `subagent_supervisor`, using `replyTo` for the specific question. Generic `intercom` is optional, not a native supervisor requirement.
- In the inspected release, steering with `mode: "auto"` avoids automatic pause-and-revive recovery. Default `steer` can relaunch after a missed acknowledgment. Delivery receipts do not prove compliance.
- For workflow children, `worktree: false` overrides automatic isolation. Check direct-launch settings and the actual directory/ref separately.
- Completion result files can be consumed and replay records expire. Keep checkpoints and task state in approved storage with sufficient retention.
- The release also documents automatic retained-session continuation after a compaction abort. Preventing that relaunch remains unverified, so full compatibility with this skill's parent-only relaunch rule remains blocked. Installing the plugin or changing steering mode alone does not resolve it.

Sources for the inspected release: [installation and activation](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/README.md), [supervisor communication](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/workflows.md#supervisor-coordination-child-asks-parent), [controls](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/tool-reference.md#steer), [artifact retention](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/observability.md#async-run-artifacts), and [compaction recovery](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/models.md).

### Claude Code

Claude Code documents native background subagents, including a general-purpose worker. A separate delegation plugin or agent team is not required for that feature. Check your installed version's background behavior and permissions before requesting workers; foreground execution blocks the main conversation.

- Use the installed runtime's background controls and tool definitions. Current documentation describes permission prompts from background workers appearing in the main session; some approval choices apply to the whole session.
- Review the worker's effective tools, permission mode, and model. A definition can select `model: inherit`; do not assume every profile does so.
- A definition with `isolation: worktree` changes the worker location. Reconcile it with the parent's assigned workspace and write ownership before work starts.
- Current documentation says `SendMessage` can resume a completed or stopped subagent after its run exits. A message is therefore not necessarily a harmless notification. Keep successor/relaunch decisions parent-owned and verify the effect before sending.
- Verify request/reply correlation, stop settlement, task-state retention, and recovery behavior in your installed version. Native background support alone does not establish full compatibility.

Sources: [foreground and background execution](https://code.claude.com/docs/en/sub-agents#run-subagents-in-foreground-or-background), [configuration and models](https://code.claude.com/docs/en/sub-agents), and [resuming subagents](https://code.claude.com/docs/en/sub-agents#resume-subagents). These are current upstream documentation claims, not results from this repository's live tests.

### OpenCode

Select the exact OpenCode version you intend to use. A version-pinned `npx -y` invocation can select a package without a global installation, but may download it. Review and approve the selected package/version first.

- Current V2 documentation describes native fresh-context background subagents and parent reports when children become idle. That does not establish V1 behavior or prove every required control exists.
- V1 and V2 use different configuration names. Current V2 uses `permissions` and the `subagent` action; its documentation identifies V1's corresponding names as `permission` and `task`. Use the selected version's schema rather than copying settings between versions.
- In V2, custom children use their own configured permissions, not necessarily a subset of the parent's. Configure and verify their effective authority explicitly.
- Verify the selected version's launch, message/reply, stop, completion, storage, and model interfaces. Do not copy Pi tool names into OpenCode.
- No OpenCode executable or live OpenCode run was verified in this investigation. The smoke runner accepts explicit version-specific command arrays rather than inventing a shared V1/V2 CLI contract.

Sources: [agents](https://opencode.ai/docs/agents/), [V1/V2 permission differences](https://opencode.ai/docs/permissions/), and [CLI documentation](https://opencode.ai/docs/cli/). Confirm these against the version you select.

## Basic harness smoke tests

These optional tests check CLI/model wiring and one structured arithmetic response. A passed smoke check does not prove child-agent orchestration, responsiveness, permission inheritance, cancellation, delivery receipts, or recovery. It also does not establish that the full skill is compatible.

Run from this repository's source checkout with Node.js 24. The offline tests use local fixture processes only:

```sh
node --test scripts/harness-smoke.test.mjs
```

Model-backed checks are opt-in and may incur charges. Choose a model already configured in the selected harness. No model is assumed free. Pi can use a configured OpenRouter model; model IDs and pricing remain provider-specific. Claude Code uses its own supported model/authentication configuration; the runner does not configure an OpenRouter gateway.

Examples, after approving the selected provider/model and any charges:

```sh
node scripts/harness-smoke.mjs --harness pi --model 'openrouter/<configured-model-id>'
node scripts/harness-smoke.mjs --harness claude-code --model '<configured-model>'
```

The default Pi and Claude commands disable tools and session persistence in a temporary working directory. Claude's minimal mode requires its supported environment-based authentication rather than a keychain lookup. Credentials remain in the harness's supported environment/configuration, never command arguments or test output.

Use `--argv-json` for an explicit full command array, including a pinned `npx -y` prefix when wanted. Standalone `{model}` and `{prompt}` arguments are substituted without a shell. Select `--response-format text`, `claude-json`, or `opencode-jsonl` to match the verified command output.

Both `--harness opencode-v1` and `--harness opencode-v2` require that explicit command and response format. Check the chosen package's `--help`; no shared headless flags or JSON event schema are assumed. For a pinned version whose help confirms the following interface, this is an illustrative template:

```sh
node scripts/harness-smoke.mjs --harness opencode-v1 --model '<provider/model>' \
  --argv-json '["npx","-y","<verified-pinned-package>","run","--format","json","--model","{model}","{prompt}"]' \
  --response-format opencode-jsonl
```

For V2, supply its verified argument array and output format instead of assuming this V1-style example applies. An explicit command may download its selected package and can enable features the default commands disable; review those effects before running it.

The runner checks the numeric answer and exact response shape, reports configuration/process/output failures, bounds captured output, and defaults to a 120000 ms timeout. Override it with `--timeout-ms` when needed. It performs no retries or automatic model selection; a configured CLI may have its own recovery policy. SIGINT and SIGTERM request termination of the owned command group and clean up its temporary directory. On failure, the runner closes its output pipes and settles without waiting for escaped descendants to close theirs. Timeout or signal cleanup is not evidence that delegated workers or external services have settled.

Only offline fixtures were executed for this revision. Missing executables, unsupported version interfaces, absent credentials, or provider failures must be reported as unavailable/failed, not counted as successful harness verification.

## Source and harness support

The catalog records this entry as **optional**, not as automatically selected for every project.

[Read the authoritative skill instructions](https://github.com/dragoscirjan/ai/blob/main/.agents/skills/utility/background-agents/SKILL.md). This link follows the source repository's configured catalog ref; the maintained local copy is the documented entry.

Supported catalog harnesses: `pi`, `opencode`, `claude-code`. Runtime availability and actual discovery must still be checked in your chosen harness.
