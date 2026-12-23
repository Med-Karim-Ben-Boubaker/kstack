---
name: write-spec
description: "Turns the current conversation into a ticket on the project's issue tracker: one feature ticket, or a spec with its child tickets when the work is bigger. Synthesises what was already discussed, with no interview. Use when the user or a calling skill asks to write, file or publish a spec for the discussed work."
---

Write down what the conversation settled; don't interview the user again. Use the glossary's words. When the behaviour has no approved scenarios yet, run `grilling` on that part first.

The ticket holds **what** gets built. **Why** a hard-to-reverse decision was made is in its ADR: link it. Write no spec file into the repo.

| The work | Publish |
|---|---|
| Fits one change | One **Feature** ticket |
| Bigger | A **Spec** ticket, which gets a feature branch, split into child tickets as `write-issue`'s [SPLIT.md](../write-issue/SPLIT.md) says |

Fill the repo's own template (`docs/agents/issue-tracker.md` says where; without one, [spec](../set-up-repo/templates/spec.md) and [feature](../set-up-repo/templates/feature.md)), and give it the `ready` stage. Delete sections with nothing to say.

- **Stories** say who wants what and why. The **scenarios** under a story are its acceptance criteria and its tests, so write no second list of criteria.
- **Decisions** include each limit with its number and source. A limit you could not find is an open question: post it as a comment, never write "none".
- Leave out file paths and code, which go stale; a schema, type or state machine that a prototype settled may stay.

If the work started from an issue, close that one as a duplicate, so one open issue carries it.
