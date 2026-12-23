# kstack

Addy Osmani's [agent-skills](https://github.com/addyosmani/agent-skills) ([site](https://skills.addy.ie/)), with one addition: in a repo with an issue tracker, the spec, the plan and the tasks are tickets.

## Commands

| Phase | Command | With an issue tracker |
|---|---|---|
| Define | `/spec` | Writes a feature ticket, which you approve |
| Define | `/constraints` | |
| Plan | `/plan #12` | Adds the plan to the ticket and creates child tickets, after you approve |
| Build | `/build #12`, `/build auto #12` | Builds the next child ticket, or all of them |
| Verify | `/test` | |
| Review | `/review`, `/code-simplify`, `/webperf`, `/a11y` | |
| Ship | `/ship` | Opens one merge request, which you merge |

Skills also load by themselves when a task fits.

## Skills

| Phase | Skills |
|---|---|
| Meta | `using-agent-skills` |
| Define | `interview-me`, `idea-refine`, `spec-driven-development`, `constraint-driven-development` |
| Plan | `planning-and-task-breakdown` |
| Build | `incremental-implementation`, `test-driven-development`, `context-engineering`, `source-driven-development`, `doubt-driven-development`, `frontend-ui-engineering`, `api-and-interface-design` |
| Verify | `browser-testing-with-devtools`, `debugging-and-error-recovery` |
| Review | `code-review-and-quality`, `code-simplification`, `security-and-hardening`, `performance-optimization`, `accessibility-engineering` |
| Ship | `git-workflow-and-versioning`, `ci-cd-and-automation`, `deprecation-and-migration`, `documentation-and-adrs`, `observability-and-instrumentation`, `shipping-and-launch` |

## What differs from agent-skills

- [`references/tickets.md`](references/tickets.md) says where everything goes in a tracker.
- One "With an issue tracker" note in four skills and four commands points to it.
- [`rules/commit-as-the-user.md`](rules/commit-as-the-user.md): commits never name an agent as co-author.

## Install

```bash
git clone https://github.com/Med-Karim-Ben-Boubaker/kstack ~/kstack
~/kstack/install.sh            # --claude or --codex for one tool, --remove to uninstall
```

Rerun it after every change.

## License

[MIT](LICENSE); agent-skills under [its own MIT licence](LICENSE-agent-skills).
