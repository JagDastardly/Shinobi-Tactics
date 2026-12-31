/* Courting: you choose who you want to be with, get to know them, ask them, and marry them, from the first cup of tea to the wedding.
     canCourt(c, x)      whether the one on the page of a person can be courted. x comes from systems/people.js
     pool(c)             everybody you know who could become more than a friend, the likeliest first: [{ n, p, g, b, temper, clan, vid, k }]
     start(c, L, n)      from now on it is this one. One at a time
     loveOf(c)           the one it is about, or null: { n, p, k, rel, step: 0 getting to know each other, 1 together, 2 married in secret }
     reasons(c, x)       what speaks for you and what stands between you: { n: how much in all, good: [...], bad: [...] }, each { k, w, t }
     meet(c)             a day together (scene woo:meet)       places(c), meetNew(c, k)   somebody new (woo:new)
     tellOdds, tell(c)   you say how you feel (woo:tell)       askOdds, propose(c)        you ask them to marry you (woo:ask)
     marry(c, L)         the wedding. Every other way to marry in the game ends here as well
     letGo(c, L)         it was never more than that
   What is kept: c.woo = { n, y: since, m: days together, last: the last year, yr, t: how often in that year, no, nay: the year in which they said no } and
     c.wooM = { name: { w: { way: 2 loves it, 1 likes it, 0 does not }, m, gift, at: where you met, blind: 1 if they do not know who you are, told: 1 if you have told them } }, c.wooEv: the events there have been.
   Being together is c.crush and marriage is c.spouse, as it always was, so everything else in the game knows them.
   Who suits you follows from who both of you are: temperament, traits, what you have done to each other, what others say, clans, wars, and whether you have a village.
   Somebody in a village has a lot to lose if you are a missing-nin. Other missing-nin and the people of an organization do not.
   Everybody here is at least eighteen (GROWN), about as old as you are, and nobody is of your family or a student of yours. The words are in data/courting.js and data/courtingEvents.js */
import { AGAINST, ASKED, CLOSER, CUSTOM, CUSTOM_ROAD, DISH, FEEL, FOR, NO, PLACES, PRESENTS, SPOT, TASTE, WAYS, WILDSPOT, YES } from "../data/courting.js";
import { EVENTS, GONE } from "../data/courtingEvents.js";
import { TEMPERS } from "../data/gifts.js";
import { VILLAGES } from "../data/villages.js";
import { NAMED_ID_BY_NAME, newsItem } from "../data/shinobi.js";
import { isWoman } from "../data/looks.js";
import { clanPerson } from "../core/clanfolk.js";
import { couldLove, other, partnerOf } from "../core/drawn.js";
import { placeOf } from "../core/facts.js";
import { P, cl, money, pick, power, roll, rr } from "../core/helpers.js";
import { settleGenes } from "../core/kin.js";
import { fit, leanOf } from "../core/lean.js";
import { chimes } from "../core/mind.js";
import { hasTime, spendTime } from "../core/time.js";
import { firstName } from "../core/text.js";
import { linksOf, tie, tieOf, untie, web, webPerson } from "../core/web.js";
import { base, exists, likeOf, roadAt } from "../core/where.js";
import { clanAt, like, mineOf as myClan } from "../clans/realm.js";
import { bornClan } from "../clans/ladder.js";
import { fameTier, folkVillageName } from "../life/folk.js";
import { clanRelOf, setClanRel } from "../world/chronicle.js";
import { fighting, press } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { memoryOf, remember } from "../world/memory.js";
import { ring, sway, taught, young } from "./bonds.js";
import { everywhere } from "./cast.js";
import { spouseSetup } from "./family.js";
import { natureOf } from "./matches.js";
import { mineOf as myOrg, leads } from "./ownOrg.js";
import { ADJ, everyPeer, jot } from "./peers.js";
import { everybody } from "./people.js";
import { ask, onYear, provide } from "./registry.js";
import { nowOf, person, taken } from "./roots.js";
import { odds, oddsWord, personOf, queueScene, scenes, tryOdds } from "./scenes.js";

export const GROWN = 18;
const F = (n) => firstName(n || ""), up = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1), alive = (p) => !!p && p.alive !== false && !p.dead;
const hash = (s) => { let h = 7; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; h ^= h >>> 13; h = Math.imul(h, 2654435761) >>> 0; return (h ^ (h >>> 15)) >>> 0; };
const NUM = ["", "a year", "two years", "three years", "four years", "five years", "six years", "seven years", "eight years", "nine years", "ten years"];
const sexOf = (p) => (/^[mf]$/.test(p.gender || "") ? p.gender : /^[mf]$/.test(p.g || "") ? p.g : isWoman(p.name) ? "f" : "m");
const temperIn = (p) => (p.mind && p.mind.temper) || p.adult || p.temper || null, temperFor = (p) => temperIn(p) || TEMPERS[hash(p.name) % TEMPERS.length];
const relIn = (p) => (typeof p.rel === "number" ? p.rel : typeof p.bond === "number" ? p.bond : null);

/* ---------- who it is about ---------- */
const item = (c, p, as) => (p && p.name ? { n: p.name, p, as: as || "", g: sexOf(p), b: typeof p.b === "number" ? p.b : typeof p.by === "number" ? p.by : typeof p.age === "number" ? c.year - p.age : c.year - (c.age || 0), temper: temperFor(p), clan: p.clan && p.clan !== "Civilian-born" ? p.clan : null, vid: p.vid || p.fromVid || c.village } : null);
const loves = (c, n) => [c.crush, c.spouse].find((q) => q && q.name === n) || null;
/* every record of one person: a classmate, somebody of your street, somebody you have fought */
const recs = (c, n) => [loves(c, n)].concat(everywhere(c, n)).filter((p, i, l) => p && l.indexOf(p) === i);
export const relWith = (c, n) => { const p = loves(c, n) || personOf(c, n); return p ? relIn(p) || 0 : 0; };
function closer(c, n, by) { const to = cl(relWith(c, n) + Math.round(by)); recs(c, n).forEach((p) => { if (typeof p.rel === "number" || typeof p.bond !== "number") p.rel = to; else p.bond = to; }); return to; }
/* what you have found out about them. Looking at it does not write anything */
const NOTHING = { w: {}, m: 0 }, seenOf = (c, n) => (c.wooM || {})[n] || NOTHING, noted = (c, n) => { const M = c.wooM || (c.wooM = {}); return M[n] || (M[n] = { w: {}, m: 0 }); };
/* where they stand: with a village, without one, or in the same organization as you */
export function kindOf(c, x) {
  const p = x.p, o = myOrg(c), out = !!p.rogue || p.st === "rogue" || nowOf(c, x.n).st === "rogue"; if (o && (p.org === o.id || (o.folk || []).includes(x.n))) return "org";
  if (c.rogue) return out ? "rogue" : p.road ? "town" : "left"; if (out) return "hide"; return (p.road ? c.village : x.vid) === c.village ? "home" : "away";
}
/* somebody by name, with everything that any of their records knows */
export function lookUp(c, n) {
  const L = loves(c, n), l = everywhere(c, n), p = L || personOf(c, n) || l[0], x = item(c, p); if (!x) return null; const q = l.filter((z) => z !== p);
  q.forEach((z) => { if (!temperIn(p) && temperIn(z)) x.temper = temperIn(z); if (typeof p.b !== "number" && typeof z.b === "number") x.b = z.b; if (!x.clan && z.clan && z.clan !== "Civilian-born") x.clan = z.clan; if (!p.vid && z.vid) x.vid = z.vid; });
  x.p = q.reduce((a, z) => ({ ...z, ...a, rogue: a.rogue || z.rogue, st: a.st || z.st, org: a.org || z.org, road: a.road || z.road, role: a.role || z.role, id: a.id || z.id }), { ...p }); x.k = kindOf(c, x); return x;
}
const busy = (c, n) => { const l = everywhere(c, n), w = l.map((p) => p.wed).find((q) => q && q !== c.name); return w || (linksOf(c, n).find((q) => ["wed", "love"].includes(q.k) && q.o !== c.name) || {}).o || null; };
const FAR = ["held", "lost", "away", "down", "dead"];
/* why it cannot be this one, or null */
function barred(c, x, A) {
  const p = x.p, a = c.year - x.b, y = (A || everybody(c))[x.n]; if (!alive(p) || x.n === c.name) return "gone"; if ((c.age || 0) < GROWN || a < GROWN) return "young"; if (!young(c, x.b)) return "age"; if ((p.id && !p.role) || p.canon || NAMED_ID_BY_NAME[x.n]) return "story";
  if ((y && (y.fam || y.court)) || p.kin === 1 || p.half || clanPerson(c, x.n) || (x.clan && x.clan === c.clan) || ["sib", "par", "clan"].includes(x.as)) return "family"; if (taught(c, x.n) || p.pupil || (c.sensei && c.sensei.name === x.n) || [].concat(c.students || [], c.formerStudents || [], c.wards || []).some((q) => q && q.name === x.n)) return "taught";
  if (FAR.includes(nowOf(c, x.n).st) || p.st === "held") return "away"; if (p.rv && p.rv.k === "nemesis" && !p.rv.over) return "enemy"; return null;
}
export const canCourt = (c, x) => { if (!x || x.me || !x.alive || (c.age || 0) < GROWN || c.jail || c.spouse || c.crush || (c.woo && c.woo.n === x.n)) return false; const q = lookUp(c, x.n); return !!q && relIn(q.p) !== null && relIn(q.p) >= 12 && !seenOf(c, x.n).self && !barred(c, q); };
export function pool(c) {
  if ((c.age || 0) < GROWN || c.jail) return []; const out = [], had = new Set([c.name, (c.crush || {}).name, (c.spouse || {}).name, (c.woo || {}).n]), A = everybody(c), G = c.wooG || "";
  const put = (x, least) => { if (!x || had.has(x.n)) return; had.add(x.n); const r = relIn(x.p); if (r === null || r < least || barred(c, x, A) || busy(c, x.n) || !couldLove(x.n, x.g, c.gender) || (G && x.g !== G) || seenOf(c, x.n).self) return; x.k = kindOf(c, x); if (x.k === "left" && r < 40) return; x.s = chimes(c, leanOf({ temper: x.temper })) + r / 16; out.push(x); };
  ring(c).forEach((q) => { const x = item(c, q.p, q.as); if (x) { x.b = q.b; x.temper = q.temper || x.temper; put(x, c.rogue ? 40 : 12); } });
  [].concat(c.foes || [], c.strays || [], everyPeer(c), Object.values((c.web || {}).p || {})).forEach((p) => put(item(c, p), 30)); return out.sort((a, b) => b.s - a.s);
}
export function loveOf(c) {
  if ((c.age || 0) < GROWN) return null; const s = c.spouse; if (s && !s.hidden) return null; const n = s ? s.name : c.crush ? c.crush.name : (c.woo || {}).n; if (!n) return null; const x = lookUp(c, n); return x && c.year - x.b >= GROWN ? { ...x, rel: relWith(c, n), step: s ? 2 : c.crush ? 1 : 0 } : null;
}
const mine = (c) => { const x = loveOf(c); if (x && (!c.woo || c.woo.n !== x.n)) c.woo = { n: x.n, y: c.year, m: 0, last: c.year }; return x; };

