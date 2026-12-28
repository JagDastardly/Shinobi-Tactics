/* What a clan makes of what happened to one of its own. It asks who was in charge, what they chose, and whether anybody
   tried. Regard is kept per clan in c.regard, and goes back to nothing by itself; a feud only starts when it is bad enough.
   how: saved | trying | rash | climb | mission | left | rogue | caged | held | polite */
import { P, cl, money, rr } from "../core/helpers.js";
import { vendettaStart } from "../world/consequences.js";
import { remember } from "../world/memory.js";
import { onHeir, onYear, provide } from "./registry.js";

const WEIGH = { saved: 22, trying: 6, polite: 6, climb: -6, rogue: -10, rash: -18, held: -14, caged: -36, left: -46, mission: -58 };
const SAY = {
  saved: (n) => "The " + n + " sent somebody to thank you in person, with a box of something that turned out to be very old.",
  trying: (n) => "The " + n + " came for the body. They had been told that you tried. An old man held your sleeve for a moment, and let go of it.",
  rash: (n) => "The " + n + " say that it was nobody's fault. They say it to you more than once.",
  mission: (n) => "The " + n + " know what was finished, and what it cost. They have read the commendation.",
  left: (n) => "The " + n + " asked where you had been standing. Somebody told them.",
  caged: (n) => "The " + n + " would have liked to be asked before one of theirs was put in a cell.",
  rogue: (n) => "The " + n + " have taken a name off a wall. They do not blame you, exactly.",
};
export const regardOf = (c, n) => (c.regard || {})[n] || 0;
export const regardWord = (v) => (v >= 30 ? "Grateful to you" : v >= 10 ? "Think well of you" : v > -10 ? "No opinion of you" : v > -26 ? "Unhappy with you" : v > -34 ? "Blame you" : "Want something done about you");
export function clanTakes(c, L, p, how) {
  const n = (p.mind || {}).clan; if (!n || n === "Civilian-born" || !WEIGH[how]) return; const w = WEIGH[how], mine = n === c.clan; if (mine) { c.clanStanding = cl((c.clanStanding || 0) + Math.round(w * 0.4)); if (SAY[how]) P(L, SAY[how](n), w > 0 ? "g" : "b"); return; }
  c.regard = c.regard || {}; const was = regardOf(c, n), now = cl(was + w, -100, 100); c.regard[n] = now; if (SAY[how]) P(L, SAY[how](n), w > 0 ? "g" : w < -20 ? "b" : "n");
  if (how === "saved" && now >= 20 && was < 20) { const g = rr(40000, 120000); c.ryo += g; P(L, "There was " + money(g) + " in the bottom of it, and a promise: ask, once.", "g"); c.clanOwes = (c.clanOwes || []).filter((x) => x !== n).concat([n]); }
  if (now <= -34 && w < 0 && !(c.vendettas || []).some((v) => !v.ended && v.surname === n)) { const v = vendettaStart(c, L, p.name, "what happened to " + p.name, cl(34 + Math.abs(now) * 0.42)); if (v) { v.clan = true; v.for = p.name; v.fam = "the " + n; remember(c, "the " + n, "What happened to " + p.name, -8); } }
}
/* asked by systems that may not import this: a clan hears what you have done to one of them, or for one of them */
provide("regard", (c, n, by) => { if (!n || n === "Civilian-born") return; c.regard = c.regard || {}; c.regard[n] = cl(regardOf(c, n) + by, -100, 100); });
onYear("what the clans think", (c) => { if (!c.regard) return; Object.keys(c.regard).forEach((k) => { c.regard[k] = Math.round(c.regard[k] * 0.92); if (!c.regard[k]) delete c.regard[k]; }); });
/* a generation takes half the weight off it, unless somebody has been feeding it */
onHeir("what the clans think", (old, nc) => {
  nc.regard = {}; Object.entries(old.regard || {}).forEach(([k, v]) => { if (Math.abs(v) > 8) nc.regard[k] = Math.round(v / 2); }); nc.clanOwes = (old.clanOwes || []).slice();
  (nc.vendettas || []).forEach((v) => { if (v.ended || v.passed === nc.name) return; const fed = v.last && old.year - v.last <= 3; v.heat = cl(Math.round(v.heat * (fed ? 0.85 : 0.5))); v.passed = nc.name; });
});
