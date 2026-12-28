/* The people a clan's decision can be about, as choices on a button */
import { circle } from "../party.js";
import { trustOf } from "../cell.js";
import { relState } from "../../life/starts.js";
import { firstName } from "../../core/text.js";
export const F = (n) => firstName(n || "");
/* everybody you know well enough, closest first. more: true adds the people of your street */
export function folks(c, o) {
  const O = o || {}; const l = circle(c).filter((m) => !(O.not || []).includes(m.p.name) && (!O.adults || (m.p.age === undefined || m.p.age >= 14))).map((m) => ({ k: m.p.name, n: m.p.name, d: m.who + ". " + relState(trustOf(m.p)).n, p: m.p, rel: trustOf(m.p) }));
  if (O.more) ((c.folk || {}).list || []).filter((q) => q.alive !== false && q.met !== false).slice(0, 5).forEach((q) => { if (!l.some((x) => x.k === q.name)) l.push({ k: q.name, n: q.name, d: "Lives in your street", p: q, rel: q.bond || 0, folk: 1 }); });
  return l.sort((a, b) => b.rel - a.rel);
}
export const personBy = (c, n) => { const x = folks(c, { more: true }).find((q) => q.k === n); return x ? x.p : null; };
export const heOf = (p) => ((p.gender || p.g) === "f" ? "she" : (p.gender || p.g) ? "he" : "they"), hisOf = (p) => ((p.gender || p.g) === "f" ? "her" : (p.gender || p.g) ? "his" : "their"), himOf = (p) => ((p.gender || p.g) === "f" ? "her" : (p.gender || p.g) ? "him" : "them");
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
