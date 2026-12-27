/* Who is made of whom. genes.js knows how two people become a third, and this knows which two: you, whoever you married, your children,
   your parents, your sibling, a niece. Everything is written down once, when somebody is born or first needed (settleGenes), so that a
   child keeps the same face, the same releases and the same bloodline, whomever you marry later.
     kid.genes, kid.look, kid.kg (the bloodline that shows, or null), kid.carries (one that does not)
   The pictures read this too, so nothing here may import a system or the world */
import { F_NAMES, M_NAMES } from "../data/names.js";
import { childBefore20, dice, lookFor, mend, personLook, spouseLook } from "../data/looks.js";
import { CLANS } from "../data/villages.js";
import { shows } from "../data/bloodlines.js";
import { cross, express, founder as founder0, hairWord, isRed, lookFrom as from0, parentsOf as before0 } from "./genes.js";
import { crossMore, expressMore, founderMore, parentsMore, wearMore } from "./genesMore.js";
import { drawn } from "../data/forms.js";

/* beards, ears, Toad people and the eyes of a clan somebody has founded lie beside the old genes as g.x (genesMore.js) */
const founder = (l, seed, o) => { const g = founder0(l, seed, o); g.x = founderMore(l, seed, { land: (o || {}).land, dojutsu: (o || {}).eyes || 0, toad: l.toad ? l.toad.color : 0, much: l.toad ? l.toad.much : 0 }); return g; };
export const moreOf = (g, seed) => g.x || (g.x = founderMore({}, "late:" + seed, {}));
const pair = (a, b, seed, trained) => { const g = cross(a, b, seed); g.x = crossMore(moreOf(a, seed + "a"), moreOf(b, seed + "b"), seed, trained); return g; };
const parentsOf = (g, seed) => { const l = before0(g, seed), x = parentsMore(moreOf(g, seed), seed); return l.map((p, i) => ({ ...p, x: x[i] })); };
/* somebody from genes, in the style of this life. A beard comes from the genes as well */
const lookFrom = (c, g, name, o, like) => { const l = from0(g, name, o, like); if (!c || !(c.art >= 2)) return l; const m = expressMore(moreOf(g, name), name), age = (o || {}).years || 30, base = wearMore(l, m, l.skin); return drawn(base, { gender: (o || {}).gender === "f" ? "f" : "m", name, age, land: (c.cult || {}).vid, grow: m.grow, gray: m.gray, tx: express(g, name).tx }); };
const ownEyes = (c) => (c.myClan && c.myClan.kg && c.myClan.kg.kind === "dojutsu" ? c.myClan.kg.name : 0), landOf = (c) => (c.cult || {}).vid;
export const clanBlood = (n) => (CLANS.find((x) => x.n === n) || {}).kg || null;
const F = (n) => String(n || "").split(" ")[0], tag = (c) => c.name + (c.birthYear || 0);
export const selfGenes = (c) => c.genes || founder(lookFor(c), "me:" + tag(c), { clan: c.clan, kg: c.kg || null, na: c.inborn || [], land: landOf(c), eyes: ownEyes(c) });
/* somebody from a clan with a bloodline usually has it. Wood Release is the exception, as always */
const strangerBlood = (name, clan) => { const kg = clanBlood(clan); return kg && dice("blood:" + name).p(kg === "Wood Release" ? 4 : 78) ? kg : null; };
export const spouseGenes = (c) => { const s = c.spouse; return s ? s.genes || founder(spouseLook(c), "sp:" + s.name, { clan: s.clan, kg: s.kg !== undefined ? s.kg : strangerBlood(s.name, s.clan), na: s.nats || [] }) : null; };
const other = (k) => founder(personLook("the other parent of " + k.name), "other:" + k.name);
/* your own parents, and whoever else came from them. [your mother, your father] */
export const beforeYou = (c) => { const P = c.parents || {}, [m, f] = parentsOf(selfGenes(c), tag(c)); return [(P.m || {}).genes || m, (P.f || {}).genes || f]; };
export const siblingGenes = (c) => (c.sibling || {}).genes || pair(...beforeYou(c), "sib:" + ((c.sibling || {}).name || "nobody") + tag(c));
export function kidGenes(c, k) {
  if (k.genes) return k.genes; if (k.look) return founder(k.look, "kid:" + k.name, { clan: c.clan }); const me = k.relative ? siblingGenes(c) : selfGenes(c), it = k.relative ? other(k) : spouseGenes(c) || other(k), mother = k.relative ? (c.sibling || {}).g !== "m" : c.gender === "f";
  return pair(mother ? me : it, mother ? it : me, k.name + (c.birthYear || 0) + (k.relative ? "" : (c.spouse || {}).name || ""));
}
export function kidLook(c, k) { if (k.look) return mend(k.look); return lookFrom(c, kidGenes(c, k), k.name, { gender: k.gender }, k.relative ? [] : [lookFor(c), spouseLook(c)]); }
/* what an heir keeps when they become you */
export const heirLook = (c, k, name, gender) => (k && k.look ? mend(k.look) : kidLook(c, k ? { ...k, name } : { name, gender }));
/* The brothers and sisters of whoever you play on as: the other children of the life before, as they are. The one closest in age is
   c.sibling, whom the rest of the game knows, and the others are in c.sibs. by: the year they were born, because they grow older too */
