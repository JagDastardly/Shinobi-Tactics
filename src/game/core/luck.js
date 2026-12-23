/* Luck. It is Destiny at work on small things: a hidden number, rolled once at birth, that leans on chances and never
   decides them. Nobody is told until the end.

     lucky(c, p)      something good for you, p times in a hundred
     unlucky(c, p)    something bad for you
     luckyPick(...)   one of a list, with the kind things a little nearer the top for some people than for others

   Two rules. A percentage the player has been shown is rolled exactly as shown: use roll() for those. And this is for
   things that happen to YOU: the world's own dice are not yours to lean on.
   At its strongest an even chance becomes 60, and one in twenty becomes one in fourteen. An ordinary life is unchanged. */
import { roll } from "./helpers.js";
import { destinyOf } from "./growth.js";

export const LEAN = 0.4;
/* -1 to 1. 0 for somebody with the middle number, or none */
export const luckOf = (c) => (c && c.destiny ? Math.max(-1, Math.min(1, (destinyOf(c) - 50.5) / 49.5)) : 0);
export const bend = (p, l) => { if (p <= 0 || p >= 100 || !l) return p; const o = (p / (100 - p)) * Math.exp(LEAN * l); return (100 * o) / (1 + o); };
/* what luck changed, for the last page of a life: one throw against both chances */
const thrown = (c, p, q, good) => { const x = Math.random() * 100, plain = x < p, now = x < q; if (plain !== now) { const F = c.fate || (c.fate = { for: 0, against: 0 }); if (now === good) F.for += 1; else F.against += 1; } return now; };
export const lucky = (c, p) => { const l = luckOf(c); return l ? thrown(c, p, bend(p, l), true) : roll(p); };
export const unlucky = (c, p) => { const l = luckOf(c); return l ? thrown(c, p, bend(p, -l), false) : roll(p); };
/* mood(x): 1 for something good, -1 for something bad, 0 for neither */
export function luckyPick(c, list, mood) { const l = luckOf(c), w = list.map((x) => 1 + 0.45 * l * (mood(x) || 0)); let r = Math.random() * w.reduce((a, x) => a + x, 0); for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i]; } return list[list.length - 1]; }
/* an amount found or lost, from a to b: luck moves the middle of it */
export const luckyRange = (c, a, b) => Math.round(a + (b - a) * Math.pow(Math.random(), Math.exp(-0.5 * luckOf(c))));
