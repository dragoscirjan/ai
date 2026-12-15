---
name: initiative
disable-model-invocation: true
description: Turn an idea or research into an agreed brief covering the problem, outcomes, scope, constraints, and success measures.
requires: ["grilling"]
---

# Initiative

Turn an idea or prior findings into a short, agreed **brief** before design or code starts. Keep technical design and implementation out.

1. **Grill to agreement.** Treat prior recommendations as proposals until accepted. Use the required interview to lock down four things:
   - **Problem.** What is broken or missing, who it hurts, and why now.
   - **Outcome.** The desired result, plus clear success and failure signals.
   - **Boundaries.** Scope, explicit **non-goals**, and hard constraints.
   - **Risks.** Key assumptions and open unknowns.
2. **Stop on blockers.** Never write around an unsettled decision; surface it as a **blocker** until the user chooses.
3. **Deliver the brief.** Output in chat by default; confirm the exact file or issue before writing. Include the four sections above, source references, status as `draft` or `agreed`, and the next step. Keep confirmed decisions separate from assumptions.

If a file or tracker write fails, return the brief marked `not saved` and state why. Stop at the brief.
