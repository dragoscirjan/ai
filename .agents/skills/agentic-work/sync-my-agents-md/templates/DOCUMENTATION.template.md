# User documentation for {{PROJECT_NAME}}

Rules for user-facing docs in `docs/`. Keep internal architecture and design decisions in `ARCHITECTURE.md` under `arch/`.

## Platform and commands

<!-- REPLACE: State the shared documentation platform such as VitePress or MkDocs, config path, and verified build and check commands. -->

## Audience and structure

- **Write for users, not implementers.** Focus on tasks, prerequisites, commands, expected results, and recovery. Keep internal architecture and release mechanics out of first-use guides.
- **Organize by user task.** Structure pages around tutorials, how-to guides, and lookup references rather than source directory layout.
- **Separate implemented from planned.** Never present proposals or unreleased features as available.

## Writing and maintenance

- Follow `document-project`, `asd-ste100-technical`, and `unslop`.
- Update affected guides, references, examples, and navigation in the same change as any user-visible change, or state why no update is needed.
- Preserve incoming URLs and anchors when moving pages, and rebuild generated site output instead of editing it by hand.
- Verify builds, links, and walkthroughs per `VALIDATION.md`. A passing build does not prove usability.
