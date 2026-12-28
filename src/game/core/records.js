/* Where the people of a life are kept. The same person can stand in several lists, for example a teammate who is also somebody of your clan.
     recordsOf(c, n)   every record of somebody by name, as it is stored and can be changed
     hasDied(c, n)     one of these records says that they are dead
     absent(c, n)      why somebody is not there: "dead", "rogue", "caught" (by another village), "held" (in prison), "away", or null
     notHere(c, n)     the same as yes or no, from where you are
     logsOf(c, n)      what has happened to them, from all of these, in the order of the years */
import { rosterOf } from "./clanfolk.js";

export function recordsOf(c, n) {
  if (!c || !n) return []; const out = [], put = (p) => { if (p && p.name === n && !out.includes(p)) out.push(p); }, all = (l) => (Array.isArray(l) ? l : []).forEach(put), P = c.parents || {};
  put(P.m); put(P.f); put(c.sibling); all(c.sibs); put(c.spouse); put(c.crush); put(c.mate0); all(c.kids); put(c.sensei); all(c.team); put(c.rival); all((c.peers || {}).p); ((c.peers || {}).sq || []).forEach((s) => put(s.sensei)); all(c.formerStudents); all(c.students); all(c.gone); all(c.foes); all(c.strays); all(c.wards);
  if (c.child) { put(c.child.friend); put(c.child.foe); } all((c.folk || {}).list); all((c.cmd || {}).team); all(rosterOf(c)); all(c.kinW); put(((c.web || {}).p || {})[n]); return out;
}
export function logsOf(c, n) { const seen = new Set(), l = []; recordsOf(c, n).forEach((p) => (Array.isArray(p.log) ? p.log : []).forEach((x) => { if (!x || typeof x.t !== "string") return; const k = x.y + x.t; if (!seen.has(k)) { seen.add(k); l.push(x); } })); return l.sort((a, b) => a.y - b.y); }
export const hasDied = (c, n) => recordsOf(c, n).some((p) => p.alive === false || !!p.dead);
export function absent(c, n) {
  const l = recordsOf(c, n), is = (f) => l.some(f); return is((p) => p.alive === false || !!p.dead) ? "dead" : is((p) => !!p.rogue || p.st === "rogue") ? "rogue" : is((p) => !!p.caught && typeof p.caught === "object") ? "caught" : is((p) => p.st === "held") ? "held" : is((p) => ["away", "lost"].includes(p.st)) ? "away" : null;
}
/* not here to meet you. Whoever has left the village meets others who have left it as well */
export const notHere = (c, n) => { const a = absent(c, n); return !!a && !(a === "rogue" && c.rogue); };
