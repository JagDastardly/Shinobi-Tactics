/* Pictures of a moment: a room that belongs to what is happening, and people whose bodies and faces answer to it.
     const M = moment(id)            the place: { back, middle, front, light } and where the lamp is
     drawMoment(g, w, h, o, t)       o: { place, hour, rain, people, bed }. Measured in a picture 1000 wide and 430 high
   people: [{ L, x, y, tall, left, behind, pose, face, breath, turn }]. behind: on the far side of the bed
   bed: { L, face, dead, up }        somebody who lies in it, with their own face */
import { drawLook } from "./figures.js";
import { drawFalkor } from "./falkor.js";
import { dk, limb, lock, lt, mix, oval, rnd, scissors, smooth } from "./paper.js";
import { boxy } from "./placeParts.js";
import { burial, hallOfLand, outside } from "./sceneMaker.js";
import { plainly } from "../core/outfits.js";

const W = 1000, H = 430;
const HOURS = {
  night: { sky: ["#101a35", "#22325a"], roof: "#141c33", far: "#1c2947", light: "#ffcf87", dark: "#767cab", glass: "#c9d6f2" },
  dawn: { sky: ["#8f9fbd", "#e3c3b0"], roof: "#4d5670", far: "#7785a0", light: "#ffeedd", dark: "#a3a9c4", glass: "#ffffff" },
  gray: { sky: ["#8d98a8", "#bfc6cc"], roof: "#4b5463", far: "#79838f", light: "#e8edf2", dark: "#98a0b4", glass: "#ffffff" },
};
const shadow = (C, x, y, a) => C.cut(oval(x, y, a, 7), "rgba(20,10,30,.24)", { flat: 1, plain: 1 });

/* ---------- what stands in the rooms ---------- */
function windowOf(C, g, x, y, w, h, o, t) {
  const Q = HOURS[o.hour]; C.cut(boxy(x - 11, y - 11, w + 22, h + 22), "#5a4032");
  C.inside(boxy(x, y, w, h), () => {
    const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, Q.sky[0]); q.addColorStop(1, Q.sky[1]); g.fillStyle = q; g.fillRect(x, y, w, h);
    if (o.hour === "dawn") C.cut(oval(x + w * 0.7, y + h * 0.66, 19, 19), "#f8dfa8", { flat: 1, plain: 1 });
    C.cut(smooth([[x - 10, y + h, 1], [x - 10, y + h * 0.62], [x + w * 0.24, y + h * 0.4], [x + w * 0.5, y + h * 0.58], [x + w * 0.8, y + h * 0.46], [x + w + 10, y + h * 0.6], [x + w + 10, y + h, 1]]), Q.far);
    [[0.02, 0.36, 0.72], [0.36, 0.3, 0.8], [0.68, 0.36, 0.7]].forEach(([a, b, c], i) => { const X = x + w * a, Z = w * b, Y = y + h * c; C.cut(boxy(X + Z * 0.12, Y, Z * 0.76, h), dk(Q.far, 0.2)); C.cut([[X - 4, Y + 4], [X + Z * 0.2, Y - 15], [X + Z * 0.8, Y - 15], [X + Z + 4, Y + 4]], Q.roof); if (o.hour === "night" && i !== 1) C.cut(boxy(X + Z * 0.42, Y + 13, 9, 11), "#f1bd68", { flat: 1 }); });

  });
  C.cut(limb([[x + w / 2, y - 2], [x + w / 2, y + h + 2]], [6, 6]), "#5a4032"); C.cut(limb([[x - 2, y + h * 0.5], [x + w + 2, y + h * 0.5]], [5, 5]), "#5a4032"); C.cut(boxy(x - 20, y + h + 7, w + 40, 10), "#6d4d3a");
}
/* the rain outside a window, which moves while the rest of the room stands still */
function rainIn(g, x, y, w, h, o, t) { if (!o.rain) return; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = o.hour === "night" ? "rgba(190,210,245,.45)" : "rgba(255,255,255,.55)"; g.lineWidth = 1.4; g.beginPath(); const n = Math.round(w / 3.6); for (let i = 0; i < n; i++) { const c = x + ((i * 37) % (w + 24)) - 6, v = (rnd(i, 3) * h * 1.4 + (t || 0) * (330 + 90 * rnd(i, 5))) % (h * 1.4) - h * 0.2, l = 13 + rnd(i, 7) * 12; g.moveTo(c - v * 0.1, y + v); g.lineTo(c - (v + l) * 0.1, y + v + l); } g.stroke(); g.restore(); }
const drip = (C, x, y, on) => { C.cut(oval(x, y, 25, 5), "#5f6672"); C.cut(limb([[x, y - 2], [x, y - 232]], [5, 5]), "#aab2bd"); C.cut(limb([[x, y - 230], [x + 24, y - 235], [x + 28, y - 224]], [4, 4, 4]), "#aab2bd"); C.cut(smooth([[x + 18, y - 222, 1], [x + 38, y - 222, 1], [x + 40, y - 186], [x + 33, y - 176], [x + 23, y - 176], [x + 16, y - 186]]), "#e2edf0"); C.cut(smooth([[x + 18, y - 206, 1], [x + 38, y - 206, 1], [x + 39, y - 186], [x + 33, y - 178], [x + 23, y - 178], [x + 17, y - 186]]), "#e9cf8e", { flat: 1 }); void on; };
const tube = (C, x, y, x2, y2) => C.cut(limb([[x + 28, y - 176], [x + 26, y - 130], [(x + x2) / 2 + 16, y2 - 34], [x2, y2]], [2.6, 2.6, 2.6, 2.6]), "#dfe8ea", { flat: 1 });
const lampOn = (C, x, y, lit) => { C.cut(oval(x, y, 17, 5), "#4f3829"); C.cut(limb([[x, y], [x, y - 34]], [7, 5]), "#4f3829"); C.cut(smooth([[x - 14, y - 66, 1], [x + 14, y - 66, 1], [x + 25, y - 30, 1], [x - 25, y - 30, 1]]), lit ? "#ffe3a6" : "#d9cdb2"); [-0.4, 0.4].forEach((d) => C.cut(limb([[x + d * 20, y - 65], [x + d * 34, y - 31]], [2, 2]), lit ? "#d99f52" : "#a3937a", { flat: 1 })); C.cut(boxy(x - 15, y - 70, 30, 6), "#4f3829"); C.cut(boxy(x - 26, y - 32, 52, 5), "#4f3829"); };
/* what is left of a day: his headband and his jacket, a bowl with a wet cloth, bandages, a cup that went cold */
function bedside(C, x, y, o) {
  shadow(C, x, y + 2, 82); [-68, 58].forEach((d) => C.cut(boxy(x + d, y - 88, 9, 90), "#5d3f2e")); C.cut(boxy(x - 70, y - 46, 140, 8), "#6d4b38"); C.cut(boxy(x - 80, y - 96, 160, 12), "#8a6247");
  C.cut(smooth([[x - 52, y - 58], [x - 6, y - 64], [x + 46, y - 59], [x + 50, y - 46, 1], [x - 54, y - 46, 1]]), "#5c7352"); C.cut(boxy(x - 40, y - 60, 22, 14), "#6d8661"); C.cut(boxy(x + 8, y - 60, 22, 14), "#6d8661");
  lampOn(C, x - 40, y - 96, o.lit);
  C.cut(smooth([[x - 4, y - 112, 1], [x + 40, y - 112, 1], [x + 32, y - 97], [x + 4, y - 97]]), "#d8dee0"); C.cut(oval(x + 18, y - 112, 22, 4.5), "#9fc0cb", { flat: 1 }); C.cut(smooth([[x + 20, y - 117], [x + 38, y - 116], [x + 47, y - 104], [x + 40, y - 99], [x + 33, y - 108]]), "#f2ece0");
  if (o.band) { C.cut(limb([[x + 46, y - 99], [x + 62, y - 100], [x + 82, y - 96], [x + 84, y - 74]], [9, 10, 9, 6]), "#2c3b58"); C.cut(boxy(x + 52, y - 106, 21, 10), "#c3c9d0"); }
}
const chair = (C, x, y, s) => { shadow(C, x, y, 34 * s); [-24, 17].forEach((d) => C.cut(boxy(x + d * s, y - 58 * s, 7 * s, 58 * s), "#5d3f2e")); C.cut(boxy(x - 30 * s, y - 66 * s, 60 * s, 10 * s), "#8a6247"); };
function trayOf(C, x, y) { shadow(C, x, y + 1, 52); [-40, 34].forEach((d) => C.cut(boxy(x + d, y - 92, 6, 92), "#8a929d")); C.cut(boxy(x - 52, y - 98, 104, 8), "#cfd6dc"); C.cut(boxy(x - 46, y - 44, 92, 6), "#b6bec7"); [0, 1, 2].forEach((i) => C.cut(oval(x - 28 + i * 23, y - 50, 11, 7), i % 2 ? "#e6dcc6" : "#f1e9d8")); C.cut(limb([[x - 38, y - 100], [x - 14, y - 103]], [3, 2]), "#7b8490", { flat: 1 }); C.cut(limb([[x - 36, y - 104], [x - 12, y - 108]], [3, 2]), "#7b8490", { flat: 1 }); C.cut(smooth([[x + 6, y - 120, 1], [x + 20, y - 120, 1], [x + 21, y - 99, 1], [x + 5, y - 99, 1]]), "#7d5a3a"); C.cut(boxy(x + 8, y - 125, 10, 6), "#d8c49a"); C.cut(smooth([[x + 27, y - 114, 1], [x + 41, y - 114, 1], [x + 42, y - 99, 1], [x + 26, y - 99, 1]]), "#5d7f86"); }
function roomWall(C, o, wall, band) { C.cut(boxy(-10, -10, W + 20, 320), wall); C.cut(boxy(-10, 206, W + 20, 100), band); C.cut(boxy(-10, 200, W + 20, 8), dk(band, 0.25)); [-4, 331, 662, 990].forEach((x) => C.cut(boxy(x, -10, 13, 320), "#7a5a45")); C.cut(boxy(-10, -8, W + 20, 14), "#7a5a45"); C.cut(boxy(-10, 298, W + 20, 11), "#5d4334"); C.cut(boxy(-10, 306, W + 20, 140), "#96765b"); for (let i = -1; i < 9; i++) C.cut(limb([[i * 124 + 40, 309], [i * 158 - 80, H + 10]], [2, 3]), "#7b5e47", { flat: 1, plain: 1 }); }
const rail = (C, x, w, n, c) => { C.cut(boxy(x - 14, 26, w + 28, 6), "#8f98a3"); for (let i = 0; i < n; i++) { const a = x + (i * w) / n, z = w / n; C.cut(smooth([[a, 30, 1], [a + z + 3, 30, 1], [a + z + 1, 170], [a + z + 5, 302], [a + z * 0.5, 306], [a - 3, 302], [a + 1, 170]]), i % 2 ? dk(c, 0.07) : c); } };

