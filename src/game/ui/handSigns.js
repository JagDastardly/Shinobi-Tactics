/* Hand seals, very close and very fast. Everything is made of the same round pieces as the other hands (cap in ui/readied.js).
     sign(g, s, id, L)              two hands that hold one seal, around 0, 0. s: about how tall the picture of them is
     casting(g, s, A, L, q, t, K)   somebody makes seven of them in a row and holds the last one. q: 0 to 1. A: { c: the color of the chakra, sign: whose seals }
   Nobody can follow a trained hand. So between two seals there is only a smear in the direction in which the hands have moved, then the seal stands still for a few hundredths of a second, and the next one is there.
   A new seal: one entry in SIGN. The names are those of the twelve animals */
import { cap, finger, sleeve } from "./hands.js";
import { canvas } from "./aura.js";
import { dk, lt, rnd } from "./paper.js";

/* in which order: by the release or the clan */
const ORDER = { fire: ["snake", "ram", "monkey", "boar", "horse", "tiger"], water: ["ox", "monkey", "hare", "rat", "boar", "bird"], shadow: ["rat", "hare", "dog", "ox", "snake", "rat"], call: ["boar", "dog", "bird", "monkey", "ram", "tiger"], bolt: ["ox", "hare", "monkey", "dragon", "rat", "bird"], earth: ["tiger", "hare", "boar", "dog", "horse", "snake"], wood: ["ox", "ram", "tiger", "dragon", "horse", "snake"] };
const ORDER_OF = { Uchiha: "fire", Sarutobi: "fire", Akabane: "fire", blaze: "fire", Hozuki: "water", Hoshigaki: "water", Yuki: "water", Terumi: "water", Nara: "shadow", Yamanaka: "shadow", yin: "shadow", Inuzuka: "call", Hatake: "bolt", Yotsuki: "bolt", Kurogane: "bolt", Senju: "wood", yang: "wood" };
/* six seals in the order of somebody's clan or release */
export const sealsFor = (sign) => ORDER[ORDER_OF[sign] || sign] || ORDER.earth;

