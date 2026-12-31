/* Hoshigaki: people in whom there is something of a shark (data/beasts.js, shark). They have a human head, a human neck and human feelings (data/moods.js), and the shark is in the details.
   Both have marks like gills under the eyes, fins in place of ears, and pointed teeth, and nobody of them grows a beard. The rest is not the same for women and men.
   A man has a heavy jaw, small round eyes with hardly any color, a wide mouth full of teeth, open gills on a thick neck, hair that stands up like a fin, claws, and a fin on his back.
   A woman has eyes, brows, a mouth and hair from the same parts as everybody (ui/figureFace.js, ui/figureHair.js), thin gills on her neck, and two teeth that are a little too long.
   Children look like the women, whatever they are. The rest comes when they grow up.
     sharkHead(R)   { m, mane, behind, neck, crest, own }   own: what ui/figureFace.js asks for instead of its own parts: { head, marks, eye, nose, mouth }
     look.folk.fins   which of the shapes of hair a man has, 0 to 3   look.folk.mane "own": he wears his hair like everybody else
   The same measures as every other face: 0, 0 is the middle of a head, and a head is one tall */
import { dk, limb, lock, lt, mix, oval, smooth } from "./paper.js";

const TOOTH = "#f6efdc", MAW = "#3a0d16", GUM = "#a8404a", RAW = "#b8323a", INK = "#120c16";
/* what the usual mouths are on a man. c: corners up or down, o: how far open, show: how many teeth, w: how wide, skew: one side */
const SAYS = {
  smile: { c: 0.045, show: 0.55 }, gentle: { c: 0.03, show: 0.25 }, slight: { c: 0.03, show: 0.4 }, brave: { c: 0.03, show: 0.7 }, grin: { c: 0.085, o: 0.035, show: 1 }, smirk: { c: 0.05, o: 0.022, show: 0.9, skew: 0.06 }, laugh: { c: 0.075, o: 0.14, show: 1 },
  frown: { c: -0.055, show: 0.3 }, sad: { c: -0.05, show: 0.15 }, tremble: { c: -0.045, show: 0.6, shake: 1 }, grief: { c: -0.06, o: 0.04, show: 0.8 }, pressed: { c: -0.02, show: 0 }, firm: { c: -0.015, show: 0.3 }, flat: { c: 0, show: 0.4 }, small: { c: 0, show: 0.2, w: 0.75 },
  grit: { c: -0.01, o: 0.05, show: 1, shut: 1 }, teeth: { c: 0, o: 0.05, show: 1, shut: 1 }, shark: { c: 0.01, o: 0.045, show: 1, shut: 1 }, open: { c: 0, o: 0.07, show: 1 }, parted: { c: 0, o: 0.035, show: 1 }, round: { c: -0.02, o: 0.16, show: 1, w: 0.8 },
};
const zig = (n, seed) => (i) => 0.75 + 0.5 * Math.abs(Math.sin(i * 2.3 + seed * 1.7)); /* no two teeth are the same length */
/* both sides at once: x is counted from the middle of the face */
const MID = 0.025, two = (f) => [-1, 1].forEach((d) => f(d, (x) => MID + d * x));

