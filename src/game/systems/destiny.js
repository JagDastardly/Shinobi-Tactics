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
   somebody who went further than they had to, the second for somebody who lived quietly. Neither is a judgment: a low
   number is something they were up against, and a quiet life is a life */
export const BRACKETS = [
  [10, "Karmic Curse", "You had the worst luck of all, and achieved a great deal in spite of it.", "You had the worst luck of all, and lived to # in spite of it."],
  [20, "Bland Fate", "Luck hardly ever helped you. You achieved a great deal without it.", "Luck hardly ever helped you, and you had a quiet life."],
  [30, "Uphill Road", "You had bad luck more often than good luck, and got far in spite of it.", "You had bad luck more often than good luck, and had a quiet life."],
  [40, "Small Mercies", "Luck helped you now and then with small things. The rest was your own work.", "Luck helped you now and then with small things, and you were content with that."],
  [50, "Even Odds", "You had good luck about as often as bad luck, and achieved a great deal.", "You had good luck about as often as bad luck, and had a quiet life."],
  [60, "Fair Wind", "You had good luck a little more often than bad luck, and achieved a great deal.", "You had good luck a little more often than bad luck, and had a quiet life."],
  [70, "Kind Stars", "Most things turned out well for you, and you achieved a great deal.", "Most things turned out well for you, and you did not ask for more."],
  [80, "Open Doors", "You got chances that other people never get, and you used them.", "You got chances that other people never get, and did not use most of them."],
  [90, "Fate's Favor", "You were meant for great things, and you achieved them.", "You were meant for great things, and chose a quiet life."],
  [100, "Child of Prophecy", "You were one of the few who can change the world, and you did.", "You were one of the few who can change the world, and chose a quiet life."],
];
const bracket = (d) => BRACKETS.find((b) => d <= b[0]) || BRACKETS[BRACKETS.length - 1];
export const fateName = (d) => bracket(d)[1];
/* further than they had to: a high rank, a strong body of skill, or something people will talk about */
export const wentFar = (c) => (c.rank || 0) >= 4 || power(c) >= 60 || !!c.founded || !!c.myClan || (c.marks || []).some((m) => m.w >= 9 && !["wed", "lost", "night", "left", "broke"].includes(m.k));
export const fateSay = (c, d) => bracket(d)[wentFar(c) ? 2 : 3].replace("#", c.age);
