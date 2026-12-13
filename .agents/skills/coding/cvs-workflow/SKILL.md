---
name: cvs-workflow
description: "Apply Conventional Commits, issue-linked task refs, shared-history safeguards, and PR merge consent when committing or synchronizing Git, Jujutsu, or Mercurial changes."
compatibility: Requires the selected Git, Git-backed Jujutsu, or Mercurial CLI.
metadata:
  author: dragoscirjan
  version: "1.0"
---

# Version-control workflow

Standardize version-control operations for an established task. Task planning, issue creation, working-location setup, and publication decisions are outside this skill. Consume the agreed task context and operation permissions. Loading this skill grants no write or publication authority.

## 1. Establish the operation

Read project instructions and VCS configuration. For a modifying operation, resolve the real issue ID, base revision, full task ref, working directory, intended operation, and its permitted scope. A read-only inspection can report missing context without inventing a task or creating a ref. Verify ownership of existing changes and refs. Preserve unrelated work and use one writer per working directory.

Select the VCS explicitly. For Jujutsu, determine colocation through the installed CLI rather than guessing from directory names. Read the applicable reference before VCS operations:

| Working-copy context                                           | Required reference                       |
| -------------------------------------------------------------- | ---------------------------------------- |
| Git without a colocated Jujutsu workspace                      | [Git](references/git.md)                 |
| Colocated Git and Jujutsu, with either tool selected as writer | [Jujutsu with Git](references/jj+git.md) |
| Non-colocated, Git-backed Jujutsu                              | [Jujutsu](references/jj.md)              |
| Mercurial                                                      | [Mercurial](references/mercurial.md)     |

Use installed help to verify version-dependent flags. Stop on missing tools, unsupported backends, conflicting project rules, uncertain ownership, or unresolved inputs. Do not initialize, convert, install, or reconfigure tools to make the operation possible.

Continue when the selected backend, task context, ownership, and operation scope are established.

## 2. Name the task ref

Require `<type>/<issue-id>-<slug>`. Preserve any repository-mandated prefix before that pattern. Examples are illustrative:

- `feat/123-add-auth`
- `fix/PROJ-456-reject-empty-input`
- `change/chore/123-update-tooling` when the repository requires `change/`.

Use a real issue identifier and a short lowercase hyphenated slug. Use the numeric part of a GitHub-style issue ID, such as `123` from `#123`, and preserve meaningful tracker keys such as `PROJ-456`. Validate the full name with the selected backend. A missing issue ID blocks new task-ref creation; ask for it rather than inventing one.

Use a branch for Git and a bookmark for Jujutsu or Mercurial. A Mercurial project that explicitly requires named branches must resolve that exception before creation. Keep an existing ref only for verified continuation of the same task. A conflicting existing name or nonconforming task ref needs an owner decision, not an automatic rename.

The prefix describes the overall task. Individual commits can have different types. Breaking-change markers belong in commit messages, not in the ref prefix.

Before modifying operations, require a task ref that follows the agreed format and identifies this task. A read-only inspection may instead report a missing or nonconforming ref.

## 3. Use Conventional Commits

Every deliberate commit message you author must follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/):

```text
<type>[optional scope][!]: <description>

[optional body]

[optional footer(s)]
```

Use the project's allowed types and scopes. Without a narrower project convention, use `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, and `revert`. Use lowercase types, a specific description, and a body when the reason or compatibility impact is not obvious. Record the issue in a footer when the project requires one, for example `Refs: #123`.

Mark an incompatible public-interface change with `!` before the colon or a `BREAKING CHANGE:` footer. Explain the impact and migration. Follow stricter project requirements for using both markers.

Apply the message rule to authored merge commits, compensating commits, finalized Jujutsu changes, and squash-merge titles that become commit messages. Preserve imported history rather than rewriting other people's commits to retrofit the convention. Jujutsu's automatic working-copy snapshots and empty working changes are not finalized commits.

[Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html) defines release numbers, not commit or branch prefixes. For a stable public API, `fix` corresponds to PATCH, `feat` to MINOR, and a breaking change of any type to MAJOR. Other types have no implicit version bump. Follow project release policy for `0.y.z`, prereleases, and additional type mappings. Commit classification does not authorize a version edit, tag, or release.

Continue when every newly authored, finalized commit in scope has an accurate message and any breaking change is explicit.

## 4. Preserve and verify the change

- Inspect the complete candidate diff, including deletions, binary files, generated files, and staged or automatically tracked content. Select only task-owned changes. Stop on an inseparable mixture rather than discarding unrelated work.
- Keep secrets out of files and metadata that the VCS can record. Check ignore and tracking rules before Jujutsu snapshotting. Adding an ignore pattern does not untrack existing content. If a secret was recorded, stop publication and report the incident without repeating the value.
- Keep commits focused and independently understandable. Include the tests and documentation needed by the change. Avoid mixing a behavior change with unrelated formatting or cleanup.
- Run the project-required checks for the exact candidate revision. Recheck after a rewrite, conflict resolution, or content change. Report unavailable checks and failed hooks; preserve the checks instead of bypassing them.
- Inspect incoming history before integration and the complete outgoing revision range before publication. Select explicit remotes and refs. Avoid broad operations that can include unrelated work.
- Preserve shared or published history by default. Use a new compensating commit for a published mistake. Rewrite only identified task-owned history within the granted scope; published-history replacement needs explicit approval for that replacement.
- Stop on unexpected divergence, rejected pushes, conflicted refs, or unclear conflict resolution. Diagnose the state before selecting a merge, rebase, or recovery. A force flag is not a routine retry.
- Before a destructive or history-rewriting operation, record the exact affected revisions and explain the recovery limits. A reflog or operation log does not guarantee recovery of unrecorded files or undo remote publication.

Continue when the candidate revision, messages, checks, and outgoing scope have been verified, with any remaining limits stated.

## 5. Respect the merge boundary and report

Never merge a pull request or enable auto-merge without explicit prior owner consent for that PR and its integration target. Review approval, passing checks, an approved implementation, or an open PR is not merge consent. If the PR head, target, or approved merge method changes, obtain renewed consent before integration. Preserve Conventional Commit information and breaking-change notes in any authored integration message.

Report the selected VCS and colocation mode, issue ID, task ref, base, absolute working directory, exact affected revisions, checks, remaining changes, and actual operation results. Distinguish prepared, committed, published, and merged states. Stop at the boundary of the authorized operation; leave workspace cleanup and release decisions outside this workflow.
