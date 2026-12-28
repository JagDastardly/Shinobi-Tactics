/* Families with the blood of an animal (data/beasts.js). They are people first: the body, the clothes and the haircut are the same as anybody's, and a few pieces come on top.
     look.folk = { ears, brow, crest, skin, tail, eyes } each the name of a piece, or missing    c, c2, belly, horn: colors    grown: 0 a small child, 1 young, 2 grown, 3 old
   ears   in place of human ones: toad (a flat round disc), snake (hardly anything), cat, owl (rows of feathers), deer, newt (six soft gills)
   brow   owl feathers over the eyes    crest   deer (antlers, which grow over the years), knobs, shark (hair like a fin), toad (raised eyes, for the art of the toads)
   skin   what is on the face    tail   cat (it splits when somebody is old), owl (a fan of feathers), newt    eyes   the shape of the pupil
   Everything is in measures of the head: 0, 0 is its middle, x to the side, y down. The eyes are at -0.15 and 0.2, and the chin is at 0.45 */
import { dk, limb, lock, lt, mix, oval, smooth } from "./paper.js";

export const PUPIL = { cat: [0.17, 0.7], snake: [0.13, 0.74], shark: [0.24, 0.24], toad: [0.62, 0.2], owl: [0.5, 0.5], deer: [0.58, 0.28], newt: [0.62, 0.62] };
/* draws the pupil in place of a round one. r is how big the whole eye is */
export function pupil(g, L, x, y, r) {
  /* Toad Eyes: gold from one corner to the other, and a pupil like a bar. Rare, and handed on by itself */
  if (L.folk && L.folk.crest === "toad") { const c = L.eyeL, R = r * 2.4; g.fillStyle = dk(c, 0.12); g.fillRect(x - R, y - R, R * 2, R * 2); g.fillStyle = lt(c, 0.16); g.beginPath(); g.arc(x, y, r * 1.02, 0, 7); g.fill(); g.strokeStyle = dk(c, 0.42); g.lineWidth = r * 0.09; g.beginPath(); g.arc(x, y, r * 1.02, 0, 7); g.stroke(); g.fillStyle = "#130c14"; const w = r * 0.86, h = r * 0.19; g.beginPath(); g.moveTo(x - w, y - h * 0.7); g.lineTo(x + w, y - h * 0.7); g.quadraticCurveTo(x + w * 1.12, y, x + w, y + h); g.lineTo(x - w, y + h); g.quadraticCurveTo(x - w * 1.12, y, x - w, y - h * 0.7); g.fill(); return true; }
  const k = L.folk && L.folk.eyes, q = PUPIL[k]; if (!q) return false; g.fillStyle = "#130c14"; g.beginPath();
  /* a thin pupil is pointed at both ends */
  if (k === "cat" || k === "snake") { const a = r * q[0], b = r * q[1]; g.moveTo(x, y - b); g.quadraticCurveTo(x + a * 1.9, y, x, y + b); g.quadraticCurveTo(x - a * 1.9, y, x, y - b); } else g.ellipse(x, y, r * q[0], r * q[1], 0, 0, 7);
  g.fill(); return true; }

