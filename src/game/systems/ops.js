/* Secret work for ANBU, and what somebody without a village lives from (Update 23).
   Before, these were two fixed lists. Nobody in them had a name, nothing happened to anybody, and the tenth time was like the first.
   Every piece of work begins with something that is true in this world now, has somebody in it who can be looked at, and ends with a decision.
     fillOps(c)          once a year: c.ops = { y, side: "anbu" | "rogue", l: [{ k: kind, n, g, vid, lvl, ... }] }
     opsNow(c)           what is open this year
     startOp(game, i)    begins it, with a fight or with the decision at once
     opFought            after the fight (actions/battleOutcome.js). It leads to the decision
   kind(k, { side, t: title, d: what it is about, find(c): what it needs from this world, or null if there is nothing like it, fight: { open, title, by }, lose, scene })
   What it does to people goes through systems/cast.js, and what it does between villages through world/friction.js, so everybody else knows about it as well. */
import { P, cl, money, pick, power, roll, rr } from "../core/helpers.js";
import { note, placeOf, townOf } from "../core/facts.js";
import { leanOf } from "../core/lean.js";
import { moved } from "../core/mind.js";
import { firstName } from "../core/text.js";
import { learn, tie, webPerson } from "../core/web.js";
import { CLANS } from "../data/villages.js";
import { TEMPERS } from "../data/gifts.js";
import { NEXT_TO } from "../data/neighbors.js";
import { isWoman } from "../data/looks.js";
import { NAMED, freshName, newsItem, rankLabel } from "../data/shinobi.js";
import { here, orgNow } from "../world/figures.js";
import { lvlOf } from "../world/calendar.js";
import { chron } from "../world/chronicle.js";
import { alive as villagesNow, fighting, leaderOf, likeFolk, pairsOf, press, reasonsFor } from "../world/friction.js";
import { seatHidden, vName2 } from "../world/incidents.js";
import { landOf } from "../world/lands.js";
import { AG } from "../world/minds.js";
import { remember } from "../world/memory.js";
import { bond } from "./arcs.js";
import { beaten } from "./beaten.js";
import { startNemesis } from "./bitter.js";
import { castFate, castFor, castHeld, everywhere } from "./cast.js";
import { caughtOf, freed, heldNews } from "./caught.js";
import { jot, living } from "./peers.js";
import { everybody, grievedBy } from "./people.js";
import { person, taken } from "./roots.js";
import { ask, onYear, provide } from "./registry.js";
import { oddsWord, scenes, tryOdds } from "./scenes.js";

const F = (n) => firstName(n || ""), up = (t) => t.charAt(0).toUpperCase() + t.slice(1), hash = (s) => [...String(s)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7);
const PRO = [{ he: "he", him: "him", his: "his", himself: "himself" }, { he: "she", him: "her", his: "her", himself: "herself" }], W = (g) => PRO[g === "f" ? 1 : 0];
/* {N} name, {F} first name, {V} the other village, {H} your village, {he} and so on follow n and g. {K} the first name of a child, {k:he} what follows a child */
const fill = (t, x, c) => t.replace(/\{(k:)?(\w+)\}/g, (m, kid, k) => {
  if (k === "F") return F(x.n); if (k === "N") return x.n; if (k === "V") return vName2(x.vid); if (k === "H") return vName2((c || {}).village || x.home); if (k === "K") return F(x.kid); const w = W(kid ? x.kg : x.g)[k.toLowerCase()];
  return w ? (k[0] === "H" ? up(w) : w) : x[k] === undefined ? m : String(x[k]);
});
/* a reason that is put into a sentence can have {he} in it as well */
const say = (t, x, c) => { const s = fill(String(typeof t === "function" ? t(x, c) : t), x, c); return s.includes("{") ? fill(s, x, c) : s; };
const KINDS = {}; export const OPS = KINDS;
export const sideOf = (c) => (c.rogue ? "rogue" : c.anbu ? "anbu" : null);
export const opsNow = (c) => (c.ops && c.ops.y === c.year && c.ops.side === sideOf(c) ? c.ops.l : []);
const keyOf = (l) => (l < 30 ? "chunin" : l < 46 ? "hunter" : l < 60 ? "jonin" : "missing"), fee = (l) => Math.round((l * l * 60 + 30000) / 1000) * 1000;
const now = (c, k, data) => { c.scenes = [{ ...data, k, y: c.year }].concat((c.scenes || []).filter((x) => x.k !== k).slice(0, 1)); return true; };
const drop = (c, o) => { if (c.ops) c.ops.l = c.ops.l.filter((x) => x !== o && !(x.k === o.k && x.n === o.n)); c.opY = { ...(c.opY || {}), [o.k]: c.year }; };
/* what it does to you */
const stand = (c, n) => { c.standing = cl((c.standing || 0) + n); }, wicked = (c, n) => { c.infamy = cl((c.infamy || 0) + n); if (c.rogue) c.bingo = c.infamy > 80 ? "S" : c.infamy > 55 ? "A" : c.infamy > 30 ? "B" : "C"; }, dark = (c, n) => { c.darkDeeds = (c.darkDeeds || 0) + (n || 1); };
const earn = (c, n) => { const s = Math.round(n / 1000) * 1000; c.ryo = (c.ryo || 0) + s; return " +" + money(s); }, hurt = (c, a, b) => { const d = rr(a, b); c.health = cl(c.health - d, 3); return " −" + d + " health."; };
const served = (c, n) => { if (c.anbu) c.anbu.missions = (c.anbu.missions || 0) + 1; c.missions = (c.missions || 0) + 1; stand(c, n); }, kill = (c) => { c.kills = (c.kills || 0) + 1; };
const odd = (c, k, need, more) => Math.round(cl(54 + ((c.stats[k] || 0) - need) * 1.2 + (more || 0), 8, 93));
/* the other village has lost something that it needed */
function blow(c, vid, n) { const f = c.war && !c.rogue && (c.war.foes || []).find((q) => q.kind === "village" && q.key === vid && !q.out); if (f) { c.war.momentum = cl((c.war.momentum === undefined ? 50 : c.war.momentum) + n); return " The war is going a little better for your side."; } if (c.world && c.world.stability) c.world.stability[vid] = cl((c.world.stability[vid] === undefined ? 50 : c.world.stability[vid]) - n); return ""; }
/* the village that yours gets on with worst */
const foeVillage = (c, n) => { const p = pairsOf(c, c.village).filter((q) => q.F.n >= n || fighting(c, c.village, q.v.id)); return p.length ? p[0].v.id : null; };
const tone = (c, vid) => (fighting(c, c.village, vid) ? "Your village is at war with {V}." : (pairsOf(c, c.village).find((q) => q.v.id === vid) || { F: { n: 0 } }).F.n >= 60 ? "{V} is close to attacking your village." : "The two villages do not trust each other at the moment.");
const temperOf = (n) => TEMPERS[hash(n) % TEMPERS.length];
/* somebody from the bounty board whom you did not know. After this you do */
function known(c, x, more) {
  const w = (c.wantedL || []).find((p) => p.name === x.n); c.wantedL = (c.wantedL || []).filter((p) => p.name !== x.n); c.bounties = (c.bounties || []).filter((b) => b.name !== x.n); if (everywhere(c, x.n).length) { everywhere(c, x.n).forEach((p) => Object.assign(p, more)); return; }
  const why = String(x.why || "left the village").replace(/[.]$/, ""); (c.strays = c.strays || []).push({ name: x.n, g: x.g, gender: x.g, b: w ? w.b : c.year - rr(24, 40), lvl: x.lvl, vid: x.vid || null, left: (w && w.left) || (/\bin (\d{3,4})$/.exec(why) || [])[1] * 1 || null, rogue: true, alive: true, why: why.charAt(0).toLowerCase() + why.slice(1), did: why.charAt(0).toLowerCase() + why.slice(1), temper: temperOf(x.n), rel: 30, ...more });
}
/* somebody new who stays in your life */
function meet(c, o, k, why) { const w = person(c, { keep: 1, ...o }, taken(c)); w.rel = o.rel || 56; tie(c, c.name, w.name, k, why, { h: 0 }); return w; }
/* an enemy who has a reason. At most three at a time look for you */
export function hates(c, L, o, why, saying) { const p = { name: o.n, g: o.g, gender: o.g, vid: o.vid || null, rogue: false, clan: null, temper: o.temper || pick(["stubborn", "suspicious", "loyal", "patient", "blunt"]), age: o.age || rr(22, 40), y0: c.year, lvl: o.lvl || Math.round(cl(power(c) + rr(-14, 4), 24, 84)), rel: 4, alive: true, log: [], met: [] }; if ((c.foes || []).filter((q) => q.rv && !q.rv.over && living(q)).length >= 3) return null; c.foes = (c.foes || []).concat([p]); startNemesis(c, L, p, why, saying, rr(58, 74), o.pl || null); return p; }
const kind = (k, d) => { KINDS[k] = d; if (d.scene) scenes({ ["op:" + k]: { who: false, head: d.side === "anbu" ? "BEHIND THE MASK" : "THE OTHER WORK", faces: (c, s) => (d.face === false || !s.n ? [] : [{ n: s.n, g: s.g, vid: s.vid, rogue: k === "hunt" ? 1 : undefined }]), t: (c, s) => say(d.scene.t, s, c), d: (c, s) => say(d.scene.d, s, c), a: (c, s) => d.scene.a(c, s).filter(Boolean).map((o) => ({ ...o, t: say(o.t, s, c), s: o.s ? say(o.s, s, c) : o.s })) } }); };

