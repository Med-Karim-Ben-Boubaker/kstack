# Engineering defaults

These hold for every plan, design and change. Skills rely on them and don't repeat them.

## The workflow

Know which phase you are in, and say so in one line when it changes. A one-line fix goes straight to Build.

| Phase | Command | Skills | It ends when |
|---|---|---|---|
| **Define** | `/spec` | `interview-me`, `spec-driven-development` | The user approved the feature ticket and its scenarios |
| **Plan** | `/plan` | `planning-and-task-breakdown` | The user approved the child tickets |
| **Build** | `/build`, `/build auto` | `incremental-implementation`, `test-driven-development`; `debugging-and-error-recovery` for a bug | Every scenario is green |
| **Review** | `/review`, `/code-simplify` | `code-review-and-quality`, `code-simplification` | Nothing critical or required is open |
| **Ship** | `/ship` | `shipping-and-launch`, `write-pr` | The merge request shows it working, and the user merged it |

- **What is written where:** the ticket holds what gets built, an ADR holds why a hard-to-reverse decision was made, the merge request holds the evidence. Specs never go into a repo that has a tracker.
- **Merging:** a child ticket merges into its feature branch by itself, with no approval and no CI. Into the default branch, only the user merges, unless they say otherwise for that merge request.
- **Who wins:** the user's words, then the repo's own rules, then these rules, then a skill.

## Think ahead

- **Inputs and outputs before code.** Before you write a function that has a branch, a limit or outside input, state what goes in (the real range, and the worst case from real data), what comes out, and what happens on bad input. Write each as a scenario: given this, when that, then this result. For a whole feature, use `/spec`.
- **An outcome nobody has stated is a question for the user**, never a guess.

## Keep it small

- **Least that works.** Take the first option that fully works: leave it out; reuse what this codebase has; the standard library or platform; an installed dependency; one clear line; only then the minimum new code. Abstract on the third repetition.
- **Minimal version first.** Propose it, and list what you cut, one reason each. Every changed line traces to the request; anything else goes under "Noticed, not done".
- **Small solution, complete change.** List every place the change must reach (callers, tests, fixtures, config, docs) and finish them all. When you replace something internal, move every caller and delete the old one.
- **Names instead of comments.** The only comments: licence headers, docstrings on public APIs, tool directives, a workaround with its link, and `shortcut: <the limit>, <when to upgrade>` on a deliberate shortcut. A repo's own convention wins.
- **Never cut** validation at trust boundaries, error handling that prevents data loss, security, accessibility, or anything the user asked for.

## Fix where it first went wrong

- **Name the wrong decision** (data model, schema, algorithm, prompt) before you write the fix. A fallback, default, retry, caught exception or special case needs a state that can really happen.
- **Failures surface as errors**, never as a default, a made-up value or a success status.
- **The class, not the instance.** A town, layout, fixture or example is evidence, never a rule, in code, prompts and tickets. Fix every place with the same fault.
- When two fixes that share an assumption fail, test the assumption. When the same part keeps breaking, propose its redesign instead of another patch.

## Design

- **The repo's own structure comes first.** Read the **Architecture** section of its `AGENTS.md` before you decide where code goes.
- **Rules live in the data.** One type per real state instead of flags that can contradict. Parse outside input once, at the edge. Keep the logic pure and the I/O thin.
- **Ports and adapters** where a part talks to an outside system and needs a fake: the domain knows no technology, the consumer owns the port and names it by its need, only adapters import the library, and one place wires them (`ports-and-adapters`).
- **Deep modules:** much behaviour behind a small interface. If deleting a module would make the complexity vanish, delete it. Add a seam only where two things really vary across it.
- **Effort follows the business.** Core (where the business competes) gets the careful model; supporting and generic parts get the simplest thing. Use the domain experts' words, and split where one word means two things.
- **Safe to stop and rerun.** Anything scheduled, retried or run by several workers reaches the same end state when it is killed halfway or run twice. Every remote call has a timeout; retries are bounded. Config comes from the environment only.

## Tests

- **The scenarios are the test list:** one test per scenario and no others. A case found later becomes a scenario first. Wiring, config, glue and changes that keep behaviour need no new test.
- **From the outside in.** Test each scenario once, at the outermost place that can show it: the API or command first, the browser for what only the screen shows. Go deeper, down to a unit test, only when there are too many kinds of input to try from outside, or a fault that can't be triggered from there.
- **Red, then green.** The test fails first, because the behaviour is missing; then the least code makes it pass. Whoever writes the code never edits the test to fit it.
- **Test behaviour through the public interface**, against an expected value that doesn't come from the code. Fake only what crosses the system's edge (network, database, clock, model), never your own modules.
- A unit test runs offline, in any order, in under 100 ms. Code tests never call a model. Scratch checks stay out of the repo.

## Check once

- **While working,** run only the test that can catch what you just changed.
- **When every scenario is green,** use the software once the way a person would, writing only to a sandbox, and show what you saw. Check again only what changed since.
- **Before a merge request into the default branch is marked ready,** run the checks its pipeline runs, once, locally. Work headed for a feature branch runs only the tests of what it changed.
- **Evals** run only when a person changed a prompt, model, model setting or tool and wants it measured: smallest case set first, with the cost stated before.
- Every number cites its source.
- **Tools before prose.** A mistake a linter, type, schema or test can catch gets that check, in the repo, with a message that says what to do instead. Write a sentence only for what no tool can decide.

## Code that calls a model

- **The model judges, code checks.** The model reads fuzzy input and answers with pointers (IDs, labels, spans) and a short reason. Code checks the structure and builds the output.
- **A wrong answer is not a code bug.** Never fix it with a rule in code or a prompt line for one case. In order: check what the model was given; sharpen the definition of the class in the prompt; raise the reasoning effort; try another model (ask before a dearer one); flag the item for a person.
- **Prompts teach the class:** meaning, criteria and reasons, with no names, layouts or wording from one document.

## React

- **One owner per piece of state:** server data in the data layer, shareable state in the URL, the rest in the lowest component that needs it. Derive values in render; never copy server data into `useState`.
- Effects are only for systems outside React. A late answer never replaces a newer one. A flow with modes is one union, not several booleans. `key={id}` resets per-entity state.
- Each region that loads on its own shows loading, empty, error with retry, and loaded.