/* ---------- the bed. Its raised end is at the left ---------- */
const BED = { x: 330, y: 340 };
function bedBack(C) {
  const { x, y } = BED; shadow(C, x + 205, H - 22, 250); [[x - 26, 116], [x + 418, 40]].forEach(([a, h]) => { C.cut(boxy(a, y - h, 13, h + 66), "#8f98a3"); C.cut(oval(a + 6.5, y - h, 9, 8), "#aeb6c0"); }); [0, 1, 2].forEach((i) => C.cut(limb([[x - 21, y - 100 + i * 24], [x - 21 + 0.1, y - 86 + i * 24]], [5, 5]), "#aeb6c0"));
  C.cut(boxy(x - 20, y + 6, 446, 14), "#9aa3ae"); C.cut(smooth([[x - 14, y - 14, 1], [x + 420, y - 14, 1], [x + 424, y + 6], [x + 418, y + 12, 1], [x - 12, y + 12, 1]]), "#e7e1d3");
  /* the raised part, and two pillows */
  C.cut(smooth([[x - 12, y - 10, 1], [x + 4, y - 96], [x + 26, y - 104], [x + 112, y - 12, 1]]), "#dcd5c5"); C.cut(smooth([[x - 14, y - 52], [x - 6, y - 118], [x + 26, y - 132], [x + 74, y - 74], [x + 60, y - 44], [x + 20, y - 34]]), "#f4efe3"); C.cut(limb([[x + 2, y - 104], [x + 32, y - 72]], [2, 2]), "#d8d0bd", { flat: 1, plain: 1 });
}
function patient(C, g, B, t) {
  const { x, y } = BED, L = B.L, tall = B.tall || 262, s = tall / 1.36, br = B.dead ? 0 : Math.sin(t * (B.weak ? 1.15 : 1.5)), lean = B.up === undefined ? -0.72 : B.up;
  g.save(); g.translate(x + 92, y - 10 + br * 0.4); g.rotate(lean); g.translate(0, tall * 0.4 - Math.max(0, 256 - tall) * 0.62); /* a child lies as far up as somebody who is grown */ drawLook(g, L, s, { right: true }, { t, bust: "bed", arms: "hang", mood: { ...B.face, tilt: (B.face.tilt || 0) + (B.dead ? 0.1 : 0.24) }, blink: B.blink, headOn: B.wrapped ? ({ F, I, H: Q, near, bar }) => { F(Q(smooth([[-0.36, -0.2], [-0.2, -0.315], [0.05, -0.34], [0.26, -0.3], [0.385, -0.18], [0.372, -0.07], [0.2, -0.17], [0.02, -0.2], [-0.2, -0.165], [-0.352, -0.075]])), "#f0e8d6", near()); bar(Q([[-0.35, -0.14], [-0.1, -0.235], [0.14, -0.25], [0.372, -0.13]]), 0.0035, "#cbbfa6"); } : null }); g.restore();
}
function blanket(C, g, B, t, old) {
  const { x, y } = BED, b = B.dead ? 0 : Math.sin(t * (B.weak ? 1.15 : 1.5)) * 1.7, c = old ? "#4b6485" : "#6f8297", hi = B.dead ? 16 : 0;
  const Q = smooth([[x + 62 - hi * 0.5, y - 64 - hi * 0.6 - b], [x + 104 - hi * 0.4, y - 78 - hi * 0.4 - b], [x + 142, y - 62 - b], [x + 190, y - 50], [x + 262, y - 47], [x + 300, y - 62], [x + 330, y - 46], [x + 376, y - 38], [x + 408, y - 54], [x + 424, y - 40], [x + 430, y + 26, 1], [x + 34, y + 26, 1], [x + 42, y - 24]]); C.cut(Q, c); if (old) C.inside(Q, () => { /* waves, sewn in white thread */ g.strokeStyle = "rgba(226,232,240,.3)"; g.lineWidth = 1.3; for (let j = 0; j < 6; j++) for (let i = 0; i < 18; i++) [11, 7, 3].forEach((r) => { g.beginPath(); g.arc(x + 40 + i * 23 + (j % 2) * 11.5, y - 70 + j * 17 - (i < 6 ? 0 : 0), r, Math.PI, 0); g.stroke(); }); });
  C.cut(limb([[x + 52 - hi * 0.3, y - 42 - hi * 0.3 - b], [x + 74 - hi * 0.3, y - 66 - hi * 0.4 - b], [x + 106 - hi * 0.3, y - 76 - hi * 0.3 - b], [x + 146, y - 60 - b]], [13, 16, 16, 9]), "#efe9db"); [[172, -44, 168, 16], [246, -42, 252, 18], [322, -42, 316, 18], [386, -34, 392, 18]].forEach(([a, p, d, q]) => C.cut(limb([[x + a, y + p], [x + (a + d) / 2 + 5, y + (p + q) / 2], [x + d, y + q]], [1, 4, 1]), dk(c, 0.2), { flat: 1, plain: 1 }));
  C.cut(boxy(x + 34, y + 20, 397, 7), old ? "#efe6d2" : dk(c, 0.12));
}
/* the arm that lies on the blanket, with the needle of the drip in it */
function armOn(C, B, hand) { const { x, y } = BED, sl = B.L.topC, sk = B.L.skin, h = hand || [x + 226, y - 54]; C.cut(limb([[x + 88, y - 92], [x + 138, y - 66], [(x + 138 + h[0]) / 2, (y - 66 + h[1]) / 2]], [27, 24, 20]), sl); C.cut(limb([[(x + 138 + h[0]) / 2 - 10, (y - 66 + h[1]) / 2 - 2], [h[0] - 6, h[1]]], [16, 13]), sk); C.cut(smooth([[h[0] - 10, h[1] - 8], [h[0] + 6, h[1] - 8], [h[0] + 18, h[1] - 3], [h[0] + 17, h[1] + 4], [h[0] + 4, h[1] + 7], [h[0] - 9, h[1] + 7]]), sk); C.cut(limb([[(x + 138 + h[0]) / 2 + 4, (y - 66 + h[1]) / 2 - 8], [(x + 138 + h[0]) / 2 + 8, (y - 66 + h[1]) / 2 + 9]], [8, 8]), "#f0e8d6"); return h; }

