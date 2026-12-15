---
name: research
disable-model-invocation: true
description: Research a question, compare alternatives, or investigate feasibility; report verified evidence, uncertainty, and limits.
requires: ["grilling"]
---

# Research

Answer the user's question with evidence you inspected directly. A repository or final decision is optional.

## 1. Bound the question

Read the request and any supplied context. State the question, scope, and what a complete answer must cover.

Use the required interview only for genuinely unresolved choices. Look up verifiable facts directly instead of delegating to sub-agents, unless the user explicitly authorizes delegation.

Answer in chat by default. If the request or project policy calls for a file or tracker record, confirm the exact destination and format before writing.

## 2. Gather and verify evidence

Follow claims to primary sources such as code, tests, specs, official documentation, studies, or supplied material. Record dates, versions, or revisions whenever they affect the answer.

Look for contrary evidence and source limits, not only support for the first lead. Keep four categories distinct in your notes and answer:

- Verified facts you read or observed directly.
- Reported claims attributed to a source.
- Inferences, paired with the evidence and reasoning behind them.
- Recommendations or options.

## 3. Report findings

Put the direct answer or comparison verdict first. Support every factual claim with something you read, such as a direct URL, a brief attributed quote, or exact file paths, revisions, and line numbers.

State missing or inaccessible evidence openly rather than guessing. Label synthetic examples as illustrative. Compare alternatives or recommend a direction when useful.

Stop when the evidence answers the question or hits an access limit, and name the next useful observation for any unresolved gap. Research is read-only outside an agreed write destination; do not turn findings into a plan, issue, or code change unless asked.
