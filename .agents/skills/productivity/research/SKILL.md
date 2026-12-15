---
name: research
disable-model-invocation: true
description: Research a question, compare alternatives, or investigate feasibility; report verified evidence, uncertainty, and limits.
requires: ["grilling"]
---

# Research

Answer the question with evidence you read yourself. A repository or final decision is optional.

1. **Bound the question.** Use the required interview only when scope or criteria are unclear. Look up facts directly without delegating to sub-agents unless authorized.
2. **Follow primary sources.** Trace claims to code, tests, specs, docs, or official records. Note dates, versions, and revisions that affect the answer.
3. **Hunt disconfirming evidence.** Look for counter-examples, edge cases, and source limits, not only support for the first lead.
4. **Lead with the verdict.** Put the direct answer or comparison first, then back every factual claim with a **receipt** such as an exact URL, quote, or file path with revision and line range.

Keep **facts**, **reported claims**, **inferences**, and **recommendations** clearly separate. Label synthetic examples as illustrative. State every **gap** openly instead of guessing, and name the next check that would close it.

Answer in chat by default; confirm the target before writing to a file or tracker. Stop at the findings.
