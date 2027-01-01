---
name: project-goals
description: Defines how the success of a project and each of its subsystems is measured, with today's number, a target, a limit and the command that measures it, and judges work by them. Use when starting a project, when nobody can say whether a change made things better or when something is good enough, before optimizing or prioritizing, when adding a subsystem, or when the user asks for goals, metrics, KPIs or success criteria for a project.
---

# Project Goals

## Overview

A goal says what better means, as something an agent can measure. Without one, an agent working alone can only tell that the tests pass, not that the project improved.

Goals live in `GOALS.md` at the repo root, in two layers: what the project is for, and what each subsystem contributes to it.

A goal is a number to reach. A number to keep belongs in `CONSTRAINTS.md`, and the acceptance criteria of one feature belong in its ticket. `references/shared/file-responsibilities.md` draws the line.

## When to Use

- A project starts, or has no `GOALS.md` and "is this better?" has no answer
- Before choosing what to work on, and before optimizing
- A subsystem is added
- A change is finished that was meant to move a goal

**When NOT to use:** setting a limit that every change must pass (`constraint-driven-development`); a bug with a clear right answer; instrumenting production (`observability-and-instrumentation`); a throwaway project.

## Write the Goals

### Step 1: Read before asking

From the README, the code and the tracker, find what the project is for, its subsystems, and what is measured already: benchmarks, test suites, evals, analytics, logs, CI times.

### Step 2: Settle the outcomes with the user

Propose two to five outcomes, in order of priority, each from the side of whoever uses the project. "Search answers before you lose your thought" is an outcome; "use Redis" is a decision. Ask one question at a time, with your guess. If the user can't say what would count as success, use `interview-me` first.

### Step 3: Find the number

For each outcome, and for each subsystem that matters to one:

1. **Choose the metric.** Ask two things: could it improve while users are worse off? Could users be better off while it stands still? If either is easy, choose another.
2. **Name the limit:** what would get worse first if someone chased only this number. If `CONSTRAINTS.md` holds that limit already, point to it.
3. **Write the command** that prints the number. Prefer one an agent can run without a person or a login.
4. **Run it,** three times or more when it varies, and record the result with its spread. A change smaller than the spread is not a change.
5. **See it move.** Make the thing worse on purpose, in a throwaway copy, and check that the number notices. If it doesn't, it measures something else.

When there is no way to measure yet, write `not measured yet` and save a Task for the measurement (`ticket-tracking`). Never write a guess as a number. When only a person can judge, write the fixed checklist or comparison they use, and who they are.

### Step 4: Set the target and write the file

The target comes after today's number, with its reason. Show it all, and write the file once the user approves:

```markdown
# Goals

In order of priority. The user approves changes to a goal or a target; agents keep **Today** up to date.

## G1. [Outcome, as a short sentence]

- **Metric:** [what, in which unit]
- **Today:** [number ± spread], [date], [commit]
- **Target:** [number] by [milestone], because [reason]
- **Must not get worse:** [metric and limit]
- **Measure:** `[command]`

## Subsystems

### [Subsystem], for G1

[The same five lines]

## Reached

- [date] G[n]: [target], reached at [number]
```

An ID is never reused. A subsystem that serves no goal means that a goal is missing, or that the subsystem isn't needed: ask which. Then add its row from `references/shared/file-responsibilities.md` to the table in `AGENTS.md`.

## Judge Work by Them

1. **Before:** name the goal the work serves and measure it. Work that serves none can still be right, such as a cleanup; say so instead of inventing a link.
2. **After:** run the same command in the same conditions, and the limit's too.
3. **Report both,** before and after:

```
G2  p95 search  1.4 s ± 0.1 → 0.5 s ± 0.1 (target 0.5) | limit: index size 11% → 12% (max 15%)
```

If the limit broke, the work isn't done: it is a trade-off, and breaking a limit is for the user to decide. If the number didn't move, say that, and ask whether the change should stay.

**What to work on next:** the highest goal that is furthest from its target, unless a ticket says otherwise.

## Keep Them True

- A goal that is reached moves to **Reached**. Then the user raises it, or it moves to `CONSTRAINTS.md` so that it isn't lost again.
- When **Today** is older than the last big change to that subsystem, measure again before relying on it.
- When a number improves and the user says the product didn't, the metric is wrong. Propose another.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll set the target now and measure later" | Then nobody knows whether it is ambitious or already met. |
| "The tests pass, so it's better" | They show that it still works. Better is a different question. |
| "It should be faster now" | Run the command. |
| "This can't be measured" | Often it can't be measured *yet*. Save the Task. If only a person can judge, write down how they do. |
| "One more metric won't hurt" | Ten numbers are none: every change improves one of them. |

## Red Flags

- A number without the command that produced it
- A target with no **Today**, or a goal with no limit
- The benchmark, its data or its settings changed in the same change that improved it
- A metric that counts activity: lines, commits, tests, stars
- A goal or target changed without the user

## Verification

- [ ] Every **Today** was printed by its command in this session, or says `not measured yet` and has a Task
- [ ] Each new metric was seen to get worse when the thing got worse
- [ ] Every goal has a limit, and every subsystem names its goal
- [ ] The user approved the goals, their order and their targets
- [ ] `AGENTS.md` points at the file
- [ ] Finished work reports before, after and the limit