/* ---------- what speaks for you, and what stands between you ---------- */
const has = (c, id) => (c.traits || []).some((t) => t.id === id), SOFT = ["merciful", "gentle"], WILD = ["reckless", "blunt", "greedy"], KINDLY = ["gentle", "merciful", "loyal", "patient"];
/* [trait, which line, how much, who does not mind it] */
const LIKED = [["charming", "charming", 1.4], ["silver", "silver", 1.2], ["beloved", "beloved", 1.4], ["coolhead", "cool", 0.8], ["leader", "lead", 0.8]];
const DISLIKED = [["cold", "cold", -2.2, ["blunt", "suspicious", "reckless"]], ["drinker", "drink", -1.6, ["reckless"]], ["gambler", "dice", -1.3, ["greedy", "reckless"]], ["proud", "proud", -1.5, ["charming"]], ["temper", "temper", -1.4, ["reckless", "stubborn"]], ["grudge", "grudge", -0.9, ["jealous", "suspicious"]], ["outcast", "outcast", -1, SOFT.concat("curious")], ["haunted", "haunted", -0.7, SOFT.concat("loyal")]];
/* somebody close to them has died by your hand */
const killedOf = (c, n) => { const l = new Set(linksOf(c, n, 1).filter((q) => ["family", "wed", "love", "friend"].includes(q.k)).map((q) => q.o)); return l.size ? (c.facts || []).find((f) => f.k === "kill" && f.who && l.has(f.who)) || null : null; };
export function reasons(c, x) {
  const l = [], s = chimes(c, leanOf({ temper: x.temper })), M = seenOf(c, x.n), put = (k, w, t, W) => { if (w) l.push({ k, w, t: words(c, x, t, W) }); }, kindly = (c.traits || []).map((t) => t.id).find((id) => KINDLY.includes(id));
  if (Math.abs(s) >= 1) put("fit", Math.max(-3, Math.min(3, s * 0.9)), s > 0 ? FOR.fit : AGAINST.fit);
  LIKED.forEach(([id, k, w]) => { if (has(c, id)) put(k, w, FOR[k]); }); DISLIKED.forEach(([id, k, w, ok]) => { if (has(c, id) && !ok.includes(x.temper)) put(k, w, AGAINST[k]); }); if (kindly && !WILD.includes(x.temper)) put("kindness", 0.9, FOR.kindness, { adj: ADJ[kindly] || kindly });
  const st = c.standing || 0, inf = c.infamy || 0; if (["home", "away"].includes(x.k)) { if (st >= 68) put("name", 1.3, FOR.name); else if (st <= 24) put("name", -1.4, AGAINST.name); }
  if (x.k === "left") put("wanted", x.temper === "loyal" ? -3.6 : x.temper === "suspicious" ? -3.2 : ["reckless", "curious"].includes(x.temper) ? -1.4 : -2.5, AGAINST.wanted); if (x.k === "hide") put("treason", x.temper === "reckless" ? -1 : -2, AGAINST.treason); if (x.k === "away") put("far", -0.5, AGAINST.far);
  if (x.k === "rogue") put("both", 2.6, FOR.both); if (x.k === "org") put("days", 1.9, FOR.days); if (x.k === "town") { if (M.blind) put("blind", -0.6, AGAINST.blind); else if (M.told) put("told", 1.2, FOR.told); }
  if (c.rogue && inf >= 50 && x.k !== "left") { if (WILD.includes(x.temper)) put("famed", 1, FOR.famed); else if (SOFT.includes(x.temper) && !M.blind) put("infamy", -1.2, AGAINST.infamy); }
  if (x.k === "away" && fighting(c, c.village, x.vid)) put("war", -2.6, AGAINST.war); const R = x.clan && c.clan ? clanRelOf(c, c.clan, x.clan) : null, rk = R ? R.kind : ""; if (rk === "feud") put("feud", -2.4, AGAINST.feud); else if (rk === "rivalry") put("rivals", -1, AGAINST.rivals); else if (["alliance", "marriage"].includes(rk)) put("ties", 1.2, FOR.ties);
  const K = killedOf(c, x.n); if (K) put("killed", -4.5, AGAINST.killed, { who: K.who }); if (linksOf(c, x.n).some((q) => q.k === "saved" && q.o === c.name)) put("saved", 1.8, FOR.saved);
  const mem = memoryOf(c, x.n).reduce((a, m) => a + (m.w || 0), 0); if (mem >= 5) put("past", Math.min(2.2, mem * 0.14), FOR.past); else if (mem <= -4) put("past", Math.max(-3, mem * 0.3), AGAINST.past);
  sway(c, x.n).filter((q) => q.n !== c.name).slice(0, 2).forEach((q) => put("word", q.good ? 0.8 : -0.8, (q.good ? FOR : AGAINST).word, { who: q.n })); if (linksOf(c, x.n).some((q) => q.k === "ex" && q.o === c.name)) put("ex", -1, AGAINST.ex);
  const by = (f) => l.filter(f).sort((a, b) => Math.abs(b.w) - Math.abs(a.w)); return { n: Math.max(-8, Math.min(8, l.reduce((a, q) => a + q.w, 0))), good: by((q) => q.w > 0), bad: by((q) => q.w < 0) };
}
/* how somebody feels about you, as a sentence. Before you have spent a day together, nobody is in love: a good friend is a good friend */
export const feelNow = (c, x) => { const r = relWith(c, x.n), t = FEEL.filter((q) => (seenOf(c, x.n).m || c.crush || c.spouse ? r : Math.min(r, 60)) >= q[0]).pop()[1]; return F(x.n) + " " + t.charAt(0).toLowerCase() + t.slice(1) + "."; };