export function broodOf(old, kid, nc) {
  const l = (old.kids || []).filter((k) => k !== kid && !k.relative && k.name && k.name !== kid.name).map((k) => ({ name: k.name, g: k.gender, gender: k.gender, by: old.year - (k.age || 0), alive: k.alive !== false && !k.dead, genes: k.genes || kidGenes(old, k), look: kidLook(old, k), clan: nc.clan, rel: k.bond })).sort((a, b) => Number(b.alive) - Number(a.alive) || Math.abs(a.by - nc.birthYear) - Math.abs(b.by - nc.birthYear));
  nc.sibling = l[0] ? { ...l[0], twin: l[0].by === nc.birthYear } : null; nc.sibs = l.slice(1);
}
export const sibAge = (c, s) => (s.by ? c.year - s.by : s.age);
/* a parent or a sibling, drawn as somebody who is related to you */
export function relativeLook(c, p) {
  if (p.look) return mend(p.look); const P = c.parents || {}, is = (q) => !!q && (p === q || p.name === q.name); if (is(P.m) || is(P.f)) return lookFrom(c, beforeYou(c)[is(P.m) ? 0 : 1], p.name, { gender: is(P.m) ? "f" : "m", clan: c.clan, grown: 1 }); if (is(c.sibling)) return lookFrom(c, siblingGenes(c), p.name, { gender: p.g || p.gender, clan: c.clan, grown: (c.age || 0) > 17 }); return null;
}
/* the bloodline a child has. In the clan's own line it is as it always was: everybody has it, and Wood Release about every second one.
   Anything that comes in from the other side can show when the clan's own does not, and is carried when it does */
