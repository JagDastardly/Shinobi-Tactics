/* How the people of a clan live. They used to be a list of names: nobody grew older, nobody was on the roll of the village, and whoever had been killed was still counted.
   Now they live by the same rules as the people of your year (year1 in systems/peers.js). They grow up, are promoted, marry, have children, are hurt, stop, leave and die, and what has happened to them stands on their page.
     fillFolk(c)          gives everybody what they do not have yet: an age, a character, a rank or a trade, parents and children. For new lives, and for old ones that are loaded
     join(c, o)           somebody new.  o: { age, g, from: "an orphan from Tanzaku" }
     newHead(c, n, was)   the seat of the clan has passed on
     clanList(c)          everybody who belongs to the clan, your family and the people whom you know included, for the clan page (modals/clanfolk.jsx)
   The role in the clan (Untested, Blooded, Warrior, War Captain, Clan Head, Elder) says where somebody stands in the clan. Their rank in the village is their own. */
import { P, pick, randName, roll, rr } from "../core/helpers.js";
import { captainsAt, fightsFor, folkOf, inClan, rosterOf } from "../core/clanfolk.js";
import { topAt } from "../core/grown.js";
import { placeOf } from "../core/facts.js";
import { firstName } from "../core/text.js";
import { TEMPERS } from "../data/gifts.js";
import { isWoman } from "../data/looks.js";
import { TRADES } from "../data/trades.js";
import { NAMED_ID_BY_NAME, eraOf, freshName } from "../data/shinobi.js";
import { surnameOf } from "../world/consequences.js";
import { greatWarAt } from "../world/kagelines.js";
import { everybody } from "./people.js";
import { aimOf, jot, living, year1 } from "./peers.js";
import { ask, onYear, provide } from "./registry.js";
import { stray, workOf } from "./roots.js";

