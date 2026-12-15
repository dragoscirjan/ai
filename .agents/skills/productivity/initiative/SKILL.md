---
name: initiative
disable-model-invocation: true
description: Turn an idea or research into an agreed brief covering the problem, outcomes, scope, constraints, and success measures.
requires: ["grilling"]
---

# Initiative

Turn an idea or prior findings into an agreed brief before design or coding starts. Keep technical design and implementation details out of the brief.

## 1. Gather context

Read supplied references, notes, and prior decisions. Look up verifiable facts directly rather than asking the user.

Treat prior recommendations as proposals until the user accepts them. Flag any missing context that prevents agreement before moving forward.

## 2. Settle the brief

Use the required interview to confirm each of these points:

- The problem, who it affects, and why change now.
- The desired outcome and how to measure success and failure.
- What is in scope, out of scope, and constrained.
- Material assumptions and open risks.

Reuse answers the user already confirmed. Alternate questions with direct inspection as needed. Surface unresolved decisions as blockers instead of drafting around them.

Continue to the brief once the user confirms these points.

## 3. Deliver and stop

Present the brief in chat by default. If the request or project policy calls for an issue or file, confirm the exact destination and whether to create or update it before writing.

Record the agreed points, starting references, open uncertainties, status (`draft` or `agreed`), and the next step. Keep confirmed decisions separate from assumptions and proposals.

After saving to a file or tracker, verify the written content and report its path or URL. If a save is blocked, return the brief marked "not saved" and state what is needed.

Stop at the brief. Agreeing on an initiative does not authorize implementation or delegation.