/* ============================ ANBU ============================ */
kind("hunt", {
  side: "anbu", fight: { open: "You found {N} near {pl}. {He} drew {his} weapon as soon as {he} saw the mask.", title: "Missing-nin" }, lose: "{N} was better than you, and got away.",
  find: (c) => {
    const mine = (ask("outlaws", c, { lvl: 14 }) || []).filter((p) => p.from === c.village).map((p) => ({ n: p.name, g: p.g, vid: p.from, lvl: p.lvl, why: p.why, who: 1 })), rest = (c.wantedL || []).map((p) => ({ n: p.name, g: p.g, vid: p.vid, lvl: p.lvl, why: p.why })), top = power(c) + 16;
    const l = mine.filter((p) => p.lvl <= top), m = rest.filter((p) => p.lvl <= top), x = l.length && roll(75) ? pick(l) : m.find((p) => p.vid === c.village) || (m.length ? pick(m) : l[0]); return x ? { ...x, pl: placeOf({ village: x.vid || c.village }) } : null;
  },
  t: (x, c) => (x.vid === c.village ? "Bring back " : "Stop ") + x.n, d: "{why} The Kage wants {him} stopped, and nobody is supposed to know who did it.",
  scene: {
    t: "{N} has lost", d: (x) => (x.who ? "{F} is sitting against a tree near {pl} and cannot get up. {He} does not know that it is you behind the mask. The order only says that {he} must not get away." : "{N} is sitting against a tree near {pl} and cannot get up. The order only says that {he} must not get away."),
    a: (c, x) => { const p = everywhere(c, x.n)[0], rel = p ? (typeof p.rel === "number" ? p.rel : 40) : 0, o = Math.round(cl(rel * 0.75 + (leanOf({ temper: (p || {}).temper || temperOf(x.n) }).kind || 0) * 7 + ((c.stats.int || 0) - 40) * 0.3, 8, 88)); return [
      { t: "Take {him} to prison", s: "In {H}. You can visit {him} there.", lean: { trust: 0.5 }, e: (c2, L) => { castHeld(c2, x.n, "was brought to prison by ANBU"); known(c2, x, { st: "held", heldY: c2.year }); served(c2, 4); P(L, say("You brought {N} to the prison of {H}. Nobody was told who had caught {him}.", x, c2) + earn(c2, fee(x.lvl)), "g"); } },
      { t: "Kill {him}", breaks: "life", lean: { kind: -1 }, e: (c2, L) => { const near = grievedBy(c2, x.n); known(c2, x, {}); everywhere(c2, x.n).forEach((q) => { q.alive = false; q.diedY = c2.year; q.how = "was killed by ANBU near " + x.pl; if (q.log && q.b !== undefined) jot(c2, q, q.how, "death"); if (q.rv) q.rv.over = c2.year; }); kill(c2); served(c2, 4); P(L, say("You killed {N}. The page in the Bingo Book was closed on the same day.", x, c2) + earn(c2, fee(x.lvl) * 1.15), "n"); const q = near.find((z) => z.name !== c2.name); if (q && roll(34)) { bond(q, -34); remember(c2, q.name, "You killed " + x.n + ", and wore a mask", -9); P(L, q.name + " heard how " + F(x.n) + " had died, and recognized the way you fight.", "b"); } } },
      { t: "Let {him} go", s: "You would have to report that you did not find {him}.", lean: { kind: 1, trust: 0.5 }, e: (c2, L) => { known(c2, x, {}); everywhere(c2, x.n).forEach((q) => { bond(q, 26); q.owes = c2.year; }); remember(c2, x.n, "You let me go, although you had your orders", 8); P(L, say("You let {N} go, and reported that you had not found {him}.", x, c2), "n"); if (roll(30)) { stand(c2, -10); if (c2.ops) c2.ops.l = []; P(L, "Somebody had seen it. Your standing has suffered, and you are not given any more orders this year.", "b"); } else stand(c2, -2); } },
      x.who && rel >= 30 ? { t: "Take off the mask", s: "And ask {him} to come home. " + oddsWord(o), lean: { trust: 1 }, e: (c2, L) => { if (tryOdds(o)) { castHeld(c2, x.n, "came home with " + c2.name + " and went to prison"); known(c2, x, { st: "held", heldY: c2.year }); c2.cells = { ...(c2.cells || {}), [x.n]: { r: 58, v: 0, y: null, told: [] } }; everywhere(c2, x.n).forEach((q) => bond(q, 22)); remember(c2, x.n, "You took off your mask, and asked me to come home", 9); served(c2, 5); P(L, say("You took off your mask and asked {F} to come home. {He} came with you of {his} own will, and is in the prison of {H} now. If you visit {him}, and speak for {him} one day, {he} may be let out.", x, c2) + earn(c2, fee(x.lvl)), "e"); } else { everywhere(c2, x.n).forEach((q) => bond(q, 6)); stand(c2, -2); P(L, say("You took off your mask and asked {F} to come home. {He} said that nobody there is waiting for {him}, and ran. You did not go after {him}.", x, c2), "n"); } } } : null,
    ]; },
  },
});

/* somebody of your own village, who may have done it or not */
const PROOF = ["Two letters in {his} handwriting were found on a courier.", "Only three people knew the plan, and {he} is one of them.", "{He} has paid off a large debt this year, and does not say how."];
kind("traitor", {
  side: "anbu", find: (c) => { if (!roll(42)) return null; const l = villagesNow(c).filter((v) => v.id !== c.village), vid = foeVillage(c, 12) || (l.length ? pick(l).id : null), q = vid && castFor(c, { num: [2, 3, 4, 5], far: true, age: 17 }); if (!q) return null; const sure = c.forger && c.year - c.forger.y <= 3; if (sure) delete c.forger; return { n: q.name, g: q.g, vid, rank: rankLabel(c, q.num), did: sure ? 1 : roll(58) ? 1 : 0, proof: PROOF[rr(0, 2)], lvl: q.pw || 40 }; },
  t: "Is {N} a traitor?", d: "Somebody has sold the plan of the patrols to {V}, and the Kage's office believes that it was {N}, a {rank} of {H}. {proof} The order is to kill {him} before anybody talks about it.",
  scene: {
    t: "{F} says that it is not true", d: "You are standing in {F}'s kitchen at night. {He} has seen your mask, and has put {his} hands on the table where you can see them. “I've never sold anything to anybody. Who says that I did?” {proof}",
    a: (c, x) => { const o = odd(c, "int", 44); return [
      { t: "Kill {him}", s: "As you were ordered.", breaks: "life", lean: { kind: -1 }, e: (c2, L) => { castDeadBy(c2, x, "was killed at home by somebody in a mask"); kill(c2); served(c2, 3); c2.purged = (c2.purged || []).concat([{ n: x.n, g: x.g, y: c2.year, did: x.did, vid: x.vid }]); P(L, say(x.did ? "You killed {N}. In {his} house the investigators found money from {V}." : "You killed {N}. The investigators searched {his} house for three days, and did not find anything.", x, c2) + earn(c2, 160000), x.did ? "n" : "b"); } },
      { t: "Look for proof first", s: oddsWord(o), lean: { wait: 0.6, trust: 0.4 }, e: (c2, L) => { if (!tryOdds(o)) { const ok = !x.did && roll(35); if (ok) { castFate(c2, x.n, "free"); P(L, say("You found nothing that proves it, and nothing that proves the opposite. The case went to the court, which let {N} go.", x, c2), "n"); } else { castFate(c2, x.n, "prison", { why: "selling the plan of the patrols", wrong: !x.did }); stand(c2, -3); P(L, say("You found nothing that proves it, and nothing that proves the opposite. The Kage's office sent somebody else, who arrested {N}.", x, c2), "b"); } return; } if (x.did) { castFate(c2, x.n, "prison", { why: "selling the plan of the patrols" }); served(c2, 7); P(L, say("You searched the house, and found money from {V} under the floor. {N} is in prison now, and has said which patrols {V} knows about.", x, c2) + earn(c2, 200000), "e"); } else { castFate(c2, x.n, "free"); everywhere(c2, x.n).forEach((q) => bond(q, 14)); remember(c2, x.n, "You were sent to kill me, and looked for proof first", 9, 1); served(c2, 6); c2.forger = { y: c2.year, vid: x.vid }; P(L, say("You compared the handwriting, and somebody else had written the letters. {N} is free. The Kage's office is looking for the one who did it.", x, c2) + earn(c2, 180000), "e"); } } },
      { t: "Arrest {him}", s: "The court can decide.", lean: { wait: 0.4 }, e: (c2, L) => { served(c2, 2); if (!x.did && roll(55)) { castFate(c2, x.n, "free"); P(L, say("You arrested {N}. The court let {him} go after two months, because nobody could prove anything.", x, c2) + earn(c2, 90000), "n"); } else { castFate(c2, x.n, "prison", { why: "selling the plan of the patrols", wrong: !x.did }); P(L, say(x.did ? "You arrested {N}. Before the court {he} said that {he} had done it." : "You arrested {N}. The court believed the letters, and sent {him} to prison.", x, c2) + earn(c2, 90000), "n"); } } },
      { t: "Tell {him} to run", s: "Then {he} is wanted, and you have disobeyed.", lean: { kind: 0.8, trust: 0.6 }, e: (c2, L) => { everywhere(c2, x.n).forEach((q) => { q.st = "rogue"; q.rogue = true; q.friend = 1; q.why = "is said to have sold the plan of the patrols"; bond(q, 22); if (q.log && q.b !== undefined) jot(c2, q, "left the village at night, before ANBU came", "rogue"); }); remember(c2, x.n, "You were sent to kill me, and told me to run", 10, 1); stand(c2, -4); if (x.did) { press(c2, c2.village, x.vid, 8, "the plan of the patrols was sold"); P(L, say("{N} was across the border before sunrise. A week later {V} knew every patrol of {H}. It had been {him}.", x, c2), "b"); } else P(L, say("{N} was across the border before sunrise. A month later you got a letter without a name, which said thank you.", x, c2), "n"); } },
    ]; },
  },
});
const castDeadBy = (c, x, how) => { everywhere(c, x.n).forEach((p) => { p.alive = false; p.diedY = c.year; p.how = how; if (p.log && p.b !== undefined) jot(c, p, how, "death"); if (p.rv) p.rv.over = c.year; }); };

