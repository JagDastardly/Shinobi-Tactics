/* The luck dragon: long like a ribbon, with white fur, ears the color of toast, two small golden horns and a pearl of light. Cut from the same paper as everybody else, and drawn by us:
   he is a dragon as they are painted on old screens, in the colors of a small dog.
     dragonAt(g, u, way, o)       he flies. way(s): [x, y] of the part of him that is s behind his head, in heads. u: how large his head is
                                  o: { t, len: how long he is in heads, lid, blink, look: the turn of the head, glow, rough: 1 (cheaper, for when he is fast) }
     tinyDragon(g, u, o)          he is small and looks at you. u: how high he is when he holds himself up
                                  o: { t, pose: "sleep" | "up" | "float" | "bow", lid, blink, turn, peek: 0 to 1 (his eyes open while he still lies there), pearl, glow }
     goldDust(g, l, t)            what he leaves behind in the air */
import { drawFalkor } from "./falkor.js";
import { dk, limb, lock, lt, mix, oval, rnd, scissors, smooth } from "./paper.js";

const FUR = "#fbf5e9", SOFT = "#f1e6d3", DEEP = "#e2d2b8", TAN = "#dcae7c", RUST = "#c18a58", GOLD = "#e2b34c", PALE = "#ffe9b0", NOSE = "#a1604f", LIP = "#8a5046", PINK = "#eccdb9", TAU = Math.PI * 2, S1 = Math.sin, C1 = Math.cos;
/* light: soft, warm, and never so strong that it covers him */
export function shine(g, x, y, r, a, c) { const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, c || "rgba(255,226,140,1)"); G.addColorStop(0.4, "rgba(255,204,96,.42)"); G.addColorStop(1, "rgba(255,190,80,0)"); g.save(); g.globalAlpha = a; g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
/* one mote of gold. It turns, so it shines and is dark again */
const mote = (g, x, y, r, a, k) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(k); g.scale(1, 0.35 + 0.65 * Math.abs(S1(k * 2.3))); g.fillStyle = "#ffe7a4"; g.beginPath(); g.moveTo(0, -r * 1.5); g.quadraticCurveTo(r * 0.25, -r * 0.25, r * 1.5, 0); g.quadraticCurveTo(r * 0.25, r * 0.25, 0, r * 1.5); g.quadraticCurveTo(-r * 0.25, r * 0.25, -r * 1.5, 0); g.quadraticCurveTo(-r * 0.25, -r * 0.25, 0, -r * 1.5); g.fill(); g.restore(); };
/* l: [x, y, when it was left there, size] */
export function goldDust(g, l, t, life) { const L = life || 2.4; l.forEach(([x, y, at, r], i) => { const q = (t - at) / L; if (q <= 0 || q >= 1) return; mote(g, x + S1(i * 2.1 + t * 1.3) * r * 5 * q, y + q * q * r * 22 + S1(i + t * 2) * r, r * (1.1 - q * 0.6), Math.min(1, q * 9) * (1 - q) * 0.95, t * (1.5 + rnd(i, 3) * 2) + i); }); }
const pearl = (g, S, x, y, r, t) => { shine(g, x, y, r * 6.5, 0.5 + 0.12 * S1(t * 2.6)); S.cut(oval(x, y, r, r), PALE, { hold: 0.4 }); S.cut(oval(x + r * 0.12, y + r * 0.16, r * 0.7, r * 0.66), mix(PALE, GOLD, 0.5), { flat: 1, plain: 1, a: 0.6 }); S.cut(oval(x - r * 0.3, y - r * 0.34, r * 0.26, r * 0.24), "#ffffff", { flat: 1, plain: 1 }); };

