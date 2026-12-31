/* The tree of the Luck Dragon, as far as anybody can see it: a scroll of dark silk on which he winds up to a gate. Nothing on it can be learned yet (modals/falkorTree.jsx).
     drawLuckTree(g, w, h, t, K)   the picture after t seconds. K: its own memory
     PLACES(w, h)                  where the steps are: [{ x, y, r, on }], from the bottom to the top. The last one is the gate
   Only the part of him that belongs to the first step has its color: he has chosen you, and that is the first thing there is */
import { dragonAt, shine } from "./luckDragon.js";
import { stamp } from "./brushWords.js";
import { dk, limb, lt, oval, rnd, scissors, smooth } from "./paper.js";

const GOLD = "#d9ab48", SILK = "#1d2340", W0 = 620, H0 = 820;
/* the line on which he lies, from the head down */
const LINE = smooth([[344, 238], [268, 236], [184, 268], [186, 344], [308, 384], [436, 416], [468, 490], [350, 530], [204, 560], [160, 628], [250, 676], [390, 690], [478, 722], [442, 762], [352, 752]], true);
const LEN = LINE.reduce((a, p, i) => (i ? a.concat(a[i - 1] + Math.hypot(p[0] - LINE[i - 1][0], p[1] - LINE[i - 1][1])) : [0]), []), ALL = LEN[LEN.length - 1];
const at = (d) => { if (d <= 0) { const [a, b] = LINE; return [a[0] + (a[0] - b[0]) * (-d / LEN[1]), a[1] + (a[1] - b[1]) * (-d / LEN[1])]; } let i = LEN.findIndex((q) => q >= d); if (i < 1) i = LEN.length - 1; const k = Math.min(1, (d - LEN[i - 1]) / (LEN[i] - LEN[i - 1] || 1)), a = LINE[i - 1], b = LINE[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const STEPS = [[246, 744, 27, 1], [88, 660, 23], [322, 612, 23], [540, 576, 23], [322, 460, 23], [540, 396, 23], [92, 326, 23], [306, 312, 23]];
export const PLACES = (w, h) => { const k = Math.min(w / W0, h / H0), x0 = (w - W0 * k) / 2; return STEPS.map(([x, y, r, on]) => ({ x: x0 + x * k, y: y * k, r: r * k, on: !!on })).concat([{ x: x0 + 310 * k, y: 96 * k, r: 54 * k, gate: true }]); };

function cloudOf(C, x, y, s, c, a) { [[-0.9, 0.1, 0.5], [-0.35, -0.16, 0.62], [0.3, -0.06, 0.56], [0.86, 0.12, 0.42]].forEach(([dx, dy, r]) => C.cut(oval(x + dx * s, y + dy * s, r * s, r * s * 0.66), c, { flat: 1, plain: 1, a })); }
/* what never moves */
function ground(g) {
  const C = scissors(g, W0, { edge: 0.7 }), box = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
  C.cut(box(24, 22, W0 - 48, H0 - 44), "#7d2f2a"); for (let i = 0; i < 46; i++) { const y = 34 + i * 17; [38, W0 - 38].forEach((x) => C.cut(oval(x, y, 4.4, 4.4), i % 2 ? GOLD : dk(GOLD, 0.3), { flat: 1, plain: 1, a: 0.8 })); } C.cut(box(52, 22, W0 - 104, H0 - 44), SILK, { hold: 0.6 });
  for (let i = 0; i < 150; i++) C.cut(oval(60 + rnd(i, 3) * (W0 - 120), 40 + rnd(i, 5) * (H0 - 90), 0.6 + rnd(i, 7) * 1.1, 0.6 + rnd(i, 7) * 1.1), "#f3e3b4", { flat: 1, plain: 1, a: 0.2 + rnd(i, 9) * 0.5 });
  [[120, 150, 40], [510, 172, 46], [150, 468, 38], [504, 590, 44], [108, 730, 44], [540, 340, 34]].forEach(([x, y, s]) => { cloudOf(C, x, y, s, lt(SILK, 0.14), 0.9); cloudOf(C, x + 5, y + 7, s * 0.8, lt(SILK, 0.07), 0.9); });
  [16, H0 - 16].forEach((y) => { C.cut(limb([[2, y], [W0 - 2, y]], [26, 26]), "#4a2c22", { hold: 0.9 }); C.cut(limb([[14, y - 5], [W0 - 14, y - 5]], [4, 4]), "#7a5138", { flat: 1, plain: 1, a: 0.8 }); [6, W0 - 6].forEach((x) => C.cut(oval(x, y, 13, 16), GOLD, { hold: 0.7 })); });
}
/* the gate at the top: two leaves of a round door, and paper that keeps them shut */
function gate(g) {
  const C = scissors(g, W0, { edge: 0.8 }), x = 310, y = 96; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; C.cut([[x + Math.cos(a - 0.07) * 56, y + Math.sin(a - 0.07) * 56, 1], [x + Math.cos(a) * 72, y + Math.sin(a) * 72, 1], [x + Math.cos(a + 0.07) * 56, y + Math.sin(a + 0.07) * 56, 1]], dk(GOLD, i % 2 ? 0.34 : 0.2), { hold: 0.3 }); }
  C.cut(oval(x, y, 58, 58), dk(GOLD, 0.28), { hold: 0.9 }); C.cut(oval(x, y, 51, 51), "#2c1a22", { hold: 0.4 }); [-1, 1].forEach((m) => { const p = [[x + m * 1.6, y - 49, 1]]; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI; p.push([x + m * Math.cos(a) * 48, y + Math.sin(a) * 48]); } p.push([x + m * 1.6, y + 49, 1]); C.cut(p, m < 0 ? "#6d241f" : "#5c1d1a", { hold: 0.4 }); [[-22, 0], [0, 0], [22, 0]].forEach(([dy]) => C.cut(oval(x + m * 24, y + dy, 4.6, 4.6), dk(GOLD, 0.12), { hold: 0.4 })); });
  C.cut([[x - 15, y - 46, 1], [x + 15, y - 46, 1], [x + 14, y + 46, 1], [x - 14, y + 45, 1]], "#e9dcbb", { hold: 0.8 }); stamp(g, x, y - 2, 11, 1, "#a8231e"); C.cut(limb([[x - 7, y - 32], [x + 7, y - 33]], [3, 3]), "#8f1f1a", { flat: 1, plain: 1 }); C.cut(limb([[x - 7, y - 25], [x + 6, y - 26]], [3, 3]), "#8f1f1a", { flat: 1, plain: 1 }); C.cut(limb([[x - 7, y + 24], [x + 7, y + 23]], [3, 3]), "#8f1f1a", { flat: 1, plain: 1 }); C.cut(limb([[x, y + 22], [x - 5, y + 36]], [3, 2]), "#8f1f1a", { flat: 1, plain: 1 });
}
/* a pearl. The first one shines, and in the others there is only a little light that has not come out yet */
function pearl(g, x, y, r, on, t, i) {
  const C = scissors(g, W0, { edge: 0.8 }); C.cut(oval(x, y, r * 1.2, r * 1.2), on ? dk(GOLD, 0.1) : "#4d4660", { hold: 0.9 }); C.cut(oval(x, y, r, r), on ? "#ffe9b0" : "#2a2a48", { hold: 0.3 });
  if (on) { C.cut(oval(x + r * 0.16, y + r * 0.2, r * 0.8, r * 0.78), "#f2c869", { flat: 1, plain: 1, a: 0.6 }); C.cut(oval(x - r * 0.3, y - r * 0.34, r * 0.3, r * 0.22, -0.5), "#fffdf0", { flat: 1, plain: 1, a: 0.95 }); } else { C.cut(oval(x + r * 0.1, y + r * 0.14, r * 0.62, r * 0.6), "#3f3f66", { flat: 1, plain: 1, a: 0.55 + Math.sin(t * 0.9 + i) * 0.12 }); C.cut(oval(x - r * 0.34, y - r * 0.36, r * 0.24, r * 0.16, -0.5), "#a9a6cc", { flat: 1, plain: 1, a: 0.6 }); }
}
const still = (K, k, z, draw) => { if (!K[k] || K[k].z !== z) { const c = document.createElement("canvas"); c.width = Math.round(W0 * z); c.height = Math.round(H0 * z); const q = c.getContext("2d"); q.scale(z, z); draw(q); K[k] = c; c.z = z; } return K[k]; };
export function drawLuckTree(g, w, h, t, K) {
  const k = Math.min(w / W0, h / H0), z = Math.min(2, k * (window.devicePixelRatio || 1)), U = 40, way = (s) => { const d = s * U * 0.95 + 4, [x, y] = at(Math.min(ALL, d)), b = Math.sin(t * 0.8 - s * 0.7) * Math.min(2.6, s * 0.5); return d > ALL ? [x - (d - ALL), y + b] : [x, y + b]; }, len = Math.floor(ALL / (U * 0.95)) - 1;
  g.clearRect(0, 0, w, h); g.save(); g.translate((w - W0 * k) / 2, 0); g.scale(k, k); g.drawImage(still(K, "ground", z, ground), 0, 0, W0, H0);
  /* him: once as he is, and once as a drawing that nobody has colored yet */ const D = K.him && K.him.z === z ? K.him : (K.him = Object.assign(document.createElement("canvas"), { width: Math.round(W0 * z), height: Math.round(H0 * z), z })), d = D.getContext("2d"); d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, D.width, D.height); d.scale(z, z); dragonAt(d, U, way, { t, len, glow: 0, lid: 0.32, right: 1, look: 0.02 });
  g.save(); g.filter = "grayscale(1) sepia(.34) brightness(.5) contrast(.92)"; g.drawImage(D, 0, 0, W0, H0); g.filter = "none"; g.restore();
  const E = K.part && K.part.z === z ? K.part : (K.part = Object.assign(document.createElement("canvas"), { width: D.width, height: D.height, z })), e = E.getContext("2d"); e.globalCompositeOperation = "source-over"; e.clearRect(0, 0, E.width, E.height); e.drawImage(D, 0, 0); e.globalCompositeOperation = "destination-in"; const G = e.createLinearGradient(0, 652 * z, 0, 706 * z); G.addColorStop(0, "rgba(0,0,0,0)"); G.addColorStop(1, "rgba(0,0,0,1)"); e.fillStyle = G; e.fillRect(0, 0, E.width, E.height); g.save(); g.shadowColor = "rgba(255,214,120,.55)"; g.shadowBlur = 16 * z; g.drawImage(E, 0, 0, W0, H0); g.restore();
  g.drawImage(still(K, "gate", z, gate), 0, 0, W0, H0); STEPS.forEach(([x, y, r, on], i) => { if (on) { g.save(); g.globalCompositeOperation = "lighter"; shine(g, x, y, r * (3.1 + Math.sin(t * 1.5) * 0.3), 0.5); g.restore(); } pearl(g, x, y, r, on, t, i); }); g.restore();
}
