/* How far a technique goes and what it covers, worked out from what it is. A few are set by hand.
   { r: range, a: "one" | "burst" | "line" | "cone" | "ring", s: size, sight, on: "foe" | "friend" | "self" | "tile", dash } */
import { rolesOf } from "../data/skillRoles.js";
import { unseen } from "./sight.js";
import { DIRS, at, dirTo, sees, stand, TERRAIN, unitAt } from "./board.js";

export const THROW = { name: "Shuriken", kind: "tai", pow: 9, cost: 0, nature: null, seals: 0, roles: [], thrown: true };
export const AID = { name: "First Aid", kind: "heal", pow: 34, cost: 0, nature: null, seals: 0, aid: true };
const O = (r, a, s, x) => ({ r, a, s: s || 0, sight: true, on: "foe", ...(x || {}) });
const FIXED = {
  Strike: O(1, "one"), Shuriken: O(4, "one"), "First Aid": O(1, "one", 0, { on: "friend" }),
  "Lightning Style: Lightning Blade": O(4, "one", 0, { dash: true }), "Flying Thunder God": O(7, "one", 0, { dash: true, sight: false }), "Swift Style: Shadowless Flight": O(6, "one", 0, { dash: true }), "Dancing Leaf Shadow": O(3, "one", 0, { dash: true }), "Silent Killing": O(3, "one", 0, { dash: true }), "Hell Stab": O(3, "one", 0, { dash: true }),
  "Almighty Push": O(0, "ring", 2, { on: "self" }), "Eight Trigrams Palm Rotation": O(0, "ring", 1, { on: "self" }), "Leaf Whirlwind": O(0, "ring", 1, { on: "self" }), "Chibaku Tensei": O(5, "burst", 2), "Universal Pull": O(5, "one"), "Shadow Possession": O(5, "line", 5), "Shadow Possession Jutsu": O(5, "line", 5),
  "Fire Style: Fireball Jutsu": O(4, "burst", 1), "Fire Style: Dragon Flame Bomb": O(5, "line", 5), "Fire Style: Phoenix Flower": O(5, "one"), "Fire Style: Great Fire Annihilation": O(3, "cone", 3), "Wind Style: Great Breakthrough": O(3, "cone", 3), "Water Style: Water Dragon Bullet": O(5, "line", 5), "Rasenshuriken": O(6, "burst", 1), "Night Guy": O(9, "one", 0, { dash: true, sight: false }), Amaterasu: O(6, "one"),
  "Lightning Style: Kirin": O(7, "burst", 1, { sight: false }), "Front Lotus": O(1, "one"), "Reverse Lotus": O(3, "one", 0, { dash: true }), "Morning Peacock": O(3, "cone", 3), "Daytime Tiger": O(6, "burst", 2), "Evening Elephant": O(5, "line", 5), "Temple of Nirvana": O(4, "burst", 2), "Truth-Seeking Orbs": O(5, "burst", 1), "Tailed Beast Bomb": O(7, "burst", 2), Kamui: O(6, "one"), "Reaper Death Seal": O(2, "one"),
};
const TOUCH = /rasengan|palm|gentle|touch|scalpel|lotus|knee|elephant|fist|punch|arms|claw|grip|hold\b|heart/i;
const RING = /rotation|whirlwind|spin|cyclone|push|halo|rashomon|formation|mirrors|dome/i;
const LINE = /stream|bullet|dragon|beam|laser|blade of|spear|needle|torrent|ray|arrow|cannon|drill|snake|whip|chain|roots|shark/i;
const CONE = /breath|breakthrough|gale|flame\b|wave|mist|cloud|powder|smoke|tsunami|flood|storm|wild/i;
const BURST = /bomb|ball|explo|detonat|rain|meteor|swamp|prison|shuriken|tags|forest|ocean|field|crater|needles|barrage|destruction|annihilation|burial|coffin/i;
const memo = {};
export function aimOf(m, u) {
  const sen = u && u.spec === "med" && m.kind === "heal" ? 1 : 0;
  if (m.lv && m.aim && !m.thrown) return sen ? { ...m.aim, r: m.aim.r + sen } : m.aim; /* changed by whoever practiced it (core/practice.js) */
  if (m.fitted && m.aim) return sen ? { ...m.aim, r: m.aim.r + sen } : m.aim;
  const k = m.name + "|" + m.kind + "|" + (m.tier || 0) + (m.big ? "!" : ""); let a = memo[k];
  if (!a) {
    const t = m.tier || (m.big ? 5 : 3); const n = m.name;
    if (m.thrown) a = O(4, "one");
    else if (m.aim) a = m.aim; /* written down in data/techniques.js, or chosen by whoever invented it */
    else if (FIXED[n] && !["buff"].includes(m.kind)) a = FIXED[n];
    else if (m.kind === "buff") a = m.eff === "def" && /earth|mud|wall|wood|ice|rubber/i.test(n) ? { r: 3, a: "wall", s: 1, sight: false, on: "tile" } : { r: 0, a: "one", s: 0, sight: false, on: "self" };
    else if (m.kind === "heal") a = O(t >= 5 ? 0 : 2, "one", 0, { on: t >= 5 ? "self" : "friend" });
    else if (m.kind === "gen") a = O(5, t >= 5 && !m.big ? "burst" : "one", t >= 5 ? 1 : 0);
    else if (["tai", "ken", "wep"].includes(m.kind)) a = RING.test(n) ? O(0, "ring", 1, { on: "self" }) : m.kind === "wep" || /shuriken|kunai|senbon|toss|throw|fan\b/i.test(n) ? O(4, "one") : O(rolesOf(m).includes("first") ? 2 : 1, "one");
    else if (TOUCH.test(n)) a = O(1, "one");
    else if (RING.test(n)) a = O(0, "ring", t >= 5 ? 2 : 1, { on: "self" });
    else if (CONE.test(n)) a = O(3, "cone", 3);
    else if (BURST.test(n)) a = O(5, "burst", t >= 6 ? 2 : 1);
    else if (LINE.test(n)) a = O(5, "line", 5);
    else a = O(4, "one");
    memo[k] = a;
  }
  return sen ? { ...a, r: a.r + sen } : a;
}

