/* The releases somebody is born with. It is settled at birth and it runs in families: most people have one or two of the five, the ones
   who get talked about have three or four, and all five happens perhaps once in two hundred and fifty births. Everybody has Yin and
   Yang, because chakra is made of the two, and in most people one half is a little stronger.
     c.inborn    what they were born with, the strongest first. Nobody knows before the chakra paper, at eight
     c.yy        "yin", "yang" or "even"
     c.lateNats  what they learned afterward, by years of work. It is never quite as strong, and children do not get it
     c.natures   everything they can use, combined releases included. The rest of the game reads only this one
   Numbers: node tools/births.mjs */
import { sureOf } from "./clanRel.js";
import { JOINED, MADE_OF, NATURES, NATURE_OF, partsOf, releaseOf } from "../data/natures.js";
import { powOf } from "./relblood.js";
import { VILLAGES } from "../data/villages.js";

export const basic = (l) => [...new Set((l || []).filter((n) => NATURES.includes(n)))];
const and = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
/* of a hundred ordinary people, how many are born with one, two, three, four and five */
export const COUNT = [54, 37, 7, 1.6, 0.4];
export const YIN = ["Nara", "Yamanaka", "Uchiha"], YANG = ["Akimichi", "Senju", "Uzumaki", "Kaguya", "Inuzuka"];
/* the same dice for the same name, so that a child does not change every time somebody looks */
export function seeded(text) { let h = 2166136261; for (const x of String(text)) { h ^= x.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const wpick = (l, r) => { let x = r() * l.reduce((a, [, w]) => a + w, 0); for (const [v, w] of l) { x -= w; if (x < 0) return v; } return l[l.length - 1][0]; };

/* fate: 0 to 100, 50 is ordinary. least: what a blood that joins releases needs. parents: how many the better parent has */
export function howMany(r, o = {}) {
  const s = Math.max(-1, Math.min(1, ((o.fate === undefined ? 50 : o.fate) - 50) / 50)), up = Math.exp(1.9 * s); let n = wpick(COUNT.map((w, i) => [i + 1, i < 1 ? w : i < 2 ? w * (1 + 0.4 * s) : w * up]), r);
  if ((o.parents || 0) >= 3 && n < o.parents && r() < 0.3) n += 1; return Math.max(o.least || 1, Math.min(5, n));
}
/* what a clan passes on. A bloodline that joins two releases comes with both of them */
export const bloodParts = (kg) => (MADE_OF[kg] ? basic(partsOf(kg)) : []);
const ownBlood = (c) => { const kg = (c.myClan || {}).kg; return kg && c.kg === kg.name ? kg : null; };
/* the special release that a clan of your own passes on: one that somebody gave to the blood (kg.rel), or the one that its releases have joined into */
export const joins = (kg) => (kg ? (!kg.v && kg.kind === "release" && (kg.stage || 0) >= 1 && (kg.nats || []).length > partsOf(kg.rel).length && releaseOf(kg.nats)) || (JOINED.includes(kg.rel) ? kg.rel : null) : null);
/* the special releases that somebody has and could pass on to a clan */
export const canPass = (c) => (c.natures || []).filter((n) => JOINED.includes(n));

const weigh = (who) => { const v = VILLAGES.find((x) => x.id === who.village) || {}, clan = NATURE_OF[who.clan] || [], half = NATURE_OF[who.half] || [], parents = who.family ? basic(who.family) : []; return (x) => 1 + (x === v.bias ? 2 : 0) + (clan[0] === x ? 9 : clan.includes(x) ? 5 : 0) + (half.includes(x) ? 3 : 0) + (parents[0] === x ? 6 : parents.includes(x) ? 4 : 0); };
/* who: { clan, half, village, kg, own: the blood of a clan of your own, family: what the parents were born with }, want: what was
   chosen on the creation screen { picks: in order, the strongest first, only: nothing but the first, lean } */
export function bornWith(who, want, r = Math.random) {
  const w = want || {}, own = who.own && basic(who.own.nats).length ? basic(who.own.nats) : null, must = own ? own.filter((n, i) => i === 0 || (!who.own.hold && joins(who.own)) || r() * 100 < sureOf(who.own, n)) : bloodParts(who.kg);
  const picks = basic(w.picks), parents = who.family ? basic(who.family) : [], fixed = [...new Set(picks.concat(must))]; const n = who.one || (w.only && picks.length < 2) ? Math.max(1, must.length) : picks.length > 1 || (must.length && fixed.length > must.length) ? fixed.length : howMany(r, { fate: who.fate, least: must.length || 1, parents: parents.length }); const weight = weigh(who);
  const out = []; const take = (l) => { const k = l.filter((x) => !out.includes(x)); if (k.length) out.push(wpick(k.map((x) => [x, weight(x)]), r)); };
  picks.slice(0, who.one ? 1 : 5).forEach((x) => { if (out.length < n) out.push(x); });
  while (must.some((x) => !out.includes(x)) && out.length < 5) take(must); while (out.length < n) take(NATURES);
  const q = r(), lean = w.lean || (YIN.includes(who.clan) ? (q < 0.7 ? "yin" : q < 0.9 ? "even" : "yang") : YANG.includes(who.clan) ? (q < 0.7 ? "yang" : q < 0.9 ? "even" : "yin") : q < 0.25 ? "yin" : q < 0.5 ? "yang" : "even");
  return { nats: out, lean };
}
const one = (c) => (c.traits || []).some((t) => t.id === "pure");
/* settle it for the person who is being played. Anything already settled stays */
export function settleBirth(c, want, r) {
  if (c.inborn && c.inborn.length) return c.inborn; const have = basic((c.natures || []).filter((n) => !(c.lateNats || []).includes(n)));
  const b = bornWith({ clan: c.clan, half: (c.kin || {}).half, village: c.village, kg: c.kg, own: ownBlood(c), fate: c.destiny, one: one(c) }, want, r); c.inborn = have.length ? have : b.nats; if (!c.yy) c.yy = have.length && !want ? "even" : b.lean; return c.inborn;
}
/* somebody else: a wife, a teammate. The same person always has the same ones */
export const spouseNats = (s, vid) => (!s ? [] : s.nats || bornWith({ clan: s.clan || String(s.name).split(" ").slice(1).pop(), village: s.vid || vid }, null, seeded("born" + s.name)).nats);
/* a child of yours: what you were born with, what the other parent was born with, and the clan */
/* whoever has a release made of two others was born with both of them */
const withParts = (k, b) => { const need = k.kg && MADE_OF[k.kg] ? partsOf(k.kg) : []; if (!need.length || need.every((n) => b.nats.includes(n))) return b; return { ...b, nats: need.concat(b.nats.filter((n) => !need.includes(n))).slice(0, Math.max(need.length, b.nats.length)) }; };
export function kidBirth(c, k) { return withParts(k, birthOf(c, k)); }
function birthOf(c, k) {
  if (k.nats) return { nats: k.nats, lean: k.yy || "even" }; const own = k.relative ? null : ownBlood(c), sp = k.relative ? null : c.spouse;
  return bornWith({ clan: c.clan, half: sp && sp.clan !== c.clan ? sp.clan : null, village: c.village, kg: null, own, family: k.relative ? null : settleBirth(c).concat(spouseNats(sp, c.village)), fate: 55, one: (k.traits || (k.gift || {}).traits || []).some((t) => (t.id || t) === "pure") }, null, seeded("kid" + k.name + (c.birthYear || 0)));
}
/* the day of the chakra paper: what was there all the time can be used from now on */
export function showBirth(c) {
  settleBirth(c); const got = []; const add = (n) => { if (n && !c.natures.includes(n)) { c.natures.push(n); got.push(n); } }; c.natures = c.natures || []; c.inborn.forEach(add);
  if (MADE_OF[c.kg] && !(c.myClan && c.kg === c.myClan.kg.name)) add(c.kg); const own = ownBlood(c); if (own) { if (JOINED.includes(own.rel)) { partsOf(own.rel).forEach((n) => { if (!c.inborn.includes(n)) c.inborn.push(n); add(n); }); add(own.rel); } add(joins(own)); } Object.keys(c.blood || {}).forEach((n) => { partsOf(n).forEach((x) => { if (!c.inborn.includes(x)) c.inborn.push(x); add(x); }); add(n); }); return got;
}
const DOES = { Fire: "burned", Wind: "split in two", Lightning: "crumpled", Earth: "crumbled to dust", Water: "went wet" };
const PART = { Fire: "burned at one corner", Wind: "split down the middle", Lightning: "crumpled", Earth: "crumbled at the top", Water: "went wet at the bottom" };
/* what the paper did, and what it means */
export function paperLine(c) {
  const l = c.inborn || [], n = l.length, blood = (c.natures || []).find((x) => MADE_OF[x] && !NATURES.includes(x)); if (!n) return "";
  const did = "The slip of chakra paper in your hand " + (n === 1 ? DOES[l[0]] : n === 5 ? "burned, split, crumpled, crumbled and went wet, all at the same time" : and(l.map((x) => PART[x]))) + ".";
  return did + " You were born with " + and(l) + " Release" + (blood ? ", and with the blood that joins them into " + blood : "") + "." + (n === 3 ? " Three is rare. The teacher wrote it down and showed it to somebody." : n === 4 ? " Hardly anybody has four. By the evening the Kage's office had asked for your name." : n === 5 ? " All five. There is a short list of people who were born like that, and children learn it at school." : "");
}
/* ---------- learning one you were not born with ----------
   Slow, and it does not always take. A Jonin can usually do one, and the best of them two or three. Nobody can do it who has only ever
   had one release that suits them (the trait), and some eyes and the Rinnegan do not care about any of this */
export function lateCap(c, extra) {
  if (one(c)) return 0; if (c.polymath || c.copyNin) return 5; const s = c.stats; let n = 0; if (c.rank >= 4 || s.nin >= 45) n = 1; if (c.rank >= 6 || (c.eye && c.eye.t === "Sharingan" && (c.eye.lv || 0) >= 3) || (s.nin >= 60 && s.cha >= 60)) n = 2; if (s.nin >= 75 && s.cha >= 75 && s.con >= 75) n = 3; return n ? n + (extra || 0) : 0;
}
export function lateOdds(c, extra) { const s = c.stats, had = (c.lateNats || []).length, all = basic(c.natures).length; return Math.round(Math.max(5, Math.min(85, 16 + s.nin * 0.3 + s.cha * 0.2 + s.int * 0.12 - had * 22 - Math.max(0, all - 1) * 12 + (c.polymath || c.copyNin ? 20 : 0) + (extra ? 15 : 0) + (c.natureTries || 0) * 5))); }
/* how strong a technique of this release is in these hands */
export const LATE = 0.92, ONLY = 0.07; /* somebody who has only one release practices nothing else */
export function handOf(c, fx) { const l = basic(c.natures); return { main: (c.inborn || l)[0] || null, only: l.length === 1 ? ONLY : 0, late: c.lateNats || [], deep: powOf(c), pure: (fx.pure || 0) / 100, dull: (fx.dull || 0) / 100 }; }
export function inHand(h, nature) { if (!h || !nature) return 1; const p = partsOf(nature); return (p.some((x) => h.late.includes(x)) ? LATE : 1) * ((h.deep || {})[nature] || 1) * (nature === h.main ? 1 + (h.pure || 0) + (h.only || 0) : 1) * (1 - h.dull); }
export const LEAN = { yin: ["Yin", "Yours leans toward Yin, the half that comes from the mind. Illusions come easier to you, and your body has a little less to give.", { gen: 5, int: 3, str: -4, cha: -4 }], yang: ["Yang", "Yours leans toward Yang, the half that comes from the body. You have more chakra and more strength, and illusions are harder for you.", { cha: 5, str: 3, gen: -4, int: -4 }], even: ["Even", "Yours are about even, as in half of all people.", null] };
export const leanFx = (c) => { const l = LEAN[(c || {}).yy]; return l && l[2] ? { pot: l[2] } : null; };
/* ---- for the creation screen ---- */
export const usual = (clan) => NATURE_OF[clan] || [];
export const REL_COST = [0, -1, 1, 4, 8, 12];
export const lockedOf = (cl) => bloodParts((cl || {}).kg);
/* what the choice comes to: the releases, and how many of them are decided */
export const chosen = (rel, cl) => [...new Set(basic((rel || {}).picks).concat((rel || {}).picks && rel.picks.length ? lockedOf(cl) : []))];
export function relCost(rel, cl) { const l = chosen(rel, cl), must = lockedOf(cl).length; if (must) return l.length > must ? REL_COST[l.length] - REL_COST[must] : 0; return l.length > 1 ? REL_COST[l.length] : l.length && rel.only ? REL_COST[1] : 0; }
/* the real odds, in a hundred, when it is left to chance: which one is the strongest, and how many there are. Nobody knows their own
   Destiny, so it is the middle of everybody's */
export function firstOdds(clan, village) { const must = lockedOf(clan), w = weigh({ clan: (clan || {}).n, village }), l = must.length ? must : NATURES, all = l.reduce((a, x) => a + w(x), 0); return l.map((x) => [x, Math.round(w(x) / all * 100)]).sort((a, b) => b[1] - a[1]); }
export function countOdds(least = 1) { const t = [0, 0, 0, 0, 0]; for (let f = 1; f <= 100; f++) { const s = (f - 50) / 50, up = Math.exp(1.9 * s), w = COUNT.map((x, i) => (i < 1 ? x : i < 2 ? x * (1 + 0.4 * s) : x * up)), all = w.reduce((a, x) => a + x, 0); w.forEach((x, i) => { t[Math.max(i, least - 1)] += x / all; }); } return t.map((x) => Math.round(x)); }
