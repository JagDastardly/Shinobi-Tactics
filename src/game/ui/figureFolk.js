/* Peoples who are not quite like everybody else: toad, cat, owl, deer and shark people. They are people first. The body, the clothes and the hair
   are the same as anybody's, and only a few pieces come on top, each of which can be handed on by itself:
     look.folk = { ears, tail, skin, eyes, crest }   each the name of a people, or missing. Nobody has this unless something gives it to them,
     so nobody who exists already looks any different
   ears   instead of human ones (cat, owl, deer), or a flat round disc (toad)      tail   cat, owl
   skin   a pattern on the face    eyes   the shape of the pupil    crest   small antlers (deer), feather tufts (owl), hair like a fin (shark), raised eyes all in gold (toad) */
import { dk, limb, lock, lt, mix, oval, smooth } from "./paper.js";

export const PUPIL = { cat: [0.13, 0.62], shark: [0.24, 0.24], toad: [0.62, 0.2], owl: [0.52, 0.52], deer: [0.56, 0.28] };
/* draws the pupil in place of a round one. r is how big the whole eye is */
export function pupil(g, L, x, y, r) {
  /* Toad Eyes: gold from one corner to the other, and a pupil like a bar. Rare, and handed on by itself */
  if (L.folk && L.folk.crest === "toad") { const c = L.eyeL, R = r * 2.4; g.fillStyle = dk(c, 0.12); g.fillRect(x - R, y - R, R * 2, R * 2); g.fillStyle = lt(c, 0.16); g.beginPath(); g.arc(x, y, r * 1.02, 0, 7); g.fill(); g.strokeStyle = dk(c, 0.42); g.lineWidth = r * 0.09; g.beginPath(); g.arc(x, y, r * 1.02, 0, 7); g.stroke(); g.fillStyle = "#130c14"; const w = r * 0.86, h = r * 0.19; g.beginPath(); g.moveTo(x - w, y - h * 0.7); g.lineTo(x + w, y - h * 0.7); g.quadraticCurveTo(x + w * 1.12, y, x + w, y + h); g.lineTo(x - w, y + h); g.quadraticCurveTo(x - w * 1.12, y, x - w, y - h * 0.7); g.fill(); return true; }
  const q = L.folk && PUPIL[L.folk.eyes]; if (!q) return false; g.fillStyle = "#130c14"; g.beginPath(); g.ellipse(x, y, r * q[0], r * q[1], 0, 0, 7); g.fill(); return true; }

