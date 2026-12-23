---
name: model-domain
description: "Builds and sharpens a project's domain language while designing: challenges terms, invents edge cases, and writes GLOSSARY.md entries and ADRs as decisions settle. Use when naming domain concepts, resolving ambiguous terms, or writing a glossary entry or ADR."
---

Sharpen the project's language while you design, and write it down the moment it settles.

- **Challenge a term** that conflicts with `GLOSSARY.md` or means two things. "You say 'account': the Customer or the User?" Propose one word and use it everywhere.
- **Test a rule with a concrete case** that sits on the edge between two concepts.
- **Compare with the code.** "The code cancels whole orders; you said one line can be cancelled. Which is right?"

**Glossary:** add a term to `GLOSSARY.md` as soon as it settles, in the form of [GLOSSARY-FORMAT.md](GLOSSARY-FORMAT.md). It holds meanings only, no implementation. With a `GLOSSARY-MAP.md` at the root, use the file of the right context.

**ADR:** write one in `docs/adr/` only when the decision is hard to reverse, surprising without context, and the result of a real trade-off ([ADR-FORMAT.md](ADR-FORMAT.md)). Offer it first, unless `grilling` called you.

Create either file only when there is something to put in it.
