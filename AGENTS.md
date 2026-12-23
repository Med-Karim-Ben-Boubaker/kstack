# Agent instructions

## Skill naming

Skills are functions written in English: the user and other skills call them by name. Name each one like a function, verb first, in the imperative: `<verb>-<object>`, so the call reads as an instruction (`write-issue`, `set-up-repo`).

- A noun name is kept only for a term of art clearer than any verb phrase (`ports-and-adapters`), or a name the user chose to keep (`wait-what`).
- A skill copied from agent-skills keeps its name there, so a newer version of it can be compared and merged.
- The folder name and the `name:` field are the same string. Every skill sits directly under `skills/<name>/`, never in a group folder: Codex finds skills only one level deep. Its group goes in `skills/README.md`.

When you rename a skill, update every place that calls it: `/name` commands, lines that call the Skill tool with `"name"`, README links, and `display_name` in its `agents/openai.yaml`.

## Where things go

- **What holds for all work** (principles, tests, the workflow) goes in `rules/engineering-defaults.md`, which is always loaded. Skills rely on it and don't repeat it.
- **What a tool can decide** is a check in `scripts/check-skills.py`, not a sentence.
- **A procedure for one kind of task** is a skill. `write-for-agents` says what earns a place, and its [skill-anatomy.md](skills/write-for-agents/skill-anatomy.md) how it is laid out.
- **A phase of the workflow the user starts** is a command in `commands/`. It names the skills to load and holds only what is particular to that phase.
- **A reviewer with its own perspective** is a persona in `agents/`, as [docs/agents.md](docs/agents.md) says.
- **A checklist several skills use** goes in `references/`. Link it as `references/shared/<file>.md` and run `node scripts/sync-shared-references.js`, which copies it into each skill. Never edit the copies.

## Checks

Run `scripts/git-hooks/pre-commit` before you finish. It fails on a skill or persona that breaks the anatomy, a broken link, a call to a skill that doesn't exist, descriptions over budget, or a shared reference that is out of date. It runs on every commit once `git config core.hooksPath scripts/git-hooks` is set.

## Copied skills

26 skills, the commands, the personas and most references come from agent-skills; `CREDITS.md` names the version. Change them as little as possible: point to a kstack file instead of rewriting a section. The commit "Copy Addy Osmani's agent-skills" holds them unchanged, so `git diff <that commit> -- skills/<name>` shows our edits.

## Restructuring

Before adding, merging or deleting a skill, a principle or a rule, measure usage with `python3 scripts/skill-usage.py`.
