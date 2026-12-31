/* Paper. Everything in the game that is a person or a place is cut out of it: a shape, a soft shadow under
   it, a little grain, and a pale line where the scissors went. Shapes are lists of points; a third value of 1
   makes a corner. Nothing here knows what is being drawn. */
import { store } from "./canvases.js";
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const toHex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export const mix = (a, b, f) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * f)); };
export const dk = (c, f) => mix(c, "#170c20", f); export const lt = (c, f) => mix(c, "#fff3da", f);
export const lum = (c) => { const [r, g, b] = hex(c); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
export const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

/* a smooth line through points */
export function smooth(p, open) {
  const o = [], n = p.length;
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n]; const s = [(c[0] - b[0]) * 0.6, (c[1] - b[1]) * 0.6];
    if (b[2] && c[2]) { o.push([b[0], b[1]]); continue; }
    const t1 = b[2] || (open && i === 0) ? s : [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2], t2 = c[2] || (open && i === n - 2) ? s : [(d[0] - b[0]) / 2, (d[1] - b[1]) / 2];
    for (let k = 0; k < 7; k++) { const t = k / 7, q = t * t, r = q * t; const h1 = 2 * r - 3 * q + 1, h2 = -2 * r + 3 * q, h3 = r - 2 * q + t, h4 = r - q; o.push([h1 * b[0] + h2 * c[0] + h3 * t1[0] + h4 * t2[0], h1 * b[1] + h2 * c[1] + h3 * t1[1] + h4 * t2[1]]); }
  }
  if (open) o.push([p[n - 1][0], p[n - 1][1]]); return o;
}
/* a strip that follows a line, w wide at each step */
export function limb(j, w) {
  const c = j.length > 2 ? smooth(j, true) : j, n = c.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1; const f = (i / (n - 1)) * (w.length - 1), k = Math.min(w.length - 2, Math.floor(f)); const r = (w[k] + (w[k + 1] - w[k]) * (f - k)) / 2; L.push([c[i][0] - (dy / q) * r, c[i][1] + (dx / q) * r]); R.push([c[i][0] + (dy / q) * r, c[i][1] - (dx / q) * r]); }
  return L.concat(R.reverse());
}
/* a leaf: a lock of hair, a flame, a blade of grass. b bends it */
export const lock = (x0, y0, x1, y1, w, b) => limb([[x0, y0], [(x0 + x1) / 2 - (y1 - y0) * (b || 0), (y0 + y1) / 2 + (x1 - x0) * (b || 0)], [x1, y1]], [w * 0.34, w * 0.92, w, w * 0.56, 0.002]);
export const oval = (x, y, a, b, r) => { const o = [], q = r || 0, C = Math.cos(q), S = Math.sin(q); for (let i = 0; i < 28; i++) { const t = (i / 14) * Math.PI, c = Math.cos(t) * a, s = Math.sin(t) * (b === undefined ? a : b); o.push([x + c * C - s * S, y + c * S + s * C]); } return o; };
/* round and scalloped, for leaves, clouds and curls */
export const cloud = (x, y, a, b, n, k) => { const o = []; for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const t = ((i + j / 6) / n) * Math.PI * 2, r = 1 + Math.sin((j / 6) * Math.PI) * (k || 0.14) - 0.04 + (rnd(i, n) - 0.5) * 0.06; o.push([x + Math.cos(t) * a * r, y + Math.sin(t) * b * r]); } return o; };
export const star = (x, y, r, n, inner, turn) => { const o = []; for (let i = 0; i < n * 2; i++) { const t = (turn || 0) + (i / n) * Math.PI, q = i % 2 ? r * (inner || 0.5) : r; o.push([x + Math.cos(t) * q, y + Math.sin(t) * q]); } return o; };
export const path = (p) => { const q = new Path2D(); p.forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b))); q.closePath(); return q; };
export const move = (p, x, y, k, r) => { const C = Math.cos(r || 0) * (k || 1), S = Math.sin(r || 0) * (k || 1); return p.map(([a, b, c]) => [x + a * C - b * S, y + a * S + b * C, c]); };

/* the grain of it */
const tooth = store(4e6);
export function grain() {
  return tooth.get("tooth", () => { const n = 256, c = document.createElement("canvas"), t = document.createElement("canvas"); c.width = c.height = t.width = t.height = n; const x = c.getContext("2d"), im = x.createImageData(n, n); let s = 41;
  for (let i = 0; i < n * n; i++) { s = (s * 16807) % 2147483647; const v = 70 + (s % 116); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0);
  const y = t.getContext("2d"); y.drawImage(c, 0, 0); y.globalAlpha = 0.5; y.drawImage(c, 0, 0, 96, 256, 0, 0, n, n); y.drawImage(c, 0, 0, 40, 40, 0, 0, n, n); y.globalAlpha = 0.35; y.lineWidth = 0.7; for (let i = 0; i < 90; i++) { y.strokeStyle = i % 2 ? "#fff" : "#333"; const a = rnd(i, 1) * n, b = rnd(i, 2) * n, q = rnd(i, 3) * 6; y.beginPath(); y.moveTo(a, b); y.quadraticCurveTo(a + Math.cos(q) * 8, b + Math.sin(q) * 8, a + Math.cos(q + 0.5) * 15, b + Math.sin(q + 0.5) * 15); y.stroke(); }
  return { c: t }; }).c;
}
const deviceScale = (g) => { const m = g.getTransform ? g.getTransform() : null; return m ? Math.hypot(m.a, m.b) || 1 : 1; };

