/* The launcher's pictures, cut from the same paper as the game: ui/paper.js and ui/figures.js of the game do the cutting.
   Everything is measured on a stage of 1120 by 700. The sky and the hills go on beyond it, for windows of another shape */
import { cloud, dk, limb, lock, lt, oval, rnd, scissors, smooth } from "../../src/game/ui/paper.js";
import { drawFalkor } from "../../src/game/ui/falkor.js";
import { drawLook, heightOf } from "../../src/game/ui/figures.js";

export const STAGE = { w: 1120, h: 700, side: 420, top: 260 };
export const box = (x, y, w, h, t) => { const k = t || 0; return [[x + k, y, 1], [x + w - k * 0.6, y + k * 0.5, 1], [x + w, y + h - k, 1], [x + k * 0.4, y + h, 1]]; };
const glow = (g, X, Y, r, col, a) => { const q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, col + a); q.addColorStop(1, col + "00"); g.fillStyle = q; g.fillRect(X - r, Y - r, r * 2, r * 2); };
/* a canvas of w by h stage units, sharp at this zoom. x0, y0: what its corner is called */
export function sheet(el, w, h, zoom, x0, y0) { el.width = Math.ceil(w * zoom); el.height = Math.ceil(h * zoom); el.style.width = w + "px"; el.style.height = h + "px"; const g = el.getContext("2d"); g.setTransform(zoom, 0, 0, zoom, -(x0 || 0) * zoom, -(y0 || 0) * zoom); return g; }

/* ---------- the sky, by the clock of this computer ---------- */
export const TIMES = {
  morning: { sky: ["#5b6fa8", "#e8a08c", "#fbdcae"], sun: ["#f0a878", "#f9c890", "#fff0c8"], y: 408, cloud: ["#b88aa0", "#efc0b0"], far: "#b06a70", roofs: "#6b4a68", mid: "#4f4468", near: "#3a3352", lit: 5 },
  day: { sky: ["#5a9fc8", "#9fd0dc", "#f2ecc8"], sun: ["#f4cf7c", "#fae2a0", "#fff8dc"], y: 326, cloud: ["#d8e6ea", "#fbfaf0"], far: "#7fa878", roofs: "#8a5648", mid: "#5d8a5c", near: "#3f6b4c", lit: 0 },
  evening: { sky: ["#2a2350", "#8c4668", "#ef9460"], sun: ["#e98a5c", "#f7b56c", "#ffe0a0"], y: 386, cloud: ["#7d5078", "#b06d80"], far: "#a04a5c", roofs: "#57304f", mid: "#3e2444", near: "#2a1a35", lit: 2 },
  night: { sky: ["#12162f", "#262a55", "#4a4378"], moon: 1, y: 300, cloud: ["#2c3160", "#3b4076"], far: "#36355f", roofs: "#262444", mid: "#1f1e3c", near: "#16152c", lit: 2 },
};
export const timeNow = (h) => (h >= 5 && h < 9 ? "morning" : h >= 9 && h < 17 ? "day" : h >= 17 && h < 21 ? "evening" : "night");
const house = (C, x, y, w, up, col, i, lit) => { for (let k = 0; k <= up; k++) { const q = w * (1 - k * 0.16), b = y - k * w * 0.5; C.cut([[x - q * 0.4, b - w * 0.34, 1], [x + q * 0.4, b - w * 0.34, 1], [x + q * 0.4, b + w * 0.4, 1], [x - q * 0.4, b + w * 0.4, 1]], lt(col, 0.08)); if (lit && (i + k) % lit !== 1) [-0.17, 0.1].forEach((d) => C.cut(box(x + d * w, b - w * 0.12, w * 0.13, w * 0.14), "#ffd98a", { flat: 1 })); C.cut(smooth([[x - q * 0.62, b - w * 0.28, 1], [x - q * 0.36, b - w * 0.42], [x, b - w * 0.72, 1], [x + q * 0.36, b - w * 0.42], [x + q * 0.62, b - w * 0.28, 1]]), dk(col, 0.12)); } };
export function scene(g, when) {
  const P = TIMES[when] || TIMES.evening, L = -STAGE.side, R = STAGE.w + STAGE.side, T = -STAGE.top, B = STAGE.h + STAGE.top; const q = g.createLinearGradient(0, T * 0.4, 0, STAGE.h); P.sky.forEach((c, i) => q.addColorStop(i / 2, c)); g.fillStyle = q; g.fillRect(L, T, R - L, B - T);
  const S = scissors(g, 520, { edge: 0.5 }); scissors(g, 520, { edge: 0 }).cut([[L, T], [R, T], [R, B], [L, B]], "rgba(0,0,0,0.01)", { flat: 1 });
  if (P.moon) { for (let i = 0; i < 60; i++) { const x = L + rnd(i, 1) * (R - L), y = T + rnd(i, 2) * (330 - T), r = 1 + rnd(i, 3) * 1.6; S.cut(oval(x, y, r, r), "#ffe9b8", { flat: 1, a: 0.55 + rnd(i, 4) * 0.45 }); } glow(g, 418, 336, 200, "#e8e2ff", "50"); const arc = (cx, r, a, b) => Array.from({ length: 25 }, (_, k) => { const t = a + (k / 24) * (b - a); return [cx + Math.cos(t) * r, 336 + Math.sin(t) * r]; }); S.cut(arc(410, 46, 0.6, Math.PI * 2 - 0.6).concat(arc(429, 32, -0.945, -Math.PI * 2 + 0.945)), "#f4e6bc"); }
  else { glow(g, 400, P.y, 360, P.sun[2], "70"); [118, 98, 78].forEach((r, i) => S.cut(oval(400, P.y, r, r), P.sun[i])); }
  [[70, 34, 40], [476, 104, 38], [800, 40, 50], [1090, 120, 50], [-230, 90, 60], [1330, 40, 64], [240, -120, 62], [900, -130, 54]].forEach(([x, y, r]) => { S.cut(cloud(x, y, r * 1.7, r * 0.5, 9, 0.3), P.cloud[0]); S.cut(cloud(x - r * 0.3, y + r * 0.16, r * 1.1, r * 0.33, 7, 0.3), P.cloud[1], { hold: 0.6 }); });
  const ridge = (p, col) => S.cut(smooth([[L - 30, B + 30, 1], [L - 30, p[0], 1]].concat(p.map((y, i) => [L + ((i + 0.5) / p.length) * (R - L), y]), [[R + 30, p[p.length - 1], 1], [R + 30, B + 30, 1]])), col);
  ridge([420, 440, 402, 438, 414, 448, 424, 440, 410], P.far); for (let i = 0; i < 30; i++) house(S, L + 10 + i * 66 + (rnd(i, 1) - 0.5) * 20, 506 + (rnd(i, 2) - 0.5) * 14, 56 + rnd(i, 3) * 18, i % 5 === 2 ? 2 : i % 3 === 0 ? 1 : 0, P.roofs, i, P.lit);
  ridge([552, 556, 540, 536, 550, 554, 548], P.mid); ridge([636, 642, 630, 636, 632, 640, 636], P.near);
  S.cut(limb([[L, 640], [-10, 650], [280, 662], [560, 656], [840, 663], [1130, 650], [R, 640]], [2, 2, 2, 2, 2, 2, 2]), "#d9b98a", { flat: 1 });
}

