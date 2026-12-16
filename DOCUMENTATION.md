# User documentation for AI Skills

Rules for user-facing docs in `docs/`. Keep skill architecture rules and internal design decisions in `ARCHITECTURE.md` (and `arch/` if created later).

## Commands

VitePress configuration lives at `docs/.vitepress/config.mjs` (theme in `docs/.vitepress/theme/`), with base path `/` for both `docs/` and `arch/`. Read `mise.toml` for the `docs*` tasks and run them from the repository root with project-scoped `mise`.

## Audience

- **Write for skill users, not repository maintainers.** Focus on choosing a skill, prerequisites, install commands, example prompts, boundaries, and recovery. Keep internal site mechanics in `docs/maintenance/`.
- **Organize by user task.** Structure authored pages around getting started, workflow guides, and lookup references rather than `.agents/skills/` source folders.
- **Separate implemented from planned.** Never present draft, uncatalogued, or unverified harness behavior as available. Keep guidance distinct from permission: listing a skill does not install it, and a workflow arrow does not authorize the next phase.

## Structure

- `docs/index.md`: home page and category entrypoints (authored).
- `docs/guide/`: getting-started guides (`start.md`, `install.md`, `first-use.md`; authored).
- `docs/workflows/`: five authored primary workflow guides (`plan-a-project.md`, `implement-a-task.md`, `debug-a-problem.md`, `document-a-project.md`, `debloat-a-project.md`) and `supporting-tools.md`, plus generated `index.md` and focused recipe pages driven by `scripts/docs/workflows.mjs`.
- `docs/groups/`: generated category overview pages driven by `groups` in `catalog/skill-catalog.yaml`.
- `docs/skills/`: generated per-skill profiles driven by `catalog/skill-catalog.yaml` and `scripts/docs/skill-notes.mjs`.
- `docs/reference/`: generated lookup pages (`relationships.md`, `catalog.md`, `notices.md`).
- `docs/maintenance/`: authored maintainer guides (`index.md`, `authoring-skills.md`, `diagrams.md`, `publication.md`).
- `docs/diagrams/` and `docs/public/diagrams/`: Archify diagram definitions (`scripts/docs/diagram-specs.mjs`, `scripts/docs/workflow-guide-diagrams.mjs`), manifests, and rendered HTML/SVG artifacts.

Update this map when pages or sections are added, moved, or removed.

## Writing and maintenance

- Follow `document-project`, `asd-ste100-technical`, and `unslop`.
- **Edit at the source, never hand-edit generated pages.** Update `catalog/skill-catalog.yaml`, `scripts/docs/skill-notes.mjs`, or `scripts/docs/workflows.mjs`, then run `mise exec -- node scripts/docs/generate.mjs` and `mise run docs:check`. When changing diagram definitions in `scripts/docs/diagram-specs.mjs` or `scripts/docs/workflow-guide-diagrams.mjs`, follow `docs/maintenance/diagrams.md` for approval and `mise run docs:diagrams` rendering before running `mise run docs:check`.
- Update affected guides, references, examples, and navigation in the same change as any user-visible skill or CLI change, or state concretely why no update is needed.
- Preserve incoming URLs and anchors when moving pages (including focused recipe URLs under `docs/workflows/`), and rebuild generated site output instead of editing `docs/.vitepress/dist/` by hand.
- **Do not write unit tests for documentation prose.** Verify prose and layout with `mise run docs:check`, `mise run docs`, link checks, and walkthroughs per `VALIDATION.md`. Keep `scripts/docs/*.test.mjs` focused strictly on generator logic, catalog invariants, and security checks. A passing build does not prove usability.