const wild = (c) => !!eraOf(c).hideVillages, F = (m) => firstName(m.name), hash = (s) => [...String(s)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7);
const AGES = { "Clan Head": [38, 56], "War Captain": [27, 48], Warrior: [18, 44], Blooded: [13, 19], Untested: [5, 11], Elder: [63, 74] }, RANK = (age, pw) => (age < 6 ? 0 : age < 12 ? 1 : pw >= 60 && age >= 21 ? 4 : pw >= 28 && age >= 14 ? 3 : 2);
/* a name that nobody in the clan has at the moment */
function fresh(c) { const had = new Set(rosterOf(c).filter((m) => m && m.alive !== false).map(F)); let n = freshName(c, c.clan); for (let i = 0; i < 24 && had.has(firstName(n)); i++) n = freshName(c, c.clan); return n; }
function fillOne(c, m, N) {
  if (!m.g) m.g = m.gender || (isWoman(m.name) ? "f" : "m"); m.gender = m.g; const [a, z] = AGES[m.role] || AGES.Warrior;
  if (typeof m.b !== "number") { if (typeof m.age !== "number") m.age = m.role === "Untested" && (m.pw || 0) > 16 ? 12 + (hash(m.name) % 14) : a + (hash(m.name) % (z - a + 1)); m.b = c.year - m.age; } m.age = c.year - m.b; if (m.alive === undefined) m.alive = true; if (!m.pw) m.pw = 4;
  if (!m.temper) m.temper = pick(TEMPERS); if (!m.log) m.log = []; if (m.rel === undefined) m.rel = c.myClan ? rr(34, 50) : rr(24, 42); m.clan = N; m.vid = c.village;
  if (m.shin === undefined && m.age >= 6) m.shin = ["Untested"].includes(m.role) && m.age >= 17 ? 0 : m.role !== "Untested" || m.age >= 12 || roll(74) ? 1 : 0;
  if (m.shin === 0 && m.age >= 15 && !m.trade) m.trade = TRADES[hash(m.name + "t") % TRADES.length]; if (!wild(c) && m.rank === undefined) m.rank = m.shin === 0 ? 0 : RANK(m.age, m.pw);
  if (!m.aim && m.age >= 6) { m.aim = aimOf({ ...m, plain: m.shin === 0 }); m.at = m.at || 0; } return m;
}
/* children belong to somebody. An adult of the right age who has none yet, or the ones who have few */
function families(c, l) {
  l.filter((m) => m.age >= 22 && m.age < 62 && !m.wed && m.wed !== null).forEach((m) => { m.wed = hash(m.name + "w") % 100 < 58 ? randName(m.g === "f" ? "m" : "f") : null; if (m.wed) m.log.unshift({ y: Math.max(m.b + 20, Math.min(c.year - 1, m.b + 21 + (hash(m.name) % 9))), t: "married " + m.wed, k: "wed" }); });
  l.filter((m) => m.age < 20 && !m.par).forEach((k) => { const q = l.filter((m) => m.wed && m.b <= k.b - 20 && m.b >= k.b - 42 && (m.kids || 0) < 3).sort((x, y) => (x.kids || 0) - (y.kids || 0) || hash(x.name + k.name) - hash(y.name + k.name))[0]; k.par = q ? [q.name, q.wed] : []; if (q) q.kids = (q.kids || 0) + 1; });
}
export function fillFolk(c) {
  if (!inClan(c)) return c; const N = c.clan, l = rosterOf(c); if (!l.length) return c;
  /* whoever stands in another list is there, and not here as well: you, your family, and the ones who led the family before you */
  const P0 = c.parents || {}, own = new Set([c.name, (P0.m || {}).name, (P0.f || {}).name, (c.sibling || {}).name, (c.spouse || {}).name].concat((c.sibs || []).map((s) => s.name), (c.kids || []).map((k) => k.name), (c.lineage || []).map((h) => h.name), [c.sensei, c.rival, c.crush].concat(c.team || [], c.gone || [], c.students || [], c.formerStudents || [], (c.peers || {}).p || [], (c.folk || {}).list || [], c.foes || [], c.strays || [], c.kinW || []).map((p) => (p || {}).name)).filter(Boolean)), old = c.myClan ? (c.clanMembers || {})[N] : null;
  /* until 22 a clan of your own had two lists, and the dead were only crossed out in one of them */
  if (old && old !== l) old.forEach((o) => { const m = o && o.alive === false && l.find((q) => q && q.name === o.name); if (m) m.alive = false; });
  const seen = new Set(), keep = l.filter((m) => m && m.name && !own.has(m.name)); l.length = 0; l.push(...keep); keep.forEach((m) => { if (m.alive === false) return; if (seen.has(m.name)) m.name = fresh(c); seen.add(m.name); }); if (c.myClan) (c.clanMembers = c.clanMembers || {})[N] = l;
  const now = l.filter((m) => m.alive !== false && !m.dead), first = now.some((m) => m.b === undefined || !m.log); l.forEach((m) => fillOne(c, m, N)); if (first) families(c, now);
  /* one head, and it is the one whose name is known everywhere */
  const head = (c.clanHeads || {})[N], two = l.filter((m) => m.role === "Clan Head" && m.alive !== false && m.name !== head); if (head && two.length) two.forEach((m) => { m.role = m.age >= 60 ? "Elder" : "War Captain"; }); if (head && head !== c.name && !NAMED_ID_BY_NAME[head] && !own.has(head) && !l.some((m) => m.name === head && m.role === "Clan Head")) { const m = l.find((q) => q.name === head && q.alive !== false); if (m) m.role = "Clan Head"; else newHead(c, head); } return c;
}
/* the ones who do not fight, and the old ones, who were missing when a clan was fifteen fighters */
export function moreFolk(c) {
  if (!inClan(c)) return c; const l = rosterOf(c); if (!l.length) return c; const add = (role, a, z, o) => { const n = fresh(c), age = rr(a, z); l.push({ name: n, role, alive: true, pw: role === "Elder" ? rr(30, 52) : rr(3, 9), age, ...(o || {}) }); };
  for (let i = 0; i < 4; i++) add("Untested", 19, 55, { shin: 0 }); for (let i = 0; i < 2; i++) add("Elder", 63, 74); for (let i = 0; i < 2; i++) add("Untested", 0, 5); return c;
}
export function join(c, o) {
  const N = c.clan, O = o || {}, l = rosterOf(c); const n = O.name || fresh(c); const age = O.age === undefined ? rr(7, 30) : O.age, m = fillOne(c, { name: n, role: "Untested", alive: true, age, pw: Math.max(3, Math.min(age < 12 ? 10 : 30, Math.round(topAt({ name: n }, age, {}) * 0.55))), shin: age >= 15 && roll(40) ? 0 : 1, par: [], rel: rr(38, 52) }, N); m.wed = null; if (m.trade === undefined && m.shin === 0 && age >= 15) m.trade = pick(TRADES);
  jot(c, m, "came to the clan" + (O.from ? " as " + O.from : "") + ", and took the name", "free"); l.push(m); return m;
}
export function newHead(c, n, was) {
  const l = rosterOf(c); if (!l.length) return; l.forEach((m) => { if (m.role === "Clan Head" && m.name !== n) { m.role = m.age >= 58 ? "Elder" : "War Captain"; if (living(m) && m.log) jot(c, m, "gave the lead of the clan to " + n, "rank"); } }); if (!n || n === c.name) return; let m = l.find((q) => q.name === n); if (!m) { m = fillOne(c, { name: n, role: "Clan Head", alive: true, age: rr(32, 52), pw: rr(52, 74), par: [], shin: 1 }, c.clan); m.wed = null; l.push(m); } if (m.role !== "Clan Head") { m.role = "Clan Head"; jot(c, m, "leads the clan" + (was ? ", after " + was : ""), "rank"); }
}
provide("clanHead", newHead); provide("clanJoin", (c, o) => { const m = join(c, o); if (o.role) m.role = o.role; if (o.pw) m.pw = o.pw; if (o.sworn) m.sworn = o.sworn; m.shin = 1; delete m.trade; return m; });

