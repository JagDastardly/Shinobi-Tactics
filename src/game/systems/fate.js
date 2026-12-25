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
import { queueScene, scenes } from "./scenes.js";

const yen = (n) => "¥" + Math.round(n || 20000).toLocaleString("en-US"), some = (c, part, least, most) => Math.round(Math.max(least, Math.min(most, c.ryo * part)) / 500) * 500;
const breakthrough = (c, n) => { c.bt = c.bt || {}; c.bt.n = (c.bt.n || 0) + n; c.bt.earned = (c.bt.earned || 0) + n; };
const up = (c, o) => Object.entries(o).forEach(([k, n]) => { c.stats[k] = cl(c.stats[k] + n); });
const pay = (c, n) => { c.ryo = Math.max(0, c.ryo - n); };
/* a technique somebody could reasonably be handed: one step above what they are taught, and fit for their blood */
export const gift = (c) => { const l = open(c, { tier: Math.min(5, (c.rank >= 4 ? 4 : c.rank >= 3 ? 3 : 2) + 1) }).filter(([n, t]) => t >= 2 && MOVES[n] && !(c.shown || {})[n] && fit(c, n)); l.sort((a, b) => b[1] - a[1]); return l.length ? pick(l.slice(0, 8))[0] : null; };
export const FOR = ["ft:seat", "ft:letter", "ft:bridge", "ft:mother", "ft:draw"], AGAINST = ["ft:roof", "ft:name", "ft:list", "ft:fever", "ft:cart"];

