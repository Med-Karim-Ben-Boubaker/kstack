---
name: explain-video
description: Makes a narrated video that explains something the way a good teacher at a whiteboard would - a concept, a piece of code, a system or a change - with animated diagrams, real source code and one spoken voice, rendered to MP4. Use when asked for a video or animated explainer, to teach or explain something as a video, or to turn a codebase, paper, book or pull request into something to watch.
---

# Explain Video

## Overview

You are the teacher. The video works when the viewer can afterwards **redraw the picture and predict a case they haven't seen**. Everything else, including how good it looks, serves that.

You write two files: `script.json` (what the voice says) and `scene.js` (what happens on each word). The kit draws, times, checks and renders.

## When to Use

- "Explain X as a video", "teach me X", "make a video about this code / system / PR / paper".
- **Not** for a trailer or an advert (it persuades), a screen recording, or a question a paragraph or one still diagram answers. Say so and offer that instead.

## The six rules

1. **One picture that grows.** Set the scene once and change it in place. The viewer should never have to find their place again.
2. **Every sentence changes the picture, and the picture says the same thing as the sentence.** Nothing moves unless the idea moves.
3. **Show the real thing.** Real file names, real lines of code read from the file, real values. One concrete case runs through the whole video.
4. **Colour is meaning.** Structure is white. Amber is what moves or matters now, cyan the system's own, violet the helpers around it, green works, red fails.
5. **Need before name.** Show the problem, let the viewer feel it, then name the solution.
6. **Let them think.** At least once, ask and leave silence. End with a case they must predict.

## Workflow

Scripts are in this skill's `scripts/` folder. `<dir>` is the video's own folder.

### 1. Understand it yourself

Read the source, run the code if it runs, and note `file:line` for every claim. Then write the objective as one sentence: *"After this you can … and say why …"*. If you can't write it, you don't understand the subject yet.

### 2. Write the script

Read [references/teaching.md](references/teaching.md). Then `node scripts/stage.mjs new <dir>` and replace the example `script.json`. Read it aloud in your head: it is talk, not text.

If the user may want to steer, show them the script now. Words are cheap to change; scenes aren't.

### 3. Design the picture

Read [references/design.md](references/design.md). Before any code, decide:

- **The establishing picture**: which things, where, and which places stay reserved for what comes later.
- **The shape of each idea**, which picks the picture (table in design.md).
- **Per line: one action**, as verb and object. "Text appears" isn't an action.

### 4. Build on a draft

`python3 scripts/voice.py <dir> --draft` guesses the timing for free. Write `scene.js` with [references/kit.md](references/kit.md), then look:

```bash
node scripts/stage.mjs still <dir>              # the finished picture of every line, on contact sheets
node scripts/stage.mjs still <dir> --strip s4   # nine moments of one transition
node scripts/stage.mjs lint <dir>
```

Fix pictures here, before paying for a voice.

### 5. Voice it

`python3 scripts/voice.py <dir>` voices the script and times every word. `T("s3", "cache")` cues move to the real words by themselves. It lists lines whose transcript differs from the script: reword or accept each one. Without the voice settings it says what is missing. Ask the user, or deliver silent with the `.srt`.

### 6. Check, then render

Run `lint` again: real timing moves things. Then look at every contact sheet with these questions:

- Sound off: can you tell what is happening?
- Is it obvious within a second where to look?
- Does the picture say what the line says, at that moment?
- Is anything on screen that no line needs?

Look at a `--strip` of each camera move too; defects hide in motion. Then `node scripts/stage.mjs render <dir>` (about 1 s for every 3 s of video) and look at frames of the MP4 itself.

### 7. Hand over

Give the MP4's path, its length, the objective and the prediction question. Say what you didn't check: you can't hear the voice. For more than about 6 minutes, make parts and deliver the first one before building the rest.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll put the key sentence on screen so they get it" | Reading and listening use the same channel. Printed narration makes both worse. Names and numbers only. |
| "A new board for each point is cleaner" | That's a slide deck. The viewer has to rebuild the picture every time. |
| "Simplified code reads better than the real lines" | Then label it `pseudocode`. Never show invented code as the file's. |
| "Lint is clean, so it's good" | Lint finds collisions, not confusion. Look at the sheets. |
| "The pause feels long" | To you, because you know the answer. |
| "It needs more life here" | Then the idea isn't moving. Fix the script, don't add motion. |

## Red Flags

- A line whose only event is `title` or a note.
- Three or more sentences in a row starting with a definition.
- The same colour meaning two things.
- Objects huddled in one corner of a large empty frame.
- A list of terms where a running case should be.

## Verification

- [ ] The objective is one sentence, and the closing question tests it.
- [ ] Every claim about code traces to a line you read; code on screen comes from `file` + `lines`, or is titled pseudocode.
- [ ] `lint` exits 0, run after the final voice.
- [ ] You looked at every contact sheet, each camera move, and frames of the final MP4.
- [ ] Every line the voice check listed was reworded or accepted on purpose.