/* ---------- a year ---------- */
function born(c, m) {
  const n = fresh(c), k = fillOne(c, { name: n, role: "Untested", alive: true, age: 0, pw: 1, par: [m.name].concat(m.wed || []), rel: 24 }, c.clan); k.log = [{ y: c.year, t: "was born", k: "born" }]; rosterOf(c).push(k); return k;
}
const up = (c, m, role, t) => { m.role = role; return jot(c, m, t, "rank"); };
onYear("the people of your clan", (c, L) => {
  if (c.watching || c.alive === false || c.canonId === "madara" || !inClan(c) || (c.broken || []).includes(c.clan) || !rosterOf(c).length) return; fillFolk(c);
  const W = wild(c), l = folkOf(c), able = l.filter(fightsFor).length, told = []; let jonin = l.filter((m) => m.rank >= 4 && !m.st).length; const war = !!c.war || !!c.clanWar || !!greatWarAt(c.year), head = (c.clanHeads || {})[c.clan], many = l.length, put = (m, t, k, big) => told.push({ m, t, k, big });
  l.forEach((m) => {
    m.age = c.year - m.b; if (m.age < 6) return; if (m.shin === undefined) fillOne(c, m, c.clan); if (m.rel > 45 && roll(50)) m.rel -= 1; const lead = m.name === head || (c.myClan || {}).regent === m.name, was = m.role, r0 = m.rank;
    if (lead && m.age > 60 && roll((m.age - 58) * 1.6)) { m.alive = false; m.diedY = c.year; m.how = "died at " + m.age; jot(c, m, "died at " + m.age + ", at home", "death"); put(m, "died at " + m.age, "death"); ask("seatOpens", c, L, m.name); return; }
    if (m.shin !== 0 && m.rank === 0 && !W) m.rank = 1; const t = year1(c, m, true, { plain: m.shin === 0 || W, full: jonin >= Math.max(1, able * 0.3), wed: many < 16 ? 3.4 : many < 40 ? 2.4 : 1.4, skip: lead ? ["death", "rogue", "out"] : ["teach"] }), now = m.log.filter((q) => q.y === c.year); if (m.rank >= 4 && r0 < 4) jonin += 1; if (m.log.length > 14) m.log.splice(1, m.log.length - 14);
    /* before the villages there is no mission desk, and every clan fights for itself */
    if (W && m.shin !== 0 && living(m) && !lead) { m.pw = Math.max(m.pw, Math.min(topAt(m, m.age, { clan: 1 }), m.pw + rr(1, 5))); if (m.age >= 13 && m.role !== "Elder" && roll(war ? 3.2 : 1.3)) { m.alive = false; m.diedY = c.year; jot(c, m, (m.how = "was killed in a fight for the clan near " + placeOf(c)), "death"); put(m, m.how, "death", ["War Captain", "Warrior"].includes(m.role)); return; } }
    if (!living(m)) { const x = now.slice(-1)[0] || {}; m.how = m.how || (/^(was|died)/.test(x.t || "") ? x.t : "died at " + m.age); put(m, m.how, "death", ["War Captain", "Elder"].includes(m.role)); return; }
    const x = now.find((q) => ["child", "rogue", "out", "wed"].includes(q.k)) || {}; if (t && x.k === "child" && many < 90 && (many < 60 || roll(45))) put(born(c, m), "was born", "born"); else if (t && x.k && x.k !== "child") put(m, x.t, x.k, x.k === "rogue");
    if (m.st || m.shin === 0) return;
    if (m.role === "Untested" && m.age >= 13 && m.pw >= 13 && roll(45)) up(c, m, "Blooded", "came home from a first fight for the clan"); else if (m.role === "Blooded" && m.age >= 17 && m.pw >= 32 && roll(30)) up(c, m, "Warrior", "was made a Warrior of the clan"); else if (m.role !== "Elder" && m.role !== "Clan Head" && m.age >= 62) up(c, m, "Elder", was === "War Captain" ? "gave up the post of a War Captain, and sits with the elders now" : "stopped fighting, and sits with the elders now");
  });
  /* whoever leads the clan fills an empty post. If that is you, you do it yourself */
  const now = folkOf(c), caps = now.filter((m) => m.role === "War Captain" && fightsFor(m)); if (caps.length < captainsAt(c) && !c.clanHeadIsYou && !(c.myClan && !c.myClan.regent) && roll(40)) { const m = now.filter((q) => q.role === "Warrior" && fightsFor(q) && q.age >= 24).sort((a, b) => b.pw - a.pw)[0]; if (m) { up(c, m, "War Captain", "was made a War Captain of the clan"); put(m, "is a War Captain of the clan now", "rank"); } }
  /* the dead of long ago are not kept for ever */
  const all = rosterOf(c), gone = all.filter((m) => m.alive === false).sort((a, b) => (b.diedY || 0) - (a.diedY || 0)).slice(16); if (gone.length) { const keep = all.filter((m) => !gone.includes(m)); all.length = 0; all.push(...keep); }
  if (told.length) c.clanNews = (c.clanNews || []).concat(told.map((x) => ({ y: c.year, n: x.m.name, t: x.t, k: x.k }))).slice(-14);
  /* one line at most: about somebody whom you know well, or about somebody who counts in the clan */
  if (c.age < 8) return; const x = told.filter((q) => (q.m.rel || 0) >= 56 || (q.big && c.age >= 12)).sort((a, b) => (b.m.rel || 0) + (b.k === "death" ? 30 : 0) - (a.m.rel || 0) - (a.k === "death" ? 30 : 0))[0]; if (x) P(L, x.m.name + (x.m.role === "Untested" ? ", of your clan, " : ", " + (x.m.role === "Elder" ? "an elder" : "a " + x.m.role) + " of your clan, ") + x.t + ".", x.k === "death" || x.k === "rogue" ? "b" : "n");
});

