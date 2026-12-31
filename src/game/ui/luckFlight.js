/* Falkor flies across the screen, over everything that is on it. Five times: far away, low, around the middle, down from the top, and then so close that you see his eye.
   After that a golden bell rings, and somebody writes with a brush.
     PLAN(w, h)            the five flights: { at, d: seconds, u: how large he is, len, pts: where, sway: how much he winds, lid, stay: [from, to] where he slows down }
     END, WORDS            when the bell rings, and when all of it is over
     drawFlight(g, w, h, t, K)   the picture after t seconds. K: its own memory
     gust(t)               how hard the wind is on what lies on the screen, -1 to 1 (ui/luck.jsx moves the open window with it) */
import { dragonAt, goldDust, shine } from "./luckDragon.js";
import { brushWidth, brushWord, stamp, swash } from "./brushWords.js";
import { rnd, smooth } from "./paper.js";

export const FLIGHTS = 5, BELL = 9.5, WRITE = BELL + 0.35, END = BELL + 7.2;
const ease = (q) => (q < 0.5 ? 2 * q * q : 1 - (1 - q) * (1 - q) * 2), mild = (q) => q * 0.55 + ease(q) * 0.45;
/* he comes in fast, nearly stands still so that you can look at each other, and goes */
const linger = (q, y0, y1) => { const a = 0.36, b = 0.7; return q < a ? y0 * (1 - Math.pow(1 - q / a, 1.9)) : q < b ? y0 + (y1 - y0) * ((q - a) / (b - a)) : y1 + (1 - y1) * Math.pow((q - b) / (1 - b), 1.8); };
const circle = (x, y, r, a, b, n, k) => Array.from({ length: n }, (_, i) => { const q = a + ((b - a) * i) / (n - 1); return [x + Math.cos(q) * r * (k || 1), y + Math.sin(q) * r]; });
export const PLAN = (w, h) => { const m = Math.min(w, h * 1.7), P = Math.PI; return [
  { at: 0.1, d: 1.7, u: m * 0.0125, len: 12, sway: 0.9, pts: [[-0.06 * w, 0.2 * h], [0.25 * w, 0.13 * h], [0.55 * w, 0.21 * h], [0.8 * w, 0.12 * h], [1.08 * w, 0.17 * h]] },
  { at: 1.6, d: 1.8, u: m * 0.022, len: 12, sway: 1.05, pts: [[1.08 * w, 0.66 * h], [0.76 * w, 0.8 * h], [0.5 * w, 0.72 * h], [0.24 * w, 0.84 * h], [-0.08 * w, 0.7 * h]] },
  /* once around the middle of the screen, where a window usually is */ { at: 3.1, d: 2.3, u: m * 0.03, len: 12, sway: 0.5, pts: [[-0.08 * w, 0.92 * h], [0.2 * w, 0.88 * h]].concat(circle(0.5 * w, 0.48 * h, 0.37 * h, P * 0.62, -P * 1.18, 13, 1.32), [[0.3 * w, 0.9 * h], [0.62 * w, 0.95 * h], [0.9 * w, 0.66 * h], [1.1 * w, 0.3 * h]]) },
  { at: 5.1, d: 1.6, u: m * 0.05, len: 12, sway: 0.7, pts: [[1.0 * w, -0.24 * h], [0.86 * w, 0.18 * h], [0.6 * w, 0.52 * h], [0.3 * w, 0.62 * h], [-0.02 * w, 0.92 * h], [-0.12 * w, 1.3 * h]] },
  { at: 6.4, d: 3.3, u: m * 0.165, len: 10.5, sway: 0.42, look: 0.04, stay: [0.74 * w, 0.96 * w], pts: [[-0.3 * w, 0.8 * h], [0.05 * w, 0.62 * h], [0.4 * w, 0.46 * h], [0.75 * w, 0.42 * h], [1.15 * w, 0.24 * h], [1.6 * w, 0.02 * h]] },
]; };
/* a line that one can ask for a place on it: [x, y] after d pixels. In front of its beginning and behind its end it goes on straight */
const railOf = (pts) => { const p = smooth(pts, true), L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const n = p.length - 1, all = L[n]; return { all, at(d) { if (d <= 0) { const a = p[0], b = p[1], k = d / (L[1] || 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } if (d >= all) { const a = p[n - 1], b = p[n], k = (d - all) / (L[n] - L[n - 1] || 1); return [b[0] + (b[0] - a[0]) * k, b[1] + (b[1] - a[1]) * k]; } let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= d) lo = m; else hi = m; } const k = (d - L[lo]) / (L[hi] - L[lo] || 1); return [p[lo][0] + (p[hi][0] - p[lo][0]) * k, p[lo][1] + (p[hi][1] - p[lo][1]) * k]; } }; };
const GAPS = 0.95, headAt = (F, R, q) => { const all = R.all + F.u * GAPS * (F.len + 3); return (F.stay ? linger(q, F.stay[0] / all, F.stay[1] / all) : mild(q)) * all; };
/* he winds from side to side, more at the back than at the front */
const wayOf = (F, R, q, t) => { const d = headAt(F, R, q), v = F.stay ? 1.7 : 5.2; return (s) => { const D = d - s * F.u * GAPS, [x, y] = R.at(D), [a, b] = R.at(D - 4), n = Math.hypot(x - a, y - b) || 1, k = Math.sin(s * 0.78 - t * v) * F.sway * F.u * Math.min(1.25, 0.12 + s * 0.24); return [x - ((y - b) / n) * k, y + ((x - a) / n) * k]; }; };
/* gold falls from him wherever he has been. When: worked out once, so that every picture can be drawn by itself */
const dustOf = (F, R, i) => { const l = [], n = [16, 26, 56, 40, 90][i], T = 60, H = Array.from({ length: T + 1 }, (_, k) => headAt(F, R, k / T)); for (let k = 0; k < n; k++) { const d = rnd(k, i + 3) * R.all, back = rnd(k, i + 7) * F.len * F.u, j = H.findIndex((x) => x >= d + back); if (j < 0) continue; const [x, y] = R.at(d); l.push([x + (rnd(k, i + 11) - 0.5) * F.u * 2.4, y + (rnd(k, i + 13) - 0.5) * F.u * 2.4, F.at + (j / T) * F.d, Math.max(1.5, Math.min(7, F.u * (0.045 + rnd(k, i + 17) * 0.05)))]); } return l; };
const setup = (w, h) => { const F = PLAN(w, h), R = F.map((f) => railOf(f.pts)); return { w, h, F, R, dust: F.flatMap((f, i) => dustOf(f, R[i], i)) }; };
export const gust = (t) => PLAN(1000, 600).reduce((a, f, i) => { const q = (t - f.at) / f.d; return q > 0 && q < 1.25 ? a + Math.sin(Math.min(1, q / 1.05) * Math.PI) * Math.sin(t * 9) * [0.05, 0.16, 0.42, 0.6, 1][i] * (i % 2 ? -1 : 1) : a; }, 0);

