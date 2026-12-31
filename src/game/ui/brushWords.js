/* Words written with a large brush: a wedge where the brush is put down, a stroke that swells, and dry hair where it leaves the paper. The letters are ours, so they look the same on every computer.
     brushWidth(text, size)                         how wide it will be
     brushWord(g, text, x, y, size, { p, ink, light, edge })   p: how much of it has been written, from 0 to 1. x, y: the left end of the line on which the letters stand
     swash(g, x, y, w, h, p, color, seed)           one long stroke of ink, for words to stand on
     stamp(g, x, y, r, p, color)                    a red seal with the sign for luck
   LETTERS: 100 high, the line at 100: [width, [[points of a stroke, how wide it is at each of them], …]]. Another letter: one line */
import { limb, path, rnd, smooth } from "./paper.js";

const LETTERS = {
  T: [82, [[[[-6, 16], [22, 9], [56, 5], [86, -8]], [5, 16, 13, 3]], [[[44, 4], [41, 34], [39, 72], [34, 106]], [16, 13, 15, 3]]]],
  L: [72, [[[[22, -8], [18, 24], [14, 62], [10, 96]], [16, 14, 12, 15]], [[[4, 93], [30, 99], [58, 92], [78, 76]], [12, 16, 14, 2]]]],
  F: [70, [[[[-4, 14], [24, 7], [52, 4], [80, -8]], [5, 16, 14, 3]], [[[26, 4], [22, 40], [19, 78], [14, 108]], [16, 13, 14, 3]], [[[22, 48], [42, 45], [62, 36]], [6, 14, 3]]]],
  l: [30, [[[[17, -16], [14, 26], [11, 68], [14, 98], [30, 90]], [15, 12, 12, 13, 2]]]],
  D: [90, [[[[20, -4], [17, 34], [14, 70], [12, 101]], [17, 13, 13, 15]], [[[2, 7], [34, 1], [68, 16], [80, 50], [62, 84], [30, 99], [4, 99]], [5, 13, 18, 19, 17, 14, 4]]]],
  a: [64, [[[[44, 52], [28, 44], [11, 58], [9, 84], [24, 99], [42, 82]], [6, 13, 15, 14, 12, 5]], [[[48, 42], [44, 70], [47, 97], [64, 88]], [14, 12, 13, 2]]]],
  c: [52, [[[[48, 56], [36, 44], [17, 52], [8, 77], [22, 99], [52, 86]], [9, 13, 15, 15, 14, 2]]]],
  e: [54, [[[[9, 76], [32, 70], [45, 58], [34, 44], [16, 53], [8, 78], [24, 99], [54, 87]], [4, 9, 12, 13, 14, 15, 14, 2]]]],
  g: [62, [[[[44, 52], [27, 44], [10, 59], [11, 82], [27, 89], [43, 74]], [6, 13, 14, 13, 11, 5]], [[[48, 42], [46, 76], [42, 112], [24, 130], [2, 118]], [14, 13, 14, 13, 2]]]],
  h: [62, [[[[17, -16], [14, 26], [11, 66], [9, 104]], [15, 12, 12, 14]], [[[13, 66], [29, 47], [44, 53], [45, 76], [42, 99], [60, 92]], [4, 13, 15, 13, 13, 2]]]],
  k: [62, [[[[17, -16], [14, 26], [11, 66], [9, 104]], [15, 12, 12, 14]], [[[48, 42], [30, 60], [13, 71]], [12, 11, 4]], [[[22, 64], [38, 84], [64, 108]], [5, 17, 2]]]],
  n: [62, [[[[14, 42], [12, 66], [9, 103]], [15, 11, 14]], [[[12, 66], [28, 47], [44, 53], [45, 76], [42, 99], [60, 92]], [4, 13, 15, 13, 13, 2]]]],
  o: [62, [[[[30, 43], [12, 56], [8, 80], [25, 100], [46, 88], [51, 62], [36, 45], [22, 47]], [8, 14, 16, 14, 15, 14, 9, 2]]]],
  r: [50, [[[[14, 42], [12, 66], [9, 103]], [15, 11, 14]], [[[12, 66], [27, 47], [42, 45], [50, 56]], [4, 13, 15, 3]]]],
  s: [50, [[[[44, 52], [29, 43], [13, 53], [25, 68], [41, 81], [30, 99], [2, 95]], [6, 13, 14, 14, 15, 14, 2]]]],
  u: [64, [[[[12, 42], [9, 74], [20, 99], [37, 88], [47, 66]], [15, 13, 14, 11, 4]], [[[50, 41], [47, 72], [49, 97], [66, 88]], [14, 12, 13, 2]]]],
  y: [58, [[[[9, 42], [15, 67], [29, 82]], [15, 12, 5]], [[[53, 40], [40, 78], [25, 112], [-2, 132]], [14, 13, 12, 2]]]],
  ".": [28, [[[[9, 92], [14, 100], [18, 97]], [10, 16, 5]]]],
  " ": [34, []],
};
const GAP = 4, at = (t) => [...t].map((c) => LETTERS[c] || LETTERS[" "]);
export const brushWidth = (t, s) => (at(t).reduce((a, [w]) => a + w + GAP, -GAP) * s) / 100;
/* a stroke as somebody writes it: the middle line with many points, and how wide the brush is there */
const run = ([p, w]) => { const q = smooth(p, true), n = q.length - 1, big = w[0] >= 12, blunt = w[w.length - 1] >= 12, W = q.map((_, i) => { const F = i / n, f = F * (w.length - 1), a = Math.min(w.length - 2, Math.floor(f)), k = f - a, e = k * k * (3 - 2 * k), v = Math.pow((w[a] + (w[a + 1] - w[a]) * e) / 12, 1.5) * 12.4;
  /* where the brush is put down, and where it stops, it is pressed */ return v * (big ? (F < 0.07 ? 0.2 + (F / 0.07) * 1.05 : 1 + 0.34 * Math.exp(-Math.pow((F - 0.07) / 0.13, 2))) : 1) * (blunt ? (F > 0.95 ? Math.max(0.16, (1 - F) / 0.05) * 1.2 : 1 + 0.26 * Math.exp(-Math.pow((F - 0.95) / 0.12, 2))) : 1); }); return [q, W]; };
