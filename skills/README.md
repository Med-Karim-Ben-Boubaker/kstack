# Skills

One folder per skill, directly under `skills/`. What holds for all work is not a skill: it is in [`rules/engineering-defaults.md`](../rules/engineering-defaults.md), which is always loaded. Skills marked * are kstack's own; the others come from [agent-skills](https://github.com/addyosmani/agent-skills).

## The workflow

| Phase | You type | Skills | You get |
|---|---|---|---|
| **Define** | `/spec` | [interview-me](interview-me/SKILL.md), [idea-refine](idea-refine/SKILL.md), [spec-driven-development](spec-driven-development/SKILL.md) | A feature ticket to approve |
| **Plan** | `/plan #12` | [planning-and-task-breakdown](planning-and-task-breakdown/SKILL.md) | Child tickets to approve |
| **Build** | `/build #13` or `/build auto #12` | [incremental-implementation](incremental-implementation/SKILL.md), [test-driven-development](test-driven-development/SKILL.md) | Tested commits on the feature branch |
| **Review** | `/review`, `/code-simplify` | [code-review-and-quality](code-review-and-quality/SKILL.md), [code-simplification](code-simplification/SKILL.md) | Findings by severity, simpler code |
| **Ship** | `/ship` | [shipping-and-launch](shipping-and-launch/SKILL.md), [write-pr](write-pr/SKILL.md)* | A merge request to merge |

`/build auto` goes from the approved tickets to the merge request without stopping, except for a blocker or a risky step. [`references/tickets.md`](../references/tickets.md) says what lives in which ticket, and who merges what. `/test`, `/constraints`, `/a11y` and `/webperf` each start one skill or reviewer on their own.

## Tickets and planning

- **[write-issue](write-issue/SKILL.md)**: files and moves tickets by kind and stage*
- **[plan-large-work](plan-large-work/SKILL.md)**: maps work too big for one session as decision tickets*
- **[prototype](prototype/SKILL.md)**: throwaway code that answers one design question*

## Building

- **[debugging-and-error-recovery](debugging-and-error-recovery/SKILL.md)**: reproduce, localize, fix, guard
- **[api-and-interface-design](api-and-interface-design/SKILL.md)**: stable interfaces with clear contracts
- **[ports-and-adapters](ports-and-adapters/SKILL.md)**: ports, fakes, contract suites, layout, build order*
- **[model-domain](model-domain/SKILL.md)**: one word per concept, in `GLOSSARY.md`*
- **[frontend-ui-engineering](frontend-ui-engineering/SKILL.md)**: accessible, production-quality interfaces
- **[source-driven-development](source-driven-development/SKILL.md)**: checks framework code against the official docs
- **[doubt-driven-development](doubt-driven-development/SKILL.md)**: a fresh reviewer tries to disprove a risky decision
- **[context-engineering](context-engineering/SKILL.md)**: what the agent sees, and when
- **[git-workflow-and-versioning](git-workflow-and-versioning/SKILL.md)**: commits, branches, worktrees, releases
- **[documentation-and-adrs](documentation-and-adrs/SKILL.md)**: records decisions; finds docs that went stale

## Quality and operations

- **[constraint-driven-development](constraint-driven-development/SKILL.md)**: the repo's quality bar, with numbers and checks
- **[security-and-hardening](security-and-hardening/SKILL.md)**: threat model, input, secrets, dependencies
- **[performance-optimization](performance-optimization/SKILL.md)**: measure first, then fix the bottleneck
- **[accessibility-engineering](accessibility-engineering/SKILL.md)**: audits an interface against WCAG 2.2 AA
- **[observability-and-instrumentation](observability-and-instrumentation/SKILL.md)**: logs, metrics, traces, alerts
- **[ci-cd-and-automation](ci-cd-and-automation/SKILL.md)**: pipelines and quality gates
- **[deprecation-and-migration](deprecation-and-migration/SKILL.md)**: removes old systems and moves users safely
- **[browser-testing-with-devtools](browser-testing-with-devtools/SKILL.md)**: inspects a running page through the chrome-devtools MCP server
- **[use-browser](use-browser/SKILL.md)**: one browser tool per job*

## Setup

- **[set-up-repo](set-up-repo/SKILL.md)**: run once per repo: tracker, checks, architecture, lint rules, run recipe*
- **[write-for-agents](write-for-agents/SKILL.md)**: what belongs in a lint rule, `AGENTS.md` or a skill, and how to write it*
- **[using-agent-skills](using-agent-skills/SKILL.md)**: which skill fits the task

## Thinking and learning

All kstack's own.

- **[deepen-task](deepen-task/SKILL.md)**: does a task the way the field's best professional would
- **[research](research/SKILL.md)**: answers a question from primary sources, cited
- **[teach](teach/SKILL.md)**: explains how something works and why it is built that way
- **[read-book](read-book/SKILL.md)**: a book's core for your goal, as prose notes
- **[diagram-code](diagram-code/SKILL.md)**: technical diagrams of code, every box linked to its source line
- **[make-video](make-video/SKILL.md)**: a narrated explainer video
- **[catch-me-up](catch-me-up/SKILL.md)**: where an old thread, or your recent work, stands
- **[hand-off](hand-off/SKILL.md)**: a handoff document for the next agent
- **[in-your-own-words](in-your-own-words/SKILL.md)**: the agent restates your goal, so you can correct it
- **[wait-what](wait-what/SKILL.md)**: re-explains the last message in plain words