/* ---------- the same rooms before the cities: wood, paper and lacquer. o.age is "now" for the New Era (core/building.js) ---------- */
const WOOD = "#5a3f30", WOOD2 = "#7a543c", PAPER = "#f3e9d0";
/* walls of plaster between dark posts, a rail, and boards below. The floor is polished wood */
function woodWall(C, g, plaster, board) {
  C.cut(boxy(-10, -10, W + 20, 320), plaster); for (let i = 0; i < 26; i++) C.cut(boxy(i * 40 - 8, 212, 41, 96), i % 2 ? board : dk(board, 0.06), { hold: 0.3 }); C.cut(boxy(-10, 203, W + 20, 11), WOOD); [-6, 226, 458, 690, 922].forEach((x) => { C.cut(boxy(x, -10, 17, 320), WOOD); }); C.cut(boxy(-10, 18, W + 20, 13), WOOD); C.cut(boxy(-10, -10, W + 20, 17), dk(WOOD, 0.15)); C.cut(boxy(-10, 298, W + 20, 12), dk(WOOD, 0.1));
  C.cut(boxy(-10, 307, W + 20, 140), "#8b6246"); for (let i = 0; i < 6; i++) { const y = 316 + i * i * 3.4 + i * 9; C.cut(limb([[-10, y], [W + 10, y]], [1.6, 1.6]), "#6d4a35", { flat: 1, plain: 1 }); for (let j = 0; j < 5; j++) { const x = ((j * 233 + i * 131) % 1040) - 20; C.cut(limb([[x, y], [x, y + 10 + i * 6.5]], [1.6, 1.6]), "#6d4a35", { flat: 1, plain: 1 }); } }
}
/* plaster and boards in the color of the country. The hospital of the Land of Fire is the measure */
const boardsOf = (o, plaster, board) => { if (!o.land || o.land.like === "konoha") return [plaster, board]; const H = hallOfLand(o.land); return [mix(H.wall, "#d8c7a2", 0.35), mix(H.wood, H.wall, 0.42)]; };
/* a wide window with paper panels that slide. The middle is open, and the roofs of the village are outside */
function paperWindow(C, g, x, y, w, h, o, t) {
  const Q = HOURS[o.hour], a = x + w * 0.27, b = w * 0.46; C.cut(boxy(x - 9, y - 9, w + 18, h + 18), WOOD);
  const time = { night: "night", dawn: "day", gray: "day" }[o.hour]; if (o.land) outside(C, g, boxy(a, y, b, h), [a, y, b, h], o.land, time); else C.inside(boxy(a, y, b, h), () => {
    const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, Q.sky[0]); q.addColorStop(1, Q.sky[1]); g.fillStyle = q; g.fillRect(a, y, b, h); if (o.hour === "dawn") C.cut(oval(a + b * 0.72, y + h * 0.5, 17, 17), "#f8dfa8", { flat: 1, plain: 1 });
    C.cut(smooth([[a - 10, y + h, 1], [a - 10, y + h * 0.5], [a + b * 0.3, y + h * 0.3], [a + b * 0.62, y + h * 0.46], [a + b + 10, y + h * 0.34], [a + b + 10, y + h, 1]]), Q.far);
    /* tiled roofs with corners that turn up */
    [[0.2, 0.62, 58], [0.78, 0.68, 64], [0.48, 0.86, 80]].forEach(([p, q2, z], i) => { const X = a + b * p, Y = y + h * q2; C.cut(boxy(X - z * 0.34, Y, z * 0.68, h), dk(Q.far, 0.25)); if (o.hour === "night") C.cut(boxy(X - 6 + i * 3, Y + 7, 10, 10), "#f3bf6a", { flat: 1 }); C.cut(smooth([[X - z * 0.62, Y - 5, 1], [X - z * 0.4, Y - 5], [X - z * 0.16, Y - 21, 1], [X + z * 0.16, Y - 21, 1], [X + z * 0.4, Y - 5], [X + z * 0.62, Y - 5, 1], [X + z * 0.42, Y + 5], [X - z * 0.42, Y + 5]]), Q.roof); C.cut(limb([[X - z * 0.19, Y - 22], [X + z * 0.19, Y - 22]], [5, 5]), dk(Q.roof, 0.25)); });

  });
  const paper = o.hour === "night" ? "#b9bccb" : "#f6efdc"; [[x, a - x + 3], [a + b - 3, x + w - a - b + 3]].forEach(([p, z]) => { C.cut(boxy(p, y, z, h), paper); for (let i = 0; i <= 2; i++) C.cut(boxy(p + (z - 4) * (i / 2), y, 4, h), WOOD2, { hold: 0.3 }); for (let i = 0; i <= 4; i++) C.cut(boxy(p, y + (h - 4) * (i / 4), z, 4), WOOD2, { hold: 0.3 }); });
  C.cut(boxy(x - 16, y + h + 6, w + 32, 9), WOOD2);
}
/* a folding screen with a pine in the mist */
function folding(C, g, x, y, w, h) { const n = 4, z = w / n; for (let i = 0; i < n; i++) { const a = x + i * z, d = i % 2 ? 7 : 0, e = i % 2 ? 0 : 7, f = [[a, y - h + d], [a + z, y - h + e], [a + z, y - e], [a, y - d]]; C.cut(f, "#6b2f28"); C.inside([[a + 4, y - h + d + 5], [a + z - 4, y - h + e + 5], [a + z - 4, y - e - 6], [a + 4, y - d - 6]], () => { C.cut(boxy(a, y - h, z, h), i % 2 ? "#dcc58c" : "#e6d29d", { flat: 1 }); C.cut(smooth([[x - 10, y - 34], [x + w * 0.3, y - 52], [x + w * 0.6, y - 38], [x + w + 10, y - 60], [x + w + 10, y + 5, 1], [x - 10, y + 5, 1]]), "#8fa58d", { hold: 0.4 }); C.cut(limb([[x + w * 0.66, y - 24], [x + w * 0.56, y - 84], [x + w * 0.68, y - 128], [x + w * 0.52, y - 168]], [13, 11, 8, 4]), "#5f4434", { hold: 0.5 }); [[0.38, 0.62, 30], [0.72, 0.74, 34], [0.5, 0.86, 28], [0.2, 0.5, 20], [0.86, 0.5, 22]].forEach(([p, q, r]) => C.cut(smooth([[x + w * p - r, y - h * q + 4], [x + w * p - r * 0.4, y - h * q - 10], [x + w * p + r * 0.4, y - h * q - 11], [x + w * p + r, y - h * q + 4], [x + w * p, y - h * q + 9]]), "#4c6b55", { hold: 0.5 })); [[0.1, 0.72], [0.62, 0.34]].forEach(([p, q]) => C.cut(smooth([[x + w * p - 26, y - h * q], [x + w * p, y - h * q - 7], [x + w * p + 34, y - h * q], [x + w * p, y - h * q + 6]]), "#f4e8c4", { flat: 1, plain: 1 })); }); } }
/* a paper lantern that stands on the floor or on a chest */
const andon = (C, x, y, s, lit) => { C.cut(boxy(x - 17 * s, y - 5 * s, 34 * s, 5 * s), WOOD); C.cut(boxy(x - 15 * s, y - 56 * s, 30 * s, 52 * s), lit ? "#ffdf9c" : "#e9dfc6"); if (lit) C.cut(oval(x, y - 24 * s, 9 * s, 13 * s), "#fff6dc", { flat: 1, plain: 1 }); [-16, 13].forEach((d) => C.cut(boxy(x + d * s, y - 60 * s, 3.4 * s, 60 * s), WOOD)); [-58, -40, -22].forEach((d) => C.cut(boxy(x - 15 * s, y + d * s, 30 * s, 2.6 * s), WOOD, { hold: 0.3 })); C.cut(boxy(x - 19 * s, y - 62 * s, 38 * s, 5 * s), WOOD); };
/* the chest of a medic, with a drawer for every herb, and what hangs above it to dry */
function herbs(C, x, y, w, h) {
  shadow(C, x + w / 2, y + 3, w * 0.56); C.cut(boxy(x - 5, y - h - 6, w + 10, 8), WOOD); C.cut(boxy(x, y - h, w, h), "#7d4f36"); const n = 6, m = 5, a = (w - 8) / n, b = (h - 8) / m; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const X = x + 4 + i * a, Y = y - h + 4 + j * b; C.cut(boxy(X + 1.5, Y + 1.5, a - 3, b - 3), (i + j) % 3 ? "#96633f" : "#a26d47", { hold: 0.35 }); C.cut(oval(X + a / 2, Y + b * 0.66, 2.6, 2.6), "#d9b25f", { flat: 1 }); C.cut(boxy(X + a * 0.28, Y + b * 0.2, a * 0.44, b * 0.24), "#efe2c0", { flat: 1 }); }
  [[0.16, 16, "#5e7f86"], [0.36, 22, "#d9ccae"], [0.56, 15, "#8a4a38"], [0.8, 20, "#7f9a72"]].forEach(([p, z, c]) => { const X = x + w * p; C.cut(smooth([[X - z * 0.5, y - h - 6, 1], [X - z * 0.62, y - h - 6 - z * 0.6], [X - z * 0.3, y - h - 8 - z], [X + z * 0.3, y - h - 8 - z], [X + z * 0.62, y - h - 6 - z * 0.6], [X + z * 0.5, y - h - 6, 1]]), c); C.cut(boxy(X - z * 0.3, y - h - 13 - z, z * 0.6, 6), dk(c, 0.3)); });
}
const bundles = (C, x, n) => { for (let i = 0; i < n; i++) { const X = x + i * 27, c = ["#7c8f5c", "#a08a4e", "#8b6f8f", "#6f8a68"][i % 4]; C.cut(limb([[X, 28], [X, 44]], [2, 2]), "#d8c49a", { flat: 1 }); [-1, 0, 1].forEach((d) => C.cut(lock(X + d * 2, 42, X + d * 9, 76 + (i % 2) * 7, 9, d * 0.1), d ? dk(c, 0.12) : c, { hold: 0.5 })); C.cut(boxy(X - 5, 43, 10, 5), "#c9a45c"); } };
/* a scroll with the points of the body through which chakra flows. Every medic learns it by heart */
function points(C, x, y, s) { C.cut(limb([[x - 6 * s, y - 9 * s], [x, y - 17 * s], [x + 6 * s, y - 9 * s]], [1.6, 1.6, 1.6]), "#6b4a34", { flat: 1 }); C.cut(boxy(x - 26 * s, y - 9 * s, 52 * s, 112 * s), "#54706a"); C.cut(boxy(x - 20 * s, y + 2 * s, 40 * s, 88 * s), PAPER); C.cut(boxy(x - 31 * s, y - 12 * s, 62 * s, 6 * s), WOOD); C.cut(boxy(x - 31 * s, y + 100 * s, 62 * s, 7 * s), WOOD); const L = (p, w) => C.cut(limb(p.map(([a, b]) => [x + a * s, y + b * s]), p.map(() => w * s)), "#8d7a66", { flat: 1, plain: 1 }); C.cut(oval(x, y + 14 * s, 6 * s, 7 * s), "#8d7a66", { flat: 1, plain: 1 }); L([[0, 21], [0, 50]], 11); L([[-3, 26], [-11, 38], [-14, 54]], 4); L([[3, 26], [11, 38], [14, 54]], 4); L([[-3, 48], [-5, 66], [-6, 83]], 5); L([[3, 48], [5, 66], [6, 83]], 5); [[0, 13], [0, 27], [0, 36], [0, 45], [-11, 38], [11, 38], [-5, 66], [5, 66], [-14, 53], [14, 53], [-6, 80], [6, 80]].forEach(([a, b]) => C.cut(oval(x + a * s, y + b * s, 1.8 * s, 1.8 * s), "#b8402e", { flat: 1, plain: 1 })); }
/* at home: a scroll with a mountain and the moon, and a chest for clothes */
function hanging(C, x, y, s) { C.cut(boxy(x - 30 * s, y, 60 * s, 118 * s), "#6b4a52"); C.cut(boxy(x - 23 * s, y + 13 * s, 46 * s, 88 * s), PAPER); C.cut(boxy(x - 35 * s, y - 4 * s, 70 * s, 7 * s), WOOD); C.cut(boxy(x - 35 * s, y + 115 * s, 70 * s, 7 * s), WOOD); C.cut(oval(x + 8 * s, y + 34 * s, 9 * s, 9 * s), "#c9674e", { flat: 1, plain: 1 }); C.cut(smooth([[x - 23 * s, y + 84 * s, 1], [x - 10 * s, y + 58 * s], [x - 2 * s, y + 48 * s], [x + 9 * s, y + 66 * s], [x + 23 * s, y + 80 * s, 1]]), "#77808f", { flat: 1, plain: 1 }); }
function chestOf(C, x, y, w, h) { shadow(C, x + w / 2, y + 3, w * 0.56); C.cut(boxy(x - 4, y - h - 6, w + 8, 8), WOOD); C.cut(boxy(x, y - h, w, h), "#7d4f36"); [0, 1, 2].forEach((j) => { C.cut(boxy(x + 5, y - h + 5 + j * (h / 3 - 1), w - 10, h / 3 - 5), "#96633f", { hold: 0.35 }); [0.28, 0.72].forEach((q) => C.cut(boxy(x + w * q - 7, y - h + 13 + j * (h / 3 - 1), 14, 4), "#2c2622", { flat: 1 })); }); C.cut(smooth([[x + 18, y - h - 6, 1], [x + 13, y - h - 24], [x + 24, y - h - 34], [x + 35, y - h - 24], [x + 30, y - h - 6, 1]]), "#5e7f86"); C.cut(limb([[x + 24, y - h - 32], [x + 30, y - h - 60], [x + 22, y - h - 78]], [3, 3, 2]), "#5f4434"); [[18, 66], [32, 58], [25, 80]].forEach(([a, b]) => C.cut(oval(x + a, y - h - b, 5, 4), "#e2a7ae", { hold: 0.4 })); }
/* a low chest beside the bed: his headband and his jacket, a bowl with a wet cloth, a cup that went cold */
function besideOld(C, x, y, o) {
  shadow(C, x, y + 2, 86); C.cut(boxy(x - 76, y - 74, 152, 72), "#7a4a34"); C.cut(boxy(x - 82, y - 82, 164, 10), WOOD); [[-70, 68], [2, 68]].forEach(([a, w]) => [0, 1].forEach((j) => { C.cut(boxy(x + a, y - 69 + j * 32, w, 28), "#8f5a3f", { hold: 0.4 }); C.cut(boxy(x + a + w / 2 - 8, y - 57 + j * 32, 16, 4), "#2c2622"); })); [-76, 66].forEach((d) => [0, 1].forEach((j) => C.cut(boxy(x + d, y - 74 + j * 58, 10, 14), "#2c2622", { flat: 1 })));
  andon(C, x - 48, y - 82, 0.98, o.hour === "night"); C.cut(smooth([[x - 14, y - 100, 1], [x + 32, y - 100, 1], [x + 23, y - 82], [x - 5, y - 82]]), "#5d7f86"); C.cut(oval(x + 9, y - 100, 23, 4.6), "#a9c8cf", { flat: 1 }); C.cut(smooth([[x + 12, y - 105], [x + 30, y - 104], [x + 39, y - 91], [x + 32, y - 85], [x + 25, y - 95]]), "#f2ece0"); if (o.band) { C.cut(limb([[x + 42, y - 85], [x + 58, y - 86], [x + 80, y - 82], [x + 82, y - 58]], [9, 10, 9, 6]), "#2c3b58"); C.cut(boxy(x + 48, y - 92, 21, 10), "#c3c9d0"); }
}
/* somebody lies on a low frame of wood, with a thick quilt over them */
function bedOld(C) { const { x, y } = BED; shadow(C, x + 205, H - 22, 250); C.cut(boxy(x - 30, y - 104, 16, 170), WOOD); C.cut(boxy(x + 420, y - 30, 15, 96), WOOD); C.cut(smooth([[x - 36, y - 104, 1], [x - 36, y - 114], [x - 22, y - 121], [x - 8, y - 114], [x - 8, y - 104, 1]]), WOOD2); C.cut(boxy(x - 22, y + 6, 450, 24), "#7d553c"); C.cut(boxy(x - 22, y + 6, 450, 5), "#9a6d4d", { flat: 1 }); C.cut(smooth([[x - 14, y - 14, 1], [x + 420, y - 14, 1], [x + 424, y + 4], [x + 418, y + 9, 1], [x - 12, y + 9, 1]]), "#e9e0c8"); C.cut(smooth([[x - 12, y - 10, 1], [x + 4, y - 96], [x + 26, y - 104], [x + 112, y - 12, 1]]), "#ddd2b8"); C.cut(smooth([[x - 14, y - 52], [x - 6, y - 118], [x + 26, y - 132], [x + 74, y - 74], [x + 60, y - 44], [x + 20, y - 34]]), "#f4ecd9"); C.cut(limb([[x + 2, y - 104], [x + 32, y - 72]], [2, 2]), "#d8cbb0", { flat: 1, plain: 1 }); }
const dripOld = (C, x, y) => { C.cut(boxy(x - 24, y - 7, 48, 7), WOOD); C.cut(limb([[x, y - 4], [x, y - 232]], [7, 6]), WOOD2); C.cut(limb([[x - 6, y - 228], [x + 32, y - 228]], [6, 5]), WOOD2); C.cut(limb([[x + 28, y - 226], [x + 28, y - 214]], [2, 2]), "#d8c49a", { flat: 1 }); C.cut(smooth([[x + 21, y - 214, 1], [x + 35, y - 214, 1], [x + 40, y - 200], [x + 38, y - 180], [x + 30, y - 174], [x + 26, y - 174], [x + 18, y - 180], [x + 16, y - 200]]), "#d3e2df"); C.cut(smooth([[x + 17, y - 198, 1], [x + 39, y - 198, 1], [x + 37, y - 181], [x + 30, y - 175], [x + 26, y - 175], [x + 19, y - 181]]), "#d9b877", { flat: 1 }); };
const OLD = {
  ward: {
    move(C, g, o, t) { rainIn(g, 532, 50, 92, 116, o, t); },
    lamp: (o) => (o.hour === "night" ? [250, 250, 560] : [500, 60, 900]),
    back(C, g, o, t) { woodWall(C, g, ...boardsOf(o, "#d8c7a2", "#a9805d")); paperWindow(C, g, 478, 50, 200, 116, o, t); folding(C, g, 20, 318, 190, 212); if (o.home) { hanging(C, 796, 44, 1); chestOf(C, 868, 312, 112, 84); } else { bundles(C, 716, 3); points(C, 796, 48, 0.98); herbs(C, 868, 312, 116, 122); dripOld(C, 300, 398); } C.cut(boxy(584, 330, 58, 9), WOOD2); [588, 630].forEach((x) => C.cut(boxy(x, 338, 8, 56), WOOD)); },
    front(C, g, o) { besideOld(C, 176, 412, o); if (o.sketch) PLACES.ward.sketch(C, g); },
  },
  corridor: {
    move(C, g, o, t) { rainIn(g, 88, 52, 81, 112, o, t); },
    lamp: (o) => (o.hour === "night" ? [500, 110, 480] : [160, 60, 900]),
    back(C, g, o, t) {
      woodWall(C, g, ...boardsOf(o, "#d3c29d", "#9c7654")); paperWindow(C, g, 40, 52, 176, 112, o, t);
      /* sliding doors of paper, with light behind them. A short curtain hangs over the way in, and a red lantern burns while they operate */
      C.cut(boxy(376, 62, 248, 246), WOOD); C.cut(boxy(386, 74, 228, 232), o.open ? "#ffe6b4" : "#efe0b8"); const pane = (x, w) => { C.cut(boxy(x, 74, w, 232), WOOD2); C.cut(boxy(x + 6, 80, w - 12, 150), o.busy || o.open ? "#ffeabf" : "#e9ddc0"); [1, 2].forEach((i) => C.cut(boxy(x + 6 + ((w - 12) * i) / 3 - 1.5, 80, 3, 150), WOOD2, { hold: 0.3 })); [1, 2, 3].forEach((i) => C.cut(boxy(x + 6, 80 + i * 37.5 - 1.5, w - 12, 3), WOOD2, { hold: 0.3 })); C.cut(boxy(x + 6, 236, w - 12, 64), "#8f5f42"); C.cut(oval(x + (x < 480 ? w - 17 : 17), 212, 5, 9), "#2c2622"); };
      if (o.open) { C.cut([[500, 74], [614, 74], [614, 306], [500, 306]], "#ffe3ab"); C.cut(boxy(548, 176, 60, 9), "#a5744c"); C.cut(boxy(556, 184, 6, 60), "#a5744c"); pane(386, 116); } else { pane(386, 114); pane(500, 114); }
      C.cut(boxy(372, 56, 256, 9), dk(WOOD, 0.1)); for (let i = 0; i < 5; i++) C.cut(smooth([[388 + i * 45, 64, 1], [388 + i * 45 + 43, 64, 1], [388 + i * 45 + 42, 100 + (i % 2) * 2, 1], [388 + i * 45 + 1, 101, 1]]), i % 2 ? "#3a5a73" : "#33506a"); C.cut(boxy(494, 72, 12, 24), "#efe6d2", { flat: 1 }); C.cut(boxy(488, 78, 24, 12), "#efe6d2", { flat: 1 });
      const sw = Math.sin((t || 0) * 0.9) * 1.6, lx = 666 + sw; C.cut(limb([[666, 30], [lx, 52]], [2.4, 2.4]), "#2c2622", { flat: 1 }); C.cut(smooth([[lx - 14, 54, 1], [lx + 14, 54, 1], [lx + 25, 74], [lx + 25, 98], [lx + 14, 118, 1], [lx - 14, 118, 1], [lx - 25, 98], [lx - 25, 74]]), o.busy ? "#e4543c" : "#8d5a50"); [66, 78, 90, 102].forEach((y) => C.cut(limb([[lx - 23, y], [lx, y + 2.4], [lx + 23, y]], [1.4, 1.4, 1.4]), o.busy ? "#b83a28" : "#744a42", { flat: 1, plain: 1 })); C.cut(boxy(lx - 15, 50, 30, 6), "#2c2622"); C.cut(boxy(lx - 15, 116, 30, 6), "#2c2622"); g.fillStyle = o.busy ? "#fff1d6" : "#d8c3b2"; g.font = "700 17px 'Yu Mincho','Hiragino Mincho ProN','Noto Serif CJK JP','MS Mincho',serif"; g.textAlign = "center"; ["手", "術", "中"].forEach((q, i) => g.fillText(q, lx, 74 + i * 18)); if (o.busy) { const z = g.createRadialGradient(lx, 86, 4, lx, 86, 110); z.addColorStop(0, "rgba(255,90,60,.34)"); z.addColorStop(1, "rgba(255,90,60,0)"); g.fillStyle = z; g.fillRect(lx - 110, -20, 220, 220); }
      /* a clock with eight sides and a pendulum */
      const cx = 806, cy = 88, at = o.clock || [3, 10], a = ((at[0] % 12) + at[1] / 60) * (Math.PI / 6) - Math.PI / 2, b = at[1] * (Math.PI / 30) - Math.PI / 2; C.cut(boxy(cx - 17, cy + 20, 34, 50), WOOD); C.cut(boxy(cx - 12, cy + 30, 24, 35), "#3a2a22", { flat: 1 }); const pw = Math.sin((t || 0) * 3.1) * 5; C.cut(limb([[cx, cy + 28], [cx + pw, cy + 54]], [2, 2]), "#d9b25f", { flat: 1 }); C.cut(oval(cx + pw, cy + 55, 5, 5), "#e6c477", { flat: 1 }); C.cut(Array.from({ length: 8 }, (_, i) => { const q = (i + 0.5) * (Math.PI / 4); return [cx + Math.cos(q) * 34, cy + Math.sin(q) * 34]; }), WOOD2); C.cut(oval(cx, cy, 24, 24), "#f3ead6"); for (let i = 0; i < 12; i++) { const q = i * (Math.PI / 6); C.cut(oval(cx + Math.cos(q) * 19.5, cy + Math.sin(q) * 19.5, 1.5, 1.5), "#4a3a34", { flat: 1, plain: 1 }); } C.cut(limb([[cx, cy], [cx + Math.cos(a) * 11, cy + Math.sin(a) * 11]], [4, 3]), "#33272a", { flat: 1 }); C.cut(limb([[cx, cy], [cx + Math.cos(b) * 17, cy + Math.sin(b) * 17]], [3, 2]), "#33272a", { flat: 1 });
      if (o.busy || o.open) { g.save(); g.globalAlpha = 0.45; C.cut([[392, 309], [608, 309], [700, H + 10], [300, H + 10]], o.open ? "#d9b27c" : "#c08a5c", { flat: 1, plain: 1 }); g.restore(); }
      const bx = 210, by = 398; shadow(C, bx, by, 140); [-112, 96].forEach((d) => C.cut(boxy(bx + d, by - 60, 16, 60), WOOD)); C.cut(boxy(bx - 134, by - 72, 268, 14), "#8d6144"); C.cut(boxy(bx - 134, by - 72, 268, 4), "#a97a57", { flat: 1 });
      /* tea that nobody drank */
      C.cut(boxy(bx + 72, by - 78, 50, 6), "#6b2f28"); C.cut(smooth([[bx + 80, by - 96, 1], [bx + 96, by - 96, 1], [bx + 94, by - 78], [bx + 82, by - 78]]), "#6f8d86"); C.cut(oval(bx + 88, by - 96, 8, 2.2), "#8f8a45", { flat: 1 }); C.cut(smooth([[bx + 100, by - 92], [bx + 108, by - 98], [bx + 118, by - 92], [bx + 116, by - 79], [bx + 102, by - 79]]), "#3a3634"); C.cut(limb([[bx + 101, by - 97], [bx + 109, by - 106], [bx + 117, by - 97]], [2, 2, 2]), "#3a3634", { flat: 1 });
    },
    /* a small pine in a bowl, on a stand */
    front(C) { C.cut(boxy(920, 366, 66, 7), WOOD); [924, 974].forEach((x) => C.cut(boxy(x, 372, 7, 38), WOOD)); C.cut(smooth([[926, 346, 1], [980, 346, 1], [972, 366, 1], [934, 366, 1]]), "#4f6f78"); C.cut(limb([[952, 348], [944, 326], [958, 308], [946, 288]], [10, 8, 6, 3]), "#5f4434"); [[934, 318, 21], [968, 302, 23], [944, 282, 20]].forEach(([x, y, r], i) => C.cut(smooth([[x - r, y + 5], [x - r * 0.5, y - 9], [x + r * 0.4, y - 10], [x + r, y + 5], [x, y + 9]]), i % 2 ? "#4c6b55" : "#567a60")); },
  },
};

