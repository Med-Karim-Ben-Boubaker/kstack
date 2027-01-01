---
name: setup-repo
description: Prepares a new or established repo for these skills, with its agent instructions, coding standards, issue tracker, labels and templates, and recommends linters, type checkers and static analysers for its language. Use when starting a repo, when a repo has no AGENTS.md or no ticket labels, when another skill can't tell which tracker, labels or commands a repo uses, or when the user asks to set up or prepare a repo.
---

# Setup Repo

## Overview

The other skills are general. They need a few facts about each repo: where its tickets live, what its labels are called, which command checks the code, and what its code must follow. This skill finds those facts and writes them down once, so no later session has to ask or guess.

"Merge request" also means pull request.

## When to Use

- A new, empty repo
- An established repo that has not been used with these skills
- A repo where part of the setup is missing, or its language or tracker changed

**When NOT to use:**

- Setting measurable quality limits: `constraint-driven-development`
- Writing down how the user decides, or what success is: `decision-principles`, `project-goals`
- Building a pipeline: `ci-cd-and-automation`
- Recording a decision: `documentation-and-adrs`

## Two Rules

**Explore first; ask only what is left.** A question is allowed only when the files, the git history and the tracker can't answer it. Say in the question what you checked.

**Fill gaps; replace nothing.** What the repo already has stays as it is: its text, labels, templates and tools. Add only what is missing.

| Essential: add it without asking | Optional: ask first |
|---|---|
| `AGENTS.md` (and `CLAUDE.md` importing it), `CODING_STANDARDS.md`, `PRINCIPLES.md`, ticket and merge request templates, labels | Linters, type checkers, structural rules, import boundaries, a test runner, one command that runs them all |

## The Process

### Step 1: Explore

Change nothing yet. Find each fact where it already is:

| Fact | Where to look |
|---|---|
| Tracker | `git remote -v`, then an existing `.github/` or `.gitlab/` |
| What the project is | README, package description, the code |
| Language and framework | Package files, lockfiles, source files |
| Commands | Makefile, package scripts, CI files, README |
| Checks in place | Config of linters, formatters, type checkers and tests |
| Conventions | `AGENTS.md`, `CLAUDE.md`, contributing guide, recent commits, branches and merge requests |
| What the code follows | Its folders, its decision records, the patterns that repeat in it |
| Labels | Every label with its description, and how open tickets use them |
| Templates | `.github/` or `.gitlab/` |

Check that the tracker answers from this folder and has issues enabled (commands: `ticket-tracking`). If it can't be reached, say what is missing, do the parts that don't need it, and report the rest as not done.

### Step 2: Ask What Is Left

An established repo usually needs no question. An empty one needs at most three, in one message, with your recommended answer wherever something points to one:

1. What is the project, in one sentence?
2. Which language and framework?
3. GitHub or GitLab, and which project? If only one of their command-line tools is logged in, recommend that one. Offer to create a private project named after the folder. Never create one unasked.

Once the tracker is known, check that it answers, as in Step 1.

Two labels that fit the same type or status equally well are also worth a question. Everything else you infer, and name its source in the report.

### Step 3: Write the Essentials

Use the starting texts in `references/templates.md`. Leave out any line that has nothing to say in this repo.

1. **`AGENTS.md`.** What the project is, which file is responsible for what, the tracker with its labels and rules, and the commands. If the file exists, add only the sections it lacks.
2. **`CLAUDE.md`.** One line, `@AGENTS.md`, for the agents that read this file instead. If it already holds instructions, leave them there and don't repeat them in `AGENTS.md`.
3. **`CODING_STANDARDS.md`.** In an established repo, the rules its code already follows, each with a file that shows it. In an empty one, the short starting list. Only what needs judgement: a rule that a tool checks belongs in that tool's config. If another file is already the repo's standards, don't add a second one; point `AGENTS.md` to it. If a few rules stand elsewhere, point to them instead of copying them. A rule that isn't about written code goes where `references/shared/file-responsibilities.md` says; if that file doesn't exist yet, name the rule in the report with the skill that writes it.
4. **`PRINCIPLES.md`.** The text in `references/shared/starting-principles.md`, as it is, so that agents can decide from the first day. Say in the report that `/decision-principles` adapts it to this project, and `/project-goals` gives it goals to decide by.
5. **Labels.** Match the repo's labels to the types and statuses of `ticket-tracking` by meaning, not by name. A type may have several labels, such as `bug` and `chore` for a Task; create one more only for the part none of them covers. Follow the repo's naming style. Never rename or delete a label, and never relabel a ticket.
6. **Templates.** One per ticket type, or per label when a type has several, and one for merge requests, for the people who file by hand. Skip those the repo already has a template for.

Run every command before you write it into `AGENTS.md`; one that writes data runs in a throwaway copy. A command that fails is not written as if it works: report it. A repo with no commands yet gets that section when it has some.

Don't commit. The user reviews the files first.

### Step 4: Report, and Recommend Checks

One message, in this order:

1. What was added, and what was already there
2. What you inferred, each with its source, so the user can correct it
3. Labels created: these are already live in the tracker, unlike the files. Templates work once they are committed to the default branch
4. Anything not done, and why
5. The checks you recommend
6. The next command: `/ticket` to save something, or `/spec` for a big feature

For the checks, read `references/checks-by-language.md` and compare it with what Step 1 found. List only what is missing, one line each: the tool, what it would catch **in this repo**, and whether you recommend it now or later. If the checks have no single command that runs them all, offer one. If nothing is missing, say so and stop.

Ask which ones to install. Without an answer, install none.

### Step 5: Install What the User Picked

For each one:

1. Install it the way its current official documentation says, with the repo's own package manager. In an empty repo, create only the package file and folders that the tool needs, and make the check pass while there is no code yet.
2. Add it to the one command that runs every check, such as `make check` or `npm run check`.
3. Prove that it works: break one of its rules on purpose, see this tool fail in the combined command, undo it.
4. Add its command and its config file to `AGENTS.md`. If it now checks a rule that is written as a sentence somewhere, name that sentence and offer to remove it.

When a new tool finds errors in existing code, don't fix them here and don't silence them one by one. Report how many there are and of which kind, and let the user choose: leave the tool out for now, or limit it to what passes today and save a Task for the rest.

End with what was installed, how each check was seen to fail, and what the user still has to decide.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll ask, to be safe" | The user already answered it in the repo. Read it, then show your source. |
| "Their linter is outdated, I'll swap it" | It works and the team knows it. Mention it at most; never replace it here. |
| "Every serious project needs this tool" | Each tool costs upkeep. Name what it would catch in this repo, and let the user choose. |
| "I'll fill `CODING_STANDARDS.md` with best practices" | Rules nobody chose get ignored, and then the real ones do too. Write what this code follows. |
| "I'll add our labels next to theirs" | Two labels for one meaning, and nobody knows which one counts. Map to the existing one. |

## Red Flags

- A question that a file, the git remote or the tracker answers
- A linter or other tool installed that the user didn't pick
- Existing text rewritten, or a label renamed
- A placeholder in brackets left in a written file
- A command in `AGENTS.md` that was never run
- The same rule written in two files
- A pipeline, commit hook or `docs/agents/` folder nobody asked for

## Verification

- [ ] Every question asked names what was checked first
- [ ] Every command in `AGENTS.md` was run, and its result seen
- [ ] The tracker's label list shows a label for each type and status in the mapping (Open may have none)
- [ ] The diff only adds to files that already existed, apart from what a package manager rewrites
- [ ] Every installed check was picked by the user and was seen to fail once on purpose
- [ ] Running the skill again would change nothing
