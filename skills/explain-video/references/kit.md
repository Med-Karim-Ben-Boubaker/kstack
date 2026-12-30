# Kit: the scene language

`scene.js` is plain JavaScript. Create things, then say when things happen. Times are seconds, normally from `T`. Positions and sizes are **units of 60 px; the frame is 32 × 18**, the picture area is x 1.5–30.5, y 2.8–17.

```js
const { T, thing, code, wire, reserve, show, send, lines, title } = kit;

thing("server", { shape: "server", at: [13, 4], size: [3.2, 4.2], label: "server" });
thing("db", { shape: "database", at: [26, 4], label: "database" });
wire("query", "server", "db", { tone: "system" });

title(-0.6, "Cache", "keep the answer nearby");
reserve(-0.6, "db");
show(-0.6, "server");
show(T("s1", "database"), ["db", "query"]);
send(T("s2", "reads"), "row 42", "query", { back: true });
```

Mistakes stop the build with a message that names the object: a cue word the line never says, text that doesn't fit, a packet longer than its wire.

## Time

| | |
|---|---|
| `T("s3")`, `T("s3.end")` | a line's start or end; `T("b2")` a beat's |
| `T("s3", "cache")`, `T("s3", "cache", 2)` | when the word is spoken, first or second time |

Add or subtract seconds freely: `T("s3", "cache") + 0.4`. Times below 0 are fine: what is shown at `-0.6` is already there on the first frame.

## Things

All take `at: [x, y]` (top left) and, except notes and gauges, `size: [w, h]`. `ids` below means one id or a list.

| Call | Options |
|---|---|
| `thing(id, {shape, …})` | `label`, `mono`, `small`, `above` (label on top), `tone`, `icon`, `iconAt`, `iconSize`, `load` (0–1, server lights). Shapes, with default size: `server` 2.6×3.4, `database` 3×3.6, `phone` 3.4×6.4, `browser` 8×5.4, `balancer` 2.6×2.8, `queue` 7×1.5, `bucket` 3.2×3.4, `folder` 3×2.4, `file` 2.2×2.9, `person` 2×2.9, `machine` 4×3 (a box for any process: give it an icon). Leave 1 unit under a thing for its label |
| `card(id, {label, …})` | `sub`, `icon`, `mono`, `small`, `tone`. For what has no shape: steps, ideas, products. With an icon and h ≥ 3.4 the icon goes on top |
| `group(id, {title, …})` | A region behind things. Leave 1.2 units at the top for the title |
| `code(id, {src, …})` | `src` names a snippet in script.json (default: the id). `paint: {"word": "tone"}`. Up to about 14 lines; type shrinks to fit, and too small is an error |
| `table(id, {title, cols, rows, …})` | `slots` (the most rows it ever shows, the first ones included), `widths: [2, 1]`, `dimFirst` (grey first column), `accent`. Height: 1 unit for the title, 0.75 for `cols`, at least 0.8 per row |
| `note(id, {text, …})` | `at` is the baseline's left end. `anchor: "middle"`, `mono`, `tone`, `big` (title size, good for a counter). `stat: true` is one huge number, about 1.2 units wide per character |
| `gauge(id, {max, limit, value, …})` | `at` is the **centre**. `unit`, `label`, `format`, `r` |
| `crowd(id, {n, label, tone})` | dots that stand for many |
| `bars(id, {items: [["scan", 900, "bad"], …]})` | `format`, `max` |
| `plot(id, {x: [0, 10], y: [0, 5], fn, …})` | or `points`; `xLabel`, `yLabel`, `tone` |
| `raw(id, {svg, render})` | your own SVG in pixels inside the box; `render(g, t, shown)` redraws it from the time alone |
| `wire(id, from, to, {…})` | Ends: an id, `"code:54"` (that line), `"table:0"` (that row) or `[x, y]`. `tone`, `label`, `side: "below"`, `dashed`, `bow` (bend it by n units), `shift` (slide both ends n units along the edges), `leave: "down"`, `head: false` |
| `spread(n, {at, size, cols, gap, rowGap})` | returns n equal cells `{at, size}` |