/* ---------- words ---------- */
const HIDDEN = ["town", "rogue", "org", "left", "hide"], road = (x) => HIDDEN.includes(x.k), /* halfway between two villages there is no wall and no tower */ wild = (x, k) => road(x) || (x.k === "away" && ["risk", "walk", "gift"].includes(k)), own = (f) => (/s$/.test(f) ? f + "'" : f + "'s");
/* what you could tell somebody you trust. It is always something that is true */
export function secretOf(c, x) {
  if (x.k === "town" && seenOf(c, x.n).blind) return "who you really are"; const P0 = c.parents || {}, l = [], sis = c.sibling || {}, dead = [[P0.m, "your mother"], [P0.f, "your father"], [c.sibling, "your " + ((sis.g || sis.gender) === "f" ? "sister" : "brother")]].find(([p]) => p && p.name && !alive(p) && p.st !== "rogue"), mate = (c.team || []).concat(c.gone || []).find((p) => p && p.name && !alive(p) && !p.shop);
  if (c.rogue && x.k !== "left") l.push("why you left " + vName2(c.village)); if (mate) l.push("about the day " + F(mate.name) + " died"); if (dead) l.push("about the day " + dead[1] + " died"); if ((c.kills || 0) > 0) l.push("about the first person you killed"); if (!l.length) l.push("what you are most afraid of"); return l[((seenOf(c, x.n).m || 0) + (c.birthYear || 0)) % l.length];
}
function words(c, x, t, W) {
  const f = F(x.n), she = x.g === "f", region = likeOf(c, base(c)), spot = (wild(x, "walk") ? WILDSPOT : SPOT)[region] || WILDSPOT.konoha, o = myOrg(c), mate = (c.team || []).find((q) => alive(q) && q.name !== x.n), left = x.p.left ? c.year - x.p.left : 0, M = { f, fs: own(f), n: x.n, he: she ? "she" : "he", him: she ? "her" : "him", his: she ? "her" : "his", himself: she ? "herself" : "himself", He: she ? "She" : "He", Him: she ? "Her" : "Him", His: she ? "Her" : "His",
    v: vName2(x.k === "left" ? x.vid || c.village : c.village), V: exists(c, x.vid) ? vName2(x.vid) : "far away", o: o ? o.n : "", oc: o && o.leader && o.leader !== c.name ? o.leader : "the leader", town: roadAt(c)[1], pl: placeOf(c), spot, Spot: up(spot), dish: DISH[region] || DISH.konoha, mate: mate ? F(mate.name) : "a friend", kills: c.kills || 0, ago: left > 0 ? (NUM[left] || left + " years") + " ago" : "this year", ...(W || {}) };
  return String(t || "").replace(/\{(\w+)\}/g, (m, k) => (M[k] === undefined ? m : M[k])).replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase());
}
const grew = (d) => " " + CLOSER.find((q) => d >= q[0])[1];
const andL = (l, w) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + (w || " and ") + l[l.length - 1]), kept = (M, v) => Object.keys(M.w).filter((k) => M.w[k] === v && WAYS[k]).map((k) => WAYS[k].like);
/* what you have found out about somebody so far, for the page and for the scenes */
export const tasteOf = (c, n) => ({ likes: kept(seenOf(c, n), 2), not: kept(seenOf(c, n), 0) });
export const knowsTemper = (c, x) => relWith(c, x.n) >= 48 || seenOf(c, x.n).m >= 2;
const about = (c, x) => { const { likes, not } = tasteOf(c, x.n); return words(c, x, [knowsTemper(c, x) ? "{f} is " + (ADJ[x.temper] || x.temper) + "." : "", likes.length ? "{He} likes " + andL(likes) + (not.length ? ", and does not like " + andL(not, " or ") : "") + "." : not.length ? "{He} does not like " + andL(not, " or ") + "." : ""].filter(Boolean).join(" ")); };

