/* Mouths. People who smile do it with their lips together. The same measure as the rest of the face: one head tall, from its middle, and the middle of a mouth is x, y.
   Every line is an arc of nine points that gets thinner toward the corners, because three points make a V.
     mouthOf(id, k)   k: { C, I, bar, S, H, sk, lip, x, y } from figureFace.js. C cuts paper with a shadow, I without one */
import { dk, limb, lock, lt, lum, mix, oval, smooth } from "./paper.js";

const TOOTH = "#fdf6e6", DARK = "#4a141c", TONGUE = "#c0504a", TAPER = [0.006, 0.02, 0.027, 0.029, 0.027, 0.02, 0.006], FINE = [0.004, 0.012, 0.016, 0.012, 0.004];
/* from a to b, lower in the middle by d (higher if it is less than 0), and the second corner up by e */
const arc = (a, b, y, d, e, n) => Array.from({ length: n || 9 }, (_, i) => { const t = i / ((n || 9) - 1); return [a + (b - a) * t, y + d * 4 * t * (1 - t) - (e || 0) * t * t]; });
/* the hole of an open mouth: its upper edge and its lower one */
const hole = (a, b, y, up, low, e) => { const T = arc(a, b, y, up, e), L = arc(a, b, y, low, e).reverse(); return T.map((q, i) => (i === 0 || i === T.length - 1 ? [q[0], q[1], 1] : q)).concat(L.slice(1, -1)); };
/* a tooth that hangs from the lip: broad at the root, a little curved, with a dark edge so that it does not look like a drop */
const fang = (k, a, y, w, h) => { const f = (g) => smooth([[a - w - g, y - 0.012, 1], [a + w + g, y - 0.012, 1], [a + w * 0.62 + g, y + h * 0.5], [a + w * 0.1, y + h + g * 1.8, 1], [a - w * 0.72 - g, y + h * 0.42]]); k.I(f(0.009), k.lip, { plain: 1 }); k.I(f(0), TOOTH, { plain: 1 }); };
const corner = (k, a, y, s, d) => k.bar(arc(a - 0.004 * s, a + 0.014 * s, y - 0.02 * d, 0.01 * d, 0, 5), [0.004, 0.011, 0.004], mix(k.sk, k.lip, 0.55));
const under = (k, w, y) => k.bar(arc(k.x - w, k.x + w, y, 0.008, 0, 5), FINE, dk(k.sk, 0.15));
/* a mouth with something in it: an edge in the color of the lips, then what is inside */
const open = (k, p, inside) => { k.C(limbs(p, 0.02), k.lip, { hold: 0.3 }); k.I(p, DARK, { plain: 1 }); k.S.inside(k.H(p), inside); };
const limbs = (p, d) => { const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length; return smooth(p.map(([a, b, c]) => { const l = Math.hypot(a - cx, b - cy) || 1; return [a + ((a - cx) / l) * d, b + ((b - cy) / l) * d, c]; })); };
const row = (k, a, b, y, d, h, e) => k.I(arc(a, b, y, d, e).concat(arc(a, b, y + h, d, e).reverse()), TOOTH, { plain: 1 });
const lips = (k, c, w) => { const { x, y } = k, q = w || 0.082, hi = lum(c) < 0.3 ? 0.16 : 0.12; k.C(smooth([[x - q, y, 1], [x - q * 0.45, y - 0.03], [x - 0.004, y - 0.017], [x + q * 0.45, y - 0.032], [x + q, y - 0.005, 1], [x + q * 0.4, y + 0.004], [x - q * 0.4, y + 0.006]]), dk(c, 0.1), { hold: 0.25 }); k.C(smooth([[x - q * 0.9, y + 0.002, 1], [x, y + 0.008], [x + q * 0.9, y - 0.003, 1], [x + q * 0.46, y + 0.044], [x - q * 0.46, y + 0.046]]), c, { hold: 0.25 }); k.I(oval(x + 0.006, y + 0.027, q * 0.34, 0.008), lt(c, hi), { plain: 1 }); k.bar(arc(x - q, x + q, y + 0.002, 0.006, 0.006), [0.005, 0.012, 0.012, 0.005], dk(c, 0.45)); };

