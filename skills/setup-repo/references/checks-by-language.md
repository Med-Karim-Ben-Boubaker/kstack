# Checks by Language

A starting point, not a shopping list. A tool the repo already uses for a purpose wins over the one named here. For a language or framework that is not listed, look up what its official documentation recommends today.

| Purpose | Python | TypeScript, JavaScript | Go | Rust |
|---|---|---|---|---|
| Format and lint | Ruff | Biome; ESLint where the framework ships its own rules | gofmt, golangci-lint | rustfmt, Clippy |
| Types | Pyright | `tsc --noEmit` with `strict` | compiler | compiler |
| Tests | pytest | Vitest | `go test` | `cargo test` |
| Import boundaries | import-linter | dependency-cruiser | `internal/` packages, then depguard | crates and module privacy |
| The repo's own patterns | ast-grep | ast-grep | ast-grep | ast-grep |

## When to Recommend Each

| Check | Now | Later |
|---|---|---|
| Format and lint, types, tests | Always | |
| Import boundaries | The repo has modules or layers that must stay apart | It is empty or has one module |
| ast-grep | A convention in its docs or review comments keeps being broken, and no linter covers it | No such convention yet |

A framework may need one more: a linter plugin, a type plugin or a schema check. Recommend the one its own documentation names.

## Choosing the Tool for a Rule

Use the first that can decide the rule: formatter, linter, type checker, import boundaries, ast-grep, then a test. What none of them can decide is a coding standard, and goes in `CODING_STANDARDS.md`.
