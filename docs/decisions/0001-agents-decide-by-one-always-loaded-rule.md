# 0001: Agents decide by one always-loaded rule

**Status:** Accepted
**Date:** 2027-01-01
**Decided by:** The user wants agents to decide and record. The agent chose the rule as the means.

## Context

Agents kept asking the user to choose between options that the project's goals and principles already settle. Several skills tell them to stop and ask, and a skill that says otherwise counts only once it is loaded.

## Decision

`rules/decide-and-record.md` is installed for every project and replaces those instructions. The `decision-principles` skill holds the method, and each repo's `PRINCIPLES.md` holds the content.

## Trade-off

The rule takes context in every session and applies in every repo, also where nobody asked for `docs/decisions/`. Agents will sometimes decide differently from the user, who then sees it in the record or the merge request instead of beforehand.

Revisit when: the user often overrules decisions, or records pile up that nobody reads.

## Alternatives considered

- **Edit each skill that says "ask":** changes many of Addy's files, and the next skill brings the sentence back.
- **Agents recommend and wait until the principles are tested:** the first version. It kept the questions it was meant to remove.
