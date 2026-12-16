# Validating AI Skills

Checks and reporting rules before pushing or delivering work. Run the checks that match the changed files and behavior.

## Required checks

Run the project's verification suite before pushing:

```bash
mise run validate
```

Read `mise.toml` for individual formatting, lint, docs, and test tasks.

For every change, also verify:

- `git diff --check` and `git status` confirm clean scope, no unrelated edits, and no stray files.
- Affected docs, relative links, commands, and examples match implemented behavior.
- Changed-behavior tests pass without weakening existing assertions or thresholds.

## Skill changes

When adding or modifying a skill:

- Verify core `name` and `description` frontmatter, directory-to-`name` match, and any approved project or harness extensions. Never claim raw strict Agent Skills compliance for files using top-level `requires`.
- Verify optional `requires` is one nonempty single-line JSON-compatible array of unique valid names with no self-reference or cycles, aligned with `prerequisites` in `catalog/skill-catalog.yaml`.
- Run `mise run lint:instructions` to verify package independence: operational cross-skill names, links, helper imports, and install examples target only self or declared `requires`, with no `sync-skills` or collection-setup leakage.
- Verify each local skill's `README.md` covers intent, declared dependencies, `## Usage`, pinned standalone `## Install`, and factual `## Origin` or `## Inspiration` without workflow steps, harness-specific paths, or license links, while required legal files stay beside `SKILL.md`.
- Verify source discovery in Pi from `.agents/skills/<category>/<name>/` and flat target installations under `.agents/skills/<name>/` (with exact relative `.claude/skills/<name>` projections in target projects, not in this source repository).
- **Coding-family changes (`coding`, `coding-with-rules`).** Confirm `coding` stays independent, `coding-with-rules` declares `requires: ["coding"]`, language and extension guides stay plain Markdown under `coding-with-rules/references/` (not separate skills), project config overrides fallbacks (including `jscpd`), numeric thresholds come only from project config, and no skill installs or reconfigures tools without approval.
- **Workspace-skill changes (`isolated-workspace`, `cleanup-workspaces`).** Run the Bun workspace safety tests via `mise run test` covering Git, Jujutsu, `jj+git`, and Mercurial paths and safety stops. Confirm explicit `--vcs` selection, non-destructive planning (`--apply --confirm --plan-id`), protection of active, primary, dirty, locked, conflicted, and unmerged workspaces, and no workspace commands duplicated in project policy files.
- **`sync-my-agents-md` changes.** Verify user-only invocation (`disable-model-invocation: true`), no declared skill dependencies, instruction-document-only scope, backup and delete confirmation, exact-diff approval, and no skill installation, setup, commit, or publication.

## Catalog, CLI, Markdown, and policy changes

- **Catalog and `sync-skills` CLI changes.** Run `mise run test` and `mise run lint:instructions`. Verify strict YAML parsing, schema version, safe paths, pinned upstream revisions, six shared groups, `npx -y` prefixes, filtering of `agents/openai.yaml`, legal file preservation, conflict and overwrite stops, packed or Git-installed `sync-skills` execution, and zero edits to target project instructions or legacy locks.
- **Markdown changes.** Run `mise run format:markdown:check` and `mise run lint:markdown` (covering tracked root Markdown and grouped skill packages, including `retired/`, excluding generated docs and flat external installs). Use `mise run format:markdown` only for approved formatting fixes and review diffs to preserve prose, frontmatter, code blocks, and links. Check heading order, sentence-case headings, and local and external links.
- **Documentation site changes.** Verify documentation impact, walk through first-use steps, and run `mise run docs:check` and `mise run docs`. When site layout, theme, or navigation changes, also build with `DOCS_BASE=/projects/ai-skills/ mise run docs` and run `scripts/docs/browser-check.mjs` for `preview` and `dev`.
- **Policy and instruction changes.** Confirm `AGENTS.md` contains only startup routing, scope, stack and tooling, VCS and workflow, and safety and authority; confirm every deferred doc and mandatory skill has a clear trigger; confirm `instruction-maintenance` and explicit human approval of the exact diff precede instruction edits; check for conflicts or duplication across instruction files.

## Limitations

- No single automated test suite covers live multi-harness skill discovery across Pi, OpenCode, and Claude Code, live remote GitHub `npx` runs, or human walkthrough usability. Report static checks, local smoke tests, and live verification separately.
- Full cross-VCS workspace tests require Bun plus `git`, `jj`, and `hg` (the full matrix runs in `.github/workflows/ci.yml`).
- Browser visual checks (`scripts/docs/browser-check.mjs`) require local Chromium and run separately from `mise run validate`.
- If a required check cannot run locally, state why and obtain an owner decision before treating the change as complete.

## Delivery report

Summarize before pushing or opening a PR:

- **Changed files** and their scope.
- **Checks passed**, **checks failed**, and **checks not run** with the exact reason.
- **Remaining risks or gaps.**

Never report an unexecuted check as passed, and never treat a passing build as proof of live usability or runtime behavior.
