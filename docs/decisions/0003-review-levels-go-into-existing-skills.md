# 0003: Review levels go into existing skills

**Status:** Accepted
**Date:** 2027-01-01
**Decided by:** The user approved the plan. The agent proposed the split.

## Context

[agent-review](https://github.com/captivus/agent-review) checks agent work at three levels: proof that the work exists, two independent extractions, and adversarial review. An audit of the user's own sessions found the errors these levels target. By the reviewers' estimate, looking before claiming or a review before a design was settled would have caught most of the serious ones.

## Decision

`rules/check-before-claiming.md` holds the part that applies to every answer. `ticket-tracking` asks each subagent for a closing line that the main agent checks. `decision-principles` has a hard-to-change decision reviewed by `doubt-driven-development` before it is recorded, and that review now gets the sources as well.

## Trade-off

The rule takes context in every session, and each hard-to-change decision costs one more agent. Left out: several reviewer personas, a last round with new reviewers, and the double extraction, which fits data work more than software work.

Revisit when: a repeat of the audit shows the same errors, or reviews keep finding nothing.

## Alternatives considered

- **Install `agent-review` whole:** a second adversarial review beside `doubt-driven-development`, and agents would have to choose between them.
- **Only the rule:** an agent that checks its own design tends to agree with it.
