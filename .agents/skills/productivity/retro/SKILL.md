---
name: retro
disable-model-invocation: true
description: Review a bounded work period for evidence-backed process improvements, including workflow, instructions, tools, and handoffs.
---

# Retro

Inspect a completed work period and propose small, evidence-backed process fixes.

1. **Gather receipts.** Review the current session unless the user names another period. Read the available session record, diffs, review comments, and check results. State what missing records prevent you from verifying.
2. **Hunt patterns, not one-offs.** Base findings on observed failures and user corrections, not personal taste, across four lenses:
   - **Missing gates.** Lint, type-check, test, CI, or hook gaps, plus checks that exist but never ran or failed silently. A missing automated gate is a finding even when this session stayed clean.
   - **Fog of war.** Wasted effort finding code, decisions, or logs. Fix stale or missing pointers before proposing a new doc.
   - **Instruction drift.** Duplicate, conflicting, or ignored rules. Keep implementation rules where work happens instead of pushing them onto reviewers alone.
   - **Handoff friction.** Repeated searches, noisy output, bad task cuts, unnecessary back-and-forth, or dropped decisions and check state.
3. **Propose the smallest fix.** Order candidates by impact. For each one, give the **receipt**, likely **root cause**, **smallest fix** and target file, and verification check. Keep facts separate from hypotheses. Prefer deterministic checks over prose, and update existing docs before adding new ones.

Report in chat by default; confirm the destination before writing to a file or tracker. If the evidence supports no change, say so. Stop at recommendations.
