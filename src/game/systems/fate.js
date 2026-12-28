/* What Destiny does to a year now and then. High numbers are found by things: a teacher with an empty seat, a letter, somebody
   who remembers your mother. Low numbers are hit by things, and every one of those leaves something behind for whoever gets
   up again. About as many of one kind as the other in the middle, and nobody is told why. Each comes once in a life at most.
     for: [least Destiny felt, scene]    against: the same, the other way round
   To add one: write the scene, put its id in FOR or AGAINST. An option must always leave the player with something to do. */
import { P, cl, pick, roll, rr } from "../core/helpers.js";
import { destinyOf } from "../core/growth.js";
import { fit, open } from "../core/know.js";
import { MOVES } from "../data/jutsu.js";
import { ask, onYear } from "./registry.js";
import { free } from "../core/leads.js";
import { queueScene, scenes } from "./scenes.js";
import { firstName } from "../core/text.js";

const yen = (n) => "¥" + Math.round(n || 20000).toLocaleString("en-US"), some = (c, part, least, most) => Math.round(Math.max(least, Math.min(most, c.ryo * part)) / 500) * 500;
const breakthrough = (c, n) => { c.bt = c.bt || {}; c.bt.n = (c.bt.n || 0) + n; c.bt.earned = (c.bt.earned || 0) + n; };
const up = (c, o) => Object.entries(o).forEach(([k, n]) => { c.stats[k] = cl(c.stats[k] + n); });
const pay = (c, n) => { c.ryo = Math.max(0, c.ryo - n); };
/* a technique somebody could reasonably be handed: one step above what they are taught, and fit for their blood */
export const gift = (c) => { const l = open(c, { tier: Math.min(5, (c.rank >= 4 ? 4 : c.rank >= 3 ? 3 : 2) + 1) }).filter(([n, t]) => t >= 2 && MOVES[n] && !(c.shown || {})[n] && fit(c, n)); l.sort((a, b) => b[1] - a[1]); return l.length ? pick(l.slice(0, 8))[0] : null; };
export const FOR = ["ft:seat", "ft:letter", "ft:bridge", "ft:mother", "ft:draw"], AGAINST = ["ft:roof", "ft:name", "ft:list", "ft:fever", "ft:cart"];

