---
name: decision-principles
description: Makes the choice the user would make, so agents don't have to ask. Weighs the options against the project's goals, constraints and principles, accepts a trade-off openly, and records the decision and its reason. Also writes PRINCIPLES.md from decisions, meetings and papers, and tests it against what the user really chose. Use when about to ask the user which option to take, when several options are defensible, when speed, quality, simplicity and completeness pull in different directions, before a decision that is hard to change, when the user overrules a decision, or when the user wants principles written or wants to be asked less.
---

# Decision Principles

## Overview

When the user answers "A or B?", they decide from things they know and you don't see: what the project is for, how good it has to be, what may be given up, what matters now. Written down, those are the project's goals and principles, and with them you can give the answer yourself.

What an agent usually gets wrong is the trade-off. It looks for the option without a weakness, or asks. There is no such option. A good decision meets the goal, gives up something on purpose, and says what.

## When to Use

- **Decide:** you are about to ask the user which option to take, or to pick one without a word
- **Write:** the user wants the principles worked out, or a meeting, a paper or a past decision shows a new principle
- **Revise:** the user overruled a decision

**When NOT to use:** the choice has one sensible answer; an established rule settles it (`standards-and-naming`); you don't know what the user wants (`interview-me`). That last one is a question about the goal, not about the way there.

## Decide

### Step 1: Say what is being chosen, and for which goal

One sentence: the choice, and the goal or the behaviour of the system it serves. A choice that serves none may not be needed.

### Step 2: Ask what it costs to change later

Imagine that it turns out wrong in three months. What has to change?

| Then | It is | So |
|---|---|---|
| One module, no stored data, no outside caller | **Easy to change** | Decide in minutes. A good option now beats the best one tomorrow |
| Stored data, a public interface, a boundary between modules, or something most of the code rests on | **Hard to change** | Study it first: Step 4 |

### Step 3: Let what is written decide

In this order, and stop when one option is left:

1. `CONSTRAINTS.md` and the spec rule options out.
2. Earlier decisions, `CODING_STANDARDS.md` and established practice settle what has a known answer.
3. `GOALS.md`: which option moves the goal more? An option that is better at something no goal asks for isn't better.
4. `PRINCIPLES.md`: the higher principle wins, and **Priority now** settles a tie.

If there is no `PRINCIPLES.md`, decide by `references/shared/starting-principles.md`, and suggest `setup-repo` once. A fact that is missing and can't be looked up becomes an assumption: take the likeliest, and write it in the record with the sign that would prove it wrong.

### Step 4: Study what is hard to change

1. **Can it wait, or be made easy to change?** A decision behind a small interface, or made later with more knowledge, is often the best one.
2. **Compare two designs that really differ,** each against the goal: what the next likely feature costs in each, and what each does to the whole system's simplicity.
3. **Get evidence** where a number decides (`empirical-research`), and the known pattern where there is one (`standards-and-naming`).
4. **Have it attacked.** Run `doubt-driven-development` on the proposal before it goes into a spec, plan or decision record. Use one fresh reviewer, and another model only if the user asked for it: this replaces that skill's offer. In a subagent, return the decision to the main agent instead.
5. **Then decide.** More study is worth it only while it could still change the choice.

### Step 5: Record it

Every choice you would have asked about gets a decision record, as `documentation-and-adrs` describes: what was decided, **the trade-off**, why, and who decided. In the same commit as the change. A few lines are enough for what is easy to change.

Then tell the user in one line each, the hard-to-change ones first, in the plan or the merge request:

```
DECIDED  Keep sessions in Postgres | P4, G1 | gave up: about 5 ms per request | hard to change: no | docs/decisions/0007
```

### When to ask after all

- What the user wants is unclear, and nothing written answers it
- The choice would change a goal or break a constraint
- It can't be undone outside the code: deleting data, spending money, publishing, messaging people, releasing
- `PRINCIPLES.md` says to ask first

Ask once, with your recommendation and what it gives up. Carry on with everything that doesn't depend on the answer.

## Write the Principles

They live in `PRINCIPLES.md` at the repo root and hold only choices that come back. `references/shared/file-responsibilities.md` says where every other rule goes.

1. **Start** from the repo's `PRINCIPLES.md`. If there is none, write it from `references/shared/starting-principles.md` and add its row to the table in `AGENTS.md`.
2. **Collect what the user really decided:** decision records, closed tickets, review comments, reverts, notes and transcripts of meetings, and papers the project follows. Before you read the outcomes, set a third of the cases aside at random for the test.
3. **Draft.** Each principle takes a side, names a reasonable proposal it rejects, and links where it comes from. Nine at most. What a meeting or paper says about code goes to `CODING_STANDARDS.md`, a number to `GOALS.md`, a single choice to `docs/decisions/`.
4. **Ask about the gaps** only if the user is there: concrete situations from this project, one at a time, with your guess.
5. **Show the draft** and write what the user approves. The starting principles are approved already. An ID is never reused.

**Priority now** is the one line that is meant to change, when a deadline, a launch or a new phase changes what matters.

## Test Them

Agents decide from the first day; the test shows where they will decide differently from the user.

1. Give a fresh agent `PRINCIPLES.md`, `GOALS.md` and the situation and options of each set-aside case, without the outcome. It may not look in the repo, its history or the tracker. It returns its choice with the ID, or "not covered".
2. Show the user every mismatch: the principle is wrong, one is missing, or the user would decide differently today. The user says which.
3. Write the score under **Tested**, such as "6 of 10; 1 wrong, 3 not covered". A case used for a repair can't test it again.

## Revise Them

When the user overrules a decision, that is the best case you will get. Write a new decision record that replaces the old one, then find out what the user knew that the files didn't: a goal, a principle, its rank or a fact. Propose the exact edit to that file. The same question should not come up twice.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Asking is safer" | It stops the work and costs the user the attention these files were written to save. A recorded decision can be changed. |
| "I'll make it handle everything, to be sure" | That is a decision too: you gave up speed and simplicity, and didn't say so. |
| "We're in a hurry, a hack will do" | Hurry cuts scope, not structure. The hack slows the next feature. |
| "It's probably easy to change" | Name what would have to change. Stored data and outside callers make it hard. |
| "It's too small to record" | If you nearly asked about it, somebody will wonder about it later. |
| "P3 sort of covers it" | If you have to stretch it, it isn't covered. Decide by the goal, and propose the missing principle. |

## Red Flags

- "Which would you prefer?" about something the files answer
- A decision without a downside
- An ID added afterwards to justify a choice
- Days on something one commit could undo, or a schema chosen in passing
- A record that says what was decided, but not what was given up
- More than nine principles, or one that rejects nothing

## Verification

- [ ] Each decision names its goal or principle, and its trade-off
- [ ] What is hard to change was compared with a second design before it was chosen
- [ ] What is hard to change was reviewed by a fresh agent before it was recorded
- [ ] Each choice you would have asked about has a decision record in the same commit
- [ ] Every question to the user is one of the four kinds above
- [ ] The user saw the decisions in the plan or the merge request
- [ ] Each principle links its source, and the user approved each change to the file
