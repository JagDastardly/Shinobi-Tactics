/* What techniques are made of, for ui/acts.js. A matter has four colors, from the darkest to the brightest, and belongs to a kind, and the
   kind says how it moves and what shapes it takes:
     tongue(C, x, y, h, w, i, t, c)   something that stands up from the ground: a flame, a splash, a spike, a plume
     bit(C, x, y, s, r, i, c)         a small piece that flies about
     orb(C, x, y, r, t, c, lv)        a ball of it
     stream(C, pts, w, t, c)          a body along a line: a dragon, a jet, a root
     floor(C, x, y, s, q, c, i)       what is left on the ground. q goes from 0 to 1 while it appears
   A new material is one line in MATTER. A new kind of movement is one entry in KIND. t is a clock that never stops */
import { cloud, dk, limb, lock, lt, oval, rnd, smooth, star } from "./paper.js";

const S = Math.sin, K = Math.cos, TAU = Math.PI * 2, F = { flat: 1, plain: 1 };
export const turn = (pts, x, y, r) => pts.map(([a, b, c]) => [x + a * K(r) - b * S(r), y + a * S(r) + b * K(r), c]);
export const box = (x, y, w, h, r) => turn([[-w, -h], [w, -h * 0.94], [w * 0.96, h], [-w * 0.97, h * 0.92]], x, y, r || 0);
export const zig = (x0, y0, x1, y1, w, seed, n) => { const m = n || 6, A = [], B = [], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; for (let i = 0; i <= m; i++) { const t = i / m, o = i === 0 || i === m ? 0 : (rnd(i, seed) - 0.5) * l * 0.24, q = w * (1 - Math.abs(t - 0.4) * 0.9); A.push([x0 + dx * t + nx * (o + q), y0 + dy * t + ny * (o + q)]); B.unshift([x0 + dx * t + nx * (o - q), y0 + dy * t + ny * (o - q)]); } return A.concat(B); };
export const crescent = (x, y, r, w, a, span) => { const o = [], z = span || 1; for (let i = 0; i <= 12; i++) { const t = (-1 + i / 6) * z; o.push([x + K(a + t) * r, y + S(a + t) * r]); } for (let i = 12; i >= 0; i--) { const u = -1 + i / 6, t = u * z, q = r - w * (1 - u * u); o.push([x + K(a + t) * q, y + S(a + t) * q]); } return o; };
/* a crescent that lies on the ground */
export const flatRing = (x, y, r, w, a, span, k) => crescent(0, 0, r, w, a, span).map(([p, q]) => [x + p, y + q * (k || 0.5)]);
const alongs = (pts, f) => { const c = pts.length > 2 ? smooth(pts, true) : pts, n = c.length; for (let i = 0; i < n; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)]; f(c[i][0], c[i][1], Math.atan2(b[1] - a[1], b[0] - a[0]), i / (n - 1), i, n); } };
const taper = (w) => [w * 0.12, w * 0.7, w, w * 0.96, w * 0.8];

