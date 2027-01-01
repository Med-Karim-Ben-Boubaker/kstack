# 0002: Every file has one question and one owner

**Status:** Accepted
**Date:** 2027-01-01
**Decided by:** The user asked for a single scope per skill and file. The agent chose the split and the names.

## Context

"Principle" meant both an entry in `CODING_STANDARDS.md` and one in `PRINCIPLES.md`. The list of which file holds what stood in two places that disagreed. "Design principles", the name in the post these skills come from, means rules such as SOLID in software design (*Clean Architecture*, part III), which is the scope of `standards-and-naming`.

## Decision

`references/file-responsibilities.md` is the only list: each file, its question, and the skill that writes it. The skill is called `decision-principles`. Entries in `CODING_STANDARDS.md` are called standards or rules.

## Trade-off

The skill's name differs from the post's, so people who know the post won't find it by that name. Skills that need the list carry a generated copy of it.

Revisit when: a rule keeps landing in the wrong file.

## Alternatives considered

- **One file for standards and principles:** they change for different reasons, and are read at different moments: standards when writing code, principles when choosing what to write.
