/* What people are made of. Everybody has two of everything, one from each parent, and hands on one of the two, by chance. So brothers and
   sisters differ, and something nobody in the house has can come back from a grandmother.

   c.genes, spouse.genes, kid.genes, parents.f.genes, sibling.genes. Every entry is [from one parent, from the other]:
     sk  skin       11 places, each 0 or 1, and they add up. People of the same tone have the same ones, so a family only ever varies
                    between the tones that are in it: two dark parents do not have a light child, and grandchildren of a light and a
                    dark grandparent can be anything from the one to the other
     od  odd skin   a color that is not a human one (the Hoshigaki), or 0. One copy is enough to show
     hm  hair       8 places that add up to how dark it is, in the same way
     hr  red        0 or 1. Red needs two copies. One copy only warms the color. Two parents without red hair can have a red-haired child
     ht  hair tone  a color that no human has (blue, pink, white from birth), or 0. One copy shows in light hair, and in about a third of people with dark hair
     im  eyes       4 places that add up to how dark they are      it  eye tone: as with hair, one copy hides behind dark eyes
     tx  curls      0 straight, 1 wavy, 2 curly, 3 tight. The middle of the two shows
     hg  height     4 places    bd  build  3 places
     sh  features   { eyes, brow, nose, head, mouth, mark }: two of each, and the stronger one usually shows
     kg  bloodline  its name or 0 (data/bloodlines.js)    na  the releases each parent was born with

   founder(look, seed, o)  genes for somebody whose parents nobody knows, that fit how they look
   cross(a, b, seed)       a child of the two        express(genes, seed)  what can be seen        parentsOf(genes, seed)  the two before
   Nothing here is allowed to import a system or the world: the pictures need it. Who is related to whom is in systems/kin.js */
import { EYES, HAIRS, SKINS, dice, mend, mixHex, partOf, randomLook } from "../data/looks.js";
import { NO_GEAR } from "../data/accessories.js";

const ones = (n) => Array(n).fill(1), W = { sk: ones(11), hm: ones(8), im: ones(4), hg: ones(4), bd: ones(3) }, SK = 11, LOW = 3; /* LOW: the lightest and the darkest skin people have still leave room, so that they too carry something else */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), far = (a, b) => { const x = rgb(a), y = rgb(b); return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]); };
const nearest = (h, l) => l.reduce((b, x, i) => { const d = far(h, x); return d < b[1] ? [i, d] : b; }, [0, 9999]), clamp = (n, a, b) => Math.max(a, Math.min(b, n)), one = (s, w) => [...s].reduce((a, x, i) => a + +x * w[i], 0), sum = (g, k) => one(g[k][0], W[k]) + one(g[k][1], W[k]);
/* hair by how dark it is, from 0 to 16, and the red that goes with it */
const DARKNESS = [["#efe3bd", 0], ["#e6cf8c", 2], ["#c79a4a", 4], ["#96602f", 7], ["#6d4327", 9], ["#4a3021", 11], ["#2d2320", 13], ["#17151c", 15]], REDS = [["#e6a45c", 0], ["#e08a35", 3], ["#b5402c", 8], ["#7d2430", 14], ["#5a1a22", 16]];
const along = (l, n) => { for (let i = 1; i < l.length; i++) if (n <= l[i][1]) return mixHex(l[i - 1][0], l[i][0], (n - l[i - 1][1]) / (l[i][1] - l[i - 1][1])); return l[l.length - 1][0]; };
const RED = ["#b5402c", "#7d2430", "#e08a35", "#a8643c"], IRIS = ["#7fa9d6", "#3b62b5", "#2f7f9c", "#2f7d5f", "#5f7f3a", "#a9772f", "#7a4f28", "#4b2f1f", "#2b2024"];
/* tight and loose hair: which cuts go with it */
const TIGHT = ["afro", "hightop", "locs", "rows", "twists"], CURLY = ["curls", "wild", "wind", "crown", "short", "under", "buzz"], WAVY = ["spiky", "wild", "flame", "tufts", "bolt", "peaks", "wind", "sweep", "choppy", "part"], SMOOTH = ["short", "bowl", "part", "curtain", "sweep", "slick", "widow", "veil", "hime", "pomp", "under", "choppy", "spiky"], CUTS = [SMOOTH, WAVY, CURLY, TIGHT.concat(["buzz", "curls", "crown"])];
export const cutsFor = (tx) => CUTS[clamp(Math.round(tx), 0, 3)];
const texOf = (l, r) => (TIGHT.includes(l.hairF) || ["puffs", "locs"].includes(l.hairB) ? 3 : l.hairF === "curls" || ["wave", "rings"].includes(l.hairB) ? 2 : ["spiky", "wild", "flame", "tufts", "bolt", "peaks"].includes(l.hairF) ? 1 : ["buzz", "bald", "mohawk"].includes(l.hairF) && SKINS.indexOf(l.skin) >= 7 ? 3 : r.p(70) ? 0 : 1);
/* Two strands that add up to n. The ones always come first, so that two people of the same kind have them in the same places. wide: by how
   much the two strands may differ, which is what makes brothers and sisters differ */
