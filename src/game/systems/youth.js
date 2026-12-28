/* Hardly anybody is stronger than their age allows, whoever made them and however long ago (core/grown.js, mostAt). Everything that makes
   a person already keeps to it; this looks at everybody once a year, and once when a save is opened, for whatever does not.
     settleAges(c)   goes through the whole life and lowers whoever is too strong for their age. Returns how many there were
     aside(c, log)   the same for you, in a save from before 19.1. What is over is not lost: it comes back as you grow */
import { onYear, provide } from "./registry.js";
import { aheadOf, lateBy, mostAt } from "../core/grown.js";
import { P, power } from "../core/helpers.js";
import { chron } from "../world/chronicle.js";
import { newsItem } from "../data/shinobi.js";
import { momentOf } from "../world/consequences.js";
import { KEYS, youth } from "../core/growth.js";

/* long lists with nobody in them */
const SKIP = new Set(["chron", "news", "stats", "look", "looks", "yr", "bt", "world", "lives", "paper", "eye"]);
export function settleAges(c) {
  let n = 0; const seen = new Set();
  const walk = (o, deep) => {
    if (!o || typeof o !== "object" || deep > 6 || seen.has(o)) return; seen.add(o);
    if (Array.isArray(o)) { if (o.length && typeof o[0] !== "object") return; o.forEach((x) => walk(x, deep + 1)); return; }
    if (o !== c && typeof o.age === "number" && o.age < 21) { const most = mostAt(o.age, aheadOf(o)); ["pw", "lvl"].forEach((k) => { if (typeof o[k] === "number" && o[k] > most) { o[k] = most; n += 1; } }); }
    Object.keys(o).forEach((k) => { if (o === c && SKIP.has(k)) return; walk(o[k], deep + 1); });
  };
  walk(c, 0); return n;
}
export function aside(c, log) {
  if (!c.stats || c.alive === false || c.age >= 20) return false; const most = youth(c), over = KEYS.filter((k) => c.stats[k] > Math.max(most, 44)); if (!over.length) return false;
  c.becomes = { to: { ...((c.becomes || {}).to || {}) }, by: 0 }; over.forEach((k) => { c.becomes.to[k] = c.stats[k]; c.stats[k] = Math.max(most, 44); });
  if (Array.isArray(log)) log.push({ txt: "Since 19.1 how strong somebody can be depends on their age, and you were stronger than that. What you had above it is kept for you, and comes back as you get older.", k: "n", age: c.age });
  return true;
}
/* An S before seventeen. Most players will never see one, so everybody hears about it: once for each person */
const YOUNG = 17, S = 75;
function heard(c, L, p, age, yours) {
  if (p.early || age >= YOUNG) return; p.early = age; const who = yours === "you" ? c.name : p.name, txt = who + " is an S-rank shinobi at the age of " + age + ". Most people never become one at all.";
  chron(c, { cat: "people", big: true, line: c.name, txt }); newsItem(c, txt, "THE VILLAGES", true); P(L, yours === "you" ? "You are an S-rank shinobi at the age of " + age + ". People from other villages have started asking about you." : p.name + " is " + age + " and already an S-rank shinobi. You have never seen anybody that good at that age.", "e");
  if (!c.moment) momentOf(c, who, "An S-rank shinobi at the age of " + age + ".");
}
export const youngOnes = (c) => (c.kids || []).filter((k) => !k.dead && k.alive !== false).concat((c.students || []).filter((x) => x.alive !== false), (c.rule || {}).apprentice || []);
onYear("strength by age", (c, L) => {
  const late = lateBy(c.year); if (late) youngOnes(c).forEach((p) => { p.late = late; }); settleAges(c); if (c.watching || c.alive === false) return;
  if (c.age < YOUNG && power(c) >= S) heard(c, L, c, c.age, "you"); youngOnes(c).forEach((p) => { if (typeof p.age === "number" && (p.pw || 0) >= S) heard(c, L, p, p.age); });
});
provide("ages", (c, log) => { settleAges(c); aside(c, log); });