scenes({
  /* ---------- things that find you ---------- */
  "ft:seat": { who: false, kage: false, head: "A FREE PLACE", t: "A teacher's student cannot come", d: () => "A Jonin from two towns away had a student booked for a whole month, but the student has broken a leg. The room is already paid for, and the letter came while you were standing outside. The Jonin asks whether you want the place.",
    a: (c, s) => [
      { t: "Take the place", s: s.j ? "You could study " + s.j + " afterward." : "Ninjutsu, Control and Speed go up a little.", e: (c2, L) => { if (!s.j || !ask("show", c2, L, s.j, "a teacher two towns over", "You studied with the Jonin for a month. In the first week you were only allowed to watch.")) { up(c2, { nin: 2, con: 2, spd: 1 }); P(L, "You trained with the Jonin for a month, from six in the morning, and you have learned a lot.", "g"); } } },
      { t: "Give it to somebody on your squad", s: "Trust goes up with one of them.", can: (c2) => (c2.team || []).some((t) => t.alive !== false), e: (c2, L) => { const t = pick(c2.team.filter((q) => q.alive !== false)); t.rel = cl((t.rel || 50) + 14); P(L, firstName(t.name) + " took the place, learned a lot, and wrote to you twice from there.", "g"); } },
      { t: "Say that it is not for you", e: (c2, L) => P(L, "You said no, and the Jonin taught a boy from the village instead.", "n") },
    ] },
  "ft:letter": { who: false, head: "A LETTER", t: "Somebody you never met has died", d: (c, s) => "A man called Goro Abe owned a dye shop in the capital for fifty years. He has left you " + yen(s.v) + " and a tin box, although you have never heard of him. The clerk has checked three times that it is really you.",
    a: (c, s) => [
      { t: "Take the money", s: yen(s.v), e: (c2, L) => { c2.ryo += s.v || 20000; P(L, "+" + yen(s.v) + ". In the box there was a child's drawing of a house. You never found out why he had left it to you.", "g"); } },
      { t: "Find out why", s: "You get " + yen(s.v * 0.6) + ". Intellect and standing go up.", e: (c2, L) => { up(c2, { int: 3 }); c2.ryo += Math.round((s.v || 20000) * 0.6); c2.standing = cl((c2.standing || 0) + 3); P(L, "Your grandfather had once saved the man from drowning in a canal, and had never told anybody. You paid for his gravestone. +" + yen(s.v * 0.6) + ".", "e"); } },
      { t: "Give it to the shop's apprentice", s: "Standing goes up.", e: (c2, L) => { c2.standing = cl((c2.standing || 0) + 7); P(L, "You gave the money to the shop's apprentice, who is fifteen. She can keep the shop open now.", "g"); } },
    ] },
  "ft:bridge": { who: false, head: "ON THE ROAD", t: "A bridge falls down in front of you", d: () => "You stopped to tie your sandal. When you came around the hill, the bridge that you would have been on had fallen into the river, and there were people in the water.",
    a: () => [
      { t: "Go down and pull people out", s: "Costs 6 health. Strength goes up, and so does your standing.", e: (c, L) => { c.health = Math.max(5, c.health - 6); up(c, { str: 2, tai: 1 }); c.standing = cl((c.standing || 0) + 6); P(L, "You pulled four people and a goat out of the river. The goat bit you. −6 health.", "g"); } },
      { t: "Run for help", s: "Speed goes up.", e: (c, L) => { up(c, { spd: 3 }); c.standing = cl((c.standing || 0) + 2); P(L, "You ran eleven kilometers for help, faster than you had thought you could, and everybody was saved.", "g"); } },
    ] },
  "ft:mother": { who: false, head: "AT THE GATE", t: "Somebody who knew your grandmother", d: () => "The old woman at the records office reads your name on a form. She knew your grandmother well. There is a drawer in the office with some of your family's things in it, and she would like you to have them.",
    a: (c, s) => [
      { t: "Ask what is in the drawer", s: s.p ? "It may be the beginning of a path to a rare power." : "It was important to your grandmother.", e: (c2, L) => { if (s.p && ask("lead", c2, s.p)) { P(L, "There was a notebook in the drawer, and it describes the beginning of a path to a rare power.", "e"); return; } breakthrough(c2, 1); P(L, "Your grandmother's training notes were in the drawer, with drawings of the mistakes that she used to make. You make the same ones. You have earned a breakthrough.", "e"); } },
      { t: "Stay, and let her talk", s: "Health and Intellect go up.", e: (c2, L) => { c2.health = cl(c2.health + 10); up(c2, { int: 2 }); P(L, "She talked about your family all afternoon. She had once been in love with your great-uncle, and he had never noticed.", "g"); } },
    ] },
  "ft:draw": { who: false, head: "THE NEW YEAR DRAW", t: "You have won the New Year draw", d: () => "The shrine draws a winner from nine hundred tickets every New Year, and this year it is yours. You can choose one of three prizes.",
    a: (c, s) => [
      { t: "The purse", s: yen(s.v), e: (c2, L) => { c2.ryo += s.v || 20000; P(L, "+" + yen(s.v) + ". You bought something to eat for everybody in line.", "g"); } },
      { t: "The week at the hot springs", s: "Health goes up a lot.", e: (c2, L) => { c2.health = cl(c2.health + 30); P(L, "You spent a week at the hot springs, and your old injuries hardly hurt anymore.", "g"); } },
      { t: "The old sword nobody ever picks", s: "Two breakthroughs, and 8 health.", e: (c2, L) => { breakthrough(c2, 2); c2.health = Math.max(5, c2.health - 8); P(L, "You chose the old sword. It is badly balanced, and it took you a year to learn how to use it. Two breakthroughs. −8 health.", "e"); } },
    ] },
  /* ---------- things that hit you ---------- */
  "ft:roof": { who: false, head: "AT HOME", t: "The storm has torn off your roof", d: (c, s) => "The storm took only your roof, and no other roof in the street. The carpenter says that it will cost " + yen(s.v) + " to repair it.",
    a: (c, s) => [
      { t: "Pay him", s: yen(s.v), can: (c2) => c2.ryo >= s.v, e: (c2, L) => { pay(c2, s.v || 20000); P(L, "−" + yen(s.v) + ". The carpenter repaired the roof in four days.", "n"); } },
      { t: "Do it yourself", s: "Costs 10 health. A breakthrough, and Strength and Control go up.", e: (c2, L) => { c2.health = Math.max(5, c2.health - 10); up(c2, { str: 2, con: 2 }); breakthrough(c2, 1); P(L, "You repaired the roof yourself, and it took until autumn. A breakthrough. −10 health.", "e"); } },
      { t: "Ask the street", s: "Standing goes up.", e: (c2, L) => { c2.standing = cl((c2.standing || 0) + 5); up(c2, { str: 1 }); P(L, "Nineteen people from your street came and repaired the roof with you. You have known them well since then.", "g"); } },
    ] },
  "ft:name": { who: false, kage: false, head: "AT THE POLICE DESK", t: "Somebody has been using your name", d: () => "There are nine unpaid bills, a broken window and a stolen cow, all in your name. The sergeant is polite about it. It will take a week to clear it up, and he would like you to stay at the station until then.",
    a: () => [
      { t: "Stay the week", s: "Costs 4 standing. Control goes up, and a breakthrough.", e: (c, L) => { c.standing = cl((c.standing || 0) - 4); up(c, { con: 3 }); breakthrough(c, 1); P(L, "You spent the week in a cell, and used it for the one exercise that needs nothing. They found the real thief. A breakthrough.", "e"); } },
      { t: "Go and find them", s: (c2) => findOdds(c2) + "% that you catch them. If you do not, it costs 8 standing.", e: (c, L) => { if (roll(findOdds(c))) { c.standing = cl((c.standing || 0) + 5); up(c, { int: 2, spd: 1 }); P(L, "You caught her. She was sixteen, and had picked your name because it sounded honest. She has paid the bills and given back the cow.", "g"); } else { c.standing = cl((c.standing || 0) - 8); up(c, { int: 2 }); P(L, "You followed the thief as far as the coast and lost them. When you came home, there were two more bills in your name.", "b"); } } },
    ] },
  "ft:list": { who: false, kage: false, head: "THE NOTICE BOARD", t: "Your name is missing from an award", d: () => "Everybody who was on a certain mission has been given an award for it, and you were on that mission as well. The clerk cannot find you on the list.",
    a: () => [
      { t: "Say nothing, and train", s: "Costs 6 health. Two breakthroughs.", e: (c, L) => { c.health = Math.max(5, c.health - 6); breakthrough(c, 2); P(L, "You did not say anything about the award. You trained before sunrise for most of a year instead. Two breakthroughs. −6 health.", "e"); } },
      { t: "Have it put right", s: "Standing goes up. It takes most of the year.", e: (c, L) => { c.standing = cl((c.standing || 0) + 5); P(L, "It took most of the year, but your name has been added to the list.", "n"); } },
      { t: "Ask somebody who was there to sign for you", s: "Trust goes up with one of them.", can: (c) => (c.team || []).some((t) => t.alive !== false), e: (c, L) => { const t = pick(c.team.filter((q) => q.alive !== false)); t.rel = cl((t.rel || 50) + 9); c.standing = cl((c.standing || 0) + 2); P(L, firstName(t.name) + " wrote two pages about what you had done on that mission, and your name has been added to the list.", "g"); } },
    ] },
  "ft:fever": { who: false, head: "ILL", t: "The autumn fever", d: () => "Half of the village had this fever for three days. You have had it for five weeks.",
    a: () => [
      { t: "Lie still", s: "Costs 6 health. Intellect goes up.", e: (c, L) => { c.health = Math.max(5, c.health - 6); up(c, { int: 3 }); P(L, "You stayed in bed until the fever was gone, and read every book in the house. −6 health.", "n"); } },
      { t: "Train through it", s: (c2) => feverOdds(c2) + "% that it breaks. Two breakthroughs if it does. If it does not, it costs 22 health.", e: (c, L) => { if (roll(feverOdds(c))) { breakthrough(c, 2); up(c, { cha: 2 }); P(L, "You trained although you had a fever, and it went away in the middle of it. Two breakthroughs.", "e"); } else { c.health = Math.max(5, c.health - 22); up(c, { cha: 1 }); P(L, "You trained although you had a fever, and collapsed. Somebody found you on the training ground and carried you home. −22 health.", "b"); } } },
    ] },
  "ft:cart": { who: false, head: "ON THE ROAD", t: "A cart with your things in it has crashed", d: (c, s) => "Nine carts were coming over the pass, and one of them fell into the gorge. " + yen(s.v) + " of what you own was on it.",
    a: (c, s) => [
      { t: "Climb down for it", s: "Costs 9 health. You get most of it back, and Speed and Strength go up.", e: (c2, L) => { c2.health = Math.max(5, c2.health - 9); pay(c2, (s.v || 20000) * 0.2); up(c2, { spd: 2, str: 2 }); P(L, "You climbed down a wet rope for three days and got most of your things back. −9 health.", "g"); } },
      { t: "Let it go", s: yen(s.v) + " lost. A breakthrough.", e: (c2, L) => { pay(c2, s.v || 20000); breakthrough(c2, 1); P(L, "You left your things in the gorge. You have less to carry now, and you are faster than you have been for years. A breakthrough. −" + yen(s.v) + ".", "e"); } },
    ] },
});
const findOdds = (c) => Math.round(cl(35 + (c.stats.int || 0) * 0.5, 20, 90)), feverOdds = (c) => Math.round(cl(25 + (c.stats.cha || 0) * 0.45 + ((c.health || 50) - 50) * 0.3, 15, 85));

