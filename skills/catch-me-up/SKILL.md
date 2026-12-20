---
name: catch-me-up
description: "Gets the user back into an old thread they forgot about, coding or a decision session: checks whether the work is still needed, then recaps it so they can scan it in 15 seconds, ending with one next step. Read-only until they pick. Use for 'catch me up' or 'catch up'."
---

# Catch me up

Get the user back into flow on a thread they forgot about, with minimal cognitive load, or clear it out if the work is no longer needed. Assume they remember nothing of it.

This turn is read-only. Closing, rebasing, force-pushing, recording a decision and cleaning up wait until the user picks the next step.

## 1. Check if the work is still needed

The thread may be code, or a decision session: an architecture or engineering choice, a plan, a design. Check it against the live state of whatever it was about, not only against what the thread says:

- **Done elsewhere?** For code, fetch `origin` and check the tracker (`gh` or `glab`): was the PR or MR merged or closed? For a decision, check the ADRs, the glossary, the tickets and the docs: was it decided or recorded since?
- **Still a problem?** Is the bug still on the default branch? Is the question still open, or did the code, the plan or the team move on and make it moot?
- **Someone further along?** A teammate's merged fix or further-along PR, a later thread or ticket that took the decision.
- **Still worth the user's attention?**

Recommend **Drop** only when the evidence is clear. Recommend **Continue** when the work is still needed or dropping is a borderline call. For Continue, check whether anything moved under the work: for code, a changed API, invariant or moved path, even if a rebase would apply cleanly; for a decision, a new fact, constraint or decision that changes the options.

## 2. Recap

Plain words, no commit logs, no diff play-by-play, nothing the user can't act on:

- **What this is:** one sentence on the problem or the decision and why it matters, or why it no longer does.
- **Where it's at:** for code, the PR/MR or issue link, what's built, and the live CI and review state; for a decision, what's settled, the options still open and your current recommendation.
- **What's left:** one to three bullets of real blockers or remaining work.
- **Next step:** one concrete action or single decision, your recommendation first. For Drop, name exactly what it closes and cleans up. For Continue, say whether the branch needs a rebase (and a force-push) or a rework, or which question to settle first.

Then wait. Act on the step the user picks.
