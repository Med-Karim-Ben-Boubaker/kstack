---
name: grilling
description: "Grills the user relentlessly about a plan, feature, bug or decision, round by round, until a shared understanding, then works out the scenarios: what should happen and what can go wrong. Use to stress-test thinking, before building anything non-trivial, when asked for scenarios, edge cases or failure modes, or on any 'grill' phrasing."
---

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Read `GLOSSARY.md`, `docs/adr/` and the **Architecture** section of `AGENTS.md` first when they exist, and use their words.

## Rounds

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round, with your recommended answer to each, then wait for the user's answers.

Each round reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round.

**Ask through the native question dialog** (`AskUserQuestion` in Claude Code, `request_user_input` in Codex), up to three questions per dialog; a larger frontier goes out as several dialogs in a row. Each question is one or two lines that stand on their own, with real answers to pick from, your recommendation first and marked `(Recommended)`. With no dialog, type each as `**Q1: <title>** <question>` and `Recommended: <answer>`.

Finding _facts_ is your job, never the user's: look them up in the code, the data, the docs or a CLI, with a Haiku 5.5 subagent when the search is wide. The _decisions_ are the user's: put each to them and wait.

## Scenarios

When the work changes behaviour, the last rounds settle its **scenarios**: concrete cases with an outcome. Think end to end, from where a person or another program uses it. Start with the normal case of each story, then ask what can go wrong:

- **The input** is empty, broken, of a kind nobody mentioned, or far too big. Take the worst real sample from the data, not from imagination.
- **A service it needs** refuses, answers garbage, or never answers.
- **The work** is killed halfway, or runs twice.
- **Two** people or processes do it at once.
- **A limit** on the way (size, memory, time, rate) is lower than the real input.
- **Someone uses it differently:** another role, another device, someone who should be refused.

Skip what can't happen here. Ask with a case and a recommended outcome: "A 40 MB scan is uploaded and the provider takes 30 MB. I recommend: scale it down and carry on. Yes?" For a bug, the scenarios are the case that fails, what should have happened, and the neighbours that must keep working.

Write them as one table:

| Scenario | Tested at |
|---|---|
| Given a scanned plan, when I upload it, then its text appears beside the page | browser |
| Given a PDF we can't process, when I upload it, then the answer names the file and the reason | API |
| Given a PDF that is encrypted, corrupt, has 2,000 pages, or has no text layer, when it is read, then it is processed or refused with a reason | PDF handler, one case per kind |
| Given the provider never answers, when a page is read, then it stops after the timeout and the page is marked failed | OCR service, with a fake provider |

- **Each scenario is tested once, at the outermost place that can show it:** the API or command first, the browser for what only the screen shows, the whole product for a few critical flows.
- **Go deeper only when the outside can't:** there are too many kinds of input, or the fault can't be triggered from there.
- **A scenario earns its row** when it can fail for a reason no other row can. Most tickets have three to eight.

## Done

The session is done when the frontier is empty: every branch visited, every fact looked up, nothing silently assumed. Play back the decisions as one list, with the scenarios table, and ask the user to confirm. Do not act on it until they do. `/write-spec` follows. When the tree outgrows one session, suggest `/plan-large-work`.

**Save as you go, without asking,** as `model-domain` says: a settled term into `GLOSSARY.md`, and a decision that passes the ADR test into `docs/adr/`. The ADR holds *why*; what gets built goes into the ticket. Name each file you wrote.
