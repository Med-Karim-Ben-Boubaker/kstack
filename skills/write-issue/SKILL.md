---
name: write-issue
description: "Files and moves issues on the repo's tracker (GitLab, GitHub or local files): one kind and one stage each, a title and the kind's template. Use when filing, relabelling, moving or closing an issue, recording work for later, or splitting big work into child tickets."
---

Every issue carries one **kind**, what it is, and one **stage**, what it needs next. The label strings are under `### Issue labels` in the repo's `AGENTS.md` or `CLAUDE.md`; the commands are in `docs/agents/issue-tracker.md`. If either is missing, tell the user to run `/set-up-repo`.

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

Fill the repo's template for the kind (`docs/agents/issue-tracker.md` says where). Without one, use [feature](../set-up-repo/templates/feature.md), [bug](../set-up-repo/templates/bug.md) or [chore](../set-up-repo/templates/chore.md). Work too big for one change is a **spec**: `write-spec` writes it. Fill what you know and delete empty sections. Each later stage **adds** to the ticket and never rewrites what the reporter wrote. Change the label in the same step.

| Moving to | Append |
|---|---|
| `parked` | `## Parked`: why not now, and what would make it a priority |
| `needs-input` | A comment: who it waits on, the stage to return to, and the specific questions |
| `ready`, feature | `## Scenarios`, approved by the user (`grilling` works them out) |
| `ready`, bug | `## Diagnosis`: the root cause, the test that goes red, and the scenario it shows |
| `ready`, chore | `## Done when`, as checkboxes a person can check |
| closed | A comment with the reason |

A feature's scenarios are its acceptance criteria and its tests; write no second list. Describe behaviour, not file paths, which go stale.

When a `ready` ticket is too big for one change, split it into child tickets: [SPLIT.md](SPLIT.md).
