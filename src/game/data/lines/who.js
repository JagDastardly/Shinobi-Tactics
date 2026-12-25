/* The people and things a line can mention. Each gives back something for the text, or null when this life has no such thing */
import { lastOf, seen } from "../../core/facts.js";

const live = (p) => !!p && p.alive !== false && !p.dead; const any = (l) => (l.length ? l[Math.floor(Math.random() * l.length)] : null);
export const F = (p) => String((p && p.name) || p || "somebody").split(" ")[0];
export const he = (p) => (p && p.gender === "f" ? "she" : p && p.gender === "m" ? "he" : "they");
export const him = (p) => (p && p.gender === "f" ? "her" : p && p.gender === "m" ? "him" : "them");
export const his = (p) => (p && p.gender === "f" ? "her" : p && p.gender === "m" ? "his" : "their");
/* the verb after he, she or they */
export const v = (p, one, many) => (he(p) === "they" ? many : one);
export const mate = (min) => ({ c }) => { const m = any((c.team || []).filter((p) => live(p) && (p.rel || 0) >= (min || 0))); return m && { m: F(m) }; };
export const mates = ({ c }) => { const l = (c.team || []).filter(live); return l.length >= 2 && { m: F(l[0]), n: F(l[1]) }; };
export const wife = (min) => ({ c }) => (live(c.spouse) && (c.spouse.rel || 0) >= (min || 0) ? { s: F(c.spouse) } : null);
export const kid = (from, to) => ({ c }) => { const k = any((c.kids || []).filter((p) => live(p) && !p.relative && p.age >= from && p.age <= to)); return k && { k, n: F(k) }; };
export const kids = ({ c }) => { const l = (c.kids || []).filter((p) => live(p) && !p.relative && p.age >= 2 && p.age < 16); return l.length >= 2 && { a: F(l[0]), b: F(l[1]) }; };
export const teacher = ({ c }) => live(c.sensei) && !c.sensei.gone && { t: F(c.sensei) };
export const rival = ({ c }) => live(c.rival) && { r: F(c.rival) };
export const brother = ({ c }) => live(c.sibling) && { b: F(c.sibling), w: c.sibling.g === "f" || c.sibling.gender === "f" ? "sister" : "brother" };
export const parent = ({ c }) => { const p = c.parents || {}, m = live(p.m), f = live(p.f); return (m || f) && { p: m && f ? "your parents" : m ? "your mother" : "your father", one: !(m && f) }; };
export const student = ({ c }) => { const s = any((c.students || []).filter(live)); return s && { u: F(s) }; };
/* a job of the last three years: where it was, and who was with you if anybody was */
export const job = ({ c }) => { const j = any(seen(c, "job", 3)); return j && { pl: j.pl, w: j.who && j.who.length ? F(j.who[0]) : null }; };
export const jobWith = (f) => { const j = job(f); return j && j.w ? j : null; };
export const clan = ({ c }) => c.clan && c.clan !== "Civilian-born" && { l: c.clan };
export const noclan = ({ c }) => c.clan === "Civilian-born";
export const dog = ({ c }) => { const d = (c.keep || {}).k === "dog" && c.keep.dog; return d && !d.dead && { d: d.n }; };
export const neighbor = ({ c }) => { const f = any(((c.folk || {}).list || []).filter((p) => p.alive !== false && (p.bond || 0) >= 30)); return f && { f: f.name, job: f.role }; };
export const loss = (years) => ({ c }) => { const d = lastOf(c, "death", years || 5); return d && { d: d.who.startsWith("your ") ? d.who : F(d.who), how: d.how }; };
export const both = (...l) => (f) => { let o = {}; for (const n of l) { const g = n(f); if (!g) return null; o = { ...o, ...(g === true ? {} : g) }; } return o; };
export const age = (from, to) => ({ c }) => c.age >= from && c.age <= (to || 200);
export const rogue = ({ c }) => !!c.rogue; export const loyal = ({ c }) => !c.rogue;
