# Default task labeling

Use this policy only when the target project has no root `TASK_LABELING.md`.

## Task types

Assign one type to each task from this list: `initiative, epic, story, task, bug`.

Use parent-child relationships to express hierarchy.

## Priorities

Assign one priority from `priority:p1` through `priority:pN`, where lower numbers mean higher priority. `N` is the number of priority levels for the project, with no fixed maximum.

Use the user's requested scale, or reuse the destination's established scale. If neither exists, choose a scale that fits the project and state it in the plan. Create only the priority labels the plan uses.

## Additional labels

Apply relevant labels from this list:

`architecture, coding, hld, lld, design, question, documentation`

Apply `wontfix`, `invalid`, or `duplicate` only when that disposition is established. Reuse existing labels with the same meaning, and create new labels only when existing ones do not cover a useful classification.

## Recording labels

Use the destination's native labeling feature and create missing labels needed by the plan within the agreed destination. Report a blocker if label creation fails or needs extra permission.

Keep labels out of task titles when the destination supports native labels. Otherwise prefix titles with bracketed labels, for example:

`[task][priority:p2][documentation] Update the setup guide`
