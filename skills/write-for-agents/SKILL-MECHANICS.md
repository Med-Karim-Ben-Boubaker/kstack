# Skill mechanics

The skill-specific branch of [`write-for-agents`](SKILL.md): what changes when the document is a skill (frontmatter, the invocation choice, and router skills). Everything else about writing it is the universal reference in `SKILL.md`.

## Invocation

Every skill is **model-invoked**: it keeps a model-facing `description`, so the agent can fire it, other skills and workers can load it, and the user can still type its name. The description is the skill's top-level context pointer, loaded in every session: permanent context load in exchange for reach. A model-invoked skill whose content is all reference is also one home for shared reference: another skill can invoke it, so reference needed by several skills lives in one place. Mechanics: omit `disable-model-invocation`, and write the description with its trigger branches (the pointer-writing rules in `SKILL.md` apply in full).

Never set `disable-model-invocation: true` (Claude Code) or `policy.allow_implicit_invocation: false` (Codex). Either one blocks the Skill tool too, so no agent, worker or other skill can load the skill, only the human typing its name. `scripts/check-skills.py` fails on both.

A skill that should run only when asked, such as one that writes to the tracker or opens merge requests, says so in its trigger: "Use when the user, a calling skill or a worker's brief asks to ...". That keeps it from firing on a topic match while any agent can still call it.

## Splitting by invocation

The invocation cut of splitting (the sequence cut lives in `SKILL.md`): split off a skill when you have a distinct leading word that should trigger it on its own (a trigger word you actually use in your prompts), or another skill must reach it. You pay context load for the new always-loaded description, so that independent reach has to be worth it.

## Router skills

When skills multiply past what you can remember, a **router skill** cures that cognitive load: one skill that names the others and when to reach for each, so the human has one skill to remember instead of many.
