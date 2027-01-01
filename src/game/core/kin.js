/* Who is made of whom. genes.js knows how two people become a third, and this knows which two: you, whoever you married, your children,
   your parents, your sibling, a niece. Everything is written down once, when somebody is born or first needed (settleGenes), so that a
   child keeps the same face, the same releases and the same bloodline, whomever you marry later.
     kid.genes, kid.look, kid.kg (the bloodline that shows, or null), kid.carries (one that does not)
   The pictures read this too, so nothing here may import a system or the world */
import { YOURS } from "../data/callings.js";
import { F_FIRST, M_FIRST } from "../data/names.js";
import { atBirth, beastOfLook } from "../data/beasts.js";
import { childBefore20, dice, lookFor, mend, personLook, spouseLook } from "../data/looks.js";
import { CLANS } from "../data/villages.js";
import { shows } from "../data/bloodlines.js";
import { kidBirth, spouseNats } from "./affinity.js";
import { DEPTHS, OLD, clanDepth, couldHave, relOfChild } from "./relblood.js";
import { cross, express, founder as founder0, hairWord, isRed, lookFrom as from0, parentsOf as before0 } from "./genes.js";
import { crossMore, expressMore, founderMore, parentsMore, wearMore } from "./genesMore.js";
import { drawn } from "../data/forms.js";
import { inRobes } from "../data/kaguya.js";
import { firstName } from "./text.js";

/* beards, ears, the blood of an animal and the eyes of a clan somebody has founded lie beside the old genes as g.x (genesMore.js) */
const founder = (l, seed, o) => { const g = founder0(l, seed, o); g.x = founderMore(l, seed, { land: (o || {}).land, dojutsu: (o || {}).eyes || 0 }); return g; };
export const moreOf = (g, seed) => g.x || (g.x = founderMore({}, "late:" + seed, {}));
const pair = (a, b, seed, trained) => { const g = cross(a, b, seed); g.x = crossMore(moreOf(a, seed + "a"), moreOf(b, seed + "b"), seed, trained); return g; };
const parentsOf = (g, seed) => { const l = before0(g, seed), x = parentsMore(moreOf(g, seed), seed); return l.map((p, i) => ({ ...p, x: x[i] })); };
/* somebody from genes, in the style of this life. A beard comes from the genes as well */
const lookFrom = (c, g, name, o, like) => { const l = from0(g, name, o, like); if (!c || !(c.art >= 2)) return l; const m = expressMore(moreOf(g, name), name), age = (o || {}).years || 30, base = inRobes(wearMore(l, { ...m, art: c.art }, l.skin, name), (o || {}).robes || (o || {}).clan, c.art, name, (o || {}).gender !== "f", !!(o || {}).grown && !(o || {}).robes); return drawn(base, { gender: (o || {}).gender === "f" ? "f" : "m", name, age, land: (c.cult || {}).vid, art: c.art, grow: m.grow, gray: m.gray, tx: express(g, name).tx }); };
const ownEyes = (c) => (c.myClan && c.myClan.kg && c.myClan.kg.kind === "dojutsu" ? c.myClan.kg.name : 0), landOf = (c) => (c.cult || {}).vid;
export const clanBlood = (n) => (CLANS.find((x) => x.n === n) || {}).kg || null;
const F = (n) => firstName(n || ""), tag = (c) => c.name + (c.birthYear || 0);
export const selfGenes = (c) => c.genes || founder(lookFor(c), "me:" + tag(c), { clan: c.clan, kg: c.kg || null, na: c.inborn || [], land: landOf(c), eyes: ownEyes(c) });
/* somebody from a clan with a bloodline usually has it. Wood Release is the exception, as always */
const strangerBlood = (name, clan) => { const kg = clanBlood(clan); return kg && dice("blood:" + name).p(kg === "Wood Release" ? 4 : 78) ? kg : null; };
export const spouseGenes = (c) => { const s = c.spouse; return s ? s.genes || founder(spouseLook(c), "sp:" + s.name, { clan: s.clan, kg: s.kg !== undefined ? s.kg : strangerBlood(s.name, s.clan), na: s.nats || [] }) : null; };
const other = (k) => founder(personLook("the other parent of " + k.name), "other:" + k.name);
/* your own parents, and whoever else came from them. [your mother, your father] */
export const beforeYou = (c) => { const P = c.parents || {}, [m, f] = parentsOf(selfGenes(c), tag(c)); return [(P.m || {}).genes || m, (P.f || {}).genes || f]; };
/* s: which of them. Without it, the one in c.sibling */
export const siblingGenes = (c, s) => { const q = s || c.sibling || {}; return q.genes || pair(...beforeYou(c), "sib:" + (q.name || "nobody") + tag(c)); };
export function kidGenes(c, k) {
  if (k.genes) return k.genes; if (k.look) return founder(k.look, "kid:" + k.name, { clan: c.clan }); const me = k.relative ? siblingGenes(c) : selfGenes(c), it = k.relative ? other(k) : spouseGenes(c) || other(k), mother = k.relative ? (c.sibling || {}).g !== "m" : c.gender === "f";
  return pair(mother ? me : it, mother ? it : me, k.name + (c.birthYear || 0) + (k.relative ? "" : (c.spouse || {}).name || ""));
}
export function kidLook(c, k) { if (k.look) return mend(k.look); /* robes: what the clan wears. The clan itself would change the dice of a face */ return lookFrom(c, kidGenes(c, k), k.name, { gender: k.gender, robes: c.clan }, k.relative ? [] : [lookFor(c), spouseLook(c)]); }
/* what an heir keeps when they become you */
export const heirLook = (c, k, name, gender) => (k && k.look ? mend(k.look) : kidLook(c, k ? { ...k, name } : { name, gender }));
/* The brothers and sisters of whoever you play on as: the other children of the life before, as they are. The one closest in age is
   c.sibling, and the others are in c.sibs. by: the year they were born, because they grow older too. What they have done with their lives
   until now goes with them (LIVED), and systems/siblings.js takes it from there */