**Icons** are named in script.json `"icons"`. `node scripts/stage.mjs icons <word>` searches Lucide outlines (`terminal`), product logos (`logos:postgresql`) and coloured objects (`fluent-emoji-flat:pizza`).

## Verbs

| | |
|---|---|
| `reserve(t, ids)` | dashed slot for a thing that comes later, or that just left (`hide` clears the slot, so call it after) |
| `show(t, ids, {stagger})` · `hide(t, ids)` | arrive · leave |
| `focus(t, ids)` · `focus(t)` | dim everything else on the board · end it. Name every wire and code window that should stay lit |
| `pulse(t, ids)` | "this one" |
| `tone(t, ids, tone)` | change its meaning |
| `mark(t, ids, "ok" \| "no" \| null)` | tick, cross, or none, at the corner of anything with a box |
| `kill(t, ids)` · `revive(t, ids)` | cross a thing out as broken · bring it back |
| `relabel(t, id, label, sub)` | new words on a thing, card or note |
| `move(t, id, {at, size})` | travel or resize; wires follow |
| `send(t, "label", wires, {tone, back, icon, dur})` | a named packet along one wire or a chain. **Returns its arrival time**: `const got = send(…); show(got, "row")` |
| `stream(t0, t1, wires, {every, back, tone})` | steady anonymous traffic |
| `lines(t, id, from, to)` · `lines(t, id)` | light code lines by the file's own numbers · light all |
| `edit(t, id, line, "gone" \| "new")` | strike a line · bring one in (hidden until then) |
| `addRow(t, id, values, at)` · `row(t, id, i, "hot" \| "gone" \| null)` · `cell(t, id, i, j, value, tone)` | tables. `at` inserts in the middle and pushes the others down. Rows are numbered from 0 in the order you created them, and keep that number when they move |
| `strike(t, id)` | cross out a note, such as an old number |
| `count(t, id, from, to, {format, dur})` · `gaugeTo(t, id, v)` · `load(t, ids, 0.9)` · `tint(t, crowd, share, tone)` | amounts change. Count between numbers of similar size; for a huge jump, `strike` the old one and show the new |
| `title(t, term, gloss)` | replaces the last one |
| `think(t, seconds)` | a line under the title runs out while nobody speaks: start it at `T("s3.end") + 0.2` and give line s3 a `pause` a little longer |

## Boards and camera

`board("name")` starts a board; things created after it belong to it. The first board opens the video. Call `board` again with the same name to add to it. Boards keep their state while the camera is away. Call camera verbs in time order.

| | |
|---|---|
| `enter(t, thing, board)` · `back(t)` | the thing's box grows into the board · returns to it |
| `pan(t, board, "right")` | slide to another board (`left`, `up`, `down`) |
| `look(t, ids)` · `look(t)` | closer on these · the whole board |

## Lint

| Rule | Usual fix |
|---|---|
| `nothing-happens` | the line needs an action, or the line isn't needed |
| `wires-cross` | reorder things so wires run side by side, or show fewer at once |
| `wire-through-box`, `wire-through-text` | move the thing; or `bow`, `shift`, `side` |
| `text-overlap`, `box-overlap`, `group-edge` | more room. A small card fully inside a thing is fine |
| `safe-area`, `text-size` | move in; bigger; fewer lines of code; `look` |
| `blank-frame` | show or `reserve` the board's first things before the camera arrives; at the start use a time below 0 |
| `only-slots` | empty slots alone teach nothing: `show` one real thing as the camera arrives |
| `empty-frame` | bigger things, `reserve` what is coming, or `look` |
| `still-picture` | often the script: a long stretch with nothing to see |
| `words` | say it instead |

Overlaps are checked while the camera rests. For camera moves, look at a `--strip`.