const M = {
  /* since 22, handed out by data/faces.js */
  fullm: (k) => { lips(k, mix(k.sk, dk(k.sk, 0.4), 0.34), 0.07); },
  soft: (k) => { lips(k, mix(k.sk, lum(k.sk) < 0.3 ? "#a8404e" : "#c65a68", 0.62), 0.062); },
  firm: (k) => { k.bar(arc(k.x - 0.088, k.x + 0.094, k.y, -0.004, 0.012), [0.006, 0.02, 0.024, 0.024, 0.024, 0.018, 0.006], k.lip); k.bar(arc(k.x - 0.04, k.x + 0.046, k.y + 0.05, 0.012, 0, 5), [0.004, 0.017, 0.021, 0.017, 0.004], dk(k.sk, 0.17)); },
  flat: (k) => { k.bar(arc(k.x - 0.08, k.x + 0.085, k.y, 0.006, 0.006), TAPER, k.lip); under(k, 0.03, k.y + 0.05); },
  wide: (k) => { k.bar(arc(k.x - 0.118, k.x + 0.122, k.y, 0.01, 0.004), TAPER, k.lip); under(k, 0.045, k.y + 0.052); },
  small: (k) => { k.bar(arc(k.x - 0.045, k.x + 0.047, k.y, 0.008, 0), [0.008, 0.026, 0.026, 0.008], k.lip); under(k, 0.02, k.y + 0.044); },
  smile: (k) => { k.bar(arc(k.x - 0.1, k.x + 0.104, k.y - 0.022, 0.04, 0.004), TAPER, k.lip); corner(k, k.x - 0.108, k.y - 0.016, -1, 1); corner(k, k.x + 0.108, k.y - 0.02, 1, 1); },
  gentle: (k) => { k.bar(arc(k.x - 0.07, k.x + 0.074, k.y - 0.01, 0.024, 0.002), TAPER, k.lip); under(k, 0.03, k.y + 0.054); },
  smirk: (k) => { k.bar(arc(k.x - 0.08, k.x + 0.11, k.y + 0.008, 0.026, 0.05), TAPER, k.lip); corner(k, k.x + 0.118, k.y - 0.034, 1, 1); under(k, 0.028, k.y + 0.058); },
  /* less than a smirk: one corner knows something. For people who hardly ever smile */
  wry: (k) => { k.bar(arc(k.x - 0.072, k.x + 0.088, k.y + 0.004, 0.01, 0.026), TAPER, k.lip); corner(k, k.x + 0.096, k.y - 0.02, 1, 0.8); under(k, 0.028, k.y + 0.05); },
  frown: (k) => { k.bar(arc(k.x - 0.09, k.x + 0.094, k.y + 0.02, -0.034, 0), TAPER, k.lip); under(k, 0.035, k.y + 0.05); },
  crooked: (k) => { k.bar([[-0.095, 0.012], [-0.06, -0.004], [-0.025, 0.0], [0.01, 0.012], [0.045, 0.008], [0.08, -0.01], [0.105, -0.012]].map(([a, b]) => [k.x + a, k.y + b]), TAPER, k.lip); under(k, 0.03, k.y + 0.054); },
  pout: (k) => { k.bar(arc(k.x - 0.05, k.x + 0.054, k.y - 0.004, -0.014, 0), [0.008, 0.024, 0.026, 0.024, 0.008], k.lip); k.C(oval(k.x + 0.002, k.y + 0.026, 0.036, 0.016), mix(k.sk, k.lip, 0.42), { hold: 0.25 }); },
  grin: (k) => { k.bar(arc(k.x - 0.118, k.x + 0.124, k.y - 0.024, 0.036, 0.006), TAPER, k.lip); corner(k, k.x - 0.127, k.y - 0.018, -1, 1); corner(k, k.x + 0.128, k.y - 0.024, 1, 1); under(k, 0.03, k.y + 0.058); },
  slight: (k) => { k.bar(arc(k.x - 0.085, k.x + 0.09, k.y - 0.006, 0.012, 0.004), TAPER, k.lip); k.bar([[k.x + 0.084, k.y - 0.01], [k.x + 0.104, k.y - 0.024]], [0.014, 0.004], k.lip); k.bar([[k.x - 0.078, k.y - 0.006], [k.x - 0.098, k.y - 0.019]], [0.014, 0.004], k.lip); under(k, 0.03, k.y + 0.054); },
  /* what a feeling does to a mouth. None of them is large: people here hold back */
  pressed: (k) => { k.bar(arc(k.x - 0.07, k.x + 0.074, k.y - 0.004, 0.002, 0), [0.01, 0.018, 0.02, 0.018, 0.01], k.lip); [[-0.09, 1], [0.093, -1]].forEach(([a, m]) => k.bar([[k.x + a, k.y - 0.02], [k.x + a - 0.006 * m, k.y - 0.002], [k.x + a, k.y + 0.016]], [0.003, 0.011, 0.003], mix(k.sk, k.lip, 0.5))); under(k, 0.034, k.y + 0.046); },
  sad: (k) => { k.bar(arc(k.x - 0.072, k.x + 0.076, k.y + 0.012, -0.016, 0), TAPER, k.lip); k.bar([[k.x - 0.08, k.y + 0.012], [k.x - 0.092, k.y + 0.026]], [0.011, 0.003], mix(k.sk, k.lip, 0.6)); k.bar([[k.x + 0.083, k.y + 0.012], [k.x + 0.094, k.y + 0.026]], [0.011, 0.003], mix(k.sk, k.lip, 0.6)); under(k, 0.03, k.y + 0.052); },
  grief: (k) => { const p = smooth([[k.x - 0.06, k.y + 0.02, 1], [k.x - 0.03, k.y - 0.001], [k.x + 0.002, k.y - 0.006], [k.x + 0.034, k.y - 0.002], [k.x + 0.064, k.y + 0.02, 1], [k.x + 0.03, k.y + 0.015], [k.x - 0.026, k.y + 0.015]]); open(k, p, () => 0); k.bar([[k.x - 0.07, k.y + 0.02], [k.x - 0.084, k.y + 0.036]], [0.011, 0.003], mix(k.sk, k.lip, 0.6)); k.bar([[k.x + 0.074, k.y + 0.02], [k.x + 0.087, k.y + 0.036]], [0.011, 0.003], mix(k.sk, k.lip, 0.6)); k.I(oval(k.x + 0.002, k.y + 0.052, 0.034, 0.009), dk(k.sk, 0.13), { plain: 1 }); },
  /* teeth set against each other, behind lips that stay shut */
  grit: (k) => { k.bar(arc(k.x - 0.074, k.x + 0.078, k.y + 0.01, -0.01, 0), [0.01, 0.022, 0.026, 0.026, 0.026, 0.022, 0.01], k.lip); [[-0.09, 1], [0.094, -1]].forEach(([a, m]) => { k.bar([[k.x + a, k.y - 0.016], [k.x + a - 0.008 * m, k.y + 0.006], [k.x + a - 0.002 * m, k.y + 0.03]], [0.003, 0.014, 0.003], mix(k.sk, k.lip, 0.6)); }); k.bar(arc(k.x - 0.036, k.x + 0.042, k.y + 0.05, -0.008, 0, 5), [0.003, 0.014, 0.016, 0.014, 0.003], dk(k.sk, 0.2)); },
  /* lips that will not hold still: closed, and uneven. The mouth of somebody who is trying not to cry */
  tremble: (k) => { k.bar([[-0.068, 0.013], [-0.046, 0.004], [-0.022, 0.006], [0.002, 0], [0.026, 0.005], [0.05, 0.003], [0.072, 0.014]].map(([a, b]) => [k.x + a, k.y + b]), [0.006, 0.018, 0.021, 0.022, 0.021, 0.018, 0.006], k.lip); k.bar(arc(k.x - 0.024, k.x + 0.03, k.y + 0.046, -0.012, 0, 5), [0.003, 0.012, 0.014, 0.012, 0.003], dk(k.sk, 0.2)); },
  /* the breath has stopped: a short, hard shape, wider below than above, with the corners pulled down. Wider above it would be a smile */
  gasp: (k) => { const p = smooth([[k.x - 0.036, k.y - 0.014, 1], [k.x + 0.002, k.y - 0.019], [k.x + 0.042, k.y - 0.015, 1], [k.x + 0.058, k.y + 0.024, 1], [k.x + 0.004, k.y + 0.018], [k.x - 0.052, k.y + 0.026, 1]]); k.I(limbs(p, 0.009), k.lip, { plain: 1 }); k.I(p, mix(DARK, k.lip, 0.12), { plain: 1 }); [[-0.066, 1], [0.074, -1]].forEach(([a, m]) => k.bar([[k.x + a, k.y - 0.012], [k.x + a - 0.01 * m, k.y + 0.014], [k.x + a - 0.008 * m, k.y + 0.038]], [0.003, 0.012, 0.003], mix(k.sk, k.lip, 0.5))); under(k, 0.034, k.y + 0.062); },
  parted: (k) => { const p = smooth([[k.x - 0.036, k.y + 0.002, 1], [k.x, k.y - 0.005], [k.x + 0.04, k.y + 0.001, 1], [k.x + 0.002, k.y + 0.011]]); k.I(limbs(p, 0.007), k.lip, { plain: 1 }); k.I(p, mix(DARK, k.lip, 0.35), { plain: 1 }); under(k, 0.026, k.y + 0.046); },
  /* a smile that hurts: the corners go up, and the lips stay shut */
  brave: (k) => { k.bar(arc(k.x - 0.078, k.x + 0.08, k.y - 0.006, 0.012, 0), TAPER, k.lip); corner(k, k.x - 0.086, k.y - 0.006, -1, 1); corner(k, k.x + 0.087, k.y - 0.008, 1, 1); under(k, 0.034, k.y + 0.05); },
  /* a laugh with the upper teeth. Few people show it, and not to everybody */
  laugh: (k) => { const p = hole(k.x - 0.084, k.x + 0.09, k.y - 0.022, 0.008, 0.058, 0.002); open(k, p, () => { row(k, k.x - 0.1, k.x + 0.104, k.y - 0.03, 0.01, 0.022, 0.002); k.I(oval(k.x + 0.003, k.y + 0.052, 0.04, 0.018), TONGUE, { plain: 1 }); }); corner(k, k.x - 0.093, k.y - 0.02, -1, 1); corner(k, k.x + 0.098, k.y - 0.022, 1, 1); },
  /* lips a little apart: somebody about to speak */
  open: (k) => { const p = hole(k.x - 0.052, k.x + 0.056, k.y - 0.006, -0.008, 0.034, 0.002); open(k, p, () => row(k, k.x - 0.06, k.x + 0.064, k.y - 0.018, -0.008, 0.014, 0.002)); under(k, 0.028, k.y + 0.068); },
  teeth: (k) => { const p = smooth([[k.x - 0.078, k.y - 0.012], [k.x, k.y - 0.02], [k.x + 0.082, k.y - 0.016], [k.x + 0.09, k.y + 0.008], [k.x + 0.07, k.y + 0.027], [k.x, k.y + 0.02], [k.x - 0.066, k.y + 0.03], [k.x - 0.088, k.y + 0.01]]); open(k, p, () => { const g = mix(TOOTH, k.lip, 0.5); k.I([[k.x - 0.2, k.y - 0.1], [k.x + 0.2, k.y - 0.1], [k.x + 0.2, k.y + 0.1], [k.x - 0.2, k.y + 0.1]], dk(TOOTH, 0.06), { plain: 1 }); k.bar(arc(k.x - 0.1, k.x + 0.1, k.y + 0.004, -0.003, 0), 0.007, g); }); },
  round: (k) => { const p = oval(k.x + 0.002, k.y + 0.01, 0.034, 0.042); open(k, p, () => k.I(oval(k.x + 0.002, k.y + 0.05, 0.03, 0.018), TONGUE, { plain: 1 })); },
  /* one tooth over the lip, or two */
  fang: (k) => { fang(k, k.x + 0.046, k.y + 0.01, 0.024, 0.056); k.bar(arc(k.x - 0.095, k.x + 0.1, k.y - 0.012, 0.028, 0.008), TAPER, k.lip); corner(k, k.x + 0.107, k.y - 0.018, 1, 1); },
  fangs: (k) => { [-0.052, 0.056].forEach((a) => fang(k, k.x + a, k.y + 0.004, 0.017, 0.038)); k.bar(arc(k.x - 0.095, k.x + 0.1, k.y - 0.004, 0.008, 0.002), TAPER, k.lip); under(k, 0.028, k.y + 0.062); },
  /* pointed teeth between lips that do not smile */
  shark: (k) => { const T = arc(k.x - 0.098, k.x + 0.104, k.y - 0.006, -0.014, 0, 8), B = arc(k.x - 0.098, k.x + 0.104, k.y - 0.002, 0.024, 0, 8), p = T.map((q, i) => (i % 7 ? q : [q[0], q[1], 1])).concat(B.slice(1, -1).reverse()); open(k, p, () => { for (let i = 0; i < 7; i++) { const [a, b] = T[i], [c, d] = T[i + 1]; k.I([[a, b - 0.02], [c, d - 0.02], [c, d], [(a + c) / 2, (b + d) / 2 + 0.024], [a, b]], TOOTH, { plain: 1 }); const [e, f] = B[i], w = (c - a) / 2; k.I([[e - w, f + 0.02], [e + w, f + 0.02], [e, f - 0.017]], TOOTH, { plain: 1 }); } }); },
  lips: (k) => lips(k, mix(k.sk, lum(k.sk) < 0.3 ? "#7a2f38" : "#b04a48", lum(k.sk) < 0.3 ? 0.5 : 0.42)),
  painted: (k) => lips(k, "#b3282d", 0.066),
  straw: (k) => { M.flat(k); k.C(lock(k.x + 0.03, k.y, k.x + 0.36, k.y - 0.08, 0.03, 0.12), "#8fa855", { hold: 0.5 }); },
  stick: (k) => { M.flat(k); k.C(limb([[k.x + 0.03, k.y], [k.x + 0.27, k.y + 0.05]], [0.014, 0.014]), "#d2b87e", { hold: 0.4 }); [["#e7a6b0", 0.2], ["#f3ead2", 0.255]].forEach(([c, a]) => k.C(oval(k.x + a, k.y + 0.034 + (a - 0.2) * 0.2, 0.034, 0.034), c, { hold: 0.4 })); },
};
export function mouthOf(id, k) { (M[id] || M.flat)(k); }