/* somebody who sells to the other side. It can be a merchant whom you have worked for */
kind("merchant", {
  side: "anbu", find: (c) => { const vid = foeVillage(c, 26); if (!vid) return null; const old = (c.clients || []).filter((q) => /merchant|trader/.test(q.role || "") && c.year - q.y >= 1 && c.year - q.y < 14 && q.how !== "gone")[0], n = old ? old.n : freshName(c, null); return { n, g: isWoman(n) ? "f" : "m", vid, since: old ? old.y : null, pl: placeOf({ village: vid }), lvl: rr(34, 56) }; },
  t: "Steel for {V}", d: (x, c) => "{N}, a merchant, is on the way to {V} with six wagons full of steel. " + tone(c, x.vid) + (x.since ? " You have worked for {him} before, in {since}." : ""),
  scene: {
    t: "{N} is asleep", d: "{F} is sleeping in an inn near {pl}, with two guards at the door and the wagons in the yard. The order says that the steel must not reach {V}, and that {he} is not to try it again.",
    a: (c, x) => { const o1 = odd(c, "spd", 50), o2 = odd(c, "nin", 38, 6), o3 = odd(c, "int", 42), gone = (c2, how) => { c2.clients = (c2.clients || []).map((q) => (q.n === x.n ? { ...q, how } : q)); }; return [
      { t: "Make it look like an accident", s: oddsWord(o1), breaks: "life", lean: { kind: -1 }, e: (c2, L) => { gone(c2, "gone"); kill(c2); if (tryOdds(o1)) { served(c2, 5); P(L, say("{N} is dead, and everybody believes that {he} fell from the stairs at night. The wagons went home again.", x, c2) + blow(c2, x.vid, 8) + earn(c2, 180000), "n"); } else { served(c2, -3); press(c2, c2.village, x.vid, 16, x.n + ", a merchant, was murdered on the way to " + vName2(x.vid), { by: c2.name }); P(L, say("{N} is dead, but a guard saw you, and {V} says openly that {H} did it.", x, c2) + hurt(c2, 6, 16), "b"); } } },
      { t: "Burn the wagons", s: oddsWord(o2), lean: { bold: 0.5 }, e: (c2, L) => { if (tryOdds(o2)) { served(c2, 4); P(L, say("The wagons burned down to the wheels, and nobody was hurt. {N} went home with nothing.", x, c2) + blow(c2, x.vid, 6) + earn(c2, 140000), "g"); } else { stand(c2, -2); press(c2, c2.village, x.vid, 8, "somebody set fire to wagons that were on the way to " + vName2(x.vid), { by: c2.name }); P(L, say("The guards put the fire out, and saw your mask. The steel has reached {V}.", x, c2) + hurt(c2, 8, 18), "b"); } } },
      { t: "Offer {him} a better price", s: "The village pays. " + oddsWord(o3), lean: { trust: 0.6, thrift: -0.3 }, e: (c2, L) => { if (tryOdds(o3)) { served(c2, 5); gone(c2, "good"); if (!x.since) c2.clients = (c2.clients || []).concat([{ n: x.n, role: "a merchant", id: "steel", y: c2.year, how: "good" }]).slice(-16); P(L, say("You woke {F} and offered {him} more than {V} pays. {He} turned the wagons around, and has sold {his} steel to {H} since then.", x, c2) + blow(c2, x.vid, 6) + earn(c2, 120000), "e"); } else { stand(c2, -2); press(c2, c2.village, x.vid, 5, vName2(c2.village) + " tried to buy a merchant who sells to " + vName2(x.vid)); P(L, say("You offered {F} more than {V} pays. {He} said yes, drove on to {V} the next morning, and told them about it.", x, c2), "b"); } } },
      { t: "Go home without doing it", s: "You would have to report that {he} was not there.", lean: { kind: 0.6 }, e: (c2, L) => { stand(c2, -6); if (x.since) moved(c2, "trust", 0.6, "You did not touch " + x.n + ", who had once given you work"); P(L, say("You reported that you had not found {N}. The steel reached {V} a week later.", x, c2), "n"); } },
    ]; },
  },
});

/* half a year under another name */
const NAMES = { m: ["Shinta", "Kohei", "Daichi", "Yuma"], f: ["Emi", "Nao", "Chika", "Rin"] };
const aimOf = (c, vid) => { const k = (c.kages || {})[vid]; if (!k || !k.name) return null; const p = Object.values(AG(c).plans || {}).find((q) => q.name === k.name && q.status === "active" && q.t); return p ? { who: k.name, t: p.t } : null; };
function report(c, vid) {
  const F0 = (pairsOf(c, c.village).find((q) => q.v.id === vid) || { F: { n: 0 } }).F.n, war = fighting(c, c.village, vid), a = seatHidden(c, vid) ? null : aimOf(c, vid), l = [];
  if (war) l.push(say("You know now where {V} keeps its supplies.", { vid }) + blow(c, vid, 9)); else if (F0 >= 60) { press(c, c.village, vid, -9, "the two villages talked to each other in time"); l.push(say("{V} has been storing food and steel for a war. Because of what you found, the Kage could talk to them in time.", { vid })); } else l.push(say("{V} is not preparing for a war.", { vid }));
  if (a) l.push(a.who + " has another plan: “" + a.t + "”."); c.spied = { ...(c.spied || {}), [vid]: { y: c.year, t: l.join(" ").replace(/ The war is going a little better for us\./, "") } }; return l.join(" ");
}
kind("inside", {
  side: "anbu", find: (c) => { const l = pairsOf(c, c.village).filter((q) => !((c.spied || {})[q.v.id] && c.year - c.spied[q.v.id].y < 4)); if (!l.length) return null; const vid = l[0].F.n >= 10 ? l[0].v.id : pick(l.slice(0, 4)).v.id; return { vid, alias: pick(NAMES[c.gender === "f" ? "f" : "m"]), n: null, lvl: 44 }; },
  t: "Half a year in {V}", d: (x, c) => "You would live in {V} under another name, and find out what they are planning. " + tone(c, x.vid),
  begin: (c, L, x) => { const w = meet(c, { b: c.year - rr(20, 52), vid: x.vid, civ: 1, job: pick(["a cook at the Academy", "a clerk in the Kage's office", "a nurse at the hospital", "a postman"]) }, "friend", "You lived next door to each other in " + vName2(x.vid) + " for half a year, and " + c.name + " was called " + x.alias); x.n = w.name; x.g = w.g; x.job = w.job; },
  scene: {
    t: "You are called {alias}", d: "You have lived in {V} since spring, as {alias}, who repairs shoes in the street behind the Kage's office. {N}, who lives next door and is {job}, brings you soup and talks a lot. You have one month left to find out what {V} is planning.",
    a: (c, x) => { const o1 = odd(c, "spd", 46), o2 = odd(c, "gen", 34, 8), o3 = odd(c, "int", 46), w = (c2) => webPerson(c2, x.n); return [
      { t: "Follow the messengers", s: "At night, over the roofs. " + oddsWord(o1), lean: { bold: 0.6 }, e: (c2, L) => { if (tryOdds(o1)) { served(c2, 6); P(L, "You followed the messengers for three weeks. " + report(c2, x.vid) + earn(c2, 170000), "e"); } else { stand(c2, -1); press(c2, c2.village, x.vid, 9, "a spy was found in " + vName2(x.vid), { by: c2.name }); P(L, say("They noticed you on a roof. You got over the wall before they could catch you, and know nothing new.", x, c2) + hurt(c2, 10, 24), "b"); } } },
      { t: "Ask {F}", s: "{He} would not know why you ask. " + oddsWord(o2), lean: { trust: -0.6 }, e: (c2, L) => { const q = w(c2); if (tryOdds(o2)) { served(c2, 6); P(L, say("{F} told you everything {he} had heard at work, because you were friends. ", x, c2) + report(c2, x.vid) + earn(c2, 170000), "e"); if (roll(35)) { if (q) { q.rel = 14; q.job = "out of work"; } remember(c2, x.n, "I lost my work because of what I had told you", -8); P(L, say("They found out who had talked. {F} has lost {his} work.", x, c2), "b"); } } else { if (q) q.rel = 12; remember(c2, x.n, "You were a spy, and I had brought you soup", -8); P(L, say("{F} understood what you were. {He} did not report you, but {he} closed the door in front of you. You went home with nothing.", x, c2), "b"); } } },
      { t: "Read their letters", s: "The post office is two streets away. " + oddsWord(o3), lean: { wonder: 0.5 }, e: (c2, L) => { if (tryOdds(o3)) { served(c2, 6); P(L, "You opened letters over steam for a month, and closed them again. " + report(c2, x.vid) + earn(c2, 170000), "e"); } else P(L, say("You read forty letters, and all of them were about the weather and somebody's wedding. You went home with nothing.", x, c2) + earn(c2, 40000), "n"); } },
      { t: "Tell {F} who you are", s: "{He} may report you.", lean: { trust: 1, kind: 0.5 }, e: (c2, L) => { const q = w(c2); if (roll(58)) { if (q) q.rel = 84; remember(c2, x.n, "You told me your real name", 9); stand(c2, -2); P(L, say("You told {F} your real name. {He} was quiet for a while, and then asked whether the soup had at least been good. You went home without a report, and the two of you write to each other.", x, c2), "g"); } else { if (q) q.rel = 10; press(c2, c2.village, x.vid, 9, "a spy was found in " + vName2(x.vid), { by: c2.name }); P(L, say("You told {F} your real name. {He} went to the guards the same evening, and you had to run.", x, c2) + hurt(c2, 6, 16), "b"); } } },
    ]; },
  },
});

