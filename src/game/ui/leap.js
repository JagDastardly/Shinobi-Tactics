/* How a chase ends (ui/chase.js): it does not go round and round. After one round they both leave the ground, everything becomes slow, and the picture stands still while the player decides.
     leap(g, w, h, o, K, s, dark, light)   s: seconds since the last step
     LEAP = { at: when it begins, still: how long it takes until nothing moves anymore }
   What one should see in it: how near they are, and that nobody can say how it ends. So a hand is a hand's width away from a shoulder, and it stays there */
import { flying, weaponOf } from "./weapons.js";
import { cl, edge, out, scene, white } from "./aura.js";
import { sprites } from "./chase.js";
import { KINDS, below } from "./rush.js";
import { dk, lt, mix, rnd } from "./paper.js";

export const LEAP = { at: 6.5, still: 2.1 };
/* where they are in the end, how large, and which picture of the bound it is. [x, y, turned] */
const VIEW = {
  split: [{ size: 0.66, a: [0.33, 0.83, -0.12], b: [0.63, 0.74, 0.04], sun: [0.52, 0.47, 0.4] }, { size: 0.58, a: [0.36, 0.94, -0.24], b: [0.64, 0.72, -0.1], sun: [0.6, 0.4, 0.46], tilt: 0.04 }, { size: 0.72, a: [0.3, 0.76, 0.1], b: [0.62, 0.88, 0.16], sun: [0.42, 0.42, 0.36], tilt: -0.06 }],
  ground: [{ size: 0.74, a: [0.3, 0.95, -0.16], b: [0.63, 0.8, 0.02], sun: [0.66, 0.42, 0.34], tilt: -0.05 }, { size: 0.64, a: [0.34, 0.8, -0.05], b: [0.64, 0.84, 0.12], sun: [0.5, 0.5, 0.42] }],
  grass: [{ size: 0.84, a: [0.29, 0.98, -0.1], b: [0.66, 0.92, 0.05], sun: [0.47, 0.44, 0.42] }, { size: 0.78, a: [0.27, 0.84, 0.08], b: [0.64, 0.98, 0.14], sun: [0.56, 0.42, 0.4], tilt: -0.05 }],
  alone: [{ size: 0.8, a: [0.52, 0.9, -0.08], sun: [0.55, 0.46, 0.42] }, { size: 0.7, a: [0.46, 0.8, 0.06], sun: [0.5, 0.42, 0.46], tilt: -0.05 }],
};
const AIR = [4, 13];
export function leap(g, w, h, o, K, s, dark, light) {
  if (s >= LEAP.still && K.last && K.last.width === g.canvas.width) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(K.last, 0, 0); g.restore(); return; }
  const VS = o.who[1] ? VIEW[o.cut] || VIEW.ground : VIEW.alone, V = VS[(o.seed || 0) % VS.length], night = !!o.night, A = o.who[0], B = o.who[1], size = h * V.size, spr = (k, q) => K[k] || (K[k] = (() => { const v = weaponOf(q.L), far = k === "la" && B; return sprites(K.bare ? q.L : v.L, size, "bound", (q.moods || [q.mood])[0], { ...(far ? { reach: 1 } : {}), ...(K.bare ? {} : { hold: far ? [null, { k: v.k }] : [{ k: v.k }] }) }); })()), u = out(cl((s - 0.09) / 1.5)), back = 1 - u, fr = s < 0.09 ? (s < 0.045 ? 1 : 2) : 0, sx = V.sun[0] * w, sy = V.sun[1] * h, r = V.sun[2] * h;
  const both = (paint) => { [["lb", B, V.b, 0, 1], ["la", A, V.a, 1, 1.5]].forEach(([k, q, at, i, far]) => { if (!q || !at) return; const [x, y, a] = at; const S = spr(k, q), I = S.l[AIR[i]]; g.save(); g.translate(w * (x - back * 0.1 * far), h * (y + back * back * 0.1)); g.rotate(a - back * 0.05); paint(I, -S.w * 0.54, -S.h * 0.93, S.w, S.h, i); g.restore(); }); };
  const shape = (c) => (I, x, y, W, H) => { const n = document.createElement("canvas"); n.width = I.width; n.height = I.height; const q = n.getContext("2d"); q.drawImage(I, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = c; q.fillRect(0, 0, n.width, n.height); g.drawImage(n, x, y, W, H); };
  g.save();
  if (fr) { /* two pictures without color: the last step */ g.fillStyle = fr === 1 ? "#0a0610" : "#fffdf4"; g.fillRect(0, 0, w, h); g.fillStyle = fr === 1 ? "#fffdf4" : "#0a0610"; for (let i = 0; i < 30; i++) { const a = rnd(i, 3) * 6.283, d = 0.006 + rnd(i, 5) * 0.02; g.beginPath(); g.moveTo(sx + Math.cos(a) * h * 0.36, sy + Math.sin(a) * h * 0.36); g.lineTo(sx + Math.cos(a - d) * w, sy + Math.sin(a - d) * w); g.lineTo(sx + Math.cos(a + d) * w, sy + Math.sin(a + d) * w); g.fill(); } both(shape(fr === 1 ? "#fffdf4" : "#0a0610")); g.restore(); return; }
  const z = 1.12 - u * 0.07; g.translate(w / 2, h / 2); g.rotate(V.tilt || 0); g.scale(z * (V.tilt ? 1.14 : 1), z * (V.tilt ? 1.14 : 1)); g.translate(-w / 2, -h / 2); scene(g, w, h, o, night ? "#070a18" : dk(dark, 0.3), 0.5, 1.5, 0.5, 0.9);
  { const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, night ? "#0c1230" : dk(dark, 0.45)); G.addColorStop(0.75, night ? "#2a3a6a" : mix("#d8643a", light, 0.25)); G.addColorStop(1, dk(dark, 0.6)); g.globalAlpha = 0.66; g.fillStyle = G; g.fillRect(-w, -h, w * 3, h * 3); g.globalAlpha = 1; }
  /* the sun, or the moon, right behind the space between them */ const S = night ? "#e8eefc" : "#ffe2a8", G2 = g.createRadialGradient(sx, sy, r * 0.8, sx, sy, r * 2.3); G2.addColorStop(0, S); G2.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = 0.5; g.fillStyle = G2; g.fillRect(-w, -h, w * 3, h * 3); g.globalAlpha = 1; g.fillStyle = S; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill(); g.globalAlpha = 0.5; g.fillStyle = "#ffffff"; g.beginPath(); g.arc(sx, sy, r * 0.93, 0, 7); g.fill(); g.globalAlpha = 1;
  /* the ground is far below them */ below(g, w, h, o, K, u, sx, S);
  /* what is left of the speed */ for (let i = 0; i < 16; i++) { const y = h * (0.12 + rnd(i, 3) * 0.76), l = w * (0.1 + rnd(i, 5) * 0.3) * (0.35 + back); g.globalAlpha = 0.1 + rnd(i, 7) * 0.22; g.fillStyle = "#fffaf0"; g.fillRect(w * rnd(i, 9) - u * w * 0.03, y, l, h * 0.0035); } g.globalAlpha = 1;
  const rim = K.rim || (K.rim = {}), dim = K.dim || (K.dim = {}); both((I, x, y, W, H, i) => { const make = (c) => { const n = document.createElement("canvas"); n.width = I.width; n.height = I.height; const q = n.getContext("2d"); q.drawImage(I, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = c; q.fillRect(0, 0, n.width, n.height); return n; }; const R = rim[i] || (rim[i] = make(night ? "#dfe8ff" : "#ffdf9a")), D = dim[i] || (dim[i] = make("#140a14")); g.drawImage(R, x + 3, y - 3, W, H); g.drawImage(I, x, y, W, H); g.globalAlpha = 0.34; g.drawImage(D, x, y, W, H); g.globalAlpha = 1; });
  /* one blade is still in the air, and it stands still with them */ if (B && !K.bare) { const x = w * ((V.a[0] + V.b[0]) / 2 + 0.02 - back * 0.12), y = h * ((V.a[1] + V.b[1]) / 2) - size * 0.86; flying(g, "kunai", x, y, size * 1.05, -0.1 - back * 5, { blur: [w * 0.1 * back, 0], c: S }); }
  const L = o.land || ["#17361f", "#22502b", "#0e2616"]; const fly = KINDS[o.rush].air; for (let i = 0; i < 22; i++) { const x = w * (rnd(i, 3) + (1 - u) * 0.06 * rnd(i, 4)), y = h * (rnd(i, 5) * 0.94 + u * 0.03), q = h * (0.008 + rnd(i, 7) * 0.02); g.save(); g.translate(x, y); g.rotate(i + u * 0.6); g.fillStyle = fly === "leaf" ? (i % 4 ? L[i % L.length] : lt(L[1], 0.35)) : fly === "sand" ? o.dust || "#f3dfb2" : "#f2f7fb"; if (fly !== "leaf") g.scale(0.55, 0.8); g.beginPath(); g.moveTo(-q, 0); g.quadraticCurveTo(0, -q * 0.8, q, 0); g.quadraticCurveTo(0, q * 0.5, -q, 0); g.fill(); g.restore(); }
  g.restore(); edge(g, w, h, 0.55); white(g, w, h, 0.45 - (s - 0.09) / 0.3, S);
  if (s >= LEAP.still) { const c = document.createElement("canvas"); c.width = g.canvas.width; c.height = g.canvas.height; c.getContext("2d").drawImage(g.canvas, 0, 0); K.last = c; }
}
