---
name: diagnose-bug
description: "Test-driven bug fixing: reproduce the bug as a red test, find the cause, fix it until the test is green. Also for performance regressions. Use when the user says 'diagnose', 'debug this' or 'tdd', works a bug ticket, or reports something broken, throwing, failing or newly slow."
---

A bug is fixed when a test that showed it goes from **red** to **green**. No fix is written before the red.

## 1. State the scenario

Write the bug as one scenario in the user's words: given this, when that, then what should happen, and what happens instead. When "should" is unclear, ask: it may be a missing decision, not a bug.

## 2. Reproduce it: red

Get one command you have run that shows the user's exact symptom, gives the same verdict every run, and takes seconds. Until it exists, don't settle on a theory from reading code.

- **Best:** a failing test at the outermost place that shows the symptom and still runs in seconds (the API, the command); deeper only when the fault can't be triggered from there.
- **When a test can't reach it yet:** a request against a dev server, the CLI on a fixture, an `agent-browser` script, a replayed trace, `git bisect run`, old against new version.
- **Flaky:** raise the rate it fails (loop it, add load, narrow the timing) until you can work with it.
- **A person must click:** drive them with `scripts/hitl-loop.template.sh`.
- **No way to reproduce:** stop, say what you tried, and ask for access or a redacted capture.

Check that it is red for the right reason: the user's symptom, not a setup error. Then cut input, config and steps one at a time until everything left is needed for the failure.

## 3. Find the cause

Rank three to five hypotheses, each with a prediction: "if X is the cause, changing Y makes it disappear". Show the user the list and carry on; they often know which one it is. Test one variable at a time with a debugger or a few logs that share a prefix such as `[DEBUG-a4f2]`. For slowness, measure a baseline first, then bisect.

The cause is a wrong decision (a type that allows the bad value, a wrong order, a wrong assumption), not the line that crashed.

## 4. Fix it: green

1. Turn the minimal case into the regression test, if it isn't one already, and see it red.
2. Fix where it first went wrong, with the least code that turns it green. Look for the same fault elsewhere and fix it too.
3. Run the first command again on the original case.
4. Refactor only now, on green, in its own commit.

When no test can hold the real pattern, say so: that is a finding about the design. When a linter, a type or a schema constraint can make the whole class impossible, add that instead of more tests.

## 5. Finish

Remove the debug logs and scratch files. Report symptom, cause, fix, and the test that went red and then green.

- **Redact secrets** (`<REDACTED>`) in every command, output and artifact you show.
- **A model gave the wrong answer** to the right input: there is no code fix. Follow **Code that calls a model** in the engineering defaults.
- **The bug is a ticket:** keep it current as `write-issue` says: `needs-input` while you wait on a person; `## Diagnosis`, then `ready`, when the fix is for later. Other bugs you find get their own issue.
