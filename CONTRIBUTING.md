# Contributing to AI Skills

Skill authoring, catalog maintenance, supporting script, testing, and review rules for this repository. Follow `AGENTS.md` for branch, merge, and safety policy.

## Workflow

1. Clarify ambiguous requirements and confirm the issue or scope before editing. Use `research` when needed, and complete the external skill-discovery check in `ARCHITECTURE.md` before proposing or revising a skill.
2. Start on a dedicated task branch or worktree per `AGENTS.md`; verify ownership before continuing existing work.
3. For skill, prompt, and template authoring or edits, follow `writing-for-agents`, `asd-ste100-technical`, and `unslop`.
4. For changes to supporting scripts (`scripts/`, skill helpers, or VitePress tooling), follow `coding-with-rules` for affected languages, `tdd` when building test-first, and `debloat` to keep the design simple.
5. Update `catalog/skill-catalog.yaml`, skill overviews, legal files, affected user docs under `DOCUMENTATION.md`, and design docs under `ARCHITECTURE.md` in the same change, or explain concretely why no update is needed.
6. Self-review both skill definitions and any supporting script changes with `code-review`.
7. Run the required checks in `VALIDATION.md` before opening an issue-linked PR. One phase never authorizes the next.

## Skill authoring and package rules

- **Earn every line.** Be deliberately selective about adding rules, options, reference files, or helper scripts. Before adding an instruction or abstraction, verify it solves a real recurring problem right now; if not, leave it out.
- **Skill overviews and legal files.** Add `README.md` and `LICENSE` (MIT) for every authored skill. Keep `README.md` limited to intent, real dependencies, a short `## Usage` example, a pinned standalone `## Install` command (`ref="<published-tag-or-commit>"` using the pinned `skills` CLI version from `catalog/skill-catalog.yaml`), and optional factual `## Origin` or `## Inspiration`. Omit operating workflows, harness-specific paths (`.claude/`), license prose or links, and `sync-skills` guidance from `README.md`. For locally maintained adaptations of upstream skills, document the pinned upstream revision and adaptation direction in `README.md` and keep required legal files (such as `LICENSE` and `LICENSE.upstream`) beside `SKILL.md` as declared in `catalog/skill-catalog.yaml`.
- **Catalog and source ownership.** `catalog/skill-catalog.yaml` is the single authored inventory for locally authored skills, pinned upstream sources, maintained adaptations, groups, prerequisites, filtering, and legal files. Every `npx` command must include `-y` right after `npx`. Catalog commands describe acquisition, not authority to run them. Exclude `agents/openai.yaml` from installed outputs while preserving required supporting and legal files. The `sync-skills` CLI installs or updates selected skills from the catalog after explicit preview and confirmation, and never edits project instruction files.

### Instruction dependencies

Declare `requires` only for thin, intentional compositions or owner-approved exceptions:

```yaml
requires: ["grilling"]
```

Omit `requires` when no skills are required. When present, use one unquoted top-level `requires` key with a nonempty, single-line JSON-compatible array of unique skill names. Multiline lists, unquoted items, anchors, trailing comments, self-references, cycles, and the former `require` spelling are invalid. Names must resolve to local or catalogued external skills; a catalog entry is a source record, not permission to fetch an uninstalled skill. Operational cross-skill references require a declared dependency; same-package supporting files (such as `references/`) are not separately discoverable skills or `requires` targets. Keep catalog `prerequisites` (installation closure), `capabilities` (harness features), and `runtime` (external tools) distinct, and keep local frontmatter `requires` aligned with catalog `prerequisites`. Top-level `requires` is a project routing convention, not part of the strict Agent Skills specification.

## Commands

Read `mise.toml` for available `mise run` tasks and descriptions, and `mise.lock` for pinned tool versions. Run tasks from the repository root with project-scoped `mise`.

## Supporting scripts, reuse, and licensing

- **Reuse first.** Prefer adequate existing project helpers, platform features, and maintained modules over custom replacements when editing supporting scripts. Keep solutions simple and proportional to risk.
- **Check licenses before adopting third-party skills or code.** Follow a project-root `PERMITED_LICENSES.md` if present, or the bundled fallback list in `.agents/skills/coding/coding/PERMITED_LICENSES.md`. Confirm license terms cover intended use, modification, and distribution, and preserve required notices and legal files. License eligibility does not authorize installing a dependency or changing project policy.
- **Keep script tests behavioral and co-located.** Test observable behavior at public seams, and place `*.test.mjs` or `*.test.ts` files beside the scripts they test. Never weaken, skip, or delete failing tests to get a pass.
- **Protect configuration and secrets.** Keep private configuration outside the repository, never pass credentials in CLI arguments, and never inspect secret files for documentation.
- **Releases and publication.** Version releases run only via the manual `version.yml` workflow on `main` (see `README.md`) with explicit owner approval. Never tag, publish, merge, or deploy without separate owner authorization.
