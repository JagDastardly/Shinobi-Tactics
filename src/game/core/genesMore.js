/* What came to the genetics (core/genes.js) with Update 22, in the same way: two of everything, one from each parent, and one of the two is handed on
   by chance. It lies beside the old genes as genes.x, so nobody who is alive already changes.
     bg  beard      two numbers from 0 to 3. Together 0 to 6: how full it grows, and how early
     gr  gray hair  two numbers from 0 to 3. Together 0 to 6: how early the hair turns gray
     ea  ears       the shape: 0 usual, "large" or "point". One copy shows in about half of the people
     dj  dojutsu    of a clan that somebody has founded: its name or 0. Two copies: both eyes, and it awakens early. One copy: late, in one eye, or not at all
     dw  strength   two numbers from 0 to 3, which grow when a parent has used it well ("wider")
     fk  beast      the blood of an animal (data/beasts.js): "toad", "snake" ... or 0, and fc: its color. Two copies show clearly, one copy a little
   The style of somebody (data/forms.js: finish) is not inherited. It only draws what is in here */
import { SKINS, dice, mixHex } from "../data/looks.js";
import { BEASTS, beastColor, beastOfLook, isBeast, mendBeast } from "../data/beasts.js";
const FULL = ["kumo", "suna", "iwa", "yuki"], KEYS = ["bg", "gr", "ea", "dj", "dw", "fk", "fc"];
/* for somebody whose parents nobody knows. o: { land, dojutsu }. The blood of an animal is in the look: beast { k, much, color } */
export function founderMore(look, seed, o) {
  const x = o || {}, B = beastOfLook(look), r = dice("more:" + seed), n = FULL.includes(x.land) ? [1, 2, 2, 3] : [0, 1, 1, 2], two = (v, p) => (v ? (r.p(p) ? [v, v] : r.p(50) ? [v, 0] : [0, v]) : [0, 0]), e = ["large", "point"].includes(look.ears) ? look.ears : 0;
  const g = { bg: [r.of(n), r.of(n)], ea: e ? two(e, 60) : r.p(6) ? [0, "large"] : [0, 0], dj: two(x.dojutsu, 75), dw: [r.n(2), r.n(2)], fk: B ? (B.much ? [B.k, B.k] : r.p(50) ? [B.k, 0] : [0, B.k]) : [0, 0], fc: [0, 0] }; g.fc = g.fk.map((k) => (k ? B.color : 0)); g.gr = [r.n(4), r.n(4)]; return g;
}
/* trained: what the parents have made of the eyes, 0 to 3 each. A child begins with a part of it */
export function crossMore(a, b, seed, trained) { const r = dice("child more:" + seed), g = {}, t = trained || [0, 0]; KEYS.forEach((k) => { g[k] = [r.p(50) ? a[k][0] : a[k][1], r.p(50) ? b[k][0] : b[k][1]]; }); /* the color goes with the skin it belongs to */ [a, b].forEach((q, i) => { if (g.fk[i]) g.fc[i] = q.fc[q.fk.indexOf(g.fk[i])] || q.fc.find(Boolean) || Object.keys(BEASTS[g.fk[i]].colors)[0]; if (!g.fk[i]) g.fc[i] = 0; if (g.dj[i]) g.dw[i] = Math.min(3, g.dw[i] + (r.p(t[i] * 30) ? 1 : 0)); }); return g; }
export function expressMore(g, seed) {
  const r = dice("shows more:" + seed), dj = g.dj.filter(Boolean), grow = g.bg[0] + g.bg[1], gray = g.gr ? g.gr[0] + g.gr[1] : 3, ea = g.ea.filter(Boolean), fk = g.fk.filter(Boolean), fc = g.fc.filter(Boolean), roll = r.f();
  const dojutsu = dj.length ? { name: dj.length > 1 && dj[0] !== dj[1] ? dj[g.dw[0] >= g.dw[1] ? 0 : 1] : dj[0], eyes: dj.length > 1 ? "both" : roll < 0.4 ? "both" : roll < 0.62 ? "one" : "none", at: Math.max(7, (dj.length > 1 ? 13 : 19) - g.dw[0] - g.dw[1]), carries: true } : null;
  /* two of the same show clearly. Two different ones leave a little of the one that is lucky */
  const w = fk.length ? (fk.length > 1 && fk[0] !== fk[1] ? r.n(2) : 0) : -1, same = fk.length > 1 && fk[0] === fk[1], beast = fk.length ? { k: fk[w], much: same ? 1 : 0, color: same ? r.of(fc) : fc[w], ...(same && fc[0] !== fc[1] && r.p(35) ? { with: fc[0] === (same ? fc[0] : 0) ? fc[1] : fc[0] } : {}) } : null;
  return { grow, gray, ears: ea.length && (ea.length > 1 || r.p(50)) ? ea[0] : null, dojutsu, beast };
}
/* What somebody looks like with it. human: the skin they would have otherwise. With one copy it lies between the two.
   look.folk says what is drawn, piece by piece (ui/figureFolk.js), and look.beast what it is */
