<!-- PROJECT_NAME: Verified project name. -->

# Contributing to {{PROJECT_NAME}}

## Contribution workflow

<!-- CONTRIBUTION_WORKFLOW: Task records, scope, approvals, implementation, documentation assessment, validation, and handoff, with canonical references. -->
{{CONTRIBUTION_WORKFLOW}}

## Setup and development

<!-- SETUP_AND_DEVELOPMENT: Prerequisites, versions, working directories, configured commands, required permissions, and unverified execution. -->
{{SETUP_AND_DEVELOPMENT}}

## Implementation and tests

- Prefer adequate existing project code, platform features, and maintained modules over writing replacements. Use custom code when reuse cannot meet the requirements or would add more integration and maintenance work. Keep the solution complete and the reuse/build rationale proportional to risk.
- Before adopting third-party code, use the project-root `PERMITED_LICENSES.md`. If absent, use an available installed fallback list. Treat an unreadable project policy or missing list as a blocker. Preserve project restrictions and configured checks. Resolve policy conflicts before affected adoption.

  Confirm the component/version, intended use, modification and distribution, applicable grants, and relevant embedded/transitive code. Resolve dual-license choices explicitly. The terms must allow proprietary code to remain private without separately negotiated permission. Refer unknown, incompatible, or ambiguous terms to the owner. Apply only approved project-specific exceptions.

  Retain required notices and attribution. Record changes and honor downstream, patent, and trademark conditions where applicable. A license identifier or passing metadata check does not establish compliance for the whole product. Use existing authorized checks. License eligibility grants neither installation approval nor permission to change project policy or enforcement.

<!-- IMPLEMENTATION_AND_TESTS: Project conventions, invariants, test organization, compatibility requirements, and canonical guidance. Identify policy ownership, configured checks, approved project-specific exceptions, and unresolved inputs. -->
{{IMPLEMENTATION_AND_TESTS}}

## Configuration

<!-- CONFIGURATION: Configuration ownership, precedence, defaults, secret handling, or its canonical reference. -->
{{CONFIGURATION}}

## Commits, reviews, and publication

<!-- COMMIT_AND_PUBLICATION: Commit, review, versioning, and release procedures consistent with AGENTS.md authority. -->
{{COMMIT_AND_PUBLICATION}}