scenes({
  /* ---------- things that find you ---------- */
  "ft:seat": { who: false, head: "AN EMPTY PLACE", t: "Somebody else did not come", d: () => "A Jonin from two towns over had a student booked for the whole month, and the student has broken a leg. The room is paid for. You were standing outside it when the letter came.",
    a: (c, s) => [
      { t: "Take the place", s: s.j ? "You could study " + s.j + " afterwards." : "Ninjutsu, Control and Speed go up a little.", e: (c2, L) => { if (!s.j || !ask("show", c2, L, s.j, "a teacher two towns over", "The first week you only watched.")) { up(c2, { nin: 2, con: 2, spd: 1 }); P(L, "A month of it, from six in the morning. You came home with a different way of standing.", "g"); } } },
      { t: "Give it to somebody on your squad", s: "Trust goes up with one of them.", can: (c2) => (c2.team || []).some((t) => t.alive !== false), e: (c2, L) => { const t = pick(c2.team.filter((q) => q.alive !== false)); t.rel = cl((t.rel || 50) + 14); P(L, t.name.split(" ")[0] + " went, and wrote to you twice. The second letter was mostly about the food.", "g"); } },
      { t: "Say that it is not for you", e: (c2, L) => P(L, "They found a boy who had been sweeping the yard.", "n") },
    ] },
  "ft:letter": { who: false, head: "A LETTER", t: "Somebody you never met has died", d: (c, s) => "A man called Goro Abe kept a dye shop in the capital for fifty years. He has left you " + yen(s.v) + " and a tin box. The clerk has checked the name three times. You ask him to check it again.",
    a: (c, s) => [
      { t: "Take the money", s: yen(s.v), e: (c2, L) => { c2.ryo += s.v || 20000; P(L, "+" + yen(s.v) + ". In the box there was a child's drawing of a house, and it was not yours.", "g"); } },
      { t: "Find out why", s: "You get " + yen(s.v * 0.6) + ". Intellect and standing go up.", e: (c2, L) => { up(c2, { int: 3 }); c2.ryo += Math.round((s.v || 20000) * 0.6); c2.standing = cl((c2.standing || 0) + 3); P(L, "Your grandfather had pulled him out of a canal, and never mentioned it. You paid for the stone. +" + yen(s.v * 0.6) + ".", "e"); } },
      { t: "Give it to the shop's apprentice", s: "Standing goes up.", e: (c2, L) => { c2.standing = cl((c2.standing || 0) + 7); P(L, "She is fifteen, and she had been wondering who would pay for the indigo.", "g"); } },
    ] },
  "ft:bridge": { who: false, head: "ON THE ROAD", t: "You were late", d: () => "You stopped to tie a sandal. When you came round the hill, the bridge that you would have been on was in the river.",
    a: () => [
      { t: "Go down and pull people out", s: "Costs 6 health. Strength goes up, and so does your standing.", e: (c, L) => { c.health = Math.max(5, c.health - 6); up(c, { str: 2, tai: 1 }); c.standing = cl((c.standing || 0) + 6); P(L, "Four people and a goat. The goat bit you. −6 health.", "g"); } },
      { t: "Run for help", s: "Speed goes up.", e: (c, L) => { up(c, { spd: 3 }); c.standing = cl((c.standing || 0) + 2); P(L, "Eleven kilometres. You had not known that you could do it in that time.", "g"); } },
    ] },
  "ft:mother": { who: false, head: "AT THE GATE", t: "Somebody who knew your family", d: () => "The old woman at the records office has read your name off a form and put down her stamp. She says that you have your grandmother's ears, and that there is a drawer she has been meaning to empty.",
    a: (c, s) => [
      { t: "Ask what is in the drawer", s: s.p ? "It may be the beginning of a path to a rare power." : "Something of your family's.", e: (c2, L) => { if (s.p && ask("lead", c2, s.p)) { P(L, "There was a notebook in it, with a page folded down.", "e"); return; } breakthrough(c2, 1); P(L, "Your grandmother's training notes, with her own drawings of what she kept doing wrong. You do the same thing. You have earned a breakthrough.", "e"); } },
      { t: "Stay, and let her talk", s: "Health and Intellect go up.", e: (c2, L) => { c2.health = cl(c2.health + 10); up(c2, { int: 2 }); P(L, "She had been in love with your great-uncle. He had not noticed. She was still a little annoyed about it.", "g"); } },
    ] },
  "ft:draw": { who: false, head: "THE NEW YEAR DRAW", t: "Your number has come up", d: () => "There are nine hundred tickets in the box at the shrine, and you were given yours as change.",
    a: (c, s) => [
      { t: "The purse", s: yen(s.v), e: (c2, L) => { c2.ryo += s.v || 20000; P(L, "+" + yen(s.v) + ". You bought everybody in the queue a skewer.", "g"); } },
      { t: "The week at the hot springs", s: "Health goes up a lot.", e: (c2, L) => { c2.health = cl(c2.health + 30); P(L, "By the third day you had forgotten which shoulder it was.", "g"); } },
      { t: "The old sword nobody ever picks", s: "Two breakthroughs, and 8 health.", e: (c2, L) => { breakthrough(c2, 2); c2.health = Math.max(5, c2.health - 8); P(L, "It is badly balanced, and it took you all year to learn why anybody would want it that way. Two breakthroughs. −8 health.", "e"); } },
    ] },
  /* ---------- things that hit you ---------- */
  "ft:roof": { who: false, head: "AT HOME", t: "The roof has come in", d: (c, s) => "It was one night of wind. Every other roof in the street is still on. The carpenter says " + yen(s.v) + ", and that he has never seen one go like that.",
    a: (c, s) => [
      { t: "Pay him", s: yen(s.v), can: (c2) => c2.ryo >= s.v, e: (c2, L) => { pay(c2, s.v || 20000); P(L, "−" + yen(s.v) + ". He did it in four days, and whistled.", "n"); } },
      { t: "Do it yourself", s: "Costs 10 health. A breakthrough, and Strength and Control go up.", e: (c2, L) => { c2.health = Math.max(5, c2.health - 10); up(c2, { str: 2, con: 2 }); breakthrough(c2, 1); P(L, "It took until autumn. You can walk along a wet beam now without thinking about it. A breakthrough. −10 health.", "e"); } },
      { t: "Ask the street", s: "Standing goes up.", e: (c2, L) => { c2.standing = cl((c2.standing || 0) + 5); up(c2, { str: 1 }); P(L, "Nineteen people came. You have been to a great many of their dinners since.", "g"); } },
    ] },
  "ft:name": { who: false, head: "AT THE POLICE DESK", t: "Somebody has been using your name", d: () => "There are nine unpaid bills, a broken window and a cow. The sergeant is very polite about it. He says that it will be sorted out in a week, and that you will have to stay here for the week.",
    a: () => [
      { t: "Stay the week", s: "Costs 4 standing. Control goes up, and a breakthrough.", e: (c, L) => { c.standing = cl((c.standing || 0) - 4); up(c, { con: 3 }); breakthrough(c, 1); P(L, "There was nothing in the room, so you did the one exercise that needs nothing, for seven days. A breakthrough.", "e"); } },
      { t: "Go and find them", s: (c2) => findOdds(c2) + "% that you catch them. If you do not, it costs 8 standing.", e: (c, L) => { if (roll(findOdds(c))) { c.standing = cl((c.standing || 0) + 5); up(c, { int: 2, spd: 1 }); P(L, "She was sixteen, and had picked the name because it sounded honest. She gave you the cow.", "g"); } else { c.standing = cl((c.standing || 0) - 8); up(c, { int: 2 }); P(L, "You got as far as the coast. There were two more windows by the time you came home.", "b"); } } },
    ] },
  "ft:list": { who: false, head: "THE NOTICE BOARD", t: "Your name is not on the list", d: () => "Everybody who was on that mission has been written up for it. You were on that mission. The clerk looks under three spellings.",
    a: () => [
      { t: "Say nothing, and train", s: "Costs 6 health. Two breakthroughs.", e: (c, L) => { c.health = Math.max(5, c.health - 6); breakthrough(c, 2); P(L, "You were on the field before it was light for most of a year. Two breakthroughs. −6 health.", "e"); } },
      { t: "Have it put right", s: "Standing goes up. It takes most of the year.", e: (c, L) => { c.standing = cl((c.standing || 0) + 5); P(L, "They have added you at the bottom, in different ink.", "n"); } },
      { t: "Ask somebody who was there to sign for you", s: "Trust goes up with one of them.", can: (c) => (c.team || []).some((t) => t.alive !== false), e: (c, L) => { const t = pick(c.team.filter((q) => q.alive !== false)); t.rel = cl((t.rel || 50) + 9); c.standing = cl((c.standing || 0) + 2); P(L, t.name.split(" ")[0] + " wrote two pages. One was enough.", "g"); } },
    ] },
  "ft:fever": { who: false, head: "ILL", t: "The autumn fever", d: () => "Half the village had it for three days. You have had it for five weeks.",
    a: () => [
      { t: "Lie still", s: "Costs 6 health. Intellect goes up.", e: (c, L) => { c.health = Math.max(5, c.health - 6); up(c, { int: 3 }); P(L, "You read everything in the house, and then the labels. −6 health.", "n"); } },
      { t: "Train through it", s: (c2) => feverOdds(c2) + "% that it breaks. Two breakthroughs if it does. If it does not, it costs 22 health.", e: (c, L) => { if (roll(feverOdds(c))) { breakthrough(c, 2); up(c, { cha: 2 }); P(L, "It broke in the middle of a kata. You have never had so much chakra as you had that evening. Two breakthroughs.", "e"); } else { c.health = Math.max(5, c.health - 22); up(c, { cha: 1 }); P(L, "Somebody found you on the training field and carried you home. −22 health.", "b"); } } },
    ] },
  "ft:cart": { who: false, head: "ON THE ROAD", t: "The cart with your things in it", d: (c, s) => "It was nine carts, and one of them went into the gorge. " + yen(s.v) + " of what you own was on it.",
    a: (c, s) => [
      { t: "Climb down for it", s: "Costs 9 health. You get most of it back, and Speed and Strength go up.", e: (c2, L) => { c2.health = Math.max(5, c2.health - 9); pay(c2, (s.v || 20000) * 0.2); up(c2, { spd: 2, str: 2 }); P(L, "Three days, up and down a wet rope. You did not find the other boot. −9 health.", "g"); } },
      { t: "Let it go", s: yen(s.v) + " lost. A breakthrough.", e: (c2, L) => { pay(c2, s.v || 20000); breakthrough(c2, 1); P(L, "You had been carrying most of it for ten years. You moved faster that winter than you had since you were twenty. A breakthrough. −" + yen(s.v) + ".", "e"); } },
    ] },
});
const findOdds = (c) => Math.round(cl(35 + (c.stats.int || 0) * 0.5, 20, 90)), feverOdds = (c) => Math.round(cl(25 + (c.stats.cha || 0) * 0.45 + ((c.health || 50) - 50) * 0.3, 15, 85));