/* ---------- a day together ---------- */
const PER = { home: 2, away: 2, left: 2, hide: 2, town: 3, rogue: 3, org: 3 };
export const timesLeft = (c, x) => PER[x.k] - (c.woo && c.woo.n === x.n && c.woo.yr === c.year ? c.woo.t || 0 : 0);
export const meetBlock = (c, x) => (timesLeft(c, x) < 1 ? "Enough for this year" : !hasTime(c, "people") ? "No People actions left" : null);
/* 2: loves it, 1: likes it, 0: does not. Two thirds of it come from the temperament, and the rest is different in everybody */
export function tasteFor(x, w) { const [yes, no] = TASTE[x.temper] || TASTE.patient, h = hash(x.n + "|" + w) % 100, i = yes.indexOf(w), j = no.indexOf(w); if (i >= 0) return i === hash(x.n) % 3 && h < 50 ? 1 : 2; if (j >= 0) return h < 78 ? 0 : 1; return h < 14 ? 2 : h > 91 ? 0 : 1; }
function waysNow(c, x) {
  const M = seenOf(c, x.n), all = Object.keys(WAYS).filter((k) => !(WAYS[k].cost && (c.ryo || 0) < WAYS[k].cost) && !(k === "help" && ["left", "hide", "away"].includes(x.k))), seed = hash(x.n + c.year + "/" + ((c.woo || {}).m || 0)), deck = all.map((k) => [k, (hash(k + seed) % 100) / 100 + (M.last === k ? -0.7 : 0) + (M.w[k] === 2 ? 0.16 : 0)]).sort((a, b) => b[1] - a[1]).map((q) => q[0]), l = deck.slice(0, 3);
  /* one of the three is something they love, so that nobody has to guess in vain */ if (!l.some((k) => tasteFor(x, k) === 2)) { const k = deck.find((q) => tasteFor(x, q) === 2); if (k) l[2] = k; } return l;
}
const FIGHTS = ["veteran", "teacher", "guard", "medic"], civ = (x) => !(x.p.rank > 0 || x.p.lvl > 14 || x.p.pw > 14 || FIGHTS.includes(x.p.role) || ["peer", "mate"].includes(x.as));
export function meet(c) { const x = mine(c); if (!x || meetBlock(c, x) || !queueScene(c, "woo:meet", { name: x.n, ways: waysNow(c, x) })) return false; spendTime(c, "people"); c.woo = { ...c.woo, yr: c.year, t: (c.woo.yr === c.year ? c.woo.t || 0 : 0) + 1 }; return true; }
/* how much a day brings: what it was, and everything that speaks for you or against you */
const warm = (c, x) => Math.max(0.42, Math.min(1.5, 1 + reasons(c, x).n * 0.09));
const met = (c, x) => { const M = noted(c, x.n); M.m += 1; if (c.woo && c.woo.n === x.n) { c.woo.m = (c.woo.m || 0) + 1; c.woo.last = c.year; } return M; };
const MEM = { talk: "You talked with me until the morning", food: "You had two bowls with me", train: "You did not go easy on me", walk: "You showed me a place you like", gift: "You brought me a present for no reason", help: "You did my work with me", truth: "You told me something that few people know", risk: "You did something with me that was not allowed", tease: "You made me laugh until I cried", quiet: "You sat with me, and did not have to talk" };
function spend(c, L, s, k) {
  const x = lookUp(c, s.name), W = WAYS[k], v = tasteFor(x, k), secret = secretOf(c, x), M = met(c, x), key = v === 2 ? "y" : v ? "o" : "n", list = k === "train" && civ(x) ? W["c" + key] : (wild(x, k) && W["r" + key]) || W[key], fresh = M.w[k] === undefined, told = M.said || (M.said = {}), i = told[k + key] || 0; told[k + key] = i + 1; M.w[k] = v; M.last = k; s.end = k; if (W.cost) c.ryo -= W.cost;
  const d = v === 2 ? rr(13, 17) * warm(c, x) : v ? rr(8, 11) * warm(c, x) : rr(-3, 1), was = relWith(c, x.n); let now = closer(c, x.n, d), more = ""; if (k === "truth" && M.blind && c.rogue) { M.blind = 0; if (v) M.told = 1; else now = closer(c, x.n, -8); more = v ? " {He} knows now that you are a missing-nin, and has stayed." : " {He} knows now that you are a missing-nin, and is afraid."; }
  P(L, words(c, x, list[i % list.length], { gift: PRESENTS[(hash(x.n) + (M.m || 0)) % PRESENTS.length], secret }) + words(c, x, more || (fresh && v === 2 ? " You know now that {he} likes " + W.like + "." : "")) + grew(now - was || Math.round(d)), v ? "g" : "n"); if (v === 2 && roll(34)) remember(c, x.n, MEM[k], 3);
  /* whoever has something to lose can be seen with you */
  if (x.k === "left" && roll(cl(5 + (c.infamy || 0) * 0.2, 5, 24))) { c.infamy = cl((c.infamy || 0) + 2); closer(c, x.n, -3); P(L, words(c, x, "On the way back a patrol of {v} saw you from far away. They know that you come here, and {f} was afraid all night."), "b"); } if (x.k === "hide" && roll(10)) { c.standing = cl((c.standing || 0) - 4); P(L, "Somebody has seen you with a missing-nin, and has told others. Your standing has gone down.", "b"); }
}
const WHEN = { home: ["A free afternoon", "The two of you have the rest of the day for yourselves."], away: ["Two days at the border", "You have met halfway, and both of you have to go back tomorrow."], left: ["Outside the wall", "{f} has come out to you, and has to be back before it gets light."], hide: ["Far from the village", "Nobody may know that you are here. You have until tomorrow."], town: ["A quiet day in {town}", "Nobody is looking for you today, and nothing has to be done."], rogue: ["A day of rest", "You are staying where you are today, and nobody is looking for you."], org: ["A day without orders", "There is no work for the two of you today."] };
/* the pictures: where you meet, and how each kind of day looks. @spot is the beautiful place of the country */
const MEETS = { home: "land ~|evening||me 350,p 650 <|", away: "land inn|day||me 350,p 650 <|table 500 404 90", left: "land wild|night|lamp 790 190 18|me 350,p 640 <|", hide: "land river|night||me 350,p 640 <|", town: "land village|day||me 350,p 650 <|", rogue: "land forest|day||me 350,p 650 <|fire 500 404 54", org: "land mine|day|lamp 500 180 22|me 350,p 650 <|" };
const DAYS = { talk: "home|night|lamp 700 180 20|me 340 content sit,p 650 < sit|table 500 404 90,cups 490 330 36", food: "shop|evening||me 340 content,p 650 <|table 500 404 90,bowl 440 330 40,bowl 560 330 40", train: "land train|day||me 330 resolved,p 670 <|", walk: "land @spot|evening||me 380 content,p 590 <|", gift: "home|day||me 350,p 640 <|bundle 500 404 44", help: "home|day||me 340,p 650 <|box 500 404 60,box 780 404 50", truth: "home|night|candle 500 330 40|me 350 thinking sit,p 640 < sit|table 500 404 90", risk: "land village|night|moon 790 180 60,roof 500 400 940|me 380 glad,p 590 <|", tease: "land market|day||me 350 glad,p 640 <|", quiet: "land river|evening||me 390 content sit,p 580 < sit|" };
const NIGHTS = { talk: "land forest|night||me 360 content sit,p 640 < sit|fire 500 404 64", food: "land forest|evening||me 350,p 650 <|fire 500 404 60,pot 500 340 50", help: "land wild|day||me 350,p 640 <|bundle 500 404 60", gift: "land forest|day||me 360,p 630 <|bundle 500 404 40", truth: "land forest|night||me 370 thinking sit,p 630 < sit|fire 500 404 54", risk: "land harbor|night|moon 790 180 60|me 390 glad,p 590 <|boat 500 412 200", tease: "land forest|day||me 350 glad,p 640 <|" };
const VIEW = { konoha: "pass", suna: "dunes", kiri: "harbor", kumo: "pass", iwa: "gorge", ame: "village", taki: "river", kusa: "bamboo", yu: "springs", oto: "fields", uzu: "harbor", yuki: "snow", iron: "snow" }, face = (line, m) => line.replace(/(p \d+ <)( (?!sit|low|wave|back|\d)[a-z]+)?/, "$1 " + m).replace(/p bed [a-z]+/, "p bed content");
const dayPic = (c, x, k, v) => face(((wild(x, k) && NIGHTS[k]) || DAYS[k] || MEETS[x.k]).replace("@spot", wild(x, k) ? "wild" : VIEW[likeOf(c, base(c))] || "wild"), ["guarded", "content", "glad"][v === undefined ? 1 : v]);

/* ---------- somebody new ---------- */
const MET = { tea: "at the tea house", ground: "at the training ground", ward: "at the hospital", archive: "in the library", market: "on the market", border: "at the border inn", tavern: "in a harbor tavern", den: "in a hideout" };
export function places(c) {
  if ((c.age || 0) < GROWN || c.jail) return []; const o = myOrg(c), l = c.rogue ? ["tavern", "town", "den"] : ["tea", "ground", "ward", "archive", "market", "border"]; if (o) l.unshift("org");
  return l.map((k) => ({ k, n: k === "org" ? o.n : PLACES[k].n, s: PLACES[k].s, no: (c.wooP || {})[k] === c.year ? "You were there this year" : !hasTime(c, "people") ? "No People actions left" : null }));
}
/* a person who could be there. A missing-nin the world knows already comes before somebody it has to make up */
function stranger(c, k) {
  const D = PLACES[k], G = c.wooG || (roll(96) ? other(c.gender) : c.gender), span = c.age < 30 ? 5 : 8;
  if (D.k === "rogue" && roll(60)) { const l = (c.strays || []).filter((p) => alive(p) && p.rogue && !p.st && !p.friend && !p.org && relIn(p) === null && sexOf(p) === G && !barred(c, item(c, p)) && !busy(c, p.name) && couldLove(p.name, sexOf(p), c.gender)); if (l.length) { const p = pick(l); p.friend = 1; return webPerson(c, p.name) || (web(c).p[p.name] = { name: p.name, g: sexOf(p), gender: sexOf(p), b: p.b, vid: p.vid, clan: p.clan || null, temper: temperFor(p), rank: 3, lvl: p.lvl || 40, alive: true, rogue: true, st: "rogue", left: p.left || c.year - 2, at: "", rel: 20 }); } }
  const no = taken(c), all = VILLAGES.filter((v) => exists(c, v.id)).map((v) => v.id), shin = D.shin === 1 || (D.shin && roll(D.shin)), j = !shin || k === "ward" ? pick(D.j || ["is a clerk"]) : null, vid = D.k === "away" ? pick(all.filter((v) => v !== c.village && !fighting(c, c.village, v))) || pick(all) : ["town", "org"].includes(D.k) ? base(c) : D.k === "rogue" ? pick(all) : c.village; let w = null;
  for (let i = 0; i < 60 && !w; i++) { const q = person(c, { g: G, b: c.year - Math.max(GROWN, c.age + rr(-span, span)), vid, temper: roll(72) ? pick(D.t) : pick(TEMPERS), keep: 1, civ: !shin, clan: ["town", "rogue", "org"].includes(D.k) || !shin ? null : undefined, ...(j ? { job: j } : {}) }, no); if (couldLove(q.name, q.g, c.gender) && (!q.clan || q.clan !== c.clan)) w = q; else delete web(c).p[q.name]; }
  if (!w) return null; if (j) w.job = j; if (D.k === "rogue") Object.assign(w, { rogue: true, st: "rogue", left: c.year - rr(1, 6), at: "" }); if (["town", "org"].includes(D.k)) w.road = 1; if (D.k === "org") { w.org = myOrg(c).id; w.rank = Math.max(3, w.rank); } return w;
}
export function meetNew(c, k) {
  const D = PLACES[k], q = places(c).find((z) => z.k === k); if (!D || !q || q.no) return false; const had = c.wooAt || {}, l = D.at.map((s, i) => [s, i]).filter(([s]) => !s.need || (s.need === "inf" && (c.infamy || 0) >= 25)).sort((a, b) => (had[k + a[1]] || 0) - (had[k + b[1]] || 0) || Math.random() - 0.5), [S, i] = l[0], w = stranger(c, k); if (!w) return false; if (S.j) w.job = S.j;
  if (!queueScene(c, "woo:new", { name: w.name, at: k, i })) return false; spendTime(c, "people"); c.wooP = { ...(c.wooP || {}), [k]: c.year }; c.wooAt = { ...had, [k + i]: c.year }; const M = noted(c, w.name); M.at = k; if (D.blind) M.blind = 1; tie(c, c.name, w.name, "crush", "You met " + (k === "org" ? "in " + myOrg(c).n : k === "town" ? "in " + roadAt(c)[1] : MET[k]) + " in " + c.year, { h: 0 }); return true;
}

