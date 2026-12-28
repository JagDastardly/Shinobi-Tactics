/* How the chakra of a family that somebody has made develops. Most families have two basic releases. A third one needs a family that has come far, and there is more than one way to come far.
   What is made of two or three of them can only be there where its parts are.
     kg.nats   the basic releases, in the order in which they came
     kg.hold   { Fire: 3 }  for how many generations the head of the family has had each of them. The longer, the surer it is that children have it
     kg.rel    what two of them have become (kekkei genkai), or three (kekkei tota)
   Nothing here may import a system */
import { JOINED, partsOf } from "../data/natures.js";
import { OLD, isRel } from "./relblood.js";

export const USUAL = 2, MOST_RELEASES = 3, SETTLED = 3;
/* Blaze Release comes out of an eye. Nobody else can have it */
export const fits = (n, kind) => n !== "Blaze Release" || kind === "dojutsu";
export const holdOf = (kg, n) => ((kg || {}).hold || {})[n] || 0;
/* how sure it is, in a hundred, that a child has it. The first one is always there, and so are the parts of what has become one */
export function sureOf(kg, n) { const l = (kg || {}).nats || [], i = l.indexOf(n); if (i < 0) return 0; if (i === 0 || (kg.rel && partsOf(kg.rel).includes(n))) return 100; if (!kg.hold) return 70; return Math.min(94, 56 + holdOf(kg, n) * 11 - (i > 1 ? 8 : 0)); }
export const sureWord = (kg, n) => { const s = sureOf(kg, n); return s >= 100 ? "Every child has it" : s >= 85 ? "Nearly every child has it" : s >= 70 ? "Most children have it" : "About every second child has it"; };
/* what these releases could become, two or all three of them */
export function madeOf(nats, kind) { const l = nats || [], all = JOINED.filter((n) => fits(n, kind) && partsOf(n).length > 1 && partsOf(n).every((p) => l.includes(p))); return { two: all.filter((n) => partsOf(n).length === 2), three: all.filter((n) => partsOf(n).length === 3) }; }
/* the ways in which a family can come so far that a third release has room. One of them is enough.
   o: { complete: the bloodline has grown as far as it can, shrine: its level, depth: how far the kekkei genkai has come, heirs } */
export function roadsOf(kg, o) {
  const held = ((kg || {}).nats || []).slice(0, 2), least = held.length < 2 ? 0 : Math.min(...held.map((n) => holdOf(kg, n)));
  return [
    { k: "grown", ok: !!o.complete && (o.shrine || 0) >= 3, t: "The bloodline is complete, and the shrine is finished", at: o.complete ? "The shrine is at level " + (o.shrine || 0) + " of 3" : "The bloodline can still grow" },
    { k: "joined", ok: !!(kg || {}).rel && partsOf(kg.rel).length === 2 && (o.depth === undefined ? OLD : o.depth) >= 3, t: "Two releases have become one, and it is Old", at: (kg || {}).rel ? "It is not Old yet" : "They have not become one" },
    { k: "held", ok: held.length > 1 && least >= 5, t: "Two releases have been in the family for five generations", at: held.length > 1 ? least + " of 5 generations" : "There is only one so far" },
  ];
}
export const roomOf = (kg, o) => (roadsOf(kg, o).some((r) => r.ok) || ((kg || {}).nats || []).length > USUAL ? MOST_RELEASES : USUAL);
/* two releases that have been side by side for generations can grow together, without anybody planning it */
export const ripe = (kg) => (!kg || kg.rel || !kg.v ? [] : madeOf((kg.nats || []).filter((n) => holdOf(kg, n) >= SETTLED), kg.kind).two);
/* the next generation takes over. nats: what the new head of the family was born with */
export function handOn(kg, nats) { if (!kg || !kg.nats) return kg; const h = { ...(kg.hold || {}) }; kg.nats.forEach((n, i) => { h[n] = (nats || []).includes(n) || i === 0 ? (h[n] || 0) + 1 : Math.max(0, (h[n] || 0) - 1); }); kg.hold = h; return kg; }
/* put right: what a design says about releases. old: how old the family is (0, 2 or 4). Three of them, and what is made of three, only in an old family */
export function mendRel(k, old, kind) {
  const basic = ["Fire", "Wind", "Lightning", "Earth", "Water"], want = [...new Set((Array.isArray(k.nats) ? k.nats : []).filter((n) => basic.includes(n)))], far = old >= 4; let rel = isRel(k.rel) && fits(k.rel, kind) && (far || partsOf(k.rel).length < 3) ? k.rel : null;
  const parts = rel ? partsOf(rel) : [], nats = [...new Set(want.filter((n) => parts.includes(n)).concat(parts, want))].slice(0, Math.max(parts.length, far ? MOST_RELEASES : USUAL)); if (rel && !parts.every((p) => nats.includes(p))) rel = null; return { nats, ...(rel ? { rel } : {}) };
}
