<!-- AUTHORING: Apply the skill's baseline and adaptation rules to every section and placeholder, including the inline prompts below. Preserve predefined content as the baseline. Fill facts from verified evidence; add instructions only for an evidenced gap and with owner approval of the exact diff. Leave unnecessary extension slots empty. Propose necessary project-specific substitutions separately from new policy. -->

<!-- PROJECT_NAME: Verified project name. -->

# Contributing to {{PROJECT_NAME}}

## Contribution workflow

1. Confirm the outcome, issue, acceptance criteria, and owner agreement.
2. Establish the task branch and location under `AGENTS.md`; verify ownership before continuing existing work.
3. For code design, edits, tests, or review, follow `coding-with-rules` and affected-language rules. Use `tdd` for implementation and `debloat` to prevent unnecessary complexity.
4. Implement a focused change. Assess user-documentation impact under `DOCUMENTATION.md` and engineering-documentation impact under `ARCHITECTURE.md`. Update affected material together or explain concretely why no update is needed.
5. Self-review implementation changes with `code-review` before delivery.
6. Follow `VALIDATION.md`, report its evidence, and complete the delivery requirements below. One phase does not authorize the next.

<!-- TODO: Intstructions need adaptation. The lines above are the core, LLM can propose more instructions based on the project's nature. -->

<!-- CONTRIBUTION_WORKFLOW: Task records, scope, approvals, implementation, documentation assessment, validation, and handoff, with canonical references. -->

{{CONTRIBUTION_WORKFLOW}}

## Setup and development

<!-- SETUP_AND_DEVELOPMENT: Prerequisites, versions, working directories, configured commands, required permissions, and unverified execution. -->

{{SETUP_AND_DEVELOPMENT}}

<!-- TODO: this instruction must stand and be adapted based on the nature of the project -->

Keep user documentation in `docs/` and engineering documentation in `arch/`.

## Implementation and tests

- Prefer adequate existing project code, platform features, and maintained modules over writing replacements. Use custom code when reuse cannot meet the requirements or would add more integration and maintenance work. Keep the solution complete and the reuse/build rationale proportional to risk.
- Before adopting third-party code, use the project-root `PERMITED_LICENSES.md`. If absent, use an available installed fallback list. Preserve project restrictions and checks; resolve missing or unreadable lists, conflicts, and unclear terms with the owner before adoption. Confirm selected grants, including dual-license choices, cover the component/version, relevant embedded/transitive code, and intended use, modification, and distribution without requiring proprietary source disclosure or negotiated permission. Honor required notices, attribution, change records, and downstream, patent, and trademark conditions. Use only approved exceptions and authorized checks; list membership or passing checks do not prove product compliance. License eligibility grants neither installation approval nor permission to change project policy or enforcement.

<!-- IMPLEMENTATION_AND_TESTS: Project conventions, invariants, test organization, compatibility requirements, and canonical guidance. Identify policy ownership, configured checks, approved project-specific exceptions, and unresolved inputs. -->

{{IMPLEMENTATION_AND_TESTS}}

## Configuration

<!-- CONFIGURATION: Configuration ownership, precedence, defaults, secret handling, or its canonical reference. -->

{{CONFIGURATION}}

<!-- TODO: this instructions must stand and be adapted based on the nature of the project -->

Allow omitted defaultable groups/fields. Preserve required model settings, unknown-setting rejection, selected credentials, explicit capability failures, and publication separation. Keep private configuration outside reviewed repositories and credentials out of CLI arguments. Never inspect credential files for documentation.

Identify the documented revision. Replace obsolete guidance when replacement behavior is delivered; do not advertise proposed files or flags as available.

## Commits, reviews, and publication

<!-- COMMIT_AND_PUBLICATION: Commit, review, versioning, and release procedures consistent with AGENTS.md authority. -->

{{COMMIT_AND_PUBLICATION}}

<!-- TODO: this instructions must stand and be adapted based on the nature of the project -->

Follow branch/location rules, Conventional Commits, and validation gates. Open an issue-linked PR with relevant documentation, changed-behavior tests, separate user/engineering-documentation assessments, check results, unsupported behavior, and gaps.

Release automation remains parked; restoring it requires separate approval. Keep full-version Action tags immutable, release source identical to reviewed source, and npm/Docker/Action versioning distinct.

Publication, version changes, releases, merges, and deployment require their separate owner authorization. Follow `AGENTS.md` for authority.
