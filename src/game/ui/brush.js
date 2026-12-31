/* A brush with ink. Every hair of it draws a line of its own, and where a hair is dry one can see what is behind it.
     stroke(x, p, { w(t), wet(t), seed, col, fine, long, stray, start, end })   p: points. w: how wide it is at t, from 0 to 1, and wet: how much ink there is
     drops(x, X, Y, a, far, n, { seed, wide, size, col })                      drops that fly from there in the direction a */
import { rnd } from "./paper.js";
export const INK = "#15131b"; const cl = (v) => Math.max(0, Math.min(1, v)), sm = (v) => v * v * (3 - 2 * v);
const field = (seed) => (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = sm(x - a), v = sm(y - b), n = (i, j) => rnd(i * 1.37 + j * 57.31, seed); return (n(a, b) * (1 - u) + n(a + 1, b) * u) * (1 - v) + (n(a, b + 1) * (1 - u) + n(a + 1, b + 1) * u) * v; };
export function stroke(x, p0, o) {
  const p = []; for (let i = 0; i < p0.length - 1; i++) { const [a, b] = [p0[i], p0[i + 1]], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let j = 0; j < k; j++) p.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]); } p.push(p0[p0.length - 1]);
  const n = p.length - 1, D = [0], F = field(o.seed || 1), G = field((o.seed || 1) + 9); for (let i = 1; i <= n; i++) D.push(D[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const L = D[n] || 1, top = Math.max(...p.map((_, i) => o.w(i / n))), hairs = Math.max(10, Math.min(420, Math.round(top * (o.fine || 1.4)))), lg = (o.long || 1) * Math.max(0.6, top / 90), wet = o.wet || (() => 0.8);
  const N = p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  x.save(); x.strokeStyle = o.col || INK; x.lineCap = x.lineJoin = "round";
  for (let h = 0; h < hairs; h++) { const f = (h + 0.5) / hairs - 0.5, e = Math.abs(f) * 2, a = L * (o.start || 0.01) * rnd(h, 3), b = L - L * (o.end === undefined ? 0.2 : o.end) * Math.pow(rnd(h, 5), 1.4); let on = 0, last = 0;
    for (let i = 0; i <= n; i++) { const t = D[i] / L, w = o.w(t), v = F(h * 0.3, D[i] / (52 * lg)) * 0.6 + F(h * 0.9 + 40, D[i] / (23 * lg)) * 0.4, dry = v + e * e * 0.2 > wet(t) * 1.3 - 0.03, k = f * w + (G(h * 0.5, D[i] / (60 * lg)) - 0.5) * w * (o.stray === undefined ? 0.05 : o.stray), X = p[i][0] + N[i][0] * k, Y = p[i][1] + N[i][1] * k;
      if (!dry && D[i] >= a && D[i] <= b) { if (!on) { x.beginPath(); x.moveTo(X, Y); on = 1; last = i; } else x.lineTo(X, Y); if (i - last > 7) { x.lineWidth = Math.max(0.5, (w / hairs) * (1.4 + rnd(h, 11) * 0.9)); x.stroke(); x.beginPath(); x.moveTo(X, Y); last = i; } } else if (on) { x.lineWidth = Math.max(0.5, (w / hairs) * 1.3); x.stroke(); on = 0; } }
    if (on) { x.lineWidth = Math.max(0.5, (o.w(1) / hairs) * 1.6); x.stroke(); } }
  x.restore();
}
export function drops(x, X, Y, a, far, n, o) { const O = o || {}, s0 = O.seed || 1, wide = O.wide || 1, size = O.size || 1; x.save(); x.fillStyle = O.col || INK; for (let i = 0; i < n; i++) { const d = Math.pow(rnd(i, s0), 1.3) * far, b = a + (rnd(i, s0 + 1) - 0.5) * wide, r = (0.5 + Math.pow(rnd(i, s0 + 2), 6) * 8) * size, k = 1 + rnd(i, s0 + 3) * 0.9 * (d / far); x.save(); x.translate(X + Math.cos(b) * d, Y + Math.sin(b) * d); x.rotate(b); x.beginPath(); x.ellipse(0, 0, r * k, r / Math.sqrt(k), 0, 0, 7); x.fill(); x.restore(); } x.restore(); }
