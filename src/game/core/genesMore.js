/* What came to the genetics (core/genes.js) with Update 22, in the same way: two of everything, one from each parent, and one of the two is handed on
   by chance. It lies beside the old genes as genes.x, so nobody who is alive already changes.
     bg  beard      two numbers from 0 to 3. Together 0 to 6: how full it grows, and how early
     gr  gray hair  two numbers from 0 to 3. Together 0 to 6: how early the hair turns gray
     ea  ears       the shape: 0 usual, "large" or "point". One copy shows in about half of the people
     dj  dojutsu    of a clan that somebody has founded: its name or 0. Two copies: both eyes, and it awakens early. One copy: late, in one eye, or not at all
     dw  strength   two numbers from 0 to 3, which grow when a parent has used it well ("wider")
     fk  people     "toad" or 0, and fc: its color. Two copies show clearly, one copy a little
   The style of somebody (data/forms.js: finish) is not inherited. It only draws what is in here */
import { SKINS, dice, mixHex } from "../data/looks.js";
/* color of the skin, of the marks, of the belly, and the eyes. After the toads of Mount Myoboku */
export const TOAD = { moss: ["Moss", "#7c8a4a", null, null, "#c9a03a"], rust: ["Rust Red", "#a8503a", "#d0382a", "#e6b896", "#e0b23a"], orange: ["Orange", "#dd8a3c", "#8a5a9a", "#f3dcae", "#c9a03a"], yellow: ["Yellow", "#dcb84a", "#d9772f", "#f6ebc0", "#7a4f28"], teal: ["Teal", "#5aa8a0", "#3a7a80", "#d6e8d4", "#e0b23a"], magenta: ["Magenta", "#b0507e", "#3a2430", "#e8c0c8", "#c9a03a"], violet: ["Violet", "#7a6aa0", "#b8433a", "#cfc4e0", "#c9a03a"], brown: ["Dark Brown", "#6a5238", "#4a3626", "#c8ae82", "#c9a03a"] };
const FULL = ["kumo", "suna", "iwa", "yuki"], KEYS = ["bg", "gr", "ea", "dj", "dw", "fk", "fc"];
/* for somebody whose parents nobody knows. o: { land, dojutsu, toad } */
export function founderMore(look, seed, o) {
  const x = o || {}, r = dice("more:" + seed), n = FULL.includes(x.land) ? [1, 2, 2, 3] : [0, 1, 1, 2], two = (v, p) => (v ? (r.p(p) ? [v, v] : r.p(50) ? [v, 0] : [0, v]) : [0, 0]), e = ["large", "point"].includes(look.ears) ? look.ears : 0;
  const g = { bg: [r.of(n), r.of(n)], ea: e ? two(e, 60) : r.p(6) ? [0, "large"] : [0, 0], dj: two(x.dojutsu, 75), dw: [r.n(2), r.n(2)], fk: x.toad ? (x.much === 0 ? (r.p(50) ? ["toad", 0] : [0, "toad"]) : x.much === 1 ? ["toad", "toad"] : two("toad", 85)) : [0, 0], fc: [0, 0] }; g.fc = g.fk.map((k) => (k ? x.toad : 0)); g.gr = [r.n(4), r.n(4)]; return g;
}
/* trained: what the parents have made of the eyes, 0 to 3 each. A child begins with a part of it */
export function crossMore(a, b, seed, trained) { const r = dice("child more:" + seed), g = {}, t = trained || [0, 0]; KEYS.forEach((k) => { g[k] = [r.p(50) ? a[k][0] : a[k][1], r.p(50) ? b[k][0] : b[k][1]]; }); /* the color goes with the skin it belongs to */ [a, b].forEach((q, i) => { if (g.fk[i] && !g.fc[i]) g.fc[i] = q.fc.find(Boolean) || "moss"; if (!g.fk[i]) g.fc[i] = 0; if (g.dj[i]) g.dw[i] = Math.min(3, g.dw[i] + (r.p(t[i] * 30) ? 1 : 0)); }); return g; }
export function expressMore(g, seed) {
  const r = dice("shows more:" + seed), dj = g.dj.filter(Boolean), grow = g.bg[0] + g.bg[1], gray = g.gr ? g.gr[0] + g.gr[1] : 3, ea = g.ea.filter(Boolean), fk = g.fk.filter(Boolean), fc = g.fc.filter(Boolean), roll = r.f();
  const dojutsu = dj.length ? { name: dj.length > 1 && dj[0] !== dj[1] ? dj[g.dw[0] >= g.dw[1] ? 0 : 1] : dj[0], eyes: dj.length > 1 ? "both" : roll < 0.4 ? "both" : roll < 0.62 ? "one" : "none", at: Math.max(7, (dj.length > 1 ? 13 : 19) - g.dw[0] - g.dw[1]), carries: true } : null;
  const c = fc.length ? (fc.length > 1 && fc[0] !== fc[1] && r.p(35) ? "both" : r.of(fc)) : null; return { grow, gray, ears: ea.length && (ea.length > 1 || r.p(50)) ? ea[0] : null, dojutsu, toad: fk.length ? { much: fk.length > 1 ? 1 : 0, color: c, colors: fc } : null };
}
/* what somebody looks like with it. human: the skin they would have otherwise. With one copy it lies between the two */
export function wearMore(look, m, human) {
  const l = { ...look }; if (m.ears) l.ears = m.ears; if (!m.toad) return l; const t = m.toad, A = TOAD[t.color === "both" ? t.colors[0] : t.color] || TOAD.moss, B = t.color === "both" ? TOAD[t.colors[1]] || A : A, skin = mixHex(A[1], B[1], A === B ? 0 : 0.5), own = human || look.skin;
  const s = t.much ? skin : mixHex(skin, SKINS.includes(own) ? own : skin, 0.28); return { ...l, skin: s, eyeL: A[4], eyeR: A[4], mark: "none", nose: t.much ? "flat" : l.nose, mouth: t.much ? "wide" : l.mouth, folk: { ears: t.much ? "toad" : undefined, skin: "toad", eyes: "toad", c: A[2] && mixHex(B[2] || A[2], s, 0.4), belly: A[3] } };
}
/* the two people somebody comes from, worked out backwards, as in core/genes.js */
export function parentsMore(g, seed) { return [0, 1].map((i) => { const r = dice("before more:" + i + seed), p = {}; KEYS.forEach((k) => { const mine = g[k][i], rest = ["bg", "gr", "dw"].includes(k) ? Math.max(0, Math.min(3, mine + r.n(3) - 1)) : r.p(55) ? mine : 0; p[k] = r.p(50) ? [mine, rest] : [rest, mine]; }); p.fc = p.fk.map((q, j) => (q ? p.fc[j] || p.fc.find(Boolean) || "moss" : 0)); return p; }); }
/* nothing from a file is trusted */
export function mendMore(x) { if (!x || typeof x !== "object") return null; const pair = (v, f) => [0, 1].map((i) => f(Array.isArray(v) ? v[i] : 0)), num = (n) => (Number.isInteger(n) && n >= 0 && n <= 3 ? n : 0); return { bg: pair(x.bg, num), gr: pair(x.gr || [1, 2], num), ea: pair(x.ea, (e) => (["large", "point"].includes(e) ? e : 0)), dj: pair(x.dj, (d) => (typeof d === "string" && /^[A-Za-z' -]{1,28}$/.test(d) ? d : 0)), dw: pair(x.dw, num), fk: pair(x.fk, (k) => (k === "toad" ? k : 0)), fc: pair(x.fc, (k) => (Object.prototype.hasOwnProperty.call(TOAD, k) ? k : 0)) }; }
