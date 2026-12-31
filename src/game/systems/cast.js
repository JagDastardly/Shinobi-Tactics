/* Somebody for a part (Update 23). Old systems used to invent a name whenever they needed a person, although the village was full of people whom the game knows already.
   They ask here first now, and what happens to somebody in one place is true everywhere.
     onRoll(c)              everybody whom you know in your village who is a shinobi: { name, rank: "Chunin", num: 3, age, pw, g, temper, note, rel, near }. For the village roll (world/histories.js)
     castFor(c, o)          one of them, or null.  o: { num: [ranks], not: [names], far: true (nobody from your family, nobody you love, nobody you teach) }. The same person is not taken twice within eight years
     castFate(c, n, how, o) what has been done to them: "prison", "exile", "death", "lower", "mild" (fine, probation, suspended), "free".  o: { why, wrong: they had not done it }. Whoever was your friend may not be one afterward (systems/bitter.js, judged)
     clanHears(c, clan, t, n)  whoever you know of that clan remembers what you did (t begins with "You"), and likes you n more or less
     leads(c, vid)          your nemesis, if they belong to that village and are good enough to lead people in a war against you
   It is asked through the registry, so that nothing old has to know anything about the people. */
import { within } from "../data/callings.js";
import { clanPerson } from "../core/clanfolk.js";
import { P, loss, pick, roll } from "../core/helpers.js";
import { note } from "../core/facts.js";
import { everybody, grievedBy, onRollOf } from "./people.js";
import { bond } from "./arcs.js";
import { bitterOf, startNemesis } from "./bitter.js";
import { dies } from "./cellScenes.js";
import { lostLove } from "./bonds.js";
import { everyPeer, jot, living, matesOf, shake } from "./peers.js";
import { personOf } from "./scenes.js";
import { surnameOf } from "../world/consequences.js";
import { vName2 } from "../world/incidents.js";
import { remember } from "../world/memory.js";
import { ask, provide } from "./registry.js";

