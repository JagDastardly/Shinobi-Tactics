/* The ten rare arts of a family (data/farArts.js). Something has to be true of the family first. After that each of them is an
   ordinary path: hear of it, work at it for years, face a trial. Whatever a family has reached once, every later life of it can
   look for, whether or not the rest is still true.
     c.far     { name: year } what you can do            c.farKin  { id: year } what somebody in the family could do
     c.farOk   { id: year } what the family has done or was born with that opens one (FOUND, and the illusions)
     c.famNats, c.famDisc, c.famTrade   the releases, the halves and the last trade that the family had before you */
import { P, cl, learn, roll } from "../core/helpers.js";
import { selfGenes } from "../core/kin.js";
import { NATURES } from "../data/natures.js";
import { MOVES, JUTSU } from "../data/jutsu.js";
import { FAR, FOUND } from "../data/farArts.js";
import { PATHS, ROADS, lead, trails } from "./paths.js";
import { queueScene, scenes } from "./scenes.js";
import { onHeir, onYear } from "./registry.js";
import { levelOf } from "../data/house.js";
import { addTitle } from "../world/kagelines.js";
import { newsItem } from "../data/shinobi.js";
import { firstName } from "../core/text.js";

const has = (c, ...n) => n.every((x) => (c.natures || []).includes(x)), fam = (c, x) => has(c, x) || (c.famNats || []).includes(x), half = (c, x) => !!(c.disc || {})[x] || !!(c.famDisc || {})[x];
const shrine = (c) => levelOf(c, "shrine"), near = (c) => !!c.sibling && !!c.sibling.twin && c.sibling.alive !== false && !c.sibling.dead;
/* the checks behind `asks`, in the same order */
export const CHECKS = {
  typhoon: [(c) => has(c, "Wind", "Water"), (c) => !!c.myClan], tempest: [(c) => has(c, "Wind", "Water", "Lightning"), (c) => ["Wind", "Water", "Lightning"].filter((n) => (c.famNats || []).includes(n)).length >= 2],
  glass: [(c) => has(c, "Fire", "Earth", "Water"), (c) => !!c.career && c.career.id === "smith" && c.famTrade === "smith"], meteor: [(c) => has(c, "Fire", "Earth", "Lightning"), (c) => shrine(c) >= 3],
  yinyang: [(c) => half(c, "yin"), (c) => half(c, "yang")], smoke: [(c) => !!(c.farOk || {}).smoke], ketsu: [(c) => !!(c.farOk || {}).ketsu], wild: [(c) => !!(c.farOk || {}).wild],
  wound: [(c) => !!(c.farOk || {}).wound], twin: [(c) => !!c.sibling && !!c.sibling.twin, (c) => near(c) && c.rank >= 2],
};
export const nameOf = (id) => FAR[id].nat || FAR[id].own;
export const before = (c, id) => !!(c.farKin || {})[id];
export const met = (c, id) => CHECKS[id].map((f) => !!f(c));
/* { id, n, d, done, kin, asks: [[text, true]] } of everything that has begun to be possible for this family */
export function within(c) { return Object.keys(FAR).map((id) => { const m = met(c, id); return { id, n: FAR[id].n, d: FAR[id].d, done: !!(c.far || {})[nameOf(id)], kin: before(c, id), asks: FAR[id].asks.map((t, i) => [t, m[i]]) }; }).filter((x) => x.done || x.kin || x.asks.some((a) => a[1])); }
export const total = Object.keys(FAR).length;

const UP = { typhoon: { nin: 4, cha: 3 }, tempest: { nin: 5, cha: 3 }, glass: { con: 5, nin: 3 }, meteor: { nin: 5, cha: 3 }, yinyang: { gen: 5, con: 4 }, smoke: { spd: 5, con: 3 }, ketsu: { gen: 5, con: 3 }, wild: { tai: 5, str: 4 }, wound: { gen: 6 }, twin: { tai: 4, con: 4 } };
const KIND = { yinyang: ["legend", 60], meteor: ["rare", 54], tempest: ["rare", 52], wound: ["hard", 38], twin: ["hard", 44] }, STAT = { typhoon: "cha", tempest: "nin", glass: "con", meteor: "cha", yinyang: "gen", smoke: "con", ketsu: "gen", wild: "con", wound: "gen", twin: "con" };
Object.entries(FAR).forEach(([id, F]) => {
  const [k, pw] = KIND[id] || ["hard", 48]; PATHS[id] = F;
  ROADS[id] = { k, pw, power: "far", look: 0.3, stern: id === "yinyang" ? 21 : k === "rare" ? -10 : 11, step: 5, goes: 3, from: id === "wound" ? 10 : 16, ask: STAT[id], near: () => 6,
    can: (c) => !(c.far || {})[nameOf(id)] && !c.canonId && (before(c, id) || met(c, id).every(Boolean)), has: (c) => !!(c.far || {})[nameOf(id)], head: (c) => (before(c, id) ? 0.2 : 0),
    grant: (c, L) => {
      c.far = { ...(c.far || {}), [nameOf(id)]: c.year }; c.farKin = { ...(c.farKin || {}), [id]: (c.farKin || {})[id] || c.year }; if (F.nat && !(c.natures || []).includes(F.nat)) c.natures = (c.natures || []).concat([F.nat]);
      Object.entries(UP[id]).forEach(([s, n]) => { c.stats[s] = cl(c.stats[s] + n); }); if (id === "wild" || id === "twin") c.health = cl(c.health + 15); P(L, F.did, "e"); (JUTSU[nameOf(id)] || []).forEach(([n]) => MOVES[n] && learn(c, L, n)); addTitle(c, F.n);
      newsItem(c, c.name + " has been seen using " + (F.nat || "an art called " + F.own) + ". " + (before(c, id) && (c.farKin || {})[id] < c.year ? "Somebody in the family could do it before." : "Nobody alive had seen it."), "BINGO BOOK", true);
    } };
});

