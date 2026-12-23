---
name: ticket-tracking
description: Keeps ideas, specs, plans, tasks and bugs as tickets in the issue tracker, each with one type and one status. Use when saving an idea, bug or piece of work for later, when sorting, listing, parking or closing tickets, when recording what an interview, research or a prototype concluded, or when starting or finishing work on a ticket.
---

# Ticket Tracking

## Overview

Work lives in the issue tracker and nowhere else. Every other skill reads its input from a ticket and writes its result into one. The repo keeps only what outlives the work: the code, and the decisions in `docs/decisions/`.

"Merge request" also means pull request.

## When to Use

- Something must not be forgotten: an idea, a bug, an optimization, a cleanup
- The user asks what there is to do, or what is missing before a ticket can start
- An interview, research or a prototype reached a conclusion
- A spec or plan is about to be saved
- Work on a ticket starts or ends

**When NOT to use:** Recording why a hard-to-reverse decision was made. That is an ADR (`documentation-and-adrs`); link it from the ticket.

## Types and Statuses

| Type | Meaning | Contains |
|---|---|---|
| **Idea** | Vague: what or how is still undecided | The conclusions reached so far |
| **Feature** | Big and defined | The spec, the plan, and a child Task per step |
| **Task** | Fits in one session, alone or inside a Feature: a bug, an optimization, a cleanup, one step | What to do, acceptance criteria, how to verify |

Vague is an Idea, big is a Feature, everything else is a Task.

| Status | Meaning |
|---|---|
| **Open** | Something still has to be worked out |
| **Ready** | An agent can build it without asking anyone |
| **Parked** | Not a priority now |

Every open ticket has one type and one status. Work in progress shows as an assignee, not as a status.

A ticket is **Ready** when it has no open question and:

- **Task:** it says what to do, its acceptance criteria and how to verify them. A bug also has the steps that reproduce it, with expected and actual results. An optimization has a target number and the way to measure it.
- **Feature:** the user approved the spec and the plan, and its Tasks exist.
- **Idea:** never. It becomes a Feature or a Task first.

The repo's `AGENTS.md` or `CLAUDE.md` maps these to its labels. Without a mapping, use the labels `idea`, `feature`, `task`, `ready` and `parked`; Open has no label. Commands are in the repo's `docs/agents/issue-tracker.md` when it exists, otherwise in `references/trackers.md`. The repo's own rules about labels, branches and merging win over this skill. If the repo has no issue tracker, stop and tell the user.

## The Process

### Save a Ticket

1. Search the open tickets for the same thing. If one exists, add to it.
2. Pick the type. Read the code when that settles what the user meant; ask only what it can't answer, and never block saving on an answer.
3. Title it so it can be recognised in a list. A bug names the symptom and where it shows; anything else names the result.
4. Fill in what is known and list what is missing under `## Open Questions`. Set Ready only if it meets the bar above.
5. Set Parked only when the user asks to park it. "Maybe" or "one day" makes it an Idea, not Parked.
6. Give the user the link, the type, the status and the next command. **Do not start the work.**

| Ticket | Next command |
|---|---|
| Idea, unclear what the user wants | `/interview-me #<n>` |
| Idea, clear want, unclear direction | `/idea-refine #<n>` |
| Idea with its conclusions, or a Feature without a spec | `/spec #<n>` |
| Feature with a spec, no plan | `/plan #<n>` |
| Ready Task | `/build #<n>` |
| Ready Feature | `/build #<n>` for one Task, `/build auto #<n>` for all |

### Sort a Ticket

Read it with its comments. Say what is missing before it is Ready and give the next command from the table above. When the user decides something, change the ticket: park it (add why, and what would bring it back), make it Ready, change its type, or close it with the reason.

### List the Tickets

Show three groups: Ready, Open, Parked. One line each: number, type, title, and what an Open one is waiting for. Leave a Feature's Tasks under their Feature. End with the one you would do next.

### Work Out an Idea

Each conclusion becomes a section in the ticket's **description**, once the user confirms it. Save the conclusion, not the conversation. Without a ticket, create the Idea at that moment.

| Session | Section |
|---|---|
| `interview-me` | `## Intent`: the confirmed statement of intent |
| `idea-refine` | `## Idea`: the one-pager |
| Research | `## Research`: each question, its answer and its source |
| Prototype | `## Prototype`: the question it tested, what it showed, and its branch |

A prototype is throwaway code on its own branch and is never merged. An Idea ends in one of three ways: `/spec` turns the same ticket into a Feature, it turns out small and becomes a Task, or it is closed with the reason.

### Hold a Spec and a Plan

A Feature is one ticket, in this order:

```markdown
## Spec
[From spec-driven-development. Commands, project structure, code style, testing strategy and boundaries
that already stand in the repo's docs are not repeated: write only what this feature adds or changes.]

## Plan
[From planning-and-task-breakdown: order, architecture decisions, risks, and links to the Tasks]

## Background
[The Intent, Idea, Research and Prototype sections it started from, or the original request]
```

- File the spec while it is Open, so the user can read and approve it in the ticket. On approval, write `Approved: <date>` under `## Spec`, and later under `## Plan`: the next session can't see the chat.
- Create the Tasks only after the user approves the plan: blockers first, each a child of the Feature, each Ready. Then the Feature is Ready.
- Never delete what someone else wrote in a ticket. Move it under Background.

### Work on a Ticket

1. **Check** that it is Ready. If not, say what is missing and stop.
2. **Claim** it by assigning it. Skip a Task that has an assignee or an open blocker.
3. **Branch:** one branch for a Feature and all its Tasks, one for a Task on its own. Use the repo's naming, or `feature/<number>-<slug>` and `task/<number>-<slug>`.
4. **Commit** with `Refs #<task>` in the message.
5. **Finish a Feature's Task** by closing it, with a comment that names the commit and how it was verified.
6. **Open the merge request** when a standalone Task is done, or when the Feature's last Task is closed. It says what changed and how it was verified, and has `Closes #<number>`, which closes the ticket on merge. The user merges it.

Anything else you notice on the way becomes a new ticket; the current one does not grow. If a Task turns out to be big, stop and ask whether to make it a Feature.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll write the spec to a file, it's faster" | Then there are two places to look, and one of them is wrong. The ticket is the only copy. |
| "It's a tiny fix, I'll skip the ticket" | Saving one takes a minute, and it is where the reason for the change can be found later. |
| "The conclusion is in the chat" | The next session can't see the chat. |
| "It's nearly Ready, I'll start and ask later" | An open question becomes a guess in the code. Settle it first. |
| "I'll fix this other thing while I'm here" | It makes the change harder to review. Save it as a ticket. |

## Red Flags

- A spec, plan, task list, intent or idea file in the repo
- A ticket with two types, or none
- A Ready ticket with an open question
- Conclusions left in comments, or a transcript pasted into the description
- Building from an Open ticket
- A merge request that closes no ticket

## Verification

- [ ] Every ticket touched has one type and one status, and both are true
- [ ] Everything the user confirmed is in a ticket's description
- [ ] Each finished Task is closed and names its commit, or its merge request closes it
- [ ] No planning file was written to the repo
