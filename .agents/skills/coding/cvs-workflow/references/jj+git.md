# Colocated Jujutsu and Git

Use when Git and Jujutsu share a working copy. Select one tool as the writer for the operation. For Jujutsu-owned writes, read [Jujutsu](jj.md). For explicitly Git-owned writes, read [Git](git.md). Apply the integration rules here before running the selected operations.

## Verify the shared state

After checking snapshot safety, use the installed colocation command:

```sh
jj --ignore-working-copy git colocation status
git status
```

Require confirmed colocation, the intended repository, and an understood relationship between Git HEAD, the index, the Jujutsu working change, and the task bookmark. A detached Git HEAD is normal during Jujutsu use; it is not by itself a repair request.

If Git reports an active merge, rebase, cherry-pick, or revert, finish or recover that operation with its owning tool before allowing Jujutsu writes or snapshots. Jujutsu does not understand Git's unfinished merge/rebase state. Stop on unrelated index entries or an unclear tool handoff.

## Keep one write model per operation

Regular Jujutsu commands automatically import and export Git refs in a colocated workspace. Git ref changes can therefore become visible to Jujutsu on its next command. Avoid interleaving mutating commands merely because both CLIs are available.

- Prefer Jujutsu for writes and Git for read-only inspection unless the project explicitly selects a different writer.
- Account for IDEs or other processes that fetch or mutate Git state in the background. Stop on unexpected imported refs or divergence.
- Keep Git index selections separate from Jujutsu selections. Jujutsu ignores the index; staging a file in Git does not constrain a Jujutsu snapshot or finalized change.
- Run project-required checks explicitly for Jujutsu-created commits. Git hook configuration alone provides no Jujutsu verification.
- Resolve Jujutsu conflicts with Jujutsu. Git tools can expose its internal conflict representation as unusual files; do not commit those files as a supposed repair.
- Keep Jujutsu metadata out of authored changes. Do not convert colocation, relocate stores, or create additional working directories as an implicit fix.

A deliberate writer handoff requires inspection of the current Git status, Jujutsu state when safe to snapshot, exact task ref, and candidate diff. Preserve every unrelated file and index entry. If the intended mapping is unclear, stop for a decision.

## Publish and recover through the selected tool

Use the selected tool's narrowly scoped publication procedure and verify the resulting task ref in both views. Do not push once through each tool to make their state appear consistent.

Jujutsu's operation log can record imported Git ref changes. This does not make remote pushes, forge actions, hook side effects, or arbitrary filesystem deletions reversible. Investigate both tools' recorded state before selecting recovery. Do not reset Git's index or working tree merely to match a Jujutsu view.

## Sources

- [Colocation, automatic synchronization, and compatibility limits](https://docs.jj-vcs.dev/latest/git-compatibility/).
- [Jujutsu bookmark mapping and safety checks](https://docs.jj-vcs.dev/latest/bookmarks/).
