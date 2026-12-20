---
name: principle-write-production-react
description: "Builds production React: one owner per state, server data never copied, async flows as unions, self-contained regions. Use when writing, reviewing or planning React components, hooks or frontends."
---

# Write Production React

React has one model: **UI is a pure function of state, and each piece of state lives in exactly one place.** Almost every hard React bug is that model broken: a value with two owners that drift apart, an effect used to copy one state into another, an async answer that arrives after the user moved on, a screen assembled from flags that allow combinations nobody designed. The principles below are React's own, in the order you meet them while building a feature. Each names the failure it prevents, as seen in real agent-built apps (`references/failure-catalog.md`).

The general form of several principles lives in `principle-design-the-core` (sum types, parse at the edge, pure core); this skill is how they look in React.

## Before you write

1. **Read how the repo already works.** Its data layer (route loaders, a query cache, a store), its feedback components (loading, error, empty), its UI primitives, its folder layout. Extend what is there. A second data layer beside the first (a query cache in an app that loads through loaders) is two owners of the same data.
2. **Name each piece of state and its owner** (principle 2) before writing a component.
3. **List the region's states**: loading, empty, error, loaded, and any modes (editing, saving, streaming).
4. **Keep stated copy word for word.** Labels and messages the spec or issue gives stay exact; extra detail, such as an error's cause, goes in its own element.

## 1. Render is a pure function of state

A component computes JSX from props and state, and nothing else. Same input, same output; no writes during render.

- **Derive, don't store.** A value computable from props or state is computed during render, never kept in `useState` and never synced with an effect. Stored derived state is a second copy that goes stale.
- **One function per figure.** A count, total, label, parser or URL builder used in more than one place is one tested function in the domain layer. Two copies will disagree: the sidebar says 3, the header says 4.
- **Pure helpers stay out of components** so they test without rendering.

## 2. Every piece of state has exactly one owner

| Kind of state | Owner |
|---|---|
| Data from the server | The data layer: route loader, query cache or store. Components read it. |
| Shareable or reloadable: filter, tab, page, selection | The URL |
| A draft being edited | A form, detached from the server copy on purpose |
| Local UI: open, hover, input text | `useState` in the lowest component that needs it |
| Shared UI across distant components | The nearest common parent, or context or a small store if prop passing gets deep |

- **Lift state to the nearest common owner,** pass it down, and pass changes up through `onX` callbacks. Don't mirror a parent's value in a child.
- **One exclusive choice is one value.** Two URL params or two booleans that must not both be set will be.
- **Context is for values that change rarely** (theme, session, ports). Frequent updates through context re-render every consumer.

## 3. Server data is a cache you read, not state you hold

- **Read through the data layer, never copy.** `useState(data)` from a loader or query is a second owner that stays old after the next write, in another view or another tab.
- **After a write, refresh the owner,** so every view of that data updates at once: invalidate the query keys, revalidate the loaders, or update the store. Serialize writes to one resource so a double click or two fast changes can't interleave. Disable the control while saving.
- **A late answer never wins.** Key each request by what it is for (the entity id, the search text) and drop answers for anything no longer current: an `AbortSignal`, an ignore flag in effect cleanup, or a query key that does it for you. Switching quickly between items is the case to test.
- **Other tabs and sessions.** If the app is used in several tabs or by several people on the same record, decide how they learn of a change (BroadcastChannel, server events, polling) instead of discovering it as a bug.
- **No hand-rolled caches.** A module-level `Map` of responses has no invalidation; use the data layer.

Patterns with code: `references/state-and-data.md`.

## 4. Effects synchronize with things outside React

An effect connects a component to an external system: a subscription, a socket, a timer, the DOM, a non-React widget. It is not a data-flow tool.

| You want | Use instead of an effect |
|---|---|
| A value computed from state | Compute it in render |
| Reset state when an id changes | `key={id}` on the component |
| React to a user action | The event handler |
| Fetch data for a screen | The data layer (loader or query) |
| Notify a parent | Call its callback in the handler |

When an effect is right, it returns its cleanup, and an async effect ignores results that arrive after cleanup.

## 5. Make impossible states unrepresentable

- **A flow with modes is one discriminated union,** not a set of booleans: `{ status: "idle" } | { status: "loading" } | { status: "error"; cause } | { status: "done"; data }`. A send/stream/stop/retry cycle is `ready | submitted | streaming | stopped | failed`.
- **Render by switching on the union,** exhaustively (an `assertNever` default or the `switch-exhaustiveness-check` lint rule), so a new state breaks the build. Never pick what renders from an `&&` chain of two or more flags.
- **Transitions go through one reducer** (`useReducer` over the union) or one owner. Reach for a state-machine library only for nested or parallel states, timers, or several event sources.
- **An error carries its cause,** and the screen shows it beside the stated message. One generic message per source hides the cause.

## 6. Identity drives state

React keeps a component's state while it stays at the same position with the same key, and throws it away when either changes.