/* somebody of ours sits in their prison */
kind("cell", {
  side: "anbu", fight: { open: "The prison of {V} lies under a hill outside the village. One guard was awake.", title: "Guard of the prison", by: 1 }, lose: "The guard beat you, and rang the bell. {N} is still a prisoner in {V}.",
  find: (c) => { const l = caughtOf(c); if (!l.length) return null; const q = pick(l); return { n: q.n, g: q.g, vid: q.v, since: q.y, lvl: Math.round(cl(power(c) + rr(-12, 4), 34, 84)) }; },
  t: "Get {N} out", d: "{N} has been a prisoner in {V} since {since}. Bring {him} home.",
  scene: {
    t: "The third door on the left", d: "{F} is thinner than {he} was, and needs a moment to believe it. In the other cells sit three people you do not know. The guard will be found in a few minutes.",
    a: (c, x) => { const third = pairsOf(c, x.vid).map((q) => q.v.id).find((v) => v !== c.village); return [
      { t: "Take {F} and go", lean: { wait: 0.3 }, e: (c2, L) => { freed(c2, x.n, "anbu"); heldNews(c2, x.n, x.vid); served(c2, 7); if (roll(35)) press(c2, c2.village, x.vid, 6, "somebody broke into the prison of " + vName2(x.vid)); P(L, say("{N} is home again. {He} does not know who was behind the mask.", x, c2) + earn(c2, 220000), "e"); } },
      { t: "Open the other doors as well", s: "Three more people cannot run without being heard.", lean: { kind: 1, bold: 0.4 }, e: (c2, L) => { freed(c2, x.n, "anbu"); heldNews(c2, x.n, x.vid); served(c2, 7); press(c2, c2.village, x.vid, 11, "somebody opened the prison of " + vName2(x.vid)); if (third) press(c2, c2.village, third, -9, "three of their people were brought home from a prison"); P(L, say("{N} is home again, and so are the three others.", x, c2) + (third ? " They were from " + vName2(third) + ", which has thanked your Kage in a letter." : "") + earn(c2, 220000) + "." + hurt(c2, 8, 18), "e"); } },
      third ? { t: "Leave a headband there", s: "From " + vName2(third) + ". They will be blamed for it.", lean: { trust: -1 }, e: (c2, L) => { freed(c2, x.n, "anbu"); heldNews(c2, x.n, x.vid); served(c2, 7); press(c2, x.vid, third, 15, "a headband from " + vName2(third) + " was found in the prison of " + vName2(x.vid)); P(L, say("{N} is home again. {V} blames ", x, c2) + vName2(third) + " for it, and nobody has asked you anything." + earn(c2, 220000), "g"); } } : null,
    ]; },
  },
});

/* the Kage travels, because two villages have something to talk about */
kind("guard", {
  side: "anbu", face: false, find: (c) => { const l = pairsOf(c, c.village).filter((q) => q.F.n >= 22 && q.F.n < 82 && !fighting(c, c.village, q.v.id)); if (!l.length || (c.rank || 0) >= 6) return null; const q = l[0], r = reasonsFor(c, c.village, q.v.id, 1)[0], k = (c.kages || {})[c.village]; if (!k || !k.name || k.name === c.name) return null; return { vid: q.v.id, kage: k.name, about: r ? r.t.replace(/[.]$/, "") : null, lvl: 48 }; },
  t: "Go with the Kage to {V}", d: (x) => "{kage} is going to {V} to talk" + (x.about ? " about what is between the two villages. The last quarrel: “{about}”." : ", before a quarrel comes of it.") + " You go with {kage}, behind a mask.",
  scene: {
    t: "The second evening", d: "{kage} has been talking with the leaders of {V} for two days. On the second evening you notice a waiter who looks at the doors and not at the table.",
    a: (c, x) => { const o1 = odd(c, "tai", 44), o2 = odd(c, "int", 42), o3 = odd(c, "spd", 48), good = (c2, n) => press(c2, c2.village, x.vid, -n, "the talks between the two villages went well"), badly = (c2, L) => { press(c2, c2.village, x.vid, 7, "there was a fight at the talks between the two villages"); stand(c2, -4); P(L, say("The waiter had a knife under the tray. {kage} was not hurt, but there was a fight in the hall, and the talks were broken off.", x, c2) + hurt(c2, 10, 22), "b"); }; return [
      { t: "Stop him at the door", s: oddsWord(o1), lean: { bold: 0.6 }, e: (c2, L) => { if (tryOdds(o1)) { good(c2, 13); served(c2, 7); P(L, say("The waiter had a knife under the tray. You took it from him in the corridor, and nobody at the table noticed anything. {H} and {V} have agreed on most things.", x, c2) + earn(c2, 200000), "e"); } else badly(c2, L); } },
      { t: "Whisper it to the Kage", s: oddsWord(o2), lean: { wait: 0.4, trust: 0.4 }, e: (c2, L) => { if (tryOdds(o2)) { good(c2, 17); served(c2, 7); P(L, say("{kage} asked to change seats, and the guards of {V} searched the waiter themselves. He had a knife. They were ashamed of it, and agreed to more than they had wanted to.", x, c2) + earn(c2, 200000), "e"); } else badly(c2, L); } },
      { t: "Follow him when he leaves", s: "To find out who pays him. " + oddsWord(o3), lean: { wonder: 0.6 }, e: (c2, L) => { const t = pairsOf(c2, x.vid).map((q) => q.v.id).find((v) => v !== c2.village); if (tryOdds(o3) && t) { good(c2, 8); press(c2, c2.village, t, 9, "somebody from " + vName2(t) + " had paid a man to kill the Kage of " + vName2(c2.village)); served(c2, 8); P(L, say("The waiter had a knife, and lost his nerve. You followed him to an inn, where somebody from ", x, c2) + vName2(t) + " was waiting with the money. The Kage knows now who does not want the two villages to agree." + earn(c2, 230000), "e"); } else badly(c2, L); } },
      { t: "Do nothing yet", s: "You may be wrong.", lean: { wait: 0.6 }, e: (c2, L) => { if (roll(45)) { good(c2, 11); served(c2, 4); P(L, say("He was only a nervous waiter. {H} and {V} have agreed on most things.", x, c2) + earn(c2, 150000), "g"); } else badly(c2, L); } },
    ]; },
  },
});

/* a laboratory that nobody is supposed to know about */
kind("lab", {
  side: "anbu", fight: { open: "The laboratory lies under a mill near {pl}. Somebody was still working there.", title: "Runs the laboratory" }, lose: "{N} beat you and got away with most of the papers. The children are in the orphanage of the next town.",
  find: (c) => { const snake = here(c, "orochimaru"); if (!roll(snake ? 38 : 12) || (c.opY || {}).lab > c.year - 6) return null; const n = freshName(c, null), kg = roll(50) ? "f" : "m", kid = person0(c, kg); return { n, g: isWoman(n) ? "f" : "m", snake: snake ? 1 : 0, pl: placeOf(c), kid, kg, ka: rr(8, 12), lvl: Math.round(cl(power(c) + rr(-10, 6), 38, 82)) }; },
  t: "A laboratory near {pl}", d: (x) => (x.snake ? "{N}, who used to work for Orochimaru," : "{N}") + " tries out on children how a bloodline can be passed on. The Kage wants the laboratory burned, before the council hears of it.",
  scene: {
    t: "Four children", d: "{N} is tied to a chair. In the rooms behind the laboratory are four children. The oldest is called {K}, is {ka}, and asks whether you are going to do the tests now. The order says: burn everything, and tell nobody.",
    a: (c, x) => { const o = odd(c, "int", 42), kid = (c2, why) => { const w = meet(c2, { b: c2.year - x.ka, g: x.kg, n: x.kid, vid: c2.village, clan: null, rel: 88 }, "saved", why); w.kin = 0; return w; }; return [
      { t: "Take them home with you", s: "Then people will ask questions.", lean: { kind: 1 }, e: (c2, L) => { kid(c2, "You brought " + F(x.kid) + " out of a laboratory near " + x.pl + " in " + c2.year); served(c2, -2); likeFolk(c2, c2.village, 5, "somebody in a mask brought four children home"); P(L, say("The four children live in the orphanage of {H} now. The Kage's office is angry, because everybody asks where they come from. {K} stands at the gate every evening and waits for you.", x, c2) + earn(c2, 90000), "g"); } },
      { t: "Find their families", s: oddsWord(o), lean: { kind: 0.8, wait: 0.4 }, e: (c2, L) => { served(c2, 3); if (tryOdds(o)) { likeFolk(c2, c2.village, 6, "four children were brought back to their families"); kid(c2, "You found out in " + c2.year + " where " + F(x.kid) + " comes from, and that nobody is left there"); P(L, say("It took you two months. Three of the four families had never stopped looking. Nobody was left of {K}'s, and {k:he} lives in the orphanage of {H} now.", x, c2) + earn(c2, 130000), "e"); } else P(L, say("You found one of the four families. The other three children are in the orphanage of the next town.", x, c2) + earn(c2, 110000), "n"); } },
      { t: "Burn it, and ask nothing", s: "As you were ordered.", lean: { kind: -0.5 }, e: (c2, L) => { served(c2, 6); P(L, "The laboratory burned down with everything that was written there. Somebody else came for the children, and you were not told where they were brought." + earn(c2, 260000), "n"); } },
      { t: "Keep the papers", s: "There are people who would pay a lot for them.", lean: { trust: -1, kind: -0.5 }, e: (c2, L) => { dark(c2, 1); if (roll(28)) { stand(c2, -16); P(L, "You sold the papers, and the buyer talked about it. The Kage's office knows, and your standing has suffered badly." + earn(c2, 300000), "b"); } else { served(c2, 2); P(L, "The laboratory burned down, and you sold the papers to somebody who did not give a name." + earn(c2, 520000), "n"); } } },
    ]; },
  },
});
const person0 = (c, g) => { const no = taken(c); let n = ""; for (let i = 0; i < 30; i++) { n = freshName(c, null); if ((isWoman(n) ? "f" : "m") === g && !no.has(F(n))) break; } return n; };

