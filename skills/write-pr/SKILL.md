---
name: write-pr
description: "Writes a PR or MR body a person can judge in a minute: a summary sketch, evidence from using the software (before and after, screenshots, GIFs), and merge danger. Use when opening, writing or updating a pull request or merge request, or when asked to prove or demo a change."
---

# Write a Merge Request

## Overview

The reader is a person deciding whether to merge. Show them; keep the text short.

## When to Use

- A branch is ready for review and needs its description
- Someone asks for proof or a demo of a change

**When NOT to use:** Reviewing the change (`code-review-and-quality`) or deciding whether it can go live (`shipping-and-launch`).

Fill the repo's own template (`.gitlab/merge_request_templates/`, `.github/pull_request_template.md`), or [this one](../set-up-repo/templates/merge-request.md) when it has none. Title it as the change, in the repo's commit format. Commands for opening, updating and uploading images are in `docs/agents/issue-tracker.md`.

## Summary

The smallest visual that makes the change clear, with a line beside it: pseudocode for logic, a call tree for control flow, a component tree for UI, a file tree for a refactor, Mermaid for interaction, or a diff of one of these. One is usual, two at most. Use the words of `GLOSSARY.md`.

## Evidence

Use the software the way a person would, and show what they would see. "Tests pass" is not evidence.

- **What to try:** the ticket's scenarios a person can see; for a bug, its steps to reproduce. Leave out what only a test can reach. For a chore, show its **Done when**.
- **How:** follow the repo's run recipe (`### Run` in `AGENTS.md`) and write only to its sandbox. Without a recipe, work it out from the README, write to no shared bucket, database or tracker, and mention `/set-up-repo`.
- **Capture:** a screenshot for anything on screen, a GIF for anything that moves, else the command and its output, cut to about eight lines with secrets redacted. A browser test's own screenshots will do. Look at each one before you use it.
- **Before and after,** when there was a before.
- **Not tried:** say so in one line, with the reason. Something that fails gets fixed before the merge request is ready.

## Merge danger

- **Door:** one-way when it destroys something or is hard to undo (a migration, sent mail, a public interface); otherwise two-way. Name a one-way door plainly.
- **Blast radius:** what could break, in a few words.

## Conflicts

After marking it ready, run `python3 watch-merge-request.py <github|gitlab> <number>` (next to this file) in the background, unless the environment watches merge requests itself. On `conflict`, merge the target in, rerun the tests the merge touched, push and watch again. Ask only when both sides can't be kept.

## By kind of merge request

- **Into the default branch:** one `Closes #<ticket>` line per ticket it finishes. Put what the user must decide before approving above the summary, one line each.
- **A child into a feature branch:** `Refs #<ticket>` and the evidence. Nobody approves it, so nothing else.
- **A feature branch:** one summary of the whole, the children's best evidence, and every one-way door. Rerun nothing.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The tests pass, that's the evidence" | Tests show the code agrees with itself. The reader wants to see the software do the thing. |
| "The diff explains the change" | The reader has a minute. A sketch and a screenshot fit in it; the diff doesn't. |
| "I couldn't run it, I'll leave that out" | Say what was not tried, in one line, with the reason. The reader merges on what you tell them. |

## Red Flags

- Evidence that is only a test run
- A screenshot nobody looked at before posting
- A one-way door that is not named
- A description that lists files instead of the change

## Verification

- [ ] A person can tell what changed from the summary alone
- [ ] Every scenario a person can see has evidence, or a line saying why not
- [ ] The door and the blast radius are named
- [ ] The merge request closes its ticket and is marked ready only when its checks pass
