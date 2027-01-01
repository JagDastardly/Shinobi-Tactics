/* The Kaguya: what grows out of them, how they paint their faces, and what only they wear. All of it is a part of the wardrobe (data/looks.js, need: "kaguya"), and whoever does not belong to them never sees it there.
     topOn(k, T)       a top, and sleeveEnd(T, i, on, lw) what hangs from its sleeve. T: what ui/figures.js knows about the body, and how it cuts a hem, a belt and an open neck
     hideOn(T, c, tr)  the hide over one shoulder (over)        beadsOn(T)   what hangs around the neck        ropeOn(T)   the heavy rope (waist)        ringsOn(T, on, lw)   bracelets
     boneBehind(T), boneOn(T), boneArm(T, on, lw)   bone that grows out of the body: what is behind somebody, what is in front, and the blade at an elbow (L.bone)
     boneFace(R), horns(R)                          bone in the face, and horns (L.horn)
     paint(m, …)       the marks of the clan (L.mark)
   Where it comes from: two dots on the forehead like those that nobles wore a thousand years ago, hair with a zigzag parting that is bound at the sides, and long light clothes. The rope, the curved beads, the loops at the ears and the robe over one shoulder are what people wore in the age that this hair comes from. The horns go back to the family of the first Kaguya. None of it is drawn after somebody from the story */
import { dk, limb, lock, lt, mix, oval, smooth } from "./paper.js";

export const BONE = "#efe6d2"; const CORD = "#a8322a", ROPE = "#d9c79b", E = { flat: 1, plain: 1 };
/* a line that goes up and down. n: how many teeth, h: how high they are */
const zigzag = (x0, y0, x1, y1, n, h) => { const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d; return Array.from({ length: n * 2 + 1 }, (_, i) => { const q = i / (n * 2), s = i % 2 ? h : -h; return [x0 + (x1 - x0) * q + nx * s, y0 + (y1 - y0) * q + ny * s]; }); };
const zig = (T, x0, y0, x1, y1, n, h, w, c, body) => T.S.strip(body ? T.X(zigzag(x0, y0, x1, y1, n, h)) : zigzag(x0, y0, x1, y1, n, h), w, c, { plain: 1 });
/* something pointed, with a light side */
const spike = (T, x0, y0, x1, y1, w, b) => { T.F(lock(x0, y0, x1, y1, w, b), BONE, T.near()); if (T.S.fine) T.bar([[x0 + (x1 - x0) * 0.12 - w * 0.12, y0 + (y1 - y0) * 0.12], [x0 + (x1 - x0) * 0.55 - (y1 - y0) * b - w * 0.1, y0 + (y1 - y0) * 0.55 + (x1 - x0) * b], [x0 + (x1 - x0) * 0.9, y0 + (y1 - y0) * 0.9]], [w * 0.1, w * 0.2, w * 0.04], dk(BONE, 0.22)); };

/* ---------- clothes ---------- */
/* Five outfits, one for each of their dances, and a tunic for every day. Each of them has two states: as it is worn, and as it is when bone comes out of whoever wears it (T.out, outOf). The bone does not tear the cloth. It has openings with a red edge, which are closed until they are needed:
     shoulder   the cloth parts around every point        arm, lance   a sleeve is tied above the elbow, and what hangs down from it flies behind the arm
     ribs       the front lies open down to the belt      spine        the back lies open from the neck to the belt
   And whatever hangs moves more (T.live) */
