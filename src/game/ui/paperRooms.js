/* A room of the villages, from the first Kage to the day they become cities: posts and beams, plaster, paper that slides, and a floor of boards. Every country builds it with what it has.
     paperHall(C, g, w, h, H, o)   H: HALL in ui/sceneMaker.js. o: { time, look, bare }. look(f, x, y): draws the country inside the opening f
   The upper third is cut off in a low picture, so everything that says where you are hangs lower than it would */
import { dk, limb, lt, mix, oval, smooth } from "./paper.js";
import { boxy } from "./placeParts.js";

const LINE = { flat: 1, plain: 1 };
/* windows: paper on both sides of an opening, a round one with a lattice, an arch of clay with a wooden grille, or a long one high up in a stone wall */
function opening(C, x, y, H, night, look) {
  const wd = H.wood, wl = lt(wd, 0.16), paper = night ? "#aab0c4" : "#f6efdc", grid = (a, b, c, d, n, m) => { C.cut(boxy(a, b, c, d), paper); for (let i = 0; i <= n; i++) C.cut(boxy(a + ((c - 3.4) * i) / n, b, 3.4, d), wl, { hold: 0.3 }); for (let i = 0; i <= m; i++) C.cut(boxy(a, b + ((d - 3.4) * i) / m, c, 3.4), wl, { hold: 0.3 }); };
  if (H.win === "round") { const r = 53; C.cut(oval(x, y, r + 10, r + 10), wd); look(oval(x, y, r, r), x, y); [-0.52, -0.18, 0.18, 0.52].forEach((d) => { const q = Math.sqrt(1 - d * d) * r; C.cut(limb([[x + d * r, y - q], [x + d * r, y + q]], [3.4, 3.4]), wl, { hold: 0.3 }); }); [-0.36, 0.36].forEach((d) => { const q = Math.sqrt(1 - d * d) * r; C.cut(limb([[x - q, y + d * r], [x + q, y + d * r]], [3.4, 3.4]), wl, { hold: 0.3 }); }); return; }
  if (H.win === "arch") { const f = (k) => smooth([[x - 42 - k, y + 50 + k * 0.6, 1], [x - 42 - k, y - 8], [x - 26 - k * 0.7, y - 42 - k * 0.7], [x, y - 58 - k, 1], [x + 26 + k * 0.7, y - 42 - k * 0.7], [x + 42 + k, y - 8], [x + 42 + k, y + 50 + k * 0.6, 1]]); C.cut(f(11), dk(H.wall, 0.16)); look(f(0), x, y); C.inside(f(0), () => { for (let i = -3; i <= 3; i++) C.cut(boxy(x + i * 13 - 1.6, y - 62, 3.2, 116), wd, { hold: 0.3 }); [-18, 16].forEach((d) => C.cut(boxy(x - 46, y + d, 92, 3.2), wd, { hold: 0.3 })); }); C.cut(boxy(x - 60, y + 54, 120, 9), wd); return; }
  if (H.win === "slit") { C.cut(boxy(x - 112, y - 34, 224, 66), wd); look(boxy(x - 46, y - 26, 92, 50), x, y); grid(x - 104, y - 26, 60, 50, 3, 2); grid(x + 44, y - 26, 60, 50, 3, 2); C.cut(limb([[x, y - 26], [x, y + 24]], [4, 4]), wl, { hold: 0.3 }); C.cut(boxy(x - 120, y + 32, 240, 8), wl); return; }
  C.cut(boxy(x - 104, y - 52, 208, 106), wd); look(boxy(x - 44, y - 44, 88, 90), x, y); grid(x - 96, y - 44, 54, 90, 2, 3); grid(x + 42, y - 44, 54, 90, 2, 3); C.cut(boxy(x - 112, y + 54, 224, 9), wl);
}
export function paperHall(C, g, w, h, H, o) {
  const wd = H.wood, night = o.time === "night" || o.time === "evening", F = h * 0.69, low = 238, floor = mix(H.floor, wd, 0.36); C.cut(boxy(-10, -10, w + 20, F + 10), H.wall);
  /* what the lower half of the wall is made of */
  if (H.on === "blocks") { for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) C.cut(boxy(w * (i * 0.125 - (r % 2) * 0.0625) + 2, r * 44 + 2, w * 0.125 - 4, 40), (i * 3 + r) % 4 ? H.wall : dk(H.wall, 0.07), { hold: 0.3 }); }
  else if (H.on === "bands") { C.cut(boxy(-10, low, w + 20, F - low), mix(H.wall, H.trim, 0.2)); C.cut(boxy(-10, low - 9, w + 20, 9), H.trim); for (let i = 0; i < 24; i++) C.cut([[i * 44 + 8, low - 12], [i * 44 + 17, low - 22], [i * 44 + 26, low - 12]], H.trim, { hold: 0.3 }); }
  else { const b = mix(H.wall, wd, H.on === "paper" ? 0.42 : 0.34); for (let i = 0; i < 27; i++) C.cut(boxy(i * 39 - 10, low, 40, F - low + 4), i % 2 ? b : dk(b, 0.06), { hold: 0.3 }); C.cut(boxy(-10, low - 8, w + 20, 10), wd); }
  if (H.on === "pipes") [[104, 9], [118, 6]].forEach(([y, r]) => { C.cut(limb([[-10, y], [w + 10, y]], [r, r]), y < 110 ? "#a0693f" : "#5d6a70"); [180, 640, 880].forEach((x) => C.cut(boxy(x, y - r * 0.8, 9, r * 1.6), "#4b565c", { hold: 0.4 })); });
  [0.226, 0.774].forEach((a) => opening(C, w * a, 176, H, night, o.look));
  /* posts and beams. A stone house has only the beams */
  if (H.on !== "blocks") [0.0, 0.44, 0.545, 0.985].forEach((a) => C.cut(boxy(w * a - 4, -10, 17, F + 10), wd)); C.cut(boxy(-10, -10, w + 20, 26), dk(wd, 0.12)); C.cut(boxy(-10, 88, w + 20, 11), wd); for (let i = 0; i < 12; i++) C.cut(boxy(i * 90 - 12, 16, 7, 72), mix(wd, H.wall, 0.25), { hold: 0.3 }); C.cut(boxy(-10, F - 6, w + 20, 13), dk(wd, 0.08));
  C.cut(boxy(-10, F + 5, w + 20, h - F + 10), floor);
  if (H.on === "blocks" || H.on === "bands") { for (let i = 0; i < 4; i++) { const y = F + 14 + i * i * 6 + i * 13; C.cut(limb([[-10, y], [w + 10, y]], [1.8, 1.8]), dk(floor, 0.16), LINE); } for (let i = -1; i < 9; i++) C.cut(limb([[w * (0.06 + i * 0.128), F + 8], [w * (-0.09 + i * 0.17), h + 8]], [1.8, 2.4]), dk(floor, 0.16), LINE); }
  else for (let i = 0; i < 7; i++) { const y = F + 13 + i * i * 3 + i * 9; C.cut(limb([[-10, y], [w + 10, y]], [1.6, 1.8]), dk(floor, 0.18), LINE); for (let j = 0; j < 5; j++) { const x = ((j * 233 + i * 131) % 1040) - 20; C.cut(limb([[x, y], [x, y + 10 + i * 6]], [1.6, 1.6]), dk(floor, 0.18), LINE); } }
  /* a woven rug where the houses are made of clay, and mats where they are made of paper */
  if (H.on === "bands") { C.cut([[210, F + 34], [790, F + 34], [862, F + 104], [138, F + 104]], H.trim, { hold: 0.5 }); C.cut([[232, F + 42], [768, F + 42], [828, F + 96], [172, F + 96]], lt(H.trim, 0.42), { flat: 1 }); for (let i = 0; i < 11; i++) C.cut([[258 + i * 47, F + 69], [276 + i * 47, F + 57], [294 + i * 47, F + 69], [276 + i * 47, F + 82]], H.trim, LINE); }
  if (night) {
    g.save(); g.globalCompositeOperation = "multiply"; const q = g.createRadialGradient(w * 0.06, 262, 20, w * 0.06, 262, w * 0.95), dark = o.time === "night"; q.addColorStop(0, "#fff4dd"); q.addColorStop(0.35, dark ? "#d3bdb4" : "#f2dcc8"); q.addColorStop(1, dark ? "#7d7fa8" : "#c5aab0"); g.fillStyle = q; g.fillRect(0, 0, w, h); g.restore();
    /* a paper lantern on the floor, in the corner */
    const x = w * 0.055, y = F + 34; C.cut(oval(x, y + 2, 26, 5), "rgba(20,10,30,.25)", LINE); C.cut(boxy(x - 19, y - 78, 38, 74), "#ffdf9c"); C.cut(oval(x, y - 34, 11, 17), "#fff6dc", LINE); [-21, 17].forEach((d) => C.cut(boxy(x + d, y - 82, 4.4, 82), "#4f3829")); [-82, -56, -30, -6].forEach((d) => C.cut(boxy(x - 20, y + d, 40, 3.4), "#4f3829", { hold: 0.3 })); const z = g.createRadialGradient(x, y - 40, 4, x, y - 40, 170); z.addColorStop(0, "rgba(255,205,120,.42)"); z.addColorStop(1, "rgba(255,205,120,0)"); g.fillStyle = z; g.fillRect(x - 170, y - 210, 340, 340);
  }
}
