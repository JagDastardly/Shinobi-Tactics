/* The name of the game: the roof of a house at night, with SHINOBI cut in two by the person who lands beside it. Everything is cut from the
   same paper as the people in the game. The letters are our own, made of strokes that swell and taper like a brush, so that they look the same
   on every computer.
     logo(g)   draws it, LOGO.w by LOGO.h. word(g, text, x, y, size, options) sets other words in the same letters (S H I N O B T A C) */
import { dk, grain, limb, oval, path, scissors, smooth } from "./paper.js";

export const LOGO = { w: 1090, h: 480 };
const P = Math.PI, CREAM = "#fbf1dc", ORANGE = "#e2602f", ORANGE2 = "#cf4a2a", BLUE = "#3b4d82";
const R = (cx, cy, rx, ry, a, b, n) => Array.from({ length: n || 9 }, (_, i) => { const t = a + ((b - a) * i) / ((n || 9) - 1); return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
const post = (x, t, b, w, k) => [[x - w / 2 - 1, t + (k || 3), 1], [x + w / 2 + 2, t - (k || 3), 1], [x + w / 2 - 1, (t + b) / 2], [x + w / 2 + 1, b - 2, 1], [x - w / 2, b + 4, 1], [x - w / 2 + 2, (t + b) / 2]];
/* letters, 100 high: [width, strokes] */
const G = {
  S: [70, [limb([[67, 25], [55, 9], [32, 7], [15, 19], [18, 38], [38, 50], [57, 62], [59, 81], [40, 94], [18, 91], [4, 76]], [5, 17, 20, 22, 23, 24, 24, 23, 21, 17, 4])]],
  H: [80, [smooth(post(17, 0, 100, 21)), smooth(post(64, -2, 101, 21)), limb([[10, 57], [40, 50], [74, 42]], [13, 15, 11])]],
  I: [32, [smooth(post(16, 0, 100, 22))]],
  N: [84, [smooth(post(15, 2, 102, 19)), smooth(post(70, -3, 98, 19)), [[5, 3, 1], [27, -3, 1], [79, 94, 1], [60, 101, 1]]]],
  O: [90, [limb(R(45, 50, 34, 42, -P * 0.62, P * 1.44, 20), [9, 20, 22, 21, 20, 22, 21, 8])]],
  B: [72, [smooth(post(16, 0, 100, 21)), limb([[12, 10], [40, 5], [56, 18], [50, 37], [22, 48]], [13, 18, 20, 18, 11]), limb([[20, 47], [50, 50], [63, 70], [50, 90], [12, 93]], [11, 18, 22, 20, 13])]],
  T: [78, [smooth([[-4, 2, 1], [16, 8], [40, 6], [64, 1], [84, -10, 1], [81, 14, 1], [62, 21], [39, 24], [14, 25], [-1, 20, 1]]), smooth(post(40, 16, 101, 22))]],
  A: [84, [limb([[44, -3], [32, 40], [5, 101]], [17, 18, 19]), limb([[39, -2], [53, 42], [79, 100]], [15, 21, 23]), limb([[20, 70], [42, 66], [66, 62]], [11, 13, 11])]],
  C: [74, [limb(R(42, 50, 33, 43, -P * 0.24, -P * 1.74, 16), [6, 19, 22, 23, 22, 20, 6])]],
};
const tooth = (x, w, h, a) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-atop"; x.globalAlpha = a; x.fillStyle = x.createPattern(grain(), "repeat"); x.globalCompositeOperation = "source-atop"; x.fillRect(0, 0, w, h); x.restore(); };
const layer = (g) => { const c = document.createElement("canvas"); c.width = g.canvas.width; c.height = g.canvas.height; const x = c.getContext("2d"); x.setTransform(g.getTransform()); return { c, x }; };
const drop = (g, c, k) => { const z = Math.hypot(g.getTransform().a, g.getTransform().b); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = "rgba(18,8,28,.55)"; g.shadowBlur = 7 * k * z; g.shadowOffsetX = 2.5 * k * z; g.shadowOffsetY = 4 * k * z; g.drawImage(c, 0, 0); g.restore(); };
/* one letter: a sheet of rim, the colour on it, a lighter half where the light comes from, and grain */
function letter(g, ch, x, y, s, o) {
  const O = o || {}, L = layer(g), c = L.x, k = s / 100; c.save(); c.translate(x, y); c.rotate(O.r || 0); c.scale(k, k); const ps = G[ch][1].map(path); c.lineJoin = "round";
  c.fillStyle = c.strokeStyle = O.rim || "#fbf1dc"; c.lineWidth = O.w || 9; ps.forEach((p) => { c.fill(p); c.stroke(p); }); c.restore(); tooth(c, L.c.width, L.c.height, 0.1); drop(g, L.c, O.lift || 1);
  const M = layer(g), m = M.x; m.save(); m.translate(x, y); m.rotate(O.r || 0); m.scale(k, k); m.fillStyle = O.col; ps.forEach((p) => m.fill(p)); m.globalCompositeOperation = "source-atop"; if (O.col2) { m.fillStyle = O.col2; m.fill(path([[-20, 52], [30, 60], [60, 54], [130, 62], [130, 130], [-20, 130]])); } m.restore(); /* the edge that the light falls on: the letter without itself, moved a little */ const E = layer(g), e = E.x, put = (dx, dy) => { e.save(); e.translate(x + dx * k, y + dy * k); e.rotate(O.r || 0); e.scale(k, k); ps.forEach((p) => e.fill(p)); e.restore(); }; e.fillStyle = "rgba(255,240,210,.62)"; put(0, 0); e.globalCompositeOperation = "destination-out"; e.fillStyle = "#000"; put(1.5, 2); m.save(); m.setTransform(1, 0, 0, 1, 0, 0); m.drawImage(E.c, 0, 0); m.restore(); tooth(m, M.c.width, M.c.height, 0.2); drop(g, M.c, 0.34);
}
export function word(g, t, x, y, s, o) { const O = o || {}; let at = x; t.split("").forEach((ch, i) => { const r = (O.rs || [])[i] || 0, dy = ((O.dy || [])[i] || 0) * (s / 100); letter(g, ch, at, y + dy, s, { ...O, r, col: Array.isArray(O.col) ? O.col[i % O.col.length] : O.col }); at += ((G[ch][0] + (O.gap === undefined ? 6 : O.gap)) * s) / 100; }); return at; }
const A1 = [-0.05, 0.02, -0.03, 0.03, 0, -0.02, 0.05], D1 = [3, -2, 1, -3, 0, 2, -2], A2 = [0.03, -0.03, 0.02, -0.02, 0.03, -0.03, 0.04], D2 = [0, 3, -2, 1, -2, 2, 0];
/* a pale edge around everything that is drawn */
const rim = (g, draw, r, lift) => { const L = layer(g); draw(L.x); const S = layer(g), z = g.getTransform().a, x = S.x; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 28; i++) { const a = (i / 28) * P * 2; x.drawImage(L.c, Math.cos(a) * r * z, Math.sin(a) * r * z); } x.globalCompositeOperation = "source-in"; x.fillStyle = CREAM; x.fillRect(0, 0, S.c.width, S.c.height); x.restore(); drop(g, S.c, lift || 0.9); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(L.c, 0, 0); g.restore(); };
/* what is drawn, cut along a line and pushed apart. up, dn: [x, y, turn] of the halves */
function split(g, draw, line, up, dn, w, h, lift, edge) { const L = layer(g); draw(L.x); const lp = (q) => { const p = new Path2D(); q.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; };
  [[up, -400], [dn, h + 400]].forEach(([m, far], n) => { const H = layer(g), x = H.x; x.save(); x.translate(w / 2, h / 2); x.rotate(m[2]); x.translate(-w / 2 + m[0], -h / 2 + m[1]); const area = lp(line); area.lineTo(w + 300, far); area.lineTo(-300, far); area.closePath(); x.clip(area); x.save(); const z = g.getTransform().a, O0 = g.getTransform(); x.drawImage(L.c, -O0.e / z, -O0.f / z, L.c.width / z, L.c.height / z); x.restore(); x.globalCompositeOperation = "source-atop"; x.lineJoin = "round"; x.strokeStyle = edge || (n ? "#fff8e6" : "#7d2c22"); x.lineWidth = edge ? 11 : n ? 7 : 5; x.stroke(lp(line)); x.restore(); drop(g, H.c, lift || 1); }); }
const NIGHT = { body: "#26345e", far: "#1b2647", near: "#31437a", hand: "#3b5090", band: "#d6dee4", red: "#b23a2e", steel: "#e4eaf2", steel2: "#9dabc4", grip: "#5a2a2c", gold: "#e0a94e" };
const sword = (q, x, y, a, len) => { const C = NIGHT; q.save(); q.translate(x, y); q.rotate(a); const T = scissors(q, 240); T.cut(smooth([[12, -5, 1], [len * 0.55, -8], [len, -17, 1], [len * 0.93, -5], [len * 0.55, 4], [12, 6, 1]]), C.steel2); T.cut(smooth([[12, -5, 1], [len * 0.55, -8], [len, -17, 1], [len * 0.55, -2.5], [12, 0, 1]]), C.steel, { flat: 1 }); T.cut(limb([[-32, 2], [10, 0]], [9.5, 9]), C.grip); [-26, -16].forEach((u) => T.cut(limb([[u, -3], [u + 5, 5]], [2.6, 2.6]), C.gold, { flat: 1, plain: 1 })); T.cut(smooth([[8, -12, 1], [15, -12, 1], [15, 12, 1], [8, 12, 1]]), C.gold); q.restore(); };
/* a fist around a handle: knuckles over it, so that it is held and not only near */
const hold = (q, x, y, a) => { q.save(); q.translate(x, y); q.rotate(a || 0); const T = scissors(q, 200); T.cut(smooth([[-9, -8], [8, -9], [10, 4], [5, 10], [-7, 10], [-11, 2]]), NIGHT.hand); [-4, 1.5].forEach((u) => T.cut(limb([[u, -4], [u, 6]], [1.4, 1.4]), "#26345e", { flat: 1, plain: 1 })); q.restore(); };
/* a person as a pose, with 0,0 on the ridge under them: head, neck, hip, arms (shoulder, elbow, hand) and legs (hip, knee, ankle, toe) */
const ninja = (q, X, Y, k, o) => { q.save(); q.translate(X, Y); q.scale(k * (o.flip ? -1 : 1), k); const T = scissors(q, 260), C = NIGHT, arm = (p, c) => { T.cut(limb(p, [17, 13, 9.5]), c); T.cut(oval(p[2][0], p[2][1], 7, 7), c); }, leg = (p, c) => { T.cut(limb(p.slice(0, 3), [23, 18.5, 11]), c); T.cut(limb([p[2], p[3]], [11.5, 8]), c); T.cut(oval(p[1][0], p[1][1], 8.6, 8.6), c, { flat: 1, plain: 1 }); };
  (o.tails || []).forEach((p) => T.cut(limb(p, p.map((_, i) => 6 + Math.sin((i / (p.length - 1)) * P * 0.8 + 0.35) * 7)), C.red));
  if (o.behind) o.behind(q, T); if (o.armF) arm(o.armF, C.far); leg(o.legF, C.far);
  leg(o.legN, C.body); { const [a, b] = o.neck, [c, d] = o.hip, n = Math.hypot(a - c, b - d), u = (a - c) / n, v = (b - d) / n; T.cut(limb([[a + u * 9, b + v * 9], [a + u * 3, b + v * 3], [a * 0.8 + c * 0.2, b * 0.8 + d * 0.2], [(a + c) / 2 + (o.curve || 0), (b + d) / 2], o.hip], [15, 27, 33, 30, 25]), C.body); }
  T.cut(oval(o.hip[0], o.hip[1] + 2, 13.5, 13), C.body, { flat: 1, plain: 1 });
  { const [a, b] = o.hip, t = Math.atan2(o.hip[1] - o.neck[1], o.hip[0] - o.neck[0]) + P / 2, u = Math.cos(t), v = Math.sin(t); T.cut(limb([[a - u * 15 + v * 8, b - v * 15 - u * 8], [a + u * 15 + v * 8, b + v * 15 - u * 8]], [8, 8]), C.red); }
  const [hx, hy] = o.head, t = o.nod || 0, c = Math.cos(t), s = Math.sin(t), at = (u, v) => [hx + u * c - v * s, hy + u * s + v * c]; T.cut(limb([o.neck, o.head], [15, 15]), C.body); T.cut(smooth([at(-20, 2), at(-16, -17), at(3, -24), at(20, -13), at(22, 5), at(12, 20), at(-6, 20)]), C.body);
  /* hair that stands up behind the band */ T.cut(smooth([[...at(-14, -14)], [...at(-27, -25), 1], [...at(-12, -23)], [...at(-13, -36), 1], [...at(1, -26)], [...at(8, -37), 1], [...at(13, -20)], [...at(4, -10)]]), C.body); T.cut(limb([at(-20, -7), at(2, -10), at(22, -8)], [8.5, 9.5, 8.5]), C.band); T.cut(limb([at(6, 3), at(18, 2)], [1.5, 5]), "#fbf1dc", { flat: 1, plain: 1 });
  if (o.mid) o.mid(q, T); if (o.armN) arm(o.armN, C.near); if (o.front) o.front(q, T); q.restore(); };
const nightRoof = (q, o) => { const O = { mx: 742, my: 206, mr: 196, w: 960, y: 262, ...(o || {}) }, T = scissors(q, 330), c = (r) => Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * P * 2; return [O.mx + Math.cos(a) * r, O.my + Math.sin(a) * r]; }); T.cut(c(O.mr), "#f3e2a4"); T.cut(c(O.mr * 0.86), "#fbf1c8", { flat: 1 }); if (O.sky) O.sky(T); const W = O.w, y = O.y, m = W / 2;
  T.cut(smooth([[86, y, 1], [W - 86, y, 1], [W - 60, y + 68], [W - 8, y + 134, 1], [W - 60, y + 152], [m, y + 162], [60, y + 152], [8, y + 134, 1], [60, y + 68]]), "#26345e"); const n = 17; for (let i = 0; i < n; i++) { const x = 116 + (i * (W - 232)) / (n - 1); T.cut(limb([[x, y + 10], [x + (x - m) * 0.06, y + 80], [x + (x - m) * 0.15, y + 146]], [3, 3, 3]), "#1c2749", { flat: 1, plain: 1 }); }
  T.cut(smooth([[8, y + 134, 1], [m, y + 145], [W - 8, y + 134, 1], [W - 20, y + 160, 1], [m, y + 172], [20, y + 160, 1]]), "#3b4d82");
  T.cut(smooth([[52, y - 18, 1], [m, y - 22], [W - 52, y - 18, 1], [W - 44, y + 6, 1], [m, y + 9], [44, y + 6, 1]]), "#3b4d82"); };