export const onRoll = (c) => onRollOf(c);
export function castFor(c, o) {
  const had = c.castY || {}, l = onRoll(c).filter((x) => (!o.num || o.num.includes(x.num)) && !(o.not || []).includes(x.name) && !(o.far && x.near) && !(had[x.name] && c.year - had[x.name] < 8) && (!o.age || x.age >= o.age)); if (!l.length) return null;
  const x = pick(l); c.castY = { ...had, [x.name]: c.year }; return x;
}
export function castFate(c, n, how, o) {
  const p = personOf(c, n), O = o || {}; if (!p || !living(p)) return false; const by = c.name, log = (t, k) => { if (p.log && p.b !== undefined) jot(c, p, t, k); }, why = O.why ? " for " + O.why : "";
  if (how === "mild") { const q = { suspend: ["You gave me a suspended sentence", "was given a suspended sentence by "], fine: ["You made me pay a fine", "had to pay a fine. The judge was "], probation: ["You put me on probation", "was put on probation by "] }[O.by] || ["You sentenced me, but let me go home", "was sentenced and went home. The judge was "]; bond(p, O.wrong ? -9 : 3); remember(c, n, q[0] + (O.wrong ? ", although I had not done it" : ""), O.wrong ? -4 : 2); log(q[1] + by, "court"); return true; }
  if (how === "free") { bond(p, 12); remember(c, n, "You cleared me in court", 6); log("was cleared in court by " + by, "court"); return true; }
  if (how === "lower") { if (typeof p.rank === "number") p.rank = Math.max(2, p.rank - 1); bond(p, -14); remember(c, n, "You took my rank from me", -5); log("lost a rank because of a sentence by " + by, "court"); }
  if (how === "prison") { p.st = "held"; p.heldY = c.year; bond(p, -34); remember(c, n, "You sent me to prison", -8); log("was sent to prison by " + by + why, "held"); }
  if (how === "exile") { p.st = "away"; p.loc = "was sent away from the village"; bond(p, -30); remember(c, n, "You had me sent away from the village", -8); log("was banned from the village by " + by + why, "court"); }
  if (how === "death") { p.alive = false; p.diedY = c.year; p.how = "was executed"; log("was executed" + why + ". The judge was " + by, "death"); if (p.log) matesOf(c, p).forEach((q) => { if (!q.id) shake(c, q, "loss", "lost " + p.name + ", who was executed"); }); note(c, "death", { who: n, how: "court" }); }
  if (["prison", "exile", "lower"].includes(how)) p.judged = { y: c.year, k: how, wrong: O.wrong ? 1 : 0 };
  /* whoever loved them hears of it as well */ if (["death", "prison"].includes(how)) grievedBy(c, n).forEach((q) => { bond(q, how === "death" ? -30 : -14); remember(c, q.name, "You sentenced " + n, how === "death" ? -8 : -4); }); return true;
}
/* one person can stand in several lists: among those who left, among your enemies, in the ties of your family */
export const everywhere = (c, n) => [personOf(c, n)].concat(c.strays || [], c.foes || [], everyPeer(c), c.gone || [], ((c.web || {}).p || {})[n] || [], clanPerson(c, n) || []).filter((p, i, a) => p && p.name === n && a.indexOf(p) === i);
/* somebody who has left a village: whoever betrayed a person of yours, a classmate who went away, an enemy who got away. o: { lvl: at least that good }. Null if there is nobody */
export function outlaw(c, o) {
  const had = c.castY || {}, l = (c.strays || []).concat(everyPeer(c).filter((p) => p.st === "rogue"), (c.foes || []).filter((p) => p.rogue && !p.id)).filter((p) => p && living(p) && (p.rogue || p.st === "rogue") && !["held", "down"].includes(p.st) && !p.friend && !p.org && (p.lvl || p.pw || 0) >= ((o || {}).lvl || 0) && !(had[p.name] && c.year - had[p.name] < 8)); if (!l.length) return null;
  const p = pick(l); c.castY = { ...had, [p.name]: c.year }; return { name: p.name, g: p.g || p.gender, lvl: p.lvl || p.pw, from: p.vid || null, p };
}
/* all of them, the strongest first, with the reason why they are wanted: the bounty board (world/wanted.js) */
export const outlaws = (c, o) => [].concat(c.strays || [], everyPeer(c).filter((p) => p.st === "rogue"), (c.foes || []).filter((p) => p.rogue && !p.id)).filter((p, i, a) => p && living(p) && (p.rogue || p.st === "rogue") && !["held", "down"].includes(p.st) && !p.friend && !p.org && p.side !== "good" && a.findIndex((q) => q.name === p.name) === i && (p.lvl || p.pw || 0) >= ((o || {}).lvl || 0)).map((p) => { const x = (p.log || []).filter((q) => q.k === "rogue").pop(), w = p.why ? (p.left > 100 && p.vid ? "Left " + vName2(p.vid) + " in " + p.left + ". " : "") + ((p.g || p.gender) === "f" ? "She " : "He ") + p.why : x ? x.t.replace(/\. It began.*$/, "") : ""; return { name: p.name, g: p.g || p.gender, lvl: Math.round(p.lvl || p.pw), from: p.vid || c.village, why: (w ? w.charAt(0).toUpperCase() + w.slice(1).replace(/[.]$/, "") : "Has left the village") + (x && !p.why ? " in " + x.y : "") + "." }; }).sort((a, b) => b.lvl - a.lvl);
/* brought to prison by somebody who was paid for it */
/* people who stand in none of these lists: the wider family (core/kin.js), the Jonin of another squad, whoever serves under you */
const elsewhere = (c, n) => (Array.isArray(c.kinW) ? c.kinW : []).filter((w) => w.name === n).concat(((c.peers || {}).sq || []).map((q) => q.sensei).filter((q) => q && q.name === n), ((c.cmd || {}).team || []).filter((q) => q && q.name === n));
export function castHeld(c, n, how) { elsewhere(c, n).forEach((w) => { w.st = "held"; w.heldY = c.year; }); everywhere(c, n).forEach((p) => { p.st = "held"; p.heldY = c.year; if (p.log && p.b !== undefined) jot(c, p, how, "held"); }); return true; }
/* somebody has been killed in a place where nobody would have looked for them */
export function castDead(c, n, how) { elsewhere(c, n).forEach((w) => { if (w.to !== undefined) { w.y = c.year; w.how = how; } else { w.alive = false; w.diedY = c.year; } }); everywhere(c, n).forEach((p) => { p.alive = false; p.diedY = c.year; p.how = how; if (p.log && p.b !== undefined) jot(c, p, how, "death"); if (p.rv) p.rv.over = c.year; }); return true; }
/* A clan is gone, and whoever belonged to it and is known to you shares what happened to it.
   how: "night" nobody who was at home is alive, "hunt" most are dead and the others have fled, "flee" a third is dead and the others have fled,
        "all", "children", "go": you led the attack and decided about them (systems/ruin.js)
   People who had left the village or are in prison were not there. What happens in your own house is told in systems/clanfall.js */
