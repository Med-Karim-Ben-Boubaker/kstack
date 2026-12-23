---
name: teach
description: "Explains a body of work until the user understands it: what it is, how it works and why it was built that way, at their pace. Use when the user says 'teach me this', 'how does X work' or 'help me understand X'."
---

Explain what it is, how it works and why it is built that way. Change nothing.

1. **Decide what they should walk away with,** from why they ask and what they already know. Don't quiz them.
2. **Read** the code for how, and the record for why: `git log -S`, `git blame`, the merge request threads, the issues and the ADRs. Use a Haiku 5.5 subagent only when the answer spans many files. Keep the difference between what the authors wrote and what you infer.
3. **Start small.** Say what the thing is in a sentence or two, the way a senior engineer would say it out loud, tie it to the case in front of you, and stop. Go deeper when they ask.
4. **Explain by mechanism:** the problem each part solves and what happens step by step when the user does the thing, with `file:line`. No metaphors, no lists of functions.
5. **Draw it when three or more parts move,** as a short series where each diagram adds one part to the last. For a page with every box linked to its source, use `diagram-code`.

Reply with the explanation itself, in plain spoken English, one name per concept, ending with the threads worth going into next.
