# The map and its tickets

## Where they live

The map, its child tickets, blocking, claiming and the frontier query are tracker-specific: follow the **Large-work planning operations** section of this repo's tracker doc (`/set-up-repo` writes it). With no tracker set up, use the local-markdown tracker and tell the user. Blocking uses the tracker's native dependency link wherever one exists, so the user sees in the tracker itself which tickets are takeable.

- A ticket is **unblocked** when every ticket blocking it is closed.
- The **frontier** is the open, unblocked, unclaimed children of the map, in map order.
- A ticket is **claimed** when it is assigned; an open, unassigned ticket is unclaimed.
- `plan:` labels are the only labels a map and its tickets carry: they hold decisions, not build work, so no `stage::` label applies.

## The map body

The map is an **index**: each decision lives in its ticket, and the map gists it and links. Open tickets are not listed in the body; the frontier query finds them.

```markdown
## Destination

<what reaching the end of this map looks like: the spec, decision or change. One or two lines.>

## Notes

<the domain; skills every session should call; standing preferences for this effort>

## Decisions so far

- [<closed ticket title>](<link>): <one-line gist of the answer>

## Not yet specified

<in-scope fog you can't ticket yet, written as loosely as the view allows>

## Out of scope

- [<closed ticket title>](<link>): <gist>, out because <reason>
```

## The ticket body

Size a ticket to fit one session with room to spare. Its type is its `plan:<type>` label (a `Type:` line on the local tracker), never stated in the question. The answer goes in the resolution comment, not the body, and anything made while resolving it (a prototype, say) is linked from the ticket, not pasted in.

```markdown
## Question

<the decision or investigation this ticket resolves, stated precisely>
```

## Example map, after two sessions

```markdown
## Destination

A spec for moving invoice generation out of the web app into a background service, ready for `/spec`.

## Notes

Domain: billing. Glossary in `GLOSSARY.md`; "invoice" and "statement" are different things there.

## Decisions so far

- [Check whether our host offers a managed queue](…): yes, a managed Postgres-backed queue, 10k jobs/s, no new service to run.
- [Decide who owns invoice numbering](…): the billing service; the web app only requests an invoice and reads the result.

## Not yet specified

- How customers see an invoice that is still being generated: depends on the queue latency we measure.

## Out of scope

- [Redesign the invoice PDF layout](…): out because the destination is moving generation, not changing what it produces.
```

Open tickets at this point, found by the frontier query, not listed in the map:

| Ticket | Label | Blocked by |
|---|---|---|
| Agree the interface between the web app and the billing service | `plan:consultation` | — |
| Prototype the "invoice pending" state in the customer portal | `plan:prototype` | Agree the interface… |
