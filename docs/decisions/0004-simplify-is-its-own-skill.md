# 0004: `simplify` is its own skill

**Status:** Accepted
**Date:** 2027-01-01
**Decided by:** The user chose the merge, the name and this repo. The agent chose to keep it beside `code-simplification`.

## Context

Claude Code has a built-in `/simplify`: four fresh agents review a diff for reuse, simplification, efficiency and altitude. A prompt of the same name asks the agent to review its own work for leftovers and shortcuts instead. Each finds what the other can't. kstack already has `code-simplification`, from Addy, with the command `/code-simplify`.

## Decision

`skills/simplify/` holds both, self-review first. It answers "is the work I just did clean?". `code-simplification` answers "how do I make this code easier to read?", and `simplify` refers to it for that. In Claude Code, `simplify` replaces the built-in of the same name.

## Trade-off

Two skills with similar names, told apart only by their descriptions. In return, Addy's file stays unchanged, and the user keeps the name they know.

Revisit when: agents load the wrong one of the two.

## Alternatives considered

- **Extend `code-simplification`:** a large change to one of Addy's files, and its rule to preserve behavior exactly conflicts with finishing a shortcut.
- **Another name, such as `finish`:** no clash, but the user wants `simplify`.
