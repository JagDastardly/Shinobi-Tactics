/* What stays on the field after a technique: fog that hides people, ash that waits for a spark, a wall of its own stuff, water around somebody who is
   held. The rules are in tactics/deeds.js; the same matters as in the techniques themselves (ui/actMatter.js), so that both look like one thing.
     air(x, a, b, k, t.a, T, seed, O)      a bank of something over one tile. O.mine: it belongs to the player's side
     floor(x, a, b, k, kind, T, seed)      what lies on the ground
     holding(x, a, b, k, u, T, front)      what holds somebody. Drawn behind them (front false) and in front of them
     coat(x, a, b, k, t, T, seed)          what a raised tile is made of */
import { cloud, lt, oval, rnd, scissors } from "./paper.js";
import { keep, put } from "./boardPieces.js";
import { hold } from "./acts.js";
import { matterOf, zig } from "./actMatter.js";
import "./actList.js";

const S = Math.sin, F = { flat: 1, plain: 1 };
const AIR = { mist: "mist", ash: "ash", poison: "poison", acid: "acidmist", steam: "boil", smoke: "smoke", dust: "gold", dark: "dark" };
/* One bank is cut once and then only pushed about, because there can be sixty of them. how: 0 the thick lower part, 1 the thin upper one */
const bank = (kind, v, how, r) => keep("bank" + kind + v + how + r, 132, 84, 66, 62, r, (g) => { const M = matterOf(AIR[kind] || kind), C = scissors(g, 70, { rough: 1 }); (how ? [[-14, -30, 25, 3], [16, -36, 21, 2], [0, -24, 30, 1]] : [[-22, -8, 30, 1], [24, -7, 29, 0], [0, -14, 40, 2], [4, 1, 42, 1]]).forEach(([x, y, w, c], i) => C.cut(cloud(x + (rnd(v, i) - 0.5) * 12, y + (rnd(i, v) - 0.5) * 6, w, w * 0.44, 9, 0.2), M.c[(c + v) % 4], { flat: i > 0 })); });
/* how much of what is behind it can still be seen: your own mist is thin for you, and that of an enemy is a wall */
export function air(x, a, b, k, q, T, seed, O) {
  const left = O.left === undefined ? 1 : Math.min(1, O.left), al = Math.min(1, (q.clear ? 0.16 : (O.mine ? 0.34 : 0.7) + 0.09 * ((q.th || 1) - 1)) * (0.25 + left * 0.75)), v = seed % 3, r = O.r || 2, d = S(T * 0.55 + seed * 1.7) * 9 * k; x.save(); x.globalAlpha = al; put(x, bank(q.m || q.k, v, 0, r), a + d + (rnd(seed, 5) - 0.5) * 16 * k, b + (4 + (rnd(seed, 6) - 0.5) * 11) * k, k); if (!O.low) { x.globalAlpha = al * (0.62 + 0.14 * (q.th || 1)); put(x, bank(q.m || q.k, (v + 1) % 3, 1, r), a - d * 1.2, b + S(T * 0.8 + seed) * 3 * k - 5 * (q.th || 1) * k, k); }
  if (["ash", "poison", "acid", "snow"].includes(q.k) || q.teeth) { const C = scissors(x, 60 * k, { rough: 1 }), M = matterOf(q.k === "ash" ? "ember" : q.k === "snow" ? "flake" : AIR[q.m || q.k] || q.m || "mist"); for (let i = 0; i < 2; i++) { const u = (T * (q.k === "snow" ? 0.3 : 0.4) + rnd(i, seed)) % 1, X = a + (rnd(seed, i) - 0.5) * 44 * k; x.globalAlpha = 1 - u; if (q.k === "ash") M.bit(C, X, b - u * 40 * k, 2.6 * k, T * 3 + i, i); else if (q.k === "snow") M.bit(C, X + S(T + i) * 5 * k, b - (1 - u) * 46 * k, 2.4 * k, T + i, i); else if (!q.teeth || q.k !== "mist") C.cut(cloud(X, b - (6 + u * 34) * k, 3.2 * k, 3.2 * k, 6, 0.1), M.c[3], F); }
    if (q.teeth && (Math.floor(T * 0.7) + seed) % 5 === 0) { const u = (T * 0.7) % 1, X = a + (u - 0.5) * 50 * k, h = S(u * 3.14) * 13 * k; x.globalAlpha = Math.min(1, h / (6 * k)); C.cut([[X - 7 * k, b + 2 * k], [X + 2 * k, b + 2 * k - h], [X + 6 * k, b + 2 * k]], "#3f5f74"); } } x.restore();
}
/* what somebody has left on the ground: it is worth walking around */
const GROUNDS = { spike: ["rock", 1], mud: ["mud", 0], web: ["thread", 0], honey: ["honey", 0], oil: ["honey", 0], sand: ["sand", 0], lava: ["lava", 0], black: ["blaze", 1], pool: ["shadow", 0], cut: ["wind", 0], ice: ["ice", 0], script: ["script", 0], mirror: ["ice", 0], nest: ["insect", 0], charge: ["lightning", 0] };
export function zone(x, a, b, k, z, T, seed, O) {
  const G = GROUNDS[z.k] || ["rock", 0], M = matterOf(z.k === "spike" && z.m ? z.m : G[0]), C = scissors(x, 60 * k, { rough: 1 }), al = Math.min(1, 0.3 + (O.left === undefined ? 1 : O.left)); x.save(); x.globalAlpha = al; if (z.k === "web") { for (let i = 0; i < 5; i++) { const q = i * 1.257 + seed; C.cut(zig(a, b, a + Math.cos(q) * 30 * k, b + S(q) * 15 * k, 1.5 * k, seed + i, 3), M.c[3]); } for (let i = 1; i < 3; i++) C.cut(zig(a - 11 * i * k, b, a + 11 * i * k, b + 2 * k, 1.2 * k, seed + i, 5), M.c[2], F); x.restore(); return; }
  if (z.k === "mirror") { for (let i = 0; i < 2; i++) { const X = a + (i ? 15 : -14) * k, y = b - 2 * k, h = (24 + 6 * rnd(seed, i)) * k; x.globalAlpha = al * 0.8; C.cut([[X - 7 * k, y], [X - 6 * k, y - h], [X + 5 * k, y - h - 4 * k], [X + 6 * k, y - 2 * k]], i ? "#bfe8f4" : "#d8f5fb"); C.cut([[X - 3 * k, y - 6 * k], [X, y - h + 4 * k], [X + 2 * k, y - h + 4 * k], [X - 1 * k, y - 6 * k]], "#ffffff", F); } x.restore(); return; }
  if (z.k === "pool") { C.cut(cloud(a, b, 33 * k, 16 * k, 10, 0.14), "#17121f", { flat: 1 }); C.cut(cloud(a - 3 * k, b - 1 * k, 24 * k, 11 * k, 9, 0.16), "#241b33", F); } else M.floor(C, a, b, 30 * k, 1, seed); if (z.k === "spike") for (let i = 0; i < 5; i++) { const X = a + (i - 2) * 11 * k + (rnd(seed, i) - 0.5) * 6 * k, y = b + (i % 2 ? 6 : -5) * k, h = (11 + 8 * rnd(i, seed)) * k; C.cut([[X - 4 * k, y], [X + (rnd(i, 3) - 0.5) * 5 * k, y - h], [X + 4 * k, y]], M.c[1 + (i % 2)]); }
  if (z.k === "black") for (let i = 0; i < 3; i++) M.tongue(C, a + (i - 1) * 15 * k, b + (i % 2) * 5 * k, (17 + 9 * rnd(seed, i)) * k, 14 * k, i + seed, T); if (z.k === "lava") for (let i = 0; i < 2; i++) { const u = (T * 0.5 + rnd(i, seed)) % 1; C.cut(cloud(a + (rnd(seed, i) - 0.5) * 34 * k, b + 2 * k - u * 5 * k, 5 * S(u * 3.1) * k + 0.4, 3.4 * S(u * 3.1) * k + 0.3, 7, 0.1), M.c[3], F); }
  if (z.k === "pool" || z.k === "mud" || z.k === "sand") { const u = (T * 0.35 + rnd(seed, 1)) % 1; x.globalAlpha = al * (1 - u); C.cut(cloud(a + 6 * k, b, (5 + 16 * u) * k, (2.500 + 7 * u) * k, 8, 0.1), M.c[2], F); if (z.k === "pool") for (let i = 0; i < 3; i++) { x.globalAlpha = al; M.tongue(C, a + (i - 1) * 14 * k, b + 2 * k, (9 + 6 * S(T * 1.6 + i * 2 + seed)) * k, 7 * k, i + seed, T); } }
  if (z.k === "cut") for (let i = 0; i < 4; i++) { const u = (T * 1.3 + i / 4) % 1; x.globalAlpha = al * S(u * 3.1); M.bit(C, a + (u - 0.5) * 58 * k, b - (4 + 24 * rnd(i, seed)) * k, 5 * k, u * 9 + i, i + 1); } if (z.k === "nest") for (let i = 0; i < 4; i++) M.bit(C, a + Math.cos(T * 1.7 + i * 1.6) * 18 * k, b - (5 + i * 5) * k + S(T * 3 + i) * 4 * k, 2.6 * k, T * 4 + i, i); x.restore();
}
/* somebody is under here */
export function mound(x, a, b, k, T) { const M = matterOf("earth"), C = scissors(x, 60 * k, { rough: 1 }), d = S(T * 7) * 1.2 * k; M.floor(C, a, b, 24 * k, 1, 3); [[-10, 7, 9], [9, 6, 8], [-1, 11, 12]].forEach(([X, h, w], i) => C.cut(cloud(a + X * k + d * (i - 1), b - h * 0.5 * k, w * k, h * k, 7, 0.24), M.c[1 + (i % 2)])); }
const LIES = { water: "water", earth: "earth", charge: "lightning", wind: "wind", ice: "ice", black: "blaze", mud: "mud", sand: "sand", blood: "blood" };
export function floor(x, a, b, k, kind, T, seed) {
  const M = matterOf(LIES[kind] || "fire"), C = scissors(x, 60 * k, { rough: 1 }); x.save(); M.floor(C, a, b, 30 * k, 1, seed + (kind === "charge" ? Math.floor(T * 7) : 0));
  if (kind === "charge") { const f = Math.floor(T * 6 + seed); if (f % 3 === 0) C.cut(zig(a - 14 * k, b - 2 * k, a + 14 * k * rnd(f, 1), b - 16 * k * rnd(1, f), 1.6 * k, f, 4), M.c[2], F); }
  if (kind === "wind") for (let i = 0; i < 2; i++) { const u = (T * 0.8 + rnd(i, seed)) % 1; M.bit(C, a + (u - 0.5) * 60 * k, b - (6 + 16 * S(u * 3.1)) * k, 4 * k, u * 9 + i, i + 1); }
  x.restore();
}
/* black fire does not go out, and it stands higher than other fire */
export function burning(x, a, b, k, T, seed, front) { const M = matterOf("blaze"), C = scissors(x, 60 * k, { rough: 1 }); for (let i = 0; i < 4; i++) M.tongue(C, a + (i - 1.5) * 13 * k, b + (front ? 6 : -2) * k, (18 + 12 * rnd(seed, i)) * k, 14 * k, i + seed, T); }

