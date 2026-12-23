# Split into child tickets

The big issue or spec stays open as the **parent**. Its work becomes child tickets, each with the parent's kind and the `ready` stage.

1. **Read** the parent in full, and the code it touches. Look for a small refactor that makes the rest easy: it goes first.
2. **Slice vertically.** Each ticket is a thin path through every layer that works on its own and fits one session. Use the fewest tickets that can each be checked separately, usually one per component or slice. Say which tickets **block** each one.
   A mechanical change across the whole codebase is the exception: add the new form beside the old, move the callers in batches (one ticket each), then delete the old form.
3. **Show it once** as a numbered list: title, blocked by, what it delivers, and the scenarios it builds. Ask what to merge, split, add or drop. This is the approval the workers build from.
4. **Publish** in dependency order as children of the parent, with native blocking links, as **Children and dependencies** in `docs/agents/issue-tracker.md` says. Leave the parent's own text alone.

The children merge into the parent's feature branch, so each one leaves that branch working, not the default branch.

Each child fills the repo's **Feature** template (or **Chore**, when no behaviour changes) with only the scenarios it builds: every scenario of the parent goes to exactly one child. A local file also gets `kind`, `stage: ready` and `blocked-by` in its front matter, at `.scratch/<feature>/issues/<NN>-<slug>.md`.
