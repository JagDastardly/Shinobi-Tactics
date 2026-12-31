/* What the later years add to a village (ui/town.js), and how it looks in its first ones.
     fresh(P)                       the colors of a village that has only just been built: light timber and shingles, before anybody had time for tiles and paint
     glass(C, x, y, w, P, i)        a house of the New Era: flat, with large windows, and plants or panels on the roof
     rail(C, w, y, U, P, seed)      the railway on its pillars, with a train on it
   x is the middle of a thing, y its foot, w its width */
import { boxy } from "./placeParts.js";
import { cloud, dk, limb, lt, mix, rnd, smooth } from "./paper.js";

const soft = { hold: 0.5 }, thin = { flat: 1, plain: 1 }, STEEL = "#7c8696", PANE = "#a9d3e2", LIT = "#ffdc92";
export const fresh = (P) => ({ ...P, wall: mix(P.wall, "#d9a866", 0.46), tile: mix(P.tile, "#9c7650", 0.6) });
export function glass(C, x, y, w, P, i) {
  const n = 2 + (i % 3 === 0 ? 1 : 0), h = w * 0.36 * n, c = lt(mix(P.wall, "#e9ecef", 0.5), 0.04), q = w * 0.74; C.cut(boxy(x - q / 2, y - h, q, h + 3), c);
  for (let r = 0; r < n; r++) { const t = y - h + w * (0.075 + r * 0.36); C.cut(boxy(x - q * 0.42, t, q * 0.84, w * 0.2), (r + i) % 3 ? PANE : LIT, thin); C.cut([[x - q * 0.42, t + w * 0.2], [x - q * 0.2, t], [x - q * 0.04, t], [x - q * 0.26, t + w * 0.2]], "rgba(255,255,255,.4)", thin); [-0.14, 0.14].forEach((d) => C.cut(boxy(x + q * d - w * 0.008, t, w * 0.016, w * 0.2), "#5d6876", thin)); if (r) C.cut(boxy(x - q * 0.5, t - w * 0.085, q, w * 0.035), dk(c, 0.16), thin); }
  C.cut(boxy(x - q * 0.55, y - h - w * 0.045, q * 1.1, w * 0.065), P.tile); if (i % 2) [-0.24, 0.02].forEach((d) => C.cut([[x + q * d, y - h - w * 0.05], [x + q * (d + 0.2), y - h - w * 0.05], [x + q * (d + 0.25), y - h - w * 0.17], [x + q * (d + 0.05), y - h - w * 0.17]], "#4a628c", soft)); else [-0.26, -0.06, 0.16].forEach((d, k) => C.cut(cloud(x + q * d, y - h - w * 0.085, w * 0.12, w * 0.07, 7, 0.2), k % 2 ? P.leaf : lt(P.leaf, 0.12), soft));
  /* a sign that shines, and never says anything */
  if (i % 3 === 1) { C.cut(boxy(x + q * 0.5, y - h + w * 0.04, w * 0.12, w * 0.4), ["#d9506a", "#4a9ac0", "#e09a3c"][i % 4 % 3]); [0.1, 0.2, 0.3].forEach((k) => C.cut(boxy(x + q * 0.5 + w * 0.03, y - h + w * (0.03 + k), w * 0.06, w * 0.05), "#fff4d6", thin)); }
}
export function rail(C, w, y, U, P, seed) {
  const n = Math.max(2, Math.round(w / (U * 0.5))); for (let i = 0; i <= n; i++) { const x = ((i + 0.3) * w) / n; C.cut([[x - U * 0.018, y + U * 0.2], [x - U * 0.018, y + U * 0.03], [x - U * 0.05, y], [x + U * 0.05, y], [x + U * 0.018, y + U * 0.03], [x + U * 0.018, y + U * 0.2]], dk(STEEL, 0.1)); } C.cut(boxy(-8, y - U * 0.024, w + 16, U * 0.034), STEEL); C.cut(boxy(-8, y - U * 0.03, w + 16, U * 0.01), lt(STEEL, 0.3), thin);
  const c = P.tile, a = w * (0.1 + rnd(seed || 1, 8) * 0.2), q = U * 0.21, t = U * 0.085, b = y - U * 0.03; [0, 1, 2].forEach((k) => { const x = a + k * (q + U * 0.012); C.cut(k === 2 ? smooth([[x, b, 1], [x, b - t, 1], [x + q * 0.62, b - t], [x + q * 0.9, b - t * 0.62], [x + q * 1.08, b - t * 0.16], [x + q * 1.04, b, 1]]) : boxy(x, b - t, q, t), "#eef1f4"); C.cut(boxy(x + (k === 2 ? 0 : 0), b - t * 0.26, q * (k === 2 ? 1 : 1), t * 0.12), c, thin); for (let j = 0; j < (k === 2 ? 3 : 4); j++) C.cut(boxy(x + q * (0.07 + j * 0.235), b - t * 0.8, q * 0.16, t * 0.36), "#5f86a0", thin); }); C.cut(limb([[a + q * 2.8, b - t * 0.7], [a + q * 3.0, b - t * 0.4]], [U * 0.02, U * 0.024]), "#5f86a0", thin);
}
