# Architecture documentation for AI Skills

Skill design rules, external skill discovery, and engineering documentation standards for this repository.

## Skill discovery

Before proposing a new skill or revising an existing draft, search all five external skill sources:

- [mattpocock/skills](https://github.com/mattpocock/skills/tree/main/skills)
- [obra/superpowers](https://github.com/obra/superpowers/tree/main/skills)
- [cursor/plugins](https://github.com/cursor/plugins)
- [vercel-labs/skills](https://github.com/vercel-labs/skills)
- [affaan-m/ECC](https://github.com/affaan-m/ECC/tree/main/.agents/skills)

Read relevant skill instructions, compare them with local capabilities, and explain what to reuse, adapt, or author anew. Report unavailable sources; do not treat an unsuccessful search as evidence that no suitable skill exists.

## Skill architecture rules

- Follow the [Agent Skills specification](https://agentskills.io/specification) for core skill fields. The top-level `requires` convention is an explicit project extension, not a standard or native harness feature. Preserve documented harness-specific fields where applicable.
- Match each skill directory name to the `name` in its `SKILL.md` frontmatter.
- Keep portable skill packages independent: operational cross-skill references, links, and helper imports may target only self or declared `requires`. Keep collection setup and `sync-skills` guidance out of individual skill packages.
- Keep reusable assets independent of absolute machine paths and individual harnesses unless the coupling is explicit.
- Keep detailed reusable workflows in skills. Keep only startup routing, project configuration, security boundaries, and owner authority in `AGENTS.md`.
- Preserve security boundaries and required workflow gates when simplifying or adapting imported instructions.
- Prefer direct, testable instructions over commentary about intent.
- Keep workspace commands inside the workspace skills (`isolated-workspace`, `cleanup-workspaces`), not duplicated in project policy files.

## Audience and ownership

- **Write for contributors new to this skill collection.** Explain repository-specific concepts (categorized source layout versus flat target installs, `requires` versus catalog `prerequisites`, authored versus adapted versus upstream skills) before using them.
- **Separate fact from proposal.** Label implemented behavior, accepted designs, and open proposals clearly. Design approval is not proof of implementation.
- **Keep one source of truth.** Maintain one canonical explanation per topic and link to it instead of repeating it. `catalog/skill-catalog.yaml` is the single inventory for skills, groups, prerequisites, and legal records.
- **Use the shared docs tool.** Follow VitePress (`docs/.vitepress/config.mjs`) declared in `AGENTS.md` without adding separate site setups or migrations unless approved. No `arch/` directory exists yet; keep proposed design maps in issues or PRs until an `arch/` document set is approved.

## Document contracts

When authoring design docs in `arch/` (or issue/PR design proposals), split docs by responsibility and failure boundary rather than one file per script or skill. Link `arch/index.md` to all active pages once created.

- **HLDs.** Purpose, boundaries, responsibilities, dependencies, state ownership, control and data flow, trust boundaries, failure modes, and resource lifecycle.
- **LLDs.** Modules or skill components, public interfaces, inputs and outputs, state transitions, concurrency, retries, cleanup, errors, and links to source and tests.
- **Walkthroughs and diagrams.** Trace a concrete input through real entrypoints, branches, and failures verified against source. Use `archify` or `excalidraw` when available, otherwise Mermaid.
- **Prompts and instruction contracts.** Identify skill sources, `requires` load order, routing triggers, injected context, and tool or safety boundaries using sanitized synthetic examples, never credentials or private config.
- **Errors and status.** Map error origins, propagation, retryability, stopping behavior, exit codes, and observable outcomes directly from source and tests.

## Maintenance

- Follow `document-project`, `asd-ste100-technical`, and `unslop`.
- Update affected design pages and diagrams with any architectural or catalog-contract change, or explain concretely why none is needed.
- **Do not write unit tests for documentation prose.** Verify links, builds, and source accuracy per `VALIDATION.md`, never by writing unit tests for prose.
