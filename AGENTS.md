# Agent instructions

## Skill naming

Skills are functions written in English: the user and other skills call them by name. Name each one like a function, verb first, in the imperative: `<verb>-<object>`, so the call reads as an instruction (`write-spec`, `write-issue`, `review-code`).

- A noun name is kept only for a term of art clearer than any verb phrase (`ports-and-adapters`), or a name the user chose to keep (`wait-what`).
- The folder name and the `name:` field are the same string. Every skill sits directly under `skills/<name>/`, never in a group folder: Codex finds skills only one level deep. Its group goes in `skills/README.md`.

When you rename a skill, update every place that calls it: `/name` commands, lines that call the Skill tool with `"name"`, README links, and `display_name` in its `agents/openai.yaml`.

## Where things go

- **What holds for all work** (principles, tests, the workflow) goes in `rules/engineering-defaults.md`, which is always loaded. Skills rely on it and don't repeat it.
- **What a tool can decide** is a check in `scripts/check-skills.py`, not a sentence.
- **A procedure for one kind of task** is a skill. `write-for-agents` says what earns a place.

## Checks

Run `python3 scripts/check-skills.py` before you finish. It fails on a broken frontmatter, a reference to a skill that doesn't exist, a broken relative link, or a description over budget. `scripts/git-hooks/pre-commit` runs it on every commit once `git config core.hooksPath scripts/git-hooks` is set.

## Restructuring

Before adding, merging or deleting a skill, a principle or a rule, measure usage with `python3 scripts/skill-usage.py`.
