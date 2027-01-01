# kstack

Addy Osmani's [agent-skills](https://github.com/addyosmani/agent-skills) ([site](https://skills.addy.ie/)), with one change: ideas, specs, plans and tasks live in the issue tracker, not in files.

## Workflow

```
/spec → /plan → /build → /review → you merge
                                       ↓
                          /ship → you release to production
```

Small work skips the first two: `/ticket` → `/build` → `/review` → you merge.

| Command | Question | Output | Then you |
|---|---|---|---|
| `/ticket` | What do I not want to forget? | An Idea, a Feature or a Task | Choose when to start |
| `/spec` | What are we building? | A Feature ticket | Approve |
| `/plan #12` | In which steps? | The plan and its Tasks | Approve |
| `/build #31`, `/build auto #12` | Does it work? | A tested merge request | Run `/review` |
| `/review` | Is the code good? | A list of problems, on the merge request | Have them fixed, then merge |
| `/ship` | Is it safe for users? | GO or NO-GO, and how to undo it | Release to production |

`/review` runs for every merge request, `/ship` once per release.

Every ticket is built in its own worktree, `.worktrees/<repo>-<ticket>` next to your checkout, which stays untouched. `/build auto` gives each Task to a subagent with its own worktree and merges them all into the Feature's branch.

These are for special cases:

| Command | Use it when |
|---|---|
| `/setup-repo` | You start using kstack in a repo, new or established |
| `/decision-principles` | You want the principles agents decide by written down, tested or changed |
| `/project-goals` | Nobody can say whether a change made the project better |
| `/empirical-research #20` | You don't know whether an idea is worth doing |
| `/interview-me #20` | You don't know exactly what you want |
| `/idea-refine #20` | You know what you want, but not which way to go |
| `/test` | You only want tests; `/build` already writes them |
| `/simplify` | A task works, and you want its shortcuts, leftovers and dead code cleaned up before `/review` |
| `/code-simplify` | The code works but is hard to read |
| `/webperf`, `/a11y` | You want to check a web page's speed or accessibility |
| `/constraints` | You want to set quality limits for a repo, usually once |

## Tickets

| Type | Meaning |
|---|---|
| **Idea** | Vague. Holds what an interview, research or a prototype concluded, until it becomes a Feature or a Task |
| **Feature** | Big and defined. Holds the spec and the plan; each step is a child Task |
| **Task** | Fits in one session: a bug, an optimization, a cleanup, or one step of a Feature |

| Status | Meaning |
|---|---|
| **Open** | Something still has to be worked out |
| **Ready** | An agent can build it without asking you |
| **Parked** | Not a priority now |

The repo keeps only the code and what outlives a ticket. [File responsibilities](references/file-responsibilities.md) says which file answers which question, and which skill writes it.

## Examples

| Situation | Type |
|---|---|
| A big feature, now | `/spec Readers can export a law as PDF`, `/plan #12`, `/build auto #12`, `/review` |
| Something vague | `/ticket Maybe compare two versions of a law`; later `/interview-me #20`, `/idea-refine #20`, `/spec #20` |
| Not a priority | `/ticket Park: export to Word` |
| A bug | `/ticket Export crashes on an empty law`, `/build #31`, `/review` |
| Something slow | `/ticket Search takes 4 seconds, should be under 1`, `/build #32`, `/review` |
| What to do next | `/ticket` |

## Skills

They load by themselves when a task fits.

| Phase | Skills |
|---|---|
| Once per repo | `setup-repo` (ours) |
| Every phase | `using-agent-skills`, `ticket-tracking` (ours) |
| Any task | `deepen-task` (ours) |
| To decide, name or audit | `standards-and-naming` (ours): by established rules and terms, from the repo, a wiki of books and primary sources |
| To let agents decide more | `decision-principles`, `project-goals`, `empirical-research` (ours): how you decide, what success is, and whether an idea is worth it |
| To explain something | `explain-video` (ours): a narrated video about a concept, code or a system |
| Define | `interview-me`, `idea-refine`, `spec-driven-development`, `constraint-driven-development` |
| Plan | `planning-and-task-breakdown` |
| Build | `incremental-implementation`, `test-driven-development`, `context-engineering`, `source-driven-development`, `doubt-driven-development`, `frontend-ui-engineering`, `api-and-interface-design` |
| Verify | `browser-testing-with-devtools`, `debugging-and-error-recovery` |
| Review | `simplify` (ours), `code-review-and-quality`, `code-simplification`, `security-and-hardening`, `performance-optimization`, `accessibility-engineering` |
| Ship | `git-workflow-and-versioning`, `ci-cd-and-automation`, `deprecation-and-migration`, `documentation-and-adrs`, `observability-and-instrumentation`, `shipping-and-launch` |

## Install

```bash
git clone https://github.com/Med-Karim-Ben-Boubaker/kstack ~/kstack
~/kstack/install.sh            # --claude or --codex for one tool, --remove to uninstall
```

Rerun it after every change. It also installs three rules: [`commit-as-the-user`](rules/commit-as-the-user.md), commits never name an agent as co-author, [`decide-and-record`](rules/decide-and-record.md), agents choose between options themselves and write down the trade-off, and [`check-before-claiming`](rules/check-before-claiming.md), agents look before they state something.

Then run `/setup-repo` once in each repo. It adds what is missing: `AGENTS.md`, `CODING_STANDARDS.md`, `PRINCIPLES.md`, the labels and the ticket templates. It also recommends linters and other checks, and installs the ones you pick.

## License

[MIT](LICENSE); agent-skills under [its own MIT licence](LICENSE-agent-skills).
