/* Hand seals, and how they are drawn. The rules of a fight are in combat/ */
import "../core/helpers.js"; /* load order: keep this line first */
import React from "react";


/* ============================ COMBAT ENGINE ============================ */
/* ============================ COMBAT CORE (v10 tactical) ============================ */
/* Range: close (tai dominant), mid (balanced / ninjutsu sweet spot), far (ninjutsu & ranged)
   Momentum: the aggressor who keeps landing hits gains pressure; the one on the back foot pays for it.
   Specialty: your chosen path warps the numbers and the language.
   Hand seals: formed with the hands, one seal at a time, in the same turn you spend casting —
   not a multi-turn commitment that leaves you eating free hits while you build it. Every
   technique always takes the same seals; accuracy on them scales its power instead of making it. */
export * from "../combat/core.js";

/* the twelve seals, same order the histories use */
export const HAND_SEALS = [
  { id: "rat", n: "Rat", k: "\u5B50" }, { id: "ox", n: "Ox", k: "\u4E11" }, { id: "tiger", n: "Tiger", k: "\u5BC5" }, { id: "hare", n: "Hare", k: "\u536F" },
  { id: "dragon", n: "Dragon", k: "\u8FB0" }, { id: "snake", n: "Snake", k: "\u5DF3" }, { id: "horse", n: "Horse", k: "\u5348" }, { id: "ram", n: "Ram", k: "\u672A" },
  { id: "monkey", n: "Monkey", k: "\u7533" }, { id: "bird", n: "Bird", k: "\u9149" }, { id: "dog", n: "Dog", k: "\u620C" }, { id: "boar", n: "Boar", k: "\u4EA5" },
];

export const SEAL_FING = { i: { x: 11, w: 7.6, L: 27 }, m: { x: 3.8, w: 8.2, L: 30 }, r: { x: -3.6, w: 7.8, L: 28 }, l: { x: -10.6, w: 6.8, L: 22 } };