/* ---------- things made of paper and wood ---------- */
export function sign(g) {
  const T = scissors(g, 300); [96, 404].forEach((x) => T.cut(limb([[x, -STAGE.top], [x + (x < 200 ? 4 : -4), 160]], [4, 4]), "#d9b98a"));
  T.cut(smooth([[50, 40, 1], [250, 36], [450, 40, 1], [446, 86, 1], [250, 90], [54, 86, 1]]), "#5d3a2c");
}
export function plank(g) { /* the one that says Play: 52 to 450 across, 140 to 276 down */
  const T = scissors(g, 300); T.cut(smooth([[58, 150, 1], [250, 144], [442, 150, 1], [448, 208], [440, 266, 1], [250, 272], [62, 266, 1], [54, 206]]), "#7a4c32"); T.cut(smooth([[70, 160, 1], [250, 155], [430, 160, 1], [435, 208], [429, 256, 1], [250, 261], [72, 256, 1], [66, 206]]), "#b9804e", { hold: 0.5 }); [[96, 172], [404, 172]].forEach(([x, y]) => T.cut(oval(x, y, 6, 6), "#3a2428")); [186, 232].forEach((y, i) => T.cut(limb([[90, y], [250, y + (i ? 3 : -3)], [410, y]], [1, 2, 1]), "#a06c40", { flat: 1 }));
}
export function scroll(g) {
  const T = scissors(g, 300); T.cut([[520, 118, 1], [1072, 118, 1], [1066, 598, 1], [526, 598, 1]], "#f1e2bf"); T.cut([[536, 118, 1], [1056, 118, 1], [1051, 598, 1], [541, 598, 1]], "#f7ebcd", { flat: 1 });
  [116, 600].forEach((y) => { T.cut(limb([[500, y], [1092, y]], [22, 22]), "#8a4a34"); [496, 1096].forEach((x) => { T.cut(oval(x, y, 12, 17), "#c4503c"); T.cut(oval(x, y, 5, 8), "#e9a24a", { flat: 1 }); }); });
}
export function slip(g, w, h, col, tilt) { scissors(g, 180).cut(box(5, 4, w, h, tilt), col, { hold: 0.7 }); }
export function lamps(g, n) { /* six on a string, 464 across and 74 down. The first n are lit */
  const T = scissors(g, 200); T.cut(limb([[0, 6], [232, 24], [464, 6]], [2, 2, 2]), "#a98a5a", { flat: 1 }); for (let k = 0; k < 6; k++) { const a = 40 + k * 77, b = 34 + Math.sin(((k + 0.5) / 6) * Math.PI) * 11, on = k < n; if (on) glow(g, a, b, 40, "#ffa040", "70"); T.cut(oval(a, b, 14, 19), on ? "#e2702f" : "#cdb98f"); T.cut(oval(a, b, 7, 12.5), on ? "#ffd98a" : "#dccba4", { flat: 1 }); }
}
/* for an update without a picture of its own */
export function anyPicture(g) {
  const P = scissors(g, 170), q = g.createLinearGradient(0, 0, 0, 160); q.addColorStop(0, "#22335a"); q.addColorStop(1, "#3f6b7a"); g.fillStyle = q; g.fillRect(0, 0, 464, 160); glow(g, 232, 76, 150, "#ffe0a0", "66"); P.cut(oval(232, 76, 54, 54), "#ffe9b8"); P.cut(smooth([[-20, 190, 1], [-20, 126, 1], [100, 116], [232, 128], [370, 114], [490, 126, 1], [490, 190, 1]]), "#23424a");
  [44, 80, 392, 430].forEach((x, i) => { P.cut(limb([[x, 0], [x, 24 + (i % 2) * 18]], [1.2, 1.2]), "#c9b98a", { flat: 1 }); glow(g, x, 36 + (i % 2) * 18, 30, "#ffb050", "66"); P.cut(oval(x, 35 + (i % 2) * 18, 8, 11), "#e2702f"); P.cut(oval(x, 35 + (i % 2) * 18, 4, 7), "#ffd98a", { flat: 1 }); });
}
/* somebody's life, standing: 100 across, 200 down, feet at 188 */
export function person(g, look, tall, right, dead) { g.save(); g.fillStyle = "rgba(24,8,26,.34)"; g.beginPath(); g.ellipse(50, 189, tall * 0.2, tall * 0.026, 0, 0, 7); g.fill(); if (dead) g.globalAlpha = 0.55; g.translate(50, 188); drawLook(g, look, tall / heightOf(look, 1), { up: false, right }, {}); g.restore(); }

