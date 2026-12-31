/* Land, then a house, then a clan. Buying and building, what a clan is for, how its blood grows, and handing it on.
   The buildings are in data/house.js, the choices about blood in data/blood.js. */
import { cut } from "./cuts.js";
import { MOST_RELEASES, fits, roadsOf, roomOf } from "../core/clanRel.js";
import { CALLINGS, callingOf } from "../data/powers.js";
import { depthOf } from "../core/relblood.js";
import { P, cl, learn, money } from "../core/helpers.js";
import { moved } from "../core/mind.js";
import { CALLING_FX } from "../core/growth.js";
import { GROW, WAYS } from "../data/blood.js";
import { PLOT, ROOMS, archOf, atHome, bornHouse, costOf, houseSum, houseWord, levelOf, levels, worksOf } from "../data/house.js";
import { MIXES } from "../data/realm.js";
import { JOINED, NATURE_OF, partsOf } from "../data/natures.js";
import { CLANS } from "../data/villages.js";
import { KG_KINDS, kgMoves, kgStageName, registerClanKG } from "../clans/founding.js";
import { chron } from "../world/chronicle.js";
import { clanAt } from "../clans/realm.js";
import { bornClan, clanRankIdx } from "../clans/ladder.js";
import { GEAR_BONUS, onHeir, onYear } from "./registry.js";
import { basic, canPass, joins, spouseNats } from "../core/affinity.js";

void GEAR_BONUS; void CALLING_FX;
/* ---- land ---- */
export const FOUND_COST = 200000, HOUSE_AT = 3, EVERY = 3;
export const landBlock = (c) => (c.house ? "Yours already" : c.clan !== "Civilian-born" && !c.myClan ? "Your clan has a compound" : c.rank < 2 && !c.rogue ? "Nobody sells land to an Academy student" : c.ryo < PLOT ? "You cannot pay for it" : null);
export function buyLand(c, L) { if (landBlock(c)) return false; c.ryo -= PLOT; c.house = { rooms: {}, log: [], gen: 0, own: true, y0: c.year }; P(L, "You bought a piece of land behind the tannery for " + money(PLOT) + ". It is the cheapest in the village, and it belongs to your clan now.", "e"); return true; }
/* ---- building ---- */
export const freeWorks = (c) => ((c.house || {}).credit || 0);
export function buildBlock(c, id) {
  const h = c.house; if (!h) return "You need some land first"; if ((h.hurt || {})[id]) return "It has to be repaired first"; if (levelOf(c, id) >= 3) return "Finished"; if (!atHome(c)) return "You cannot go home"; if (bornClan(c) && clanRankIdx(c) < 3) return "The elders decide, until you are a War Captain"; if (freeWorks(c)) return null;
  const wait = EVERY - (archOf(c) >= 2 ? 1 : 0); if ((h.gen || 0) >= worksOf(c)) return (worksOf(c) === 4 ? "Four" : "Three") + " works in a lifetime. Leave some for whoever is next"; if (h.y && c.year - h.y < wait) return "The builders are still at it for " + (wait - c.year + h.y) + " more year" + (wait - c.year + h.y === 1 ? "" : "s"); if (c.ryo < costOf(c, id)) return "You cannot pay for it"; return null;
}
export function build(c, L, id) {
  if (buildBlock(c, id)) return false; const h = c.house, free = freeWorks(c) > 0; const cost = free ? 0 : costOf(c, id); if (free) h.credit -= 1; else { c.ryo -= cost; h.gen = (h.gen || 0) + 1; h.y = c.year; } h.rooms[id] = levelOf(c, id) + 1; const l = h.rooms[id]; h.log = (h.log || []).concat([{ id, l, by: c.name, y: c.year }]).slice(-40);
  P(L, ROOMS[id].n + ". " + (cost ? money(cost) + ". " : "") + (l === 1 ? ROOMS[id].d : l === 2 ? "It has been rebuilt from the ground up." : "It cannot be made any better now.") + " " + ROOMS[id].say[l - 1], "e");
  c.standing = cl(c.standing + 2); const n = levels(c); if ([3, 9, 16, 24].includes(n)) chron(c, { cat: "people", line: c.name, txt: "The compound of " + (c.myClan ? "the " + c.myClan.name : "the family of " + c.name) + ": " + houseWord(n).toLowerCase() }); return true;
}
/* ---- founding ---- what is still missing: [done, words] */
const known = (c) => !!(c.street || {}).vouch || (c.upsets || 0) >= 6 || new Set([...(c.defeated || []), ...(c.legendaryKills || [])]).size >= 1;
export const foundNeeds = (c) => [[!!c.house && levels(c) >= HOUSE_AT, "Three works done on land of your own (" + levels(c) + " of " + HOUSE_AT + ")"], [c.rank >= 4 || known(c), "Be a Jonin, or be known for a fight"], [c.age >= 18, "Be eighteen"], [c.ryo >= FOUND_COST, money(FOUND_COST) + " for the register, the seal and the party"]];
export const canFound = (c) => !c.myClan && !bornClan(c) && foundNeeds(c).every(([ok]) => ok);
/* ---- blood ---- */
export function growBlock(c) {
  const mc = c.myClan; if (!mc) return "No blood of your own"; const kind = KG_KINDS.find((k) => k.id === mc.kg.kind) || KG_KINDS[0], st = mc.kg.stage || 0, last = kind.stages.length - 2; if (st > last) return "It is complete"; if (c.grewBlood) return "Once in a lifetime. The next step is for somebody who comes after you";
  const g = st === last ? GROW[2] : GROW[st]; if ((mc.heirs || 0) < g.heirs) return "It needs " + (g.heirs - (mc.heirs || 0)) + " more generation" + (g.heirs - (mc.heirs || 0) === 1 ? "" : "s"); if (levelOf(c, "shrine") < g.shrine) return "The shrine has to be level " + g.shrine; if (((c.bt || {}).n || 0) < g.bt) return "It takes " + g.bt + " breakthroughs"; return null;
}
export const growCost = (c) => { const mc = c.myClan, kind = KG_KINDS.find((k) => k.id === mc.kg.kind) || KG_KINDS[0], st = mc.kg.stage || 0; return st >= kind.stages.length - 2 ? GROW[2].bt : (GROW[st] || GROW[2]).bt; };
/* The releases that run in the family (core/clanRel.js has the rules). Most families have two. A third one has room only when the family has come far, and there are three ways to come far.
   A new one has to come from somebody: from you, or from the family you married into */