const spread = (n, k, r, wide) => { const len = W[k].length, d = Math.min(r.n((wide || 1) + 1), n >> 1, len - Math.ceil(n / 2)), a = Math.ceil(n / 2) + d, b = n - a, st = (x) => "1".repeat(x) + "0".repeat(len - x); return r.p(50) ? [st(a), st(b)] : [st(b), st(a)]; };
/* features: the higher the number, the more often it shows when somebody has two different ones */
const STRONG = { eyes: { narrow: 3, sharp: 3, almond: 3, fierce: 3, open: 2, droop: 2 }, brow: { thick: 4, angry: 3, plain: 2, split: 1, none: 0 }, nose: { strong: 4, line: 3, dot: 2, none: 1 }, head: { square: 3, sharp: 3, oval: 2, round: 2 }, mouth: { fang: 3, flat: 2 }, mark: { freckles: 3, mole: 2, fangs: 3, dots: 3, brow: 2 } }, BORN_MARKS = ["freckles", "mole", "fangs", "dots", "brow"];
/* what somebody does with their mouth is not in the family */
const PUT_ON = { stick: "flat", painted: "small", teeth: "flat" };
const FEATURES = ["eyes", "brow", "nose", "head", "mouth", "mark"], HEIGHTS = ["short", "mid", "tall"], BUILDS = ["slim", "mid", "broad", "big"];

