/* The lives of your children once they are grown, and what somebody has behind them when you play on as them.
   Before 23 a daughter of forty was a number: she had power, and no techniques, no husband, no children and no years. Now the same rules as for the people of your year (systems/peers.js) apply to every child from twelve on.
     childYears(c, k)      one year of a grown child. k.log, k.rank, k.wed, k.small: their children, k.job
     lineOf(c, k)          one sentence about what has become of them, for the family page and for the choice of an heir
     settleLived(old, nc, k)  everything that those years are worth: a husband or a wife, children, a career, techniques, steps in the trees, friends */
import { cl, familyName, givenName, power, roll, rr } from "../core/helpers.js";
import { talentOf, topAt } from "../core/grown.js";
import { mendPractice, pointsAt } from "../core/practice.js";
import { settleGenes } from "../core/kin.js";
import { MOVES } from "../data/jutsu.js";
import { TEMPERS } from "../data/gifts.js";
import { rankLabel } from "../data/shinobi.js";
import { TRADES } from "../data/trades.js";
import { note } from "../core/facts.js";
import { F, they } from "./arcs.js";
import { spouseSetup } from "./family.js";
import { childOf, teachable } from "./nature.js";
import { RANKS, aimOf, everyPeer, meetYear, year1 } from "./peers.js";
import { formerSquad } from "./oldsquad.js";
import { bestFor, canPay, costOf, gain } from "./trees.js";
import { pointsOf } from "./points.js";
import { onHeir, onYear } from "./registry.js";
import { firstName } from "../core/text.js";
import { own } from "../core/ids.js";

const GROWN = { bold: ["reckless", "blunt", "loyal"], soft: ["gentle", "merciful", "loyal"], sharp: ["curious", "suspicious", "charming"], still: ["patient", "stubborn", "greedy"] };
const ready = (c, k) => { const b = c.year - k.age; if (k.b === undefined) k.b = b; k.g = k.g || k.gender || "m"; if (!k.adult) { const l = GROWN[k.temper] || TEMPERS; k.adult = l[Math.floor(talentOf({ name: k.name }) * l.length)]; } k.log = k.log || []; if (k.rank === undefined) k.rank = k.path === "civilian" ? 0 : 1; if (!k.aim) k.aim = aimOf({ temper: k.adult, g: k.g, fam: 1, plain: k.path === "civilian" }); };
/* a grown child as somebody of systems/peers.js, and back again */
const KEEP = ["log", "rank", "wed", "aim", "at", "st", "job", "teaches", "tries", "shaken", "turn", "turnY", "hurtY", "not", "made", "heartY", "was", "side", "heart"];
export function childYears(c, k, quiet) {
  if (k.dead || k.age < 12 || k.hostage) return null; ready(c, k); const plain = k.path === "civilian", p = { name: k.name, g: k.g, b: k.b, age: k.age, temper: k.adult, pw: k.pw, rel: k.bond || 50, fam: 1, plain, alive: true, vid: c.village, clan: c.clan !== "Civilian-born" ? c.clan : null, kids: (k.small || []).length, gift: k.lift }; KEEP.forEach((q) => { if (k[q] !== undefined) p[q] = k[q]; });
  if (plain && !k.job && k.age >= 16) p.job = k.job = TRADES[Math.floor(talentOf({ name: k.name + "job" }) * TRADES.length)]; const t = year1(c, p, quiet !== false, { skip: ["death", "rogue", "quarrel"], keep: 1, wed: 2.3, plain }); KEEP.forEach((q) => { if (p[q] !== undefined) k[q] = p[q]; }); k.adult = p.temper;
  if (p.kids > (k.small || []).length) { const g = roll(50) ? "m" : "f"; k.small = (k.small || []).concat([{ name: own(givenName(g, (k.small || []).map((x) => firstName(x.name))) + " " + k.name.split(" ").slice(-1)[0]), gender: g, y: c.year }]); const x = k.log[k.log.length - 1]; if (x && x.k === "child") x.t = "had a " + (g === "f" ? "daughter" : "son") + ", " + F({ name: k.small[k.small.length - 1].name }); }
  return t;
}
/* somebody whose years nobody has written down yet lives through them now */
export function catchUp(c, k) { if (k.dead || k.age < 13 || (k.log || []).length || k.upto) return; k.upto = 1; const year = c.year, age = k.age; k.b = year - age; for (let a = 12; a < age; a++) { k.age = a; c.year = k.b + a; childYears(c, k, true); } k.age = age; c.year = year; if (k.pw >= 52 && age >= 24 && k.path !== "civilian" && k.rank < 4) { k.rank = 4; k.log.push({ y: year - rr(1, Math.max(1, age - 22)), t: "was made a Jonin", k: "rank" }); k.log.sort((x, y) => x.y - y.y); } }
export function lineOf(c, k) {
  if (k.age < 13 || k.dead) return ""; const P = { g: k.g || k.gender }, l = []; if (k.path === "civilian" || !k.rank) l.push(k.job ? "is " + k.job : "never became a shinobi"); else l.push(k.st === "out" ? k.job || "has stopped working as a shinobi" : "is a " + RANKS[Math.min(5, Math.max(2, k.rank))]); if (k.wed) l.push("is married to " + k.wed); const n = (k.small || []).length; if (n) l.push("has " + (n === 1 ? "one child" : ["", "", "two", "three", "four"][n] + " children"));
  return they(P).replace(/^./, (x) => x.toUpperCase()) + " " + (l.length > 1 ? l.slice(0, -1).join(", ") + " and " + l[l.length - 1] : l[0]) + ".";
}
onYear("grown children", (c, L) => {
  if (c.watching) return; (c.kids || []).forEach((k) => { if (k.dead || k.age < 12) return; catchUp(c, k); const t = childYears(c, k, true), x = (k.log || []).slice(-1)[0]; if (t && x && ["wed", "child", "rank", "out", "heart", "aim", "wound"].includes(x.k) && c.age >= 14) L.push({ txt: k.name + " " + x.t + ".", k: x.k === "wound" ? "b" : "g" }); });
});

