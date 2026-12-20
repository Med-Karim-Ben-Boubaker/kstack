---
name: principle-test-what-breaks
description: "Tests what breaks, not only the user flow: limits and failure modes in the spec, limit, cost and fault tests beside functional ones, hostile input against finished work, checks on a trigger, escaped defects turned into tests. Use when choosing test cases, testing code that takes outside data, or after a bug escaped."
---

# Test What Breaks

**Functional testing** follows the user flow: the expected input and the output it should give. Most failures in real runs come from elsewhere: an input nobody expected, a limit nobody named, a dependency that refused or hung. So every stage of the work asks one question, **what breaks?**: the spec names it, the build tests it, a break pass attacks it, the pipeline keeps checking it, and each defect that escapes teaches it.

A limit or a fault found by a real run costs a failed run, a diagnosis and a rerun. Named in the spec, it costs one fast test (**shift left**; **defect prevention** over defect detection).

## Spec: name what breaks

Written into the spec's **Limits and Failure Modes** (`write-spec`), before any code. `map-scenarios` is the step that finds them: it measures the worst real input and each fixed number, and maps the domain cases with the user.

- **Operating envelope.** For each stage: the input size range, each external cap (bytes, tokens, pixels, rate), each resource cap (memory, open files, connections), and each time cap (lease TTL, timeout, budget) against the longest step inside it. Size concurrency with **Little's law**: in flight = arrival rate × latency.
- **Worst real inputs.** Pull the largest, strangest and most broken samples from the real source before building: the biggest file, the oddest format, the category with **data skew**.
- **A stated outcome for every bad input**: refuse it at the edge, scale it to fit, **quarantine** it with its reason, or keep the rest and mark the gap. Chosen here, never discovered in a run. An outcome that lets the run continue is the user's choice, written in the spec; where the spec states none, the run stops with the error (`principle-fix-root-causes`).
- **A failure mode per dependency.** It refuses (413, 429, 5xx), hangs, answers garbage, or slows down: say what the system does for each.
- **Timing risks** (race conditions, **lost update**, **replication lag**) are answered by the design, since they rarely fail a test run.
- **Abuser stories** from a short **threat model** (**STRIDE**) when the change takes input from outside or touches auth, money or secrets: "As an attacker, I cannot…".
- **Quality targets come from data**: performance and size goals from production, usage or the source, never guessed.

## Build: test the limits, costs and faults

While building: the failure, edge and resilience rows of the ticket's scenarios table test each bad input and fault at its stated outcome (`tdd` says how to write each test). The table is the list of what gets tested; these say how a row about the envelope is built.

- **Each limit is a named constant**, checked at the edge before the call, so a **boundary value analysis** test reaches it: just inside, at, and just over.
- **Assert costs, not only results** (**resource budget test**): count calls, bytes held and open handles through a fake at the system's edge, and assert the count stays constant or linear as N grows. Never time a unit test.
- **Each named fault runs through a fake**: the fake dependency refuses, hangs or answers garbage; a **fake clock** makes a step that outlasts its lease take a millisecond. A timing risk is proven by forcing the interleaving through the seam, never with a sleep.

## Break: attack the finished work

The `break-change` pass, on finished work that earns it (`implement`, **Hardening by signal**). It hunts for what the spec did not name.

- **Hostile mindset** (**fault-based testing**, **error guessing**): assume it breaks and find where, from the [fault checklist](fault-checklist.md), the envelope and this code's past bugs. Attack only agreed seams, with input or faults they can really meet.
- **Worst-case fixture corpus** first: the worst real inputs the spec named. For a real input too large to keep, test the rule it trips with a synthetic input built at the boundary. Add **property-based testing** (Hypothesis, fast-check) or **fuzzing** when the input space is too wide to pick cases by hand: a parser, a format with many optional parts.
- **Fault injection** at each seam with a dependency behind it, using the faults that dependency can really produce: refusal, hang, garbage, a worker killed mid-step, a step that outlasts its lease, a full disk. What a rerun must then do is in `principle-design-for-operations` (crash-only).
- **Real integrations**, when the change touches that edge: a real database or broker in a throwaway container (Testcontainers) as a marked integration test, **consumer-driven contract tests** when two services you own exchange data (between services; the per-port contract suite every port already has is `ports-and-adapters` rule 4, not part of this pass), and assertions on the content returned as well as the status code.
- **Check the data itself**, when the change reads or writes a dataset, with **data quality checks** on the input and the output: row count in range, **completeness**, **uniqueness**, **validity** (Great Expectations, Deequ, pandera).
- **Every break becomes a failing test first**, then a fix where it first went wrong (`principle-fix-root-causes`).
- **Rehearse at full size** before the first real run of a new stage, and before a release that changes its envelope: a **scale test** on a production-like machine and production-like data (anonymised real data, or synthetic data that keeps its distributions, from a generator such as Synthetic Data Vault), writing to the sandbox, then the first real run on a small slice while you watch its logs. **Load, soak and stress tests** run apart from the loop, repeated and in isolation, with third-party APIs stubbed.