const LIVED = ["log", "rank", "wed", "aim", "at", "st", "job", "teaches", "tries", "shaken", "turn", "turnY", "hurtY", "made", "heartY", "was", "pw", "seal", "path"];
export function broodOf(old, kid, nc) {
  const l = (old.kids || []).filter((k) => k !== kid && !k.relative && k.name && k.name !== kid.name).map((k) => ({ name: k.name, g: k.gender, gender: k.gender, by: old.year - (k.age || 0), alive: k.alive !== false && !k.dead, genes: k.genes || kidGenes(old, k), look: kidLook(old, k), clan: nc.clan, rel: k.bond, ...(k.adult ? { temper: k.adult } : {}), ...(k.path === "civilian" ? { plain: 1 } : {}), ...((k.small || []).length ? { kids: k.small.length } : {}), ...LIVED.reduce((o, q) => (k[q] !== undefined && k[q] !== null ? { ...o, [q]: Array.isArray(k[q]) ? k[q].slice() : k[q] } : o), {}) })).sort((a, b) => Number(b.alive) - Number(a.alive) || Math.abs(a.by - nc.birthYear) - Math.abs(b.by - nc.birthYear));
  nc.sibling = l[0] ? { ...l[0], twin: l[0].by === nc.birthYear } : null; nc.sibs = l.slice(1);
}
export const sibAge = (c, s) => (s.by ? c.year - s.by : s.age);
/* all of them who are alive, the closest first. from: how old they have to be */
export const sibsOf = (c, from) => [c.sibling].concat(c.sibs || []).filter((s) => { if (!s || !s.name || s.alive === false || s.dead) return false; const a = sibAge(c, s); return from === undefined || a === undefined || a === null || a >= from; });
/* a parent or a sibling, drawn as somebody who is related to you */
export function relativeLook(c, p) {
  if (p.look) return mend(p.look); const P = c.parents || {}, is = (q) => !!q && (p === q || p.name === q.name); if (is(P.m) || is(P.f)) return lookFrom(c, beforeYou(c)[is(P.m) ? 0 : 1], p.name, { gender: is(P.m) ? "f" : "m", clan: c.clan, grown: 1 }); const sib = [c.sibling].concat(c.sibs || []).find(is); if (sib) return lookFrom(c, siblingGenes(c, sib), p.name, { gender: p.g || p.gender, clan: c.clan, grown: (c.age || 0) > 17 }); return null;
}
/* the bloodline a child has. In the clan's own line it is as it always was: everybody has it, and Wood Release about every second one.
   Anything that comes in from the other side can show when the clan's own does not, and is carried when it does */
