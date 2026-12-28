/* Somebody of your year was left over when the squads were put together (systems/peers.js, p.left). It is seldom, and it can last for years: without two others nobody is allowed to take the Chunin Exams.
   What you do about it matters. You can take them along, train with them, ask why at the mission desk, or say nothing, and they will remember which of these it was.
     alongBlock(c, p)     why you cannot take them along this year, or null            along(c, L, n)   you do, from the page of the person (modals/person.jsx) */
import { P, cl, roll } from "../core/helpers.js";
import { hasTime, spendTime } from "../core/time.js";
import { remember } from "../world/memory.js";
import { F, bond, them, they, their } from "./arcs.js";
import { leftOver, living, peer, placed, shake } from "./peers.js";
import { oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";
import { onYear } from "./registry.js";

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const isLeft = (c, n) => { const p = peer(c, n); return !!(p && p.left && p.rank === 2 && living(p) && !p.st); };
export const alongBlock = (c, p) => (c.rank < 2 || c.rogue ? "no" : p.alongY === c.year ? "Once a year" : !hasTime(c, "people") ? "No People actions left this year" : null);
/* the second time somebody at the mission desk has noticed it */
function step(c, L, p) {
  p.alongY = c.year; p.along = (p.along || 0) + 1; p.pw = Math.min(70, (p.pw || 14) + 3); p.help = (p.help || 0) + 1;
  if (p.along >= 2) { placed(c, p, "got a place in a squad, after having come along with " + c.name + " for " + (p.along === 2 ? "two years" : p.along + " years"), 0.05); P(L, "The mission desk has noticed that " + F(p) + " always comes along with you. " + cap(they(p)) + " has a squad of " + their(p) + " own now, and brought you a bowl of noodles to tell you.", "e"); return true; } return false;
}
export function along(c, L, n) {
  const p = peer(c, n); if (!p || !isLeft(c, n) || alongBlock(c, p)) return false; spendTime(c, "people"); bond(p, 9); remember(c, p.name, "You took me along when I had no squad", 8, 1); if (!step(c, L, p)) P(L, "You took " + F(p) + " along on two small missions. " + cap(they(p)) + " was at the gate an hour too early, both times.", "g"); return true;
}
scenes({
  "yr:left": { ok: (c, s) => isLeft(c, s.name), once: 1, head: "AT THE MAIN GATE", t: (c, s, p) => F(p) + " watches the squads leave", d: (c, s, p) => p.name + " was at the Academy with you. When the squads were put together, " + they(p) + " was the one who was left over, and nobody has asked for " + them(p) + " since then. " + cap(they(p)) + " is sitting on the wall next to the gate again, with a packed bag.",
    a: (c, s, p) => { const o = Math.round(cl(22 + (c.standing || 0) * 0.35 + (c.stats.cha || c.stats.int || 0) * 0.25, 15, 80)), S = c.sensei && c.sensei.alive !== false && c.cell && !c.cell.over; return [
      { t: S ? "“Come with us. My sensei won't mind.”" : "“Come along. We can use somebody.”", s: "It takes no time. The next step is on " + their(p) + " page.", lean: { kind: 1, trust: 0.5 }, e: (c2, L) => { const q = peer(c2, s.name); bond(q, 16); remember(c2, q.name, "You took me along when I had no squad", 9, 1); step(c2, L, q); P(L, F(q) + " came along, and did not say a word for the first hour." + (S ? " " + (c2.sensei.name || "Your sensei") + " looked at " + them(q) + ", then at you, and divided the lunch by four." : ""), "g"); } },
      { t: "“Do you want to train together?”", s: "Once a week, after your missions.", lean: { wait: 1 }, e: (c2, L) => { const q = peer(c2, s.name); bond(q, 12); q.pw = Math.min(70, (q.pw || 14) + 5); q.gift = Math.min(1.12, (q.gift || 1) + 0.03); remember(c2, q.name, "You trained with me every week when nobody else did", 8, 1); P(L, "You trained with " + F(q) + " once a week from then on. " + cap(they(q)) + " is not good yet, but " + they(q) + " does not stop until somebody turns the light off.", "g"); } },
      { t: "Ask at the mission desk why " + they(p) + " has no squad", s: cap(oddsWord(o)) + ". It can cost you standing.", lean: { bold: 1 }, e: (c2, L) => { const q = peer(c2, s.name); if (tryOdds(o)) { placed(c2, q, "got a place in a squad, because " + c2.name + " had asked about it", 0.02); bond(q, 15); remember(c2, q.name, "You asked at the mission desk why I had no squad", 9, 1); P(L, "The clerk looked for a long time, and found the sheet with the name of " + F(q) + " behind a drawer. " + cap(they(q)) + " got a place in a squad the same week.", "e"); } else { c2.standing = cl((c2.standing || 0) - 3); bond(q, 8); remember(c2, q.name, "You asked at the mission desk why I had no squad, and got into trouble for it", 7); P(L, "They told you that it was none of your business, and wrote down your name. " + F(q) + " has heard that you had asked.", "b"); } } },
      { t: "Walk past", s: "You have a mission.", lean: { kind: -1 }, e: (c2, L) => { const q = peer(c2, s.name); bond(q, -7); remember(c2, q.name, "You saw me at the gate every morning, and never said anything", -5); if (roll(30)) shake(c2, q, "left", "was left without a squad", true); P(L, "You walked past. " + F(q) + " had seen that you had seen " + them(q) + ".", "n"); } },
    ]; } },
});
onYear("somebody without a squad", (c) => { if (c.watching || c.alive === false || c.rogue || c.canonId || c.rank < 2 || c.age < 12 || c.age > 24 || c.leftTold) return; const p = leftOver(c); if (!p || p.age < 13) return; if (queueScene(c, "yr:left", { name: p.name })) c.leftTold = 1; });
