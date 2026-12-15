---
name: debloat
description: "Prevent overengineering during design; simplify existing code, configuration, or dependencies while preserving required behavior, contracts, security, and operational needs."
metadata:
  author: dragoscirjan
  version: "1.0"
  opencode/slash: "true"
---

# Debloat

Cut unnecessary complexity without breaking contracts, security, or operations. Optimize for total comprehension, maintenance, and testing cost, not raw line count.

## 1. Set mode and scope

Pick **prevent** mode for a proposed design or **simplify** mode for existing code, config, or dependencies. Confirm the allowed scope, public contracts, and whether you have edit authority. Keep reviews read-only and ask before widening scope or changing contracts.

## 2. Trace real consumers

Inspect implementation, tests, configs, manifests, exports, CLIs, plugins, and build or deploy wiring. Static import searches alone never prove something is unused.

For every candidate, record its real consumers, current cost, direct alternative, behavioral or operational risks, and unknowns. Defer removal whenever consumers or constraints cannot be verified.

## 3. Decide: keep, simplify, or defer

In **prevent** mode, start with the simplest project-compatible design; add a mechanism only for a demonstrated need the direct design cannot meet.

In **simplify** mode, evaluate each candidate against concrete evidence:

| Candidate                                         | Evidence to inspect                                                                                  |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Factory, registry, interface, or forwarding layer | Required boundaries, isolated change, real variants, and test seams that direct calls must preserve. |
| Repeated code or configuration                    | A stable shared concept whose single owner reduces drift without coupling unrelated behavior.        |
| Options, flags, hooks, or fallback paths          | Consumers and contracts, including deployment and recovery.                                          |
| Dependency                                        | Runtime, build, test, and transitive roles versus maintenance and security cost of replacing it.     |
| Cache or optimization                             | Measured constraints the simpler alternative must still satisfy.                                     |

Never treat removing established cryptography, authorization, error handling, observability, recovery, or needed tests as simplification. Judge by evidence, never line quotas or blanket bans. Consult [decision examples](references/decision-examples.md) on disputed trade-offs.

Assign every candidate `keep`, `simplify`, or `defer` with its supporting evidence.

## 4. Apply authorized reductions and report

When edits are authorized, lock in behavioral coverage at the relevant **seam** before collapsing a mechanism. Simplify in small steps, recheck consumers, inspect the complete diff, and run applicable gates. Stop and reassess if a hidden boundary or unintended behavior change surfaces.

Report mode, scope, each `keep`, `simplify`, or `defer` verdict with evidence, checks run and gaps, and any next approval needed. Keeping the current design is a valid outcome.
