---
name: map-scenarios
description: "Maps what a feature, module or function must survive before code: measures worst real inputs, step times and fixed numbers; walks domain cases and personas with the user. Use before a spec or scenarios table, or when asked for scenarios, edge cases or failure modes."
---

Map what one unit must survive while it is still a design, the way a scenario QA engineer would: from the real data and the real numbers, not from imagination. `break-change` attacks code that exists; this skill names the scenarios so the code is built for them. The map feeds the spec's **Limits and Failure Modes** (`write-spec`) and the feature's scenarios table (`write-issue`, [SCENARIOS.md](../write-issue/SCENARIOS.md)).

Two kinds of scenario escape a design written from the brief alone, and this skill exists for them:

- **Measured** ones: the worst real input meets a cap in a component downstream (an A0 plan page past the model's pixel cap, full-size bitmaps that run the OCR service out of memory), or a fixed number is shorter than the step it guards (a 5-minute stale window around a planning phase that runs longer). Only a measurement shows them.
- **Domain** ones: a category value the design forgot (a Satzung that is not a Bebauungsplan), a persona who would act differently, an out-of-scope request. Only the domain owner knows them.

## 1. Name the unit

One map per unit: a function, a module, a service, a pipeline stage, or a product journey. Write one line: what it takes, what it returns or changes, who calls it. A journey also names its persona and what they are trying to get done, as they would really do it.

## 2. Measure the envelope

Fill this inventory from the code, the config, the provider docs and the real data, and measure what can be measured. Run measurements in a sandbox (a scratch folder, a copy of the data, a dev service), never against shared state.

| Item | What to record |
|---|---|
| **Inputs** | Each input's real range: smallest, typical, and the **worst real sample**, the largest and strangest the source actually holds, with where it lives |
| **Category values** | Every value each categorical input really takes (document kinds, layer types, statuses, legal cases), listed from the data or the code that produces it |
| **Components** | Every component the input reaches, the callee's side included, with its caps: bytes, pixels, tokens, memory, rate, time |
| **Fixed numbers** | Every timeout, lease, stale window, TTL, retry count, batch size and concurrency, with its `file:line` and the step it guards |
| **Concurrency** | Each task group, pool, async generator or lock, and what else runs beside it |
| **State** | What outlives one call, who else writes it, what runs it again |

Then measure: push the worst real sample through each component and record time, memory and size against each cap; time the longest step under each fixed number, including the phases around the obvious loop (planning, start-up, retries). An item you could not measure or cite is an **open question**, never a claim. **Done when** every input has a measured worst sample and every fixed number has a `file:line` and a measured step, or an open question in their place.

## 3. Derive the scenarios

Walk the inventory, one technique per item. Use the [fault checklist](../principle-test-what-breaks/fault-checklist.md) for **error guessing** on the data systems the unit touches.

- **Inputs**: **equivalence classes**, one row per class that behaves differently, then **boundary value analysis** at each cap: just inside, at, just over. Then the broken ones: empty, truncated, wrong type, valid but absurd.
- **Category values**: a **decision table**, every real value against each decision it can change.
- **Components**: the worst sample against each cap, and each dependency that refuses, hangs, slows, answers garbage or answers twice.
- **Fixed numbers**: each number against its measured step. A number shorter than its step is a row: name what fires when it expires.
- **Concurrency**: one child fails, is cancelled or never returns: what happens to its siblings and to the caller.
- **State**: stopped halfway then rerun; the same request twice; two actors on one item.

For each failure, trace the **cascade**: write its effect at the caller, then at the caller's caller, until a layer contains it. A fault that fails a whole run, holds a lease, trips a timeout elsewhere or floods a retry ranks high.

## 4. Map the examples with the user

The user owns the domain, so the domain rows are theirs to confirm. Run **Example Mapping** in rounds, in `grilling`'s format (the native question dialog, at most three questions per dialog, each with a recommended answer):

- **Rules** the behaviour follows, each confirmed through a concrete **example** and its outcome: "A Flächennutzungsplan at the address. I recommend: the workflow continues and shows it as a hint. Yes?"
- The **decision table** of step 3, shown as a matrix when it has two axes (with agent / without agent × statute only / zonal plan that changes the statute).
- **Personas**: how this user really acts, what they try that is out of scope, what must be declined.

An example whose outcome nobody can state yet is a **question**, never a row. When `grilling` is running, these are its behaviour rounds.

## 5. Cut and hand off

Rank by blast radius first (the user, other services, the whole run, one item), then by likelihood from what you measured. Merge rows that fail for the same reason. Keep the rows of one ticket's slice to what a person reads in a minute, about fifteen: the rest of the envelope goes into the spec's **Limits and Failure Modes** as numbers and stated outcomes, not as rows.

A scenario only running code can show (an interleaving, a library's cancellation semantics) becomes a named attack for `break-change`, or a question for `prototype` when the design depends on it.

## Output

- **Envelope**: the inventory with its measurements and citations, for the spec's **Limits and Failure Modes**.
- **Scenarios table** in [SCENARIOS.md](../write-issue/SCENARIOS.md)'s format, each row a declarative Given / When / Then with its kind and level.
- **Open questions**, each with its recommended answer, and the **attacks** handed to `break-change`.

Done when every inventory item has a scenario, a stated outcome or an open question, and the user has answered or parked each domain question.