/* ---------- what the head of a clan does with them ---------- */
const FROM = [(m, p) => "an orphan from " + p, (m, p) => (m.g === "f" ? "a farmer's daughter" : "a farmer's son") + " from " + p, (m, p) => "whose house near " + p + " has burned down", (m) => (m.age < 15 ? "who had nowhere else to go" : m.shin === 0 ? "who had nowhere else to go" : "a fighter who had no village"), (m) => (m.age < 15 ? "who had been living on the street" : "who had left another clan after a quarrel")];
export function comer(c) { const m = join(c, { age: rr(6, 30) }), i = m.age < 15 ? pick([0, 2, 3, 4]) : pick([1, 2, 3, 4]), t = FROM[i](m, placeOf(c)); m.from = t; m.log = [{ y: c.year, t: "came to the clan, and took the name. " + F(m) + (/^(whom|who|whose) /.test(t) ? " was somebody " : " was ") + t, k: "free" }]; return m; }
/* the first ones who took the name, when you founded the clan */
export function firstFolk(c) { fillFolk(c); folkOf(c).forEach((m) => { m.log = m.log.concat([{ y: c.year, t: "took the name of the " + c.clan + ", when " + c.name + " founded the clan", k: "first" }]); m.rel = Math.max(m.rel || 0, rr(44, 62)); }); return c; }
export const youngOnes = (c) => folkOf(c).filter((m) => m.shin !== 0 && !m.st && m.age >= 7 && m.age <= 24).sort((a, b) => a.pw - b.pw || a.age - b.age).slice(0, 4);
export const nextCaptain = (c) => folkOf(c).filter((m) => m.role === "Warrior" && fightsFor(m) && m.age >= 22).sort((a, b) => b.pw - a.pw)[0] || null;
export const roomForCaptain = (c) => folkOf(c).filter((m) => m.role === "War Captain" && fightsFor(m)).length < captainsAt(c);
/* the one whom the clan would miss least: grown, no post, and hardly anybody knows them */
export const leastOf = (c) => folkOf(c).filter((m) => m.age >= 17 && !m.st && ["Untested", "Blooded"].includes(m.role)).sort((a, b) => (a.rel || 0) + a.pw * 0.3 - (b.rel || 0) - b.pw * 0.3)[0] || null;
export function sendAway(c, m) { const l = rosterOf(c), i = l.indexOf(m); if (i >= 0) l.splice(i, 1); jot(c, m, "was thrown out of the " + c.clan + " by " + c.name, "away"); m.rel = 8; if (m.shin !== 0 && m.age >= 15) stray(c, { ...m, lvl: m.pw }, "was thrown out of the " + c.clan); }