const PIECES = {
  toad: [{ skin: "toad", eyes: "toad" }, { ears: "toad", skin: "toad", eyes: "toad" }], snake: [{ skin: "snake1", eyes: "snake" }, { ears: "snake", skin: "snake", eyes: "snake" }], cat: [{ eyes: "cat" }, { ears: "cat", tail: "cat", skin: "cat", eyes: "cat" }],
  owl: [{ brow: "owl1", eyes: "owl" }, { ears: "owl", brow: "owl", tail: "owl", skin: "owl", eyes: "owl" }], deer: [{ crest: "knobs", skin: "deer", eyes: "deer" }, { ears: "deer", crest: "deer", skin: "deer", eyes: "deer" }], newt: [{ skin: "newt1", eyes: "newt" }, { ears: "newt", skin: "newt", tail: "newt", eyes: "newt" }], shark: [{ eyes: "shark" }, { crest: "shark", skin: "shark", eyes: "shark" }],
};
const pickBy = (l, seed) => dice("beast:" + seed).of(l);
export function wearMore(look, m, human, seed) {
  const l = { ...look }; if (m.ears) l.ears = m.ears; const b = mendBeast(m.beast); if (!b) return l; const A = beastColor(b.k, b.color), B = m.beast.with ? beastColor(b.k, m.beast.with) : A, own = human || look.skin, r = dice("beast:" + (seed || own + look.hairC)), clear = b.much === 1, mix = (k) => (A[k] && B[k] && A !== B ? mixHex(A[k], B[k], 0.5) : A[k]);
  const full = A.skin ? mix("skin") : null, skin = full ? (clear ? full : mixHex(full, SKINS.includes(own) ? own : full, 0.34)) : own, e = r.of(A.eye), odd = b.k === "cat" && clear && (b.color === "white" ? true : r.p(45)) ? A.eye.find((q) => q !== e) || e : e;
  const o = { ...l, human: own, beast: { ...b, ...(m.beast.with ? { with: m.beast.with } : {}) }, skin, eyeL: e, eyeR: odd, folk: { ...PIECES[b.k][clear ? 1 : 0], c: A.c ? (b.k === "toad" ? mixHex(A.c, skin, 0.42) : A.c) : null, c2: A.c2 || null, belly: mix("belly") || null, ...(A.horn ? { horn: A.horn } : {}) } }; delete o.toad;
  if (A.hair && (clear || b.k === "cat")) { o.hairC = A.hair; o.born = A.hair; if (b.k === "cat") { o.hairM = clear ? r.of(["split", "streak", "tips", "split"]) : "streak"; o.hairC2 = r.p(60) ? A.c : A.c2; } }
  if (b.k === "toad" && clear) { o.nose = "flat"; o.mouth = "wide"; } if (b.k === "toad" || b.k === "snake" || b.k === "newt") o.mark = "none";
  if (b.k === "snake" && clear) { o.brow = "none"; o.nose = "none"; } if (b.k === "newt" && clear) { o.brow = "none"; o.nose = "none"; if (!["smile", "gentle", "wide", "slight"].includes(o.mouth)) o.mouth = r.of(["gentle", "wide", "smile"]); } if (b.k === "owl") o.brow = "none"; if (b.k === "cat" && clear && r.p(50)) o.mouth = "fang";
  /* since 24 (c.art 4) a Hoshigaki has a head of their own, ui/sharkHead.js: more of a shark on a man than on a woman. In older lives they stay as they were */
  if (b.k === "shark" && clear && m.art >= 4) { o.folk = { ears: "fin", fins: r.n(4), belly: o.folk.belly }; o.mark = "none"; o.beard = "none"; if (o.eyes === "little") o.eyes = r.of(["almond", "open", "calm", "elegant"]); if (["shark", "fang", "fangs", "teeth"].includes(o.mouth)) o.mouth = "flat"; if (o.brow === "none") o.brow = "thin"; return o; }
  if (b.k === "shark") { o.mouth = "shark"; if (clear) { o.mark = "gills"; o.eyes = "little"; o.brow = r.of(["none", "thin"]); } } return o;
}
/* without it again */
export const asHuman = (l) => { const o = { ...l, skin: l.human && SKINS.includes(l.human) ? l.human : SKINS.includes(l.skin) ? l.skin : SKINS[3] }; ["folk", "beast", "toad", "human"].forEach((k) => { delete o[k]; }); return o; };
void pickBy;
/* the two people somebody comes from, worked out backwards, as in core/genes.js */
export function parentsMore(g, seed) { return [0, 1].map((i) => { const r = dice("before more:" + i + seed), p = {}; KEYS.forEach((k) => { const mine = g[k][i], rest = ["bg", "gr", "dw"].includes(k) ? Math.max(0, Math.min(3, mine + r.n(3) - 1)) : r.p(55) ? mine : 0; p[k] = r.p(50) ? [mine, rest] : [rest, mine]; }); p.fc = p.fk.map((q, j) => (q ? p.fc[j] || p.fc.find(Boolean) || g.fc[i] || Object.keys(BEASTS[q].colors)[0] : 0)); return p; }); }
/* nothing from a file is trusted */
export function mendMore(x) { if (!x || typeof x !== "object") return null; const pair = (v, f) => [0, 1].map((i) => f(Array.isArray(v) ? v[i] : 0)), num = (n) => (Number.isInteger(n) && n >= 0 && n <= 3 ? n : 0); return { bg: pair(x.bg, num), gr: pair(x.gr || [1, 2], num), ea: pair(x.ea, (e) => (["large", "point"].includes(e) ? e : 0)), dj: pair(x.dj, (d) => (typeof d === "string" && /^[A-Za-z' -]{1,28}$/.test(d) ? d : 0)), dw: pair(x.dw, num), ...beastPair(x) }; }
const beastPair = (x) => { const fk = [0, 1].map((i) => { const k = Array.isArray(x.fk) ? x.fk[i] : 0; return isBeast(k) ? k : 0; }); return { fk, fc: fk.map((k, i) => (k ? mendBeast({ k, color: Array.isArray(x.fc) ? x.fc[i] : null }).color : 0)) }; };
