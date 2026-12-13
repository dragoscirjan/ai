<!-- AUTHORING: Apply the skill's baseline and adaptation rules to every section and placeholder, including the inline prompts below. Preserve predefined content as the baseline. Fill facts from verified evidence; add instructions only for an evidenced gap and with owner approval of the exact diff. Leave unnecessary extension slots empty. Propose necessary project-specific substitutions separately from new policy. -->

<!-- CHECK_COMMANDS: Replace illustrative validation-command comments in the proposed output with verified applicable commands and obtain exact-diff approval. Report unavailable required checks; never publish an empty or no-op gate. -->

<!-- PROJECT_NAME: Verified project name. -->

# Validating {{PROJECT_NAME}}

## Required checks

Read before validating, committing, pushing, or publishing. Work from the approved repository root. Follow `CONTRIBUTING.md` for locked tools/dependencies, test isolation, opt-in, and approval rules.

Before pushing, run:

```bash
# command run for validation; confirm it with user
# i.e. mise run validate
```

For every change, review the complete diff/status, preserve unrelated work, check scope, and run `git diff --check` and `git status`. Check affected docs, links, Markdown headings/references, examples, and commands against implemented behavior. Report results as required under Completion.

<!-- REQUIRED_CHECKS: Change-type checks, prerequisites, working directories, environment, expected evidence, and canonical commands. -->

{{REQUIRED_CHECKS}}

## Limitations

<!-- LIMITATIONS: Absent checks, unavailable tools, environment constraints, and unproven outcomes. -->

{{LIMITATIONS}}

## Completion

Report changed paths, separate user- and engineering-documentation impact, each check as passed/failed/not run/unsupported, failures, unrun reasons, risks, and remaining owner actions.

Unexecuted checks have not passed. Distinguish static inspection, deterministic mocks, replay, live behavior, installed-artifact checks, and actual editor/forge use; also distinguish site builds, executed examples, agent walkthroughs, and actual user testing. None substitutes for another.

Blocked required checks/docs require a reported gap and explicit owner decision before claiming completion. Do not replace missing gates with no-ops.

<!-- COMPLETION: Required evidence, check-status reporting, and owner decisions for blocked requirements. Unexecuted checks have not passed. -->

{{COMPLETION}}
