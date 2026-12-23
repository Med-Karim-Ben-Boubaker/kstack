---
name: implement
description: "Builds and verifies a ticket from the issue tracker: one agent writes the failing tests, another makes them pass, one QA pass, then a merge request. A spec gets a feature branch whose child tickets merge by themselves. Use when the user, a calling skill or a worker's brief asks to implement, build or work a named ticket or spec."
---

Take the ticket the user names from **Plan** to a merge request. If it has child tickets it is a spec: follow [SPEC.md](SPEC.md). Tracker commands are in `docs/agents/issue-tracker.md`; the repo's own rules win over the ones here.

## Who merges

| Merge request | Into | CI | Merged by | How |
|---|---|---|---|---|
| Child of a spec | its feature branch | none | **you**, once its scenarios are green and QA is done | squash |
| Feature branch of a spec | default branch | yes | **the user** | merge commit |
| Standalone ticket | default branch | yes | **the user** | squash |
| Hotfix from a release tag | default branch, once the fix is tagged | yes | **the user** | merge commit |

You merge into the default branch only when the user says so for that merge request. Never push to it.

**Every change has a ticket** (without one, offer `/write-issue`) **and its own worktree**, never the main checkout: the one the environment gave you, or `git worktree add <main>/../.worktrees/<repo>-<issue> -b <branch> <base>`. Branches are `<feature|bugfix|chore>/<issue>-<slug>`, `feature/<spec>-<slug>` for a spec, `hotfix/<issue>-<slug>`.

## Build

Start each phase by telling the user where the work is, in one line: `Build: 4 of 6 scenarios green`.

1. **Claim** the ticket and create the worktree. A feature without approved scenarios goes back to `grilling`; a worker with nobody to ask reports that and stops.
2. **Red.** Start a fresh **test agent**. It gets the ticket, the interface the tests call (route, command, page, function) and the existing tests, not your plan for the code. It writes one test per scenario at the place its **Tested at** names, runs them, checks that each fails because the behaviour is missing, and commits.
3. **Green.** Start a fresh **build agent**. It gets the ticket and the red commit, and writes the least code that turns the tests green, one scenario at a time, committing as it goes. Browser tests are slow: it runs them once the others are green. It never edits the tests; one it believes is wrong it reports, and the test agent or the user settles it.
4. **Check** that the tests are the ones that were red: `git diff --exit-code <red commit> -- <test files>`.

One agent does both when the ticket has one or two scenarios. It still commits red before green.

- **A bug** follows `diagnose-bug`: its red test, then the fix.
- **A chore** has no new tests; the existing ones are its check.
- **The ticket is the fence.** Other ideas go under "Noticed, not done". A missing scenario goes back to the user, not into the code.

## Verify

Starts only when every scenario is green.

1. **QA, once.** Run `review-code` on the diff since the base, in a fresh subagent. Fix what it says must be fixed, rerun the tests of what you fixed, and don't review again.
2. **Merge request.** Merge the target into the branch and write the body with `write-pr`. Into the default branch, first run the pipeline's checks once, locally. Mark it ready.
3. **Merge** as the table says. Then close the ticket, delete the branch, and remove the worktree if you created it.

**Report** the merge request, the scenarios and their result, open questions, and what you merged and closed.

## Details

- **Agents** you start run on Opus 5.6 at effort `medium`. You start them all yourself; an agent never starts another.
- **Commits** follow `### Commits` in the repo's `AGENTS.md` or `CLAUDE.md`, and say `Refs #<issue>`, never `Closes`. When a hook rejects one, fix what it found.
- **Conflicts:** after marking it ready, run `python3 watch-merge-request.py <github|gitlab> <number>` (next to this file) in the background. On `conflict`, merge the target, rerun the tests the merge touched, push and watch again. Ask only when both sides can't be kept.
- **Stopping early:** unassign the ticket and comment where it stands.