/* one of an organization that everybody is afraid of */
kind("black", {
  side: "anbu", named: 1, find: (c) => { const o = orgNow(c), l = o ? o.ids.filter((id) => NAMED[id] && lvlOf(c, id) <= power(c) + 14) : []; if (!l.length || !roll(60)) return null; const id = pick(l); return { id, n: NAMED[id].name, g: NAMED[id].g === "f" ? "f" : "m", org: o.n, lvl: lvlOf(c, id), pl: placeOf(c) }; },
  t: "Find {N}", d: "{N} of {org} has been seen near {pl}. Nobody will write this mission down. If you are caught, the village will say that it does not know you.", open: "{N} was alone on the road near {pl}, and stopped before you had moved.", lose: "{N} beat you. The village says that it does not know you.",
  win: (c, L, x) => { served(c, 9); P(L, say("You have beaten {N}.", x, c) + earn(c, fee(x.lvl) * 1.4), "e"); beaten(c, L, { id: x.id, how: "was killed near " + x.pl + " by somebody in a mask" }); }, scene: null,
});

/* a quiet year on the roof. You see who comes and goes */
kind("roof", {
  side: "anbu", face: false, always: 1, find: () => ({ n: null, lvl: 0 }), t: "Watch the village at night", d: "You sit on the roof of the Kage's office for a season. It is quiet work, and you see who visits whom.",
  begin: (c, L) => { served(c, 1); const s = overheard(c); P(L, "You watched the village at night for a season. " + (s ? s : "Nothing happened, and that is what the Kage pays for.") + earn(c, 60000), "g"); }, over: 1, scene: null,
});
/* what somebody sees and hears who does nothing else for a year: a tie between two people that you did not know about. It is written on their pages. Asked by an organization as well (world/organizations.js) */
export function overheard(c) {
  const A = everybody(c), at = (n) => A[n] && A[n].alive && !A[n].id && (A[n].vid || c.village) === c.village, l = ((c.web || {}).t || []).filter((t) => !t.end && t.h > 0 && !((c.web.k || {})["t" + t.id]) && at(t.a) && at(t.b) && ["love", "ex", "grudge", "friend", "debt"].includes(t.k)), t = l.length ? pick(l) : null, said = { love: "leave the house of {b} before sunrise, twice in one week", ex: "stand in front of the house of {b} for an hour, and go away again", grudge: "throw a stone through the window of {b}", friend: "sit on the steps with {b} until late at night", debt: "bring {b} an envelope, on the first of every month" };
  if (!t) return null; learn(c, "t" + t.id, c.name); return "You saw " + t.a + " " + said[t.k].replace("{b}", t.b) + ". You have written it down on the page of " + F(t.a) + ".";
}
provide("hates", hates); provide("overheard", overheard); provide("aimOf", aimOf);

/* ============================ WITHOUT A VILLAGE ============================ */
/* two lands that lie next to each other */
const border = (c) => { const l = villagesNow(c).map((v) => v.id), p = l.flatMap((a) => (NEXT_TO[a] || []).filter((b) => l.includes(b)).map((b) => [a, b])); return p.length ? pick(p) : l.length > 1 ? [l[0], l[1]] : null; };
const someVillage = (c, no) => { const l = villagesNow(c).filter((v) => !(no || []).includes(v.id)); return l.length ? pick(l).id : null; };
kind("hostage", {
  side: "rogue", fight: { open: "{N} was on the way home, with one guard from {V}.", title: "Guard from {V}", by: 1 }, lose: "The guard was better than you, and {N} got home unharmed.",
  find: (c) => { const l = villagesNow(c).filter((v) => !seatHidden(c, v.id) && (leaderOf(c, v.id) || {}).n && leaderOf(c, v.id).n !== c.name); if (!l.length) return null; const vid = pick(l).id, kage = leaderOf(c, vid).n, g = roll(50) ? "f" : "m", sur = kage.split(" ").slice(1).join(" "), n0 = person0(c, g), n = sur && !/^(the|of)$/i.test(sur) ? F(n0) + " " + sur : n0; return { vid, kage, n, g, rel: g === "f" ? "sister" : "brother", pl: placeOf({ village: vid }), lvl: Math.round(cl(power(c) + rr(-10, 6), 36, 84)) }; },
  t: "Take {N} hostage", d: "{N} is the {rel} of {kage}, who leads {V}. {V} will do almost anything to get {him} back, and will look for you for years.",
  scene: {
    t: "{F} does not talk to you", d: "{N} is sitting in a hut near {pl}, and has not said a word since yesterday. The guard has seen your face, and is on the way to {V}.",
    a: (c, x) => { const o1 = odd(c, "int", 40), o2 = odd(c, "int", 52), after = (c2, L) => hates(c2, L, { n: x.by, g: isWoman(x.by) ? "f" : "m", vid: x.vid, lvl: x.lvl, pl: x.pl }, "You took " + x.n + ", whom " + F(x.by) + " was guarding", "You took somebody I was guarding"), fail = (c2, L, n) => { wicked(c2, n); after(c2, L); P(L, say("{V} sent twelve people and no answer. {F} is back home, and you got away through the river.", x, c2) + hurt(c2, 16, 30), "b"); }; return [
      { t: "Ask for money", s: oddsWord(o1), lean: { kind: -0.8 }, e: (c2, L) => { if (!tryOdds(o1)) { fail(c2, L, 12); return; } wicked(c2, 18); after(c2, L); remember(c2, x.n, "You sold me back to my family", -8); P(L, say("{V} has paid, and {N} is back home. {kage} has put your face on every wall in the country.", x, c2) + earn(c2, rr(420, 860) * 1000), "n"); } },
      { t: "Ask {V} to forget you", s: "They would take you off their list. " + oddsWord(o2), lean: { trust: -0.4 }, e: (c2, L) => { if (!tryOdds(o2)) { fail(c2, L, 10); return; } wicked(c2, -26); ask("putUp", c2, vName2(x.vid) + " has taken your name off its list", -Math.round((c2.bounty || 0) * 0.5), vName2(x.vid)); ask("priceTick", c2, []); after(c2, L); P(L, say("{V} has taken your name off its list, and {N} is back home. Half of the bounty on you is gone.", x, c2), "g"); } },
      { t: "Bring {him} home yourself", s: "And ask for nothing.", lean: { kind: 1, trust: 0.5 }, e: (c2, L) => { wicked(c2, -9); likeFolk(c2, x.vid, 8, "you brought " + x.n + " home and asked for nothing"); P(L, say("You brought {N} to the last bridge before {V}. {He} told {kage} that you had given {him} your blanket. {V} is looking for you with fewer people now.", x, c2), "g"); } },
    ]; },
  },
});