/* ---------- it is this one ---------- */
export function start(c, L, n, quiet) {
  if ((c.age || 0) < GROWN || c.spouse || c.crush) return false; const x = lookUp(c, n); if (!x || barred(c, x)) return false; const o = busy(c, n), f = F(n);
  if (o) { closer(c, n, -2); P(L, "“I'm with " + F(o) + ",” said " + f + ". “I thought you knew.”", "n"); return false; } if (!couldLove(n, x.g, c.gender)) { closer(c, n, -2); noted(c, n).self = 1; P(L, words(c, x, pick(NO.self)), "n"); return false; }
  const was = c.woo && c.woo.n !== n ? c.woo.n : null; if (was && relWith(c, was) >= 58) { closer(c, was, -16); remember(c, was, "You stopped coming to me, and went to see " + f, -5); P(L, F(was) + " has heard that you are seeing " + f + " now, and is hurt.", "b"); }
  c.woo = { n, y: c.year, m: 0, last: c.year }; const M = noted(c, n); if (!M.gift) M.gift = natureOf(roll(60)); if (!linksOf(c, n).some((q) => q.o === c.name && ["crush", "love"].includes(q.k))) tie(c, c.name, n, "crush", "You have wanted to get closer to " + f + " since " + c.year, {}); if (!quiet) P(L, "You want to get to know " + n + " better, as more than a friend.", "g"); return true;
}
export function letGo(c, L) { const w = c.woo; if (!w || c.crush) return false; const r = relWith(c, w.n); c.woo = null; linksOf(c, w.n).filter((q) => q.k === "crush" && q.o === c.name).forEach((q) => untie(c, q.t, "")); if (r >= 58) { closer(c, w.n, -12); remember(c, w.n, "You stopped coming, and did not say why", -3); } P(L, r >= 58 ? F(w.n) + " had hoped for more, and is hurt. You do not see each other anymore." : "You and " + F(w.n) + " stay what you were.", r >= 58 ? "b" : "n"); return true; }
/* from now on the two of you are together */
function together(c, x) {
  const M = noted(c, x.n), again = linksOf(c, x.n).some((q) => q.k === "ex" && q.o === c.name); if (!M.gift) M.gift = natureOf(roll(60)); linksOf(c, x.n).filter((q) => (q.k === "crush" || q.k === "ex") && q.o === c.name).forEach((q) => untie(c, q.t, q.k === "ex" ? "They found each other again" : "")); tie(c, c.name, x.n, "love", (again ? "They were together before, and have been together again since " : "They have been together since ") + c.year, {});
  c.crush = { name: x.n, rel: relWith(c, x.n), clan: x.clan || "Civilian-born", gift: M.gift, gender: x.g, g: x.g, b: x.b, temper: x.temper, known: x.as || 1, vid: x.vid, since: c.year, ...(["rogue", "hide"].includes(x.k) || x.p.rogue ? { out: 1 } : {}), ...(x.p.look ? { look: x.p.look } : {}) }; if (!c.woo || c.woo.n !== x.n) c.woo = { n: x.n, y: c.year, m: 0, last: c.year };
}

/* ---------- saying it ---------- */
export const TELL_FROM = 50, ASK_FROM = 70;
const TELLS = [["say", "Say it", "Straight out.", { bold: 0.7, trust: 0.7, wait: -0.3 }], ["write", "Give {him} a letter", "You stand there while {he} reads it.", { wait: 0.8, kind: 0.3 }], ["show", "Take {his} hand", "Without a word.", { kind: 0.5, wonder: 0.5, bold: 0.3 }]];
export const tellOdds = (c, x, how) => { const r = relWith(c, x.n), n = reasons(c, x).n, w = how ? Math.max(-1.4, Math.min(1.4, fit(leanOf({ temper: x.temper }), how) * 0.6)) * 8 : 0; return Math.round(cl(42 + (r - 50) * 1.7 + n * 3.4 + w + (r >= 80 ? 12 : 0), 4, 97)); };
const next = (c, x, y, few) => (y === c.year ? F(x.n) + " said no this year. You can ask again next year" : few || null);
export const tellBlock = (c, x) => next(c, x, (c.woo || {}).no, relWith(c, x.n) < TELL_FROM ? "You do not know each other well enough yet" : seenOf(c, x.n).m < 1 ? "Spend a day together first" : null);
export const tell = (c) => { const x = mine(c); return !!x && !c.crush && !tellBlock(c, x) && queueScene(c, "woo:tell", { name: x.n }); };
/* the answer names what is in the way. If nothing is, it is only too early */
const why = (c, x) => { const b = reasons(c, x).bad[0]; return (b && b.w <= -0.9 && NO[{ infamy: "cold", rivals: "feud" }[b.k] || b.k]) || NO.shy; }, killer = (c, x) => { const K = killedOf(c, x.n); return K ? { who: K.who } : {}; };

