/* Going after somebody from the Bingo Book (world/book.js), and what it does. The fights with people of the series are settled in actions/battleOutcome.js, and those with everybody else here. */
import { bout } from "./cuts.js";
import { isWoman } from "../data/looks.js";
import { P, STAT_KEYS, cl, money, pick, roll, rr } from "../core/helpers.js";
import { moved } from "../core/mind.js";
import { note } from "../core/facts.js";
import { newsItem } from "../data/shinobi.js";
import { blowOf } from "../world/book.js";
import { chron } from "../world/chronicle.js";
import { likeFolk, press } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { ask, provide } from "./registry.js";
import { isPlayerNamed } from "../world/court.js";

provide("isMe", (c, id) => isPlayerNamed(c, id));
/* the other village hears about it. how: kill, take, duel, lost */
export function heard(c, L, e, how) {
  const B = blowOf(c, e, how); if (!B) return; const did = { kill: "you killed " + e.n, take: "you took " + e.n + " prisoner", duel: "you fought a duel with " + e.n, lost: "you attacked " + e.n + " and lost" }[how]; press(c, c.village, e.vid, B.n, did, { by: c.name, grave: how !== "duel" }); if (how === "duel") return; likeFolk(c, e.vid, how === "kill" ? -9 : -4, up(did)); moved(c, "bold", 0.4, up(did)); c.standing = cl(c.standing - (how === "kill" ? 6 : 3));
  P(L, vName2(e.vid) + " knows that it was you. " + (B.war ? "People in both villages are talking about war." : "It is " + B.then.toLowerCase() + " between the two villages now.") + " Your own council was not asked.", "b"); newsItem(c, e.n + " of " + vName2(e.vid) + " has been " + (how === "kill" ? "killed" : how === "take" ? "taken prisoner" : "attacked") + " by " + c.name + " of " + vName2(c.village) + ". There is no war between the two villages.", "WAR", true); if (B.kage) chron(c, { cat: "war", line: c.name, big: true, txt: c.name + " attacks " + e.n + ", who leads " + vName2(e.vid) + ", in peacetime." });
}
const up = (t) => t.charAt(0).toUpperCase() + t.slice(1), all = (c) => [].concat(Object.values(c.notable || {}).flat(), (c.peers || {}).p || [], c.rival || [], c.foes || [], c.strays || []);
const whoIs = (p) => ({ n: p.name, g: p.g || p.gender || (isWoman(p.name) ? "f" : "m"), vid: p.vid || null, age: p.age || 30, rg: p.rogue ? 1 : 0 });
/* a fight with somebody who is not from the series */
provide("bookFought", (c, L, b, x) => {
  const p = all(c).find((q) => q && q.name === x.who); if (!p) return; const e = { n: p.name, p, vid: p.vid || null, lvl: p.lvl || p.pw || 45, st: x.st }, k = pick(STAT_KEYS)[0]; note(c, "book", { who: p.name, st: x.st });
  if (!b.win) { heard(c, L, e, x.how === "duel" ? "duel" : "lost"); if (b.fled) { P(L, "You got away from " + p.name + ".", "b"); return; } const d = x.how === "duel" ? rr(6, 14) : rr(16, 34); c.health = cl(c.health - d); if (c.health < 3) c.health = 3; P(L, p.name + " beat you" + (x.how === "duel" ? ", and thanked you for the fight." : " and left you lying there.") + " −" + d + " health.", "b"); if (x.how === "duel") bout(c, whoIs(p), false, c.village, "You had an answer to everything but the last one. " + p.name + " stands there with a hand held out, and breathes as heavily as you do."); return; }
  c.wins = (c.wins || 0) + 1; c.stats[k] = cl(c.stats[k] + rr(1, 3)); c.health = Math.max(4, cl(c.health - rr(4, 14))); const pays = x.st === "hunter" ? 0 : x.st === "war" ? 0.6 : 1, worth = Math.round((ask("worthOf", p) || 0) * pays * (x.how === "take" ? 1.25 : 1) / 1000) * 1000;
  if (x.how === "duel") { c.standing = cl(c.standing + 3); P(L, "You beat " + p.name + " in a fair fight. People will talk about it.", "g"); bout(c, whoIs(p), true, c.village, "For a moment " + p.name + " only looks at the sky. “Again next year,” " + (whoIs(p).g === "f" ? "she" : "he") + " says then, and lets you help " + (whoIs(p).g === "f" ? "her" : "him") + " up."); heard(c, L, e, "duel"); return; }
  if (x.how === "take") { if (roll(cl(62 + (c.stats.con || 0) * 0.3 - e.lvl * 0.3, 25, 92))) { p.st = "held"; p.heldY = c.year; if (p.rv) p.rv.over = null; c.ryo += worth; if (!c.rogue && x.st !== "watch" && x.st !== "free") c.standing = cl(c.standing + 7); P(L, "You brought " + p.name + " back alive." + (x.st === "watch" || x.st === "free" || !worth ? "" : " +" + money(worth)) + (c.rogue ? "" : " You can visit " + (p.g === "f" ? "her" : "him") + " in prison once a year."), "e"); if (c.notable && c.notable[p.vid]) c.notable[p.vid] = c.notable[p.vid].filter((q) => q !== p); heard(c, L, e, "take"); } else P(L, p.name + " got away on the second night, with one of your horses.", "b"); return; }
  p.alive = false; p.diedY = c.year; c.kills = (c.kills || 0) + 1; moved(c, "kind", -0.3, "You killed " + p.name); if (x.st === "rogue" || x.st === "war" || x.st === "hunter") { c.ryo += worth; if (c.rogue) c.infamy = cl(c.infamy + 8); else c.standing = cl(c.standing + 6); P(L, p.name + " is dead" + (x.st === "war" ? ", and " + vName2(p.vid) + " has one good fighter less" : x.st === "hunter" ? ". Nobody pays you for that, and " + vName2(c.village) + " will send somebody better" : ", and the page has been taken out of the book") + "." + (worth ? " +" + money(worth) : ""), x.st === "hunter" ? "b" : "e"); } else P(L, p.name + " is dead.", "b"); if (p.log) p.log.push({ y: c.year, t: "was killed by " + c.name, k: "death" }); if (x.st === "war" && c.war) c.war.momentum = cl(c.war.momentum + 5); heard(c, L, e, "kill");
});
