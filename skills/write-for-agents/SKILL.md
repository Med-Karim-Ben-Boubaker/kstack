---
name: write-for-agents
description: "How to write documents an agent reads: what earns a place, where it goes (lint rule, AGENTS.md, skill), completion criteria, and skill frontmatter. Use when creating or editing a skill, AGENTS.md, CLAUDE.md, or any doc an agent reaches through a pointer."
---

The model already knows how to write code, test and review. Write only what it can't know: your opinions, your domain, your structure, and the reason behind a choice.

## Where does it go?

Take the first that fits:

1. **A tool can check it** (a lint rule, a type, a test, a script): add the check and write no prose. An agent can ignore a sentence; it can't ignore a red check.
2. **It holds for most work in the repo** (structure, commands, terms, limits): `AGENTS.md`. It is always read; a skill often isn't.
3. **It is a procedure for one kind of task:** a skill.
4. **Only one branch of that task needs it:** a file beside the skill, linked with when to read it.

## Does it earn its place?

Test each sentence, and delete the whole sentence when it fails:

- Would the agent do something else without it?
- Is it said once, in the one place that owns it?
- Could the agent look it up in one command? Then leave it to the code.
- Is it about the class of cases, not one incident?

Text that tells the agent to be careful, check again or think harder costs time and changes nothing. So does a mandatory extra pass or subagent.

## Writing it

- **Goal, reason, and when it is done.** Say what must be true at the end, in a form the agent can check. List steps only where the order matters.
- **State what to do,** not what to avoid. Keep "never" for real limits.
- **One example beats three rules.**
- **Use one word per concept,** the one the glossary, the code and the user already use.

## Skills

- One folder, `skills/<name>/SKILL.md`, with the same `name:`.
- **The description** is loaded in every session and decides when the skill fires. Say what it does, then "Use when …" with the words the user really types, one trigger per case, in at most 60 words.
- A skill that acts on shared state says "Use when the user, a calling skill or a worker's brief asks to …".
- Never set `disable-model-invocation: true`, or `allow_implicit_invocation: false` for Codex: no agent or skill could load it then.
- Give it a try on a real task, with and without. When the results don't differ, delete it.
