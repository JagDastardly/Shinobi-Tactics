/* Headbands: a strip of cloth that goes round the head, and a metal plate that is bent to fit the brow. Measured in heads, like the hair.
   band   straight across the brow       long   the same, with long loose ends      tilt, tiltL   pulled down on a slant, so the cloth covers one eye
   side   the plate over one temple      hair   worn like a hairband                cap, back     a cloth tied over the whole head, plate in front or behind
   guard  a metal frame for the brow and both cheeks, and no cloth to be seen */
import { unpack } from "../core/cut.js";
import { dk, limb, lock, lt, oval, smooth } from "./paper.js";

const STEEL = "#c3c9d0", LINE = "#3f4652";
/* which eye the cloth covers: 1 for the one on the right of the picture, -1 for the other, 0 for none */
export const covered = (hat) => (hat === "tilt" ? 1 : hat === "tiltL" ? -1 : 0);
/* these leave the temples free, so hair that hangs down at the side falls over the cloth */
export const underHair = (hat) => ["band", "long", "side", "tilt", "tiltL"].includes(hat);

/* a bent plate: x, y its middle, w and h half its size, a how far it is turned, b how much its middle hangs down. t: how much narrower the left end is, for a plate seen from the side */
export function bent(x, y, w, h, a = 0, b = 0.02, t = 0) { const co = Math.cos(a), si = Math.sin(a), n = 6, at = (u, v) => [x + u * co - v * si, y + u * si + v * co], top = [], low = []; for (let i = 0; i <= n; i++) { const k = (i / n) * 2 - 1, d = b * (1 - k * k), q = h * (1 - t * (1 - k) * 0.5); top.push(at(w * k, d - q)); low.unshift(at(w * k, d + q)); } return [...top, ...low].map(([u, v], i) => (i === 0 || i === n || i === n + 1 || i === 2 * n + 1 ? [u, v, 1] : [u, v])); }

/* the scratch through a plate. slash: true for the usual one, or what somebody has scratched into it with their own hand (core/cut.js). at(u, v): a place on the plate, from -1 to 1. h: half its height
   Seen from far away a thin line would be gone, so the widest place of a line is never narrower than the usual one is */
