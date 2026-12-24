/* Hand seals over the years: a technique you carry is a technique you practise */
import { P } from "../core/helpers.js";
import { STEPS, practise } from "../core/seals.js";
import { loadOf } from "../combat/loadout.js";
import { MOVES } from "../data/jutsu.js";
import { onHeir, onYear } from "./registry.js";

onYear("practice", (c, L) => {
  if (c.age < 8 || c.watching || (c.health || 0) < 12) return; const up = [];
  loadOf(c).forEach((n) => { if (!(MOVES[n].seals > 0)) return; const s = practise(c, n, c.rank >= 2 ? 1.5 : 0.8); if (s >= 3) up.push([n, s]); });
  up.slice(0, 1).forEach(([n, s]) => P(L, s === 4 ? "You did " + n + " today without one seal, and did not notice until afterwards." : "Half the seals of " + n + " turn out not to matter. You can do it with one hand.", "g"));
  void STEPS;
});
onHeir("practice", (old, nc) => { nc.arts = {}; nc.sealGift = old.sealGift || null; });
