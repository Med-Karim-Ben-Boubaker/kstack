---
name: set-up-repo
description: "Sets up a repo for agents: its architecture and checks written in AGENTS.md, its conventions turned into lint rules, the issue tracker with labels and templates, and a run recipe with a sandbox. Use when asked to set up or reorganise a repo, add lint rules for its conventions, or describe its architecture for agents."
---

# Set Up a Repo for Agents

## Overview

Give a repo what every other skill reads: its architecture and commands in `AGENTS.md`, its conventions as lint rules, its tracker with labels and templates, and a way to run it safely. Explore, show a draft, write what the user approves.

## When to Use

- A repo has no `AGENTS.md`, or no `docs/agents/issue-tracker.md`
- A convention should become a lint rule
- When the user asked for one part (the architecture, the lint rules), do only that part

**When NOT to use:** Choosing coverage, performance or accessibility targets (`constraint-driven-development`), or tuning what an agent sees in one session (`context-engineering`).

## 1. Explore

Read what exists: the remote, `AGENTS.md` and `CLAUDE.md`, `CODING_STANDARDS.md`, `GLOSSARY.md` (or `GLOSSARY-MAP.md`), `docs/adr/`, `docs/agents/`, `.scratch/`, the CI config, the linter config, the last 30 commit titles, and how the app starts and where it writes. Time the full test suite once. For the tracker, run the **Explore** commands of its seed file and count the open issues and labels.

## 2. Agree on the draft

Lead with a recommendation for each part, and ask only where the repo leaves a real choice.

- **Architecture.** Derive it from the code and the ADRs, and mark what you inferred. When the code contradicts itself, ask which way is the intended one.
- **Tracker.** The one the remote points at: [GitHub](./issue-tracker-github.md), [GitLab](./issue-tracker-gitlab.md), or [local files](./issue-tracker-local.md) without a remote. For another tracker, the user describes the workflow. It must be reachable from this folder with issues enabled.
- **Labels.** The defaults below. In a repo with issues already, propose which existing label each one replaces, which to retire, and the relabelling of open issues. That changes shared state, so run it only after the user confirms.
- **Domain docs.** One `GLOSSARY.md` and `docs/adr/` at the root. A `GLOSSARY-MAP.md` with one glossary per context only for a monorepo with several.
- **Sandbox.** A value for every place the app writes: `.sandbox/<run>/` for files, a scratch prefix for a bucket, a throwaway database. A place no env var can redirect is **off limits** in the recipe, and worth an issue.

| Role | GitLab | GitHub, local files | Colour |
|---|---|---|---|
| bug | `kind::bug` | `kind: bug` | `#d73a4a` |
| feature | `kind::feature` | `kind: feature` | `#1d76db` |
| chore | `kind::chore` | `kind: chore` | `#6e7781` |
| needs-triage | `stage::needs-triage` | `stage: needs-triage` | `#fbca04` |
| parked | `stage::parked` | `stage: parked` | `#c5def5` |
| needs-investigation | `stage::needs-investigation` | `stage: needs-investigation` | `#d876e3` |
| needs-input | `stage::needs-input` | `stage: needs-input` | `#f9d0c4` |
| ready | `stage::ready` | `stage: ready` | `#0e8a16` |

## 3. Write

Edit whichever of `CLAUDE.md` and `AGENTS.md` holds the instructions; with neither, create `AGENTS.md`. Update an existing block in place and leave the user's other sections alone.