const tails2 = (a, b) => [[[a, b], [a - 20, b - 18], [a - 42, b - 14], [a - 64, b - 30]], [[a, b + 3], [a - 20, b - 6], [a - 40, b + 3], [a - 58, b - 7]]];
/* a hand flat on the roof, fingers spread */
const palm = (q, x, y) => { const T = scissors(q, 200); [-9, -3, 4, 10].forEach((d) => T.cut(limb([[x + d * 0.3, y - 3], [x + d, y + 3.4]], [5, 4]), NIGHT.body)); T.cut(oval(x, y - 4, 7.5, 6), NIGHT.body); };
/* he has cut from left to right and lands at the end of it with one hand on the roof, so the cut runs into the hand with the sword */
const CUT = [[-80, 141.3], [940, 182.1]], LANDS = { neck: [2, -68], hip: [-26, -40], head: [21, -91], nod: 0.16, legF: [[-28, -38], [-14, -13], [-48, -7], [-62, -12]], legN: [[-20, -40], [14, -48], [10, -7], [26, -3]], armF: [[4, -64], [34, -44], [48, -11]], behind: (c) => palm(c, 49, -1), armN: [[-2, -66], [26, -60], [62, -57]], tails: tails2(3, -97), front: (c) => { sword(c, 73, -57, -0.02, 118); hold(c, 63, -57, -0.02); } };
export function logo(g) {
  g.save(); g.translate(12, 16); rim(g, (q) => nightRoof(q), 5);
  split(g, (q) => word(q, "SHINOBI", 34, 100, 138, { col: ORANGE, col2: ORANGE2, rs: A1, dy: D1, gap: 4, w: 11, lift: 0.001 }), CUT, [7, -7, 0], [-7, 8, 0], 980, 430, 1, CREAM);
  rim(g, (q) => ninja(q, 806, 246, 1.27, LANDS), 3.2, 0.5); word(g, "TACTICS", 146, 295, 96, { col: CREAM, rim: "#2f4573", w: 0.1, rs: A2, dy: D2, gap: 15, lift: 0.4 }); g.restore();
}
