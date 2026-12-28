/* Hand seals over the years: a technique you carry is a technique you practice */
import { P } from "../core/helpers.js";
import { practice, stepLine } from "../core/seals.js";
import { loadOf } from "../combat/loadout.js";
import { MOVES } from "../data/jutsu.js";
import { onHeir, onYear } from "./registry.js";

onYear("practice", (c, L) => {
  if (c.age < 8 || c.watching || (c.health || 0) < 12) return; const up = [];
  loadOf(c).forEach((n) => { if (!(MOVES[n].seals > 0)) return; const s = practice(c, n, c.rank >= 2 ? 1.5 : 0.8); if (s >= 3) up.push([n, s]); });
  up.slice(0, 1).forEach(([n, s]) => P(L, stepLine(n, s), "g"));
});
onHeir("practice", (old, nc) => { nc.arts = {}; nc.sealGift = old.sealGift || null; });
