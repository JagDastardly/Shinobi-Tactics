/* Puts the masks of missing-nin together. data/masks.js says which pieces a mask needs, ui/roadMaskPieces.js draws the pieces.
     isRoadMask(k)               whether a mask is one of these ("k-kiri-3")
     isJaw(k)                    whether it only covers the mouth and the jaw
     roadMask(k, T, part)        draws it. What T needs: see ui/roadMaskPieces.js
   BACK says which pieces somebody sees from behind as well, INSIDE which of them are painted on the mask, BEHIND which of them begin behind it. A new piece that is none of these needs no entry here.
   What makes a good mask: one look is enough to see a face or an animal. A few large shapes, one idea, and nothing that covers all of it like the pattern of a cloth */
import { maskAt, onlyJaw } from "../data/masks.js";
import { dk, limb, smooth } from "./paper.js";
import { boxOf, FORM, PIECES } from "./roadMaskPieces.js";

const H = { hold: 0.35 };
export const isRoadMask = (k) => !!maskAt(k), isJaw = onlyJaw;

/* somebody sees these from behind too */ const BACK = ["horns", "ears", "mane", "kabuto", "fur"];
/* painted on it, so it ends where the mask ends */ const INSIDE = ["scales", "facets", "waterline", "half", "patch", "bandage", "cracks", "moss", "spots", "ink", "ink1", "carve", "carve1", "script", "split", "hunterhalf", "hinge"];
/* begins behind it */ const BEHIND = ["fur", "lames"], early = ([n, , , from]) => BEHIND.includes(n) || (n === "hang" && from === "low");
/* nobody has skin between a mask and the hair: there is dark cloth under it */
const CLOTH = smooth([[-0.365, -0.16], [-0.35, 0.14], [-0.26, 0.36], [-0.1, 0.5], [0.08, 0.545], [0.24, 0.46], [0.345, 0.27], [0.385, 0.08], [0.385, -0.16], [0.2, -0.3], [-0.2, -0.29]]);
/* part "all": from the front. "back": what can be seen around a head from behind. "hood": the strap that holds it, seen from behind */
export function roadMask(k, T, part) {
  const M = maskAt(k), only = part === "back" ? BACK : part === "hood" ? [] : null; if (!M) return; const F = M.p.find((q) => q[0] === "shell"); T.shape = smooth(FORM[F[1]]); { const [a, b, c, d] = boxOf(T.shape); T.cx = (a + c) / 2; T.cy = Math.max(-0.04, Math.min(0.03, (b + d) / 2)); }
  const draw = ([name, ...x]) => { if (only && !only.includes(name)) return; const f = PIECES[name]; if (!f) return; if (INSIDE.includes(name) && T.inside) T.inside(T.shape, () => f(T, ...x)); else f(T, ...x); };
  if (only) M.p.forEach(draw); else { const at = M.p.indexOf(F); M.p.slice(0, at).filter((q) => !early(q)).forEach(draw); if (!M.jaw) T.C(CLOTH, "#1c181e", { hold: 0.3 }); M.p.filter(early).forEach(draw); M.p.slice(at).filter((q) => !early(q)).forEach(draw); }
  if (part === "hood" && !M.jaw) { const W = M.p.find((q) => q[0] === "cloth"); T.C(limb(smooth([[-0.42, -0.06], [0.0, -0.1], [0.43, -0.07]], true), W ? [0.19, 0.2, 0.19] : [0.035, 0.04, 0.035]), W ? dk(W[2], 0.12) : dk(F[2] || "#2a2430", 0.3), H); }
}
