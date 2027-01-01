/* The emblem of a family somebody has made, on a canvas: for banners, walls and everything else that is drawn there. In the page itself it is an SVG (ui/compoundArt.jsx), from the same parts.
     paintCrest(g, id, col, x, y, size, o)   id: see crestOf in data/blood.js, x, y: its middle. o.bare: without the background. o.ink: all of it in one color */
import { CLOTHS, CRESTS, crestOf } from "../data/blood.js";

export const BACK = { round: "M50 -4 A54 54 0 1 1 49.9 -4 Z", square: "M6 -2 L94 -2 Q102 -2 102 6 L102 94 Q102 102 94 102 L6 102 Q-2 102 -2 94 L-2 6 Q-2 -2 6 -2 Z", shield: "M2 -2 L98 -2 L98 48 C98 82 70 96 50 104 C30 96 2 82 2 48 Z", banner: "M8 -4 L92 -4 L92 104 L50 86 L8 104 Z", drop: "M50 -6 C92 18 104 52 92 78 C82 98 66 104 50 104 C34 104 18 98 8 78 C-4 52 8 18 50 -6 Z", none: "" };
/* [x, y, size, turn] of each emblem */
export const LAY = { one: [[50, 50, 0.76, 0]], two: [[30, 50, 0.42, 0], [70, 50, 0.42, 0]], three: [[50, 29, 0.4, 0], [29, 66, 0.4, 0], [71, 66, 0.4, 0]], five: [0, 1, 2, 3, 4].map((i) => [50 + Math.sin((i * 2 * Math.PI) / 5) * 31, 51 - Math.cos((i * 2 * Math.PI) / 5) * 31, 0.31, i * 72]), ring: [[50, 50, 0.52, 0]] };
export function paintCrest(g, id, col, x, y, size, o) {
  const q = o || {}, k = crestOf(id), P = new Path2D(CRESTS[k.id][1]), b = q.bare ? "" : BACK[k.back], f = q.ink || col; g.save(); g.translate(x - size / 2, y - size / 2); g.scale(size / 100, size / 100);
  if (b) { const B = new Path2D(b); g.save(); g.translate(2, 4); g.fillStyle = "rgba(18,8,28,.35)"; g.fill(B); g.restore(); g.fillStyle = CLOTHS[k.cloth]; g.fill(B); }
  if (k.lay === "ring") { g.strokeStyle = f; g.lineWidth = 6; g.beginPath(); g.arc(50, 50, 38, 0, 7); g.stroke(); }
  LAY[k.lay].forEach(([a, c, z, r]) => { g.save(); g.translate(a, c); g.rotate((r * Math.PI) / 180); g.scale(z, z); g.translate(-50, -50); g.fillStyle = f; g.fill(P); g.restore(); }); g.restore();
}
