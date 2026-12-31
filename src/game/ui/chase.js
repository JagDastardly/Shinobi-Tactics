/* A chase, told like a film: five short pictures and an end, and nothing in it goes round and round.
     drawChase(g, w, h, o)   o: { cut, who: [{ L, moods }], back: a canvas with the country behind them, tint: [dark, light] of the country, rush: what goes past there (ui/rush.js), t, land, night, seed }
     PLAN   pass    the camera lies still, close to the ground. For a moment nothing happens, and then they are there and gone again
            along   it runs along with them, and everything between us and them tears past
            foot    where a foot comes down
            eyes    one of them, for a second
            ahead   it flies between the trees, right behind whoever is running away
            leap    the end: ui/leap.js
     cut:   "split" and "ground": somebody is after somebody   "grass": you are the one who is being chased, and the camera is closer
   Speed is shown by what goes past, by how long somebody stays in the air, and by what is left where they have been. The faces are serious, and small.
   A picture of somebody who runs is drawn in eighteen poses, and each of them is a little blurred in the direction of the run. They are kept (sprites), so that it costs almost nothing */
import { clang, flying, weaponOf } from "./weapons.js";
import { cue } from "./cue.js";
import { LEAP, leap } from "./leap.js";
import { FLOOR, KINDS, ahead, air, cl, front, lands, lines, rays, side, sliver, under } from "./rush.js";
import { drawSide } from "./sideRun.js";
import { drawLook, headOf, heightOf } from "./figures.js";
import { lazy, mix, rnd } from "./paper.js";

/* the light of every country, and what whips past in front of the camera there */
export const TINTS = {
  konoha: { tint: ["#1d4a3f", "#dcefd9"], road: "#b79a68", dust: "#e2d3ae", land: ["#17361f", "#22502b", "#0e2616"] }, suna: { tint: ["#7a4a22", "#fff0cc"], road: "#d9b271", dust: "#f3dfb2", land: ["#c98f4a", "#e0b676", "#a86f32"] }, kiri: { tint: ["#27454f", "#e4efef"], road: "#7f9a97", dust: "#dfeaea", land: ["#24403c", "#3a5a52", "#16302e"] },
  kumo: { tint: ["#4a4370", "#efe9fb"], road: "#9a92b8", dust: "#efeaf8", land: ["#5a5486", "#7a74a4", "#3c3766"] }, iwa: { tint: ["#6b3a28", "#f6dcc6"], road: "#b07a56", dust: "#e8c8a8", land: ["#6a3f2c", "#8f5a3e", "#4a2a1e"] }, ame: { tint: ["#26343c", "#c9dadd"], road: "#56676c", dust: "#b9cccf", land: ["#2c3c42", "#465a60", "#1b282e"] },
  taki: { tint: ["#1f5560", "#e2f6f2"], road: "#9aa884", dust: "#dcebe4", land: ["#1c4a34", "#2f6a48", "#12332a"] }, kusa: { tint: ["#3d5a24", "#f0f7d2"], road: "#a9a262", dust: "#e8e6b4", land: ["#2c4a1c", "#4a7030", "#1c3212"] }, yu: { tint: ["#7a3a34", "#ffeee4"], road: "#c0a084", dust: "#fbeee4", land: ["#8c3a2c", "#b85a3c", "#5e241c"] },
  oto: { tint: ["#3f3558", "#e6def0"], road: "#8a8468", dust: "#d8d2cc", land: ["#33402c", "#50603e", "#20291c"] }, uzu: { tint: ["#20536a", "#e8f4ea"], road: "#d2bd8a", dust: "#f0e6c8", land: ["#2c6070", "#4b8494", "#183e4c"] }, yuki: { tint: ["#3c5570", "#ffffff"], road: "#e4edf3", dust: "#ffffff", land: ["#c8d8e6", "#eef5fa", "#9ab2c8"] }, iron: { tint: ["#3c4a5c", "#f6fafc"], road: "#dfe6ec", dust: "#ffffff", land: ["#b8c8d6", "#e6eef4", "#8aa0b4"] },
};
/* two long bounds, nine pictures each: the push, a pose that is held in the air, and one foot that lands */
const POSES = 18, canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export function sprites(L, size, way, mood, more) {
  const W = size * 1.75, H = size * 1.15, out = lazy(POSES, (i) => { const one = canvas(W, H), x = one.getContext("2d"); const n = 4; for (let j = n - 1; j >= 0; j--) { const c = canvas(W, H), y = c.getContext("2d"); y.translate(W * 0.54, H * 0.93); drawSide(y, L, size, { p: (i - j * 0.24) / POSES, way: way === "dash" ? "bound" : way, mood, ...more }); x.globalAlpha = j ? 0.2 : 1; x.drawImage(c, -j * size * 0.02, 0); }
    /* whatever is far from the body is torn along by the speed */ const s = canvas(W, H), q = s.getContext("2d"); for (let k = 5; k > 0; k--) { q.globalAlpha = 0.07; q.drawImage(one, -k * size * 0.028, 0); } q.globalAlpha = 1; q.drawImage(one, 0, 0); return s; });
  return { l: out, w: W, h: H };
}
/* thin bright and dark lines that shoot past */
export function streaks(g, w, h, t, o) { for (let i = 0; i < o.n; i++) { const y = rnd(i, 3) * h, len = (0.25 + rnd(i, 5) * 0.75) * w * 0.8, v = (1.6 + rnd(i, 7) * 1.8) * w * o.v, x = w + len - ((t * v + rnd(i, 9) * (w + len * 2)) % (w + len * 2)); g.globalAlpha = 0.12 + rnd(i, 11) * 0.34; g.fillStyle = rnd(i, 13) > 0.4 ? o.light : o.dark; g.fillRect(o.left ? w - x - len : x, y, len, 0.8 + rnd(i, 17) * (o.big || 3.4)); } g.globalAlpha = 1; }

