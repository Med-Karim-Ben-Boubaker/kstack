---
name: principle-take-small-verified-steps
description: "Advances work in small steps, each proven on the real artifact with the narrowest check that can go red; runs the full suite once before merging to the default branch; backs every number with a measurement. Use when planning or doing multi-step work, choosing tests, benchmarking, and before declaring a task done."
---

# Small Verified Steps

The chance of a defect grows with the size of a change, and you know a behaviour only as far as you have checked it. So work in **baby steps**, each the smallest move visibly toward the goal and each ending in a state you can check: **orient, step, learn**, and repeat. Check each step with the narrowest test that can catch what you just changed: a full run proves nothing a targeted one didn't, and costs minutes every time.

- **Slice vertically.** Each step is a **tracer bullet**: a thin path through every layer, growing from a **walking skeleton**. A working system grows from a simpler working system (**Gall's law**).
- **Prove it on the real artifact.** Run the feature the way a person would, as the repo's run recipe says (`### Run`), writing only to its sandbox; read the actual value, open the actual screenshot or output. "It compiles", a passing mock and a subagent's "done" are claims, not proof. When a check fails, or passes too easily, suspect how you observed before you suspect the system: a stale build, a cached page, the wrong process, a log from the last run.
- **A check counts only if it can go red.** Break the behaviour on purpose and watch the check fail before you trust it passing. Test through the public interface so refactors keep it green (`tdd`).
- **Build the lever.** When the work is more than a couple of obvious edits, build the tool that does or proves it: a script, codemod, generator or rerunnable check. Do the first unit by hand, then make the tool redo it and compare. The tool goes in the diff so a reviewer can rerun it; no tool in the diff means the work was done by hand. Build the smallest script, never a framework.
- **Make the change easy, then make the easy change** (**preparatory refactoring**). Refactoring commits and behaviour commits stay separate.
- **Order commits so they prove the work:** the failing test, then the fix; the removal, then the reshape; the baseline, then the change. **Scaffold first**: what every later step needs (CI, the test harness, shared types) lands before the features.
- **Stop at red.** When a step fails, fix it before building the next one on top.

## Which checks to run

| When | Run |
|---|---|
| Each scenario built, or each red → green cycle of a bug fix | The one test you are working on |
| A slice that touches an I/O edge (a database, the file system, a local server) is done | That edge's integration tests |
| The work is done and synced with its target branch | The tests for the code it touched (its file, module or package), in random order where the runner supports it, plus typecheck and lint on changed files, once. After a later sync or fix, rerun only the tests that change touched |
| Before a merge request into the default branch is marked ready | The checks its pipeline runs (the full suite, lint, typecheck), never evals, once, locally, and the e2e tests where the repo has them (`tdd`'s pyramid); mark it ready only when they pass |
| A merge into a feature branch | Nothing more: no full suite, no e2e, no pipeline |
| A prompt, model, model setting or tool changed and the user wants it measured | That component's evals, smallest case set first (`principle-let-models-judge`) |

- A passing targeted run on unchanged code needs no second, wider run "to make sure".
- Code tests never call a model (`principle-let-models-judge`).
- A slow test is a defect: fix it as the FIRST section of `tdd` says. Report a slow suite with its time and its ten slowest tests, and mark the tests that need real I/O so targeted runs can skip them.

## Numbers

Optimise only what a measurement shows matters. Work in this order: fix the bug, build the missing tool, measure, then optimise. No tuning loops on a harness that still has the bug.

- **Write the decision before you run.** Name the result that would change it, and the **noise floor**: the spread between repeated runs. When the spread is larger than the effect there is no measurable difference; say so instead of picking a winner.
- **Estimate first.** A **back-of-the-envelope** figure from known costs tells you what the result should be. A measurement far from the estimate is measuring something else.
- **Find the bottleneck.** Profile (CPU profiler, **flame graph**, query plan, the **USE method**) and name the one resource or code path that limits the result. By **Amdahl's law**, speeding up a part helps only by that part's share.
- **Rule out impostors:** errors counted as fast answers, cached or skipped work, work that never ran inside the timed region (an unawaited promise, an unread generator), a debug build, one side tuned and the other on defaults, the load generator as the bottleneck. Run each side at least 5 times, alternating, and report the median and range.
- **Keep the evidence with the number:** what ran, how many runs, the spread when it decides the question, and the source of every figure.

## Reporting done

State what was run and what was observed. Quote output as the command printed it, and the test runner's own summary line: a run of zero tests, or with skips you can't explain, proves nothing.

```
Done: CSV export skips empty rows.
Proof: test_export_skips_empty_rows failed before the fix (3 rows != 2) and passes after;
`app export --in sample.csv` writes 2 rows. Touched tests: 14 passed in 0.8s.
```

## When it bends

A **spike** exists to learn, not to ship: use the `prototype` skill and throw the code away.

**Terms:** baby steps, spike, vertical slice, tracer bullet, walking skeleton, Gall's law, red-green-refactor, FIRST tests, mutation testing, test impact analysis, preparatory refactoring, atomic commits, premature optimisation, critical path, back-of-the-envelope estimation, noise floor, profiling, bottleneck, Amdahl's law, percentiles, tail latency.

**Sources:** Kent Beck, *Test-Driven Development: By Example* (2002); Andrew Hunt and David Thomas, *The Pragmatic Programmer* (1999; 2nd ed. 2019) for tracer bullets; Alistair Cockburn, *Crystal Clear* (2004) for the walking skeleton; John Gall, *Systemantics* (1975) for what is now called Gall's law; Donald Knuth, "Structured Programming with go to Statements" (1974) for premature optimisation; Gene Amdahl (1967); Brendan Gregg, "Thinking Methodically about Performance" (*ACM Queue*, 2012) for the USE method; Jeffrey Dean and Luiz André Barroso, "The Tail at Scale" (*CACM*, 2013).
