---
name: empirical-research
description: Decides whether a new ask or idea is worth doing by checking it against the project's principles, goals and skills, then running the cheapest experiment that could prove it wrong, and ends in one verdict with its evidence. Use when someone proposes a feature, dependency, tool, rewrite or optimization and it isn't clear that it is worth it, when choosing between approaches that can be measured, when a claim such as "X is faster" has no evidence, or when the user asks "should we?", "is it worth it?" or "research this idea".
---

# Empirical Research

## Overview

An idea is a claim about what will get better. This skill finds the cheapest way the claim could turn out false, tries that, and says what to do: adopt, adapt, reject or ask. The project's own principles and goals decide what counts as better.

## When to Use

- A new ask or idea whose value or cost isn't obvious
- Two approaches, and a measurement could tell them apart
- A claim without evidence, including one that is already in a ticket

**When NOT to use:** the user has decided and wants it built; the idea is still too vague to be wrong (`idea-refine`, or `interview-me`); a choice of structure, pattern or name, which established practice answers (`standards-and-naming`); how to use a library (`source-driven-development`); reviewing a finished design (`doubt-driven-development`).

**Keep it in proportion.** What can be undone in minutes gets Steps 1 and 2, one quick check and three lines of answer. What is expensive or hard to undo gets everything.

## The Process

### Step 1: Write the claim

> [Change] moves [goal] from [today] to at least [number], and doesn't break [limit].

Take the goal, today's number and the limit from `GOALS.md`. If the ask names a solution, find the problem behind it, and keep that: the problem may be real when the solution isn't.

Search the tickets, closed ones too, and `docs/decisions/`. If this was decided before, name what has changed since. If nothing has, give the earlier verdict and stop.

### Step 2: Check it against what is written

No experiment yet:

| Read | Ask |
|---|---|
| `PRINCIPLES.md` | Does a principle reject it? Which one, and would another form pass? |
| `GOALS.md` | Which goal does it move? None is an answer too |
| `CONSTRAINTS.md` | Would it break a limit? |
| `AGENTS.md` and the skills that cover this work | Is there already a way to do this here? Two ways to do one thing is a cost |

A clear conflict with a principle is enough for a verdict; go to Step 5. If a file is missing, use the others, and say in the verdict what it couldn't be checked against. Suggest `decision-principles` or `project-goals` once, and don't create the files here.

### Step 3: Choose the cheapest check that could prove it wrong

Find the assumption that sinks the idea if it is false. Then take the first of these that can test it:

1. **Look it up:** the code, logs, past tickets, official documentation, published measurements. Open the source.
2. **Measure what exists:** is the problem as big as the ask says?
3. **Try that one assumption** in throwaway code, on its own branch and worktree, never merged (`ticket-tracking`).
4. **Compare both versions** on the same fixed data, limits included.
5. **Try it on a small share of real use.** This needs the user's yes.

**Before you run it, write down** which result means adopt, which means reject, and how long you will spend. Afterwards, any number can be made to look like a success.

### Step 4: Run it

- Measure today's version in the same session and the same way. A number from elsewhere is not a baseline.
- Repeat until the spread is clear. A difference smaller than the spread is no difference.
- Before you believe a result, good or bad, ask what else could have caused it: a cache, an error returned quickly, code that never ran, a side that wasn't tuned. Rule each out.
- Keep what was seen apart from what it means.

If time runs out without an answer, that is the result. Say what it would take to know.

### Step 5: Give one verdict

| Verdict | When | Next |
|---|---|---|
| **Adopt** | The claim held and no limit broke | A Ready Task, or `/spec` when it is big |
| **Adapt** | The problem is real, and another form that you checked too solves it better | The same, for that form |
| **Reject** | A principle, a number or an earlier decision rules it out, and no other form passed a check. Name an unchecked one under INSTEAD | Close the ticket, with the fact that decided and what would reopen it |
| **Ask** | What is left is product direction, or can't be undone outside the code, and nothing written settles it | One question, with your recommendation |

Never use Ask for something you could have measured. For the other three, take the next step yourself and tell the user. This skill doesn't build the idea.

Lead with the verdict:

```
REJECT    Cache search results in Redis
BECAUSE   Search takes 40 ms of the 1.4 s; the rest is rendering. P3 also rejects a second datastore.
CHECKED   `make bench-search`, 5 runs at a1b2c3d: 1.41 s ± 0.05, and 1.38 s ± 0.06 with an in-memory cache
RULE SET  adopt at 1.0 s or less, reject above 1.3 s
INSTEAD   Render the first 20 results only: untested, and worth its own check
NOT SURE  Measured with 20,000 items; real libraries may be larger
```

### Step 6: Save it

The record goes into the ticket's description, under `## Research`, as `ticket-tracking` describes: the claim, the check with its command and commit, the numbers, the verdict and the IDs. Save a Reject too; it stops the next session from doing this again. Without a ticket, offer to create one. Without a tracker, the reply is the record; write no research file.

When an adopted idea ships, measure its goal again and add the result there. If the evidence contradicts a principle or a goal, propose the edit to the user.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Everyone uses it" | For their numbers. Measure ours. |
| "I'll build it, then we'll see" | Then the cost is already spent, and everyone wants it to have worked. |
| "The prototype works, let's keep it" | It was built to answer one question. Build the real one from a ticket. |
| "The result is close to the line" | The line was set before the run. Close is not over it. |
| "The user seems to want this" | They asked whether it is worth it. Agreeing without evidence doesn't answer. |
| "I'll reject it, to be safe" | A wrong Reject costs as much as a wrong Adopt, and nobody notices it. |

## Red Flags

- Only evidence for one side
- The line between adopt and reject written after the numbers
- A number with no command, or taken from a blog post
- A principle quoted for a case it doesn't cover
- Two verdicts, or none
- Prototype code in the merge request

## Verification

- [ ] The claim names a goal and a number, or says that no goal covers it
- [ ] Principles, goals, constraints, existing skills and earlier tickets were checked before any experiment
- [ ] The line between adopt and reject was written before the run
- [ ] Every number has its command and commit, and today's version was measured the same way
- [ ] There is one verdict, and it names the fact that decided
- [ ] The result is in the ticket, or was offered for one
