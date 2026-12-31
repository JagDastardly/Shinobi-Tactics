/* Bringing somebody back. A student or a squadmate who walked out of the gate is still out there, and now and then somebody
   sees them. You can go and talk, go and fetch them, write, or leave them be. Whoever comes home comes home properly: out of the
   Bingo Book, with a rank, and able to be asked along again.
     lost(c)           everybody of yours who has left the village for good and is still alive: [{ p, k: "student" | "mate" }]
     homeOdds(c, x, how)  the chance on the button, and the one that is rolled
     bringHome(c, L, x)   what happens when it works. The first time in a family, they do not come alone: systems/falkor.js */
import { P, cl, power, roll } from "../core/helpers.js";
import { chron } from "../world/chronicle.js";
import { vName2 } from "../world/incidents.js";
import { onYear } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";
import { firstName } from "../core/text.js";

export const lost = (c) => (c.rogue ? [] : (c.formerStudents || []).filter((p) => p && p.rogue && !p.dead && p.alive !== false).map((p) => ({ p, k: "student" })).concat((c.gone || []).filter((p) => p && p.rogue && !p.dead && p.alive !== false).map((p) => ({ p, k: "mate" }))));
const find = (c, name) => lost(c).find((x) => x.p.name === name) || null;
const kind = (p) => (p.gender === "f" || p.g === "f" ? "her" : p.gender === "m" || p.g === "m" ? "him" : "them"), sub = (p) => ({ her: "she", him: "he", them: "they" }[kind(p)]);
const HOW = { talk: [22, 0.42, 0.18], letter: [6, 0.3, 0.1] };
export function homeOdds(c, x, how) { const p = x.p, warm = p.rel === undefined ? 50 : p.rel; if (how === "fetch") return Math.round(cl(50 + (power(c) - (p.pw || 45)) * 1.4, 8, 92)); const [a, b, i] = HOW[how]; return Math.round(cl(a + warm * b + (c.stats.int || 0) * i + (p.asked || 0) * 7, 5, 90)); }
export function bringHome(c, L, x, hard) {
  const p = x.p; delete p.rogue; delete p.rogueY; delete p.left; p.homeY = c.year; p.rel = cl((p.rel === undefined ? 50 : p.rel) + (hard ? -14 : 12)); (c.booked || []).forEach((b) => { if (b.name === p.name) { b.dead = true; b.home = c.year; } }); if (p.path) p.path.push({ y: c.year, t: "came home with " + c.name });
  if (x.k === "student") { p.fate = "came home"; p.st = null; if (!p.rank || /missing/i.test(p.rank)) p.rank = p.pupil ? 2 : "Genin"; } c.standing = cl((c.standing || 0) + 6); c.broughtBack = (c.broughtBack || 0) + 1;
  chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " brings " + p.name + " back to " + vName2(c.village) + "." });
}
const F = (n) => firstName(n);
const nm = (s) => s.name || "Ren Sato";
const it = (c, s) => find(c, s.name);
scenes({
  "home:seen": { who: false, head: "NEWS FROM THE ROAD", t: (c, s) => "Somebody has seen " + nm(s), d: (c, s) => { const x = it(c, s), p = x && x.p; return "It was a woman who sells noodles at a crossing two days east. " + (x && x.k === "student" ? "You used to teach " + F(nm(s)) + ", and " + (p ? sub(p) : "they") + " left the village one night without permission." : F(nm(s)) + " was on your squad, and left the village one night without permission.") + " The noodle seller says that " + F(nm(s)) + " has sat at one of her tables every evening for a week, and looks down the road to your village."; },
    a: (c, s) => { const x = it(c, s) || { p: { rel: 50 }, k: "mate" }, T = homeOdds(c, x, "talk"), R = homeOdds(c, x, "fetch"), W = homeOdds(c, x, "letter"), m = kind(x.p); return [
      { t: "Go and sit down at that table", s: T + "% that " + F(nm(s)) + " comes home. It depends on how things were between you.", can: !!it(c, s), e: (c2, L, s2) => { const y = it(c2, s2); if (!y) { P(L, "You went to the crossing, but you came too late. Nobody has seen " + F(nm(s2)) + " there anymore.", "n"); return; } if (roll(homeOdds(c2, y, "talk"))) { P(L, "You sat down at the same table, and the two of you had dinner together. Then " + F(nm(s2)) + " came home with you.", "e"); bringHome(c2, L, y); } else { y.p.asked = (y.p.asked || 0) + 1; P(L, F(nm(s2)) + " was glad to see you, but did not want to come home. You will be told if somebody sees " + kind(y.p) + " again.", "n"); } } },
      { t: "Bring " + m + " back, whether " + (x.p && kind(x.p) === "them" ? "they want" : sub(x.p) + " wants") + " to or not", s: R + "% that you win. If you do not, it costs 18 health. Either way, " + F(nm(s)) + " will like you less.", can: !!it(c, s), e: (c2, L, s2) => { const y = it(c2, s2); if (!y) { P(L, "You went to the crossing, but you came too late. Nobody has seen " + F(nm(s2)) + " there anymore.", "n"); return; } if (roll(homeOdds(c2, y, "fetch"))) { P(L, "You won, and brought " + F(nm(s2)) + " home by force. Neither of you said a word on the way.", "g"); bringHome(c2, L, y, true); } else { c2.health = Math.max(5, c2.health - 18); y.p.rel = cl((y.p.rel || 50) - 12); P(L, F(nm(s2)) + " beat you and got away, but had put your coat over you before leaving. −18 health.", "b"); } } },
      { t: "Send a letter with the noodle seller", s: W + "% that " + F(nm(s)) + " comes home. Each time you ask, the chance is better the next time.", can: !!it(c, s), e: (c2, L, s2) => { const y = it(c2, s2); if (!y) { P(L, "The noodle seller had not seen " + F(nm(s2)) + " again, and gave the letter back to you.", "n"); return; } if (roll(homeOdds(c2, y, "letter"))) { P(L, F(nm(s2)) + " got your letter, and was standing at the gate nine days later.", "e"); bringHome(c2, L, y); } else { y.p.asked = (y.p.asked || 0) + 1; P(L, "The letter came back. " + F(nm(s2)) + " had opened it, but had not answered. You can ask again, and it will be a little likelier then.", "n"); } } },
      { t: "Leave " + m + " in peace", s: "Nobody will bring you news of " + m + " again.", e: (c2, L, s2) => { const y = it(c2, s2); if (y) y.p.letBe = c2.year; P(L, "You decided to leave " + F(nm(s2)) + " in peace, and told the noodle seller that you do not need to hear anymore.", "n"); } },
    ]; } },
});
onYear("somebody on the road", (c) => { if (c.watching || c.alive === false || c.rogue || c.age < 14 || (c.scenes || []).length) return; const l = lost(c).filter(({ p }) => !p.letBe && c.year - (p.rogueY || p.rogue || p.leftY || 0) >= 1 && c.year - (p.seenY || 0) >= 2); if (!l.length) return; const x = l[Math.floor(Math.random() * l.length)]; if (Math.random() < 0.42 && queueScene(c, "home:seen", { name: x.p.name })) x.p.seenY = c.year; });