export function sealHandNodes(p) {
  const out = [];
  const skin = p.dark ? "#d4a27c" : "#ecc6a0", line = "#5a3b28", sleeve = p.dark ? "#1d2639" : "#283553";
  const T = (x, y, r) => "translate(" + x + " " + y + ") rotate(" + (r || 0) + ")";
  if (p.sleeve !== false) out.push({ t: "rect", a: { x: -14, y: 4, width: 28, height: 70, rx: 3, fill: sleeve, stroke: "#0d1220", strokeWidth: 1.2 } });
  out.push({ t: "rect", a: { x: -11, y: -8, width: 22, height: 16, rx: 5, fill: skin, stroke: line, strokeWidth: 1.3 } });
  const fan = p.spread || 0;
  const ang = { i: fan, m: fan / 3, r: -fan / 3, l: -fan };
  const finger = (k, st) => {
    const F = SEAL_FING[k]; const a = (ang[k] || 0) + ((p.fa || {})[k] || 0);
    const L = F.L * (p.fl || 1); const w = F.w;
    const g = { t: "g", a: { transform: T(F.x, -34, a) }, c: [] };
    if (st === "e") {
      g.c.push({ t: "rect", a: { x: -w / 2, y: -L, width: w, height: L + 6, rx: w / 2, fill: skin, stroke: line, strokeWidth: 1.3 } });
      [0.38, 0.68].forEach((f) => g.c.push({ t: "line", a: { x1: -w * 0.28, y1: -L * f, x2: w * 0.28, y2: -L * f, stroke: line, strokeWidth: 0.9, opacity: 0.45 } }));
      if (p.nails) g.c.push({ t: "rect", a: { x: -w * 0.3, y: -L + 1.5, width: w * 0.6, height: 5, rx: 2, fill: "#f6dcc3", stroke: line, strokeWidth: 0.6, opacity: 0.8 } });
    } else if (st === "b") {
      const s1 = L * 0.52, s2 = L * 0.5, bend = p.bend == null ? 55 : p.bend;
      g.c.push({ t: "rect", a: { x: -w / 2, y: -s1, width: w, height: s1 + 6, rx: w / 2, fill: skin, stroke: line, strokeWidth: 1.3 } });
      g.c.push({ t: "g", a: { transform: T(0, -s1 + 2, bend) }, c: [
        { t: "rect", a: { x: -w / 2, y: -s2, width: w, height: s2 + 4, rx: w / 2, fill: skin, stroke: line, strokeWidth: 1.3 } },
      ] });
    } else if (st === "c") {
      /* folded down over the palm: the knuckle on top, the finger lying across the palm */
      g.c.push({ t: "rect", a: { x: -w / 2, y: -5, width: w, height: 22, rx: w / 2, fill: skin, stroke: line, strokeWidth: 1.3 } });
      g.c.push({ t: "line", a: { x1: -w * 0.32, y1: 6, x2: w * 0.32, y2: 6, stroke: line, strokeWidth: 0.9, opacity: 0.5 } });
    }
    return g;
  };
  const fs = p.f || {};
  const order = ["l", "r", "m", "i"];
  /* extended fingers sit behind the palm's top edge; curled ones in front of it */
  order.forEach((k) => { if ((fs[k] || "e") === "e" || fs[k] === "b") out.push(finger(k, fs[k] || "e")); });
  out.push({ t: "rect", a: { x: -15.5, y: -40, width: 31, height: 42, rx: 11, fill: skin, stroke: line, strokeWidth: 1.4 } });
  out.push({ t: "path", a: { d: "M -9 -10 Q 0 -4 9 -12", fill: "none", stroke: line, strokeWidth: 0.9, opacity: 0.35 } });
  order.forEach((k) => { if (fs[k] === "c") out.push(finger(k, "c")); });
  const th = p.th || "e";
  if (th !== "h") {
    const ta = p.ta != null ? p.ta : { e: -58, up: -14, in: -112, cross: -88, down: 150 }[th];
    const tl = p.tl || (th === "in" ? 19 : 22);
    out.push({ t: "g", a: { transform: T(12.5, -12, ta) }, c: [
      { t: "rect", a: { x: -4.4, y: -tl, width: 8.8, height: tl + 6, rx: 4.4, fill: skin, stroke: line, strokeWidth: 1.3 } },
      { t: "line", a: { x1: -2.4, y1: -tl * 0.5, x2: 2.4, y2: -tl * 0.5, stroke: line, strokeWidth: 0.9, opacity: 0.45 } },
    ] });
  }
  return { t: "g", a: { transform: "translate(" + p.x + " " + p.y + ") rotate(" + (p.r || 0) + ") scale(" + ((p.flip ? -1 : 1) * (p.s || 1)) + " " + (p.s || 1) + ")" }, c: out };
}

export const SE_E = "e", SE_C = "c", SE_B = "b";

export const SE_FIST = { i: SE_C, m: SE_C, r: SE_C, l: SE_C };

export const SE_FLAT = { i: SE_E, m: SE_E, r: SE_E, l: SE_E };

export const SE_TWO = { i: SE_E, m: SE_E, r: SE_C, l: SE_C };

