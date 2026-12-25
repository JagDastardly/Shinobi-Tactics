/* Neji Mode and Naruto Mode. In the first, Destiny is what it was at birth. In the second it can climb, one point at a time
   and only while it is below twenty, for standing up again. It never says so: a message would tell somebody that they
   were below twenty. The Life Summary shows both numbers. tools/paths.mjs checks how far a life usually climbs */
import { power } from "../core/helpers.js";
import { onHeir, onYear } from "./registry.js";

export const FATES = { neji: ["Neji Mode", "Destiny is decided at birth and never changes."], naruto: ["Naruto Mode", "Destiny can rise a little over a hard life, if it began very low. You are not told when."] };
export const FATE_TOP = 20;
export const fateMode = (c) => (c.fateMode === "naruto" ? "naruto" : "neji");
const sum = (o) => Object.values(o || {}).reduce((a, n) => a + (+n || 0), 0);
onYear("destiny", (c) => {
  if (fateMode(c) !== "naruto" || c.alive === false || c.age < 6) return; const now = { l: c.lostSomeone || 0, t: sum((c.trails || {}).tries), b: (c.bt || {}).used || 0, u: c.upsets || 0 }, was = c.stood || now; c.stood = now;
  if ((c.destiny || 50) >= FATE_TOP) return; const p = (now.l > was.l ? 0.35 : 0) + (now.t > was.t ? 0.3 : 0) + (now.b > was.b ? 0.16 : 0) + (now.u > was.u ? 0.35 : 0) + (c.health < 35 ? 0.2 : 0) + 0.05; if (Math.random() < Math.min(0.7, p)) c.destiny += 1;
});
onHeir("destiny mode", (old, nc) => { nc.fateMode = old.nextFate || fateMode(old); nc.destiny0 = nc.destiny; });

/* What a number between 1 and 100 is called, ten at a time, and what it comes to say about a life. The first line is for
   somebody who went further than they had to, the second for somebody who lived quietly. Neither is a judgement: a low
   number is something they were up against, and a quiet life is a life */
export const BRACKETS = [
  [10, "Karmic Curse", "The odds were against you from the day you were born. Everything you have, you won against them.", "The odds were against you from the day you were born. You lived to # in spite of them."],
  [20, "Bland Fate", "Nothing was written down for you, so you wrote it yourself.", "Not much was written down for you, and you let it be. A village stands on quiet lives."],
  [30, "Uphill Road", "Luck was rarely on your side. You got further than it meant you to.", "Luck was rarely on your side. You took the slow road, and it held."],
  [40, "Small Mercies", "Luck helped you now and then, with small things. The rest was work.", "Luck helped you now and then, with small things. Small things were enough."],
  [50, "Even Odds", "Luck went with you about as often as against you, and you did a good deal with it.", "As much went your way as went against you. It was a steady life."],
  [60, "Fair Wind", "A little more went your way than not, and you made something of it.", "A little more went your way than not. You never pushed it."],
  [70, "Kind Stars", "Things tended to turn out well for you. You went further than that would have carried you.", "Things tended to turn out well for you. You did not ask for more."],
  [80, "Open Doors", "Doors opened for you that stayed shut for other people. You still had to walk through them.", "Doors opened for you that stayed shut for other people. You looked in, and went home for dinner."],
  [90, "Fate's Favor", "Fate had plans for you, and you met them halfway.", "Fate had plans for you. You chose a quieter life, which takes some doing."],
  [100, "Child of Prophecy", "Most people with a number like yours end up in the histories. You did the kind of thing that puts them there.", "Most people with a number like yours end up in the histories. You could have had anything, and you picked this."],
];
const bracket = (d) => BRACKETS.find((b) => d <= b[0]) || BRACKETS[BRACKETS.length - 1];
export const fateName = (d) => bracket(d)[1];
/* further than they had to: a high rank, a strong body of skill, or something people will talk about */
export const wentFar = (c) => (c.rank || 0) >= 4 || power(c) >= 60 || !!c.founded || !!c.myClan || (c.marks || []).some((m) => m.w >= 9 && !["wed", "lost", "night", "left", "broke"].includes(m.k));
export const fateSay = (c, d) => bracket(d)[wentFar(c) ? 2 : 3].replace("#", c.age);
