/* node tools/banner24.mjs: draws docs/screens/fresh-ink.jpg, the picture for Update 24. One long stroke of ink goes across the paper. In it is a forest at night, and three hunter-nin run after somebody.
     node tools/banner24.mjs [where to save it]   needs Playwright, as the tests do (docs/DEVELOPING.md), and a Japanese font for the two signs on the seal: "new ink"
   The name is written with the same brush: every hair of it draws a line of its own, and where a hair is dry one can see the paper */
import path from "path"; import fs from "fs"; import { createRequire } from "module"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2] || path.join(here, "../docs/screens/fresh-ink.jpg"), { build } = await import("esbuild");
const art = String.raw`
import "./systems/index.js";
import { mend, randomLook } from "./data/looks.js";
import { outlaw } from "./core/outfits.js";
import { hunterLook } from "./data/hunters.js";
import { drawSide } from "./ui/sideRun.js";
import { rnd, smooth } from "./ui/paper.js";
const W = 1280, H = 640, Z = 1.5, el = document.getElementById("c"); el.width = W * Z; el.height = H * Z; const g = el.getContext("2d"); g.scale(Z, Z);
const TAU = Math.PI * 2, S = Math.sin, K = Math.cos, cl = (v) => Math.max(0, Math.min(1, v)), sm = (v) => v * v * (3 - 2 * v), INK = "#15131b", RED = "#b3271e";
const sheet = () => { const c = document.createElement("canvas"); c.width = W * Z; c.height = H * Z; const x = c.getContext("2d"); x.scale(Z, Z); return [c, x]; }, lay = (c, o, x) => { const q = x || g; q.save(); Object.assign(q, o || {}); q.drawImage(c, 0, 0, W, H); q.restore(); };

/* ---------- the brush ----------
   p: points, close together. o: { w(t): how wide, wet(t): how much ink there is, from 0 to 1, seed, start, end: how ragged, fine: how many hairs, long: how long the dry streaks are, stray: how far a hair leaves its place, core: a second sheet that gets only what is full of ink } */
const field = (seed) => (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = sm(x - a), v = sm(y - b), n = (i, j) => rnd(i * 1.37 + j * 57.31, seed); return (n(a, b) * (1 - u) + n(a + 1, b) * u) * (1 - v) + (n(a, b + 1) * (1 - u) + n(a + 1, b + 1) * u) * v; };
function brush(x, p, o) {
  const lg = o.long || 1, stray = o.stray === undefined ? 0.055 : o.stray, n = p.length - 1, D = [0], F = field(o.seed || 1), G = field((o.seed || 1) + 9); for (let i = 1; i <= n; i++) D.push(D[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const L = D[n], top = Math.max(...p.map((_, i) => o.w(i / n))), hairs = Math.max(14, Math.round(top * (o.fine || 1.5)));
  const N = p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  x.save(); x.strokeStyle = x.fillStyle = INK; x.lineCap = x.lineJoin = "round";
  /* where the brush is full, there is nothing but ink */
  const full = (q) => { let A = [], B = []; const done = () => { if (A.length > 3) { q.beginPath(); A.concat(B.reverse()).forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b))); q.closePath(); q.fill(); } A = []; B = []; }; for (let i = 0; i <= n; i++) { const t = D[i] / L, w = o.w(t) * 0.45, m = Math.min(1, Math.sqrt(cl((D[i] - top * 0.03) / (top * 0.34)))) * Math.min(1, Math.sqrt(cl((L - D[i]) / (top * 0.3)))), k = w * m * cl((o.wet(t) - 0.78) / 0.14); if (k > 0.8) { A.push([p[i][0] + N[i][0] * k, p[i][1] + N[i][1] * k]); B.push([p[i][0] - N[i][0] * k, p[i][1] - N[i][1] * k]); } else done(); } done(); };
  full(x); if (o.core) { o.core.fillStyle = "#fff"; full(o.core); }
  for (let h = 0; h < hairs; h++) { const f = (h + 0.5) / hairs - 0.5, e = Math.abs(f) * 2, r = 1 - Math.sqrt(1 - e * e * 0.98), a = L * (o.start === undefined ? 0.004 : o.start) * rnd(h, 3) + top * 0.26 * r, b = L - L * (o.end === undefined ? 0.05 : o.end) * Math.pow(rnd(h, 5), 1.6) - top * 0.2 * r; let on = 0, last = 0;
    for (let i = 0; i <= n; i++) { const t = D[i] / L, w = o.w(t), v = F(h * 0.3, D[i] / (52 * lg)) * 0.6 + F(h * 0.9 + 40, D[i] / (23 * lg)) * 0.4, dry = v + e * e * 0.2 > o.wet(t) * 1.3 - 0.03, k = f * w + (G(h * 0.5, D[i] / (60 * lg)) - 0.5) * w * stray, X = p[i][0] + N[i][0] * k, Y = p[i][1] + N[i][1] * k;
      if (!dry && D[i] >= a && D[i] <= b) { if (!on) { x.beginPath(); x.moveTo(X, Y); on = 1; last = i; } else x.lineTo(X, Y); if (i - last > 7) { x.lineWidth = Math.max(0.45, (w / hairs) * (1.4 + rnd(h, 11) * 0.9)); x.stroke(); x.beginPath(); x.moveTo(X, Y); last = i; } } else if (on) { x.lineWidth = Math.max(0.45, (w / hairs) * 1.3); x.stroke(); on = 0; } }
    if (on) { x.lineWidth = Math.max(0.45, (o.w(1) / hairs) * 1.6); x.stroke(); } }
  x.restore();
}
/* drops that fly off, from X, Y in the direction a: many small ones, a few large ones, and each large one has some small ones around it */
function drops(x, X, Y, a, far, n, seed, wide, size) { x.save(); x.fillStyle = INK; const one = (u, v, r, b, k) => { x.save(); x.translate(u, v); x.rotate(b); x.beginPath(); for (let j = 0; j <= 22; j++) { const q = (j / 22) * TAU, z = r * (1 + (r > 2.2 ? 0.09 * S(q * 3 + u) + 0.05 * S(q * 7 + v) : 0)); x.lineTo(K(q) * z * k, (S(q) * z) / Math.sqrt(k)); } x.fill(); x.restore(); };
  for (let i = 0; i < n; i++) { const d = Math.pow(rnd(i, seed), 1.3) * far, b = a + (rnd(i, seed + 1) - 0.5) * wide, r = (0.45 + Math.pow(rnd(i, seed + 2), 6) * 8) * size, k = 1 + rnd(i, seed + 3) * 0.9 * (d / far), u = X + K(b) * d, v = Y + S(b) * d; one(u, v, r, b, k); if (r > 3) for (let j = 0; j < 5; j++) { const q = b + (rnd(j, i + seed) - 0.5) * 2, m = r * (1.5 + rnd(j, i + seed + 4) * 1.6); one(u + K(q) * m, v + S(q) * m, 0.4 + rnd(j, i + seed + 7) * r * 0.2, q, 1.2); } } x.restore(); }
/* ink on paper: it bleeds a little, and where it is thick it is still wet and shines here and there */
const soak = (c) => { lay(c, { filter: "blur(8px)", globalAlpha: 0.2, globalCompositeOperation: "multiply" }); lay(c, { filter: "blur(1.2px)", globalAlpha: 0.45, globalCompositeOperation: "multiply" }); lay(c, { globalAlpha: 0.97, globalCompositeOperation: "multiply" }); };
const shine = (core, a) => { const [c, x] = sheet(), F = field(23), [bc, bx] = sheet(); lay(core, {}, x); x.globalCompositeOperation = "destination-out"; x.filter = "blur(1.5px)"; x.drawImage(core, 1.5, 2.3, W, H); x.filter = "none"; x.globalCompositeOperation = "source-in"; x.fillStyle = "#c3cfe4"; x.fillRect(0, 0, W, H); for (let i = 0; i < W; i += 8) for (let j = 0; j < H; j += 8) { bx.globalAlpha = Math.pow(cl(F(i / 38, j / 38) * 1.7 - 0.45), 1.3); bx.fillRect(i, j, 8, 8); } x.globalCompositeOperation = "destination-in"; x.filter = "blur(6px)"; x.drawImage(bc, 0, 0, W, H); lay(c, { globalAlpha: a, filter: "blur(.45px)" }); };

/* ---------- the paper ---------- */
{ const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, "#f7eed8"); q.addColorStop(0.55, "#f2e7cd"); q.addColorStop(1, "#e7d7b5"); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 620; i++) { const x = rnd(i, 1) * W, y = rnd(i, 2) * H, a = rnd(i, 3) * TAU, l = 5 + rnd(i, 4) * 20; g.strokeStyle = i % 4 ? "rgba(255,251,240,.42)" : "rgba(150,118,76,.13)"; g.lineWidth = 0.4 + rnd(i, 5) * 0.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + K(a) * l * 0.5 + (rnd(i, 6) - 0.5) * 9, y + S(a) * l * 0.5 + (rnd(i, 7) - 0.5) * 9, x + K(a) * l, y + S(a) * l); g.stroke(); } }

/* ---------- the stroke, from the lower left to the upper right ---------- */
const P = []; { const q = smooth([[-90, 584], [180, 574], [450, 552], [700, 508], [920, 436], [1110, 334], [1290, 196]], true); for (let m = 0; m < q.length - 1; m++) for (let u = 0; u < 14; u++) P.push([q[m][0] + ((q[m + 1][0] - q[m][0]) * u) / 14, q[m][1] + ((q[m + 1][1] - q[m][1]) * u) / 14]); }
/* how high it is at x, and how steep */
const way = (x) => { let i = P.findIndex((p) => p[0] >= x); i = Math.max(4, Math.min(P.length - 5, i)); return [P[i][1], Math.atan2(P[i + 4][1] - P[i - 4][1], P[i + 4][0] - P[i - 4][0])]; };
const wide = (t) => 214 + 86 * t - 12 * S(t * 8), wet = (t) => (t < 0.76 ? 0.99 - 0.1 * S(t * 11) * S(t * 11) : 0.97 - (t - 0.76) * 2.5), HAIR = { seed: 14, fine: 1.7, long: 4.5, stray: 0.03 };
{ const [c, x] = sheet(); brush(x, P, { ...HAIR, w: wide, wet, start: 0.02, end: 0.13 }); soak(c); }
/* the forest in it: trunks, leaves in the wind, and how fast they are */
{ const [c, x] = sheet(), q = x.createLinearGradient(0, H, W, 60); [[0, "#14131d"], [0.35, "#1d2238"], [0.62, "#33425f"], [0.82, "#5c7390"], [1, "#7f96ae"]].forEach(([t, k]) => q.addColorStop(t, k)); x.fillStyle = q; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 15; i++) { const X = -40 + i * 92 + rnd(i, 3) * 44, w = 13 + rnd(i, 5) * 20, far = i % 3 === 1, [y] = way(Math.min(1240, X)); x.fillStyle = far ? "rgba(16,19,34,.4)" : "rgba(13,14,25,.72)"; x.beginPath(); x.moveTo(X - w * 0.5, y - 230); x.lineTo(X + w * 0.45, y - 230); x.lineTo(X + w * 0.62 - 10, y + 210); x.lineTo(X - w * 0.8 - 10, y + 210); x.fill(); if (!far) for (let k = 0; k < 2; k++) { const u = y - 70 - k * 46 + rnd(i, 7 + k) * 40, d = k ? 1 : -1; x.lineWidth = w * 0.3; x.strokeStyle = "rgba(13,14,25,.72)"; x.beginPath(); x.moveTo(X, u + 24); x.quadraticCurveTo(X + d * 34, u, X + d * (70 + rnd(i, 9) * 40), u - 26); x.stroke(); } }
  for (let i = 0; i < 26; i++) { const X = rnd(i, 21) * 1240, [y, a] = way(X), l = 7 + rnd(i, 23) * 9; x.save(); x.translate(X, y + (rnd(i, 22) - 0.5) * 200); x.rotate(a + (rnd(i, 24) - 0.5) * 1.6); x.fillStyle = ["#3f6b4a", "#5b8a55", "#2f5542"][i % 3]; x.beginPath(); x.moveTo(-l, 0); x.quadraticCurveTo(0, -l * 0.55, l, 0); x.quadraticCurveTo(0, l * 0.5, -l, 0); x.fill(); x.restore(); }
  for (let i = 0; i < 34; i++) { const X = 60 + rnd(i, 31) * 1000, [y, a] = way(X), l = 60 + rnd(i, 33) * 170; x.save(); x.translate(X, y + (rnd(i, 32) - 0.5) * 220); x.rotate(a); x.globalAlpha = 0.1 + rnd(i, 34) * 0.22; x.fillStyle = "#dfe8f4"; x.beginPath(); x.moveTo(-l, 0); x.quadraticCurveTo(0, -1.1, l * 0.3, 0); x.quadraticCurveTo(0, 1.1, -l, 0); x.fill(); x.restore(); }
  /* the moon is the paper that nobody has painted */
  const X = 1006, Y = 398, R = 116, G = x.createRadialGradient(X, Y, R, X, Y, R * 2.3); G.addColorStop(0, "rgba(180,196,226,.42)"); G.addColorStop(1, "rgba(180,196,226,0)"); x.fillStyle = G; x.fillRect(X - 300, Y - 300, 600, 600); x.fillStyle = "#f2e7cd"; x.beginPath(); for (let i = 0; i <= 80; i++) { const a = (i / 80) * TAU, r = R * (1 + 0.012 * S(a * 5 + 1)); x.lineTo(X + K(a) * r, Y + S(a) * r); } x.fill();
  /* the edges of the stroke stay ink */
  const [mc, mx] = sheet(); brush(mx, P, { ...HAIR, w: (t) => wide(t) * 0.86, wet: (t) => wet(t) - 0.07, start: 0.05, end: 0.2 }); x.globalCompositeOperation = "destination-in"; x.drawImage(mc, 0, 0, W, H); lay(c); }

/* ---------- the people ---------- */
const mk = (n, s, o) => ({ ...mend({ ...randomLook(n, { gender: s }), hat: "none", glasses: "none", beard: "none", mask: "none", ears: "none", mark: "none", scar: "none", carry: "none", tie: "none", under: "none", over: "none", coat: "none", neck: "none", side: "none", thigh: "none", sling: "none", bit: "none", waist: "none", ...o }), fin: s });
const hunter = (i, s, kind, animal, o) => ({ ...hunterLook(mk("hh" + i, s, { height: "tall", ...o }), "konoha", kind), mk: { art: animal } });
const rogue = { ...mk("Kaze", "m", { height: "tall", hairF: "short", hairB: "nape", hairC: "#17151c", skin: "#c98f62", band: "konoha", slash: true }), ...outlaw({ name: "Kaze", vid: "konoha", temper: "jealous", rogue: 1, fear: 2, traits: [] }), mask: "k-konoha-2" };
{ const [c, x] = sheet(), run = (L, X, low, size, p, hold) => { const [y, a] = way(X); x.save(); x.translate(X, y + low); x.rotate(a * 0.86); drawSide(x, L, size, { p, way: "bound", mood: {}, ...(hold ? { hold } : {}) }); x.restore(); };
  run(hunter(2, "m", "keeper", "hawk", { hairF: "short", hairB: "none", hairC: "#17151c" }), 330, 58, 214, 0.3); run(hunter(1, "f", "tracker", "cat", { hairF: "part", hairB: "high", hairC: "#7d2430" }), 520, 56, 240, 0.02); run(hunter(0, "m", "blade", "fox", { hairF: "tufts", hairB: "nape", hairC: "#3a2620" }), 738, 56, 276, 0.16, [{ k: "katana" }]); run(rogue, 1050, 50, 346, 0.2, [null, { k: "cleaver" }]);
  lay(c, { shadowColor: "rgba(6,5,14,.6)", shadowBlur: 14 * Z, shadowOffsetX: -3 * Z, shadowOffsetY: 7 * Z }); }
{ const [c, x] = sheet(); drops(x, 1120, 440, 0.75, 240, 60, 7, 1.2, 1); drops(x, 1170, 170, -0.7, 120, 24, 17, 1.2, 0.8); soak(c); }

/* ---------- the name ----------
   Letters: 100 high, the line at 100. [width, [[points of a stroke, how wide the brush is at each of them], ...]] */
const LETTERS = {
  F: [72, [[[[-2, 13], [24, 9], [54, 4], [88, -9]], [12, 11.5, 10.5, 2.5]], [[[30, 6], [27, 40], [22, 76], [9, 114]], [12, 12, 11.5, 2.5]], [[[25, 51], [44, 48], [68, 38]], [10, 10.5, 2.5]]]],
  r: [52, [[[[15, 42], [13, 66], [10, 103]], [13, 11, 12.5]], [[[14, 65], [28, 47], [43, 44], [54, 55]], [5, 11, 13, 5]]]],
  e: [56, [[[[10, 76], [32, 70], [47, 58], [37, 44], [18, 51], [9, 77], [23, 99], [58, 86]], [7, 9, 11, 12, 13, 14, 12.5, 2]]]],
  s: [52, [[[[47, 54], [32, 43], [14, 51], [25, 68], [43, 81], [33, 99], [-2, 94]], [8, 12, 12, 13, 14, 12.5, 2]]]],
  h: [64, [[[[19, -18], [15, 26], [12, 66], [10, 104]], [14, 11.5, 11, 12.5]], [[[13, 67], [30, 47], [46, 54], [46, 78], [43, 98], [66, 90]], [4, 12, 13, 12, 12, 2]]]],
  I: [50, [[[[4, 5], [24, 2], [50, -5]], [9, 9, 2]], [[[29, 2], [26, 36], [23, 70], [21, 98]], [12.5, 11.5, 11.5, 12]], [[[-4, 103], [20, 101], [50, 93]], [9, 10.5, 2]]]],
  n: [64, [[[[15, 42], [13, 66], [10, 103]], [13, 11, 12.5]], [[[13, 67], [30, 47], [46, 54], [46, 78], [43, 98], [66, 90]], [4, 12, 13, 12, 12, 2]]]],
  k: [70, [[[[19, -18], [15, 26], [12, 66], [10, 104]], [14, 11.5, 11, 12.5]], [[[56, 40], [35, 58], [12, 74]], [11.5, 9.5, 4]], [[[24, 65], [42, 85], [64, 101], [108, 108]], [6, 11, 15.5, 2]]]] };
{ const [c, x] = sheet(), [cc, cx] = sheet(), write = (t, X0, Y, s) => { const k = s / 100; let X = X0; [...t].forEach((ch, i) => { const [w, l] = LETTERS[ch], turn = (rnd(i, 3) - 0.5) * 0.05, up = (rnd(i, 5) - 0.5) * 6; l.forEach(([p, ws], j) => { const q = smooth(p, true), T = []; for (let m = 0; m < q.length - 1; m++) for (let u = 0; u < 6; u++) { const a = q[m][0] + ((q[m + 1][0] - q[m][0]) * u) / 6, b = q[m][1] + ((q[m + 1][1] - q[m][1]) * u) / 6 + up; T.push([X + (a * K(turn) - b * S(turn)) * k, Y - s + (a * S(turn) + b * K(turn)) * k]); }
  /* where the brush is put down, and where it stops, it is pressed */ const big = ws[0] >= 9, blunt = ws[ws.length - 1] >= 9, wd = (v) => { const f = v * (ws.length - 1), a = Math.min(ws.length - 2, Math.floor(f)), e = sm(f - a), z = Math.pow((ws[a] + (ws[a + 1] - ws[a]) * e) / 12, 1.35) * 12.2; return z * k * (big ? 1 + 0.3 * Math.exp(-Math.pow((v - 0.06) / 0.11, 2)) : 1) * (blunt ? 1 + 0.22 * Math.exp(-Math.pow((v - 0.95) / 0.12, 2)) : 1); };
  brush(x, T, { core: cx, seed: i * 11 + j * 3 + ch.charCodeAt(0), w: wd, wet: (v) => (blunt ? 1 - 0.2 * Math.pow(v, 4) : 1 - 0.5 * Math.pow(v, 2.4)), start: 0.008, end: blunt ? 0.03 : 0.14, fine: 2.6 }); }); X += (w + 5) * k; }); return X; };
  write("Ink", write("Fresh", 66, 262, 138) + 32, 262, 138); soak(c); shine(cc, 0.95); }
/* the seal */
{ const [c, x] = sheet(), X = 276, Y = 290, s = 46, e = []; x.translate(X + s / 2, Y + s / 2); x.rotate(-0.035); x.translate(-s / 2, -s / 2); x.fillStyle = RED; x.beginPath(); for (let i = 0; i < 4; i++) for (let j = 0; j < 12; j++) { const f = j / 12, n = (rnd(i * 12 + j, 3) - 0.5) * 1.5; e.push(i === 0 ? [f * s, n] : i === 1 ? [s + n, f * s] : i === 2 ? [s - f * s, s + n] : [n, s - f * s]); } e.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fill(); x.globalCompositeOperation = "destination-out"; x.font = "900 " + s * 0.457 + "px 'Noto Serif CJK JP', serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("\u65b0", s / 2, s * 0.285); x.fillText("\u58a8", s / 2, s * 0.725); for (let i = 0; i < 40; i++) { x.globalAlpha = 0.5; x.beginPath(); x.arc(rnd(i, 41) * s, rnd(i, 42) * s, rnd(i, 43) * 0.7, 0, 7); x.fill(); } lay(c, { globalCompositeOperation: "multiply", globalAlpha: 0.95 }); }
const words = (t, X, Y, font, col, sp) => { g.save(); g.font = font; g.letterSpacing = sp + "px"; g.fillStyle = col; g.fillText(t, X, Y); g.restore(); };
document.fonts.ready.then(() => { const F = "Georgia, Gelasio, serif"; words("SHINOBI TACTICS", 68, 74, "700 27px " + F, INK, 7.5); words("UPDATE 24", 68, 322, "700 24px Cambria, Caladea, " + F, RED, 6); document.title = "done"; });
`;
const r = await build({ stdin: { contents: art, resolveDir: path.join(here, "../src/game"), loader: "js" }, bundle: true, format: "iife", write: false, logLevel: "error", loader: { ".js": "jsx" } });
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const b = await chromium.launch(fs.existsSync(process.env.SL_CHROMIUM || "/opt/pw-browsers/chromium") ? { executablePath: process.env.SL_CHROMIUM || "/opt/pw-browsers/chromium" } : {}); const page = await b.newPage(); page.on("pageerror", (e) => { console.log("error: " + e.message); process.exitCode = 1; });
await page.setContent('<body><canvas id="c"></canvas></body>'); await page.addScriptTag({ content: r.outputFiles[0].text }); await page.waitForFunction(() => document.title === "done", null, { timeout: 60000 });
const url = await page.evaluate(() => document.getElementById("c").toDataURL("image/jpeg", 0.92)); fs.writeFileSync(out, Buffer.from(url.split(",")[1], "base64")); await b.close(); console.log(out + ", " + Math.round(fs.statSync(out).size / 1024) + " KB");
