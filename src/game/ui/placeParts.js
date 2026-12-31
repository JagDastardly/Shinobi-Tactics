/* Things cut from paper that more than one picture has in it: lanterns, houses, towers, pines, and a cliff with faces */
import { drawLook, headOf, heightOf } from "./figures.js";
import { dk, limb, lt, oval, smooth } from "./paper.js";
import { NO_GEAR } from "../data/accessories.js";

export const boxy = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const wood = "#6e4630";
/* a lantern on a thread */
export function lantern(C, x, y, r, col) { C.cut(limb([[x, -4], [x, y - r]], [1, 1]), "#2a1c26", { flat: 1 }); C.cut(oval(x, y, r * 2.1, r * 2.1), "rgba(255,190,110,.14)", { flat: 1, plain: 1 }); C.cut(oval(x, y, r * 0.86, r), col); C.cut(oval(x, y, r * 0.42, r * 0.92), lt(col, 0.35), { flat: 1, plain: 1 }); [-1, 1].forEach((i) => C.cut(boxy(x - r * 0.42, y + i * r * 0.95 - r * 0.1, r * 0.84, r * 0.2), "#2a1c26")); C.cut(limb([[x, y + r], [x, y + r * 1.7]], [r * 0.16, r * 0.08]), "#c4503c"); }
/* a tiled roof with walls, and a window that may be lit */
export function house(C, x, y, w, col, wall, lit) { C.cut(boxy(x - w * 0.4, y - w * 0.02, w * 0.8, w * 0.6), wall); if (lit) [-0.18, 0.12].forEach((d) => C.cut(boxy(x + w * d, y + w * 0.14, w * 0.12, w * 0.16), lit, { flat: 1 })); C.cut(smooth([[x - w * 0.62, y + w * 0.06, 1], [x - w * 0.4, y - w * 0.04], [x - w * 0.2, y - w * 0.24, 1], [x + w * 0.2, y - w * 0.24, 1], [x + w * 0.4, y - w * 0.04], [x + w * 0.62, y + w * 0.06, 1]]), col); C.cut(limb([[x - w * 0.24, y - w * 0.24], [x + w * 0.24, y - w * 0.24]], [w * 0.07, w * 0.07]), dk(col, 0.2)); }
export function tower(C, x, y, w, col, wall) { [0, 1, 2].forEach((k) => { const q = w * (1 - k * 0.2), b = y - k * w * 0.62; C.cut(boxy(x - q * 0.36, b - w * 0.1, q * 0.72, w * 0.72), k % 2 ? lt(wall, 0.1) : wall); C.cut(oval(x, b + w * 0.2, w * 0.06, w * 0.08), "#ffd98a", { flat: 1 }); C.cut(smooth([[x - q * 0.7, b + w * 0.02, 1], [x - q * 0.4, b - w * 0.08], [x - q * 0.2, b - w * 0.26, 1], [x + q * 0.2, b - w * 0.26, 1], [x + q * 0.4, b - w * 0.08], [x + q * 0.7, b + w * 0.02, 1]]), col); }); C.cut(limb([[x, y - w * 1.4], [x, y - w * 1.8]], [w * 0.05, w * 0.03]), "#e0ac50"); }
export const pine = (C, x, y, h, col) => [0, 1, 2].forEach((k) => C.cut([[x, y - h * (0.5 + k * 0.25)], [x + h * (0.3 - k * 0.06), y - h * k * 0.24], [x - h * (0.3 - k * 0.06), y - h * k * 0.24]], k % 2 ? lt(col, 0.07) : col, { hold: 0.6 }));

