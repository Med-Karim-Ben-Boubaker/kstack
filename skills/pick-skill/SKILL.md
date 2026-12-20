---
name: pick-skill
description: "Routes to the skill or flow that fits the user's situation, across all the skills in this repo. Use when the user or an agent asks which skill to use, or what to run next."
---

# Which Skill

You don't remember every skill, so ask.

Before stating what a skill does or recommending a step be skipped, read that skill's SKILL.md: the summaries here are for orientation only.

A **flow** is a path through the skills. Most paths run along one **main flow**, and two **on-ramps** merge onto it. Everything else is standalone, or a vocabulary layer that runs underneath.

## The main flow: idea → ship

The route most work travels. You have an idea and want it built.

1. **`/grilling`** (or **`/grill-me`**) grills you on the plan one frontier of the design tree at a time, through the native question dialog, with a recommended answer for every question, and ends with the **settled decisions** you confirm. In a repo it reads `GLOSSARY.md` and the ADRs first and records the terms and decisions that settle, through `/model-domain`; with no repo under it, it simply grills. Its behaviour rounds come from **`/map-scenarios`**, which names what the feature, module or function must survive before code exists: it measures the worst real input, step times and fixed numbers, and walks the domain cases and personas with you. Its rows become the **scenarios** table and the spec's limits. Reach for it on its own whenever you want scenarios, edge cases or failure modes thought through before building; **`/break-change`** is its counterpart for code that already exists.
2. **Branch: can you settle every question in conversation?** If a question needs a runnable answer (state, business logic, a UI you have to see), detour through a prototype, bridged by **`/hand-off`** in both directions (a prototype lives in its own directory, which is exactly what `/hand-off` is for; see Phase boundaries):
   - **`/hand-off`** out, then open a fresh session against that file,
   - **`/prototype`** to answer the question with throwaway code,
   - **`/hand-off`** back what you learned, and reference it from the original idea thread.