const WHAT = { shoulder: ["shoulder"], arm: ["arm"], spine: ["spine"], ribs: ["ribs"], brow: ["brow"], cheek: ["cheek"], lance: ["lance", "spine"], all: ["shoulder", "arm", "spine", "ribs"] };
const has = (L, k) => (WHAT[L.bone] || []).includes(k), small = (L) => (L.kid >= 2 ? 0.42 : L.kid ? 0.66 : 1);
export const outOf = (L) => Object.fromEntries(["shoulder", "arm", "spine", "ribs", "lance", "brow", "cheek"].map((k) => [k, has(L, k)]));
export const isBone = (k) => /^kg-/.test(k || ""); export const SLEEVES = { "kg-camellia": 0, "kg-willow": 0.64, "kg-larch": 0, "kg-clematis": 0, "kg-bracken": 1, "kg-old": 0 };
/* how long the sleeve of a top is when a blade has to get through */
export const sleeveOf = (k, L) => (has(L, "arm") || has(L, "lance") ? Math.min(SLEEVES[k] || 0, 0.44) : SLEEVES[k] || 0);
const SKIN = (T) => T.L.skin, moves = (T, n) => (T.sway || 0) * (T.live ? 2.4 : 1) + Math.sin((T.t || 0) * 2.1 + n * 1.3) * (T.live ? 0.012 : 0.004) + (T.wind || 0) * 2;
/* a strip of cloth that hangs: where it begins, how long and how wide it is. n: which one */
const strip = (T, x, y, l, w, c, n, more) => { const q = moves(T, n) * (l / 0.2) + (more || 0), e = [x + q, y + l - Math.abs(q) * 0.22]; T.F(limb([[x, y], [x + q * 0.34, y + l * 0.52], e], [w, w * 1.06, w * 0.92]), c, T.near()); return e; };
const flower = (T, x, y, r, c, c2, n) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 - 1.57; T.F(n > 5 ? lock(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.62, 0) : oval(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.44, a), i % 2 ? dk(c, 0.08) : c, T.near()); } T.F(oval(x, y, r * 0.3, r * 0.3), c2, T.near()); };
/* openings: at a shoulder, down the front, and along the back */
function opened(T) {
  const { F, I, X, near, sw, sh, mid, hip, up, tr, out } = T, edge = (p, w) => F(X(limb(p, p.map(() => w || 0.012))), tr, near());
  if (out.ribs && !up && !T.bareChest) { const p = X(smooth([[-sw * 0.5, sh - 0.006, 1], [sw * 0.52, sh - 0.006, 1], [sw * 0.62, mid], [0.012 + sw * 0.16, hip - 0.03, 1], [0.012 - sw * 0.16, hip - 0.03, 1], [-sw * 0.6, mid]])); I(p, SKIN(T)); T.S.inside(p, () => { if (T.L.fin === "f") T.wraps(); else T.bodyMarks(); }); edge([[-sw * 0.5, sh - 0.004], [-sw * 0.6, mid], [0.012 - sw * 0.16, hip - 0.03]], 0.016); edge([[sw * 0.52, sh - 0.004], [sw * 0.62, mid], [0.012 + sw * 0.16, hip - 0.03]], 0.016); }
  if (out.spine && up) { const p = X(smooth([[-sw * 0.3, sh - 0.006, 1], [sw * 0.3, sh - 0.006, 1], [sw * 0.42, mid - 0.01], [0.0, hip - 0.026, 1], [-sw * 0.42, mid - 0.01]])); I(p, SKIN(T)); edge([[-sw * 0.3, sh - 0.004], [-sw * 0.42, mid - 0.01], [0, hip - 0.026]], 0.014); edge([[sw * 0.3, sh - 0.004], [sw * 0.42, mid - 0.01], [0, hip - 0.026]], 0.014); }
}
/* where a point comes out of a shoulder that is covered: an opening with a red edge, and the cloth stands up around it */
const SPIKES = [[0.66, -0.006, 0.78, -0.1, 0.033], [0.94, 0.0, 1.34, -0.118, 0.043], [1.16, 0.034, 1.78, -0.03, 0.036]];
const slits = (T, sides) => { if (T.out.shoulder) (sides || [-1, 1]).forEach((m) => SPIKES.forEach(([a, b]) => { const [x, y] = T.X([[m * T.sw * a, T.sh + b]])[0]; T.F(smooth([[x - 0.03, y + 0.014], [x - 0.02, y - 0.016, 1], [x, y - 0.006], [x + 0.02, y - 0.016, 1], [x + 0.03, y + 0.014], [x, y + 0.026]]), T.tr, T.near()); T.F(oval(x, y + 0.006, 0.014, 0.011), mix(SKIN(T), "#7a2a24", 0.3), E); })); };
/* the edge at the bottom: a stripe, and a zigzag over it */
function border(T, y, w, little) { const s = T.sway * (y > T.hip * 0.5 ? 1 : 0.6), c = T.tr, h = little ? 0.034 : 0.044; T.F(limb([[-w + s, y - 0.01], [s, y + 0.002], [w + s, y - 0.01]], [0.016, 0.018, 0.016]), c, T.near()); zig(T, -w * 0.94 + s, y - h, w * 0.94 + s, y - h, little ? 7 : 8, little ? 0.0095 : 0.0125, little ? 0.0085 : 0.0105, c); }
export const TOPS = {
  /* Camellia, for quick thrusts: over one shoulder, so that the arm with the sword is free, and large petals of cloth around the hips */
  "kg-camellia"(T) {
    const { F, X, near, sw, hw, sh, mid, hip, up, top, tr, out } = T, m = up ? -1 : 1, open = out.ribs || (out.spine && up) ? 0.05 : 0; if (!T.below) T.bodyMarks();
    [[-1.18, 0.3, 0.1, 0], [-0.5, 0.36, 0.115, 1], [0.3, 0.3, 0.11, 2], [1.06, 0.2, 0.094, 3]].forEach(([a, l, w, n]) => { const x = -m * hw * a * -1, q = moves(T, n) * 1.2 + m * a * 0.018 * (T.live ? 2 : 1), y = hip - 0.02; F(smooth([[x - w * 0.42, y, 1], [x + w * 0.42, y, 1], [x + w * 0.66 + q, y + l * 0.56], [x + q * 1.4, y + l, 1], [x - w * 0.66 + q, y + l * 0.56]]), tr, near()); F(smooth([[x - w * 0.42, y - 0.004, 1], [x + w * 0.42, y - 0.004, 1], [x + w * 0.56 + q, y + l * 0.52], [x + q * 1.4, y + l - 0.02, 1], [x - w * 0.56 + q, y + l * 0.52]]), n % 2 ? dk(top, 0.05) : top, near()); if (T.S.fine) T.crease([[x, y + 0.03], [x + q * 1.2, y + l * 0.72]], 0.008, dk(top, 0.18)); });
    F(X(smooth([[-m * sw * 1.07, sh + 0.034], [-m * sw * 0.94, sh - 0.004], [-m * sw * 0.3, sh - 0.014, 1], [m * sw * 0.16, sh + 0.062 + open], [m * hw * 1.02, mid + 0.03 + open * 1.4, 1], [m * hw * 1.06, hip + 0.02, 1], [-m * hw * 1.06, hip + 0.02, 1], [-m * sw * 0.99, mid]])), top, near());
    F(X(limb([[-m * sw * 0.33, sh - 0.01], [m * sw * 0.16, sh + 0.064 + open], [m * hw * 1.0, mid + 0.032 + open * 1.4]], [0.028, 0.028, 0.026])), tr, near()); if (T.S.fine) { T.crease(X([[-m * sw * 0.74, sh + 0.05], [-m * sw * 0.2, mid + 0.02], [m * hw * 0.3, hip - 0.03]]), 0.01, dk(top, 0.18)); T.crease(X([[-m * sw * 0.86, mid - 0.01], [-m * hw * 0.3, hip - 0.04]]), 0.009, dk(top, 0.18)); }
    slits(T, [-m]); const [kx, ky] = X([[-m * sw * 0.62, sh + 0.006]])[0]; strip(T, kx - m * 0.008, ky, 0.1, 0.017, dk(tr, 0.08), 4); strip(T, kx + m * 0.012, ky, 0.124, 0.016, tr, 5); flower(T, kx, ky, 0.033, tr, "#e8c25a", 5);
  },
  /* Willow: long strips of cloth hang from the elbows and from the belt, and every step moves all of them */
  "kg-willow"(T) {
    const { F, near, hw, hip, up, top, tr } = T; [-1.0, -0.66, -0.34, 0.0, 0.34, 0.68, 1.0].forEach((a, i) => strip(T, hw * a * 1.02, hip - 0.01, 0.285 + ((i * 5) % 3) * 0.022, 0.044, i % 3 === 1 ? tr : i % 2 ? dk(top, 0.06) : top, i, a * 0.045 * (T.live ? 1.9 : 1)));
    if (!T.out.ribs) { T.V(T.mid - 0.04); T.lapel(T.mid - 0.03, tr, 0.02); } else T.V(T.sh + 0.04); T.fold(); F(limb([[-hw * 1.05, hip - 0.006], [hw * 1.05, hip - 0.006]], [0.03, 0.03]), tr, near()); void up; slits(T);
  },
  /* Larch: points in rows, like needles. They lie flat, and stand out when the bone does */
  "kg-larch"(T) {
    const { F, X, near, sw, hw, sh, hip, up, top, tr } = T, far = T.live ? 1.34 : 1, row = (y, l, w, n, c, k) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1)) * 2 - 1, x = a * w, q = moves(T, i + k) * 0.6; F(lock(x, y, x * far + a * l * 0.3 * far + q, y + l * (T.live ? 0.94 : 1) * (1 - Math.abs(a) * 0.14), 0.045, a * -0.08), i % 2 ? c : dk(c, 0.08), near()); } };
    row(hip + 0.05, 0.2, hw * 1.3, 9, tr, 0); row(hip + 0.03, 0.16, hw * 1.2, 8, dk(top, 0.1), 3); row(hip - 0.012, 0.12, hw * 1.08, 8, top, 5); T.V(sh + 0.04); T.fold(); F(X(limb([[-sw * 0.44, sh - 0.004], [0.012, sh + (up ? 0.01 : 0.044)], [sw * 0.46, sh - 0.004]], [0.016, 0.018, 0.016])), tr, near());
    [-1, 1].forEach((m) => { [[0.5, 0.05, 1.28, 0.1, tr], [0.56, 0.02, 1.4, 0.045, dk(top, 0.07)], [0.5, -0.008, 1.34, -0.004, top]].forEach(([a, b, c, d, k]) => { const [x, y] = X([[m * sw * a, sh + b]])[0]; F(lock(x, y, x + m * sw * (c - a) * (T.live ? 1.24 : 1), y + (d - b) - (T.live ? 0.03 : 0), 0.062, 0.1 * m), k, near()); }); [0.07, 0.125].forEach((d, i) => { const [x, y] = X([[m * sw * (0.76 - i * 0.07), sh + d]])[0]; F(lock(x, y - 0.01, x - m * 0.03, y + 0.042, 0.03, 0), i % 2 ? tr : dk(top, 0.1), near()); }); }); slits(T);
  },
  /* Clematis: pulled down to the hips, and a vine with white flowers is wound around the body instead */
  "kg-clematis"(T) {
    const { F, X, near, sw, hw, sh, mid, hip, up, top, tr } = T, c = lt(top, 0.04), V = "#5d6b3c"; if (!T.below) T.bodyMarks(); T.hem(T.low, hw * 1.6, top, false); border(T, T.low, hw * 1.56);
    [-1, 1].forEach((m) => { const q = moves(T, m) * 1.5, l = T.live ? 0.06 : 0; F(limb([[m * hw * 1.08, hip - 0.02], [m * (hw * 1.5 + l) + q * 0.4, hip * 0.74], [m * (hw * 1.52 + l * 1.6) + q, hip * 0.46]], [0.05, 0.076, 0.088]), dk(top, m < 0 ? 0.05 : 0.11), near()); F(limb([[m * (hw * 1.52 + l * 1.6) + q - 0.044, hip * 0.45], [m * (hw * 1.52 + l * 1.6) + q + 0.044, hip * 0.46]], [0.017, 0.017]), tr, near()); });
    F(smooth([[-hw * 1.18, hip - 0.064], [0, hip - 0.036], [hw * 1.18, hip - 0.064], [hw * 1.4, hip + 0.012], [hw * 0.72, hip + 0.048], [0, hip + 0.032], [-hw * 0.72, hip + 0.054], [-hw * 1.4, hip + 0.012]]), c, near()); F(limb([[-hw * 1.14, hip - 0.06], [0, hip - 0.034], [hw * 1.14, hip - 0.06]], [0.013, 0.016, 0.013]), tr, near()); if (T.S.fine) [-0.62, 0.1, 0.66].forEach((a) => T.crease([[hw * a, hip - 0.03], [hw * (a + 0.16), hip + 0.03]], 0.009, dk(c, 0.2)));
    /* when the back opens, the vine lies to the sides of it */ const d = up ? -1 : 1, vine = (p, w) => F(X(limb(p, p.map((_, i) => (i % 2 ? w * 1.15 : w)))), V, near()); vine([[-d * sw * 0.96, sh + 0.04], [-d * sw * 0.3, sh + 0.085], [d * sw * 0.4, mid - 0.01], [d * sw * 0.9, mid + 0.02]], 0.012); vine([[d * sw * 0.62, sh - 0.004], [d * sw * 0.2, sh + 0.05], [-d * sw * 0.5, mid + 0.02], [-d * sw * 0.88, mid + 0.05]], 0.012); vine([[-d * sw * 0.86, mid + 0.075], [0, hip - 0.075], [d * hw * 1.0, hip - 0.07]], 0.011);
    [[-0.34, 0.07], [0.24, 0.13], [-0.66, 0.2], [0.62, 0.2]].forEach(([a, b], i) => { const [x, y] = X([[d * sw * a, sh + b]])[0]; F(lock(x, y, x + (i % 2 ? 0.03 : -0.03), y + 0.022, 0.02, 0.1), i % 2 ? V : lt(V, 0.14), near()); }); [[-0.28, 0.084, 0.032], [0.66, 0.154, 0.027]].forEach(([a, b, r]) => { const [x, y] = X([[d * sw * a, sh + b]])[0]; flower(T, x, y, r, "#f4f0ea", "#8a5f9c", 8); });
  },
  /* Bracken, the last of them and the heaviest: both shoulders are covered, and ferns climb up from the hem */
  "kg-bracken"(T) {
    const { F, X, near, sw, hw, sh, hip, up, top, tr } = T; T.hem(T.low, hw * 1.72, top, false); if (!up) F(smooth([[0.012, hip, 1], [hw * 0.44, hip * 0.5], [hw * 0.66 + moves(T, 1), T.low + 0.01, 1], [hw * 0.1, T.low + 0.012, 1]]), dk(top, 0.13), near());
    const frond = (x, y, h, b, n) => { const P = Array.from({ length: 9 }, (_, i) => { const q = i / 8; return [x + b * q * q + moves(T, n) * q * 0.5, y - h * q]; }); T.S.strip(P, 0.0075, tr, { plain: 1 }); P.slice(1, 8).forEach(([a, c], i) => { const l = 0.034 * (1 - i / 9) * (h / 0.2); [-1, 1].forEach((m) => T.F(lock(a, c, a + m * l, c - l * 0.5, 0.0115, 0.14 * m), tr, { ...E })); }); const [a, c] = P[8]; T.S.strip(Array.from({ length: 10 }, (_, i) => { const r = 0.013 * (1 - i / 12), v = i * 0.72 - 1.57; return [a + Math.sign(b || 1) * (0.012 - Math.cos(v + 1.57) * r), c - Math.sin(v + 1.57) * r]; }), 0.006, tr, { plain: 1 }); };
    const s = T.sway * 0.6; T.S.inside(smooth([[-hw, hip + 0.02, 1], [hw, hip + 0.02, 1], [hw * 1.72 + s, T.low, 1], [s, T.low + 0.012], [-hw * 1.72 + s, T.low, 1]]), () => [[-1.24, 0.17, 0.014, 1], [-0.76, 0.27, 0.02, 2], [-0.24, 0.19, -0.015, 3], [0.3, 0.24, 0.02, 4], [0.82, 0.29, -0.02, 5], [1.28, 0.16, -0.014, 6]].forEach(([a, h, b, n]) => frond(hw * a, T.low - 0.016, h, b, n))); F(limb([[-hw * 1.68 + s, T.low - 0.01], [s, T.low + 0.002], [hw * 1.7 + s, T.low - 0.01]], [0.018, 0.02, 0.018]), tr, near());
    if (!T.out.ribs) { T.V(T.mid - 0.03, "#f6efe0"); T.lapel(T.mid - 0.02, tr, 0.024); } else T.V(sh + 0.04); T.fold(); if (T.out.spine && !up) [-1, 1].forEach((m) => F(X(smooth([[m * sw * 0.34, sh + 0.0], [m * sw * 0.66, sh - 0.05], [m * sw * 1.06, sh - 0.056, 1], [m * sw * 0.9, sh + 0.02]])), lt(top, 0.08), near())); slits(T);
  },
  /* a straight piece of cloth with a hole for the head. Children and old people wear it every day */
  "kg-old"(T) {
    const { F, X, near, sw, hw, sh, hip, up, top, tr } = T, y = Math.max(hip * 0.46, hip + 0.05); T.fold(); [-1, 1].forEach((m) => F(X(smooth([[m * sw * 0.72, sh - 0.012], [m * sw * 1.24, sh + 0.018, 1], [m * sw * 1.16, sh + 0.072, 1], [m * sw * 0.84, sh + 0.06]])), m < 0 ? top : dk(top, 0.06), near()));
    T.hem(y, hw * 1.4, top, !up); T.V(sh + 0.03); F(X(limb([[-sw * 0.62, sh - 0.004], [0.012, sh + (up ? 0.008 : 0.034)], [sw * 0.64, sh - 0.004]], [0.019, 0.021, 0.019])), tr, near()); if (!T.out.ribs) zig(T, -sw * 0.84, sh + 0.064, sw * 0.86, sh + 0.064, 6, 0.0105, 0.0095, tr, 1); border(T, y, hw * 1.36, 1); slits(T);
  },
};
/* the top, and then its openings. T.low: where a long hem ends */
export function topOn(k, T0) { const L = T0.L, out = outOf(L), T = { ...T0, out, live: Object.values(out).some(Boolean) ? 1 : 0, low: T0.hip > -0.3 ? -0.07 : -0.085, bareChest: ["kg-clematis", "kg-camellia"].includes(k) }; TOPS[k](T); opened(T); }
/* what a sleeve does below the elbow. on: a place on the arm, 0 the shoulder, 1 the hand */
export function sleeveEnd(T0, i, on, lw) {
  const L = T0.L, k = L.top, out = outOf(L), free = out.arm || out.lance, T = { ...T0, live: Object.values(out).some(Boolean) ? 1 : 0 }, m = i ? 1 : -1, top = L.topC, tr = L.trimC, ring = (q, w) => { const a = on(q - 0.02), b = on(q + 0.02), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / d) * lw * 0.66, ny = ((b[0] - a[0]) / d) * lw * 0.66, [x, y] = on(q); T.F(limb([[x - nx, y - ny], [x + nx, y + ny]], [w, w]), tr, T.near()); return [x, y]; };
  if (k === "kg-willow") { const q = free ? 0.42 : 0.6, [x, y] = on(q); [[-0.6, 0.15, 0], [0.0, 0.2, 1], [0.6, 0.165, 2]].forEach(([a, l, n]) => strip(T, x + a * lw * 0.5, y + 0.004, l, 0.026, n === 1 ? tr : n ? dk(top, 0.06) : top, n + i * 3, free ? m * (0.085 + n * 0.02) : 0)); ring(q, 0.018); }
  else if (k === "kg-bracken" && free) { const [x, y] = on(0.4); [[-0.5, 0.25, 0], [0.5, 0.22, 1]].forEach(([a, l, n]) => { const e = strip(T, x + a * lw * 0.4, y, l, 0.056, n ? dk(top, 0.1) : top, n + i * 2, m * (0.1 + n * 0.03)); T.F(limb([[e[0] - 0.026, e[1] - 0.004], [e[0] + 0.026, e[1] + 0.002]], [0.014, 0.014]), tr, T.near()); }); ring(0.42, 0.02); }
  else if (free) { const [x, y] = ring(0.36, 0.019); strip(T, x + m * lw * 0.5, y, 0.09, 0.013, tr, 2 + i, m * 0.03); strip(T, x + m * lw * 0.5, y, 0.07, 0.013, dk(tr, 0.1), 4 + i, m * 0.05); }
}

