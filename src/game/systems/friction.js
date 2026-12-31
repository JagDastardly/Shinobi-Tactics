/* What friction between villages (world/friction.js) means for you: your own council that wants to know what you are doing, and an envoy with a demand. */
import { P, cl, money, roll, rr } from "../core/helpers.js";
import { moved } from "../core/mind.js";
import { TONES } from "../data/disputes.js";
import { chron } from "../world/chronicle.js";
import { frictionOf, levelOf, mineIn, openWar, pairsOf, press, reasonsFor, settle } from "../world/friction.js";
import { greatWarAt } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { landOf } from "../world/lands.js";
import { rememberVillage } from "../world/memory.js";
import { beginWar } from "../war/greatwars.js";
import { odds, oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";
import { onYear, provide } from "./registry.js";
import { leads } from "../core/leads.js";

provide("beginWar", (c, L, vid) => beginWar(c, L, [vid]));
/* whoever has a high rank, or has done a good part of it, is in the room */
provide("demand", (c, L, vid) => c.rank >= 2 && !c.watching && (c.rank >= 4 || mineIn(c, vid, 4) >= 10) && queueScene(c, "fr:demand", { vid }));
const list = (R) => R.map((x) => x.t + (x.poor ? ", and the " + x.poor + " has had a bad year" : "")).join("; "), tone = (c, s) => TONES.find((t) => t.k === (frictionOf(c, c.village, s.vid).tone || "justice")) || TONES[1], kage = (c) => (c.rank >= 6 ? "You" : "Your Kage"), F = (c, s) => frictionOf(c, c.village, s.vid);
/* a Kage pays out of the treasury of the village, and everybody else gives what they can */
const purse = (c) => (leads(c) && c.vil ? c.vil.treasury || 0 : c.ryo), pay = (c, n) => { if (leads(c) && c.vil) c.vil.treasury = Math.max(0, (c.vil.treasury || 0) - n); else c.ryo -= n; };
/* every time it is settled, it is worth less than the time before, unless there have been quiet years in between */
const cooled = (c, s, n) => { const f = F(c, s), t = (f.told || []).filter((y) => c.year - y <= 14); f.n = Math.max(22, f.n - n * 0.8 * 0.6 ** t.length); f.st = null; f.told = t.concat(c.year); };
const talkOdds = (c, s) => Math.round(cl(odds(c, "int", 46, 6) + (c.standing - 50) * 0.2 - (F(c, s).n - 74) * 0.8 - Math.min(20, mineIn(c, s.vid, 4) * 0.6), 8, 90)), fightOdds = (c) => odds(c, c.stats.tai > c.stats.nin ? "tai" : "nin", 60, 6);
scenes({
  "fr:demand": {
    who: false, head: "AN ENVOY", t: (c, s) => vName2(s.vid) + " wants " + tone(c, s).want, ok: (c, s) => !c.war && !c.rogue && F(c, s).st === "demand",
    /* whoever the text says that the envoy is */ line: (c, s) => (tone(c, s).k === "talk" ? "office|day||me 330 guarded,envoyw 700 < content half|desk 512 395 92,scroll 512 330 46" : null),
    d: (c, s) => { const R = reasonsFor(c, c.village, s.vid, 3), m = mineIn(c, s.vid, 4); return tone(c, s).say + " " + ((F(c, s).told || []).some((y) => c.year - y <= 14) ? "“We've been here before,” the envoy says, “in " + F(c, s).told.slice(-1)[0] + ".” " : "") + (R.length ? "This is what it is about: " + list(R) + ". " : "") + (m >= 10 ? "Several of them have your name on them. " : "") + (c.rank >= 6 ? "Everybody is waiting for your answer." : "Your Kage looks around the table and asks what you think."); },
    a: (c, s) => { const k = tone(c, s).k, cost = 200000 + Math.round(F(c, s).n) * 6000, mine = mineIn(c, s.vid, 4) >= 10; return [
      { t: "Pay for the damage", s: money(c.rank >= 6 ? cost : Math.round(cost / 4)) + (leads(c) && c.vil ? " from the treasury" : "") + (k === "price" ? ". It is exactly what they want." : ". It is not what they asked for."), lean: { thrift: -1 }, can: (c2) => purse(c2) >= (c2.rank >= 6 ? cost : Math.round(cost / 4)), e: (c2, L, s2) => { pay(c2, c2.rank >= 6 ? cost : Math.round(cost / 4)); cooled(c2, s2, k === "price" ? 46 : 24); P(L, k === "price" ? vName2(s2.vid) + " took the money, and considers the matter closed. Its envoy is back in your village." : vName2(s2.vid) + " took the money, but it was not what they had come for, and the matter is not closed.", k === "price" ? "e" : "n"); } },
      { t: k === "duel" ? "Fight their champion yourself" : "Offer a fight between two champions", s: oddsWord(fightOdds(c)), lean: { bold: 1 }, can: (c2) => c2.rank >= 4, e: (c2, L, s2) => { const w = tryOdds(fightOdds(c2)); c2.health = Math.max(5, cl(c2.health - rr(8, 20))); cooled(c2, s2, w ? (k === "duel" ? 48 : 30) : (k === "duel" ? 34 : 10)); c2.standing = cl(c2.standing + (w ? 8 : -2)); P(L, w ? "You won the duel, and helped their champion up afterward. " + (k === "duel" ? vName2(s2.vid) + " considers the matter closed." : vName2(s2.vid) + " accepts the result, and is less angry than before.") + " Your standing has improved." : "You lost the duel in front of everybody. " + (k === "duel" ? vName2(s2.vid) + " is satisfied all the same, because its champion has won. Your own standing has suffered." : vName2(s2.vid) + " was not much interested in the result, and is still angry."), w ? "e" : "n"); if (w) chron(c2, { cat: "war", line: c2.name, big: true, txt: c2.name + " fights the champion of " + vName2(s2.vid) + ", and there is no war." }); } },
      ...(mine ? [{ t: "Say that it was you, and answer for it", s: k === "justice" ? "It is exactly what they want. It will cost you." : "It will cost you.", lean: { trust: 1, bold: 1 }, e: (c2, L, s2) => { c2.standing = cl(c2.standing - 12); c2.ryo = Math.round(c2.ryo * 0.8); c2.actions = Math.max(0, c2.actions - 2); cooled(c2, s2, k === "justice" ? 50 : 30); rememberVillage(c2, s2.vid, c2.name + " stood up and answered for it", 5); P(L, "You admitted that it had been you. You had to pay a fifth of your money, and " + (leads(c2) ? "to say so again in " + vName2(s2.vid) + ", in front of everybody. " : "to work on a wall in the " + landOf(s2.vid) + " for three months. ") + vName2(s2.vid) + " accepts that, and respects you for it.", "n"); } }] : []),
      { t: "Talk to the envoy, alone", s: oddsWord(talkOdds(c, s)), lean: { kind: 1, wait: 1 }, e: (c2, L, s2) => { const w = tryOdds(talkOdds(c2, s2) + (k === "talk" ? 14 : 0)); if (w) { cooled(c2, s2, 40); P(L, "You and the envoy talked for a whole afternoon, and found a compromise. The envoys of both villages are back at their posts, and your standing has improved.", "e"); c2.standing = cl(c2.standing + 5); } else { F(c2, s2).n = Math.min(100, F(c2, s2).n + 4); P(L, "You and the envoy talked for a whole afternoon, but could not agree. The quarrel with " + vName2(s2.vid) + " goes on, and is a little worse than before." + (c2.rank < 6 ? " “It's a pity that you don't decide this,” the envoy said." : ""), "n"); if (c2.rank < 6) settle(c2, L, s2.vid, roll(26)); } } },
      { t: "Refuse", s: "It may well mean war.", lean: { bold: 1, kind: -1 }, e: (c2, L, s2) => { const f = F(c2, s2); f.n = Math.min(100, f.n + 12); f.st = "demand"; f.stY = c2.year; if (c2.rank < 6 && roll(35)) { P(L, "You said that your village should refuse. Your Kage thanked you, and then agreed to pay.", "n"); settle(c2, L, s2.vid, true); return; } P(L, kage(c2) + " refused, and the envoy left. " + vName2(s2.vid) + " is angrier than before.", "b"); if (roll(f.n * 0.5)) openWar(c2, L, s2.vid); } },
    ]; },
  },
  "fr:blame": {
    who: false, head: "THE COUNCIL", t: (c, s) => "Your last missions against " + vName2(s.vid), ok: (c, s) => !c.war && !c.rogue && mineIn(c, s.vid, 3) >= 8,
    d: (c, s) => { const R = frictionOf(c, c.village, s.vid).log.filter((x) => x.by === c.name && x.n > 0 && c.year - x.y <= 3).slice(-3); return "An old man from the council has a list in front of him. " + list(R) + ". “Each of them was a good mission,” he says. “I've read the reports. But " + vName2(s.vid) + " reads them as well, and it is " + levelOf(F(c, s).n)[1].toLowerCase() + " between us. How is this supposed to go on?”"; },
    a: [
      { t: "“I'll take other work for a while.”", s: "Missions against them weigh half as much for two years, because somebody else signs for them.", lean: { wait: 1 }, e: (c, L, s) => { c.lowKey = { vid: s.vid, until: c.year + 2 }; press(c, c.village, s.vid, -6, "your village promised to hold back", { by: null, keep: 1, grave: 1 }); P(L, "The council agreed. For two years somebody else will sign for your missions against " + vName2(s.vid) + ", and people there will be a little less angry.", "g"); } },
      { t: "“They started it.”", s: (c) => oddsWord(odds(c, "int", 44, 4)), lean: { bold: 1 }, e: (c, L, s) => { const w = tryOdds(odds(c, "int", 44, 4)); c.standing = cl(c.standing + (w ? 4 : -5)); P(L, w ? "You showed him three reports that say that " + vName2(s.vid) + " had begun it. The council believes you, and has written an angry letter to " + vName2(s.vid) + ". Your standing has improved." : "“They say the same about you,” he answered. The council does not believe you, and your standing has suffered.", w ? "g" : "b"); } },
      { t: "“Send me there. I'll talk to them.”", s: (c) => oddsWord(odds(c, "int", 50, 4)), lean: { trust: 1 }, can: (c) => c.rank >= 3, e: (c, L, s) => { const w = tryOdds(odds(c, "int", 50, 4)); if (w) { press(c, c.village, s.vid, -20, "you came to them and talked to them", { by: c.name, grave: 1 }); c.standing = cl(c.standing + 5); P(L, "You talked to them, and they listened. " + vName2(s.vid) + " is much less angry than before, and your standing has improved.", "e"); } else { press(c, c.village, s.vid, 4, "you came to them, and it ended with shouting", { by: c.name, grave: 1 }); P(L, "You talked to them, and it ended with shouting. " + vName2(s.vid) + " is a little angrier than before.", "b"); } moved(c, "trust", 0.3, "You went to " + vName2(s.vid) + " to talk"); } },
    ],
  },
});
onYear("friction", (c) => {
  if (c.watching || c.rogue || c.war || greatWarAt(c.year) || c.rank < 2 || (c.scenes || []).length || c.year - (c.blameY || -9) < 5) return; const p = pairsOf(c, c.village).find((q) => q.F.n >= 46 && mineIn(c, q.v.id, 3) >= 12); if (p && roll(60) && queueScene(c, "fr:blame", { vid: p.v.id })) c.blameY = c.year;
});