/* ---------- the places ---------- */
const PLACES = {
  ward: {
    lamp: (o) => (o.hour === "night" ? [250, 240, 560] : [500, 60, 900]),
    back(C, g, o, t) { roomWall(C, o, "#c9c3b2", "#a9b3a7"); windowOf(C, g, 486, 44, 146, 116, o, t); rail(C, 24, 116, 6, "#dfe6e2"); C.cut(boxy(716, 60, 62, 84), "#7a5a45"); C.cut(boxy(721, 65, 52, 74), "#efe6d2"); [0, 1, 2, 3].forEach((i) => C.cut(boxy(728, 77 + i * 14, 38 - (i % 2) * 11, 4), "#8a7f70", { flat: 1, plain: 1 })); drip(C, 300, 398); chair(C, 612, 392, 1); },
    front(C, g, o) { bedside(C, 176, 412, { lit: o.hour === "night", band: 1 }); if (o.sketch) PLACES.ward.sketch(C, g); },
    /* the shop, as he drew it */
    sketch(C, g) { const { x, y } = BED; g.save(); g.translate(x + 262, y - 58); g.rotate(-0.1); C.cut(boxy(-30, -20, 60, 40), "#f6eed8"); C.cut(boxy(-18, -4, 36, 17), "#c79a63", { flat: 1 }); C.cut([[-24, -4], [0, -15], [24, -4]], "#a8503e", { flat: 1 }); C.cut(boxy(-5, 1, 10, 12), "#5a4032", { flat: 1 }); C.cut(boxy(8, 1, 7, 6), "#ffe3a6", { flat: 1 }); g.restore(); },
  },
  corridor: {
    lamp: (o) => (o.hour === "night" ? [500, 96, 470] : [160, 60, 900]),
    back(C, g, o, t) {
      roomWall(C, o, "#bcb9ae", "#8fa09c"); windowOf(C, g, 86, 44, 146, 116, o, t);
      /* the doors of the operating room, with light behind the glass, and the lamp above them */
      C.cut(boxy(394, 70, 212, 236), "#5f6a70"); [[404, 0], [502, 1]].forEach(([a, r]) => { const open = r && o.open; C.cut(boxy(a, 80, 94, 226), open ? "#ffe9bd" : "#d5dad6"); if (open) { C.cut([[a, 80], [a + 34, 92], [a + 34, 300], [a, 306]], "#bfc7c4"); return; } C.cut(oval(a + 47, 136, 25, 25), "#8b949a"); C.cut(oval(a + 47, 136, 20, 20), "#ffe9bd"); C.cut(boxy(a + (r ? 8 : 78), 196, 8, 36), "#8b949a"); C.cut(boxy(a + 4, 268, 86, 26), "#b4bcb9"); });
      C.cut(boxy(446, 34, 108, 28), "#4a4e55"); C.cut(boxy(452, 39, 96, 18), o.busy ? "#e0523c" : "#7c6a66"); g.fillStyle = o.busy ? "#fff1dd" : "#cfc2ba"; g.font = "700 12px 'NX Old', Georgia, serif"; g.textAlign = "center"; g.fillText("OPERATION", 500, 52.5);
      C.cut(oval(720, 86, 30, 30), "#5a4032"); C.cut(oval(720, 86, 25, 25), "#f3ead6"); const at = o.clock || [3, 10], a = ((at[0] % 12) + at[1] / 60) * (Math.PI / 6) - Math.PI / 2, b = at[1] * (Math.PI / 30) - Math.PI / 2; C.cut(limb([[720, 86], [720 + Math.cos(a) * 13, 86 + Math.sin(a) * 13]], [4, 3]), "#33272a", { flat: 1 }); C.cut(limb([[720, 86], [720 + Math.cos(b) * 20, 86 + Math.sin(b) * 20]], [3, 2]), "#33272a", { flat: 1 });
      if (o.busy || o.open) { g.save(); g.globalAlpha = 0.5; C.cut([[404, 309], [596, 309], [690, H + 10], [310, H + 10]], o.open ? "#c7a87e" : "#a5725a", { flat: 1, plain: 1 }); g.restore(); }
      const bx = 218, by = 398; shadow(C, bx, by, 150); [-124, 108].forEach((d) => C.cut(boxy(bx + d, by - 64, 11, 64), "#5d3f2e")); C.cut(boxy(bx - 138, by - 72, 276, 13), "#8a6247"); C.cut(boxy(bx - 138, by - 146, 276, 12), "#8a6247"); [-124, 0, 114].forEach((d) => C.cut(boxy(bx + d, by - 144, 9, 76), "#6d4b38"));
      C.cut(smooth([[bx + 92, by - 88, 1], [bx + 110, by - 88, 1], [bx + 108, by - 72, 1], [bx + 94, by - 72, 1]]), "#6f8d86"); C.cut(oval(bx + 101, by - 88, 9, 2.4), "#a9824c", { flat: 1 });
    },
    front(C) { C.cut(smooth([[930, 330], [944, 292], [966, 284], [984, 300], [992, 336]]), "#5f7f58"); C.cut(lock(958, 340, 926, 262, 22, 0.1), "#6b8d62"); C.cut(lock(966, 340, 988, 254, 22, -0.1), "#56764f"); C.cut(smooth([[934, 330, 1], [996, 330, 1], [986, 400, 1], [944, 400, 1]]), "#9a6248"); },
  },
};