/* the hide of something large, over one shoulder */
export function hideOn(T, c, tr) {
  const { F, X, near, sw, hw, sh, mid, hip, up } = T, m = up ? -1 : 1, d = dk(c, 0.24), l = lt(c, 0.16); F(X(limb([[m * hw * 1.0, hip - 0.055], [m * sw * 0.2, mid - 0.03], [-m * sw * 0.44, sh - 0.002]], [0.022, 0.022, 0.022])), tr, near());
  F(X(smooth([[-m * sw * 1.34, sh + 0.074], [-m * sw * 1.18, sh - 0.004], [-m * sw * 0.62, sh - 0.034], [-m * sw * 0.1, sh - 0.006], [m * sw * 0.18, sh + 0.07], [m * sw * 0.12, mid + 0.03], [-m * hw * 0.36, hip - 0.022], [-m * sw * 1.08, mid + 0.07], [-m * sw * 1.36, mid - 0.03]])), c);
  const tuft = (l0, col, w) => l0.forEach(([a, b, e, f], i) => F(lock(...X([[m * sw * a, sh + b]])[0].slice(0, 2), ...X([[m * sw * e, sh + f]])[0].slice(0, 2), w, (i % 2 ? 0.12 : -0.12)), i % 2 ? col : dk(col, 0.07), near()));
  tuft([[-1.3, 0.09, -1.46, 0.15], [-1.2, 0.14, -1.28, 0.2], [-0.9, 0.17, -0.96, 0.235], [-0.56, 0.195, -0.54, 0.262], [-0.22, 0.195, -0.14, 0.252], [0.04, 0.15, 0.16, 0.196], [0.14, 0.09, 0.3, 0.12]], d, 0.05); tuft([[-1.12, 0.02, -1.26, 0.09], [-0.84, 0.05, -0.9, 0.125], [-0.5, 0.06, -0.5, 0.14], [-0.16, 0.05, -0.06, 0.12]], l, 0.046); tuft([[-1.0, -0.02, -1.16, 0.026], [-0.66, -0.03, -0.72, 0.03], [-0.3, -0.02, -0.26, 0.04]], c, 0.05);
  /* three claws hold it */ if (!up) [-0.2, 0.0, 0.2].forEach((q) => { const [x, y] = X([[-m * sw * 0.34 + q * 0.07, sh + 0.018 + Math.abs(q) * 0.03]])[0]; F(lock(x, y - 0.008, x + q * 0.05, y + 0.036, 0.0135, q * 0.5), BONE, near()); });
}
export function beadsOn(T) {
  const { F, X, L, near, sw, sh, up } = T; if (up) return; const at = (a, r, h) => X([[0.012 + a * sw * r, sh + 0.004 + (1 - a * a) * h]])[0];
  /* curved stones with tubes between them */ if (L.neck === "kg-curved") { T.bar(X([[-sw * 0.6, sh + 0.0], [-sw * 0.3, sh + 0.06], [0.012, sh + 0.08], [sw * 0.33, sh + 0.06], [sw * 0.62, sh + 0.0]]), 0.006, "#3a2a22"); for (let i = 0; i < 9; i++) { const a = (i / 8) * 2 - 1, [x, y] = at(a, 0.58, 0.078); if (i % 2) F(limb([[x - 0.009, y + a * 0.005], [x + 0.009, y - a * 0.005]], [0.0105, 0.0105]), "#a9b9a4", near()); else { const z = i === 4 ? 1.4 : 1, c = i === 4 ? CORD : i % 4 ? "#5f9a78" : "#86b696"; F(limb([[x, y + 0.002], [x + 0.007 * z, y + 0.017 * z], [x - 0.006 * z, y + 0.031 * z]], [0.021 * z, 0.0165 * z, 0.004]), c, near()); F(oval(x, y + 0.002, 0.0036, 0.0036), dk(c, 0.5), E); } } }
  if (L.neck === "kg-tusk") { T.bar(X([[-sw * 0.58, sh - 0.002], [0.012, sh + 0.066], [sw * 0.6, sh - 0.002]]), 0.008, CORD); [-1, 1].forEach((m) => { const [x, y] = X([[0.012 + m * 0.006, sh + 0.082]])[0], [e, f] = X([[0.012 + m * sw * 0.62, sh + 0.034]])[0]; F(lock(x, y, e, f, 0.029, -0.3 * m), BONE, near()); }); const [x, y] = X([[0.012, sh + 0.08]])[0]; F(limb([[x - 0.014, y], [x + 0.014, y]], [0.03, 0.03]), CORD, near()); [-0.006, 0.006].forEach((d) => T.bar([[x + d, y - 0.014], [x + d, y + 0.014]], 0.003, dk(CORD, 0.35))); }
}
/* a rope as thick as an arm */
export function ropeOn(T) {
  const { F, hw, hip, up } = T, y = hip - 0.018, near = T.near || ((o) => ({ hold: 0.5, ...o })), n = 8; F(limb([[-hw * 1.12, y], [0, y + 0.01], [hw * 1.12, y]], [0.056, 0.06, 0.056]), dk(ROPE, 0.2), near());
  for (let i = 0; i < n; i++) { const x = -hw * 0.98 + (hw * 1.96 * i) / (n - 1), b = y + (1 - ((i / (n - 1)) * 2 - 1) ** 2) * 0.01; F(limb([[x - 0.013, b + 0.021], [x + 0.013, b - 0.021]], [0.02, 0.02]), i % 2 ? ROPE : lt(ROPE, 0.1), near()); }
  if (up) { F(oval(0, y + 0.006, 0.036, 0.04), ROPE, near()); return; } const X = hw * 0.34; [[-0.03, 0.15, 0.06], [0.026, 0.12, -0.06]].forEach(([d, l, b]) => { F(limb([[X + d * 0.3, y + 0.01], [X + d * 0.9, y + l * 0.55], [X + d, y + l]], [0.03, 0.028, 0.026]), ROPE, near()); [0.35, 0.6, 0.85].forEach((q) => F(limb([[X + d * q - 0.012, y + l * q - 0.006], [X + d * q + 0.012, y + l * q + 0.006]], [0.006, 0.006]), dk(ROPE, 0.28), E)); F(limb([[X + d - 0.014, y + l], [X + d + 0.014, y + l]], [0.016, 0.016]), CORD, near()); F([[X + d - 0.014, y + l + 0.006], [X + d + 0.014, y + l + 0.006], [X + d + 0.024, y + l + 0.056], [X + d - 0.022, y + l + 0.056]], lt(ROPE, 0.08), near()); void b; }); F(oval(X, y + 0.004, 0.034, 0.038), ROPE, near()); F(oval(X, y + 0.004, 0.016, 0.02), dk(ROPE, 0.22), near());
}
/* rings that are cut from large shells, one over the other */
export function ringsOn(T, on, lw) { [0.6, 0.68, 0.76, 0.84, 0.91].forEach((q, i) => { const a = on(q - 0.02), b = on(q + 0.02), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / d) * lw * 0.52, ny = ((b[0] - a[0]) / d) * lw * 0.52, [x, y] = on(q); T.F(limb([[x - nx, y - ny], [x + nx, y + ny]], [0.021, 0.021]), i === 2 ? CORD : i % 2 ? "#e4d4b4" : "#f4ecda", T.near()); }); }