export function gash(slash, at, h, bar, fine) {
  const own = slash !== true; unpack(own ? slash : null).forEach((p) => { const most = Math.max(...p.map((q) => q[2])), k = own ? Math.max(1, 0.27 / most) : 1, w = p.map((q) => q[2] * k * h), l = p.map(([u, v]) => at(u, v)); if (own && fine) bar(l.map(([x, y]) => [x + h * 0.05, y + h * 0.09]), w.map((x) => x * 1.12), "#f1f4f7"); bar(l, w, "#241c28"); });
}
export function bandOn(R, { C, I, bar, mark }) {
  const { L, S, H, up } = R, k = L.hat, bc = L.bandC, low = { flat: 0, hold: 0.35 }, w = R.sway * 2;
  /* o: x, y, w, h, a, b, t as in bent; r how big the village's mark is */
  const plate = (o) => {
    const p = bent(o.x, o.y, o.w, o.h, o.a, o.b, o.t), a = o.a || 0, co = Math.cos(a), si = Math.sin(a), at = (u, v) => { const d = (o.b === undefined ? 0.02 : o.b) * (1 - (u / o.w) * (u / o.w)); return [o.x + u * co - (v + d) * si, o.y + u * si + (v + d) * co]; };
    C(p, STEEL, { hold: 0.6 });
    if (S.fine) S.inside(H(p), () => { /* light along the upper edge, shade along the lower one, and the two ends turned away */
      bar([-1, -0.5, 0, 0.5, 1].map((u) => at(u * o.w, -o.h * 0.84)), 0.018, "#e6eaee"); bar([-1, -0.5, 0, 0.5, 1].map((u) => at(u * o.w, o.h * 0.88)), 0.018, "#99a1ab");
      [-1, 1].forEach((d) => [-0.52, 0, 0.52].forEach((v) => I(oval(...at(d * o.w * 0.87, v * o.h), 0.0115, 0.0115), "#717985", { plain: 1 }))); });
    const [mx, my] = at(0, 0); mark(mx, my, o.r || o.h * 0.94, a); if (L.slash) { const cut = () => gash(L.slash, (u, v) => at(u * o.w, v * o.h), o.h, bar, S.fine); /* your own lines end where the metal ends */ if (L.slash === true) cut(); else S.inside(H(p), cut); }
  };
  const folds = (l) => { if (S.fine) l.forEach((p) => bar(p, [0.004, 0.012, 0.004], dk(bc, 0.28))); };
  /* the knot at the back of the head, a little lower than the cloth in front */
  const knot = (y = -0.06, l = 0.34) => { C(lock(-0.03, y, -0.15 + w, y + l, 0.12, 0.1), dk(bc, 0.1)); C(lock(0.04, y, 0.17 + w, y + l * 1.1, 0.12, -0.1), bc); C(smooth([[-0.085, y - 0.045], [0.0, y - 0.058], [0.085, y - 0.045], [0.075, y + 0.045], [0, y + 0.055], [-0.075, y + 0.045]]), lt(bc, 0.05), { hold: 0.5 }); };
  /* cloth seen from the front is widest over the brow and gets narrower where it goes round the head */
  const cloth = (p) => C(smooth(p), bc);
  const straight = [[-0.402, -0.232], [-0.2, -0.272], [0.03, -0.272], [0.25, -0.272], [0.41, -0.236], [0.412, -0.122], [0.25, -0.082], [0.03, -0.068], [-0.2, -0.082], [-0.402, -0.118]];

  if (k === "band" || k === "long" || k === "side") {
    if (k === "long" && !up) { C(lock(-0.37, -0.18, -0.84 + w, 0.3, 0.13, 0.14), dk(bc, 0.14)); C(lock(-0.36, -0.15, -0.66 + w, 0.54, 0.13, 0.1), bc); }
    cloth(straight);
    if (up) { folds([[[-0.36, -0.2], [-0.2, -0.17], [-0.06, -0.09]], [[0.36, -0.2], [0.2, -0.17], [0.06, -0.09]]]); knot(-0.13, k === "long" ? 0.72 : 0.36); return; }
    if (k === "side") { folds([[[-0.38, -0.2], [-0.16, -0.21], [0.06, -0.19]], [[-0.38, -0.14], [-0.14, -0.14], [0.06, -0.15]]]); plate({ x: 0.238, y: -0.18, w: 0.17, h: 0.09, a: 0.06, b: 0.006, r: 0.08 }); return; }
    folds([[[-0.39, -0.2], [-0.3, -0.205], [-0.22, -0.19]], [[-0.39, -0.15], [-0.3, -0.14], [-0.22, -0.14]], [[0.4, -0.2], [0.34, -0.205], [0.28, -0.19]]]); plate({ x: 0.035, y: -0.183, w: 0.236, h: 0.088, b: 0.012 }); return;
  }
  const d = covered(k); if (d) {
    /* high over one temple, down over the eye on the other side and under the ear. The plate lies in the cloth and follows its slant; the cloth below it is what covers the eye */
    const m = (x) => (d > 0 ? x : 0.03 - x), f = (p) => p.map(([a, b, c]) => [m(a), b, c]);
    if (up) { cloth(d > 0 ? [[-0.41, -0.05], [-0.2, -0.14], [0.05, -0.24], [0.25, -0.31], [0.4, -0.33], [0.41, -0.22], [0.25, -0.16], [0.03, -0.07], [-0.2, 0.04], [-0.4, 0.09]] : [[0.41, -0.05], [0.2, -0.14], [-0.05, -0.24], [-0.25, -0.31], [-0.4, -0.33], [-0.41, -0.22], [-0.25, -0.16], [-0.03, -0.07], [0.2, 0.04], [0.4, 0.09]]); knot(-0.13); return; }
    cloth(f([[-0.402, -0.33], [-0.24, -0.342], [-0.05, -0.3], [0.2, -0.205], [0.4, -0.112], [0.418, 0.06], [0.392, 0.262, 1], [0.3, 0.238], [0.16, 0.178], [0.02, 0.092], [-0.13, -0.035], [-0.26, -0.13], [-0.402, -0.2]]));
    folds([f([[-0.39, -0.29], [-0.29, -0.28], [-0.19, -0.25]]), f([[-0.38, -0.235], [-0.27, -0.205], [-0.17, -0.15]]), f([[0.02, 0.03], [0.18, 0.115], [0.4, 0.17]]), f([[0.13, 0.05], [0.26, 0.085], [0.4, 0.08]])]);
    plate({ x: m(0.085), y: -0.13, w: 0.236, h: 0.086, a: d * 0.45, b: -0.008 }); return;
  }
  if (k === "hair") { /* over the crown of the head and down behind the ears */
    if (up) { cloth([[-0.41, -0.2], [-0.3, -0.42], [0.0, -0.53], [0.3, -0.42], [0.41, -0.2], [0.385, -0.05], [0.28, -0.26], [0.0, -0.37], [-0.28, -0.26], [-0.385, -0.05]]); return; }
    C(smooth([[-0.405, 0.03], [-0.425, -0.2], [-0.32, -0.42], [-0.12, -0.535], [0.03, -0.555], [0.19, -0.53], [0.36, -0.41], [0.45, -0.19], [0.42, 0.03, 1], [0.385, 0.01], [0.385, -0.16], [0.3, -0.31], [0.17, -0.39], [0.03, -0.41], [-0.11, -0.39], [-0.26, -0.31], [-0.36, -0.16], [-0.37, 0.02]]), bc);
    folds([[[-0.39, -0.08], [-0.37, -0.24], [-0.27, -0.38]], [[0.41, -0.08], [0.39, -0.24], [0.3, -0.37]]]); plate({ x: 0.03, y: -0.468, w: 0.205, h: 0.078, b: -0.03 }); return;
  }
  if (k === "cap" || k === "back") {
    if (up) { cloth([[-0.425, 0.02], [-0.44, -0.27], [-0.25, -0.5], [0.03, -0.56], [0.3, -0.5], [0.45, -0.27], [0.43, 0.02], [0.33, 0.2], [0.18, 0.29], [0.0, 0.32], [-0.18, 0.29], [-0.33, 0.2]]); folds([[[-0.38, -0.1], [-0.22, 0.05], [-0.07, 0.17]], [[0.38, -0.1], [0.22, 0.05], [0.07, 0.17]], [[-0.3, -0.34], [-0.17, -0.1], [-0.05, 0.13]], [[0.3, -0.34], [0.17, -0.1], [0.05, 0.13]]]); if (k === "back") plate({ x: 0, y: -0.09, w: 0.24, h: 0.088, b: 0.012 }); knot(0.2, 0.32); return; }
    /* the ends of the knot show behind the neck */
    C(lock(-0.34, 0.0, -0.56 + w, 0.42, 0.13, 0.12), dk(bc, 0.14)); C(lock(-0.35, 0.02, -0.44 + w, 0.52, 0.11, 0.08), dk(bc, 0.05));
    cloth([[-0.4, 0.06, 1], [-0.432, -0.12], [-0.41, -0.3], [-0.27, -0.475], [-0.05, -0.55], [0.12, -0.55], [0.31, -0.46], [0.425, -0.27], [0.438, -0.1], [0.41, 0.05, 1], [0.375, -0.045], [0.22, -0.082], [0.03, -0.072], [-0.18, -0.082], [-0.345, -0.045]]);
    folds([[[-0.39, -0.02], [-0.33, -0.14], [-0.21, -0.2]], [[-0.4, -0.12], [-0.33, -0.25], [-0.2, -0.31]], [[0.4, -0.02], [0.36, -0.13], [0.29, -0.19]], [[0.41, -0.12], [0.35, -0.25], [0.25, -0.32]], [[-0.24, -0.4], [-0.02, -0.46], [0.24, -0.41]]]);
    if (k === "cap") plate({ x: 0.035, y: -0.18, w: 0.236, h: 0.088, b: 0.012 }); else C(limb([[-0.405, -0.1], [-0.2, -0.135], [0.03, -0.138], [0.24, -0.135], [0.42, -0.1]], [0.045, 0.07, 0.074, 0.07, 0.045]), lt(bc, 0.07), { hold: 0.4 }); return;
  }
  if (k === "guard") { /* the metal runs down in front of the ears to the jaw */
    if (up) { C(smooth([[-0.41, -0.24], [0, -0.28], [0.41, -0.24], [0.41, -0.12], [0, -0.09], [-0.41, -0.12]]), dk(STEEL, 0.2)); return; }
    const F = smooth([[-0.41, -0.2], [-0.2, -0.292], [0.03, -0.31], [0.26, -0.292], [0.42, -0.2], [0.438, 0.06], [0.4, 0.27], [0.325, 0.365, 1], [0.292, 0.26], [0.33, 0.06], [0.312, -0.05], [0.2, -0.1], [0.03, -0.108], [-0.14, -0.1], [-0.268, -0.05], [-0.288, 0.06], [-0.25, 0.26], [-0.285, 0.365, 1], [-0.37, 0.27], [-0.412, 0.06]]);
    C(F, STEEL, { hold: 0.7 }); if (S.fine) { S.inside(H(F), () => { bar([[-0.41, -0.17], [-0.2, -0.262], [0.03, -0.28], [0.26, -0.262], [0.42, -0.17]], 0.018, "#e6eaee"); }); [[-0.35, 0.16], [0.385, 0.16], [-0.355, -0.06], [0.382, -0.06]].forEach(([a, b]) => I(oval(a, b, 0.012, 0.012), "#717985", { plain: 1 })); }
    mark(0.03, -0.196, 0.078, 0); if (L.slash) gash(L.slash, (u, v) => [0.035 + u * 0.205, -0.197 + v * 0.1 - 0.012 * (u * u)], 0.088, bar, S.fine);
  }
  void low;
}
