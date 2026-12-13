# Jujutsu

Use for Git-backed Jujutsu operations. Non-colocated workspaces use this reference directly. Colocated workspaces also need [Jujutsu with Git](jj+git.md). A hidden Git store does not make the repository independent of Git.

The examples use current Jujutsu command forms. Check installed help before using them on a different version. Resolve `TASK_REF` and `REMOTE` from the agreed task context.

## Inspect without confusing snapshots with finalized changes

Most Jujutsu commands snapshot working-copy changes into the working-copy commit. Check working-copy files, ignore rules, and tracking scope before allowing a new snapshot.

```sh
jj --ignore-working-copy status
jj --ignore-working-copy git colocation status
```

These commands inspect the last recorded working-copy state. They do not prove that unsnapshotted filesystem content is safe or unchanged. After the snapshotting scope is understood:

```sh
jj status
jj diff --summary
jj diff
jj bookmark list
```

Require the established task change and bookmark. Use full revision IDs when short identifiers are ambiguous. A change ID can survive a rewrite while its commit ID changes. Identify which one an operation needs.

Jujutsu has no Git-style staging area. A bookmark is not an active Git branch and does not automatically advance onto every new child. Inspect the bookmark's target rather than assuming it follows the working copy.

## Finalize only task-owned changes

Split or select changes before finalization when the working-copy commit contains multiple logical changes. Inspect the resulting revisions and remaining working-copy content. An ordinary commit or description command is not permission to include every automatically tracked file.

Once `@` contains exactly the intended change, an illustrative finalization is:

```sh
jj describe @ --message "fix(parser): reject empty input"
jj new
jj bookmark set "$TASK_REF" --revision @-
jj log --revisions "$TASK_REF" --no-graph
jj status
```

Here `jj new` leaves an empty working change above the finalized change, so `@-` identifies the parent just finalized. Use an explicitly verified revision instead if the working state differs. If bookmark movement is refused, inspect it; do not add a backwards-movement override as a retry.

Give every finalized change its own Conventional Commit description. Empty working changes and intermediate snapshots are exempt. Inspect the whole unpublished ancestry for missing descriptions, conflicts, unintended files, and inaccurate messages.

## Synchronize and publish a bookmark

For an authorized synchronization, fetch the named remote, then inspect incoming history and local/remote bookmark positions:

```sh
jj git fetch --remote "$REMOTE"
jj bookmark list
jj log
```

Resolve bookmark conflicts and understand divergence before integration. A rebase can rewrite descendants and move bookmarks along with rewritten changes. Keep immutable and shared revisions protected.

Before an authorized publication, run the configured checks explicitly. Jujutsu does not execute Git hooks. Preview and push only the reviewed bookmark:

```sh
jj git push --remote "$REMOTE" --bookmark "$TASK_REF" --dry-run
jj git push --remote "$REMOTE" --bookmark "$TASK_REF"
```

Both commands may contact the remote. Inspect the range that will become reachable there. Preserve the CLI's remote-state, description, conflict, identity, and immutability safeguards. A rejected update is a reason to inspect and reconcile, not to disable validation. Verify the remote bookmark and published revision after success.

## Recover with an identified operation

Use `jj op log` to find the operation and affected refs. Distinguish an operation ID from a change ID or commit ID. Choose `jj undo`, a targeted operation reversal, or restoration only after checking the exact affected view and any later work.

Operation-log recovery concerns recorded local repository state. It does not recall a remote push or recover arbitrary unrecorded files. Preserve current evidence and unrelated changes before recovery.

## Sources

- [Working-copy snapshots and ignored files](https://docs.jj-vcs.dev/latest/working-copy/).
- [Bookmarks and push safety checks](https://docs.jj-vcs.dev/latest/bookmarks/).
- [Git compatibility and hooks](https://docs.jj-vcs.dev/latest/git-compatibility/).
- [Operation-log recovery](https://docs.jj-vcs.dev/latest/operation-log/).
- [Installed command reference](https://docs.jj-vcs.dev/latest/cli/).