/* ---------- what grows out of them ---------- */
/* along the back: from the front one sees only the points beside somebody */
export function boneBehind(T) { const { L, sw, sh } = T; if (!has(L, "spine") || T.up) return; const k = small(L); [-1, 1].forEach((m) => [[0.5, 0.0, 1.16, -0.088, 0.052], [0.7, 0.05, 1.72, -0.03, 0.054], [0.72, 0.12, 1.86, 0.064, 0.05], [0.66, 0.19, 1.66, 0.156, 0.042]].forEach(([a, b, c, d, w], i) => spike(T, m * sw * a, sh + b, m * sw * (a + (c - a) * k), sh + b + (d - b) * k, w * k, 0.12 * m * (i % 2 ? 1 : 0.6)))); }
/* the points themselves, seen from behind. Whoever has long hair has them over it, so this comes once more after the head */
export function boneBack(T) { const { L, sh, hip } = T, k = small(L); if (has(L, "spine") && T.up) for (let i = 0; i < 6; i++) { const y = sh + 0.02 + i * ((hip - sh) * 0.155), d = i % 2 ? 1 : -1; /* their hair is white as well, so each one lies in a shadow of its own */ T.F(lock(d * 0.004, y + 0.04, d * 0.058 * k, y - 0.056 * k, 0.07 * k, 0.1 * d), "#2a1c26", { flat: 1, plain: 1, a: 0.36 }); spike(T, d * 0.004, y + 0.03, d * 0.05 * k, y - 0.05 * k, 0.04 * k, 0.1 * d); } }
export function boneOn(T) {
  const { L, F, X, near, sw, sh, hip, up } = T, k = small(L);
  if (has(L, "ribs")) for (let i = 0; i < 4; i++) [-1, 1].forEach((m) => { const y = sh + 0.056 + i * ((hip - sh) * 0.17); F(X(limb(up ? [[m * sw * 1.04, y + 0.012], [m * sw * 0.6, y - 0.008], [m * 0.01, y - 0.014]] : [[m * sw * (1.08 - i * 0.03), y - 0.014], [m * sw * 0.84, y + 0.014], [m * sw * 0.24, y + 0.026 - i * 0.004]], up ? [0.02, 0.026, 0.02] : [0.022, 0.028, 0.006])), i % 2 ? dk(BONE, 0.05) : BONE, near()); });
  if (has(L, "ribs") && up) F(X(limb([[0, sh + 0.03], [0, hip - 0.03]], [0.026, 0.022])), dk(BONE, 0.1), near());
  if (has(L, "spine") && up) for (let i = 0; i < 8; i++) { const y = sh + 0.012 + i * ((hip - sh) * 0.118); F(oval(0, y, 0.0155, 0.0115), i % 2 ? dk(BONE, 0.08) : BONE, near()); }
  if (has(L, "spine") && up) boneBack(T);
  if (has(L, "shoulder")) [-1, 1].forEach((m) => SPIKES.forEach(([a, b, c, d, w]) => { const [x, y] = X([[m * sw * a, sh + b]])[0]; spike(T, x, y + 0.006, x + m * sw * (c - a) * k, y + (d - b) * k, w * k, 0.12 * m); }));
}
/* a blade that comes out of the forearm and goes on past the elbow */
/* Clematis: one arm becomes a lance of bone that is wound like a flower before it opens */
function lance(T, on, lw) { const k = small(T.L), a = on(0.56), h = on(1), d = Math.hypot(h[0] - a[0], h[1] - a[1]) || 1, ux = (h[0] - a[0]) / d, uy = (h[1] - a[1]) / d, l = d + 0.19 * k, W = lw * 1.5 * (0.6 + 0.4 * k), at = (q, s) => [a[0] + ux * l * q - uy * s, a[1] + uy * l * q + ux * s]; T.F(smooth([at(-0.06, -W * 0.5), at(0.16, -W * 0.72), at(0.5, -W * 0.44), [...at(1, 0), 1], at(0.5, W * 0.44), at(0.16, W * 0.72), at(-0.06, W * 0.5)]), BONE, T.near()); [0.06, 0.22, 0.38, 0.54, 0.7].forEach((q, i) => T.F(limb([at(q - 0.03, -W * (0.66 - q * 0.62)), at(q + 0.1, 0), at(q + 0.15, W * (0.6 - q * 0.6))], [0.006, 0.012, 0.005]), i % 2 ? dk(BONE, 0.24) : dk(BONE, 0.14), T.near())); [[-1, 0.02], [1, 0.02], [-0.5, -0.03], [0.5, -0.03]].forEach(([s, q]) => { const [x, y] = at(q, s * W * 0.5), [e, f] = at(q - 0.2, s * W * 1.0); T.F(lock(x, y, e, f, 0.03 * k, 0.1 * s), lt(BONE, 0.12), T.near()); }); }
/* i: which arm, 1 is the one on the right */
export function boneArm(T, on, lw, i) { if (has(T.L, "lance") && i === (T.up ? 0 : 1)) { lance(T, on, lw); return; } if (!has(T.L, "arm")) return; const k = small(T.L), e = on(0.5), h = on(0.98), d = Math.hypot(e[0] - h[0], e[1] - h[1]) || 1, ux = (e[0] - h[0]) / d, uy = (e[1] - h[1]) / d, m = e[0] < 0 ? -1 : 1, s = on(0.74), out = lw * 0.42 * m; T.F(oval(s[0] + out * 0.5, s[1], lw * 0.3, lw * 0.24), mix(T.L.skin, "#7a2a24", 0.35), T.near()); spike(T, s[0] + out * 0.5, s[1], e[0] + ux * 0.085 * k + out * 1.5, e[1] + uy * 0.085 * k - 0.02 * k, 0.045 * k, 0.1 * m); const w = on(0.9); spike(T, w[0] + out * 0.6, w[1], w[0] + out * 1.9 + ux * 0.03, w[1] + uy * 0.03 - 0.03 * k, 0.024 * k, 0.1 * m); }

