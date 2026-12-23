---
name: write-issue
description: "Files and moves issues on the repo's tracker (GitLab, GitHub or local files): one kind and one stage each, a title and the kind's template. Use when filing, relabelling, moving or closing an issue, recording work for later, or splitting big work into child tickets."
---

# Write Issue

## Overview

Every issue carries one **kind**, what it is, and one **stage**, what it needs next. The label strings are under `### Issue labels` in the repo's `AGENTS.md` or `CLAUDE.md`; the commands are in `docs/agents/issue-tracker.md`. If either is missing, tell the user to run `/set-up-repo`.

## When to Use

- Filing a bug, a feature, a chore, or work to remember for later
- Moving a ticket to its next stage, parking it or closing it

**When NOT to use:** Working out what a feature should do (`interview-me`, then `spec-driven-development`), or splitting approved work into tasks (`planning-and-task-breakdown`). Both file their tickets the way this skill says.

## Kind and Stage

| Kind | Means |
|---|---|
| `bug` | Something works wrong |
| `feature` | New or changed behaviour |
| `chore` | Work with no change in behaviour: a refactor, infra, docs, a data run |

| Stage | Needs next |
|---|---|
| `needs-triage` | Someone to decide its kind and stage; only for an outside report or a quick capture |
| `parked` | Nothing until it becomes a priority |
| `needs-investigation` | The cause (bug) or the design (feature, chore) |
| `needs-input` | An answer from a person outside the work: the reporter, a client, an expert |
| `ready` | Building: the scenarios, diagnosis or result are written down |

Set the furthest stage you know is true. Work in progress shows as an assignee and a linked merge request, not a label. Close as **done** (link the change), **not planned** (say why) or **duplicate** (link the original).

## Title

- Bug: the symptom and where it shows. "Export crashes on files over 50 MB."
- Feature: what is true when it's done. "Enterprise customers sign in with SSO."
- Chore: the result, as a fact. "Staging runs on the new database server."

## Description

Fill the repo's template for the kind (`docs/agents/issue-tracker.md` says where). Without one, use [feature](../set-up-repo/templates/feature.md), [bug](../set-up-repo/templates/bug.md) or [chore](../set-up-repo/templates/chore.md). A feature that needs a spec goes through `spec-driven-development` first. Fill what you know and delete empty sections. Each later stage **adds** to the ticket and never rewrites what the reporter wrote. Change the label in the same step.

| Moving to | Append |
|---|---|
| `parked` | `## Parked`: why not now, and what would make it a priority |
| `needs-input` | A comment: who it waits on, the stage to return to, and the specific questions |
| `ready`, feature | `## Scenarios`, approved by the user (`spec-driven-development` works them out) |
| `ready`, bug | `## Diagnosis`: the root cause, the test that goes red, and the scenario it shows |
| `ready`, chore | `## Done when`, as checkboxes a person can check |
| closed | A comment with the reason |

A feature's scenarios are its acceptance criteria and its tests; write no second list. Describe behaviour, not file paths, which go stale.

When a `ready` ticket is too big for one change, `planning-and-task-breakdown` splits it into child tickets. `references/shared/tickets.md` says how tickets, branches and merges fit together.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The title is clear enough, I'll skip the template" | The next agent starts from the ticket alone. What it leaves out gets guessed. |
| "I'll mark it `ready`, the rest is obvious" | `ready` means a worker may build it with nobody to ask. Without approved scenarios it builds a guess. |
| "I'll rewrite the report so it reads better" | The reporter's words are evidence. Add below them. |

## Red Flags

- A ticket with two kinds or two stages, or none
- A stage changed without the text that stage needs
- A title that says "improve" or "fix issues"
- File paths or a solution in a bug report's description

## Verification

- [ ] The ticket has one kind and one stage, using the repo's label names
- [ ] The title states the symptom or the result
- [ ] The section its stage asks for is filled in
- [ ] A closed ticket has a comment with the reason
