#!/usr/bin/env node
/* stage.mjs: everything between a scene and an MP4.
 *
 *   stage.mjs new    <dir>                      start a video folder
 *   stage.mjs still  <dir> [--at 3.2,s4,s7@0.5] [--every 4] [--strip s4:2]   pictures and one contact sheet
 *   stage.mjs lint   <dir>                      check the rules a machine can check; exit 1 on any error
 *   stage.mjs render <dir> [--fps 30] [--from 10 --to 20]                    MP4 with the narration, plus an .srt
 *   stage.mjs icons  <words>                    search the icon sets
 *
 * Needs Node 20+, ffmpeg and Chrome. Its npm packages install once into ~/.cache/explain-video.
 */
import { execFileSync, spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DEPS = { "puppeteer-core": "26.3.0", shiki: "4.8.3", "@iconify-json/lucide": "1.2.170", "@iconify-json/logos": "1.2.21", "@iconify-json/fluent-emoji-flat": "1.2.6" };
const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets");
const CACHE = path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "explain-video");
const die = (m) => { console.error(`error: ${m}`); process.exit(1); };
const [cmd, target, ...rest] = process.argv.slice(2);
const opt = (name, dflt) => { const i = rest.indexOf(`--${name}`); return i < 0 ? dflt : rest[i + 1]; };

function deps() {
  const want = Object.entries(DEPS), have = (p, v) => { try { return JSON.parse(fs.readFileSync(path.join(CACHE, "node_modules", p, "package.json"))).version === v; } catch { return false; } };
  if (!want.every(([p, v]) => have(p, v))) {
    fs.mkdirSync(CACHE, { recursive: true });
    console.error(`installing ${want.length} packages into ${CACHE} (once)`);
    execFileSync("npm", ["install", "--prefix", CACHE, "--no-audit", "--no-fund", "--ignore-scripts", "--loglevel=error", ...want.map(([p, v]) => `${p}@${v}`)], { stdio: ["ignore", 2, 2] });
  }
  return createRequire(path.join(CACHE, "x.js"));
}
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const iconSet = (req, set) => { try { return read(req.resolve(`@iconify-json/${set}/icons.json`)); } catch { die(`no icon set "${set}". Have: lucide logos fluent-emoji-flat`); } };