const SHARE = { night: 100, hunt: 62, flee: 34, all: 100, children: 100, go: 0 }, HOWS = { night: "was killed on the night the whole clan was killed", hunt: "was killed when the clan was hunted", flee: "was killed when the clan was driven out" };
const WAS = [[/^Your crush/, "was the one you liked"], [/^Your former /, "had been your "], [/^Your old /, "had been your "], [/^(Your \w+|\S+) owes? (him|her) a favor$/, (m, who) => "had once helped " + who.replace(/^You/, "you")], [/^Your late /, "was your "], [/^Owes /, "owed "], [/^Saved by /, "had been saved by "], [/^Saved /, "had saved "], [/^Served /, "had served "], [/^Grew up /, "grew up "], [/^/, null]];
export const wasTo = (x) => { const a = x.as[0] || "somebody you knew", w = WAS.find((q) => q[0].test(a)); return w[1] ? a.replace(w[0], w[1]) : "was " + within(a); };
export function clanFate(c, L0, N, how) {
  if (!N || c.watching || SHARE[how] === undefined) return false; const L = L0 || (c.logNow = c.logNow || []), mine = N === c.clan, by = ["all", "children", "go"].includes(how), home = new Set((mine && ask("clanHouse", c) || []).map((p) => p.name)), dead = [], here = [], fled = [], team = c.team || [];
  Object.values(everybody(c)).forEach((x) => {
    if (!x.alive || x.id || x.line || (x.fam && !x.far) || home.has(x.n) || !(x.clan === N || surnameOf(x.n) === N)) return; const l = everywhere(c, x.n); if (l.some((p) => !living(p) || ["rogue", "away", "held", "lost"].includes(p.st))) return;
    const near = [c.sensei, c.crush].concat(team).some((p) => p && p.name === x.n); if (how === "night" && near && roll(50)) here.push(x); else if (roll(SHARE[how]) && !(how === "children" && (x.age || 30) < 14)) dead.push(x); else if (how !== "children") fled.push(x);
  });
  dead.forEach((x) => { const t = by ? "was killed when " + c.name + " destroyed the " + N : HOWS[how]; const kin = x.far && (c.kinW || []).find((w) => w.name === x.n); if (kin) { kin.y = c.year; kin.how = t; } const mate = team.find((p) => p.name === x.n), love = c.crush && c.crush.name === x.n ? c.crush : null, p = everyPeer(c).find((q) => q.name === x.n), friends = p ? matesOf(c, p).filter((q) => !q.id && living(q)) : []; if (love) lostLove(c, L, love, { diedY: c.year, g: x.g }); castDead(c, x.n, t); if (mate) { mate.alive = true; dies(c, L, mate, t, "night"); } else if (!love && !by && (x.p.rel || x.p.bond || 0) >= 70) loss(c, L, x.n, { g: x.g, how: "killed" }); friends.forEach((q) => shake(c, q, "loss", "lost " + x.n + ", who " + t)); });
  const left = here.concat(fled); left.forEach((x) => everywhere(c, x.n).forEach((p) => { if (fled.includes(x)) { p.st = "away"; p.loc = "somewhere across the border"; if (p.log && p.b !== undefined) jot(c, p, "fled from the village when the " + N + " were " + (by ? "destroyed" : "driven out"), "away"); } if (!by && !p.id) shake(c, p, "loss", "lost the whole family" + (how === "night" ? " in one night" : ""), true); }));
  /* two of them at most look for you for the rest of their lives */ let hunts = 0;
  if (by) left.forEach((x) => { const p = everywhere(c, x.n)[0]; if (!p) return; bond(p, -60); remember(c, x.n, "You destroyed my clan", -10); if ((x.age || 30) > 13 && hunts < 2 && roll(45) && (hunts += 1)) startNemesis(c, L, p, "You destroyed the " + N, "You destroyed my family", 70, null); });
  const say = (l) => l.slice(0, 5).map((x) => x.n + " " + wasTo(x) + ".").join(" ") + (l.length > 5 ? " You knew " + (l.length - 5) + " more of them." : "");
  if (dead.length) P(L, (dead.length > 1 ? "You knew some of the " + (mine ? "other " : "") + "dead. " : "You knew one of the " + (mine ? "other " : "") + "dead. ") + say(dead), "b"); if (here.length) P(L, here.map((x) => x.n).join(" and ") + (here.length > 1 ? " were" : " was") + " on the road with you that night, and " + (here.length > 1 ? "are" : "is") + " alive.", "e"); if (fled.length) P(L, (fled.length > 1 ? "Some of those who have fled are people you know. " : "One of those who have fled is somebody you know. ") + say(fled), "b"); return true;
}
/* people who lead soldiers have a way to do it. It follows from who they are */
const STYLE = { reckless: "Reckless", patient: "Cautious", stubborn: "Defensive", curious: "Improviser", loyal: "Beloved", gentle: "Cautious", merciful: "Cautious", charming: "Beloved", greedy: "Aggressive", jealous: "Relentless", suspicious: "Intelligent", blunt: "Aggressive" };
export const captains = (c, n) => everyPeer(c).filter((p) => living(p) && !p.id && !p.st && (p.rank || 0) >= 4 && p.age >= 24 && p.age <= 66).sort((a, b) => (b.pw || 0) - (a.pw || 0)).slice(0, n).map((p) => ({ name: p.name, id: null, traits: [STYLE[p.temper] || "Defensive"], known: 1 }));
export function leads(c, vid) { const p = bitterOf(c, "nemesis").filter((q) => q.vid === vid && !q.st && !q.rogue && !q.id && (q.lvl || q.pw || 0) >= 40 && (q.age || 30) >= 20).sort((a, b) => b.rv.heat - a.rv.heat)[0]; return p && roll(60) ? { name: p.name, id: null, foe: p.name, trait: STYLE[p.temper] || "Relentless", title: "has been looking for you since " + p.rv.y } : null; }
/* a whole clan has heard what you did: whoever of them you know has an opinion about it from then on */
export function clanHears(c, clan, t, n) { Object.values(everybody(c)).filter((x) => x.alive && !x.id && !x.fam && !x.line && x.n !== c.name && (x.clan === clan || surnameOf(x.n) === clan)).slice(0, 8).forEach((x) => { everywhere(c, x.n).forEach((p) => bond(p, n)); remember(c, x.n, t, Math.max(-9, Math.min(9, Math.round(n / 2)))); }); }
provide("clanHears", clanHears); provide("isKnown", (c, n) => everywhere(c, n).length > 0); provide("recordOf", (c, n) => everywhere(c, n)[0] || null); provide("onRoll", onRoll); provide("castFor", castFor); provide("castFate", castFate); provide("captains", captains); provide("outlaw", outlaw); provide("castDead", castDead); provide("outlaws", outlaws); provide("castHeld", castHeld); provide("leads", leads); provide("clanFate", clanFate);
