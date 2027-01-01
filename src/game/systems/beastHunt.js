/* Going after a tailed beast. Nobody runs into one by chance: first you have to find it, and then you decide what you want from it.
     c.hunt9              { id, y, n: how much you know (0 to 3), did: { way: 1 }, say: [what you have found out] }
     WAYS                 how you can look for it. Each can be used once a year, takes a Duty action, and needs something that you can do
     lookFor(c, L, id, k) one of them. goTo(c, L) when you know enough: a film (ui/beastShots.js), and then the scene "beast:found"
     hostRule(c, b)       { ok, why }   whether you can fight somebody who carries one. A beast inside a person means a fight against that person
     hostFought           what comes of it (actions/battleOutcome.js). The scene "beast:host" decides what happens to them
     sendSealers, tellThem   the village goes after it, and you stay at home
   Where the beasts are is world/hosts.js, what is done with one that has been beaten is systems/sealing.js. None of them can be killed for good */
import { BEASTS, tailed } from "../data/villages.js";
import { NAMED, killNamed, newsItem } from "../data/shinobi.js";
import { isWoman } from "../data/looks.js";
import { P, cl, money, pick, randName, roll, rr } from "../core/helpers.js";
import { spendTime } from "../core/time.js";
import { moved } from "../core/mind.js";
import { sensesOf } from "../combat/senses.js";
import { revealBeast, vName2 } from "../world/incidents.js";
import { fighting, press } from "../world/friction.js";
import { TEMPER, angerWord, beastWhere, fateNews, freeOne, hostAge, hostDied, roamOf, spotOf, tookFrom } from "../world/hosts.js";
import { ask, onYear, provide } from "./registry.js";
import { scenes } from "./scenes.js";
import { craftOf, holdBeast, letGoIn, sealArts } from "./sealing.js";
import { huntsWith, watch } from "./jinchuriki.js";

