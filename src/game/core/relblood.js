/* Releases that are made of two or three others (Ice, Lava, Storm and so on), and how they live in a family.

   The rule: somebody has such a release only if they also have every release that it is made of (data/natures.js, MADE_OF).
   How somebody comes to have one: born with it, out of a clan or out of a family that found it; or found it by years of work (systems/releases.js).
     c.blood   { "Ice Release": depth } the ones that run in this person's blood and can be handed on. The bloodline of an old clan is c.kg, and is in here by itself
     depth     how far a family has developed it, 0 to 5. The body has to learn it as well as the mind, and that takes generations.
               Somebody who has just found one is at 0. The old clans are at 2, and everything in the game was balanced for them
   Two parents who both have it take it one step further. A release that only one parent has can become weaker. Two of them, or one of them
   and a third release, can grow into one that is made of three. Nothing here may import a system */
import { dice } from "../data/looks.js";
import { JOINED, MADE_OF, NATURES, partsOf } from "../data/natures.js";
import { CLANS } from "../data/villages.js";

export const DEPTHS = [["New", "Found not long ago. The body is not used to it yet."], ["Young", "It has been in the family for a short time."], ["Settled", "As strong as in the old clans."], ["Old", "The family has worked on it for generations."], ["Deep", "Hardly any clan has come this far with a release."], ["Perfected", "It cannot be developed any further."]];
export const DEPTH_POW = [0.84, 0.92, 1, 1.06, 1.12, 1.18], MOST = DEPTHS.length - 1, OLD = 2;
/* the ones that are made of three. They only come out of blood in which two of their kind have met, or out of a family's own arts */
export const TRIPLES = JOINED.filter((n) => partsOf(n).length > 2);
/* Wood Release is in the body of the Senju. Nobody finds it by practice */
export const FINDABLE = JOINED.filter((n) => partsOf(n).length === 2 && n !== "Wood Release");
const basics = (l) => [...new Set((l || []).filter((n) => NATURES.includes(n)))];
export const isRel = (n) => JOINED.includes(n);
export const clanRel = (clan) => { const k = (CLANS.find((x) => x.n === clan) || {}).kg; return isRel(k) ? k : null; };
/* everything of that kind in somebody's blood. p: you, a husband or wife, a child */
export function bloodRels(p) { const o = { ...((p || {}).blood || {}) }; if (p && isRel(p.kg) && o[p.kg] === undefined) o[p.kg] = OLD; return o; }
/* how far it has come in this person. One that is only practiced, and not in the blood, is new */
export function depthOf(c, n) { const b = bloodRels(c); if (b[n] !== undefined) return b[n]; return (c.found || {})[n] ? 0 : OLD; }
export const powOf = (c) => { const o = {}; (c.natures || []).filter(isRel).forEach((n) => { o[n] = DEPTH_POW[Math.max(0, Math.min(MOST, depthOf(c, n)))]; }); return o; };
/* the rule, kept: whoever has one of them has its parts as well. True if something was missing */
export function keepRule(c) {
  if (!c.natures || !c.natures.length) return false; let did = false;
  c.natures.filter((n) => isRel(n) && n !== "Blaze Release" /* that one comes out of an eye */).forEach((n) => partsOf(n).forEach((x) => { if (!c.natures.includes(x)) { c.natures.push(x); did = true; } if (c.inborn && !c.inborn.includes(x) && !(c.lateNats || []).includes(x)) { c.inborn = c.inborn.concat([x]); did = true; } })); return did;
}
/* a child's share. a, b: the parents. nats: what the child was born with. Returns { blood, came: [names that grew out of two], nats } */
export function relOfChild(a, b, nats, seed, o) {
  const A = bloodRels(a), B = bloodRels(b), r = dice("rel:" + seed), out = {}, x = o || {}, born = basics(nats).slice(), came = [];
  [...new Set(Object.keys(A).concat(Object.keys(B)))].filter((n) => n !== x.kg).forEach((n) => {
    const both = A[n] !== undefined && B[n] !== undefined, d = Math.max(A[n] === undefined ? 0 : A[n], B[n] === undefined ? 0 : B[n]), odds = n === "Wood Release" ? (both ? 40 : 6) : both ? 94 : x.kg ? 38 : 60; if (!r.p(odds)) return;
    out[n] = Math.max(0, Math.min(MOST, both ? d + (r.p(65) ? 1 : 0) : d - (d > 0 && r.p(26) ? 1 : 0)));
  });
  /* two is as many as a body can hold. The ones that have come furthest stay */
  const l = Object.entries(out).sort((p, q) => q[1] - p[1]), most = l.length > 1 && l[0][1] >= 4 && l[1][1] >= 4 ? 3 : 2, blood = Object.fromEntries(l.slice(0, most)); const all = { ...blood, ...(isRel(x.kg) ? { [x.kg]: x.kd === undefined ? OLD : x.kd } : {}) };
  Object.keys(all).forEach((n) => partsOf(n).forEach((p) => { if (!born.includes(p)) born.push(p); }));
  TRIPLES.forEach((t) => { if (all[t] !== undefined || came.length) return; const P = partsOf(t), of = Object.keys(all).filter((n) => partsOf(n).length === 2 && partsOf(n).every((p) => P.includes(p)) && all[n] >= 3); if (!of.length || !P.every((p) => born.includes(p))) return; const odds = of.length > 1 ? 14 + of.reduce((s, n) => s + all[n], 0) * 2 : (Math.max(...of.map((n) => all[n])) - 2) * 3; if (r.p(odds)) { blood[t] = 1; came.push(t); } });
  return { blood, came, nats: born };
}
/* how far a child has come with the bloodline of the clan itself */
export function clanDepth(a, b, kg, seed) { if (!isRel(kg)) return undefined; const A = bloodRels(a)[kg], B = bloodRels(b)[kg], r = dice("kd:" + seed), d = Math.max(A === undefined ? 0 : A, B === undefined ? 0 : B); return Math.min(MOST, A !== undefined && B !== undefined ? d + (r.p(65) ? 1 : 0) : Math.max(1, d)); }
/* what two people could pass on, for whoever is thinking about it: [[name, "likely" or "maybe" or "one day", why]] */
export function couldHave(a, b, nats) {
  const A = bloodRels(a), B = bloodRels(b), all = [...new Set(Object.keys(A).concat(Object.keys(B)))], l = all.map((n) => { const both = A[n] !== undefined && B[n] !== undefined; return [n, n === "Wood Release" ? "hardly" : both ? "likely" : "maybe", both ? "You both have it, so it can grow stronger" : A[n] !== undefined ? "From you" : "From the other family"]; });
  const born = new Set(basics(nats).concat(all.flatMap(partsOf))); TRIPLES.forEach((t) => { if (all.includes(t)) return; const P = partsOf(t), of = all.filter((n) => partsOf(n).length === 2 && partsOf(n).every((p) => P.includes(p))); if (of.length && P.every((p) => born.has(p))) l.push([t, "one day", "It can grow out of " + of.join(" and ") + ", once " + (of.length > 1 ? "they are" : "it is") + " Old"]); }); return l;
}
export const wayTo = (n) => (MADE_OF[n] || []).slice();