/* ---------- the wedding ---------- */
export const askOdds = (c, x, plus) => { const r = relWith(c, x.n), n = reasons(c, x).n, far = x.k === "left" ? -14 : x.k === "away" && fighting(c, c.village, x.vid) ? -18 : 0; return Math.round(cl(56 + (r - 70) * 2 + n * 3 + far + (plus || 0) + (r >= 84 && n > -3 ? 20 : 0), 4, 98)); };
const since = (c, x) => (c.crush && c.crush.since) || (tieOf(c, c.name, x.n, "love") || {}).y || 0;
export const askBlock = (c, x) => next(c, x, (c.woo || {}).nay, since(c, x) === c.year ? "You have only just come together. Give it until next year" : relWith(c, x.n) < ASK_FROM ? F(x.n) + " is not sure enough yet" : null);
export const propose = (c) => { const x = mine(c); return !!x && !!c.crush && !askBlock(c, x) && queueScene(c, "woo:ask", { name: x.n }); };
/* who was there, in one sentence */
function guests(c, hidden) { const o = myOrg(c), l = (c.team || []).filter(alive); if (hidden) return "Nobody knows about it except the two of you and a monk who does not ask questions."; if (c.rogue) return o ? "Everybody from " + o.n + " came." : "Nobody else was there except a monk."; return l.length > 1 ? "Your whole squad came to the wedding." : l.length ? l[0].name + " came to the wedding." : "The neighbors came to the wedding."; }
export function marry(c, L, o) {
  const q = c.crush, hid = !!(o && o.hidden); if (!q || (c.age || 0) < GROWN) return false; if (!q.gift) q.gift = seenOf(c, q.name).gift || natureOf(roll(50)); if (!q.clan) { const w = q.name.split(" ").pop(); q.clan = clanAt(c, w) ? w : "Civilian-born"; } const x = lookUp(c, q.name);
  c.spouse = { name: q.name, rel: q.rel, clan: q.clan, gift: q.gift, ...(q.gender ? { gender: q.gender } : {}), ...(q.b ? { b: q.b, age: c.year - q.b } : {}), ...(q.temper ? { temper: q.temper } : {}), ...(q.look ? { look: q.look } : {}), ...(q.out ? { out: 1 } : {}), ...(q.came ? { came: q.came } : {}), ...(hid ? { hidden: 1 } : {}) };
  const wed = c.spouse.clan; if (!hid && myClan(c) && wed && wed !== "Civilian-born" && wed !== c.clan && clanAt(c, wed)) { like(c, wed, 25); if ((clanRelOf(c, c.clan, wed) || {}).kind !== "feud") setClanRel(c, c.clan, wed, "marriage", "the wedding of " + c.name + " and " + q.name); }
  /* somebody from another village comes to live with you */ const from = x && x.k === "away" && x.vid !== c.village ? x.vid : null; if (from) { everywhere(c, q.name).forEach((p) => { if (p !== q && p.vid) { p.fromVid = p.vid; p.vid = c.village; } }); c.spouse.fromVid = from; press(c, c.village, from, fighting(c, c.village, from) ? 8 : -6, "the wedding of " + c.name + " and " + q.name); const p = everywhere(c, q.name).find((z) => z.log && z.b !== undefined); if (p) jot(c, p, "moved to " + vName2(c.village) + " to live with " + c.name, "wed"); }
  c.crush = null; c.woo = null; ask("married", c, c.spouse); spouseSetup(c); settleGenes(c); if (!hid) ask("wedding", c); P(L, "You married " + c.spouse.name + ". " + (from ? F(q.name) + " has left " + vName2(from) + ", and lives with you now. " : "") + guests(c, hid), "e");
  if (hid || c.rogue) return true; const ft = fameTier(c), wv = folkVillageName(c), two = c.name + " and " + c.spouse.name + " were married in " + wv; newsItem(c, ft >= 3 ? two + ". Half of the village came, and the other half watched from the roofs." : ft >= 2 ? two + ". They had wanted a small wedding, with thirty guests." : two + ".", "THE VILLAGES", ft >= 3);
  if (c.folk) { c.folk.list.forEach((f) => { f.bond = cl(f.bond + 3); }); P(L, "Everybody from your street came to the wedding, and the cook made the food.", "n"); } return true;
}
/* they leave their village, because you have none */
function comeAlong(c, L, x) {
  const V = vName2(x.vid || c.village); everywhere(c, x.n).forEach((p) => { p.rogue = true; p.st = "rogue"; p.left = c.year; if (p.log && p.b !== undefined) jot(c, p, "left " + V + " in the night to be with " + c.name, "rogue"); }); if (!webPerson(c, x.n)) web(c).p[x.n] = { name: x.n, g: x.g, gender: x.g, b: x.b, vid: x.vid, clan: x.clan, temper: x.temper, rank: x.p.rank || 0, lvl: x.p.lvl || 20, alive: true, rogue: true, st: "rogue", left: c.year, at: "", rel: relWith(c, x.n) };
  const q = loves(c, x.n); if (q) { q.out = 1; q.came = c.year; delete q.hidden; } newsItem(c, x.n + " has disappeared from " + V + ". The village thinks that " + (x.g === "f" ? "she" : "he") + " has gone to " + c.name + ".", "THE VILLAGES");
}

