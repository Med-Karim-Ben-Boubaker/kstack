---
name: grilling
description: "Grills the user relentlessly about a plan, decision or idea, one frontier of the design tree at a time through the native question dialog, until a shared understanding they confirm. Use to stress-test thinking, before building anything non-trivial, or on any 'grill' phrasing."
---

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

## Before the first round

If the repo has a `GLOSSARY.md` or `docs/adr/`, read them (and `docs/agents/domain.md` when it exists), and use the glossary's words in every question.

## Rounds

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round, give your recommended answer to each, then wait for the user's answers before the next round.

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

When the work changes software behaviour, call the Skill tool with "map-scenarios" before asking about behaviour: its decision table, personas and measured limits give you concrete cases to ask about, and its open questions join the frontier.

## Ask through the native question dialog

Put each round to the user through the harness's own question prompt, never as a block of questions typed into the chat: `AskUserQuestion` in Claude Code, `request_user_input` in Codex. The user picks an answer instead of reading and replying to a wall of text.

- **Up to three questions per dialog**, most decisive first. A frontier larger than that goes out as several dialogs in a row, still one round.
- **header**: the decision in a word or two (`Refund`, `Scope`, `Order line`).
- **question**: one or two lines in the glossary's words, standing on its own: the user may see only the dialog. Where a rule is at stake, ask it as a concrete case: _"A customer cancels one order line of a shipped order. What happens?"_
- **options**: two or three real answers. Put your recommendation first and label it `(Recommended)`; its description says what choosing it means. The tool adds "Other" for a free answer; don't add one.

Questions carry the decision and your recommendation, and nothing more: no tags for impact, reversibility or confidence. If a decision matters more, the question says why.

Only where no question dialog exists (Codex outside Plan mode, a plain chat) type the round instead, one short block per question:

```
❓ **Q1** - **<question title>**: <the question>

➡️ <your recommended answer>
```

## Facts are yours, decisions are theirs

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the code, data, docs or a CLI, start a subagent on Haiku 5.5 with a fresh context window to find it; for knowledge outside the repo, call the Skill tool with "research". Don't ask the user for anything you could look up yourself. The _decisions_ are the user's: put each to them and wait.

## Done

The session is done when the frontier is empty: every branch of the design tree visited, every fact looked up, nothing left silently assumed. Then play back the settled decisions as one list the user can check line by line, and ask them to confirm it is the shared understanding. Do not act on it until they confirm. When a spec follows, that list is its source (`/write-spec`).

If the tree keeps growing past what one session can hold, say so, and suggest `/plan-large-work`.

## Record what settles

Save as you go, without asking. Call the Skill tool with "model-domain" for the glossary format, the ADR format and the ADR test, then:

- When a term settles, add it to `GLOSSARY.md`.
- When a decision settles and passes the ADR test (hard to reverse, surprising without context, the result of a real trade-off), write its ADR in `docs/adr/` in the same turn, before the next round. Don't offer it first.
- Decisions that fail the test stay in the played-back list only.

Name each file you wrote in the chat beside the next round, so the user can correct it. With no repo under the session, skip this section.