/* two towns that share the water, and somebody who pays */
kind("well", {
  side: "rogue", find: (c) => { const b = border(c); if (!b) return null; const n = freshName(c, null); return { n, g: isWoman(n) ? "f" : "m", a: b[0], vid: b[1], pl: townOf(b[1]), pay: rr(90, 210) * 1000, lvl: 40 }; },
  t: "The well of {pl}", d: (x) => "{N} owns land in the " + landOf(x.a) + ", and pays you if the well of {pl}, on the other side of the border, is poisoned before the harvest. People would die who have nothing to do with you.",
  scene: {
    t: "The well of {pl}", d: "It is midnight, and nobody is awake. {N} has given you half of the money and a small bottle. A child has forgotten a wooden boat at the edge of the well.",
    a: (c, x) => { const o = odd(c, "int", 40, 6), told = (c2) => { c2.ops0 = c2.year; }, done = (c2, L, pay) => { wicked(c2, 26); dark(c2, 2); likeFolk(c2, x.vid, -26, "people died of the water in " + x.pl); press(c2, x.a, x.vid, 16, "people died of the water in " + x.pl); const h = person0(c2, roll(50) ? "f" : "m"); hates(c2, L, { n: h, g: isWoman(h) ? "f" : "m", vid: x.vid, pl: x.pl }, F(h) + "'s family drank from the well in " + x.pl, "My family drank from that well"); P(L, say("People have died of the water in {pl}. " + vName2(x.vid) + " blames the " + landOf(x.a) + " for it, and does not know about you yet.", x, c2) + earn(c2, pay), "b"); }; return [
      { t: "Empty the bottle into it", breaks: "life", lean: { kind: -2 }, e: (c2, L) => done(c2, L, x.pay) },
      { t: "Use only a few drops", s: "So that people fall ill, and nobody dies. " + oddsWord(o), lean: { kind: -0.6 }, e: (c2, L) => { if (!tryOdds(o)) { done(c2, L, x.pay); return; } wicked(c2, 9); likeFolk(c2, x.vid, -8, "the water in " + x.pl + " made people ill"); press(c2, x.a, x.vid, 7, "the water in " + x.pl + " made people ill"); P(L, say("Half of {pl} was ill for a week, and nobody died. {N} paid you half of what {he} had promised.", x, c2) + earn(c2, x.pay / 2), "n"); } },
      { t: "Keep the money and go", s: "{N} will tell others about it.", lean: { kind: 0.4, trust: -0.5 }, e: (c2, L) => { told(c2); P(L, say("You poured the bottle into the sand, and kept the money. {N} tells everybody that you cannot be trusted, and you will be offered less work next year.", x, c2) + earn(c2, x.pay / 2), "n"); } },
      { t: "Wake the people of {pl}", s: "And tell them who has paid for it.", lean: { kind: 1.2, trust: 0.4 }, e: (c2, L) => { told(c2); wicked(c2, -9); likeFolk(c2, x.vid, 14, "you warned " + x.pl + " about the poison"); press(c2, x.a, x.vid, 5, x.n + " wanted to poison the well of " + x.pl); P(L, say("You showed the bottle to the people of {pl}, and told them who had paid for it. {N} has been arrested. You will be offered less work next year, but there is a bed for you in {pl} now.", x, c2), "e"); } },
    ]; },
  },
});

kind("fire", {
  side: "rogue", find: (c) => { const vid = someVillage(c); if (!vid) return null; const n = freshName(c, null); return { n, g: isWoman(n) ? "f" : "m", vid, pl: townOf(vid), pay: rr(120, 280) * 1000, lvl: 40 }; },
  t: "The market of {pl}", d: "{N} sells cloth, and pays you if the market hall of {pl} burns down, so that people have to buy from {him}.",
  scene: {
    t: "The market of {pl}", d: "The hall is made of wood, and it has not rained for three weeks. During the day two hundred people are in it. At night there is only a watchman with a bell.",
    a: (c, x) => { const o = odd(c, "spd", 40, 6), less = (c2) => { c2.ops0 = c2.year; }; return [
      { t: "Burn it at night", s: "You would have to get the watchman out first. " + oddsWord(o), lean: { kind: -0.5 }, e: (c2, L) => { likeFolk(c2, x.vid, -12, "the market of " + x.pl + " burned down"); if (tryOdds(o)) { wicked(c2, 13); P(L, say("The hall burned down, and nobody was hurt. The watchman rang his bell from the other side of the street.", x, c2) + earn(c2, x.pay), "n"); } else { wicked(c2, 20); dark(c2, 1); kill(c2); const h = person0(c2, roll(50) ? "f" : "m"); hates(c2, L, { n: h, g: isWoman(h) ? "f" : "m", vid: x.vid, pl: x.pl }, F(h) + "'s father was the watchman in " + x.pl, "My father was the watchman"); P(L, say("The hall burned down, and the watchman was still in it. His child is looking for you.", x, c2) + earn(c2, x.pay), "b"); } } },
      { t: "Burn it on a market day", s: "Then nobody will ever build it again.", breaks: "life", lean: { kind: -2 }, e: (c2, L) => { wicked(c2, 30); dark(c2, 2); c2.kills = (c2.kills || 0) + rr(3, 9); likeFolk(c2, x.vid, -36, "people died in the fire at the market of " + x.pl); newsItem(c2, "The market hall of " + x.pl + " has burned down during the day, and people have died in it. " + vName2(x.vid) + " is looking for one person.", "BINGO BOOK", true); const h = person0(c2, roll(50) ? "f" : "m"); hates(c2, L, { n: h, g: isWoman(h) ? "f" : "m", vid: x.vid, pl: x.pl }, F(h) + " was in the market hall of " + x.pl + " when you set it on fire", "I was in that hall"); P(L, say("The hall burned down on a market day, and people died in it. {N} paid you twice what {he} had promised, and does not want to see you again.", x, c2) + earn(c2, x.pay * 2), "b"); } },
      { t: "Tell the other merchants", s: "They would pay to know who wants to burn their market.", lean: { trust: -0.4, thrift: 0.4 }, e: (c2, L) => { less(c2); wicked(c2, -3); likeFolk(c2, x.vid, 7, "you told the merchants of " + x.pl + " about the fire"); P(L, say("The merchants of {pl} paid you for the name of {N}. {He} has had to close {his} shop, and tells everybody that you cannot be trusted.", x, c2) + earn(c2, x.pay * 0.7), "g"); } },
      { t: "Send the money back", lean: { kind: 0.6 }, e: (c2, L) => { P(L, say("You sent the money back to {N}. The market of {pl} still stands.", x, c2), "n"); } },
    ]; },
  },
});

kind("medicine", {
  side: "rogue", fight: { open: "Four wagons with medicine were on the road to {pl}, with one guard and a medic.", title: "Guard of the wagons", by: 1 }, lose: "The guard of the wagons beat you, and they drove on to {pl}.",
  find: (c) => { const vid = someVillage(c); if (!vid) return null; const g = roll(60) ? "f" : "m", n = person0(c, g); return { n, g, vid, pl: townOf(vid), why: fightingAny(c, vid) ? "The wounded from the war are lying there." : "People there have had a fever since the winter.", lvl: Math.round(cl(power(c) + rr(-14, 2), 32, 78)) }; },
  t: "Wagons on the way to {pl}", d: "Four wagons with medicine are on the way to {pl}. {why} The boxes are worth a lot of money.",
  scene: {
    t: "{N}, a medic", d: "The guard is on the ground. {N}, the medic, is standing in front of the first wagon. “Sixty people are waiting for this. Take the horses. Take the money. Leave us the boxes.”",
    a: (c, x) => { const w = (c2, why, k, rel) => meet(c2, { n: x.n, g: x.g, b: c2.year - rr(24, 46), vid: x.vid, civ: 1, job: "a medic", rel }, k, why); return [
      { t: "Take everything", lean: { kind: -1 }, e: (c2, L) => { wicked(c2, 15); dark(c2, 1); likeFolk(c2, x.vid, -16, "you took the medicine for " + x.pl); w(c2, "You took the medicine for " + x.pl + " in " + c2.year, "grudge", 4); P(L, say("You sold the medicine two days later. {N} walked to {pl} with empty hands.", x, c2) + earn(c2, rr(160, 380) * 1000), "b"); } },
      { t: "Take half of the boxes", lean: { kind: -0.3, thrift: 0.3 }, e: (c2, L) => { wicked(c2, 8); likeFolk(c2, x.vid, -6, "you took half of the medicine for " + x.pl); P(L, say("You let two of the wagons go on to {pl}, and sold the other two.", x, c2) + earn(c2, rr(80, 180) * 1000), "n"); } },
      { t: "Take the money, leave the boxes", lean: { kind: 0.4 }, e: (c2, L) => { wicked(c2, 5); P(L, say("You took the box with the money. {N} counted the boxes with the medicine again, and drove on.", x, c2) + earn(c2, rr(30, 60) * 1000), "n"); } },
      { t: "Ride with them to {pl}", s: "There are others on this road.", lean: { kind: 1, trust: 0.4 }, e: (c2, L) => { wicked(c2, -8); likeFolk(c2, x.vid, 12, "you brought the medicine to " + x.pl); c2.health = cl(c2.health + 22); w(c2, "You rode with the medicine to " + x.pl + " in " + c2.year, "friend", 70); P(L, say("You rode beside the wagons for two days, and nobody dared to come near them. {N} looked after your wounds in {pl}, and did not ask for your name. You know {hers}. +22 health.", { ...x, hers: x.g === "f" ? "hers" : "his" }, c2), "e"); } },
    ]; },
  },
});
const fightingAny = (c, vid) => pairsOf(c, vid).some((q) => fighting(c, vid, q.v.id));