const cl = (v) => Math.max(0, Math.min(1, v)), out = (q) => 1 - Math.pow(1 - q, 3);
const skinOf = (L) => (["gloves", "plated"].includes(L.hands) ? L.handC || "#35303d" : L.skin || "#e8b890"), cuffOf = (L) => (L.coat && L.coat !== "none" ? L.coatC || L.topC : L.topC || "#2a3040");
/* a forearm that comes in from below, on the left (-1) or on the right (1), and ends at x, y */
const arm = (g, s, L, m, x, y, o) => { const cu = cuffOf(L), sk = skinOf(L), q = o || {}, wide = q.out === undefined ? 0.42 : q.out, far = Math.min(1, (0.6 - Math.abs(x)) / wide), ex = x + m * wide * far, ey = y + (q.down === undefined ? 0.6 : q.down) * far, at = (k) => [x + (ex - x) * k, y + (ey - y) * k], P = (fn, a, b, r0, r1, c) => { const [x0, y0] = at(a), [x1, y1] = at(b); fn(g, x0 * s, y0 * s, x1 * s, y1 * s, r0 * s, r1 * s, c, s); }; /* an arm that comes from the side has an elbow, and from there it goes down */ if (ey < 0.56) cap(g, (ex - m * 0.03) * s, 1.05 * s, ex * s, ey * s, 0.15 * s, 0.138 * s, m < 0 ? dk(cu, 0.1) : dk(cu, 0.05), s); P(cap, 0.56, 0.02, 0.09, 0.088, m < 0 ? dk(sk, 0.05) : sk); if (L.hands === "wraps") [0.12, 0.2, 0.28].forEach((k, i) => { const [a, b] = at(k); cap(g, (a - 0.085) * s, (b + m * 0.012) * s, (a + 0.085) * s, (b - m * 0.012) * s, 0.022 * s, 0.022 * s, i % 2 ? "#e9dfc6" : "#d6cbb0", s); }); P(ey < 0.56 ? cap : sleeve, ey < 0.56 ? 1 : 1.5, 0.44, ey < 0.56 ? 0.142 : 0.2, 0.128, m < 0 ? dk(cu, 0.05) : cu); P(sleeve, 0.5, 0.36, 0.142, 0.136, lt(cu, 0.13)); };
/* n: 1 when the finger shows its nail */
const F = (g, s, c, l) => l.forEach(([x0, y0, x1, y1, a, b, d, n]) => finger(g, x0 * s, y0 * s, x1 * s, y1 * s, a * s, (b || a) * s, d ? dk(c, d) : c, s, { nail: n, bend: Math.hypot(x1 - x0, y1 - y0) < 0.2 }));
/* fingers that lie between each other, one from the left and one from the right */
const woven = (g, s, c, y0, n, w) => { for (let i = n - 1; i >= 0; i--) { const m = i % 2 ? 1 : -1, y = y0 + i * 0.062; finger(g, m * w * s, (y + 0.02) * s, -m * w * 0.55 * s, y * s, 0.04 * s, 0.034 * s, i % 2 ? c : dk(c, 0.045), s, { bend: 1 }); } };
const both = (g, s, L, x, y, o) => { arm(g, s, L, -1, -x, y, o); arm(g, s, L, 1, x, y, o); };
const SIGN = {
  /* two fingers of each hand stand up, and the others hold each other */
  tiger(g, s, L, c) { both(g, s, L, 0.1, 0.12); F(g, s, c, [[-0.075, 0.03, -0.06, -0.4, 0.043, 0.036, 0.09], [0.075, 0.03, 0.06, -0.4, 0.043, 0.036, 0.07], [-0.034, 0.03, -0.03, -0.46, 0.043, 0.037, 0.03], [0.036, 0.03, 0.031, -0.46, 0.043, 0.037]]); woven(g, s, c, 0.0, 4, 0.12); F(g, s, c, [[-0.11, 0.03, 0.0, -0.05, 0.04, 0.034], [0.115, 0.05, 0.02, -0.01, 0.04, 0.034, 0.03]]); },
  /* both palms on each other, with all the fingers folded */
  snake(g, s, L, c) { both(g, s, L, 0.11, 0.1); F(g, s, c, [[-0.06, 0.06, -0.06, -0.16, 0.05, 0.043, 0.06], [0.06, 0.06, 0.06, -0.16, 0.05, 0.043]]); woven(g, s, c, -0.14, 5, 0.13); F(g, s, c, [[-0.06, -0.1, -0.02, -0.24, 0.04, 0.034], [0.065, -0.09, 0.03, -0.23, 0.04, 0.034, 0.03]]); },
  /* one fist holds two fingers of the other hand */
  ram(g, s, L, c) { both(g, s, L, 0.09, 0.1); F(g, s, c, [[-0.03, 0.0, -0.05, -0.43, 0.045, 0.038, 0.05], [0.03, 0.0, 0.02, -0.47, 0.045, 0.038]]); [0, 1, 2, 3].forEach((i) => finger(g, (0.12 - i * 0.012) * s, (-0.02 + i * 0.066) * s, (-0.09 + i * 0.006) * s, (-0.035 + i * 0.066) * s, 0.041 * s, 0.037 * s, i % 2 ? dk(c, 0.04) : c, s, { bend: 1 })); F(g, s, c, [[-0.12, 0.08, -0.03, -0.07, 0.042, 0.035, 0.05]]); },
  /* two flat hands, one across the other */
  monkey(g, s, L, c) { arm(g, s, L, 1, 0.2, 0.06, { out: 0.5, down: 0.42 }); F(g, s, c, [0, 1, 2, 3].map((i) => [0.2, -0.05 + i * 0.058, -0.3 + i * 0.02, -0.02 + i * 0.062, 0.036, 0.031, 0.06])); arm(g, s, L, -1, -0.19, 0.0, { out: 0.5, down: 0.5 }); F(g, s, c, [0, 1, 2, 3].map((i) => [-0.2, -0.16 + i * 0.058, 0.27 - i * 0.02, -0.21 + i * 0.056, 0.036, 0.031])); F(g, s, c, [[-0.16, -0.06, -0.02, -0.02, 0.04, 0.033, 0.03]]); },
  /* the wrists together, and the fists turned outward */
  boar(g, s, L, c) { [-1, 1].forEach((m) => { arm(g, s, L, m, m * 0.1, -0.06, { out: 0.62, down: 0.22 }); [0, 1, 2, 3].forEach((i) => finger(g, m * (0.02 + i * 0.012) * s, (-0.1 + i * 0.064) * s, m * (0.17 - i * 0.004) * s, (-0.02 + i * 0.066) * s, 0.04 * s, 0.037 * s, m < 0 ? dk(c, 0.05) : c, s, { bend: 1 })); F(g, s, c, [[m * 0.09, -0.12, m * 0.02, 0.02, 0.04, 0.034, 0.02]]); }); },
  /* the forefingers lean on each other like a roof */
  horse(g, s, L, c) { [-1, 1].forEach((m) => { arm(g, s, L, m, m * 0.21, 0.08, { out: 0.46, down: 0.44 }); F(g, s, c, [[m * 0.2, -0.02, m * 0.012, -0.33, 0.043, 0.034, m < 0 ? 0.05 : 0]]); [0, 1, 2].forEach((i) => finger(g, m * (0.24 - i * 0.004) * s, (0.0 + i * 0.066) * s, m * (0.09 + i * 0.01) * s, (0.02 + i * 0.062) * s, 0.04 * s, 0.036 * s, m < 0 ? dk(c, 0.05) : c, s, { bend: 1 })); F(g, s, c, [[m * 0.2, 0.06, m * 0.05, -0.05, 0.041, 0.034, 0.02]]); }); },
  /* a flat hand on a fist */
  dog(g, s, L, c) { arm(g, s, L, 1, 0.06, 0.16, { out: 0.3, down: 0.6 }); [0, 1, 2, 3].forEach((i) => finger(g, (-0.13 + i * 0.086) * s, 0.13 * s, (-0.14 + i * 0.088) * s, -0.0 * s, 0.044 * s, 0.041 * s, i % 2 ? dk(c, 0.04) : c, s, { bend: 1 })); arm(g, s, L, -1, -0.22, -0.1, { out: 0.5, down: 0.4 }); F(g, s, c, [3, 2, 1, 0].map((i) => [-0.22, -0.11 - i * 0.012, 0.25 - i * 0.02, -0.07 - i * 0.032, 0.037, 0.031, i % 2 ? 0.05 : 0])); },
  /* the fingers of both hands lean together, and the thumbs below them */
  bird(g, s, L, c) { [-1, 1].forEach((m) => { arm(g, s, L, m, m * 0.2, 0.1, { out: 0.42, down: 0.5 }); [0, 1, 2, 3].forEach((i) => finger(g, m * (0.2 - i * 0.008) * s, (-0.05 + i * 0.056) * s, m * 0.018 * s, (-0.3 + i * 0.082) * s, 0.038 * s, 0.031 * s, m < 0 ? dk(c, 0.03 + i * 0.012) : c, s, { bend: 1 })); F(g, s, c, [[m * 0.17, 0.12, m * 0.02, 0.09, 0.04, 0.033, 0.02]]); }); },
};
const LIKE = { rat: "ram", ox: "monkey", hare: "dog", dragon: "snake" };
export function sign(g, s, id, L) { (SIGN[id] || SIGN[LIKE[id]] || SIGN.tiger)(g, s, L, skinOf(L)); }

