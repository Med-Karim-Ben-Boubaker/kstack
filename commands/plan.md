---
description: Break a Feature ticket into small, ordered Task tickets, for approval
disable-model-invocation: true
---

Invoke the agent-skills:planning-and-task-breakdown skill alongside agent-skills:ticket-tracking.

Read the Feature ticket in `$ARGUMENTS` (`/plan #12`) and the relevant codebase sections. If its spec is missing, stop and tell the user to run `/spec` first. Running this command approves a spec that has no open question: note that in the ticket. If one is left, settle it with the user first. Then:

1. Enter plan mode — read only, no code changes
2. Identify the dependency graph between components
3. Slice work vertically (one complete path per task, not horizontal layers)
4. Write tasks with acceptance criteria and verification steps
5. Add checkpoints between phases
6. Present the plan for human review

After the user approves, save the plan in the ticket as `## Plan`, create one child Task per task, and mark the Tasks and the Feature Ready. Write no plan or task file.

If the ticket already has a plan with open Tasks for different work, stop and ask before writing — never silently overwrite an incomplete plan.
