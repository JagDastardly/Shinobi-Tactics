/* The Byakugan grows too. Three steps, earned with Control and age: c.eye.lv 1 to 3 */
import { cut } from "./cuts.js";
import { P, cl, learn } from "../core/helpers.js";
import { lucky } from "../core/luck.js";
import { MOVES } from "../data/jutsu.js";
import { chron } from "../world/chronicle.js";
import { GEAR_BONUS, onYear } from "./registry.js";

export const BYAKUGAN = [
  { n: "First step", d: "You see chakra, and nearly all the way around you.", s: "Reads enemies well" },
  { n: "Second step", d: "You see the points where chakra leaves the body, and can hit them.", s: "Reads enemies better, +2 dodge", con: 55, age: 13, j: "Eight Trigrams Sixty-Four Palms" },
  { n: "Third step", d: "You see for miles, and through almost anything.", s: "Reads enemies best, +4 dodge", con: 75, age: 18, j: "Eight Trigrams Vacuum Palm" },
];
const has = (c) => !!c.eye && c.eye.t === "Byakugan" && !c.eye.tenseigan; export const stepOf = (c) => Math.max(1, Math.min(3, (c.eye || {}).lv || 1));
onYear("the Byakugan", (c, L) => {
  if (!has(c) || c.alive === false || c.watching) return; const n = stepOf(c), N = BYAKUGAN[n]; if (!N || (c.eye.graft && !c.eye.graft.born) || c.age < N.age || c.stats.con < N.con || !lucky(c, 40)) return; c.eye.lv = n + 1; c.stats.con = cl(c.stats.con + 3);
  P(L, "Your Byakugan reached its " + N.n.toLowerCase() + ". " + N.d, "e"); if (MOVES[N.j]) learn(c, L, N.j); chron(c, { txt: c.name + "'s Byakugan reached its " + N.n.toLowerCase() + ".", cat: "legend", line: c.name });
  cut(c, { k: "byakugan" + n, head: "BYAKUGAN", t: N.n, frames: [{ txt: "You have trained until you could not stand anymore, and then you open your eyes once more. " + N.d, pic: "land train|dawn||me 500 resolved|shot eye by " + (n === 1 ? "mastery" : "edge"), k: "g" }] });
});
GEAR_BONUS.push((c, k) => { if (!has(c)) return 0; const n = stepOf(c) - 1; return k === "read" ? n * 5 : k === "eva" ? n * 2 : 0; });