/* ---------- Falkor ----------
   He is drawn by the game (src/game/ui/falkor.js). A sheet of 200 by 200 with the feet at 100, 150. st: sleep, stand, blink, letter, fly, flap, rain.
   Here he is old and wise. He brings the updates, and for that he sits on a cloud */
export function falkor(g, st) {
  const x = 100, y = 150, s = 88, up = st === "fly" || st === "flap", C = scissors(g, s * 1.7), SKY = ["#6f8fb4", "#86a5c6", "#9db8d2"];
  const puffs = (l) => l.forEach(([a, b, w, h, c]) => C.cut(cloud(x + a, y + b + (st === "flap" ? 3 : 0), w, h, 9, 0.3), c));
  if (up) { puffs([[-4, 14, 76, 18, SKY[0]], [26, 10, 46, 17, SKY[1]], [-36, 9, 38, 15, SKY[1]]]); [[-94, -4, 22], [-106, 10, 30], [-92, 22, 18]].forEach(([a, b, w], i) => C.cut(limb([[x + a - (st === "flap" ? 4 : 0), y + b], [x + a + w, y + b]], [1, 3.6]), i === 1 ? SKY[2] : SKY[1], { flat: 1 })); }
  else { C.cut(smooth([[x - 62, y + 3, 1], [x - 66, y - 7], [x - 40, y - 14], [x + 40, y - 14], [x + 66, y - 7], [x + 62, y + 3, 1]]), "#a83a34"); C.cut(limb([[x - 63, y - 4], [x + 63, y - 4]], [2, 2.4, 2]), "#e9b94a", { flat: 1 }); } /* a red cushion */
  g.save(); g.translate(x - 4, y + (up ? 4 : -8)); drawFalkor(g, s, { stage: 2, t: st === "flap" ? 0.21 : 0.001, blink: st === "sleep" || st === "blink", ground: up ? SKY[2] : "#c4503c" }); g.restore();
  if (up) puffs([[-24, 14, 42, 11, SKY[2]], [32, 16, 36, 10, SKY[1]]]);
  if (st === "letter") { C.cut(box(x + 26, y - 40, 52, 36, -3), "#c4503c"); C.cut([[x + 24, y - 40, 1], [x + 52, y - 17, 1], [x + 79, y - 41, 1]], "#a83a34", { hold: 0.4 }); C.cut(oval(x + 52, y - 19, 7.5, 7.5), "#f0b83c"); C.cut(oval(x + 52, y - 19, 3.6, 3.6), "#c98a1e", { flat: 1 }); }
  if (st === "rain") { C.cut(limb([[x + 60, y - 2], [x + 52, y - 124]], [4, 4]), "#4a3428"); C.cut(smooth([[x - 66, y - 112, 1], [x - 42, y - 140], [x + 10, y - 150], [x + 66, y - 142], [x + 100, y - 114, 1], [x + 74, y - 120], [x + 47, y - 112, 1], [x + 18, y - 120], [x - 9, y - 110, 1], [x - 37, y - 117]]), "#2f5a8a"); [[-9, 110], [47, 112]].forEach(([a, b]) => C.cut(limb([[x + 13, y - 148], [x + a, y - b]], [1, 1.6]), "#1f3d60", { flat: 1 })); }
}
/* the icon of the program and of its window: a giant shuriken in front of the moon, 256 by 256. small: for 32 dots and less, with fewer details.
   tools/icon.mjs cuts it out and writes web/icon.ico and web/icon.png */