/* ---------- where somebody is in the bound they are in ---------- */
const BEAT = 9, soft = (q) => q * q * (3 - 2 * q), DOWN = 0.9;
/* n: which bound, q: how far in it, y: how high (in heights of the picture), a: how the body is turned, since: seconds since the last foot came down, last: where that was */
export function bound(o, t, k, fps) { const J = KINDS[o.rush].J, u = (t * fps + k) / BEAT, n = Math.floor(u), q = u - n, hi = (i) => (rnd(i, 91) - 0.5) * J * 0.9, up = Math.min(1, q / DOWN), y = hi(n) + (hi(n + 1) - hi(n)) * soft(up) + Math.sin(up * Math.PI) * J, since = q >= DOWN ? ((q - DOWN) * BEAT) / fps : ((q + 1 - DOWN) * BEAT) / fps; return { n, q, y, a: -Math.cos(up * Math.PI) * J * 0.75, since, foot: q >= DOWN ? n + 1 : n, floor: hi(q >= DOWN ? n + 1 : n), next: ((DOWN - q) * BEAT) / fps, then: hi(n + 1), i: Math.floor((u % 2) * BEAT) % POSES }; }
/* lines that hang on somebody, like the tail of a comet */
function tail(g, x, y, s, c, t, a, len) { g.fillStyle = c; for (let i = 0; i < 7; i++) { const f = Math.floor(t * 18), q = (i + 0.5) / 7; g.globalAlpha = a * (0.4 + rnd(i, f % 9) * 0.6); const l = s * len * (0.5 + rnd(i, 3 + (f % 7)) * 0.8); sliver(g, x - s * 0.1 - l, y - s * (0.12 + q * 0.6), l, s * 0.012 * (1 + rnd(i, 5))); } g.globalAlpha = 1; }
function runner(g, w, h, o, K, S, x, B, y0, t, v, tilt) { const y = y0 - B.y * h, s = S.h / 1.15; /* what the last foot has left goes backward with the ground */ const px = x + s * 0.18 - B.since * v * w; lands(g, w, h, o, px, y0 - B.floor * h, s, B.since / 0.62); tail(g, x, y, s, o.tint[1], t, 0.42, 1.3); g.save(); g.translate(x, y); g.rotate(B.a + (tilt || 0)); g.drawImage(S.l[B.i], -S.w * 0.54, -S.h * 0.93); g.restore(); }
const mirror = (g, S, i, x, y, a) => { g.save(); g.translate(x, y); g.scale(1, -0.62); g.globalAlpha = a; g.drawImage(S.l[i], -S.w * 0.54, -S.h * 0.93); g.restore(); };
/* somebody who is so fast that one only sees where they have been */
function blur(g, S, i, x, y, s, len, c, a) { for (let k = 0; k < 9; k++) { g.globalAlpha = a * (0.1 + 0.5 * Math.pow(1 - k / 9, 2)); g.drawImage(S.l[i], x - S.w * 0.54 - k * len * 0.11, y - S.h * 0.93, S.w * 1.25, S.h); } g.fillStyle = c; for (let k = 0; k < 16; k++) { g.globalAlpha = a * (0.3 + rnd(k, 3) * 0.6); sliver(g, x - len * (0.5 + rnd(k, 5) * 0.8), y - s * (0.04 + rnd(k, 7) * 0.8), len * (0.5 + rnd(k, 9) * 0.6), s * (0.006 + rnd(k, 11) * 0.02)); } g.globalAlpha = 1; }

