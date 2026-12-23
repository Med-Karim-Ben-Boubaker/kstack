# Tickets

Where the spec, the plan and the tasks live when a repo has an issue tracker. "Merge request" also means pull request.

## When This Applies

A repo has a tracker when its `AGENTS.md`, `CLAUDE.md` or `docs/agents/issue-tracker.md` names one, or the user does. Without one, use the files the skills name. The repo's own rules about tickets, labels, branches and merging win over this file.

## What Goes Where

| The skills say | With a tracker |
|---|---|
| `SPEC.md` | A **feature ticket** |
| `SPEC-<change>.md`, a delta spec | A new feature ticket that links the one it changes |
| `spec/capability-map.md` and one spec per module | One ticket with the map, linking one feature ticket per module |
| `tasks/plan.md` | A `## Plan` section in the feature ticket |
| `tasks/todo.md`, one entry per task | One **child ticket** per task, with its acceptance criteria, verification steps and blockers |
| Mark the task complete | Close the child ticket, naming its commit |

- None of these files is written to the repo. Commands, structure, code style, testing strategy and boundaries that already stand in the repo's docs are not repeated in the ticket.
- Create child tickets only after the user approves the plan, blockers first so their numbers exist. A plan with one task needs no child.
- Use the tracker's native children: sub-issues on GitHub, child items on GitLab. Where it has none, link the feature ticket from each child.

## From Ticket to Merge

1. **Approval:** the user approves the feature ticket, then the plan. Building starts after both.
2. **Branch:** one feature branch per feature ticket, named after it (`feature/<number>-<slug>`). All its children are built there.
3. **Claim** a child by assigning it. Take one with no assignee and no open blocker.
4. **Commit** with `Refs #<child>`, and close the child when its criteria are met.
5. **Merge request:** one per feature branch, saying what changed, how it was verified and how to roll back, with `Closes #<feature>`. The user merges it.