export function icon(g, small) {
  const T = scissors(g, 260), e = small ? 1.14 : 1, tile = [[196, 60, -90], [196, 196, 0], [60, 196, 90], [60, 60, 180]].flatMap(([x, y, d]) => Array.from({ length: 11 }, (_, i) => { const t = ((d + i * 9) * Math.PI) / 180; return [x + Math.cos(t) * 52, y + Math.sin(t) * 52]; })), edge = new Path2D(); tile.forEach(([a, b], i) => (i ? edge.lineTo(a, b) : edge.moveTo(a, b)));
  T.cut(tile, "#33407c", { hold: 0.6 }); g.save(); g.clip(edge); const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "#121838"); q.addColorStop(1, "#33407c"); g.globalAlpha = 0.92; g.fillStyle = q; g.fillRect(0, 0, 256, 256); g.globalAlpha = 1; glow(g, 128, 128, 160, "#cfdcff", "99");
  const r = small ? 98 : 90; T.cut(oval(128, 128, r, r), "#e4dcbc"); T.cut(oval(124, 124, r * 0.856, r * 0.856), "#f7f0d6", { flat: 1 }); if (!small) [[34, 206, 60, 15, 8], [226, 54, 50, 13, 7]].forEach(([x, y, a, b, n]) => T.cut(cloud(x, y, a, b, n, 0.3), "#2c3a72"));
  g.translate(128, 128); g.rotate(0.35); const K = scissors(g, 260); for (let i = 0; i < 4; i++) { g.save(); g.rotate((i * Math.PI) / 2); const B = scissors(g, 260); B.cut(smooth([[-13, -12, 1], [-30 * e, -52, 1], [-16, -94], [34, -134, 1], [18, -92], [15 * e, -52], [15, -10, 1]]), "#454e6a"); B.cut(smooth([[-12, -14, 1], [-28 * e, -52, 1], [-14, -93], [33, -132, 1], [6, -92], [-3, -52], [-2, -12, 1]]), i > 1 ? "#dbe3ee" : "#a3afc6", { flat: 1 }); g.restore(); }
  K.cut(oval(0, 0, 31, 31), "#2b314a"); K.cut(oval(0, 0, 23, 23), "#c9463c", { flat: 1 }); K.cut(oval(0, 0, 11, 11), "#f7f0d6", { flat: 1 }); g.restore();
}
