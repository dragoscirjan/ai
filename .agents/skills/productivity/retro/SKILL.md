---
name: retro
disable-model-invocation: true
description: Review a bounded work period for evidence-backed process improvements, including workflow, instructions, tools, and handoffs.
---

# Retro

Find evidence-backed changes that prevent observed process or tooling problems. Recommend improvements and let the user choose which to adopt.

## 1. Bound the period and inspect evidence

Review the current session unless the user names another period. Present findings in chat by default; if the request or project policy calls for a file or tracker record, confirm the destination and format before writing.

Read the available session record, diffs, review comments, and check results within the requested project and period. Cite concrete evidence and state what unavailable records prevent you from verifying.

## 2. Diagnose concrete failure points

Look across five areas:

- **Automated checks.** Inspect lint, type-check, test commands, CI, and hooks. Separate missing checks from checks that exist but never ran or failed silently. Treat missing automated enforcement as a finding even when this session stayed clean.
- **Discoverability.** Look for wasted effort finding code, decisions, logs, or context. Fix missing or stale pointers before proposing another document.
- **Instruction clarity.** Spot duplicate, conflicting, or ignored instructions. Keep implementation standards where work happens instead of pushing them onto reviewers alone.
- **Workflow friction.** Check for repeated searches, noisy tool output, unclear task boundaries, unnecessary back-and-forth, and handoffs that lost decisions or verification state.
- **Signal versus noise.** Separate lasting process gaps from one-off friction. Base findings on observed failures and user corrections rather than personal preferences.

Keep only candidates backed by an observation in the available record.

## 3. Recommend and stop

For each candidate, cite the observed evidence, explain the likely cause, name the smallest concrete change and its destination, and state how to verify it. Keep facts separate from hypotheses and order candidates by impact.

Prefer deterministic checks (linters, tests, hooks) for mechanical rules, and update existing docs or skills instead of adding duplicate prose.

Stop at the recommendations. If the evidence supports no change, say so directly. Do not edit files, change instructions, install tools, or publish backlog items without separate authorization.
