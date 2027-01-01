---
name: simplify
description: Cleans up the work just done for a task before it is reviewed or merged, covering shortcuts, leftovers of earlier attempts, dead code and missed reuse, and applies the fixes. Use when the user types /simplify, when a task works and its changes need a cleanup, or when asked to tidy up, finish off or "do properly" what was just built. For one function or module that is hard to read, use code-simplification; for finding bugs, use code-review-and-quality.
---

# Simplify

## Overview

Improve the quality of work that already does its job. First review your own work, because only you know what you tried and skipped. Then let fresh reviewers find what you can't see.

## When to Use

- A task works, and its changes are about to be reviewed or merged
- The work took several attempts, or was done under time pressure

**When NOT to use:** the work isn't finished or it broke a test; existing code is hard to read (`code-simplification`); you are looking for bugs (`code-review-and-quality`). If you notice a bug here, report it.

The target is the pull request, branch or path the user named, otherwise everything done for the current task.

## Limits

These apply to every step.

- Keep the intended behavior. Completing a shortcut so the code does what was asked is fine. Changing what was asked is not.
- Stay within the task. Report a fix that needs changes well beyond it instead of applying it.
- Only remove what this work created or made unused. Check for remaining uses first. Leave code and uncommitted changes that aren't yours.
- Don't commit or push.

## 1. Gather the work

- Commits: `git diff <default branch>...HEAD`. On the default branch itself, the commits not pushed yet: `git diff @{upstream}...HEAD`.
- Uncommitted changes: `git diff HEAD`, plus untracked files from `git status --short`, which no diff shows.
- If the user named a target, use that instead.
- Without git, use the files you changed in this conversation.

If there is nothing to review, say so and stop. Run the project's tests now, so you can tell old failures from new ones.

## 2. Review your own work

Do this yourself, before starting any agent. Go through the conversation as well as the diff. If you didn't do this work or no longer have its history, say so and look for the same things in the diff.

1. **Shortcuts.** List every one you took: stubs, hardcoded values, skipped cases, skipped or weakened tests, swallowed errors, silenced warnings, workarounds, TODOs. Do each one properly.
2. **Leftovers.** Remove what earlier attempts left behind: unused files, flags, helpers, dependencies, debug output, comments about code that is gone.
3. **Dead code.** Remove what these changes made unused, even in files the diff doesn't touch.
4. **Simplicity.** Apply the simpler form wherever you can now see one, as `code-simplification` describes. Share code only where the copies must change together.

## 3. Get four fresh reviews

Gather the diff again, since step 2 changed it. For a small diff, about 50 changed lines or fewer in one or two files, check the four angles yourself. Otherwise start four review agents in one message so they run in parallel.

Give each agent the diff, or the command that prints it, the paths of untracked files, and one angle. Don't share your own conclusions. Agents only report. Each finding has `file`, `line`, a one-line summary, the concrete cost, and the simpler alternative.

- **Reuse:** new code that repeats something the codebase already has. Search shared modules and nearby files, and name the helper to call.
- **Simplification:** redundant or derivable state, copies with small variations, deep nesting, needless abstraction, dead code.
- **Efficiency:** repeated computation or I/O, independent work run one after another, blocking work at startup or on hot paths, long-lived objects that keep large scopes in memory.
- **Altitude:** fixes that patch a symptom instead of the cause, such as special cases added to shared code. Name the more general change.

## 4. Apply and check

1. Wait for all four, then merge findings about the same line or mechanism.
2. Fix each one. Skip false positives and anything outside the limits, and note why.
3. Run the tests, linter and type checker the project has. If a cleanup breaks something, fix or revert it. Never change a test just to make a cleanup pass.

## 5. Report

Keep it short, and leave out empty parts:

- **Shortcuts:** each one, and whether it is now done properly or still open
- **Cleaned up:** what was removed, reused or simplified
- **Skipped:** what, and why
- **Checks:** what ran and the result, or that nothing could be run

If the work was already clean, say that in one line.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The reviewers will find my shortcuts" | They see the code, not what you skipped. Only you can list it |
| "It was a shortcut, but it works" | It works for the cases you tried. Do it properly, or report it as open |
| "While I'm here, I'll clean up this file too" | That is someone else's change to review. Stay within the task |
| "The test only fails because of the cleanup" | Then the cleanup changed behavior. Fix or revert it |

## Red Flags

- The report lists no shortcuts, but the conversation shows a skipped test or a workaround
- The cleanup is larger than the work it cleans up
- Something was deleted without a search for its uses
- Reviewers were told what to find

## Verification

- [ ] Every shortcut is done properly or reported as open
- [ ] Each removed file, flag or function has no uses left
- [ ] Tests, linter and type checker show no new failures, or the report says they couldn't run
- [ ] Each skipped finding has a reason
- [ ] Nothing was committed or pushed