function bloodline(c, k) {
  if (k.kg !== undefined || k.relative || c.myClan || c.clan === "Otsutsuki") return; const r = dice("kg:" + k.name + (c.birthYear || 0)), line = clanBlood(c.clan), side = c.gender === "f" ? 0 : 1, g = k.genes;
  const own = line ? (line === "Wood Release" ? r.p(c.kg === line ? 84 : 60) : true) && line : c.kg && r.p(60) ? c.kg : null; if (own) g.kg[side] = own; const s = shows([own || (line === g.kg[side] ? 0 : g.kg[side]) || 0, g.kg[1 - side] || 0], own, () => r.f()); k.kg = s.kg || null; k.carries = [s.carried, s.more, !own && line ? line : null].filter((x) => x && x !== k.kg)[0] || null;
}
/* old: a save from before 20. Its children keep the faces they had */
export function settleGenes(c, old) {
  if (!c || !c.name) return; c.genes = selfGenes(c); if (c.spouse) { const s = c.spouse; s.genes = spouseGenes(c); if (!s.look) s.look = spouseLook(c); if (s.kg === undefined) s.kg = s.genes.kg.find(Boolean) || null; c.mate0 = { name: s.name, gender: s.gender || (c.gender === "f" ? "m" : "f"), clan: s.clan, look: s.look, genes: s.genes, alive: true }; /* still in the family tree when they are gone */ }
  const P = c.parents || {}; if (P.m && P.f) { const l = [relativeLook(c, P.m), relativeLook(c, P.f)], g = beforeYou(c); [P.m, P.f].forEach((p, i) => { p.genes = g[i]; p.look = p.look || l[i]; }); } if (c.sibling && c.sibling.name && !c.sibling.genes) { const s = c.sibling, l = relativeLook(c, s); s.genes = siblingGenes(c); s.look = s.look || l; }
  (c.kids || []).forEach((k) => { if (k.genes || !k.name) return; if (old && !k.look) k.look = childBefore20(c, k); const l = kidLook(c, k), g = kidGenes(c, k); k.genes = g; k.look = l; bloodline(c, k); if (!k.relative && k.nats === undefined && c.spouse && c.spouse.nats) k.genes.na = c.gender === "f" ? [(c.inborn || []).slice(), c.spouse.nats.slice()] : [c.spouse.nats.slice(), (c.inborn || []).slice()]; });
}
/* the eyes that come with a bloodline, before they have opened */
export const eyeOf = (kg) => (kg === "Sharingan" ? { t: "Sharingan", lv: 0, mangekyo: false, eternal: false, rinnegan: false, blind: 0 } : kg === "Byakugan" ? { t: "Byakugan", lv: 1, mangekyo: false, eternal: false, tenseigan: false, blind: 0 } : null);
/* one or two sentences about whom a child takes after. Only what can be seen, and only what is worth saying */
export function likeness(c, k) {
  if (k.relative || !c.genes) return ""; const l = kidLook(c, k), me = lookFor(c), sp = spouseLook(c), g = kidGenes(c, k), hk = hairWord(l.born || l.hairC), hm = hairWord(me.born || me.hairC), hs = sp && hairWord(sp.born || sp.hairC), S = c.spouse && F(c.spouse.name), o = [], par = c.parents || {}, gran = [par.m, par.f].find((p) => p && p.look && hairWord(p.look.born || p.look.hairC) === hk);
  if (hk === hm && hk !== hs) o.push(up(hk) + " hair, like yours"); else if (hs && hk === hs && hk !== hm) o.push(up(hk) + " hair, like " + S + "'s"); else if (hs && hk !== hm && hk !== hs) o.push(up(hk) + " hair" + (gran ? ", like your own " + (gran === par.m ? "mother" : "father") + "'s" : isRed(g) ? ". Neither of you has it, so both of you carry it" : ", which neither of you has"));
  const yours = ["eyes", "head", "nose"].filter((q) => l[q] === me[q] && sp && l[q] !== sp[q]), theirs = ["eyes", "head", "nose"].filter((q) => sp && l[q] === sp[q] && l[q] !== me[q]), W = { nose: "nose", eyes: "eyes", head: "shape of face" }; const f = [yours.length ? (yours[0] === "head" ? "the shape of your face" : "your " + W[yours[0]]) : null, theirs.length ? (theirs[0] === "head" ? "the shape of " + S + "'s face" : S + "'s " + W[theirs[0]]) : null].filter(Boolean); if (f.length) o.push(up(f.join(" and "))); return o.length ? o.join(". ") + "." : "";
}
const up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/* the bloodline in a child, once it can be told: at eight, with the chakra paper */
export function bloodLine(c, k) { if (k.relative || (k.age || 0) < 8 || (!k.kg && !k.carries)) return ""; const S = c.spouse ? F(c.spouse.name) : "the other side", own = clanBlood(c.clan) || c.kg, from = (x) => (x === own ? "" : ", from " + S + "'s side"); return (k.kg ? "Has " + k.kg + from(k.kg) + "." : "") + (k.carries ? (k.kg ? " " : "") + "Carries " + k.carries + from(k.carries) + ". It does not show, and can be handed on." : ""); }

