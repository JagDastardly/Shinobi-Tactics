/* Blood feuds, from your side of them. A feud is c.vendettas[i]; its heat, 0 to 100, is how much they still want it.
   At nothing, it is over. Everything here can be done in any year: nobody has to wait for them to move first.
   Force works, and it is never free: every death can harden the ones who are left, and enough of them brings friends. */
import { bout } from "./cuts.js";
import { isWoman } from "../data/looks.js";
import { P, cl, money, pick, randName, roll, rr } from "../core/helpers.js";
import { ENEMIES } from "../data/shinobi.js";
import { newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { vendettaEnd } from "../world/consequences.js";
import { cap } from "../world/kagelines.js";
import { odds, oddsWord, scenes, tryOdds } from "./scenes.js";
import { onYear, provide } from "./registry.js";
import { firstName } from "../core/text.js";

export const feudsOf = (c) => (c.vendettas || []).filter((v) => !v.ended);
const byFam = (c, fam) => feudsOf(c).find((v) => v.fam === fam);
export const heatWord = (h) => (h >= 75 ? "Will not stop" : h >= 50 ? "Set on it" : h >= 28 ? "Tired of it" : "Looking for a way out");
const LADDER = ["genin", "chunin", "hunter", "jonin", "swordsman"];
/* the best they have, given how strong a family it is and how much they mean it */
export function champion(c, v) {
  if (!v.champ) { const g = roll(50) ? "m" : "f"; v.champ = { name: v.surname ? firstName(randName(g)) + " " + v.surname : randName(g), title: v.clan ? "Champion of " + v.fam : "The one they send" }; }
  const want = 26 + v.heat * 0.26 + (v.clan ? 12 : 0) + (v.beat || 0) * -3; const key = LADDER.slice().sort((a, b) => Math.abs((ENEMIES[a] || {}).lvl - want) - Math.abs((ENEMIES[b] || {}).lvl - want))[0]; return { ...v.champ, key, lvl: (ENEMIES[key] || {}).lvl || 40 };
}
const settle = (c, L, v, how, txt) => { v.ended = c.year; v.how = how; chron(c, { cat: "villages", cause: v.root, line: c.name, big: true, txt }); if (v.clan && c.regard) c.regard[v.surname] = Math.max(0, (c.regard[v.surname] || 0)); };
/* they want it less, or more. Returns true if that was the end of it */
export function cool(c, L, v, n, how) { v.heat = cl(v.heat - n); v.last = c.year; if (v.heat > 4) return false; settle(c, L, v, how, cap(v.fam) + " and the family of " + c.name + " end their feud, after " + Math.max(1, c.year - v.since) + " years: " + ({ force: "there was nobody left who wanted to be next", talk: "somebody finally said it properly", mercy: "it is hard to go on hating somebody who let your cousin get up", mediated: "it was done in a room, with witnesses" }[how] || "it had run out") + "."); P(L, "The feud is over. " + cap(v.fam) + " sent word this morning that they want nothing more from you.", "e"); return true; }
/* what killing people does to the ones who are left */
export const hardenOdds = (v, n) => Math.round(cl(8 + (v.dead || 0) * 4 + (n || 0) * 3, 8, 50));
function killed(c, L, v, n) {
  const risk = hardenOdds(v, n); v.dead = (v.dead || 0) + n; c.kills = (c.kills || 0) + n; if (c.rogue) c.infamy = cl(c.infamy + 5); else c.standing = cl(c.standing - 3 - n); let hard = false;
  if (roll(risk)) { hard = true; v.heat = cl(v.heat + rr(8, 14)); P(L, "One of the people you killed was still very young. " + cap(v.fam) + " hate you more than before because of it.", "b"); } if (v.dead >= 6 && !v.friends) { v.friends = randName("m").split(" ").pop(); v.heat = cl(v.heat + 15); P(L, "The " + v.friends + " have joined your enemies because of what you did.", "b"); newsItem(c, "The " + v.friends + " have taken the side of " + v.fam + " against " + c.name + ".", "BINGO BOOK"); } return hard;
}

export const apologyOdds = (c, v) => Math.round(cl(32 + (c.stats.int || 0) * 0.24 + (c.rogue ? 0 : (c.standing || 0) * 0.18) - v.heat * 0.22 - (v.dead || 0) * 5 + (v.by !== c.name ? 16 : 0), 5, 80));
export const mediateOdds = (c, v) => Math.round(cl(24 + (c.rogue ? 0 : (c.standing || 0) * 0.42) + (c.rank >= 4 ? 8 : 0) + (c.rank >= 6 ? 14 : 0) - (v.dead || 0) * 4 + (go(c) ? 18 : 0), 8, 88));
const go = (c) => (c.clanOwes || [])[0] || null;
export const priceOf = (c, v) => Math.round((90000 + v.heat * 4200 + (v.dead || 0) * 60000) / 1000) * 1000;
/* what you can do, whenever you like: { n, s, r, time, no } */
export const FEUD_ACTS = {
  duel: { n: "Challenge their champion", time: "duty", s: (c, v) => { const x = champion(c, v); return x.name + ". If you win, you choose what happens to them. If you lose, the feud still cools a little."; }, no: (c, v) => (v.duelY === c.year ? "Once a year" : null), fight: true },
  strike: { n: "Go after them", time: "duty", s: (c, v) => "Hit them until they stand down. Two to four of them die. " + hardenOdds(v, 3) + "% that it hardens the rest" + ((v.dead || 0) >= 3 && !v.friends ? ", and another family joins them after six deaths" : "") + ".", no: (c, v) => (v.strikeY === c.year ? "Once a year" : null), fight: true },
  sorry: { n: "Go and apologize", time: "people", s: (c, v) => (v.by !== c.name ? "If they accept, the feud cools a great deal. It was not you who did it, and that helps." : "If they accept, the feud cools a great deal."), r: (c, v) => apologyOdds(c, v) + "%", no: (c, v) => (v.sorryY === c.year ? "Once a year" : null) },
  price: { n: "Offer a blood price", time: "people", s: (c, v) => Math.round(cl(40 + (100 - v.heat) * 0.5, 20, 90)) + "% that it ends the feud. Otherwise it cools.", r: (c, v) => money(priceOf(c, v)), no: (c, v) => (c.ryo < priceOf(c, v) ? "You cannot pay it" : null) },
  talks: { n: "Ask for a mediator", time: "people", s: (c) => (go(c) ? "The " + go(c) + " owe you a favor, and would do it." : c.rank >= 6 ? "You are the Kage. People come when they are asked." : "An elder, a priest or your Kage. The better your Standing, the likelier it works."), r: (c, v) => mediateOdds(c, v) + "%", no: (c, v) => (v.talkY === c.year ? "Once a year" : c.rogue ? "Nobody would stand up with you" : !go(c) && c.standing < 45 ? "Needs Standing 45" : null) },
  guard: { n: "Hire guards", s: () => "¥60,000. The next time they come this year, they are caught.", r: () => "¥60,000", no: (c, v) => (v.guardY === c.year ? "They are watching" : c.ryo < 60000 ? "You cannot pay it" : null) },
};
/* the ones that are not fights */
export function feudAct(c, L, fam, k) {
  const v = byFam(c, fam), A = FEUD_ACTS[k]; if (!v || !A || A.fight || A.no(c, v)) return false;
  if (k === "sorry") { const w = roll(apologyOdds(c, v)); v.sorryY = c.year; if (w) { if (!cool(c, L, v, rr(24, 36), "talk")) P(L, "They let you say all of it, and they accepted the apology. The feud is not over, but they are less angry.", "g"); } else { v.heat = cl(v.heat + 3); v.last = c.year; P(L, "You had hardly begun to apologize when they closed the door.", "b"); } }
  else if (k === "price") vendettaEnd(c, L, fam, "price", priceOf(c, v));
  else if (k === "talks") { const w = roll(mediateOdds(c, v)), who = go(c); v.talkY = c.year; if (who) c.clanOwes = c.clanOwes.filter((x) => x !== who); if (w) { if (!cool(c, L, v, rr(34, 48), "mediated")) P(L, "It took nine hours, but both sides signed an agreement. " + cap(v.fam) + " will leave you alone for now.", "g"); } else P(L, "They came to the meeting, said nothing for three hours and went home. " + (who ? "The " + who + " say that they have paid back the favor that they owed you." : "The elder does not want to be asked again this year."), "n"); }
  else if (k === "guard") { c.ryo -= 60000; v.guardY = c.year; P(L, "Four people you have paid are watching your house, without being seen.", "n"); }
  return true;
}
/* who you will be fighting */
export function feudFight(c, fam, k) {
  const v = byFam(c, fam); if (!v) return null; const x = champion(c, v);
  if (k === "duel") return { key: x.key, name: x.name, title: x.title, text: "A field, at a time you both agreed on. " + x.name + " has brought two witnesses, and neither of them will look at you." };
  if (k === "ambush") return { key: LADDER[Math.max(0, LADDER.indexOf(x.key) - 1)], name: null, title: "Sent by " + v.fam, text: "They had been waiting for some time. One of them says your name, to be sure." };
  return { key: x.key, name: null, title: "Of " + v.fam, text: "You went to their house at night. A dog barked, and the lights went on." };
}
const champPic = (c, v, won) => { const x = v.champ; if (!x || !x.name) return; bout(c, { n: x.name, g: x.g || x.gender || (isWoman(x.name) ? "f" : "m"), vid: c.village, age: x.age || 34 }, won, c.village, won ? "None of the witnesses has said a word the whole time. When " + x.name + " does not get up anymore, one of them takes out a brush, and writes down your name." : "You want to get up, and your knee does not. " + x.name + " waits until the witnesses have seen it, and then bows, as is usual."); };
export function feudFought(c, L, ctx, b) {
  const v = byFam(c, ctx.fam); if (!v) return; if (ctx.act === "duel") v.duelY = c.year; if (ctx.act === "strike") v.strikeY = c.year; if (b.win) c.wins = (c.wins || 0) + 1;
  if (!b.win) { if (b.fled) { v.heat = cl(v.heat + 4); P(L, "You got away from them. They will tell everybody that you ran.", "b"); return; } c.health = cl(c.health - rr(12, 26)); if (ctx.act === "duel") { v.heat = cl(v.heat - 7); champPic(c, v, false); P(L, "You lost, and there were witnesses. " + cap(v.fam) + " are a little less angry now.", "n"); } else { v.heat = cl(v.heat + 5); P(L, cap(v.fam) + " beat you and left you lying there. They are more confident now.", "b"); } return; }
  if (ctx.act === "duel") { v.beat = (v.beat || 0) + 1; champPic(c, v, true); c.dilemma = "feudwon"; c.dilemmaCtx = { fam: v.fam, name: (v.champ || {}).name || "Their champion" }; return; }
  if (ctx.act === "ambush") { if (!cool(c, L, v, rr(12, 18), "force")) P(L, "There were three of them, and you beat all of them. " + cap(v.fam) + " will think twice before they send anybody else.", "g"); return; }
  const n = rr(2, 4); const hard = killed(c, L, v, n); if (!cool(c, L, v, hard ? rr(10, 16) : rr(26, 38), "force")) P(L, n + " of them are dead. " + (hard ? "The others are not afraid. They hate you more than before." : "The others argued about whether it is worth going on."), hard ? "b" : "g");
}
/* their champion is on the ground */
export function feudWon(c, L, x, how) {
  const v = byFam(c, x.fam); if (!v) return; const f = firstName(x.name);
  if (how === "spare") { c.mercy = (c.mercy || 0) + 1; if (!cool(c, L, v, rr(32, 44), "mercy")) P(L, "You helped " + f + " up after the fight. Nobody had expected that you would let " + f + " live.", "g"); }
  else if (how === "terms") { const g = rr(80000, 200000); c.ryo += g; if (!cool(c, L, v, rr(18, 26), "talk")) P(L, f + " agreed, since there was a blade involved. They have paid " + money(g) + ", and will not come near your house for a year.", "g"); v.guardY = c.year; }
  else { v.champ = null; const hard = killed(c, L, v, 1); if (!cool(c, L, v, hard ? rr(8, 14) : rr(24, 34), "force")) P(L, f + " is dead. " + (hard ? "They have already chosen a new champion." : "Nobody wants to be their next champion."), hard ? "b" : "n"); }
}

/* when they come to you */
export function feudHit(c, L, v) {
  if (v.guardY === c.year) { cool(c, L, v, 9, "force"); P(L, "Two people from " + v.fam + " tried to break into your house. The people you had paid caught them and tied them up.", "g"); return "caught"; }
  return pick(["body", "money", "name"]);
}
const V = (c, s) => byFam(c, s.fam) || { fam: "them", heat: 0 };
scenes({
  "feud:hit": { who: false, head: "THE FEUD", t: (c, s) => ({ body: "Somebody is waiting for you", money: "Smoke, from the wrong street", name: "A story is going round" }[s.hit]), d: (c, s) => ({ body: "They are from " + V(c, s).fam + ", there are three of them, and they have picked a good corner. It is about " + (V(c, s).why || "something old") + ". You have seen them before they have seen that you have.", money: cap(V(c, s).fam) + " have set light to the warehouse where you keep your savings. Two of them are still on the roof, being pleased about it.", name: cap(V(c, s).fam) + " have been telling it in every teahouse: what you did, and some things that you did not. A boy repeated it to you as a joke. He did not know who you were." }[s.hit]) + (V(c, s).by !== c.name && V(c, s).by ? " It was " + V(c, s).by + " who began this, not you." : ""),
    a: (c, s) => [
      { t: s.hit === "name" ? "Go to the teahouse, and say it to their faces" : "Fight them", s: "A battle. Winning it makes them think again.", e: (c2, L) => { c2.feudCall = { fam: s.fam, act: "ambush" }; P(L, "There are three of them, and they are not going to let you past.", "n"); } },
      { t: "Catch one, and ask what it would take", s: (c2) => oddsWord(odds(c2, "spd", 42, 0)), e: (c2, L) => { const v = V(c2, s), w = tryOdds(odds(c2, "spd", 42, 0)); if (w) { if (!cool(c2, L, v, rr(14, 22), "talk")) P(L, "You caught one of them, a girl of about sixteen. Nobody had ever told her what the feud was about. You told her, and she went home and asked her family.", "g"); } else { c2.health = Math.max(1, cl(c2.health - rr(6, 12))); P(L, "You caught one of them, and the other two caught you.", "b"); } } },
      { t: "Take it to the law", s: (c2) => (c2.rogue ? "There is no law for you." : Math.round(cl(20 + c2.standing * 0.6, 10, 85)) + "%"), can: (c2) => !c2.rogue, e: (c2, L) => { const v = V(c2, s); if (roll(cl(20 + c2.standing * 0.6, 10, 85))) { const g = rr(30000, 70000); c2.ryo += g; if (!cool(c2, L, v, rr(10, 16), "mediated")) P(L, "There was a hearing, and they had to pay a fine. " + money(g) + " of it was given to you.", "g"); } else { v.heat = cl(v.heat + 5); P(L, "You reported it, but you had no witnesses outside your family, so nothing was done.", "b"); } } },
      { t: "Let them have it", s: { body: "Health −14", money: "¥50,000", name: "Standing −5" }[s.hit] + ". They will feel that they have been paid something.", e: (c2, L) => { const v = V(c2, s); if (s.hit === "body") c2.health = Math.max(1, cl(c2.health - 14)); else if (s.hit === "money") c2.ryo = Math.max(0, c2.ryo - 50000); else c2.standing = cl(c2.standing - 5); if (!cool(c2, L, v, rr(5, 10), "talk")) P(L, "You did not defend yourself. They noticed it, and they are a little less angry now.", "n"); } },
    ] },
});
onYear("feuds", (c) => { feudsOf(c).forEach((v) => { if (v.why === undefined) v.why = "something old"; }); c.feudCall = null; });
provide("feudHit", feudHit);