/* somebody whose clan is hunted, and somebody who pays for it */
kind("blood", {
  side: "rogue", fight: { open: "{N} lives alone in a valley near {pl}, and had seen you coming.", title: "Of the {clan}" }, lose: "{N} beat you, and has moved on to another valley.",
  find: (c) => { const gone = (c.extinct || []).concat(c.broken || []), l = CLANS.filter((k) => k.kg && !k.celestial && k.n !== c.clan && k.v !== "any"); if (!l.length) return null; const hid = l.filter((k) => gone.includes(k.n)), k = hid.length ? pick(hid) : pick(l), n = freshName(c, k.n); return { n, g: isWoman(n) ? "f" : "m", clan: k.n, vid: k.v, gone: hid.length ? 1 : 0, pl: placeOf(c), years: rr(4, 12), pay: rr(380, 820) * 1000, lvl: Math.round(cl(power(c) + rr(-10, 8), 36, 84)) }; },
  t: "Find {N}", d: (x) => "{N} is one of the {clan}" + (x.gone ? ", and hardly any of them are left" : ", and has left the clan") + ", and has been hiding near {pl} for {years} years. Somebody who does not give a name pays a lot of money for {him}, alive.",
  scene: {
    t: "{N} has lost", d: "{F} is sitting on the floor of {his} hut, and asks how much {he} is worth. The buyer will be at the bridge at noon.",
    a: (c, x) => { const o = odd(c, "int", 40, 8); return [
      { t: "Bring {him} to the bridge", lean: { kind: -1.6 }, e: (c2, L) => { wicked(c2, 24); dark(c2, 2); ask("regard", c2, x.clan, -22); P(L, say("You brought {N} to the bridge, and got your money. You have not heard what became of {him}. The {clan} have heard who did it.", x, c2) + earn(c2, x.pay), "b"); if (roll(50)) { const h = freshName(c2, x.clan); hates(c2, L, { n: h, g: isWoman(h) ? "f" : "m", vid: x.vid, pl: x.pl }, "You sold " + x.n + ", who belonged to " + F(h) + "'s family", "You sold somebody of my family"); } } },
      { t: "Ask {him} to teach you something", s: "For your silence. " + oddsWord(o), lean: { wonder: 0.6 }, e: (c2, L) => { if (tryOdds(o)) { const k = pick(["nin", "gen", "con"]); c2.stats[k] = cl(c2.stats[k] + rr(2, 4)); meet(c2, { n: x.n, g: x.g, b: c2.year - rr(24, 50), vid: x.vid, clan: x.clan, rel: 60 }, "friend", "You did not tell anybody where " + F(x.n) + " was hiding"); P(L, say("{N} taught you for a month, and then moved on to another valley. You told the buyer that the hut was empty.", x, c2), "g"); } else P(L, say("{N} said that {he} would think about it, and was gone in the morning. The buyer had come for nothing.", x, c2), "n"); } },
      { t: "Warn {him}, and go", lean: { kind: 1 }, e: (c2, L) => { wicked(c2, -4); ask("regard", c2, x.clan, 14); meet(c2, { n: x.n, g: x.g, b: c2.year - rr(24, 50), vid: x.vid, clan: x.clan, rel: 74 }, "saved", "You warned " + F(x.n) + " in " + c2.year + ", instead of taking the money"); P(L, say("You told {N} who was waiting at the bridge. {He} left through the back door, with one bag. The {clan} will hear of it.", x, c2), "g"); } },
      x.vid && villagesNow(c).some((v) => v.id === x.vid) ? { t: "Go to the bridge alone", s: "And see who the buyer is.", lean: { bold: 0.8 }, e: (c2, L) => { const v = pairsOf(c2, x.vid).map((q) => q.v.id)[0]; ask("regard", c2, x.clan, 10); if (v) press(c2, x.vid, v, 10, "somebody from " + vName2(v) + " wanted to buy one of the " + x.clan); P(L, say("The buyer was somebody from ", x, c2) + (v ? vName2(v) : "a city in the south") + say(", and ran when you came alone. You wrote to {V} about it, without a name.", x, c2) + earn(c2, 60000), "g"); } } : null,
    ]; },
  },
});

/* children who have nobody. Nobody pays for this one */
kind("children", {
  side: "rogue", find: (c) => { if ((c.opY || {}).children > c.year - 4) return null; const vid = someVillage(c); if (!vid) return null; const kg = roll(50) ? "f" : "m", n = person0(c, "f"); return { n, g: "f", vid, pl: townOf(vid), kid: person0(c, kg), kg, ka: rr(9, 12), lvl: 0 }; },
  t: "The orphanage near {pl}", d: "{N}, who is old, looks after eleven children near {pl}. They have let you sleep in the barn, and have not asked who you are. The roof leaks, and there is nothing left for the winter.",
  scene: {
    t: "The orphanage near {pl}", d: "{K}, who is {ka}, has carried your bag for three days, and has asked twice whether you could use somebody. {N} pretends that she has not heard it.",
    a: (c, x) => [
      { t: "Take {K} with you", s: "It is not a safe life.", lean: { trust: 0.5, kind: 0.3 }, e: (c2, L) => { meet(c2, { n: x.kid, g: x.kg, b: c2.year - x.ka, vid: x.vid, rel: 90 }, "saved", "You took " + F(x.kid) + " with you from the orphanage near " + x.pl + " in " + c2.year); P(L, say("{K} walks beside you now, and carries the bag. {k:He} has learned to make a fire that nobody sees.", x, c2), "g"); } },
      (c.ryo || 0) >= 60000 ? { t: "Pay for the winter", s: money(60000), lean: { kind: 1, thrift: -0.4 }, e: (c2, L) => { c2.ryo -= 60000; wicked(c2, -7); likeFolk(c2, x.vid, 10, "you paid for the winter of the orphanage near " + x.pl); P(L, say("You left the money under {N}'s pillow. The roof is new, and eleven children have had shoes this winter.", x, c2), "e"); } } : null,
      { t: "Stay until spring", s: "And teach them how to look after themselves.", lean: { kind: 0.6, wait: 0.6 }, e: (c2, L) => { wicked(c2, -5); likeFolk(c2, x.vid, 6, "you spent a winter at the orphanage near " + x.pl); meet(c2, { n: x.kid, g: x.kg, b: c2.year - x.ka, vid: x.vid, rel: 82 }, "teacher", "You taught " + F(x.kid) + " for a winter at the orphanage near " + x.pl); c2.health = cl(c2.health + 8); P(L, say("You repaired the roof, and taught eleven children to climb, to hide and to run. {K} was the best of them. In spring you went on. +8 health.", x, c2), "g"); } },
      { t: "Take what is left, and go", lean: { kind: -1.4 }, e: (c2, L) => { wicked(c2, 6); dark(c2, 1); P(L, say("You took the rice and the money for the roof. {K} saw you go, and did not say anything.", x, c2) + earn(c2, 14000), "b"); } },
    ],
  },
});

kind("pass", {
  side: "rogue", find: (c) => { const b = border(c); return b ? { a: b[0], vid: b[1], n: null, pl: townOf(b[0]), lvl: 40 } : null; }, face: false,
  t: "The pass near {pl}", d: (x) => "The road from the " + landOf(x.a) + " to the " + landOf(x.vid) + " goes over a pass near {pl}, and the soldiers of the daimyo are busy somewhere else this year.",
  scene: {
    t: "The pass near {pl}", d: "You are sitting on a stone at the narrowest place. The first people of the day are coming up: a merchant with four horses, a family with a cart, and two monks.",
    a: (c, x) => { const o = odd(c, "tai", 34, 6); return [
      { t: "Take money from everybody", lean: { kind: -0.8 }, e: (c2, L) => { wicked(c2, 15); likeFolk(c2, x.a, -14, "you took money from everybody at the pass near " + x.pl); P(L, say("You held the pass for a season, and nobody got through without paying. In autumn forty soldiers came, and you left before they arrived.", x, c2) + earn(c2, rr(260, 560) * 1000), "n"); } },
      { t: "Take it only from the rich", lean: { kind: 0.2, thrift: 0.2 }, e: (c2, L) => { wicked(c2, 7); likeFolk(c2, x.a, 3, "you let the poor through at the pass near " + x.pl); P(L, say("The merchants paid, and the families went through for nothing. By summer people were telling each other which road to take.", x, c2) + earn(c2, rr(130, 260) * 1000), "n"); } },
      { t: "Clear the pass of robbers", s: "There are others who had the same idea. " + oddsWord(o), lean: { bold: 0.6, kind: 0.6 }, e: (c2, L) => { if (tryOdds(o)) { wicked(c2, -8); likeFolk(c2, x.a, 13, "you drove the robbers away from the pass near " + x.pl); P(L, say("Nine robbers had their camp behind the pass, and they are gone now. Whoever comes through gives you what they can spare.", x, c2) + earn(c2, rr(50, 110) * 1000), "g"); } else P(L, say("Nine robbers had their camp behind the pass, and they were not alone. You had to leave.", x, c2) + hurt(c2, 12, 26), "b"); } },
    ]; },
  },
});

/* two villages, a headband, and a patrol. This one can begin a war */
kind("blame", {
  side: "rogue", fight: { open: "A patrol from {V} was resting near {pl}. One of them was awake.", title: "Of a patrol from {V}", by: 1 }, lose: "The patrol from {V} was better than you. They have seen your face, and no headband.",
  find: (c) => { const l = villagesNow(c); if (l.length < 3) return null; const a = pick(l).id, p = pairsOf(c, a).slice(0, 2).map((q) => q.v.id); return p.length < 2 ? null : { vid: a, p, n: null, pl: placeOf({ village: a }), lvl: Math.round(cl(power(c) + rr(-12, 4), 34, 82)) }; },
  t: "A patrol from {V}", d: (x) => "If a patrol from {V} is attacked, and a headband from " + vName2(x.p[0]) + " or " + vName2(x.p[1]) + " is found there, the two villages will blame each other. Both would have less time to look for you.", face: false,
  scene: {
    t: "Whose headband?", d: "The patrol from {V} is lying on the ground, and will wake up in an hour. You have two headbands in your bag.",
    a: (c, x) => [...x.p.map((v) => ({ t: "Leave the one from " + vName2(v), lean: { trust: -1 }, e: (c2, L) => { press(c2, x.vid, v, 21, "a patrol was attacked near " + x.pl + ", and a headband from " + vName2(v) + " was found there"); wicked(c2, -5); c2.blamed = (c2.blamed || []).concat([{ a: x.vid, b: v, y: c2.year, pl: x.pl }]).slice(-6); P(L, say("{V} blames ", x, c2) + vName2(v) + " for the attack on its patrol, and " + vName2(v) + " says that it is a lie. Nobody is talking about you.", "n"); } })),
      { t: "Leave a note with your name", lean: { bold: 1, trust: 0.3 }, e: (c2, L) => { wicked(c2, 12); ask("putUp", c2, "Beat a patrol, and left a note with your name on it", 240000, vName2(x.vid)); ask("priceTick", c2, []); P(L, say("The patrol woke up with your name on a piece of paper. {V} is ashamed, and has doubled the money on your head.", x, c2), "n"); } },
      { t: "Take their money, and go", lean: { thrift: 0.4 }, e: (c2, L) => { wicked(c2, 5); P(L, say("You took their money and their food, and went.", x, c2) + earn(c2, rr(30, 90) * 1000), "n"); } }],
  },
});