export const releasesOf = (c) => ((c.myClan || {}).kg || {}).nats || [];
const howFar = (c) => { const kg = c.myClan.kg, last = (KG_KINDS.find((k) => k.id === kg.kind) || KG_KINDS[0]).stages.length - 1; return { complete: (kg.stage || 0) >= last, shrine: levelOf(c, "shrine"), depth: kg.rel ? depthOf(c, kg.rel) : undefined, heirs: c.myClan.heirs || 0 }; };
export const relRoads = (c) => ((c.myClan || {}).kg ? roadsOf(c.myClan.kg, howFar(c)) : []);
export function relSlots(c) { const kg = (c.myClan || {}).kg; return kg ? roomOf(kg, howFar(c)) : 0; }
export const relFrom = (c) => { const have = releasesOf(c), s = c.spouse; return basic((c.inborn || []).concat(c.natures || [], s ? s.nats || spouseNats(s, c.village) : [], NATURE_OF[(c.kin || {}).half] || [])).filter((n) => !have.includes(n)); };
export const relNext = (c) => (releasesOf(c).length < relSlots(c) ? null : releasesOf(c).length >= MOST_RELEASES ? "Three is as many as a family can pass on" : "A third release needs a family that has come far");
/* the kekkei genkai that this family could take in: one that you have, if what it is made of has room. Three that have become one take the place of two */
export const joinFrom = (c) => { const kg = (c.myClan || {}).kg; if (!kg) return []; const has = joins(kg); return canPass(c).filter((n) => n !== has && fits(n, kg.kind) && (!has || partsOf(n).length > partsOf(has).length) && new Set(releasesOf(c).concat(partsOf(n))).size <= relSlots(c)); };
export function addRelease(c, L, n) {
  if (JOINED.includes(n)) { const kg = (c.myClan || {}).kg; if (!joinFrom(c).includes(n)) return false; kg.rel = n; c.blood = { ...(c.blood || {}), [n]: depthOf(c, n) }; kg.nats = [...new Set((kg.nats || []).concat(partsOf(n)))]; registerClanKG(c); P(L, n + " runs in the blood of the " + c.myClan.name + " now. Children who are born from today on will have it, and so will your heir.", "e"); chron(c, { cat: "people", line: c.name, txt: c.name + " passes " + n + " on to the " + c.myClan.name + "." }); return true; }
  const kg = (c.myClan || {}).kg; if (!kg || relNext(c) || !relFrom(c).includes(n)) return false; const before = joins(kg), first = !(kg.nats || []).length; kg.nats = (kg.nats || []).concat([n]); kg.hold = { ...(kg.hold || {}), [n]: 0 }; registerClanKG(c); const now = joins(kg);
  P(L, n + " Release runs in the blood of the " + c.myClan.name + " now" + (first ? "" : ", together with " + kg.nats.slice(0, -1).join(" and ")) + ". " + (first ? "Your children will be born with it." : "Not every child will have it at first. The longer it is in the family, the surer it is."), "e"); if (now && now !== before) gotJoined(c, L, now); return true;
}
function gotJoined(c, L, rel) { if ((c.natures || []).includes(rel)) return; c.natures = (c.natures || []).concat([rel]); P(L, "The two releases in the blood have joined. You have " + rel + ", and so will everybody who comes after you.", "e"); }
/* from the invention page: the first one, for a clan that was founded before anybody asked */
export const setReleases = (c, L, list) => (releasesOf(c).length ? false : addRelease(c, L, (list || []).find((n) => relFrom(c).includes(n))));
export function setLook(c, look) { const kg = (c.myClan || {}).kg; if (!kg) return; kg.look = { ...(kg.look || {}), ...look }; registerClanKG(c); }
/* whose blood could run with yours: the clan you married into, or the one your other parent came from */
export const mixWith = (c) => [(c.spouse || {}).clan, (c.kin || {}).half].find((n) => n && MIXES[n] && !c.myClan.kg.mix) || null;
/* families from before there were callings say once what they use their blood for */
export function setCalling(c, L, k) { const kg = (c.myClan || {}).kg; if (!kg || kg.calling || !CALLINGS[k]) return false; kg.calling = k; registerClanKG(c); P(L, "From now on, the " + c.myClan.name + " are known for one thing. " + CALLINGS[k].d, "e"); return true; }
/* the price called Temper: whoever uses the blood in many fights gets sterner, and quicker to act (data/blood.js) */
onYear("what the blood asks for", (c, L) => {
  const kg = (c.myClan || {}).kg, n = (c.wins || 0) + (c.losses || 0), was = c.bloodW === undefined ? n : c.bloodW; c.bloodW = n; if (!kg || kg.cost !== "temper" || c.watching || c.alive === false || n - was < 3) return; const why = "You used the blood of your family in many fights", a = moved(c, "kind", -0.5, why), b = moved(c, "wait", -0.5, why);
  if ((a || b) && c.year - (c.bloodY || -9) >= 6) { c.bloodY = c.year; P(L, "You lose your temper more easily than you used to. It comes from the blood of the " + c.myClan.name + ", because you have used it in so many fights.", "n"); }
});
export function growBlood(c, L, how) {
  const [way, also] = String(how).split(":"); if (way === "more" && (!CALLINGS[also] || c.myClan.kg.also || callingOf(c.myClan.kg) === also)) return false; if (growBlock(c) || !WAYS[way] || (way === "mixed" && !mixWith(c))) return false; const kg = c.myClan.kg; if (way === "more") { kg.calling = callingOf(kg); kg.also = also; } if (way === "mixed") { kg.mix = MIXES[mixWith(c)]; kg.mixOf = mixWith(c); } c.bt.n -= growCost(c); kg.stage = (kg.stage || 0) + 1; kg.ways = (kg.ways || []).concat([way]); c.grewBlood = c.year; registerClanKG(c); const mv = kgMoves(kg)[kg.stage];
  learn(c, L, mv.name, "Nobody in your family has ever been able to do this before you."); P(L, kg.name + ": " + kgStageName(kg).toLowerCase() + ". " + WAYS[way].n + ". " + WAYS[way].d, "e"); if (kg.cost === "sight") { c.eyeStrain = (c.eyeStrain || 0) + 1; P(L, "Your eyes have become worse. You cannot see things that are far away clearly anymore.", "b"); }
  if (kg.kind === "dojutsu") cut(c, { k: "owneye" + kg.stage, head: "THE BLOOD OF THE " + c.myClan.name.toUpperCase(), t: kgStageName(kg), frames: [{ txt: "You have trained until your eyes hurt. When you open them again, you see something that nobody in your family has ever seen.", pic: "land train|dawn||me 500 resolved|shot eye own mastery||", k: "e" }] });
  { const rel = joins(kg); if (rel) gotJoined(c, L, rel); }
  chron(c, { cat: "people", line: c.name, big: true, txt: "In " + c.name + ", the blood of the " + c.myClan.name + " goes further than it had." }); return true;
}
/* ---- what the clan is for ---- */
export const callingBlock = (c) => (c.myClan && c.myClan.called === c.name + c.birthYear ? "Once in a lifetime" : null);
onYear("the clan", (c, L) => {
  if (!c.house && !c.canonId && bornClan(c)) c.house = bornHouse((CLANS.find((x) => x.n === c.clan) || {}).b, (clanAt(c, c.clan) || {}).p);
  const d = (c.myClan || {}).doctrine; if (d === "merchant") c.ryo += 30000 + levels(c) * 6000; if (d === "service") c.standing = cl(c.standing + 2); void L;
  const w = houseSum(c, "warm"); if (w && c.age > 3) { [c.spouse].concat(c.team || [], [c.sensei]).forEach((p) => { if (p && p.alive !== false && p.rel !== undefined && p.rel > 40) p.rel = cl(p.rel + w); }); (c.kids || []).forEach((k) => { if (!k.dead && !k.estranged && k.age < 20) k.bond = cl((k.bond || 60) + w); }); }
});
onHeir("the compound", (old, nc) => { if (!old.house) return; nc.house = { ...old.house, rooms: { ...old.house.rooms }, log: (old.house.log || []).slice(), gen: 0, y: 0, hurt: { ...(old.house.hurt || {}) } }; const keep = houseSum(old, "keep"); if (keep) nc.ryo = Math.round((old.ryo || 0) * (0.35 + keep)) + 50000; });
/* a save from before there was land to build on */
export function settleClan(c) {
  if (c.myClan) { const mc = c.myClan, kind = KG_KINDS.find((k) => k.id === mc.kg.kind) || KG_KINDS[0]; mc.good = mc.good || [kind.stat, kind.stat === "int" ? "gen" : kind.stat === "gen" ? "int" : kind.stat === "tai" ? "str" : "cha"]; mc.crest = mc.crest || "moon"; mc.kg.iris = mc.kg.iris || "petal"; mc.kg.ways = mc.kg.ways || Array(mc.kg.stage || 0).fill("deep"); c.house = c.house || { rooms: {}, log: [], gen: 0, own: true, credit: Math.max(3, Math.min(8, mc.compound || 0)) }; }
  else if (!c.house && c.clan !== "Civilian-born" && !c.canonId) c.house = bornHouse((CLANS.find((x) => x.n === c.clan) || {}).b);
}