const WORDS = ["The Luck Dragon", "has chosen you."];
/* the ink, the words on it, and a seal. t: seconds since the bell */
export function drawWords(g, w, h, t) {
  const s = Math.min(h * 0.2, w * 0.082), a = brushWidth(WORDS[0], s), s2 = s * 0.82, b = brushWidth(WORDS[1], s2), all = Math.max(a, s * 1.5 + b + s * 0.95), x = (w - all) / 2, y = h * 0.47, out = Math.min(1, Math.max(0, (END - BELL - 0.4 - t) / 0.9)), ink = Math.min(1, t / 0.42), e = 1 - (1 - ink) ** 3; if (out <= 0) return; g.save(); g.globalAlpha = out;
  swash(g, x - s * 0.95, y - s * 0.32, a + s * 1.75, s * 1.62, e, "#120c15", 3); swash(g, x + s * 0.72, y + s * 0.98, b + s * 2.5, s * 1.3, 1 - (1 - Math.min(1, Math.max(0, (t - 0.16) / 0.42))) ** 3, "#120c15", 9);
  const o = { ink: "#e8b548", light: "#fff4cc", edge: "rgba(255,190,80,.5)" }, p = (t - 0.3) / 1.0, q = (t - 1.25) / 0.95; if (p > 0) brushWord(g, WORDS[0], x, y, s, { ...o, p }); if (q > 0) brushWord(g, WORDS[1], x + s * 1.5, y + s * 1.16, s2, { ...o, p: q }); stamp(g, x + s * 1.5 + b + s * 0.5, y + s * 0.86, s * 0.33, (t - 2.35) / 0.16, "#b3231a"); g.restore();
  /* light that goes over the words once */ const k = (t - 2.5) / 0.9; if (k > 0 && k < 1) { g.save(); g.globalCompositeOperation = "lighter"; shine(g, x + all * k, y - s * 0.1, s * 1.5, 0.5 * Math.sin(k * Math.PI) * out); g.restore(); }
}
export function drawFlight(g, w, h, t, K) {
  const M = K.w === w && K.h === h ? K : Object.assign(K, setup(w, h)); g.clearRect(0, 0, w, h);
  /* the room gets a little darker, so that he shines */ const dim = Math.min(1, t / 0.8) * Math.min(1, Math.max(0, (END - t) / 0.9)); g.fillStyle = "rgba(14,8,20," + (0.3 * dim).toFixed(3) + ")"; g.fillRect(0, 0, w, h);
  M.F.forEach((f, i) => { const q = (t - f.at) / f.d; if (q <= 0 || q >= 1) return; const way = wayOf(f, M.R[i], q, t), big = i === 4;
    /* his shadow on what lies below him */ g.save(); for (let s = 0; s < f.len; s += 0.8) { const [x, y] = way(s), r = f.u * (s < 1 ? 1 : 0.75 - s * 0.03) * 1.5, X = x + f.u * 0.5, Y = y + f.u * 1.3, G = g.createRadialGradient(X, Y, 0, X, Y, r); G.addColorStop(0, "rgba(20,10,26,.3)"); G.addColorStop(1, "rgba(20,10,26,0)"); g.fillStyle = G; g.fillRect(X - r, Y - r, r * 2, r * 2); } g.restore();
    const near = big ? Math.max(0, 1 - Math.abs(q - 0.53) / 0.2) : 0; dragonAt(g, f.u, way, { t, len: f.len, glow: 0.55, right: big ? 1 : undefined, rough: K.slow || (!big && i !== 3), lid: big ? 0.3 : 0.2, blink: big && q > 0.52 && q < 0.6 ? 1 : 0, look: (f.look || 0) - near * 0.06 }); });
  goldDust(g, M.dust, t, 2.6);
  if (t > BELL) { const b = t - BELL; /* the bell: one flash, and rings that go out from the middle */ if (b < 1.6) { g.save(); g.globalCompositeOperation = "lighter"; shine(g, w / 2, h * 0.47, Math.max(w, h) * (0.3 + b * 0.5), 0.75 * Math.max(0, 1 - b / 0.7)); [0, 0.14, 0.3].forEach((d) => { const q = (b - d) / 1.2; if (q > 0 && q < 1) { g.strokeStyle = "rgba(255,220,140," + (0.55 * (1 - q)).toFixed(3) + ")"; g.lineWidth = 2 + 5 * (1 - q); g.beginPath(); g.ellipse(w / 2, h * 0.47, w * 0.62 * Math.pow(q, 0.6), h * 0.52 * Math.pow(q, 0.6), 0, 0, 7); g.stroke(); } }); g.restore(); }
    const fall = M.fall || (M.fall = Array.from({ length: 70 }, (_, i) => [rnd(i, 3) * w, rnd(i, 5) * h * 0.75 - h * 0.05, BELL + rnd(i, 7) * 3.4, 2 + rnd(i, 9) * 4])); goldDust(g, fall, t, 3.4); drawWords(g, w, h, b - (WRITE - BELL)); }
}