3. **Branch: is this a multi-session build?**
   - **Yes** → **`/write-spec`** (turn the thread into a spec), then **`/write-issue`** to split it into tracer-bullet child tickets, each declaring its **blocking edges**. Then work the tickets one of two ways:
     - **`/implement`** on each child ticket, **`/clear`ing context between each one**. On a local tracker that's one file per ticket under `.scratch/<feature>/issues/`, worked blockers-first by hand; on a real tracker the edges become native blocking links, so any ticket whose blockers are done can be grabbed. Each ticket is self-contained, so the last one's context is disposable. After the last child, **`/implement`** on the spec integrates the feature branch and opens its merge request.
     - **`/implement`** on the spec, for the whole spec in one run. It reads the tickets as a **task graph**, runs implementer workers across the ready **frontier** in parallel, and merges each child into the spec's **feature branch** without waiting for you. You approve one merge: the feature branch into the default branch. Reach for it when you'd rather orchestrate the build than drive each ticket yourself.
   - **No** → **`/write-issue`** one ticket, then **`/implement`** it right here, in the same context window. `/implement` always starts from a ticket and always builds in a worktree of its own.

   Either way, each ticket moves through the same **ticket states** (Ready → Claimed → Building ⇄ Reviewing → Proving → Waiting → Merged → Done): built against the **scenarios** table you approved in its brief (a feature one scenario at a time, each tested once it works; a bug through **`/tdd`**'s red-green loop), hardened by what the change earns (**`/break-change`**, a QA pass that tries to make the work fail and keeps every break as a failing test; **`/review-code`**, Spec and Standards; **`/remove-comments`**; `/implement` says which of them a ticket gets), then proven with **`/prove-change`**, which runs the software as it is meant to run and captures the output or a screenshot for each acceptance criterion. Reach for **`/tdd`** on its own to fix a bug test-first or to check what makes a test worth keeping, **`/review-code`** on its own to review a branch or PR against a fixed point, and **`/prove-change`** on its own to see any change work.

   When the work goes up as a pull request, **`/write-pr`** shapes the body: the smallest visual that shows the change, the proof of each acceptance criterion, and a one-way or two-way door call. The agent reaches for it whenever it writes a PR.

   To run it yourself, **`/write-walkthrough`** gives you a few numbered steps in the chat: the command to copy or the click to make, and what you should see. It works for the finished work or any other change you name.

4. **`/run-retro`** closes the loop. After a build, and especially one that went sideways, it looks back over the session and suggests changes to the agent's **environment**, not the code: navigation pointers, automated checks, the coding standards `/review-code` enforces, steering files, tooling. Mechanical mistakes become deterministic checks; judgement calls become coding standards. The next build then starts from a better environment.

### Context hygiene

Keep steps 1–3 in **one unbroken context window** (don't compact or clear until the child tickets are filed) so the consultation, spec, and tickets all build on the same thinking. Each `/implement` then starts fresh, working from the ticket. Run `/run-retro` in the session it's looking back on, before you clear; after clearing, point it at that session's log instead.

The limit on this is the **smart zone**: the part of the context window within which the model still reasons sharply. If a session approaches it before the tickets are filed, don't push on degraded; `/compact` at the nearest phase boundary and carry on (see Phase boundaries).

## On-ramps

A starting situation that generates work, then merges onto the main flow.

- **Something's broken** → **`/diagnose-bug`**. For the hard ones: the bug that resists a first glance, the intermittent flake, the regression that crept in between two known-good states. It refuses to theorise until it has a **tight feedback loop** (one command that already goes red on *this* bug), then fixes with a regression test. Once the fix is in, run **`/run-retro`** in the same session to ask what would have prevented the bug; where the real finding is that there's no good seam to lock it down, design one with **`/codebase-design`** and settle it with **`/grilling`**.

- **A huge, foggy effort: a greenfield project or a huge feature build, too big for one session** → **`/plan-large-work`**, the most cognitively demanding flow here. When the way from here to the destination isn't visible yet, it charts a **map** of **decision tickets** (research, prototype, consultation, task) on the issue tracker and resolves them one at a time, producing **decisions, not deliverables**, until the fog is pushed back and the way is clear. Where **`/grilling`** settles an idea you can hold in one session, `/plan-large-work` is for the idea you can't, and it's slower and denser, so save it for exactly that, never a well-scoped feature.

  When the map clears, **it hands off, it doesn't build**: merge onto the main flow at **`/write-spec`**, which collapses the map's linked decisions into a buildable plan, then `/write-issue` for the child tickets and `/implement` as usual. Looping the map straight into `/implement` skips that collapse and throws the linked detail away, so go straight to `/implement` only when the effort turned out genuinely small.

## Vocabulary underneath

Two references that run *beneath* the other skills, each the single source of truth for its vocabulary. Reach for them directly when the **words**, not the process, are the problem; or let the skills above pull them in.

- **`/model-domain`**: sharpen the project's *domain* language: challenge a fuzzy term, resolve an overloaded word ("account" doing three jobs), record a hard-to-reverse decision as an ADR. It's the active discipline `/grilling` drives to keep `GLOSSARY.md` a clean glossary.
- **`/codebase-design`** is the deep-module vocabulary (module, interface, depth, seam, adapter, leverage, locality) for designing a module's *shape*: a lot of behaviour behind a small interface at a clean seam. `/tdd` speaks it.
- **`/principle-let-the-domain-drive-design`** decides how much design a part deserves before you design it: core subdomains get a domain model behind ports, supporting ones a script or active record. It also draws module and service boundaries and how teams' systems integrate. **`/ports-and-adapters`** is the architecture for the parts that earn it: ports the consumer owns, a fake and a contract suite per port, so two people build both sides at once.

## Phase boundaries

A **phase** is a chunk of work inside a session: the consultation, the implementation, the QA. At the **boundary** between two of them you have five options, and picking between them is the fuzziest decision in this whole map:

- **Continue**: stay put. Costs nothing, loses nothing.
- **`/clear`**: empty the window, when nothing here matters to what's next.
- **`/hand-off`** writes a portable markdown file. Narrow: only for a **new harness**, a **new directory**, a **colleague**, or forking a side task **mid-phase**. What it buys is portability.
- **Subagent**: send a tightly-scoped task to its own window and get a report back.
- **`/compact`** compresses this context and seeds a fresh session with it. The **default**, at the bottom of the tree rather than the first reach.

Read [PHASE-BOUNDARIES.md](PHASE-BOUNDARIES.md) for the ordered tree: the five questions, the reasoning behind each branch, and why the primary-source cost makes **Continue** the one to rule out first. Make the decision **at** a boundary; mid-phase, continue or split the rest into subagents.

## Standalone

Off the main flow entirely.

- **`/grilling`** works off the main flow too: on a plan, a design, a piece of writing, anything you want stress-tested. Each round asks every decision it can ask now, up to three per dialog; facts are the agent's job and decisions are yours. `/plan-large-work` runs it internally.
- **`/prototype`** is a small, throwaway program that answers one design question: does this state model feel right, or what should this UI look like. Throwaway is a constraint on how the code is written, not a promise to destroy it: the answer folds into the real code, and the prototype itself is kept as a **primary source** on a `prototype/<name>` branch out of main, pointed at from the implementation issue. It's the detour in step 2 of the main flow, but reach for it any time a design question is hard to settle on paper.
- **`/research`**: delegate reading legwork to a **background agent**: it investigates a question against **primary sources**, then leaves a cited Markdown file in the repo. Keep working while it reads. The file it produces is something to take *into* the main flow at `/grilling`, since research feeds the thinking rather than replacing it.
- **`/write-issue`** records work for later instead of doing it now: a bug, an idea or a chore, with one kind and one stage, a title that names the problem, and the template for its kind. The agent reaches for it on its own whenever it files or moves an issue, and it splits big work into child tickets; `/write-spec` and `/diagnose-bug` follow it.
- **`/write-questionnaire`** comes in when the thing blocking you isn't in your head or the codebase but in **someone else's**, and it writes them a questionnaire to fill in. It's the inverse of `/grilling`: instead of interviewing you about the subject, it interviews you about the **send** (who it's going to, what you need back) and aims the questions at the gap. What comes back is material for `/grilling` or `/write-spec`.
- **`/wait-what`** is the corrective for a message that didn't land. Use it mid-conversation, inside any other skill, and the agent reminds you where the session stands (what you've been doing, the task, where you've got to), then re-pitches what it just said straight to the point, in plain English, using the `GLOSSARY.md` vocabulary. It works after the fact; `/grilling` is the upfront cure, because a shared language agreed early is what stops the jargon arriving at all.
- **`/deepen-task`** is for when you want a task done really well rather than done more: the agent classifies the problem in the field's own terms, finds how strong teams solved it, names what the best professional in the field would start from, which instruments they would use and what outside judge would prove the result, rewrites the task to ask for exactly that, then carries it out. Reach for it when an answer came back as a markdown table where a model, a database or a benchmark belonged, when you want the expert name for a problem, or when you want only a sharpened prompt to hand to another agent.
- **`/catch-me-up`** is for coming back to a thread you forgot about: it checks whether the work is still needed, recaps it in 15 seconds and ends with one next step (Drop or Continue). Use **`/wait-what`** instead when you're in the thread but one message didn't land. **`/recall`** reaches further back, across past sessions and the tracker, when you've lost the thread of a piece of work; `/hand-off` is the opposite direction, writing context out for the next session.
- **`/how`** explains how a part of the codebase works, in prose with `file:line` citations. **`/teach`** goes further: it adds why it was built that way, from the commit and review history, and explains at your pace. Use `/diagram-code` when you'd rather look than read.
- **`/use-browser`** is the one way to work in a browser: `agent-browser` to test, dogfood, debug and record video proof of an app, `opencli` to read data from sites you're logged in to in your own Chrome, T3 Code's preview when you want to watch. `/prove-change`, `/diagnose-bug` and `/diagram-code` call it.
- **`/write-for-agents`** is the reference for writing documents agents consume: skills, AGENTS.md, pointed-at docs.
- **`/diagram-code`** is for **humans** who'd rather look than read: it turns a piece of code into technical diagrams (architecture, data flow, sequence, state, ER, and more) on a self-contained HTML page in Eraser's style, where every box and arrow links back to its source line, and linked pages drill down when the code nests. Ask for the diagram you want; it draws only that.

## Principles and rules

You don't call the principles in the normal flow. `rules/engineering-defaults.md` keeps their core in every session, `/implement` loads the full principles before building, and `/review-code` checks the diff against them. Call one by name (`/principle-keep-it-simple`, `/principle-let-models-judge`…) to apply it to a plan or a design discussion; `skills/README.md` lists them all.

## Precondition

**`/set-up-repo`**: run before your first engineering flow to configure the issue tracker, issue labels and templates, and doc layout the other skills assume. Custom issue trackers also work.
