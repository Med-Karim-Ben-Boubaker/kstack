# Skills

Every skill sits directly under `skills/<name>/`, so Claude Code and Codex both find it. Every skill is model-invoked, so agents and workers can load any of them. The groups below are for reading only.

## Engineering

Skills I use daily for code work.

### Workflows

Called by name, by you, an agent, a worker or another skill.

- **[pick-skill](./pick-skill/SKILL.md)**: Ask which skill or flow fits your situation. A router over the skills in this repo.
- **[set-up-repo](./set-up-repo/SKILL.md)**: Configure this repo for the engineering skills (issue tracker, issue labels, checks and test policy, domain doc layout, run recipe and sandbox). Run once per repo.
- **[write-spec](./write-spec/SKILL.md)**: Turn the current conversation into a spec and publish it to the issue tracker.
- **[implement](./implement/SKILL.md)**: Build a ticket in its own worktree, through the ticket states: built against the scenarios you approved in its brief (`/tdd`'s loop for a bug), hardened by signal with `/break-change` and `/review-code`, proven with `/prove-change`, then a merge request that waits for your approval. Given a spec, it makes a feature branch, builds each child ticket in its own worker and auto-merges it there; you approve one merge into the default branch.
- **[write-walkthrough](./write-walkthrough/SKILL.md)**: Guide you through running the software yourself to see a fix or a new feature working: a few numbered steps in the chat, each a command to copy or a click to make, with what you should see.
- **[plan-large-work](./plan-large-work/SKILL.md)**: Plan a huge chunk of work (more than one agent session can hold) as a shared map of decision tickets on the issue tracker, resolved one at a time until the way to the destination is clear.
- **[diagram-code](./diagram-code/SKILL.md)**: Turn code into technical diagrams (architecture, data flow, sequence, state, ER, and more) as a self-contained HTML page in Eraser's style, every box linked back to its source line.
- **[run-retro](./run-retro/SKILL.md)**: Suggest improvements to the coding agent's environment (navigation, automated checks, coding standards, steering files, tooling) after a session, most severe first.

### References and steps

Called by name, or picked by the agent when the task matches.

- **[prototype](./prototype/SKILL.md)**: Build a throwaway prototype to answer a design question: a single shareable HTML file for state/logic, or several toggleable UI variations.
- **[diagnose-bug](./diagnose-bug/SKILL.md)**: Disciplined diagnosis loop for hard bugs and performance regressions: build a feedback loop that goes red on this bug → minimise → hypothesise → instrument → fix → regression-test.
- **[research](./research/SKILL.md)**: Investigate a question against high-trust primary sources and capture the findings as a cited Markdown file in the repo, run as a background agent.
- **[tdd](./tdd/SKILL.md)**: What makes a test worth keeping: behaviour through public interfaces, FIRST tests (fast, isolated, repeatable, self-validating, timely), seams and the test pyramid. Holds the red-green loop for bug fixes; a feature is tested one scenario at a time, once it works.
- **[map-scenarios](./map-scenarios/SKILL.md)**: Map what a feature, module or function must survive before code exists: measure the worst real input, step times and fixed numbers, walk the domain cases and personas with you, and hand a short scenarios table to the spec and the ticket.
- **[break-change](./break-change/SKILL.md)**: QA pass that tries to make finished work fail: worst-case, generated and oversized input and injected faults at each agreed seam, every break kept as a failing test. Runs when the change earns it.
- **[model-domain](./model-domain/SKILL.md)**: Actively build and sharpen a project's domain model by challenging terms, stress-testing with scenarios, and updating `GLOSSARY.md` and ADRs inline.
- **[review-code](./review-code/SKILL.md)**: Two-axis review of the change since a fixed point: **Standards** (the repo's coding standards, plus a baseline of checks drawn from the principles) and **Spec** (does it faithfully implement the originating issue/spec?), run as parallel subagents.
- **[prove-change](./prove-change/SKILL.md)**: Prove a change works by running the software as it is meant to run, locally or on a dev environment, and capturing the output, a screenshot or, for anything that moves, a video for each acceptance criterion: Proven, Failed or Unproven.
- **[use-browser](./use-browser/SKILL.md)**: One browser tool per job: `agent-browser` to test, dogfood, debug and record video proof (MP4, contact sheet, GIF) of a web app; `opencli` to read your logged-in sites through your own Chrome, read-only unless you ask; T3 Code's preview when you watch.
- **[remove-comments](./remove-comments/SKILL.md)**: Delete the comments in a diff, keeping only license headers, public API docstrings, outside constraints and tool directives, and fix the code each comment was covering for, all in one Haiku subagent. Runs once per feature branch, or on a ticket that stands alone.
- **[write-pr](./write-pr/SKILL.md)**: The shape a pull request body should take: a summary as the smallest visual that makes the change clear, the proof of each acceptance criterion, and a merge-danger call (one-way or two-way door, plus blast radius).
- **[write-issue](./write-issue/SKILL.md)**: File and move issues on GitLab, GitHub or local files: one kind (bug, feature, chore) and one stage each, a title that names the problem, a description that grows a section per stage, a scenarios table you approve before a feature is built, and big work split into child tickets.

## Productivity

General workflow tools, not code-specific.

### Workflows

Called by name, by you, an agent, a worker or another skill.

- **[hand-off](./hand-off/SKILL.md)**: Compact the current conversation into a handoff document so another agent can continue the work.
- **[write-questionnaire](./write-questionnaire/SKILL.md)**: Turn a decision you can't answer alone into a Markdown questionnaire for the one person who can (filled in async, or together over a meeting).
- **[wait-what](./wait-what/SKILL.md)**: Fire this the moment a message doesn't land. The agent first reminds you where the session stands (what you've been doing, the task, where you've got to), then re-pitches it straight to the point, in plain English, using your `GLOSSARY.md` vocabulary.
- **[deepen-task](./deepen-task/SKILL.md)**: Do a task the way the best professional in its field would: classify the problem in the field's own terms, find the canonical reference and how strong teams solved it, name the raw material, instruments and outside judge, rewrite the task to ask for them, then carry it out until the judge has run, or stop at the prompt.
- **[catch-me-up](./catch-me-up/SKILL.md)**: Coming back to a thread you forgot about: checks whether the work is still needed, then a 15-second recap (what this is, where it's at, what's left) and one next step, Drop or Continue. Changes nothing until you pick.
- **[recall](./recall/SKILL.md)**: Where did I leave off: rebuilds your recent context from past agent sessions plus git, merge requests and issues, checks it against live state, and returns a short brief with one next move.
- **[in-your-own-words](./in-your-own-words/SKILL.md)**: Check the agent understood you: it restates your goals and the problem you are solving, so you can correct a misread before it builds.
- **[how](./how/SKILL.md)**: How does this part of the codebase work: a read-only subagent writes an architecture explanation for an engineer new to the area, cited with `file:line`.
- **[teach](./teach/SKILL.md)**: Understand a subsystem or change for real: `how` for how it works, the commit and review history for why, blended into one plain explanation at your pace, built up one diagram at a time.
- **[read-book](./read-book/SKILL.md)**: Read a technical book for your goal: it asks what you want from the book and what you already know, sorts chapters into read, skim and skip, and writes the core ideas, patterns, advice and philosophy as flowing prose notes with page references, the passages to read yourself and recall questions.
- **[make-video](./make-video/SKILL.md)**: Make a narrated explainer video (MP4) that teaches a concept, a book, a codebase or a change: motion graphics in a dark-whiteboard design system, one natural teacher voice (OpenRouter TTS), rendered with HyperFrames and checked by a one-pass Haiku QC panel.

### References and steps

Called by name, or picked by the agent when the task matches.

- **[grilling](./grilling/SKILL.md)**: Grill the user relentlessly about a plan, decision or idea, one frontier of the design tree at a time through the native question dialog, until a shared understanding they confirm; reads the glossary and ADRs first and records what settles.
- **[grill-me](./grill-me/SKILL.md)**: Type `/grill-me` to start `grilling`.
- **[write-for-agents](./write-for-agents/SKILL.md)**: Writing documents for agents: skills, AGENTS.md/CLAUDE.md, and any doc an agent reaches by a pointer.
- **[design-patterns](./design-patterns/SKILL.md)**: The 22 classic design patterns as a lookup from a signal in the code to the pattern it earns, simplest form first (a function, dict, generator or module before a class hierarchy).
- **[codebase-design](./codebase-design/SKILL.md)**: Shared discipline and vocabulary for designing deep modules: small interfaces, clean seams, testable through the interface.
- **[ports-and-adapters](./ports-and-adapters/SKILL.md)**: Hexagonal Architecture for building parts independently: consumer-owned ports in domain words, a fake and one contract test suite per port, a composition root, the folder layout for a Python backend and a React frontend, and the order to build a feature in.

## Principles

Rules of judgement the agent applies while it works, one question each. The core of each is always loaded through [`rules/engineering-defaults.md`](../rules/engineering-defaults.md); `/implement` loads the full principles before building, and `/review-code` checks a diff against them. You can also run one by name (`/principle-keep-it-simple`).

| Principle | The question it answers |
|---|---|
| [`keep-it-simple`](principle-keep-it-simple/SKILL.md) | Is this the least code that does the job, obvious to read, and shaped as if designed for the requirement? |
| [`fix-root-causes`](principle-fix-root-causes/SKILL.md) | Where did it first go wrong, and does the fix cover the whole class? |
| [`take-small-verified-steps`](principle-take-small-verified-steps/SKILL.md) | What did I run, what did I see, and which checks does this change need? |
| [`let-the-domain-drive-design`](principle-let-the-domain-drive-design/SKILL.md) | Which subdomain is this (core, supporting, generic), and does its boundary, integration, logic pattern and testing match? |
| [`design-the-core`](principle-design-the-core/SKILL.md) | Do the types forbid wrong states, and does I/O stay at a thin edge? |
| [`design-for-operations`](principle-design-for-operations/SKILL.md) | Will it run, crash, rerun, configure and deploy the same way everywhere? |
| [`test-what-breaks`](principle-test-what-breaks/SKILL.md) | What breaks it (limits, bad input, faults), which stage catches each, and which check keeps catching it? |
| [`let-models-judge`](principle-let-models-judge/SKILL.md) | Which part needs a model's judgement, which needs a code check, how is a wrong answer fixed, and when does an eval run? |
| [`write-production-react`](principle-write-production-react/SKILL.md) | Who owns each piece of state, can a late answer or a second copy show wrong data, and does each region load and fail on its own? |

Covered by other skills, so no principle: deep modules and seams (`codebase-design`), design patterns (`design-patterns`), writing tests through interfaces (`tdd`), attacking finished work (`break-change`), the project's vocabulary and ADRs (`model-domain`), the debugging loop (`diagnose-bug`), turning recurring corrections into checks (`run-retro`). Trade-offs are named where decisions are made: in `grilling`'s recommendations and in ADRs.
