# Contributing to AI Skills

Contributions through focused issues and pull requests are welcome. This guide applies to human contributors and coding agents.

Read this document before planning or performing a repository architecture, design, implementation, documentation, configuration, policy, or publication change.

## Contribution workflow

1. Clarify ambiguous requirements and confirm shared understanding. Make use of `research` skill whenever you consider necessary or user requires it.
2. Establish the task branch and location under `AGENTS.md`; verify ownership before continuing existing work.
3. For skills or prompts writing and editing, follow `writing-for-agents`, `asd-ste100-technical` and `unslop` skill rules.
4. For code design, edits, tests, or review, follow `coding-with-rules` and affected-language rules. Use `tdd` for implementation and `debloat` to prevent unnecessary complexity.
5. Implement a focused change. Assess user-documentation impact under `DOCUMENTATION.md` and engineering-documentation impact under `ARCHITECTURE.md`. Update affected material together or explain concretely why no update is needed.
6. Self-review implementation changes with `code-review` before delivery. Perform review for the skill and prompt definitions as well.
7. Add README.md and LICENSE (MIT) files for each written skill. 
  - If the skill is adopted from a different source, the README.md should only mention the source and the direction the skill was modified into. No license file.
7. Follow `VALIDATION.md`, report its evidence, and complete the delivery requirements below. One phase does not authorize the next.

### Instruction dependencies

Declare instruction dependencies only for thin, intentional compositions or individually owner-approved exceptions. For example:

```yaml
requires: ["grilling"]
```

Omit the field when no skills are required. When present, use exactly one unquoted top-level `requires` key with a nonempty, single-line JSON-compatible array of unique skill names. Multiline lists, unquoted items, anchors, and trailing comments are unsupported for this property. Names must resolve to local or installed external skills identified by the YAML catalog; self-references and cycles are invalid. A catalogued but uninstalled requirement is a setup stop, not permission to fetch it. The former `require` spelling is rejected. Rename it to `requires` and do not declare both.

The declaration is the sole source of mandatory skill-to-skill instruction dependencies. Resolve requirements recursively in array order, loading each skill once before its caller. The composition body defines execution sequence, handoffs between declared components, and stops; do not repeat loading procedures or component instructions. A skill may conditionally load its own supporting documents, such as language reference files. Those documents are not separately discoverable skills or `requires` targets, and must not hide undeclared skill dependencies. Operational cross-skill references require a declared dependency; optional recommendations do not create an exception. Verified origin or inspiration in a skill overview README is attribution only, as defined above. Separate repository workflow guides may describe skills explicitly selected by a user or project, but those guides are not part of an individual skill's package or profile.

Keep catalog `prerequisites` (installation closure), `capabilities` (harness features), and `runtime` (tools/runtime requirements) distinct. Local frontmatter instruction requirements must be represented in the catalog's prerequisite closure; catalog validation checks this when a complete source checkout is supplied. Upstream skills may omit the project-specific frontmatter field. Do not interpret a harness capability as a skill name or duplicate source inventories.

Top-level `requires` is not part of the Agent Skills standard and fails its strict reference validator. It acquires model-driven semantics through project routing, not a custom harness loader. External Skills CLI commands do not automatically install these requirements. Outside a managed project, install the declared skills and supply this routing convention explicitly. Report tested harness behavior separately from source inspection or unverified compatibility.

### Skills, instructions, and source ownership

`catalog/skill-catalog.yaml` is the single authored inventory for locally authored skills, unchanged upstream sources, and maintained adaptations. Record source/version information, installation argument arrays, legal files, filtering, prerequisites, and adaptation intent there. Small patches may help, but semantic LLM adaptation is allowed when inputs change and requires a reviewed result. Do not force substantial maintained variants into brittle replacement recipes.

Every `npx` invocation must include `-y` immediately after `npx`. Catalog commands are acquisition instructions, not authority to execute. Keep unwanted OpenAI metadata such as `agents/openai.yaml` out of installed outputs while preserving required supporting and legal files. Missing runtime/parser dependencies require approved setup; read-only detection never installs them.

The Node.js `sync-skills` CLI installs or updates selected skills from the shared catalog. Categories, prerequisites, source commands, filtering, and legal files come from that catalog. Show the exact commands and destinations before execution, require explicit confirmation, preserve skipped/custom content and legacy locks, and stop on unsupported requirements, conflicts, or failed commands. Reuse the pinned Skills CLI; do not create another package manager, custom ownership lock, or instruction installer.

## Setup and development

Keep user documentation in `docs/` and engineering documentation in `arch/`.

## Implementation and tests

- Prefer adequate existing project code, platform features, and maintained modules over writing replacements. Use custom code when reuse cannot meet the requirements or would add more integration and maintenance work. Keep the solution complete and the reuse/build rationale proportional to risk.
- Before adopting third-party code, use the project-root `PERMITED_LICENSES.md`. If absent, use an available installed fallback list. Preserve project restrictions and checks; resolve missing or unreadable lists, conflicts, and unclear terms with the owner before adoption. Confirm selected grants, including dual-license choices, cover the component/version, relevant embedded/transitive code, and intended use, modification, and distribution without requiring proprietary source disclosure or negotiated permission. Honor required notices, attribution, change records, and downstream, patent, and trademark conditions. Use only approved exceptions and authorized checks; list membership or passing checks do not prove product compliance. License eligibility grants neither installation approval nor permission to change project policy or enforcement.

## Configuration

Allow omitted defaultable groups/fields. Preserve required model settings, unknown-setting rejection, selected credentials, explicit capability failures, and publication separation. Keep private configuration outside reviewed repositories and credentials out of CLI arguments. Never inspect credential files for documentation.

Identify the documented revision. Replace obsolete guidance when replacement behavior is delivered; do not advertise proposed files or flags as available.

## Commits, reviews, and publication

Follow branch/location rules, Conventional Commits, and validation gates. Open an issue-linked PR with relevant documentation, changed-behavior tests, separate user/engineering-documentation assessments, check results, unsupported behavior, and gaps.

Release automation remains parked; restoring it requires separate approval. Keep full-version Action tags immutable, release source identical to reviewed source, and npm/Docker/Action versioning distinct.

Publication, version changes, releases, merges, and deployment require their separate owner authorization. Follow `AGENTS.md` for authority.
