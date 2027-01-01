/* How somebody with a Gate open moves on the field, and what they leave behind: pictures of themselves in the air, dust, broken ground, and from the sixth on only a line. ui/boardCanvas.js calls it.
     const G = gateMoves({ x, scr, size, still, flat })     x: the canvas, scr(x, y, height): where a tile is on it, size(): how large a step is, still(): nothing may move
     G.pace(u)            how many times faster they are on their feet       G.ease(u, p)    how far they have come, 0 to 1
     G.begin(u, q, T)     they set off. q is what the field keeps about them     G.step(u, q, T)   every time the field is painted
     G.under(u, q, T)     what lies on the ground below them      G.ghosts(u, q, T, draw)   draw(x, y, height, strength, color) for every picture that is left in the air
     G.above(T)           what flies around afterward: rings, dust, stones          G.seen(u, q)   how much of them can be seen just now */
import { gateOf } from "../combat/gates.js";
import { GLOW } from "./gateLook.js";
import { cloud, path } from "./paper.js";

const rnd = (i, k) => { const n = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return n - Math.floor(n); }, out = (p) => 1 - (1 - p) ** 3;
export function gateMoves({ x, scr, size, still, flat }) {
  const L = [], add = (k, q, g, T, o) => { if (still()) return; L.push({ k, x: q.x, y: q.y, z: q.z, g, t: T, s: L.length * 7 + Math.floor(T * 10) % 90, ...(o || {}) }); if (L.length > 40) L.shift(); };
  const squash = () => (flat() ? 1 : 0.5), ring = (a, b, r, w, c, al) => { if (r <= 0 || al <= 0) return; x.globalAlpha = al; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.ellipse(a, b, r, r * squash(), 0, 0, 7); x.stroke(); };
  /* the ground is broken where somebody has opened the fourth or a higher one, for as long as they stand there */
  function cracks(a, b, r, n, col, hot, sd) { x.lineCap = "round"; for (let i = 0; i < n; i++) { const A = (i / n) * 6.283 + rnd(i, sd) * 0.5, R = r * (0.5 + rnd(i, sd + 1) * 0.6), p = []; for (let j = 0; j <= 4; j++) { const q = A + (rnd(i * 5 + j, sd + 2) - 0.5) * 0.5 * (j ? 1 : 0), d = (R * j) / 4; p.push([a + Math.cos(q) * d, b + Math.sin(q) * d * squash()]); } const line = (w, c, al) => { x.strokeStyle = c; x.globalAlpha = al; for (let j = 0; j < 4; j++) { x.lineWidth = Math.max(0.5, w * (1 - j / 4.6)); x.beginPath(); x.moveTo(...p[j]); x.lineTo(...p[j + 1]); x.stroke(); } }; if (hot > 0) line(r * 0.16, col, hot * 0.8); line(r * 0.075, "#1b1018", 0.78); } }
  return {
    pace: (u) => 1 + gateOf(u) * 0.3, ease: (u, p) => (gateOf(u) > 2 ? out(p) : p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2),
    begin(u, q, T) { const g = gateOf(u); q.trail = []; if (g > 1) add("dust", q, g, T, { to: [u.x - q.x, u.y - q.y] }); q.went = g > 1; },
    step(u, q, T) {
      const g = gateOf(u); if (q.gate === undefined) q.gate = g; else if (q.gate !== g) { if (g > q.gate) { add("open", q, g, T); q.broke = T; q.at0 = [u.x, u.y]; } else if (!g) add("shut", q, q.gate, T); q.gate = g; }
      if (!g || still()) { q.trail = null; return; } if (q.p < 1) { const l = q.trail || (q.trail = []), e = l[l.length - 1]; if (!e || T - e.t > 0.022) l.push({ x: q.x, y: q.y, z: q.z, t: T }); } else if (q.went) { q.went = false; if (g > 2) add("land", q, g, T); }
      if (q.trail) q.trail = q.trail.filter((e) => T - e.t < 0.14 + g * 0.022);
    },
    seen(u, q) { const g = gateOf(u); return g > 5 && q.p < 1 && q.d > 1 ? (q.p < 0.1 || q.p > 0.9 ? 1 : 0.22) : 1; },
    under(u, q, T) {
      const g = gateOf(u); if (!g || !q.at || q.a <= 0) return; const k = size(), [a, , b] = q.at, c = GLOW(g), r = (22 + g * 5) * k, t = still() ? 0 : Math.sin(T * 9) * 0.05; x.save();
      if (g > 3 && q.at0 && q.at0[0] === u.x && q.at0[1] === u.y && q.p >= 1) cracks(a, b + 2 * k, (18 + g * 3.4) * k, 5 + g, c[1], Math.max(0.25, 1 - (T - (q.broke || 0)) * 0.7), Math.round(u.x * 7 + u.y * 13));
      x.translate(a, b); x.scale(1, squash()); const G = x.createRadialGradient(0, 0, r * 0.1, 0, 0, r * (1 + t)); G.addColorStop(0, c[2]); G.addColorStop(0.5, c[1]); G.addColorStop(1, "rgba(0,0,0,0)"); x.globalCompositeOperation = "lighter"; x.globalAlpha = (0.16 + g * 0.045) * q.a; x.fillStyle = G; x.beginPath(); x.arc(0, 0, r * (1 + t), 0, 7); x.fill(); x.restore();
    },
    ghosts(u, q, T, draw) {
      const g = gateOf(u), l = q.trail; if (!g || !l || !l.length || still()) return; const c = GLOW(g), life = 0.14 + g * 0.022, k = size();
      /* from the sixth on nobody sees them move: only a line from where they were to where they are */
      if (g > 5 && l.length > 1) { const A = scr(l[0].x, l[0].y, l[0].z), B = q.at, dx = B[0] - A[0], dy = B[1] - A[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n; x.save(); x.globalCompositeOperation = "lighter"; [[22, c[1], 0.34], [13, c[2], 0.55], [5, "#ffffff", 0.8]].forEach(([w, col, al]) => { x.globalAlpha = al; x.fillStyle = col; const h = 26 * k, W = w * k; x.beginPath(); x.moveTo(A[0], A[1] - h); x.quadraticCurveTo(A[0] + dx * 0.6 + nx * W, A[1] - h + dy * 0.6 + ny * W, B[0] + nx * W * 0.7, B[1] - h + ny * W * 0.7); x.lineTo(B[0] - nx * W * 0.7, B[1] - h - ny * W * 0.7); x.quadraticCurveTo(A[0] + dx * 0.6 - nx * W, A[1] - h + dy * 0.6 - ny * W, A[0], A[1] - h); x.fill(); }); x.restore(); }
      const every = Math.max(1, Math.round(l.length / (2 + Math.min(4, g)))); l.forEach((e, i) => { if (i % every) return; const s = 1 - (T - e.t) / life; if (s > 0) draw(e.x, e.y, e.z, s * (g > 2 ? 0.62 : 0.36), c[1]); });
    },
    above(T) {
      const k = size(); for (let i = L.length - 1; i >= 0; i--) { const e = L[i], run = e.k === "open" ? 0.9 + e.g * 0.05 : e.k === "shut" ? 0.8 : 0.5, p = (T - e.t) / run; if (p < 0) continue; if (p >= 1) { L.splice(i, 1); continue; } const [a, b] = scr(e.x, e.y, e.z), c = GLOW(e.g), q = out(p); x.save();
        const puffs = (n, far, r, c0, dir) => { for (let j = 0; j < n; j++) { const A = dir === undefined ? (j / n) * 6.283 + rnd(j, e.s) * 0.7 : dir + (rnd(j, e.s) - 0.5) * 2, d = far * (0.12 + q * 0.88) * (0.25 + rnd(j, e.s + 1) * 0.85) * k, R = r * (0.5 + q * 0.9) * (0.6 + rnd(j, e.s + 2) * 0.7) * k; x.globalAlpha = (1 - p) * 0.85; x.fillStyle = j % 2 ? c0 : "#efe3cb"; x.fill(path(cloud(a + Math.cos(A) * d, b + Math.sin(A) * d * squash() - q * 5 * k, R, R * 0.78, 6, 0.2))); } };
        if (e.k === "dust") { const [A, B] = scr(e.x + e.to[0], e.y + e.to[1], e.z); puffs(7 + e.g, 34 + e.g * 4, 5.2, "#cdb894", Math.atan2((b - B) / squash(), a - A)); }
        else if (e.k === "land") { puffs(5 + e.g, 20 + e.g * 3, 4.4, "#cdb894"); ring(a, b, (10 + (20 + e.g * 4) * q) * k, (3.4 * (1 - p) + 0.4) * k, c[2], (1 - p) * 0.9); }
        else if (e.k === "shut") { puffs(9, 26, 7, "#d9dde0"); }
        else { /* a Gate opens: light that goes up, rings that go out, and the stones of the ground with them */
          const up = (70 + e.g * 13) * k * out(Math.min(1, p * 2.2)), w = (15 + e.g * 2.4) * k * (1 - p); x.globalCompositeOperation = "lighter"; const G = x.createLinearGradient(0, b, 0, b - up); G.addColorStop(0, c[2]); G.addColorStop(0.55, c[1]); G.addColorStop(1, "rgba(0,0,0,0)"); x.globalAlpha = (1 - p) * 0.72; x.fillStyle = G; x.beginPath(); x.moveTo(a - w, b); x.quadraticCurveTo(a - w * 0.5, b - up * 0.5, a - w * 0.9, b - up); x.lineTo(a + w * 0.9, b - up); x.quadraticCurveTo(a + w * 0.5, b - up * 0.5, a + w, b); x.fill(); x.globalCompositeOperation = "source-over";
          [0, 0.16, 0.32].slice(0, e.g > 5 ? 3 : e.g > 2 ? 2 : 1).forEach((d, j) => { const v = out(Math.max(0, Math.min(1, (p - d) / (1 - d)))); ring(a, b, (8 + (34 + e.g * 11) * v) * k, (5 * (1 - v) + 0.5) * k, j % 2 ? "#ffffff" : c[1], (1 - v) * 0.95); });
          puffs(6 + e.g, 24 + e.g * 6, 5.4, "#cdb894"); for (let j = 0; j < 4 + e.g * 2; j++) { const A = rnd(j, e.s) * 6.283, d = (10 + (16 + e.g * 5) * rnd(j, e.s + 1)) * k * (0.5 + q * 0.7), h = Math.sin(Math.min(1, p * 1.15) * Math.PI) * (16 + e.g * 6) * (0.4 + rnd(j, e.s + 2)) * k, z = (1.4 + rnd(j, e.s + 3) * 2.4) * k, X = a + Math.cos(A) * d, Y = b + Math.sin(A) * d * squash() - h; x.globalAlpha = Math.min(1, (1 - p) * 3); x.save(); x.translate(X, Y); x.rotate(p * 7 + j); x.fillStyle = "#5c4c44"; x.beginPath(); x.moveTo(-z, -z * 0.3); x.lineTo(-z * 0.1, -z); x.lineTo(z, -z * 0.4); x.lineTo(z * 0.6, z * 0.7); x.lineTo(-z * 0.5, z * 0.8); x.fill(); x.fillStyle = "#a3917c"; x.beginPath(); x.moveTo(-z, -z * 0.3); x.lineTo(-z * 0.1, -z); x.lineTo(z, -z * 0.4); x.lineTo(0, 0); x.fill(); x.restore(); } }
        x.restore(); }
      x.globalAlpha = 1;
    },
  };
}