/* ---------- the scenes ---------- */
const who = (c, s) => lookUp(c, s.name), still = (c, s) => { const x = loveOf(c); return !!x && x.n === s.name; }, one = (w, n) => Object.fromEntries(Object.entries(w).slice(0, 1).map(([k, v]) => [k, v > 0 ? n : -n]));
const later = { t: "Not today", s: "It costs nothing, and you can do it another day.", e: (c, L, s) => { s.end = "later"; P(L, "You did not say anything today.", "n"); } }, HOT = ["reckless", "stubborn", "blunt", "charming"];
const likesIt = (x, w, seed) => fit(leanOf({ temper: x.temper }), w) + (hash(x.n + seed) % 100) / 50 - 0.8 >= 0;
scenes({
  "woo:new": { head: (c, s) => (s.at === "org" ? "IN YOUR ORGANIZATION" : PLACES[s.at].n.toUpperCase()), ok: (c, s) => !!PLACES[s.at] && !c.spouse && (c.age || 0) >= GROWN, t: (c, s) => words(c, who(c, s), PLACES[s.at].at[s.i].t), d: (c, s) => { const x = who(c, s), S = PLACES[s.at].at[s.i], j = x.p.job; return words(c, x, S.d + (j && s.at !== "ward" && !S.j ? " {n} " + (/^(a|an|somebody|the|who) /.test(j) ? "is " + j : j) + "." : "")); }, line: (c, s, after) => (after ? face(PLACES[s.at].pic, s.end === "y" ? "glad" : "guarded") : PLACES[s.at].pic),
    a: (c, s) => PLACES[s.at].at[s.i].a.map(([t, w, y, n]) => ({ t: words(c, who(c, s), t), lean: one(w, 0.4), e: (c2, L, s2) => { const x = who(c2, s), ok = likesIt(x, w, t), free = ok && !c2.crush && !c2.woo; s2.end = ok ? "y" : "n"; closer(c2, x.n, (ok ? rr(44, 52) : rr(30, 36)) - relWith(c2, x.n)); if (free) start(c2, [], x.n, 1); P(L, words(c2, x, (ok ? y : n) + (free ? " You want to see {him} again." : " You know each other now.")), ok ? "g" : "n"); } })) },
  "woo:meet": { head: "A DAY TOGETHER", ok: still, t: (c, s) => words(c, who(c, s), WHEN[who(c, s).k][0]), d: (c, s) => { const x = who(c, s), a = about(c, x); return words(c, x, WHEN[x.k][1]) + (a ? " " + a : "") + " What do you want to do?"; }, line: (c, s, after) => (after && s.end ? dayPic(c, who(c, s), s.end, seenOf(c, s.name).w[s.end]) : MEETS[who(c, s).k]),
    a: (c, s) => { const x = who(c, s), M = seenOf(c, x.n); return (s.ways || ["talk", "food", "quiet"]).map((k) => { const W = WAYS[k], r = wild(x, k), q = k === "train" && civ(x) ? W.civ : null, v = M.w[k]; return { t: words(c, x, q ? q.t : (r && W.rt) || W.t), s: words(c, x, (q ? q.s : (r && W.rs) || W.s) + (v === 2 ? " {f} likes this." : v === 0 ? " {f} does not like this." : ""), { cost: money(W.cost || 0), secret: secretOf(c, x) }), lean: W.lean, can: (c2) => !W.cost || c2.ryo >= W.cost, e: (c2, L, s2) => spend(c2, L, s2, k) }; }); } },
  "woo:tell": { head: "THE TWO OF YOU", ok: (c, s) => still(c, s) && !c.crush && !c.spouse, t: (c, s) => words(c, who(c, s), "You want to tell {f} how you feel"), d: (c, s) => { const x = who(c, s), b = reasons(c, x).bad[0]; return [words(c, x, road(x) ? "It is late, and {f} should have gone a long time ago." : "You have walked {f} home, and neither of you has said good night yet."), about(c, x), b ? b.t : ""].filter(Boolean).join(" "); }, line: (c, s, after) => (after ? "land ~|night|lamp 780 190 20|me 420,p 570 < " + ({ yes: "glad", no: "sad" }[s.end] || "content") + "|" : "land ~|night|lamp 780 190 20|me 380 worried,p 620 <|"),
    a: (c, s) => TELLS.map(([k, t, note, w]) => ({ t: words(c, who(c, s), t), s: words(c, who(c, s), note) + " " + up(oddsWord(tellOdds(c, who(c, s), w))) + ".", lean: one(w, 0.6), e: (c2, L, s2) => { const x = who(c2, s); if (tryOdds(tellOdds(c2, x, w))) { s2.end = "yes"; closer(c2, x.n, 6); together(c2, x); remember(c2, x.n, k === "write" ? "You gave me a letter, and stood there while I read it" : k === "show" ? "You took my hand" : "You told me how you feel", 6); P(L, words(c2, x, (YES[x.temper] || YES.gentle) + " The two of you are together now."), "e"); } else { s2.end = "no"; const t2 = why(c2, x); c2.woo = { ...(c2.woo || { n: x.n, y: c2.year, m: 0 }), no: c2.year }; closer(c2, x.n, -4); P(L, words(c2, x, t2 + " You can ask {him} again next year.", killer(c2, x)), "n"); } } })).concat([later]) },
  "woo:ask": { head: "THE TWO OF YOU", ok: (c, s) => still(c, s) && !!c.crush, t: (c, s) => words(c, who(c, s), "You want to marry {f}"), d: (c, s) => { const x = who(c, s), b = reasons(c, x).bad[0], y = since(c, x), war = x.k === "away" && fighting(c, c.village, x.vid); return words(c, x, (y ? "You have been together since " + y + "." : "You have been together for a while.") + (x.k === "away" ? " {f} would have to leave {V} and live with you." + (war ? " As long as the villages are at war, that is desertion." : "") : x.k === "hide" ? " Nobody in {v} may ever hear of it." : "")) + (b && !["far", "treason", "wanted", "war"].includes(b.k) ? " " + b.t : ""); },
    line: (c, s, after) => (after ? { no: "land ~|evening||me 340 sad,p 660 < sad|", yes: "land ~|evening||me 430 glad,p 560 < glad|" }[s.end] : null) || "land ~|evening||me 370 worried,p 630 <|",
    a: (c, s) => { const x = who(c, s), shy = ["left", "hide"].includes(x.k), R = CUSTOM_ROAD[x.k] || (x.k === "hide" ? null : CUSTOM[likeOf(c, x.k === "away" ? x.vid : base(c))] || CUSTOM.konoha), l = [], word = (n) => up(oddsWord(askOdds(c, x, n))) + ".", put = (t, note, plus, lean, yes, o) => l.push({ t: words(c, x, t), s: (note ? words(c, x, note) + " " : "") + ((o || {}).cost ? money(o.cost) + ". " : "") + word(plus), can: (c2) => !(o || {}).cost || c2.ryo >= o.cost, lean, e: (c2, L, s2) => { const z = who(c2, s); if ((o || {}).cost) c2.ryo -= o.cost; if (tryOdds(askOdds(c2, z, plus))) { s2.end = "yes"; closer(c2, z.n, 7); yes(c2, L, z); } else { s2.end = "no"; const t2 = (plus < 0 && (o || {}).bad) || why(c2, z); c2.woo = { ...(c2.woo || { n: z.n, y: c2.year, m: 0 }), nay: c2.year }; closer(c2, z.n, -6); P(L, words(c2, z, t2 + " You are still together, and you can ask {him} again next year.", killer(c2, z)), "n"); } } });
      if (R) put(R[0], R[1], x.k === "left" ? 0 : 10, x.k === "left" ? { bold: 0.6 } : { wait: 0.4 }, (c2, L, z) => { P(L, words(c2, z, R[2]), "e"); if (z.k === "left") comeAlong(c2, L, z); else { remember(c2, z.n, "You asked me the way it is done where I live", 7); if (!c2.rogue) c2.standing = cl((c2.standing || 0) + 2); } marry(c2, L); }, R[3] ? { cost: R[3] } : null);
      if (shy) put("Marry in secret", x.k === "left" ? "{f} stays in {v}, and nobody may find out." : "You stay in {v}, {f} stays outside, and nobody may find out.", 16, { trust: -0.4 }, (c2, L, z) => { P(L, words(c2, z, "You met at a shrine between two borders. In the morning {f} went back " + (z.k === "left" ? "to {v}." : "into the woods.")), "e"); marry(c2, L, { hidden: 1 }); });
      else put("Ask {him} when nobody else is there", "", 0, { trust: 0.5 }, (c2, L, z) => { P(L, words(c2, z, ASKED[hash(z.n) % ASKED.length]), "e"); marry(c2, L); });
      if (!shy && !civ(x)) put("“If I win, you marry me.”", "One round on the training ground.", HOT.includes(x.temper) ? 14 : -14, { bold: 0.7 }, (c2, L, z) => { P(L, words(c2, z, tryOdds(odds(c2, "tai", z.p.lvl || z.p.pw || 45, 0)) ? "You won, by a hair. “I let you,” said {f}, and held out {his} hand." : "You lost. “Then I'm marrying you,” said {f}, and helped you up."), "e"); marry(c2, L); }, { bad: "“This isn't a game to me,” said {f}." });
      return l.concat([later]); } },
  "woo:gone": { once: true, head: "A LETTER HOME", ok: (c, s) => !!c.rogue && [c.crush, c.spouse].some((q) => q && q.name === s.name && !q.out), t: (c, s) => words(c, who(c, s), GONE.t), d: (c, s) => words(c, who(c, s), GONE.d), line: () => "land river|evening||me 380 thinking,man 760 <|letter 470 330 40", a: (c, s) => GONE.a.map((o) => choice(c, s, o)) },
  "woo:eyes": { head: "AT THE FIRE", ok: (c) => !c.crush && !c.spouse && !c.woo && (c.age || 0) >= GROWN, t: (c, s) => words(c, who(c, s), "{n} has kept a place for you"), d: (c, s) => { const x = who(c, s); return words(c, x, (x.k === "org" ? "{n} belongs to {o}, as you do." : x.k === "rogue" ? "{n} left {V} {ago}, and has been sleeping in the same hideout as you for a few weeks." : "{n} lives in {town}, and " + (x.p.job || "works at the harbor") + ".") + " For three evenings {he} has kept a place at the fire for you, and has told everybody else that it is taken."); }, line: (c, s, after) => (after ? "land forest|night||me 390 content sit,p 590 < " + (s.end === "n" ? "sad" : "glad") + " sit|fire 500 404 64" : "land forest|night||man 160 sit,me 340 surprised,p 640 < content sit|fire 500 404 64"),
    a: (c, s) => [{ t: words(c, who(c, s), "Sit down next to {him}"), lean: { trust: 0.5 }, e: (c2, L) => { closer(c2, s.name, 8); start(c2, [], s.name, 1); P(L, words(c2, who(c2, s), "You sat down, and {f} acted as if that were nothing special. {He} did not manage it for long. You want to see {him} again."), "g"); } }, { t: "“Why me?”", lean: { wonder: 0.5 }, e: (c2, L) => { closer(c2, s.name, 4); start(c2, [], s.name, 1); P(L, words(c2, who(c2, s), "“You share your food,” said {f}. “I've been watching.” You talked until the fire was out, and want to see {him} again."), "g"); } }, { t: "Sit down somewhere else", lean: { trust: -0.4 }, e: (c2, L, s2) => { s2.end = "n"; closer(c2, s.name, -10); P(L, words(c2, who(c2, s), "You nodded at {him}, and sat down on the other side of the fire. The next evening nobody had kept a place for you."), "n"); } }] },
});