/* R: what ui/figures.js hands round for the head. C: cuts points that are counted in heads */
const headC = (R) => { const near = (e) => ({ hold: 0.45, ...(e || {}) }); return (p, c, e) => R.S.cut(R.H(p), c, near(e)); };
export function boneFace(R) {
  const L = R.L, C = headC(R); if (R.up) return;
  if (has(L, "brow")) { C(smooth([[-0.345, 0.0], [-0.3, -0.075], [-0.1, -0.085], [0.05, -0.05], [0.2, -0.088], [0.36, -0.078], [0.41, -0.006], [0.24, -0.03], [0.14, -0.012], [0.05, 0.022], [-0.04, -0.012], [-0.16, -0.03]]), BONE); [[-0.3, -0.05, -0.44, -0.18, 0.07, 0.1], [0.37, -0.05, 0.5, -0.18, 0.065, -0.1], [-0.16, -0.07, -0.2, -0.16, 0.05, 0.05], [0.26, -0.07, 0.3, -0.16, 0.05, -0.05]].forEach((q) => C(lock(...q), lt(BONE, 0.1))); R.S.strip(R.H([[-0.24, -0.045], [0.05, -0.014], [0.3, -0.05]]), 0.012 * R.hd, dk(BONE, 0.3), { plain: 1 }); }
  if (has(L, "cheek")) [[-1, -0.36], [1, 0.41]].forEach(([m, x]) => { C(lock(x, 0.06, x - m * 0.17, 0.33, 0.07, 0.12 * m), BONE); C(lock(x + m * 0.01, 0.15, x - m * 0.1, 0.44, 0.06, 0.1 * m), dk(BONE, 0.06)); C(lock(x, 0.04, x + m * 0.15, -0.07, 0.055, -0.1 * m), BONE); });
}
/* the middle of the head is at 0.04, because nobody looks exactly straight ahead */
const HORN = {
  nubs: [[[0.16, -0.42], [0.175, -0.5], [0.17, -0.6]], [0.1, 0.086, 0.02]], tall: [[[0.17, -0.4], [0.28, -0.62], [0.25, -0.86], [0.16, -1.04]], [0.115, 0.105, 0.072, 0.004]], back: [[[0.21, -0.37], [0.4, -0.58], [0.66, -0.66], [0.92, -0.58]], [0.115, 0.115, 0.08, 0.004]], ram: [[[0.22, -0.36], [0.46, -0.46], [0.63, -0.24], [0.58, 0.04], [0.42, 0.1], [0.36, -0.04]], [0.1, 0.14, 0.136, 0.108, 0.07, 0.01]], wide: [[[0.24, -0.33], [0.5, -0.4], [0.74, -0.56], [0.8, -0.86]], [0.11, 0.12, 0.09, 0.004]],
};
export const HATS_OVER = ["cap", "hood", "beanie", "straw", "kage", "court", "r-brim"];
export function horns(R) {
  const L = R.L, h = L.horn; if (!h || h === "none" || R.roof || HATS_OVER.includes(L.hat)) return; const C = headC(R), k = small(L), X = 0.04, root = (x, y, w) => C(oval(x, y, w, w * 0.5), dk(L.hairC || "#222222", 0.2)), rings = (p, w) => { if (R.S.fine) p.slice(0, -1).forEach(([a, b], i) => { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, nx = -(d - b) / l, ny = (c - a) / l; [0.3, 0.7].forEach((q) => { const x = a + (c - a) * q, y = b + (d - b) * q, z = (w[i] + (w[i + 1] - w[i]) * q) * 0.44; R.S.strip(R.H([[x - nx * z, y - ny * z], [x + nx * z, y + ny * z]]), 0.0125 * R.hd, dk(BONE, 0.2), { plain: 1 }); }); }); };
  const one = (m, [p, w], cut) => { const b = p[0], q = p.map(([x, y]) => [X + m * (b[0] + (x - b[0]) * k), b[1] + (y - b[1]) * k]), z = w.map((v) => v * (0.55 + 0.45 * k)); root(q[0][0], q[0][1] + 0.012, z[0] * 0.62); if (cut) { const a = q[0], c = q[1]; C([[a[0] - z[0] * 0.5, a[1]], [a[0] + z[0] * 0.5, a[1]], [c[0] + z[1] * 0.42, c[1] + 0.03, 1], [c[0] + 0.012, c[1] - 0.012, 1], [c[0] - 0.008, c[1] + 0.03, 1], [c[0] - z[1] * 0.46, c[1] - 0.004, 1]], BONE); rings([a, c], z); return; } C(limb(q, z), BONE); rings(q, z); };
  if (HORN[h]) [-1, 1].forEach((m) => one(m, HORN[h])); if (h === "broken") { one(-1, HORN.tall); one(1, HORN.tall, 1); }
  if (h === "one") { const p = [[X, -0.33], [X + 0.012, -0.33 - 0.22 * k], [X - 0.012, -0.33 - 0.46 * k]], w = [0.1, 0.078, 0.004]; root(X, -0.32, 0.06); C(limb(p, w), BONE); rings(p, w); }
  if (h === "crown") [-3, -2, -1, 0, 1, 2, 3].forEach((i) => { const a = i * 0.3, x = X + Math.sin(a) * 0.39, y = -0.02 - Math.cos(a) * 0.43, l = (i % 2 ? 0.2 : 0.3) * k * (1 - Math.abs(i) * 0.06); C(lock(x, y, x + Math.sin(a) * l * 1.1, y - Math.cos(a) * l, 0.1, i * 0.03), i % 2 ? dk(BONE, 0.06) : BONE); });
  if (h === "antlers") [-1, 1].forEach((m) => { const at = (l) => l.map(([x, y]) => [X + m * (0.15 + (x - 0.15) * k), -0.42 + (y + 0.42) * k]); root(X + m * 0.15, -0.41, 0.05); [[[[0.15, -0.42], [0.3, -0.62], [0.36, -0.84], [0.28, -1.06]], [0.078, 0.07, 0.05, 0.004]], [[[0.28, -0.6], [0.44, -0.66], [0.55, -0.82]], [0.052, 0.046, 0.004]], [[[0.35, -0.8], [0.48, -0.9], [0.52, -1.04]], [0.044, 0.036, 0.004]], [[[0.24, -0.54], [0.18, -0.68]], [0.044, 0.004]]].forEach(([p, w]) => C(limb(at(p), w), BONE)); });
}

