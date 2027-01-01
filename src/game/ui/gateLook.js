/* What the Eight Gates do to a body, for every picture in which somebody has one open: the field, the duel, the portrait and the scenes.
     gateLook(L, n)      the look of somebody with the n-th Gate open. From the third on the skin is red from all the blood in it, veins stand out, the pupils cannot be seen anymore, and the hair begins to lift
     GLOW(n)             the colors of what comes off them: [deep, middle, light, hottest]. Green at first, blue steam at the seventh, red steam at the eighth
     RISE[n]             how far the hair lifts (ui/figureHair.js). At the eighth all of it stands up
     gateTop(n)          how high it goes, in heights of the person
     gateBack, gateFront what stands around them, behind them and in front of them (ui/worn.js). p: 0 to 1, and then it begins again
   Points are in heights of the person: feet at 0, the top of the head at -1 */
import { limb, lock, lum, mix, smooth } from "./paper.js";

const S = Math.sin, K = Math.cos, TAU = Math.PI * 2, rn = (i, k) => { const v = S(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
export const GLOW = (n) => (n > 7 ? ["#8a0f1c", "#dc2a30", "#ff8d6e", "#ffe6d6"] : n > 6 ? ["#1f569c", "#4b9bea", "#b8e0ff", "#f6fcff"] : n > 5 ? ["#0e6b56", "#2cc092", "#a6f6d4", "#fff3b4"] : ["#1e7044", "#48bd72", "#b9f2ba", "#f4ffea"]);
export const RISE = [0, 0, 0.1, 0.42, 0.5, 0.58, 0.68, 0.76, 1];
const RED = [0, 0.05, 0.1, 0.5, 0.54, 0.58, 0.6, 0.62, 0.68];
/* nobody looks calm with a Gate open */
const MOOD = (n) => (n > 6 ? { mouth: "grit", brow: 0.052, knit: 1, lid: 0.14 } : { mouth: "firm", brow: 0.046, knit: 1, lid: 0.2 });
export function gateLook(L, n) {
  if (!n || !L || L.body === "beast") return L; const s = L.skin || "#e0b088"; return { ...L, gate: n, skin: mix(s, lum(s) < 0.42 ? "#96301f" : "#cc4630", RED[n]), ...(n > 2 ? { eyeKind: { k: "blank", on: true, n }, feel: MOOD(n) } : {}) };
}

/* one sheet of it, cut around the whole body: it is wide at the feet, follows the body up, and ends in a point over the head. On the way up tongues break away from it to both sides.
   w, h: how wide and how high. m: tongues on each side. bite: how far they reach out. Four of these in four colors, one in front of the other, are what somebody with a Gate open stands in */
const sheet = (w, h, m, bite, p, sd) => {
  const half = (v) => w * 0.5 * (0.86 + 0.34 * S(Math.PI * Math.min(1, v * 1.25 + 0.04)) ) * Math.pow(1 - Math.pow(Math.max(0, v), 2.6), 0.62), one = (d, sd2) => { const l = [[d * w * 0.4, 0.05]]; for (let i = 0; i < m; i++) { const v = (i + 0.25) / (m + 0.35), v2 = v + 0.62 / m, r = rn(i, sd2), sw = S(TAU * (p + r)), up = 0.2 + 0.12 * r; l.push([d * (half(v) * (0.98 + 0.03 * sw)), -v * h * 0.94]); l.push([d * (half(v + 0.24 / m) + bite * (0.55 + r * 0.6) * 0.5), -(v + 0.26 / m) * h * 0.94]); l.push([d * (half(v2) + bite * (0.8 + r * 0.7) * (1 - v * 0.35)) + sw * 0.022, -(v2 * 0.94 + up * bite * 1.5) * h - 0.03 * sw, 1]); l.push([d * half(v2 + 0.1 / m) * 0.99, -(v2 - 0.02) * h * 0.94]); } return l; };
  const L = one(-1, sd), R = one(1, sd + 3).reverse(), top = [S(TAU * (p + rn(1, sd))) * 0.05, -h - 0.05 * S(TAU * (p + rn(2, sd))), 1]; return smooth(L.concat([[-half(0.94) * 0.5, -h * 0.9], top, [half(0.94) * 0.55, -h * 0.9]], R));
};
/* pieces that have come loose over them: they rise, and are gone */
const loose = (C, w, y0, top, m, z, p, cs, sd) => { for (let i = 0; i < m; i++) { const q = (p + i / m) % 1, x = (rn(i, sd) - 0.5) * w * (1 - q * 0.3) + S(TAU * (q + rn(i, sd + 2))) * 0.03, y = y0 - q * top, k = z * (1 - q * 0.65) * (0.7 + rn(i, sd + 1) * 0.6); C.cut(smooth([[x, y + k * 0.7], [x - k * 0.34, y], [x - k * 0.1 + S(TAU * q + i) * k * 0.2, y - k * 1.25, 1], [x + k * 0.3, y - k * 0.1]]), cs[i % cs.length], { a: Math.min(1, (1 - q) * 2.6), hold: 0.5 }); } };
/* steam: bands that rise from the shoulders and the arms, bend, and are gone */
const steam = (C, w, top, m, thick, p, cs, sd, k0) => { for (let i = 0; i < m; i++) { const q = (p + i / m) % 1, x = (rn(i, sd) - 0.5) * w, y = -0.18 - rn(i, sd + 1) * 0.72 - q * top, len = 0.34 + rn(i, sd + 2) * 0.36, l = [], ws = [], full = S(Math.PI * Math.min(1, q * 0.9 + 0.08)); for (let k = 0; k <= 7; k++) { const u = k / 7, a = u * 4.6 - TAU * q + i * 1.9; l.push([x * (1 + q * 0.5 + u * 0.24) + S(a) * (0.03 + q * 0.06), y - len * u]); ws.push(thick * full * [0.02, 0.5, 0.92, 1.08, 1, 0.74, 0.4, 0.02][k] * (0.7 + rn(i, sd + 3) * 0.7)); } C.cut(limb(l, ws), cs[i % cs.length], { flat: 1, a: Math.min(1, (1 - q) * 1.9) * (k0 || 0.9) }); } };
const stones = (C, n, p, sd, c) => { const m = 1 + n; for (let i = 0; i < m; i++) { const q = (p + i / m) % 1, side = i % 2 ? 1 : -1, x = side * (0.36 + rn(i, sd) * 0.44), y = 0.02 - q * (0.5 + rn(i, sd + 1) * 0.95), z = (0.018 + rn(i, sd + 2) * 0.032) * (1 - q * 0.4), a = rn(i, sd + 3) * 6 + q * 4, at = (u, v) => [x + (u * K(a) - v * S(a)) * z, y + (u * S(a) + v * K(a)) * z], al = Math.min(1, (1 - q) * 3); C.cut([at(-1, -0.3), at(-0.2, -1), at(0.9, -0.5), at(0.8, 0.6), at(-0.4, 0.8)], c, { flat: 1, a: al }); C.cut([at(-1, -0.3), at(-0.2, -1), at(0.9, -0.5), at(0.1, -0.1)], "#a89a88", { flat: 1, a: al }); } };
/* never in front of a face, where they would be tears */
const sparks = (C, m, p, w, top, cs, sd) => { for (let i = 0; i < m; i++) { const q = (p + i / m) % 1, x = (i % 2 ? 1 : -1) * (0.23 + rn(i, sd) * Math.max(0.1, w * 0.5 - 0.1)) + S(TAU * (q + rn(i, 2))) * 0.04, y = -0.02 - q * top, z = 0.014 + rn(i, sd + 1) * 0.016; C.cut(lock(x, y + z * 2.4, x + S(i) * 0.02, y - z * 2.4, z, 0.1), cs[i % cs.length], { flat: 1, a: Math.min(1, (1 - q) * 2.4) }); } };
/* the air that turns around them: the half behind them, or the half in front */
const whirl = (C, front, p, cs, w, rows) => { rows.forEach(([y, r], j) => { for (let i = 0; i < 2; i++) { const a0 = (front ? 0.12 : Math.PI + 0.12) + ((p + i * 0.5 + j * 0.3) % 1) * (Math.PI - 0.24), l = [], ws = []; for (let k = 0; k <= 8; k++) { const a = Math.min(front ? Math.PI - 0.06 : TAU - 0.06, a0 + k * 0.13); l.push([K(a) * r, y + S(a) * r * 0.26]); ws.push(w * S((Math.PI * (k + 0.4)) / 9)); } C.cut(limb(l, ws), cs[(i + j) % cs.length], { flat: 1, a: 0.92 }); } }); };

/* how wide and how high the outer sheet is, how many there are, and how wild */
const SHEETS = [null, [0.62, 1.16, 1, 0.05], [0.7, 1.24, 2, 0.07], [0.86, 1.42, 3, 0.11], [0.92, 1.5, 3, 0.13], [0.98, 1.6, 4, 0.15], [1.06, 1.76, 4, 0.18], [0.96, 1.5, 4, 0.13], [1.24, 2.02, 4, 0.24]];
/* how high over the head it goes, in heights of the person */
export const gateTop = (n) => (n ? SHEETS[n][1] : 1);
export function gateBack(C, n, p) {
  const g = GLOW(n), [w, h, k, bite] = SHEETS[n], cs = n === 1 ? [g[2]] : n === 2 ? [g[1], g[2]] : g, m = n > 7 ? 5 : n > 3 ? 4 : 3;
  if (n > 3) stones(C, n, p, 3, "#5f5248"); if (n === 6) whirl(C, false, p, [g[3], g[2]], 0.045, [[-0.14, 0.68], [-0.62, 0.6]]);
  if (n === 8) steam(C, 1.2, 1.25, 12, 0.17, p, [g[0], g[1], "#5c0a14"], 7, 0.85);
  for (let i = 0; i < k; i++) C.cut(sheet(w * (1 - i * 0.155), h * (1 - i * 0.082) - (n < 3 ? 0 : i * 0.02), Math.max(2, m - (i > 1 ? 1 : 0)), bite * (1 - i * 0.14), p + i * 0.27, i * 9 + 1), cs[i], n < 3 ? { a: 0.72 } : undefined);
  if (n > 2) loose(C, w * 0.7, -h * 0.9, 0.34 + n * 0.03, n > 7 ? 6 : 3, 0.05 + n * 0.008, p, [g[0], g[1]], 17);
  if (n === 7) steam(C, 0.96, 1.1, 14, 0.13, p, [g[2], g[3], g[1]], 27, 0.84); if (n === 8) steam(C, 0.9, 1.3, 7, 0.08, p + 0.5, [g[2], g[1]], 37, 0.7);
}
export function gateFront(C, n, p) {
  const g = GLOW(n), [w] = SHEETS[n]; if (n < 3) return;
  if (n === 6) whirl(C, true, p, [g[3], g[2]], 0.04, [[-0.14, 0.68], [-0.62, 0.6]]); if (n > 6) steam(C, 0.62, 0.8, 5, 0.05, p + 0.3, [g[2], g[3]], 61, 0.5);
  sparks(C, 3 + n * 2, p, w * 1.1, 1.1 + n * 0.09, [g[3], g[2]], 71);
}
