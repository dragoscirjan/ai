# Mercurial

Use Mercurial changesets and bookmarks rather than translating Git commands by name. Resolve `TASK_REF` and the publication destination `DEST` from the agreed task context. Check installed help for version-dependent commands and enabled extensions.

## Inspect the task and working copy

```sh
hg summary
hg status
hg parents
hg bookmarks
hg branch
hg diff --stat
hg diff
hg resolve --list
```

Require the established task bookmark and intended parent changeset. Resolve unfinished merges and unresolved files before an ordinary commit. Preserve unrelated changes.

Prefer bookmarks for task refs. Bookmarks are movable labels; named branches become permanent changeset metadata. Do not create a named branch per issue unless the project explicitly requires that model. An active bookmark normally advances when a commit is made, unlike Jujutsu's bookmark behavior. Verify that the intended bookmark is active.

Mercurial has no Git-style index. A plain commit can include all tracked modifications. Inspect selected files and their tracked, added, removed, or missing states. Add or remove only explicit task-owned paths; broad add/remove discovery can collect unrelated files.

## Commit the intended changes

The path and message below are illustrative. After reviewing the exact selected change and running its required checks:

```sh
hg diff -- path/to/file
hg commit --message "fix(parser): reject empty input" -- path/to/file
hg log --rev . --template '{node|short} {desc|firstline}\n'
hg status
hg bookmarks
```

Use a Conventional Commit message for every authored changeset. A merge commit may require committing the complete merge rather than a partial file selection. Verify both parents and the full merged result instead of forcing the ordinary selected-file procedure.

Honor project hooks, identity, and signing requirements. A passing test that depends on unrelated uncommitted content does not prove the selected changeset is complete.

## Respect phases and shared history

Inspect phases before amending, rebasing, or otherwise rewriting:

```sh
hg log --rev . --template '{node|short} {phase}\n'
```

Public changesets are published history and should remain immutable. Draft does not prove that nobody else has a copy; a non-publishing server can exchange draft changesets. Secret phase prevents ordinary exchange but is not encryption or a credential-protection boundary.

Use a reviewed compensating changeset for a published mistake. A backout can commit automatically; use `hg backout --no-commit` with the exact approved revision to review the inverse change, run checks, and supply a Conventional Commit message yourself. Backout does not handle an unwanted merge. `hg revert` changes working-copy files; it is not Git's history-preserving `git revert` operation.

Rebase, amend, and history-editing capabilities depend on the installed version and enabled extensions. Missing support blocks that operation. Do not enable extensions, force public changesets back to draft, strip history, or use a clean update to bypass the safety boundary.

## Synchronize and publish a bookmark

For an authorized synchronization, pull from the intended destination and inspect incoming history. Pulling and updating the working copy are separate decisions. Inspect any divergent bookmark before choosing a merge or other project-approved integration.

For an authorized publication, inspect outgoing changesets reachable from the task bookmark and publish only that bookmark:

```sh
hg outgoing --rev "$TASK_REF" "$DEST"
hg push --bookmark "$TASK_REF" "$DEST"
```

These commands contact the destination. An outgoing query with no outgoing changes normally returns status 1; distinguish that from an error. Verify that the destination, bookmark, complete outgoing ancestry, and phase effects match the intended update.

A push that would create an unexpected head must be investigated. Force and new-branch flags are not routine retries. After publication, verify the remote result and the local bookmark and phase state.

## Sources

- [Bookmarks and active-bookmark behavior](https://www.mercurial-scm.org/help/commands/bookmarks.html).
- [Permanent named branches](https://www.mercurial-scm.org/help/commands/branch.html).
- [Phases and publishing servers](https://www.mercurial-scm.org/help/topics/phases.html).
- [Commit selection](https://www.mercurial-scm.org/help/commands/commit.html).
- [Backout behavior and commit control](https://www.mercurial-scm.org/help/commands/backout.html).
- [Push scope and safety](https://www.mercurial-scm.org/help/commands/push.html).
- [Outgoing status codes](https://www.mercurial-scm.org/help/commands/outgoing.html).
