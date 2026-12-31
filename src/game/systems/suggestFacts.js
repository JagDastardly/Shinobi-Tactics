/* What core/suggest.js needs to know about a life */
import { askOf } from "../core/web.js";
import { LEVELS, capOf, levelOf, waiting } from "../core/practice.js";
import { MOVES } from "../data/jutsu.js";
import { loadOf } from "../combat/loadout.js";
import { duelBlock, helpBlock, onSlate } from "./register.js";
import { eveningBlock, guests } from "./evenings.js";
import { bestFor, pointsLeft } from "./trees.js";
import { postOf } from "./daimyoCourt.js";
import { STAT_KEYS } from "../core/helpers.js";
import { STAT_OF, STEPS as STEPS_OF, TREES } from "../data/trees.js";
import { atWall, wallCost } from "../core/growth.js";
import { timeOf } from "../core/time.js";
import { PROJECTS } from "../data/house.js";
import { CAMP_COST, NEED, STEPS as EACH, WORKS } from "./newHomes.js";
import { farOf, hasClan, stepBlock, stepOf } from "./goals.js";
import { studyNeed } from "../core/practice.js";
import { regimensFor, trainGain } from "../data/training.js";
import { FLAWS, canWork } from "./mind.js";
import { mind } from "../core/mind.js";
import { TRAITS } from "../data/gifts.js";
import { askBlock } from "./oldsquad.js";
import { askBlock as marryBlock, askOdds, loveOf, meetBlock, tellBlock, tellOdds } from "./courting.js";
import { living, peersOf } from "./peers.js";
import { plansNear } from "./plansDone.js";
import { everybody } from "./people.js";
import { toDo } from "../data/plans.js";
import { helpBlock as schoolBlock, schoolOf } from "./school.js";
import { acts } from "./keep.js";
import { kidPeople } from "./childhood.js";
import { PRACTICE } from "./proving.js";
import { ENEMIES } from "../data/shinobi.js";
import { CAREERS } from "../life/wholelife.js";
import { power } from "../core/helpers.js";
import { eraOf } from "../data/shinobi.js";

import { openAsks } from "./roots.js";
import { callOf, goals, nextOf } from "./threads.js";
import { firstName } from "../core/text.js";

/* the one you are courting, and what could come next */
const loveFacts = (c) => { const x = loveOf(c); if (!x || x.step > 1) return null; const o = { n: firstName(x.n), him: x.g === "f" ? "her" : "him", since: (c.crush || {}).since || null, step: x.step }; if (x.step === 1 && !marryBlock(c, x) && askOdds(c, x) >= 60) return { ...o, k: "ask" }; if (!x.step && !tellBlock(c, x) && tellOdds(c, x) >= 60) return { ...o, k: "tell" }; return !meetBlock(c, x) && (c.woo || {}).last !== c.year ? { ...o, k: "day" } : null; };
const PARTS = Object.keys(WORKS).length * EACH, alive = (p) => p && p.alive !== false && !p.dead;
/* o: { exam, leader, students, folk, job, level } what only the screen knows. leader: 1, students: 1 if somebody could take some, 2 if they have some,
   folk: { id, n, t, d } who asks for help with what, job: { k, t, s } a mission that has a name, level: { k, d } the hardest missions that are a fair fight */