export function sharkHead(R) {
  const { L, S, up, P, hd } = R, m0 = L.fin !== "f" && !L.kid, K = L.folk || {}, sk = L.skin, MO = P.mood || {}, belly = mix(sk, K.belly || lt(sk, 0.34), m0 ? 0.66 : 0.42), hair = L.hairC, t = P.t || 0, m = m0; let H = R.H;
  const C = (p, c, e) => S.cut(H(p), c, e), I = (p, c, e) => S.cut(H(p), c, { flat: 1, ...(e || {}) }), line = (p, w, c, e) => S.strip(H(p), Array.isArray(w) ? w.map((q) => q * hd) : w * hd, c, { plain: 1, ...(e || {}) });
  const wrath = Math.max(0, MO.knit || 0) * ((MO.brow || 0) > -0.01 ? 1 : 0.35), said = SAYS[MO.mouth || L.mouth] || SAYS.flat, flare = Math.min(1, 0.2 + wrath * 0.7 + (said.o || 0) * 2.2) + Math.sin(t * 2.2) * 0.05; /* how far the gills are open. They breathe */
  const mane = m && K.mane !== "own";

  /* a fin in place of an ear. A man has a short one with torn edges, a woman a long one that moves with what she feels */
  function behind() {
    two((d, x) => { const c = dk(sk, 0.09), in1 = mix(sk, belly, 0.4);
      if (m) { C(smooth([[x(0.35), -0.05, 1], [x(0.47), -0.13], [x(0.56), -0.15, 1], [x(0.51), -0.03], [x(0.535), 0.05, 1], [x(0.47), 0.09], [x(0.46), 0.17, 1], [x(0.35), 0.18, 1]]), c, { hold: 0.6 }); if (S.fine) [[0.39, 0.01, 0.51, -0.095], [0.39, 0.08, 0.49, 0.045]].forEach((q) => line([[x(q[0]), q[1]], [x(q[2]), q[3]]], [0.014, 0.004], dk(sk, 0.32))); return; }
      const a = Math.min(0.08, (MO.lift || 0) * 1.6) - ((MO.brow || 0) < -0.01 ? 0.05 : 0) + Math.sin(t * 1.3 + d) * 0.008, tip = [x(0.61), -0.13 - a]; C(smooth([[x(0.33), -0.04, 1], [x(0.45), -0.12 - a * 0.6], [...tip, 1], [x(0.55), -0.01 - a * 0.4], [x(0.565), 0.065 - a * 0.2, 1], [x(0.47), 0.1], [x(0.45), 0.185, 1], [x(0.33), 0.17, 1]]), c, { hold: 0.6 }); if (!up) { I(smooth([[x(0.37), 0.0, 1], [x(0.46), -0.07 - a * 0.6], [x(0.555), -0.1 - a, 1], [x(0.49), 0.0 - a * 0.4], [x(0.51), 0.05, 1], [x(0.43), 0.08], [x(0.37), 0.13, 1]]), in1, { hold: 0.2 }); if (S.fine) [[0.38, 0.03, 0.545, -0.09 - a], [0.38, 0.07, 0.5, 0.045], [0.38, 0.09, 0.43, 0.14]].forEach((q) => line([[x(q[0]), q[1]], [x(q[2]), q[3]]], [0.011, 0.003], dk(sk, 0.2))); }
    });
  }
  /* bottom: where the shoulders begin, in the measures of a head */
  function neck(bottom) {
    const b = bottom + 0.02;
    if (!m) { if (!up) two((d) => [0, 1, 2].forEach((i) => I(limb([[0.012 + d * 0.105, 0.5 + i * 0.03], [0.012 + d * 0.142, 0.512 + i * 0.03], [0.012 + d * 0.175, 0.505 + i * 0.03]], [0.003, 0.011 + flare * 0.007, 0.003]), i % 2 ? dk(sk, 0.42) : mix(sk, RAW, 0.6), { plain: 1 }))); return; }
    C(smooth([[-0.25, 0.2, 1], [-0.262, b - 0.12], [-0.3, b - 0.03], [-0.36, b + 0.012, 1], [-0.17, b + 0.042], [0.03, b + 0.058], [0.23, b + 0.042], [0.42, b + 0.012, 1], [0.36, b - 0.03], [0.322, b - 0.12], [0.31, 0.2, 1]]), dk(sk, 0.08)); if (up) return;
    two((d, x) => [0, 1, 2].forEach((i) => { const a = x(0.152 + i * 0.054), y = b - 0.072 + i * 0.006, f = 0.009 + flare * 0.016, l = 0.082 - i * 0.012, p = [[a - d * 0.004, y - l], [a + d * 0.018, y], [a + d * 0.004, y + l * 0.85]]; I(limb(p, [0.006, f * 2 + 0.013, 0.006]), dk(sk, 0.42), { plain: 1 }); I(limb(p, [0.002, f * 1.7, 0.002]), RAW, { plain: 1 }); }));
  }
  const heavy = smooth([[-0.385, -0.1], [-0.33, -0.37], [0.01, -0.505], [0.345, -0.38], [0.41, -0.1], [0.4, 0.1], [0.382, 0.315, 1], [0.212, 0.54, 1], [-0.12, 0.54, 1], [-0.318, 0.325, 1], [-0.37, 0.1]]);
  function marks(head, at) {
    H = at || R.H; S.inside(H(head), () => { 
      two((d, x) => [0, 1, 2].forEach((i) => { const a = x(0.13 + i * 0.062), y = 0.235 - i * 0.02, z = m ? 1 : 0.68; I(limb([[a - d * 0.012, y - 0.04 * z], [a + d * 0.012, y], [a - d * 0.006, y + 0.045 * z]], [0.004, 0.02 * z, 0.004]), dk(sk, m ? 0.46 : 0.3), { plain: 1 }); })); if (m) two((d, x) => I(smooth([[x(0.36), 0.12, 1], [x(0.25), 0.2], [x(0.17), 0.3], [x(0.26), 0.31], [x(0.37), 0.24, 1]]), dk(sk, 0.3), { plain: 1, a: 0.16 })); });
  }

  /* the eye of a man: small, round and deep, and nearly without color. What he feels is in the bone over it */
  function eye(cx, color, side, at) {
    H = at || R.H; const x = cx + side * 0.004, y = 0.085, r = 0.053, br = (MO.brow || 0), kn = MO.knit || 0, closed = P.blink || MO.shut || L.eyes === "shut", lid = Math.min(0.75, MO.lid || 0), big = 1 + (MO.lift || 0) * 6;
    I(smooth([[x - side * 0.1, y + 0.012, 1], [x - side * 0.05, y - 0.07], [x + side * 0.05, y - 0.075], [x + side * 0.112, y - 0.01, 1], [x + side * 0.05, y + 0.068], [x - side * 0.045, y + 0.07]]), dk(sk, 0.26), { plain: 1 });
    const E = smooth([[x - side * r * 1.22, y + r * 0.22, 1], [x - side * r * 0.6, y - r * 0.92 * big], [x + side * r * 0.55, y - r * big], [x + side * r * 1.22, y - r * 0.12, 1], [x + side * r * 0.6, y + r * 0.88], [x - side * r * 0.6, y + r * 0.9]]); I(E, "#f4f1e4", { plain: 1 });
    S.inside(H(E), () => { const a = x + (MO.gx || 0) * r * 0.5, b = y + (MO.gy || 0) * r * 0.4;
      I(oval(a, b, r * 0.38, r * 0.38), dk(color, 0.4), { plain: 1 }); I(oval(a, b, r * 0.2, r * 0.2), INK, { plain: 1 });
      I(oval(a + r * 0.2, b - r * 0.26, r * 0.13, r * 0.13), "#ffffff", { plain: 1 });
      /* the lid comes down flat when somebody is tired, and toward the nose when they are angry */ const s = br * 0.8, fall = closed ? (MO.shut === "glad" ? 1.05 : 1.9) : 0.34 + lid * 1.3; I([[x - side * r * 2, y - r * 2], [x + side * r * 2, y - r * 2], [x + side * r * 2, y - r * 1.05 + r * fall - s * 0.7], [x - side * r * 2, y - r * 1.05 + r * fall + s * 1.1]], dk(sk, 0.07), { plain: 1 }); if (MO.shut === "glad") I(oval(x, y + r * 1.3, r * 1.9, r * 1.35), dk(sk, 0.05), { plain: 1 }); });
    if (closed) line([[x - side * r * 1.4, y + r * 0.35], [x, y + r * (MO.shut === "glad" ? -0.1 : 0.72)], [x + side * r * 1.4, y + r * 0.25]], [0.006, 0.02, 0.006], dk(sk, 0.62)); else line([[x - side * r * 1.5, y - r * 0.05 + Math.max(0, br) * 0.7 + lid * r * 0.9], [x, y - r * (0.86 * big - lid * 1.35)], [x + side * r * 1.5, y - r * 0.3 - Math.max(0, br) * 0.4 + lid * r]], [0.01, 0.026, 0.012], dk(sk, 0.7));
    /* a short brow, on bone that throws a shadow */
    const q = (a, b, z) => [x + side * a - side * kn * 0.022 * (1 - z), y + b + br * (1.5 - 2.6 * z) - (MO.lift || 0)]; I(limb([q(-0.105, -0.07, 0), q(-0.02, -0.092, 0.45), q(0.1, -0.09, 1)], [0.018, 0.04, 0.008]), dk(sk, 0.2), { plain: 1 }); if (L.brow !== "none") C(limb([q(-0.108, -0.092, 0), q(-0.04, -0.118, 0.4), q(0.03, -0.128, 0.7), q(0.105, -0.108, 1)], [0.03, 0.044, 0.034, 0.006].map((v) => v * (L.brow === "thick" ? 1.25 : 1))), dk(hair, 0.12), { hold: 0.35 });
    if (MO.tear) I(limb([[x, y + r], [x + side * 0.008, y + r + 0.08], [x + side * 0.004, y + r + 0.16]], [0.014, 0.012, 0.003]), "#dff2fa", { plain: 1, a: 0.85 });
  }
  function nose(at) {
    H = at || R.H; if (!m) return false; const slit = (a, b, r) => I(oval(a, b, 0.022, 0.0085, r), dk(sk, 0.58), { plain: 1 });
    I(smooth([[0.05, 0.03, 1], [0.082, 0.1], [0.118, 0.225], [0.1, 0.262], [0.03, 0.272], [-0.036, 0.258], [-0.02, 0.232], [0.04, 0.22]]), dk(sk, 0.15), { plain: 1 }); slit(-0.004, 0.246, 0.5); slit(0.076, 0.246, -0.5); return true;
  }
  /* the mouth of a man. Even when it is shut, a few of his teeth do not find room inside */
  function maw(id) {
    const says = SAYS[id] || SAYS.flat, n = 8, len = 0.05, fat = 0.95, x0 = 0.052, y0 = 0.392, w = 0.155 * (says.w || 1), c = (says.c || 0) * (says.c < 0 ? 0.42 : 0.72), o = (says.o || 0) * 0.68, y = y0 + (o > 0.07 ? -0.02 : 0), sh = says.shake ? Math.sin(t * 24) * 0.004 : 0, big = 1;
    const up1 = (q) => { const z = 2 * q - 1; return y - c * z * z * 1.1 + (says.skew || 0) * -z * 0.5 - o * 0.32 * (1 - z * z) + sh; }, lo = (q) => { const z = 2 * q - 1; return up1(q) + o * 1.25 * big * (1 - Math.pow(Math.abs(z), 2.6)); }, X = (q) => x0 + (q * 2 - 1) * w, N = 16, top = Array.from({ length: N + 1 }, (_, i) => [X(i / N), up1(i / N)]), bot = Array.from({ length: N + 1 }, (_, i) => [X(i / N), lo(i / N)]), z = zig(n, L.hairF ? L.hairF.length : 1);
    /* the corners go deep into the cheeks */ [[0, -1], [1, 1]].forEach(([q, d]) => line([[X(q), up1(q)], [X(q) + d * 0.045, up1(q) - c * 0.55 - 0.004], [X(q) + d * 0.066, up1(q) + 0.032 - c * 0.5]], [0.02, 0.016, 0.004], dk(sk, 0.42)));
    const tooth = (q, y1, h, dir, wide, col) => { const x = X(q), a = wide, pts = [[x - a, y1, 1], [x - a * 0.42, y1 + dir * h * 0.52], [x + a * 0.06, y1 + dir * h, 1], [x + a * 0.5, y1 + dir * h * 0.48], [x + a, y1, 1]]; I(smooth(pts), col || TOOTH, { flat: 0, hold: 0.12, plain: 1 }); };
    const gap = (w * 2) / n, half = gap * 0.5 * fat;
    if (o > 0.012) {
      /* lips, then the dark, the gums, and two rows of teeth */ const hole = top.concat(bot.slice().reverse()), rim = (g) => top.map(([a, b], i) => [x0 + (a - x0) * 1.03, b - g]).concat(bot.slice().reverse().map(([a, b]) => [x0 + (a - x0) * 1.03, b + g])); C(rim(0.026), dk(sk, 0.34), { hold: 0.5 }); I(hole, MAW, { plain: 1 }); S.inside(H(hole), () => { I(top.map(([a, b]) => [a, b - 0.02]).concat(top.slice().reverse().map(([a, b]) => [a, b + 0.028])), GUM, { plain: 1 }); I(bot.map(([a, b]) => [a, b + 0.02]).concat(bot.slice().reverse().map(([a, b]) => [a, b - 0.024])), GUM, { plain: 1 }); if (o > 0.06) I(oval(x0, lo(0.5) - o * 0.1, w * 0.45, o * 0.42), "#8f2f3c", { plain: 1 }); });
      const h = Math.min(len, says.shut ? o * 0.95 : Math.max(o * 0.8, len * 0.62)); if (o > 0.035) for (let i = 0; i < n - 1; i++) { const q = (i + 1) / n; tooth(q, up1(q) + 0.012, h * 0.72 * z(i + 3), 1, half * 0.8, dk(TOOTH, 0.2)); }
      for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, e = 1 - Math.pow(Math.abs(q * 2 - 1), 3) * 0.55; tooth(q, up1(q) - 0.004, h * z(i) * e, 1, half * (0.7 + e * 0.3)); } for (let i = 0; i < n - 1; i++) { const q = (i + 1) / n, e = 1 - Math.pow(Math.abs(q * 2 - 1), 3) * 0.55; tooth(q, lo(q) + 0.004, h * 0.86 * z(i + 5) * e, -1, half * 0.86 * (0.7 + e * 0.3)); }
    } else {
      line(top, top.map((_, i) => 0.012 + 0.022 * (1 - Math.abs((i / N) * 2 - 1))), dk(mix(sk, "#3a1420", 0.45), 0.42)); const some = Math.round(n * Math.max(id === "pressed" ? 0 : 0.5, says.show || 0)); /* even with the mouth shut a few of them do not find room inside */
      const seats = Array.from({ length: n }, (_, i) => i).sort((a, b) => ((a * 7 + 3) % n) - ((b * 7 + 3) % n)).slice(0, some); seats.forEach((i) => { const q = (i + 0.5) / n, e = 1 - Math.abs(q * 2 - 1) * 0.5, u = i % 3 === 1; tooth(q, up1(q) + (u ? 0.006 : -0.006), len * 0.55 * z(i) * e, u ? -1 : 1, half * 0.72); });
    }
  }
  /* a woman has the mouth that everybody has. Where others show their teeth, hers are pointed */
  function mouth(id, k, plain) {
    H = k.H; if (m) { maw(id); return; } const u = { grit: "shark", teeth: "shark", grin: "fangs" }[id] || id; plain(u, k); if (["shark", "fangs", "fang", "round", "open", "laugh", "grief", "parted", "pressed", "straw", "stick"].includes(u)) return;
    const up1 = ["smile", "gentle", "smirk"].includes(u) ? 0.004 : 0; [[-0.042, -0.05], [0.046, 0.05]].forEach(([a]) => { const x = k.x + a, y = k.y + 0.002 + up1, w = 0.0125, h = 0.024; I(smooth([[x - w - 0.005, y - 0.006, 1], [x + w + 0.005, y - 0.006, 1], [x + 0.002, y + h + 0.01, 1]]), k.lip, { plain: 1 }); I(smooth([[x - w, y - 0.004, 1], [x + w, y - 0.004, 1], [x + 0.002, y + h, 1]]), TOOTH, { plain: 1 }); });
  }

  /* the hair of a man stands up like a fin. mane: "own" in the look gives him ordinary hair */
  function crest() {
    const f = (p, c, h) => C(smooth(p), c, { hold: h || 0.65 }), c = hair, ray = (l) => S.fine && l.forEach((q) => line(q, [0.006, 0.015, 0.004], dk(c, 0.3))), side = (p, k) => two((d, x) => f(p.map(([a, b, z]) => [x(a), b, z]), d < 0 ? lt(k || c, 0.05) : dk(k || c, 0.1), 0.5));
    const cap = (col) => { if (up) { C(smooth([[-0.39, 0.12], [-0.4, -0.2], [-0.32, -0.42], [0.01, -0.54], [0.34, -0.43], [0.42, -0.2], [0.405, 0.12], [0.2, 0.3], [0.01, 0.34], [-0.2, 0.3]]), col); return; } C(smooth([[-0.385, 0.03, 1], [-0.405, -0.18], [-0.335, -0.41], [0.01, -0.54], [0.35, -0.42], [0.43, -0.18], [0.41, 0.03, 1], [0.355, -0.12], [0.295, -0.255, 1], [0.17, -0.25], [0.035, -0.165, 1], [-0.1, -0.25], [-0.235, -0.255, 1], [-0.32, -0.12]]), col, { hold: 0.55 }); };
    const k = (K.fins || 0) % 4;
    if (k === 0) { side([[0.33, -0.16, 1], [0.43, -0.32], [0.55, -0.53, 1], [0.38, -0.5], [0.33, -0.72, 1], [0.17, -0.56], [0.12, -0.38]]); f([[-0.19, -0.36, 1], [-0.13, -0.62], [0.0, -0.84], [0.18, -1.0, 1], [0.16, -0.8], [0.21, -0.58], [0.28, -0.36, 1]], c); cap(c); ray([[[-0.06, -0.54], [0.01, -0.7], [0.11, -0.88]], [[0.08, -0.54], [0.1, -0.64], [0.14, -0.74]]]); }
    /* one tall fin with a torn edge, and short hair beside it */
    if (k === 1) { cap(mix(sk, c, 0.62)); f([[-0.17, -0.3, 1], [-0.2, -0.58], [-0.06, -0.82], [0.22, -1.0, 1], [0.19, -0.85], [0.27, -0.78, 1], [0.21, -0.67], [0.3, -0.57, 1], [0.26, -0.45], [0.24, -0.3, 1], [0.035, -0.17, 1]], c); ray([[[-0.08, -0.36], [-0.02, -0.66], [0.13, -0.88]], [[0.07, -0.34], [0.1, -0.54], [0.16, -0.7]]]); }
    /* many short ones */
    if (k === 2) { side([[0.3, -0.1, 1], [0.44, -0.2], [0.58, -0.34, 1], [0.46, -0.4], [0.5, -0.6, 1], [0.32, -0.55], [0.15, -0.4]]); f([[-0.24, -0.34, 1], [-0.24, -0.56], [-0.18, -0.78, 1], [-0.06, -0.62], [0.06, -0.9, 1], [0.12, -0.64], [0.28, -0.76, 1], [0.26, -0.56], [0.3, -0.34, 1]], c); cap(c); }
    /* swept back, with two long strands beside the face */
    if (k === 3) { two((d, x) => C(lock(x(0.32), -0.25, x(0.5), 0.36, 0.15, d * 0.12), dk(c, 0.1), { hold: 0.5 })); side([[0.3, -0.2, 1], [0.46, -0.34], [0.6, -0.44, 1], [0.42, -0.5], [0.3, -0.62, 1], [0.14, -0.4]]); f([[-0.2, -0.36, 1], [-0.12, -0.6], [0.06, -0.74], [0.3, -0.8, 1], [0.22, -0.64], [0.28, -0.36, 1]], c); cap(c); two((d, x) => C(lock(x(0.34), -0.2, x(0.385), 0.24, 0.07, d * 0.08), lt(c, 0.07), { hold: 0.5 })); }
  }
  return { m, mane, behind, neck, crest, own: { head: m ? heavy : null, marks, eye: m ? eye : null, nose, mouth } };
}
/* the rest of the body of a man. y is up, in measures of the whole body */
export function sharkBody(F, L, o) {
  const { sh, mid, sw, up } = o, c = up ? mix(dk(L.skin, 0.3), L.hairC, 0.35) : dk(L.skin, 0.08); return { fin: () => F(smooth(up ? /* it grows from the spine and leans to the side, so that one sees what it is */ [[0.014, sh + 0.075, 1], [-sw * 0.34, sh + 0.055], [-sw * 0.98, sh - 0.015, 1], [-sw * 0.76, sh + 0.09], [-sw * 0.8, sh + 0.155, 1], [-sw * 0.44, sh + 0.17], [-sw * 0.3, sh + 0.235, 1], [0.014, sh + 0.25, 1]] : [[sw * 0.5, sh + 0.08, 1], [sw * 0.86, sh - 0.02], [sw * 1.42, sh - 0.11, 1], [sw * 1.32, sh + 0.0], [sw * 1.42, sh + 0.09, 1], [sw * 0.9, sh + 0.13]]), c) };
}
/* who has the body of a shark: grown men */
export const wild = (L) => !!(L.folk && L.folk.ears === "fin" && L.fin !== "f" && !L.kid);
export const armFin = (F, L, a, e, h, m, lw) => { const x = (e[0] * 0.62 + h[0] * 0.38), y = (e[1] * 0.62 + h[1] * 0.38), k = lw * 0.8; F(smooth([[e[0] + m * lw * 0.1, e[1] - k * 0.5, 1], [x + m * k * 1.25, y - k * 0.9, 1], [x + m * k * 0.95, y + k * 0.1], [h[0] * 0.8 + e[0] * 0.2 + m * lw * 0.2, h[1] * 0.8 + e[1] * 0.2, 1]]), dk(L.skin, 0.12), { hold: 0.5 }); };
/* claws in front of the fingers */
export const claws = (F, L, h, e, lw) => { const a = Math.atan2(h[1] - e[1], h[0] - e[0]); [-0.62, -0.2, 0.22, 0.64].forEach((q) => { const b = a + q, r = lw * 0.62; F(lock(h[0] + Math.cos(b) * r, h[1] + Math.sin(b) * r, h[0] + Math.cos(b * 0.9 + a * 0.1) * r * 1.55, h[1] + Math.sin(b * 0.9 + a * 0.1) * r * 1.55, lw * 0.25, 0.1), "#d9d3c4", { hold: 0.3 }); }); };
