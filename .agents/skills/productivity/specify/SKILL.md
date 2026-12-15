---
name: specify
disable-model-invocation: true
description: Turn agreed decisions into a compact specification with observable behavior, acceptance criteria, constraints, and test boundaries.
requires: ["grilling"]
---

# Specify

Record agreed behavior in a compact specification that implementation and review can verify against. Writing the specification captures settled decisions; it does not invent new ones.

## 1. Lock down the requirements

Read prior requirements, issue comments, confirmed answers, and relevant code, contracts, and tests. Match the project's domain vocabulary and existing architectural decisions.

Use the required interview to resolve ambiguous behavior, constraints, contract values, or failure cases. Look up verifiable facts directly instead of asking. Return to clarification whenever a new product decision appears, and get explicit agreement before changing settled scope.

Continue once every requirement and test boundary is settled. Report unresolved decisions as blockers instead of guessing.

## 2. Define observable correctness

Cover intended behavior, scope, exclusions, constraints, success paths, failure modes, and boundary cases. Give each acceptance criterion a stable ID and an observable result that a fresh reader can check without guessing.

Capture exact agreed APIs, schemas, interfaces, and values. Specify stable contracts rather than guessed file paths or speculative code snippets.

Name the test boundary where each required behavior can be observed. Prefer existing interfaces; confirm any new test boundary with the user.

## 3. Deliver and stop

Present the draft in chat by default. If the request or project policy calls for an issue or file, confirm the exact destination and whether to create or update it before writing.

Include source references, settled requirements, test boundaries, status (`draft` or `agreed`), and the next step. After saving to a file or tracker, verify the written content and report its path or URL. If saving is blocked, return the draft marked "not saved" and state what is needed.

Stop at the specification. A settled specification does not authorize breaking into tasks or starting implementation.
