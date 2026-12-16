// Reader guidance keyed by catalog IDs. Sources, requirements, and runtime metadata stay in the catalog.
export const notes = {
  "sync-my-agents-md": {
    when: "You explicitly want to review AGENTS.md and its referenced instruction documents.",
    result:
      "Necessary instruction diffs with explicit policy coverage, applied only after approval and checked against the existing project policy.",
    prompt:
      "Use sync-my-agents-md to review AGENTS.md and its referenced instruction documents. Inspect project evidence, account for simplicity/reuse, installed-skill selection, and orchestration policy, clarify unresolved decisions, and show exact diffs before editing. Do not install skills or impose a template bundle.",
    stop: "Instruction dependencies mean documents, not skill installation prerequisites. Missing required skills stop the affected phase. Do not install skills, tools, or dependencies, register commands, or publish changes.",
  },
  "init-project": {
    when: "You explicitly want a new project foundation or to adopt the supported TypeScript or Godot GDScript tooling.",
    result:
      "An approved, project-specific foundation and the checks appropriate to that selected baseline.",
    prompt:
      "Use init-project to propose the smallest foundation for this project. Show the tools, files, and installation effects before making changes.",
    stop: "An inspection or coding request does not authorize initialization. Stop for baseline and installation approval; do not turn a documentation-only project into an application.",
  },
  "isolated-workspace": {
    when: "A modifying task needs a dedicated branch or bookmark and a choice between the current checkout and a separate workspace.",
    result:
      "A verified task branch or bookmark, explicit VCS, resolved base, selected working directory, and status. A separate workspace is optional.",
    prompt:
      "Use isolated-workspace to plan a new Git task branch change/example from main. Recommend the current checkout or a separate worktree, and ask if unclear. Show the selected setup before creating anything.",
    stop: "Create a task ref before edits in either location. Preserve unrelated work and existing refs. An isolated setup still needs its exact plan approval; a failed setup does not authorize switching locations.",
  },
  research: {
    when: "A decision depends on facts, alternatives, feasibility, or evidence that you do not yet have.",
    result:
      "A bounded research answer with sources, uncertainty, limits, and a recommendation when the evidence supports one.",
    prompt:
      "Use research to compare these approaches for our constraints. Clarify the decision first, distinguish verified facts from assumptions, and do not implement anything.",
    stop: "Research does not grant installation or implementation authority. Resolve the declared grilling requirement before using this composition.",
  },
  initiative: {
    when: "An idea needs an agreed problem, outcome, scope, constraints, and success measures before solution work.",
    result:
      "An outcome-level brief that separates the problem from a prematurely selected implementation.",
    prompt:
      "Use initiative to turn this idea into a brief. Interview me about outcomes and constraints; keep solution choices open until the brief is agreed.",
    stop: "A brief is not a specification, task plan, or implementation authorization. Resolve grilling first and stop when the outcome-level agreement is complete.",
  },
  specify: {
    when: "The direction is agreed but observable behavior, acceptance criteria, constraints, or test boundaries remain unclear.",
    result: "A compact specification with decisions and acceptance criteria that can be checked.",
    prompt:
      "Use specify for this agreed direction. Resolve ambiguous behavior with me, record acceptance criteria and exclusions, and stop before implementation.",
    stop: "Do not invent unresolved decisions or imply approval for implementation. The declared grilling requirement must be available.",
  },
  "plan-tasks": {
    when: "The scope or specification is clear enough to divide into bounded pieces of work.",
    result:
      "Verifiable tasks with real dependencies, completion evidence, and an explicit execution boundary.",
    prompt:
      "Use plan-tasks on this approved specification. Make tasks independently verifiable, show genuine dependencies, and do not start executing them.",
    stop: "A task list does not authorize execution or delegation. Do not manufacture dependencies merely to make the list linear.",
  },
  "grill-me": {
    when: "You want to explicitly start the grilling interview through the unchanged upstream wrapper.",
    result: "An interview that pressures unresolved decisions until the direction is clearer.",
    prompt:
      "Use grill-me to start an explicit interview about this plan before I commit to it. Work through the uncertain decisions with me.",
    stop: "This unchanged upstream entry is explicitly invoked. It calls the Skill tool for the separately installed grilling instructions; the wrapper does not contain the interview itself. A compatible skill-invocation mechanism is required, and live harness invocation remains unverified.",
  },
  grilling: {
    when: "A plan or design needs a focused interview rather than another polished document built on assumptions.",
    result: "Sharper decisions and surfaced gaps from the upstream interview workflow.",
    prompt:
      "Use grilling to pressure-test this design. Ask about unresolved decisions, use repository evidence when available, and do not implement the plan.",
    stop: "This is an upstream-only entry, not a local vendored skill. Install the catalog-pinned source through an approved setup before relying on it.",
  },
  "wait-what": {
    when: "The last answer is hard to understand or omits context needed to follow the current proposal.",
    result:
      "A clearer explanation with the missing context, plain technical language, and project vocabulary or the bundled default.",
    prompt:
      "Use wait-what to explain your last answer again. Start with the missing context, use plain technical language and existing glossary terms, and ask about unavailable context. Do not edit files.",
    stop: "This explicitly invoked skill requests clarification, not adversarial design review. Prefer the project's root GLOSSARY.md, accept GLOSARY.md when absent, and follow GLOSSARY-MAP.md when needed. Use the bundled generic glossary only when no project glossary is available. Ask about missing context rather than inventing it. Do not create a project glossary or implement changes as a side effect.",
  },
  coding: {
    when: "You are designing, implementing, refactoring, reviewing, or testing source code under project conventions.",
    result:
      "A small, behavior-preserving or explicitly approved change with risk-appropriate tests and accounted-for quality gates.",
    prompt:
      "Use coding for this approved change. Inspect project conventions, choose the smallest correct design, add behavior-focused checks, and report unrun gates honestly.",
    stop: "Tool installation, baseline changes, unsafe scope expansion, and owner-controlled operations still need approval. This base workflow is language-neutral; follow the target project's language-specific standards.",
  },
  "vcs-workflow": {
    when: "An established task needs safe Git, Jujutsu, or Mercurial commit and synchronization operations.",
    result:
      "Issue-linked task refs, Conventional Commits, preserved shared history, immutable full-version tags tied to approved revisions, and explicit PR merge consent.",
    prompt:
      "Use vcs-workflow to inspect the prepared change for issue 123. Check the task ref, commit message, outgoing scope, and backend-specific risks. Do not commit, publish, or merge.",
    stop: "Consume existing task context and operation permissions rather than planning tasks or granting publication authority. Require a real issue ID for a new task ref. PR merges and auto-merge need explicit prior owner consent. Validation policy and enforcement belong to the user or project.",
  },
  "coding-with-rules": {
    when: "Code or toolchain work needs the base coding workflow plus rules for its actual languages and extensions.",
    result:
      "The coding workflow with the relevant language references loaded in their declared order.",
    prompt:
      "Use coding-with-rules for this change. Identify affected languages from runtime and file evidence, resolve coding first, and load only the applicable references.",
    stop: "Missing or conflicting required references block the affected phase. Do not recreate removed language skills or load every language merely because it exists somewhere in the repository.",
  },
  scaffold: {
    when: "An approved feature needs reviewable source skeletons before its behavior is implemented.",
    result:
      "Structurally valid source files with explicit fail-fast placeholders and structure checks.",
    prompt:
      "Use scaffold for this approved feature. Create the source skeleton and fail-fast placeholders, check its structure, and stop before implementing behavior.",
    stop: "Scaffolding ends before behavioral implementation. Do not silently convert the request into a completed feature or hide placeholder failures behind success-shaped defaults.",
  },
  tdd: {
    when: "You explicitly want test-first feature or bug work, or integration-test slices through public behavior.",
    result:
      "One observed failing behavior test and the smallest change that passes it at a user-confirmed seam. Refactoring is a later review-stage handoff, not part of this implementation loop.",
    prompt:
      "Use tdd for this agreed behavior. Start with one public-interface integration slice, demonstrate the expected failure, then implement only enough to pass it.",
    stop: "Confirm the public seams with the user before writing tests. Do not write a large speculative test batch or claim an unobserved red phase. Stop the implementation loop at green; refactoring belongs to a later authorized review stage.",
  },
  debloat: {
    when: "A design risks unnecessary machinery or existing code and configuration have complexity that no longer earns its cost.",
    result:
      "A justified simpler design or scoped simplification that preserves required behavior, security, contracts, and operational needs.",
    prompt:
      "Use debloat on this design. Identify unnecessary mechanisms, explain what must remain, and propose the smallest simplification before editing.",
    stop: "Simplicity is not permission to remove requirements, security controls, compatibility, or useful operational behavior. Keep unrelated cleanup outside the change.",
  },
  "code-review": {
    when: "You want changes since a fixed commit, branch, tag, or merge-base checked against both standards and the originating specification.",
    result:
      "Separate standards and specification findings from two read-only review agents, integrated into one report.",
    prompt:
      "Use code-review for the diff since main against this issue. Keep both review agents read-only, report evidence and severity, and do not fix or merge anything.",
    stop: "The workflow needs the harness's authorized subagent capability. A review is not permission to fix findings, spawn writers, merge, or release.",
  },
  "systematic-debugging": {
    when: "A bug, regression, failing test, flaky result, or unexpected behavior needs a root cause rather than a guessed patch.",
    result:
      "An evidence-backed diagnosis from controlled, single-hypothesis experiments, followed by a separately authorized fix and verification when appropriate.",
    prompt:
      "Use systematic-debugging on this failure. Reproduce and trace the root cause, test one hypothesis at a time, and stop before changing production code unless I approve the fix.",
    stop: "Do not stack speculative fixes or treat a symptom disappearing as a proven cause. Preserve meaningful tests and disclose reproduction or environment limits.",
  },
  "document-project": {
    when: "Implementation changes how readers use the project, or existing documentation blocks a real developer task.",
    result:
      "Task-first documentation with prerequisites, executable steps, expected results, and an appropriate maintenance path.",
    prompt:
      "Use document-project to improve this first-use task. Follow existing documentation conventions, show prerequisites and expected results, and propose new tooling separately.",
    stop: "A documentation request does not implicitly authorize a website, migration, plugin, new toolchain, or deployment. Approve that baseline before creating it.",
  },
  "asd-ste100-technical": {
    when: "Technical instructions or explanations need plain language without losing conditions, risks, or precise identifiers.",
    result:
      "Direct, usable prose with stable terminology, explicit actors, exact commands, and honest uncertainty.",
    prompt:
      "Use asd-ste100-technical to revise this procedure. Put prerequisites before actions, keep commands exact, and preserve every safety condition and uncertainty.",
    stop: "Plain language is not a license to simplify away technical meaning. This is STE-inspired guidance, not a claim of certification or a fixed approved-word list.",
  },
  caveman: {
    when: "You explicitly want terse technical fragments and your project policy permits that style.",
    result:
      "A fragment-style answer that preserves technical substance. The mode stays active until you explicitly disable it.",
    prompt:
      "Use caveman mode for this summary where project policy permits fragments. Preserve commands, evidence, constraints, risks, and uncertainty. Expand when safety or ordered instructions need it.",
    stop: "This mode drops articles and uses fragments. It is an alternative to ASD and Unslop whole-sentence guidance, not a finishing pass after them. Disable Caveman before returning to a whole-sentence route. Never use style to override project policy or omit safety details.",
  },
  unslop: {
    when: "A draft contains generic phrasing, repetitive structure, filler, or claims that do not help the reader act.",
    result:
      "Cleaner, more specific writing that retains the original facts and necessary constraints.",
    prompt:
      "Use unslop on this draft. Remove generic framing and repetition, retain necessary detail, and flag unsupported claims instead of polishing them into facts.",
    stop: "This upstream-only entry is marked for explicit invocation. Do not assume automatic model selection, or confuse an editing pass with factual verification or authorization to change project policy.",
  },
  "writing-for-agents": {
    when: "The reader is an agent: you are authoring or revising skills, prompts, agent instructions, or their reference documents.",
    result:
      "Usable agent-facing instructions with clear triggers, actions, conditional references, and completion boundaries.",
    prompt:
      "Use writing-for-agents to review this instruction draft. Keep rules beside the action they constrain and distinguish required instructions from optional handoffs.",
    stop: "Writing mechanics do not authorize policy changes. Existing instruction edits still need the project's audit, exact proposal, approval, and task-branch/workspace rules.",
  },
  archify: {
    when: "A supported native diagram, structured explanation, local repository Code Analysis workbench, or story/video export is needed.",
    result:
      "A retained native candidate, explainer, or analysis workbench with the delivery and browser checks required by its mode.",
    prompt:
      "Use archify for a source-backed diagram of this workflow. Keep required dependencies separate from suggested handoffs, retain the candidate, and run the required finalize gates.",
    stop: "The external package and runtime/browser setup need approval. Upstream 3.3 may produce explainer pages for complex work by default; honor the user's selected mode and existing project rules. Do not change global agent rules during setup. A rendered HTML file alone is not proof that delivery and browser gates passed; visual inspection is a separate claim.",
  },
  excalidraw: {
    when: "You want an editable Excalidraw scene with paired light and dark SVGs for a project structure, workflow, or component explanation.",
    result:
      "Paired light and dark SVGs, retained scene JSON, and the checks required by the local rendering workflow.",
    prompt:
      "Use excalidraw to explain these components. Deliver paired light and dark SVGs first, retain the editable scene, and propose any missing local renderer or browser setup before installing it.",
    stop: "The local rendering toolchain is a separate setup requirement. Do not deliver only diagram source when the requested artifact is an SVG diagram, or silently substitute a remote renderer.",
  },
  "background-agents-router": {
    when: "You want the parent to choose each worker’s model from a tier map.",
    result: "The task record identifies the map, tier, reason and resolved worker model.",
    prompt:
      "Use background-agents-router for the authorized review. Report the tier and model for each assignment.",
    stop: "If the map is invalid or the harness cannot verify a target, the affected assignment waits for a parent decision.",
    details:
      "## Choose worker models\n\nList one or more comma-separated model IDs per tier. A single entry is fixed; multiple entries have equal chances. Use `parent` for the current parent model. To override the defaults, place `MODEL_DELEGATION.md` at the project root. Only an absent project file selects the bundled map.",
  },
  "background-agents": {
    when: "Authorized work can run in the background without blocking the parent.",
    result:
      "A self-contained instruction set with bounded workers, parent-owned decisions, recoverable state, and concise evidence-backed handoffs.",
    prompt:
      "Use background-agents for this authorized task. Keep the parent available, assign bounded workers, and return evidence-backed handoffs.",
    stop: "Delegation needs task or project authority and asynchronous runtime support. Installation grants neither. Require correlated parent-worker communication, stop confirmation, durable recovery state, and a mode without automatic relaunches. Preserve effective execution limits, parent-assigned paths, one writer per directory, and final acceptance by the parent. Workers do not manage worktrees or branches. Report unsupported inspection or steering and unresolved capability gaps. Instruction checks do not replace runtime verification.",
    details:
      "## Harness setup and limits\n\nPrepare your chosen harness before authorizing workers. Installing this skill does not install its runtime or change permissions. Every harness must satisfy the same delegation, messaging, stopping, storage, and ownership contract. The following requirements were documentation-inspected, not live-tested.\n\n### Pi\n\nPi needs a child-agent extension. The inspected `pi-subagents` 0.79.1 release documents asynchronous execution, supervisor communication, status, controls, and lifecycle artifacts.\n\nAfter reviewing and approving the plugin, its upstream installation command is:\n\n```sh\npi install npm:pi-subagents\n```\n\nThis downloads a plugin; it does not install this skill or authorize delegation. Start a fresh Pi session and check the installed version and tool contract before use. The inspected release is evidence, not a promise about another version.\n\n- Tool activation may initially expose only `subagents_enable`. It enables existing tools without launching a worker. Use the plugin's own guide for current arguments.\n- Workers ask through `contact_supervisor`. The parent inspects pending requests and replies through `subagent_supervisor`, using `replyTo` for the specific question. Generic `intercom` is optional, not a native supervisor requirement.\n- In the inspected release, steering with `mode: \"auto\"` avoids automatic pause-and-revive recovery. Default `steer` can relaunch after a missed acknowledgment. Delivery receipts do not prove compliance.\n- For workflow children, `worktree: false` overrides automatic isolation. Check direct-launch settings and the actual directory/ref separately.\n- Completion result files can be consumed and replay records expire. Keep checkpoints and task state in approved storage with sufficient retention.\n- The release also documents automatic retained-session continuation after a compaction abort. Preventing that relaunch remains unverified, so full compatibility with this skill's parent-only relaunch rule remains blocked. Installing the plugin or changing steering mode alone does not resolve it.\n\nSources for the inspected release: [installation and activation](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/README.md), [supervisor communication](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/workflows.md#supervisor-coordination-child-asks-parent), [controls](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/tool-reference.md#steer), [artifact retention](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/observability.md#async-run-artifacts), and [compaction recovery](https://github.com/nicobailon/pi-subagents/blob/95683a4427e1e4af8de03f1a9ca03ec4c2799b73/docs/models.md).\n\n### Claude Code\n\nClaude Code documents native background subagents, including a general-purpose worker. A separate delegation plugin or agent team is not required for that feature. Check your installed version's background behavior and permissions before requesting workers; foreground execution blocks the main conversation.\n\n- Use the installed runtime's background controls and tool definitions. Current documentation describes permission prompts from background workers appearing in the main session; some approval choices apply to the whole session.\n- Review the worker's effective tools, permission mode, and model. A definition can select `model: inherit`; do not assume every profile does so.\n- A definition with `isolation: worktree` changes the worker location. Reconcile it with the parent's assigned workspace and write ownership before work starts.\n- Current documentation says `SendMessage` can resume a completed or stopped subagent after its run exits. A message is therefore not necessarily a harmless notification. Keep successor/relaunch decisions parent-owned and verify the effect before sending.\n- Verify request/reply correlation, stop settlement, task-state retention, and recovery behavior in your installed version. Native background support alone does not establish full compatibility.\n\nSources: [foreground and background execution](https://code.claude.com/docs/en/sub-agents#run-subagents-in-foreground-or-background), [configuration and models](https://code.claude.com/docs/en/sub-agents), and [resuming subagents](https://code.claude.com/docs/en/sub-agents#resume-subagents). These are current upstream documentation claims, not results from this repository's live tests.\n\n### OpenCode\n\nSelect the exact OpenCode version you intend to use. A version-pinned `npx -y` invocation can select a package without a global installation, but may download it. Review and approve the selected package/version first.\n\n- Current V2 documentation describes native fresh-context background subagents and parent reports when children become idle. That does not establish V1 behavior or prove every required control exists.\n- V1 and V2 use different configuration names. Current V2 uses `permissions` and the `subagent` action; its documentation identifies V1's corresponding names as `permission` and `task`. Use the selected version's schema rather than copying settings between versions.\n- In V2, custom children use their own configured permissions, not necessarily a subset of the parent's. Configure and verify their effective authority explicitly.\n- Verify the selected version's launch, message/reply, stop, completion, storage, and model interfaces. Do not copy Pi tool names into OpenCode.\n- No OpenCode executable or live OpenCode run was verified in this investigation. The smoke runner accepts explicit version-specific command arrays rather than inventing a shared V1/V2 CLI contract.\n\nSources: [agents](https://opencode.ai/docs/agents/), [V1/V2 permission differences](https://opencode.ai/docs/permissions/), and [CLI documentation](https://opencode.ai/docs/cli/). Confirm these against the version you select.\n\n## Basic harness smoke tests\n\nThese optional tests check CLI/model wiring and one structured arithmetic response. A passed smoke check does not prove child-agent orchestration, responsiveness, permission inheritance, cancellation, delivery receipts, or recovery. It also does not establish that the full skill is compatible.\n\nRun from this repository's source checkout with Node.js 24. The offline tests use local fixture processes only:\n\n```sh\nnode --test scripts/harness-smoke.test.mjs\n```\n\nModel-backed checks are opt-in and may incur charges. Choose a model already configured in the selected harness. No model is assumed free. Pi can use a configured OpenRouter model; model IDs and pricing remain provider-specific. Claude Code uses its own supported model/authentication configuration; the runner does not configure an OpenRouter gateway.\n\nExamples, after approving the selected provider/model and any charges:\n\n```sh\nnode scripts/harness-smoke.mjs --harness pi --model 'openrouter/<configured-model-id>'\nnode scripts/harness-smoke.mjs --harness claude-code --model '<configured-model>'\n```\n\nThe default Pi and Claude commands disable tools and session persistence in a temporary working directory. Claude's minimal mode requires its supported environment-based authentication rather than a keychain lookup. Credentials remain in the harness's supported environment/configuration, never command arguments or test output.\n\nUse `--argv-json` for an explicit full command array, including a pinned `npx -y` prefix when wanted. Standalone `{model}` and `{prompt}` arguments are substituted without a shell. Select `--response-format text`, `claude-json`, or `opencode-jsonl` to match the verified command output.\n\nBoth `--harness opencode-v1` and `--harness opencode-v2` require that explicit command and response format. Check the chosen package's `--help`; no shared headless flags or JSON event schema are assumed. For a pinned version whose help confirms the following interface, this is an illustrative template:\n\n```sh\nnode scripts/harness-smoke.mjs --harness opencode-v1 --model '<provider/model>' \\\n  --argv-json '[\"npx\",\"-y\",\"<verified-pinned-package>\",\"run\",\"--format\",\"json\",\"--model\",\"{model}\",\"{prompt}\"]' \\\n  --response-format opencode-jsonl\n```\n\nFor V2, supply its verified argument array and output format instead of assuming this V1-style example applies. An explicit command may download its selected package and can enable features the default commands disable; review those effects before running it.\n\nThe runner checks the numeric answer and exact response shape, reports configuration/process/output failures, bounds captured output, and defaults to a 120000 ms timeout. Override it with `--timeout-ms` when needed. It performs no retries or automatic model selection; a configured CLI may have its own recovery policy. SIGINT and SIGTERM request termination of the owned command group and clean up its temporary directory. On failure, the runner closes its output pipes and settles without waiting for escaped descendants to close theirs. Timeout or signal cleanup is not evidence that delegated workers or external services have settled.\n\nOnly offline fixtures were executed for this revision. Missing executables, unsupported version interfaces, absent credentials, or provider failures must be reported as unavailable/failed, not counted as successful harness verification.",
  },
  "cleanup-workspaces": {
    when: "You want to audit integrated workspaces, stale registrations, or explicitly authorized temporary lanes.",
    result:
      "An evidence-based cleanup plan, followed only by the exact approved removals and a post-cleanup audit.",
    prompt:
      "Use cleanup-workspaces to audit this repository. Show eligible and retained workspaces, exact paths and tips, and the plan ID. Do not remove anything yet.",
    stop: "Resolve isolated-workspace first. Dirty, uncertain, or unproven lanes remain protected; audit permission is not removal permission. Never infer integration from a similar or squash-shaped diff alone.",
  },
  "instruction-maintenance": {
    when: "Project instructions, routing, dependencies, metadata, or active skills conflict, break, or go stale.",
    result:
      "A read-only audit with a lightweight diff for mechanical drift or a full proposal for policy and behavior changes, followed by only human-approved edits.",
    prompt:
      "Use instruction-maintenance to audit these instructions and active skills. Give me the exact diff, protected-rule impact, and validation plan; wait for approval before editing.",
    stop: "An audit does not authorize its own proposal. Changed scope or protected rules require renewed approval; never weaken security or owner-authority gates to unblock the work.",
  },
  retro: {
    when: "A bounded completed work period has enough evidence to review what helped, failed, or should change.",
    result:
      "A small set of evidence-backed process improvements with clear next actions and appropriate ownership.",
    prompt:
      "Use retro for this completed issue. Separate evidence from impressions, identify a few useful improvements, and propose any instruction or tool changes rather than applying them.",
    stop: "A retrospective does not grant permission to rewrite policy, replace tools, or clean workspaces. Route each proposed change through its own approval boundary.",
  },
};