/* where the hands come from when the next seal is made: left, right, from above, from below */
const WAY = [[-1, 0.25], [1, -0.2], [0.35, -1], [-0.5, 0.9], [1, 0.45], [-1, -0.35], [0.1, 1]];
export const SEALS = 7;
/* the seven pictures, and the smear that leads to each of them */
function cards(K, s, A, L) {
  if (K.cards && K.cards.s === s) return K.cards; const l = sealsFor(A.sign), all = [l[0], l[1], l[2], l[3], l[4], l[5] === "tiger" ? "ram" : l[5], A.last || "tiger"], W = s * 1.7, one = all.map((id) => { const c = canvas(W, W), g = c.getContext("2d"); g.translate(W / 2, W * 0.56); sign(g, s, id, L); return c; });
  const smear = one.map((c, i) => { const n = canvas(W, W), g = n.getContext("2d"), [dx, dy] = WAY[i % WAY.length], b = one[(i + one.length - 1) % one.length]; for (let k = 11; k >= 0; k--) { const u = k / 11; g.globalAlpha = 0.09 + 0.15 * (1 - u); g.drawImage(k > 6 && i ? b : c, dx * u * s * 0.42, dy * u * s * 0.34); } return n; }); K.cards = { s, W, one, smear }; return K.cards;
}
export function casting(g, s, A, L, q, t, K) {
  const C = cards(K, s, A, L), { W } = C, e = q / 0.7, i = Math.min(SEALS - 1, Math.floor(e * SEALS)), p = i === SEALS - 1 && e >= 1 ? 1 : (e * SEALS) % 1, held = e >= 1, c = A.c || "#8ad0ff", [dx, dy] = WAY[i % WAY.length], put = (k, x, y, z, a) => { g.globalAlpha = a; g.drawImage(k, x - (W / 2) * z, y - W * 0.56 * z, W * z, W * z); g.globalAlpha = 1; };
  /* the chakra grows with every seal */ const G = g.createRadialGradient(0, -s * 0.06, 0, 0, -s * 0.06, s * (0.5 + 0.3 * cl(e))); G.addColorStop(0, c); G.addColorStop(1, "rgba(0,0,0,0)"); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.16 + 0.42 * cl(e) + (p < 0.5 ? 0.2 : 0); g.fillStyle = G; g.fillRect(-s, -s, s * 2, s * 2); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  /* torn strips of light, in the direction of the movement */ if (!held) for (let n = 0; n < 9; n++) { const y = (rnd(n, i + 3) - 0.5) * s * 0.9, l = s * (0.5 + rnd(n, i + 5) * 0.9), o = (rnd(n, i + 7) - 0.5) * s * 0.7, a = Math.atan2(dy, dx); g.save(); g.rotate(a); g.globalAlpha = (0.5 - Math.abs(p - 0.3) * 0.5) * (0.4 + rnd(n, 9) * 0.6); g.fillStyle = n % 3 ? lt(c, 0.5) : "#fffdf4"; g.beginPath(); g.moveTo(o - l / 2, y); g.quadraticCurveTo(o, y - s * 0.014, o + l / 2, y); g.quadraticCurveTo(o, y + s * 0.012, o - l / 2, y); g.fill(); g.restore(); } g.globalAlpha = 1;
  if (held) { const u = cl((e - 1) / 0.3); if (u < 0.5) put(C.smear[SEALS - 1], 0, 0, 1.06, 0.5 * (1 - u * 2)); put(C.one[SEALS - 1], 0, 0, 1.1 - 0.1 * out(u), 1); return; }
  if (p < 0.42) { const u = p / 0.42; put(C.smear[i], dx * (1 - u) * s * 0.1, dy * (1 - u) * s * 0.1, 1.05, 0.95); put(C.smear[i], dx * (1 - u) * s * 0.2, dy * (1 - u) * s * 0.2, 1.1, 0.4); } else { const u = (p - 0.42) / 0.58; put(C.smear[i], dx * s * 0.05, dy * s * 0.05, 1.04, 0.32 * (1 - u)); put(C.one[i], (rnd(i, 3) - 0.5) * s * 0.03, (rnd(i, 5) - 0.5) * s * 0.03, 1.02, 1); }
}
