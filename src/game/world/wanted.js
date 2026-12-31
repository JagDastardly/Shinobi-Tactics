/* The people on the bounty board (Update 23). Before, there were four new names every year, and nobody had ever heard of them.
   They are people now. Each of them has left a village in a certain year and for a certain reason, and stays on the board, growing older and better, until you or somebody else stops them.
   People whom you know and who have left their village stand there as well: somebody who betrayed your brother, a classmate, an enemy who got away (systems/cast.js, outlaws).
     rollBounties(c)     once a year. c.bounties: [{ name, g, rank: "A", key: who fights like that, from: "Kirigakure", vid, pay, lvl, why, who: 1 if you know them }]
     overBounty(c, b, how)   "dead", "taken" or "away"
   c.wantedL keeps those whom you do not know: { name, g, b, vid, lvl, y, why } */
import { pick, randName, roll, rr } from "../core/helpers.js";
import { tierOf } from "../core/grades.js";
import { mostAt } from "../core/grown.js";
import { placeOf } from "../core/facts.js";
import { hasDied } from "../core/records.js";
import { VILLAGES } from "../data/villages.js";
import { newsItem } from "../data/shinobi.js";
import { greatWarAt, villageExists } from "./kagelines.js";
import { vName2 } from "./incidents.js";
import { ask } from "../systems/registry.js";

/* what they have done. {v}: the village, {y}: the year, {pl}: a place in that country */
const DID = [
  { k: "gate", t: "Killed a guard at the gate of {v} in {y}, and ran." }, { k: "maps", t: "Left {v} in {y}, and sells maps of its border to whoever pays for them." }, { k: "scroll", t: "Left {v} in {y} with a scroll from the archive." }, { k: "robber", t: "Left {v} in {y}, and has robbed couriers near {pl} since then." }, { k: "mill", t: "Burned down a mill near {pl} in {y}, and ran." }, { k: "money", t: "Killed somebody in {v} in {y}, in a quarrel about money." },
  { k: "toll", t: "Left {v} in {y}, and takes money from everybody who uses the road near {pl}." }, { k: "kidnap", t: "Kidnapped the son of a merchant near {pl} in {y}." }, { k: "prison", t: "Broke out of the prison of {v} in {y}." }, { k: "deserter", war: 1, t: "Ran away during the war, in {y}, and robbed farmers near {pl}." }, { k: "spy", t: "Was paid by another village for years, and left {v} in {y} before anybody could prove it." },
];
const TIER = tierOf, PAY = { C: [40, 90], B: [90, 220], A: [220, 560], S: [500, 1100] };
const keyOf = (p) => { const l = p.lvl; return l < 32 ? "genin" : l < 46 ? "chunin" : p.vid === "kiri" && l >= 50 && p.name.length % 3 === 0 ? "swordsman" : p.vid === "suna" && l >= 54 && p.name.length % 3 === 0 ? "puppet" : l < 60 ? "hunter" : "missing"; };
const hash = (t) => { let h = 7; for (const x of String(t)) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h; };
const pay = (p) => { const [a, b] = PAY[TIER(p.lvl)]; return (a + (hash(p.name) % (b - a))) * 1000; };
function make(c, lvl) {
  const l = VILLAGES.filter((v) => villageExists(c, v.id) && !(v.id === c.village && roll(50))), v = l.length ? pick(l) : null, g = roll(58) ? "m" : "f", years = rr(1, 7), y = c.year - years, war = [0, 1, 2, 3].some((i) => greatWarAt(y - i)), did = pick(DID.filter((d) => (!d.war || war) && (v || !d.t.includes("{v}")))), pl = v ? placeOf({ village: v.id }) : "the river";
  let name = randName(g); for (let i = 0; i < 12 && ((c.wantedL || []).some((p) => p.name === name) || ask("whoIs", c, name)); i++) name = randName(g);
  return { name, g, b: c.year - rr(20, 38), vid: v ? v.id : null, lvl, y, why: did.t.replace("{v}", v ? vName2(v.id) : "").replace("{y}", y).replace("{pl}", pl), d0: { k: did.k, y, pl } };
}
export function rollBounties(c) {
  /* the same person can stand in several lists, and has died if one of them says so */ (c.strays || []).forEach((p) => { if (p && p.alive !== false && hasDied(c, p.name)) { p.alive = false; if (!p.died) p.died = c.year; } });
  const B = c.wantedL = (c.wantedL || []).filter((p) => { if (hasDied(c, p.name)) return false; const age = c.year - p.b; if (age < 58 && !roll(10)) return true; if (age < 58 && roll(35)) newsItem(c, p.name + ", who had been wanted since " + p.y + ", has been caught near " + placeOf({ village: p.vid || c.village }) + ".", "BINGO BOOK"); return false; });
  B.forEach((p) => { if (c.year - p.b < 34 && roll(60)) p.lvl = Math.min(mostAt(c.year - p.b), p.lvl + rr(0, 2)); });
  /* one of each kind, so that there is somebody for everybody */
  [[22, 40], [45, 57], [60, 72], [75, 86]].forEach(([a, b]) => { if (!B.some((p) => p.lvl >= a - 2 && p.lvl <= b + 1) && B.length < 5) B.push(make(c, rr(a, b))); });
  const own = (ask("outlaws", c, { lvl: 18 }) || []).filter((x, i, a) => a.findIndex((q) => q.name === x.name) === i).slice(0, 3), all = own.map((x) => ({ name: x.name, g: x.g, vid: x.from, lvl: x.lvl, why: x.why, who: 1 })).concat(B.filter((p) => !own.some((x) => x.name === p.name)).slice(0, 5));
  return all.sort((a, b) => a.lvl - b.lvl).map((p) => ({ name: p.name, g: p.g, rank: TIER(p.lvl), key: keyOf(p), from: p.vid ? vName2(p.vid) : "no village", vid: p.vid || null, pay: ask("worthOf", p) || pay(p), lvl: p.lvl, why: p.why, ...((q) => (q ? { by: q.n, byWhy: q.why } : {}))(p.who ? ask("bynameOf", c, p.name) : ask("byname", c, p)), ...(p.who ? { who: 1 } : {}) }));
}
export function overBounty(c, b, how) {
  if (!b || how === "away") return; c.wantedL = (c.wantedL || []).filter((p) => p.name !== b.name); if (b.who) ask(how === "taken" ? "castHeld" : "castDead", c, b.name, how === "taken" ? "was brought to prison by " + c.name : "was killed by " + c.name + " for the bounty");
}