function bloodline(c, k) {
  if (k.kg === undefined && c.myClan && !k.relative && !k.blood) { releases(c, k); return; } if (k.kg !== undefined || k.relative || c.myClan || c.clan === "Otsutsuki") return; const r = dice("kg:" + k.name + (c.birthYear || 0)), line = clanBlood(c.clan), side = c.gender === "f" ? 0 : 1, g = k.genes;
  const own = line ? (line === "Wood Release" ? r.p(c.kg === line ? 84 : 60) : true) && line : c.kg && r.p(60) ? c.kg : null; if (own) g.kg[side] = own; const s = shows([own || (line === g.kg[side] ? 0 : g.kg[side]) || 0, g.kg[1 - side] || 0], own, () => r.f()); k.kg = s.kg || null; k.carries = [s.carried, s.more, !own && line ? line : null].filter((x) => x && x !== k.kg)[0] || null;
  releases(c, k);
}
/* the releases that are made of others, from both sides, and how far they have come (core/relblood.js) */
function releases(c, k) {
  if (k.blood || k.relative) return; const s = c.spouse || {}, seed = k.name + (c.birthYear || 0), got = relOfChild(c, s, kidBirth(c, k).nats, seed, { kg: k.kg, kd: clanDepth(c, s, k.kg, seed) }), own = clanDepth(c, s, k.kg, seed);
  if (k.kg && got.blood[k.kg] === undefined && own !== undefined) got.blood[k.kg] = own; k.blood = got.blood; if (!Object.keys(got.blood).length) return; k.nats = got.nats; if (got.came.length) k.cameOf = got.came;
}
/* old: a save from before 20. Its children keep the faces they had */
export function settleGenes(c, old) {
  if (!c || !c.name) return; c.genes = selfGenes(c); if (c.spouse) { const s = c.spouse; s.genes = spouseGenes(c); if (!s.look) s.look = spouseLook(c); if (s.kg === undefined) s.kg = s.genes.kg.find(Boolean) || null; c.mate0 = { name: s.name, gender: s.gender || (c.gender === "f" ? "m" : "f"), clan: s.clan, look: s.look, genes: s.genes, alive: true }; /* still in the family tree when they are gone */ }
  const P = c.parents || {}; if (P.m && P.f) { const l = [relativeLook(c, P.m), relativeLook(c, P.f)], g = beforeYou(c); [P.m, P.f].forEach((p, i) => { p.genes = g[i]; p.look = p.look || l[i]; }); } [c.sibling].concat(c.sibs || []).forEach((q) => { if (!q || !q.name || q.genes) return; const l = relativeLook(c, q); q.genes = siblingGenes(c, q); q.look = q.look || l; });
  (c.kids || []).forEach((k) => { if (k.genes || !k.name) return; if (old && !k.look) k.look = childBefore20(c, k); const l = kidLook(c, k), g = kidGenes(c, k); k.genes = g; k.look = l; bloodline(c, k); if (!k.relative && k.nats === undefined && c.spouse && c.spouse.nats) k.genes.na = c.gender === "f" ? [(c.inborn || []).slice(), c.spouse.nats.slice()] : [c.spouse.nats.slice(), (c.inborn || []).slice()]; });
  settleKin(c);
}
/* the eyes that come with a bloodline, before they have opened */
export const eyeOf = (kg) => (kg === "Sharingan" ? { t: "Sharingan", lv: 0, mangekyo: false, eternal: false, rinnegan: false, blind: 0 } : kg === "Byakugan" ? { t: "Byakugan", lv: 1, mangekyo: false, eternal: false, tenseigan: false, blind: 0 } : null);
/* one or two sentences about whom a child takes after. Only what can be seen, and only what is worth saying */
export function likeness(c, k) {
  if (k.relative || !c.genes) return ""; const l = kidLook(c, k), me = lookFor(c), sp = spouseLook(c), g = kidGenes(c, k), hk = hairWord(l.born || l.hairC), hm = hairWord(me.born || me.hairC), hs = sp && hairWord(sp.born || sp.hairC), S = c.spouse && F(c.spouse.name), o = [], par = c.parents || {}, gran = [par.m, par.f].find((p) => p && p.look && hairWord(p.look.born || p.look.hairC) === hk);
  const b = beastOfLook(l), mine = beastOfLook(me), other = sp && beastOfLook(sp); if (b) o.push(up(atBirth(b)) + (mine && other ? ", like both of you" : mine ? ", like you" : other ? ", like " + S : ""));
  if (hk === hm && hk !== hs) o.push(up(hk) + " hair, like yours"); else if (hs && hk === hs && hk !== hm) o.push(up(hk) + " hair, like " + S + "'s"); else if (hs && hk !== hm && hk !== hs) o.push(up(hk) + " hair" + (gran ? ", like your own " + (gran === par.m ? "mother" : "father") + "'s" : isRed(g) ? ". Neither of you has it, so both of you carry it" : ", which neither of you has"));
  const yours = ["eyes", "head", "nose"].filter((q) => l[q] === me[q] && sp && l[q] !== sp[q]), theirs = ["eyes", "head", "nose"].filter((q) => sp && l[q] === sp[q] && l[q] !== me[q]), W = { nose: "nose", eyes: "eyes", head: "shape of face" }; const f = [yours.length ? (yours[0] === "head" ? "the shape of your face" : "your " + W[yours[0]]) : null, theirs.length ? (theirs[0] === "head" ? "the shape of " + S + "'s face" : S + "'s " + W[theirs[0]]) : null].filter(Boolean); if (f.length) o.push(up(f.join(" and "))); return o.length ? o.join(". ") + "." : "";
}
const up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/* the bloodline in a child, once it can be told: at eight, with the chakra paper */
function bloodLine0(c, k) { if (k.relative || (k.age || 0) < 8 || (!k.kg && !k.carries)) return ""; const S = c.spouse ? F(c.spouse.name) : "the other side", own = clanBlood(c.clan) || c.kg, from = (x) => (x === own ? "" : ", from " + S + "'s side"); return (k.kg ? "Has " + k.kg + from(k.kg) + "." : "") + (k.carries ? (k.kg ? " " : "") + "Carries " + k.carries + from(k.carries) + ". It does not show, and can be handed on." : ""); }
/* with the releases from both sides, and how far they have come */
export function bloodLine(c, k) { const t = bloodLine0(c, k), l = (k.age || 0) < 8 ? [] : Object.entries(k.blood || {}).filter(([n]) => n !== k.kg); const own = k.kg && (k.blood || {})[k.kg]; return [own !== undefined && own !== null && own !== OLD && t ? t.replace("Has " + k.kg, "Has " + k.kg + " (" + DEPTHS[own][0].toLowerCase() + ")") : t, l.length ? (t && k.kg ? "Also has " : "Has ") + l.map(([n, d]) => n + " (" + DEPTHS[d][0].toLowerCase() + ")").join(" and ") + "." : ""].filter(Boolean).join(" "); }

