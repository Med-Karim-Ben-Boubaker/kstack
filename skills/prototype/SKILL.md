---
name: prototype
description: "Builds throwaway code that answers one design question: a single-file HTML walkthrough for a logic or state model, or switchable UI variations on one route. Use to check whether a state model or logic holds up, explore what a UI should look like, or settle a design fork by running it."
---

A prototype is throwaway code that answers one question. Write the question at the top.

- **"Does this logic or state model hold up?"** One HTML file a non-developer opens with a double-click: [logic.md](logic.md).
- **"What should this look like?"** Several very different variants on one real page: [ui.md](ui.md).

For both:

1. Name it so anyone sees it is a prototype. It starts with one command or a double-click.
2. No tests, no abstractions, no persistence (unless persistence is the question, then a scratch database named so).
3. Show the full state after every action.
4. When it has its answer, build the decision properly in the real code, put the prototype on a throwaway branch, and record the answer and the branch on the ticket. Nothing of it stays in main.