/* ---------- paint ---------- */
const TWO = [-0.012, 0.112];
/* K: { C, bar, oval points, X1, X2, Y } from ui/figureFace.js. Every one of them has the two dots, in one way or another */
export function paint(m, { C, bar, X1, X2, Y, c }) {
  const dots = (y, r) => TWO.forEach((a) => C(oval(a, y === undefined ? -0.12 : y, r || 0.03, r || 0.03), c, { hold: 0.3 })), line = (p, w) => bar(p, w, c), eyes = () => [[X1, -1], [X2, 1]].forEach(([a, d]) => { line([[a - 0.1, Y + 0.05], [a, Y + 0.088], [a + 0.1, Y + 0.05]], [0.01, 0.022, 0.01]); line([[a + d * 0.1, Y + 0.046], [a + d * 0.165, Y + 0.0]], [0.018, 0.004]); });
  if (m === "kg-eyes") { dots(); eyes(); }
  if (m === "kg-fall") { dots(); [X1, X2].forEach((a) => line([[a, Y + 0.1], [a - 0.006, Y + 0.24], [a - 0.002, Y + 0.38]], [0.03, 0.024, 0.006])); }
  if (m === "kg-zig") { line([[-0.2, -0.15], [-0.14, -0.2], [-0.075, -0.145], [-0.01, -0.2], [0.05, -0.145], [0.11, -0.2], [0.175, -0.145], [0.24, -0.2], [0.3, -0.15]], [0.014, 0.022, 0.022, 0.022, 0.022, 0.022, 0.022, 0.022, 0.014]); TWO.forEach((a) => C(oval(a, -0.085, 0.022, 0.022), c, { hold: 0.3 })); }
  if (m === "kg-row") [-0.15, -0.05, 0.05, 0.15, 0.25].forEach((a, i) => C(oval(a, -0.125 - (2 - Math.abs(i - 2)) * 0.012, i % 2 ? 0.029 : 0.02, i % 2 ? 0.029 : 0.02), c, { hold: 0.3 }));
  if (m === "kg-war") { dots(-0.15); eyes(); line([[-0.3, 0.215], [-0.24, 0.26], [-0.18, 0.215], [-0.12, 0.26], [-0.07, 0.225]], [0.01, 0.019, 0.019, 0.019, 0.008]); line([[0.37, 0.215], [0.32, 0.26], [0.26, 0.215], [0.2, 0.26], [0.16, 0.228]], [0.01, 0.019, 0.019, 0.019, 0.008]); line([[0.05, 0.43], [0.05, 0.495]], [0.03, 0.022]); }
}