/* ---- playing on as them ---- */
/* how many skill points an ordinary life has earned by then (tools/points.mjs) */
const EARNED = [[8, 1], [10, 3], [12, 7], [16, 16], [20, 21], [30, 33], [40, 43], [60, 60]], earnedAt = (a) => { for (let i = 1; i < EARNED.length; i++) { const [x0, y0] = EARNED[i - 1], [x1, y1] = EARNED[i]; if (a <= x1) return a <= x0 ? y0 : y0 + ((a - x0) / (x1 - x0)) * (y1 - y0); } return 60; };
export function settleLived(old, nc, k) {
  const age = nc.age, plain = k && k.path === "civilian", life = k || { name: nc.name, gender: nc.gender, age, pw: 0, path: "shinobi" }; if (age < 13) return; catchUp(old, life); if (!life.b) ready(old, life); const rank = plain ? 2 : nc.rank;
  /* the ranks, with the years in which they came */
  const at = (r) => ((life.log || []).find((x) => x.k === "rank" && x.t.toLowerCase().includes(RANKS[r].toLowerCase())) || {}).y || nc.birthYear + [0, 0, 12, 15, 22][r]; [2, 3, 4].filter((r) => r <= rank).forEach((r) => { nc.facts = nc.facts || []; nc.facts.push({ k: "rank", y: at(r), a: at(r) - nc.birthYear, r, to: rankLabel(nc, r) }); });
  if (rank >= 3) nc.chuninYears = Math.max(nc.chuninYears || 0, (rank >= 4 ? at(4) : nc.year) - at(3)); if (rank >= 4) nc.joninYears = Math.max(nc.joninYears || 0, nc.year - at(4)); nc.standing = cl((nc.standing || 45) + [0, 0, 0, 5, 12][Math.min(4, rank)]); nc.ryo += Math.max(0, age - 18) * [0, 1500, 2500, 5000, 9000][Math.min(4, rank)];
  /* what they are good at: not a little of everything. The two best skills go up, and the ones they never needed go down */
  if (age >= 18 && !plain) { const K = Object.keys(nc.stats).sort((a, b) => nc.stats[b] + (nc.apt[b] || 0) * 6 - nc.stats[a] - (nc.apt[a] || 0) * 6); K.slice(0, 2).forEach((q) => { nc.stats[q] = Math.min(92, nc.stats[q] + 9); }); nc.stats[K[2]] = Math.min(90, nc.stats[K[2]] + 4); K.slice(-3).forEach((q) => { nc.stats[q] = Math.max(14, nc.stats[q] - 5); }); }
  /* techniques: about one in two years, those that somebody with their releases and their rank would have learned */
  if (!plain) { const want = Math.min(16, Math.round((age - 12) * 0.5) + 2); for (let r = 1; r <= 5 && nc.jutsu.length < want + 4; r++) { const l = teachable(nc, r).filter((n) => !nc.jutsu.includes(n) && MOVES[n]); while (l.length && nc.jutsu.length < Math.round((want * r) / 4) + 4) nc.jutsu.push(l.splice(Math.floor(Math.random() * l.length), 1)[0]); } nc.jl = nc.jl || {}; nc.jutsu.forEach((n) => { if (!nc.jl[n] && MOVES[n]) nc.jl[n] = { p: pointsAt(n, age >= 34 && roll(40) ? 4 : age >= 24 ? 3 : 2), u: [] }; }); try { mendPractice(nc, nc.load); } catch (e) { /* they are only a little less practiced */ } }
  /* the trees, year by year, in the order in which somebody like that would have learned it. A third of it is left for you to decide */
  { const S = pointsOf(nc), now = { age: nc.age, year: nc.year, rank: nc.rank }, all = Math.round(earnedAt(age) * (plain ? 0.45 : 0.9)); S.n = 0; let had = 0; for (let a = 8; a <= age; a++) { nc.age = a; nc.year = nc.birthYear + a; nc.rank = Math.min(now.rank, a >= 22 ? 4 : a >= 15 ? 3 : a >= 12 ? 2 : 1); const due = Math.round(earnedAt(a) * (plain ? 0.45 : 0.9) * 0.68); S.n += due - had; had = due; for (let i = 0; i < 4; i++) { const b = bestFor(nc, 5).map((x) => x.s || x).find((s) => s && canPay(nc, s.id)); if (!b) break; S.n -= costOf(nc, b.id).n; gain(nc, [], b.id, true); } } Object.assign(nc, now); S.n += all - had; S.got = all; S.xp = 0; S.seen = null; nc.treeAsk = 1; }
  /* as strong as everybody said, and not stronger: what they never needed gives way first */
  if (!plain && age >= 18) { const most = Math.max(life.pw || 0, 30) + 3, K = Object.keys(nc.stats).sort((x, y) => nc.stats[y] - nc.stats[x]); for (let i = 0; i < 40 && power(nc) > most; i++) K.forEach((q, j) => { if (j > 1 || i > 24) nc.stats[q] = Math.max(12, nc.stats[q] - (j > 4 ? 2 : 1)); }); for (let i = 0; i < 40 && power(nc) < (life.pw || 0); i++) K.slice(0, /* what they are best at first, and the rest once that cannot get any better */ i < 16 ? 4 : 8).forEach((q) => { nc.stats[q] = Math.min(92, nc.stats[q] + 1); }); }
  /* the people at home */
  if (life.wed) { const y = ((life.log || []).find((x) => x.k === "wed") || {}).y || nc.year - 5, a = age + rr(-3, 3); nc.spouse = { name: life.wed, gender: nc.gender === "f" ? "m" : "f", age: Math.max(18, a), rel: rr(58, 86), alive: true, since: y }; try { spouseSetup(nc); } catch (e) { /* they get to know each other later */ }
    (life.small || []).forEach((x) => { const n = nc.year - x.y, kid = { name: x.name || own(givenName(x.gender) + " " + familyName(nc)), gender: x.gender, age: n, bond: rr(58, 84), trained: Math.max(0, Math.min(5, n - 6)), pw: 0 }; kid.pw = Math.max(4, Math.round(topAt(kid, n, { by: life.pw }) * 0.86)); kid.gift = childOf(nc); if (n >= 13) { kid.path = "shinobi"; kid.grad = x.y + 12; } nc.kids = (nc.kids || []).concat([kid]); }); try { settleGenes(nc); } catch (e) { /* faces are settled the next time */ } }
  /* the squad and the teacher they had, the others of their year, and what they have been through */
  try { formerSquad(nc, old, k); } catch (e) { if (typeof console !== "undefined") console.warn("no squad for an heir", e); }
  try { meetYear(nc); everyPeer(nc).filter((p) => p.alive !== false).slice(0, 5).forEach((p, i) => { p.rel = cl((p.rel || 40) + (i < 2 ? rr(20, 34) : rr(4, 14))); }); } catch (e) { /* they meet later */ }
  nc.mem = nc.mem || {}; if (roll(age >= 30 ? 45 : 15)) note(nc, "loss", {}); nc.lived = { from: age, job: life.job || null };
}
onHeir("the life they had already", (old, nc) => { const k = (old.kids || []).find((x) => x.name === nc.name); settleLived(old, nc, k); });
