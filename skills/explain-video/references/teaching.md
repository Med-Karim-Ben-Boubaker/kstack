# Teaching: what to say, in which order

## The arc

Use these beats in this order. Drop one only when it has nothing to say; a one-minute video may merge several.

| Beat | What happens | Why it works |
|---|---|---|
| **1. Puzzle** | A concrete case the viewer can't explain yet, in the first 10 seconds. A picture and a question, not a title or an agenda | Curiosity needs a gap |
| **2. Cast** | The few parts, each named as it appears, before any of them acts | Pre-training: names first, process second |
| **3. Simple version** | The obvious approach, working on small real values | It gives the fix something to fix |
| **4. Break it** | One change makes it fail, on the same values | Need before name |
| **5. Think** | "What would you change?" and 3 to 6 seconds of silence | Guessing first makes the answer stick, even a wrong guess |
| **6. Mechanism** | The fix, built into the same picture, one part per sentence. Then its name | The idea is there before the word |
| **7. Run it** | The same case again, end to end, and it works | Worked example |
| **8. Edge** | The objection a sharp viewer has, or where it stops working | Honest limits prevent wrong generalising |
| **9. Bigger idea** | Where else this shape shows up, in one or two sentences | Transfer |
| **10. Your turn** | A new case to predict, silence, then the answer *and its reason* | Tests understanding, not recall |

## By kind of subject

| Kind | The viewer should be able to | Do this |
|---|---|---|
| **Concept** | derive it and say why | Pick one example with numbers small enough to do in the head, and keep it to the end |
| **Code** | trace one input through it and predict another | Follow **one real value**. Show only the lines that decide something. Light the line as it runs, next to the state it changes. Say what a line is *for*, never read it aloud |
| **System** | sketch the parts and follow one request | Whole map first. Follow one request through it. Go inside a part only when the request does, and come back out |
| **Change / PR** | say what was wrong, what changed, what still holds | Run the old code on the failing case, strike the old lines, bring in the new ones, run the same case again |
| **Book / paper** | use its main ideas | Carry its own examples and numbers. Teach the ideas, not the table of contents. Leave out title, authors and chapters unless asked |

## How it sounds

A colleague who knows this well and likes it, talking to one person.

- Contractions, "you", short sentences. One idea per sentence, because each sentence gets one change on screen.
- Ask before you answer: "So how does it know?"
- Point: "this one", "over here", "look at what happens to…". The picture shows which.
- React where a person would: "And here's the strange part."
- Spell what the voice can't read: "line fifty four", "S-Q-L". Put symbols on screen and their meaning in the voice.
- `tone` per beat follows the content: curious on the puzzle, slower on the mechanism, candid on a failure, a friendly challenge at the end.

Cut on sight: "in this video", "let's dive in", "simply", "as you can see", "it's important to note", and any sentence whose removal loses nothing.

## Size

- **Length follows the idea**: count the parts and rules the viewer must rebuild, 15 to 25 seconds each, plus the pauses. Most single ideas take 1.5 to 4 minutes.
- Beats up to about 40 seconds. Parts up to 6 minutes, each ending in a question.
- One new term every 20 seconds at most. The viewer can't scroll back.
- Leave out what the viewer already knows. For an expert, the basics are noise.

## script.json

```json
{
  "title": "Who owns this folder",
  "objective": "After this you can say what the installer deletes and why, and predict …",
  "icons": ["terminal", "logos:kubernetes"],
  "code": {
    "remove": { "file": "../repo/install.sh", "lines": "53-55" },
    "algo":   { "title": "server · pseudocode", "pseudo": ["row = cache.get(id)", "…"], "lang": "python" }
  },
  "beats": [
    { "id": "b1", "tone": "Curious, like a colleague about to show you something neat.",
      "lines": [ { "id": "s1", "text": "…" }, { "id": "s2", "text": "So how does it know?", "pause": 4 } ] }
  ]
}
```

- Line ids are letters and digits, unique in the video. One line is one or two sentences.
- `pause` is the silence after a line, for thinking. Pair it with `think()` in the scene.
- `file` is relative to the video folder. Line numbers on screen are the file's own.
- `tempo` (default 1.1) sets the voice's speed.
