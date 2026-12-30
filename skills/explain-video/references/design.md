# Design: what it looks like and how it moves

The kit holds the colours, type, strokes and easing. These are the choices it leaves to you.

## The shape of the idea picks the picture

| The idea is about | Picture | Kit |
|---|---|---|
| Parts and how they connect | A map: things and wires | `thing`, `wire`, `group` |
| What happens, in order | One named packet travelling the map | `send` |
| A decision in code | The deciding lines beside the thing they act on | `code`, `lines`, wire from `"code:54"` |
| State that changes | A table whose cells change while the action runs | `table`, `cell`, `row` |
| Many of the same | Many small things, and what happens to a share of them | `spread`, `crowd`, `tint` |
| Too much, too slow, a limit | A gauge against its limit | `gauge` |
| How two amounts compare | Bars, same scale | `bars` |
| How one amount depends on another | A curve on named axes | `plot` |
| Two options | Two groups side by side, same layout, one difference | `group` twice |
| What is inside | Go into the thing and come back out | `enter`, `back` |
| Before and after | Same picture, old value struck, new one beside it | `strike`, `edit` |

Nothing fits? Draw it with `raw` in the same strokes. Don't bend the idea to fit a box.

## Composition

- **Fill the frame.** Titles own the top 2.5 units; the picture owns the rest, out to 1.5 units from each edge. A map of four things means *big* things.
- **Reserve.** Places for what comes later show as dashed slots from the start (`reserve`). The layout never jumps, and an empty slot makes the viewer wonder.
- **Give each kind of thing its place and keep it.** Flow runs left to right. Code sits in one place for the whole video, usually left or along the bottom.
- **Equal things, equal size, equal gaps.** Use `spread`; don't place rows by hand.
- **Labels sit on what they name.** No legends.
- **Wires don't cross** things or words. Move the thing, not the wire.

## Type: two voices

**Serif is what a person says** (titles, names of ideas, notes). **Mono is what a machine says** (code, files, commands, values, packets). Pass `mono: true` for a file or command name. The viewer learns the difference without being told.

- Titles read `Term · plain gloss`: `Health checks · skip the broken server`. Change the title when the topic changes, not on every line.
- Notes are names and numbers, up to about five words.

## Colour: one meaning each

| Tone | Means |
|---|---|
| `plain` (white) | structure; the normal state |
| `data` (amber) | what moves, and what matters now: requests, values, the active line |
| `system` (cyan) | the subject's own: storage, what it owns, the thing explained |
| `around` (violet) | helpers: balancers, tools, infrastructure |
| `good` / `bad` (green / red) | the outcome, always with a tick, a cross or a word as well |

- Start white. Add a tone when it starts to mean something, and `tone()` it when its meaning changes.
- A thing keeps its colour everywhere, **also inside the code**: `paint: { "$skill_marker": "data" }` gives the variable the colour of the thing it stands for. This links code to picture better than any arrow.
- More than three tones on one still picture usually means two ideas at once.

## Motion: each verb has a meaning

| Motion | Says |
|---|---|
| Draws itself (`show`) | this exists now |
| Travels (`send`, `stream`) | this goes from here to there |
| Others dim (`focus`) | look only here |
| Swells once (`pulse`) | this one |
| Changes colour or value | its state changed |
| Leaves (`hide`), slot stays (`reserve`) | it's gone, and here is the hole |
| Zoom in / out (`enter`, `back`) | one level deeper / back up |
| Slide (`pan`) | a different picture on the same level |

- **On the word.** Cue with `T("s3", "word")`. The kit starts a moment early, so the picture lands with the word.
- **One thing at a time.** Two unrelated moves at once and the viewer sees neither. Stagger what belongs together.
- **Rest.** After a big move, hold the picture for a sentence. Stillness marks the point.
- **Repeat to teach a loop.** Show the first round slowly with every step, the second faster, the rest at once.
- Nothing moves for decoration: no drifting, glowing or bouncing.

## Camera

`enter` is the strongest move, because it says "this is inside that". Use it for exactly that. Have the inner board's frame and reserved slots in place before the camera arrives. After `back`, the outer picture should show what was learned inside, such as a mark on the folder. `look` moves closer without leaving; use it when text would be small.
