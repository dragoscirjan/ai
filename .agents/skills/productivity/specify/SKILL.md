---
name: specify
disable-model-invocation: true
description: Turn agreed decisions into a compact specification with observable behavior, acceptance criteria, constraints, and test boundaries.
requires: ["grilling"]
---

# Specify

Turn settled decisions into a compact **contract** that implementation and review can verify without guessing. Writing the spec records decisions; it never invents new ones.

1. **Close every ambiguity.** Match the project's domain vocabulary and existing contracts. Use the required interview for any unsettled behavior, value, constraint, or failure mode. Ask before changing agreed scope, and report unresolved choices as **blockers** instead of guessing.
2. **Write observable criteria.** Cover normal paths, failure modes, boundary cases, and exclusions. Give each acceptance criterion a stable ID and an **observable** result a fresh reader can check.
3. **Pin interfaces and seams.** Record exact agreed APIs, schemas, and values without speculative file paths or code snippets. Name the test **seam** where each behavior will be observed, preferring existing interfaces and confirming any new seam with the user.
4. **Deliver and stop.** Output in chat by default; confirm the exact file or issue before writing. Include source references, criteria, test seams, status as `draft` or `agreed`, and the next step.

If a write fails, return the spec marked `not saved` and state why. Stop at the specification.