/* a release, a half or a trade stays known to the family */
onHeir("what the family knew of rare arts", (old, nc) => {
  nc.farKin = { ...(old.farKin || {}) }; nc.farOk = { ...(old.farOk || {}) }; nc.famNats = [...new Set([].concat(old.famNats || [], (old.natures || []).filter((n) => NATURES.includes(n)), ((old.spouse || {}).natures || []).filter((n) => NATURES.includes(n))))];
  nc.famDisc = { ...(old.famDisc || {}), ...(old.disc || {}) }; if (old.career) nc.famTrade = old.career.id; else if (old.famTrade) nc.famTrade = old.famTrade; delete nc.far;
});

/* what may come to somebody's door */
const FITS = { smoke: (c) => c.age >= 20 && c.age <= 60 && !c.rogue && c.rank >= 2, ketsu: (c) => c.age >= 22 && c.age <= 60 && c.rank >= 3, wild: (c) => c.age >= 22 && c.age <= 60 && !c.rogue };
const heavy = (c, s) => c.farSeen && c.farSeen[s];
onYear("what comes to the door", (c, L) => {
  if (c.canonId || c.alive === false) return;
  /* now and then a brother or sister turns out to be a twin. Decided once, while they are small */
  if (c.age === 3 && c.sibling && c.sibling.alive !== false && c.sibling.twin === undefined) { c.sibling.twin = roll(7); if (c.sibling.twin) { if (c.sibling.g === c.gender) c.sibling.genes = selfGenes(c); P(L, "People have begun to mix up you and " + firstName(c.sibling.name) + ". You are twins" + (c.sibling.g === c.gender ? ", and even your parents look twice." : ", and you finish each other's sentences."), "g"); } } const ok = c.farOk || {};
  if (c.age === 9 && !ok.wound && (c.stats.gen || 0) >= 12 && roll(2)) { c.farOk = { ...ok, wound: c.year }; queueScene(c, "far:born", {}); return; }
  for (const id of Object.keys(FITS)) if (!ok[id] && !heavy(c, id) && !before(c, id) && FITS[id](c) && Math.random() < 0.0016) { if (queueScene(c, "far:" + id, {})) { c.farSeen = { ...(c.farSeen || {}), [id]: c.year }; return; } }
  /* when everything is true, the family hears of it within a few years without having to ask the right people */
  if (c.age >= 16) for (const id of Object.keys(FAR)) if (Math.random() < 0.12 && !trails(c).leads[id] && lead(c, id)) return;
});
function pay(c, e) { if (e.h) c.health = cl(c.health + e.h, 5); if (e.st) c.standing = cl((c.standing || 0) + e.st); if (e.inf) c.infamy = cl((c.infamy || 0) + e.inf); if (e.y) c.ryo = Math.max(0, c.ryo + e.y); }
const defs = {}; Object.entries(FOUND).forEach(([id, S]) => { defs["far:" + id] = { who: false, head: S.head, t: S.t, d: () => S.d, a: (c) => S.a.map(([t, s, txt, e]) => ({ t, s, can: !e.y || c.ryo >= -e.y, e: (x, L) => { pay(x, e); if (e.yes) { x.farOk = { ...(x.farOk || {}), [id]: x.year }; } P(L, txt, e.yes || e.st > 0 ? "g" : "n"); if (e.yes) P(L, "Your family may be able to learn something from this later. It is under Hidden Arts.", "g"); } })) }; });
defs["far:born"] = { who: false, head: "AT NIGHT", t: "You dreamed of fire", d: () => "You dreamed that the house was burning. In the morning whoever sleeps in the next room had a burn on the arm, and there had been no fire. It is not the first time that something like this has happened.",
  a: [{ t: "Tell your parents", s: "They will look for somebody who knows about it", e: (c, L) => { P(L, "You told your parents. They asked a medic, and the medic said that your illusions are so strong that a body believes them. You can learn to control it when you are a little older.", "g"); } }, { t: "Say nothing, and sleep in the shed", s: "Nobody will be hurt: −6 health", e: (c, L) => { c.health = cl(c.health - 6, 5); P(L, "You slept in the shed until winter. Then your parents found you there with a fever, and you had to tell them after all. A medic says that your illusions are so strong that a body believes them, and that you can learn to control it.", "n"); } }] };
scenes(defs);
