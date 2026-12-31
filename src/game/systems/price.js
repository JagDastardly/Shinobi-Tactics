/* What somebody is worth to whoever brings them in. It is not a number that grows by itself: it is counted from what has happened, and everybody can read the bill.
     billOf(c)        yours: [{ k, t: what for, by: who pays, v }], the largest first. Written out in the Bingo Book and on the road (ui/bill.jsx)
     priceOf(c)       the sum of it, less what you have paid back
     priceTick(c, L)  after everything that could change it. It says so when it is much more than before, and what for
     worthOf(p)       the same for somebody else: how strong they are, and what they have done (systems/bynames.js)
     bountyFor(p)     what you are paid for them. Dead is the price, and alive is a quarter more (systems/hunt.js, faceDo; actions/battleOutcome.js)
   The scale is that of the missions (systems/cases.js, PAY): somebody of a rank is worth between one and two missions of that rank, because they are more dangerous. npm run economy looks whether that is still true
   c.price: { y: since when, rank: what you were when you left, more: [{ t, by, v }] for everything that a scene adds, seen: the last year in which anything new came, was } */
import { NAMED, newsItem } from "../data/shinobi.js";
import { DEEDS } from "../data/bynames.js";
import { SPIKES } from "../data/spikes.js";
import { P, money, power } from "../core/helpers.js";
import { addTitle } from "../world/kagelines.js";
import { tierOf } from "../core/grades.js";
import { lvlOf } from "../world/calendar.js";
import { namedVillage } from "../world/named.js";
import { vName2 } from "../world/incidents.js";
import { isKageId } from "../powers/arts.js";
import { ask, provide } from "./registry.js";

const K = 1000, Z = Object.fromEntries(DEEDS.map((d) => [d.k, d.z || 1])), round = (n) => Math.round(n / K) * K;
/* the first of something shocks everybody, and the twentieth does not */
const fewer = (n, l) => { let left = n, sum = 0; l.forEach(([m, v]) => { const k = Math.min(left, m); sum += k * v; left -= k; }); return sum; };
export const worthLvl = (n) => n * n * 40;
export const worthOf = (p) => { const l = Math.max(p.lvl || 0, p.pw || 0); return round(worthLvl(l) + (p.deeds || []).reduce((a, d) => a + (Z[d.k] || 1), 0) * (tierOf(l) === "S" ? 60 : 34) * K); };
export const bountyFor = (p) => (p.id ? round(p.lvl * p.lvl * 70) : worthOf(p));

