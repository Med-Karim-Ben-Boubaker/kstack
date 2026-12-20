---
name: principle-design-the-core
description: "Encodes rules in the shape of the data and keeps them in a pure core: sum types, state machines, tables, value objects, parsing at the edge, I/O in thin adapters. Use when choosing types, schemas or data structures, or placing new logic."
---

# Design the Core

Get the data right and the code follows (**data dominates**), and keep the rules away from I/O. Three known ideas make one design: **make illegal states unrepresentable**, **parse, don't validate**, and **functional core, imperative shell**. The architecture that gives the shell its shape is `ports-and-adapters`; how much of this a module deserves is `principle-let-the-domain-drive-design`.

For module depth and seam vocabulary, see `codebase-design`; for the pattern a shape has earned, see `design-patterns`.

## Rules live in the shape of the data

Encode each rule once, in the data, so the compiler or the structure enforces it instead of `if`s scattered across files.

- **Sum types over flag bags.** Model variants as discriminated unions or enums with payloads, not optional fields whose valid combinations live in a comment. `{ done: boolean; doneAt?: Date }` becomes `{ kind: "open" } | { kind: "done"; at: Date }`. Match **exhaustively**, so a new variant breaks the build everywhere it must be handled.
- **State machines over scattered booleans** for anything with a lifecycle: states, events and a transition table.
- **Tables over branches.** When logic is a mapping, write it as data: a lookup table, a registry, a config row. Tests become tables too.
- **Value objects for meaningful primitives.** `UserId`, `Money`, `Email` get their own type, validated once at creation (**Primitive Obsession** cured).
- **One owner per invariant.** One module guards each consistency rule, and every change goes through it. In a domain model that module is the **aggregate** (`principle-let-the-domain-drive-design`).
- **Define errors out of existence.** Shape the API so the error cannot arise or is handled in one place: total functions, sensible no-ops, low-level exceptions masked inside the module.
- **Derive from the source of truth.** Generate types from the schema (OpenAPI, protobuf, migrations) instead of copying them by hand.
- **Strengthen only where partiality appears.** A runtime assertion or "can't happen" throw marks a type that is too weak. Tighten that one; leave the rest plain.

## Rules live in a pure core

- **Pure core.** Business logic is pure functions over domain types: data in, decision out. The clock, randomness, I/O and config arrive as arguments, so the core tests without mocks.
- **Thin edges.** Adapters translate between the outside world and core types, and stay too simple to need much testing (**Humble Object**). A **use case** (also called service layer or application layer) orchestrates one operation: load, call the core, save (`ports-and-adapters`).
- **Parse once, where input enters.** Turn every external input (HTTP body, CLI arguments, environment, files, database rows, model output) into a domain type that proves the check happened, then trust it inside. Handle and translate errors at the edge.
- **Domain types cross the surface.** ORM rows, HTTP payloads and SDK types stay inside their adapter.
- **Dependencies arrive as arguments.** **Dependency injection** is passing arguments; a container is optional. Where an interface earns its place, and how ports, fakes and contract tests work, is `ports-and-adapters`.

## Example

```python
# Core: pure, rules held in data, tested with plain values
LIMITS = {"free": 10, "pro": 100, "team": 1000}   # a new plan is a new row

def quota(plan: Plan, used: int) -> Quota:
    return Quota(left=LIMITS[plan] - used)

# Edge: thin, does the I/O
def handle(request, db):
    account = Account.parse(request.json)          # parse once, here
    return quota(account.plan, db.usage(account.id)).to_json()
```

## When it bends

How much structure a module deserves, and when a script or CRUD endpoint stays in one file: `principle-let-the-domain-drive-design`, step 5.

**Terms:** algebraic data types, sum types, discriminated unions, exhaustive pattern matching, finite state machine, table-driven design, value object, newtype, Primitive Obsession, parse don't validate, aggregate, invariant, total function, define errors out of existence, Dependency Rule, Dependency Inversion Principle, functional core / imperative shell (Bernhardt, 2012), Humble Object (Meszaros, 2007), service layer. Sources: Rob Pike, *Notes on Programming in C* (1989) for data dominates; Yaron Minsky, "Effective ML" (2010 talk) and "Effective ML Revisited" (2011) for illegal states; Alexis King, "Parse, don't validate" (2019); John Ousterhout, *A Philosophy of Software Design* (2018) for defining errors out of existence; Scott Wlaschin, *Domain Modeling Made Functional* (2018) for a worked example.
