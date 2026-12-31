/* Who can see whom through what is in the air. A bank of mist, ash or smoke lies on a tile as t.a = { k, th, team, until, n, ... } (tactics/deeds.js).
   Whoever made it knows the way. Everybody else sees two tiles through it, and one if it is thick. A Byakugan sees everything, and so does a Sharingan with two tomoe until it is thick (combat/clearEyes.js). One tomoe sees one tile more, and somebody who goes by scent, insects or chakra finds people who are not far away */
import { at, dist } from "./board.js";
import { eyesOf, seesMist } from "../combat/clearEyes.js";
import { STEPS } from "../data/trees.js";

const step = (u, k) => !!(u.steps && u.steps.some((id) => STEPS[id] && STEPS[id].how === "always:" + k));
export { eyesOf } from "../combat/clearEyes.js";
export const finds = (u) => !!u.mist || step(u, "track") || step(u, "seeall") || /Inuzuka|Aburame/.test(u.name || "") || (u.fx && u.fx.acc > 0) || (u.kit || []).some((m) => /Scent|Tracking|Mind's Eye/.test(m.name));
const thick = (t, u) => (t && t.a && !t.a.clear && t.a.team !== u.team ? (t.a.th >= 3 ? 3 : t.a.th || 1) : 0);
/* how far u sees toward q: a number of tiles, or 99 */
export function farSight(b, u, q) {
  if (!b.air) return 99; const n = Math.max(Math.abs(q.x - u.x), Math.abs(q.y - u.y)); let th = 0; for (let i = 0; i <= n; i++) { const f = n ? i / n : 0; th = Math.max(th, thick(at(b, Math.round(u.x + (q.x - u.x) * f), Math.round(u.y + (q.y - u.y) * f)), u)); } if (!th) return 99;
  const e = eyesOf(u); if (seesMist(u, th)) return 99; let l = th > 1 ? 1 : 2; if (th < 3 && e === "sharingan") l += 1; if (finds(u)) l = Math.max(l, 4); return l;
}
/* true if u has no idea where q is. Somebody who has just attacked is found, until their next turn */
export const unseen = (b, u, q) => { if (!q || !u || u.team === q.team) return false; if (q.fast > q.turns && !(u.kit || []).some((m) => /Byakugan/.test(m.name))) return true; if (u.blindfold > u.turns && dist(u, q) > 1) return true; if (!b.air || (q.found && q.found.t === q.turns && q.found.x === q.x && q.found.y === q.y)) return false; if (b.active === q.id && q.hid && q.hid.t === q.turns && q.hid.l.includes(u.id) && at(b, q.x, q.y).a && at(b, q.x, q.y).a.team === q.team) return true; return dist(u, q) > farSight(b, u, q); };
/* who does not know where q is when the turn of q begins, or when the mist comes up. Those do not see the blade either, until q has struck */
export const hide = (b, q) => { q.hid = b.air ? { t: q.turns, l: b.units.filter((u) => u.team !== q.team && !u.gone && unseen(b, u, q)).map((u) => u.id) } : null; };
