/* What the hands in a close picture are made of (ui/readied.js, ui/handSigns.js): pieces of paper, like everything else, with a soft shadow, a little grain, shade on the side away from the light, and a pale line where they were cut.
     sheet(g, go, c, s, o)                 any outline. go(dx, dy) puts it on the path, moved by dx, dy. s: about how tall the picture of the hand is. o: { r: how thick the piece is, flat: no shadow }
     cap(g, x0, y0, x1, y1, a, b, c, s)    a round piece from one point to another, a thick at the beginning and b at the end
     finger(...the same, o)                with its joints. o: { nail: 1 } when it shows its back, { bend: 1 } when only the first half can be seen
     sleeve(...as cap)                     it is flat where the arm comes out of it. Draw the arm first */
import { dk, grain, lt } from "./paper.js";

export const EDGE = "rgba(18,11,24,.82)";
const scaleOf = (g) => { const m = g.getTransform(); return Math.hypot(m.a, m.b) || 1; }, pats = new WeakMap();
const grainOn = (g, z) => { let p = pats.get(g); if (!p) { p = g.createPattern(grain(), "repeat"); pats.set(g, p); } if (p.setTransform) p.setTransform(new DOMMatrix().scale(1 / z)); return p; };
export function sheet(g, go, c, s, o) {
  const e = o || {}, z = scaleOf(g), real = s * z, A = g.globalAlpha, r = e.r || s * 0.05, m = s * 9; g.save(); g.beginPath(); go(0, 0);
  if (!e.flat) { g.shadowColor = "rgba(18,8,28,.6)"; g.shadowBlur = Math.min(20, real * 0.026); g.shadowOffsetX = Math.min(6, real * 0.006); g.shadowOffsetY = Math.min(9, real * 0.012); } g.fillStyle = c; g.fill(); g.shadowColor = "transparent"; g.clip();
  g.fillStyle = dk(c, 0.55); g.globalAlpha = A * 0.26; g.beginPath(); g.rect(-m, -m, m * 2, m * 2); go(-r * 0.34, -r * 0.42); g.fill("evenodd");
  g.globalCompositeOperation = "soft-light"; g.globalAlpha = A * 0.5; g.fillStyle = grainOn(g, z); g.beginPath(); go(0, 0); g.fill(); g.globalCompositeOperation = "source-over";
  g.globalAlpha = A * 0.62; g.strokeStyle = lt(c, 0.5); g.lineWidth = s * 0.011; g.lineJoin = "round"; g.stroke(); g.restore();
}
export function cap(g, x0, y0, x1, y1, a, b, c, s, o) {
  const t = Math.atan2(y1 - y0, x1 - x0), C = Math.cos(t + Math.PI / 2) * a, S = Math.sin(t + Math.PI / 2) * a; sheet(g, (dx, dy) => { g.moveTo(x0 + dx + C, y0 + dy + S); g.arc(x0 + dx, y0 + dy, a, t + Math.PI / 2, t - Math.PI / 2); g.arc(x1 + dx, y1 + dy, b, t - Math.PI / 2, t + Math.PI / 2); g.closePath(); }, c, s, { r: Math.max(a, b), ...(o || {}) });
}
export function finger(g, x0, y0, x1, y1, a, b, c, s, o) {
  const e = o || {}, l = Math.hypot(x1 - x0, y1 - y0), t = Math.atan2(y1 - y0, x1 - x0); cap(g, x0, y0, x1, y1, a, b, c, s); g.save(); g.translate(x0, y0); g.rotate(t); g.strokeStyle = dk(c, 0.42); g.lineCap = "round"; g.lineWidth = s * 0.0065; g.globalAlpha *= 0.62;
  (e.bend ? [0.62] : [0.4, 0.72]).forEach((k) => [-0.012, 0.012].forEach((d) => { const r = (a + (b - a) * k) * 0.56; g.beginPath(); g.moveTo(l * k + d * s, -r); g.quadraticCurveTo(l * k + d * s + r * 0.22, 0, l * k + d * s, r); g.stroke(); }));
  if (e.nail) { g.globalAlpha /= 0.62; g.fillStyle = dk(c, 0.22); g.beginPath(); g.ellipse(l + b * 0.12, 0, b * 0.72, b * 0.6, 0, 0, 7); g.fill(); g.fillStyle = lt(c, 0.45); g.beginPath(); g.ellipse(l + b * 0.2, 0, b * 0.66, b * 0.52, 0, 0, 7); g.fill(); } g.restore();
}
export function sleeve(g, x0, y0, x1, y1, a, b, c, s) {
  const t = Math.atan2(y1 - y0, x1 - x0), C = Math.cos(t), S = Math.sin(t); sheet(g, (dx, dy) => { const p = (x, y, w, e) => [x + dx - S * w + C * e, y + dy + C * w + S * e]; g.moveTo(...p(x0, y0, -a, 0)); g.lineTo(...p(x1, y1, -b, 0)); g.quadraticCurveTo(...p(x1, y1, 0, b * 0.3), ...p(x1, y1, b, 0)); g.lineTo(...p(x0, y0, a, 0)); g.closePath(); }, c, s, { r: a });
}