/* ============================ the year ============================ */
const shuffled = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
export function fillOps(c) {
  const side = sideOf(c); if (!side || c.watching || c.canonId || (c.age || 0) < 10) { if (c.ops) c.ops = null; return; } const top = side === "rogue" ? (c.ops0 === c.year - 1 ? 2 : 4) : 4, l = [], last = c.opY || {};
  const keys = shuffled(Object.keys(KINDS).filter((k) => KINDS[k].side === side && !KINDS[k].always)).sort((a, b) => (last[a] === c.year - 1 ? 1 : 0) - (last[b] === c.year - 1 ? 1 : 0)); if (side === "anbu") keys.sort((a, b) => (a === "cell" ? -1 : 0) - (b === "cell" ? -1 : 0));
  for (const k of keys) { if (l.length >= top) break; const x = KINDS[k].find(c); if (x) l.push({ k, ...x }); } if (side === "anbu") l.push({ k: "roof", n: null, lvl: 0 }); c.ops = { y: c.year, side, l };
}
export const opText = (c, o) => ({ t: up(say(KINDS[o.k].t, o, c)), d: say(KINDS[o.k].d, o, c), fight: !!(KINDS[o.k].fight || KINDS[o.k].named), lvl: o.lvl, n: KINDS[o.k].face === false ? null : o.n, id: o.id || null, dark: ["well", "fire", "blood", "hostage", "traitor"].includes(o.k) });
export function startOp(game, i) {
  const { c, commit, spend, setModal, startBattle } = game, o = opsNow(c)[i], K = o && KINDS[o.k]; if (!K || c.actions < 1) return; setModal(null);
  if (K.named) { startBattle(o.id, { type: "op", k: o.k, i, id: o.id }, 0, say(K.open, o, c)); return; }
  if (K.fight) { const own = !K.fight.by, by = own ? o.n : freshName(null, null); startBattle(keyOf(o.lvl), { type: "op", k: o.k, i, lvl: o.lvl, by }, 0, say(K.fight.open, o, c), { name: by, title: say(K.fight.title, o, c), ...(own ? { g: o.g, ...(ask("foeFight", c, o.n) || {}) } : {}) }); return; }
  commit((c2, L) => { const q = opsNow(c2)[i]; if (!q) return; spend(c2); drop(c2, q); if (K.begin) K.begin(c2, L, q); if (!K.over) now(c2, "op:" + q.k, q); });
}
provide("opFought", (c, L, b, ctx, die) => {
  /* you went alone to get somebody out of a prison (systems/caught.js) */
  if (ctx.k === "free") {
    const x = { n: ctx.name, g: ctx.g, vid: ctx.vid }; if (b.win) { c.wins = (c.wins || 0) + 1; const p = freed(c, ctx.name); heldNews(c, ctx.name, ctx.vid); if (roll(55)) press(c, c.village, ctx.vid, 9, "somebody broke into the prison of " + vName2(ctx.vid), { by: c.name }); c.health = cl(c.health - rr(4, 12), 3); if (p) chron(c, { cat: "people", line: c.name, txt: c.name + " brought " + ctx.name + " home from the prison of " + vName2(ctx.vid) + "." }); P(L, say("You got {N} out, and the two of you walked home by night. {He} will not forget it.", x, c), "e"); return; }
    const d = b.fled ? rr(4, 10) : rr(18, 38); c.health = cl(c.health - d); if (!b.fled && roll(50)) press(c, c.village, ctx.vid, 7, "somebody tried to break into the prison of " + vName2(ctx.vid), { by: c.name }); P(L, say("The guard was better than you. {N} is still a prisoner in {V}.", x, c) + " −" + d + " health.", "b"); if (c.health <= 0) die(c, L, "was killed trying to get " + ctx.name + " out of prison"); return;
  }
  const o = opsNow(c)[ctx.i], K = o && KINDS[o.k]; if (!K) return; drop(c, o); if (ctx.by) o.by = ctx.by;
  if (b.win && b.e && b.e.left && !K.named && !(K.fight || {}).by) { P(L, say("You had beaten {N}, but {he} got away from you.", o, c), "b"); return; }
  if (b.win) { c.wins = (c.wins || 0) + 1; c.health = cl(c.health - rr(3, 10), 3); if (K.win) K.win(c, L, o); else now(c, "op:" + o.k, o); return; }
  const d = b.fled ? rr(4, 10) : rr(18, 40); c.health = cl(c.health - d); if (K.side === "anbu") stand(c, b.fled ? -2 : -4); else wicked(c, 3); P(L, (b.fled ? "You broke off the fight and got away." : say(K.lose, o, c)) + " −" + d + " health.", "b"); if (c.health <= 0) die(c, L, K.side === "anbu" ? "was killed on a mission that nobody had written down" : "was killed near " + (o.pl || "the border"));
});

/* ---------- what comes of it later ---------- */
scenes({
  "op:truth": {
    who: false, head: "A LETTER FROM THE ARCHIVE", faces: (c, s) => [{ n: s.n, g: s.g, vid: c.village }], t: (c, s) => s.n + " had not done it",
    d: (c, s) => say("Somebody in the archive has compared the letters of {y2} with others, and {F} had not written them. {He} had never sold anything to anybody. You killed {him} for it.", s, c),
    a: (c, s) => { const o = odd(c, "int", 46); return [
      { t: "Tell the family", s: "Without the mask.", lean: { trust: 1, bold: 0.4 }, e: (c2, L) => { stand(c2, -4); const h = F(person0(c2, roll(50) ? "f" : "m")) + " " + s.n.split(" ").slice(1).join(" "); if (roll(45)) { hates(c2, L, { n: h, g: isWoman(h) ? "f" : "m", vid: c2.village }, "You killed " + s.n + ", who had not done anything", "You killed somebody who had done nothing"); P(L, say("You went to {F}'s family without your mask, and told them. ", s, c2) + h + " asked you to leave, and has sworn to find you when you are alone.", "b"); } else P(L, say("You went to {F}'s family without your mask, and told them. They did not forgive you. They thanked you for telling them.", s, c2), "n"); } },
      { t: "Find out who wrote them", s: oddsWord(o), lean: { wonder: 0.5, wait: 0.4 }, e: (c2, L) => { const q = tryOdds(o) ? castFor(c2, { num: [2, 3, 4, 5], far: true, not: [s.n], age: 20 }) : null; if (q) { castFate(c2, q.name, "prison", { why: "forging the letters that " + s.n + " was killed for" }); stand(c2, 5); P(L, say("It was {q}, who had owed {F} money. {q2} is in prison now, and {F}'s name is on the stone for the dead.", { ...s, q: q.name, q2: F(q.name) }, c2), "g"); } else P(L, say("You did not find out who had written the letters. {F}'s name is on the stone for the dead now.", s, c2), "n"); } },
      { t: "Tell nobody", lean: { trust: -1 }, e: (c2, L) => { dark(c2, 1); P(L, say("You put the letter back into the archive. {F} is still called a traitor.", s, c2), "b"); } },
    ]; },
  },
});
onYear("secret work", (c, L) => {
  if (c.watching) return;
  (c.purged || []).forEach((q) => { if (!q.did && !q.told && c.year - q.y >= 2 && c.anbu && roll(40)) { q.told = c.year; now(c, "op:truth", { n: q.n, g: q.g, y2: q.y }); note(c, "wronged", { who: q.n }); } });
  (c.blamed || []).slice().forEach((q) => {
    if (fighting(c, q.a, q.b) && !q.war) { q.war = c.year; moved(c, "kind", -0.6, vName2(q.a) + " and " + vName2(q.b) + " are at war, and you had a part in it"); P(L, vName2(q.a) + " and " + vName2(q.b) + " are at war. One of the reasons is the patrol near " + q.pl + " that you had attacked in " + q.y + ".", "b"); }
    else if (c.year - q.y >= 1 && c.year - q.y <= 6 && roll(10)) { c.blamed = c.blamed.filter((z) => z !== q); press(c, q.a, q.b, -14, "it came out who had really attacked the patrol near " + q.pl); wicked(c, 16); P(L, "It has come out that you had attacked the patrol near " + q.pl + " in " + q.y + ", and left a headband there. " + vName2(q.a) + " and " + vName2(q.b) + " are both looking for you now.", "b"); }
  });
  fillOps(c);
});