- **Reset per-entity state with `key={entity.id}`.** Opening another ticket must not keep the last one's draft, conversation or error.
- **Identify by id,** never by display name or array index. Two people can share a name; a list can reorder.
- **Don't define components inside components.** Each render makes a new type, so its state resets every time.

## 7. Compose components; each region owns its lifecycle

- **A component does one job.** Compose with `children` and slots instead of growing props; a component that keeps gaining props and branches to coordinate its children needs a typed model of that coordination. Production codebases keep a median component around 50–90 lines.
- **Logic lives in custom hooks,** markup in components. A hook named `useX` calls other hooks; a plain function doesn't take the `use` prefix.
- **Each region that loads on its own renders four states,** loading, empty, error with a retry that reloads that region's owner, and loaded, using the repo's feedback components.
- **Boundaries per region, not per component.** Wrap each region that loads or fails independently in a Suspense and an error boundary, reset by the entity id, so a failed panel doesn't take the page down. Never swallow an async error.
- **Shared look lives in the primitive.** Fix a style in `ui/*`, not at each call site. Use headless primitives (Radix, React Aria) for widgets that need focus and ARIA handling.

## 8. Parse at the edge

- **Generate types from the backend schema** (OpenAPI, GraphQL). A loosely typed field (`object`, a free string id) is fixed in the schema first, as a union or an enum.
- **The adapter maps every field by name** and parses polymorphic payloads into unions. No `a ?? b.otherId` fallbacks: a missing field is an error.
- **Components reach the backend through the data layer:** loaders, query hooks, or a port received from context. Never a raw `fetch` or an API client imported into a component.
- **When the app has a fake adapter beside the real one,** both run the same contract tests, including failure paths and the wiring a production build uses. Ports, adapters and their naming: `ports-and-adapters`.

## 9. Load only what the screen needs

- **Split by route** (`lazy` routes) and **lazy-load heavy optional libraries** (charts, maps, PDF, editors, markdown and syntax renderers) with `React.lazy` or dynamic `import()`, inside a Suspense boundary with a loading fallback.
- **With the React Compiler on,** don't add `useMemo`, `useCallback` or `memo` by default; without it, memoize only what a profile shows is slow.

## 10. Structure by feature; dependencies flow one way

- **Group code by feature:** `features/<name>/{api,components,hooks,utils}` beside shared `components/ui`, `hooks`, `lib`, `utils`, and `app/` for routes and providers.
- **Imports flow shared → features → app.** Features don't import each other; what two features need moves to shared. Enforce it with a lint rule.
- **Colocate** tests, styles and helpers with the component that uses them.

Trees, lint configs and examples from production codebases: `references/project-structure.md`, `references/reference-codebases.md`.

## 11. Test what the user sees, under a bad network

- **Query by role and visible text** (Testing Library), not test ids or internals.
- **Run against a fake backend** that can delay, fail and answer out of order (MSW or an in-memory port fake), and test the cases that break: the fast switch, the failed load and its retry, the empty list, every view after a write, the double click.
- **Unit-test pure functions** (derivations, mappers, parsers) with edge cases.
- **Layout and motion changes** get a check at the state and viewport where they apply, and a screenshot (`prove-change`).

What to test per feature, with examples: `references/testing.md`.

## Naming

PascalCase components; kebab-case or PascalCase files, whichever the repo uses. `useX` only for functions that call hooks. `handleX` for handlers, `onX` for callback props, named after the domain action (`onAssign`). `is/has/can` only for true booleans; a status is a union. One term per domain concept across code, copy and tests, from the glossary if there is one.

## When it bends

A prototype or a static page without server data needs none of the data rules. Server components (Next.js RSC) fetch on the server, which changes the owner in principle 2; the rest holds.

## References

| File | Read when |
|---|---|
| `references/state-and-data.md` | adding state, fetching, saving, or touching the API layer |
| `references/components.md` | designing a component, a region, a list, or lazy loading |
| `references/project-structure.md` | creating files or folders, or setting up a new React app |
| `references/testing.md` | writing tests for a React feature |
| `references/reference-codebases.md` | you want a real production example to copy |
| `references/failure-catalog.md` | reviewing React code, or a bug looks familiar |

**Terms:** pure render, derived state, single source of truth, lifting state up, server state vs client state, query invalidation, race condition, AbortController, synchronizing with effects, discriminated union, exhaustive switch, impossible states, reducer, state machine, component identity, key reset, composition, custom hook, Suspense boundary, error boundary, code splitting, feature folders, unidirectional imports, Testing Library, MSW.

**Sources:** the react.dev Learn track ("Thinking in React", "Choosing the State Structure", "Sharing State Between Components", "Preserving and Resetting State", "You Might Not Need an Effect"); Dan Abramov, "A Complete Guide to useEffect" (2019); Dominik Dorfmeister (TkDodo), "Practical React Query" (2020–); Richard Feldman, "Making Impossible States Impossible" (elm-conf, 2016); the Testing Library "Guiding Principles" and the MSW docs; bulletproof-react.
