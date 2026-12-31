/* Puts the moments of data/milestones.js on the screen: asked after everything that is done in a life (src/ShinobiLife.jsx, commit), and it looks for what has changed */
import { MILESTONES } from "../data/milestones.js";
import { wildOf } from "../data/wilds.js";
import { VILLAGES } from "../data/villages.js";
import { base, exists, likeOf } from "../core/where.js";
import { isEarly } from "../core/oldwords.js";
import { firstName } from "../core/text.js";
import { vName2 } from "../world/incidents.js";
import { cut, place } from "./cuts.js";
import { onYear, provide } from "./registry.js";

const lives = (p) => p && p.name && p.alive !== false && !p.dead && !p.rogue && !["held", "gone", "rogue"].includes(p.st), rel = (p) => (p.rel !== undefined ? p.rel : p.bond !== undefined ? p.bond : 55), landN = (v) => { const l = (VILLAGES.find((q) => q.id === v) || {}).land; return l ? "the " + l.replace(/^the /, "") : "the country"; };
/* whoever would be there. The picture knows them by a short word (docs/SCENES.md) */
export function around(was, c) {
  const P = c.parents || {}, one = (p, id, plus) => (lives(p) ? { n: firstName(p.name), full: p.name, id, rel: rel(p) + (plus || 0) } : null), mates = ((c.team && c.team.length ? c.team : was.team) || []).filter(lives).sort((a, b) => rel(b) - rel(a)), x = { love: one(c.spouse, "love", 25), pal: one(mates[0], "pal"), sensei: one(c.sensei || was.sensei, "teach"), par: one(P.m, "par", 10) || one(P.f, "par", 10), sib: one(c.sibling, "sibl", 5) };
  if (x.par) x.par.n = lives(P.m) ? "your mother" : "your father"; const l = [x.love, x.pal, x.sensei, x.par, c.age >= 12 ? x.sib : null].filter((q) => q && q.rel >= 40).sort((a, b) => b.rel - a.rel); x.near = l[0] || null; if (x.near && x.near === x.par) x.near = { ...x.par }; return x;
}
const cap = (t) => t.replace(/(^|[.!?”] |[.!?] “|^“)(your (?:mother|father))\b/g, (m, a, b) => a + b.charAt(0).toUpperCase() + b.slice(1));
export function milestones(was, c) {
  if (!was || !c || c.watching || c.alive === false || was.name !== c.name || was.birthYear !== c.birthYear || c.canonId || c.madara || was.year > c.year) return null; const done = c.miles || {}; let hit = null;
  for (const m of MILESTONES) { let ok = false; try { ok = m.when(was, c); } catch (e) { ok = false; } if (!ok) continue; if (m.once && done[m.k]) continue; hit = hit || m; if (m.once && m !== hit) (c.miles = c.miles || {})[m.k] = c.year; }
  if (!hit) return null; const big = ["left", "back", "moved", "war", "peace", "kid"].includes(hit.k); if (!big && c.mileY === c.year && (c.mileN || 0) >= 2) return null;
  const home = hit.k === "left" ? was.village : c.village, b = base(c), x = { ...around(was, c), home: exists(c, home) ? home : b, V: c.founded ? c.founded.name : exists(c, home) ? vName2(home) : "your village", land0: landN(home), base: b, land: landN(b), W: wildOf(likeOf(c, b)), old: was.village, oldV: exists(c, was.village) ? vName2(was.village) : null, plate: !!(c.cut || c.cutAsk), early: isEarly(c) };
  const frames = hit.frames(c, x).filter(Boolean).map((f) => { const at = f.at || (f.home ? c.village : b); return { txt: cap(f.txt), pic: place(f.pic, at), next: f.next || undefined, k: f.k, /* for a headband without a scratch (modals/cuts.jsx) */ whole: f.whole ? { txt: cap(f.whole.txt), pic: place(f.whole.pic || f.pic, at) } : undefined }; }), cast = {}; [x.love, x.pal, x.sensei, x.par, x.sib].forEach((q) => { if (q) cast[q.id] = { n: q.full, own: 1 }; }); (c.students || []).slice(0, 3).forEach((q, i) => { cast["pu" + i] = { n: q.name, own: 1, age: q.age, kid: 1 }; });
  c.miles = { ...(c.miles || {}), [hit.k]: c.year }; c.mileN = c.mileY === c.year ? (c.mileN || 0) + 1 : 1; c.mileY = c.year; cut(c, { k: "mile:" + hit.k, t: (x.early && hit.early) || hit.t, s: { cast, home: 1 }, frames }); return hit.k;
}
provide("milestones", milestones);
/* a life from an older version: what has already happened is not shown afterward */
onYear("milestones", (c) => { if (c.miles) return; c.miles = {}; if (c.kills > 0) c.miles.kill = c.year; if (c.rank >= 4) c.miles.jonin = c.year; if (c.rank >= 5) c.miles.commander = c.year; ["anbu", "beast", "curse", "sage"].forEach((k) => { if (c[k]) c.miles[k] = c.year; }); if ((c.gates || 0) >= 4) c.miles.gates = c.year; if ((c.students || []).length) c.miles.pupils = c.year; if (c.myClan) c.miles.clan = c.year; if (c.founded) c.miles.village = c.year; if (c.retiredLife) c.miles.retired = c.year; });
