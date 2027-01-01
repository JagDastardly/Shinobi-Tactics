/* Falkor. A small dog, cut out of the same paper as everybody else. Three ages, and each of them can also lie there asleep, with the chin on the front paws.
     drawFalkor(g, u, { stage: 0 puppy | 1 shaggy | 2 groomed, t: seconds, asleep, blink })
                        head: 1 (only the head of the puppy), before / over: functions that draw something behind and on top of it, lid: 0 to 1, still: he does not tilt his head (ui/luckDragon.js)
   u is how tall he is sitting up, his feet are at 0, and he looks to the right. He is made of locks of hair, back to front:
   the far ones first, and the ones that fall over his face last. */
import { dk, limb, lock, lt, mix, oval, scissors, smooth } from "./paper.js";

const IRIS = "#7f8a45", IRIS2 = "#c2a558";
const FUR = "#fbf5e9", SOFT = "#f1e6d3", DEEP = "#e2d2b8", TAN = "#dcae7c", RUST = "#c18a58", PINK = "#eccdb9", NOSE = "#a1604f", LIP = "#8a5046", EYE = "#24161a", PAW = "#d8c3a4";
/* how tall he is beside somebody one unit tall */
export const SIZE = [0.27, 0.34, 0.39];

export function drawFalkor(g, u, o) {
  const O = o || {}, t = O.t || 0, S = scissors(g, u, { unit: u, edge: 0.8 }), F = (p, c, e) => S.cut(p, c, e), near = (c, p, h) => F(p, c, { hold: h === undefined ? 0.42 : h }), flat = (p, c, a) => F(p, c, { flat: 1, plain: 1, ...(a ? { a } : {}) });
  const br = Math.sin(t * 1.7) * 0.006, wag = Math.sin(t * 7.5) * (t ? 1 : 0), tilt = Math.sin(t * 0.55) * 0.05 * (t ? 1 : 0);
  const M = (cx, cy, r) => (p) => { const C = Math.cos(r), s = Math.sin(r); return p.map(([a, b, c]) => [cx + (a - cx) * C - (b - cy) * s, cy + (a - cx) * s + (b - cy) * C, c]); };
  /* one long hair, cut with patience: from, to, how wide, how far it bends, how much it waves. mv: moved with his head */
  const hair = (x0, y0, x1, y1, w, b, v, k) => { const n = 11, j = [], ws = [], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; for (let i = 0; i < n; i++) { const f = i / (n - 1), o2 = (b || 0) * l * Math.sin(f * Math.PI) + (v || 0) * l * Math.sin(f * Math.PI * 2.4 + (k || 0)) * f; j.push([x0 + dx * f + nx * o2, y0 + dy * f + ny * o2]); ws.push(w * (f < 0.35 ? 0.55 + f * 1.28 : Math.max(0.02, 1 - Math.pow((f - 0.35) / 0.65, 1.7)))); } return limb(j, ws); };
  const comb = (l, hold, mv) => l.forEach(([x0, y0, x1, y1, w, b, v, c], i) => F((mv || ((p) => p))(hair(x0, y0, x1, y1, w, b, v, i * 1.7)), c || FUR, { hold: hold || 0.3 }));
  /* a row of locks: from, to, and what color each one is */
  const row = (l, hold, mv) => l.forEach(([x0, y0, x1, y1, w, b, c]) => F((mv || ((p) => p))(lock(x0, y0, x1, y1, w, b)), c || FUR, { hold: hold || 0.35 }));
  /* hazel, and green when the light is on them. lid: how far down the upper lid is, 0 to 1 */
  const eye = (x, y, r, mv, shut, lid, wide) => {
    const q = mv || ((p) => p); if (shut) { near(EYE, q(limb([[x - r, y - r * 0.1], [x, y + r * 0.4], [x + r, y - r * 0.15]], [r * 0.1, r * 0.42, r * 0.1])), 0.1); return; }
    flat(q(oval(x, y + r * 0.05, r * 1.24, r * 1.16)), mix(PINK, "#b98068", 0.5)); near(EYE, q(oval(x, y, r * 1.02, r)), 0.2); flat(q(oval(x, y + r * 0.03, r * 0.84, r * 0.82)), IRIS); flat(q(oval(x, y + r * 0.34, r * 0.6, r * 0.42)), IRIS2, 0.75); flat(q(oval(x, y, r * (wide || 0.58), r * (wide || 0.6))), "#1a1013"); if (wide) flat(q(oval(x, y + r * 0.42, r * 0.42, r * 0.22)), IRIS2, 0.55); flat(q(oval(x + r * 0.3, y - r * 0.34, r * 0.27, r * 0.27)), "#ffffff"); flat(q(oval(x - r * 0.36, y + r * 0.36, r * 0.13, r * 0.13)), "#ffffff", 0.8);
    if (lid) { const h = y - r * 1.2 + r * 1.5 * lid; near(SOFT, q(smooth([[x - r * 1.35, y - r * 0.2, 1], [x - r * 0.9, y - r * 1.35], [x + r * 0.9, y - r * 1.35], [x + r * 1.35, y - r * 0.2, 1], [x + r * 0.6, h], [x - r * 0.6, h]])), 0.2); S.strip(q([[x - r * 1.2, y - r * 0.26], [x - r * 0.6, h + r * 0.02], [x + r * 0.6, h + r * 0.02], [x + r * 1.2, y - r * 0.26]]), [r * 0.08, r * 0.2, r * 0.2, r * 0.08], EYE, { plain: 1 }); }
  };
  /* the short face of a lion dog: nose nearly level with the eyes, broad lips, and the lower one a little in front */
  const face = (x, y, k, q, lid, c, young) => {
    const er = young ? 0.069 : 0.057; eye(x - 0.155 * k, y, er * k, q, shut, lid, young && 0.76); eye(x + 0.155 * k, y, er * k, q, shut, lid, young && 0.76);
    near(c || SOFT, q(smooth([[x - 0.15 * k, y + 0.12 * k], [x - 0.09 * k, y + 0.045 * k], [x + 0.09 * k, y + 0.045 * k], [x + 0.15 * k, y + 0.12 * k], [x + 0.11 * k, y + 0.21 * k], [x, y + 0.225 * k], [x - 0.11 * k, y + 0.21 * k]])), 0.25);
    if (young) return;
    near(mix(LIP, FUR, 0.45), q(smooth([[x - 0.075 * k, y + 0.2 * k], [x, y + 0.18 * k], [x + 0.075 * k, y + 0.2 * k], [x + 0.05 * k, y + 0.25 * k], [x - 0.05 * k, y + 0.25 * k]])), 0.15); S.strip(q([[x - 0.085 * k, y + 0.19 * k], [x - 0.04 * k, y + 0.207 * k], [x, y + 0.188 * k], [x + 0.04 * k, y + 0.207 * k], [x + 0.085 * k, y + 0.19 * k]]), 0.015 * k, LIP, { plain: 1 });
  };
  /* a curl, the way they are cut on temple dogs */
  const curl = (x, y, r, m, c) => { near(c, oval(x, y, r, r), 0.35); const p = []; for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI * 3.1 + (m > 0 ? 0 : Math.PI), R = r * (0.86 - i * 0.052); p.push([x + m * Math.cos(a) * R, y + Math.sin(a) * R]); } S.strip(p, [r * 0.05, r * 0.17, r * 0.12], dk(DEEP, 0.12), { plain: 1 }); };
  /* a little weather, for somebody who deserves it */
  const cloud = (x, m) => { const c = O.ground || "#e9dcc0"; /* what he sits on. The launcher gives it a color of its own */ F(smooth([[x - m * 0.12, 0.0, 1], [x - m * 0.13, -0.07], [x, -0.11], [x + m * 0.14, -0.07], [x + m * 0.3, -0.03], [x + m * 0.34, 0.0, 1]]), c, { hold: 0.4 }); curl(x + m * 0.12, -0.05, 0.05, m, lt(c, 0.2)); curl(x - m * 0.0, -0.085, 0.072, -m, lt(c, 0.35)); };
  const snout = (x, y, r, mv) => { const q = mv || ((p) => p); near(NOSE, q(smooth([[x - r, y - r * 0.32], [x - r * 0.55, y - r * 0.82], [x + r * 0.55, y - r * 0.82], [x + r, y - r * 0.32], [x + r * 0.62, y + r * 0.42], [x, y + r * 0.8], [x - r * 0.62, y + r * 0.42]])), 0.5); flat(q(oval(x - r * 0.1, y - r * 0.5, r * 0.5, r * 0.15)), lt(NOSE, 0.42), 0.8); [-1, 1].forEach((m) => flat(q(oval(x + m * r * 0.45, y + r * 0.02, r * 0.2, r * 0.17, m * 0.5)), "#4e2a26")); S.strip(q([[x, y + r * 0.7], [x, y + r * 1.25]]), r * 0.13, LIP, { plain: 1 }); };
  /* only: the head without the rest of him. He also gets it that way when he is asleep, and it lies on his paws then */
  let only = !!O.head, shut = O.blink; const AGE = [puppy, shaggy, groomed][O.stage || 0]; if (O.asleep) asleep(); else AGE();

  /* ---------- the first three years ---------- */
  function puppy() {
    const q = M(0.06, -0.5, only ? O.turn || 0 : tilt * 1.1 + 0.03), W2 = mix(SOFT, FUR, 0.45); if (O.before) O.before({ S, F, near, comb, q, flat }); if (!only) {
    /* a tail that has only just been discovered, carried like a flag */
    comb([[-0.26, -0.16, -0.52, -0.42 + wag * 0.05, 0.13, 0.3, 0.02, mix(SOFT, TAN, 0.3)], [-0.27, -0.17, -0.42, -0.5 + wag * 0.06, 0.12, 0.26, 0.02, FUR], [-0.27, -0.15, -0.54, -0.3 + wag * 0.04, 0.09, 0.28, 0.02, W2]], 0.45);
    F(smooth([[-0.3, 0.0, 1], [-0.36, -0.14], [-0.28, -0.32], [-0.12, -0.46], [0.2, -0.46], [0.3, -0.26], [0.28, 0.0, 1]]), W2); near(mix(FUR, TAN, 0.24), smooth([[-0.29, -0.22], [-0.2, -0.36], [-0.08, -0.4], [-0.12, -0.28], [-0.22, -0.18]]), 0.08);
    F(smooth([[-0.36, -0.01], [-0.38, -0.14], [-0.27, -0.22], [-0.14, -0.14], [-0.12, 0.0, 1], [-0.36, 0.0, 1]]), FUR, { hold: 0.6 }); near(FUR, smooth([[-0.32, -0.055], [-0.2, -0.085], [-0.08, -0.045], [-0.09, 0.0, 1], [-0.33, 0.0, 1]]));
    /* front legs, together, very straight. He has seen somebody do it */
    [[-0.005, W2], [0.17, FUR]].forEach(([x, c]) => { F(limb([[x + 0.01, -0.34], [x, -0.18], [x + 0.005, -0.04]], [0.17, 0.145, 0.145]), c); near(c, smooth([[x - 0.085, -0.065], [x + 0.01, -0.1], [x + 0.115, -0.055], [x + 0.112, 0.0, 1], [x - 0.085, 0.0, 1]])); [0.03, 0.068].forEach((k) => S.strip([[x + k, -0.045], [x + k + 0.003, -0.006]], 0.01, dk(PAW, 0.2), { plain: 1 })); });
    /* the beginning of a mane */
    comb([[-0.1, -0.44, -0.18, -0.24, 0.13, 0.1, 0.05, SOFT], [0.26, -0.44, 0.33, -0.24, 0.13, -0.1, 0.05, SOFT], [-0.02, -0.42, -0.07, -0.19, 0.13, 0.08, 0.05, FUR], [0.18, -0.42, 0.22, -0.19, 0.13, -0.08, 0.05, FUR], [0.08, -0.42, 0.08, -0.14, 0.15, 0.02, 0.04, W2]], 0.35); }
    /* ears the color of toast */
    [[-1, -0.24], [1, 0.38]].forEach(([m, x]) => { F(q(smooth([[x - m * 0.12, -0.9], [x + m * 0.02, -0.86], [x + m * 0.12, -0.68], [x + m * 0.1, -0.47], [x + m * 0.01, -0.4], [x - m * 0.08, -0.5], [x - m * 0.12, -0.7]])), TAN, { hold: 0.6 }); comb([[x - m * 0.03, -0.86, x + m * 0.07, -0.43, 0.1, -m * 0.12, 0.03, RUST], [x - m * 0.07, -0.86, x - m * 0.01, -0.42, 0.09, -m * 0.08, 0.03, mix(TAN, RUST, 0.4)]], 0.22, q); });
    F(q(smooth([[-0.24, -0.62], [-0.23, -0.84], [-0.1, -0.99], [0.07, -1.02], [0.24, -0.99], [0.37, -0.84], [0.38, -0.62], [0.27, -0.46], [0.07, -0.41], [-0.13, -0.46]])), FUR);
    /* a flame on the brow, where the parting is going to be */
    near(mix(TAN, FUR, 0.3), q(smooth([[0.07, -0.95, 1], [0.105, -0.86], [0.095, -0.79], [0.07, -0.765], [0.045, -0.79], [0.035, -0.86]])), 0.06); near(mix(FUR, TAN, 0.2), q(smooth([[-0.17, -0.66], [-0.1, -0.74], [-0.02, -0.68], [-0.06, -0.58], [-0.15, -0.58]])), 0.05); near(mix(FUR, TAN, 0.2), q(smooth([[0.31, -0.66], [0.24, -0.74], [0.16, -0.68], [0.2, -0.58], [0.29, -0.58]])), 0.05);
    face(0.07, -0.665, 1.0, q, O.lid || 0, mix(FUR, TAN, 0.14), true);
    comb([[0.04, -0.575, -0.1, -0.505, 0.07, -0.2, 0.03, FUR], [0.1, -0.575, 0.24, -0.505, 0.07, 0.2, 0.03, FUR]], 0.18, q); snout(0.07, -0.615, 0.05, q); S.strip(q([[0.005, -0.548], [0.036, -0.515], [0.07, -0.54], [0.104, -0.515], [0.135, -0.548]]), 0.014, LIP, { plain: 1 });
    comb([[0.06, -1.0, -0.17, -0.82, 0.1, 0.2, 0.03, W2], [0.08, -1.0, 0.31, -0.82, 0.1, -0.2, 0.03, W2], [0.06, -1.0, -0.09, -0.88, 0.07, 0.24, 0.03, FUR], [0.08, -1.0, 0.23, -0.88, 0.07, -0.24, 0.03, FUR], [0.07, -0.99, 0.01, -1.08 + br, 0.035, 0.26, 0.04, FUR], [0.07, -0.99, 0.14, -1.1 + br, 0.035, -0.26, 0.04, W2]], 0.2, q); if (O.over) O.over({ S, F, near, comb, q, flat });
  }

  /* ---------- all of it, down to the floor, like a robe ---------- */
  function shaggy() {
    const q = M(0.06, -0.55, only ? 0 : tilt * 0.5), W2 = mix(SOFT, FUR, 0.45), T2 = mix(SOFT, TAN, 0.24); if (!only) {
    /* the plume, over his back */
    comb([[-0.32, -0.2, -0.74, -0.34 + wag * 0.02, 0.13, 0.3, 0.05, DEEP], [-0.32, -0.24, -0.72, -0.52 + wag * 0.025, 0.14, 0.32, 0.05, mix(SOFT, TAN, 0.25)], [-0.3, -0.27, -0.6, -0.68 + wag * 0.03, 0.14, 0.34, 0.05, FUR], [-0.28, -0.26, -0.44, -0.68 + wag * 0.03, 0.12, 0.34, 0.05, W2]], 0.45);
    F(smooth([[-0.44, 0.0, 1], [-0.46, -0.16], [-0.36, -0.4], [-0.16, -0.62], [0.28, -0.62], [0.46, -0.34], [0.52, -0.1], [0.5, 0.0, 1]]), SOFT);
    for (let i = 0; i < 11; i++) { const f = i / 10, x = -0.36 + 0.78 * f; comb([[x, -0.36, x + (f - 0.5) * 0.2, -0.002, 0.125, (0.5 - f) * 0.16, 0.06, [DEEP, W2, T2, SOFT][i % 4]]], 0.24); }
    for (let i = 0; i < 9; i++) { const f = i / 8, x = -0.29 + 0.68 * f; comb([[x, -0.52, x + (f - 0.5) * 0.22, -0.11 - (i % 2) * 0.05, 0.13, (0.5 - f) * 0.18, 0.06, [FUR, SOFT, W2][i % 3]]], 0.26); }
    [[-0.03, W2], [0.22, FUR]].forEach(([x, c]) => { near(mix(PAW, FUR, 0.45), smooth([[x - 0.07, -0.035], [x + 0.02, -0.07], [x + 0.115, -0.03], [x + 0.11, 0.0, 1], [x - 0.07, 0.0, 1]])); comb([[x - 0.03, -0.2, x - 0.06, -0.022, 0.07, 0.08, 0.04, c], [x + 0.02, -0.2, x + 0.02, -0.03, 0.07, 0, 0.04, FUR], [x + 0.07, -0.2, x + 0.1, -0.022, 0.07, -0.08, 0.04, c]], 0.18); });
    }
    /* long ears, going to tan */
    [[-1, 0.06], [1, 0.08]].forEach(([m, x]) => comb([[x + m * 0.24, -0.86, x + m * 0.52, -0.36, 0.17, -m * 0.18, 0.05, RUST], [x + m * 0.22, -0.86, x + m * 0.45, -0.3, 0.17, -m * 0.15, 0.05, TAN], [x + m * 0.2, -0.88, x + m * 0.36, -0.3, 0.15, -m * 0.12, 0.05, mix(TAN, FUR, 0.45)]], 0.45, q));
    F(q(smooth([[-0.23, -0.64], [-0.23, -0.86], [-0.1, -1.0], [0.07, -1.04], [0.24, -1.0], [0.37, -0.86], [0.37, -0.64], [0.26, -0.48], [0.07, -0.43], [-0.12, -0.48]])), FUR);
    /* a beard, for thinking with */
    comb([[-0.14, -0.64, -0.29, -0.22, 0.14, 0.14, 0.07, SOFT], [0.28, -0.64, 0.43, -0.22, 0.14, -0.14, 0.07, SOFT], [-0.08, -0.58, -0.18, -0.16, 0.14, 0.1, 0.07, FUR], [0.22, -0.58, 0.32, -0.16, 0.14, -0.1, 0.07, FUR], [-0.01, -0.54, -0.07, -0.13, 0.14, 0.06, 0.07, W2], [0.15, -0.54, 0.21, -0.13, 0.14, -0.06, 0.07, W2], [0.07, -0.52, 0.07, -0.07 + br, 0.15, 0.02, 0.06, FUR]], 0.36, q);
    near(mix(TAN, FUR, 0.38), q(smooth([[0.07, -0.96, 1], [0.105, -0.88], [0.095, -0.81], [0.07, -0.785], [0.045, -0.81], [0.035, -0.88]])), 0.05);
    face(0.07, -0.705, 1.02, q, 0.3, W2);
    /* the moustache, in two layers */
    comb([[0.03, -0.62, -0.23, -0.38, 0.1, -0.2, 0.06, SOFT], [0.11, -0.62, 0.37, -0.38, 0.1, 0.2, 0.06, SOFT], [0.03, -0.6, -0.13, -0.31, 0.1, -0.13, 0.06, FUR], [0.11, -0.6, 0.27, -0.31, 0.1, 0.13, 0.06, FUR]], 0.24, q); snout(0.07, -0.645, 0.06, q);
    /* the hair is parted, so that he can see you, and falls either side of his eyes */
    comb([[0.05, -1.03, -0.36, -0.4, 0.17, 0.24, 0.05, SOFT], [0.09, -1.03, 0.5, -0.4, 0.17, -0.24, 0.05, SOFT], [0.06, -1.035, -0.29, -0.44, 0.15, 0.27, 0.05, FUR], [0.08, -1.035, 0.43, -0.44, 0.15, -0.27, 0.05, FUR], [0.06, -1.04, -0.23, -0.58, 0.12, 0.3, 0.04, W2], [0.08, -1.04, 0.37, -0.58, 0.12, -0.3, 0.04, W2]], 0.28, q);
    /* brows long enough to have opinions */
    comb([[0.0, -0.8, -0.23, -0.72, 0.05, 0.26, 0.05, FUR], [0.14, -0.8, 0.37, -0.72, 0.05, -0.26, 0.05, FUR], [0.06, -1.03, -0.06, -1.1 + br, 0.028, 0.26, 0.05, FUR], [0.08, -1.03, 0.19, -1.12 + br, 0.026, -0.26, 0.05, W2], [0.07, -1.03, 0.08, -1.14 + br, 0.022, 0.1, 0.05, FUR]], 0.16, q);
  }

  /* ---------- groomed, and old, and entirely aware of it ---------- */
  function groomed() {
    const q = M(0.08, -0.66, only ? 0 : tilt * 0.45), tw = wag * 0.014, W2 = mix(SOFT, FUR, 0.45), clip = mix(FUR, PINK, 0.22); if (!only) {
    cloud(-0.42, -1); cloud(0.46, 1);
    /* a plume like the crest of a wave */
    comb([[-0.26, -0.18, -0.68, -0.42 + tw, 0.13, 0.36, 0.04, mix(SOFT, TAN, 0.4)], [-0.26, -0.2, -0.64, -0.6 + tw, 0.14, 0.38, 0.04, mix(SOFT, TAN, 0.18)], [-0.25, -0.22, -0.52, -0.76 + tw * 2, 0.15, 0.4, 0.04, FUR], [-0.24, -0.22, -0.38, -0.74 + tw * 2, 0.13, 0.4, 0.04, W2]], 0.45);
    F(smooth([[-0.3, 0.0, 1], [-0.37, -0.15], [-0.31, -0.34], [-0.17, -0.54], [0.04, -0.66], [0.28, -0.6], [0.36, -0.34], [0.26, -0.1], [0.0, -0.05], [-0.06, 0.0, 1]]), clip); near(mix(clip, TAN, 0.22), smooth([[-0.3, -0.3], [-0.19, -0.47], [-0.07, -0.55], [-0.09, -0.42], [-0.21, -0.27]]), 0.06);
    F(smooth([[-0.36, -0.02], [-0.39, -0.17], [-0.29, -0.29], [-0.15, -0.23], [-0.1, -0.08], [-0.14, 0.0, 1], [-0.36, 0.0, 1]]), FUR, { hold: 0.65 }); near(FUR, smooth([[-0.3, -0.07], [-0.15, -0.105], [-0.03, -0.055], [-0.035, 0.0, 1], [-0.31, 0.0, 1]]));
    [[0.0, W2], [0.23, FUR]].forEach(([x, c]) => { F(limb([[x + 0.02, -0.52], [x, -0.33], [x + 0.005, -0.17], [x + 0.01, -0.05]], [0.17, 0.13, 0.115, 0.135]), c); near(c, smooth([[x - 0.08, -0.07], [x + 0.015, -0.11], [x + 0.12, -0.06], [x + 0.118, 0.0, 1], [x - 0.08, 0.0, 1]])); comb([[x - 0.045, -0.17, x - 0.085, -0.045, 0.045, 0.14, 0.04, W2], [x + 0.055, -0.17, x + 0.1, -0.05, 0.045, -0.14, 0.04, W2]], 0.15); [0.035, 0.075].forEach((k) => S.strip([[x + k, -0.05], [x + k + 0.003, -0.006]], 0.01, dk(PAW, 0.25), { plain: 1 })); });
    }
    /* his ears, down past his chin, tan on the inside */
    [[-1, 0.07], [1, 0.09]].forEach(([m, x]) => comb([[x + m * 0.24, -0.88, x + m * 0.56, -0.4, 0.18, -m * 0.18, 0.05, RUST], [x + m * 0.24, -0.86, x + m * 0.64, -0.5, 0.08, -m * 0.2, 0.06, TAN], [x + m * 0.22, -0.88, x + m * 0.49, -0.34, 0.18, -m * 0.15, 0.05, TAN], [x + m * 0.21, -0.9, x + m * 0.39, -0.34, 0.15, -m * 0.12, 0.05, mix(TAN, FUR, 0.5)]], 0.45, q));
    /* the mane, brushed out over his chest, with a curl where every layer ends */
    F(smooth([[-0.2, -0.66], [0.08, -0.74], [0.36, -0.66], [0.4, -0.46], [0.26, -0.3], [0.08, -0.25], [-0.1, -0.3], [-0.24, -0.46]]), SOFT);
    comb([[-0.12, -0.68, -0.41, -0.32, 0.15, 0.16, 0.08, mix(SOFT, TAN, 0.3)], [0.28, -0.68, 0.57, -0.32, 0.15, -0.16, 0.08, mix(SOFT, TAN, 0.3)], [-0.1, -0.65, -0.31, -0.24, 0.16, 0.13, 0.08, W2], [0.26, -0.65, 0.47, -0.24, 0.16, -0.13, 0.08, W2], [-0.06, -0.62, -0.21, -0.19, 0.16, 0.1, 0.08, FUR], [0.22, -0.62, 0.37, -0.19, 0.16, -0.1, 0.08, FUR], [0.0, -0.58, -0.1, -0.16, 0.15, 0.08, 0.08, SOFT], [0.16, -0.58, 0.26, -0.16, 0.15, -0.08, 0.08, SOFT], [0.08, -0.56, 0.08, -0.1 + br, 0.17, 0.02, 0.07, FUR]], 0.34);
   
    /* the head, combed, with a parting down the middle */
    F(q(smooth([[-0.2, -0.72], [-0.21, -0.9], [-0.1, -1.04], [0.08, -1.08], [0.26, -1.04], [0.37, -0.9], [0.36, -0.72], [0.26, -0.57], [0.08, -0.52], [-0.1, -0.57]])), FUR);
    near(mix(TAN, FUR, 0.22), q(smooth([[0.08, -1.02, 1], [0.118, -0.93], [0.105, -0.86], [0.08, -0.83], [0.055, -0.86], [0.042, -0.93]])), 0.05); near(lt(TAN, 0.45), q(smooth([[0.08, -0.97, 1], [0.097, -0.91], [0.09, -0.875], [0.08, -0.86], [0.07, -0.875], [0.063, -0.91]])), 0.03);
    face(0.08, -0.765, 0.98, q, 0.34, W2);
    /* the moustache */
    comb([[0.04, -0.69, -0.25, -0.46, 0.1, -0.22, 0.06, SOFT], [0.12, -0.69, 0.41, -0.46, 0.1, 0.22, 0.06, SOFT], [0.04, -0.67, -0.16, -0.38, 0.1, -0.15, 0.06, FUR], [0.12, -0.67, 0.32, -0.38, 0.1, 0.15, 0.06, FUR], [0.055, -0.545, 0.0, -0.32, 0.09, 0.08, 0.05, W2], [0.105, -0.545, 0.16, -0.32, 0.09, -0.08, 0.05, W2], [0.08, -0.53, 0.08, -0.29, 0.08, 0.0, 0.04, FUR]], 0.24, q); snout(0.08, -0.71, 0.058, q);
    comb([[0.06, -1.07, -0.34, -0.46, 0.17, 0.25, 0.04, SOFT], [0.1, -1.07, 0.5, -0.46, 0.17, -0.25, 0.04, SOFT], [0.07, -1.075, -0.26, -0.46, 0.15, 0.27, 0.04, FUR], [0.09, -1.075, 0.42, -0.46, 0.15, -0.27, 0.04, FUR], [0.07, -1.08, -0.2, -0.62, 0.11, 0.3, 0.03, W2], [0.09, -1.08, 0.36, -0.62, 0.11, -0.3, 0.03, W2]], 0.28, q);
    comb([[0.02, -0.86, -0.2, -0.775, 0.05, 0.26, 0.05, FUR], [0.14, -0.86, 0.36, -0.775, 0.05, -0.26, 0.05, FUR]], 0.16, q);
    /* what will not lie flat, whatever the groomer does */
    comb([[0.08, -1.05, -0.03, -1.17 + br, 0.045, 0.26, 0.05, FUR], [0.08, -1.05, 0.2, -1.17 + br, 0.045, -0.26, 0.05, FUR], [0.08, -1.05, 0.09, -1.2 + br, 0.04, 0.08, 0.05, W2]], 0.2, q);
  }

  /* ---------- asleep: rolled up on the floor, with the chin on his front paws ---------- */
  function asleep() {
    const k = O.stage || 0, b = Math.sin(t * 1.1) * 0.012, W2 = mix(SOFT, FUR, 0.45), T2 = mix(SOFT, TAN, 0.24), back = k === 2 ? mix(FUR, PINK, 0.16) : k ? SOFT : W2;
    /* what he lies on: an old king gets his clouds here as well */
    if (k === 2) { cloud(-0.62, -1); cloud(0.6, 1); } g.save(); g.beginPath(); g.rect(-3 * u, -3 * u, 6 * u, 3.004 * u); g.clip();
    /* his back, and the haunch in front of it */
    F(smooth([[-0.82, 0.0, 1], [-0.89, -0.14], [-0.8, -0.34], [-0.58, -0.47 - b], [-0.24, -0.5 - b], [0.1, -0.46 - b], [0.4, -0.36], [0.52, -0.14], [0.5, 0.0, 1]]), back, { hold: 0.6 });
    if (k < 2) near(mix(FUR, TAN, 0.26), smooth([[-0.7, -0.3], [-0.55, -0.41 - b], [-0.34, -0.45 - b], [-0.3, -0.36], [-0.46, -0.28], [-0.62, -0.22]]), 0.08);
    if (k === 1) { /* hair down to the floor */ for (let i = 0; i < 10; i++) comb([[-0.72 + i * 0.1, -0.33, -0.84 + i * 0.112, -0.004, 0.14, 0.1, 0.06, [DEEP, W2, T2, SOFT][i % 4]]], 0.24); for (let i = 0; i < 8; i++) comb([[-0.62 + i * 0.105, -0.45 - b, -0.72 + i * 0.112, -0.17 - (i % 2) * 0.05, 0.14, 0.12, 0.06, [FUR, SOFT, W2][i % 3]]], 0.26); }
    else { F(smooth([[-0.8, -0.02], [-0.84, -0.18], [-0.7, -0.32 - b], [-0.5, -0.33 - b], [-0.36, -0.2], [-0.34, -0.02, 1], [-0.78, 0.0, 1]]), FUR, { hold: 0.65 }); comb([[-0.3, -0.47 - b, -0.38, -0.24, 0.13, 0.1, 0.05, W2], [-0.14, -0.49 - b, -0.2, -0.24, 0.14, 0.08, 0.05, SOFT], [0.02, -0.48 - b, -0.02, -0.22, 0.14, 0.06, 0.05, FUR]], 0.3); }
    near(k === 1 ? mix(PAW, FUR, 0.45) : FUR, smooth([[-0.5, -0.06], [-0.34, -0.1], [-0.19, -0.05], [-0.19, 0.0, 1], [-0.5, 0.0, 1]]));
    /* the plume has come all the way around */
    comb(k ? [[-0.8, -0.16, -0.3, -0.03, 0.17, 0.2, 0.05, DEEP], [-0.84, -0.14, -0.4, -0.012, 0.16, 0.18, 0.05, T2], [-0.8, -0.2, -0.24, -0.08, 0.14, 0.16, 0.05, FUR], [-0.86, -0.1, -0.52, -0.01, 0.12, 0.14, 0.05, W2]] : [[-0.8, -0.14, -0.42, -0.02, 0.15, 0.2, 0.03, mix(SOFT, TAN, 0.3)], [-0.82, -0.17, -0.36, -0.065, 0.14, 0.18, 0.03, FUR], [-0.84, -0.1, -0.54, -0.01, 0.1, 0.14, 0.03, W2]], 0.4);
    /* two paws in front of him, and a head that has become too heavy */
    [[0.12, W2], [0.5, FUR]].forEach(([x, c]) => { near(c, smooth([[x - 0.12, -0.075], [x, -0.125], [x + 0.13, -0.07], [x + 0.14, 0.0, 1], [x - 0.13, 0.0, 1]]), 0.5); [-0.03, 0.03].forEach((d) => S.strip([[x + d + 0.01, -0.055], [x + d + 0.013, -0.006]], 0.011, dk(PAW, 0.2), { plain: 1 })); });
    only = true; shut = 1; g.translate(0.235 * u, ([0.385, 0.4, 0.46][k] - b * 0.6) * u); AGE(); g.restore();
  }
}