export function folkOf(R) {
  const { L, S, H, up } = R, K = L.folk || {}, sk = L.skin, fur = L.furC || L.hairC, C = (p, c, e) => S.cut(H(p), c, e), I = (p, c, e) => S.cut(H(p), c, { flat: 1, ...(e || {}) });
  const humanEars = !K.ears;
  /* at the side of the head, before the head itself */
  function side() {
    const E = K.ears, both = (f) => [-1, 1].forEach((d) => f(d, (p) => p.map(([a, b, c]) => [a * d + (d > 0 ? 0.01 : 0), b, c])));
    if (E === "toad") both((d, m) => { C(oval(d * 0.375, 0.1, 0.075, 0.085), dk(sk, 0.1), { hold: 0.5 }); I(oval(d * 0.385, 0.1, 0.042, 0.05), dk(sk, 0.28), { plain: 1 }); void m; });
    if (E === "deer") both((d, m) => { C(smooth(m([[0.32, -0.1], [0.5, -0.22], [0.74, -0.2, 1], [0.62, -0.02], [0.42, 0.08], [0.33, 0.06]])), fur, { hold: 0.6 }); if (!up) I(smooth(m([[0.4, -0.07], [0.52, -0.15], [0.66, -0.15, 1], [0.57, -0.03], [0.43, 0.03]])), lt(mix(fur, "#f0d9b8", 0.7), 0.1), { hold: 0.3 }); });
  }
  /* on the face, under eyes and mouth. head: the outline to stay inside of */
  function skin(head) {
    if (up) return; const k = K.skin, low = { flat: 0, hold: 0.35 };
    S.inside(H(head), () => {
      if (k === "toad") { I(smooth([[-0.42, 0.24], [-0.16, 0.285], [0.07, 0.262], [0.3, 0.28], [0.44, 0.2], [0.45, 0.8, 1], [-0.45, 0.8, 1]]), K.belly || lt(mix(sk, "#efe2b2", 0.42), 0.06), low); [[-0.148, 0.07, 0.172], [0.203, 0.07, 0.164]].forEach(([a, b, r]) => K.crest === "toad" ? (C(oval(a + (a < 0 ? -0.012 : 0.012), b - 0.045, r * 1.14, r * 1.2), dk(sk, 0.09), { hold: 0.7 }), I(oval(a + (a < 0 ? -0.006 : 0.006), b - 0.01, r * 0.98, r), lt(sk, 0.14), { flat: 0, hold: 0.4 })) : I(oval(a, b, r, r * 1.02), K.c || lt(sk, 0.12), { flat: 0, hold: 0.45 })); [[-0.3, 0.2, 0.034], [-0.235, 0.255, 0.024], [0.33, 0.19, 0.032], [0.275, 0.25, 0.022], [0.028, -0.06, 0.026], [-0.31, -0.13, 0.04], [0.33, -0.14, 0.036]].forEach(([a, b, r]) => I(oval(a, b, r, r * 0.86), K.c ? dk(K.c, 0.08) : dk(sk, 0.24), low)); }
      if (k === "owl") { [[-0.15, 0.09, 0.2], [0.2, 0.09, 0.19]].forEach(([a, b, r]) => I(oval(a, b, r, r * 1.08), lt(mix(sk, "#f6ecd6", 0.6), 0.05), { flat: 0, hold: 0.3 })); }
      if (k === "deer") [[-0.27, 0.2], [-0.21, 0.255], [-0.3, 0.27], [0.31, 0.19], [0.26, 0.25], [0.34, 0.26]].forEach(([a, b]) => I(oval(a, b, 0.021, 0.019), "#fbf1dc", { plain: 1, a: 0.85 }));
      if (k === "shark") I(smooth([[-0.42, 0.3], [-0.2, 0.2], [0.05, 0.27], [0.28, 0.2], [0.45, 0.26], [0.45, 0.8, 1], [-0.45, 0.8, 1]]), lt(sk, 0.24), low);
      if (k === "cat") [[-0.05, -0.34, -0.02, -0.17, 0.05], [0.07, -0.36, 0.07, -0.15, 0.055], [0.19, -0.34, 0.16, -0.17, 0.05]].forEach((q) => I(lock(...q, 0.02), mix(sk, fur, 0.55), low));
    });
  }
  /* a cloth, a wool hat or a hood is cut to fit: ears push it up from inside, antlers go through it. A straw hat simply lies on top of everything */
  const under = (hat) => ["cap", "back", "beanie", "hood"].includes(hat) && !L.helm && (K.ears === "cat" || K.crest === "deer") ? hat : null;
  function top() { const hat = under(L.hat); if (!hat || K.ears !== "cat") return tops(); const c = hat === "beanie" ? L.neckC : hat === "hood" ? R.hoodC : L.bandC, y = hat === "hood" ? -0.08 : hat === "beanie" ? -0.1 : -0.02; [-1, 1].forEach((d) => { C(smooth([[d * 0.08, -0.4 + y, 1], [d * 0.23, -0.6 + y], [d * 0.34, -0.77 + y, 1], [d * 0.43, -0.54 + y], [d * 0.44, -0.24, 1]]), dk(c, 0.06), { hold: 0.7 }); }); }
  /* after a hat: only antlers, and only through cloth */
  function over() { if (K.crest === "deer" && under(L.hat)) antlers(L.hat === "hood" ? -0.1 : L.hat === "beanie" ? -0.14 : -0.04); }
  const antlers = (y = 0) => [-1, 1].forEach((d) => { const c = "#c9a877"; if (y) C(oval(d * 0.18, -0.44 + y, 0.062, 0.03), "#2a2030", { flat: 1, a: 0.45 }); C(limb([[d * 0.17, -0.42 + y], [d * 0.27, -0.62 + y], [d * 0.29, -0.86 + y]], [0.07, 0.055, 0.022]), c, { hold: 0.5 }); C(limb([[d * 0.25, -0.6 + y], [d * 0.4, -0.72 + y], [d * 0.44, -0.82 + y]], [0.048, 0.038, 0.016]), c, { hold: 0.4 }); });
  /* after the hair and before a hat: a hood or a cap covers them */
  function tops() {
    if (R.roof) return; const hat = L.hat;
    if (K.ears === "cat") [-1, 1].forEach((d) => { C(smooth([[d * 0.1, -0.42, 1], [d * 0.24, -0.62], [d * 0.36, -0.84, 1], [d * 0.44, -0.58], [d * 0.44, -0.26, 1]]), fur, { hold: 0.7 }); if (!up) C(smooth([[d * 0.2, -0.45, 1], [d * 0.28, -0.6], [d * 0.345, -0.72, 1], [d * 0.385, -0.55], [d * 0.385, -0.38, 1]]), lt(mix(fur, "#e59a94", 0.72), 0.08), { hold: 0.3 }); });
    /* tufts of three feathers that lie outward, and a row of feathers where the ears would be. Feathers have a shaft and no inside, or they look like the ears of a rabbit */
    if (K.ears === "owl" || K.crest === "owl") [-1, 1].forEach((d) => { [[0.13, -0.43, 0.34, -0.72, 0.13], [0.21, -0.4, 0.55, -0.66, 0.14], [0.28, -0.34, 0.66, -0.5, 0.13]].forEach((q, i) => { const c = i === 1 ? lt(mix(fur, "#f3e6c8", 0.38), 0.03) : i ? dk(fur, 0.1) : fur; C(lock(d * q[0], q[1], d * q[2], q[3], q[4], d * 0.12), c, { hold: 0.5 }); if (S.fine && !up) S.strip(H([[d * (q[0] * 0.7 + q[2] * 0.3), q[1] * 0.7 + q[3] * 0.3], [d * (q[0] * 0.2 + q[2] * 0.8), q[1] * 0.2 + q[3] * 0.8]]), [0.012 * R.hd, 0.004 * R.hd], dk(c, 0.3), { plain: 1 }); }); });
    if (K.ears === "owl") [-1, 1].forEach((d) => [[0.36, -0.1, 0.56, 0.06], [0.35, 0.02, 0.53, 0.2], [0.33, 0.13, 0.47, 0.33]].forEach((q, i) => C(lock(d * q[0], q[1], d * q[2], q[3], 0.12, d * 0.1), [fur, lt(mix(fur, "#f3e6c8", 0.45), 0.03), dk(fur, 0.12)][i], { hold: 0.45 })));
    /* hair that stands up in one piece and leans back, like the fin of a shark, with a smaller one on each side */
    if (K.crest === "shark" && L.hat !== "crown") { [[-1, 0], [1, 2]].forEach(([d, t]) => C(smooth([[d * 0.4, -0.2, 1], [d * 0.4, -0.42], [d * 0.36, -0.66, 1], [d * 0.24, -0.56], [d * 0.12, -0.42, 1], [d * 0.24, -0.3]]), t ? dk(L.hairC, 0.12) : lt(L.hairC, 0.06), { hold: 0.6 })); C(smooth([[-0.2, -0.38, 1], [-0.15, -0.6], [-0.02, -0.82], [0.16, -1.0, 1], [0.15, -0.8], [0.19, -0.58], [0.27, -0.38, 1], [0.03, -0.33]]), L.hairC, { hold: 0.7 }); if (S.fine) [[[-0.08, -0.48], [0.0, -0.68], [0.11, -0.86]], [[0.05, -0.46], [0.08, -0.62], [0.12, -0.76]]].forEach((q) => S.strip(H(q), [0.006 * R.hd, 0.016 * R.hd, 0.005 * R.hd], dk(L.hairC, 0.3), { plain: 1 })); }
    if (K.crest === "deer" && !["feather", "crown", "flower"].includes(hat)) antlers();
  }
  /* in measures of the whole body: x to the side, y up. hip: where the back ends */
  function tail(cut, hip, sway) {
    const k = K.tail; if (!k) return; const w = sway || 0;
    /* from behind you see the opening that a tailor leaves for it, with a hem of the same cloth */
    const slit = (x, y, a, b) => { if (!up) return; const c = L.coat !== "none" ? (["medic", "kage"].includes(L.coat) ? "#ece3cf" : L.coatC) : L.legsC; cut(oval(x, y, a + 0.013, b + 0.013), dk(c, 0.12), { hold: 0.3 }); cut(oval(x, y, a, b), "#1f1722", { flat: 1 }); };
    if (k === "cat") { slit(0.012, hip + 0.045, 0.02, 0.022); const p = [[0.012, hip + 0.045], [0.07, hip + 0.085], [0.17, hip + 0.1], [0.27, hip + 0.015], [0.25 + w * 0.6, hip - 0.12], [0.31 + w, hip - 0.2]]; cut(limb(p, [0.03, 0.036, 0.042, 0.044, 0.044, 0.026]), fur); const [ax, ay] = p[5]; cut(oval(ax + 0.004, ay - 0.004, 0.024, 0.036, 0.35), lt(mix(fur, "#f6ecd6", 0.6), 0.05), { hold: 0.4 }); }
    /* a narrow fan of long feathers: the outer ones lie under the middle one and are shorter. From the front it shows beside the hip */
    if (k === "owl") { slit(0, hip + 0.03, 0.05, 0.018); [-0.066, 0.066, -0.034, 0.034, 0].forEach((a, i) => { const l = 0.215 - Math.abs(a) * 0.75, c = i % 2 ? lt(fur, 0.09) : dk(fur, 0.05 + i * 0.02), o = up ? 0 : 0.085, x = a + w * 0.4 + (up ? 0 : 0.165); cut(smooth([[a * 0.5 - 0.02 + o, hip + 0.03], [a * 0.5 + 0.02 + o, hip + 0.03], [x + 0.029, hip + l * 0.72], [x, hip + 0.02 + l, 1], [x - 0.029, hip + l * 0.72]]), c, { hold: 0.5 }); if (S.fine) S.strip([[a * 0.6 + o, hip + 0.06], [x, hip + l * 0.92]], [0.003, 0.0015], dk(c, 0.3), { plain: 1 }); }); }
  }
  return { humanEars, side, skin, top, over, tail };
}
