/* Finding a release that is made of two others, and developing one that a family has (the rules of the blood are core/relblood.js).
     canJoin(c)      the ones that this person could look for: both parts are there already
     joinWork(c,L,n) one Training action, once a year. SIX good years, and it is found
     deepen(c,L,n)   the same for one that is in the blood: one step further, once in a life
     bindRel(c,L,n)  what somebody has found becomes a kekkei genkai: children can be born with it
   c.join { n, got, tries, last }, c.found { name: year }, c.deep { name: { got, tries, last, done } }, c.blood as in core/relblood.js */
import { P, cl, learn, roll } from "../core/helpers.js";
import { remember } from "../world/memory.js";
import { spendTime, hasTime } from "../core/time.js";
import { chron } from "../world/chronicle.js";
import { addTitle } from "../world/kagelines.js";
import { newsItem } from "../data/shinobi.js";
import { JUTSU, MOVES } from "../data/jutsu.js";
import { partsOf } from "../data/natures.js";
import { DEPTHS, FINDABLE, MOST, OLD, bloodRels, depthOf, keepRule } from "../core/relblood.js";
import { vName2 } from "../world/incidents.js";
import { note } from "../core/facts.js";
import { F } from "./arcs.js";
import { queueScene, scenes } from "./scenes.js";
import { ask, onHeir, onYear, provide } from "./registry.js";