export function folkOf(R) {
  const { L, S, H, up } = R, K = L.folk || {}, sk = L.skin, fur = L.hairC, grown = K.grown === undefined ? 2 : K.grown, C = (p, c, e) => S.cut(H(p), c, e), I = (p, c, e) => S.cut(H(p), c, { flat: 1, ...(e || {}) }), low = { flat: 0, hold: 0.35 }, line = (p, w, c) => S.strip(H(p), Array.isArray(w) ? w.map((q) => q * R.hd) : w * R.hd, c, { plain: 1 });
  const humanEars = !K.ears, both = (f) => [-1, 1].forEach((d) => f(d, (p) => p.map(([a, b, c]) => [a * d + (d > 0 ? 0.01 : 0), b, c])));
  /* at the side of the head, before the head itself */
  function side() {
    const E = K.ears;
    if (E === "toad") both((d) => { C(oval(d * 0.375, 0.1, 0.075, 0.085), dk(sk, 0.1), { hold: 0.5 }); I(oval(d * 0.385, 0.1, 0.042, 0.05), dk(sk, 0.28), { plain: 1 }); });
    if (E === "deer") both((d, m) => { C(smooth(m([[0.32, -0.1], [0.5, -0.2], [0.72, -0.17, 1], [0.62, -0.01], [0.42, 0.08], [0.33, 0.06]])), fur, { hold: 0.6 }); if (!up) I(smooth(m([[0.4, -0.07], [0.52, -0.135], [0.65, -0.125, 1], [0.57, -0.025], [0.43, 0.03]])), lt(mix(fur, "#f0d9b8", 0.7), 0.1), { hold: 0.3 }); });
    /* three soft gills on each side: a stem with short fringes on it, and the middle one is the longest */
    if (E === "newt") both((d) => { const c = K.c2 || lt(sk, 0.1), sw = R.sway || 0; [[-0.02, -0.34, 0.3], [0.09, -0.06, 0.36], [0.2, 0.2, 0.27]].forEach(([y, a, l], i) => { const x0 = 0.31, x1 = x0 + Math.cos(a) * l, y1 = y + Math.sin(a) * l + sw * (i - 1) * 0.3, at = (t) => [d * (x0 + (x1 - x0) * t), y + (y1 - y) * t - Math.sin(t * 2.6) * 0.03]; for (let t = 0.24; t <= 1.02; t += 0.128) { const [x, z] = at(Math.min(1, t)), q = 0.075 * (1.05 - t * 0.55); [-1, 1].forEach((s) => C(lock(x, z, x + d * q * 0.62, z + s * q, 0.036, s * d * 0.12), s < 0 ? lt(c, 0.12) : c, { hold: 0.3 })); } C(limb([at(0), at(0.5), at(1)], [0.056, 0.042, 0.018]), dk(c, 0.12), { hold: 0.4 }); }); });
  }
  /* the scales of a snake are small kites, each a little over the next */
  const scale = (x, y, w, h, c, a) => { const p = [[0, -h, 1], [w, 0], [0, h, 1], [-w, 0]].map(([p0, p1, z]) => [x + p0 * Math.cos(a || 0) - p1 * Math.sin(a || 0), y + p0 * Math.sin(a || 0) + p1 * Math.cos(a || 0), z]); I(p, c, { hold: 0.22, flat: 0 }); };
  /* on the face, under eyes and mouth. head: the outline to stay inside of */
  function skin(head) {
    if (up) return; const k = K.skin, c = K.c || lt(sk, 0.12), belly = K.belly || lt(mix(sk, "#efe2b2", 0.42), 0.06);
    const throat = (y) => I(smooth([[-0.42, y], [-0.16, y + 0.045], [0.07, y + 0.022], [0.3, y + 0.04], [0.44, y - 0.04], [0.45, 0.8, 1], [-0.45, 0.8, 1]]), belly, low);
    S.inside(H(head), () => {
      if (k === "toad") { throat(0.24); [[-0.148, 0.07, 0.172], [0.203, 0.07, 0.164]].forEach(([a, b, r]) => K.crest === "toad" ? (C(oval(a + (a < 0 ? -0.012 : 0.012), b - 0.045, r * 1.14, r * 1.2), dk(sk, 0.09), { hold: 0.7 }), I(oval(a + (a < 0 ? -0.006 : 0.006), b - 0.01, r * 0.98, r), lt(sk, 0.14), { flat: 0, hold: 0.4 })) : I(oval(a, b, r, r * 1.02), K.c || lt(sk, 0.12), { flat: 0, hold: 0.45 })); [[-0.3, 0.2, 0.034], [-0.235, 0.255, 0.024], [0.33, 0.19, 0.032], [0.275, 0.25, 0.022], [0.028, -0.06, 0.026], [-0.31, -0.13, 0.04], [0.33, -0.14, 0.036]].forEach(([a, b, r]) => I(oval(a, b, r, r * 0.86), K.c ? dk(K.c, 0.08) : dk(sk, 0.24), low)); }
      if (k === "snake") {
        throat(0.33); const c1 = dk(c, 0.1);
        /* five on the forehead like a small crown, and rows from the temple down to the jaw */
        [[-0.17, -0.2, 0.032, 0.05, -0.3], [0.225, -0.2, 0.031, 0.05, 0.3], [-0.075, -0.205, 0.037, 0.062, -0.12], [0.135, -0.205, 0.036, 0.062, 0.12], [0.03, -0.185, 0.044, 0.08, 0]].forEach((q, i) => scale(q[0], q[1], q[2], q[3], i === 4 ? c : i > 1 ? lt(c, 0.12) : c1, q[4]));
        both((d) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const y = -0.05 + r * 0.03 + i * 0.066, x = d * (0.345 - r * 0.05 - Math.max(0, i - 3) * 0.022) + 0.015; scale(x, y, 0.027, 0.036, (i + r) % 3 === 0 ? lt(c, 0.14) : (i + r) % 2 ? c1 : c, d * 0.12); } });
        [-0.004, 0.056].forEach((x) => I(oval(x, 0.2, 0.011, 0.016, x > 0.02 ? 0.4 : -0.4), dk(sk, 0.5), { plain: 1 }));
      }
      if (k === "snake1") both((d) => { for (let i = 0; i < 4; i++) scale(d * (0.335 - (i % 2) * 0.045) + 0.015, -0.08 + i * 0.05, 0.026, 0.034, i % 2 ? lt(c, 0.1) : c, d * 0.12); });
      /* the face of an owl is one pale heart, with a dark edge and a small beak between the eyes */
      if (k === "owl") {
        const p = [[0.028, -0.07, 1], [-0.1, -0.17], [-0.27, -0.13], [-0.335, 0.05], [-0.28, 0.23], [-0.13, 0.33], [0.028, 0.4], [0.185, 0.33], [0.33, 0.22], [0.385, 0.05], [0.325, -0.13], [0.16, -0.17]], q = (z) => smooth(p.map(([a, b, y]) => [0.028 + (a - 0.028) * z, 0.09 + (b - 0.09) * z, y])), f = mix(sk, belly, 0.62); I(q(1.075), mix(sk, c, 0.5), { hold: 0.3 }); I(q(1), lt(f, 0.05), low);
        if (S.fine) for (let i = 0; i < 18; i++) { const a = 0.5 + (i / 17) * 5.28 + 1.57 - 0.5, x = Math.cos(a), y = Math.sin(a); line([[0.028 + x * 0.27, 0.09 + y * 0.225], [0.028 + x * 0.325, 0.09 + y * 0.27]], [0.004, 0.009], mix(f, c, 0.4)); }
      }
      if (k === "deer") [[-0.27, 0.2], [-0.21, 0.255], [-0.3, 0.27], [0.31, 0.19], [0.26, 0.25], [0.34, 0.26]].forEach(([a, b]) => I(oval(a, b, 0.021, 0.019), K.c || "#fbf1dc", { plain: 1, a: 0.9 }));
      if (k === "newt" || k === "newt1") { if (k === "newt") throat(0.31); const l = k === "newt" ? [[-0.27, -0.13, 0.06, 0.045], [-0.12, -0.2, 0.035, 0.028], [0.1, -0.175, 0.055, 0.04], [0.3, -0.1, 0.045, 0.055], [-0.31, 0.2, 0.04, 0.05], [0.33, 0.21, 0.05, 0.036], [0.265, 0.27, 0.022, 0.02], [-0.245, 0.27, 0.02, 0.018]] : [[-0.29, 0.21, 0.035, 0.03], [0.31, 0.2, 0.04, 0.032], [0.27, 0.26, 0.018, 0.016]]; l.forEach(([a, b, r, z], i) => I(oval(a, b, r, z, i), i % 3 === 1 ? lt(c, 0.12) : c, low)); if (k === "newt") [0.0, 0.056].forEach((x) => I(oval(x, 0.205, 0.0095, 0.012), dk(sk, 0.45), { plain: 1 })); }
      if (k === "shark") I(smooth([[-0.42, 0.3], [-0.2, 0.2], [0.05, 0.27], [0.28, 0.2], [0.45, 0.26], [0.45, 0.8, 1], [-0.45, 0.8, 1]]), K.belly || lt(sk, 0.24), low);
      /* dark lines out of the corners of the eyes, and the small dark nose. No fur */
      if (k === "cat") { const d1 = dk(mix(sk, fur, 0.35), 0.5); [[-0.262, 0.075, -0.36, -0.01], [0.318, 0.075, 0.42, -0.01]].forEach(([a, b, x, y]) => I(limb([[a, b], [(a + x) / 2, b - 0.022], [x, y]], [0.03, 0.02, 0.003]), d1, { plain: 1 })); [[-0.083, 0.1, -0.05, 0.165], [0.137, 0.1, 0.108, 0.165]].forEach(([a, b, x, y]) => I(limb([[a, b], [x, y]], [0.02, 0.003]), d1, { plain: 1 })); }
    });
  }
  /* over the finished face: the nose of a cat, the beak of an owl */
  function nose() {
    if (up) return; if (K.skin === "cat") I(smooth([[-0.004, 0.196, 1], [0.03, 0.188], [0.064, 0.196, 1], [0.03, 0.232, 1]]), dk(mix(sk, "#8a4038", 0.5), 0.12), { hold: 0.3 });
    if (K.skin === "owl") { C(smooth([[-0.012, 0.135, 1], [0.03, 0.118], [0.07, 0.135, 1], [0.055, 0.19], [0.03, 0.245, 1], [0.004, 0.19]]), "#d8a548", { hold: 0.4 }); I(smooth([[-0.008, 0.14, 1], [0.024, 0.126], [0.026, 0.2], [0.006, 0.185]]), "#efcb7c", { plain: 1 }); }
  }
  /* a cloth, a wool hat or a hood is cut to fit: ears push it up from inside, antlers go through it. A straw hat simply lies on top of everything */
  const under = (hat) => ["cap", "back", "beanie", "hood"].includes(hat) && !L.helm && (K.ears === "cat" || ["deer", "knobs"].includes(K.crest)) ? hat : null;
  function top() { const hat = under(L.hat); if (!hat || K.ears !== "cat") return tops(); const c = hat === "beanie" ? L.neckC : hat === "hood" ? R.hoodC : L.bandC, y = hat === "hood" ? -0.08 : hat === "beanie" ? -0.1 : -0.02; [-1, 1].forEach((d) => { C(smooth([[d * 0.1, -0.4 + y, 1], [d * 0.24, -0.56 + y], [d * 0.35, -0.7 + y, 1], [d * 0.42, -0.5 + y], [d * 0.43, -0.24, 1]]), dk(c, 0.06), { hold: 0.7 }); }); brows(); }
  /* after a hat: only antlers, and only through cloth */
  function over() { if (K.crest === "deer" && under(L.hat)) antlers(L.hat === "hood" ? -0.1 : L.hat === "beanie" ? -0.14 : -0.04); }
  /* small knobs on a child, one fork when somebody is young, two when they are grown, and three on old people, with moss on them */
  const antlers = (y = 0) => [-1, 1].forEach((d) => {
    const c = K.horn || "#c9a877", g = K.crest === "knobs" ? 0 : grown, arm = (p, w, h) => C(limb(p.map(([a, b]) => [d * a, b + y]), w), c, { hold: h || 0.4 }); if (y) C(oval(d * 0.18, -0.44 + y, 0.062, 0.03), "#2a2030", { flat: 1, a: 0.45 });
    if (g === 0) { C(smooth([[d * 0.12, -0.41 + y, 1], [d * 0.14, -0.5 + y], [d * 0.19, -0.525 + y], [d * 0.235, -0.48 + y], [d * 0.24, -0.4 + y, 1]]), c, { hold: 0.5 }); return; }
    const t = g === 1 ? 0.62 : g === 2 ? 1 : 1.16, X = (a) => 0.17 + (a - 0.17) * t, Y = (b) => -0.42 + (b + 0.42) * t;
    arm([[0.17, -0.42], [X(0.27), Y(-0.62)], [X(0.29), Y(-0.86)]], [0.07, 0.055, 0.022], 0.5); arm([[X(0.25), Y(-0.6)], [X(0.4), Y(-0.72)], [X(0.44), Y(-0.83)]], [0.048, 0.038, 0.016]); if (g > 1) arm([[X(0.282), Y(-0.74)], [X(0.2), Y(-0.85)], [X(0.17), Y(-0.94)]], [0.034, 0.027, 0.012]);
    if (g > 2) { arm([[X(0.33), Y(-0.665)], [X(0.49), Y(-0.67)], [X(0.555), Y(-0.735)]], [0.036, 0.028, 0.012]); [[0.235, -0.545], [0.3, -0.655], [0.275, -0.8]].forEach(([a, b], i) => C(oval(d * X(a), Y(b) + y, 0.036 - i * 0.005, 0.02, d * (0.5 - i * 0.4)), i % 2 ? "#7f9455" : "#6b8048", { hold: 0.3 })); }
  });
  /* feathers instead of eyebrows: they begin over the nose and rise far beyond the head */
  function brows() {
    if (!K.brow || up) return; const f = L.hairC, big = K.brow === "owl"; [-1, 1].forEach((d) => { const X = (a) => 0.026 + d * a; (big ? [[0.03, -0.075, 0.36, -0.4, 0.085, 1], [0.07, -0.09, 0.47, -0.31, 0.095, 0], [0.12, -0.075, 0.46, -0.19, 0.075, 2]] : [[0.035, -0.06, 0.25, -0.17, 0.05, 1], [0.08, -0.05, 0.3, -0.11, 0.05, 0]]).forEach(([a, b, x, y, w, t]) => { const c = t === 1 ? (K.belly && big ? lt(mix(f, K.belly, 0.6), 0.04) : lt(f, 0.12)) : t ? dk(f, 0.12) : f; C(lock(X(a), b, X(x), y, w, -d * 0.12), c, { hold: 0.45 }); if (S.fine) line([[X(a + (x - a) * 0.2), b + (y - b) * 0.2 - 0.004], [X(a + (x - a) * 0.86), b + (y - b) * 0.86 - 0.01]], [0.009, 0.003], dk(c, 0.32)); if (big && S.fine && K.c) [0.5, 0.7].forEach((q) => { const e = X(a + (x - a) * q), r = b + (y - b) * q - 0.012; line([[e - w * 0.26, r - w * 0.2 * d], [e + w * 0.26, r + w * 0.2 * d]], 0.009, mix(c, K.c, 0.6)); }); }); });
  }
  /* after the hair and before a hat: a hood or a cap covers them */
  function tops() {
    if (R.roof) { brows(); return; } const hat = L.hat;
    if (K.ears === "cat") [-1, 1].forEach((d) => { const c = d < 0 ? K.c || fur : K.c2 && lumOf(K.c2) < lumOf(fur) ? K.c2 : fur; C(smooth([[d * 0.13, -0.43, 1], [d * 0.22, -0.57], [d * 0.345, -0.745, 1], [d * 0.425, -0.53], [d * 0.435, -0.25, 1]]), c, { hold: 0.7 }); if (up) return; C(smooth([[d * 0.215, -0.445, 1], [d * 0.27, -0.55], [d * 0.335, -0.65, 1], [d * 0.38, -0.51], [d * 0.385, -0.35, 1]]), dk(mix(c, "#6a3a34", 0.4), 0.3), { hold: 0.3 }); [[0.24, -0.42, 0.3, -0.58], [0.285, -0.4, 0.335, -0.54]].forEach((q) => C(lock(d * q[0], q[1], d * q[2], q[3], 0.042, d * 0.12), lt(c, 0.3), { hold: 0.3 })); });
    /* rows of feathers where the ears would be. A feather has a shaft and no inside */
    if (K.ears === "owl") [-1, 1].forEach((d) => [[0.34, -0.2, 0.55, -0.1], [0.36, -0.08, 0.57, 0.07], [0.35, 0.04, 0.53, 0.21], [0.32, 0.15, 0.46, 0.33]].forEach((q, i) => { const c = [dk(fur, 0.1), fur, lt(mix(fur, K.belly || "#f3e6c8", 0.4), 0.03), dk(fur, 0.12)][i]; C(lock(d * q[0], q[1], d * q[2], q[3], 0.125, d * 0.1), c, { hold: 0.45 }); if (S.fine && !up) line([[d * (q[0] * 0.7 + q[2] * 0.3), q[1] * 0.7 + q[3] * 0.3], [d * (q[0] * 0.15 + q[2] * 0.85), q[1] * 0.15 + q[3] * 0.85]], [0.01, 0.004], dk(c, 0.3)); }));
    /* hair that stands up in one piece and leans back, like the fin of a shark, with a smaller one on each side */
    if (K.crest === "shark" && L.hat !== "crown") { [[-1, 0], [1, 2]].forEach(([d, t]) => C(smooth([[d * 0.4, -0.2, 1], [d * 0.4, -0.42], [d * 0.36, -0.66, 1], [d * 0.24, -0.56], [d * 0.12, -0.42, 1], [d * 0.24, -0.3]]), t ? dk(L.hairC, 0.12) : lt(L.hairC, 0.06), { hold: 0.6 })); C(smooth([[-0.2, -0.38, 1], [-0.15, -0.6], [-0.02, -0.82], [0.16, -1.0, 1], [0.15, -0.8], [0.19, -0.58], [0.27, -0.38, 1], [0.03, -0.33]]), L.hairC, { hold: 0.7 }); if (S.fine) [[[-0.08, -0.48], [0.0, -0.68], [0.11, -0.86]], [[0.05, -0.46], [0.08, -0.62], [0.12, -0.76]]].forEach((q) => S.strip(H(q), [0.006 * R.hd, 0.016 * R.hd, 0.005 * R.hd], dk(L.hairC, 0.3), { plain: 1 })); }
    if (["deer", "knobs"].includes(K.crest) && !["feather", "crown", "flower"].includes(hat)) antlers(); brows();
  }
  /* in measures of the whole body: x to the side, y up. hip: where the back ends */
  function tail(cut, hip, sway) {
    const k = K.tail; if (!k) return; const w = sway || 0;
    /* from behind you see the opening that a tailor leaves for it, with a hem of the same cloth */
    const slit = (x, y, a, b) => { if (!up) return; const c = L.coat !== "none" ? (["medic", "kage"].includes(L.coat) ? "#ece3cf" : L.coatC) : L.legsC; cut(oval(x, y, a + 0.013, b + 0.013), dk(c, 0.12), { hold: 0.3 }); cut(oval(x, y, a, b), "#1f1722", { flat: 1 }); };
    if (k === "cat") {
      slit(0.012, hip + 0.045, 0.018, 0.02); const tip = K.c2 || lt(fur, 0.2), root = [[0.012, hip + 0.045], [0.07, hip + 0.09], [0.17, hip + 0.1], [0.255, hip + 0.03]];
      /* slim, and in two parts from the middle on once somebody is old */
      if (grown > 2) { cut(limb(root, [0.022, 0.026, 0.028, 0.026]), fur); [[0.225 + w * 0.5, hip - 0.09, 0.2 + w, hip - 0.2, 0.16 + w * 1.2, hip - 0.24], [0.3 + w * 0.5, hip - 0.07, 0.345 + w, hip - 0.17, 0.4 + w * 1.2, hip - 0.19]].forEach(([a, b, x, y, x2, y2], i) => { cut(limb([[0.255, hip + 0.035], [a, b], [x, y], [x2, y2]], [0.026, 0.026, 0.024, 0.008]), i ? fur : K.c || fur); cut(limb([[x * 0.72 + a * 0.28, y * 0.72 + b * 0.28], [x, y], [x2, y2]], [0.025, 0.024, 0.007]), tip, { hold: 0.4 }); }); }
      else { const p = root.concat([[0.25 + w * 0.6, hip - 0.1], [0.3 + w, hip - 0.2], [0.355 + w * 1.2, hip - 0.225]]); cut(limb(p, [0.022, 0.026, 0.028, 0.028, 0.027, 0.024, 0.008]), fur); cut(limb([[0.277 + w * 0.85, hip - 0.155], [0.3 + w, hip - 0.2], [0.355 + w * 1.2, hip - 0.225]], [0.026, 0.024, 0.007]), tip, { hold: 0.4 }); if (K.c) [[0.13, hip + 0.103, 0.6], [0.205, hip + 0.083, 1.1], [0.252, hip + 0.02, 1.6]].forEach(([a, b, z]) => cut(oval(a, b, 0.007, 0.015, z), K.c, { hold: 0.3 })); }
    }
    /* a flat tail with a soft edge along it, like something that swims */
    if (k === "newt") { slit(0.012, hip + 0.05, 0.026, 0.024); const p = [[0.012, hip + 0.04], [0.1, hip + 0.15], [0.21, hip + 0.22 + w], [0.33, hip + 0.2 + w * 1.6], [0.42, hip + 0.12 + w * 2]]; cut(limb(p, [0.05, 0.1, 0.125, 0.1, 0.006]), lt(mix(K.c2 || sk, sk, 0.45), 0.08), { a: 0.95 }); cut(limb(p, [0.05, 0.056, 0.05, 0.034, 0.005]), sk, { hold: 0.4 }); [[0.09, 0.135], [0.17, 0.2], [0.26, 0.22]].forEach(([a, b], i) => cut(oval(a, hip + b + w * i * 0.7, 0.013 - i * 0.002, 0.01, i), K.c || dk(sk, 0.2), { hold: 0.3 })); }
    /* a narrow fan of long feathers: the outer ones lie under the middle one and are shorter. From the front it shows beside the hip */
    if (k === "owl") { slit(0, hip + 0.03, 0.05, 0.018); [-0.066, 0.066, -0.034, 0.034, 0].forEach((a, i) => { const l = 0.215 - Math.abs(a) * 0.75, c = i % 2 ? lt(fur, 0.09) : dk(fur, 0.05 + i * 0.02), o = up ? 0 : 0.085, x = a + w * 0.4 + (up ? 0 : 0.165); cut(smooth([[a * 0.5 - 0.02 + o, hip + 0.03], [a * 0.5 + 0.02 + o, hip + 0.03], [x + 0.029, hip + l * 0.72], [x, hip + 0.02 + l, 1], [x - 0.029, hip + l * 0.72]]), c, { hold: 0.5 }); if (S.fine) S.strip([[a * 0.6 + o, hip + 0.06], [x, hip + l * 0.92]], [0.003, 0.0015], dk(c, 0.3), { plain: 1 }); if (K.c) [0.5, 0.72].forEach((q) => { const X = (a * 0.5 + o) * (1 - q) + x * q, Y = hip + 0.03 + (l - 0.01) * q; cut(limb([[X - 0.02, Y - 0.006], [X, Y + 0.004], [X + 0.02, Y - 0.006]], [0.008, 0.009, 0.008]), mix(c, K.c, 0.62), { flat: 1 }); }); }); }
  }
  return { humanEars, side, skin, nose, top, over, tail };
}
const lumOf = (h) => [1, 3, 5].reduce((a, i) => a + parseInt(h.slice(i, i + 2), 16), 0);
