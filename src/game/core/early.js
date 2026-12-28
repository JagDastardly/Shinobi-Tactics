/* How early somebody can begin in earnest. Most people start at twelve, or when they become a Genin. Talent, Destiny and a family that supports them bring that
   forward, to six at the earliest, as it happens again and again in the story.
     earlyOf(c)        { n: 0 to 7, why: ["reason"] }
     ageFor(c, grade)  the age from which somebody without the rank can learn steps of that grade (systems/trees.js) */
import { levelOf as roomOf, strLevel } from "../data/house.js";
import { destinyOf } from "./growth.js";
import { ask } from "../systems/registry.js";

const has = (c, id) => (c.traits || []).some((t) => (t.id || t) === id);
export function earlyOf(c) {
  const why = [], add = (n, t) => why.push([n, t]), d = destinyOf(c); if (has(c, "prodigy")) add(3, "you are a talent that is seen once in a generation"); else if (has(c, "genius")) add(2, "you are a genius");
  else if (c.later && c.age >= 5) add(2, "you learn faster than anybody had expected");
  if (d >= 90) add(2, "you learn much faster than other children"); else if (d >= 75) add(1, "you learn faster than other children"); if (c.house && ["dojo", "library", "pond"].some((r) => !(c.house.hurt || {})[r] && roomOf(c, r) >= 2)) add(1, "your family has a good place to train");
  if (strLevel(c, "arts") >= 4) add(1, "your family is good at teaching"); if ((c.taughtSteps || []).length >= 6) add(1, "a parent has shown you a lot"); if (((ask("villageFx", c) || {}).all || 0) >= 6) add(1, "the schools of your village are good");
  return { n: Math.min(7, why.reduce((a, [n]) => a + n, 0)), why: why.map(([, t]) => t) };
}
const FROM = { D: [12, 1.2, 6], C: [25, 2.4, 9], B: [35, 3.2, 13] };
export const ageFor = (c, g) => { const [most, by, least] = FROM[g] || FROM.B, n = earlyOf(c).n; return Math.max(least, Math.round(most - n * by)); };