/* may it be aimed at this tile from here? */
export function inRange(b, from, x, y, aim) {
  const t = at(b, x, y); if (!t || TERRAIN[t.k].hole) return false;
  const d = Math.abs(from.x - x) + Math.abs(from.y - y);
  if (aim.r === 0) return d === 0;
  if (aim.a === "one" && aim.on === "foe" && from.team) { const q = unitAt(b, x, y); if (q && unseen(b, from, q)) return false; }
  if (aim.on === "tile" && aim.r === 1) return d === 1;
  if (aim.a === "line" || aim.a === "cone") return d >= 1 && d <= aim.r && (from.x === x || from.y === y);
  if (aim.via) { const o = unitAt(b, x, y); if (o && b.units.some((q) => q.team === aim.via && !q.gone && !q.down && Math.abs(q.x - x) + Math.abs(q.y - y) <= 3 && Math.abs(q.x - from.x) + Math.abs(q.y - from.y) <= 3)) return true; }
  const up = aim.r > 1 ? Math.max(-1, Math.min(2, Math.floor((at(b, from.x, from.y).h - t.h) / 2))) : 0;
  if (d > aim.r + up || (d === 0 && aim.on === "foe")) return false;
  if (aim.r === 1 && Math.abs(at(b, from.x, from.y).h - t.h) > 3) return false;
  return !aim.sight || sees(b, from, { x, y });
}
/* every tile it covers when aimed there */
export function covers(b, from, x, y, aim) {
  const out = []; const add = (cx, cy) => { const t = at(b, cx, cy); if (t && !TERRAIN[t.k].hole) out.push([cx, cy]); };
  if (aim.a === "one") add(x, y);
  else if (aim.a === "burst" || aim.a === "ring") { const o = aim.a === "ring" ? from : { x, y }; for (let dy = -aim.s; dy <= aim.s; dy++) for (let dx = -aim.s; dx <= aim.s; dx++) if (Math.abs(dx) + Math.abs(dy) <= aim.s && !(aim.a === "ring" && !dx && !dy)) add(o.x + dx, o.y + dy); }
  else if (aim.a === "line" || aim.a === "cone") {
    const [dx, dy] = DIRS[dirTo(from, { x, y })];
    for (let i = 1; i <= aim.s; i++) { const cx = from.x + dx * i, cy = from.y + dy * i, t = at(b, cx, cy); if (!t || TERRAIN[t.k].hole) { if (aim.a === "line") continue; break; } const wall = TERRAIN[t.k].tall && t.h + TERRAIN[t.k].tall > at(b, from.x, from.y).h + 2; if (aim.a === "line") { add(cx, cy); if (wall) break; } else { const w = i === 1 ? 0 : 1; for (let j = -w; j <= w; j++) add(cx + (dy ? j : 0), cy + (dx ? j : 0)); if (wall) break; } }
  } else if (aim.a === "wall") { const d = dirTo(from, { x, y }); const [dx, dy] = d % 2 ? [0, 1] : [1, 0]; for (let L = aim.long || 1, j = -L; j <= L; j++) if (stand(at(b, x + dx * j, y + dy * j))) add(x + dx * j, y + dy * j); }
  return out;
}
export const shapeText = (aim) => (aim.on === "self" && aim.a === "one" ? "On yourself." : aim.a === "ring" ? "Everybody within " + aim.s + " of you." : aim.dash ? "Reaches " + aim.r + ", and takes you there." : aim.a === "wall" ? "Raises " + (aim.long ? "five" : "three") + " tiles up to " + aim.r + " away." : (aim.r === 1 ? "The next tile." : "Reaches " + aim.r + ".") + (aim.a === "burst" ? " Covers " + (aim.s === 1 ? "5" : "13") + " tiles." : aim.a === "line" ? " Everything in a straight line." : aim.a === "cone" ? " A cone in front of you." : ""));
