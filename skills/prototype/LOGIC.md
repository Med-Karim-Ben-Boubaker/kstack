# Logic prototype

One self-contained HTML file: inline CSS and JS, no framework, no server.

**Keep the logic liftable.** Put it in its own `<script>` as a pure module: a reducer, a state machine or a few functions over plain data, whichever fits the question. It never touches the DOM. The page around it is thrown away; this part moves into the real code.

**The page,** in the domain's words, never the code's:

1. A title and one line on what it lets you explore.
2. The current state as labelled fields, redrawn after every click, showing what just changed.
3. Free-play buttons, one per action, always available.
4. Guided walkthroughs, one tab per scenario: what it sets up, what to watch for, and the ordered buttons to press. Each starts from a known state. Pick the awkward cases: the normal path, a tricky edge, something that should be refused.

Clean type, generous spacing, one accent colour, no animation.

Then hand it over. "Wait, that shouldn't be possible" is the answer you are looking for.