const done = {}; const strokes = (c) => done[c] || (done[c] = (LETTERS[c] || LETTERS[" "])[1].map(run));
/* the dry end: thin lines without ink, in the direction in which the brush went */
function dry(g, q, W, from, seed, k) { const n = q.length - 1; g.save(); g.globalCompositeOperation = "destination-out"; g.lineCap = "round"; for (let j = 0; j < 7; j++) { const side = (rnd(j, seed) - 0.5) * 0.86, a = Math.floor(n * (from + rnd(j, seed + 3) * 0.24)), b = Math.floor(n * (0.86 + rnd(j, seed + 7) * 0.2)); if (b - a < 3) continue; g.globalAlpha = 0.45 + rnd(j, seed + 5) * 0.5; g.lineWidth = k * (0.5 + rnd(j, seed + 9) * 1.5); g.beginPath(); for (let i = a; i <= Math.min(n, b); i++) { const e = q[Math.min(n, i + 1)], s = q[Math.max(0, i - 1)], d = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, x = q[i][0] - ((e[1] - s[1]) / d) * side * W[i], y = q[i][1] + ((e[0] - s[0]) / d) * side * W[i]; if (i === a) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); } g.restore(); }
const SHEETS = {};
const sheet = (k, w, h) => { const c = SHEETS[k] || (SHEETS[k] = document.createElement("canvas")); if (c.width < w || c.height < h) { c.width = Math.ceil(w); c.height = Math.ceil(h); } const x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, c.width, c.height); return [c, x]; };
export function brushWord(g, text, x, y, size, o) {
  const O = o || {}, p = O.p === undefined ? 1 : Math.max(0, Math.min(1, O.p)), k = size / 100, z = Math.max(1, Math.hypot(g.getTransform().a, g.getTransform().b)), W = brushWidth(text, size) + size, H = size * 2, all = [...text].reduce((a, c) => a + strokes(c).length, 0) || 1; let n = 0, X = size * 0.4; const pad = size * 0.5, [c, q] = sheet("word", W * z, H * z); q.scale(z, z);
  [...text].forEach((ch, i) => { const L = LETTERS[ch] || LETTERS[" "], S = strokes(ch), turn = (rnd(i, 3) - 0.5) * 0.07, lift = (rnd(i, 5) - 0.5) * 7; S.forEach((s, j) => { const f = Math.max(0, Math.min(1, p * all - n)); n++; if (f <= 0) return; const m = Math.max(2, Math.round(s[0].length * f)), P = s[0].slice(0, m), V = s[1].slice(0, m); if (f < 1) V[m - 1] = V[m - 1] * 0.4; q.save(); q.translate(X, pad); q.scale(k, k); q.rotate(turn); q.translate(0, lift); q.fillStyle = O.ink || "#e8b84c"; q.fill(path(limb(P, V))); /* each letter on its own sheet would be cleaner and much slower: the dry end is only cut where nothing else lies yet */ if (f >= 1) { q.save(); q.clip(path(limb(P, V.map((v) => v * 1.02)))); dry(q, P, V, 0.5, i * 7 + j, 1.5); q.restore(); } q.restore(); }); X += (L[0] + GAP) * k; });
  /* light from above, on what has been written */ if (O.light) { q.save(); q.globalCompositeOperation = "source-atop"; const G = q.createLinearGradient(0, pad - size * 0.1, 0, pad + size * 1.25); G.addColorStop(0, O.light); G.addColorStop(0.45, "rgba(255,255,255,0)"); G.addColorStop(1, O.shade || "rgba(90,40,10,.5)"); q.fillStyle = G; q.fillRect(0, 0, W, H); q.restore(); }
  g.save(); if (O.edge) { g.shadowColor = O.edge; g.shadowBlur = size * 0.12 * z; } g.drawImage(c, 0, 0, W * z, H * z, x - size * 0.4, y - size - pad, W, H); if (O.edge) { g.shadowBlur = size * 0.03 * z; g.drawImage(c, 0, 0, W * z, H * z, x - size * 0.4, y - size - pad, W, H); } g.restore();
}
/* one stroke of ink from the left to the right, by a brush with many hairs: each of them begins and ends somewhere else, and where a hair was dry one can see through */
export function swash(g, x, y, w, h, p, col, seed) {
  if (p <= 0) return; const s = seed || 1, n = 22; g.save(); g.fillStyle = col; for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, edge = Math.abs(f - 0.5) * 2, a = w * (0.005 + rnd(i, s) * 0.05 + edge * edge * 0.03), b = w * (1 - rnd(i, s + 1) * 0.2 - edge * edge * 0.05), e = a + (b - a) * Math.min(1, Math.max(0, p * 1.12 - rnd(i, s + 2) * 0.12)), Y = y + (f - 0.5) * h, r = (h / n) * (0.72 + rnd(i, s + 3) * 0.34), c = (v) => -Math.sin(v * 2.9 + 0.35) * h * 0.075; if (e - a < 4) continue; const P = [], W = []; for (let j = 0; j <= 12; j++) { const v = j / 12, X = a + (e - a) * v; P.push([x + X, Y + c(X / w) + (rnd(j, i + s) - 0.5) * h * 0.006]); W.push(r * 2 * Math.min(1, v * 9 + 0.08, (1 - v) * (i % 3 ? 3.2 : 1.7) + 0.06)); } g.globalAlpha = i % 7 === 3 ? 0.72 : 0.95; g.fill(path(limb(P, W))); }
  g.globalAlpha = 0.5; for (let i = 0; i < 26; i++) { const v = p * rnd(i, s + 6), Y = y + (rnd(i, s + 7) - 0.5) * h * 1.36; g.beginPath(); g.ellipse(x + v * w, Y - Math.sin(v * 2.9 + 0.35) * h * 0.075, h * (0.006 + rnd(i, s + 8) * 0.016), h * (0.004 + rnd(i, s + 9) * 0.008), 0, 0, 7); g.fill(); } g.restore();
}
/* the sign for luck, as it is cut into a seal: straight lines, all of the same width */
const LUCK = [[[0.16, 0.08], [0.24, 0.16]], [[0.05, 0.24], [0.38, 0.24]], [[0.36, 0.24], [0.08, 0.54]], [[0.22, 0.36], [0.22, 0.95]], [[0.26, 0.46], [0.38, 0.56]], [[0.48, 0.1], [0.96, 0.1]], [[0.55, 0.22], [0.9, 0.22]], [[0.55, 0.22], [0.55, 0.4]], [[0.9, 0.22], [0.9, 0.4]], [[0.55, 0.4], [0.9, 0.4]], [[0.5, 0.53], [0.95, 0.53]], [[0.5, 0.53], [0.5, 0.94]], [[0.95, 0.53], [0.95, 0.94]], [[0.5, 0.73], [0.95, 0.73]], [[0.725, 0.53], [0.725, 0.94]], [[0.5, 0.94], [0.95, 0.94]]];
export function stamp(g, x, y, r, p, col) {
  if (p <= 0) return; const e = Math.min(1, p), k = 1 + (1 - e) * (1 - e) * 1.6; g.save(); g.translate(x, y); g.rotate(-0.06); g.scale(k, k); g.globalAlpha *= Math.min(1, e * 2.2); const s = r * 1.72, b = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const f = j / 5, n = (rnd(i * 5 + j, 3) - 0.5) * r * 0.06; b.push(i === 0 ? [-r + f * 2 * r, -r + n] : i === 1 ? [r + n, -r + f * 2 * r] : i === 2 ? [r - f * 2 * r, r + n] : [-r + n, r - f * 2 * r]); }
  g.fillStyle = col || "#b3231a"; g.fill(path(smooth(b.map(([a, c], i) => (i % 5 ? [a, c] : [a, c, 1]))))); g.strokeStyle = "#fff3dc"; g.lineCap = "square"; g.lineWidth = r * 0.12; LUCK.forEach(([[a, c], [d, f]]) => { g.beginPath(); g.moveTo((a - 0.5) * s, (c - 0.51) * s); g.lineTo((d - 0.5) * s, (f - 0.51) * s); g.stroke(); }); g.restore();
}