const beast = (id) => BEASTS.find((b) => b.id === +id) || BEASTS[8], THE = (id) => "the " + tailed(beast(id).tails), TTL = (id) => "The " + tailed(beast(id).tails), v = (c, k) => (c.stats || {})[k] || 0;
const fair = (n) => Math.round(cl(n, 5, 95));
/* what it leaves behind, and where it can be met */
const SIGN = {
  1: ["You found a road that lies under a meter of sand, and next to it a track as wide as a river.", "It is lying in a hollow between two dunes. It never sleeps, but it has not moved for two days."],
  2: ["In a burned temple the ashes were still warm, and the last flames on the beams were blue.", "It comes to the ruins of the temple every evening, and leaves before it gets light."],
  3: ["The fishermen do not go out anymore. One of them showed you a net with a hole in it that a house would fit through.", "It lives in a lake, and comes up in the early morning to breathe."],
  4: ["There is a hot spring where there was none last year, and next to it the print of a hand as large as a cart.", "In the evening it sits on the edge of a crater and looks down into the valley."],
  5: ["Steam was standing over the valley. The hoofprints in the grass were as deep as a well.", "It drinks from the same river every morning, before the sun comes up."],
  6: ["The walls of an empty farm had melted, and the grass around it was still wet.", "It has made its nest in a dead forest. You only have to follow the bubbles."],
  7: ["Golden dust was lying on every roof of a village, and nobody there could wash it off.", "It comes out at night when there are no clouds, and flies over the same forest every time."],
  8: ["The harbor of an island was full of broken masts. Something had pulled the ships down from below.", "It is lying between two islands. The people who live there think that it is a reef."],
  9: ["You walked for an hour over trees that were lying on the ground, all of them in the same direction.", "It is sleeping in a valley behind a mountain. There is not a single bird in the forest around it."],
};
const MISS = { ask: "Everybody had seen it, and everybody had seen it somewhere else. You paid for the drinks.", trail: "The trail ended at a river, and did not go on at the other side.", feel: "You sat on a hill for a week and felt nothing but the wind and two deer.", tags: "You waited for nine days. One of the tags caught fire, and it was a boar.", pet: "Your summons came back after four days, hungry, and had found nothing.", inner: "The beast inside you said that it would not tell you even if it knew." };
export const NEED = 2, MOST = 3;
/* k: [name, what it is, how likely it is, whether you can, what it costs]. In ui order */
export const WAYS = {
  name: { n: "Call it by its name", d: () => "You let it go once. It will come if it hears you.", odds: () => 92, can: (c, id) => !!letGoIn(c, id), why: "Only if you have let it go once" },
  ask: { n: "Ask the people who live there", d: () => money(20000) + " for a boat, a guide, and drinks.", odds: (c) => 44 + v(c, "int") * 0.25 + Math.min(10, (c.standing || 0) * 0.1), can: (c) => (c.ryo || 0) >= 20000, why: "You need " + money(20000), pay: 20000 },
  trail: { n: "Follow what it has destroyed", d: () => "You need to be fast, and to be able to read a track.", odds: (c, id) => 20 + v(c, "spd") * 0.35 + v(c, "int") * 0.15 + Math.min(24, ((roamOf(c, id) || {}).hits || 0) * 8), can: () => true },
  feel: { n: "Feel for its chakra", d: () => "No chakra in the world is larger. It works best for a sensor.", odds: (c) => 34 + Math.max(sensesOf(c).felt, sensesOf(c).seen) * 0.7, can: (c) => sensesOf(c).sensor || !!sensesOf(c).eye, why: "Only for a sensor, or for eyes that see chakra" },
  tags: { n: "Hang up sealing tags, and wait", d: () => "They burn when it comes close. It depends on your Fuinjutsu.", odds: (c) => 26 + craftOf(c) * 0.7, can: (c) => sealArts(c).length > 0, why: "You do not know a sealing technique" },
  pet: { n: "Send your summons", d: (c) => "The " + String(c.summon || "summons").toLowerCase() + " can go where people cannot.", odds: (c) => 58 + (c.sage ? 14 : 0), can: (c) => !!c.summon, why: "You have not signed a contract with any animals" },
  inner: { n: "Ask the beast inside you", d: () => "They can feel each other. It depends on how well the two of you get along.", odds: (c) => 24 + ((c.beast || {}).rel || 0) * 0.7, can: (c) => !!c.beast && (c.beast.stage || 0) >= 1, why: "Only for somebody who talks to a beast of their own" },
};
export const wayOdds = (c, id, k) => fair(WAYS[k].odds(c, id)), huntOf = (c, id) => (c.hunt9 && c.hunt9.id === +id ? c.hunt9 : null);
export function begin(c, L, id) { if (!freeOne(c, id)) return false; if (!huntOf(c, id)) c.hunt9 = { id: +id, y: c.year, n: 0, did: {}, say: [] }; return true; }
huntsWith(begin);
export function lookFor(c, L, id, k) {
  const W = WAYS[k]; if (!W || !W.can(c, id) || !begin(c, L, id)) return false; const h = c.hunt9; if (h.did[k] || h.n >= MOST) return false; if (!spendTime(c, "duty")) { P(L, "You had no Duty action left this year to go and look for it.", "n"); return false; }
  if (W.pay) c.ryo -= W.pay; h.did[k] = 1; h.y = c.year; if (roll(wayOdds(c, id, k))) { h.n = k === "name" ? MOST : h.n + 1; const s = k === "name" ? "You called its name three times from the top of a hill. An hour later the ground began to shake." : h.n >= MOST ? "You have watched it for two weeks. You know when it is tired, and from where the wind has to come." : SIGN[id][h.n - 1]; h.say = h.say.concat([s]); P(L, s + (h.n === NEED ? " You know where it is now." : ""), "g"); return true; }
  h.say = h.say.concat([MISS[k] || "You did not find anything."]); P(L, MISS[k] || "You did not find anything.", "n"); return true;
}
/* you go there. Whoever has watched it for longer has the advantage in a fight */
export function goTo(c, L) {
  const h = c.hunt9, r = h && roamOf(c, h.id); if (!r || h.n < NEED) return false; r.seen = c.year; revealBeast(c, h.id);
  watch(c, { step: "found", id: h.id, who: "me", top: TTL(h.id), t: "You Have Found It", l: ["It is " + spotOf(r.at) + ", exactly where you had expected it.", { Raging: "It has noticed you, and it is raging.", Angry: "It has noticed you, and it is angry.", Restless: "It has noticed you. It does not trust you.", Wary: "It has noticed you, and waits to see what you do.", Calm: "It has noticed you, and it is calm." }[angerWord(r.anger)]], go: "Go On" });
  c.scenes = (c.scenes || []).filter((s) => s.k !== "beast:found"); c.scenes.unshift({ k: "beast:found", y: c.year, id: h.id, n: h.n }); return true;
}
export const talkOdds = (c, id) => { const r = roamOf(c, id) || { anger: 50 }, B = c.beast; return fair(14 + (100 - r.anger) * 0.36 - TEMPER[id].wild * 0.5 + (letGoIn(c, id) ? 34 : 0) + (B ? ((B.stage || 0) >= 2 ? 16 : (B.stage || 0) >= 1 ? 5 : -8) : 0) + (c.sage ? 8 : 0) + Math.max(-12, Math.min(10, (c.karma || 0) * 0.2))); };
export const leadOdds = (c, n) => fair(24 + v(c, "spd") * 0.52 + (n >= MOST ? 10 : 0));
export const fightOf = (c, id, n, text, bad) => { const b = beast(id); return { key: "beastRaw", ctx: { type: "mission", key: "S", beastId: b.id, story: { t: "Sealing " + b.name, pay: [200000, 500000] } }, adv: bad ? -1 : n >= MOST ? 1 : 0, text, forced: { name: b.name, title: TTL(b.id) } }; };
const settle = (c, id, n) => { const r = roamOf(c, id); if (r) { r.anger = Math.round(cl(n === undefined ? r.anger : n)); r.seen = c.year; } };
const over = (c, id) => { if (huntOf(c, id)) delete c.hunt9; };