/* ---------- he flies: seen from the side ---------- */
const WIDE = (f) => (f < 0.12 ? 0.86 + f * 2.2 : f < 0.4 ? 1.12 : 1.12 * Math.pow(1 - (f - 0.4) / 0.6, 0.72)) * 0.46;
export function dragonAt(g, u, way, o) {
  const O = o || {}, t = O.t || 0, len = O.len || 11, S = scissors(g, u * 3, { edge: Math.max(0.55, Math.min(1.1, u / 60)), rough: O.rough }), N = 40, P = [], T = [];
  for (let i = 0; i <= N; i++) P.push(way((i / N) * len)); for (let i = 0; i <= N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; T.push([(a[0] - b[0]) / d, (a[1] - b[1]) / d]); }
  /* which side of him is up, for every part of him: he never flies on his back, and where he turns around one sees him from above */
  const V = T.map(([x]) => (O.right === undefined ? (x >= 0 ? 1 : -1) : O.right ? 1 : -1)), thin = T.map(([x]) => (O.right === undefined ? Math.max(0.3, Math.min(1, Math.abs(x) / 0.4)) : 1)), m = V[0], at = (i, up, on) => { const [tx, ty] = T[i]; return [P[i][0] + (ty * V[i]) * up * u + tx * (on || 0) * u, P[i][1] - (tx * V[i]) * up * u + ty * (on || 0) * u]; }, W = (i) => WIDE(i / N);
  const tuft = (i, l, w, c, lean, wob) => { const [a, b] = at(i, W(i) * 0.62 * thin[i]), [x, y] = at(i, W(i) * 0.62 * thin[i] + l * 0.72 * thin[i], -(lean || 0.9) * l + (wob || 0)); S.cut(lock(a, b, x, y, w * u, 0.2 * V[i]), c, { hold: 0.35 }); };
  const leg = (i, far) => { const w = S1(t * 3.4 + i) * 0.12, p0 = at(i, -W(i) * 0.42), p1 = at(i, -W(i) * 0.42 - 0.42, -0.34 + w), p2 = at(i, -W(i) * 0.42 - 0.5, -0.86 + w * 1.6), c = far ? DEEP : FUR; S.cut(limb([p0, p1, p2], [0.5 * u, 0.34 * u, 0.24 * u]), c, { hold: 0.6 }); /* a paw, and three small golden claws */ const a = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]), q = [p2[0] + C1(a) * u * 0.1, p2[1] + S1(a) * u * 0.1]; [-0.5, 0, 0.5].forEach((d) => S.cut(lock(q[0] + C1(a + d) * u * 0.1, q[1] + S1(a + d) * u * 0.1, q[0] + C1(a + d * 0.8) * u * 0.33, q[1] + S1(a + d * 0.8) * u * 0.33, u * 0.1, 0.1), GOLD, { hold: 0.3 })); S.cut(oval(q[0], q[1], u * 0.19, u * 0.16, a), c, { hold: 0.4 }); [0.3, 0.5, 0.72].forEach((k, j) => { const e = at(i, -W(i) * 0.42 - 0.2 - k * 0.3, -0.2 - k * 0.5 + w); S.cut(lock(e[0], e[1], e[0] - T[i][0] * u * (0.36 - j * 0.05), e[1] - T[i][1] * u * (0.36 - j * 0.05) + u * 0.1, u * 0.13, 0.2 * V[i]), far ? DEEP : SOFT, { hold: 0.25 }); }); };
  if (O.glow) for (let i = 0; i <= N; i += 5) shine(g, P[i][0], P[i][1], u * 2.6, O.glow * 0.4);
  leg(12, true); leg(27, true);
  /* the tail: a plume, like the one he will have later */
  { const [a, b] = P[N - 1], [tx, ty] = T[N - 1]; [[0.52, 2.2, DEEP], [-0.5, 2.1, TAN], [0.3, 2.5, SOFT], [-0.26, 2.6, FUR], [0.04, 2.9, FUR]].forEach(([d, l, c], i) => { const w = S1(t * 3 + i * 0.7) * 0.18, dx = -tx * C1(d + w) + ty * S1(d + w), dy = -ty * C1(d + w) - tx * S1(d + w); S.cut(lock(a + tx * u * 0.3, b + ty * u * 0.3, a + dx * l * u, b + dy * l * u, u * 0.5, (i % 2 ? 0.16 : -0.16)), c, { hold: 0.4 }); }); }
  /* the body in pieces that lie on each other, from the tail to the neck, so that he can cross over himself */
  const K = 13, step = N / K; for (let k = K - 1; k >= 0; k--) {
    const a = Math.round(k * step), b = Math.min(N, Math.round((k + 1) * step) + 1), ids = []; for (let i = a; i <= b; i++) ids.push(i);
    for (let i = b - 1; i >= a; i--) if (i % 1 === 0 && i > 1) tuft(i, 0.62 - (i / N) * 0.24 + (i % 2) * 0.12, 0.34, [TAN, SOFT, RUST, SOFT, TAN, FUR][i % 6], 1.0, S1(t * 3 + i * 0.5) * 0.05);
    S.cut(limb(ids.map((i) => P[i]), ids.map((i) => W(i) * 2 * u * 0.72)), k % 2 ? FUR : mix(FUR, SOFT, 0.4), { hold: 0.6 });
    /* his belly is the color of gold paper */ S.cut(limb(ids.map((i) => at(i, -W(i) * 0.46)), ids.map((i) => W(i) * 0.5 * u)), mix(PALE, SOFT, 0.45), { flat: 1, plain: 1 }); ids.forEach((i) => { if (i % 2) S.strip([at(i, -W(i) * 0.22), at(i, -W(i) * 0.7)], u * 0.028, mix(GOLD, SOFT, 0.35), { plain: 1 }); });
    ids.forEach((i) => { if (i % 2 === 0 && i > 1 && i < N - 4) [[0.28, 0], [0.02, 0.24]].forEach(([d, f]) => { const p = [[-0.17, 0.1], [-0.02, 0.15], [0.04, 0], [-0.02, -0.15], [-0.17, -0.1]].map(([x, y]) => at(i, W(i) * d + y * W(i) * 1.5, x * 0.9 - f)); S.strip(smooth(p, true), u * 0.026, mix(GOLD, FUR, 0.42), { plain: 1 }); }); });
    if (k === 8) leg(27); if (k === 4) leg(12);
  }
  /* the mane at the neck */
  for (let i = 6; i >= 1; i--) { [[0.9, 1.0, SOFT], [0.55, 0.9, TAN], [0.2, 0.8, FUR], [-0.2, 0.72, SOFT]].forEach(([d, l, c], j) => { const [a, b] = at(i, W(i) * d * 0.8), w = S1(t * 3.2 + i + j) * 0.08, [x, y] = at(i, W(i) * d * 0.8 + (d > 0 ? 0.42 : -0.2) * l, -l * 1.1 + w); S.cut(lock(a, b, x, y, u * 0.36, 0.18 * V[i] * (d > 0 ? 1 : -1)), c, { hold: 0.3 }); }); }
  /* his head */
  const [hx, hy] = P[0], b0 = Math.atan2(T[0][1], T[0][0] * m) * 0.74 + (O.look || 0); g.save(); g.translate(hx, hy); g.rotate(m > 0 ? b0 : Math.PI - b0); if (m < 0) g.scale(1, -1); sideHead(g, u * 1.24, { ...O, t }); g.restore();
}
/* from the side, looking to the right. One head is u. Broad forehead, short nose, and an eye that has seen a great deal */
export function sideHead(g, u, O) {
  const t = O.t || 0, S = scissors(g, u * 3, { unit: u, edge: Math.max(0.55, Math.min(1.1, u / 60)), rough: O.rough }), F = (p, c, h) => S.cut(p, c, { hold: h === undefined ? 0.4 : h }), flat = (p, c, a) => S.cut(p, c, { flat: 1, plain: 1, ...(a ? { a } : {}) }), w = (k) => S1(t * 3 + k) * 0.05;
  const whisk = (y0, far) => { const p = []; for (let i = 0; i <= 14; i++) { const f = i / 14; p.push([0.84 - f * 3.0, y0 + (far ? -0.14 : 0.44) * Math.sin(Math.min(1.57, f * 4.4)) + S1(t * 4.2 - f * 6 + (far ? 1 : 0)) * 0.26 * f + f * (far ? -0.3 : 0.2)]); } S.strip(p, p.map((_, i) => 0.052 * (1 - i / 15) + 0.008), far ? mix(GOLD, DEEP, 0.4) : GOLD, {}); };
  whisk(0.14, true);
  /* horns: two short branches, soft as velvet */
  [[-0.02, -0.62, mix(GOLD, RUST, 0.35)], [-0.2, -0.6, GOLD]].forEach(([x, y, c]) => { F(limb(smooth([[x, y], [x - 0.16, y - 0.34], [x - 0.5, y - 0.6], [x - 0.86, y - 0.66]], true), [0.17, 0.14, 0.11, 0.04]), c); F(limb([[x - 0.3, y - 0.48], [x - 0.34, y - 0.78], [x - 0.5, y - 0.96]], [0.1, 0.085, 0.03]), c); });
  /* the mane around his face, and what stands up on top of his head */
  [[-0.1, -0.62, -0.95, -1.02, SOFT], [-0.3, -0.56, -1.25, -0.86, FUR]].forEach(([a, b, c, d, k], i) => F(lock(a, b, c + w(i + 8), d + w(i + 9), 0.36, 0.16), k, 0.35));
  [[-0.4, -0.5, -1.35, -0.62, TAN], [-0.5, -0.3, -1.5, -0.2, SOFT], [-0.5, 0.0, -1.45, 0.24, FUR], [-0.36, 0.3, -1.15, 0.66, SOFT], [-0.1, 0.46, -0.72, 0.98, FUR], [0.12, 0.5, -0.3, 1.08, TAN]].forEach(([a, b, c, d, k], i) => F(lock(a, b, c + w(i), d + w(i + 2), 0.44, i < 3 ? 0.14 : -0.14), k, 0.35));
  /* skull and nose in one piece. The nose is short: he is going to be a lion dog */
  F(smooth([[-0.66, 0.02], [-0.6, -0.5], [-0.2, -0.78], [0.24, -0.72], [0.52, -0.42], [0.72, -0.16], [0.95, -0.08], [1.04, 0.08], [0.98, 0.3], [0.7, 0.44], [0.3, 0.54], [-0.24, 0.54], [-0.56, 0.32]]), FUR, 0.8);
  F(smooth([[0.52, -0.1], [0.74, -0.15], [0.96, -0.06], [1.04, 0.09], [0.97, 0.29], [0.68, 0.4], [0.48, 0.24]]), mix(SOFT, FUR, 0.3), 0.22);
  /* his ear, the color of toast */
  F(smooth([[-0.3, -0.42], [-0.62, -0.62 + w(1)], [-1.1, -0.54 + w(2)], [-1.42, -0.2 + w(3) * 2, 1], [-1.02, -0.12 + w(2)], [-0.62, -0.06], [-0.36, -0.12]]), TAN, 0.55); F(smooth([[-0.42, -0.36], [-0.68, -0.48 + w(1)], [-1.04, -0.42 + w(2)], [-1.24, -0.22 + w(3) * 2, 1], [-0.9, -0.2 + w(2)], [-0.56, -0.16]]), RUST, 0.2);
  [[0.22, -0.68, -0.5, -0.98, 0.2, FUR], [0.3, -0.62, -0.34, -0.78, 0.17, SOFT], [0.2, -0.7, -0.12, -1.06, 0.11, FUR]].forEach(([a, b, c, d, e, k], i) => F(lock(a, b, c + w(i + 3), d + w(i + 5), e, 0.2), k, 0.3));
  /* a flame on the brow, where the parting is going to be */
  F(smooth([[0.3, -0.6, 1], [0.42, -0.42], [0.36, -0.28], [0.24, -0.26], [0.16, -0.36], [0.2, -0.5]]), mix(TAN, FUR, 0.3), 0.08);
  /* the eye */
  { const x = 0.24, y = -0.1, r = 0.2, lid = O.lid === undefined ? 0.36 : O.lid; flat(oval(x, y + 0.012, r * 1.26, r * 1.2), mix(PINK, "#b98068", 0.5)); if (O.blink) S.strip([[x - r, y - 0.01], [x, y + r * 0.42], [x + r, y - 0.02]], [0.02, 0.07, 0.02], "#24161a", { plain: 1 }); else { F(oval(x, y, r * 1.04, r * 1.02), "#24161a", 0.2); flat(oval(x, y + r * 0.04, r * 0.86, r * 0.84), "#7f8a45"); flat(oval(x, y + r * 0.36, r * 0.62, r * 0.42), "#d9b85a", 0.85); flat(oval(x + r * 0.06, y, r * 0.52, r * 0.6), "#1a1013"); flat(oval(x + r * 0.32, y - r * 0.32, r * 0.27, r * 0.27), "#ffffff"); flat(oval(x - r * 0.3, y + r * 0.36, r * 0.13, r * 0.13), "#ffffff", 0.85); if (lid) { const h = y - r * 1.25 + r * 1.6 * lid; F(smooth([[x - r * 1.34, y - r * 0.1, 1], [x - r * 0.9, y - r * 1.36], [x + r * 0.8, y - r * 1.36], [x + r * 1.34, y - r * 0.2, 1], [x + r * 0.6, h], [x - r * 0.6, h]]), SOFT, 0.2); S.strip([[x - r * 1.2, y - r * 0.2], [x - r * 0.6, h + 0.006], [x + r * 0.6, h + 0.006], [x + r * 1.2, y - r * 0.28]], [0.018, 0.042, 0.042, 0.018], "#24161a", { plain: 1 }); } } }
  /* a brow long enough to have opinions */
  F(lock(0.34, -0.36, -0.42, -0.62 + w(4), 0.13, 0.22), FUR, 0.3); F(lock(0.3, -0.34, -0.3, -0.42 + w(5), 0.09, 0.2), SOFT, 0.2);
  flat(oval(0.14, 0.22, 0.16, 0.1), "#f0b9a2", 0.55);
  /* nose, and a mouth that is always about to smile */
  F(smooth([[0.89, -0.15], [1.02, -0.13], [1.1, -0.02], [1.02, 0.08], [0.91, 0.03], [0.86, -0.07]]), NOSE, 0.45); flat(oval(0.97, -0.1, 0.05, 0.02, 0.4), lt(NOSE, 0.45), 0.8); flat(oval(1.02, -0.015, 0.023, 0.019), "#4e2a26");
  S.strip(smooth([[0.98, 0.13], [0.86, 0.23], [0.66, 0.24], [0.5, 0.15], [0.44, 0.05]], true), [0.02, 0.036, 0.036, 0.036, 0.014], LIP, { plain: 1 });
  [[0.92, 0.33, 0.7, 0.8, SOFT], [0.76, 0.36, 0.42, 0.9, FUR], [0.6, 0.38, 0.22, 0.78, SOFT]].forEach(([a, b, c, d, k], i) => F(lock(a, b, c + w(i + 6), d, 0.19, 0.16), k, 0.25));
  whisk(0.18, false);
}

