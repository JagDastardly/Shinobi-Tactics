/* The Eight Gates in a life. In a fight they are combat/gates.js, and what each of them is stands in data/gates.js.
     c.gates            how many somebody can open, up to seven. The eighth is not learned: whoever can open seven knows how it is done
     ask("gatesKnown", c)     what a fight has to know about it: how many, and how well each of them is practiced
     learnGates(c, L, n)      they can open the n-th now. Its technique comes with it, if it has one
     withGate(c, n)           whether a technique comes with a Gate of theirs. Then it needs no place among what they bring to a fight, and the Gate has to be open
     gateMoves(c, n)          the techniques that somebody has while the n-th Gate is open. The last two nobody can practice: whoever opens the eighth has the first of them, and the other one only if they have learned it */
import { cl, learn, rr } from "../core/helpers.js";
import { levelOf, rowOf } from "../core/practice.js";
import { GATE, gateFor } from "../data/gates.js";
import { MOVES } from "../data/jutsu.js";
import { yours } from "../combat/loadout.js";
import { provide } from "./registry.js";

export const withGate = (c, n) => gateFor(n) > 0 && (gateFor(n) >= 7 || (c.gates || 0) >= gateFor(n));
provide("gatesKnown", (c) => { const n = Math.min(7, c.gates || 0); if (!n || c.gatesShut) return {}; const lv = {}, ups = {}; for (let i = 1; i <= n; i++) { lv[i] = levelOf(c, GATE[i].g); const u = rowOf(c, GATE[i].g).u || []; if (u.length) ups[i] = u; } return { gates: n, gateLv: lv, ...(Object.keys(ups).length ? { gateUps: ups } : {}) }; });
export function learnGates(c, L, n) {
  while ((c.gates || 0) < n) { const k = (c.gates || 0) + 1, G = GATE[k]; c.gates = k; c.stats.tai = cl(c.stats.tai + rr(3, 6)); c.stats.spd = cl(c.stats.spd + rr(2, 5)); learn(c, L, G.g, "You can open the " + G.g + ", the " + G.word + " of the Eight Gates."); G.arts.filter((a) => !(c.jutsu || []).includes(a)).forEach((a) => learn(c, L, a, "With that Gate open, you can use the " + a + ".")); }
}
export const gateMoves = (c, n) => GATE.slice(1, n + 1).flatMap((G) => G.arts).filter((a) => MOVES[a] && (a === "Evening Elephant" || ((c.jutsu || []).includes(a) && withGate(c, a)))).map((a) => yours(c, a));
