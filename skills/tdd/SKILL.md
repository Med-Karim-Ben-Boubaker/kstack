---
name: tdd
description: "Reference for tests worth keeping: behaviour through public interfaces, FIRST, seams and the test pyramid, plus the red-green loop for bug fixes. Use when writing or reviewing any test, fixing a bug test-first, asked for TDD, or when tests are slow or flaky."
---

# Test-Driven Development

This skill is the reference for tests worth keeping, and the red → green loop for the work that earns it. The reference (what a good test is, FIRST, seams, the pyramid, the anti-patterns) binds every test, whenever it is written. **The loop** is for bug fixes and for work the user asks to build test-first; a feature is built one scenario at a time and tested once the scenario works (**Testing a scenario**).

When exploring the codebase, read `GLOSSARY.md` (if it exists) so test names and interface vocabulary match the project's domain language, and respect ADRs in the area you're touching.

## What a good test is

Tests verify behavior through public interfaces, not implementation details. Code can change entirely; tests shouldn't. A good test reads like a specification: "user can checkout with valid cart" tells you exactly what capability exists, and it survives refactors because it doesn't care about internal structure.

**The two-edit check** (Khorikov's *resistance to refactoring*). Imagine two edits. Break the behaviour (a wrong value, a skipped or doubled effect): the test must fail. Change only the internals and keep every observable result: the test must pass. Keep a test that does both; rewrite or delete the rest. Derive the expected value from the requirement, never from the code under test, and assert the error type callers branch on, not its message.

See [tests.md](tests.md) for examples and [mocking.md](mocking.md) for mocking guidelines.

## FIRST

Every test is **FIRST**. A slow or flaky test taxes every cycle that runs it, so a test that breaks a letter is a defect in the test: fix it in the same cycle, before the next test.

| Letter | The test | It holds when |
|---|---|---|
| **Fast** | Runs in memory: no sleep, real clock, network, database, subprocess, server, browser or model, and the smallest input that shows the behaviour | The runner's own timing shows it under 100 ms, setup included |
| **Isolated** | Arranges its own state, acts once, asserts one logical outcome; no other test's state or output reaches it | It passes alone and in its module's run, in any order |
| **Repeatable** | Fixes everything that varies: the clock, the random seed, the timezone, every remote answer | Every run, on any machine and offline, gives the same result |
| **Self-validating** | Decides pass or fail itself, against an expected value from outside the code | It goes red when the behaviour breaks, with no person reading its output |
| **Timely** | Is written while its behaviour is in front of you: just before a bug's fix, right after a feature's scenario works | You saw it red: before the fix, or by breaking the behaviour on purpose and restoring it |

Some lists read the T as **Thorough**: at each agreed seam, cover what can really happen there, never every branch. A feature's cases are the rows of its ticket's scenarios table (`write-issue`'s SCENARIOS.md), each at the level its row names. Where there is no table, pick the cases in two passes:

1. **Functional cases**: the input the seam expects and the output it should give, the user flow. Split the input space with **equivalence partitioning**; reach for a **decision table** when conditions combine, **state transition testing** for anything with states, and **pairwise testing** when combinations explode.
2. **Robustness cases**: the input it could get anyway, and the faults around it: the **boundary values** of each limit, illegal input (wrong type, missing field, empty, too large), each dependency refusing or hanging, and **error guessing** from the bugs this code has had. Each asserts the outcome the spec states for it.

Which limits, faults and costs a change has, and the tests each one needs, come from `principle-test-what-breaks`; load it whenever the code takes outside data or calls an external service. Full-size inputs and load run apart from the loop.

A test that needs the real thing (a database, the network, a browser) is an integration or e2e test (see **Test pyramid**): mark it the way the repo's `### Checks` says, so quick runs can leave it out, and keep the logic it covers testable below the I/O. [first.md](first.md) lists the usual ways a test breaks each letter, and the fix for each.

## Seams: where tests go

Tests go at a module's external **seam** (`codebase-design`): its public interface, where you observe behaviour without reaching inside. Never against internals.

**Test only at agreed seams.** Before writing any test, write down the seams under test. Take them from the spec or the ticket, or from the test policy the repo defines (`### Checks` in `AGENTS.md` or `CLAUDE.md`, and `CODING_STANDARDS.md`); ask the user only when none of these names them. You can't test everything, so agreeing the seams up front is how testing effort lands on the critical paths and complex logic instead of every edge case.

When you do ask: "What's the public interface, and which seams should we test?" Give each proposed seam a one-line note on what it catches and what it misses.

**Code tests never call a model**, the network or a GPU: use fakes, fixtures and recorded answers (`principle-let-models-judge`).

When the shape of that interface is itself in question (how deep the module is, where the seam belongs, what the interface should expose), call the Skill tool with "codebase-design" for the vocabulary. It is the shared source of the module, interface, depth, seam, adapter, leverage and locality terms, and it is a reference to consult, not a session to run.

## Test pyramid

Many small tests at the base, fewer as scope grows: the **test pyramid** (Cohn). A **deep module** keeps the base wide, since most of its behaviour is reachable at its small interface, in memory.

| Size | Uses |
|---|---|
| Unit | One process, memory only |
| Integration | This machine: a real database in a container, the file system, a local server |
| E2E | Real services, a browser, the deployed app |

When each size runs: `principle-take-small-verified-steps`, **Which checks to run**.

- **The shape follows where the logic lives.** In a domain model the rules sit in memory, so the base is wide. In a transaction script the logic is the database calls, so integration and e2e tests are the smallest size that reaches it; active record sits between (`principle-let-the-domain-drive-design`, step 5).
- Test each behaviour once, at the smallest size that reaches it. The same check repeated at every size is the **cupcake**; mostly large tests where the logic could be reached in memory is the **ice cream cone** (a transaction script is the exception above).
- A larger test proves the **wiring**, not the features: the **walking skeleton** comes first, then unit tests fill it in (`principle-take-small-verified-steps`).
- Before adding a larger test, say what it is for, and move it down a size when a smaller one reaches the same behaviour. An API tested as a product (the status code of each failure, auth, the error text) is a **service test**: unit size when its seam runs in memory, integration size otherwise.

## Anti-patterns

- **Implementation-coupled**: mocks internal collaborators, tests private methods, or verifies through a side channel (querying the database instead of using the interface). The tell: the test breaks when you refactor but behavior hasn't changed.
- **Tautological**: the assertion recomputes the expected value the way the code does (`expect(add(a, b)).toBe(a + b)`, a snapshot derived by hand the same way, a constant asserted equal to itself), so it passes by construction and can never disagree with the code. Expected values must come from an independent source of truth: a known-good literal, a worked example, the spec.
- **Horizontal slicing**: writing all tests first, then all implementation. Bulk tests verify _imagined_ behavior: you test the _shape_ of things rather than user-facing behavior, the tests go insensitive to real changes, and you commit to test structure before understanding the implementation. Work in **vertical slices** instead: one behaviour and its test, then the next, each a **tracer bullet** that responds to what the last one taught you. A scenarios table is not horizontal slicing: it lists behaviours, and no test exists until its behaviour or its bug is in front of you.
- **Restated implementation**: a test of wiring, config or glue that has no logic of its own, written to show that testing happened. It gives no confidence and breaks on every refactor. Prefer no test over this one: the larger test that runs through the wiring covers it.

## Testing a scenario

For a feature: build the scenario until it works, then write its test in the same context, at the level its row names, and see it red once (**Timely**). One scenario, one test, one commit.

## The loop

For a bug fix, and for work the user asks to build test-first.

- **Red before green.** Write the failing test first, then only enough code to pass it. Don't anticipate future tests or add speculative features.
- **One slice at a time.** One seam, one test, one minimal implementation per cycle.
- **Run the narrowest test, and read its time.** Each cycle runs the one test you are working on; when the command takes more than a few seconds, find out why before the next cycle ([first.md](first.md)). What runs after the loop is under **Which checks to run** in `principle-take-small-verified-steps`.
- **Refactoring stays outside the loop.** A preparatory refactor comes before it, in its own commit; cleanup comes after it, from the `review-code` findings. This is the *refactor* of red-green-refactor, moved out of the cycle so refactoring commits and behaviour commits stay separate (`principle-take-small-verified-steps`).

**Sources:** Kent Beck, *Test-Driven Development: By Example* (2002); Gerard Meszaros, *xUnit Test Patterns* (2007) for test doubles; Vladimir Khorikov, *Unit Testing Principles, Practices, and Patterns* (2020) for resistance to refactoring; Michael Feathers, *Working Effectively with Legacy Code* (2004) for seams; Steve Freeman and Nat Pryce, *Growing Object-Oriented Software, Guided by Tests* (2009); Mike Cohn, *Succeeding with Agile* (2009) for the test pyramid; FIRST from Tim Ottinger and Brett Schuchert (2008), explained in Ottinger and Jeff Langr, "Unit Tests Are FIRST" (*PragPub*, 2012). The ice-cream cone is Alister Scott's (2012), the cupcake Fabio Pereira's (2014).