/* ---------- the wider family ----------
   Grandparents, aunts and uncles, cousins, and the family of whoever you married. Worked out from the same genes, so that they look like
   relatives, and always the same for the same person. They can only be looked at for now: nothing in the game happens to them.
   { name, g, age, dead, rel, gen: -2 grandparents, -1 aunts and uncles, 0 cousins, "law", look } */
export function wider(c) {
  if (!c || !c.name) return []; const r = dice("folk:" + tag(c) + (c.parents && c.parents.f ? c.parents.f.name : "")), out = [], used = [c.name, (c.spouse || {}).name, (c.sibling || {}).name, ((c.parents || {}).m || {}).name, ((c.parents || {}).f || {}).name].concat((c.sibs || []).map((k) => k.name), (c.kids || []).map((k) => k.name)).map(F); const Y = c.age || 0;
  const first = (g) => { const l = (g === "f" ? F_NAMES : M_NAMES).filter((n) => !used.includes(n)), n = r.of(l.length ? l : g === "f" ? F_NAMES : M_NAMES); used.push(n); return n; }, last = (n) => String(n || "").split(" ").slice(1).join(" ") || c.clan;
  const put = (gen, rel, g, sur, age, genes, clan, was) => { const name = was || first(g) + " " + sur, dead = age > 96 || (age > 62 && r.p((age - 60) * 2.6)); out.push({ name, g, gender: g, age, dead, alive: !dead, rel, gen, look: lookFrom(c, genes, name, { gender: g, clan, grown: 1 }) }); return genes; };
  const known = c.elderKin || {}; beforeYou(c).forEach((pg, i) => { const p = (c.parents || {})[i ? "f" : "m"] || {}, sur = last(p.name), G2 = known[i ? "f" : "m"] || parentsOf(pg, "g" + i + tag(c)), side = i ? "father" : "mother"; put(-2, "Your " + side + "'s mother", "f", sur, Y + 50 + r.n(8), G2[0], c.clan); put(-2, "Your " + side + "'s father", "m", sur, Y + 52 + r.n(8), G2[1], c.clan);
    for (let k = 0, n = r.of([0, 1, 1, 2]); k < n; k++) { const g = r.p(50) ? "f" : "m", age = Y + 20 + r.n(14), ug = pair(G2[0], G2[1], "aunt" + i + k + tag(c)); put(-1, g === "f" ? "Your aunt" : "Your uncle", g, sur, age, ug, c.clan); for (let q = 0, m = r.of([0, 1, 1, 2]); q < m; q++) { const cg = r.p(50) ? "f" : "m", ca = age - 22 - r.n(12); if (ca >= 0) put(0, "Your cousin", cg, sur, ca, pair(ug, founder(personLook("in" + i + k + tag(c)), "in" + i + k), "cousin" + i + k + q + tag(c)), c.clan); } } });
  const s = c.spouse; if (s) { const g = spouseGenes(c), [m, f] = parentsOf(g, "law" + s.name), a = s.age || Y, sur = last(s.name); put("law", F(s.name) + "'s mother", "f", sur, a + 24 + r.n(9), m, s.clan); put("law", F(s.name) + "'s father", "m", sur, a + 25 + r.n(10), f, s.clan); if (r.p(55)) { const q = r.p(50) ? "f" : "m"; put("law", F(s.name) + "'s " + (q === "f" ? "sister" : "brother"), q, sur, Math.max(1, a - 6 + r.n(12)), pair(m, f, "bro" + s.name), s.clan); } }
  let side = "", aunt = null; out.forEach((w) => { const m = /^Your (mother|father)'s/.exec(w.rel); if (m) side = m[1]; if (w.gen !== "law") w.side = side; if (w.gen === -1) aunt = w.name; if (w.gen === 0) w.par = aunt; }); /* so that the page of a person can say who belongs to whom */
  return out;
}