/* the hands of somebody at the far side of the bed, around the hand that lies there */
function reachOver(C, p, h) { const k = p.reach, sl = k.c, sk = p.L.skin; (k.two ? [[k.x - 26, k.y + 2, -3], [k.x + 20, k.y + 8, 7]] : [[k.x + 6, k.y + 6, 0]]).forEach(([x, y, d], i) => { const q = [h[0] + 4 + d * 1.6, h[1] - 5 + (i ? 3 : 0)], m = [(x + q[0]) / 2 + (i ? 9 : 2), Math.max(y, q[1]) + (i ? 1 : -6)]; C.cut(limb([[x, y], m, [q[0] + 11, q[1] + 1]], [24, 21, 17]), i ? sl : dk(sl, 0.08)); C.cut(smooth([[q[0] + 14, q[1] - 8], [q[0] + 1, q[1] - 10], [q[0] - 10, q[1] - 4], [q[0] - 9, q[1] + 6], [q[0] + 4, q[1] + 9], [q[0] + 15, q[1] + 7]]), i ? sk : dk(sk, 0.06)); [0, 1, 2].forEach((j) => C.cut(limb([[q[0] - 7, q[1] - 2 + j * 4], [q[0] + 3, q[1] - 3 + j * 4]], [1, 1]), dk(sk, 0.28), { flat: 1, plain: 1 })); }); }
/* a grave on a hill, in the rain. The people stand on both sides of it */
PLACES.ward.move = (C, g, o, t) => rainIn(g, 486, 44, 146, 116, o, t); PLACES.corridor.move = (C, g, o, t) => rainIn(g, 86, 44, 146, 116, o, t);
PLACES.grave = {
  over: 1,
  lamp: () => [500, 40, 1000],
  back(C, g, o, t) {
    const A = o.land ? burial(C, g, W, H, o.land) : null; if (!A) {
    const q = g.createLinearGradient(0, 0, 0, 260); q.addColorStop(0, "#7f8b9c"); q.addColorStop(1, "#c3c9cc"); g.fillStyle = q; g.fillRect(0, 0, W, H);
    [[0.2, 34], [0.62, 26], [0.9, 40]].forEach(([a, b], i) => C.cut(smooth([[a * W - 190, b + 26], [a * W - 100, b - 8], [a * W, b + 4], [a * W + 96, b - 12], [a * W + 190, b + 24], [a * W + 60, b + 40], [a * W - 80, b + 38]]), i % 2 ? "#99a3b0" : "#8d98a7"));
    C.cut(smooth([[-20, 250, 1], [-20, 176], [150, 118], [320, 170], [520, 108], [720, 166], [880, 122], [1020, 170], [1020, 260, 1]]), "#8a98a0"); C.cut(smooth([[-20, 300, 1], [-20, 226], [240, 188], [520, 214], [780, 184], [1020, 222], [1020, 300, 1]]), "#77897f");
    [[60, 258, 1], [150, 246, 0.8], [900, 252, 0.95], [965, 262, 1.1]].forEach(([x, y, k]) => { C.cut(limb([[x, y + 8], [x - 7 * k, y - 42 * k], [x + 8 * k, y - 86 * k], [x - 4 * k, y - 122 * k]], [13 * k, 11 * k, 8 * k, 4 * k]), "#54483f"); [[-26, 62, 36], [28, 84, 34], [-20, 108, 30], [8, 130, 27]].forEach(([a, b, r], i) => C.cut(smooth([[x + (a - r) * k, y - (b - 6) * k], [x + (a - r * 0.5) * k, y - (b + 9) * k], [x + (a + r * 0.4) * k, y - (b + 11) * k], [x + (a + r) * k, y - (b - 6) * k], [x + a * k, y - (b - 11) * k]]), i % 2 ? "#4b6555" : "#40584a")); });
    }
    C.cut(smooth([[-20, H + 20, 1], [-20, 262], [260, 238], [500, 230], [760, 240], [1020, 264], [1020, H + 20, 1]]), A ? A[4] : "#6d8465"); C.cut(smooth([[380, H + 20, 1], [452, 300], [480, 268], [520, 268], [548, 300], [620, H + 20, 1]]), A ? A[5] : "#8f8a78");
    /* the stone, and what people have brought */
    C.cut(oval(500, 300, 74, 9), "rgba(20,16,34,.3)", { flat: 1, plain: 1 }); C.cut(boxy(440, 282, 120, 18), "#7d838c"); C.cut(boxy(454, 266, 92, 18), "#8a9099"); C.cut(smooth([[466, 268, 1], [464, 168], [482, 152], [518, 152], [536, 168], [534, 268, 1]]), "#9aa1aa"); [0, 1, 2, 3].forEach((i) => C.cut(boxy(496, 172 + i * 21, 8, 13), "#555b66", { flat: 1 })); C.cut(limb([[470, 262], [500, 258], [532, 263]], [7, 9, 7]), "#2c3b58"); C.cut(boxy(487, 252, 25, 12), "#c3c9d0");
    [[448, "#f4efe4"], [460, "#e9e2f0"], [545, "#f4efe4"], [555, "#efe3c8"]].forEach(([x, c], i) => { C.cut(limb([[x, 284], [x + (i % 2 ? 3 : -3), 262]], [3, 2]), "#55705a"); C.cut(oval(x + (i % 2 ? 3 : -3), 258, 7, 6), c); C.cut(oval(x + (i % 2 ? 3 : -3), 258, 2.4, 2.2), "#d9b35c", { flat: 1 }); }); C.cut(smooth([[572, 270, 1], [588, 270, 1], [586, 286, 1], [574, 286, 1]]), "#6f8d86");
    /* a stone lantern on each side of the path, and incense that the rain has not put out */
    [[405, 0.9], [612, 0.9]].forEach(([x, k]) => { const y = 292; C.cut(oval(x, y + 2, 20 * k, 4), "rgba(20,16,34,.3)", { flat: 1, plain: 1 }); C.cut(boxy(x - 15 * k, y - 8 * k, 30 * k, 9 * k), "#7d838c"); C.cut(smooth([[x - 7 * k, y - 8 * k, 1], [x - 5 * k, y - 36 * k], [x + 5 * k, y - 36 * k], [x + 7 * k, y - 8 * k, 1]]), "#8a9099"); C.cut(boxy(x - 12 * k, y - 42 * k, 24 * k, 7 * k), "#7d838c"); C.cut(boxy(x - 9 * k, y - 58 * k, 18 * k, 17 * k), "#8a9099"); C.cut(boxy(x - 4.5 * k, y - 54 * k, 9 * k, 10 * k), "#e8b76a", { flat: 1 }); C.cut(smooth([[x - 21 * k, y - 58 * k, 1], [x - 9 * k, y - 65 * k], [x, y - 72 * k, 1], [x + 9 * k, y - 65 * k], [x + 21 * k, y - 58 * k, 1]]), "#747a84"); C.cut(oval(x, y - 74 * k, 3.4 * k, 4 * k), "#747a84"); });
    [0, 1, 2].forEach((i) => { const q = ((t || 0) * 0.22 + i / 3) % 1, x = 500 + Math.sin(q * 7 + i) * 5; g.fillStyle = `rgba(240,242,246,${0.32 * (1 - q)})`; g.beginPath(); g.ellipse(x, 276 - q * 70, 3 + q * 9, 5 + q * 9, 0, 0, 7); g.fill(); }); C.cut(boxy(488, 276, 24, 9), "#5a5f69");
  },
  front(C, g, o, t) { if (o.sky && o.sky !== "rain") { drift(C, g, o.sky, t || 0); return; } g.strokeStyle = "rgba(232,238,250,.4)"; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i < 90; i++) { const a = rnd(i, 3) * 1100 - 20, v = (rnd(i, 7) * 520 + (t || 0) * (430 + rnd(i, 9) * 160)) % 520 - 50, l = 15 + rnd(i, 11) * 13; g.moveTo(a - v * 0.08, v); g.lineTo(a - (v + l) * 0.08, v + l); } g.stroke(); },
};
/* what else can come down on such a day: snow, sand on the wind, leaves, or fog that moves past */
function drift(C, g, kind, t) {
  if (kind === "fog") { for (let i = 0; i < 5; i++) { const x = ((rnd(i, 3) * 1400 + t * (9 + i * 3)) % 1500) - 250, y = 215 + i * 44, q = g.createRadialGradient(x, y, 10, x, y, 210); q.addColorStop(0, "rgba(226,234,238,.42)"); q.addColorStop(1, "rgba(226,234,238,0)"); g.fillStyle = q; g.save(); g.translate(0, y * 0.72); g.scale(1, 0.28); g.fillRect(x - 210, y - 210, 420, 420); g.restore(); } return; }
  for (let i = 0; i < 70; i++) { const a = rnd(i, 3), b = rnd(i, 7), v = 0.6 + rnd(i, 9) * 0.8;
    if (kind === "snow") { const y = (b * 470 + t * 34 * v) % 470 - 20, x = a * 1060 - 30 + Math.sin(t * 0.7 * v + i) * 12; g.fillStyle = "rgba(255,255,255," + (0.5 + v * 0.3) + ")"; g.beginPath(); g.arc(x, y, 1.2 + v * 1.9, 0, 7); g.fill(); }
    else if (kind === "sand") { const x = (a * 1200 + t * 190 * v) % 1200 - 100, y = b * 430 + Math.sin(t * 1.2 + i) * 5; g.strokeStyle = "rgba(238,214,160," + (0.2 + v * 0.18) + ")"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26 * v, y - 2); g.stroke(); }
    else if (i < 22) { const y = (b * 470 + t * 26 * v) % 470 - 20, x = (a * 1100 + t * 30 * v) % 1100 - 40; g.save(); g.translate(x, y); g.rotate(t * v + i); g.fillStyle = ["#c9703c", "#d99a3c", "#8a9a4c"][i % 3]; g.beginPath(); g.ellipse(0, 0, 6, 3, 0, 0, 7); g.fill(); g.restore(); } }
}
/* light and dark over everything: warm near the lamp, blue away from it */
function lightOver(g, o, P) {
  const Q = HOURS[o.hour], [x, y, r] = P.lamp(o); g.save(); g.globalCompositeOperation = "multiply"; const q = g.createRadialGradient(x, y, 20, x, y, r * 1.35); q.addColorStop(0, "#fffaf0"); q.addColorStop(0.36, o.hour === "night" ? "#efdccb" : "#fbf4ee"); q.addColorStop(1, Q.dark); g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore();
  if (o.hour === "night") { const z = g.createRadialGradient(x, y - 40, 2, x, y - 40, 150); z.addColorStop(0, "rgba(255,205,120,.4)"); z.addColorStop(1, "rgba(255,205,120,0)"); g.fillStyle = z; g.fillRect(x - 160, y - 200, 320, 320); } else { g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = Q.light; g.globalAlpha = 0.3; g.fillRect(0, 0, W, H); g.restore(); }
  const v = g.createRadialGradient(W / 2, H * 0.5, 260, W / 2, H * 0.5, 640); v.addColorStop(0, "rgba(14,10,30,0)"); v.addColorStop(1, "rgba(14,10,30,.42)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
/* A moment goes on while somebody looks at it. beats: [{ at, face, pose, shake, x, left }], what somebody does after so many seconds. The eyes close while the face changes, and the arms, the back and
   the feet move over. In between people look at each other, look away, and look back */
export function turned(p, since) {
  let c = p; if (p.pose && p.pose.run) { const q = Math.min(1, since / 2.6), d = p.left ? 1 : -1; return { ...p, x: p.x + d * 300 * (1 - q * (2 - q)), y: p.y }; }
  const l = p.beats || (p.then ? [p.then] : []); for (const n of l) { if (since < n.at) break; const q0 = Math.min(1, (since - n.at) / 0.9), q = q0 * q0 * (3 - 2 * q0), a = c.pose || {}, b = n.pose || a, f = c.face || {}, nf = n.face || f, face = q0 < 0.18 ? f : nf, go = (x, y) => (x || 0) + ((y || 0) - (x || 0)) * q;
    c = { ...c, ...n, x: n.x === undefined ? c.x : go(c.x, n.x), blink: p.blink || (q0 > 0.1 && q0 < 0.3), face: { ...face, drop: go(f.drop, nf.drop), low: go(f.low, nf.low), tilt: go(f.tilt, nf.tilt) }, pose: q0 >= 1 ? b : { ...(n.x === undefined || b.sit ? {} : { walk: since }), ...a, ...b, arms: a.arms || "hang", armsTo: b.arms || a.arms || "hang", armsQ: q, tip: go(a.tip, b.tip), sit: b.sit && !a.sit ? (q > 0.12 ? b.sit * q : 0) : b.sit } }; }
  return c;
}
/* a look to the side now and then, unless the eyes are shut or busy */
export const glance = (f, t, n) => { if (!f || f.shut || f.gx) return f; const k = (t * 0.9 + n * 2.3) % 9; return k > 6.4 && k < 7.8 ? { ...f, gx: n % 2 ? 0.75 : -0.7, gy: 0.1 } : f; };
function person(C, g, p0, t, since) { const p = turned(p0, since === undefined ? 99 : since);
  const br = Math.sin(t * (p.breath || 1.6) + (p.n || 0) * 1.7), s = p.tall / 1.36; if (!p.behind) shadow(C, p.x, p.y + 2, p.tall * 0.16);
  g.save(); g.translate(p.x + (p.shake ? Math.sin(t * 31) * 0.7 * p.shake : 0), p.y); if (p.dim) g.globalAlpha = p.dim; if (p.by) { /* the legs are behind the bed */ g.beginPath(); g.rect(-200, -420, 400, 398); g.clip(); } g.scale(1, 1 + br * 0.0035); drawLook(g, p.L, s, { right: !p.left }, { t: t + (p.n || 0), ...p.pose, mood: glance(p.face, t, p.n || 0), blink: p.blink }); g.restore();
}
/* The room stands still, and only people, rain and breath move. keep: an object that belongs to one picture, and holds what has been drawn already */
function layer(keep, k, g, draw) { if (!keep) { draw(g); return; } const cv = g.canvas, m = g.getTransform(); if (!keep[k]) { const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; const q = c.getContext("2d"); q.setTransform(m); draw(q); keep[k] = c; } g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(keep[k], 0, 0); g.restore(); }
export function drawMoment(g, w, h, o, t, since, keep) {
  g.save(); g.scale(w / W, h / H); const P = (o.age !== "now" && OLD[o.place]) || PLACES[o.place], C = scissors(g, W, { edge: 0.6 }), cut = (q) => scissors(q, W, { edge: 0.6 }), front = () => layer(keep, "front", g, (q) => P.front(cut(q), q, o, t));
  layer(keep, "back", g, (q) => P.back(cut(q), q, o, 0)); if (P.move) P.move(C, g, o, t);
  o.people.filter((p) => p.behind).forEach((p) => person(C, g, p, t, since));
  if (o.bed) { layer(keep, "bed", g, (q) => (o.age === "now" ? bedBack : bedOld)(cut(q))); patient(C, g, o.bed, t); blanket(C, g, o.bed, t, o.age !== "now"); if (!o.bed.dead) { const d = armOn(C, o.bed, o.bed.hand); if (!o.home) tube(C, 300, 398, d[0] - 34, d[1] - 8); } }
  o.people.filter((p) => p.behind && p.reach && o.bed && !o.bed.dead).forEach((p) => reachOver(C, p, o.bed.hand)); if (!P.over) front(); o.people.filter((p) => !p.behind).forEach((p) => person(C, g, p, t, since)); /* somebody small, on the blanket or on the floor */ if (o.front) o.front.split(",").forEach((q) => { const [k, x, y, u, r, stage, how] = q.split(" "); if (k !== "falkor") return; g.save(); g.translate(+x, +y); if (+r) g.scale(-1, 1); drawFalkor(g, +u, { stage: +stage || 0, asleep: how === "asleep", t: t || 0.4 }); g.restore(); });
  if (P.over) P.front(C, g, o, t); lightOver(g, o, P); g.restore();
}
/* what a scene of a life can use: people around a bed, in a hospital or at home. l: [{ id, L, x, tall, left, face, pose, by }], by: sits beside the bed and holds a hand */
export const roomOf = (o, l) => ({ ...o, people: l.map((p, i) => ({ n: i + 1, y: p.behind ? 392 : 410, ...p, ...(p.by ? { x: 624, y: 384, left: 1, behind: 1, reach: o.bed && !o.bed.dead ? { x: 596, y: 268, two: 1, c: p.L.coat && p.L.coat !== "none" ? p.L.coatC : p.L.topC } : null, pose: { ...p.pose, sit: 0.13, arms: "hang", tip: 0.11 }, face: { ...p.face, ...(p.face.shut ? {} : { gx: 0.9, gy: 0.7 }) } } : {}) })) });
/* what somebody wears who has to stay in bed */
export const gown = (L) => ({ ...plainly(L), top: "gi", topC: "#c3d2cf", trimC: "#a9bcb8", over: "none", under: "none", coat: "none", neck: "none", tie: "none", hands: "none", hat: "none", mask: "none" });
export const pale = (L, q) => ({ ...L, skin: mix(L.skin, "#d9d4d0", q) });
/* a clipboard in somebody's hands, for pose.held */
export const clipboard = ({ F, I, near, h, sw, mid }) => { const x = (h[0][0] + h[1][0]) / 2, y = mid - 0.01; F([[x - sw * 0.5, y - 0.075, 1], [x + sw * 0.56, y - 0.062, 1], [x + sw * 0.5, y + 0.075, 1], [x - sw * 0.56, y + 0.062, 1]], "#8a6247", near()); F([[x - sw * 0.42, y - 0.06, 1], [x + sw * 0.48, y - 0.048, 1], [x + sw * 0.42, y + 0.063, 1], [x - sw * 0.48, y + 0.052, 1]], "#f3ecdc", near()); [0, 1, 2].forEach((i) => I([[x - sw * 0.3, y - 0.032 + i * 0.024, 1], [x + sw * (0.3 - (i % 2) * 0.16), y - 0.026 + i * 0.024, 1], [x + sw * (0.3 - (i % 2) * 0.16), y - 0.02 + i * 0.024, 1], [x - sw * 0.3, y - 0.026 + i * 0.024, 1]], "#9b8f7e", { plain: 1 })); };
/* dark clothes for a day of mourning */
/* what two people wear on their wedding day: white with a hood, or black with wide pants */
export const festive = (L, woman) => ({ ...plainly(L), waist: "none", top: "robe", under: "none", over: "none", neck: "none", tie: "none", hands: "none", mask: "none", coat: "haori", coatP: "none", topP: "none", feet: "sandals", ...(woman ? { topC: "#f7f1e6", trimC: "#c9574a", coatC: "#fbf7ee", legs: "long", legsC: "#f3ebdc", feetC: "#efe6d4", hat: "flower" } : { topC: "#2b2934", trimC: "#e9dfcc", coatC: "#201e28", legs: "wide", legsC: "#6b6874", feetC: "#2b2934", hat: "none" }) });
export const mourning = (L) => ({ ...plainly(L), topC: "#25222c", overC: "#2b2832", trimC: "#3c3843", coatC: "#1f1c26", legsC: "#211f28", neckC: "#3c3843", coat: L.coat === "medic" ? "haori" : /^r-/.test(L.coat || "") ? "cloak" : L.coat, over: ["vest", "r-vest", "armor", "straps", "scrolls", "strapvest", "shoulder"].includes(L.over) ? "none" : L.over, feetC: "#1f1c26", coatP: "none", topP: "none" });
void lt;
