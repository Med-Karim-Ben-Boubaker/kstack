# Workers

A **worker** is another agent that takes one task, such as one ticket, and reports back: a subagent, or an agent the environment runs beside you. The skills say *what* goes to a worker and *when*; how a worker runs belongs to the environment.

1. **The environment's own worker rules win.** When the environment you run in has its own skill or rule for starting, messaging, waiting for, stopping or cleaning up agents, follow it over the defaults in these skills. The defaults (a subagent with its own worktree, a time budget and a progress file, a background watcher) apply only where the environment has none. Never steer a worker through its terminal, and never poll for a report the environment will deliver.
2. **Whoever creates a workspace removes it, with the same tool.** You remove a worktree or branch you created, after its work merged, with the command you created it with. A worktree you were given, including the one you run in as a worker, is not yours to remove: report that its work is done and leave it to its owner.
3. **Pick the worker's model by the task, and set it on every call.** Pass the model, and the effort for Opus, on every Claude subagent or delegated agent you start (Claude Code's Agent tool: `model` and `effort`; T3 Code's `delegate_task`: `target.model` and `target.options.effort`). A call without them inherits your own model, which may be Fable. This holds under rule 1: an environment decides how a worker runs, not which model it runs on.

   | Task | Model |
   |---|---|
   | Gathers facts and judges little: exploring a codebase or dataset, web or docs research, reading sources and writing up what they say, mining logs or sessions, aggregating many results, however many agents run in parallel | Haiku 5.5 (`haiku`, `claude-haiku-5-5`) |
   | Follows a brief that leaves no decision open: browser automation, an end-to-end walk, a test run, a mechanical edit such as deleting comments | Haiku 5.5, with a brief you wrote that names every step and the expected result |
   | Writes or fixes code, reviews, plans, designs, diagnoses, or synthesises findings into a recommendation | Opus 5.5 (`opus`, `claude-opus-5-5`), effort `medium` |
   | An eval run | The model under test |

   Raise Opus's effort only when the user asks. When a Haiku worker comes back wrong or stuck, rerun that task on Opus once and say so, instead of patching its output.

   **Fable 5.2 is the advisor, never a worker.** Never start a subagent, delegated agent or workflow agent on a Fable model (`fable`, `claude-fable-5-*`), even when it is the default or the environment offers it. A fork always runs on your own model, so never fork from a Fable session: start a fresh subagent with an explicit model instead.

## Examples

| Situation | Do |
|---|---|
| `/implement` on a spec needs a worker per child ticket, and the environment offers its own way to start agents in new workspaces | Start them that way; skip `git worktree add` |
| Plain Claude Code, no such mechanism | Start a subagent with worktree isolation, give it a time budget, track it in a progress file |
| A worker's merge request has a conflict | Send the fix to that same worker through the environment, or to a fresh subagent where there is no way to message one |
| You ran `/implement` as a worker and the merge request merged | Delete the ticket branch; leave the worktree to whoever created it |
| You need to find where a feature is wired across the codebase | `Explore` subagent on `haiku` |
| Five parallel agents research books, companies or docs and write up their sources | Subagents on `haiku`; you, or one Opus agent, write the comparison |
| A worker drives the browser through a walkthrough you scripted step by step | Subagent on `haiku` |
| A worker builds a child ticket, or reviews a diff | Subagent on `opus`, effort `medium` |
| A skill names its own model, such as `remove-comments` (Haiku 5.5 only) | The skill's model, even for the code fixes it makes; no Opus rerun |
| The environment's delegate tool lists a Fable model as its default | Pass Opus 5.5 or Haiku 5.5 explicitly |