/* ---- the village does it ---- */
const leads = (c) => c.rank >= 6 && !c.retired && !c.rogue && !!c.vil;
export function sendSealers(c, L, id) { const r = freeOne(c, id); if (!leads(c) || !r || r.sent) return false; if (!spendTime(c, "duty")) { P(L, "You had no Duty action left this year.", "n"); return false; } r.sent = { v: c.village, y: c.year }; P(L, "You sent twelve of your best sealers after " + THE(id) + ". You will hear from them next year.", "g"); return true; }
export function tellThem(c, L, id) { const r = roamOf(c, id), h = huntOf(c, id); if (!r || !h || h.n < NEED || c.rogue || r.sent) return false; r.sent = { v: c.village, y: c.year }; c.standing = cl((c.standing || 0) + 5); over(c, id); P(L, "You drew a map for the sealers of your village, and marked the place where " + THE(id) + " can be found. They left the same evening.", "g"); return true; }

/* ---- somebody carries it ---- */
export function hostRule(c, b) {
  const w = beastWhere(c, b), age = hostAge(c, b.id); if (w.k !== "host") return { ok: false, why: "" }; if (age !== null && age < 16) return { ok: false, age, why: w.host + " is only " + (age < 1 ? "a baby" : age + (age === 1 ? " year old" : " years old")) + ". Nobody fights a child." };
  if (w.vid === c.village && !c.rogue) return { ok: false, age, why: w.host + " carries it for your own village." }; if (c.rogue || c.akatsuki) return { ok: true, age, why: "You have to fight " + w.host + ", and the beast will help." };
  if (fighting(c, c.village, w.vid)) return { ok: true, age, war: 1, why: "You are at war. You have to fight " + w.host + ", and the beast will help." }; return { ok: false, age, why: "Only in a war against " + vName2(w.vid) + ", or if you do not belong to any village." };
}
/* who stands in front of you: somebody from the histories as they are, and anybody else as a shinobi who can let a beast out */
export function hostFoe(c, b) { const h = ((c.world || {}).hosts || {})[b.id] || {}, w = beastWhere(c, b); return h.named && NAMED[h.named] ? { key: h.named, forced: undefined } : { key: "jin", forced: { name: w.host, title: "Carries the " + tailed(b.tails) + " for " + vName2(w.vid) } }; }
export function hostFought(c, L, b, ctx, die) {
  const id = ctx.beast, w = beastWhere(c, beast(id)), n = b.e.name; revealBeast(c, id);
  if (b.win) { c.infamy = cl((c.infamy || 0) + 8); c.scenes = (c.scenes || []).filter((s) => s.k !== "beast:host"); c.scenes.unshift({ k: "beast:host", y: c.year, id, n, vid: w.vid || ctx.vid, war: ctx.war ? 1 : 0, g: (((c.world || {}).hosts || {})[id] || {}).g || (isWoman(n) ? "f" : "m") }); P(L, n + " cannot stand up anymore, and the red chakra is gone.", "e"); return; }
  const d = b.fled ? rr(6, 14) : rr(24, 46); c.health = cl(c.health - d); if (c.village && w.vid && !c.rogue) press(c, c.village, w.vid, 6, "the attack on " + n, { by: c.name }); P(L, b.fled ? "You got away from " + n + " with burns on both arms. −" + d + " health." : n + " was stronger than you, and the beast was stronger than both of you. You were carried home. −" + d + " health.", "b"); if (c.health <= 0) die(c, L, "was killed by " + n);
}
provide("hostFought", hostFought);
/* somebody who carries a beast stands in your way in an ordinary fight: grown up, from another village, and nobody whom the histories know. If there is nobody like that, it is somebody who only has the chakra of a beast in them */
provide("strayHost", (c, cx) => {
  const l = BEASTS.map((b) => ({ b, w: beastWhere(c, b), h: ((c.world || {}).hosts || {})[b.id] || {} })).filter(({ b, w, h }) => w.k === "host" && !h.named && !h.canon && w.vid !== c.village && (!cx.vid || cx.vid === c.village || w.vid === cx.vid) && (hostAge(c, b.id) || 0) >= 16), x = pick(l); if (x) return { id: x.b.id, forced: hostFoe(c, x.b).forced };
  return { forced: { name: randName(roll(50) ? "f" : "m"), title: "Has the chakra of a tailed beast" } };
});
/* and has died in it. What becomes of the beast is the same as for everybody else */
provide("strayFell", (c, L, id) => {
  const h = ((c.world || {}).hosts || {})[id]; if (!h || !h.name || h.alive === false) return; const n = h.name, v = h.village, r = hostDied(c, L, id, { name: n, g: h.g, age: hostAge(c, id) || 30, v, place: c.war ? "war" : "away", how: "was killed by " + c.name }); revealBeast(c, id); if (c.village && !c.rogue) press(c, c.village, v, 22, "the death of " + n + ", who carried " + THE(id), { by: c.name, grave: 1 });
  newsItem(c, fateNews(r, n + ", who carried " + THE(id) + " for " + vName2(v) + ", was killed by " + c.name + "."), "THE BEASTS", true); P(L, r.out === "free" ? n + " carried " + THE(id) + ". It broke out while you were still standing there, and was gone before you could do anything." : r.out === "gone" ? n + " carried " + THE(id) + ". It is gone as well, for now." : n + " carried " + THE(id) + ". People from " + vName2(r.v || v) + " came at once, and took the beast with them.", "e"); if (r.out === "free") watch(c, { step: "free", id, home: 0, vid: v, top: TTL(id), t: "It Is Free", l: [n + " is dead, and nobody was there who knew how to close the seal.", "It was last seen " + spotOf((roamOf(c, id) || {}).at) + ". Somebody will have to hunt it down."], go: "Go On" });
});
/* it has won the fight, and somebody has made it angry */
provide("beastLost", (c, id) => { const r = roamOf(c, id); if (r) { r.anger = Math.round(cl(r.anger + rr(6, 14))); r.seen = c.year; } });