// ---------------------------------------------------------------- data.js: what the scene may use
async function build(dir) {
  const req = deps(), script = read(path.join(dir, "script.json")), tf = path.join(dir, "timing.json");
  if (!fs.existsSync(tf)) die(`${tf} is missing. Run voice.py ${dir} --draft (guessed timing) or voice.py ${dir}`);
  const { timing, words, text } = read(tf), lines = script.beats.flatMap((b) => b.lines);
  if (JSON.stringify(text) !== JSON.stringify(lines.map((l) => l.text))) die("script.json changed since it was voiced. Run voice.py again");
  const icons = {};
  for (const name of script.icons || []) {
    const [set, n] = name.includes(":") ? name.split(":") : ["lucide", name], s = iconSet(req, set), i = s.icons[n] || s.icons[s.aliases?.[n]?.parent];
    if (!i) die(`no icon "${name}". Search: stage.mjs icons ${n}`);
    icons[name] = { body: i.body, width: i.width || s.width || 16, height: i.height || s.height || 16 };
  }
  const code = {}, specs = Object.entries(script.code || {});
  if (specs.length) {
    const { createHighlighter } = await import(pathToFileURL(req.resolve("shiki")).href);
    const KIND = { "#000001": "keyword", "#000002": "string", "#000003": "comment", "#000004": "number", "#000005": "fn", "#000006": "plain" };
    const theme = { name: "kinds", type: "dark", fg: "#000006", bg: "#000000", settings: [
      { settings: { foreground: "#000006" } }, { scope: ["keyword", "storage"], settings: { foreground: "#000001" } }, { scope: ["keyword.operator", "punctuation"], settings: { foreground: "#000006" } },
      { scope: ["keyword.operator.new", "keyword.operator.expression", "keyword.operator.logical.python"], settings: { foreground: "#000001" } }, { scope: ["string", "punctuation.definition.string"], settings: { foreground: "#000002" } },
      { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#000003" } }, { scope: ["constant.numeric", "constant.language"], settings: { foreground: "#000004" } }, { scope: ["entity.name.function", "support.function"], settings: { foreground: "#000005" } }] };
    const EXT = { py: "python", ts: "typescript", js: "javascript", mjs: "javascript", tsx: "tsx", jsx: "jsx", sh: "bash", go: "go", rs: "rust", sql: "sql", java: "java", rb: "ruby", c: "c", cpp: "cpp", cs: "csharp", yml: "yaml", yaml: "yaml", json: "json", html: "html", css: "css", kt: "kotlin", swift: "swift", php: "php", md: "markdown", toml: "toml", tf: "terraform" };
    const parsed = specs.map(([id, c]) => {
      if (c.pseudo) return { id, title: c.title || "pseudocode", start: 1, src: c.pseudo.join("\n"), lang: c.lang || "python" };
      const f = path.resolve(dir, c.file), [a, b] = String(c.lines).split("-").map(Number), all = fs.readFileSync(f, "utf8").split("\n");
      if (!(a >= 1 && (b || a) <= all.length)) die(`code "${id}": ${c.file} has ${all.length} lines, not ${c.lines}`);
      const cut = all.slice(a - 1, b || a).map((l) => l.replace(/\t/g, "  ")), pad = Math.min(...cut.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
      return { id, title: c.title || path.basename(f), start: a, src: cut.map((l) => l.slice(pad)).join("\n"), lang: c.lang || EXT[path.extname(f).slice(1)] || "text" };
    });
    const h = await createHighlighter({ themes: [theme], langs: [...new Set(parsed.map((p) => p.lang))].filter((l) => l !== "text") });
    for (const p of parsed) code[p.id] = { title: p.title, start: p.start, lines: h.codeToTokensBase(p.src, { lang: p.lang, theme: "kinds" }).map((l) => l.map((k) => ({ t: k.content, k: KIND[k.color?.toLowerCase()] || "plain" }))) };
    h.dispose();
  }
  // The kit stays in the skill; .build is rewritten every time, so a kit fix reaches every video.
  const out = path.join(dir, ".build"); fs.mkdirSync(out, { recursive: true });
  for (const f of ["index.html", "kit.js", "fonts/serif.woff2", "fonts/mono.woff2"]) fs.copyFileSync(path.join(ASSETS, f), path.join(out, path.basename(f)));
  fs.copyFileSync(path.join(dir, "scene.js"), path.join(out, "scene.js"));
  fs.writeFileSync(path.join(out, "data.js"), `window.DATA = ${JSON.stringify({ timing, words, icons, code })};\n`);
  return { req, script, timing, words, lines };
}

// ---------------------------------------------------------------- browser
const chrome = () => process.env.CHROME || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => fs.existsSync(p)) || die("Chrome not found. Set CHROME=/path/to/chrome");
async function open(req, dir) {
  const { default: pp } = await import(pathToFileURL(req.resolve("puppeteer-core")).href);
  const browser = await pp.launch({ executablePath: chrome(), headless: true, args: ["--allow-file-access-from-files", "--force-color-profile=srgb", "--hide-scrollbars", "--font-render-hinting=none"] });
  const page = await browser.newPage(); await page.setViewport({ width: 1920, height: 1080 });
  await page.goto(pathToFileURL(path.join(dir, ".build", "index.html")).href);
  const err = await page.evaluate(() => window.ready.then(() => null, (e) => `${e.message}\n${(e.stack || "").split("\n").filter((l) => /scene\.js/.test(l)).slice(0, 2).join("\n")}`));
  if (err) { await browser.close(); die(`scene.js: ${err}`); }
  return { browser, page };
}
const snap = (page, t, o) => page.evaluate((t) => window.stage.render(t), t).then(() => page.screenshot({ optimizeForSpeed: true, ...o }));
function moment(s, timing) { // 12.5 · s4 · s4.end · s4@0.5 · s4+0.8
  if (/^[\d.]+$/.test(s)) return +s;
  const m = s.match(/^(\w+?(?:\.end)?)(?:@([\d.]+))?([+-][\d.]+)?$/); if (!m || timing[m[1]] === undefined) die(`unknown moment "${s}"`);
  return timing[m[1]] + (m[2] ? +m[2] * (timing[m[1] + ".end"] - timing[m[1]]) : 0) + +(m[3] || 0);
}

async function still(dir) {
  const { req, timing, script } = await build(dir), { browser, page } = await open(req, dir), out = path.join(dir, "stills"); let at;
  if (opt("strip")) { const [m, len = 1.5] = opt("strip").split(":"), t0 = moment(m, timing); at = Array.from({ length: 9 }, (_, i) => t0 + (i * +len) / 8); }
  else if (opt("at")) at = opt("at").split(",").map((s) => moment(s, timing));
  else if (opt("every")) at = Array.from({ length: Math.ceil(timing.DUR / +opt("every")) }, (_, i) => i * +opt("every") + 0.5);
  else at = script.beats.flatMap((b) => b.lines).map((l) => timing[l.id + ".end"] - 0.05); // the finished picture of every line
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
  for (const [i, t] of at.entries()) await snap(page, Math.min(t, timing.DUR - 0.02), { path: path.join(out, `${String(i + 1).padStart(3, "0")}-${t.toFixed(2)}s.png`) });
  await browser.close();
  const files = fs.readdirSync(out).sort(), n = files.length;
  if (n > 1) for (let i = 0; i < n; i += 9) { // sheets of nine
    const part = files.slice(i, i + 9), cols = part.length < 5 ? 2 : 3, f = path.join(out, `sheet-${i / 9 + 1}.png`);
    execFileSync("ffmpeg", ["-v", "error", "-y", ...part.flatMap((p) => ["-i", path.join(out, p)]), "-filter_complex", `${part.map((p, j) => `[${j}]scale=960:-1,pad=iw+6:ih+6:3:3:0x555555[v${j}]`).join(";")};${part.map((_, j) => `[v${j}]`).join("")}${part.length > 1 ? `xstack=inputs=${part.length}:fill=black:layout=${part.map((_, j) => `${Array(j % cols).fill("w0").join("+") || 0}_${Array(Math.floor(j / cols)).fill("h0").join("+") || 0}`).join("|")}` : "copy"}`, "-frames:v", "1", f]);
    console.log(`${f}  ${part.map((p) => p.slice(4, -4)).join(" ")}`);
  } else console.log(path.join(out, files[0]));
}

// ---------------------------------------------------------------- lint
// Do two wires cut through each other? Meeting at a shared end is fine, so crossings within 40 px of an end do not count.
const cross = (p, q) => {
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), tips = [p[0], p.at(-1), q[0], q.at(-1)];
  for (let i = 1; i < p.length; i++) for (let j = 1; j < q.length; j++) {
    const [a, b, c, d] = [p[i - 1], p[i], q[j - 1], q[j]];
    if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0 && tips.every((e) => Math.hypot(e[0] - a[0], e[1] - a[1]) > 40)) return true;
  }
  return false;
};
async function lint(dir) {
  const { req, timing, lines } = await build(dir), { browser, page } = await open(req, dir);
  const events = await page.evaluate(() => window.stage.events.map(({ verb, t, dur }) => ({ verb, t, dur }))), DUR = timing.DUR;
  const ends = events.flatMap((e) => [e.t + Math.min(e.dur, 3) + 0.06, e.t + e.dur / 2]), ticks = Array.from({ length: Math.ceil(DUR / 0.5) }, (_, i) => i * 0.5);
  const at = [...new Set([...ends, ...ticks].filter((t) => t >= 0 && t < DUR).map((t) => +t.toFixed(2)))].sort((a, b) => a - b);
  const found = new Map(), add = (level, rule, key, t, msg) => { const k = rule + key, f = found.get(k); if (f) f.to = t; else found.set(k, { level, rule, t, to: t, msg }); };
  const hit = (a, b, p = 0) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > p && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > p;
  const fills = []; let bare = null;
  for (const t of at) {
    const s = await page.evaluate((t) => window.stage.inspect(t), t); if (s.moving) continue;
    const vis = s.texts.filter((x) => x.alpha > 0.5), busy = events.some((e) => t > e.t && t < e.t + e.dur - 0.01 && e.verb === "move"), shrink = (r) => ({ x: r.x + 2, y: r.y + r.h * 0.18, w: r.w - 4, h: r.h * 0.64 });
    for (const x of vis) {
      if (x.kind !== "packet" && !(s.close && x.kind !== "title") && (x.x < 60 || x.x + x.w > 1860 || x.y < 36 || x.y + x.h > 1050)) add("error", "safe-area", x.id, t, `"${x.text}" (${x.id}) is too close to the frame edge`);
      if (x.kind !== "packet" && x.px < 23) add("error", "text-size", x.id, t, `"${x.text}" (${x.id}) is ${x.px.toFixed(0)} px on screen; 24 is the least a viewer can read`);
    }
    if (!busy) {
      const T = s.texts.filter((x) => x.alpha > 0.15 && x.kind !== "packet");
      T.forEach((a, i) => { for (const b of T.slice(i + 1)) if (a.id !== b.id && hit(shrink(a), shrink(b), 1)) add("error", "text-overlap", a.id + b.id, t, `"${a.text}" (${a.id}) and "${b.text}" (${b.id}) overlap`); });
      const solid = s.boxes.filter((b) => b.kind !== "group" && b.alpha > 0.15);
      solid.forEach((a, i) => { for (const b of solid.slice(i + 1)) if (hit(a, b, 6)) { const [x, y] = [a, b].map((q) => q.w * q.h); const inside = (p, q) => p.x >= q.x - 8 && p.y >= q.y - 8 && p.x + p.w <= q.x + q.w + 8 && p.y + p.h <= q.y + q.h + 8; if (!(x < y ? inside(a, b) : inside(b, a))) add("error", "box-overlap", a.id + b.id, t, `${a.id} and ${b.id} overlap`); } });
      for (const g of s.boxes.filter((b) => b.kind === "group" && b.alpha > 0.15)) for (const b of solid) if (hit(g, b, 6) && !(b.x >= g.x && b.y >= g.y && b.x + b.w <= g.x + g.w && b.y + b.h <= g.y + g.h)) add("error", "group-edge", g.id + b.id, t, `${b.id} crosses the border of group ${g.id}`);
      const wires = s.wires.filter((w) => w.alpha > 0.5);
      wires.forEach((a, i) => { const over = wires.slice(i + 1).filter((b) => cross(a.pts, b.pts)).map((b) => b.id); if (over.length) add("warning", "wires-cross", a.id, t, `wire ${a.id} crosses ${over.join(", ")}`); });
      for (const w of s.wires.filter((w) => w.alpha > 0.15)) {
        for (const b of solid) if (!w.ends.includes(b.id) && w.pts.some(([x, y]) => x > b.x + 6 && x < b.x + b.w - 6 && y > b.y + 6 && y < b.y + b.h - 6)) add("error", "wire-through-box", w.id + b.id, t, `wire ${w.id} runs through ${b.id}`);
        for (const x of T) if (w.pts.some(([px, py]) => px > x.x + 2 && px < x.x + x.w - 2 && py > x.y + x.h * 0.22 && py < x.y + x.h * 0.8)) add("error", "wire-through-text", w.id + x.id + x.text, t, `wire ${w.id} runs through "${x.text}" (${x.id})`);
      }
    }
    const pic = [...s.slots.map((b) => ({ ...b, alpha: 1 })), ...s.boxes, ...s.texts.filter((x) => x.kind !== "title")].filter((b) => b.alpha > 0.1);
    if (pic.length > s.slots.length || !pic.length) bare = null; else if (t - (bare ??= t) > 2) add("warning", "only-slots", bare, bare, "nothing but empty slots for over 2 seconds; bring the first real thing in with the camera");
    if (pic.length) { const x0 = Math.min(...pic.map((b) => b.x)), x1 = Math.max(...pic.map((b) => b.x + b.w)), y0 = Math.min(...pic.map((b) => b.y)), y1 = Math.max(...pic.map((b) => b.y + b.h)); fills.push({ t, w: (x1 - x0) / 1740, h: (y1 - y0) / 860 }); }
    else if (t < 0.4 || t > 0.6) add("error", "blank-frame", t < 0.4 ? "start" : Math.round(t / 4), t, t < 0.4 ? "the video opens on an empty frame; start the first show before 0, such as show(-0.6, …)" : "the board is empty; show or reserve its first things before the camera arrives");
    const prose = vis.filter((x) => x.kind === "note").reduce((n, x) => n + x.text.split(/\s+/).filter(Boolean).length, 0);
    if (prose > 14) add("warning", "words", "", t, `${prose} words of notes on screen; the voice carries sentences, notes carry names and numbers`);
  }
  await browser.close();
  // composition: a line's finished picture should use the frame
  for (const l of lines) {
    const a = timing[l.id], z = timing[l.id + ".end"], f = fills.filter((q) => q.t <= z).at(-1);
    if (f && z > DUR * 0.12 && (f.h < 0.55 || f.w < 0.5)) add("warning", "empty-frame", l.id, z, `line ${l.id}: the picture uses ${Math.round(Math.min(1, f.w) * 100)} % of the width and ${Math.round(Math.min(1, f.h) * 100)} % of the height. Make things bigger, reserve what is coming, or look() closer`);
    if (!events.some((e) => (e.t >= a - 0.4 && e.t < z) || (["send", "stream", "think"].includes(e.verb) && e.t < z && e.t + e.dur > a))) add("error", "nothing-happens", l.id, a, `line ${l.id} ("${l.text.slice(0, 50)}") changes nothing on screen`);
  }
  const act = events.filter((e) => e.t < DUR).sort((a, b) => a.t - b.t); let last = 0;
  for (const e of [...act, { t: timing.END ?? DUR, dur: 0 }]) { if (e.t - last > 7) add("warning", "still-picture", last.toFixed(1), last, `nothing moves for ${(e.t - last).toFixed(1)} s`); last = Math.max(last, e.t + e.dur); }
  for (const e of act) if (e.verb === "think") {
    const l = lines.find((l) => timing[l.id] < e.t + e.dur - 0.2 && timing[l.id + ".end"] > e.t + 0.2);
    if (l) add("error", "think-time", `talk${e.t}`, e.t, `the thinking pause runs into line ${l.id}. Set "pause" on the line before it to at least the seconds in think()`);
    if (e.dur < 3) add("error", "think-time", String(e.t), e.t, `a ${e.dur.toFixed(1)} s pause is too short to think; use 3 to 6`);
  }
  const all = [...found.values()].sort((a, b) => (a.level === b.level ? a.t - b.t : a.level === "error" ? -1 : 1));
  for (const f of all) console.log(`${f.level.padEnd(7)} ${f.rule.padEnd(17)} ${f.t.toFixed(1)}${f.to > f.t + 0.3 ? `-${f.to.toFixed(1)}` : ""} s  ${f.msg}`);
  const errors = all.filter((f) => f.level === "error").length;
  console.log(`${errors} errors, ${all.length - errors} warnings, ${at.length} moments checked, ${DUR.toFixed(0)} s of video`);
  process.exitCode = errors ? 1 : 0;
}

// ---------------------------------------------------------------- render
async function render(dir) {
  const { req, timing, script, lines, words } = await build(dir), fps = +opt("fps", 30), from = +opt("from", 0), to = Math.min(+opt("to", timing.DUR), timing.DUR), total = Math.round((to - from) * fps);
  const N = Math.max(1, Math.min(+opt("workers", Math.max(2, Math.floor(os.cpus().length / 2))), Math.ceil(total / 30))), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "explain-")), started = Date.now(); let done = 0;
  try {
    await Promise.all(Array.from({ length: N }, async (_, w) => {
      const a = Math.floor((total * w) / N), z = Math.floor((total * (w + 1)) / N), { browser, page } = await open(req, dir);
      const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(fps), "-i", "-", "-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-threads", "2", path.join(tmp, `${String(w).padStart(3, "0")}.mp4`)], { stdio: ["pipe", "inherit", "inherit"] });
      const closed = new Promise((ok, no) => ff.on("close", (c) => (c ? no(new Error(`ffmpeg exited with ${c}`)) : ok())));
      for (let i = a; i < z; i++) {
        const buf = await snap(page, from + i / fps, { type: "jpeg", quality: 96 });
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
        if (++done % (fps * 10) === 0) console.error(`${Math.round((done / total) * 100)} %  ${((Date.now() - started) / 1000).toFixed(0)} s`);
      }
      ff.stdin.end(); await closed; await browser.close();
    }));
    const name = (script.title || path.basename(path.resolve(dir))).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), out = path.join(dir, from || to < timing.DUR ? `${name}-${from}-${to}.mp4` : `${name}.mp4`), audio = path.join(dir, "narration.mp3");
    fs.writeFileSync(path.join(tmp, "list.txt"), Array.from({ length: N }, (_, w) => `file '${String(w).padStart(3, "0")}.mp4'`).join("\n"));
    const sound = fs.existsSync(audio); if (!sound) console.error("no narration.mp3: the video is silent");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-i", path.join(tmp, "list.txt"), ...(sound ? ["-ss", String(from), "-t", String(to - from), "-i", audio, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k"] : []), "-c:v", "copy", "-movflags", "+faststart", out]);
    if (!from && to >= timing.DUR) fs.writeFileSync(out.replace(/mp4$/, "srt"), srt(lines, timing, words));
    console.log(`${out}  ${(to - from).toFixed(1)} s, rendered in ${((Date.now() - started) / 1000).toFixed(0)} s`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
function srt(lines, timing, words) { // captions stay out of the picture: printed narration competes with the voice
  const c = (t) => { const ms = Math.round(t * 1000), p = (v, n = 2) => String(v).padStart(n, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; }; let n = 0;
  return lines.flatMap((l) => { const w = words[l.id], out = [], all = l.text.length, room = Math.ceil(all / Math.ceil(all / 78)) + 6; for (let i = 0; i < w.length; ) { let j = i, len = 0; while (j < w.length && len + w[j].w.length < room) len += w[j++].w.length + 1; if (j === i) j++; out.push(`${++n}\n${c(w[i].t)} --> ${c(j < w.length ? w[j].t : timing[l.id + ".end"])}\n${w.slice(i, j).map((q) => q.w).join(" ")}\n`); i = j; } return out; }).join("\n");
}

function create(dir) {
  if (fs.existsSync(path.join(dir, "scene.js"))) die(`${dir} already holds a video`);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of ["example/script.json", "example/scene.js"]) fs.copyFileSync(path.join(ASSETS, f), path.join(dir, path.basename(f)));
  console.log(`${dir}: now write script.json, then voice.py, then scene.js (both files hold a small working example)`);
}
function icons(words) {
  const req = deps();
  for (const set of ["lucide", "logos", "fluent-emoji-flat"]) { const s = iconSet(req, set), hits = [...Object.keys(s.icons), ...Object.keys(s.aliases || {})].filter((n) => words.every((w) => n.includes(w))).slice(0, 25); if (hits.length) console.log(hits.map((h) => (set === "lucide" ? h : `${set}:${h}`)).join("  ")); }
}

const dir = target && path.resolve(target);
if (!cmd || !target) { console.error(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("*/")[0].replace(/^.*?\/\* ?/s, "").replace(/^ \* ?/gm, "")); process.exit(2); }
await ({ new: create, still, lint, render }[cmd]?.(dir) ?? (cmd === "icons" ? icons([target, ...rest]) : ["new", "still", "lint", "render"].includes(cmd) ? 0 : die(`unknown command "${cmd}"`)));
