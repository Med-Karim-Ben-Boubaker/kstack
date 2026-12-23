---
name: write-pr
description: "Writes a PR or MR body a person can judge in a minute: a summary sketch, evidence from using the software (before and after, screenshots, GIFs), and merge danger. Use when opening, writing or updating a pull request or merge request, or when asked to prove or demo a change."
---

The reader is a person deciding whether to merge. Show them; keep the text short.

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

## By kind of merge request

- **Into the default branch:** one `Closes #<ticket>` line per ticket it finishes. Put what the user must decide before approving above the summary, one line each.
- **A child into a feature branch:** `Refs #<ticket>` and the evidence. Nobody approves it, so nothing else.
- **A feature branch:** one summary of the whole, the children's best evidence, and every one-way door. Rerun nothing.