const KIND = {
  flame: {
    tongue(C, x, y, h, w, i, t, c) { const b = S(t * 9 + i * 2.1) * 0.12 + (i % 2 ? 0.1 : -0.1), X = x + S(t * 7 + i) * w * 0.22; C.cut(lock(x, y, X, y - h, w, b), c[1]); C.cut(lock(x + w * 0.05, y, x + (X - x) * 0.6, y - h * 0.68, w * 0.66, b), c[2]); C.cut(lock(x, y, x, y - h * 0.38, w * 0.38, b), c[3], F); },
    bit(C, x, y, s, r, i, c) { C.cut(turn(lock(-s, 0, s, 0, s * 0.9, 0.2), x, y, r), c[1 + (i % 3)]); },
    orb(C, x, y, r, t, c, lv) { const n = 7 + lv * 2; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + t * 1.6, l = r * (1.16 + 0.24 * rnd(i, 3) + 0.08 * S(t * 11 + i)); C.cut(lock(x + K(a) * r * 0.62, y + S(a) * r * 0.62, x + K(a + 0.42) * l, y + S(a + 0.42) * l, r * 0.62, 0.22), i % 2 ? c[1] : c[0]); } C.cut(oval(x, y, r * 0.86), c[1]); [0, 2.1, 4.2].forEach((a) => C.cut(crescent(x, y, r * 0.8, r * 0.26, t * 5 + a, 0.95), c[2], F)); C.cut(oval(x, y, r * 0.5), c[2], F); [0, 2.1, 4.2].forEach((a) => C.cut(crescent(x, y, r * 0.46, r * 0.18, -t * 6 + a, 0.9), c[3], F)); C.cut(oval(x, y, r * 0.22), "#fffbe8", F); },
    stream(C, p, w, t, c) { C.cut(limb(p, taper(w)), c[1]); alongs(p, (x, y, r, q, i) => { if (i % 3) return; const l = w * (0.85 + 0.3 * S(t * 12 + i)) * (0.4 + q * 0.8), k = i % 2 ? 1 : -1; C.cut(lock(x, y, x + K(r + Math.PI + k * 0.75) * l, y + S(r + Math.PI + k * 0.75) * l, w * 0.5, k * 0.16), i % 4 ? c[1] : c[0]); }); C.cut(limb(p, taper(w * 0.6)), c[2], F); C.cut(limb(p, taper(w * 0.26)), c[3], F); },
    floor(C, x, y, s, q, c, i) { C.cut(cloud(x, y, s * 0.92 * q, s * 0.42 * q, 9, 0.16), "#4a2a22", { a: 0.5, flat: 1, plain: 1 }); [0, 1, 2].forEach((j) => C.cut(oval(x + (rnd(i, j) - 0.5) * s * 1.2 * q, y + (rnd(j, i + 3) - 0.5) * s * 0.5 * q, s * 0.05), c[2], F)); },
  },
  melt: {
    tongue(C, x, y, h, w, i, t, c) { const q = h * 0.8; C.cut(smooth([[x - w * 0.6, y, 1], [x - w * 0.34, y - q * 0.4], [x - w * 0.3, y - q * 0.86], [x + S(t * 5 + i) * w * 0.12, y - q], [x + w * 0.32, y - q * 0.8], [x + w * 0.36, y - q * 0.36], [x + w * 0.6, y, 1]]), c[0]); C.cut(smooth([[x - w * 0.36, y, 1], [x - w * 0.17, y - q * 0.42], [x, y - q * 0.84], [x + w * 0.18, y - q * 0.4], [x + w * 0.36, y, 1]]), c[1], F); C.cut(limb([[x, y], [x, y - q * 0.6]], [w * 0.3, w * 0.08]), c[3], F); },
    bit(C, x, y, s, r, i, c) { C.cut(oval(x, y, s * 0.9, s * 0.8, r), c[0]); C.cut(oval(x, y, s * 0.6, s * 0.52, r), c[1 + (i % 2)], F); },
    orb(C, x, y, r, t, c) { C.cut(cloud(x, y, r, r * 0.94, 8, 0.12), c[0]); for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 1.2; C.cut(zig(x + K(a) * r * 0.2, y + S(a) * r * 0.2, x + K(a) * r * 0.86, y + S(a) * r * 0.86, r * 0.07, i, 3), i % 2 ? c[1] : c[2], F); } C.cut(oval(x, y, r * 0.3), c[3], F); },
    stream(C, p, w, t, c) { C.cut(limb(p, taper(w * 1.05)), c[0]); C.cut(limb(p, taper(w * 0.74)), c[1], F); C.cut(limb(p, taper(w * 0.32)), c[3], F); alongs(p, (x, y, r, q, i) => { if (i % 4) return; const d = (t * 1.5 + i * 0.3) % 1; C.cut(oval(x + S(i) * w * 0.3, y + d * w * 1.1, w * 0.13 * (1 - d * 0.6), w * 0.18 * (1 - d * 0.6)), c[1]); }); },
    floor(C, x, y, s, q, c) { C.cut(cloud(x, y, s * 1.02 * q, s * 0.48 * q, 9, 0.18), c[0]); C.cut(cloud(x, y - s * 0.03, s * 0.78 * q, s * 0.34 * q, 8, 0.2), c[1], F); C.cut(cloud(x - s * 0.1, y - s * 0.04, s * 0.4 * q, s * 0.15 * q, 7, 0.2), c[2], F); },
  },
  liquid: {
    tongue(C, x, y, h, w, i, t, c) { const l = S(t * 6 + i * 1.7) * w * 0.3; C.cut(smooth([[x - w * 0.55, y, 1], [x - w * 0.26, y - h * 0.4], [x - w * 0.32 + l, y - h * 0.82], [x + l, y - h], [x + w * 0.24 + l, y - h * 0.8], [x + w * 0.2, y - h * 0.36], [x + w * 0.55, y, 1]]), c[1]); C.cut(limb([[x - w * 0.04, y], [x + l * 0.4, y - h * 0.5], [x + l, y - h * 0.86]], [w * 0.36, w * 0.24, w * 0.08]), c[2], F); [-1, 0, 1].forEach((k) => C.cut(oval(x + l + k * w * 0.34, y - h * (1.02 + 0.12 * rnd(i, k + 3)) + Math.abs(k) * h * 0.1, w * 0.11, w * 0.14), k ? c[2] : c[3])); },
    bit(C, x, y, s, r, i, c) { C.cut(turn(smooth([[s, 0], [s * 0.2, -s * 0.5], [-s * 0.9, 0, 1], [s * 0.2, s * 0.5]]), x, y, r), c[1 + (i % 3)]); },
    orb(C, x, y, r, t, c) { C.cut(oval(x, y, r), c[1]); C.cut(oval(x + r * 0.05, y + r * 0.06, r * 0.84), c[2], F); [0, 1, 2].forEach((i) => C.cut(limb([[x - r * 0.7, y + (i - 1) * r * 0.42 + S(t * 5 + i) * r * 0.1], [x, y + (i - 1) * r * 0.42 - S(t * 5 + i) * r * 0.14], [x + r * 0.7, y + (i - 1) * r * 0.42 + S(t * 5 + i + 1) * r * 0.1]], [0.01, r * 0.12, 0.01]), i % 2 ? c[3] : c[1], F)); C.cut(crescent(x, y, r * 0.8, r * 0.16, -2.2, 0.6), c[3], F); },
    stream(C, p, w, t, c) { C.cut(limb(p, taper(w)), c[1]); C.cut(limb(p.map(([x, y], i) => [x + S(t * 7 + i) * w * 0.05, y - w * 0.13]), taper(w * 0.5)), c[2], F); C.cut(limb(p.map(([x, y], i) => [x, y - w * 0.24 + S(t * 9 + i * 2) * w * 0.04]), taper(w * 0.16)), c[3], F); alongs(p, (x, y, r, q, i) => { if (i % 5 === 2) C.cut(oval(x + K(r + 1.57) * w * 0.6, y + S(r + 1.57) * w * 0.6 + ((t * 2 + i) % 1) * w * 0.5, w * 0.1, w * 0.13), c[2]); }); },
    floor(C, x, y, s, q, c, i) { C.cut(cloud(x, y, s * 1.02 * q, s * 0.46 * q, 8, 0.1), c[1], { a: 0.75, flat: 1 }); C.cut(flatRing(x, y, s * 0.66 * q, s * 0.08, 0.6 + i), c[3], { a: 0.8, flat: 1, plain: 1 }); C.cut(flatRing(x, y, s * 0.4 * q, s * 0.06, 3.4 + i), c[2], { a: 0.9, flat: 1, plain: 1 }); },
  },
  air: {
    tongue(C, x, y, h, w, i, t, c) { for (let j = 0; j < 5; j++) { const q = j / 4, r = w * (0.24 + q * 0.62); C.cut(flatRing(x + S(t * 6 + j) * w * 0.12, y - h * q, r, r * 0.34, t * 13 + j * 1.3 + i, 1.7, 0.42), c[1 + ((j + i) % 3)]); } },
    bit(C, x, y, s, r, i, c) { if (i % 3) C.cut(turn(lock(-s, 0, s, 0, s * 0.8, 0.24), x, y, r), ["#7ba456", "#b9cf8a", "#5d8a3f"][i % 3]); else C.cut(crescent(x, y, s * 1.2, s * 0.4, r, 0.8), c[2]); },
    orb(C, x, y, r, t, c) { [0, 1, 2, 3, 4].forEach((i) => C.cut(crescent(x, y, r * (1 - i * 0.14), r * 0.3, t * (9 - i) * (i % 2 ? -1 : 1) + i * 1.7, 1.25), c[1 + (i % 3)], i ? F : undefined)); C.cut(oval(x, y, r * 0.2), "#ffffff", F); },
    stream(C, p, w, t, c) { [-1, 0, 1].forEach((k) => C.cut(limb(p.map(([x, y], i) => [x + S(t * 9 + i * 1.6 + k) * w * 0.16, y + k * w * 0.34 + K(t * 8 + i * 1.3 + k * 2) * w * 0.14]), [0.01, w * 0.12, w * (0.3 - Math.abs(k) * 0.08), w * 0.06]), c[k ? 1 : 3], { a: 0.92 })); },
    floor(C, x, y, s, q, c, i) { C.cut(flatRing(x, y, s * 0.9 * q, s * 0.1, i + 0.5, 1.3), "#cdbb98", { a: 0.7 * (1 - q * 0.5), flat: 1 }); },
  },
  gas: {
    tongue(C, x, y, h, w, i, t, c) { for (let j = 3; j >= 0; j--) { const q = j / 3, r = w * (0.42 + q * 0.34); C.cut(cloud(x + S(t * 2.2 + j * 1.4 + i) * w * 0.2, y - h * q * 0.86 - r * 0.4, r, r * 0.66, 7, 0.2), c[(j + i) % 4], { a: 0.94 - q * 0.22 }); } },
    bit(C, x, y, s, r, i, c) { C.cut(cloud(x, y, s * 1.1, s * 0.8, 6, 0.24), c[i % 4], { a: 0.9 }); },
    orb(C, x, y, r, t, c) { [0, 1, 2, 3].forEach((i) => C.cut(cloud(x + K(t * 2 + i * 1.6) * r * 0.36, y + S(t * 2 + i * 1.6) * r * 0.26, r * (0.8 - i * 0.1), r * (0.68 - i * 0.09), 8, 0.2), c[i], { a: 0.96 })); },
    stream(C, p, w, t, c) { alongs(p, (x, y, r, q, i) => { if (i % 2) return; const z = w * (0.3 + q * 0.42); C.cut(cloud(x + S(t * 5 + i) * w * 0.1, y, z, z * 0.8, 7, 0.22), c[(i / 2) % 4 | 0], { a: 0.95 }); }); },
    floor(C, x, y, s, q, c, i) { C.cut(cloud(x, y, s * 1.05 * q, s * 0.4 * q, 9, 0.24), c[i % 3], { a: 0.42, flat: 1 }); },
  },
  bolt: {
    tongue(C, x, y, h, w, i, t, c) { const f = Math.floor(t * 14) + i * 3; C.cut(zig(x + (rnd(f, 1) - 0.5) * w * 1.2, y - h, x, y, w * 0.17, f, 6), c[1]); C.cut(zig(x + (rnd(f, 1) - 0.5) * w * 1.2, y - h, x, y, w * 0.07, f, 6), c[3], F); C.cut(star(x, y, w * 0.36, 7, 0.4, t * 5 + i), c[2]); },
    bit(C, x, y, s, r, i, c) { C.cut(zig(x - K(r) * s * 1.3, y - S(r) * s * 1.3, x + K(r) * s * 1.3, y + S(r) * s * 1.3, s * 0.22, i, 3), c[1 + (i % 3)]); },
    orb(C, x, y, r, t, c, lv) { const n = 6 + lv; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + t * 2; C.cut(zig(x + K(a) * r * 0.3, y + S(a) * r * 0.3, x + K(a) * r * (1.15 + 0.35 * rnd(i + Math.floor(t * 12), 2)), y + S(a) * r * (1.15 + 0.35 * rnd(i + Math.floor(t * 12), 2)), r * 0.09, i + Math.floor(t * 12), 4), i % 2 ? c[1] : c[2]); } C.cut(star(x, y, r * 0.78, 11, 0.7, t * 3), c[1]); C.cut(oval(x, y, r * 0.46), c[3], F); },
    stream(C, p, w, t, c) { const f = Math.floor(t * 14), q = p.map(([x, y], i) => (i === 0 || i === p.length - 1 ? [x, y] : [x + (rnd(i, f) - 0.5) * w * 0.9, y + (rnd(f, i) - 0.5) * w * 0.9])); for (let i = 0; i < q.length - 1; i++) { C.cut(zig(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], w * 0.24, i + f, 4), c[1]); C.cut(zig(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], w * 0.1, i + f, 4), c[3], F); } },
    floor(C, x, y, s, q, c, i) { [0, 1, 2, 3].forEach((j) => { const a = j * 1.57 + i; C.cut(zig(x, y, x + K(a) * s * 0.9 * q, y + S(a) * s * 0.4 * q, s * 0.03, j + i, 4), c[1], F); }); },
  },
  stone: {
    tongue(C, x, y, h, w, i, t, c) { const l = (rnd(i, 5) - 0.5) * w * 0.7, q = w * 0.5; C.cut([[x - q, y], [x - q * 0.72 + l * 0.5, y - h * 0.62], [x + l, y - h], [x + q * 0.66 + l * 0.6, y - h * 0.7], [x + q, y]], c[1]); C.cut([[x + l, y - h], [x + q * 0.66 + l * 0.6, y - h * 0.7], [x + q, y], [x + q * 0.12, y], [x + q * 0.1 + l * 0.4, y - h * 0.56]], c[0], F); C.cut([[x - q * 0.56 + l * 0.4, y - h * 0.5], [x + l, y - h], [x + q * 0.02 + l * 0.6, y - h * 0.62]], c[3], F); void t; },
    bit(C, x, y, s, r, i, c) { C.cut(turn([[-s, -s * 0.5], [s * 0.2, -s * 0.9], [s, -s * 0.1], [s * 0.4, s * 0.8], [-s * 0.7, s * 0.6]], x, y, r), c[i % 3]); C.cut(turn([[-s, -s * 0.5], [s * 0.2, -s * 0.9], [s * 0.1, 0]], x, y, r), c[3], F); },
    orb(C, x, y, r, t, c) { const o = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + t * 2.6, q = r * (0.86 + rnd(i, 7) * 0.22); o.push([x + K(a) * q, y + S(a) * q]); } C.cut(o, c[1]); C.cut(o.slice(0, 4).concat([[x, y]]), c[2], F); C.cut(o.slice(5, 8).concat([[x + r * 0.1, y + r * 0.1]]), c[0], F); C.cut(zig(x - r * 0.5, y - r * 0.2, x + r * 0.45, y + r * 0.35, r * 0.04, 3, 4), dk(c[0], 0.3), F); },
    stream(C, p, w, t, c) { alongs(p, (x, y, r, q, i, n) => { if (i % 3) return; const z = w * (0.26 + 0.4 * q); C.cut(turn([[-z * 0.9, -z * 0.8], [z * 0.3, -z], [z * 1.1, -z * 0.2], [z * 0.7, z * 0.8], [-z * 0.8, z * 0.9]], x, y, r + S(i) * 0.2), c[(i / 3) % 3 | 0]); C.cut(turn([[-z * 0.9, -z * 0.8], [z * 0.3, -z], [0, 0]], x, y, r + S(i) * 0.2), c[3], F); void n; void t; }); },
    floor(C, x, y, s, q, c, i) { [0, 1, 2, 3, 4].forEach((j) => { const a = j * 1.26 + i; C.cut(zig(x, y, x + K(a) * s * 0.95 * q, y + S(a) * s * 0.42 * q, s * 0.045, j + i, 4), dk(c[0], 0.35), F); }); },
  },
  wood: {
    tongue(C, x, y, h, w, i, t, c) { const l = (i % 2 ? 1 : -1) * w * 0.4, q = [[x, y], [x + l, y - h * 0.34], [x - l * 0.5, y - h * 0.68], [x + l * 0.5, y - h]]; C.cut(limb(q, [w * 0.62, w * 0.44, w * 0.3, w * 0.05]), c[1]); C.cut(limb(q.map(([a, b]) => [a - w * 0.06, b]), [w * 0.12, w * 0.1, w * 0.07, 0.01]), c[2], F); [[0.36, 1], [0.62, -1], [0.86, 1]].forEach(([f, k], j) => { const X = x + l * (f < 0.5 ? 1 : f < 0.8 ? -0.5 : 0.4), Y = y - h * f, r = S(t * 3 + j) * 0.2; C.cut(turn(lock(0, 0, w * 0.62 * k, -w * 0.2, w * 0.36, 0.16 * k), X, Y, r), j % 2 ? "#8cc46a" : "#6ea84f"); }); },
    bit(C, x, y, s, r, i, c) { C.cut(turn(lock(-s * 1.1, 0, s * 1.1, 0, s * 0.95, 0.18), x, y, r), i % 4 ? ["#6ea84f", "#8cc46a", "#4f8a3c"][i % 3] : c[2]); },
    orb(C, x, y, r, t, c) { C.cut(oval(x, y, r), c[1]); for (let i = 0; i < 6; i++) C.cut(crescent(x + K(i + t) * r * 0.1, y + S(i + t) * r * 0.1, r * (0.95 - i * 0.12), r * 0.14, i * 1.4 + t, 1.4), c[i % 3], F); },
    stream(C, p, w, t, c) { C.cut(limb(p, taper(w)), c[1]); C.cut(limb(p.map(([x, y]) => [x, y - w * 0.16]), taper(w * 0.3)), c[2], F); C.cut(limb(p.map(([x, y]) => [x, y + w * 0.2]), taper(w * 0.16)), c[0], F); alongs(p, (x, y, r, q, i) => { if (i % 5 !== 1) return; const k = i % 2 ? 1 : -1; C.cut(lock(x, y, x + K(r + k * 1.3) * w * 0.86, y + S(r + k * 1.3) * w * 0.86, w * 0.4, k * 0.2), i % 3 ? "#6ea84f" : "#8cc46a"); }); void t; },
    floor(C, x, y, s, q, c, i) { [0, 1, 2, 3].forEach((j) => { const a = j * 1.57 + i * 0.7; C.cut(limb([[x, y], [x + K(a) * s * 0.5 * q, y + S(a) * s * 0.18 * q], [x + K(a + 0.3) * s * 0.95 * q, y + S(a + 0.3) * s * 0.42 * q]], [s * 0.12, s * 0.09, s * 0.02]), c[j % 2 ? 0 : 1]); }); },
  },
  grain: {
    tongue(C, x, y, h, w, i, t, c) { const l = S(t * 4 + i) * w * 0.24; C.cut(smooth([[x - w * 0.62, y, 1], [x - w * 0.36, y - h * 0.4], [x - w * 0.3 + l, y - h * 0.84], [x + l, y - h], [x + w * 0.3 + l, y - h * 0.78], [x + w * 0.38, y - h * 0.38], [x + w * 0.62, y, 1]]), c[1]); C.cut(limb([[x - w * 0.1, y], [x + l * 0.5, y - h * 0.8]], [w * 0.3, w * 0.12]), c[2], F); for (let j = 0; j < 6; j++) { const q = (t * 1.3 + rnd(i, j)) % 1; C.cut(oval(x + (rnd(j, i) - 0.5) * w * 1.3, y - h * (1.05 - q), w * 0.055), j % 2 ? c[3] : c[0], F); } },
    bit(C, x, y, s, r, i, c) { C.cut(oval(x, y, s * 0.5, s * 0.42, r), c[1 + (i % 3)], F); C.cut(oval(x + K(r) * s, y + S(r) * s, s * 0.3), c[i % 4], F); },
    orb(C, x, y, r, t, c) { C.cut(cloud(x, y, r, r * 0.9, 10, 0.1), c[1]); for (let i = 0; i < 22; i++) { const a = i * 2.4 + t * 4, q = r * (0.2 + 0.95 * rnd(i, 4)); C.cut(oval(x + K(a) * q, y + S(a) * q * 0.9, r * 0.05), c[i % 4], F); } C.cut(crescent(x, y, r * 0.8, r * 0.18, -2.2, 0.7), c[3], F); },
    stream(C, p, w, t, c) { C.cut(limb(p, taper(w)), c[1]); C.cut(limb(p.map(([x, y]) => [x, y - w * 0.12]), taper(w * 0.5)), c[2], F); alongs(p, (x, y, r, q, i) => { for (let j = 0; j < 2; j++) C.cut(oval(x + (rnd(i, j) - 0.5) * w * 1.5, y + (rnd(j, i + Math.floor(t * 12)) - 0.5) * w * 1.5, w * 0.05), c[(i + j) % 4], F); }); },
    floor(C, x, y, s, q, c, i) { C.cut(cloud(x, y, s * 1.02 * q, s * 0.44 * q, 9, 0.14), c[1], { a: 0.85, flat: 1 }); C.cut(flatRing(x, y, s * 0.6 * q, s * 0.08, i), c[3], { a: 0.8, flat: 1, plain: 1 }); },
  },
  cube: {
    tongue(C, x, y, h, w, i, t, c) { for (let j = 0; j < 5; j++) { const q = (j / 5 + t * 0.6 + rnd(i, 2)) % 1; C.cut(box(x + (rnd(i, j) - 0.5) * w * 1.2, y - h * q, w * 0.15 * (1 - q * 0.7), w * 0.15 * (1 - q * 0.7), t * 3 + j), c[1 + (j % 3)], { a: 0.95 - q * 0.4 }); } },
    bit(C, x, y, s, r, i, c) { C.cut(box(x, y, s * 0.6, s * 0.6, r), c[1 + (i % 3)]); },
    orb(C, x, y, r, t, c) { C.cut(box(x, y, r * 0.8, r * 0.8, t * 2), c[2], { a: 0.62 }); C.cut(box(x, y, r * 0.52, r * 0.52, -t * 3), c[3], { a: 0.7, flat: 1 }); C.cut(oval(x, y, r * 0.22), "#ffffff", F); },
    stream(C, p, w, t, c) { C.cut(limb(p, taper(w * 0.7)), c[2], { a: 0.75 }); C.cut(limb(p, taper(w * 0.26)), "#ffffff", F); alongs(p, (x, y, r, q, i) => { if (i % 4 === 0) C.cut(box(x + S(i * 3) * w * 0.7, y + K(i * 2 + t * 6) * w * 0.7, w * 0.1, w * 0.1, i + t * 4), c[1 + (i % 3)]); }); },
    floor(C, x, y, s, q, c) { C.cut([[x - s * 0.8 * q, y], [x, y - s * 0.38 * q], [x + s * 0.8 * q, y], [x, y + s * 0.38 * q]], dk(c[0], 0.2), { a: 0.6, flat: 1 }); },
  },
  line: {
    tongue(C, x, y, h, w, i, t, c) { const l = S(t * 5 + i * 1.9) * w * 0.5; C.cut(limb([[x, y], [x + l * 0.6, y - h * 0.5], [x + l, y - h]], [w * 0.26, w * 0.18, w * 0.03]), c[i % 2 ? 1 : 0]); },
    bit(C, x, y, s, r, i, c) { C.cut(limb([[x - K(r) * s, y - S(r) * s], [x + K(r + 0.4) * s * 0.4, y + S(r + 0.4) * s * 0.4], [x + K(r) * s * 1.2, y + S(r) * s * 1.2]], [s * 0.1, s * 0.3, s * 0.05]), c[i % 4]); },
    orb(C, x, y, r, t, c) { [0, 1, 2, 3, 4].forEach((i) => C.cut(crescent(x, y, r * (0.95 - i * 0.12), r * 0.12, t * (i % 2 ? 5 : -4) + i * 1.3, 1.5), c[i % 4])); },
    stream(C, p, w, t, c) { [-1, 1, 0].forEach((k) => C.cut(limb(p.map(([x, y], i) => [x + S(t * 8 + i * 2 + k) * w * 0.12, y + k * w * 0.26 + K(t * 8 + i + k) * w * 0.1]), [w * 0.06, w * 0.18, w * 0.18, w * 0.08]), c[k + 1])); },
    floor(C, x, y, s, q, c, i) { C.cut(flatRing(x, y, s * 0.8 * q, s * 0.06, i, 1.6), c[1], F); C.cut(flatRing(x, y, s * 0.8 * q, s * 0.06, i + 3.1, 1.2), c[1], F); },
  },
};
KIND.solid = {
  tongue(C, x, y, h, w, i, t, c) { const l = S(t * 4 + i) * w * 0.3; C.cut(limb([[x, y], [x + l * 0.5, y - h * 0.5], [x + l, y - h]], [w * 0.62, w * 0.46, w * 0.1]), c[1 + (i % 2)]); C.cut(limb([[x - w * 0.06, y], [x + l * 0.5 - w * 0.06, y - h * 0.5], [x + l, y - h * 0.86]], [w * 0.16, w * 0.12, 0.01]), c[3], F); },
  bit(C, x, y, s, r, i, c) { C.cut(turn([[-s, -s * 0.4], [s * 0.8, -s * 0.5], [s, s * 0.3], [-s * 0.7, s * 0.5]], x, y, r), c[i % 4]); },
  orb(C, x, y, r, t, c) { C.cut(oval(x, y, r), c[1]); C.cut(oval(x - r * 0.14, y - r * 0.16, r * 0.72, r * 0.68), c[2], F); C.cut(crescent(x, y, r * 0.8, r * 0.14, -2.3 + t, 0.7), c[3], F); },
  stream(C, p, w, t, c) { C.cut(limb(p, taper(w)), c[1]); C.cut(limb(p.map(([x, y]) => [x, y - w * 0.14]), taper(w * 0.42)), c[2], F); C.cut(limb(p.map(([x, y]) => [x, y + w * 0.22]), taper(w * 0.14)), c[0], F); void t; },
  floor(C, x, y, s, q, c, i) { [0, 1, 2, 3].forEach((j) => { const a = j * 1.57 + i; C.cut(zig(x, y, x + K(a) * s * 0.9 * q, y + S(a) * s * 0.4 * q, s * 0.04, j + i, 4), "#4a3527", F); }); },
};
/* bits of their own, for whatever flies in swarms. The rest of a swarm is made of them */
const BITS = {
  insect(C, x, y, s, r, i, c) { C.cut(turn(oval(0, 0, s * 0.72, s * 0.42), x, y, r), c[i % 2]); C.cut(turn(oval(-s * 0.1, -s * 0.42, s * 0.5, s * 0.2, 0.5), x, y, r), c[3], { a: 0.75, flat: 1, plain: 1 }); },
  petals(C, x, y, s, r, i, c) { C.cut(turn(lock(-s * 0.8, 0, s, 0, s * 1.1, 0.2), x, y, r), c[1 + (i % 3)]); },
  paper(C, x, y, s, r, i, c) { const k = 0.35 + 0.65 * Math.abs(K(r * 1.7)); C.cut(box(x, y, s * 0.5 * k, s * 0.95, r), c[2]); C.cut(box(x, y, s * 0.13 * k, s * 0.62, r), i % 2 ? "#b8433a" : c[0], F); },
  feather(C, x, y, s, r, i, c) { C.cut(turn(lock(-s * 1.2, 0, s * 1.3, 0, s * 0.62, 0.12), x, y, r), c[1 + (i % 3)]); C.cut(turn(limb([[-s * 1.3, 0], [s, -s * 0.06]], [s * 0.05, s * 0.05]), x, y, r), c[0], F); },
  blade(C, x, y, s, r, i, c) { if (i % 3 === 0) { C.cut(star(x, y, s * 1.05, 4, 0.32, r * 3), c[1]); C.cut(oval(x, y, s * 0.2), c[0], F); } else { C.cut(turn([[s * 1.35, 0], [0, -s * 0.34], [-s * 0.3, 0], [0, s * 0.34]], x, y, r), c[2]); C.cut(turn(limb([[-s * 0.3, 0], [-s * 1.1, 0]], [s * 0.2, s * 0.2]), x, y, r), c[0], F); C.cut(turn(oval(-s * 1.25, 0, s * 0.2), x, y, r), c[0], F); } },
  needle(C, x, y, s, r, i, c) { C.cut(turn(limb([[-s * 1.5, 0], [s * 1.5, 0]], [s * 0.24, s * 0.02]), x, y, r), c[2]); void i; },
  ink(C, x, y, s, r, i, c) { C.cut(cloud(x, y, s * 0.8, s * 0.6, 6, 0.3), c[i % 2]); },
  leaf(C, x, y, s, r, i, c) { C.cut(turn(lock(-s, 0, s * 1.1, 0, s * 0.95, 0.16), x, y, r), c[1 + (i % 3)]); },
  drop(C, x, y, s, r, i, c) { C.cut(turn(smooth([[s, 0], [s * 0.2, -s * 0.46], [-s, 0, 1], [s * 0.2, s * 0.46]]), x, y, r), c[1 + (i % 3)]); },
  flake(C, x, y, s, r, i, c) { C.cut(star(x, y, s * 0.9, 6, 0.36, r * 0.4), c[1 + (i % 2)]); },
  plank(C, x, y, s, r, i, c) { C.cut(box(x, y, s * 1.1, s * 0.42, r), c[i % 3]); },
  bird(C, x, y, s, r, i, c) { const f = K(r) < 0 ? -1 : 1, w = 0.3 + 0.5 * S(r * 9 + i); C.cut(turn([[s * 0.9, 0], [s * 0.2, -s * 0.34], [-s * 0.8, -s * 0.1], [-s * 1.1, s * 0.16], [0, s * 0.3]].map(([a, b]) => [a, b * f]), x, y, f > 0 ? 0 : Math.PI), c[1]); C.cut([[x - s * 0.3 * f, y], [x - s * 0.5 * f, y - s * (0.9 + w * 0.5)], [x + s * 0.4 * f, y - s * 0.1]], c[2]); C.cut(oval(x + s * 0.6 * f, y - s * 0.08, s * 0.09), "#2b1c20", F); },
  spark(C, x, y, s, r, i, c) { C.cut(star(x, y, s, 4, 0.3, r), c[2 + (i % 2)]); },
};
KIND.swarm = {
  tongue(C, x, y, h, w, i, t, c, B) { for (let j = 0; j < 8; j++) { const q = (j / 8 + t * 0.5) % 1, a = t * 7 + j * 1.4 + i; B(C, x + K(a) * w * 0.5 * (0.5 + q), y - h * q + S(a) * w * 0.12, w * 0.15, a, j, c); } },
  bit: null,
  orb(C, x, y, r, t, c, lv, B) { for (let j = 0; j < 16 + lv * 3; j++) { const a = j * 2.4 + t * 5, q = r * Math.sqrt(rnd(j, 3)); B(C, x + K(a) * q, y + S(a) * q * 0.9, r * 0.17, a + 1.5, j, c); } },
  stream(C, p, w, t, c, B) { alongs(p, (x, y, r, q, i) => { for (let j = 0; j < 2; j++) B(C, x + (rnd(i, j) - 0.5) * w * 1.1 + S(t * 9 + i + j * 2) * w * 0.12, y + (rnd(j + 3, i) - 0.5) * w * 1.1, w * 0.16 * (0.5 + q * 0.6), r + S(t * 6 + i) * 0.5, i + j, c); }); },
  floor(C, x, y, s, q, c, i, B) { for (let j = 0; j < 4; j++) B(C, x + (rnd(i, j) - 0.5) * s * 1.5 * q, y + (rnd(j, i) - 0.5) * s * 0.6 * q, s * 0.1, j * 2 + i, j, c); },
};

