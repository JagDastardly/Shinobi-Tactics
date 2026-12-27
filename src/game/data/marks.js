/* What is on the plate of a headband: one mark for each village, from what the village is named after. Our own drawings, made of
   lines and filled shapes inside a square from -1 to 1 (y goes down), so that the paper figures and the page can both cut them.
     w: how thick the lines are   l: lines   f: filled shapes   d: what it shows
   A plate from before a village was founded is blank. */
const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: (n || 12) + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (n || 12); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const curl = (cx, cy, r0, r1, turns, from, dir) => Array.from({ length: Math.round(turns * 20) + 1 }, (_, i) => { const k = i / Math.round(turns * 20), a = from + (dir || 1) * k * turns * Math.PI * 2, r = r0 + (r1 - r0) * k; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const wave = (x, y0, y1, amp, n) => Array.from({ length: 13 }, (_, i) => [x + Math.sin((i / 12) * Math.PI * 2 * (n || 1)) * amp, y0 + ((y1 - y0) * i) / 12]);
/* the same line, without corners */
const soft = (p, n = 4) => p.slice(0, -1).flatMap((b, i) => { const a = p[i - 1] || b, c = p[i + 1], d = p[i + 2] || c; return Array.from({ length: n }, (_, j) => { const t = j / n, q = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); return [q(0), q(1)]; }); }).concat([p[p.length - 1]]);
const P = Math.PI;

export const MARKS = {
  /* a broad leaf with its vein rolled up, and a stalk */
  konoha: { d: "a leaf with a curl in it", w: 0.2, l: [soft([[0.98, -0.82], [0.5, -0.86], [-0.02, -0.72], [-0.46, -0.38], [-0.62, 0.08], [-0.46, 0.5], [-0.06, 0.66], [0.38, 0.5], [0.72, 0.1], [0.9, -0.36], [0.98, -0.82]]), [[-0.46, 0.5], [-0.72, 0.76], [-1, 0.94]], curl(0.14, -0.06, 0.02, 0.36, 1.4, 0.5)] },
  suna: { d: "an hourglass", w: 0.2, l: [[[-0.72, -0.92], [0.72, -0.92]], [[-0.72, 0.92], [0.72, 0.92]], soft([[-0.56, -0.9], [-0.5, -0.46], [-0.09, 0], [-0.5, 0.46], [-0.56, 0.9]]), soft([[0.56, -0.9], [0.5, -0.46], [0.09, 0], [0.5, 0.46], [0.56, 0.9]])], f: [[[-0.42, 0.84], [0, 0.34], [0.42, 0.84]]] },
  kiri: { d: "four lines of drifting mist", w: 0.2, l: [-0.93, -0.31, 0.31, 0.93].map((x, i) => wave(x, i % 2 ? -0.86 : -0.7, i % 2 ? 0.7 : 0.86, 0.17, 1)) },
  kumo: { d: "two clouds", w: 0.2, l: [[].concat(arc(-0.42, -0.3, 0.42, 0.42, P * 0.8, P * 1.62), arc(0.16, -0.46, 0.42, 0.42, P * 1.18, P * 1.98), [[0.56, -0.04], [-0.76, -0.04]]), [].concat(arc(0.0, 0.62, 0.3, 0.3, P * 0.75, P * 1.6), arc(0.46, 0.5, 0.36, 0.36, P * 1.15, P * 2.05), [[0.92, 0.86], [-0.24, 0.86]])] },
  iwa: { d: "two rocks, one in front of the other", w: 0.2, l: [[[-0.98, 0.8], [-0.86, 0.02], [-0.44, -0.78], [0.12, -0.86], [0.44, -0.3]], [[-0.98, 0.8], [0.98, 0.8], [0.86, 0.12], [0.44, -0.3], [0.0, 0.02], [-0.16, 0.8]]] },
  ame: { d: "four lines of rain", w: 0.22, l: [[-0.84, -0.86, 0.46], [-0.28, -0.5, 0.86], [0.28, -0.86, 0.46], [0.84, -0.5, 0.86]].map(([x, a, b]) => [[x, a], [x, b]]) },
  taki: { d: "water going over an edge", w: 0.2, l: [soft([[-0.98, -0.72], [-0.34, -0.72], [-0.1, -0.52], [-0.06, 0.2], [-0.06, 0.62]]), soft([[-0.98, -0.26], [-0.62, -0.26], [-0.5, -0.1], [-0.48, 0.62]]), [[0.28, -0.72], [0.36, -0.5], [0.36, 0.62]], soft([[-0.86, 0.9], [-0.5, 0.78], [-0.14, 0.92], [0.24, 0.78], [0.6, 0.92], [0.94, 0.78]])] },
  kusa: { d: "three blades of grass", w: 0.16, l: [[[-0.9, 0.88], [0.9, 0.88]]], f: [[[-0.16, 0.86], [-0.14, -0.1], [0.02, -0.96], [0.16, -0.1], [0.16, 0.86]], [[-0.34, 0.86], [-0.42, 0.24], [-0.92, -0.5], [-0.72, 0.2], [-0.62, 0.86]], [[0.34, 0.86], [0.42, 0.24], [0.92, -0.5], [0.72, 0.2], [0.62, 0.86]]] },
  oto: { d: "a note of music", w: 0.2, l: [[[0.12, 0.6], [0.12, -0.92], [0.34, -0.6], [0.62, -0.42], [0.66, -0.06]]], f: [arc(-0.2, 0.62, 0.38, 0.3, 0, P * 2, 14)] },
  uzu: { d: "a whirlpool", w: 0.2, l: [curl(0, 0, 0.04, 0.94, 2.4, 0.2)] },
  yuki: { d: "a snowflake", w: 0.16, l: [0, 1, 2].flatMap((i) => { const a = (i / 3) * Math.PI + 0.5236, c = Math.cos(a), s = Math.sin(a), arm = (k) => [[c * 0.5 * k - s * 0.26, s * 0.5 * k + c * 0.26], [c * 0.72 * k, s * 0.72 * k], [c * 0.5 * k + s * 0.26, s * 0.5 * k - c * 0.26]]; return [[[-c * 0.96, -s * 0.96], [c * 0.96, s * 0.96]], arm(1), arm(-1)]; }) },
  yu: { d: "steam over a hot spring", w: 0.18, l: [wave(-0.46, -0.94, 0.1, 0.13, 1), wave(0, -0.94, 0.1, 0.13, 1), wave(0.46, -0.94, 0.1, 0.13, 1), arc(0, 0.18, 0.94, 0.68, P * 0.02, P * 0.98, 14)] },
  /* a village somebody founded themselves */
  own: { d: "a ring with a cross in it", w: 0.2, l: [arc(0, 0, 0.88, 0.88, 0, P * 2, 24), [[0, -0.88], [0, 0.88]], [[-0.88, 0], [0.88, 0]]] },
};
/* what a person from there has on the plate. MARKS[blank] is nothing, on purpose */
export const markPath = (pts) => "M" + pts.map(([x, y]) => x.toFixed(2) + " " + y.toFixed(2)).join("L");