```markdown
## Architecture

[One sentence: what the system is and its style, such as "a modular monolith of ports and adapters".]

[The folder tree, one line per part saying what it means.]

- **Modules:** [each module or bounded context, and the words it owns].
- **Imports run one way:** [the allowed order, such as `entrypoints → etl | read → law`].
- **Where does it go?** [a new way in; a new outside system; a rule; a question; a setting: one place each].
- **Patterns in use:** [each pattern, the file that shows it best, and the ADR that decided it].

Checked by [the lint contracts and architecture tests]. More in [`CODING_STANDARDS.md`, the ADRs].

## Agent skills

### Issue tracker

[Where issues live.] See `docs/agents/issue-tracker.md`.

### Issue labels

[The role and label table.]

### Checks

| Check | Command | When |
|---|---|---|
| Lint, types, import rules | `<command>` | While working, on changed files |
| One test | `<command> <path>::<name>` | Each scenario: red, then green |
| Full suite | `<command>` (<time>) | Once, before a merge request into the default branch is marked ready |
| Browser tests | `<command>` | Once the other tests are green |
| Evals | `<command>` | Only when the user asks |

[Where a test starts the server and calls the API, and where the browser tests live. Without either, propose the first one as a ticket.]

[Drop the rows the repo has no command for. Name the marker of tests that need a database, network or browser.]

### Commits

[The repo's rules, or a format proposed from its recent titles.]

### Run

`.claude/skills/run-<app>/SKILL.md` starts, uses and stops the app inside its sandbox.

### Domain docs

[Where the glossary and ADRs live.] See `docs/agents/domain.md`.
```

Then:

- `docs/agents/issue-tracker.md` from the tracker's seed file, `docs/agents/domain.md` from [domain.md](./domain.md).
- The missing labels.
- **The templates,** where the tracker reads them: [spec](./templates/spec.md), [feature](./templates/feature.md), [bug](./templates/bug.md), [chore](./templates/chore.md) and [merge request](./templates/merge-request.md). From then on the repo's copies are the ones the skills fill, so the repo may change them. Keep an existing template unless the user wants it replaced.
- **CI,** when the repo has it: it runs on a merge request into the default branch and on the default branch, not on a merge request into a feature branch.
- The run recipe from [run-recipe.md](./run-recipe.md), and `.sandbox/` in `.gitignore`. Follow it once from a fresh shell in a new worktree: it starts, answers, stops, and writes only to the sandbox.

## Lint rules

A convention written as a sentence is read on every task, followed most of the time, and goes stale. The same convention as a check costs nothing to read and always holds. So for each convention in the repo's docs, ask **which tool can decide it**, add that check, and delete the sentence.

| Convention | Python | TypeScript |
|---|---|---|
| Naming, imports, dead code, function size and complexity, no `print` | Ruff | oxlint, or ESLint with typescript-eslint |
| No untyped values, every case handled | Pyright strict | `strict`, `no-explicit-any`, `switch-exhaustiveness-check` |
| Which layer or module may import which; which library stays in the adapters | import-linter contracts | `no-restricted-imports`, or dependency-cruiser |
| A pattern of this repo: no I/O in the domain, no comments, no special case for one name | ast-grep rule in `lint/rules/`, with cases in `lint/tests/` | the same |
| Every module has the agreed folders | a test in `tests/architecture/` | the same |
| Commit titles; checks before a push | a git hook, repeated in CI | the same |

- **The message says what to do instead:** "Read the ports with `usePorts()`: only `compose.ts` picks an adapter."
- **See each rule go red** on a planted violation before you trust it.
- **One command runs them all,** locally and in CI: `make lint`, or the repo's equivalent.
- **Start with what already went wrong:** the corrections in review comments and in `AGENTS.md`. Take a rule only when this repo needs it. When existing code breaks a new rule, list the places and agree with the user whether to fix them now or exempt them by path.
- **A correction becomes a check.** Put this line in the repo's `AGENTS.md`: "When an agent repeats a mistake a tool can catch, add the rule and its test, not a sentence."

What stays in prose is what no tool decides: what the modules mean, why the structure is so, and where a new thing goes.

## 4. Report

What was written, what changed on the tracker, which conventions are now checks and which stay prose, and where the sandbox is.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll write the convention down, a lint rule is overkill" | A sentence is read every time and followed sometimes. A check costs nothing to read and always holds. |
| "The code shows the architecture, no need to ask" | Where the code contradicts itself, only the user knows which way is intended. |

## Red Flags

- Labels or templates changed on the tracker without the user's yes
- A lint rule nobody has seen fail
- A run recipe that was never followed from a fresh shell

## Verification

- [ ] Another agent finds the build, test and run commands in `AGENTS.md`
- [ ] Each new lint rule went red on a planted violation
- [ ] The labels and templates exist on the tracker
- [ ] The run recipe worked once in a new worktree and wrote only to the sandbox
