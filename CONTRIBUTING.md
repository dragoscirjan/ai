# Contributing to ai

Contributions through focused issues and pull requests are welcome. This guide applies to human contributors and coding agents.

Read this document before planning or performing a repository architecture, design, implementation, documentation, configuration, policy, or publication change.

## Contribution workflow

1. Clarify ambiguous requirements and confirm shared understanding.
2. Create or link a GitHub issue before architecture, design, implementation, or policy changes. Typo and broken-link fixes do not require an issue.
3. Keep each change focused on one issue or task.
4. Follow the task-branch and working-location policy in `AGENTS.md` before changing repository files.
5. Assess documentation impact during implementation with `document-project`, `asd-ste100-technical`, and `unslop`. Update affected documentation in the same change before marking the work complete. Explain when no documentation change is needed.
6. Read and follow [`VALIDATION.md`](VALIDATION.md) before validating or publishing the change.
7. Commit with [Conventional Commits](https://www.conventionalcommits.org/).
8. Open a pull request linked to the issue when an issue is required.

Do not merge or release without explicit owner instruction. Approval, completed checks, or a mergeable pull request is not permission to merge or release.

## Local checks and hooks

Use `mise run deps:sync` for explicit setup. It installs the pinned runtimes and frozen project dependencies. Dependency installation does not activate Git hooks.

- Run `mise run format:markdown:check` or `mise run lint:markdown` to check Markdown presentation.
- Run `mise run format:markdown` to normalize inline links, aligned pipe tables, lists, and spacing. It covers every tracked Markdown file in grouped `.agents/skills/<category>/<skill>/` packages, including retired packages, and root Markdown files such as `AGENTS.md`, `CONTRIBUTING.md`, and `VALIDATION.md`. It excludes generated documentation and flat external skill installations.
- The formatter checks parsed content before writing. It preserves prose, frontmatter values, code examples, and link text, destinations, and titles. Unused or duplicate link definitions require review instead of silent deletion. Review exact instruction diffs and obtain the required approval before applying instruction changes.
- Run `mise run format` for Markdown and supported code/configuration formatting. Run `mise run lint:fix` for Markdown fixes followed by aesthetic lint checks. These commands do not rewrite prose or change policy.
- Run `mise run validate` for checks, tests, and a production documentation build without source-fixing or page-generation commands. Use `mise run docs` separately when tracked documentation needs regeneration.

Git hooks are optional local setup. After inspecting `.husky/`, run `mise run hooks:install` to activate them for this checkout. The pre-commit hook checks formatting and lint; commit-msg checks Conventional Commits; pre-push runs validation. Hooks set `MISE_AUTO_INSTALL=0`, so missing runtimes fail rather than download. They never install dependencies or run fix commands. No `prepare` lifecycle script activates hooks during dependency installation.

For an explicit commit range, use `mise run commitlint -- --from origin/main --to HEAD`. Hook failures must be resolved through the applicable project approval process rather than by editing unrelated policy.

## Documentation during development

For new features, behavior-changing fixes, configuration, and public interfaces, create or improve the affected reader instructions, examples, reference, and navigation. Write task-based instructions for developers who are new to the project. Assume standard development skills, but explain project-specific setup, terminology, commands, and expected results. Refactor unclear affected pages instead of appending repetitive sections. Keep unrelated cleanup separately approved.

`docs/` is the existing VitePress site for user guides, reference, and maintainer documentation. `docs/.vitepress/config.mjs` owns navigation and `DOCS_BASE`. Keep user and engineering documentation on this shared platform.

Propose and obtain approval before creating or replacing a documentation site or changing its platform. Preserve correct existing content and address existing links. Documentation work does not authorize deployment.

Required documentation is part of completing the change. If documentation or required checks are blocked, report the gap and obtain an explicit owner decision rather than silently declaring the work complete.

## Repository identity for automated contributors

When another workflow needs hosted-repository identity, query project-scoped memory or context first. On a miss, read the Git origin once, sanitize the result, and store only an unambiguous `host/owner/repository` identity with its provenance. Never store credentials, token-bearing URLs, embedded user information, or personal filesystem paths.

## Architecture rules

- Follow the [Agent Skills specification](https://agentskills.io/specification) for core skill fields. The `requires` convention below is an explicit project extension, not a standard or native harness feature. Preserve documented harness-specific fields where applicable.
- Match each skill directory name to the `name` in its `SKILL.md` frontmatter.
- Keep reusable assets independent of absolute machine paths and individual harnesses unless the coupling is explicit.
- Keep detailed reusable workflows in skills. Keep only startup routing, project configuration, security boundaries, and owner authority in `AGENTS.md`.
- Preserve security boundaries and required workflow gates when simplifying imported instructions.
- Prefer direct, testable instructions over commentary about intent.
- Do not duplicate workspace commands outside the workspace skills.

## Independent skills and explicit composition

Keep each leaf skill useful on its own: state its scope, real prerequisites, and operation-specific safeguards. Operational cross-skill names and links in a portable package must refer only to self or declared `requires`. Apply this rule to `SKILL.md`, supporting documents, examples, helper references, and overview content outside factual attribution. Keep valid same-package references, self/upstream attribution, legal notices, and software/runtime documentation; ordinary discipline or product names are not skill dependencies.

The six bundled output templates in `sync-my-agents-md/templates/` may name target-project skills without declaring synchronizer dependencies. This exception covers only `AGENTS.template.md`, `ARCHITECTURE.template.md`, `CLAUDE.template.md`, `CONTRIBUTING.template.md`, `DOCUMENTATION.template.md`, and `VALIDATION.template.md`. All other portability checks remain applicable; operational instructions, supporting references, and generated skill profiles receive no exception.

Keep optional companions, next-skill recommendations, reverse links to dependent callers, and negated "not a dependency" name-dropping out of portable packages and individual skill profiles. Do not expand `requires` merely to retain a recommendation. Keep collection-specific setup, catalogs, sync tools, and migration history in repository-level documentation rather than portable packages.

### Skill overview READMEs

A skill overview README is the README at the root of a skill package. Include the skill's intent, its real instruction or runtime dependencies, and verified origin or inspiration. A short Usage section and an optional Install section are also allowed. Usage gives a concrete request or example for this skill without duplicating its full operating procedure. Installation must work independently of the repository sync CLI, use the existing pinned acquisition tool, identify the source revision, and select only this skill or its real declared dependencies. State when dependencies require separate installation. State origin and inspiration as factual attribution, not advice to load, install, invoke, or combine another skill. Attribution does not create a dependency or authorize fetching its source.

Keep complete operating workflows in `SKILL.md` and task-specific supporting documents. Do not include harness-specific configuration or paths, license text or links, collection setup, sync-script instructions, or companion/caller recommendations. Keep required legal files intact and separate, including inside independently installable skill folders. Keep repository-level installation and maintenance guidance in repository documentation. Nested technical READMEs and repository-level READMEs are outside this overview rule.

### Instruction dependencies

Declare instruction dependencies only for thin, intentional compositions or individually owner-approved exceptions. For example:

```yaml
requires: ["grilling"]
```

Omit the field when no skills are required. When present, use exactly one unquoted top-level `requires` key with a nonempty, single-line JSON-compatible array of unique skill names. Multiline lists, unquoted items, anchors, and trailing comments are unsupported for this property. Names must resolve to local or installed external skills identified by the YAML catalog; self-references and cycles are invalid. A catalogued but uninstalled requirement is a setup stop, not permission to fetch it. The former `require` spelling is rejected. Rename it to `requires` and do not declare both.

The declaration is the sole source of mandatory skill-to-skill instruction dependencies. Resolve requirements recursively in array order, loading each skill once before its caller. The composition body defines execution sequence, handoffs between declared components, and stops; do not repeat loading procedures or component instructions. A skill may conditionally load its own supporting documents, such as language reference files. Those documents are not separately discoverable skills or `requires` targets, and must not hide undeclared skill dependencies. Operational cross-skill references require a declared dependency; optional recommendations do not create an exception. Verified origin or inspiration in a skill overview README is attribution only, as defined above. Separate repository workflow guides may describe skills explicitly selected by a user or project, but those guides are not part of an individual skill's package or profile.

Keep catalog `prerequisites` (installation closure), `capabilities` (harness features), and `runtime` (tools/runtime requirements) distinct. Local frontmatter instruction requirements must be represented in the catalog's prerequisite closure; catalog validation checks this when a complete source checkout is supplied. Upstream skills may omit the project-specific frontmatter field. Do not interpret a harness capability as a skill name or duplicate source inventories.

Top-level `requires` is not part of the Agent Skills standard and fails its strict reference validator. It acquires model-driven semantics through project routing, not a custom harness loader. External Skills CLI commands do not automatically install these requirements. Outside a managed project, install the declared skills and supply this routing convention explicitly. Report tested harness behavior separately from source inspection or unverified compatibility.

## Skills, instructions, and source ownership

`catalog/skill-catalog.yaml` is the single authored inventory for locally authored skills, unchanged upstream sources, and maintained adaptations. Record source/version information, installation argument arrays, legal files, filtering, prerequisites, and adaptation intent there. Small patches may help, but semantic LLM adaptation is allowed when inputs change and requires a reviewed result. Do not force substantial maintained variants into brittle replacement recipes.

Every `npx` invocation must include `-y` immediately after `npx`. Catalog commands are acquisition instructions, not authority to execute. Keep unwanted OpenAI metadata such as `agents/openai.yaml` out of installed outputs while preserving required supporting and legal files. Missing runtime/parser dependencies require approved setup; read-only detection never installs them.

The Node.js `sync-skills` CLI installs or updates selected skills from the shared catalog. Categories, prerequisites, source commands, filtering, and legal files come from that catalog. Show the exact commands and destinations before execution, require explicit confirmation, preserve skipped/custom content and legacy locks, and stop on unsupported requirements, conflicts, or failed commands. Reuse the pinned Skills CLI; do not create another package manager, custom ownership lock, or instruction installer.

`sync-my-agents-md` is a user-invoked skill for `AGENTS.md` and the instruction documents it references. Inspect project evidence and existing instructions, clarify unresolved material decisions, present exact necessary diffs, and obtain approval before editing. Dependencies in this workflow mean instruction documents, not skill installation prerequisites. Do not install skills, impose a fixed document bundle, or copy templates without approval. Missing required skills remain a setup stop, not permission to install them.

The combined `sync-my-skills` manager, its personal command registration, plan IDs, staging protocol, and manager-owned locks are retired. Existing target workspace rules, security boundaries, approval requirements, validation, and owner authority still apply. Do not migrate or delete existing installations or legacy lock data automatically. Acquiring sources never authorizes running installed code, initializers, tool setup, trust changes, commits, or publication.

## Human-approved instruction adaptation

When repository instructions no longer fit an observed workflow, follow the `instruction-maintenance` skill. An agent may inspect the instruction graph and present an exact proposal without prior approval. It must not mutate instructions until a human explicitly approves that proposal.

Approval is limited to the stated files and rule changes. Changed evidence, scope, dependencies, handoffs, or protected rules require a revised proposal and new approval. After approval, follow the normal issue, task-branch, working-location, validation, commit, and pull-request gates.

This adaptation workflow covers instruction routes, deferred policy documents, dependency or handoff statements, and skill routing metadata. It does not authorize changes to detailed skill behavior.

## Environment contract

The skill-sync CLI reads `CLAUDE_CONFIG_DIR` and `XDG_CONFIG_HOME` for personal installation paths. The documentation build reads `DOCS_BASE` for its site base path.

- Document any future environment input beside the asset that consumes it.
- Reject partial or unknown configuration when a future tool defines a complete, closed input contract.
- Do not introduce credentials merely to inspect, validate, or demonstrate an asset.

## Pull requests

A pull request should:

- contain one focused change
- explain what changed and why
- link the relevant issue when required
- report the checks that ran
- state any validation that could not run
- avoid claiming unsupported or unverified behavior

The repository owner decides when to merge or release.