export function founder(look, seed, o) {
  const x = o || {}, r = dice("genes:" + seed), l = mend(look), other = randomLook("other:" + seed, { clan: x.clan }); const [si, sd] = nearest(l.skin, SKINS), odd = sd > 60 && !SKINS.includes(l.skin), at = odd ? 2 + r.n(6) : si;
  const h = l.born || (l.hairM === "roots" ? l.hairC2 : l.hairC), natural = DARKNESS.map((q) => q[0]), [ni, nd] = nearest(h, natural), [, rd] = nearest(h, RED), red = rd < 40 && rd <= nd, tone = !red && nd > 46, dark = red ? clamp(Math.round((REDS.reduce((b, q) => (far(h, q[0]) < far(h, b[0]) ? q : b))[1])), 0, 16) : tone ? 2 + r.n(7) : clamp(DARKNESS[ni][1] + r.n(3) - 1, 0, 16);
  const [ei, ed] = nearest(l.eyeL, IRIS), et = ed > 60, two = (v) => [v, r.p(60) ? v : 0], shape = {}; FEATURES.forEach((k) => { const v = k === "mark" && !BORN_MARKS.includes(l.mark) ? "none" : k === "mouth" ? PUT_ON[l.mouth] || l.mouth : l[k], b = k === "mark" && !BORN_MARKS.includes(other.mark) ? "none" : other[k]; shape[k] = r.p(50) ? [v, r.p(45) ? v : b] : [r.p(45) ? v : b, v]; });
  const tx = x.tx !== undefined ? x.tx : texOf(l, r), pairs = [[[0, 0]], [[1, 1], [0, 2]], [[2, 2], [1, 3]], [[3, 3]]][tx], hide = (p, v) => (r.p(p) ? [0, v] : [0, 0]);
  const from = tone ? h : null, kg = x.kg ? (r.p(70) ? [x.kg, x.kg] : r.p(50) ? [x.kg, 0] : [0, x.kg]) : [0, 0];
  return { v: 1, sk: spread(Math.round(LOW + at * (2 * SK - 2 * LOW) / (SKINS.length - 1)), "sk", r, 2), od: odd ? two(l.skin) : [0, 0], hm: spread(dark, "hm", r), hr: red ? [1, 1] : hide(tone ? 5 : 9, 1), ht: from ? two(from) : hide(7, r.of(HAIRS.slice(11).filter((q) => !RED.includes(q)))), im: spread(et ? 1 + r.n(4) : ei, "im", r), it: et ? two(l.eyeL) : hide(6, r.of(EYES.slice(10, 13))),
    tx: r.of(pairs).slice(), hg: spread({ short: 1 + r.n(2), mid: 3 + r.n(3), tall: 6 + r.n(2) }[l.height] || 4, "hg", r), bd: spread({ slim: r.n(2), mid: 2 + r.n(2), broad: 4 + r.n(1), big: 5 + r.n(2) }[l.build] || 2, "bd", r), sh: shape, kg, na: [(x.na || []).slice(), []] };
}
/* one of the two, by chance, place by place */
const half = (p, r) => (typeof p[0] === "string" && typeof p[1] === "string" && /^[01]+$/.test(p[0]) && p[0].length === p[1].length && p[0].length > 1 ? [...p[0]].map((q, i) => (r.p(50) ? q : p[1][i])).join("") : r.p(50) ? p[0] : p[1]);
const PAIRS = ["sk", "od", "hm", "hr", "ht", "im", "it", "tx", "hg", "bd", "kg"];
export function cross(a, b, seed) {
  const r = dice("child:" + seed), g = { v: 1, sh: {} }; PAIRS.forEach((k) => { g[k] = [half(a[k], r), half(b[k], r)]; }); FEATURES.forEach((k) => { g.sh[k] = [r.p(50) ? a.sh[k][0] : a.sh[k][1], r.p(50) ? b.sh[k][0] : b.sh[k][1]]; });
  const both = (x) => [...new Set((x.na || [[], []]).flat())]; g.na = [both(a), both(b)]; return g;
}
export function express(g, seed) {
  const r = dice("shows:" + seed), si = clamp((sum(g, "sk") - LOW) * (SKINS.length - 1) / (2 * SK - 2 * LOW), 0, SKINS.length - 1), od = g.od.filter(Boolean); let skin = SKINS[Math.round(si)]; if (od.length) skin = od[r.n(od.length)];
  /* dark skin and dark hair and eyes go together more often than not, because partly the same genes make both */
  const with1 = r.p(78) ? Math.max(0, si - 5) : 0, ha = one(g.hm[0], W.hm), hb = one(g.hm[1], W.hm), q = r.f(), take = q < 0.17 ? r.f() * 0.2 : q < 0.6 ? 0.75 + r.f() * 0.2 : 0.35 + r.f() * 0.35, /* which of the two decides more: usually the darker one. It is never lighter or darker than the two of them */ dark = clamp(2 * (Math.min(ha, hb) + Math.abs(ha - hb) * take) + with1 * 0.7, 0, 16), red = g.hr[0] + g.hr[1]; let hair = red === 2 ? along(REDS, dark) : along(DARKNESS, dark); if (red === 1) hair = mixHex(hair, along(REDS, dark), 0.16);
  const ht = g.ht.filter(Boolean), tone = ht.length > 1 ? mixHex(ht[0], ht[1], ht[0] === ht[1] ? 0 : 0.5) : ht[0]; if (tone) hair = mixHex(hair, tone, ht.length > 1 ? 1 : red === 2 ? 0.07 : dark <= 4 ? 0.9 : r.p(30) ? 0.88 : dark <= 6 ? 0.55 : 0.07);
  const iris = clamp(sum(g, "im") + Math.round(with1 * 0.4), 0, 8), it = g.it.filter(Boolean), eye = it.length > 1 || (it.length && iris <= 3) ? it[r.n(it.length)] : IRIS[clamp(iris, 0, 8)], odd = r.p(it.length ? 5 : 1.2) ? IRIS[clamp(8 - iris, 0, 8)] : eye;
  const tx = clamp((g.tx[0] + g.tx[1]) / 2 + (r.p(50) ? 0.01 : -0.01), 0, 3), feat = {}; FEATURES.forEach((k) => { const [a, b] = g.sh[k], w = (v) => ((STRONG[k] || {})[v] === undefined ? 1.5 : STRONG[k][v]) + 0.5; feat[k] = a === b || r.f() * (w(a) + w(b)) < w(a) ? a : b; });
  const hg = sum(g, "hg"), bd = sum(g, "bd"); return { ...feat, skin, hairC: hair, born: hair, eyeL: eye, eyeR: odd, tx: Math.round(tx), height: HEIGHTS[hg <= 2 ? 0 : hg <= 5 ? 1 : 2], build: BUILDS[bd <= 1 ? 0 : bd <= 3 ? 1 : bd <= 4 ? 2 : 3] };
}
/* the two people somebody comes from, worked out backwards: each has the half that was handed on, and another one nobody knows */
export function parentsOf(g, seed) {
  return [0, 1].map((i) => { const r = dice("before:" + i + seed), p = { v: 1, sh: {} }; PAIRS.forEach((k) => { const mine = g[k][i], bits = typeof mine === "string" && /^[01]+$/.test(mine) && mine.length > 1; const rest = bits ? [...mine].map((q, z) => (r.p(65) ? q : g[k][1 - i][z])).join("") : k === "tx" ? clamp(mine + r.n(3) - 1, 0, 3) : r.p(45) ? mine : g[k][1 - i] && r.p(20) ? g[k][1 - i] : 0; p[k] = r.p(50) ? [mine, rest] : [rest, mine]; });
    const o = randomLook("before:" + i + seed, {}); FEATURES.forEach((k) => { const v = k === "mark" && !BORN_MARKS.includes(o.mark) ? "none" : o[k]; p.sh[k] = [g.sh[k][i], r.p(35) ? g.sh[k][i] : v]; }); p.na = [(g.na[i] || []).slice(), []]; return p; });
}
/* a whole person from genes: the body is theirs, the clothes and the way they cut their hair are their own taste. like: parents, whose
   haircut a child sometimes takes over, if the hair will do it */
