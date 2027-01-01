# File Responsibilities

Every question about a repo has one file that answers it, and every file has one skill that writes it. Anything else links to the answer and doesn't repeat it.

## Which File Answers What

A repo has only the files it needs. The first two columns are the rows for the table in its `AGENTS.md`; copy those whose file exists.

| File | Responsible for | Written by |
|---|---|---|
| `AGENTS.md` | How to work in this repo | `setup-repo` |
| [Config of the checks] | Every rule a tool can check | `setup-repo` |
| `CONSTRAINTS.md` | The limits every change must pass. Read it before writing code | `constraint-driven-development` |
| `CODING_STANDARDS.md` | How code is written and software is designed here, where a tool can't check it. Read it before designing, writing or reviewing code | `setup-repo` starts it, `standards-and-naming` keeps it |
| [The glossary] | What each word means here. Read it before naming something | `standards-and-naming` |
| `PRINCIPLES.md` | How we choose when several options are defensible, and what matters most now. Read it before choosing, and instead of asking; cite the ID that decided | `setup-repo` starts it, `decision-principles` keeps it |
| `GOALS.md` | What success is, in numbers. Read it before choosing what to work on, and measure the goal before and after the change | `project-goals` |
| `docs/decisions/` | What was decided, by the user or an agent, the trade-off it accepted and why, one file each. Read those that touch your change | `documentation-and-adrs` |
| The issue tracker | Ideas, research, specs, plans and tasks. Never a file in the repo | `ticket-tracking` |

## Where a New Rule Goes

Take the first line that fits:

1. **A tool can decide it:** that tool's config. If it has a number, `CONSTRAINTS.md` states it.
2. **It is a number to reach, not to keep:** `GOALS.md`. A number stands in one of the two files; when a goal is reached and must not be lost, it moves to `CONSTRAINTS.md`.
3. **It says how to write the code or design its parts, whatever we decide to build:** `CODING_STANDARDS.md`.
4. **It picks between options, and the same choice will come back:** `PRINCIPLES.md`.
5. **It settles one choice, once:** `docs/decisions/`.

| Rule | Goes to | Because |
|---|---|---|
| "The domain layer doesn't import the database driver" | Config of the import checker, or `CODING_STANDARDS.md` without one | It is about written code |
| "No second service, even when it would be faster" | `PRINCIPLES.md` | It rejects an option before any code exists |
| "We use SQLite" | `docs/decisions/` | One choice, made once |
| "Search answers within 500 ms", today 1.4 s | `GOALS.md` | We want to get there |
| "Search never takes longer than 500 ms", today 400 ms | `CONSTRAINTS.md` | We want to stay there |

Rules come from somewhere: a meeting, a paper, a review, the user. Split such a source by this list, and link it beside each rule; don't keep the notes as another file to follow.

A rule that seems to fit two files is usually two rules. Two files that contradict each other are a fault: report it, and don't pick one silently.