/* ---------- what happens to the two of you ---------- */
const NEED = {
  shinobi: (c) => (c.rank || 0) >= 2 && (c.rank || 0) < 6 && !c.retired && !c.anbu, theyshin: (c, x) => !civ(x) && (c.rank || 0) < 6, mate: (c, x) => !c.rogue && (c.team || []).filter((t) => alive(t) && t.name !== x.n).length > 1, close: (c, x) => relWith(c, x.n) >= 55, together: (c) => !!c.crush || !!(c.spouse && c.spouse.hidden),
  kills: (c) => (c.kills || 0) >= 5, war: (c, x) => fighting(c, c.village, x.vid), feud: (c, x) => !!x.clan && !!bornClan(c) && !c.clanHeadIsYou && (clanRelOf(c, c.clan, x.clan) || {}).kind === "feud", blind: (c, x) => !!c.rogue && !!seenOf(c, x.n).blind, strong: (c) => power(c) >= 60, underling: (c) => !leads(c) && !!myOrg(c) && !!myOrg(c).leader,
};
const SKILL = { standing: (c, dc) => Math.round(cl(50 + ((c.standing || 0) - dc) * 1.2, 8, 95)), love: (c, dc, x) => Math.round(cl(24 + (relWith(c, x.n) - 50) * 1.5 + reasons(c, x).n * 3.5 + (["reckless", "curious", "loyal"].includes(x.temper) ? 6 : 0) - (c.spouse && (c.kids || []).some((k) => !k.dead && k.age < 14) ? 12 : 0), 5, 92)) }, chance = (c, x, o) => (SKILL[o[0]] ? SKILL[o[0]](c, o[1], x) : odds(c, o[0], o[1], 0));
const bill = (fx) => (fx.ryo ? (fx.ryo > 0 ? " +" : " −") + money(Math.abs(fx.ryo)) + "." : "") + (fx.hp ? (fx.hp > 0 ? " +" : " −") + Math.abs(fx.hp) + " health." : "");
/* one answer to an event, as the scene needs it */
function choice(c, s, o) {
  const x = who(c, s), note = o.s || o.o ? words(c, x, o.s || "{word}", { word: o.o ? up(oddsWord(chance(c, x, o.o))) + "." : "" }) : undefined;
  return { t: words(c, x, o.t), ...(note ? { s: note } : {}), lean: o.w ? one(o.w, 0.5) : o.o ? { bold: 0.4 } : { kind: 0.5 }, can: (c2) => (!o.cost || c2.ryo >= o.cost) && (!o.need || NEED[o.need](c2, x)), e: (c2, L, s2) => {
    const z = who(c2, s), ok = o.o ? tryOdds(chance(c2, z, o.o)) : o.w ? likesIt(z, o.w, o.t) : true, fx = { ...(o.fx || {}), ...((ok ? o.fy : o.fn) || {}) }, by = fx.rel !== undefined ? fx.rel : ok ? (o.o ? 10 : 9) : o.o ? -2 : -5, d = by > 0 ? by * (0.6 + warm(c2, z) * 0.4) : by; s2.end = ok ? "y" : "n"; if (o.cost) c2.ryo -= o.cost; met(c2, z);
    if (fx.ryo) c2.ryo = Math.max(0, (c2.ryo || 0) + fx.ryo); if (fx.hp) c2.health = Math.max(5, cl((c2.health || 0) + fx.hp)); if (fx.inf) c2.infamy = cl((c2.infamy || 0) + fx.inf); if (fx.standing) c2.standing = cl((c2.standing || 0) + fx.standing); if (fx.rep && c2.org) c2.org.rep = Math.max(0, (c2.org.rep || 0) + fx.rep); if (fx.clan && z.clan) like(c2, z.clan, fx.clan); if (fx.squad) (c2.team || []).filter(alive).forEach((t) => { t.rel = cl((t.rel || 40) + fx.squad); });
    if (fx.blind === 0) { const M = noted(c2, z.n); M.blind = 0; if (ok) M.told = 1; } if (fx.mem && ok) remember(c2, z.n, fx.mem, 6); const was = relWith(c2, z.n), now = closer(c2, z.n, d); P(L, words(c2, z, ok ? o.y : o.n) + (fx.end || fx.join || fx.hush ? "" : grew(now - was || Math.round(d))) + bill(fx), fx.end ? "b" : ok ? "g" : by > 0 ? "n" : "b"); if (fx.join) comeAlong(c2, L, z); if (fx.end) apart(c2, z.n); if (fx.prey && c2.rogue && !c2.hunt) ask("prey", c2); } };
}
scenes(Object.fromEntries(EVENTS.map((E) => ["woo:ev:" + E.id, { head: "THE TWO OF YOU", ok: still, t: (c, s) => words(c, who(c, s), E.t), d: (c, s) => { const x = who(c, s); return words(c, x, (E.dw && partnerOf(x.n, x.g) === "f" ? E.dw : E.d) + (knowsTemper(c, x) ? " You know that {he} is " + (ADJ[x.temper] || x.temper) + "." : "")); }, line: (c, s) => (E.dw && partnerOf(s.name, who(c, s).g) === "f" ? E.pic.replace("man2", "woman2") : E.pic), a: (c, s) => E.a.map((o) => choice(c, s, o)) }])));
/* you have left, and told them not to wait */
function apart(c, n) { const q = loves(c, n); if (!q) return; const wed = q === c.spouse, t = tieOf(c, c.name, n, wed ? "wed" : "love"), said = "You left " + vName2(c.village) + " in " + c.year + ", and told " + F(n) + " not to wait"; if (t) untie(c, t, said); tie(c, c.name, n, "ex", said, {}); closer(c, n, -24); if (wed) { c.exes = (c.exes || []).concat([n]); c.parted = { ...(c.parted || {}), [n]: c.year }; c.spouse = null; everywhere(c, n).forEach((p) => { if (p.wed === c.name) p.wed = null; }); } else c.crush = null; c.woo = null; remember(c, n, "You left, and told me not to wait for you", -4); }
export const eventsFor = (c, x) => { const had = c.wooEv || [], here = likeOf(c, base(c)); return EVENTS.filter((E) => !had.includes(E.id) && E.on.includes(x.k) && (!E.at || (E.at === here && !c.rogue)) && (!E.need || NEED[E.need](c, x))); };
onYear("courting", (c, L) => {
  if (c.watching || c.alive === false || c.jail) return; if ((c.age || 0) < GROWN) { c.woo = null; return; }
  /* whoever came along when you left comes back with you */ [c.crush, c.spouse].forEach((q) => { if (q && q.came && !c.rogue) { delete q.came; delete q.out; everywhere(c, q.name).forEach((p) => { p.rogue = false; p.st = ""; p.back = c.year; }); P(L, F(q.name) + " has come back to " + vName2(c.village) + " with you, and has been forgiven as well.", "g"); } });
  /* you have left your village, and somebody you love still lives there */ if (!c.rogue) c.wooGone = null; else if (!c.wooGone) { const q = [c.spouse, c.crush].find((z) => z && !z.out && z.alive !== false), x = q && lookUp(c, q.name); if (x && x.k === "left" && c.year - x.b >= GROWN && queueScene(c, "woo:gone", { name: q.name })) { c.wooGone = c.year; return; } }
  const w = c.woo; if (w && !c.crush && !c.spouse) { const x = lookUp(c, w.n), bad = x ? barred(c, x) : "gone", o = x && busy(c, w.n), quit = () => { c.woo = null; linksOf(c, w.n).filter((q) => q.k === "crush" && q.o === c.name).forEach((q) => untie(c, q.t, "")); }, off = c.year - (w.last || w.y);
    if (!x || bad || o) { quit(); if (x) P(L, words(c, x, bad === "gone" ? "{n} is dead. You had wanted to see {him} again this year." : o ? "{n} is together with " + o + " now. You had waited too long." : "{n} is not here anymore, and nothing came of the two of you."), bad === "gone" ? "b" : "n"); return; }
    if (off > 1) { closer(c, w.n, -5); if (off >= 3) { quit(); P(L, words(c, x, "You and {n} have not met for a long time. {He} does not wait for you anymore."), "n"); return; } } }
  const x = mine(c); if (x) { if ((c.scenes || []).length || !roll(62)) return; const l = eventsFor(c, x); if (!l.length) return; const here = l.filter((E) => E.at), all = l.filter((E) => !E.at), E = pick(here.length && (roll(46) || !all.length) ? here : all); if (queueScene(c, "woo:ev:" + E.id, { name: x.n })) c.wooEv = (c.wooEv || []).concat(E.id).slice(-60); return; }
  /* nobody at all, and you live on the road: now and then somebody else begins */
  if (c.rogue && !c.spouse && !c.crush && !c.woo && c.age < 60 && !(c.scenes || []).length && roll(13)) { const k = myOrg(c) && roll(50) ? "org" : roll(60) ? "den" : "tavern", p = stranger(c, k); if (p && queueScene(c, "woo:eyes", { name: p.name })) { closer(c, p.name, 48 - relWith(c, p.name)); noted(c, p.name).at = k; tie(c, c.name, p.name, "crush", "Kept a place at the fire for you in " + c.year, {}); } }
});
provide("loveOf", loveOf);
/* somebody the matchmaker has found (systems/matches.js). From now on it is a person like everybody else */
provide("suitor", (c, p) => {
  if ((c.age || 0) < GROWN || c.crush || c.spouse) return false; if (!personOf(c, p.name)) web(c).p[p.name] = { name: p.name, g: p.gender, gender: p.gender, b: c.year - Math.max(GROWN, c.age + rr(-4, 4)), vid: p.vid || c.village, clan: p.clan && p.clan !== "Civilian-born" ? p.clan : null, temper: pick(TEMPERS), rank: roll(50) ? 3 : 0, lvl: 12, alive: true, st: "", rel: p.rel, ...(p.look ? { look: p.look } : {}) };
  const x = lookUp(c, p.name); if (!x || barred(c, x)) return false; noted(c, p.name).gift = p.gift; if (p.kind === "clan") together(c, x); else if (!start(c, [], p.name, 1)) return false; return true;
});