const wanted = (c) => !!(c.rogue || c.wrongful) && !(c.madara && c.madara.phase === "cave");
const LEFT = [10, 20, 35, 80, 200, 420, 700], count = (n, one, many) => (n === 1 ? one : n + " " + many);
export function billOf(c) {
  if (!wanted(c)) return []; const home = vName2(c.homeland || c.village), S = c.price || {}, out = [], put = (k, t, v, by) => { if (v > 0) out.push({ k, t, v: round(v), by: by || home }); }, off = (c.road || {}).favors || 0;
  if (!c.rogue) { put("accused", "Accused of " + (c.wrongful.why || "something you did not do"), 160 * K); return out; }
  put("left", "Left the village without permission", LEFT[Math.min(6, S.rank === undefined ? c.rank || 0 : S.rank)] * K); put("strong", "Dangerous, by the way you fight", worthLvl(power(c)) * 0.6);
  put("kills", count(c.kills || 0, "One person is dead", "people are dead"), fewer(c.kills || 0, [[8, 22 * K], [20, 11 * K], [60, 5 * K], [999, 2 * K]]));
  (c.legendaryKills || []).filter((id) => NAMED[id]).slice(-4).forEach((id) => put("name:" + id, "Killed " + NAMED[id].name, lvlOf(c, id) * lvlOf(c, id) * 60 * (isKageId(id) ? 2 : 1), namedVillage(id) ? vName2(namedVillage(id)) : home));
  put("hunters", count(c.huntersBeaten || 0, "One group of hunters did not catch you", "groups of hunters did not catch you"), fewer(c.huntersBeaten || 0, [[6, 45 * K], [10, 20 * K], [99, 8 * K]])); const J = c.crimes || {}; put("jobs", count((J.C || 0) + (J.B || 0) + (J.A || 0) + (J.S || 0), "One crime for money", "crimes for money"), fewer(J.C || 0, [[8, 12 * K], [99, 3 * K]]) + fewer(J.B || 0, [[8, 30 * K], [99, 8 * K]]) + fewer(J.A || 0, [[8, 70 * K], [99, 20 * K]]) + fewer(J.S || 0, [[8, 180 * K], [99, 60 * K]]), "The merchants of five countries");
  put("dark", "Things that nobody forgives", (c.darkDeeds || 0) * 90 * K); put("beasts", count(((c.akatsuki || {}).taken || []).length, "One tailed beast is gone", "tailed beasts are gone"), ((c.akatsuki || {}).taken || []).length * 1500 * K, "Every village that had one"); if (c.akatsuki) put("cloak", "Seen in a black cloak with a red dawn on it", 600 * K, "The five great villages");
  if (c.spike && SPIKES[c.spike.k] && c.spike.k !== "none") put("spike", "Carries something forbidden: " + SPIKES[c.spike.k].n, 140 * K); (S.more || []).forEach((m, i) => out.push({ k: "more" + i, t: m.t, v: round(m.v), by: m.by || home })); if (c.oldPrice) put("old", "Older pages, from before the book was written anew", c.oldPrice);
  const quiet = Math.min(8, Math.max(0, c.year - (S.seen || c.year) - 2)), sum = out.reduce((a, x) => a + x.v, 0); out.sort((a, b) => b.v - a.v);
  if (quiet) out.push({ k: "quiet", t: "Nobody has seen you for " + (quiet + 2) + " years, and they are looking for others now", v: -round(sum * quiet * 0.04), by: home }); if (off) out.push({ k: "favors", t: "You have helped them in secret", v: -round(sum * Math.min(0.4, off * 0.07)), by: home }); return out;
}
export const priceOf = (c) => Math.max(0, billOf(c).reduce((a, x) => a + x.v, 0) - (((c.road || {}).cut && c.road.paid) || 0));
/* something that a scene adds. by: who pays it */
export function putUp(c, t, v, by) { const S = c.price || (c.price = { y: c.year, rank: c.rank || 0, more: [] }); (S.more = S.more || []).push({ t, v, by: by || null, y: c.year }); S.seen = c.year; }
const MARKS = [1e6, 2.5e6, 5e6, 10e6, 20e6];
export function priceTick(c, L) {
  if (!wanted(c)) return; const first = !c.price, S = c.price || (c.price = { y: c.year, rank: Math.max(c.rank || 0, 0), more: [] }), had = c.bounty || 0; if (first) { S.seen = c.year; S.was = {}; }
  const B = billOf(c), sum = priceOf(c), was = S.was || {}, now = Object.fromEntries(B.map((x) => [x.k, x.v])), news = B.filter((x) => x.v > (was[x.k] || 0) && !["strong", "quiet", "favors"].includes(x.k)); if (news.length) S.seen = c.year; S.was = now; c.bounty = Math.round(sum / K) * K;
  if (first && c.bountyLog && had > 0) { delete c.bountyLog; if (had !== c.bounty) P(L, "The Bingo Book has been written anew, and every price in it was counted again. There is " + money(c.bounty) + " on your head now, and you can read what for.", "n"); S.mark = MARKS.filter((m) => c.bounty >= m).pop() || 0; return; }
  if (first) { S.mark = 0; }
  const up = c.bounty - had; if (up >= 60000 && !first) { const w = news.slice(0, 2).map((x) => x.t.charAt(0).toLowerCase() + x.t.slice(1)); P(L, "There is more money on your head: " + money(c.bounty) + " now, " + money(up) + " more than before." + (w.length ? " The book says why: " + w.join(", and ") + "." : ""), "b"); }
  const mark = MARKS.filter((m) => c.bounty >= m).pop() || 0; if (mark > (S.mark || 0)) { S.mark = mark; if (mark >= 2.5e6) newsItem(c, "There is more than " + money(mark) + " on the head of " + c.name + (c.epithet ? ", " + c.epithet : "") + " now.", "BINGO BOOK", mark >= 5e6); if (mark >= 10e6) addTitle(c, "Worth " + money(mark)); }
}
provide("priceTick", priceTick); provide("worthOf", worthOf); provide("putUp", putUp); void ask;
