---
title: "instruction-maintenance"
---

# instruction-maintenance

Audit and propose exact fixes when project instructions, routing metadata, dependencies, or active skills conflict, break, or go stale; wait for human approval before editing.

**Group:** [Agentic work](/groups/agentic-work) · **Availability:** Authored here · **Scope:** project

## When to choose it

Project instructions, routing, dependencies, metadata, or active skills conflict, break, or go stale.

**Expected result:** A read-only audit with a lightweight diff for mechanical drift or a full proposal for policy and behavior changes, followed by only human-approved edits.

## Install this skill

You need Node.js 22.20 or newer, Git, and npm/npx. Run this command from the target project after reviewing its instructions and the skill source.

```sh
npx -y skills@1.7.4 add https://github.com/dragoscirjan/ai/tree/main/.agents/skills/agentic-work/instruction-maintenance --skill instruction-maintenance
```

This command selects only `instruction-maintenance`.

Before applying a skill, the agent must verify that it and its declared requirements are installed. Missing instructions stop the task. The agent must ask you to install them rather than fetch, synchronize, substitute, or continue automatically.

See [installation choices](/guide/install) for prerequisites and direct install examples.

## Try it

Load the installed skill in your harness, then adapt this request to your project. This is a prompt, not a shell command.

```text
Use instruction-maintenance to audit these instructions and active skills. Give me the exact diff, protected-rule impact, and validation plan; wait for approval before editing.
```

## Requirements and boundaries

**Catalogued instruction requirements:** None recorded in the catalog.

Resolve required instructions in their declared order before applying the skill. The project-specific `requires` extension is not a native harness installation guarantee. A missing requirement stops the affected phase; it does not authorize a download.

**Runtime and setup:**

No additional runtime is recorded in the catalog. Check the authoritative instructions and target project before use.

An audit does not authorize its own proposal. Changed scope or protected rules require renewed approval; never weaken security or owner-authority gates to unblock the work.

## Source and harness support

The catalog records this entry as **optional**, not as automatically selected for every project.

[Read the authoritative skill instructions](https://github.com/dragoscirjan/ai/blob/main/.agents/skills/agentic-work/instruction-maintenance/SKILL.md). This link follows the source repository's configured catalog ref; the maintained local copy is the documented entry.

Supported catalog harnesses: `pi`, `opencode`, `claude-code`. Runtime availability and actual discovery must still be checked in your chosen harness.