/* ---- the scenes ---- */
const HE = (s) => (s.g === "f" ? ["She", "she", "her", "her"] : ["He", "he", "him", "his"]), MASTER = 200000;
scenes({
  "beast:found": { who: false, urgent: true, shot: (c, s) => ask("beastPic", c, s, "found"), head: (c, s) => TTL(s.id), t: "It Is Looking at You", ok: (c, s) => !!roamOf(c, s.id), d: (c, s) => { const r = roamOf(c, s.id), b = beast(s.id); return b.name + " is as large as a hill, and has turned its head to you. " + TEMPER[s.id].is + " Right now it is " + angerWord(r.anger).toLowerCase() + "." + (r.hits ? " It has destroyed " + (r.hits === 1 ? "one town" : r.hits + " towns") + " since it has been free." : "") + (letGoIn(c, s.id) ? " It knows you. You let it go in " + letGoIn(c, s.id) + " AH." : ""); },
    a: (c, s) => { const o = talkOdds(c, s.id), q = leadOdds(c, s.n), r = roamOf(c, s.id) || {}; return [
      { t: "Fight it", s: (s.n >= MOST ? "You have watched it, and have the advantage. " : "") + "If you win, it can be bound and sealed. Nobody can kill it for good.", can: () => c.age >= 15, lean: { bold: 1 }, e: (c2, L) => { c2.fightCall = fightOf(c2, s.id, s.n, beast(s.id).name + " has stood up."); over(c2, s.id); P(L, "You took off your bag and put it down behind a rock.", "n"); } },
      { t: "Talk to it", s: o + "% that it listens. If it does not, it attacks you first.", lean: { kind: 1 }, e: (c2, L) => { if (roll(o)) { settle(c2, s.id, (r.anger || 40) - 20); c2.scenes.unshift({ k: "beast:talk", y: c2.year, id: s.id }); P(L, "You sat down on the ground and told it your name. " + beast(s.id).name + " lay down as well. “Well,” it said. “What do you want?”", "e"); } else { c2.fightCall = fightOf(c2, s.id, 0, beast(s.id).name + " did not let you finish the sentence.", true); over(c2, s.id); P(L, "“I've heard that before,” said " + beast(s.id).name + ".", "b"); } } },
      { t: "Lead it away from people", s: q + "% that it follows you to where nobody lives." + (c.rogue ? "" : " The villages pay for it.") + " If it goes wrong, you are hurt.", e: (c2, L) => { over(c2, s.id); const r2 = roamOf(c2, s.id); if (roll(q)) { r2.at = pick(TEMPER[s.id].at); settle(c2, s.id, r2.anger - 26); r2.hits = 0; const n = c2.rogue ? 0 : rr(8, 14) * 10000; c2.ryo += n; c2.standing = cl((c2.standing || 0) + (c2.rogue ? 2 : 8)); P(L, "It followed you for two days and a night, over three mountains. It is " + spotOf(r2.at) + " now, and nobody lives there." + (n ? " +" + money(n) + "." : ""), "e"); newsItem(c2, c2.name + " has led " + THE(s.id) + " away from the towns. Nobody was hurt.", "THE BEASTS", true); } else { const d = Math.min(rr(14, 28), Math.max(0, c2.health - 5)); c2.health -= d; settle(c2, s.id, r2.anger + 12); P(L, "It was faster than you had thought. You woke up in a ditch, and it was gone. −" + d + " health.", "b"); } } },
      { t: "Go away again, quietly", s: "You know where it is, and can come back this year.", e: (c2, L) => P(L, "You walked backward until you could not see it anymore. It did not follow you.", "n") }]; } },
  "beast:talk": { who: false, urgent: true, shot: (c, s) => ask("beastPic", c, s, "found"), head: (c, s) => TTL(s.id), t: "“What Do You Want?”", ok: (c, s) => !!roamOf(c, s.id), d: (c, s) => { const r = roamOf(c, s.id); return beast(s.id).name + " has put its head down on its paws, so that it can see you. " + (r.from ? "It talks about " + r.from + " as if " + (isWoman(r.from) ? "she" : "he") + " were still there. " : "It says that nobody has talked to it like this for a long time. ") + "Now it is waiting for your answer."; },
    a: (c, s) => [
      { t: "“Come with me.”", s: c.sealing ? "You are holding another beast already." : "It lets you bind it, without a fight. You have about three years to decide where it is sealed.", can: () => !c.sealing, e: (c2, L) => { over(c2, s.id); if (holdBeast(c2, L, s.id, 0.3, "talk")) P(L, "“If I don't like it, I'll leave,” said " + beast(s.id).name + ", and held still.", "e"); } },
      { t: "“Stay away from the towns.”", s: "It leaves people alone for many years. Standing +8.", e: (c2, L) => { over(c2, s.id); const r = roamOf(c2, s.id); if (r) { r.peace = c2.year + rr(12, 20); r.hits = 0; } settle(c2, s.id, 4); c2.standing = cl((c2.standing || 0) + 8); c2.freed = { ...(c2.freed || {}), [s.id]: c2.year }; P(L, "“Then tell them to stay away from me,” said " + beast(s.id).name + ". You promised to tell them.", "e"); newsItem(c2, c2.name + " has talked to " + THE(s.id) + ". It has promised to leave people alone.", "THE BEASTS", true); } },
      { t: "“Nothing. I wanted to see you.”", s: "It will remember you, and it will be easier to seal if you ever come back for it.", lean: { kind: 1 }, e: (c2, L) => { over(c2, s.id); settle(c2, s.id, 10); c2.freed = { ...(c2.freed || {}), [s.id]: c2.year }; moved(c2, "kind", 0.7, "You sat with " + THE(s.id) + " for an evening"); P(L, "You stayed until it was dark. It told you about a man with horns and a staff who had given each of the nine a name.", "e"); } }] },
  "beast:host": { who: false, urgent: true, head: "AFTER THE FIGHT", t: (c, s) => s.n + " cannot fight anymore", d: (c, s) => "The seal shines through " + HE(s)[3] + " shirt. You can open it, and take " + THE(s.id) + " out of " + HE(s)[2] + ". Nobody who has carried a beast for years survives that, and " + HE(s)[1] + " knows it.",
    a: (c, s) => { const can = sealArts(c).length > 0 || c.ryo >= MASTER, [He, he, him] = HE(s), F = () => ((c.world || {}).hosts || {})[s.id] || {}; return [
      { t: "Take the beast out of " + him, s: can ? He + " dies. The beast is bound, and you have about three years to seal it. " + vName2(s.vid) + " will never forgive it." + (sealArts(c).length ? "" : " " + money(MASTER) + " for a sealing master.") : "You need a sealing technique, or " + money(MASTER) + " for a sealing master.", can: () => can && !c.sealing, lean: { kind: -1 }, e: (c2, L) => { if (!sealArts(c2).length) c2.ryo -= MASTER; const id9 = F().named; tookFrom(c2, s.id, "was killed by " + c2.name); if (id9) killNamed(c2, id9, L, "was killed by " + c2.name); c2.kills = (c2.kills || 0) + 1; c2.darkDeeds = (c2.darkDeeds || 0) + 1; c2.karma = (c2.karma || 0) - 12; c2.infamy = cl((c2.infamy || 0) + 20); holdBeast(c2, L, s.id, 0.15, "fight"); if (c2.village && !c2.rogue) press(c2, c2.village, s.vid, 55, "the death of " + s.n + ", who carried " + THE(s.id), { by: c2.name, grave: 1 }); P(L, s.n + " asked you to close " + (s.g === "f" ? "her" : "his") + " eyes afterward, and you did.", "b"); newsItem(c2, s.n + ", who carried " + THE(s.id) + " for " + vName2(s.vid) + ", is dead, and the beast is gone. Everybody knows who did it.", "THE BEASTS", true); } },
      { t: "Let " + him + " live", s: He + " keeps the beast. Neither of them will forget it.", lean: { kind: 1 }, e: (c2, L) => { const h = ((c2.world || {}).hosts || {})[s.id]; if (h) h.owes = c2.year; c2.karma = (c2.karma || 0) + 6; c2.freed = { ...(c2.freed || {}), [s.id]: c2.year }; if (c2.village && !c2.rogue) press(c2, c2.village, s.vid, -6, "you let " + s.n + " live", { by: c2.name }); P(L, "You left " + him + " your bandages and went away. Behind you, a voice that was not " + (s.g === "f" ? "hers" : "his") + " said: “I won't forget that.”", "e"); } },
      ...(s.war && c.war ? [{ t: "Take " + him + " prisoner", s: vName2(s.vid) + " has to fight without the beast. Standing +12.", e: (c2, L) => { if (c2.war) c2.war.momentum = cl((c2.war.momentum || 50) + rr(10, 16)); c2.standing = cl((c2.standing || 0) + 12); P(L, s.n + " walked in front of you with both hands tied, and did not say a word. " + vName2(s.vid) + " has pulled back from two valleys.", "g"); newsItem(c2, s.n + ", who carries " + THE(s.id) + " for " + vName2(s.vid) + ", has been taken prisoner.", "WAR", true); } }] : [])]; } },
});
/* what you knew about it grows old: it does not stay where it is forever */
onYear("the hunt for a beast", (c, L) => { const h = c.hunt9; if (!h) return; if (!roamOf(c, h.id) || c.year - h.y > 2) { delete c.hunt9; if (!c.watching && c.alive !== false && h.n) P(L, "You have lost the trail of " + THE(h.id) + ".", "n"); return; } h.did = {}; if (h.n >= NEED && c.year > h.y) h.n = 1; });
