/* The camera in the large moments of the story. A picture stands still; these do not, because something is about to happen in them.
     drawShot(g, w, h, o, keep)   o: { cut, who: [{ L, moods }], back, tint: [dark, light], color, t, still }
   cut:  "burst"   somebody lets out everything they have. First the face with closed eyes, then a flash, then the power around them
         "stand"   from behind, low above the ground: one person, and in front of them a whole army
         "blows"   two people fight with their hands and feet (ui/blows.js)
         "hunters" the hunter-nin of a village arrive (ui/hunterShots.js)
   The runs are in ui/chase.js, which also has the strip with somebody's eyes. All of them are drawn with the people of the game (ui/figures.js), so that everybody is known by their hair and clothes */
import { moonOver } from "./rush.js";
import { gateShot } from "./gateShots.js";
import { lastShot } from "./lastShots.js";
import { beastShot } from "./beastShots.js";
import { cloakShot } from "./cloakShots.js";
import { AURAS, film, ink, put as set, soldier } from "./aura.js";
import { actOf } from "./figureActs.js";
import { cue } from "./cue.js";
import { eyeShot } from "./eyeShots.js";
import { bondShot } from "./bondShots.js";
import { drawBlows } from "./blows.js";
import { drawHunters } from "./hunterShots.js";
import { moveShot, signShot } from "./signature.js";
import { closeUp, sprites, streaks } from "./chase.js";
import { drawLook, heightOf } from "./figures.js";
import { mix, rnd } from "./paper.js";

const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const ease = (q) => 1 - Math.pow(1 - Math.max(0, Math.min(1, q)), 3), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/* somebody in a few poses that follow each other: the clothes and the hair move in the wind */
function stands(L, size, n, f, pose) { const W = size * 1.5, H = size * 1.3, l = []; for (let i = 0; i < n; i++) { const c = canvas(W, H), x = c.getContext("2d"), q = (i / n) * Math.PI * 2; x.translate(W / 2, H * 0.94); drawLook(x, { ...L, pet: 0, stance: "none" }, size / heightOf(L, 1), f, { t: (i / n) * 3.9, wind: 0.16 + Math.sin(q) * 0.14, turn: 0, ...pose(i, q) }); l.push(c); } return { l, w: W, h: H }; }
const put = (g, S, i, x, y) => g.drawImage(S.l[((i % S.l.length) + S.l.length) % S.l.length], x - S.w / 2, y - S.h * 0.94);
function backdrop(g, w, h, o, dim, zoom, cy) { if (o.back) { g.save(); g.translate(w / 2, h * (cy || 0.6)); g.scale(zoom, zoom); g.translate(-w / 2, -h * (cy || 0.6)); g.drawImage(o.back, 0, 0, w, h); moonOver(g, o.back, w, h); g.restore(); } else { g.fillStyle = o.tint[0]; g.fillRect(0, 0, w, h); } if (dim) { g.globalAlpha = dim; g.fillStyle = mix(o.tint[0], "#0a0610", 0.7); g.fillRect(0, 0, w, h); g.globalAlpha = 1; } }
/* tongues of paper that lick upward around somebody */
function tongues(g, x, y, r, tall, t, c, n, seed, a) { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.moveTo(x - r, y); for (let i = 0; i <= n; i++) { const q = i / n, px = x - r + q * r * 2, mid = 1 - Math.pow(Math.abs(q - 0.5) * 2, 1.7), top = tall * mid * (0.72 + 0.28 * Math.sin(t * (7 + rnd(i, seed) * 5) + i * 2.3 + seed)); if (i) { const vx = x - r + ((i - 0.5) / n) * r * 2; g.quadraticCurveTo(vx, y - top * 0.42, px, y - top - (i % 2 ? tall * 0.06 : 0)); } } g.lineTo(x + r, y); g.closePath(); g.fill(); g.globalAlpha = 1; }
/* light that comes from behind somebody */
function rays(g, x, y, R, t, c, n, a) { g.save(); g.translate(x, y); g.rotate(t * 0.05); g.fillStyle = c; for (let i = 0; i < n; i++) { const q = (i / n) * Math.PI * 2, d = 0.02 + rnd(i, 3) * 0.07; g.globalAlpha = a * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7)); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(q - d) * R, Math.sin(q - d) * R); g.lineTo(Math.cos(q + d) * R, Math.sin(q + d) * R); g.closePath(); g.fill(); } g.restore(); g.globalAlpha = 1; }
/* stones and splinters that lift off the ground */
function lifted(g, w, h, t, c, lit, n) { for (let i = 0; i < n; i++) { const v = 0.12 + rnd(i, 3) * 0.3, q = (t * v + rnd(i, 5)) % 1, x = w * (0.08 + rnd(i, 7) * 0.84) + Math.sin(t * 1.4 + i) * w * 0.01, y = h * (0.95 - q * 1.05), s = h * (0.006 + rnd(i, 9) * 0.022) * (1 - q * 0.4); g.save(); g.translate(x, y); g.rotate(t * (rnd(i, 11) - 0.5) * 3 + i); g.globalAlpha = cl(q * 8) * cl((1 - q) * 4); g.fillStyle = i % 3 ? c : lit; g.beginPath(); g.moveTo(-s, -s * 0.5); g.lineTo(s * 0.4, -s * 0.8); g.lineTo(s, s * 0.3); g.lineTo(-s * 0.3, s * 0.7); g.closePath(); g.fill(); g.restore(); } g.globalAlpha = 1; }
const vignette = (g, w, h, a) => { const v = g.createRadialGradient(w / 2, h * 0.52, h * 0.4, w / 2, h * 0.52, w * 0.64); v.addColorStop(0, "rgba(8,5,12,0)"); v.addColorStop(1, "rgba(8,5,12," + (a || 0.55) + ")"); g.fillStyle = v; g.fillRect(0, 0, w, h); };
const flash = (g, w, h, q, c) => { if (q <= 0) return; g.globalAlpha = cl(q); g.fillStyle = c || "#fffdf4"; g.fillRect(0, 0, w, h); g.globalAlpha = 1; };

