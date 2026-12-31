/* Kirigakure from 965 to 992: a Genin gets a headband, a bunk and a place on a public slate, and no teacher (data/register.js).
     c.reg = { y, place, list: [{ n, g, f, a, s }], owe, marks: [{ y, by, at }], w: { hunt, blade, guard, rule, med }, duel, help, told, said, teacher, done }
     place 1 is the first of 36. s: how strong somebody is, on the scale of power(c). owe: how many people owe you something in secret
   What one can do in a year: challenge() · help() · inform(). Everything else comes to you as a scene.
   Nobody is marked or killed without an answer of the player: a fight to the death has to be signed. */
import { P, cl, makeTeam, newName, pick, power, roll, rr } from "../core/helpers.js";
import { note } from "../core/facts.js";
import { spendTime } from "../core/time.js";
import { MOVES } from "../data/jutsu.js";
import { lookFor } from "../data/looks.js";
import { BANDS, FROM, HELP, KINDS, LEAVE, PICS, SIZE, TEACHERS, UNTIL } from "../data/register.js";
import { eraOf, newsItem } from "../data/shinobi.js";
import { bond } from "./arcs.js";
import { ask, onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n || ""), he = (g) => (g === "f" ? "she" : "he"), him = (g) => (g === "f" ? "her" : "him"), his = (g) => (g === "f" ? "her" : "his"), He = (g) => (g === "f" ? "She" : "He");
const ALWAYS = ["Hozuki", "Hoshigaki", "Terumi"], TAKEN = ["Yuki", "Kaguya"];
/* the slate hangs at the harbor in this year. A Mizukage can take it down earlier, or hang it up again */
export const slateHangs = (c) => c.slate === 1 || (c.slate !== 0 && c.year >= FROM && c.year < UNTIL);
export const onSlate = (c) => !!c.reg && !c.reg.done && c.village === "kiri" && c.rank === 2 && !c.rogue && c.alive !== false;
export const kindOf = (c) => (c.homeland === "yuki" || TAKEN.includes(c.clan) ? 2 : ALWAYS.includes(c.clan) ? 0 : 1);
export const bandOf = (place) => BANDS.find((b) => place <= b.to);
const newcomer = (c, taken) => { const g = roll(50) ? "m" : "f"; return { n: newName(c, g, taken.map((x) => ({ name: x.n }))), g, f: pick([0, 0, 1, 2]), a: 12 + (roll(40) ? 1 : 0), s: rr(13, 25) }; };
export function enter(c, L) {
  const list = []; while (list.length < SIZE - 1) { const x = newcomer(c, list); x.a = rr(12, 16); x.s = Math.round(rr(12, 24) + (x.a - 12) * 4.5); list.push(x); }
  list.sort((a, b) => b.s - KINDS[b.f][1] * 0.6 - (a.s - KINDS[a.f][1] * 0.6)); const k = kindOf(c), better = list.filter((x) => x.s > power(c)).length;
  c.reg = { y: c.year, place: Math.max(9, Math.min(SIZE, Math.round((better + 1) * 0.5 + 12 + KINDS[k][1]))), list, owe: 0, marks: [], w: { hunt: 0, blade: 0, guard: 0, rule: 0, med: 0 }, wins: 0, jobs: c.missions || 0 };
  P(L, "Your name was written on the slate at the harbor, in place " + c.reg.place + " of " + SIZE + ". Your family " + KINDS[k][0] + (k ? ", so you begin lower than others." : "."), "n");
}
/* whoever graduates in Kirigakure in these years has two people in the next bunk, and no teacher */
export function placeGenin(c, L) {
  if (c.village !== "kiri" || !slateHangs(c) || eraOf(c).hideVillages) return false; makeTeam(c, []); c.sensei = null; const [a, b] = c.team;
  P(L, "In Kirigakure nobody gives you a teacher. You got a headband, a bunk between " + a.name + " and " + b.name + ", and a number.", "e"); enter(c, L); return true;
}
provide("placeGenin", placeGenin);
const move = (c, n) => { const r = c.reg, was = r.place; r.place = Math.max(1, Math.min(SIZE, r.place - n)); return was - r.place; };
const moved = (n) => (n > 0 ? "You rose " + n + (n === 1 ? " place." : " places.") : n < 0 ? "You fell " + -n + (n === -1 ? " place." : " places.") : "Your place did not change.");
const want = (c, k, n) => { c.reg.w[k] = Math.max(0, (c.reg.w[k] || 0) + n); };
/* everybody in the order of the slate, with yourself among them */
export const slateOf = (c) => { const l = c.reg.list.map((x) => ({ ...x })); l.splice(c.reg.place - 1, 0, { n: c.name, g: c.gender, f: kindOf(c), a: c.age, me: true }); return l.map((x, i) => ({ ...x, place: i + 1 })); };
export const nearOf = (c) => slateOf(c).filter((x) => !x.me && Math.abs(x.place - c.reg.place) <= 3);
/* ---- a challenge ---- */
export const quick = (c, x) => Math.round(cl(50 + (c.stats.spd * 0.6 + c.stats.tai * 0.4 - x.s) * 1.1, 12, 90));
export const strong = (c, x) => Math.round(cl(50 + (power(c) - x.s) * 2.1, 8, 94));
export const signs = (c, x) => x.f === 2 || x.s > power(c) + 2;
export const duelBlock = (c, t) => (!onSlate(c) ? "You are not on the slate" : c.reg.duel === c.year ? "Once a year" : (c.health || 0) < 40 ? "You are hurt" : t === "death" && c.age < 13 ? "The registrar does not let you sign before you are thirteen" : null);
export function challenged(c, L, x, t, win, life) {
  const r = c.reg; r.duel = c.year; const was = r.place, at = slateOf(c).find((q) => q.n === x.n), up = at && at.place < was ? Math.max(3, was - at.place) : 3;
  if (win) { r.wins += 1; want(c, "blade", 2); const d = move(c, up); P(L, "You challenged " + x.n + ", " + (t === "hit" ? "and hit " + him(x.g) + " first." : "and " + he(x.g) + (t === "death" ? " could not get up anymore." : " yielded.")) + " " + moved(d), "g"); queueScene(c, t === "death" ? "reg:life" : "reg:won", { pn: x.n, g: x.g, t }); }
  else { const d = move(c, -3); P(L, "You challenged " + x.n + ", and " + (t === "hit" ? he(x.g) + " hit you first." : t === "death" ? he(x.g) + " had won, and let you live." : "you had to yield.") + " " + moved(d), "b"); if (t !== "hit" || roll(45)) queueScene(c, "reg:lost", { pn: x.n, g: x.g, t }); }
  void life;
}
export function challengeQuick(c, L, n, t) { const x = nearOf(c).find((q) => q.n === n); if (!x || t === "death" || duelBlock(c, t)) return false; spendTime(c, "own"); challenged(c, L, x, t, roll(t === "hit" ? quick(c, x) : strong(c, x))); return true; }
/* ---- the second list, that nobody writes down ---- */
export const helpBlock = (c) => (!onSlate(c) ? "You are not on the slate" : c.reg.help === c.year ? "Once a year" : null);
export const needOf = (c) => { const l = c.reg.list, i = (c.year * 7 + c.reg.y) % l.length, x = l[Math.max(0, l.length - 1 - (i % 14))]; const h = HELP[(c.year + (c.birthYear || 0)) % HELP.length]; return { x, d: h[0].replace(/\{n\}/g, x.n), r: h[1].replace(/\{n\}/g, F(x.n)) }; };
export function help(c, L) {
  if (helpBlock(c)) return false; spendTime(c, "people"); const h = needOf(c); c.reg.help = c.year; c.reg.owe += 1; want(c, "med", 2); const seen = roll(20);
  if (seen) { const d = move(c, -2); want(c, "guard", 1); P(L, h.r + " Somebody saw it and told the registrar. " + moved(d) + " " + F(h.x.n) + " has not forgotten it.", "n"); } else P(L, h.r + " " + F(h.x.n) + " owes you something now, and nobody else knows.", "g");
  note(c, "kept", { who: h.x.n, shut: 1 }); return true;
}
export const tellBlock = (c) => (!onSlate(c) ? "You are not on the slate" : c.reg.told === c.year ? "Once a year" : null);
export function inform(c, L, n) {
  const r = c.reg, x = nearOf(c).find((q) => q.n === n); if (!x || tellBlock(c)) return false; r.told = c.year; r.list = r.list.filter((q) => q.n !== n); r.list.push(newcomer(c, r.list)); const d = move(c, 5); want(c, "rule", 3); want(c, "med", -2); const had = r.owe; r.owe = 0; (c.team || []).forEach((t) => bond(t, -12));
  P(L, "You told the office what " + x.n + " says about the Mizukage at night. The bunk of " + F(x.n) + " was empty the next morning, and " + he(x.g) + " did not come back. " + moved(d) + (had ? " The people who owed you something do not know you anymore." : ""), "b"); note(c, "told", { who: x.n, big: 1 }); return true;
}
/* ---- marks ---- */
export const WHERE = { arm: "on your forearm", neck: "on your neck", face: "on your cheek" };
export function markMe(c, by, at) { c.reg.marks.push({ y: c.year, by, at }); if (at === "face" && c.look) c.look = { ...c.look, scar: "cross" }; note(c, "marked", { who: by, at, sign: at === "arm" ? "an old cross on the forearm" : "a cross that no accident makes" }); }
export const covered = (c) => { const l = c.look || {}, m = ((c.reg || {}).marks || []).filter((x) => !x.gone); return m.every((x) => (x.at === "arm" ? l.hands && !["none", "band", "fingerless"].includes(l.hands) : x.at === "neck" ? ["scarf", "long"].includes(l.neck) : l.mask && l.mask !== "none")); };
export function cover(c, L, on) { const m = c.reg.marks, l = { ...(c.look || lookFor(c)) }; if (m.some((x) => x.at === "arm")) l.hands = on ? "wraps" : "none"; if (m.some((x) => x.at === "neck")) l.neck = on ? "scarf" : "none"; if (m.some((x) => x.at === "face")) l.mask = on ? "wraps" : "none"; c.look = l; (c.facts || []).filter((f) => f.k === "marked").forEach((f) => { if (on) delete f.sign; else f.sign = "a cross that no accident makes"; }); P(L, on ? "You wrapped the bandages around it. Whoever does not know will not ask." : "You took the bandages off. Whoever comes from Kirigakure knows at once what it means.", "n"); }
const spare = (c) => { c.reg.owe -= 1; };
scenes({
  "reg:last": { who: false, ok: (c) => c.village === "kiri" && c.rank < 2, head: "THE ACADEMY", t: "The Last Exam", scene: PICS.school,
    d: (c, s) => "Everybody in your class has been told to stand opposite the person they know best. For you it is " + s.pn + ". The examiner says that only one of each pair will graduate, and closes the gate.",
    a: (c, s) => { const o = Math.round(cl(48 + (power(c) - 14) * 2, 25, 85)), i = Math.round(cl(34 + (c.stats.int || 0) * 1.1, 20, 85)), w = Math.round(cl(30 + (c.stats.con || 0) * 0.8, 20, 75)); return [
      { t: "Fight " + F(s.pn), s: o + "% that you win. One of you will not leave the yard, and it will not be you: if you lose, " + F(s.pn) + " stops.", e: (c2, L) => { if (roll(o)) { note(c2, "kill", { who: s.pn, first: true, by: [] }); c2.kills = (c2.kills || 0) + 1; P(L, "You fought " + s.pn + " until " + he(s.g) + " did not get up anymore. The examiner wrote down your name. You had shared a desk for five years.", "b"); ask("graduate", c2, L); } else { c2.gradFails = (c2.gradFails || 0) + 1; c2.gradTry = c2.year; c2.health = cl(c2.health - 25, 5); P(L, s.pn + " had you on the ground, and stopped. The examiner let neither of you graduate. You are in the Academy for another year, and " + F(s.pn) + " was sent to the mines.", "b"); } } },
      { t: "Make it look real, and hide " + F(s.pn), s: i + "% that nobody notices.", e: (c2, L) => { if (roll(i)) { note(c2, "rescue", { who: s.pn, shut: 1 }); c2.hidden = { n: s.pn, y: c2.year }; P(L, "You and " + s.pn + " had practiced it: a loud blow, a fall into the water, and a long breath. The examiner wrote down your name. " + F(s.pn) + " swam under the pier until dark, and left the island on a fishing boat.", "g"); ask("graduate", c2, L); } else { c2.health = cl(c2.health - 15, 5); c2.standing = cl((c2.standing || 0) - 10); c2.gradFails = (c2.gradFails || 0) + 1; c2.gradTry = c2.year; P(L, "The examiner saw that " + s.pn + " was still breathing. Both of you were locked up for a month. You are in the Academy for another year.", "b"); } } },
      { t: "Sit down, and ask the others to do the same", s: w + "% that enough of them do it.", e: (c2, L) => { if (roll(w)) { note(c2, "refused", { t: "the last exam", by: [s.pn] }); c2.standing = cl((c2.standing || 0) - 6); P(L, "You sat down, then " + F(s.pn) + " did, and then half of the class. The examiners talked for an hour. In the end they handed out the headbands and said that nobody would speak about it.", "g"); ask("graduate", c2, L); } else { c2.standing = cl((c2.standing || 0) - 12); c2.gradFails = (c2.gradFails || 0) + 1; c2.gradTry = c2.year; P(L, "Only you and " + F(s.pn) + " sat down. The others fought, and you both watched it. You are in the Academy for another year.", "b"); } } },
    ]; } },
  "reg:called": { who: false, ok: onSlate, head: "THE REGISTER", t: (c, s) => F(s.pn) + " Challenges You", scene: PICS.duel,
    d: (c, s) => s.pn + " stands " + (s.above ? "above" : "below") + " you on the slate, and has asked for a fight until somebody yields. The registrar has brought the paper and looks at you.",
    a: (c, s) => { const x = { s: s.s, g: s.g, n: s.pn }, o = strong(c, x), q = quick(c, x); return [
      { t: "Accept", s: o + "% that you win.", e: (c2, L) => answer(c2, L, x, "yield", roll(o)) },
      { t: "Accept, but only until somebody is hit", s: q + "% that you are faster. Less is won by it.", e: (c2, L) => answer(c2, L, x, "hit", roll(q)) },
      { t: "Refuse", s: "You fall three places, and nobody touches you.", e: (c2, L) => { const d = move(c2, -3); want(c2, "guard", 2); P(L, "You gave the paper back without a name on it. " + s.pn + " laughed, and some of the others did not. " + moved(d), "n"); } },
      ...(c.reg.owe > 0 ? [{ t: "Ask somebody who owes you something", s: "One of the people you helped in secret.", e: (c2, L) => { spare(c2); want(c2, "hunt", 2); P(L, "On the morning of the fight " + F(s.pn) + " had to unload a ship at the other end of the island. Nobody could say who had changed the list. You kept your place.", "g"); } }] : []),
    ]; } },
  "reg:lost": { who: false, ok: onSlate, head: "THE REGISTER", t: "The Mark", scene: PICS.mark,
    d: (c, s) => "Whoever loses gets a cross. It is not a law, but the registrar waits for it. " + s.pn + " has the knife.",
    a: (c, s) => [
      { t: "Hold out your arm", s: "A sleeve or a bandage can cover it later.", e: (c2, L) => { markMe(c2, s.pn, "arm"); want(c2, "rule", 1); P(L, "You held out your arm and looked at the ships. " + F(s.pn) + " made two short cuts. In a month there will be a white cross on your forearm, and it stays for life.", "n"); } },
      { t: "Say nothing, and wait", s: F(s.pn) + " chooses the place.", e: (c2, L) => { const at = roll(45) ? "face" : roll(50) ? "neck" : "arm"; markMe(c2, s.pn, at); c2.stats.con = cl(c2.stats.con + 1); P(L, "You did not move. " + F(s.pn) + " put the cross " + WHERE[at] + ". " + (at === "arm" ? He(s.g) + " could have chosen another place, and did not." : "Everybody who sees it from now on will know where you come from."), "n"); } },
      ...(c.reg.owe > 0 ? [{ t: "Look at the people who owe you something", s: "One of them has to say that they saw it differently.", e: (c2, L) => { spare(c2); want(c2, "hunt", 1); P(L, "Somebody in the third row said that " + F(s.pn) + " had begun before the sign. Then a second one said it. The registrar put the knife away.", "g"); } }] : []),
      { t: "Refuse the mark", s: "You fall five places.", e: (c2, L) => { const d = move(c2, -5); want(c2, "guard", 3); P(L, "You said no and walked away. Nobody stopped you. " + moved(d) + " The kitchen had nothing left for you that evening.", "n"); } },
    ] },
  "reg:won": { who: false, ok: onSlate, head: "THE REGISTER", t: "The Knife Is Yours", scene: PICS.mark,
    d: (c, s) => "You have won, and " + s.pn + " holds out " + his(s.g) + " arm. By custom the winner makes the mark.",
    a: (c, s) => [
      { t: "Let the registrar do it", s: "That is the rule. The office remembers it.", e: (c2, L) => { want(c2, "rule", 2); c2.standing = cl((c2.standing || 0) + 2); P(L, "You gave the knife to the registrar. " + F(s.pn) + " got a cross on the forearm, and you got a nod.", "n"); } },
      { t: "Make it small, where it can be hidden", s: F(s.pn) + " will remember that as well.", e: (c2, L) => { want(c2, "hunt", 2); if (roll(50)) c2.reg.owe += 1; P(L, "You made a cross as small as a fingernail on the inside of " + his(s.g) + " arm. " + F(s.pn) + " looked at it for a long time, and pulled the sleeve down.", "n"); } },
      { t: "Give the knife back", s: "You lose two places, because it is not done.", e: (c2, L) => { const d = move(c2, -2); want(c2, "guard", 2); c2.reg.owe += 1; note(c2, "spared", { who: s.pn }); P(L, "You gave the knife back and left. " + moved(d) + " " + F(s.pn) + " told nobody why " + he(s.g) + " has no mark.", "g"); } },
    ] },
  "reg:life": { who: false, ok: onSlate, head: "THE REGISTER", t: (c, s) => "The Life of " + F(s.pn), scene: PICS.mark,
    d: (c, s) => s.pn + " has signed the paper as you have, and lies in front of you. The registrar looks at the clock of the harbor, and waits.",
    a: (c, s) => [
      { t: "Let " + him(s.g) + " live", s: "It is allowed, and hardly anybody does it.", e: (c2, L) => { want(c2, "guard", 1); want(c2, "blade", 1); c2.reg.owe += 1; note(c2, "spared", { who: s.pn }); P(L, "You put your weapon away and told the medics to come. " + F(s.pn) + " will walk again in the spring, and owes you " + his(s.g) + " life.", "g"); } },
      { t: "End it", s: "You rise five places. " + F(s.pn) + " dies.", e: (c2, L) => { const d = move(c2, 5); want(c2, "blade", 3); c2.kills = (c2.kills || 0) + 1; note(c2, "kill", { who: s.pn, first: !(c2.facts || []).some((f) => f.k === "kill") }); c2.reg.list = c2.reg.list.filter((q) => q.n !== s.pn).concat([newcomer(c2, c2.reg.list)]); P(L, "You ended it. The registrar crossed out the name of " + s.pn + " and wrote yours higher. " + moved(d), "b"); } },
    ] },
  "reg:lunch": { who: false, ok: (c) => onSlate(c) && (c.team || []).length === 2 && c.team.every((t) => t.alive !== false), head: "KIRIGAKURE", t: "Lunch on the Pier", scene: PICS.lunch,
    d: (c) => F(c.team[0].name) + " has caught a fish that is too large for one person, and " + F(c.team[1].name) + " knows somebody who sells rice. Nobody has to fight today.",
    a: (c) => { const [a, b] = c.team; return [
      { t: "Cook for all three", s: "You eat together, for once.", e: (c2, L) => { c2.team.forEach((t) => bond(t, 8)); c2.health = cl(c2.health + 6); P(L, "The fish was burned on one side. " + F(b.name) + " told a story about a drunk seal, and you laughed until somebody shouted from a window.", "g"); } },
      { t: "Bring some of it to the hall behind the kitchen", s: "The last names on the slate sleep there.", e: (c2, L) => { c2.team.forEach((t) => bond(t, 4)); c2.reg.owe += 1; want(c2, "med", 1); P(L, "The three of you carried a pot to the hall. Nobody said thank you out loud, and nobody asked for your names. The pot was back at your door in the morning.", "g"); } },
      { t: "Ask them what they will do when they are sixteen", s: "Most people here do not talk about it.", e: (c2, L) => { bond(c2.team[0], 6); c2.stats.int = cl(c2.stats.int + 1); P(L, F(a.name) + " wants to build boats. " + F(b.name) + " did not answer at first, and then said that it would be enough to be sixteen.", "n"); } },
    ]; } },
  "reg:office": { who: false, ok: (c) => onSlate(c) && !!(c.team || []).find((t) => t.alive !== false), head: "THE REGISTER", t: "A Question from the Office", scene: PICS.slate,
    d: (c, s) => "The registrar asks whether you have heard what " + s.pn + " says about the Mizukage at night. " + F(s.pn) + " sleeps in the bunk next to yours.",
    a: (c, s) => [
      { t: "Say that you sleep well and hear nothing", s: "The registrar writes something down.", e: (c2, L) => { want(c2, "guard", 1); want(c2, "hunt", 1); const p = c2.team.find((t) => t.name === s.pn); if (p) bond(p, 8); const d = move(c2, -1); P(L, "You said that you slept well. " + moved(d) + " " + F(s.pn) + " had listened behind the door, and gave you half of the bread that evening.", "g"); } },
      { t: "Warn " + F(s.pn) + " afterward", s: "If the office finds out, you both pay for it.", e: (c2, L) => { const p = c2.team.find((t) => t.name === s.pn); if (p) bond(p, 14); want(c2, "med", 2); if (roll(20)) { const d = move(c2, -4); P(L, "You warned " + F(s.pn) + ", and somebody had followed you. " + moved(d) + " " + F(s.pn) + " only talks about the weather now.", "n"); } else P(L, "You warned " + F(s.pn) + " in the noise of the smithy. Since then the two of you have only talked about the weather, and have meant something else.", "g"); } },
      { t: "Say what you have heard", s: "You rise four places. " + F(s.pn) + " is questioned.", e: (c2, L) => { const d = move(c2, 4), p = c2.team.find((t) => t.name === s.pn); if (p) bond(p, -35); want(c2, "rule", 3); note(c2, "told", { who: s.pn, big: 1 }); P(L, "You told the registrar what you had heard. " + moved(d) + " " + F(s.pn) + " came back after nine days, and has not said a word to you since.", "b"); } },
    ] },
  "reg:sign": { who: false, ok: onSlate, head: "KIRIGAKURE", t: "Somebody Is Watching", scene: (c, s) => PICS[{ hunt: "watch", blade: "teacher", guard: "teacher" }[s.w] || "alone"], d: (c, s) => TEACHERS[s.w].sign,
    a: (c, s) => [
      { t: "Go on as before", s: "Whoever it is has seen something in you.", e: (c2, L) => { want(c2, s.w, 1); P(L, "You changed nothing. Somebody in Kirigakure looks for a student who " + TEACHERS[s.w].want + ".", "n"); } },
      { t: "Find out who it is", s: "It takes a few evenings.", e: (c2, L) => { c2.stats.int = cl(c2.stats.int + 1); c2.reg.know = s.w; P(L, "You asked in three taverns and followed a pair of boots home. It is " + TEACHERS[s.w].n.replace(/^A /, "a ").replace("of Her Own", "of her own") + ", and " + (s.w === "guard" ? "she" : "that person") + " looks for somebody who " + TEACHERS[s.w].want + ".", "n"); } },
      { t: "Make it clear that you do not want this", s: "Somebody else may come.", e: (c2, L) => { c2.reg.w[s.w] = 0; P(L, "You left a note where the stranger would find it. Nobody stood there the next evening.", "n"); } },
    ] },
  "reg:teacher": { who: false, ok: onSlate, head: "KIRIGAKURE", t: (c, s) => TEACHERS[s.w].n, scene: PICS.teacher, d: (c, s) => s.pn + " has waited for you at the end of the pier. “" + TEACHERS[s.w].say + "” " + TEACHERS[s.w].with,
    a: (c, s) => [
      { t: "Go with " + F(s.pn), s: "You have a teacher.", e: (c2, L) => takenBy(c2, L, s.w, s.pn, s.g) },
      { t: "Say that you go on alone", s: "Nobody will ask again this year.", e: (c2, L) => { c2.reg.w[s.w] = 0; c2.stats.con = cl(c2.stats.con + 2); P(L, "You bowed and said no. " + F(s.pn) + " was not angry. “You know where the pier is.”", "n"); } },
    ] },
  "reg:alone": { who: false, ok: (c) => !!c.reg && c.village === "kiri", head: "KIRIGAKURE", t: "Without a Teacher", scene: PICS.slate,
    d: () => "You are sixteen, and nobody has taken you as a student. The registrar has drawn a line under your name. It means that nobody will ask anymore.",
    a: () => [
      { t: "Write “taught by nobody” next to your name", s: "It is meant as an insult, and some people wear it with pride.", e: (c2, L) => { c2.stats.con = cl(c2.stats.con + 3); c2.stats.tai = cl(c2.stats.tai + 2); c2.reg.alone = 1; P(L, "You took the chalk and wrote it yourself. The next morning somebody had drawn a small wave beside it, which means respect among sailors.", "g"); } },
      { t: "Ask the people who owe you something to teach you", s: "Everybody knows one thing well.", can: true, e: (c2, L) => { const n = Math.min(4, 1 + c2.reg.owe); c2.reg.owe = 0; c2.stats.nin = cl(c2.stats.nin + n); c2.stats.int = cl(c2.stats.int + n); P(L, n > 1 ? "A cook, a sailor and two Genin each taught you the one thing that they knew best. It took a winter, and no teacher in the village knows that it happened." : "Nobody owed you much. A cook taught you how to hold a knife properly, and that was more than you had known.", "g"); } },
    ] },
  "reg:end": { who: false, once: true, ok: (c) => c.village === "kiri" && !c.rogue, head: "KIRIGAKURE", t: "The Slate Comes Down", scene: PICS.slate,
    d: (c) => "The slate has been taken off its hooks. " + (c.slate === 0 ? "It was the order of the Mizukage." : "The Fifth Mizukage has said that no child of this village will be a number again.") + " Some people cover their marks today, and some stand there and look at the empty wall.",
    a: (c) => [
      { t: "Help to carry it into the sea", s: "Many hands are needed.", e: (c2, L) => { c2.standing = cl((c2.standing || 0) + 5); P(L, "Eleven people carried it down the steps. It sank faster than anybody had thought. Afterward nobody wanted to be the first one to leave.", "g"); } },
      { t: "Keep a piece of it", s: "So that nobody can say it never existed.", e: (c2, L) => { c2.keepsSlate = c2.year; c2.stats.int = cl(c2.stats.int + 1); P(L, "You broke off a corner with half a name on it. It lies in your drawer, and your children will ask what it is.", "n"); } },
      { t: "Say that the village was stronger with it", s: "You are not the only one who thinks so.", e: (c2, L) => { c2.standing = cl((c2.standing || 0) - 3); c2.stats.con = cl(c2.stats.con + 1); P(L, "You said it aloud. Three people nodded, and a woman with a cross on her cheek looked at you until you went home.", "n"); } },
      ...((c.reg || {}).marks || []).length ? [{ t: "Take the bandage off", s: "You do not hide your mark anymore.", e: (c2, L) => { cover(c2, [], false); c2.stats.con = cl(c2.stats.con + 2); P(L, "You took the bandage off and dropped it into the harbor. Somebody next to you did the same.", "g"); } }] : [],
    ] },
});
/* somebody else has challenged you, and this is how it ended */
function answer(c, L, x, t, win) {
  if (win) { c.reg.wins += 1; want(c, "blade", t === "hit" ? 1 : 2); const d = move(c, t === "hit" ? 1 : 3); P(L, "You fought " + x.n + " at the harbor and " + (t === "hit" ? "hit " + him(x.g) + " first." : "won.") + " " + moved(d), "g"); if (t !== "hit") queueScene(c, "reg:won", { pn: x.n, g: x.g, t }); return; }
  const d = move(c, t === "hit" ? -2 : -3); c.health = cl(c.health - (t === "hit" ? 4 : 12), 5); P(L, "You fought " + x.n + " at the harbor, and " + (t === "hit" ? he(x.g) + " hit you first." : "had to yield.") + " " + moved(d), "b"); if (t !== "hit") queueScene(c, "reg:lost", { pn: x.n, g: x.g, t });
}
export function takenBy(c, L, k, n, g) {
  const t = TEACHERS[k]; c.reg.teacher = k; c.sensei = { name: n, gender: g, per: { hunt: "quiet", blade: "proud", guard: "stubborn", rule: "exact", med: "careful" }[k], rel: 60, alive: true, job: k === "hunt" ? "anbu" : k === "rule" ? "office" : undefined }; Object.entries(t.up).forEach(([s, v]) => { c.stats[s] = cl(c.stats[s] + v); }); const d = move(c, k === "rule" || k === "blade" ? 5 : 2);
  const gift = MOVES[t.gift] && !(c.jutsu || []).includes(t.gift) ? t.gift : null; if (gift) c.jutsu = (c.jutsu || []).concat([gift]); if (k === "med") note(c, "joined", { who: n, shut: 1 }); if (k === "rule") (c.team || []).forEach((q) => bond(q, -6));
  P(L, n + " is your teacher now. " + (gift ? "The first thing that you learned was " + gift + ". " : "") + moved(d), "e");
}
/* who has seen enough of you: the strongest of the five, once it is strong enough */
export const watching = (c) => Object.entries(c.reg.w).sort((a, b) => b[1] - a[1])[0];
/* these few happen once in a life, so they go before whatever else wanted to happen this year. It still stops twice at most */
const ahead = (c, k, d) => { c.scenes = c.scenes || []; if (c.scenes.length >= 2) c.scenes.splice(c.scenes.length - 1, 1); return queueScene(c, k, d); };
function yearOn(c, L) {
  const r = c.reg; r.list.forEach((x) => { x.a += 1; x.s = Math.round(x.s + rr(3, 6)); }); const out = r.list.filter((x) => x.a >= LEAVE); r.list = r.list.filter((x) => x.a < LEAVE); while (r.list.length < SIZE - 1) r.list.push(newcomer(c, r.list));
  for (let i = 0; i < 9; i++) { const j = rr(0, r.list.length - 2), a = r.list[j], b = r.list[j + 1]; if (b.s >= a.s - 4) { r.list[j] = b; r.list[j + 1] = a; } }
  const done = Math.max(0, (c.missions || 0) - r.jobs), rose = move(c, Math.min(6, done * 2) - (done ? 0 : 3)); r.jobs = c.missions || 0; if (r.duel !== c.year - 1 && r.told !== c.year - 1 && r.duel !== c.year && r.told !== c.year) want(c, "hunt", (c.stats.int || 0) >= 35 ? 2 : 1);
  if (out.length > 1 && r.place > 4) move(c, 2); const b = bandOf(r.place); if (b.pay) c.ryo += b.pay; if (b.health) c.health = cl(c.health + b.health, 5);
  P(L, "You are in place " + r.place + " of " + SIZE + " on the slate. " + (done ? "The office counted " + done + (done === 1 ? " mission" : " missions") + " of yours." : "You have finished no mission this year, and that costs places.") + " " + b.d, b.health < 0 ? "b" : "n"); void rose;
  const [k0, n] = watching(c), k = r.sign && roll(60) ? k0 : pick(Object.entries(r.w).filter(([, m]) => m >= Math.max(2, n - 2)).map(([q]) => q).concat([k0])), g = k === "guard" ? "f" : roll(50) ? "m" : "f";
  if (!r.teacher && c.age >= 16 && !r.alone && !(r.sign && n >= 4 && c.year > r.sign && c.age === 16 && roll(75))) { if (ahead(c, "reg:alone", {})) r.alone = 1; return; }
  if (!r.teacher && r.sign && n >= 4 && c.year > r.sign && roll(68)) { ahead(c, "reg:teacher", { w: k, pn: newName(c, g), g }); } else if (!r.teacher && !r.sign && n >= 2) { if (ahead(c, "reg:sign", { w: k })) r.sign = c.year; }
  const l = nearOf(c); if (r.duel !== c.year && l.length && roll(r.place <= 8 ? 70 : 52)) { const x = pick(l); queueScene(c, "reg:called", { pn: x.n, g: x.g, s: x.s, above: x.place < r.place ? 1 : 0 }); return; }
  if (!r.lunch && c.year > r.y && roll(60)) { r.lunch = 1; queueScene(c, "reg:lunch", {}); return; }
  const m = (c.team || []).filter((t) => t.alive !== false); if (!r.office && m.length && roll(30)) { r.office = 1; queueScene(c, "reg:office", { pn: pick(m).name }); }
}
export const setSlate = (c, L, on) => { c.slate = on ? 1 : 0; if (c.vil) c.vil.morale = cl((c.vil.morale || 50) + (on ? -8 : 8)); newsItem(c, "The Mizukage has " + (on ? "had the slate of the Genin hung up at the harbor again." : "had the slate of the Genin taken down. Every Genin of Kirigakure gets a teacher from now on."), "THE VILLAGES", true); P(L, on ? "You had the slate at the harbor hung up again. Every Genin has a place on it, and has to fight for a better one. The old families are pleased, and the other ones are not." : "You had the slate at the harbor taken down. The Genin do not have to fight for a place anymore, and each of them gets a teacher. Some of the old Jonin thanked you for it when nobody else was there.", on ? "n" : "g"); if (!on) queueScene(c, "reg:end", {}); };
onYear("the Register", (c, L) => {
  if (c.alive === false) return; if (c.village === "kiri" && c.year === FROM && c.age >= 5 && !eraOf(c).hideVillages) P(L, "The last exam of the Academy has ended for good. A boy who was not even a student walked into the yard and killed the whole class. Nobody has fought there since. From this year on every Genin has a place on a slate instead.", "b");
  if (c.reg && !c.reg.done && (c.rank !== 2 || c.village !== "kiri" || c.rogue || !slateHangs(c))) { c.reg.done = c.year; c.reg.list = []; if (c.village === "kiri" && slateHangs(c)) P(L, "Your name has been wiped off the slate, because you are not a Genin anymore. Your last place was " + c.reg.place + ".", "n"); }
  if (c.village === "kiri" && c.year === UNTIL && c.slate !== 1 && c.slate !== 0 && c.age >= 10) queueScene(c, "reg:end", {});
  if (onSlate(c)) yearOn(c, L);
});
/* before 965 a class ends with a fight between friends. True if the headband has to wait for it */
provide("lastExam", (c, L) => { if (c.village !== "kiri" || c.year >= FROM || eraOf(c).hideVillages || c.slate === 0) return false; const g = roll(50) ? "m" : "f", fr = c.child && c.child.friend, pn = fr && fr.alive !== false && fr.name ? fr.name : newName(c, g); c.scenes = [{ k: "reg:last", y: c.year, pn, g: fr && fr.name === pn ? fr.gender || g : g }].concat(c.scenes || []); P(L, "You have passed everything that is taught at the Academy. There is one exam left, and nobody in the village talks about it.", "n"); return true; });
