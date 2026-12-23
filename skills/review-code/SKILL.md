---
name: review-code
description: "QA of the changes since a fixed point (commit, branch, tag, merge-base), in one pass: missing scenarios, real bugs, broken architecture rules, code smells, and for risky changes a few attacks. Use when reviewing a branch, a PR or work in progress, asked to 'review since X', or to QA, harden or break a change."
---

One reviewer, one pass, over `git diff <fixed-point>...HEAD`. When the user gave no fixed point, use the merge-base with the default branch and say so. When you wrote the code yourself, give this to one fresh subagent on Opus 5.6 at effort `medium`.

Hold the change against:

- **What was asked:** the ticket named in the commits or branch, or a path the user passed. With none, say so.
- **How this repo is built:** the **Architecture** section of `AGENTS.md` or `CLAUDE.md`, `CODING_STANDARDS.md`, and the ADRs of the area.

The repo's linters run first; skip what they already decide.

## Look for, in this order

1. **Requirements:** a scenario that is missing, partial or wrong. Quote it.
2. **Bugs:** a wrong result, lost data, a hidden failure, a security hole. Reproduce it.
3. **Architecture:** a breach of a rule the repo states. Quote the rule. In a ports-and-adapters repo: a technology import outside an adapter, a rule inside an adapter or an entrypoint, a port named after a technology, an import against the allowed direction, one module reading another's data. In any repo: a term that differs from the glossary, a rule that lives in two places.
4. **Smells,** when they cost something here: duplicated knowledge; one change that needs edits in many places; a function with several jobs, or one that only passes through; flags that can contradict each other; a method more interested in another module's data; a swallowed error, a made-up default, a special case for one input; a name that hides what the thing is.
5. **Unrequested:** behaviour, options, abstractions or tests nobody asked for.

**Attacks, only for a risky change:** auth, money, secrets, personal data, concurrent writers, or a new parser of outside data. Pick at most five that no scenario covers, worst consequence first, using input and faults this code can really meet, and run each one in the sandbox. Keep a test only for what broke.

## Report

- **Must fix:** a missing requirement, a bug or attack you reproduced, a breach of a stated architecture rule. Give the case, the wrong result and the smallest fix, preferring one that deletes code.
- **Noted:** everything else, one line each: smells, unrequested code, suspicions you could not reproduce. The author fixes a noted item only when the result is smaller.
- **For the user:** a break whose right outcome nobody has stated. It is a missing scenario.

A `shortcut:` comment with a limit and an upgrade trigger is a decision, not a finding, unless this change crosses its limit. Stay under 400 words. "Nothing to fix" is a good answer, and there is no second round.

A finding a tool could have caught becomes a proposed lint rule (`set-up-repo`, **Lint rules**).