export function lookFrom(g, name, o, like) {
  const e = express(g, name), r = dice("cut:" + name), own = randomLook("own:" + name, o || {}), cuts = cutsFor(e.tx), of = (like || []).map((l) => l && l.hairF).filter((h) => cuts.includes(h)), f = (o || {}).gender === "f", fair = cuts.filter((h) => !(f ? ["buzz", "hightop", "under"] : ["hime", "crown"]).includes(h));
  const hairF = of.length && r.p(45) ? r.of(of) : cuts.includes(own.hairF) ? own.hairF : r.of(fair.length ? fair : cuts), alone = ["bald", "buzz", "afro", "hightop", "mohawk", "thin"].includes(hairF), back = e.tx === 3 ? r.of(f ? ["puffs", "braids", "high", "locs", "braid"] : ["none", "none", "nape", "locs", "knot"]) : ["puffs", "locs"].includes(own.hairB) ? "nape" : own.hairB; const { tx, ...body } = e; void tx;
  if ((o || {}).gender === "m" && body.eyes === "lashes") body.eyes = "open"; /* a feature that is only ever drawn on women */
  return mend({ ...own, ...(["split", "tips", "roots"].includes(own.hairM) ? { hairM: "none" } : {}), ...NO_GEAR, ...body, mouth: r.p(60) ? body.mouth : own.mouth, hairF, hairB: alone ? "none" : back, markC: own.markC, scar: "none", beard: (o || {}).grown ? own.beard : "none", mask: "none" });
}
/* anybody and anybody, when only their looks are known */
export const childLook = (a, b, name, o) => lookFrom(cross(founder(a, "a:" + JSON.stringify([a.skin, a.hairC, a.hairF])), founder(b, "b:" + JSON.stringify([b.skin, b.hairC, b.hairF])), name), name, o, [a, b]);
export const known = (l) => FEATURES.every((k) => partOf(k, l[k]));
/* the plain word for a color of hair, for sentences */
export const hairWord = (h) => { const all = [["black", "#17151c"], ["dark brown", "#33261f"], ["brown", "#5e3b25"], ["light brown", "#96602f"], ["dark blond", "#c79a4a"], ["blond", "#e6cf8c"], ["white", "#ece8df"], ["silver", "#9aa0a8"], ["red", "#b5402c"], ["dark red", "#7d2430"], ["dark red", "#5a1a22"], ["ginger", "#e08a35"], ["copper", "#a8643c"], ["pink", "#d9789a"], ["purple", "#7a4d8f"], ["blue", "#3d4f94"], ["light blue", "#4f9ac2"], ["green", "#3f8a78"], ["green", "#5c7a3c"], ["gray", "#5d6470"]]; return all.reduce((b, x) => { const d = far(h, x[1]); return d < b[1] ? [x[0], d] : b; }, ["", 9999])[0]; };
export const isRed = (g) => g.hr[0] + g.hr[1] === 2;
