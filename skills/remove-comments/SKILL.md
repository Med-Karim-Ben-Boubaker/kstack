---
name: remove-comments
description: "Deletes the comments in a diff in one Haiku subagent, keeping only license headers, outside constraints and public API docstrings, then fixes the code each deleted comment was propping up. Use when implement's hardening calls for it, when review-code flags comments, or when asked."
---

# Remove Comments

The code says what it does; a comment that has to explain our own code marks a name, a type or a shape to fix. This pass deletes comments and turns what they were covering for into fixes.

## Scope

The files or diff the caller passes. Otherwise the current diff against the default branch, working tree included.

A repo standard that requires a comment or docstring (a documented rule, or a lint that fails without it) wins: name it to the reviewer as a comment to keep.

## Who runs it

Only Haiku 5.5 runs this skill, never Opus or Fable. Whoever calls it (you, `implement`, `review-code`) starts one subagent on Haiku 5.5 with a fresh context (`model: haiku` on Claude Code's Agent tool, `target.model` on T3 Code's `delegate_task`), gives it this file's path and the scope, and relays its report. The subagent does every step below.

If its report comes back wrong (application code changed outside a fix, a keep-list comment deleted, a `MUST FIX` that flags intended code), revert its changes and rerun it on Haiku once, naming what was wrong. If the second run is wrong too, stop and report it open. Never rerun it on Opus.

## Steps

1. **Delete.** Follow [references/comment-reviewer.md](references/comment-reviewer.md) on the scope, plus any comment the repo's standard requires. This pass changes comments only.
2. **Check your own diff.** Restore any deleted comment the keep-list protects, and revert any change to application code or to files outside the scope. A comment that explained a surprise in our own code stays deleted, with its `MUST FIX`. When a deletion is unclear, read the code it names; when it is still unclear, the comment goes.
3. **Fix the mechanical flags.** Fix a `MUST FIX` directly only when the fix is mechanical and inside the scope: a rename, a dead path deleted, an unused parameter dropped, the real API used. Run the tests of the files you changed. A fix that needs a new shape (a type, an extracted function, a moved responsibility), a judgement call, or work outside the scope is left open in the report, with the change in one line.
4. **List claimed constraints.** A deleted comment that said `do not remove`, `keep this order` or `talk to X before changing` claims a rule. For each, name the cheapest check that would enforce it: a type, a runtime assertion, a test or a lint. Don't add it; the caller offers it to the user.
5. **Report**: comments deleted, comments kept and why, each `MUST FIX` with what fixed it or why it is open, constraints with their proposed check, and anything left open.

The caller relays the report, offers each constraint's check to the user (when running unattended, reports the offer instead), and hands open `MUST FIX` items to whoever owns the code.
