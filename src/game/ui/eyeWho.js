/* Who it was about when an eye opened (powers/eyes.js). They may not be in the life anymore when somebody looks at it again, so their face is written down with it.
     eyeWho(c, who)   { tie, look, then } or null. who: a name, or "your mother". then: how old the two of you are in the memories, as in ui/shotOf.js, bondOf */
import { provide } from "../systems/registry.js";
import { everyPeer } from "../systems/peers.js";
import { tieOf } from "../systems/spike.js";
import { faceFor } from "./figures.js";
import { bondOf } from "./shotOf.js";

const FAMILY = { mother: (c) => (c.parents || {}).m, father: (c) => (c.parents || {}).f, brother: (c) => [c.sibling].concat(c.sibs || []).find((q) => q && (q.gender || q.g) === "m"), sister: (c) => [c.sibling].concat(c.sibs || []).find((q) => q && (q.gender || q.g) === "f"), husband: (c) => c.spouse, wife: (c) => c.spouse };
const everybody = (c) => [c.spouse, c.sibling, (c.parents || {}).m, (c.parents || {}).f, c.sensei].concat(c.sibs || [], c.kids || [], c.team || [], c.gone || [], c.students || [], c.formerStudents || [], c.elders || [], everyPeer(c)).filter((p) => p && p.name);
export function eyeWho(c, who) {
  if (!who) return null; const name = String(who).trim(), f = FAMILY[(name.toLowerCase().match(/^your (\w+)/) || [])[1]], l = everybody(c), p = (f && f(c)) || l.find((q) => q.name === name) || l.find((q) => name.includes(q.name) || (name.length > 2 && q.name.split(" ")[0] === name.split(" ")[0])); if (!p) return null;
  try { const love = c.spouse && c.spouse.name === p.name, parent = Object.values(c.parents || {}).includes(p) || (c.kids || []).includes(p), tie = love ? "love" : parent ? "kin" : tieOf(c, p), look = faceFor(c, { ...p, alive: true }), b = bondOf(c, p, tie, "then"); return { tie: ["stranger", "hunter", "home"].includes(tie) ? "friend" : tie, look: { ...look, eyeKind: null, stance: null }, then: (b && b.then) || null }; } catch (e) { return null; }
}
provide("eyeWho", eyeWho);
