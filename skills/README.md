# Skills

One folder per skill, directly under `skills/`. What holds for all work (principles, tests, the workflow) is not a skill: it is in [`rules/engineering-defaults.md`](../rules/engineering-defaults.md), which is always loaded.

## The workflow

| Phase | You run | What it does |
|---|---|---|
| **Plan** | [grilling](grilling/SKILL.md) | Asks until every decision is settled, then works out the scenarios: what should happen and what can go wrong |
| | [write-spec](write-spec/SKILL.md) | Puts the result in a ticket: one feature, or a spec with child tickets |
| **Build** | [implement](implement/SKILL.md) | One agent writes the failing tests, another makes them pass |
| **Verify** | inside `implement` | One QA pass ([review-code](review-code/SKILL.md)), then a merge request with evidence ([write-pr](write-pr/SKILL.md)) |

Child tickets merge into their feature branch by themselves. Only you merge into the default branch.

**Other ways in:**

- **[diagnose-bug](diagnose-bug/SKILL.md)**: something is broken: a red test that shows it, the cause, then green.
- **[write-issue](write-issue/SKILL.md)**: files and moves tickets, and splits big ones.
- **[prototype](prototype/SKILL.md)**: throwaway code that answers one design question.
- **[plan-large-work](plan-large-work/SKILL.md)**: maps work too big for one session as decision tickets.

## Setup and structure

- **[set-up-repo](set-up-repo/SKILL.md)**: run once per repo: tracker, checks, architecture and lint rules in its `AGENTS.md`, run recipe.
- **[ports-and-adapters](ports-and-adapters/SKILL.md)**: Hexagonal Architecture: ports, fakes, contract suites, layout, build order.
- **[model-domain](model-domain/SKILL.md)**: sharpens the domain language in `GLOSSARY.md` and records ADRs.
- **[use-browser](use-browser/SKILL.md)**: one browser tool per job.
- **[diagram-code](diagram-code/SKILL.md)**: technical diagrams of code, every box linked to its source line.
- **[write-for-agents](write-for-agents/SKILL.md)**: what belongs in a lint rule, `AGENTS.md` or a skill, and how to write it.

## Thinking and learning

- **[deepen-task](deepen-task/SKILL.md)**: does a task the way the field's best professional would.
- **[research](research/SKILL.md)**: answers a question from primary sources, cited.
- **[teach](teach/SKILL.md)**: explains how something works and why it is built that way.
- **[read-book](read-book/SKILL.md)**: a book's core for your goal, as prose notes.
- **[make-video](make-video/SKILL.md)**: a narrated explainer video.
- **[catch-me-up](catch-me-up/SKILL.md)**: where an old thread, or your recent work, stands.
- **[hand-off](hand-off/SKILL.md)**: a handoff document for the next agent.
- **[in-your-own-words](in-your-own-words/SKILL.md)**: the agent restates your goal, so you can correct it.
- **[wait-what](wait-what/SKILL.md)**: re-explains the last message in plain words.