/* ---------- the pictures ---------- */
/* what somebody has in their hand while they run. Whoever runs after somebody they love has nothing in it */
const own = (K, key, q) => K["w" + key] || (K["w" + key] = K.bare ? { L: q.L, more: undefined } : (() => { const w = weaponOf(q.L); return { L: w.L, k: w.k, more: { hold: [{ k: w.k }] } }; })());
const spr = (K, key, q, size, more) => K[key] || (K[key] = (() => { const w = own(K, key, q); return sprites(w.L, size, "dash", (q.moods || [q.mood])[0], more || w.more); })());
/* what is thrown on the way: [when, how it leaves the hand, whether it is struck away or misses]. It is struck away behind their back, without looking */
const THROWN = [[0.16, "shuriken", 1, 0.1], [0.3, "shuriken", 1, -0.04], [0.44, "kunai", 1, 0.02], [1.62, "kunai", 0, 0.34]], AIR = 0.17;
function throws(g, w, h, o, a, b, s, t, v) {
  THROWN.forEach(([at, k, stop, up], n) => { const q = (t - at) / AIR; if (q < 0) return; const x0 = a[0] + s * 0.3, y0 = a[1] - s * 0.46, x1 = b[0] - s * 0.3 + (stop ? 0 : s * 0.5), y1 = b[1] - s * (0.42 + up), x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q; if (q < 1 || (!stop && q < 2)) { flying(g, k, x, y, s, k === "shuriken" ? t * 40 + n : Math.atan2(y1 - y0, x1 - x0), { blur: [(x1 - x0) * 0.35, (y1 - y0) * 0.35] }); return; } if (!stop) return;
    const u = t - at - AIR; clang(g, x1 - u * v * w * 0.35, y1, h * 0.075, u / 0.4, -2.2); if (u < 0.5) flying(g, k, x1 - u * v * w * 0.8, y1 - h * (0.9 * u - 1.5 * u * u) * (n % 2 ? 1 : 1.5), s, -t * 34 - n); });
}
export const PLAN = [["pass", 1.45], ["along", 2.05], ["foot", 0.42], ["eyes", 0.72], ["ahead", 1.86]];
/* how far the camera has come: it is never equally fast */
const come = (t) => t + 0.12 * Math.sin(t * 2.7) + 0.05 * Math.sin(t * 6.1);
const footOf = (K, q, w, h) => K.foot || (K.foot = lazy(8, (i) => { const c = canvas(w * 1.6, h * 1.3), x = c.getContext("2d"); x.translate(w * 0.9, h * 1.2); drawSide(x, q.L, h * 2.7, { p: ((i < 4 ? 0.74 + i * 0.075 : 0.01 + (i - 4) * 0.06) % 1) / 2 + (i < 4 ? 0 : 0.5), way: "bound", mood: (q.moods || [q.mood])[0] }); return c; }));
const farOf = (K, B, h) => K.far || (K.far = sprites(B.L, h * 0.44, "dash", (B.moods || [B.mood])[0]));
const SHOTS = {
  pass(g, w, h, o, K, t, n) {
    const A = o.who[0], B = o.who[1], at = [0.5, 0.86], q0 = cl((t - n + 0.24) / 0.24), pan = q0 * q0 * q0 * w * 0.5, gust = [at[0], B ? at[1] : at[0]].reduce((m, a, i) => (i && !B ? m : Math.max(m, t > a ? Math.exp(-(t - a) * 3.4) : 0)), 0), sh = gust * h * 0.016, f = Math.floor(t * 24);
    g.save(); g.translate(w / 2 + (rnd(f, 3) - 0.5) * sh - pan * 0.3, h / 2 + (rnd(f, 5) - 0.5) * sh); const z = 1.16 + t * 0.03; g.scale(z, z); g.rotate(-0.045); g.translate(-w / 2, -h * 0.56);
    /* it creeps, so that one feels the calm */ side(g, w, h, o, K, 3.1 + t * 0.012 + q0 * q0 * 0.5, t, 1); const y = h * (KINDS[o.rush].floor === "deep" ? 0.72 : FLOOR + 0.05);
    const go = (q, key, a, s, yy) => { const u = (t - a) / 0.2; if (u > -0.02 && u < 1.25) { const S = spr(K, key, q, h * s), x = -w * 0.35 + u * w * 1.75; blur(g, S, 6, x, yy - Math.sin(cl(u) * Math.PI) * h * 0.05, h * s, w * 0.6, o.tint[1], 1); } const v = (t - a - 0.08) / 0.7; for (let i = 0; i < 4; i++) lands(g, w, h, o, w * (0.16 + i * 0.24), yy, h * s * 1.2, cl(v - i * 0.06)); if (v > 0 && v < 1) { g.fillStyle = o.tint[1]; for (let i = 0; i < 12; i++) { g.globalAlpha = (1 - v) * 0.5; sliver(g, w * (rnd(i, 7) * 1.1 - 0.2) + v * w * 0.2, yy - h * s * rnd(i, 9) * 0.7, w * (0.2 + rnd(i, 11) * 0.3), h * 0.006 * (1 - v) + 0.5); } g.globalAlpha = 1; } };
    if (B) { go(B, "pb", at[0], 0.62, y); go(A, "pa", at[1], 0.68, y + h * 0.03); } else go(A, "pa", at[0], 0.66, y);
    /* what stands near is bent by it, and comes back */ g.save(); const bend = gust * 0.5 * Math.sin(Math.min(1.6, (1 - gust) * 9 + 0.6)); g.transform(1, 0, -bend, 1, bend * h * 1.05, 0); front(g, w, h, o, K, 1.37 + t * 0.01, 1); g.restore(); air(g, w, h, o, gust > 0.02 ? 1.2 + (1 - gust) * 0.5 : t * 0.04, t, gust > 0.02 ? 26 : 5); g.restore();
    if (q0 > 0.2) { lines(g, w, h, t * 1.4, o.tint[1], 26, q0 * 0.9, 5); } },
  along(g, w, h, o, K, t, n) {
    const A = o.who[0], B = o.who[1], near = o.cut === "grass", d = come(t) * 1.02 + 7, v = 2.0, fps = 13, q = t / n, s1 = h * (near ? 0.78 : 0.6), y0 = h * (KINDS[o.rush].floor === "deep" ? 0.8 : FLOOR + 0.07), Ba = bound(o, t + 1, 0, fps), Bb = B && bound(o, t + 1.1, 5, fps);
    /* the camera is held by somebody who runs as well: it comes after them, a little late */ const lead = B ? Bb : Ba, cy = -(lead.y - 0.04) * h * 0.45, z = 1.08 + q * 0.12, roll = (near ? 0 : -0.05) + Math.sin(t * 2.1) * 0.014; g.save(); g.translate(w / 2, h / 2); g.rotate(roll); g.scale(z, z); g.translate(-w / 2 + Math.sin(t * 3.1) * w * 0.006, -h / 2 - cy + Math.sin(t * 7.3) * h * 0.005); side(g, w, h, o, K, d, t); lines(g, w, h * 0.78, d, o.tint[1], 13, 0.4, 17);
    const S1 = B && spr(K, "sb", B, s1), S2 = spr(K, "sa", A, s1 * 1.04), xb = w * (0.7 + Math.sin(t * 1.7) * 0.025 + q * 0.02), gone = 0.62, back = 0.17, u = B ? (t - n * gone) / back : -1, xa0 = B ? w * (0.2 + t * 0.022) : w * (0.44 + q * 0.12), xa = u >= 1 ? w * (0.4 + (t - n * gone - back) * 0.05) : xa0, base = y0 + h * 0.03;
    const land = (x, b, y, s) => { /* the next thing they step on comes toward them */ const k = x + s * 0.18; [[-b.since, b.floor, b.foot], [b.next, b.then, b.foot + 1]].forEach(([dt, f, i]) => { if (dt < 0.9) under(g, w, h, o, K, k + dt * v * w, y - f * h, s, i); }); };
    if (B) land(xb, Bb, y0, s1); land(xa, Ba, base, s1); if (KINDS[o.rush].floor === "water") { if (B) mirror(g, S1, Bb.i, xb, y0 + Bb.y * h * 0.6, 0.24); if (u < 0 || u >= 1) mirror(g, S2, Ba.i, xa, base + Ba.y * h * 0.6, 0.26); }
    if (B) runner(g, w, h, o, K, S1, xb, Bb, y0, t, v); if (u < 0 || u >= 1) runner(g, w, h, o, K, S2, xa, Ba, base, t, v); else { /* one step that nobody can see */ const x = xa0 + (w * 0.4 - xa0) * u; blur(g, S2, Ba.i, x + w * 0.05, base - Ba.y * h, s1, w * 0.26, o.tint[1], 1); }
    if (u >= 0 && u < 3.4) { /* and what is left where they were */ const a = u / 3.4, x = xa0 - (t - n * gone) * v * w * 0.4; g.strokeStyle = o.tint[1]; g.lineWidth = h * 0.012 * (1 - a); g.globalAlpha = 1 - a; g.beginPath(); g.ellipse(x, base - Ba.y * h - s1 * 0.4, s1 * a * 0.34, s1 * (0.2 + a * 0.5), 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
    if (B && !K.bare && o.cut !== "grass") throws(g, w, h, o, [xa, base - Ba.y * h], [xb, y0 - Bb.y * h], s1, t, v); front(g, w, h, o, K, d); air(g, w, h, o, d, t, 24); g.restore(); lines(g, w, h, d * 1.5, "#ffffff", 5, 0.5, 29); },
  foot(g, w, h, o, K, t, n) {
    const q = o.who[0], S = footOf(K, q, w, h), hit = n * 0.4, d = 11 + come(t) * 0.8, i = t < hit ? Math.min(3, Math.floor((t / hit) * 4)) : Math.min(7, 4 + Math.floor(((t - hit) / (n - hit)) * 4)), a = (t - hit) / 0.5, k = t > hit ? Math.exp(-(t - hit) * 12) : 0, y0 = h * 0.84;
    g.save(); g.translate(0, k * h * 0.05 * (Math.floor(t * 30) % 2 ? 1 : -1)); g.save(); g.translate(w / 2, y0); g.scale(1.9, 1.9); g.rotate(0.05); g.translate(-w / 2, -h * FLOOR); side(g, w, h, o, K, d, t); g.restore(); under(g, w, h, o, K, w * 0.56, y0, h * 0.9, 1); if (t > hit) lands(g, w, h, o, w * 0.56, y0, h * 1.5, a); g.drawImage(S[i], -w * 0.4 + (t - hit) * (t > hit ? w * 1.1 : w * 0.2), y0 - h * 1.2 - (t > hit ? (t - hit) * h * 0.7 : 0)); if (t > hit) lands(g, w, h, o, w * 0.6, y0 + h * 0.03, h * 1.9, a * 0.9); g.restore(); lines(g, w, h, d * 1.6, o.tint[1], 16, 0.7, 37); },
  eyes(g, w, h, o, K, t, n) { const i = o.who[1] && o.cut === "grass" ? 1 : 0, d = 13 + come(t); g.save(); g.translate(w / 2, h / 2); g.scale(1.6, 1.6); g.translate(-w / 2, -h / 2); side(g, w, h, o, K, d, t); front(g, w, h, o, K, d); g.restore(); lines(g, w, h, d, o.tint[1], 30, 0.6, 41); closeUp(g, w, h, o, K, t, o.tint[0], o.tint[1], { at: -0.02, i, stay: n + 0.04, big: 1, key: "run" }); },
  ahead(g, w, h, o, K, t, n) {
    const q = t / n, d = 17 + come(t) * 1.05 + q * q * 0.5, B = o.who[1] || null, fps = 11, sw = Math.sin(t * 2.6 + 0.6), cx = w * (0.5 + sw * 0.05), cy = h * 0.5, b = B && bound(o, t + 2, 0, fps), x = cx + Math.sin(t * 3.5 + 1.2) * w * 0.11, size = h * 0.44, S = B && farOf(K, B, h);
    g.save(); g.translate(w / 2, h / 2); g.rotate(sw * -0.075); const z = 1.12 + q * 0.16; g.scale(z, z); g.translate(-w / 2, -h / 2 + Math.sin(t * 9) * h * 0.008); ahead(g, w, h, o, K, d, t, cx, cy, B ? () => { const dir = Math.cos(t * 3.5 + 1.2) >= 0 ? 1 : -1, k = 0.62 + q * 0.3, y = cy + h * 0.27 - b.y * h * 1.1; g.save(); g.translate(x, y); g.scale(dir * k, k); g.rotate(b.a); tail(g, 0, 0, size, o.tint[1], t, 0.35, 0.9); g.drawImage(S.l[b.i], -S.w * 0.54, -S.h * 0.93); g.globalAlpha = 0.32; const D = K.farD || (K.farD = {}), m = D[b.i] || (D[b.i] = (() => { const c = canvas(S.l[b.i].width, S.l[b.i].height), y2 = c.getContext("2d"); y2.drawImage(S.l[b.i], 0, 0); y2.globalCompositeOperation = "source-in"; y2.fillStyle = mix(o.tint[0], "#000000", 0.5); y2.fillRect(0, 0, c.width, c.height); return c; })()); g.drawImage(m, -S.w * 0.54, -S.h * 0.93); g.restore(); g.globalAlpha = 1; } : null); g.restore();
    rays(g, w, h, w / 2 + sw * w * 0.03, h * 0.5, t, o.tint[1], 34, 0.55 + q * 0.3); air(g, w, h, o, d, t, 8, 1.6); },
};
function warm(K, o, w, h) {
  if (!K.todo) { const A = o.who[0], B = o.who[1], s1 = h * (o.cut === "grass" ? 0.78 : 0.6), l = [], all = (f, n) => { for (let i = 0; i < n; i++) l.push(() => f().l[i]); }; if (B) { all(() => spr(K, "pb", B, h * 0.62), 0); l.push(() => spr(K, "pb", B, h * 0.62).l[6]); all(() => spr(K, "sb", B, s1), POSES); } l.push(() => spr(K, "pa", A, h * (B ? 0.68 : 0.66)).l[6]); all(() => spr(K, "sa", A, s1 * 1.04), POSES); for (let i = 0; i < 8; i++) l.push(() => footOf(K, A, w, h)[i]); if (B) all(() => farOf(K, B, h), POSES); K.todo = l; }
  const t0 = performance.now(); while (K.todo.length && performance.now() - t0 < 5) K.todo.shift()();
}
export function drawChase(g, w, h, o0, keep) {
  cue(o0, keep);
  const K = keep || {}; K.bare = o0.dear ? 1 : 0; const o = { ...o0, tint: o0.tint || ["#1d4a55", "#cfe6e2"], rush: KINDS[o0.rush] ? o0.rush : "grass" }, [dark, light] = o.tint; if (o.still || o.t >= LEAP.at) { leap(g, w, h, o, K, o.still ? 99 : o.t - LEAP.at, dark, light); return; }
  /* the pictures that come later are cut out while the first one is still calm, one at a time. Otherwise the film would stand still when they are needed */ warm(K, o, w, h);
  let i = 0, t = o.t; while (i < PLAN.length - 1 && t >= PLAN[i][1]) { t -= PLAN[i][1]; i += 1; } g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); SHOTS[PLAN[i][0]](g, w, h, o, K, t, PLAN[i][1]);
  /* the edges go dark, so that the eye stays with whoever runs */ const v = g.createRadialGradient(w / 2, h / 2, h * 0.5, w / 2, h / 2, w * 0.66); v.addColorStop(0, "rgba(8,5,12,0)"); v.addColorStop(1, "rgba(8,5,12,.5)"); g.fillStyle = v; g.fillRect(0, 0, w, h); g.restore();
}

/* A strip with the eyes of one of them, as in a printed page: it slides in, stays for a second, and slides out again. First whoever is after somebody, then whoever is ahead */
export function closeUp(g, w, h, o, K, t, dark, light, one) {
  const at = [one.at, one.i]; const who = o.who[at[1]]; if (!who) return; const q = (t - one.at) / one.stay, inn = Math.min(1, q / 0.12), out = Math.max(0, (q - 0.88) / 0.12), left = at[1] === 0, sh = h * (one && one.big ? 0.56 : 0.42), y = one && one.big ? h * 0.22 : left ? h * 0.52 : h * 0.06, dx = (left ? -1 : 1) * ((1 - inn) * (1 - inn) + out * out) * w * 1.1, sl = h * 0.05, m = (who.moods || [who.mood])[who.moods && who.moods[1] && q > 0.5 ? 1 : 0], hd = sh * 1.28;
  const key = "c" + ((one && one.key) || "") + at[1] + (q > 0.5 ? 1 : 0), face = K[key] || (K[key] = (() => { const c = canvas(hd * 3.4, hd * 2.4), x = c.getContext("2d"), L = who.L, s1 = hd / headOf(L) / heightOf(L, 1), u = heightOf(L, s1); x.translate(hd * 1.7, hd * 1.2); x.translate(-0.012 * u, (1 - headOf(L) / 2) * u); drawLook(x, { ...L, pet: 0, hat: L.hat === "long" ? "band" : L.hat }, s1, { up: false, right: true }, { part: "head", t: 0, mood: m, turn: 0.03, wind: 0.42 }); return c; })());
  g.save(); g.translate(dx, 0); g.beginPath(); g.moveTo(-40, y + sl); g.lineTo(w + 40 + sh * 0.7, y - sl); g.lineTo(w + 40, y + sh - sl); g.lineTo(-40 - sh * 0.7, y + sh + sl); g.closePath(); g.fillStyle = "#120c12"; g.fill(); g.save(); g.clip(); const gr = g.createLinearGradient(0, y, 0, y + sh); gr.addColorStop(0, mix(dark, "#000000", 0.25)); gr.addColorStop(0.5, mix(dark, light, 0.42)); gr.addColorStop(1, mix(dark, "#000000", 0.25)); g.fillStyle = gr; g.fillRect(-40 - sh, y - sl * 2, w + 80 + sh * 2, sh + sl * 4); g.translate(0, y - sl); streaks(g, w, sh + sl * 2, t, { n: 34, v: 1.3, light, dark, big: 2 }); g.translate(0, sl - y);
  /* close to the camera, everything shakes a little */ const st = Math.floor(t * 15), jx = (rnd(st, 3) - 0.5) * h * 0.012, jy = (rnd(st, 5) - 0.5) * h * 0.014, fx = w * (left ? 0.4 : 0.6) + jx + (q - 0.5) * w * 0.03, fy = y + sh * (0.46 - ((one && one.jaw) || 0) * Math.min(1, Math.max(0, q * 5 - 1.6))) + jy; for (let k = 4; k > 0; k--) { g.globalAlpha = 0.1; g.drawImage(face, fx - face.width / 2 - k * hd * 0.03, fy - face.height / 2 - hd * 0.06); } g.globalAlpha = 1; g.drawImage(face, fx - face.width / 2, fy - face.height / 2 - hd * 0.06); if (one && one.glow) { g.globalCompositeOperation = "lighter"; [-0.115, 0.23].forEach((a) => { const ex = fx + a * hd, ey = fy + 0.03 * hd, R = g.createRadialGradient(ex, ey, 0, ex, ey, hd * 0.3); R.addColorStop(0, one.glow); R.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = 0.8; g.fillStyle = R; g.fillRect(ex - hd * 0.3, ey - hd * 0.3, hd * 0.6, hd * 0.6); }); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; } g.restore();
  g.strokeStyle = "#120c12"; g.lineWidth = h * 0.022; [[0], [sh]].forEach(([d]) => { g.beginPath(); g.moveTo(-40, y + d + sl); g.lineTo(w + 40, y + d - sl); g.stroke(); }); g.strokeStyle = light; g.lineWidth = h * 0.005; [-1, 1].forEach((d) => { g.beginPath(); g.moveTo(-40, y + (d > 0 ? sh : 0) + sl + d * h * 0.017); g.lineTo(w + 40, y + (d > 0 ? sh : 0) - sl + d * h * 0.017); g.stroke(); }); g.restore();
}
