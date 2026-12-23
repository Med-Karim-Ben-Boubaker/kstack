---
description: Save an idea, bug or task as a ticket, sort one, or list what there is to do
disable-model-invocation: true
---

Invoke the agent-skills:ticket-tracking skill.

`$ARGUMENTS` selects what to do:

- **Empty** — list the open tickets as Ready, Open and Parked, and say which one you would do next.
- **A number** (`/ticket #12`) — say what is missing before it is Ready and which command supplies it. With an instruction after the number (`/ticket #12 park, waiting for the client`), carry it out.
- **Anything else** (`/ticket Export crashes on an empty law`) — save it as an Idea, a Feature or a Task. Starting with "park" means it is Parked.

Give the user the ticket's link and stop. Never start the work from this command.
