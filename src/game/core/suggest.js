/* Three suggestions for the main page. It says what could be done, why, what it costs and where it is.
     sug = { wish, seen: { id: how many years it was shown and not done }, done: { id: how often the player has done it } }, kept in c.sug
   It only needs the facts about a life (systems/suggestFacts.js), so pictures and tests can use it without a game */
import { STEPS, WISHES } from "../data/wishes.js";
import { hasTime } from "./time.js";

const costOf = (S, F) => (typeof S.cost === "function" ? S.cost(F) : S.cost), left = (t) => t.duty + t.own + t.people + t.any, pays = (t, k) => !k || hasTime({ time: t, actions: left(t) }, k === "any" ? "duty" : k);
/* how much of a year is left decides how many there are. While there is time left, only one of them is something that takes none. They never need more time than there is, and never show the same place three times */
export function suggest(F, sug, n) {
  const g = sug || {}, wish = WISHES[g.wish] ? g.wish : "any", t = { ...F.time }, out = [], ORDER = { duty: ["duty", "any", "own", "people"], own: ["own", "any"], people: ["people", "any", "own", "duty"], any: ["any", "duty", "own", "people"] };
  const list = Object.entries(STEPS).filter(([, S]) => S.can(F)).map(([id, S]) => ({ id, S, cost: costOf(S, F) || null, p: S.w(F) + (wish === "any" ? 0 : (S.for[wish] || 0) * 1.4) - Math.min(4, ((g.seen || {})[id] || 0) * 1.5) })).sort((a, b) => b.p - a.p || (a.id < b.id ? -1 : 1));
  for (const x of list) { if (out.length >= (n || 3)) break; if (!pays(t, x.cost)) continue; if (!x.cost && out.some((y) => !y.cost) && list.some((y) => y.cost && !out.some((z) => z.id === y.id) && pays(t, y.cost))) continue; const tab = x.S.way[1] && x.S.way[1][0]; if (out.filter((y) => y.tab === tab).length >= 2 || (wish === "any" && x.cost && out.some((y) => y.cost === x.cost))) continue; if (x.cost) { const k = ORDER[x.cost].find((q) => t[q] > 0); t[k] -= 1; } out.push({ id: x.id, t: x.S.t(F), why: x.S.why(F), cost: x.cost, way: x.S.way.map(([n, q]) => [n, typeof q === "function" ? q(F) : q]), tab, helps: wish !== "any" && !!x.S.for[wish], knows: ((g.done || {})[x.id] || 0) >= 2 }); }
  return out;
}
/* what is on the main page right now, so that the end of the year can remember what was left alone */
let shown = []; export const nowShown = (l) => { shown = l; }; export const lastShown = () => shown;
/* once somebody has found the way twice, the button takes them there at once. Until then it shows the way */
export function wasDone(sug, id) { const g = sug || {}; return { ...g, done: { ...(g.done || {}), [id]: ((g.done || {})[id] || 0) + 1 }, seen: { ...(g.seen || {}), [id]: 0 } }; }
export function yearOver(sug, shown) { const g = sug || {}, seen = { ...(g.seen || {}) }; Object.keys(seen).forEach((k) => { if (!shown.includes(k)) seen[k] = Math.max(0, seen[k] - 1); }); shown.forEach((k) => { seen[k] = (seen[k] || 0) + 1; }); return { ...g, seen }; }