const OPEN = 1.5; /* so long the eyes are closed before it begins */
const FAR = 3.9; /* and from then on one sees it from where the others are */
function burstFar(g, w, h, o, K, t) {
  const s = t - FAR, c = o.color || "#ffb54a", lit = mix(c, "#ffffff", 0.62), deep = mix(c, "#1a0a20", 0.55), x = w * 0.56, y = h * 0.8, me = o.who[0], sk = h * 0.36, push = cl(s / 6), S = K.fa || (K.fa = film(me.L, sk, 6, { up: false, right: true }, (i, q) => ({ arms: "fists", wind: 0.5 + Math.sin(q) * 0.3, mood: (me.moods || [])[0] }))), D = K.fd || (K.fd = ink(S, "#1a0c12")), R = K.fr || (K.fr = ink(S, lit)), foes = (o.foes || []).slice(0, 2);
  g.save(); const sh = Math.max(0, 1 - s / 0.8) * 0.02 + 0.004; g.translate((rnd(Math.floor(t * 20), 3) - 0.5) * h * sh, (rnd(Math.floor(t * 20), 5) - 0.5) * h * sh); backdrop(g, w, h, o, 0.5, 1.1 + push * 0.05);
  /* a column of light that goes up into the clouds, and pushes them apart */ for (const [r, col, a] of [[0.36, deep, 0.4], [0.22, c, 0.5], [0.1, lit, 0.75]]) { const q = r * h * (0.55 + 0.45 * ease(s / 0.5)) * (1 + Math.sin(t * 17 + r * 40) * 0.05); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.moveTo(x - q * 0.9, y + h * 0.02); g.quadraticCurveTo(x - q * 0.5, h * 0.4, x - q * 0.7, -h * 0.1); g.lineTo(x + q * 0.7, -h * 0.1); g.quadraticCurveTo(x + q * 0.5, h * 0.4, x + q * 0.9, y + h * 0.02); g.fill(); } g.globalAlpha = 1;
  const G = g.createRadialGradient(x, y - sk * 0.5, 0, x, y - sk * 0.5, w * 0.6); G.addColorStop(0, c); G.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = 0.5; g.fillStyle = G; g.fillRect(0, 0, w, h); g.globalAlpha = 1; for (let i = 0; i < 4; i++) { const q = (s * 0.6 + i / 4) % 1; g.globalAlpha = (1 - q) * 0.6; g.strokeStyle = lit; g.lineWidth = h * 0.016 * (1 - q) + 1; g.beginPath(); g.ellipse(x, y, w * 0.62 * q, h * 0.16 * q, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
  set(g, R, t * 11, x - h * 0.004, y - h * 0.02 - 2, 1.02); set(g, S, t * 11, x, y - h * 0.02); g.globalAlpha = 0.5; set(g, D, t * 11, x, y - h * 0.02); g.globalAlpha = 1; lifted(g, w, h, s + 1, mix(o.tint[0], "#2a1c20", 0.5), lit, 40);
  /* whoever is against them has to hold on */ foes.forEach((L, i) => { const F = K["ff" + i] || (K["ff" + i] = ink(film(L, h * 1.0, 4, { up: true, right: i === 0 }, (n, q) => ({ ...actOf(i ? "cover" : "brace"), wind: 0.42 + Math.sin(q * 2) * 0.3 })), "#0c0810")), E = K["fe" + i] || (K["fe" + i] = ink(F, mix(c, "#ffffff", 0.3))), fx = i ? w * 0.93 : w * 0.14 - Math.min(1, s) * h * 0.03, fy = h * 1.3; set(g, E, t * 12, fx + (i ? -1 : 1) * h * 0.011, fy - 2); set(g, F, t * 12, fx, fy); });
  g.save(); g.translate(x, y); for (let i = 0; i < 46; i++) { const a = rnd(i, 3) * 6.283, q = (s * (0.7 + rnd(i, 5)) + rnd(i, 7)) % 1, d = h * (0.2 + q * 1.5); g.globalAlpha = (1 - q) * 0.8; g.strokeStyle = i % 3 ? "#fff8ec" : lit; g.lineWidth = 1 + rnd(i, 9) * 2; g.beginPath(); g.moveTo(Math.cos(a) * d * 1.3, Math.sin(a) * d * 0.62 - h * 0.12); g.lineTo(Math.cos(a) * d * 1.52, Math.sin(a) * d * 0.72 - h * 0.12); g.stroke(); } g.restore(); g.globalAlpha = 1; g.restore(); vignette(g, w, h, 0.6); flash(g, w, h, 0.7 - s / 0.25, lit);
}
function burst(g, w, h, o, K, t) {
  if (!o.still && t > FAR) { burstFar(g, w, h, o, K, t); return; }
  const me = o.who[0], c = o.color || "#ffb54a", lit = mix(c, "#ffffff", 0.62), deep = mix(c, "#1a0a20", 0.55), x = w / 2, y = h * 1.1, s = t - OPEN, on = s > 0 ? ease(s / 0.5) : 0, size = h * 1.04;
  const S = K.st || (K.st = stands(me.L, size, 8, { up: false, right: true }, (i, q) => ({ arms: "fists", mood: (me.moods || [])[0], wind: -0.12 + Math.sin(q) * 0.16 }))), fr = Math.floor(o.still ? 0 : t * 11), jolt = o.still ? 0 : Math.max(0, 1 - s / 1.2) * (s > 0 ? 1 : 0) + (s > 0 ? 0.12 : 0), jx = (rnd(fr, 3) - 0.5) * h * 0.05 * jolt, jy = (rnd(fr, 5) - 0.5) * h * 0.04 * jolt;
  g.save(); g.translate(jx, jy); backdrop(g, w, h, o, 0.34 + on * 0.24, 1.06 + on * 0.05 + (o.still ? 0 : Math.sin(t * 0.4) * 0.008));
  if (on) { rays(g, x, h * 0.55, w * 0.75, t, lit, 22, 0.17 * on); const gl = g.createRadialGradient(x, h * 0.55, 0, x, h * 0.55, h * 1.0 * on); gl.addColorStop(0, mix(c, "#ffffff", 0.35)); gl.addColorStop(0.35, c); gl.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = 0.5; g.fillStyle = gl; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    /* a ring that runs outward over the ground */ for (let i = 0; i < 3; i++) { const q = ((s * 0.55 + i / 3) % 1); g.globalAlpha = (1 - q) * 0.5; g.strokeStyle = lit; g.lineWidth = h * 0.014 * (1 - q) + 1; g.beginPath(); g.ellipse(x, h * 0.94, w * 0.62 * q, h * 0.1 * q, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
    tongues(g, x, y + h * 0.03, h * 0.86 * on, h * 1.3 * on, t, deep, 13, 1, 0.5); tongues(g, x, y + h * 0.02, h * 0.62 * on, h * 1.22 * on, t * 1.1, c, 11, 5, 0.62); tongues(g, x, y + h * 0.01, h * 0.42 * on, h * 1.1 * on, t * 1.2, lit, 9, 9, 0.5); }
  g.fillStyle = "rgba(14,8,18,.42)"; g.beginPath(); g.ellipse(x, y + h * 0.008, size * 0.26, size * 0.03, 0, 0, 7); g.fill(); put(g, S, fr, x, y - (on ? Math.min(1, s / 3) * h * 0.02 : 0));
  if (on) { tongues(g, x, y + h * 0.05, h * 0.8, h * 0.34, t * 1.3, c, 15, 13, 0.5); tongues(g, x, y + h * 0.05, h * 0.62, h * 0.24, t * 1.5, lit, 13, 17, 0.5); lifted(g, w, h, s, mix(o.tint[0], "#2a1c20", 0.5), lit, 34); }
  g.restore(); vignette(g, w, h, 0.62);
  if (!o.still) { if (s < 0) closeUp(g, w, h, { ...o, who: [{ L: me.L, moods: [{ mouth: "firm", shut: 1, knit: 0.5, brow: 0.01 }] }] }, K, t, o.tint[0], o.tint[1], { at: 0, i: 0, stay: OPEN, big: 1, key: "shut" }); else if (s > 2.4 && s < 3.9) closeUp(g, w, h, o, K, t, mix(deep, o.tint[0], 0.4), lit, { at: OPEN + 2.4, i: 0, stay: 1.5, key: "open" }); flash(g, w, h, s > 0 ? 1 - s / 0.34 : 0, lit); }
}

/* one row of the others, far away: only their outlines, and here and there a banner or a spear */
function row(g, w, h, y, s, n, seed, c, t, still) { g.fillStyle = c; for (let i = 0; i < n; i++) { const x = ((i + 0.5 + (rnd(i, seed) - 0.5) * 0.7) / n) * w * 1.1 - w * 0.05, k = s * (0.88 + rnd(i, seed + 2) * 0.26), b = still ? 0 : Math.sin(t * 1.3 + i * 1.9 + seed) * s * 0.012; soldier(g, h, i * 5 + seed, x, y + b, k, c, 0); g.fillStyle = c;
  if (i % 4 === seed % 4) g.fillRect(x + k * 0.16, y - k * 1.42, k * 0.026, k * 1.42); if (i % 11 === seed % 11) { const f = still ? 0 : Math.sin(t * 3 + i); g.fillRect(x - k * 0.2, y - k * 2.0, k * 0.03, k * 2.0); g.beginPath(); g.moveTo(x - k * 0.2, y - k * 1.98); g.quadraticCurveTo(x + k * 0.1, y - k * (1.96 + f * 0.06), x + k * 0.36, y - k * (1.9 - f * 0.05)); g.lineTo(x + k * 0.33, y - k * 1.46); g.quadraticCurveTo(x + k * 0.1, y - k * (1.5 + f * 0.05), x - k * 0.2, y - k * 1.46); g.closePath(); g.fill(); } } }
function stand(g, w, h, o, K, t) {
  const [dark, light] = o.tint, me = o.who[0], push = o.still ? 0.5 : cl(t / 7), size = h * (1.0 + push * 0.08), hor = h * 0.5; backdrop(g, w, h, o, 0.16, 1.12 - push * 0.06, 0.4); const S = K.st || (K.st = stands(me.L, h * 1.04, 8, { up: true, right: true }, (i, q) => ({ arms: "hang", wind: 0.2 + Math.sin(q) * 0.16 })));
  const haze = g.createLinearGradient(0, h * 0.3, 0, h * 0.8); haze.addColorStop(0, "rgba(0,0,0,0)"); haze.addColorStop(0.5, mix(light, dark, 0.3)); haze.addColorStop(1, mix(light, dark, 0.55)); g.globalAlpha = 0.62; g.fillStyle = haze; g.fillRect(0, h * 0.3, w, h * 0.7); g.globalAlpha = 1;
  [[0, 0.16, 46, 0.66], [0.035, 0.2, 38, 0.52], [0.085, 0.25, 30, 0.36], [0.16, 0.32, 22, 0.16]].forEach(([d, s, n, m], i) => { row(g, w, h, hor + h * (0.05 + d), h * s * (1 + push * 0.06), n, 3 + i * 5, mix(mix(dark, "#100a14", 0.55), light, m), t, o.still); if (!o.still) { g.globalAlpha = 0.16; g.fillStyle = light; for (let k = 0; k < 5; k++) { const q = (t * 0.05 * (1 + i * 0.4) + rnd(k, i + 4)) % 1.3 - 0.15; g.beginPath(); g.ellipse(q * w, hor + h * (0.06 + d), w * 0.16, h * 0.03, 0, 0, 7); g.fill(); } g.globalAlpha = 1; } });
  const gr = g.createLinearGradient(0, h * 0.7, 0, h); gr.addColorStop(0, mix(o.road || light, dark, 0.45)); gr.addColorStop(1, mix(o.road || light, "#120a12", 0.62)); g.fillStyle = gr; g.beginPath(); g.moveTo(0, h * 0.79); g.quadraticCurveTo(w * 0.5, h * 0.7, w, h * 0.8); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
  g.save(); g.translate(w * 0.5, h * 1.1); g.scale(size / (h * 1.04), size / (h * 1.04)); g.fillStyle = "rgba(10,6,14,.4)"; g.beginPath(); g.ellipse(0, 0, h * 0.24, h * 0.025, 0, 0, 7); g.fill(); put(g, S, Math.floor(o.still ? 0 : t * 9), 0, 0); g.restore();
  if (!o.still) { g.globalAlpha = 0.8; streaks(g, w, h, t, { n: 12, v: 0.34, light, dark, big: 1.4 }); g.globalAlpha = 1; } vignette(g, w, h, 0.5); if (!o.still) { const at = 2.6; if (t > at && t < at + 1.7) closeUp(g, w, h, o, K, t, dark, light, { at, i: 0, stay: 1.7, key: "stand" }); }
}

export const SHOTS = { burst, stand, blows: drawBlows, hunters: drawHunters, ...AURAS, eye: eyeShot, sign: signShot, move: moveShot, bond: bondShot, gate: gateShot, last: lastShot, beast: beastShot, cloak: cloakShot };
export function drawShot(g, w, h, o, keep) { const f = SHOTS[o.cut]; if (!f) return; cue(o, keep); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(g, w, h, o, keep, o.still ? (o.cut === "eye" ? 6.6 : 5) : o.t); g.restore(); }