/* ---------- for the page ---------- */
const ORDER = ["Clan Head", "War Captain", "Warrior", "Blooded", "Elder", "Untested"];
export function clanList(c) {
  if (!inClan(c)) return []; const N = c.clan, A = everybody(c), head = (c.clanHeads || {})[N];
  return Object.values(A).filter((x) => x.alive && !x.line && !x.court && x.st !== "lost" && (x.clanf || x.clan === N || surnameOf(x.n) === N) && (x.vid || c.village) === c.village).map((x) => { const p = x.p || {}, m = x.clanf ? p : null, role = x.n === head ? "Clan Head" : m ? m.role : null, st = x.st || p.st || ""; return { n: x.n, x, age: x.age, role, st, work: ["rogue", "held", "away"].includes(st) ? null : workOf(c, x), pw: x.id ? null : p.pw || p.lvl || null, as: x.clanf ? "" : x.as[0] || "", at: ORDER.indexOf(role) < 0 ? 2.5 : ORDER.indexOf(role), kid: typeof x.age === "number" && x.age < 12, plain: !!(m && m.trade), last: m && m.log && m.log.length ? m.log[m.log.length - 1] : null }; })
    .sort((a, b) => (a.kid ? 1 : 0) - (b.kid ? 1 : 0) || a.at - b.at || (b.pw || 0) - (a.pw || 0) || (b.age || 0) - (a.age || 0));
}