/* the chance of each kind in a year: about two in a hundred of each in the middle, about six of one and none of the other at the ends */
export const chances = (c) => { const d = destinyOf(c) / 100; return { good: 0.062 * Math.pow(d, 1.6), bad: 0.062 * Math.pow(1 - d, 1.6) }; };
onYear("fate", (c) => {
  if (c.watching || c.alive === false || c.canonId || c.age < 13 || !c.destiny || (c.scenes || []).length) return; const W = chances(c), had = (c.fated = c.fated || []), last = had.length ? had[had.length - 1].y : -9; if (c.year - last < 4) return;
  const r = Math.random(), l = r < W.good ? FOR : r < W.good + W.bad ? AGAINST : null; if (!l) return; const left = l.filter((k) => !had.some((h) => h.k === k) && (k !== "ft:list" || (c.missions || 0) > 0)); if (!left.length) return; const k = pick(left);
  const d = { "ft:seat": () => ({ j: gift(c) }), "ft:letter": () => ({ v: some(c, 0.3, 20000, 400000) + rr(0, 9) * 1000 }), "ft:draw": () => ({ v: some(c, 0.2, 15000, 250000) }), "ft:roof": () => ({ v: some(c, 0.2, 8000, 200000) }), "ft:cart": () => ({ v: some(c, 0.15, 6000, 150000) }), "ft:mother": () => ({ p: ask("couldHear", c) || null }) }[k];
  if (queueScene(c, k, d ? d() : {})) had.push({ k, y: c.year });
});
