/* The mark of a clan on the back of a robe, sewn on the way a tailor does it: pieces of cloth with an edge and a shadow of their own, in the folds of the robe and under the hair.
     sewOn(T, n, x, y, r)   T: what ui/figures.js knows about the body (F: a piece with a shadow, I: one without, S: the scissors). n: the clan, x and y: the middle, r: half as large as the mark
   A mark that is cut from flat lines lives in MADE: a list of [kind, points, color, width, hold] (plain: the points as they are), on the same grid of 24 as ui/clanMarks.jsx, so that both are the same mark */
import { limb, smooth } from "./paper.js";

const RED = "#b9281f", CREAM = "#f1e7cf";
/* a curve on the grid: from a over b and c to d */
const bow = (a, b, c, d) => Array.from({ length: 9 }, (_, i) => { const t = i / 8, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
const flip = (l) => l.map(([x, y, k]) => [24 - x, y, k]), down = (l) => l.map(([x, y, k]) => [x, 24 - y, k]);
/* the upper or the lower half of a round fan: r wide, d deep, from the height y */
const half = (r, d, y, up) => Array.from({ length: 19 }, (_, i) => { const t = Math.PI * (i / 18); return [12 - Math.cos(t) * r, y + Math.sin(t) * d * (up ? -1 : 1)]; });
const horn = bow([12, 8.6], [7.6, 8.5], [6.2, 5.6], [8, 2.5]);
const MADE = {
  /* a fan: red paper above, white below with a red edge, and the grip */
Uchiha: [["shape", [[10, 17, 1], [14, 17, 1], [14, 23.4, 1], [10, 23.4, 1]], RED, 0, 0.9], ["plain", half(9.7, 8.9, 10.6), RED, 0, 0.9], ["shape", [[11.3, 18.8, 1], [12.7, 18.8, 1], [12.7, 22.2, 1], [11.3, 22.2, 1]], CREAM, 0, 0.2], ["plain", half(8.2, 7.4, 10.6), CREAM, 0, 0.3], ["plain", half(9.7, 9.3, 10.8, 1).concat([[21.7, 11], [17, 10.5], [12, 10.3], [7, 10.5], [2.3, 11]]), RED, 0, 0.55]],
  /* the ritual vajra: three points above, three below, and the grip between them */
  Senju: [["line", horn, CREAM, [2.3, 2.1, 1.6], 0.8], ["line", flip(horn), CREAM, [2.3, 2.1, 1.6], 0.8], ["line", down(horn), CREAM, [2.3, 2.1, 1.6], 0.8], ["line", down(flip(horn)), CREAM, [2.3, 2.1, 1.6], 0.8], ["line", [[12, 1.7], [12, 5.5], [12, 9]], CREAM, [1.5, 2.1, 2.3], 0.8], ["line", [[12, 22.3], [12, 18.5], [12, 15]], CREAM, [1.5, 2.1, 2.3], 0.8], ["line", [[12, 7.4], [12, 12], [12, 16.6]], CREAM, [2.9, 2.6, 2.9], 0.6], ["line", [[8.9, 12], [15.1, 12]], CREAM, [2.4, 2.4], 0.6]],
};
export const hasSewn = (n) => !!MADE[n];
export function sewOn(T, n, x, y, r) {
  const M = MADE[n]; if (!M) return; const k = r / 12, /* the back is round and the cloth hangs in folds: what lies further out is a little narrower, and waves with them */ at = (l) => l.map(([a, b, c]) => { const u = (a - 12) / 12, v = (b - 12) / 12; return [x + (a - 12) * k * (1 - 0.1 * u * u) + Math.sin(v * 2.4 + 0.5) * r * 0.035, y + (b - 12) * k + Math.sin(u * 5.2 + 0.6) * r * 0.04, c]; });
  M.forEach(([kind, l, c, w, hold]) => T.F(kind === "line" ? limb(at(l), w.map((q) => q * k)) : kind === "plain" ? at(l) : smooth(at(l)), c, { hold: hold * 0.62 }));
}
/* the folds of the robe, over the mark as well. shape: the robe, w: how wide it is at the hem */
export function foldsOver(T, shape, x, top, foot, w) {
  T.S.inside(shape, () => [[-0.62, 0.2, 0.09], [-0.2, -0.1, 0.055], [0.24, 0.12, 0.1], [0.66, -0.06, 0.06]].forEach(([a, d, m], i) => {
    const l = (q) => [[x + a * w * 0.52 + q, top], [x + a * w * (0.72 + d * 0.3) + q, (top + foot) / 2], [x + a * w * (1 + d * 0.4) + q, foot]]; T.I(limb(l(0), [m * w * 0.3, m * w, m * w * 1.5]), "rgba(16,6,26,.2)", { plain: 1 }); if (i % 2 === 0) T.I(limb(l(m * w * 0.7), [m * w * 0.12, m * w * 0.3, m * w * 0.4]), "rgba(255,240,214,.1)", { plain: 1 }); }));
}