/* the twelve, as two hands each. drawn back hand first */
export const SEAL_ART = {
  rat: [
    { x: 64, y: 108, r: 0, f: SE_TWO, th: "in", dark: true, nails: true },
    { x: 40, y: 82, r: 90, flip: true, f: SE_FIST, th: "cross", ta: -95, s: 0.95 },
  ],
  ox: [
    { x: 74, y: 98, r: -82, f: SE_FLAT, th: "up", dark: true },
    { x: 54, y: 18, r: 180, f: SE_TWO, th: "in" },
  ],
  tiger: [
    { x: 57, y: 104, r: -3, flip: true, f: SE_TWO, th: "h", dark: true, nails: true, fl: 1.08 },
    { x: 62, y: 110, r: 2, f: SE_TWO, th: "cross", ta: -100, tl: 26 },
  ],
  hare: [
    { x: 84, y: 112, r: -4, f: SE_FLAT, th: "up", dark: true },
    { x: 18, y: 66, r: 88, flip: true, f: SE_FLAT, th: "up", s: 0.95 },
  ],
  dragon: [
    { x: 43, y: 112, r: 6, f: SE_FIST, th: "up", ta: -4, tl: 34, dark: true },
    { x: 77, y: 112, r: -6, flip: true, f: SE_FIST, th: "up", ta: -4, tl: 34 },
  ],
  snake: [
    { x: 52, y: 106, r: 6, f: SE_FIST, th: "h", dark: true },
    { x: 68, y: 108, r: -6, flip: true, f: SE_FIST, th: "cross", ta: -95, tl: 24 },
  ],
  horse: [
    { x: 30, y: 112, r: 14, f: { i: SE_E, m: SE_C, r: SE_C, l: SE_C }, th: "e", ta: 62, tl: 26, dark: true, fa: { i: 12 }, fl: 1.22 },
    { x: 90, y: 112, r: -14, flip: true, f: { i: SE_E, m: SE_C, r: SE_C, l: SE_C }, th: "e", ta: 62, tl: 26, fa: { i: 12 }, fl: 1.22 },
  ],
  ram: [
    { x: 50, y: 100, r: -6, f: SE_TWO, th: "in", dark: true, nails: true },
    { x: 70, y: 114, r: 6, flip: true, f: SE_TWO, th: "in", s: 0.96 },
  ],
  monkey: [
    { x: 46, y: 108, r: 26, f: SE_FLAT, th: "e", dark: true },
    { x: 74, y: 108, r: -26, flip: true, f: SE_FLAT, th: "e" },
  ],
  bird: [
    { x: 54, y: 104, r: -30, f: SE_FLAT, spread: 9, th: "cross", ta: -70, dark: true },
    { x: 66, y: 104, r: 30, flip: true, f: SE_FLAT, spread: 9, th: "cross", ta: -70 },
  ],
  dog: [
    { x: 60, y: 110, r: 0, f: SE_FIST, th: "in", dark: true },
    { x: 92, y: 64, r: -90, f: SE_FLAT, th: "up", ta: -30 },
  ],
  boar: [
    { x: 30, y: 110, r: 36, f: SE_FLAT, th: "up", ta: -20, dark: true },
    { x: 90, y: 110, r: -36, flip: true, f: SE_FLAT, th: "up", ta: -20 },
  ],
};


/* draw a seal: two hands, the back one first */
export const sealNode = (n, k) => React.createElement(n.t, { key: k, ...(n.a || {}) }, (n.c || []).map(sealNode));

export function SealHands({ id, size, title }) {
  const parts = (SEAL_ART[id] || []).map(sealHandNodes);
  return (
    <svg viewBox="0 0 120 120" width={size || 64} height={size || 64} role="img" aria-label={title || id} style={{ display: "block" }}>
      {title ? <title>{title}</title> : null}
      {parts.map(sealNode)}
    </svg>
  );
}

/* every technique always takes the same seals. a few are the ones from the histories;
   the rest are fixed per technique, so a sequence you have cast is a sequence you can learn */
export const CANON_SEAL_SEQ = {
  "Lightning Style: Lightning Blade": ["ox", "hare", "monkey"],
  "Water Style: Water Dragon Bullet": ["ox", "monkey", "hare", "rat", "boar", "bird"],
  "Reaper Death Seal": ["snake", "boar", "ram", "hare", "dog", "rat", "bird", "horse", "snake"],
  "Edo Tensei": ["tiger", "snake", "dog", "dragon"],
  "Fire Style: Fireball Jutsu": ["snake", "ram", "monkey", "boar", "horse", "tiger"],
  "Fire Style: Phoenix Flower": ["rat", "tiger", "dog", "ox", "hare", "tiger"],
};

export const canonSeals = (name) => CANON_SEAL_SEQ[name] || (/^Summoning/.test(name || "") ? ["boar", "dog", "bird", "monkey", "ram"] : null);

export function sealSeqFor(name, n) {
  const canon = canonSeals(name);
  if (canon) return canon.slice();
  const ids = HAND_SEALS.map((x) => x.id);
  let h = String(name || "").split("").reduce((a, ch) => (a * 33 + ch.charCodeAt(0)) >>> 0, 5381);
  const out = [];
  for (let i = 0; i < n; i++) {
    h = (Math.imul(h ^ (h >>> 13), 2654435761) + i * 97) >>> 0;
    let id = ids[h % 12];
    if (out.length && out[out.length - 1] === id) id = ids[(h + 5) % 12];
    out.push(id);
  }
  return out;
}