/* scissors for one drawing. size: how tall the whole thing is, in the units g is using now; everything about
   the paper (how far the shadow falls, how wide the cut edge is) follows from it.
     cut(points, color, { flat: no shadow, plain: no grain, hold: how far off the sheet below, a: see-through })
   o.rim: another canvas, behind this one, that is given the pale edge round everything that is not a detail */
export function scissors(g, size, o) {
  const O = o || {}, z = deviceScale(g), real = size * z; let within = 0; const fine = real > 150 && !O.rough; const u = O.unit || 1; let pat = null;
  const px = (p) => (u === 1 ? p : p.map(([a, b]) => [a * u, b * u])); const flip = (() => { const m = g.getTransform ? g.getTransform() : { a: 1 }; return m.a < 0 ? -1 : 1; })();
  const cut = (pts, col, e) => {
    const E = e || {}, q = path(px(pts)); const h = (E.hold || 1) * (O.hold || 1); if (O.rim && !within && !E.flat && !(E.a < 0.7)) { const r = O.rim; r.globalAlpha = g.globalAlpha; r.fill(q); r.stroke(q); } g.save(); if (E.a !== undefined) g.globalAlpha *= E.a;
    if (!E.flat) { if (fine) { g.shadowColor = "rgba(18,8,28,.5)"; g.shadowBlur = Math.min(26, real * 0.02 * h); g.shadowOffsetX = Math.min(9, real * 0.0058 * h); g.shadowOffsetY = Math.min(11, real * 0.0078 * h); } else { g.save(); g.fillStyle = "rgba(18,8,28,.36)"; g.translate(flip * size * 0.0085 * h, size * 0.0115 * h); g.fill(q); g.restore(); } }
    g.fillStyle = col; g.fill(q); g.shadowColor = "transparent";
    if (!E.plain) { g.clip(q); if (fine) { if (!pat) { pat = g.createPattern(grain(), "repeat"); if (pat.setTransform) pat.setTransform(new DOMMatrix().scale(1 / z)); } g.globalCompositeOperation = "soft-light"; const a = g.globalAlpha; g.globalAlpha = a * 0.6; g.fillStyle = pat; g.fill(q); g.globalAlpha = a; g.globalCompositeOperation = "source-over"; }
      g.strokeStyle = col[0] === "#" ? lt(col, 0.5) : "rgba(255,240,215,.5)"; g.globalAlpha *= (O.edge || 1) * (fine ? 0.6 : 0.34); g.lineWidth = Math.max(0.9 / z, size * 0.0042); g.lineJoin = "round"; g.stroke(q); }
    g.restore();
  };
  /* something laid inside a shape and trimmed to it */
  const inside = (pts, fn) => { within++; g.save(); g.clip(path(px(pts))); fn(); g.restore(); within--; };
  return { cut, inside, fine, px, g, u, strip: (p, w, col, e) => cut(limb(p, Array.isArray(w) ? w : [w, w]), col, { flat: 1, ...(e || {}) }) };
}

/* sheets to cut things out on before they are put down, kept and used again */
const drawer = {};
export function sheetOf(name, w, h) { const c = drawer[name] || (drawer[name] = document.createElement("canvas")); if (c.width < w + 4 || c.height < h + 4) { c.width = Math.max(c.width, w + 4); c.height = Math.max(c.height, h + 4); } const x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, w + 4, h + 4); /* a little over, or the edge of the last thing shows */ return { c, x }; }
/* a canvas that draws pale edges, w wide */
export function rimOn(x, w) { x.fillStyle = x.strokeStyle = "#fbf1dc"; x.lineJoin = "round"; x.lineWidth = w * 2; return x; }
/* grain over everything already on the sheet, and the colors a little less loud for it */
export function toothOver(x, w, h, a) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-atop"; x.globalAlpha = a; x.fillStyle = x.createPattern(grain(), "repeat"); x.fillRect(0, 0, w, h); x.restore(); }

/* pictures of a movement, each drawn when somebody first looks at it */
export function lazy(n, make) { const l = []; l.length = n; const have = new Array(n); for (let i = 0; i < n; i++) Object.defineProperty(l, i, { enumerable: true, get: () => have[i] || (have[i] = make(i)) }); return l; }