const M = (k, c, b) => ({ k, c, b });
export const MATTER = {
  fire: M("flame", ["#b8321c", "#f0682f", "#ffb03a", "#ffe08a"]), blaze: M("flame", ["#0f0a16", "#1d1424", "#5d3a78", "#b48ad8"]), scorch: M("flame", ["#c9541f", "#f0a03a", "#ffd05a", "#fff0b8"]), beast: M("flame", ["#2a0f1c", "#d9582f", "#ff9a4a", "#ffd9a0"]),
  chakra: M("flame", ["#3f78b0", "#5a98d0", "#9fd0f2", "#e8f6ff"]), dark: M("flame", ["#120d1a", "#2b2140", "#6a5a9a", "#b9a6de"]), blue: M("flame", ["#28508f", "#4f8fd9", "#a9dcf5", "#eefaff"]), aura: M("flame", ["#c98a2a", "#ffc23a", "#ffe08a", "#fff6d8"]), cloth: M("flame", ["#8a3a2c", "#c9543a", "#e88a5a", "#ffd9b0"]),
  lava: M("melt", ["#5a2418", "#e2703a", "#ffb03a", "#ffd97a"]), water: M("liquid", ["#2b6f9e", "#3f8fc0", "#8fd0e8", "#eaf7fa"]), mud: M("liquid", ["#4f3a24", "#6e5030", "#94714a", "#c2a075"]), blood: M("liquid", ["#5a1218", "#8f1f24", "#c0403a", "#e58a7a"]), acid: M("liquid", ["#4f7a2c", "#7fae3a", "#b6d95a", "#eaf7b0"]),
  wind: M("air", ["#5fae8e", "#a5e6cc", "#d2f5e6", "#f8fffc"]), sound: M("air", ["#5a9c90", "#9fd8c8", "#cdeee4", "#f3fffb"]), swift: M("air", ["#6faea6", "#a9d8d0", "#d5efe9", "#f6fffd"]), force: M("air", ["#a08a68", "#d9c49a", "#f3e2c0", "#fffaf0"]),
  mist: M("gas", ["#b9cdd6", "#d3e1e7", "#e6eff2", "#f8fcfd"]), smoke: M("gas", ["#544d5e", "#8d8794", "#b4aebc", "#dcd7e2"]), ash: M("gas", ["#3b3336", "#5f5557", "#857a78", "#b3a7a0"]), poison: M("gas", ["#5a3578", "#8e5fb0", "#b48ad0", "#dcc3ec"]), boil: M("gas", ["#c98aa8", "#e3a9c4", "#f0c9db", "#fdf0f6"]), white: M("gas", ["#cfc6b4", "#e6dfd0", "#f4eee0", "#fffdf6"]), gold: M("gas", ["#c99a3a", "#e6c26a", "#f3dc9a", "#fff6d8"]),
  lightning: M("bolt", ["#b98a1c", "#ffe66a", "#fff3b0", "#ffffff"]), storm: M("bolt", ["#3a8fa8", "#7fd0e0", "#b9f1fa", "#f4ffff"]), light: M("bolt", ["#d9a93a", "#ffe9a0", "#fff6d0", "#ffffff"]), bluebolt: M("bolt", ["#3f7fc0", "#8fd8ff", "#cfeeff", "#ffffff"]),
  earth: M("stone", ["#6e4f2e", "#8f6a40", "#b98f60", "#dcc095"]), ice: M("stone", ["#6fb8d0", "#9fd8ea", "#c9eef7", "#f4fdff"]), crystal: M("stone", ["#b85a8c", "#e38fb8", "#f3b8d2", "#fdeaf3"]), glass: M("stone", ["#86b8b4", "#b9dcd8", "#d8eeeb", "#fbffff"]), steel: M("stone", ["#5f6b77", "#8b97a3", "#c0cad3", "#eef3f6"]), bone: M("stone", ["#b5a683", "#d8cba9", "#efe6d2", "#fffdf4"]), rock: M("stone", ["#54505a", "#7a747e", "#a39ca4", "#cfc8cc"]),
  wood: M("wood", ["#5a3a1e", "#8a5f34", "#a97c4c", "#d0a878"]), sand: M("grain", ["#8a6232", "#c2965a", "#dcb877", "#f3deb0"]), iron: M("grain", ["#1f1c28", "#3f3a4c", "#6a6478", "#a39db0"]), goldsand: M("grain", ["#9c7420", "#d9b04a", "#f0d07a", "#fff0c0"]), dust: M("cube", ["#a8a08c", "#dcd6c6", "#f0ece0", "#ffffff"]),
  insect: M("swarm", ["#1a2214", "#2f3d22", "#6d8450", "#c5d6a8"], "insect"), bee: M("swarm", ["#4a3414", "#c98a1c", "#f0c04a", "#fff0c0"], "insect"), petals: M("swarm", ["#c8607e", "#f0a0b8", "#f8c4d2", "#fff0f4"], "petals"), leaves: M("swarm", ["#4f7a34", "#6ea04a", "#9cc46a", "#d2e6a8"], "leaf"), paper: M("swarm", ["#2f1d1a", "#e6d9b8", "#fbf1dc", "#ffffff"], "paper"), feather: M("swarm", ["#a89c84", "#e0d8c6", "#f4eee0", "#ffffff"], "feather"), crow: M("swarm", ["#15111c", "#2a2434", "#4a4258", "#8d84a0"], "feather"), blade: M("swarm", ["#59636e", "#8b97a3", "#c6d0d8", "#f4f8fa"], "blade"), needle: M("swarm", ["#59636e", "#9aa6b2", "#dfe8ee", "#ffffff"], "needle"), icepins: M("swarm", ["#6fb8d0", "#9fd8ea", "#d8f5fb", "#ffffff"], "needle"), ink: M("swarm", ["#17121d", "#2a2030", "#5a4a68", "#a08fb0"], "ink"), spark: M("swarm", ["#d9a93a", "#ffd05a", "#ffe9a0", "#ffffff"], "spark"),
  thread: M("line", ["#8b98b4", "#a9b6cf", "#dfe6f2", "#ffffff"]), chain: M("line", ["#a8741f", "#c9923a", "#f3cf82", "#fff0c8"]), shadow: M("line", ["#0e0a14", "#1d1828", "#3b3350", "#6a5f8a"]), script: M("line", ["#1d1220", "#2f1d1a", "#b8433a", "#fbf1dc"]), mind: M("line", ["#5a2f7a", "#a072c8", "#d9bdf0", "#f8effd"]), heal: M("line", ["#3f9a68", "#6fcf97", "#a8e8c2", "#effcf4"]),
};
/* a matter that is ready to use. tint: whoever invented a technique chose its color, and everything is dyed toward it */
export function matterOf(k, tint, light) {
  const m = MATTER[k] || MATTER.chakra, q = KIND[m.k], B = m.b ? BITS[m.b] : q.bit, c = tint ? [dk(tint, 0.42), tint, light || lt(tint, 0.42), lt(light || tint, 0.75)] : m.c;
  return { k, kind: m.k, c, bit: (C, x, y, s, r, i) => B(C, x, y, s, r, i, c), tongue: (C, x, y, h, w, i, t) => { if (h > 0.5) q.tongue(C, x, y, h, w, i, t, c, B); }, orb: (C, x, y, r, t, lv) => { if (r > 0.5) (m.b ? q.orb(C, x, y, r, t, c, lv || 3, B) : q.orb(C, x, y, r, t, c, lv || 3)); }, stream: (C, p, w, t) => q.stream(C, p, w, t, c, B), floor: (C, x, y, s, a, i) => { if (a > 0) q.floor(C, x, y, s, a, c, i || 0, B); } };
}