/* on the ground around the feet of whoever is held, and over them */
export function holding(x, a, b, k, u, T) {
  const h = u.grip; if (!h) return; const M = matterOf(h.m === "chest" ? "wood" : h.m), C = scissors(x, 60 * k, { rough: 1 }), lv = h.lv || 3; x.save(); if (["liquid", "melt"].includes(M.kind)) x.globalAlpha = 0.92; hold({ C, M, lv, n: (p, q) => Math.max(0, Math.round(p + (q - p) * ((lv - 1) / 4))) }, a, b + 4 * k, 27 * k * (u.look === "beastRaw" ? 2 : 1), Math.min(1, 0.4 + (T - (h.seen || 0)) * 1.4), 0, h.how || M.kind, T); x.restore();
}
/* mud, ice, wood, steel: the sides of a wall that somebody has raised */
export function coat(x, pts, k, m, seed, lv) {
  if (m === "gate") { const C = scissors(x, 60 * k, { rough: 1 }), [t, r, bt, l] = pts.top, h = pts.h, side = (a, b, c1, c2) => { C.cut([a, b, [b[0], b[1] + h], [a[0], a[1] + h]], c1); for (let i = 1; i < 4; i++) { const p = [a[0] + ((b[0] - a[0]) * i) / 4, a[1] + ((b[1] - a[1]) * i) / 4]; C.cut([[p[0] - 0.7 * k, p[1] + h * 0.1], [p[0] + 0.7 * k, p[1] + h * 0.1], [p[0] + 0.7 * k, p[1] + h], [p[0] - 0.7 * k, p[1] + h]], c2, F); } [0.3, 0.72].forEach((q) => C.cut([[a[0], a[1] + h * q], [b[0], b[1] + h * q], [b[0], b[1] + h * q + 2.4 * k], [a[0], a[1] + h * q + 2.4 * k]], c2, F)); };
    side(l, bt, "#8a3a30", "#4a1c18"); side(bt, r, "#6e2c25", "#3a1512"); if (seed % 2 === 0) { const X = (l[0] + bt[0]) / 2, Y = (l[1] + bt[1]) / 2 + h * 0.5; C.cut(oval(X, Y, 6.4 * k, 6.8 * k), "#c9543a"); [-1, 1].forEach((q) => { C.cut(oval(X + q * 2.4 * k, Y - 1.4 * k, 1.4 * k, 1.1 * k), "#ffe08a", F); C.cut([[X + q * 2.6 * k, Y - 5.6 * k], [X + q * 5 * k, Y - 11 * k], [X + q * 5.2 * k, Y - 4 * k]], "#fff0d0"); }); C.cut([[X - 3 * k, Y + 1.8 * k], [X + 3 * k, Y + 1.8 * k], [X, Y + 4.6 * k]], "#2f1512", F); }
    const o = 5 * k, up = 7 * k; C.cut([[l[0] - o, l[1] + 1 * k], [bt[0], bt[1] + o * 0.6], [bt[0], bt[1] - up], [l[0] + o, l[1] - up]], "#4a4652"); C.cut([[bt[0], bt[1] + o * 0.6], [r[0] + o, r[1] + 1 * k], [r[0] - o, r[1] - up], [bt[0], bt[1] - up]], "#383440"); C.cut([[t[0], t[1] - up], [r[0] - o, r[1] - up], [bt[0], bt[1] - up], [l[0] + o, l[1] - up]], "#5e5968"); return; }
  const M = matterOf(m), C = scissors(x, 60 * k, { rough: 1 }), [t, r, bt, l] = pts.top, h = pts.h; const see = ["ice", "crystal", "glass"].includes(m) ? 0.82 : 0.96; x.save(); x.globalAlpha = see;
  C.cut([l, bt, [bt[0], bt[1] + h], [l[0], l[1] + h]], M.c[1]); C.cut([bt, r, [r[0], r[1] + h], [bt[0], bt[1] + h]], M.c[0]); C.cut([t, r, bt, l], M.c[2]); x.globalAlpha = 1;
  for (let i = 1; i <= Math.min(3, lv || 1); i++) { const y = (h * i) / (Math.min(3, lv || 1) + 1); C.cut(zig(l[0] + 2 * k, l[1] + y, bt[0] - 1 * k, bt[1] + y, 0.8 * k, seed + i, 5), M.c[0], F); C.cut(zig(bt[0] + 1 * k, bt[1] + y, r[0] - 2 * k, r[1] + y, 0.8 * k, seed + i + 3, 5), lt(M.c[0], 0.16), F); }
  if (M.kind === "wood" || M.kind === "stone") for (let i = 0; i < 3; i++) M.tongue(C, l[0] + (r[0] - l[0]) * (0.24 + i * 0.26), (t[1] + bt[1]) / 2 + (i % 2) * 4 * k, (8 + 5 * rnd(seed, i)) * k * (0.6 + 0.12 * (lv || 1)), 9 * k, seed + i, 0.4); x.restore();
}
