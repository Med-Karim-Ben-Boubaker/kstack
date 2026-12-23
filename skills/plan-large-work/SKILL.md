---
name: plan-large-work
description: "Plans work too big or too foggy for one agent session as a map of decision tickets on the issue tracker, resolved one at a time until the way to the destination is clear. Use when the user or a calling skill asks to plan large, ambiguous, multi-session work or map its open decisions."
---

# Plan Large Work

## Overview

The work is charted as a **map**: one issue that names the **destination**, with **decision tickets** as its children. A ticket is a question whose answer is a decision, not a piece of the build. Read [map.md](map.md) for the bodies, an example and the tracker mechanics before you create or edit one.

## When to Use

- The way to the goal is unclear and holds many open decisions
- Planning will take several sessions or several people

**When NOT to use:** The decisions fit one conversation (`interview-me`, then `spec-driven-development`), or everything is decided and only needs splitting (`planning-and-task-breakdown`).

## Chart the map

1. **Name the destination** with the `interview-me` skill: a spec to hand off, a decision to lock, or a change made in place. It fixes the scope.
2. **Find the open decisions,** breadth first. When the way is already clear and fits one session, say so: it needs no map.
3. **Create the map** (label `plan:map`), then a child ticket for each question you can state precisely, with its `plan:<type>` label. Link what blocks what in a second pass, once the issues have numbers. A question you can't phrase yet goes under **Not yet specified**; work past the destination goes under **Out of scope**.
4. **Start the research tickets** in parallel, each in a Haiku 5.5 subagent that runs `research`, posts its cited findings as the ticket's resolution comment instead of a file, closes it, and adds its line to the map.
5. **Stop.** Charting is one session's work.

## Work a ticket

1. Load the map's body, and take the ticket the user named or the first one that is open, unblocked and unassigned. Assign it before anything else.
2. Resolve it by its type:

   | Type | Resolved by |
   |---|---|
   | `consultation` (default) | `interview-me` with the user, about goal, scope, behaviour, terms or structure |
   | `prototype` | `prototype` with the user, when seeing it settles it faster than talking |
   | `research` | a subagent running `research`, for a fact outside the repo |
   | `task` | doing work a decision waits on: getting access, moving data to see its shape |

   Never answer the user's side of a consultation yourself.
3. Post the answer as a comment, close the ticket, and add one line to **Decisions so far**.
4. Create the tickets the answer makes clear, and update or close those it overturns.
5. **Stop after this one.** One decision per session keeps the map consistent for others.

When nothing is left to decide, finish: `spec-driven-development` from the decisions, or record where the decision landed. Then close the map.

Refer to maps and tickets by title with the link inside, never by bare number.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I can guess the user's answer and keep going" | A consultation answered by the agent is an assumption with a ticket number. |
| "I'll resolve a few tickets while I'm here" | Each answer changes the map. One decision per session keeps it consistent for others. |

## Red Flags

- Tickets that describe work to build instead of a question
- A map that repeats the answers instead of linking them
- A decision posted without the user's answer

## Verification

- [ ] The map names its destination
- [ ] Every ticket is a question with a `plan:<type>` label
- [ ] The resolved ticket holds its answer, is closed, and has a line under **Decisions so far**
