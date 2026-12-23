---
name: ports-and-adapters
description: "Hexagonal Architecture (Ports and Adapters) so parts are built independently: consumer-owned ports, a fake and a contract test suite per port, a composition root, the layout and build order. Use when designing or reviewing an app's structure, or adding a data source, API, database, LLM client or fake backend."
---

# Ports and Adapters

## Overview

The goal is **independent development**: each part is built against a port and a fake, and the parts fit when they meet. A repo that has its own structure (the **Architecture** section of its `AGENTS.md`) wins over the layout here.

## When to Use

- Designing or reviewing how an app is structured
- Adding a data source, database, external API, LLM client or fake backend
- Splitting work so that people or agents build parts independently

**When NOT to use:** Shaping a public or REST interface (`api-and-interface-design`), or a script or CRUD part that has no outside system to fake.

```
driving actor → driving adapter → [use cases → domain core]  → driven port → driven adapter → driven actor
 user, UI,       HTTP route, CLI,    the application             what it needs,  Postgres, LLM    database,
 AI client       MCP tool, test                                  in its words    client, fake     service, model
```

Three places for everything: **meaning** (what the app knows and decides) goes in the application, **a way in** in a driving adapter, **a way out** in a driven adapter behind a port.

## Rules

1. **The consumer owns the port** and names it by its need, in the domain's words: `CaseStore`, never `SqlPort`. No ORM row, HTTP payload or SDK type crosses it.
2. **A port is a contract:** what each method guarantees, which errors it raises, what it refuses. Commands change state; queries change nothing.
3. **A port exists only where a real adapter and a fake both do.** Logic you can test in memory needs none.
4. **One fake per port and one contract suite** that the fake and every real adapter pass. The suite is what "complies" means.
5. **A port holds only what every real adapter can deliver:** no `supports_x()` flags. When a source lacks data for some records, the return type says so (`recorded` or `notRecorded`); an empty list would claim "none".
6. **Only adapters know a technology,** and adapters decide nothing: a rule in an adapter is missing from its fake.
7. **A driving adapter** parses, checks who is asking, calls one use case and formats the answer. HTTP, MCP, CLI and tests call the same use cases.
8. **One composition root** reads the settings, picks an adapter per port and hands it in. Nothing else imports an adapter.
9. **Each side of a network is its own hexagon.** A frontend has its own ports, an `http` adapter and a `fake` one, with types generated from the backend's OpenAPI document. It never calls a data source.

How much of this a part deserves follows the business: a full hexagon where it competes, a plain script or CRUD module elsewhere.

## Layout, when the repo has none

```
src/<app>/
  domain/              rules and types, no I/O
  application/         ports.py, use_cases/
  adapters/driving/    http/, mcp/, cli
  adapters/driven/     <technology>/, fake/
  main.py              composition root
tests/contracts/       one suite per port

frontend/src/          ports/, adapters/{http,fake}/, app/, main.tsx
```

Name an adapter by where its data comes from: `PostgresCaseStore`, `FakeCaseStore`, and `MissingCaseStore` for one not built yet, whose calls all raise `Unavailable`. Code for each part, in Python and TypeScript: [references/layouts.md](references/layouts.md).

## Build order

Port, contract suite, fake, use case, real adapter, driving adapter, then the frontend's port, fake and `http` adapter. Once the fake exists, different people can take the rest. Changing a port changes the contract: the port, suite and fake move in one commit.

**The walls belong in a linter,** not in review: which layer may import which, and which libraries stay in `adapters/` (`set-up-repo`, **Lint rules**).

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll import the SDK here, just once" | The rule that only adapters know a technology breaks on its first exception, and the test now needs the real service. |
| "We'll write the contract suite later" | Until then the fake and the real adapter drift apart, and tests pass against behaviour that doesn't exist. |
| "This port could be useful one day" | A port with one implementation and no fake is a detour for the reader. |

## Red Flags

- A port named after a technology
- A business rule inside an adapter or a route
- A second fake for the same port
- A use case that catches an SDK's exception

## Verification

- [ ] Each port has a real adapter, one fake and one contract suite both pass
- [ ] A library for an outside system is imported only in adapters
- [ ] One place wires the adapters
- [ ] The import rules are checked by a linter
