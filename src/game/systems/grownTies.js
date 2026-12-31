/* A few couples in lives that began in 23.0 had married before they were eighteen, or one of the two was not grown up yet. When such a life is opened again, that is put right (core/migrate.js, step 15):
     a wedding moves to the year in which the younger one was twenty. If that year has not come yet, the two are friends
     anything else between somebody who is grown up and somebody who is not has only ever been a friendship
   Nobody is told about it, because nothing in the life depends on it */
import { everybody } from "./people.js";
import { provide } from "./registry.js";

const born = (c, A, n) => { if (n === c.name) return c.birthYear; const x = A[n], p = ((c.web || {}).p || {})[n] || (x || {}).p; if (p && typeof p.b === "number") return p.b; if (p && typeof p.by === "number") return p.by; return x && typeof x.age === "number" ? c.year - x.age : p && typeof p.age === "number" ? c.year - p.age : null; };
export function grownTies(c) {
  const A = everybody(c); let n = 0; const friends = (t) => { t.k = "friend"; t.why = "They have known each other since " + t.y; };
  ((c.web || {}).t || []).forEach((t) => { if (!["wed", "love", "ex", "crush"].includes(t.k)) return; const p = born(c, A, t.a), q = born(c, A, t.b); if (p === null || q === null) return; const lo = t.y - Math.max(p, q), hi = t.y - Math.min(p, q); if (t.k === "wed" ? lo >= 18 : hi >= 18 ? lo >= 18 : hi - lo <= 2) return; n += 1; const y = Math.max(p, q) + 20; if (t.k === "wed" && y <= c.year) t.y = y; else friends(t); });
  const W = (c.web || {}).p || {}, all = new Set(Object.values(A).map((x) => x.p).concat(Object.values(W)).filter((p) => p && p.name)), of = (name) => [...all].filter((p) => p.name === name);
  all.forEach((p) => { const w = p.wed; if (typeof w !== "string" || !w) return; const a = born(c, A, p.name), b = w === c.name || A[w] || W[w] ? born(c, A, w) : null; if (a === null || (c.year - a >= 18 && (b === null || c.year - b >= 18))) return; n += 1; p.wed = null; of(w).forEach((q) => { if (q.wed === p.name) q.wed = null; }); });
  return n;
}
provide("grownTies", (c) => grownTies(c));
