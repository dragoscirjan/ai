---
title: "vcs-workflow"
---

# vcs-workflow

Apply Conventional Commits, issue-linked task refs, shared-history safeguards, and PR merge consent when committing or synchronizing Git, Jujutsu, or Mercurial changes.

**Group:** [Utility](/groups/utility) · **Availability:** Authored here · **Scope:** project

## When to choose it

An established task needs safe Git, Jujutsu, or Mercurial commit and synchronization operations.

**Expected result:** Issue-linked task refs, Conventional Commits, preserved shared history, immutable full-version tags tied to approved revisions, and explicit PR merge consent.

## Install this skill

You need Node.js 22.20 or newer, Git, and npm/npx. Run this command from the target project after reviewing its instructions and the skill source.

```sh
npx -y skills@1.7.4 add https://github.com/dragoscirjan/ai/tree/main/.agents/skills/utility/vcs-workflow --skill vcs-workflow
```

This command selects only `vcs-workflow`.

Before applying a skill, the agent must verify that it and its declared requirements are installed. Missing instructions stop the task. The agent must ask you to install them rather than fetch, synchronize, substitute, or continue automatically.

See [installation choices](/guide/install) for prerequisites and direct install examples.

## Try it

Load the installed skill in your harness, then adapt this request to your project. This is a prompt, not a shell command.

```text
Use vcs-workflow to inspect the prepared change for issue 123. Check the task ref, commit message, outgoing scope, and backend-specific risks. Do not commit, publish, or merge.
```

## Requirements and boundaries

**Catalogued instruction requirements:** None recorded in the catalog.

Resolve required instructions in their declared order before applying the skill. The project-specific `requires` extension is not a native harness installation guarantee. A missing requirement stops the affected phase; it does not authorize a download.

**Runtime and setup:**

- The selected Git, Git-backed Jujutsu, or Mercurial CLI. Missing tools require separately approved setup.

Consume existing task context and operation permissions rather than planning tasks or granting publication authority. Require a real issue ID for a new task ref. PR merges and auto-merge need explicit prior owner consent. Validation policy and enforcement belong to the user or project.

## Source and harness support

The catalog records this entry as **optional**, not as automatically selected for every project.

[Read the authoritative skill instructions](https://github.com/dragoscirjan/ai/blob/main/.agents/skills/utility/vcs-workflow/SKILL.md). This link follows the source repository's configured catalog ref; the maintained local copy is the documented entry.

Supported catalog harnesses: `pi`, `opencode`, `claude-code`. Runtime availability and actual discovery must still be checked in your chosen harness.