/* his face, from the front, for when he is very close. u: how high it is */
export function dragonFace(g, u, o) { const O = o || {}; g.save(); g.translate(0, u * 0.66); drawFalkor(g, u, { stage: 0, head: 1, t: O.t || 0, blink: O.blink, lid: O.lid || 0, turn: O.turn || 0, ...horned(O.t || 0, false) }); g.restore(); }
/* ---------- he is small, and looks at you ---------- */
/* what the head of the puppy gets for this: horns, whiskers, and a mane instead of a neck. far: behind the face, near: in front of it */
const horned = (t, up) => ({ before({ F, comb, q }) {
  comb([[-0.1, -0.62, -0.5, -0.5, 0.16, 0.2, 0.05, TAN], [0.24, -0.62, 0.64, -0.5, 0.16, -0.2, 0.05, TAN], [-0.08, -0.55, -0.42, -0.32, 0.16, 0.16, 0.05, SOFT], [0.22, -0.55, 0.56, -0.32, 0.16, -0.16, 0.05, SOFT], [-0.02, -0.5, -0.22, -0.2, 0.16, 0.12, 0.05, FUR], [0.16, -0.5, 0.36, -0.2, 0.16, -0.12, 0.05, FUR], [0.07, -0.5, 0.07, -0.12, 0.17, 0.02, 0.04, SOFT]], 0.35, q);
  [[-1, -0.03], [1, 0.17]].forEach(([m, x]) => { F(q(limb(smooth([[x, -0.92], [x + m * 0.045, -1.08], [x + m * 0.13, -1.2], [x + m * 0.15, -1.33]], true), [0.075, 0.066, 0.05, 0.016])), GOLD, { hold: 0.5 }); F(q(limb([[x + m * 0.07, -1.1], [x + m * 0.17, -1.13], [x + m * 0.235, -1.2]], [0.05, 0.042, 0.014])), GOLD, { hold: 0.5 }); });
}, over({ S, q }) { [-1, 1].forEach((m) => [[0, 0.03], [1, 0.0]].forEach(([k, d]) => { const p = []; for (let i = 0; i <= 10; i++) { const f = i / 10; p.push([0.07 + m * (0.07 + f * (0.5 + k * 0.05)), -0.572 + d + f * 0.1 + S1(f * 3) * 0.03 * (k ? -1 : 1) + S1(t * 2.6 + i * 0.5 + k + m) * 0.03 * f + (up ? -f * f * 0.3 : f * f * (k ? 0.0 : 0.14))]); } S.strip(q(p), p.map((_, i) => 0.017 * (1 - i / 11) + 0.003), GOLD, {}); })); } });
export function tinyDragon(g, u, o) {
  const O = o || {}, t = O.t || 0, S = scissors(g, u, { unit: u, edge: 0.8 }), F = (p, c, h) => S.cut(p, c, { hold: h === undefined ? 0.5 : h }), pose = O.pose || "up", sleep = pose === "sleep", br = S1(t * (sleep ? 1.5 : 2)) * 0.008;
  const line = (pts, w0, tail) => { const p = smooth(pts, true), n = p.length, W = p.map((_, i) => { const f = i / (n - 1); return w0 * (f < 0.2 ? 0.86 + f * 0.7 : f < 0.55 ? 1 : 1 - (f - 0.55) / 0.45 * (tail || 0.78)); }), nor = (i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; };
    /* the plume of the tail, then the body from there to the neck with its fur along the back */
    const e = p[n - 1], [ex, ey] = [e[0] - p[n - 4][0], e[1] - p[n - 4][1]], a0 = Math.atan2(ey, ex); [[0.6, 0.26, TAN], [-0.6, 0.25, DEEP], [0.3, 0.32, SOFT], [-0.26, 0.32, FUR], [0, 0.36, FUR]].forEach(([d, l, c], i) => { const w = S1(t * 2.4 + i) * 0.14; F(lock(e[0], e[1], e[0] + C1(a0 + d + w) * l, e[1] + S1(a0 + d + w) * l, 0.11, i % 2 ? 0.2 : -0.2), c, 0.35); });
    const K = Math.max(5, Math.round(n / 9)); for (let k = K - 1; k >= 0; k--) { const a = Math.round((k * (n - 1)) / K), b = Math.min(n - 1, Math.round(((k + 1) * (n - 1)) / K) + 2); for (let i = b; i >= a; i -= 3) { const [nx, ny] = nor(i), w = W[i] * 0.42; F(lock(p[i][0] + nx * w * 0.5, p[i][1] + ny * w * 0.5, p[i][0] + nx * (w + 0.075) + (p[Math.min(n - 1, i + 3)][0] - p[i][0]) * 1.1, p[i][1] + ny * (w + 0.075) + (p[Math.min(n - 1, i + 3)][1] - p[i][1]) * 1.1, 0.07, 0.14), [TAN, SOFT, FUR, RUST][Math.round(i / 3) % 4], 0.25); }
      const ids = []; for (let i = a; i <= b; i++) ids.push(i); F(limb(ids.map((i) => p[i]), ids.map((i) => W[i])), k % 2 ? FUR : mix(FUR, SOFT, 0.4), 0.5); S.cut(limb(ids.map((i) => { const [nx, ny] = nor(i); return [p[i][0] - nx * W[i] * 0.27, p[i][1] - ny * W[i] * 0.27]; }), ids.map((i) => W[i] * 0.32)), mix(PALE, SOFT, 0.45), { flat: 1, plain: 1 }); ids.forEach((i) => { if (i % 3 === 0) { const [nx, ny] = nor(i); S.strip([[p[i][0] - nx * W[i] * 0.12, p[i][1] - ny * W[i] * 0.12], [p[i][0] - nx * W[i] * 0.43, p[i][1] - ny * W[i] * 0.43]], 0.007, mix(GOLD, SOFT, 0.35), { plain: 1 }); } }); } return p; };
  const paw = (x, y, a, c) => { F(limb([[x - C1(a) * 0.12, y - S1(a) * 0.12], [x, y]], [0.085, 0.07]), c || FUR); [-0.45, 0, 0.45].forEach((d) => F(lock(x + C1(a + d) * 0.02, y + S1(a + d) * 0.02, x + C1(a + d) * 0.075, y + S1(a + d) * 0.075, 0.024, 0.1), GOLD, 0.2)); F(oval(x, y, 0.048, 0.042, a), c || FUR, 0.4); };
  if (O.glow !== 0) shine(g, 0, -u * (sleep ? 0.2 : 0.55), u * (sleep ? 0.95 : 1.15), (O.glow || 0.55) * (0.86 + 0.14 * S1(t * 2.2)));
  const head = (x, y, k, r, more) => { g.save(); g.translate(x * u, y * u); g.rotate(r || 0); drawFalkor(g, u * k, { stage: 0, head: 1, t, blink: O.blink, lid: O.lid || 0, ...horned(t, pose === "float"), ...(more || {}) }); g.restore(); };
  if (sleep) { /* rolled up like a cat, around his pearl, with the plume over his nose */
    line([[-0.02, -0.3], [0.24, -0.33 - br], [0.42, -0.2], [0.36, -0.05], [0.1, -0.03], [-0.18, -0.05], [-0.38, -0.12], [-0.42, -0.24]], 0.19 + br, 0.6); if (O.pearl !== 0) pearl(g, S, 0.1 * 1, -0.155, 0.06, t); /* (his pearl) */
    paw(0.2, -0.1, Math.PI * 0.92, FUR); head(-0.12, 0.26 + br, 0.5, -0.06, O.peek ? { blink: 0, lid: 0.62 - 0.4 * O.peek } : { blink: 1 }); return; }
  if (pose === "float") { const w = S1(t * 1.6) * 0.03; line([[0.0, -0.62], [-0.05, -0.46], [0.08, -0.34 + w], [0.2, -0.22 + w], [0.1, -0.08], [-0.12, -0.04 - w], [-0.26, 0.08], [-0.12, 0.2 + w], [0.12, 0.17]], 0.17, 0.8); if (O.pearl !== 0) pearl(g, S, 0.03, -0.315 + w, 0.052, t); paw(-0.1, -0.36 + w, Math.PI * 0.42, FUR); paw(0.17, -0.38 + w, Math.PI * 0.6, FUR); paw(-0.16, 0.02, Math.PI * 0.6, SOFT); paw(0.13, 0.0, Math.PI * 0.4, SOFT); head(-0.035, -0.22, 0.52, O.turn || 0); return; }
  if (pose === "bow") { line([[0.0, -0.36], [0.03, -0.24], [0.16, -0.13], [0.36, -0.07], [0.5, -0.12], [0.52, -0.26], [0.42, -0.34]], 0.17, 0.72); paw(-0.09, -0.03, Math.PI * 0.5, FUR); paw(0.12, -0.03, Math.PI * 0.5, FUR); head(-0.05, 0.08, 0.5, 0.2, { blink: 1 }); return; }
  /* he holds himself up, very straight, on a coil of himself */
  line([[0.0, -0.6], [-0.03, -0.44], [0.02, -0.28], [0.16, -0.16], [0.3, -0.07], [0.1, -0.03], [-0.16, -0.04], [-0.33, -0.1], [-0.36, -0.24]], 0.18, 0.66); if (O.pearl !== 0) pearl(g, S, 0.02, -0.31, 0.055, t); paw(-0.11, -0.33, Math.PI * 0.36, FUR); paw(0.15, -0.34, Math.PI * 0.64, FUR); head(-0.035, -0.2, 0.52, O.turn || 0);
}