/* ---------- a cliff with faces cut into it ---------- */
/* one face, in stone: whoever it is, as they are drawn everywhere else, turned to the colors of the rock */
const stone = new Map();
function inStone(L0, px, col) {
  const key = [JSON.stringify(L0), px | 0, col].join(); if (stone.has(key)) return stone.get(key); const hairs = Object.keys(L0).filter((k) => /^(hair|beard|brow).*C\d?$/.test(k)), L = { ...L0, skin: lt(col, 0.14), eyeC: dk(col, 0.5) }; hairs.forEach((k) => { L[k] = dk(col, 0.36); });
  const c = document.createElement("canvas"), n = Math.max(8, Math.round(px)); c.width = c.height = n; const x = c.getContext("2d"), hd = headOf(L), u = n / (2.3 * hd), chin = n * 0.5 + 0.47 * hd * u;
  x.save(); x.beginPath(); x.rect(0, 0, n, chin - n * 0.1); x.ellipse(n / 2, chin - n * 0.1, n * 0.25, n * 0.115, 0, 0, 7); x.clip(); x.translate(n / 2 - 0.02 * hd * u, n * 0.5 + (1 - hd / 2) * u); drawLook(x, L, u / heightOf(L, 1), { up: false, right: true }, { bust: true }); x.restore();
  /* what is still another color, the whites of the eyes and the lips, is only a lighter or darker rock */
  const d = x.getImageData(0, 0, n, n), p = d.data, v = parseInt(col.slice(1), 16), R = v >> 16, G = (v >> 8) & 255, B = v & 255; for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255, k = 0.5 + 0.86 * Math.min(0.82, l); p[i] = Math.min(255, R * k); p[i + 1] = Math.min(255, G * k); p[i + 2] = Math.min(255, B * k); } x.putImageData(d, 0, 0);
  if (stone.size > 60) stone.clear(); stone.set(key, c); return c;
}
/* the plain sort of face that can be cut out of a hill: nothing worn on it */
const TIED = ["none", "nape", "bob", "flick", "shoulder", "long", "buns", "knot", "braid", "sprout"];
const bareHead = (L) => ({ ...L, hat: "none", mask: "none", glasses: "none", neck: "none", coat: "none", ...NO_GEAR, eyeKind: null, kid: 0, hairM: "none", hairB: TIED.includes(L.hairB) ? L.hairB : "nape", mouth: ["frown", "small", "smile"].includes(L.mouth) ? L.mouth : "flat", eyes: ["narrow", "sharp", "tired", "droop", "fierce"].includes(L.eyes) ? L.eyes : "open", brow: L.brow === "none" ? "plain" : L.brow, mark: "none" });
/* x0 to x1, from top down to foot. r: half the width of a face */
export function cliff(C, g, x0, x1, top, foot, r, looks, col, grass) {
  const w = x1 - x0, k = looks.length, slope = r * 0.5; C.cut(smooth([[x0 - slope * 1.6, foot, 1], [x0 - slope * 0.9, top + (foot - top) * 0.5], [x0 - slope * 0.35, top + r * 0.2, 1], [x0 + w * 0.22, top - r * 0.12], [x0 + w * 0.5, top + r * 0.12], [x0 + w * 0.8, top - r * 0.16], [x1, top + r * 0.12, 1], [x1, foot, 1]]), col);
  [0.16, 0.41, 0.63, 0.86].forEach((f, i) => C.cut(limb([[x0 + w * f, foot], [x0 + w * (f + 0.012 * (i % 2 ? 1 : -1)), top + r * (2.35 + (i % 2) * 0.25)]], [r * 0.09, r * 0.03]), dk(col, 0.13), { flat: 1 }));
  const z = Math.hypot(g.getTransform().a, g.getTransform().b) || 1; looks.forEach((L, i) => { const a = x0 + r * 0.72 + (i * Math.min(r * 1.5, (w - r * 1.44) / Math.max(1, k - 1))), b = top + r * (1.28 + (i % 2) * 0.12), q = inStone(bareHead(L), r * 3 * z, lt(col, 0.12)); C.cut(oval(a, b - r * 0.02, r * 0.7, r * 0.84), dk(col, 0.12), { hold: 0.5 }); g.save(); g.shadowColor = "rgba(40,18,20,.5)"; g.shadowBlur = r * 0.1 * z; g.shadowOffsetY = r * 0.06 * z; g.shadowOffsetX = r * 0.04 * z; g.drawImage(q, a - r * 1.5, b - r * 1.5, r * 3, r * 3); g.restore(); });
  C.cut(limb([[x0 - slope * 0.5, top + r * 0.22], [x0 + w * 0.22, top - r * 0.1], [x0 + w * 0.5, top + r * 0.14], [x0 + w * 0.8, top - r * 0.14], [x1 + r * 0.2, top + r * 0.14]], [r * 0.22, r * 0.34, r * 0.28, r * 0.34, r * 0.22]), grass);
}
