# Default task labeling

Fallback policy used only when the target project has no root `TASK_LABELING.md`.

- **Type.** Pick one from `initiative, epic, story, task, bug`. Express hierarchy with parent-child links.
- **Priority.** Pick one from `priority:p1` through `priority:pN`, where lower numbers mean higher priority. Reuse the user's or tracker's scale; otherwise pick a scale that fits and state it. Create only the levels the plan uses.
- **Topic labels.** Apply relevant labels from `architecture, coding, hld, lld, design, question, documentation`. Use `wontfix`, `invalid`, or `duplicate` only when already decided. Reuse matching tracker labels before creating new ones.
- **Recording.** Apply labels natively and create missing ones within the agreed tracker; report a blocker if permission fails. If the tracker has no labels, prefix titles instead, for example `[task][priority:p2][documentation] Update the setup guide`.
