---
name: plan-large-work
description: "Plans work too big or too foggy for one agent session as a map of decision tickets on the issue tracker, resolved one at a time until the way to the destination is clear. Use when the user or a calling skill asks to plan large, ambiguous, multi-session work or map its open decisions."
---

Some work is too big or too foggy to plan in one session: the technology, the approach or the structure is still open, and someone has to research, prototype and decide before anyone can build. This skill charts that work as a **map** on the repo's issue tracker: one issue naming the **destination**, with **decision tickets** as its children. Each ticket is a question whose answer is a decision, not a slice of the build. Sessions resolve the tickets one at a time until nothing is left to decide. The map produces decisions, not deliverables, unless its **Notes** say this effort carries execution into the map itself.

The map's body, the ticket body, an example map and the tracker mechanics are in [MAP.md](MAP.md): read it before you create or edit a map or a ticket.

## Chart the map

The user brings a loose idea.

1. **Name the destination.** Call the Skill tool with "grilling" to agree what this map leads to: a spec to hand off, a decision to lock, or a change made in place. The destination fixes the scope, so it is settled first.
2. **Map the frontier.** Grill again, breadth-first this time: fan out across the whole space to surface the open decisions and the first ones takeable now, instead of going deep on one. If no fog remains (the way is already clear and the whole job fits one session), the work needs no map: say so and ask the user how to proceed.
3. **Create the map** (label `plan:map`): Destination and Notes filled in, Decisions so far empty, the fog sketched into **Not yet specified**, and whatever naming the destination ruled out listed under **Out of scope**.
4. **Create the tickets you can specify now** as child issues of the map, each with its `plan:<type>` label. Then, in a second pass, wire the blocking edges and cross-references with the real ids: issues need ids before they can point at each other, and a placeholder `#<n>` auto-links to an unrelated issue.
5. **Start the research.** For each `plan:research` ticket, claim it, then start a subagent on Haiku 5.5 with a fresh context window that calls the Skill tool with "research", in parallel. Tell it to post its cited findings as the ticket's resolution comment instead of a file in the repo (the comment is where every later session will look, and a file in this working tree would reach no one), close the ticket, and add the ticket's line to the map's Decisions so far.
6. Stop. Charting is one session's work: resolve nothing else by hand.

## Work through the map

The user brings a map (a link or a number), and optionally a ticket. Without a ticket, you pick it.

1. **Load the map**: its body only, not every ticket.
2. **Choose and claim.** Take the ticket the user named, or else the first ticket on the frontier. Claim it before any other work (assign it to the dev driving the map), so concurrent sessions skip it.
3. **Resolve it as its type** (see Ticket types). The type is on the `plan:<type>` label, not in the body. Fetch the full body of a related or closed ticket when you need it, and call the Skill tool for each skill the map's Notes name.
4. **Record the resolution**: post the answer as a comment, close the ticket, and add one line to the map's Decisions so far: the ticket's name linked, and the gist of the answer.
5. **Advance the frontier.** Create the tickets the answer makes specifiable and clear their patch from **Not yet specified**. Update or close tickets the answer invalidates. Rule a ticket out of scope when it turns out to sit beyond the destination.
6. Stop after this one ticket. One decision per session keeps each answer considered and the map consistent for others working it in parallel. Research tickets are the exception: they run in parallel subagents.

When nothing is left to decide (every ticket closed or out of scope, Not yet specified empty), the map has reached its destination: when that is a spec, call the Skill tool with "write-spec" from the decisions and link the spec from the map; when it is a decision or an in-place change, record where it landed. Then close the map.

## Ticket types

| Type | Who | Resolved by | Use when |
|---|---|---|---|
| `research` | agent alone | a subagent calling the Skill tool with "research"; findings cited in the resolution | a decision waits on a fact outside the repo: docs, a third-party API, a knowledge base |
| `prototype` | with the user | calling the Skill tool with "prototype"; the prototype linked from the ticket | "how should it look" or "how should it behave" is the question, and something concrete to react to settles it faster than talk |
| `consultation` | with the user | calling the Skill tool with "grilling"; the confirmed list of settled decisions is the answer | a decision about goal, scope, behaviour, terms or structure. The default type. |
| `task` | the agent where it can, else the user from a checklist | doing the work; the answer records what was done and the facts later tickets need (where credentials live, new URLs, row counts) | manual work must happen before a decision can be made: signing up for a service to judge its API, getting access, moving data to see its shape |

A ticket worked with the user resolves only through that live exchange: answering the user's side yourself defeats the ticket.

## Ticket or fog

Chart only what you can see. A question you can state precisely now is a **ticket**, even if it is blocked and can't be answered yet. A question you can't yet phrase that sharply is **fog**: write it loosely under **Not yet specified**, and graduate it into tickets (one, several or none) once the frontier reaches it.

Work beyond the destination is **out of scope**, not fog: it never graduates. Close such a ticket and give it one line under **Out of scope** with the reason. It stays out of Decisions so far, which records only the route actually walked.

## Names, not numbers

In everything the user reads, refer to a map or ticket by its title, with the link inside it: `[Pick the queue technology](…)`, not `#42`. A list of bare numbers can't be read at a glance.
