/* Who is on your side and who is against you, each with the reason. Everything here is read from what has happened: what people remember (world/memory.js), what they owe you (systems/owed.js), who wants to see you fall (systems/bitter.js).
     sides(c, A)   { good: [{ n, x, as, why, y, owes }], bad: [{ n, x, as, why, y, does, tone }] }, the strongest first. A: everybody(c)
     countOf(c, A) one sentence about it */
import { grudgesOf, memoryOf } from "../world/memory.js";
import { trustOf } from "../world/minds.js";
import { relOf } from "../world/chronicle.js";
import { bitterOf } from "./bitter.js";
import { owing } from "./owed.js";

const HOME = /^Your (father|mother|husband|wife|brother|sister|son|daughter|sensei|teammate|student|oldest friend)/i, low = (t) => t.charAt(0).toLowerCase() + t.slice(1), end = (t) => String(t || "").replace(/[.]$/, "");
/* what they remember is written the way they would say it: "You carried me home". Said about you, it stays the same */
const best = (c, n, good) => memoryOf(c, n).filter((m) => (good ? m.w > 0 : m.w < 0)).sort((a, b) => Math.abs(b.w) - Math.abs(a.w) || b.y - a.y)[0] || null;
const byWhom = (c, m) => (m && m.by && m.by !== c.name ? "Your " + (relOf(c, m.by) || "family") + " did it" : null);
export function sides(c, A) {
  const good = [], bad = [], seen = new Set(), debts = new Map(owing(c).map((d) => [d.n, d])), foes = bitterOf(c), G = grudgesOf(c).filter((g) => !g.settled);
  foes.concat(G.map((g) => ({ name: g.name, g })) ).forEach((p) => {
    const n = p.name, x = A[n]; if (seen.has(n) || !x || !x.alive || ["held"].includes(x.st)) return; const rv = p.rv, g = G.find((q) => q.name === n), near = trustOf(c, n).v; if (rv && rv.k === "rival" && near >= 45) return; if (!rv && near >= 58) return; seen.add(n); const m = best(c, n, false);
    bad.push({ n, x, as: x.as[0] || "", why: end(rv && rv.why ? rv.why : m ? m.t : g ? g.reason : ""), said: !(rv && rv.why), by: rv && rv.why ? null : byWhom(c, m), y: rv ? rv.y : m ? m.y : null, w: rv && rv.k === "nemesis" ? 100 + rv.heat : rv ? 60 + rv.heat / 2 : g ? g.lvl * 6 : 10,
      does: rv && rv.k === "nemesis" ? (rv.heat >= 70 ? "Is looking for you" : rv.heat >= 45 ? "Waits for a chance" : "Has not forgotten it") : rv ? "Wants to beat you, and is angry" : g && g.lvl >= 7 ? "Would do something about it" : "Will not help you" });
  });
  Object.values(A).forEach((x) => {
    if (seen.has(x.n) || !x.alive || x.n === c.name) return; const p = x.p || {}, r = typeof p.rel === "number" ? p.rel : typeof p.bond === "number" ? p.bond : null, d = debts.get(x.n), m = best(c, x.n, true), v = r !== null ? r : m ? trustOf(c, x.n).v : 0; if (!d && v < 62) return; if (!m && !d && !HOME.test(x.as[0] || "")) return; seen.add(x.n);
    good.push({ n: x.n, x, as: x.as[0] || "", why: m ? end(m.t) : "", said: !!m, by: byWhom(c, m), y: m ? m.y : null, owes: d ? d.y : null, w: v + (d ? 24 : 0) + (m ? Math.min(20, m.w * 2) : 0) });
  });
  good.sort((a, b) => b.w - a.w); bad.sort((a, b) => b.w - a.w); return { good, bad };
}
const num = (n) => ["Nobody", "One person", "Two people", "Three people", "Four people", "Five people", "Six people", "Seven people", "Eight people", "Nine people", "Ten people"][n] || n + " people";
export const countOf = (S) => (S.good.length ? num(S.good.length) + (S.good.length === 1 ? " is" : " are") + " on your side" : "Nobody would stand up for you yet") + ", and " + (S.bad.length ? low(num(S.bad.length)) + (S.bad.length === 1 ? " is" : " are") + " against you" : "nobody is against you") + ".";
