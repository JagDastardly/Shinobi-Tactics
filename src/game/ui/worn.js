/* What somebody wears when they are more than themselves: the giant that stands round a pair of Mangekyo eyes, and the
   chakra of a tailed beast. Cut from tissue rather than paper, so that whoever is inside can still be seen. There is always
   a sheet behind them and a thinner one in front.
     drawWorn(g, W, x, y, u, t, side, f)   u: how tall the person is   side: "back" | "front"   f: { up, right }
     W: { k: "susanoo" | "v1" | "v2" | "tbm" | "baryon" | "gates", glow, arm, whole, id, n: which Gate }   wornOf(look, form) makes one, or null
   Points are in heights of the person: feet at 0, the top of the head at -1. Everybody faces right. */
import { GLOWS } from "../data/mangekyo.js";
import { drawBeast } from "./beasts.js";
import { gateBack, gateFront } from "./gateLook.js";
import { cloud, dk, limb, lock, lt, oval, rimOn, scissors, sheetOf, smooth, toothOver } from "./paper.js";

const S = Math.sin, K = Math.cos, INK = "#1d1220"; const rn = (i, k) => { const v = S(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const at = (p, x, y, k, r) => { const c = K(r || 0) * (k || 1), n = S(r || 0) * (k || 1); return p.map(([a, b, q]) => [x + a * c - b * n, y + a * n + b * c, q]); };
const flip = (p) => p.map(([a, b, q]) => [-a, b, q]);
const FORMS = ["susanoo", "v1", "v2", "tbm", "baryon", "gates"];
/* how much room it takes, in heights: [half its width, how tall, how much below the feet] */
export const ROOM = { susanoo: [2.15, 3.5, 0.2], v1: [1.25, 1.85, 0.2], v2: [1.5, 1.9, 0.2], tbm: [2.0, 2.4, 0.25], baryon: [1.5, 2.0, 0.2], gates: [1.5, 2.75, 0.25] };
export const isHuge = (form) => form === "susanoo" || form === "tbm";
export const wornOf = (L, form) => (FORMS.includes(form) ? { k: form, glow: L.glow || "violet", arm: L.arm || "sword", whole: !!L.whole, id: L.host || 9, n: L.gate || 1 } : null);

/* flames cut in one sheet, along the ground or along an arm */
const fire = (C, x, y, w, h, n, t, cs, o) => { for (let i = 0; i < n; i++) { const p = n === 1 ? 0.5 : i / (n - 1), X = x + (p - 0.5) * w, k = h * (0.7 + rn(i, 3) * 0.45) * (0.62 + 0.5 * S(p * 3.14)), b = S(t * 3 + i * 1.7) * w * 0.05; C.cut(lock(X, y, X + (p - 0.5) * w * 0.22 + b, y - k, Math.min((w / n) * 1.9, k * 0.52), i % 2 ? 0.12 : -0.12), cs[i % cs.length], o); } };
/* a tail: bends one way, tapers, and may end in something */
function tail(C, x, y, a, len, w, bend, cs, t, o) { const O = o || {}, pt = [], ws = []; for (let q = 0; q <= 7; q++) { const p = q / 7, b = a + bend * p + S(t * 1.5 + a * 3) * 0.1 * p; pt.push([x + K(b) * len * p, y + S(b) * len * p]); ws.push(w * (O.club ? [0.7, 0.9, 1.2, 1.5, 1.6, 1.5, 1.1, 0.25] : O.thin ? [0.8, 0.85, 0.8, 0.7, 0.6, 0.5, 0.35, 0.04] : [0.7, 1, 1.2, 1.25, 1.1, 0.85, 0.5, 0.04])[q]); } const p = limb(pt, ws); C.cut(p, cs[0]); C.inside(p, () => C.cut(limb(pt.slice(1, 7), [0.004, w * 0.42, 0.004]), cs[1], { flat: 1, plain: 1 })); if (O.spikes) [2, 3, 4, 5].forEach((q) => { const [a1, b1] = pt[q], [a2, b2] = pt[q + 1], r = Math.atan2(b2 - b1, a2 - a1); C.cut(at([[-0.6, 0, 1], [0.6, 0, 1], [0.2, -1.6, 1]], a1 + S(r) * ws[q] * 0.4, b1 - K(r) * ws[q] * 0.4, w * 0.6, r), cs[1]); }); if (O.flame) fire(C, pt[6][0], pt[6][1] + w * 0.4, w * 2.6, w * 3.2, 3, t, [cs[1], cs[2] || cs[0]]); }

/* ---------- the giant ---------- */
const BONES = (a) => ({ a, d: dk(a, 0.32), dd: dk(a, 0.52), l: lt(a, 0.32), ll: lt(a, 0.62), eye: "#fff3b8" });
const CREST = {
  /* what is on the helmet goes with what is in the hand */
  sword: (C, c) => [-1, 1].forEach((m) => C.cut(smooth([[m * 0.1, -2.42, 1], [m * 0.3, -2.56], [m * 0.36, -2.86, 1], [m * 0.17, -2.62], [m * 0.02, -2.5, 1]]), m > 0 ? c.ll : c.l)),
  seal: (C, c, t) => fire(C, 0, -2.4, 0.42, 0.46, 5, t, [c.l, c.ll, c.a]),
  shuriken: (C, c) => [-0.9, -0.45, 0, 0.45, 0.9].forEach((r, i) => C.cut(at(smooth([[-0.05, 0, 1], [-0.075, -0.2], [0, -0.4, 1], [0.075, -0.2], [0.05, 0, 1]]), 0, -2.38, 1, r), i % 2 ? c.l : c.ll)),
  bow: (C, c) => C.cut(smooth([[-0.44, -2.78, 1], [-0.3, -2.5], [0, -2.4], [0.3, -2.5], [0.44, -2.78, 1], [0.24, -2.6], [0, -2.54], [-0.24, -2.6]]), c.ll),
  spear: (C, c) => [-1, 1].forEach((m) => { C.cut(limb([[m * 0.08, -2.42], [m * 0.24, -2.6], [m * 0.27, -2.88]], [0.07, 0.055, 0.02]), c.l); C.cut(limb([[m * 0.22, -2.58], [m * 0.42, -2.66], [m * 0.5, -2.8]], [0.05, 0.04, 0.015]), c.ll); }),
  shield: (C, c) => { C.cut(oval(0, -2.36, 0.4, 0.4), c.l); C.cut(oval(0, -2.36, 0.29, 0.29), c.d); },
};
/* a hand closed round something, or open */
const fist = (C, x, y, c) => { C.cut(smooth(at([[-1, -0.6], [0, -1], [1, -0.6], [1.05, 0.5], [0, 0.95], [-1, 0.5]], x, y, 0.13)), c.l); [-0.5, 0, 0.5].forEach((d) => C.cut(limb([[x + d * 0.13, y - 0.08], [x + d * 0.14, y + 0.08]], [0.018, 0.018]), c.d, { flat: 1 })); };
const claw = (C, x, y, c) => { C.cut(oval(x, y, 0.13, 0.12), c.a); [-0.75, -0.25, 0.25, 0.75].forEach((r, i) => C.cut(at(smooth([[-0.045, 0, 1], [-0.05, 0.14], [0.01, 0.29, 1], [0.05, 0.12], [0.045, 0, 1]]), x + r * 0.11, y + 0.06, 1, -r * 0.6), i % 2 ? c.l : c.ll)); };
const ARM = {
  sword: (C, x, y, c, t) => { fire(C, x + 0.3, y - 0.52, 0.42, 0.62, 4, t, [c.dd, INK]); C.cut(smooth(at([[-0.075, 0.1, 1], [-0.1, -0.7], [-0.02, -1.55, 1], [0.13, -0.8], [0.085, 0.1, 1]], x, y, 1, 0.42)), c.ll); C.cut(limb(at([[0.0, 0.05], [0.025, -0.7], [0, -1.35]], x, y, 1, 0.42), [0.02, 0.035, 0.01]), c.a, { flat: 1 }); C.cut(limb(at([[-0.19, 0.08], [0.19, 0.08]], x, y, 1, 0.42), [0.07, 0.07]), c.d); C.cut(limb(at([[0, 0.1], [0, 0.42]], x, y, 1, 0.42), [0.07, 0.06]), c.dd); },
  seal: (C, x, y, c, t) => { const w = S(t * 3) * 0.03; C.cut(smooth(at([[-0.1, 0.1, 1], [-0.18 + w, -0.35], [-0.03, -0.75], [-0.17 - w, -1.15], [0.03, -1.62, 1], [0.06 - w, -1.15], [0.16, -0.72], [0.04 + w, -0.35], [0.1, 0.1, 1]], x, y, 1, 0.36)), c.ll); C.cut(limb(at([[0, 0], [-0.05, -0.4], [0.05, -0.78], [-0.04, -1.2]], x, y, 1, 0.36), [0.05, 0.05, 0.04, 0.01]), "#fff3c8", { flat: 1 }); const [[a, b], [a2, b2]] = at([[0, 0.24], [0, 0.44]], x, y, 1, 0.36); C.cut(oval(a, b, 0.12, 0.12), c.d); C.cut(oval(a2, b2, 0.17, 0.17), c.dd); C.cut(oval(a2 - 0.03, b2 - 0.03, 0.07, 0.07), c.a, { flat: 1 }); },
  shuriken: (C, x, y, c, t) => { for (let i = 0; i < 3; i++) C.cut(at(smooth([[0, -0.1, 1], [0.24, -0.3], [0.17, -0.78, 1], [-0.03, -0.55], [-0.2, -0.16, 1]]), x + 0.12, y - 0.32, 1, t * 0.9 + i * 2.094), i ? c.l : c.ll); C.cut(oval(x + 0.12, y - 0.32, 0.2, 0.2), c.d); C.cut(oval(x + 0.12, y - 0.32, 0.09, 0.09), INK, { flat: 1 }); },
  bow: (C, x, y, c) => { C.cut(limb([[x - 0.3, y - 1.05], [x + 0.06, y - 0.72], [x + 0.17, y], [x + 0.06, y + 0.68], [x - 0.3, y + 0.98]], [0.03, 0.085, 0.12, 0.085, 0.03]), c.ll); C.cut(limb([[x - 0.3, y - 1.03], [x - 0.62, y - 0.02], [x - 0.3, y + 0.96]], [0.014, 0.014, 0.014]), "#fff6dc", { flat: 1 }); C.cut(limb([[x - 0.62, y - 0.02], [x + 0.42, y - 0.02]], [0.034, 0.034]), c.d); C.cut([[x + 0.4, y - 0.13, 1], [x + 0.72, y - 0.02, 1], [x + 0.4, y + 0.09, 1], [x + 0.47, y - 0.02, 1]], c.l); },
  spear: (C, x, y, c) => { C.cut(limb(at([[0, 1.25], [0, -1.1]], x, y, 1, 0.16), [0.062, 0.062]), c.dd); C.cut(smooth(at([[-0.05, -1.05, 1], [-0.17, -1.3], [0, -1.78, 1], [0.17, -1.3], [0.05, -1.05, 1]], x, y, 1, 0.16)), c.ll); C.cut(limb(at([[0, -1.12], [0, -1.6]], x, y, 1, 0.16), [0.035, 0.012]), c.a, { flat: 1 }); [-0.1, 0.02, 0.12].forEach((d) => { const [[a, b]] = at([[d, -1.0]], x, y, 1, 0.16); C.cut(lock(a, b, a - 0.05 + d, b + 0.32, 0.08, 0.1), d ? c.l : c.a); }); },
  shield: (C, x, y, c) => { const X = x + 0.08, Y = y - 0.04; C.cut(oval(X, Y, 0.62, 0.62), c.d); C.cut(oval(X, Y, 0.52, 0.52), c.l); for (let i = 0; i < 8; i++) { const a = i * 0.785; C.cut(oval(X + K(a) * 0.41, Y + S(a) * 0.41, 0.05, 0.05), c.dd, { hold: 0.3 }); } C.cut(oval(X, Y, 0.3, 0.3), c.ll); C.cut(smooth([[X - 0.2, Y + 0.02], [X - 0.05, Y - 0.2], [X + 0.02, Y - 0.2], [X - 0.12, Y + 0.12]]), "#ffffff", { flat: 1, a: 0.75 }); },
};
function giant(C, W, t, up) {
  const c = BONES(GLOWS[W.glow] || GLOWS.violet), z = S(t * 1.6) * 0.02;
  /* everything it has, if both eyes have given all they can: wings, and a coat of plates */
  if (W.whole) [-1, 1].forEach((m) => [0, 1, 2, 3].forEach((i) => { const p = smooth([[0.35, -1.75 + i * 0.12, 1], [1.05 - i * 0.05, -2.55 + i * 0.42 + z], [1.95 - i * 0.16, -2.95 + i * 0.62 + z * 2, 1], [1.5 - i * 0.1, -2.05 + i * 0.4], [0.5, -1.35 + i * 0.1, 1]]); C.cut(m < 0 ? flip(p) : p, i % 2 ? c.d : c.dd); }));
  /* it does not have legs. It comes up out of the ground like smoke */
  fire(C, 0, 0.04, 2.0, 1.15, 11, t, [c.dd, c.d]); fire(C, 0, 0.05, 1.55, 0.85, 9, t + 1, [c.d, c.a]);
  /* the far arm */
  const L1 = [-0.86, -1.66], L2 = [-1.42, -1.3 + z], L3 = [-1.28, -0.74 + z]; C.cut(limb([L1, L2], [0.3, 0.2]), c.d); C.cut(limb([L2, L3], [0.21, 0.15]), c.a); claw(C, L3[0], L3[1], c);
  /* the spine and the ribs behind whoever it is */
  C.cut(limb([[0, -0.2], [0, -1.0], [0, -1.9]], [0.13, 0.17, 0.2]), c.d); for (let i = 0; i < 6; i++) C.cut(oval(0, -0.36 - i * 0.24, 0.12, 0.055), c.l, { hold: 0.4 });
  for (let i = 0; i < 4; i++) { const y = -1.42 + i * 0.27, w = [0.78, 0.74, 0.64, 0.5][i]; [-1, 1].forEach((m) => C.cut(limb([[0, y], [m * w * 0.7, y - 0.09], [m * w, y + 0.1], [m * w * 0.9, y + 0.24]], [0.11, 0.12, 0.1, 0.05]), c.d)); }
  /* the shoulders and the chest over them */
  const plate = [[-0.98, -1.6], [-0.7, -1.88], [0, -1.98], [0.7, -1.88], [0.98, -1.6], [0.72, -1.38], [0.3, -1.46], [0, -1.4], [-0.3, -1.46], [-0.72, -1.38]]; C.cut(smooth(plate), c.a); C.inside(smooth(plate), () => { C.cut(smooth([[-0.9, -1.72], [-0.5, -1.92], [0, -1.98], [0.5, -1.92], [0.9, -1.72], [0.4, -1.78], [0, -1.82], [-0.4, -1.78]]), c.l, { flat: 1, plain: 1 }); });
  if (W.whole || up) { const p = smooth([[-0.66, -1.72, 1], [0.66, -1.72, 1], [0.58, -1.2], [0.4, -0.98, 1], [-0.4, -0.98, 1], [-0.58, -1.2]]); C.cut(p, c.d); C.inside(p, () => [0, 1, 2, 3].forEach((i) => C.cut(limb([[-0.7, -1.62 + i * 0.18], [0, -1.57 + i * 0.18], [0.7, -1.62 + i * 0.18]], [0.055, 0.075, 0.055]), i % 2 ? c.a : c.l, { flat: 1 }))); }
  if (W.whole) [-0.62, -0.31, 0, 0.31, 0.62].forEach((x, i) => C.cut(smooth([[x * 0.7 - 0.15, -1.0, 1], [x * 0.7 + 0.15, -1.0, 1], [x + 0.2, -0.45, 1], [x, -0.36], [x - 0.2, -0.45, 1]]), i % 2 ? c.a : c.d));
  /* the head */
  C.cut(limb([[0, -1.8], [0, -2.05]], [0.24, 0.26]), c.dd); CREST[W.arm] && W.arm === "shield" && CREST.shield(C, c, t);
  C.cut(smooth([[-0.42, -1.96, 1], [-0.4, -2.26], [-0.22, -2.5], [0, -2.56], [0.22, -2.5], [0.4, -2.26], [0.42, -1.96, 1], [0.27, -2.06], [-0.27, -2.06]]), c.d);
  if (up) { [-0.2, 0, 0.2].forEach((x) => C.cut(limb([[x * 0.5, -2.5], [x, -2.28], [x * 1.4, -2.02]], [0.03, 0.045, 0.03]), c.a, { flat: 1 })); }
  else { const face = smooth([[-0.27, -2.32], [0, -2.39], [0.29, -2.32], [0.3, -2.1], [0.19, -1.9], [0.02, -1.81, 1], [-0.16, -1.9], [-0.28, -2.1]]); C.cut(face, c.l); C.inside(face, () => { C.cut(smooth([[-0.3, -2.08], [0.02, -2.0], [0.32, -2.08], [0.24, -1.78], [-0.2, -1.78]]), c.a, { flat: 1, plain: 1 }); C.cut(smooth([[-0.17, -1.985, 1], [0.02, -2.02], [0.21, -1.985, 1], [0.13, -1.86], [0.02, -1.83], [-0.1, -1.86]]), INK, { flat: 1 }); });
    [[-0.13, 0.05], [-0.04, 0.035], [0.08, 0.035], [0.17, 0.05]].forEach(([x, h]) => C.cut([[x - 0.025, -2.0, 1], [x + 0.025, -2.0, 1], [x, -2.0 + h * 1.9, 1]], "#fff6e2", { hold: 0.3 })); [-0.09, 0.13].forEach((x) => C.cut([[x - 0.022, -1.85, 1], [x + 0.022, -1.85, 1], [x, -1.94, 1]], "#fff6e2", { hold: 0.3 }));
    [[-1, -0.125], [1, 0.155]].forEach(([m, x]) => { C.cut(smooth([[x - m * 0.1, -2.1, 1], [x, -2.19], [x + m * 0.12, -2.23, 1], [x + m * 0.05, -2.1]]), INK, { flat: 1 }); C.cut(smooth([[x - m * 0.07, -2.115, 1], [x + m * 0.01, -2.165], [x + m * 0.085, -2.2, 1], [x + m * 0.035, -2.12]]), c.eye, { flat: 1 }); }); C.cut(limb([[-0.3, -2.34], [0.015, -2.25], [0.33, -2.34]], [0.06, 0.09, 0.06]), c.dd); }
  if (CREST[W.arm] && W.arm !== "shield") CREST[W.arm](C, c, t);
  /* the shoulder plates, and the arm that holds something */
  [-1, 1].forEach((m) => [0, 1, 2].slice(0, W.whole ? 3 : 2).forEach((i) => { const p = smooth([[0.66 + i * 0.05, -1.9 + i * 0.13, 1], [1.02 + i * 0.05, -1.82 + i * 0.13], [1.2 + i * 0.04, -1.56 + i * 0.13, 1], [0.96 + i * 0.03, -1.55 + i * 0.13], [0.7, -1.64 + i * 0.12, 1]]); C.cut(m < 0 ? flip(p) : p, i % 2 ? c.a : c.l); }));
  const R1 = [0.92, -1.58], R2 = [1.38, -1.22 + z], R3 = [1.46, -1.68 + z]; if (W.arm !== "shield") (ARM[W.arm] || ARM.sword)(C, R3[0], R3[1], c, t); C.cut(limb([R1, R2], [0.27, 0.2]), c.a); C.cut(limb([R2, R3], [0.22, 0.17]), c.l); fist(C, R3[0], R3[1], c); if (W.arm === "shield") ARM.shield(C, R3[0], R3[1] + 0.1, c, t);
}
/* the ribs that close in front */
function ribs(C, W, t) { const c = BONES(GLOWS[W.glow] || GLOWS.violet); for (let i = 0; i < 4; i++) { const y = -1.42 + i * 0.27, w = [0.78, 0.74, 0.64, 0.5][i]; [-1, 1].forEach((m) => C.cut(limb([[m * w * 0.98, y + 0.08], [m * w * 0.72, y + 0.26], [m * w * 0.2, y + 0.3]], [0.06, 0.11, 0.05]), i % 2 ? c.l : c.ll)); } fire(C, 0, 0.09, 1.5, 0.42, 9, t + 2, [c.a, c.l, c.d]); }

/* ---------- a tailed beast's chakra ---------- */
/* what each of the nine shows of itself through somebody: what is on the head, and its tails */
const EARS = {
  1: (C, a, b) => [-1, 1].forEach((m) => { C.cut(oval(m * 0.17, -1.05, 0.085, 0.09), a); C.cut(oval(m * 0.17, -1.04, 0.045, 0.05), b, { flat: 1 }); }),
  2: (C, a, b) => [-1, 1].forEach((m) => { C.cut([[m * 0.05, -1.0, 1], [m * 0.2, -1.32, 1], [m * 0.24, -0.92, 1]], a); C.cut([[m * 0.11, -1.02, 1], [m * 0.19, -1.22, 1], [m * 0.21, -0.97, 1]], b, { flat: 1 }); }),
  3: (C, a, b) => [-0.62, 0, 0.62].forEach((r, i) => C.cut(at([[-0.06, 0, 1], [0.06, 0, 1], [0, -0.3, 1]], S(r) * 0.17, -0.86 - K(r) * 0.16, 1, r), i === 1 ? b : a)),
  4: (C, a, b) => [-0.7, -0.25, 0.25, 0.7].forEach((r, i) => C.cut(at(smooth([[-0.045, 0, 1], [-0.03, -0.17], [0.02, -0.32, 1], [0.05, -0.14], [0.045, 0, 1]]), S(r) * 0.17, -0.86 - K(r) * 0.16, 1, r * 0.7), i % 2 ? b : a)),
  5: (C, a, b) => [-1, 1].forEach((m) => C.cut(limb([[m * 0.08, -1.0], [m * 0.14, -1.24], [m * 0.02 + 0.02, -1.44]], [0.07, 0.055, 0.015]), m > 0 ? b : a)),
  6: (C, a, b) => [-1, 1].forEach((m) => { C.cut(limb([[m * 0.07, -0.98], [m * 0.13, -1.18], [m * 0.2, -1.32]], [0.055, 0.045, 0.04]), a); C.cut(oval(m * 0.21, -1.35, 0.055, 0.055), b); }),
  7: (C, a, b) => { C.cut(smooth([[-0.07, -0.98, 1], [-0.05, -1.24], [0.06, -1.5, 1], [0.08, -1.2], [0.08, -0.98, 1]]), b); void a; },
  8: (C, a, b) => [-1, 1].forEach((m) => C.cut(smooth([[m * 0.12, -0.98, 1], [m * 0.34, -1.04], [m * 0.4, -1.3, 1], [m * 0.27, -1.16], [m * 0.09, -1.1, 1]]), m > 0 ? b : a)),
  9: (C, a, b) => [-1, 1].forEach((m) => { C.cut(smooth([[m * 0.05, -0.98, 1], [m * 0.16, -1.24], [m * 0.32, -1.46, 1], [m * 0.3, -1.14], [m * 0.21, -0.9, 1]]), a); C.cut(smooth([[m * 0.12, -1.02, 1], [m * 0.2, -1.22], [m * 0.28, -1.34, 1], [m * 0.27, -1.12], [m * 0.21, -0.98, 1]]), b, { flat: 1 }); }),
};
const TAIL = { 1: { club: 1 }, 2: { flame: 1 }, 3: { spikes: 1 }, 6: { thin: 1 }, 8: { thin: 1 } };
/* n tails, spread out behind */
const spread = (C, id, n, len, w, cs, t) => { for (let i = 0; i < n; i++) { const f = n === 1 ? 0.35 : i / (n - 1), a = -2.75 + f * (n > 4 ? 2.35 : 1.1), side = n > 4 && f > 0.5 ? -1 : 1; tail(C, side > 0 ? -0.1 : 0.1, -0.42, a, len * (0.86 + 0.18 * S(f * 3.14)), w, side * (n === 1 ? 0.95 : 0.6), i % 2 ? [cs[1], cs[2], cs[0]] : cs, t + i, TAIL[id]); } if (id === 7) [-1, 1].forEach((m) => [0, 1].forEach((k) => { const p = smooth([[0.06, -0.72 + k * 0.1, 1], [0.6, -1.1 + k * 0.24 + S(t * 5) * 0.05], [0.98 - k * 0.1, -0.92 + k * 0.32], [0.66, -0.6 + k * 0.2], [0.08, -0.55 + k * 0.08, 1]]); C.cut(m < 0 ? flip(p) : p, k ? cs[1] : cs[2]); })); };
/* a shape a little bigger than a person: the head, the arms out, and the legs apart */
const SHROUD = [[0, -1.12], [0.2, -1.02], [0.24, -0.82], [0.2, -0.72], [0.4, -0.6], [0.48, -0.38], [0.42, -0.26], [0.29, -0.34], [0.27, -0.42], [0.27, -0.2], [0.34, 0.03, 1], [0.04, 0.05, 1], [0, -0.14], [-0.04, 0.05, 1], [-0.34, 0.03, 1], [-0.27, -0.2], [-0.27, -0.42], [-0.29, -0.34], [-0.42, -0.26], [-0.48, -0.38], [-0.4, -0.6], [-0.2, -0.72], [-0.24, -0.82], [-0.2, -1.02]];
const nails = (C, col) => [-1, 1].forEach((m) => [-0.05, 0, 0.05].forEach((d) => C.cut([[m * 0.44 + d - 0.018, -0.28, 1], [m * 0.44 + d + 0.018, -0.28, 1], [m * 0.46 + d * 1.3, -0.18, 1]], col, { hold: 0.3 })));
const bubbles = (C, n, t, cs) => { for (let i = 0; i < n; i++) { const p = (t * 0.4 + rn(i, 1)) % 1, x = (rn(i, 2) - 0.5) * 0.86, y = -0.02 - p * 1.1, r = 0.02 + rn(i, 4) * 0.035; C.cut(oval(x, y, r, r), cs[i % cs.length], { flat: 1 }); C.cut(oval(x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3), "#fff0d8", { flat: 1, plain: 1 }); } };
/* the colors: the first two are always the red of a seal giving way. After that it is the beast's own */
export const hue = (id) => (id === 9 ? "#f0a024" : { 1: "#d9ab5c", 2: "#4f9be6", 3: "#5fa898", 4: "#e0603a", 5: "#e6dcc6", 6: "#9aa8ea", 7: "#8fbf4a", 8: "#a86ab0" }[id] || "#f0a024");
const RED = ["#c9402c", "#ee7a3c", "#f7ab5a"], DARK = ["#7d1c22", "#b03028", "#4c1018"];
const LAYER = {
  /* the Eight Gates: t goes from 0 to 1 and begins again */
  gates: { back: (C, W, t) => gateBack(C, W.n, t), front: (C, W, t) => gateFront(C, W.n, t) },
  v1: { back: (C, W, t) => { spread(C, W.id, 1, 1.05, 0.13, RED, t); (EARS[W.id] || EARS[9])(C, RED[0], RED[1]); fire(C, 0, 0.03, 0.9, 0.36, 7, t, [RED[1], RED[0]]); C.cut(smooth(SHROUD), RED[0]); nails(C, "#ffe9c8"); }, front: (C, W, t) => { C.cut(smooth(SHROUD), RED[1], { flat: 1, hold: 0 }); bubbles(C, 13, t, [RED[2], RED[0]]); fire(C, 0, 0.07, 0.8, 0.2, 7, t + 1, [RED[2], RED[1]]); } },
  v2: { back: (C, W, t) => { spread(C, W.id, Math.min(4, W.id), 1.22, 0.14, DARK, t); (EARS[W.id] || EARS[9])(C, DARK[0], DARK[1]); }, front: (C, W, t, up) => { const c = DARK; fire(C, 0, 0.05, 1.0, 0.34, 7, t, [c[1], c[0]]); C.cut(smooth(SHROUD), c[0]); C.inside(smooth(SHROUD), () => { [[0, -0.98, 0.17, 0.05], [0.2, -0.64, 0.13, 0.05], [-0.2, -0.64, 0.13, 0.05], [0, -0.52, 0.16, 0.12], [0.18, -0.1, 0.06, 0.12], [-0.18, -0.1, 0.06, 0.12]].forEach(([x, y, a, b], i) => C.cut(cloud(x, y, a, b, 8, 0.24), i % 2 ? c[1] : c[2], { flat: 1, a: 0.8 })); [-0.3, -0.1, 0.12, 0.3].forEach((x, i) => C.cut(limb([[x, -0.72 + rn(i, 2) * 0.1], [x + 0.03, -0.5], [x - 0.02, -0.3]], [0.008, 0.02, 0.006]), "#ef5a3a", { flat: 1 })); }); nails(C, "#f6e8d0");
      if (up) return; [[-1, -0.075], [1, 0.1]].forEach(([m, x]) => C.cut(smooth([[x - m * 0.045, -0.9, 1], [x, -0.945], [x + m * 0.07, -0.965, 1], [x + m * 0.03, -0.895]]), "#fff4d6", { flat: 1 })); C.cut(smooth([[-0.1, -0.84, 1], [0.015, -0.815], [0.13, -0.84, 1], [0.08, -0.765], [0.015, -0.755], [-0.05, -0.765]]), "#fff0d0", { flat: 1 }); [-0.05, 0.0, 0.05, 0.09].forEach((x) => C.cut([[x - 0.018, -0.835, 1], [x + 0.018, -0.835, 1], [x, -0.78, 1]], c[2], { flat: 1 })); } },
  tbm: { back: (C, W, t) => { const a = hue(W.id), cs = [dk(a, 0.08), lt(a, 0.3), lt(a, 0.55)]; fire(C, 0, 0.03, 0.95, 1.28, 9, t, [cs[0], cs[1]]); (EARS[W.id] || EARS[9])(C, a, cs[1]); C.cut(smooth(SHROUD), cs[1]); }, front: (C, W, t, up) => { const a = hue(W.id), l = lt(a, 0.55), k = dk(a, 0.62); C.cut(smooth(SHROUD), lt(a, 0.36), { flat: 1, hold: 0 }); void l; C.marks = () => { /* a row of beads at the collar, a ring over the belly, and a line down each side */ if (!up) { [-0.13, -0.08, -0.028, 0.028, 0.08, 0.13].forEach((x, i) => { const y = -0.69 + (0.017 - x * x) * 2.2; C.ink(oval(x, y, 0.02, 0.02), k); void i; }); C.ink(limb(Array.from({ length: 9 }, (_, i) => [K(i * 0.7) * (0.075 - i * 0.007), -0.5 + S(i * 0.7) * (0.075 - i * 0.007)]), [0.012, 0.018, 0.008]), k); } [-1, 1].forEach((m) => C.ink(limb([[m * 0.17, -0.64], [m * 0.13, -0.45], [m * 0.17, -0.08]], [0.012, 0.02, 0.012]), k)); }; fire(C, 0, 0.07, 0.86, 0.22, 7, t + 1, [lt(a, 0.5), a]); } },
  baryon: { back: (C, W, t) => { const cs = ["#d23c2c", "#ff8a4e", "#ffd0a0"]; spread(C, W.id, Math.max(3, W.id), 1.3, 0.1, cs, t); fire(C, 0, 0.03, 0.9, 1.35, 9, t, [cs[0], cs[1]]); (EARS[W.id] || EARS[9])(C, "#e8583a", cs[2]); C.cut(smooth(SHROUD), cs[1]); }, front: (C, W, t) => { C.cut(smooth(SHROUD), "#ff9a5e", { flat: 1, hold: 0 }); fire(C, 0, 0.07, 0.95, 0.36, 9, t + 1, ["#fff0d8", "#ff8a4e", "#d23c2c"]); bubbles(C, 6, t, ["#fff0d8"]); } },
};
/* how much of whoever is inside can be seen: [the sheet behind, the one in front] */
const SEEN = { susanoo: [0.86, 0.6], v1: [0.94, 0.4], v2: [0.96, 0.95], tbm: [0.95, 0.3], baryon: [0.94, 0.32], gates: [0.94, 0.8] };

export function drawWorn(g, W, x, y, u, t, side, f) {
  const [hw, tall, low] = ROOM[W.k], back = side === "back", up = !!(f && f.up), F = f && f.right === false ? -1 : 1; const m = g.getTransform(), z = Math.hypot(m.a, m.b) || 1, w = Math.ceil(hw * 2 * u * z), h = Math.ceil((tall + low) * u * z); if (!(w > 2 && h > 2)) return;
  const put = (c, a) => { g.save(); g.globalAlpha *= a; g.drawImage(c, 0, 0, w, h, x - hw * u, y - tall * u, hw * 2 * u, (tall + low) * u); g.restore(); };
  /* the beast itself stands over them, once the two of them agree about something */
  if (W.k === "tbm" && back) { const b = sheetOf("wornBeast", w, h); b.x.save(); b.x.setTransform(z, 0, 0, z, hw * u * z, tall * u * z); drawBeast(b.x, W.id, F * -0.22 * u, -0.02 * u, u * 1.95, t, { flip: F < 0, ground: false, air: false }); b.x.setTransform(1, 0, 0, 1, 0, 0); b.x.globalCompositeOperation = "source-atop"; b.x.globalAlpha = 0.5; b.x.fillStyle = lt(hue(W.id), 0.2); b.x.fillRect(0, 0, w, h); b.x.restore(); put(b.c, 0.74); }
  const top = sheetOf("worn", w, h), under = sheetOf("wornRim", w, h); [top.x, under.x].forEach((q) => { q.save(); q.setTransform(F * z, 0, 0, z, hw * u * z, tall * u * z); });
  rimOn(under.x, u * 0.026); const C = scissors(top.x, u * 1.4, { unit: u, rough: 1, rim: W.k === "susanoo" || back || W.k === "v2" ? under.x : null }); const late = []; C.ink = (p, c) => late.push([p, c]);
  if (W.k === "susanoo") { if (back) giant(C, W, t, up); else ribs(C, W, t); } else LAYER[W.k][side](C, W, t, up);
  if (C.marks) C.marks(); top.x.restore(); under.x.restore(); toothOver(top.x, w, h, 0.12); const a = SEEN[W.k][back ? 0 : 1]; put(under.c, Math.min(1, a * 0.92)); put(top.c, a);
  if (late.length) { const q = sheetOf("wornInk", w, h); q.x.save(); q.x.setTransform(F * z, 0, 0, z, hw * u * z, tall * u * z); const D = scissors(q.x, u * 1.4, { unit: u, rough: 1 }); late.forEach(([p, c]) => D.cut(p, c, { flat: 1, plain: 1 })); q.x.restore(); put(q.c, 0.9); }
}
