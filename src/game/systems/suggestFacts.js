/* What core/suggest.js needs to know about a life */
import { LEVELS, capOf, levelOf, waiting } from "../core/practice.js";
import { MOVES } from "../data/jutsu.js";
import { loadOf } from "../combat/loadout.js";
import { duelBlock, helpBlock, onSlate } from "./register.js";
import { eveningBlock, guests } from "./evenings.js";
import { bestFor, pointsLeft } from "./trees.js";
import { postOf } from "./daimyoCourt.js";
import { STAT_KEYS } from "../core/helpers.js";
import { atWall, wallCost } from "../core/growth.js";
import { timeOf } from "../core/time.js";
import { PROJECTS } from "../data/house.js";
import { CAMP_COST, NEED, STEPS as EACH, WORKS } from "./newHomes.js";
import { farOf, hasClan, stepBlock, stepOf } from "./goals.js";

const PARTS = Object.keys(WORKS).length * EACH, alive = (p) => p && p.alive !== false && !p.dead;
/* o: { exam, leader, students, folk } what only the screen knows. leader: 1, students: 1 if somebody could take some, 2 if they have some, folk: who asks for help */
/* a technique that waits for a choice, and the one that is best worth a training: brought to fights, and not yet as good as it can be */
const craftFacts = (c) => { const l = [...new Set(c.jutsu || [])].filter((n) => MOVES[n]), shape = l.find((n) => waiting(c, n)) || null; if ((c.rank || 0) < 2) return { shape, drill: null }; const d = (c.focus && l.includes(c.focus) ? [c.focus] : []).concat(loadOf(c)).find((n) => MOVES[n] && !MOVES[n].keeps && levelOf(c, n) < capOf(c, n)); return { shape, drill: d || null, drillLv: d ? LEVELS[levelOf(c, d)].toLowerCase() : "" }; };
/* the daimyo's court, for whoever is received there (systems/daimyoCourt.js) */
const courtFacts = (c) => { if ((c.rank || 0) < 3 || c.rogue || c.daimyoSeat || c.akatsuki) return null; const ct = c.court || {}, p = ct.folk && Object.values(ct.folk).filter((q) => q.talked !== c.year && q.trust < 55).sort((a, b) => b.trust - a.trust)[0]; return { fav: ct.favour || 0, post: (postOf(c) || {}).n || null, done: ct.last === c.year, who: p ? p.name : null }; };
/* skill points: only when there is something to decide */
const treeFacts = (c) => { if (c.age < 6 || !c.sp) return null; const n = pointsLeft(c), b = bestFor(c, 3), can = b.find((x) => x.p <= n); return can ? { n, can: 1, best: can.s.n } : n >= 1 && b.length && !(c.tree || {}).on ? { n, can: 0 } : null; };
const slateFacts = (c) => (onSlate(c) ? { place: c.reg.place, duel: !duelBlock(c), help: !helpBlock(c) } : null);
export function factsOf(c, o) {
  const x = o || {};
  const st = c.stats || {}, open = STAT_KEYS.filter(([k]) => !atWall(c, k)).sort((a, b) => (st[b[0]] || 0) - (st[a[0]] || 0)), limit = STAT_KEYS.find(([k]) => atWall(c, k) && c.bt && wallCost(c, k) <= (c.bt.n || 0)), s = stepOf(c), far = farOf(c), block = s ? stepBlock(c) : null;
  /* only people whom the page Relationships has something to do with */
  const near = [[c.spouse, "partner"]].concat((c.team || []).map((p) => [p, "teammate"]), [[c.sensei, "sensei"], [c.rival, "rival"]]).filter(([p]) => alive(p) && p.name && p.rel !== undefined), first = (n) => String(n).split(" ")[0];
  const bond = near.filter(([p]) => p.rel < 95).sort((a, b) => Math.abs(a[0].rel - 62) - Math.abs(b[0].rel - 62))[0], sore = (c.team || []).find((p) => alive(p) && p.f && p.f.s >= 20), kid = (c.kids || []).filter((k) => alive(k) && k.age >= 1 && k.age < 16).sort((a, b) => (a.rel || 0) - (b.rel || 0))[0], pr = c.house && c.house.proj && c.house.proj.on && PROJECTS[c.house.proj.on];
  const camp = c.camp && !c.founded ? { at: (/^Land/.test(c.camp.land) ? "the " : "") + c.camp.land, put: Object.values(c.camp.w || {}).reduce((a, n) => a + n, 0), need: PARTS } : null, co = (c.coalition || []).length;
  return { ...craftFacts(c), court: courtFacts(c), slate: slateFacts(c), table: eveningBlock(c) ? 0 : guests(c).length, rogue: !!c.rogue, aka: !!c.akatsuki, pre: !!x.pre, leader: !!x.leader, students: x.students || 0, folk: x.folk || null, home: c.rogue ? x.home || null : null, fights: (c.kills || 0) + (c.wins || 0), limitK: limit ? limit[0] : null, camp: camp && camp.put < camp.need ? camp : null, gather: !c.founded && !c.rogue && co > 0 && co < NEED && (c.ryo || 0) >= CAMP_COST ? { n: co, need: NEED } : null, age: c.age, rank: c.rank || 0, health: Math.round(c.health === undefined ? 100 : c.health), time: timeOf(c), ryo: c.ryo || 0, clan: hasClan(c), clanAsks: !!(c.keep && c.age >= 8 && !c.rogue && c.keep.used !== c.year), missions: c.missions || 0, jutsu: (c.jutsu || []).length, study: c.study ? c.study.name : null, tree: treeFacts(c), exam: x.exam || null, skill: open[0] ? open[0][1] : null, limit: limit ? limit[1] : null, bond: bond ? { n: first(bond[0].name), rel: bond[0].rel, as: bond[1] } : null, sore: sore ? first(sore.name) : null, child: kid ? { n: first(kid.name), age: kid.age } : null,
    goal: s && !s.when ? { t: s.t, put: far[0], need: far[1], cost: (s.work || s.odds).cost, block } : null, need: block && /trust|standing|Jonin/i.test(block) ? "standing" : null, project: pr ? { n: pr.n, put: c.house.proj.put || 0, need: pr.need } : null };
}