/* a technique that waits for a choice, and the one that is best worth a training: brought to fights, and not yet as good as it can be */
const craftFacts = (c) => { const l = [...new Set(c.jutsu || [])].filter((n) => MOVES[n]), shape = l.find((n) => waiting(c, n)) || null; if ((c.rank || 0) < 2) return { shape, drill: null }; const d = (c.focus && l.includes(c.focus) ? [c.focus] : []).concat(loadOf(c)).find((n) => MOVES[n] && !MOVES[n].keeps && levelOf(c, n) < capOf(c, n)); return { shape, drill: d || null, drillLv: d ? LEVELS[levelOf(c, d)] : "" }; };
/* the daimyo's court, for whoever is received there (systems/daimyoCourt.js) */
const courtFacts = (c) => { if ((c.rank || 0) < 3 || c.rogue || c.daimyoSeat || c.akatsuki) return null; const ct = c.court || {}, p = ct.folk && Object.values(ct.folk).filter((q) => q.talked !== c.year && q.trust < 55).sort((a, b) => b.trust - a.trust)[0]; return { fav: ct.favor || 0, post: (postOf(c) || {}).n || null, done: ct.last === c.year, who: p ? p.name : null, whoK: p ? Object.keys(ct.folk).find((k) => ct.folk[k] === p) : null }; };
/* skill points: only when there is something to decide */
/* the reason that is easiest to understand: what you have learned already, what your family can do, or what you are good at */
const whyStep = (c, s) => { const t = TREES[s.tree] || {}, n = Object.keys(STEPS_OF).filter((id) => STEPS_OF[id].tree === s.tree && ((c.tree || {}).have || {})[id] !== undefined).length, k = STAT_OF[s.tree], S = STAT_KEYS.find((q) => q[0] === k); return n ? "because you have already learned " + (n === 1 ? "one step" : n + " steps") + " of " + (t.n || "that tree") : t.clan ? "because it is a technique of your clan" : S ? "because " + S[1].toLowerCase() + " is one of the things that you are best at" : ""; };
const treeFacts = (c) => { if (c.age < 6 || !c.sp) return null; const n = pointsLeft(c), b = bestFor(c, 3), can = b.find((x) => x.p <= n); return can ? { n, can: 1, best: can.s.n, id: can.s.id, why: whyStep(c, can.s) } : n >= 1 && b.length && !(c.tree || {}).on ? { n, can: 0 } : null; };
const slateFacts = (c) => (onSlate(c) ? { place: c.reg.place, duel: !duelBlock(c), help: !helpBlock(c) } : null);
/* what you have set out to do about somebody, and what somebody close to you could tell you (systems/threads.js, systems/roots.js) */
const openFacts = (c) => { const g = goals(c).map((q) => [q, nextOf(c, q), c.web.s.find((s) => s.id === q.s)]).find((q) => q[1] && q[2] && !q[1].no); return g ? { t: g[1].t, cost: g[1].cost, why: "You have set out to do something about “" + g[2].n + ",” and this is the next step. " + g[1].note } : null; };
const askFacts = (c) => { const q = openAsks(c)[0]; return q ? { who: callOf(c, q.n), what: askOf(q.s, q.n), i: q.i, k: q.s.k } : null; };
/* the training that helps a skill most: only what everybody can do, and what belongs to your own specialty */
const drillFor = (c, k) => { const l = regimensFor(c).filter((r) => !r.nature && r.s && r.s[k] && (!r.spec || r.spec === c.specialty)).map((r) => [r, trainGain(c, r, k)]).sort((a, b) => b[1] - a[1])[0]; return l ? l[0].n : null; };
/* a flaw that somebody could work on. "": none, but there is always something else to work on. null: not now */
const selfFacts = (c) => { if (canWork(c) || mind(c).work) return null; const t = (c.traits || []).find((x) => FLAWS.includes(x.id) && TRAITS[x.id]); return t ? TRAITS[t.id].n : ""; };
/* somebody of your year who has lost somebody or was badly hurt, and nobody has asked them about it yet. A talk with you can decide what it makes of them (systems/peers.js) */
const peerFacts = (c) => { if ((c.age || 0) < 7 || c.rogue) return null; const p = peersOf(c).filter((x) => living(x) && !x.st && x.shaken && x.shaken.t && x.shaken.y >= c.year - 1 && x.saidY !== c.year).sort((a, b) => (b.rel || 0) - (a.rel || 0))[0]; return p ? { n: firstName(p.name), full: p.name, t: p.shaken.t } : null; };
/* a plan of somebody close to you that you have not helped with yet */
const planFacts = (c) => { if ((c.age || 0) < 12 || c.rogue || !c.ag) return null; const x = plansNear(c, everybody(c)).find((e) => e.w >= 88 && e.p.rival !== c.name && !(e.p.you || {}).help); return x ? { n: firstName(x.p.name), full: x.p.name, t: toDo(x.p.t) } : null; };
const listOf = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
/* a small child and the day it could spend with somebody: whoever it plays with first, then its parents in turn */
const kidFacts = (c) => { if (c.age > 11) return null; const l = kidPeople(c), q = l.find((x) => x[0] === "newpal" || x[0] === "pal") || l[c.year % Math.max(1, l.length)]; const x = c.age % 2 ? q : l.find((z) => z[0] === "mother" || z[0] === "father") || q; return x ? { k: x[0], l: x[1] } : null; };
/* what the clan asks you to decide this year, as far as it can still be decided. With one thing to do it is called by its name */
function clanTodo(c) {
  const l = acts(c).filter((a) => a.main && !a.no), one = l.length === 1 ? l[0] : null, k = [...new Set(l.map((a) => a.cost || ""))]; if (!l.length) return null;
  return { id: one ? one.id : "", one: one && !/^(This year|The clan)/.test(one.n) ? one.n : null, cost: k.length === 1 ? k[0] || null : null, mixed: k.length > 1 };
}
export function factsOf(c, o) {
  const x = o || {};
  const st = c.stats || {}, open = STAT_KEYS.filter(([k]) => !atWall(c, k)).sort((a, b) => (st[b[0]] || 0) - (st[a[0]] || 0)), limit = STAT_KEYS.find(([k]) => atWall(c, k) && c.bt && wallCost(c, k) <= (c.bt.n || 0)), s = stepOf(c), far = farOf(c), block = s ? stepBlock(c) : null;
  /* only people whom the page Relationships has something to do with */
  const near = [[c.spouse, "partner"]].concat((c.team || []).map((p) => [p, "teammate"]), [[c.sensei, "sensei"], [c.rival, "rival"]]).filter(([p]) => alive(p) && p.name && p.rel !== undefined), first = (n) => firstName(n);
  const bond = near.filter(([p]) => p.rel < 95).sort((a, b) => Math.abs(a[0].rel - 62) - Math.abs(b[0].rel - 62))[0], sore = (c.team || []).find((p) => alive(p) && p.f && p.f.s >= 20), kid = (c.kids || []).filter((k) => alive(k) && k.age >= 1 && k.age < 16).sort((a, b) => (a.rel || 0) - (b.rel || 0))[0], pr = c.house && c.house.proj && c.house.proj.on && PROJECTS[c.house.proj.on];
  const camp = c.camp && !c.founded ? { at: (/^Land/.test(c.camp.land) ? "the " : "") + c.camp.land, put: Object.values(c.camp.w || {}).reduce((a, n) => a + n, 0), need: PARTS } : null, co = (c.coalition || []).length;
  return { ...craftFacts(c), open: openFacts(c), askAbout: askFacts(c), court: courtFacts(c), slate: slateFacts(c), ...(() => { const g = eveningBlock(c) ? [] : guests(c), n = g.map((x) => firstName(x.n)); return { table: g.length, tableWho: n.length > 3 ? n.slice(0, 2).join(", ") + " and " + (n.length - 2) + " others" : listOf(n) }; })(),
    noWay: !c.nindo && (c.rank || 0) >= 2 && !c.rogue && !c.nindoAsk && !c.pending, self: selfFacts(c), peer: peerFacts(c), plan: planFacts(c), alone: askBlock(c) === null, single: !c.spouse && !c.crush && !loveOf(c) && (c.age || 0) >= 20 && (c.age || 0) < 60, love: loveFacts(c), bare: !Object.values(c.gear || {}).some(Boolean), job: x.job || null, level: x.level || null, streets: !!(c.folk && c.folk.list),
    school: (c.rank || 0) >= 3 && !c.rogue && !eraOf(c).hideVillages && schoolBlock(c) === null && schoolOf(c) < 58 ? (schoolOf(c) < 26 ? "falling apart" : schoolOf(c) < 42 ? "in a poor condition" : "not better than that of other villages") : null, drillAt: open[0] ? drillFor(c, open[0][0]) : null, studied: c.study ? Math.min(99, Math.round((c.study.put / studyNeed(c.study.name)) * 100)) : 0,
    fair: (PRACTICE.map((k) => ENEMIES[k]).filter(Boolean).sort((a, b) => Math.abs(a.lvl - power(c)) - Math.abs(b.lvl - power(c)))[0] || {}).name || null, work: !c.career && (c.rank || 0) >= 3 && !c.rogue && !c.retired ? (CAREERS.find((w) => { try { return !w.need || w.need(c); } catch (e) { return false; } }) || {}).n || null : null, rogue: !!c.rogue, aka: !!c.akatsuki, pre: !!x.pre, leader: !!x.leader, students: x.students || 0, folk: x.folk || null, home: c.rogue ? x.home || null : null, fights: (c.kills || 0) + (c.wins || 0), limitK: limit ? limit[0] : null, camp: camp && camp.put < camp.need ? camp : null, gather: !c.founded && !c.rogue && co > 0 && co < NEED && (c.ryo || 0) >= CAMP_COST ? { n: co, need: NEED } : null, age: c.age, rank: c.rank || 0, health: Math.round(c.health === undefined ? 100 : c.health), time: timeOf(c), ryo: c.ryo || 0, clan: hasClan(c), kid: kidFacts(c), clanDo: c.keep && c.age >= 8 && !c.rogue && c.keep.used !== c.year ? clanTodo(c) : null, missions: c.missions || 0, jutsu: (c.jutsu || []).length, study: c.study ? c.study.name : null, tree: treeFacts(c), exam: x.exam || null, skill: open[0] ? open[0][1] : null, limit: limit ? limit[1] : null, bond: bond ? { n: first(bond[0].name), rel: bond[0].rel, as: bond[1], full: bond[0].name, mate: bond[1] === "teammate" } : null, sore: sore ? first(sore.name) : null, soreFull: sore ? sore.name : null, child: kid ? { n: first(kid.name), age: kid.age } : null,
    goal: s && !s.when ? { t: s.t, put: far[0], need: far[1], cost: (s.work || s.odds).cost, block } : null, need: block && /trust|standing|Jonin/i.test(block) ? "standing" : null, project: pr ? { n: pr.n, put: c.house.proj.put || 0, need: pr.need } : null };
}
