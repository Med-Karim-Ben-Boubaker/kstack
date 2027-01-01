---
description: Write what to build as a Feature ticket, for approval, before any code
disable-model-invocation: true
---

Invoke the agent-skills:spec-driven-development skill alongside agent-skills:ticket-tracking, and agent-skills:standards-and-naming before you settle its structure and names.

`$ARGUMENTS` is a ticket number (`/spec #20`) or a description. With a number, read the ticket first: an Idea's conclusions are the starting point, so don't ask again what they answer. Then check whether a shipped Feature ticket already covers this — that decides which flow applies.

**New spec** (nothing shipped covers it): Begin by understanding what the user wants to build. Ask clarifying questions about:
1. The objective and target users
2. Core features and acceptance criteria
3. Tech stack preferences and constraints
4. Known boundaries (what to always do, ask first about, and never do)

Then generate a structured spec covering all six core areas: objective, commands, project structure, code style, testing strategy, and boundaries.

If the request bundles several independently testable capabilities, first propose a capability map (module ids, dependency direction, build order) per the skill's Phase 0 and get it approved, then spec each module in dependency order.

Save the spec in the ticket, which becomes an Open Feature; without a ticket, create it. Give the user the link and wait for approval before proceeding. Write no spec file.

**Delta spec** (this request changes what a shipped Feature describes): do not edit that ticket — write a delta spec covering only the change in a new Feature ticket that links it, per the skill's Spec Evolution section, and wait for approval before proceeding.
