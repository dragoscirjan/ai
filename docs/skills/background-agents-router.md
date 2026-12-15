---
title: "background-agents-router"
---

# background-agents-router

Route authorized background work to models by task tier.

**Group:** [Utility](/groups/utility) · **Availability:** Authored here · **Scope:** project

## When to choose it

You want the parent to choose each worker’s model from a tier map.

**Expected result:** The task record identifies the map, tier, reason and resolved worker model.

## Install this skill

You need Node.js 22.20 or newer, Git, and npm/npx. Run this command from the target project after reviewing its instructions and the skill source.

```sh
npx -y skills@1.7.4 add https://github.com/dragoscirjan/ai/tree/main/.agents/skills/utility/background-agents-router --skill background-agents-router
```

This command selects only `background-agents-router`.

Required instruction packages: [`background-agents`](/skills/background-agents#install-this-skill). If any are missing, the agent must stop and ask you to install them before continuing. The command above does not install these requirements.

Before applying a skill, the agent must verify that it and its declared requirements are installed. Missing instructions stop the task. The agent must ask you to install them rather than fetch, synchronize, substitute, or continue automatically.

See [installation choices](/guide/install) for prerequisites and direct install examples.

## Try it

Load the installed skill in your harness, then adapt this request to your project. This is a prompt, not a shell command.

```text
Use background-agents-router for the authorized review. Report the tier and model for each assignment.
```

## Requirements and boundaries

**Catalogued instruction requirements:** [`background-agents`](/skills/background-agents)

Resolve required instructions in their declared order before applying the skill. The project-specific `requires` extension is not a native harness installation guarantee. A missing requirement stops the affected phase; it does not authorize a download.

**Runtime and setup:**

- The harness must resolve, select and verify the worker model.

If the map is invalid or the harness cannot verify a target, the affected assignment waits for a parent decision.

## Choose worker models

List one or more comma-separated model IDs per tier. A single entry is fixed; multiple entries have equal chances. Use `parent` for the current parent model. To override the defaults, place a complete four-tier `MODEL_DELEGATION.md` at the project root. Only an absent project file selects the bundled map.

## Source and harness support

The catalog records this entry as **optional**, not as automatically selected for every project.

[Read the authoritative skill instructions](https://github.com/dragoscirjan/ai/blob/main/.agents/skills/utility/background-agents-router/SKILL.md). This link follows the source repository's configured catalog ref; the maintained local copy is the documented entry.

Supported catalog harnesses: `pi`, `opencode`, `claude-code`. Runtime availability and actual discovery must still be checked in your chosen harness.
