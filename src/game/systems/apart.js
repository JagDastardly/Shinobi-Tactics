/* Two people in one life who were given the same name before everybody had a number (core/ids.js). The one who is closer to you keeps it, the other one gets a name of
   their own that reads the same. Two notes about one person are left alone: only somebody who was born in another year, or is a man and not a woman, is somebody else */
import { number, own, stay } from "../core/ids.js";
const born = (c, p) => (typeof p.b === "number" ? p.b : typeof p.by === "number" ? p.by : typeof p.age === "number" && p.alive !== false && !p.dead ? c.year - p.age : null), sex = (p) => (/^[mf]$/.test(p.g || "") ? p.g : /^[mf]$/.test(p.gender || "") ? p.gender : null);
const other = (c, a, b) => { const x = born(c, a), y = born(c, b), g = sex(a), h = sex(b); return (x !== null && y !== null && Math.abs(x - y) > 3) || (!!g && !!h && g !== h); };
/* the closest first, and then everybody else who is written down anywhere */
const near = (c) => [c.spouse, c.sibling, c.sensei, c.rival, c.crush].concat(c.sibs || [], c.kids || [], c.team || [], Object.values((c.web || {}).p || {}), (c.peers || {}).p || [], c.students || [], c.formerStudents || [], c.wards || [], (c.folk || {}).list || [], Object.values(c.clanMembers || {}).flat(), (c.myClan || {}).members || [], c.kinW || [], c.foes || []);
const OLD = new Set(["ag", "chron", "news", "log", "look", "lineage", "ids", "dilemmaCtx", "war"]);
export function everyoneIn(c) {
  const out = [], seen = new Set(), add = (o) => { if (o && typeof o === "object" && !seen.has(o) && typeof o.name === "string" && o.name.includes(" ")) { seen.add(o); out.push(o); } }, went = new Set();
  near(c).forEach(add); const go = (o, d) => { if (!o || typeof o !== "object" || d > 6 || went.has(o)) return; went.add(o); if (!Array.isArray(o)) add(o); Object.entries(o).forEach(([k, v]) => { if (v && typeof v === "object" && !OLD.has(k)) go(v, d + 1); }); }; go(c, 0); return out;
}
export function apart(c) {
  const first = new Map(), all = everyoneIn(c); let n = 0;
  all.forEach((p) => {
    if (p.id || p.canon) return; const q = first.get(p.name); if (!q) { first.set(p.name, p); return; } if (!other(c, q, p)) return;
    const was = p.name; number(was); p.name = stay(own(was)); n += 1; first.set(p.name, p);
    /* whoever is married to them, and the note about them on the board */
    if (typeof p.wed === "string") all.forEach((x) => { if (x.name === p.wed && x.wed === was) x.wed = p.name; }); if ((c.wantedL || []).includes(p)) (c.bounties || []).forEach((x) => { if (x && x.name === was) x.name = p.name; });
  });
  return n;
}