/* the chance of each kind in a year: about two in a hundred of each in the middle, about six of one and none of the other at the ends */
export const chances = (c) => { const d = destinyOf(c) / 100; return { good: 0.062 * Math.pow(d, 1.6), bad: 0.062 * Math.pow(1 - d, 1.6) }; };
onYear("fate", (c) => {
  if (c.watching || c.alive === false || c.canonId || c.age < 13 || !c.destiny || (c.scenes || []).length) return; const W = chances(c), had = (c.fated = c.fated || []), last = had.length ? had[had.length - 1].y : -9; if (c.year - last < 4) return;
  const r = Math.random(), l = r < W.good ? FOR : r < W.good + W.bad ? AGAINST : null; if (!l) return; const left = l.filter((k) => !had.some((h) => h.k === k) && (k !== "ft:list" || (c.missions || 0) > 0) && !(free(c) && ["ft:seat", "ft:name", "ft:list"].includes(k))); if (!left.length) return; const k = pick(left);
  const d = { "ft:seat": () => ({ j: gift(c) }), "ft:letter": () => ({ v: some(c, 0.3, 20000, 400000) + rr(0, 9) * 1000 }), "ft:draw": () => ({ v: some(c, 0.2, 15000, 250000) }), "ft:roof": () => ({ v: some(c, 0.2, 8000, 200000) }), "ft:cart": () => ({ v: some(c, 0.15, 6000, 150000) }), "ft:mother": () => ({ p: ask("couldHear", c) || null }) }[k];
  if (queueScene(c, k, d ? d() : {})) had.push({ k, y: c.year });
});
