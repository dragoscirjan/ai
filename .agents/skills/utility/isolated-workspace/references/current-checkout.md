# Use the current checkout

Create or verify the task ref directly in the current checkout without creating a separate workspace or requiring Bun. Use only the selected VCS.

## Pre-check

For a new task, require a clean checkout and a new task ref. If unrelated changes or an uncertain ref exist, stop and ask how to preserve that work; never stash, reset, clean, rename, or overwrite it.

For continuation, verify the current ref and every local change belong to this task, then skip creation.

## Git

Inspect status, branch, and base (replace example values with the resolved ref and base):

```sh
TASK_REF='change/issue-42'
BASE='main'
git status --short
git branch --show-current
git check-ref-format --branch "$TASK_REF"
git rev-parse --verify "$BASE^{commit}"
git branch --list "$TASK_REF"
```

Continue only when the tree is clean, the base resolves, and `$TASK_REF` does not exist. Then create and verify the branch:

```sh
git switch --create "$TASK_REF" "$BASE"
git branch --show-current
git status --short
```

Stop before any edits if the switch fails or the current branch does not match `$TASK_REF`. Never force-create over an existing branch.

## Jujutsu

Inspect working copy, base, and bookmark:

```sh
TASK_REF='change/issue-42'
BASE='trunk()'
jj status
jj diff --summary
jj log --revisions "$BASE" --no-graph
jj bookmark list "$TASK_REF"
```

Continue only when the working copy has no file changes, `$BASE` resolves to one revision, and `$TASK_REF` does not exist. Then create and verify the change and bookmark:

```sh
jj new "$BASE" --message "$TASK_REF"
jj bookmark create "$TASK_REF" --revision @
jj log --revisions @ --no-graph
jj bookmark list "$TASK_REF"
jj status
```

Require both commands to succeed with `$TASK_REF` at `@` and no file changes. If bookmark creation fails after `jj new`, stop and report the partial setup while preserving the new change and existing bookmarks.

## Colocated Jujutsu and Git (`jj+git`)

Before running the Jujutsu commands above, verify colocation and confirm Git has no unfinished merge, rebase, cherry-pick, revert, bisect, or staged index entries:

```sh
jj --ignore-working-copy git colocation status
git status --short
```

If Git has an active operation or staged entries, stop and resolve them with Git first. Otherwise follow the **Jujutsu** steps above; Jujutsu exports the task bookmark to Git automatically.

## Mercurial (`hg`)

Prefer movable bookmarks; use named branches only when explicit project policy requires them. Inspect status, active operations, base, and bookmarks:

```sh
TASK_REF='change/issue-42'
BASE='default'
hg status
hg resolve --list
hg parents
hg bookmarks
```

Continue only when the working copy is clean, no merge or unresolved conflict is active, `$BASE` resolves cleanly, and `$TASK_REF` does not exist. Then update to `$BASE` and create the active task bookmark:

```sh
hg update --rev "$BASE"
hg bookmarks -- "$TASK_REF"
hg bookmarks
hg status
```

Require `$TASK_REF` to be the active bookmark (`*`) with a clean working copy before starting edits. Never pass `--clean` or `--force`.
