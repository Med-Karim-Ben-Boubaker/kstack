---
description: Build a Ready Task ticket, tested, into a merge request. Add "auto" to build every Task of a Feature in one pass.
disable-model-invocation: true
---

Invoke the agent-skills:incremental-implementation skill alongside agent-skills:test-driven-development and agent-skills:ticket-tracking.

## Modes

- **`/build #31`** — implement that Task, then stop. For a Feature's number, implement its *next* Task, then stop (careful, one slice at a time).
- **`/build auto #12`** — generate the Feature's plan if needed, get a single approval, then implement *every* Task without stopping between them.

`$ARGUMENTS` selects the mode and the ticket. Treat `auto` (canonical) or `all` as autonomous mode; anything else is the default single-task mode. Without a number, take the ticket from the branch name; if that names none, list the Ready tickets and ask. Note: autonomous mode is not faster *per task* — it runs the same test-driven loop — it only removes the human stepping *between* tasks.

## Default: one task

Take the Task, or the Feature's next one with no open blocker. If it isn't Ready, say what is missing and stop. Claim it and get on its branch in its own worktree, as ticket-tracking says. Then:

1. Read the task's acceptance criteria. For a bug, also invoke agent-skills:debugging-and-error-recovery; for an optimization, agent-skills:performance-optimization
2. Load relevant context (existing code, patterns, types), and read the coding standards `AGENTS.md` points to: the code must follow them and their design patterns
3. Write a failing test for the expected behavior (RED)
4. Implement the minimum code to pass the test (GREEN)
5. Run the full test suite to check for regressions
6. Run the build to verify compilation, and the repo's full check command (lint, types, structure)
7. Commit with a descriptive message
8. Close the Task if it belongs to a Feature
9. If it stands alone, or was the Feature's last open Task, push the branch and open the merge request
10. Stop, and give the user the next command: `/build` for the next Task, or `/review` for the merge request

## Autonomous: the whole plan (`/build auto`)

Use this once a spec exists and you want to collapse plan + build into one run. It removes the manual stepping between tasks — **not** the verification. Every task still earns a passing test and its own commit.

1. **Require a spec.** The Feature ticket must have a spec the user approved. If it has none, stop and tell the user to run `/spec` first — do not invent requirements.
2. **Establish a clean baseline.** Get on the Feature's branch in its own worktree and run `git status --porcelain` there. If there are uncommitted changes, stop and ask the user to commit, stash, or confirm how to handle them. Autonomous per-task commits must not absorb unrelated local work, or the clean-rollback guarantee breaks.
3. **Plan if needed.** If the ticket has no `## Plan`, invoke agent-skills:planning-and-task-breakdown to generate one.
4. **Single checkpoint.** If the Feature is Ready, the user approved its plan in `/plan`: go on. Otherwise present the full plan and wait for an unambiguous affirmative (e.g. "approve", "go", "yes"). Treat hedged responses ("looks reasonable", "I guess") as **not** approved. Then save the plan and create the Tasks. This is the only human gate — after approval, run autonomously.
5. **Execute every task in dependency order,** each in a subagent with its own worktree, as ticket-tracking says; independent tasks run in parallel. Use each task's declared dependencies; if they aren't explicit, execute in the order the plan lists them. For each task, the subagent runs steps 1 to 7 of the default loop above (RED → GREEN → regression → build → commit); you merge it and close its ticket. Stage only the files that task touched — never `git add -A` blindly — and make one commit per task so any point is a clean rollback.
6. **Stop and ask the user** (do not push through; let running tasks finish, start no new one) when:
   - a test can't be made to pass or the build breaks without an obvious fix → follow agent-skills:debugging-and-error-recovery
   - the spec is ambiguous, or a task needs a decision that agent-skills:decision-principles says to ask about; every other decision you make and record
   - a task is high-risk or irreversible — auth/permission changes, destructive data migrations, payments, deletions, deploys, anything touching secrets, **or anything you can't undo with `git revert`** → follow agent-skills:doubt-driven-development and get explicit sign-off before continuing

   After the user resolves a blocker, they re-invoke `/build auto` — it resumes from the next open Task.
7. **Open the merge request** for the Feature's branch when its last Task is closed.
8. **Summarize at the end:** the merge request's link, tasks completed, tests added, commits made, and anything skipped, flagged, or left for the user.

If any step fails, follow the agent-skills:debugging-and-error-recovery skill.
