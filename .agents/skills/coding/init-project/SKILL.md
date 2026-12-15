---
name: init-project
disable-model-invocation: true
description: "Initialize or adopt project foundations, TypeScript tooling, or Godot GDScript tooling only when explicitly requested."
compatibility: Requires Git, mise, and Bun with Bun.TOML.parse. Initialized targets require an approved Node 24-or-newer/pnpm control plane; GDScript also needs an explicitly selected compatible Godot toolchain. Installation and lockfile updates require approval.
metadata:
  author: dragoscirjan
  version: "1.0"
  opencode/slash: "true"
---

# Project initialization

Initialize only the explicitly requested phase. Bun runs the bundled helpers and is not added to target toolchains.

## 1. Pick one phase

| Requested setup   | Read the applicable definition               | Helper from this directory   |
| ----------------- | -------------------------------------------- | ---------------------------- |
| Shared foundation | [Project foundation](references/project.md)  | `scripts/init.ts`            |
| TypeScript        | [TypeScript rules](references/typescript.md) | `scripts/typescript/init.ts` |
| Godot GDScript    | [GDScript rules](references/gdscript.md)     | `scripts/gdscript/init.ts`   |

Read only the selected definition and its linked prerequisites once. Foundation approval does not cover language setup, and language helpers require an existing approved foundation. Preserve other languages in mixed repositories, and stop on missing references, cycles, or unsupported shapes.

## 2. Plan and confirm

Inspect Git state, manifests, lockfiles, mise tasks, hooks, validation, and CI. Preserve equivalent existing tools, versions, hooks, and package contracts.

Run the selected helper's `--help` from this directory, then run it in its default non-mutating plan mode with the absolute target root. Present the proposed files, versions, dependencies, scripts, hooks, conflicts, install commands, and lockfile changes with existing secrets redacted. Obtain explicit approval for this phase; upgrades, autofixes, and `--install` require separate consent.

## 3. Apply the approved plan

Re-run the approved command with `--apply --confirm`, adding `--install` only when tool installation, lockfile updates, and user-level mise trust changes were explicitly approved. Treat stdout as JSON data and stderr as diagnostics.

Reconcile conflicts with a revised plan instead of forcing templates, and use the owning package manager for manifest and lockfile updates.

## 4. Verify and report

Inspect generated configs, hook permissions, lockfiles, and the full diff. Synchronize dependencies when approved, or report pending installs and lockfiles as gaps, then run applicable checks. Report every gate as `passed`, `failed`, `not run`, or `unsupported`, marking any unconfigured category as a gap.
