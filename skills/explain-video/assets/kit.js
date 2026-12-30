/* kit.js: the scene kit of explain-video. How to use it: references/kit.md.
 *
 * Every frame is a pure function of time: verbs only write keyframes, render(t) reads them. Any moment
 * renders on its own, so stills, the linter and parallel rendering all see the same picture.
 * Positions are grid units: 1 unit = 60 px, the frame is 32 x 18.
 */
(() => {
  const U = 60, W = 1920, H = 1080, NS = "http://www.w3.org/2000/svg";
  // One colour, one meaning, in every video. White is structure: colour says what a thing means right now.
  const TONE = { plain: "#ededed", data: "#f0bb54", system: "#53bdcf", around: "#a98bfa", good: "#5fc97a", bad: "#fe6f73" };
  const INK = "#ededed", SOFT = "#a3a3a3", GROUND = "#181818", PANEL = "#1f2123", HEAD = "#282a2d", HAIR = "#4a4d52";
  const FS = { small: 28, body: 34, title: 52, stat: 120 };  // the whole type scale
  const SERIF = "Explain Serif", MONO = "Explain Mono";      // serif: a person says it. mono: a machine says it.
  const DIM = 0.22, LEAD = 0.12;                             // pictures start just before their word
  const DATA = window.DATA;

  const fail = (m) => { throw new Error(m); };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const EASE = {
    in: (p) => p ** 3,                                                      // leaving: accelerate
    out: (p) => 1 - (1 - p) ** 4,                                           // arriving: decelerate
    move: (p) => (p < 0.5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2),        // travelling, camera
    soft: (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2),         // steady change
    flat: (p) => p,                                                         // constant flow
  };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
  const css = (c, a = 1) => `rgba(${c.map(Math.round).join(",")},${a})`;
  const over = (c, a, g = GROUND) => css(mix(rgb(g), c, a)); // a tint as an opaque colour, so lines never show through
  const toneOf = (n) => rgb(TONE[n] || fail(`unknown tone "${n}". Have: ${Object.keys(TONE).join(" ")}`));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  function el(tag, attrs = {}, parent) {
    const e = document.createElementNS(NS, tag);
    set(e, attrs);
    if (parent) parent.appendChild(e);
    return e;
  }
  function set(e, attrs) { for (const k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function text(parent, str, size, fill, o = {}) {
    const e = el("text", { "font-family": o.mono ? MONO : SERIF, "font-size": o.mono ? size * 0.92 : size, fill, "font-weight": o.weight || 400, "text-anchor": o.anchor || "start", x: o.x || 0, y: o.y || 0 }, parent);
    e.textContent = str;
    return e;
  }
  const ruler = document.createElement("canvas").getContext("2d");
  const wide = (str, size, o = {}) => { ruler.font = `${o.weight || 400} ${o.mono ? size * 0.92 : size}px "${o.mono ? MONO : SERIF}"`; return ruler.measureText(String(str)).width; };

  // A value over time. Keys may overlap: each one pulls the value on from wherever it is.
  class Track {
    constructor(v) { this.v0 = v; this.keys = []; }
    to(t, v, dur = 0, ease = "out") { this.keys.push({ t, v, dur, e: EASE[ease] }); this.keys.sort((a, b) => a.t - b.t); return this; }
    at(t) {
      let v = this.v0;
      for (const k of this.keys) {
        if (t < k.t) break;
        const p = k.dur ? k.e(clamp((t - k.t) / k.dur)) : 1;
        v = Array.isArray(k.v) ? mix(v, k.v, p) : typeof k.v === "number" ? lerp(v, k.v, p) : k.v;
      }
      return v;
    }
  }

  // ---------------------------------------------------------------- stage
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H });
  const defs = el("defs", {}, svg), boardsG = el("g", {}, svg), overlay = el("g", {}, svg);
  document.documentElement.style.background = GROUND;
  document.body.append(svg);
  const boards = new Map(), objs = new Map(), events = [], moves = [];
  let cur = null;
  const log = (verb, t, dur, ids = []) => { if (!Number.isFinite(t)) fail(`${verb}: time is not a number`); events.push({ verb, t, dur, ids: [].concat(ids) }); };
  const get = (id) => objs.get(id) || fail(`no object "${id}"`);
  const list = (ids) => [].concat(ids).map(get);

  function board(name) {
    if (boards.has(name)) return void (cur = boards.get(name)); // go back to a board to add more
    const g = el("g", { "data-board": name }), clip = el("clipPath", { id: `clip-${name}` }, defs);
    const cr = el("rect", { x: 0, y: 0, width: W, height: H }, clip), outer = el("g", { "clip-path": `url(#clip-${name})` }, g), inner = el("g", {}, outer);
    el("rect", { x: -W, y: -H, width: 3 * W, height: 3 * H, fill: GROUND }, inner);
    const content = ["groups", "wires", "things", "packets"].map((n) => el("g", { class: n }, inner));
    const frame = el("rect", { fill: "none", "stroke-width": 4, opacity: 0 }, g);
    boardsG.appendChild(g);
    boards.set(name, (cur = { name, g, cr, inner, frame, content, cam: new Track([W / 2, H / 2, 1]) }));
  }

  class Obj {
    constructor(id, kind, layer, o = {}) {
      if (objs.has(id)) fail(`two objects are called "${id}"`);
      if (!cur) board("main");
      Object.assign(this, { id, kind, o, board: cur, show: new Track(0), dim: new Track(1), pulse: new Track(0), tone: new Track(toneOf(o.tone || "plain")) });
      this.g = el("g", { "data-id": id }, cur.content[layer]);
      objs.set(id, this);
    }
    enterDur() { return 0.55; }
    alpha(t) { return clamp(this.show.at(t) * 1.6 - 0.2) * this.dim.at(t); }
    render(t) {
      const s = this.show.at(t), slot = this.slot ? this.slot.at(t) * clamp(1 - s * 2) : 0;
      this.g.setAttribute("display", s <= 0.001 && slot <= 0.001 ? "none" : "inline");
      if (this.dash) this.drawSlot(t, slot);
      if (s <= 0.001 && slot <= 0.001) return;
      this.g.setAttribute("opacity", this.dim.at(t));
      this.draw(t, s);
    }
  }

  // Everything with a box. The box is animated, so text never stretches and wires stay attached.
  class Box extends Obj {
    constructor(id, kind, layer, o) {
      super(id, kind, layer, o);
      const [x, y] = o.at || fail(`${id}: needs at:[x,y]`), [w, h] = o.size;
      this.geo = new Track([x * U, y * U, w * U, h * U]);
      this.slot = new Track(0);
      this.dash = el("rect", { rx: 14, fill: "none", stroke: HAIR, "stroke-width": 2.5, "stroke-dasharray": "10 9" }, this.g);
      this.rect = el("rect", { rx: o.rx ?? 12 }, this.g);
      this.body = el("g", {}, this.g);
    }
    box(t) { const [x, y, w, h] = this.geo.at(t); return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, foot: y + h }; }
    drawSlot(t, k) { const b = this.box(t); set(this.dash, { x: b.x, y: b.y, width: b.w, height: b.h, opacity: k }); }
    outline(t, s, { width = 3, fill = 0, line = 1, base = PANEL } = {}) {
      const b = this.box(t), c = this.tone.at(t), p = this.pulse.at(t), k = p * 6, d = clamp(s / 0.8), len = 2 * (b.w + b.h);
      set(this.rect, {
        x: b.x - k, y: b.y - k, width: b.w + 2 * k, height: b.h + 2 * k, stroke: over(c, line), "stroke-width": width + p * 3,
        fill: over(c, fill + p * 0.1, base), "fill-opacity": clamp(s * 2.5), "stroke-dasharray": d < 1 ? `${len * d} ${len}` : "none", opacity: s > 0 ? 1 : 0,
      });
      if (this.seal) this.seal.draw(t, b);
      set(this.body, { opacity: clamp((s - 0.35) / 0.5), transform: `translate(${b.x},${b.y})` });
      return { b, c };
    }
  }
  const outlineOnly = { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" };
  const iconInto = (parent, name) => {
    const i = DATA.icons[name] || fail(`no icon "${name}" in script.json "icons"`), g = el("g", {}, parent), inner = el("g", {}, g);
    inner.innerHTML = i.body; return { g, inner, w: i.width, h: i.height, line: /currentColor/.test(i.body) };
  };

  // A card: label, optional icon and sub-label. For steps, files, ideas: things with no shape of their own.
  class Card extends Box {
    constructor(id, o) {
      super(id, "card", 2, { size: [6, 2.4], ...o });
      this.label = new Track(o.label ?? id); this.sub = new Track(o.sub ?? "");
      this.fs = o.small ? FS.small : FS.body;
      this.ic = o.icon && iconInto(this.body, o.icon);
      this.t1 = text(this.body, "", this.fs, INK, { mono: o.mono, weight: 500 });
      this.t2 = text(this.body, "", FS.small, SOFT, { mono: o.subMono });
      this.seal = new Seal(this.g);
      this.fits(this.label.v0, this.sub.v0);
    }
    stacked(b) { return this.ic && b.h >= 3.4 * U; }
    fits(label, sub = "") {
      const b = this.box(0), ico = this.ic && !this.stacked(b) ? this.fs * 1.3 + 18 : 0;
      const need = Math.max(wide(label, this.fs, { mono: this.o.mono, weight: 500 }) + ico, wide(sub, FS.small, { mono: this.o.subMono })) + 0.8 * U;
      if (need > b.w + 1) fail(`${this.id}: "${label}"${sub ? ` / "${sub}"` : ""} needs ${(need / U).toFixed(1)} units, the card is ${b.w / U} wide`);
    }
    draw(t, s) {
      const { b, c } = this.outline(t, s, { fill: this.tone.keys.length || this.o.tone ? 0.1 : 0 });
      const label = this.label.at(t), sub = this.sub.at(t), mono = this.o.mono, lw = wide(label, this.fs, { mono, weight: 500 }), sw = wide(sub, FS.small, { mono: this.o.subMono });
      this.t1.textContent = label; this.t2.textContent = sub;
      let ih = 0, ix, iy, tx, ty;
      if (this.stacked(b)) {
        ih = Math.min(b.h - (sub ? 150 : 104), b.w * 0.5, 130); const top = (b.h - ih - 22 - this.fs - (sub ? 40 : 0)) / 2;
        ix = b.w / 2 - ih / 2; iy = top; tx = b.w / 2 - lw / 2; ty = top + ih + 22 + this.fs * 0.8;
      } else {
        ih = this.ic ? this.fs * 1.3 : 0; const gap = this.ic && label ? 18 : 0; tx = (b.w - ih - gap - lw) / 2 + ih + gap; ix = tx - gap - ih;
        const cy = b.h / 2 - (sub ? 20 : 0); iy = cy - ih / 2; ty = cy + this.fs * 0.32;
      }
      if (this.ic) { const k = ih / this.ic.h; set(this.ic.g, { transform: `translate(${ix},${iy}) scale(${k})`, color: css(c), "stroke-width": 1 }); if (this.ic.line) for (const e of this.ic.inner.querySelectorAll("[stroke-width]")) e.setAttribute("stroke-width", 3.2 / k); }
      set(this.t1, { x: tx, y: ty }); set(this.t2, { x: b.w / 2 - sw / 2, y: ty + 42 });
    }
  }

  // Verdict seal at a corner: colour and a tick or cross together, because colour alone is not enough.
  class Seal {
    constructor(parent) { this.k = new Track(0); this.kind = new Track("ok"); this.g = el("g", {}, parent); this.c = el("circle", { r: 21, stroke: GROUND, "stroke-width": 6 }, this.g); this.p = el("path", { ...outlineOnly, stroke: GROUND, "stroke-width": 5 }, this.g); }
    draw(t, b) {
      const k = this.k.at(t), ok = this.kind.at(t) === "ok";
      set(this.g, { transform: `translate(${b.x + b.w - 4},${b.y + 4}) scale(${k})`, opacity: k > 0.01 ? 1 : 0 });
      this.c.setAttribute("fill", ok ? TONE.good : TONE.bad); this.p.setAttribute("d", ok ? "M-9 1 L-3 7 L9 -6" : "M-7 -7 L7 7 M7 -7 L-7 7");
    }
  }

  // Things with a shape everybody knows. White outline, quiet inner detail, drawn in a w x h box.
  const P = (g, d, a = {}) => el("path", { d, class: "o", ...outlineOnly, ...a }, g);
  const R = (g, x, y, w, h, rx, a = {}) => el("rect", { x, y, width: w, height: h, rx, class: "o", ...outlineOnly, ...a }, g);
  const quiet = { class: "q", stroke: HAIR, "stroke-width": 2.5 };
  const SHAPES = {
    server: { size: [2.6, 3.4], draw(g, w, h) {
      R(g, 0, 0, w, h, 12, { fill: PANEL }); P(g, `M${w * 0.12} ${h * 0.09} h${w * 0.28}`, quiet); el("circle", { cx: w * 0.86, cy: h * 0.09, r: 4, fill: TONE.good }, g);
      const leds = [];
      for (let r = 0; r < 3; r++) {
        const y = h * (0.18 + r * 0.265), hh = h * 0.215; R(g, w * 0.09, y, w * 0.82, hh, 6, quiet);
        for (let i = 0; i < 5; i++) leds.push(el("circle", { cx: w * (0.2 + i * 0.095), cy: y + hh / 2, r: 4.2 }, g));
        for (let i = 0; i < 3; i++) P(g, `M${w * (0.73 + i * 0.055)} ${y + hh * 0.28} v${hh * 0.44}`, quiet);
      }
      return (t, o) => { const l = o.load.at(t), c = l > 0.85 ? TONE.bad : l > 0.6 ? TONE.data : TONE.good; leds.forEach((e, i) => set(e, { fill: hash(i + 31 * Math.floor(t * 2.5 + hash(i + o.n))) < l ? c : "#3a3d41" })); };
    } },
    database: { size: [3, 3.6], draw(g, w, h) {
      const e = h * 0.13;
      P(g, `M0 ${e} V${h - e} A${w / 2} ${e} 0 0 0 ${w} ${h - e} V${e}`, { fill: PANEL }); el("ellipse", { cx: w / 2, cy: e, rx: w / 2, ry: e, class: "o", ...outlineOnly, fill: HEAD }, g);
      for (const k of [0.37, 0.62]) P(g, `M0 ${h * k} A${w / 2} ${e} 0 0 0 ${w} ${h * k}`, quiet);
      for (const k of [0.4, 0.65, 0.88]) for (const [i, l] of [[0, 0.42], [1, 0.26]]) P(g, `M${w * 0.2} ${h * k - 7 + i * 15} h${w * l}`, { class: "q", stroke: TONE.system, "stroke-width": 3.5, opacity: 0.75 });
    } },
    phone: { size: [3.4, 6.4], draw(g, w, h) { R(g, 0, 0, w, h, 26, { fill: PANEL }); R(g, w * 0.07, h * 0.09, w * 0.86, h * 0.8, 8, quiet); P(g, `M${w * 0.4} ${h * 0.045} h${w * 0.2} M${w * 0.38} ${h * 0.945} h${w * 0.24}`, quiet); } },
    browser: { size: [8, 5.4], draw(g, w, h) { R(g, 0, 0, w, h, 12, { fill: PANEL }); P(g, `M0 46 H${w}`, quiet); for (const i of [0, 1, 2]) el("circle", { cx: 26 + i * 22, cy: 23, r: 5.5, fill: HAIR }, g); R(g, 104, 11, w - 130, 24, 12, quiet); } },
    balancer: { size: [2.6, 2.8], draw(g, w, h) {
      P(g, `M${w / 2} 0 L${w} ${h / 4} V${h * 0.75} L${w / 2} ${h} L0 ${h * 0.75} V${h / 4} Z`, { fill: PANEL });
      const a = { ...outlineOnly, class: "q", stroke: TONE.around, "stroke-width": 4 };
      P(g, `M${w * 0.24} ${h / 2} H${w * 0.74} M${w * 0.4} ${h / 2} Q${w * 0.5} ${h / 2} ${w * 0.52} ${h * 0.4} T${w * 0.72} ${h * 0.31} M${w * 0.4} ${h / 2} Q${w * 0.5} ${h / 2} ${w * 0.52} ${h * 0.6} T${w * 0.72} ${h * 0.69}`, a);
    } },
    queue: { size: [7, 1.5], draw(g, w, h) { R(g, 0, 0, w, h, 14, { fill: PANEL }); for (let i = 1; i < 5; i++) P(g, `M${(w * i) / 5} 12 V${h - 12}`, quiet); } },
    bucket: { size: [3.2, 3.4], draw(g, w, h) { const e = h * 0.1; P(g, `M0 ${e} L${w * 0.13} ${h - e * 0.6} A${w * 0.37} ${e * 0.8} 0 0 0 ${w * 0.87} ${h - e * 0.6} L${w} ${e}`, { fill: PANEL }); el("ellipse", { cx: w / 2, cy: e, rx: w / 2, ry: e, class: "o", ...outlineOnly, fill: HEAD }, g); } },
    folder: { size: [3, 2.4], draw(g, w, h) { P(g, `M0 ${h - 12} V12 Q0 0 12 0 H${w * 0.34} L${w * 0.45} ${h * 0.16} H${w - 12} Q${w} ${h * 0.16} ${w} ${h * 0.16 + 12} V${h - 12} Q${w} ${h} ${w - 12} ${h} H12 Q0 ${h} 0 ${h - 12} Z`, { fill: PANEL }); P(g, `M0 ${h * 0.34} H${w}`, quiet); } },
    file: { size: [2.2, 2.9], draw(g, w, h) { const c = w * 0.3; P(g, `M10 0 H${w - c} L${w} ${c} V${h - 10} Q${w} ${h} ${w - 10} ${h} H10 Q0 ${h} 0 ${h - 10} V10 Q0 0 10 0 Z`, { fill: PANEL }); P(g, `M${w - c} 0 V${c} H${w}`); for (const [k, l] of [[0.46, 0.6], [0.6, 0.6], [0.74, 0.38]]) P(g, `M${w * 0.2} ${h * k} h${w * l}`, quiet); } },
    person: { size: [2, 2.9], draw(g, w, h) { const r = w * 0.27; el("circle", { cx: w / 2, cy: r + 2, r, class: "o", ...outlineOnly, fill: PANEL }, g); P(g, `M${w * 0.06} ${h} V${h * 0.72} Q${w * 0.06} ${h * 0.5} ${w / 2} ${h * 0.5} T${w * 0.94} ${h * 0.72} V${h} Z`, { fill: PANEL }); } },
    machine: { size: [4, 3], draw(g, w, h) { R(g, 0, 0, w, h, 12, { fill: PANEL }); R(g, w * 0.08, h * 0.1, w * 0.84, h * 0.8, 6, quiet); } }, // a process or black box: put an icon in it
  };
  class Thing extends Box {
    constructor(id, o) {
      const S = SHAPES[o.shape] || fail(`${id}: no shape "${o.shape}". Have: ${Object.keys(SHAPES).join(" ")}`);
      super(id, "thing", 2, { size: S.size, ...o });
      const b = this.box(0);
      this.n = objs.size; this.load = new Track(o.load ?? 0.35); this.label = new Track(o.label ?? ""); this.w0 = b.w;
      this.art = el("g", {}, this.body); this.live = S.draw(this.art, b.w, b.h);
      this.outer = [...this.art.querySelectorAll(".o")]; this.lens = this.outer.map((e) => e.getTotalLength());
      this.ic = o.icon && iconInto(this.art, o.icon); this.icF = o.iconAt || [0.5, 0.55];
      this.t1 = text(this.body, "", o.small ? FS.small : FS.body, INK, { anchor: "middle", mono: o.mono });
      this.dead = new Track(0); this.x = el("path", { ...outlineOnly, stroke: TONE.bad, "stroke-width": 9 }, this.g); this.seal = new Seal(this.g);
    }
    box(t) { const b = super.box(t); b.foot = b.y + b.h + (this.o.label && !this.o.above ? 62 : 0); return b; }
    draw(t, s) {
      const b = this.box(t), c = this.tone.at(t), p = this.pulse.at(t), k = b.w / this.w0, x = this.dead.at(t);
      set(this.rect, { x: b.x, y: b.y, width: b.w, height: b.h, fill: "none", stroke: "none" });
      set(this.body, { transform: `translate(${b.x},${b.y})`, opacity: clamp(s * 3) });
      set(this.art, { transform: `translate(${b.w / 2},${b.h / 2}) scale(${k * (1 + p * 0.06)}) translate(${-this.w0 / 2},${-b.h / k / 2})`, opacity: 1 - x * 0.65 });
      const d = clamp(s / 0.85);
      this.outer.forEach((e, i) => set(e, { stroke: css(c), "stroke-width": 3.4 + p * 2, "stroke-dasharray": d < 1 ? `${this.lens[i] * d} ${this.lens[i]}` : "none" }));
      if (this.live) this.live(t, this);
      if (this.ic) { const ih = Math.min(this.w0, b.h / k) * (this.o.iconSize || 0.5), q = ih / this.ic.h; set(this.ic.g, { transform: `translate(${this.w0 * this.icF[0] - (this.ic.w * q) / 2},${(b.h / k) * this.icF[1] - ih / 2}) scale(${q})`, color: css(c), opacity: clamp((s - 0.4) * 2.5) }); if (this.ic.line) for (const e of this.ic.inner.querySelectorAll("[stroke-width]")) e.setAttribute("stroke-width", 3.4 / q); }
      this.t1.textContent = this.label.at(t); set(this.t1, { x: b.w / 2, y: this.o.above ? -22 : b.h + 44, opacity: clamp((s - 0.4) * 2.5), fill: this.o.tone || this.tone.keys.length ? css(mix(rgb(INK), c, 0.75)) : INK });
      const r = Math.min(b.w, b.h) * 0.3 * EASE.out(clamp(x));
      set(this.x, { d: `M${b.cx - r} ${b.cy - r} L${b.cx + r} ${b.cy + r} M${b.cx + r} ${b.cy - r} L${b.cx - r} ${b.cy + r}`, opacity: x > 0.01 ? 1 : 0 });
      this.seal.draw(t, b);
    }
  }

  class Group extends Box {
    constructor(id, o) { super(id, "group", 0, { rx: 16, ...o }); this.t1 = text(this.body, o.title || "", FS.small, SOFT, { x: 0.45 * U, y: 0.78 * U, mono: o.mono }); }
    draw(t, s) { const colour = this.o.tone || this.tone.keys.length, { c } = this.outline(t, s, { width: 2.5, line: colour ? 0.65 : 0.25, fill: colour ? 0.03 : 0, base: "#1b1c1d" }); this.t1.setAttribute("fill", colour ? css(c) : SOFT); }
  }

  const windowHead = (body, w, title, tone) => {
    el("path", { d: `M2 ${U * 0.85} V12 Q2 2 12 2 H${w - 12} Q${w - 2} 2 ${w - 2} 12 V${U * 0.85} Z`, fill: HEAD }, body);
    let tw = wide(title, FS.small, { mono: true }) + 48; if (tw > w - 96) fail(`window title "${title}" is too long`);
    if (w - 96 - tw < 70) tw = w - 104;
    for (const i of [0, 1, 2]) el("circle", { cx: 26 + i * 20, cy: U * 0.44, r: 5, fill: HAIR }, body);
    el("rect", { x: 94, y: 2, width: tw, height: U * 0.85 - 1, fill: PANEL }, body); el("rect", { x: 94, y: 1, width: tw, height: 4, fill: tone }, body);
    text(body, title, FS.small, INK, { mono: true, x: 118, y: U * 0.6 });
  };

  // Code: read from the real file and tokenised by Shiki at build time. Lines are addressed by the file's own numbers.
  class Code extends Box {
    constructor(id, o) {
      const src = DATA.code[o.src || id] || fail(`${id}: no snippet "${o.src || id}" in script.json "code"`);
      super(id, "code", 2, o);
      const b = this.box(0), n = src.lines.length, longest = Math.max(...src.lines.map((l) => l.reduce((s, k) => s + [...k.t].length, 0)));
      const numW = String(src.start + n - 1).length, head = 0.85 * U;
      this.fs = Math.min(FS.body, (b.w - 0.9 * U) / ((longest + numW + 2) * 0.6 * 0.92), (b.h - head - 0.45 * U) / (n * 1.55));
      if (this.fs < 25) fail(`${id}: code would be ${this.fs.toFixed(0)} px. Show fewer lines (${n}), a narrower cut (${longest} columns), or a bigger window`);
      this.lh = this.fs * 1.55; this.src = src; this.n = n; this.top = head + (b.h - head - n * this.lh) / 2;
      windowHead(this.body, b.w, src.title, TONE.data);
      this.band = el("rect", { x: 2, width: b.w - 4, fill: over(rgb(TONE.data), 0.2) }, this.body); this.bar = el("rect", { x: 2, width: 6, fill: TONE.data }, this.body);
      const x0 = 0.45 * U, x1 = x0 + (numW + 2) * this.fs * 0.92 * 0.6, map = o.paint || {};
      const SYN = { keyword: "#b9a9ee", string: "#dcc48d", comment: "#808080", number: "#dcc48d", fn: "#a9cfd8", plain: "#e2e2e2" };
      this.rows = src.lines.map((line, i) => {
        const g = el("g", {}, this.body), y = this.top + this.lh * (i + 0.5) + this.fs * 0.32;
        text(g, String(src.start + i).padStart(numW), this.fs, "#6a6a6a", { mono: true, x: x0, y }).dataset.skip = 1;
        const e = text(g, "", this.fs, INK, { mono: true, x: x1, y }), keys = Object.keys(map).sort((a, q) => q.length - a.length);
        const full = line.map((k) => k.t).join(""), role = new Array(full.length).fill(null);
        for (const k of keys) for (let j = full.indexOf(k); j >= 0; j = full.indexOf(k, j + k.length)) for (let q = j; q < j + k.length; q++) role[q] ||= map[k];
        let pos = 0;
        for (const k of line) { // split tokens where a painted word starts or ends
          let run = "", last;
          const flush = () => { if (run) set(el("tspan", {}, e), last ? { fill: TONE[last] || fail(`paint: unknown tone "${last}"`), "font-weight": 700 } : { fill: SYN[k.k] || SYN.plain }).textContent = run; run = ""; };
          for (const ch of k.t) { const r = role[pos++]; if (r !== last) { flush(); last = r; } run += ch; }
          flush();
        }
        const cut = el("path", { d: `M${x1} ${y - this.fs * 0.3} h${full.trimEnd().length * this.fs * 0.92 * 0.6}`, stroke: TONE.bad, "stroke-width": 3.5, opacity: 0 }, g), plus = el("rect", { x: 2, y: y - this.fs * 0.32 - this.lh / 2, width: 6, height: this.lh, fill: TONE.good, opacity: 0 }, g);
        return { g, cut, plus, here: new Track(1), gone: new Track(0), fresh: new Track(0) };
      });
      this.hot = new Track([0, 1]); this.on = new Track(0);
    }
    index(n) { const i = n - this.src.start; if (i < 0 || i >= this.n) fail(`${this.id}: line ${n} is not on screen (${this.src.start}-${this.src.start + this.n - 1})`); return i; }
    anchor(line, t) { const b = this.box(t), i = this.index(+line), y = b.y + this.top + i * this.lh; return { x: b.x, w: b.w, y, h: this.lh, cx: b.cx, cy: y + this.lh / 2, foot: y + this.lh }; }
    draw(t, s) {
      this.outline(t, s, { width: 2.5, line: this.tone.keys.length ? 0.9 : 0.3 });
      const [a, z] = this.hot.at(t), on = this.on.at(t), y = this.top + a * this.lh, h = Math.max(1, (z - a) * this.lh);
      set(this.band, { y, height: h, opacity: on }); set(this.bar, { y, height: h, opacity: on });
      this.rows.forEach((r, i) => {
        const inside = clamp(Math.min(i + 0.5 - a, z - i - 0.5) + 0.5), gone = r.gone.at(t);
        r.g.setAttribute("opacity", lerp(1, lerp(0.38, 1, inside), on) * r.here.at(t) * (1 - gone * 0.45)); r.cut.setAttribute("opacity", gone); r.plus.setAttribute("opacity", r.fresh.at(t));
      });
    }
  }

  // State the viewer can read: rows that arrive, change, turn hot or get struck out.
  class Table extends Box {
    constructor(id, o) {
      const slots = Math.max(o.slots || 0, o.rows?.length || 0) || fail(`${id}: give rows or slots`), headH = o.cols ? 0.75 : 0;
      super(id, "table", 2, { ...o, size: o.size || [9, 1.1 + headH + slots * 0.95 + 0.2] });
      const b = this.box(0), n = (o.cols || o.rows[0]).length;
      windowHead(this.body, b.w, o.title || id, TONE[o.accent || "system"]);
      const fr = o.widths || Array(n).fill(1), sum = fr.reduce((a, v) => a + v, 0), room = b.w - 0.9 * U; let x = 0.45 * U;
      this.xs = fr.map((f) => { const q = { x, w: (room * f) / sum }; x += q.w; return q; });
      this.y0 = (1 + headH) * U; this.rh = (b.h - this.y0 - 0.15 * U) / slots; this.slots = slots;
      if (this.rh < 46) fail(`${id}: rows would be ${this.rh.toFixed(0)} px high, 46 is the least. ${slots} rows need a height of ${((this.y0 + 0.15 * U + slots * 46) / U).toFixed(1)} units`);
      if (o.cols) { o.cols.forEach((c, i) => text(this.body, c, FS.small, SOFT, { x: this.xs[i].x, y: 1.45 * U })); el("path", { d: `M${0.3 * U} ${this.y0} H${b.w - 0.3 * U}`, stroke: HAIR, "stroke-width": 2 }, this.body); }
      this.rows = []; for (const r of o.rows || []) this.add(r, 0);
    }
    add(vals, t, at) {
      const i = this.rows.length, last = this.rows.length, y = this.y0 + i * this.rh, g = el("g", {}, this.body), w = this.box(0).w;
      if (i >= this.slots) fail(`${this.id}: it holds ${this.slots} rows and all are used. Set slots to the most rows it ever shows, the first ones included`);
      if (at !== undefined && !(at >= 0 && at <= last)) fail(`${this.id}: cannot insert at ${at}, there are ${last} rows`);
      if (at !== undefined) for (const r of this.rows) if (r.pos.at(1e9) >= at) r.pos.to(t, r.pos.at(1e9) + 1, 0.5, "move");
      const row = { i, pos: new Track(at ?? last), g, bg: el("rect", { x: 8, y: y + 3, width: w - 16, height: this.rh - 6, rx: 6, fill: "none", "stroke-width": 2.5 }, g), here: new Track(t ? 0 : 1), hot: new Track(0), gone: new Track(0), c: new Track(rgb(TONE.data)) };
      row.cells = vals.map((v, j) => ({ e: text(g, "", FS.body, INK, { mono: true, x: this.xs[j].x, y: y + this.rh / 2 + 11 }), v: new Track(String(v)), c: new Track(rgb(j || !this.o.dimFirst ? INK : SOFT)), f: new Track(1) }));
      row.cells.forEach((c, j) => this.fits(j, c.v.v0));
      row.cut = el("path", { d: `M${0.35 * U} ${y + this.rh / 2} H${w - 0.35 * U}`, stroke: TONE.bad, "stroke-width": 3.5 }, g);
      if (t) row.here.to(t, 1, 0.4);
      this.rows.push(row);
    }
    fits(j, v) { const w = wide(v, FS.body, { mono: true }); if (w > this.xs[j].w + 6) fail(`${this.id}: "${v}" needs ${(w / U).toFixed(1)} units, column ${j} has ${(this.xs[j].w / U).toFixed(1)}`); }
    row(i) { return this.rows[i] || fail(`${this.id}: no row ${i}`); }
    anchor(i, t) { const r = this.rows[i]; if (!r && !(+i >= 0 && +i < this.slots)) fail(`${this.id}: no row ${i}`); // a wire may wait for a row that comes later
      const b = this.box(t), y = b.y + this.y0 + (r ? r.pos.at(t) : +i) * this.rh; return { x: b.x, w: b.w, y, h: this.rh, cx: b.cx, cy: y + this.rh / 2, foot: y + this.rh }; }
    draw(t, s) {
      this.outline(t, s, { width: 2.5, line: this.o.tone || this.tone.keys.length ? 0.75 : 0.3 });
      for (const r of this.rows) {
        const gone = r.gone.at(t), hot = r.hot.at(t), c = r.c.at(t);
        set(r.g, { opacity: r.here.at(t) * (1 - gone * 0.55), transform: `translate(0,${(r.pos.at(t) - r.i) * this.rh})` }); r.cut.setAttribute("opacity", gone);
        set(r.bg, { fill: css(c, 0.16 * hot), stroke: css(c, hot) });
        for (const q of r.cells) { q.e.textContent = q.v.at(t); set(q.e, { fill: css(q.c.at(t)), opacity: q.f.at(t) }); }
      }
    }
  }

  // Words beside a thing (typed on, like someone writing on the board) or one big number.
  class Note extends Obj {
    constructor(id, o) {
      super(id, o.stat ? "stat" : "note", 2, o); if (!o.tone) this.tone.v0 = rgb(o.stat ? INK : SOFT);
      this.pos = new Track((o.at || fail(`${id}: needs at:[x,y]`)).map((v) => v * U)); this.size = o.stat ? FS.stat : o.big ? FS.title : FS.body;
      this.txt = new Track(o.text ?? ""); this.num = null; this.cut = new Track(0); this.e = el("g", {}, this.g); this.x = el("path", { stroke: TONE.bad, "stroke-width": 5, fill: "none" }, this.g);
    }
    enterDur() { return this.o.stat ? 0.5 : clamp(String(this.txt.v0).length / 34, 0.35, 1.1); }
    draw(t, s) {
      const str = String(this.num && t >= this.num.from && t < this.num.until ? this.num.fmt(this.num.track.at(t)) : this.txt.at(t)), rows = str.split("\n"), [x, y] = this.pos.at(t), cut = this.cut.at(t), st = { mono: this.o.mono ?? !!this.o.stat, weight: this.o.stat || this.o.big ? 600 : 400 };
      const c = this.tone.at(t), total = str.length, seen = this.o.stat ? total : Math.ceil(total * s * 1.05); let n = 0, d = "";
      this.e.replaceChildren();
      rows.forEach((r, i) => {
        const w = wide(r, this.size, st), x0 = this.o.anchor === "middle" ? x - w / 2 : this.o.anchor === "end" ? x - w : x, yy = y + i * this.size * 1.35;
        text(this.e, r.slice(0, Math.max(0, seen - n)), this.size, css(c), { ...st, x: x0, y: yy }); n += r.length;
        d += `M${x0 - 6} ${yy - this.size * 0.3} h${(w + 12) * cut} `;
      });
      set(this.x, { d, opacity: cut > 0.01 ? 1 : 0 });
      this.g.setAttribute("opacity", (this.o.stat ? clamp(s * 1.3) : 1) * this.dim.at(t) * (1 - cut * 0.45));
    }
  }

  // Wires find their own way and always end on the edge of what they connect. "code:50" ends on that line.
  class Wire extends Obj {
    constructor(id, from, to, o) {
      super(id, "wire", 1, o); if (!o.tone) this.tone.v0 = rgb("#8d9094"); this.from = from; this.to = to; this.end(from, 0); this.end(to, 0);
      this.p = el("path", { fill: "none", "stroke-linejoin": "round" }, this.g);
      this.h = el("path", { ...outlineOnly, "stroke-width": 3.6, d: "M-15 -9 L0 0 L-15 9" }, this.g);
      this.t1 = text(this.g, o.label || "", FS.small, SOFT, { mono: o.mono });
    }
    end(e, t) {
      if (Array.isArray(e)) { const x = e[0] * U, y = e[1] * U; return { x, y, w: 0, h: 0, cx: x, cy: y, foot: y }; }
      if (objs.has(e)) return get(e).box ? get(e).box(t) : fail(`wire: "${e}" has no box to end on`);
      const i = e.lastIndexOf(":"), o = i > 0 && objs.get(e.slice(0, i)); return o && o.anchor ? o.anchor(e.slice(i + 1), t) : fail(`wire ${this.id}: no object "${e}"`);
    }
    route(t) { // {a, b, flat}: end points and whether it leaves sideways
      const A = this.end(this.from, t), B = this.end(this.to, t), g = 8, s = (this.o.shift || 0) * U, within = (v, q, len) => v >= q + Math.min(14, len / 2) && v <= q + len - Math.min(14, len / 2);
      const right = B.x >= A.x + A.w - 1, left = A.x >= B.x + B.w - 1;
      if ((right || left) && this.o.leave !== "down") {
        let ya = A.cy, yb = B.cy; // aim at the smaller one's centre when the other spans it: a straight wire
        if (A.h > B.h && within(B.cy, A.y, A.h)) ya = yb; else if (within(A.cy, B.y, B.h)) yb = ya;
        return { a: [right ? A.x + A.w + g : A.x - g, ya + s], b: [right ? B.x - g : B.x + B.w + g, yb + s], flat: true };
      }
      const down = B.cy > A.cy; let xa = A.cx, xb = B.cx;
      if (A.w > B.w && within(B.cx, A.x, A.w)) xa = xb; else if (within(A.cx, B.x, B.w)) xb = xa;
      return { a: [xa + s, down ? A.foot + g : A.y - g], b: [xb + s, down ? B.y - g : B.foot + g], flat: false };
    }
    d(t) {
      const { a, b, flat } = this.route(t), k = this.o.bow ? this.o.bow * U : 0;
      if (k) return `M${a} Q${(a[0] + b[0]) / 2 + (flat ? 0 : k)} ${(a[1] + b[1]) / 2 + (flat ? k : 0)} ${b}`;
      if (Math.abs(flat ? a[1] - b[1] : a[0] - b[0]) < 2) return `M${a} L${b}`;
      const m = flat ? [(a[0] + b[0]) / 2, 0] : [0, (a[1] + b[1]) / 2];
      return flat ? `M${a} C${m[0]} ${a[1]} ${m[0]} ${b[1]} ${b}` : `M${a} C${a[0]} ${m[1]} ${b[0]} ${m[1]} ${b}`;
    }
    path(t) { this.p.setAttribute("d", this.d(t)); this.len = this.p.getTotalLength(); return this.p; } // travellers call this too: a hidden wire has no path yet
    draw(t, s) {
      const c = this.tone.at(t), stroke = css(c), k = clamp(s / 0.85);
      this.path(t); const len = this.len;
      set(this.p, { stroke, "stroke-width": 3.6 + this.pulse.at(t) * 3, "stroke-dasharray": k < 1 ? `${len * k} ${len}` : this.o.dashed ? "9 10" : "none" });
      const at = this.p.getPointAtLength(len * k), q = this.p.getPointAtLength(Math.max(0, len * k - 6));
      set(this.h, { stroke, transform: `translate(${at.x},${at.y}) rotate(${(Math.atan2(at.y - q.y, at.x - q.x) * 180) / Math.PI})`, opacity: this.o.head === false ? 0 : clamp(k * 5) });
      if (this.o.label) {
        const m = this.p.getPointAtLength(len * (this.o.labelAt ?? 0.5)), { flat } = this.route(t), other = this.o.side === "below" || this.o.side === "left";
        set(this.t1, flat ? { x: m.x, y: m.y + (other ? 40 : -18), "text-anchor": "middle" } : { x: m.x + (other ? -18 : 18), y: m.y + 9, "text-anchor": other ? "end" : "start" });
        set(this.t1, { opacity: clamp((s - 0.6) / 0.4), fill: this.o.tone || this.tone.keys.length ? stroke : SOFT });
      }
    }
  }

  // A named chip that travels: the viewer sees what moves, not only that something moves.
  class Packet extends Obj {
    constructor(id, label, wires, t, o) {
      super(id, "packet", 3, { tone: "data", ...o }); this.wires = wires.map(get); this.t0 = t;
      this.ic = o.icon && iconInto(this.g, o.icon);
      this.w = label ? wide(label, FS.small, { mono: true, weight: 500 }) + 36 : 0;
      if (label) { this.r = el("rect", { width: this.w, height: 48, x: -this.w / 2, y: -24, rx: 9, "stroke-width": 2.8 }, this.g); text(this.g, label, FS.small, INK, { mono: true, weight: 500, x: -this.w / 2 + 18, y: 9 }); } else if (!this.ic) this.dot = el("circle", { r: 9 }, this.g);
      this.legs = this.wires.map((w) => { const len = set(el("path"), { d: w.d(t) }).getTotalLength(); if (label && len < this.w + 24 && w.route(t).flat) fail(`packet "${label}" is ${(this.w / U).toFixed(1)} units wide, wire ${w.id} only ${(len / U).toFixed(1)} long`); return { w, dur: o.dur || clamp(0.55 + len / 850, 0.8, 1.7) }; });
      this.dwell = o.dwell ?? 0.2; this.stop = t + this.legs.reduce((s, l) => s + l.dur, 0) + this.dwell * (this.legs.length - 1);
    }
    alpha() { return this.vis || 0; }
    render(t) {
      let u = t - this.t0, leg = null;
      if (u >= 0 && t <= this.stop) for (const l of this.legs) { if (u <= l.dur) { leg = l; break; } u -= l.dur; if (u < this.dwell) break; u -= this.dwell; }
      this.vis = leg ? 1 : 0; this.g.setAttribute("display", leg ? "inline" : "none"); if (!leg) return;
      const p = clamp(u / leg.dur), path = leg.w.path(t), len = leg.w.len, m = this.w ? (leg.w.route(t).flat ? this.w / 2 + 4 : 28) : 6, q = EASE.soft(this.o.back ? 1 - p : p), at = path.getPointAtLength(lerp(m, len - m, q));
      const k = Math.min(EASE.out(clamp(p * 7)), EASE.out(clamp((1 - p) * 7))), c = this.tone.at(t);
      set(this.g, { transform: `translate(${at.x},${at.y}) scale(${k})` });
      if (this.r) set(this.r, { fill: over(c, 0.24), stroke: css(c) }); if (this.dot) this.dot.setAttribute("fill", css(c));
      if (this.ic) { const z = 52 / this.ic.h; set(this.ic.g, { transform: `translate(${-(this.ic.w * z) / 2},${-26 - (this.w ? 52 : 0)}) scale(${z})`, color: css(c) }); }
    }
  }

  // Steady traffic: anonymous dots on wires, for load and background flow.
  class Stream extends Obj {
    constructor(id, wires, t0, t1, o) {
      super(id, "packet", 3, { tone: "data", ...o }); Object.assign(this, { wires: wires.map(get), t0, t1 }); this.every = o.every || 0.5; this.trip = o.dur || 1.3;
      this.dots = this.wires.map(() => Array.from({ length: Math.ceil(this.trip / this.every) + 1 }, () => el("circle", { r: 7 }, this.g)));
    }
    alpha() { return 0; }
    render(t) {
      const live = t >= this.t0 && t <= this.t1 + this.trip; this.g.setAttribute("display", live ? "inline" : "none"); if (!live) return;
      const fill = css(this.tone.at(t)); this.g.setAttribute("opacity", this.dim.at(t));
      this.wires.forEach((w, wi) => { const len = (w.path(t), w.len), off = (wi / this.wires.length) * this.every, last = Math.floor((t - this.t0 - off) / this.every); this.dots[wi].forEach((d, j) => { const n = last - j, born = this.t0 + off + n * this.every, p = (t - born) / this.trip, on = n >= 0 && born <= this.t1 && p <= 1; if (!on) return d.setAttribute("opacity", 0); const at = w.p.getPointAtLength(len * (this.o.back ? 1 - p : p)); set(d, { cx: at.x, cy: at.y, fill, opacity: Math.min(1, p * 8, (1 - p) * 8) }); }); });
    }
  }

  class Gauge extends Obj { // one live quantity against its limit
    constructor(id, o) {
      super(id, "gauge", 2, o); const r = (this.r = (o.r || 1.7) * U); [this.cx, this.cy] = (o.at || fail(`${id}: needs at:[x,y], its centre`)).map((v) => v * U);
      this.v = new Track(o.value ?? 0); this.fmt = o.format || ((v) => Math.round(v).toLocaleString("en-US"));
      el("circle", { cx: this.cx, cy: this.cy, r, fill: PANEL, stroke: HAIR, "stroke-width": 2.5 }, this.g);
      this.bg = el("path", { d: this.arc(0, 1), ...outlineOnly, stroke: "#36393d", "stroke-width": 11 }, this.g); this.fg = el("path", { ...outlineOnly, "stroke-width": 11 }, this.g);
      if (o.limit) { const a = this.ang(o.limit / o.max), p = (k) => `${this.cx + Math.cos(a) * r * k} ${this.cy + Math.sin(a) * r * k}`; el("path", { d: `M${p(0.68)} L${p(1.12)}`, stroke: TONE.bad, "stroke-width": 5, "stroke-linecap": "round" }, this.g); }
      this.t1 = text(this.g, "", FS.body, INK, { mono: true, weight: 600, anchor: "middle", x: this.cx, y: this.cy + 8 }); if (o.unit) text(this.g, o.unit, FS.small, SOFT, { anchor: "middle", x: this.cx, y: this.cy + 42 });
      text(this.g, o.label || "", FS.body, INK, { anchor: "middle", x: this.cx, y: this.cy + r + 46 });
    }
    box() { const r = this.r; return { x: this.cx - r, y: this.cy - r, w: 2 * r, h: 2 * r, cx: this.cx, cy: this.cy, foot: this.cy + r + 60 }; }
    ang(k) { return (Math.PI * (0.75 + 1.5 * clamp(k))); }
    arc(a, b) { const r = this.r * 0.8, p = (k) => `${this.cx + Math.cos(this.ang(k)) * r} ${this.cy + Math.sin(this.ang(k)) * r}`; return `M${p(a)} A${r} ${r} 0 ${(b - a) * 1.5 > 1 ? 1 : 0} 1 ${p(b)}`; }
    draw(t, s) { const v = this.v.at(t), k = clamp(v / this.o.max), c = this.o.limit && v > this.o.limit ? TONE.bad : TONE.good; set(this.fg, { d: this.arc(0, Math.max(0.004, k)), stroke: c }); this.t1.textContent = this.fmt(v); this.t1.setAttribute("fill", c); this.g.setAttribute("opacity", clamp(s * 1.3) * this.dim.at(t)); }
  }

  class Crowd extends Obj { // many of the same: people, requests, rows
    constructor(id, o) {
      super(id, "crowd", 2, { tone: "data", ...o }); const [x, y] = o.at, [w, h] = o.size, n = o.n || 120; this.b = { x: x * U, y: y * U, w: w * U, h: h * U, cx: (x + w / 2) * U, cy: (y + h / 2) * U, foot: (y + h) * U + (o.label ? 60 : 0) };
      this.shares = []; this.dots = Array.from({ length: n }, (_, i) => { const r = Math.sqrt((i + 0.5) / n), a = i * 2.39996; return { e: el("circle", { cx: this.b.cx + Math.cos(a) * r * this.b.w * 0.48, cy: this.b.cy + Math.sin(a) * r * this.b.h * 0.48, r: o.r || 6 }, this.g), k: hash(i), i: i / n }; });
      if (o.label) text(this.g, o.label, FS.body, INK, { anchor: "middle", x: this.b.cx, y: this.b.y + this.b.h + 46 });
    }
    box() { return this.b; } enterDur() { return 0.9; }
    draw(t, s) { const base = this.tone.at(t); for (const d of this.dots) { let c = base; for (const q of this.shares) if (t >= q.t && d.k < q.f) c = mix(c, q.c, clamp((t - q.t - d.k * 0.5) / 0.3)); set(d.e, { fill: css(c), opacity: clamp((s * 1.6 - d.i) * 3) }); } }
  }

  class Bars extends Obj { // compare quantities: length carries the number, colour only the role
    constructor(id, o) {
      super(id, "bars", 2, o); const [x, y] = o.at.map((v) => v * U), [w, h] = o.size.map((v) => v * U), max = o.max || Math.max(...o.items.map((i) => i[1])), lab = Math.max(...o.items.map((i) => wide(i[0], FS.body))) + 30, row = h / o.items.length, bh = Math.min(row * 0.6, 90);
      this.rows = o.items.map(([k, v, tone = "system"], i) => { const cy = y + row * (i + 0.5); text(this.g, k, FS.body, INK, { anchor: "end", x: x + lab - 30, y: cy + 11 }); const c = toneOf(tone); return { r: el("rect", { x: x + lab, y: cy - bh / 2, height: bh, rx: 7, "stroke-width": 3, stroke: css(c), fill: over(c, 0.22) }, this.g), n: text(this.g, "", FS.body, INK, { mono: true, weight: 600, y: cy + 11 }), x: x + lab, full: ((w - lab - 220) * v) / max, v, i }; });
      this.fmt = o.format || ((v) => Math.round(v).toLocaleString("en-US"));
    }
    enterDur() { return 0.9 + this.rows.length * 0.12; }
    draw(t, s) { this.g.setAttribute("opacity", clamp(s * 6) * this.dim.at(t)); for (const b of this.rows) { const p = clamp(s * 1.25 - b.i * 0.06), w = Math.max(6, b.full * p); b.r.setAttribute("width", w); b.n.textContent = this.fmt(b.v * p); b.n.setAttribute("x", b.x + w + 22); } }
  }

  class Plot extends Obj { // a curve on two named axes
    constructor(id, o) {
      super(id, "plot", 2, { tone: "system", ...o }); const [x, y] = o.at.map((v) => v * U), [w, h] = o.size.map((v) => v * U), [xa, xb] = o.x, [ya, yb] = o.y, X = (v) => x + ((v - xa) / (xb - xa)) * w, Y = (v) => y + h - ((v - ya) / (yb - ya)) * h;
      el("path", { d: `M${x} ${y} V${y + h} H${x + w}`, ...outlineOnly, stroke: "#8d9094", "stroke-width": 3.4 }, this.g); text(this.g, o.xLabel || "", FS.small, SOFT, { anchor: "end", x: x + w, y: y + h + 44 }); text(this.g, o.yLabel || "", FS.small, SOFT, { x: x + 18, y: y + 12 });
      const pts = o.points || Array.from({ length: 201 }, (_, i) => { const v = lerp(xa, xb, i / 200); return [v, o.fn(v)]; }); this.c = el("path", { d: "M" + pts.map(([a, b]) => `${X(a)} ${Y(b)}`).join(" L"), ...outlineOnly, "stroke-width": 5.5 }, this.g);
    }
    enterDur() { return 1.6; }
    draw(t, s) { const len = this.c.getTotalLength(), k = clamp((s - 0.2) / 0.8); set(this.c, { stroke: css(this.tone.at(t)), "stroke-dasharray": `${len * k} ${len}`, opacity: k > 0 ? 1 : 0 }); this.g.setAttribute("opacity", clamp(s * 5) * this.dim.at(t)); }
  }

  class Raw extends Obj { // your own SVG, in a box on the grid; render(g, t, s) redraws it from time
    constructor(id, o) { super(id, "raw", 2, o); const [x, y] = o.at, [w, h] = o.size; this.b = { x: x * U, y: y * U, w: w * U, h: h * U, cx: (x + w / 2) * U, cy: (y + h / 2) * U, foot: (y + h) * U }; this.e = el("g", { transform: `translate(${x * U},${y * U})` }, this.g); if (o.svg) this.e.innerHTML = o.svg; }
    box() { return this.b; }
    draw(t, s) { this.g.setAttribute("opacity", clamp(s) * this.dim.at(t)); if (this.o.render) this.o.render(this.e, t, s); }
  }

  // ---------------------------------------------------------------- title and thinking pause, above the camera
  const titles = [], thinks = [];
  function drawTitles(t) {
    for (const c of titles) {
      const a = EASE.out(clamp((t - c.t) / 0.45)), z = c.end === undefined ? 0 : EASE.in(clamp((t - c.end) / 0.2)), on = t >= c.t && z < 1; c.vis = on ? a * (1 - z) : 0;
      set(c.g, { display: on ? "inline" : "none", opacity: c.vis }); if (c.t2) c.t2.setAttribute("opacity", EASE.soft(clamp((t - c.t - 0.25) / 0.4)));
    }
    for (const k of thinks) { const p = clamp((t - k.t) / k.dur), on = t >= k.t && p < 1; set(k.e, { display: on ? "inline" : "none", width: Math.max(0, (W - 3 * U) * (1 - p)), opacity: Math.min(1, p * 12) }); }
  }

  // ---------------------------------------------------------------- camera between boards
  const boardAt = (t) => { let b = boards.keys().next().value; for (const m of moves) if (t >= m.t) b = m.to; return b; };
  function go(kind, t, to, o) {
    if (!boards.has(to)) fail(`${kind}: no board "${to}"`);
    const last = moves.at(-1); if (last && t < last.t + last.dur) fail(`${kind} to "${to}" at ${t.toFixed(1)} s starts before the previous camera move ends. Call camera moves in time order`);
    moves.push({ kind, t, to, from: boardAt(t), ...o }); log(kind, t, o.dur);
  }
  function drawBoards(t) {
    let on = boards.keys().next().value, act = null;
    for (const m of moves) { if (t >= m.t + m.dur) on = m.to; else if (t >= m.t) { act = m; on = m.from; } }
    const vis = new Set(act ? [act.from, act.to] : [on]);
    for (const b of boards.values()) {
      b.live = vis.has(b.name); b.settled = b.live && !act;
      set(b.g, { display: b.live ? "inline" : "none", opacity: 1 }); set(b.cr, { x: 0, y: 0, width: W, height: H, rx: 0 }); b.frame.setAttribute("opacity", 0);
      const [cx, cy, s] = b.cam.at(t); b.base = [W / 2 - cx * s, H / 2 - cy * s, s]; set(b.inner, { transform: `translate(${b.base[0]},${b.base[1]}) scale(${s})`, opacity: 1 });
    }
    if (!act) return;
    const p = EASE.move(clamp((t - act.t) / act.dur)), A = boards.get(act.from), B = boards.get(act.to);
    if (act.kind === "pan") {
      const [dx, dy] = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] }[act.dir];
      for (const [b, k] of [[A, -p], [B, 1 - p]]) { const x = dx * W * k, y = dy * H * k; b.inner.setAttribute("transform", `translate(${b.base[0] + x},${b.base[1] + y}) scale(${b.base[2]})`); set(b.cr, { x, y }); }
      return;
    }
    // enter / back: the thing's own box grows into the next board (container transform), at constant zoom speed
    const [outer, inside, e] = act.kind === "enter" ? [A, B, p] : [B, A, 1 - p]; boardsG.appendChild(inside.g);
    const nb = get(act.node).box(t), [ox, oy, os] = outer.base, n = { w: nb.w * os, h: nb.h * os, cx: ox + nb.cx * os, cy: oy + nb.cy * os };
    const w = n.w * (W / n.w) ** e, h = n.h * (H / n.h) ** e, q = (w - n.w) / (W - n.w || 1), cx = lerp(n.cx, W / 2, q), cy = lerp(n.cy, H / 2, q), k = w / n.w, s = Math.max(w / W, h / H);
    outer.inner.setAttribute("transform", `translate(${cx},${cy}) scale(${k}) translate(${-n.cx},${-n.cy}) translate(${ox},${oy}) scale(${os})`);
    outer.inner.setAttribute("opacity", clamp(1 - (e - 0.05) / 0.3)); // gone before its lines grow thick
    inside.inner.setAttribute("transform", `translate(${cx},${cy}) scale(${s}) translate(${-W / 2},${-H / 2}) translate(${inside.base[0]},${inside.base[1]}) scale(${inside.base[2]})`);
    const r = { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: Math.min(50, 12 * k * (1 - e)) };
    set(inside.cr, r); set(inside.frame, { ...r, stroke: css(get(act.node).tone.at(t)), opacity: clamp((1 - e) * 4) * clamp(e * 12) }); inside.g.setAttribute("opacity", clamp(e * 12));
  }
  function render(t) { drawBoards(t); for (const o of objs.values()) if (o.board.live) o.render(t); drawTitles(t); }

  // ---------------------------------------------------------------- the scene language
  const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const each = (t, ids, step, f) => list(ids).forEach((x, i) => f(x, t + i * step));
  const need = (x, k, verb) => x[k] || fail(`${verb}: "${x.id}" is a ${x.kind}, it cannot do that`);
  const tween = (t, id, k, v, d, verb) => { need(get(id), k, verb).to(t, v, d, "soft"); log(verb, t, d, id); };
  const K = {
    // time
    T(line, word, nth = 1) {
      if (word === undefined) return DATA.timing[line] ?? fail(`no line "${line}"`);
      const all = DATA.words[line] || fail(`no line "${line}"`), hits = all.filter((w) => norm(w.w) === norm(word));
      return Math.max(0, (hits[nth - 1] || fail(`line ${line} never says "${word}"${nth > 1 ? ` ${nth} times` : ""}. It says: ${all.map((w) => w.w).join(" ")}`)).t - LEAD);
    },
    // things
    board, card: (id, o) => new Card(id, o), thing: (id, o) => new Thing(id, o), group: (id, o) => new Group(id, o), code: (id, o) => new Code(id, o), table: (id, o) => new Table(id, o), note: (id, o) => new Note(id, o),
    gauge: (id, o) => new Gauge(id, o), crowd: (id, o) => new Crowd(id, o), bars: (id, o) => new Bars(id, o), plot: (id, o) => new Plot(id, o), raw: (id, o) => new Raw(id, o), wire: (id, from, to, o = {}) => new Wire(id, from, to, o),
    spread(n, { at, size, gap = 2, cols = n, rowGap = 1 }) { const rows = Math.ceil(n / cols), w = (size[0] - gap * (cols - 1)) / cols, h = (size[1] - rowGap * (rows - 1)) / rows; return Array.from({ length: n }, (_, i) => ({ at: [at[0] + (i % cols) * (w + gap), at[1] + Math.floor(i / cols) * (h + rowGap)], size: [w, h] })); },
    // arrive and leave
    reserve(t, ids) { each(t, ids, 0.06, (x, a) => need(x, "slot", "reserve").to(a, 1, 0.5, "soft")); log("reserve", t, 0.5, ids); },
    show(t, ids, o = {}) { let end = t; each(t, ids, o.stagger ?? 0.09, (x, a) => { const d = o.dur || x.enterDur(); x.show.to(a, 1, d, ["bars", "wire", "plot", "crowd"].includes(x.kind) ? "soft" : x.kind === "note" ? "flat" : "out"); end = a + d; }); log("show", t, end - t, ids); },
    hide(t, ids, o = {}) { each(t, ids, o.stagger ?? 0.03, (x, a) => { x.show.to(a, 0, 0.26, "in"); if (x.slot) x.slot.to(a, 0, 0.2); }); log("hide", t, 0.26, ids); },
    // attention
    focus(t, ids, o = {}) { const keep = ids && new Set(list(ids)), b = keep ? [...keep][0].board : boards.get(boardAt(t)); for (const x of objs.values()) if (x.board === b && x.kind !== "packet") x.dim.to(t, !keep || keep.has(x) ? 1 : o.dim ?? DIM, 0.4, "soft"); log("focus", t, 0.4, ids || []); },
    pulse(t, ids) { each(t, ids, 0.08, (x, a) => x.pulse.to(a, 1, 0.2).to(a + 0.28, 0, 0.5, "soft")); log("pulse", t, 0.8, ids); },
    // change of state
    tone(t, ids, tone) { each(t, ids, 0.05, (x, a) => x.tone.to(a, toneOf(tone), 0.35, "soft")); log("tone", t, 0.35, ids); },
    mark(t, ids, kind) { if (![null, "ok", "no"].includes(kind)) fail(`mark: "${kind}" is not "ok", "no" or null`); each(t, ids, 0.09, (x, a) => { const s = x instanceof Box ? (x.seal ||= new Seal(x.g)) : need(x, "seal", "mark"); if (kind) s.kind.to(a, kind); s.k.to(a, kind ? 1 : 0, 0.35); }); log("mark", t, 0.35 + [].concat(ids).length * 0.09, ids); },
    kill(t, ids) { each(t, ids, 0.12, (x, a) => { need(x, "dead", "kill").to(a, 1, 0.4); if (x.load) x.load.to(a, 0, 0.2); }); log("kill", t, 0.4, ids); },
    revive(t, ids) { each(t, ids, 0.1, (x, a) => { need(x, "dead", "revive").to(a, 0, 0.35); x.load.to(a, x.load.v0, 0.3); }); log("revive", t, 0.4, ids); },
    load: (t, ids, v) => [].concat(ids).forEach((id) => tween(t, id, "load", v, 0.6, "load")),
    relabel(t, id, label, sub) { const x = get(id); if (x instanceof Note) { x.txt.to(t, label); if (x.num) x.num.until = t; } else { need(x, "label", "relabel"); if (x.fits) x.fits(label, sub); x.label.to(t, label); if (sub !== undefined && x.sub) x.sub.to(t, sub); x.pulse.to(t, 1, 0.15).to(t + 0.2, 0, 0.4, "soft"); } log("relabel", t, 0.5, id); },
    strike: (t, id) => tween(t, id, "cut", 1, 0.35, "strike"),
    count(t, id, from, to, o = {}) { const x = get(id); x.num ||= { from: t, until: Infinity, track: new Track(from), fmt: o.format || ((v) => Math.round(v).toLocaleString("en-US")) }; x.num.track.to(t, to, o.dur || 1.2); log("count", t, o.dur || 1.2, id); },
    gaugeTo: (t, id, v, o = {}) => tween(t, id, "v", v, o.dur || 1, "gaugeTo"),
    tint(t, id, share, tone) { get(id).shares.push({ t, f: share, c: toneOf(tone) }); log("tint", t, 0.8, id); },
    move(t, id, { at, size }, o = {}) { const x = get(id), d = o.dur || 0.9, px = (a) => a.map((v) => v * U); if (x.geo) { const g = x.geo.at(1e9); x.geo.to(t, [...(at ? px(at) : g.slice(0, 2)), ...(size ? px(size) : g.slice(2))], d, "move"); } else need(x, "pos", "move").to(t, px(at), d, "move"); log("move", t, d, id); },
    // code and tables
    lines(t, id, a, b = a) { const x = get(id); if (a === undefined) x.on.to(t, 0, 0.35, "soft"); else { x.hot.to(t, [x.index(a), x.index(b) + 1], x.on.at(t) > 0.5 ? 0.45 : 0, "move"); x.on.to(t, 1, 0.35, "soft"); } log("lines", t, 0.45, id); },
    edit(t, id, line, what) { const x = get(id); [].concat(line).forEach((n) => { const r = x.rows[x.index(n)]; if (what === "gone") r.gone.to(t, 1, 0.35, "soft"); else { r.here.v0 = 0; r.here.to(t, 1, 0.4); r.fresh.to(t, 1, 0.4); } }); log("edit", t, 0.4, id); },
    addRow(t, id, vals, at) { get(id).add(vals, t, at); log("addRow", t, 0.5, id); },
    row(t, id, i, state, tone) { const r = get(id).row(i); r.hot.to(t, state === "hot" ? 1 : 0, 0.3, "soft"); r.gone.to(t, state === "gone" ? 1 : 0, 0.3, "soft"); if (tone) r.c.to(t, toneOf(tone)); log("row", t, 0.3, id); },
    cell(t, id, i, j, v, tone) { const x = get(id), q = x.row(i).cells[j]; x.fits(j, String(v)); q.f.to(t, 0, 0.1, "in").to(t + 0.1, 1, 0.3); q.v.to(t + 0.1, String(v)); if (tone) q.c.to(t + 0.1, toneOf(tone)); log("cell", t, 0.4, id); },
    // flow
    send(t, label, wires, o = {}) { const ids = [].concat(wires), prev = cur; cur = get(ids[0]).board; const p = new Packet(o.id || `packet${objs.size}`, label, ids, t, o); cur = prev; p.show.v0 = 1; log("send", t, p.stop - t, p.id); return p.stop; },
    stream(t0, t1, wires, o = {}) { const ids = [].concat(wires), prev = cur; cur = get(ids[0]).board; const s = new Stream(`stream${objs.size}`, ids, t0, t1, o); cur = prev; log("stream", t0, t1 - t0, s.id); },
    // words above the picture
    title(t, term, gloss) {
      const last = titles.at(-1); if (last && last.end === undefined) last.end = t - 0.15; log("title", t, 0.5); if (!term) return;
      const w = wide(term, FS.title, { weight: 600 }), g = el("g", {}, overlay), str = gloss ? ` · ${gloss}` : ""; if (w + wide(str, FS.title) > W - 3 * U) fail(`title "${term}${str}" is too long`);
      text(g, term, FS.title, INK, { weight: 600, x: 1.5 * U, y: 1.75 * U }); const t2 = gloss && text(g, str, FS.title, SOFT, { x: 1.5 * U + w, y: 1.75 * U }); titles.push({ t, g, t2 });
    },
    think(t, dur) { thinks.push({ t, dur, e: el("rect", { x: 1.5 * U, y: 2.25 * U, height: 5, rx: 2.5, fill: TONE.data }, overlay) }); log("think", t, dur); },
    // camera: in = one level deeper, back = up again, pan = the next idea, look = closer on this board
    enter: (t, node, to, o = {}) => go("enter", t, to, { node, dur: o.dur || 1.3 }),
    back(t, o = {}) { const m = moves.filter((x) => x.kind === "enter" && x.to === boardAt(t)).at(-1) || fail("back: not inside anything"); go("back", t, m.from, { node: m.node, dur: o.dur || 1.2 }); },
    pan: (t, to, dir = "right", o = {}) => go("pan", t, to, { dir, dur: o.dur || 1.1 }),
    look(t, ids, o = {}) {
      const b = ids ? get([].concat(ids)[0]).board : boards.get(boardAt(t)), d = o.dur || 1.2; let v = [W / 2, H / 2, 1];
      if (ids) { const q = list(ids).map((x) => need(x, "box", "look") && x.box(t)), x0 = Math.min(...q.map((r) => r.x)), y0 = Math.min(...q.map((r) => r.y)), x1 = Math.max(...q.map((r) => r.x + r.w)), y1 = Math.max(...q.map((r) => r.foot)), s = Math.min((W - 3 * U) / (x1 - x0), (H - 4.5 * U) / (y1 - y0), o.max || 1.7); v = [(x0 + x1) / 2, (y0 + y1) / 2 - (0.75 * U) / s, s]; }
      b.cam.to(t, v, d, "move"); log("look", t, d, ids || []);
    },
  };

  // ---------------------------------------------------------------- what the linter sees
  function inspect(t) {
    render(t); const out = { t, texts: [], boxes: [], slots: [], wires: [], close: [...boards.values()].some((b) => b.settled && b.cam.at(t)[2] > 1.01), moving: moves.some((m) => t >= m.t && t < m.t + m.dur) || events.some((e) => e.verb === "look" && t >= e.t && t < e.t + e.dur) };
    const rect = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
    const add = (e, o, alpha) => { if (e.textContent.trim() && !e.dataset.skip) out.texts.push({ id: o.id, kind: o.kind, text: e.textContent, alpha, px: +e.getAttribute("font-size") * e.getScreenCTM().a, ...rect(e) }); };
    for (const o of objs.values()) {
      if (!o.board.settled || o.g.getAttribute("display") === "none") continue;
      if (o.slot && o.slot.at(t) > 0.5 && o.show.at(t) < 0.5) out.slots.push(rect(o.dash));
      const a = o.alpha(t); if (a < 0.02) continue;
      for (const e of o.g.querySelectorAll("text")) add(e, o, a * +(e.getAttribute("opacity") ?? 1) * +(e.parentNode.getAttribute("opacity") ?? 1));
      if (o.rect) out.boxes.push({ id: o.id, kind: o.kind, alpha: a, ...rect(o.rect) });
      else if (o.kind === "wire") { const m = o.p.getScreenCTM(), n = Math.max(2, Math.ceil(o.len / 10)); out.wires.push({ id: o.id, ends: [o.from, o.to].map((e) => String(e).split(":")[0]), alpha: a, pts: Array.from({ length: n + 1 }, (_, i) => { const p = o.p.getPointAtLength((o.len * i) / n).matrixTransform(m); return [p.x, p.y]; }) }); }
      else if (o.kind !== "packet") out.boxes.push({ id: o.id, kind: o.kind, alpha: a, ...rect(o.g) });
    }
    for (const c of titles) if (c.vis > 0.05) for (const e of c.g.children) add(e, { id: "title", kind: "title" }, c.vis);
    return out;
  }
  window.kit = K;
  window.stage = { render, inspect, events, DUR: DATA.timing.DUR };
})();
