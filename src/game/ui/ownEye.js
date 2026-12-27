/* PROTOTYPE, only on the branch faces-prototype: a dojutsu that a family has designed, drawn from its parts and from what it has gone through.
     { k: "made", c, c2, mark, n, rings, pupil, white, grow: ["deep", "wide", "mixed", "clear"], kin }
   Every step in `grow` changes the picture, so two families that began with the same eye end with different ones.
   Marks are measured from the middle of an iris that is 90 wide. None of them is a tomoe, and none is a pattern of somebody in the story */
import { dk, lt, mix } from "./paper.js";
export const MARKS_OWN = {
  petal: ["Petals", "M0 -20 C22 -36 18 -66 0 -80 C-18 -66 -22 -36 0 -20 Z"], drop: ["Drops", "M0 -80 C10 -60 17 -50 17 -39 A17 17 0 1 1 -17 -39 C-17 -50 -10 -60 0 -80 Z"], hook: ["Hooks", "M-7 -22 C-6 -52 14 -76 46 -72 C24 -62 13 -46 11 -22 Z"], diamond: ["Diamonds", "M0 -84 L15 -52 L0 -21 L-15 -52 Z"], bar: ["Bars", "M-7 -80 L7 -80 L7 -23 L-7 -23 Z"], crescent: ["Crescents", "M-32 -40 A34 34 0 0 1 32 -40 A40 26 0 0 0 -32 -40 Z"],
  dot: ["Dots", "M0 -66 A13 13 0 1 1 -0.1 -66 Z"], feather: ["Feathers", "M2 -86 C22 -68 22 -42 5 -20 L-4 -20 C2 -42 -8 -62 2 -86 Z"], thorn: ["Thorns", "M-13 -21 L0 -85 L13 -21 Z"], leaf: ["Leaves", "M0 -18 C28 -26 36 -54 22 -82 C2 -72 -9 -46 0 -18 Z"], wave: ["Waves", "M-36 -50 C-24 -70 -9 -66 0 -54 C10 -41 22 -43 36 -58 C28 -32 8 -27 -4 -41 C-14 -53 -24 -52 -36 -50 Z"], fork: ["Forks", "M-5 -22 L-5 -46 L-22 -78 L-10 -78 L0 -57 L10 -78 L22 -78 L5 -46 L5 -22 Z"],
};
export const PUPILS_OWN = { round: "Round", slit: "Slit", bar: "Bar", star: "Star", ring: "Ring", none: "None" };
export const WHITES = { plain: ["White", "#fcf6ea"], gray: ["Gray", "#c9c4cc"], dark: ["Dark", "#2a2230"], tint: ["Tinted", null] };
const K = "#0b0409", kept = {}, P = (d) => kept[d] || (kept[d] = new Path2D(d));
export const whiteOf = (e) => (e && e.k === "made" ? (e.white === "tint" ? mix("#fcf6ea", e.c, 0.24) : (WHITES[e.white] || WHITES.plain)[1]) : null);
export function drawMade(x, cx, cy, r, e, t) {
  const s = r / 88, small = r < 6, G = e.grow || [], has = (k) => G.filter((g) => g === k).length, deep = has("deep"), wide = has("wide"), mixed = has("mixed"), clear = has("clear"), M = (MARKS_OWN[e.mark] || MARKS_OWN.petal)[1], n = e.n || 3; x.save(); x.translate(cx, cy); x.scale(s, s);
  const q = x.createRadialGradient(0, 0, 0, 0, 0, 90); q.addColorStop(0, lt(e.c, 0.42 + clear * 0.2)); q.addColorStop(0.55, lt(e.c, clear * 0.16)); q.addColorStop(1, dk(e.c, 0.5 - clear * 0.12)); x.fillStyle = q; x.beginPath(); x.arc(0, 0, 90, 0, 7); x.fill();
  const ring = (a, w, c) => { x.lineWidth = small ? Math.max(w, 7) : w; x.strokeStyle = c || K; x.beginPath(); x.arc(0, 0, a, 0, 7); x.stroke(); }, turn = (m, f, off) => { for (let i = 0; i < m; i++) { x.save(); x.rotate((off || 0) + (i * 2 * Math.PI) / m); f(i); x.restore(); } };
  x.save(); x.beginPath(); x.arc(0, 0, 87, 0, 7); x.clip(); x.rotate(-(t || 0) * 0.3);
  if (e.rings > 0) ring(58, 4, dk(e.c, 0.62)); if (e.rings > 1) ring(38, 4, dk(e.c, 0.62));
  /* Together: a band in the color of the other clan, with its own small signs */
  if (mixed) { ring(76, 13, e.kin || "#d9a92f"); turn(6 * mixed, () => { x.fillStyle = K; x.beginPath(); x.arc(0, -76, 4.4, 0, 7); x.fill(); }); }
  /* Wider: smaller marks between the large ones */
  if (wide) turn(n, () => { x.translate(0, -8); x.scale(0.56 + wide * 0.08, 0.56 + wide * 0.08); x.fillStyle = e.c2 || lt(e.c, 0.6); x.fill(P(M)); }, Math.PI / n);
  /* Deeper: the marks become heavier, until they touch in the middle */
  turn(n, () => { const z = (n > 5 ? 0.8 : n > 4 ? 0.9 : 1) * (1 + deep * 0.13); x.scale(z, 1 + deep * 0.03); if (deep > 1) x.translate(0, 6); x.fillStyle = K; x.fill(P(M)); if (deep) { x.lineWidth = 2 + deep * 2.4; x.strokeStyle = K; x.lineJoin = "round"; x.stroke(P(M)); } }); if (deep > 1) { x.fillStyle = K; x.beginPath(); x.arc(0, 0, 25, 0, 7); x.fill(); } x.restore();
  const pc = deep > 1 ? lt(e.c, 0.3) : K; x.fillStyle = pc; x.beginPath(); if (e.pupil === "slit") x.ellipse(0, 0, 8, 34, 0, 0, 7); else if (e.pupil === "bar") x.ellipse(0, 0, 30, 9, 0, 0, 7); else if (e.pupil === "star") for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, z = i % 2 ? 6 : 20; x.lineTo(Math.sin(a) * z, -Math.cos(a) * z); } else if (e.pupil !== "none") x.arc(0, 0, e.pupil === "ring" ? 17 : 14, 0, 7); x.fill(); if (e.pupil === "ring") { x.fillStyle = lt(e.c, 0.45); x.beginPath(); x.arc(0, 0, 9, 0, 7); x.fill(); } if (clear) ring(24, 3.5, "#fffdf2");
  x.lineWidth = 8; x.strokeStyle = "rgba(12,4,8,.85)"; x.beginPath(); x.arc(0, 0, 88, 0, 7); x.stroke(); if (e.blind > 30) { x.globalAlpha *= Math.min(0.62, (e.blind - 20) / 95); x.fillStyle = "#d9d3d0"; x.beginPath(); x.arc(0, 0, 88, 0, 7); x.fill(); } x.restore();
}
