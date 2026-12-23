---
name: model-domain
description: "Builds and sharpens a project's domain language while designing: challenges terms, invents edge cases, and writes GLOSSARY.md entries as terms settle. Use when naming domain concepts, resolving ambiguous terms, or writing a glossary entry."
---

# Model the Domain

## Overview

Sharpen the project's language while you design, and write it down the moment it settles.

## When to Use

- A word means two things, or two words mean one thing
- A new concept needs a name
- Writing or changing a glossary entry

**When NOT to use:** Recording why a decision was made: `documentation-and-adrs` does that.

## How It Works

- **Challenge a term** that conflicts with `GLOSSARY.md` or means two things. "You say 'account': the Customer or the User?" Propose one word and use it everywhere.
- **Test a rule with a concrete case** that sits on the edge between two concepts.
- **Compare with the code.** "The code cancels whole orders; you said one line can be cancelled. Which is right?"

**Glossary:** add a term to `GLOSSARY.md` as soon as it settles, in the form of [glossary-format.md](glossary-format.md). It holds meanings only, no implementation. With a `GLOSSARY-MAP.md` at the root, use the file of the right context.

Create the file only when there is something to put in it. A decision that is expensive to reverse goes into an ADR with the `documentation-and-adrs` skill.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Everyone knows what this word means" | Then the definition takes one line. Usually two people give two. |
| "I'll fix the glossary at the end" | By then the wrong word is in the types, the tests and the tickets. |

## Red Flags

- Two words for one concept in the same change
- A glossary entry that describes the implementation
- A term used in code that the glossary doesn't have

## Verification

- [ ] Each settled term is in the glossary, in one or two sentences
- [ ] The code, tests and tickets of this change use that word
