---
title: "excalidraw"
---

# excalidraw

Generate paired light and dark SVG diagrams with local Excalidraw rendering and retain editable scene JSON.

**Group:** [Documentation](/groups/documentation) · **Availability:** Authored here · **Scope:** project

## When to choose it

You want an editable Excalidraw scene with paired light and dark SVGs for a project structure, workflow, or component explanation.

**Expected result:** Paired light and dark SVGs, retained scene JSON, and the checks required by the local rendering workflow.

## Install this skill

You need Node.js 22.20 or newer, Git, and npm/npx. Run this command from the target project after reviewing its instructions and the skill source.

```sh
npx -y skills@1.7.4 add https://github.com/dragoscirjan/ai/tree/main/.agents/skills/documentation/excalidraw --skill excalidraw
```

This command selects only `excalidraw`.

Before applying a skill, the agent must verify that it and its declared requirements are installed. Missing instructions stop the task. The agent must ask you to install them rather than fetch, synchronize, substitute, or continue automatically.

See [installation choices](/guide/install) for prerequisites and direct install examples.

## Try it

Load the installed skill in your harness, then adapt this request to your project. This is a prompt, not a shell command.

```text
Use excalidraw to explain these components. Deliver paired light and dark SVGs first, retain the editable scene, and propose any missing local renderer or browser setup before installing it.
```

## Requirements and boundaries

**Catalogued instruction requirements:** None recorded in the catalog.

Resolve required instructions in their declared order before applying the skill. The project-specific `requires` extension is not a native harness installation guarantee. A missing requirement stops the affected phase; it does not authorize a download.

**Runtime and setup:**

- Requires Node.js 22 or newer, the official @excalidraw/cli 0.3.0 package, and an installed Chrome, Chromium, Edge, or Firefox.

The local rendering toolchain is a separate setup requirement. Do not deliver only diagram source when the requested artifact is an SVG diagram, or silently substitute a remote renderer.

## Source and harness support

The catalog records this entry as **optional**, not as automatically selected for every project.

[Read the authoritative skill instructions](https://github.com/dragoscirjan/ai/blob/main/.agents/skills/documentation/excalidraw/SKILL.md). This link follows the source repository's configured catalog ref; the maintained local copy is the documented entry.

Supported catalog harnesses: `pi`, `opencode`, `claude-code`. Runtime availability and actual discovery must still be checked in your chosen harness.
