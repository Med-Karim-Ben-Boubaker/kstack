# Starting Principles

What the user wants in every project until its own `PRINCIPLES.md` says otherwise. `setup-repo` writes a new `PRINCIPLES.md` from this text, and `decision-principles` adapts it to the project as real decisions show more.

```markdown
# Principles

How we choose when several options are defensible. In order of priority: when two conflict, the higher one wins. Agents propose changes; the user approves them.

**Priority now:** speed. It may cost completeness and polish. It may not cost a goal, a constraint or a coding standard.
**Ask the user first about:** nothing beyond what always needs them
**Tested:** not yet

## P1. Fast by building well

**Rule:** When finishing sooner conflicts with a clean structure, keep the structure and cut the scope.
**Why:** Most code extends code that is there. A shortcut is paid back with every later feature.
**Rejects:** A second copy of the same logic, or a special case in the core, to ship today.
**From:** The user, 2027-01-01; Ousterhout, *A Philosophy of Software Design*, chapter 3

## P2. Good enough for the goal, not perfect

**Rule:** When more completeness conflicts with speed, stop where the goals and constraints are met, and write down what was left out.
**Why:** Perfect doesn't exist, and coming closer to it has a price.
**Rejects:** Handling a case that no goal, constraint or real user needs.
**From:** The user, 2027-01-01

## P3. Features are easy to add

**Rule:** When two designs both meet the goal, choose the one where the next feature is added beside what exists, without changing it.
**Why:** We want many features, and every change to working code can break it.
**Rejects:** A design where each new type means edits in five places. Also an extension point for a feature nobody has named: P2.
**From:** The user, 2027-01-01; Meyer's open-closed principle

## P4. The whole system stays simple

**Rule:** When a clever or flexible part conflicts with a system that is easy to understand, choose the simple system.
**Why:** Complexity comes from many small additions that each looked reasonable.
**Rejects:** A new service, layer or setting that has one use.
**From:** The user, 2027-01-01; Ousterhout, chapter 2
```