export const NEED = 6, STEPS_IN = [2, 3, 4, 6, 8];
const and = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]), living = (p) => p && p.alive !== false && !p.dead;
/* somebody close who has it already, and can show how it feels */
export const showsYou = (c, n) => [c.spouse, c.sensei, ...(c.team || []), ...((c.peers || {}).p || []).filter((p) => (p.rel || 0) >= 60)].find((p) => living(p) && bloodRels(p)[n] !== undefined) || null;
export const canJoin = (c) => FINDABLE.filter((n) => !(c.natures || []).includes(n) && partsOf(n).every((x) => (c.natures || []).includes(x)));
export function joinBlock(c) { const s = c.stats || {}; return c.age < 16 ? "From the age of sixteen" : (s.nin || 0) < 45 || (s.con || 0) < 45 ? "It takes Ninjutsu and Control at B" : (c.join || {}).last === c.year ? "Again next year" : !hasTime(c, "own") ? "No Training actions left" : null; }
export function joinOdds(c, n) { const s = c.stats, late = partsOf(n).filter((x) => (c.lateNats || []).includes(x)).length, V = ask("villageFx", c) || {}; return Math.round(cl(26 + ((s.nin || 0) + (s.con || 0) + (s.int || 0) - 135) * 0.32 - late * 9 + (showsYou(c, n) ? 16 : 0) + Math.min(8, V.all || 0) + Math.min(12, ((c.join || {}).tries || 0) * 1.5), 8, 82)); }
export function joinWork(c, L, n) {
  if (joinBlock(c) || !canJoin(c).includes(n) || !spendTime(c, "own")) return false; if (!c.join || c.join.n !== n) c.join = { n, got: 0, tries: 0 }; const J = c.join, p = partsOf(n), who = showsYou(c, n), w = roll(joinOdds(c, n)); J.tries += 1; J.last = c.year;
  if (!w) { c.health = cl(c.health - 3); P(L, "You worked on " + p[0] + " and " + p[1] + " Release at the same time all year, but they " + (roll(50) ? "would not mix" : "pushed each other away") + ". You have learned something from it, and the next try is a little easier.", "n"); return true; }
  J.got += 1; if (J.got < NEED) { P(L, [p[0] + " and " + p[1] + " Release mixed in your hand for a moment, for the first time.", "You can use both of them at the same moment now, but they do not stay mixed.", "They mixed again, and this time you did it on purpose.", "The new chakra has a color of its own, and you can hold it for about a minute.", "It stays mixed now, but it does not do what you want yet."][J.got - 1] + (who ? " " + F(who) + " watched and told you what to change." : "") + " " + J.got + " of " + NEED + " steps.", "g"); return true; }
  c.join = null; c.found = { ...(c.found || {}), [n]: c.year }; c.natures = c.natures.concat([n]); if (who) remember(c, who.name, "We found the " + n + " together", 9); const first = (JUTSU[n] || []).slice().sort((a, b) => a[1] - b[1]).find((j) => MOVES[j[0]]); if (first) learn(c, L, first[0]);
  addTitle(c, "Found " + n); note(c, "found", { what: n }); chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " joins " + and(p) + " Release into " + n + ", without coming from a family that has it." }); newsItem(c, c.name + " of " + (c.rogue ? "no village" : vName2(c.village)) + " has been seen using " + n + ". No clan with that release counts them among its own.", "THE VILLAGES", true);
  P(L, "You have found " + n + ". It took you " + J.tries + " years. It is new to your body, and so it is weaker than in a clan that has had it for generations.", "e"); if (!queueScene(c, "rel:found", { rel: n })) (c.scenes = c.scenes || []).push({ k: "rel:found", y: c.year, rel: n }); return true;
}
export function bindRel(c, L, n) { if (!(c.natures || []).includes(n) || bloodRels(c)[n] !== undefined) return false; c.blood = { ...(c.blood || {}), [n]: showsYou(c, n) ? 1 : 0 }; note(c, "bound", { what: n }); P(L, n + " runs in your blood now. It is a kekkei genkai, and children who are born to you from today on can have it.", "e"); chron(c, { cat: "people", line: c.name, txt: n + " becomes a kekkei genkai of the family of " + c.name + "." }); return true; }
/* ---- developing it ---- */
export const mineToDeepen = (c) => Object.keys(bloodRels(c)).filter((n) => (c.natures || []).includes(n));
export function deepBlock(c, n) { const D = (c.deep || {})[n] || {}, d = depthOf(c, n); return d >= MOST ? "It cannot be developed any further" : D.done ? "You have taken it as far as one life can. Your children can go on" : c.age < 18 ? "From the age of eighteen" : D.last === c.year ? "Again next year" : !hasTime(c, "own") ? "No Training actions left" : null; }
export const deepOdds = (c, n) => Math.round(cl(48 + ((c.stats.con || 0) + (c.stats.cha || 0) - 100) * 0.4 - depthOf(c, n) * 5 + ((c.house || {}).rooms && c.house.rooms.shrine ? c.house.rooms.shrine * 4 : 0), 12, 90));
export function deepen(c, L, n) {
  if (deepBlock(c, n) || !mineToDeepen(c).includes(n) || !spendTime(c, "own")) return false; const D = ((c.deep = c.deep || {})[n] = c.deep[n] || { got: 0, tries: 0 }), d = depthOf(c, n), need = STEPS_IN[d]; D.last = c.year; D.tries += 1;
  if (!roll(deepOdds(c, n))) { P(L, "You worked on " + n + " all year and wrote down what did not work, so that nobody after you has to try it again.", "n"); return true; } D.got += 1; if (D.got < need) { P(L, "You have come a little further with " + n + ". " + D.got + " of " + need + " steps.", "g"); return true; }
  D.done = c.year; c.blood = { ...(c.blood || {}), [n]: d + 1 }; P(L, n + " has become stronger in you: " + DEPTHS[d + 1][0].toLowerCase() + ". " + DEPTHS[d + 1][1] + " Children who are born from now on begin where you are.", "e"); chron(c, { cat: "people", line: c.name, txt: c.name + " develops the " + n + " of the family one step further." }); return true;
}
scenes({
  "rel:found": { who: false, head: "A NEW RELEASE", t: (c, s) => "What should become of " + s.rel + "?", ok: (c, s) => (c.natures || []).includes(s.rel) && bloodRels(c)[s.rel] === undefined,
    d: (c, s) => "You are the only one in " + (c.rogue ? "your family" : vName2(c.village)) + " who can do this. The medics say that it can be brought into the blood, with a year of seals and very strange tea. Then it would be a kekkei genkai, and children could be born with it. Other people would want them.",
    a: [
      { t: "Bring it into the family", lean: { bold: 1 }, s: "Your children can have it. It grows stronger over generations.", e: (c, L, s) => { bindRel(c, L, s.rel); c.health = cl(c.health - 6); } },
      { t: "Teach it to others in the village", lean: { trust: 1, kind: 1 }, can: (c) => !c.rogue, s: "It will belong to nobody. Your name stays with it.", e: (c, L, s) => { c.standing = cl((c.standing || 0) + 14); note(c, "taught", { who: "the village", what: s.rel }); const P2 = partsOf(s.rel), l = (c.team || []).filter((t) => living(t)).slice(0, 2); l.forEach((t) => { t.rel = cl((t.rel || 50) + 8); }); P(L, "Your village teaches it now. Eleven people came to the first lesson, and three of them could do it after two years. In the archive there is a scroll with your name on it, next to the ones about " + P2[0] + " and " + P2[1] + " Release.", "e"); } },
      { t: "Keep it to yourself", lean: { trust: -1 }, s: "You can still decide later, on the page about your releases.", e: (c, L, s) => { P(L, "You have told nobody how it is done. If it stays like that, nobody will be able to do it after you.", "n"); } },
    ] },
});
onYear("releases and what they are made of", (c, L) => {
  if (c.watching) return; const had = (c.natures || []).slice(); if (keepRule(c) && L) { const got = c.natures.filter((n) => !had.includes(n)); if (got.length && c.age >= 8) P(L, "You can use " + and(got) + " Release as well. It was in your blood together with the other one all the time.", "g"); }
  (c.kids || []).forEach((k) => { if (k.cameOf && k.age === 8 && !k.cameTold) { k.cameTold = 1; const n = k.cameOf[0]; P(L, k.name + " has " + n + ", which is made of " + and(partsOf(n)) + ". The chakra paper showed all of them at once, and nobody in the room had seen that before.", "e"); chron(c, { cat: "people", line: c.name, big: true, txt: k.name + " is born with " + n + ", out of the releases of both families." }); } });
});
/* what you worked on is not lost. The next one begins with what was written down */
onHeir("releases of the family", (old, nc) => { nc.join = null; nc.deep = {}; nc.found = {}; keepRule(nc); if (old.join && old.join.got >= 2 && canJoin(nc).includes(old.join.n)) nc.join = { n: old.join.n, got: Math.min(3, Math.floor(old.join.got / 2)), tries: 0 }; });
provide("relRule", keepRule);
export { DEPTHS, MOST, OLD, depthOf };