## Loops: every check runs on a trigger

The pipeline's triggers, which `set-up-repo` writes under `### Checks` and CI runs. What you run while working stays in `principle-take-small-verified-steps`.

- **No check runs only by hand.** Unit and integration tests on each pipeline run; e2e before a merge request into the default branch is ready (`tdd`'s pyramid); scale and soak tests nightly or before a release, read the next morning; a **smoke test** after each deploy.
- **Every change headed for the default branch triggers the loop**: code, config, infrastructure and test code. A child ticket merging into a feature branch runs only the tests of what it changed; the loop runs when the feature branch merges into the default branch (`principle-take-small-verified-steps`).
- **Red means stop.** Fix it or revert it within minutes; a failing test is fixed, never skipped or commented out; nothing lands on a red pipeline.
- **Each loop has a time budget.** When one slows, move tests down the pyramid and delete duplicates.

## Learn: every escaped defect becomes a test

- **An escaped defect** (a bug a real run, a user or a manual check found) gets a root cause, a test for its whole class, and the stage above that should have caught it (`diagnose-bug`).
- **Count escaped defects by category** (limit, bad input, dependency fault, timing, config, logic). The largest category names the stage to strengthen (`run-retro`).
- **Measure coverage per area, never as one total**: 80% overall can hide a module at 0%. **Mutation testing** shows whether the tests catch a change. A metric made into a target gets gamed.

## What the change earns

Apply the parts of this skill the change shows a signal for. A technique with no signal behind it is unrequested work (`principle-keep-it-simple`).

| The change | Earns |
|---|---|
| Takes data from outside (a file, a form, an API, a model) | A stated outcome for each kind of bad input, and a robustness case at each one |
| Has a cap (bytes, tokens, rows, time, memory) | A named constant and a boundary test |
| Calls an external service or a database | A fault test through a fake for each failure mode the spec names |
| Makes a remote call, opens a file or allocates per input item | A cost test counting it through a fake |
| Runs unattended, on a schedule or with several workers | The rerun, concurrency and lease items of the fault checklist |
| Touches auth, money, secrets or personal data | Abuser stories |
| Has a state machine, a lease or concurrent writers whose interleavings no test can force | A **model** of that part alone (TLA+, Alloy, or Lean through an agent), checked for counterexamples; each counterexample is reproduced as a failing test before its fix. A person reads the properties the model checks: a weak property passes while the behaviour is wrong |
| Parses or transforms a wide input space (a parser, a format, a round trip) | A property-based test with a fixed seed |
| Is a new stage, or changes a stage's envelope, at production size | A full-size rehearsal |

A change that shows none of these (a pure function, a rename, a one-off script run once by hand and watched) needs the functional tests only.

## Example

A CSV import gains a row cap.

```
Spec:  Files up to 50,000 rows. A longer file is refused, naming its row count and the cap.
Build: MAX_ROWS = 50_000, checked before parsing. Tests at 49,999, 50,000 and 50,001 generated rows.
       A fake store counts writes: one per batch, the same for 100 rows and 10,000.
Break: a truncated file, a wrong encoding, the store refusing halfway. The last one broke:
       it left partial rows, so it became a red test and then a fix.
```

**Terms:** functional testing, data testing, shift left, operating envelope, boundary value analysis, fault-based testing, error guessing, property-based testing, fuzzing, model checking, fault injection, chaos engineering, consumer-driven contract test, data quality checks, scale test, soak test, smoke test, escaped defect, mutation testing.

**Sources:** Gayathri Mohan, *Full Stack Testing* (O'Reilly, 2022), the skill's frame; Glenford Myers, *The Art of Software Testing* (1979) for boundary values and error guessing; Barton Miller, Lars Fredriksen and Bryan So, "An Empirical Study of the Reliability of UNIX Utilities" (1990) for fuzzing; Koen Claessen and John Hughes, "QuickCheck" (2000) for property-based testing; Ali Basiri et al., "Chaos Engineering" (*IEEE Software*, 2016); Martin Kleppmann, *Designing Data-Intensive Applications* (2017) for the timing faults; Richard DeMillo, Richard Lipton and Frederick Sayward (1978) for mutation testing.
