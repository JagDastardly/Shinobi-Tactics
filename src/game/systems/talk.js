/* Somebody comes to talk to you about what has happened. At most once a year, by somebody who has a reason to.
     The lines are in data/lines/talk.js. What you can answer depends on your temperament and your Nindo. */
import { sibsOf } from "../core/kin.js";
import { P, cl, pick } from "../core/helpers.js";
import { line } from "./lines.js";
import { mindOf, trustOf, warm, addRespect } from "./cell.js";
import { queueScene, scenes } from "./scenes.js";
import { onYear, provide } from "./registry.js";
import { note } from "../core/facts.js";
import "../data/lines/talk.js";
import { firstName } from "../core/text.js";

const F = (p) => firstName(p.name), live = (p) => p && p.name && p.alive !== false && !p.dead && !p.gone && !p.rogue;
/* what is worth talking about, the most important first, and the heading it gets */
const ABOUT = { death: ["say:death", "AFTER THE FUNERAL"], kill: ["say:kill", "THE SAME NIGHT"], broke: ["say:broke", "A FEW DAYS LATER"], left: ["say:left", "AN EMPTY PLACE"], warn: ["say:warn", "BEHIND A CLOSED DOOR"], wed: ["say:wed", "AT THE WEDDING"], born: ["say:born", "A VISIT"], grad: ["say:grad", "A HEADBAND"], rank: ["say:rank", "AFTER THE CEREMONY"], loss: ["say:loss", "AT THE HOSPITAL"], back: ["say:back", "NEWS FROM THE GATE"], old: ["say:old", "AN EVENING"] };
/* what it is about, said first, so that nobody has to guess what somebody means */
const J = (l) => (l.startsWith("your ") ? l : l), a5 = (f) => F({ name: f.who || "Somebody" });
const OF = {
  death: (f) => (f.who.startsWith("your ") ? J(f.who).replace(/^y/, "Y") : f.who) + " died this year, and the funeral is over.", kill: () => "You killed somebody for the first time in your life on your last mission.", broke: (f) => "You broke a promise that you had made to " + (f.who || "somebody") + ".", left: (f) => f.who + " has left your squad.",
  warn: (f, c) => "There are signs that something is going to happen to the " + c.clan + ".", wed: (f) => "You have married " + f.who + ".", born: (f) => "Your child " + a5(f) + " was born this year.", grad: (f) => "Your child " + a5(f) + " has finished the Academy.", rank: (f) => "You have been promoted to " + f.to + ".", loss: () => "You lost a fight and are in the hospital.", back: (f) => f.who + " has come back to the village.", old: (f) => "You have turned " + f.a + ".",
};
export const speakers = (c) => [].concat((c.team || []).map((p) => [p, "mate"]), c.sensei ? [[c.sensei, "teacher"]] : [], c.spouse ? [[c.spouse, "spouse"]] : [], sibsOf(c, 5).map((s) => [s, "sibling"]), (c.kids || []).filter((k) => !k.relative && k.age >= 5).map((k) => [k, "kid"]), c.rival ? [[c.rival, "rival"]] : []).filter(([p]) => live(p) && trustOf(p) >= 30);
const worth = (c, f) => !f.said && ABOUT[f.k] && c.year - f.y <= 1 && (f.k !== "kill" || f.first) && (f.k !== "rank" || f.r >= 3);
export function lookFor(c) {
  if (c.watching || c.alive === false || c.age < 6 || c.talkY === c.year || (c.scenes || []).length) return false;
  const l = (c.facts || []).filter((f) => worth(c, f)); if (!l.length) return false; l.sort((a, b) => Object.keys(ABOUT).indexOf(a.k) - Object.keys(ABOUT).indexOf(b.k)); const f = l[0];
  const who = speakers(c).filter(([p]) => p.name !== f.who || ["broke", "grad"].includes(f.k)); if (!who.length) return false;
  const own = who.filter(([p]) => p.name === f.who), [p, role] = own.length && Math.random() < 0.6 ? own[0] : pick(who);
  const t = line(c, ABOUT[f.k][0], { p, role, temper: mindOf(c, p).temper, also: mindOf(c, p).also, f, trust: trustOf(p) }); if (!t) return false;
  if (!queueScene(c, "talk", { name: p.name, t, head: ABOUT[f.k][1], fk: f.k, role, f: { who: f.who, to: f.to, a: f.a } })) return false; f.said = 1; c.talkY = c.year; return true;
}
const SAD = ["death", "kill", "broke", "left", "warn", "loss"];
const more = (n, r, t, k) => (c, L, s, p) => { warm(c, p, n); if (r) addRespect(p, r); P(L, t(p, c, s), k || "g"); };
scenes({ talk: { head: (c, s) => s.head, t: (c, s, p) => F(p) + " wants a word", d: (c, s, p) => (OF[s.fk] ? OF[s.fk](s.f || {}, c) + " " + F(p) + " comes to see you. " : "") + s.t,
  a: (c, s) => (SAD.includes(s.fk) ? [
    { t: "Say how you really are", s: "{He} will trust you more.", e: more(6, 0, (p) => "You told " + F(p) + " the truth, and it took a while. It was easier afterward.") },
    { t: "Say that you are fine", s: "{He} will respect that you carry on.", e: more(-1, 4, (p) => F(p) + " nodded and did not believe you, and went back to work with you.", "n") },
    { t: "Say nothing, and let {him} stay", temper: "patient", e: more(5, 3, (p) => "Neither of you said anything more. " + F(p) + " stayed until it was dark.") },
    { t: "Make {him} laugh", temper: "charming", e: more(8, 0, (p) => "It was a bad joke. " + F(p) + " laughed longer than it deserved, and so did you.") },
    { t: "Ask how {he} is", temper: "gentle", e: more(8, 2, (p) => F(p) + " had not been asked that by anybody, and needed an hour to answer.") },
    { t: "Say what you are going to do about it", temper: "stubborn", e: more(3, 6, (p) => "You told " + F(p) + " exactly what you would do next. " + F(p) + " did not doubt it.") },
    { t: "Promise that it will not happen again", way: "comrades", e: (c2, L, s2, p) => { warm(c2, p, 6); note(c2, "kept", { who: p.name }); P(L, "You gave " + F(p) + " your word, and you meant it.", "e"); } },
  ] : [
    { t: "Thank {him}", s: "{He} will like you a little more.", e: more(5, 0, (p) => "You thanked " + F(p) + " and stayed longer than you had planned.") },
    { t: "Say that {he} had a part in it", s: "{He} will respect you more.", e: more(3, 4, (p) => F(p) + " looked away, said that it was nothing, and asked whether there was any cake left.") },
    { t: "Tease {him} about it", temper: "charming", e: more(8, 0, (p) => F(p) + " threw a cushion at you, and missed.") },
    { t: "Tell {him} what you honestly think", temper: "blunt", e: more(2, 7, (p) => "You were honest with " + F(p) + ". It was not all polite, and " + F(p) + " thanked you for it.") },
    { t: "Challenge {him} to a match", way: "strength", e: (c2, L, s2, p) => { addRespect(p, 6); warm(c2, p, 3); c2.stats.tai = cl(c2.stats.tai + 1); P(L, "You and " + F(p) + " went to the training ground in your good clothes. Your Taijutsu improved a little, and the clothes did not survive.", "g"); } },
    { t: "Say that this is only the beginning", way: "wrong", e: more(2, 7, (p) => "You said it calmly, and " + F(p) + " believed you.") },
  ]) } });
provide("talk", (c) => { lookFor(c); });
onYear("talk", (c) => {
  if (c.watching || c.alive === false) return; if ([60, 70, 80].includes(c.age)) note(c, "old"); (c.kids || []).forEach((k) => { if (k.grad && !k.gradNoted && !k.relative) { k.gradNoted = 1; if (k.age <= 16) note(c, "grad", { who: k.name }); } });
  (c.gone || []).forEach((p) => { if (p && p.name && !p.leftNoted) { p.leftNoted = 1; if (p.alive !== false) note(c, "left", { who: p.name }); } }); lookFor(c);
});