/* ---------- the wider family ----------
   Grandparents, aunts and uncles, cousins, and the family of whoever you married. They are written down once: at birth, at a wedding, and
   when an older life is loaded (settleKin). From then on the same people stay in the family, grow old and die, and something can happen to them.
     c.kinW = [{ name, g, b: year of birth, gen: -2 grandparents, -1 aunts and uncles, 0 cousins, "law", rel, side, par, law: whose family it is, look,
                 to: the age at which they die, y: the year in which they died, how }]
   Whoever plays on as a child of this life gets the real people: your parents are the grandparents, your brothers and sisters the aunts and uncles (kinAfter).
   wider(c) gives them as they are this year: { name, g, age, b, dead, diedY, how, rel, gen, side, par, look } */
const endAge = (name, seed, now) => Math.max(now + 1, Math.min(97, Math.max(63, Math.round(60 + dice("end:" + name + seed).f() * 38.5))));
const written = (c, w) => { const s = tag(c), to = w.dead ? Math.max(20, Math.min(w.age, 62 + dice("end:" + w.name + s).n(Math.max(1, w.age - 61)))) : endAge(w.name, s, w.age), b = c.year - w.age; return { name: w.name, g: w.g, b, gen: w.gen, rel: w.rel, ...(w.side ? { side: w.side } : {}), ...(w.par ? { par: w.par } : {}), ...(w.gen === "law" ? { law: (c.spouse || {}).name } : {}), look: w.look, to, ...(w.dead ? { y: b + to } : {}) }; };
export function settleKin(c) {
  if (!c || !c.name || typeof c.year !== "number" || c.watching) return; const s = c.spouse && c.spouse.name; let l = null; const all = () => l || (l = invent(c));
  if (!Array.isArray(c.kinW)) c.kinW = all().filter((w) => w.gen !== "law").map((w) => written(c, w));
  if (c.kinAsk) { const q = c.kinAsk; delete c.kinAsk; c.kinW = c.kinW.concat(all().filter((w) => w.gen !== "law" && q.includes(w.side) && !c.kinW.some((x) => x.name === w.name)).map((w) => written(c, w))); }
  if (s && !c.kinW.some((w) => w.law === s)) c.kinW = c.kinW.concat(all().filter((w) => w.gen === "law").map((w) => written(c, w)));
  /* somebody on the lists of a village who has the name of one of them has moved away, so that nobody is two people */ if (c.roll && c.kinW.length !== c.kinN) { c.kinN = c.kinW.length; const has = new Set(c.kinW.map((w) => w.name)); Object.keys(c.roll).forEach((v) => { if (Array.isArray(c.roll[v]) && c.roll[v].some((x) => x && has.has(x.name))) c.roll[v] = c.roll[v].filter((x) => !x || !has.has(x.name)); }); }
}
export function wider(c) {
  if (!c || !c.name) return []; if (!Array.isArray(c.kinW)) return invent(c); const s = (c.spouse || {}).name;
  const law = s && !c.kinW.some((w) => w.law === s) ? invent(c).filter((w) => w.gen === "law") : []; /* married this year in a way that has not been written down yet */
  return c.kinW.filter((w) => w.gen !== "law" || w.law === s).map((w) => { const now = c.year - w.b, dead = !!w.y || now >= w.to, y = dead ? w.y || w.b + w.to : null; return { name: w.name, g: w.g, gender: w.g, b: w.b, age: dead ? y - w.b : now, dead, alive: !dead, diedY: y, how: w.how, rel: w.rel, gen: w.gen, side: w.side, par: w.par, look: w.look, ...(w.st && !dead ? { st: w.st, loc: w.loc } : {}) }; }).concat(law);
}
/* the family of the life before, seen from the next one. kid: whom you play on as. nc has its parents already */
export function kinAfter(old, kid, nc) {
  const niece = !!(kid && kid.relative), sib = old.sibling || {}, side = (niece ? (sib.g || sib.gender) === "f" : old.gender === "f") ? "mother" : "father", oth = side === "mother" ? "father" : "mother", out = [], P = old.parents || {}, seed = tag(nc), used = [nc.name, ((nc.parents || {}).m || {}).name, ((nc.parents || {}).f || {}).name].concat([nc.sibling].concat(nc.sibs || []).map((x) => x && x.name));
  const put = (rel, gen, p, sd, look) => { if (!p || !p.name || used.includes(p.name)) return; used.push(p.name); const dead = p.alive === false || !!p.dead, b = p.b || p.by || (typeof p.age === "number" ? old.year - p.age : (old.birthYear || old.year - 40) - (gen === -2 ? 26 : 0)), age = old.year - b, y = dead ? p.diedY || p.died || (typeof p.diedAt === "number" ? b + p.diedAt : Math.min(old.year, b + 66)) : null; out.push({ name: p.name, g: (p.g || p.gender) === "f" ? "f" : "m", b, gen, rel, side: sd, look: look || p.look || personLook(p.name), to: dead ? y - b : endAge(p.name, seed, age), ...(dead ? { y, ...(p.how ? { how: p.how } : {}) } : p.st === "away" ? { st: p.st, loc: p.loc } : {}) }); };
  const face = (p) => p && (p.look || relativeLook(old, p)), A = YOURS.aunt; put(YOURS.grand("f"), -2, P.m && { ...P.m, g: "f" }, side, face(P.m)); put(YOURS.grand("m"), -2, P.f && { ...P.f, g: "m" }, side, face(P.f));
  if (niece) put(A(old.gender), -1, { name: old.name, g: old.gender, b: old.birthYear || old.year - old.age, alive: old.alive !== false, diedY: old.year, how: old.cause }, side, lookFor(old)); [old.sibling].concat(old.sibs || []).filter(Boolean).forEach((s) => put(A(s.g || s.gender), -1, { ...s, age: sibAge(old, s) }, side, face(s)));
  (old.kids || []).forEach((k) => { if (k !== kid && (niece ? !k.relative : k.relative)) put(YOURS.cousin, 0, { ...k, g: k.gender }, side, kidLook(old, k)); });
  if (!niece && old.spouse) wider(old).filter((w) => w.gen === "law").forEach((w) => { const old2 = /(mother|father)(-in-law)?$/.test(w.rel); put((old2 ? YOURS.grand : A)(w.g), old2 ? -2 : -1, w, oth, w.look); });
  /* the children of your brothers and sisters, and the children that your parent's brothers and sisters had */
  (old.kids || []).forEach((k) => { if (k === kid || k.relative || niece) return; (k.small || []).forEach((x) => { if (!x.name) return; put(YOURS.niece(x.gender), 1, { name: x.name, g: x.gender, b: x.y }, undefined, childOfTwo(old, k.genes || kidGenes(old, k), k, x.name, x.gender)); const w = out[out.length - 1]; if (w && w.name === x.name) { w.par = k.name; delete w.side; } }); });
  (Array.isArray(old.kinW) ? old.kinW : []).forEach((w) => { if (w.gen !== 1 || w.name === (kid || {}).name) return; put(YOURS.cousin, 0, { name: w.name, g: w.g, b: w.b, ...(w.y ? { alive: false, diedY: w.y, how: w.how } : {}) }, side, w.look); const q = out[out.length - 1]; if (q && q.name === w.name) q.par = w.par; });
  nc.kinW = out; if (!out.some((w) => w.side === oth)) nc.kinAsk = [oth]; return out;
}
/* what a child of somebody of your family and of whoever they have married looks like */
function childOfTwo(c, genes, p, name, g) {
  const mate = founder(personLook(p.wed || "in" + name), "in:" + (p.wed || name)), her = (p.g || p.gender) === "f"; return lookFrom(c, pair(her ? genes : mate, her ? mate : genes, "small:" + name + tag(c)), name, { gender: g, clan: c.clan, grown: 1 });
}
/* a child of a brother or a sister is born. It is written down with the wider family, and has a page like everybody there */
export function sibChild(c, s, name, g) {
  settleKin(c); const w = { name, g, b: c.year, gen: 1, rel: YOURS.niece(g), par: s.name, look: childOfTwo(c, siblingGenes(c, s), s, name, g), to: endAge(name, tag(c), 0) }; if (Array.isArray(c.kinW)) c.kinW = c.kinW.concat([w]); return w;
}
/* everybody at once, invented from the genes, so that they look like relatives */
function invent(c) {
  if (!c || !c.name) return []; const r = dice("folk:" + tag(c) + (c.parents && c.parents.f ? c.parents.f.name : "")), out = [], used = (Array.isArray(c.kinW) ? c.kinW.map((w) => w.name) : []).concat([c.name, (c.spouse || {}).name, (c.sibling || {}).name, ((c.parents || {}).m || {}).name, ((c.parents || {}).f || {}).name], (c.sibs || []).map((k) => k.name), (c.kids || []).map((k) => k.name)).map(F); const Y = c.age || 0; let at = "";
  const first = (g) => { const l = (g === "f" ? F_FIRST : M_FIRST).filter((n) => !used.includes(n)), n = r.of(l.length ? l : g === "f" ? F_FIRST : M_FIRST); used.push(n); return n; }, last = (n) => String(n || "").split(" ").slice(1).join(" ") || c.clan;
  const put = (gen, rel, g, sur, age, genes, clan, was) => { const name = was || first(g) + " " + sur, dead = age > 96 || (age > 62 && r.p((age - 60) * 2.6)); out.push({ name, g, gender: g, b: c.year - age, age, dead, alive: !dead, rel, gen, ...(gen === "law" ? {} : { side: at }), look: lookFrom(c, genes, name, { gender: g, clan, grown: 1 }) }); return genes; };
  beforeYou(c).forEach((pg, i) => { const p = (c.parents || {})[i ? "f" : "m"] || {}, sur = last(p.name), G2 = parentsOf(pg, "g" + i + tag(c)), gr = YOURS.grand; at = i ? "father" : "mother"; put(-2, gr("f"), "f", sur, Y + 50 + r.n(8), G2[0], c.clan); put(-2, gr("m"), "m", sur, Y + 52 + r.n(8), G2[1], c.clan);
    for (let k = 0, n = r.of([0, 1, 1, 2]); k < n; k++) { const g = r.p(50) ? "f" : "m", age = Y + 20 + r.n(14), ug = pair(G2[0], G2[1], "aunt" + i + k + tag(c)); put(-1, YOURS.aunt(g), g, sur, age, ug, c.clan); for (let q = 0, m = r.of([0, 1, 1, 2]); q < m; q++) { const cg = r.p(50) ? "f" : "m", ca = age - 22 - r.n(12); if (ca >= 0) put(0, YOURS.cousin, cg, sur, ca, pair(ug, founder(personLook("in" + i + k + tag(c)), "in" + i + k), "cousin" + i + k + q + tag(c)), c.clan); } } });
  const s = c.spouse; if (s) { const g = spouseGenes(c), [m, f] = parentsOf(g, "law" + s.name), a = s.age || Y, sur = last(s.name); put("law", YOURS.parentLaw("f"), "f", sur, a + 24 + r.n(9), m, s.clan); put("law", YOURS.parentLaw("m"), "m", sur, a + 25 + r.n(10), f, s.clan); if (r.p(55)) { const q = r.p(50) ? "f" : "m"; put("law", YOURS.sibLaw(q), q, sur, Math.max(1, a - 6 + r.n(12)), pair(m, f, "bro" + s.name), s.clan); } }
  let aunt = null; out.forEach((w) => { if (w.gen === -1) aunt = w.name; if (w.gen === 0) w.par = aunt; }); /* so that the page of a person can say who belongs to whom */
  return out;
}
/* what children of the two could have. s: a husband, a wife, or somebody you might marry */
export function together(c, s) { if (!s) return []; const kg = s.kg !== undefined ? s.kg : strangerBlood(s.name, s.clan), side = { ...s, kg }; return couldHave(c, side, (c.inborn || []).concat(s.nats || spouseNats(s, c.village))); }
