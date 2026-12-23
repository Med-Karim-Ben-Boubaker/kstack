# Tickets

Where the spec, the plan and the tasks live when a repo has an issue tracker, and how work moves from a ticket to a merge request. "Merge request" also means pull request.

## When This Applies

A repo has a tracker when `docs/agents/issue-tracker.md` exists or its `AGENTS.md` or `CLAUDE.md` names one. Then tickets replace the files below, and no spec, plan or task file goes into the repo. Without a tracker, use the file paths the skills name.

Tracker commands are in `docs/agents/issue-tracker.md`, label names under `### Issue labels` in `AGENTS.md`. Kinds, stages and titles follow the `write-issue` skill. The repo's own rules win over this file.

## What Goes Where

| The skills say | With a tracker |
|---|---|
| `SPEC.md` | A **feature ticket** |
| `SPEC-<change>.md`, a delta spec | A new feature ticket that links the one it changes |
| `spec/capability-map.md` and one spec per module | One ticket with the map, linking one feature ticket per module |
| `tasks/plan.md` | A `## Plan` section in the feature ticket: order, architecture decisions, risks, checkpoints |
| `tasks/todo.md`, one entry per task | One **child ticket** per task, with blocking links for its dependencies |
| Mark the task complete | Close the child ticket, naming its commit or merge request |
| `docs/ideas/`, `docs/intent/` | The text the feature ticket starts from |

- **Commands, project structure, code style, testing strategy and boundaries** hold for the whole repo, so they stay in `AGENTS.md`, the coding standards and the linters. The ticket holds only what this change adds or breaks.
- **An architecture decision that is expensive to reverse** gets an ADR; the ticket links it.
- **A plan with one task** needs no child: the feature ticket is the task.

## The Feature Ticket

Fill the repo's own template for a feature (or a spec, when it has one). It holds the objective, the success criteria, the decisions with their limits, what is out of scope, and the open questions. Write no code or file paths into it: they go stale.

Success criteria are **scenarios**, and each becomes one test:

| Scenario | Tested at |
|---|---|
| Given a scanned plan, when I upload it, then its text appears beside the page | browser |
| Given a PDF we can't process, when I upload it, then the answer names the file and the reason | API |

"Tested at" is the outermost place that can show it. After the normal case, ask what can go wrong: empty, broken or far too big input; a service that refuses or never answers; work killed halfway or run twice; two people at once; someone who should be refused.

## The Child Tickets

- Each child is one vertical slice that works on its own and fits one session.
- Every scenario of the feature ticket goes to exactly one child.
- Show the numbered list once (title, blocked by, scenarios) and publish it after the user approves. Create blockers first, so their numbers exist.
- Children never have children. Work that needs a third level is several feature tickets.

## Approval

File the feature ticket without the `ready` stage and ask the user to approve it. Set `ready` on the explicit yes. Building starts only from a `ready` ticket.

## From Ticket to Merge

1. **Claim** the ticket by assigning it. Take only a ticket with no assignee and no open blocker.
2. **Branch** as `feature/<issue>-<slug>` (`bugfix/`, `chore/`, `hotfix/`), in its own worktree, never in the main checkout. A feature ticket and its children share one feature branch.
3. **Build the children in order** on that branch. Commits say `Refs #<child>`. Children built in parallel each get their own worktree and branch, and merge into the feature branch.
4. **Close each child** by hand when its scenarios are green on the feature branch.
5. **Open one merge request** for the feature branch with the `write-pr` skill. Its description says `Closes #<issue>`.

| Merge into | Who merges | When |
|---|---|---|
| The feature branch | The agent | The child's scenarios are green and it has no conflict |
| The default branch | **The user**, unless they said otherwise for this one | Checks pass and the merge request is ready |

After the merge, check that the ticket is closed, then delete the branch and the worktree you created. Stopping early: unassign the ticket and comment where it stands.
