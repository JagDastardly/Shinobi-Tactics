/* What people have behind them. Everybody around you is given a past once: the squad they were young in, a friend or two, somebody they cannot stand, and often a story (data/starters.js). The others in it become real people in c.web (core/web.js), who live on, grow old and can be met.
     ensureRoots(c)          gives a past to everybody around you who has none yet: at birth, when an older life is opened, and every year for whoever is new
     around(c)               who that is: [{ n, as, g, b, clan, vid, shin, temper, p }]
     nowOf(c, n)             how somebody from the web is today: { st, dead, y, where }. The Bingo Book and your own enemies know better than the web
     askAbout(c, L, x, s)    you ask somebody about a story. Whoever trusts you tells you
     asksFor(c, x)           what you could ask them about: [{ s, i, odds, label }]
     roleOf(c, n, all)       who somebody from the web is to you, in a few words
   What you do not know is never shown as a blank: it is a question that somebody could answer (modals/person.jsx) */
import { roleWord } from "../data/callings.js";
import { isDead } from "../world/named.js";
import { early } from "../core/oldwords.js";
import { aboutIt, askOf, fill, first, closeTo, knows, learn, linksOf, locOf, nextPart, partKey, storiesOf, tie, web, webPerson } from "../core/web.js";
import { drawnTo, partnerOf } from "../core/drawn.js";
import { openIds } from "../core/ids.js";
import { apart, everyoneIn } from "./apart.js";
import { P, cl, givenName, pick, randName, roll, rr, setInUse, takeName } from "../core/helpers.js";
import { clanPerson, rosterOf } from "../core/clanfolk.js";
import { leanOf } from "../core/lean.js";
import { placeOf } from "../core/facts.js";
import { wider } from "../core/kin.js";
import { TEMPERS } from "../data/gifts.js";
import { isWoman } from "../data/looks.js";
import { REASONS, STARTERS, HABITS, WERE } from "../data/starters.js";
import { TRADES } from "../data/trades.js";
import { VILLAGE_FOUNDED } from "../data/founded.js";
import { clansIn } from "../data/villages.js";
import { NAMED_ID_BY_NAME, eraOf } from "../data/shinobi.js";
import { pairsOf } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { greatWarAt } from "../world/kagelines.js";
import { landOf } from "../world/lands.js";
import { ORDINALS } from "../world/village.js";
import { everyPeer } from "./peers.js";
import { ask, onHeir, onYear, provide } from "./registry.js";

const up = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1), sur = (n) => String(n || "").split(" ").slice(1).join(" "), alive = (p) => !!p && p.alive !== false && !p.dead;
const hash = (s) => { let h = 7; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; };
const wild = (c) => !!eraOf(c).hideVillages, story = (p) => !!p && (!!p.canon || (!!p.id && !p.role) || !!NAMED_ID_BY_NAME[p.name]);
const temperIn = (p) => (p && ((p.mind || {}).temper || p.adult || p.temper || ((p.traits || []).find((t) => TEMPERS.includes(t.id)) || {}).id)) || null;

/* ---------- who is around you ---------- */
/* parents and siblings did not have a year of birth before. It follows from the name, so that it is the same whenever somebody asks */
function settleAges(c) {
  /* the street grows older as well while you are away */
  ((c.folk || {}).list || []).forEach((f) => { if (typeof f.age !== "number") return; if (!f.b) f.b = c.year - f.age; f.age = c.year - f.b; });
  const S = c.sensei; if (S && S.name && !story(S)) { if (!S.b) S.b = S.age ? c.year - S.age : Math.min(c.birthYear || c.year - 12, c.year - 12) - 12 - (hash(S.name) % 17); S.age = c.year - S.b; if (!temperIn(S)) S.temper = TEMPERS[hash(S.name + "t") % TEMPERS.length]; }
  const P0 = c.parents || {}, by = c.birthYear; if (typeof by !== "number") return; const kids = [c.sibling].concat(c.sibs || []).filter((s) => s && s.name);
  kids.forEach((s) => { if (!s.by) s.by = s.twin ? by : by - 1 - (hash(s.name) % 14); if (!temperIn(s)) s.temper = TEMPERS[hash(s.name + "t") % TEMPERS.length]; }); const eldest = Math.min(by, ...kids.map((s) => s.by));
  const liking = (p, n) => { if (typeof p.rel !== "number") p.rel = Math.max(24, Math.min(92, Math.round(n + (hash(p.name + "r") % 19) - 9 + (leanOf({ temper: temperIn(p) }).kind || 0) * 5))); }; kids.forEach((s) => liking(s, 56));
  ["m", "f"].forEach((k) => { const p = P0[k]; if (!p || !p.name) return; if (!p.b) p.b = p.age ? c.year - p.age : Math.min(by - 21, eldest - 18) - (hash(p.name) % (eldest < by - 7 ? 7 : 14)) - (k === "f" ? 1 : 0); if (!temperIn(p)) p.temper = TEMPERS[hash(p.name + "t") % TEMPERS.length]; p.age = c.year - p.b; liking(p, 68); });
}
/* what somebody does, in a few words. Everybody in the village knows that much */
const POSTS = ["", "At the Academy", "Genin", "Chunin", "Jonin", "Jonin commander", "Kage"], EARLY = ["", "Learning to fight", "Foot Soldier", "Warrior", "Clan Elite", "Clan Captain", "Clan Head"]; /* the second list is for the time before there were villages */
export function workOf(c, x) {
  const POST = wild(c) ? EARLY : POSTS, p = x.p || {}, n = x.n, age = x.age, w = webPerson(c, n), a = around(c).find((q) => q.n === n), as = a ? a.as : null; if (x.id || x.line || (p.role && as === "folk")) return null; const t = p.trade || (w && w.job) || p.job; if (t) return up(t); if (w) return w.rank ? POST[w.rank] : null;
  if (as === "sib" && typeof p.rank === "number" && (p.log || []).length) return p.rank ? POST[Math.min(5, p.rank)] : null;
  if (as === "par" || as === "sib") { if (typeof age === "number" && age < 6) return null; if (!a.shin) return age < 14 ? "At school" : up(TRADES[hash(n) % TRADES.length]); return age < 12 ? POST[1] : age < 16 ? POST[2] : age < 24 ? POST[3] : hash(n + "k") % 100 < (as === "par" ? 38 : 30) ? POST[4] : POST[3]; }
  if (as === "sen") return POST[Math.max(4, p.rank || 4)]; return typeof p.rank === "number" ? POST[Math.max(0, Math.min(6, p.rank))] || null : null;
}
const shinobi = (c, p, as) => (p.trade ? false : p.rank !== undefined || p.pw !== undefined || p.lvl !== undefined ? (p.rank === undefined || p.rank >= 1) && p.st !== "out" : c.clan === "Civilian-born" ? as !== "par" && hash(p.name) % 100 < 30 : hash(p.name + "s") % 100 < (as === "par" ? 82 : 88));
export function around(c) {
  settleAges(c); const out = [], put = (p, as, o) => { if (!p || !p.name || p.name === c.name || out.some((x) => x.n === p.name)) return; out.push({ n: p.name, p, as, g: p.gender || p.g || (o || {}).g || (isWoman(p.name) ? "f" : "m"), b: p.b || p.by || (typeof p.age === "number" ? c.year - p.age : (o || {}).b || c.year - (c.age || 0)), clan: p.clan || (o || {}).clan || null, vid: p.vid || p.fromVid || c.village, temper: temperIn(p), shin: (o || {}).shin !== undefined ? o.shin : shinobi(c, p, as), ...(o || {}) }); };
  const P0 = c.parents || {}; put(P0.f, "par", { g: "m", clan: c.clan }); put(P0.m, "par", { g: "f", clan: c.clan }); [c.sibling].concat(c.sibs || []).filter(Boolean).forEach((s) => put(s, "sib", { clan: c.clan }));
  if (c.sensei) put(c.sensei, "sen", { shin: true, b: c.sensei.b || c.year - (c.sensei.age || 38) }); (c.team || []).forEach((t) => put(t, "mate", { shin: true })); if (c.spouse) put(c.spouse, "love"); else if (c.crush) put(c.crush, "love");
  everyPeer(c).forEach((p) => put(p, p.pupil ? "pupil" : "peer", { shin: p.st !== "out" })); (c.students || []).forEach((p) => { if (p.b) put(p, "pupil", { shin: true }); }); ((c.folk || {}).list || []).forEach((f) => put(f, "folk", { shin: ["veteran", "teacher", "guard"].includes(f.role), role: f.role }));
  return out;
}

/* ---------- how they are today ---------- */
export function nowOf(c, n) {
  const w = webPerson(c, n), s = (c.strays || []).find((p) => p.name === n), f = (c.foes || []).concat(everyPeer(c)).find((p) => p.name === n) || clanPerson(c, n), q = f || s; if (q && (q.alive === false || q.dead)) return { st: "dead", dead: true, y: q.diedY || q.died || null, how: q.how || "" };
  if (s && s.side === "good") return { st: "", dead: false, back: true }; if (q && q.st === "held") return { st: "held", dead: false }; if (w) return { st: w.st || "", dead: w.alive === false, y: w.diedY || null, how: w.how || "", at: locOf(w), vid: w.vid }; return q ? { st: q.rogue ? "rogue" : ["away", "lost"].includes(q.st) ? q.st : "", dead: false, at: locOf(q) } : { st: "", dead: false };
}

/* ---------- making somebody ---------- */
export const taken = (c) => { const s = new Set(Object.keys(web(c).p).map(first)); [c.name, (c.spouse || {}).name, (c.crush || {}).name].concat(around(c).map((x) => x.n), wider(c).map((w) => w.name), (c.kids || []).map((k) => k.name), (c.strays || []).map((p) => p.name), ((c.folk || {}).list || []).map((f) => f.name), ((c.peers || {}).sq || []).map((q) => (q.sensei || {}).name)).filter(Boolean).forEach((n) => s.add(first(n))); return s; };
export function person(c, o, no) {
  const g = o.g || (roll(52) ? "m" : "f"), clans = o.civ || o.kin || wild(c) ? [] : clansIn(o.vid || c.village).filter((x) => x.n !== "Civilian-born" && !x.celestial && !ask("clanOver", c, x.n)), clan = o.clan !== undefined ? o.clan : clans.length && roll(34) ? pick(clans).n : null; let n = o.n || "";
  for (let i = 0; !n || (i < 24 && no.has(first(n))); i++) n = o.kin ? givenName(g) + " " + o.kin : clan ? givenName(g) + " " + clan : randName(g); no.add(first(n)); if (!o.n) n = takeName(n);
  const age = c.year - o.b, rk = o.civ ? 0 : age < 12 ? 1 : age < 17 ? 2 : age < 24 ? 3 : roll(38) ? 4 : 3, w = { name: n, g, gender: g, b: o.b, age, vid: o.vid || c.village, clan: clan || null, temper: o.temper || pick(TEMPERS), rank: rk, alive: true, lvl: o.civ ? 6 : Math.round(Math.min(age < 14 ? 16 : age < 20 ? 34 : 82, 16 + Math.min(26, Math.max(0, age - 12)) * 1.4 + (rk >= 4 ? 14 : 0) + rr(-6, 10))), st: "", rel: 18, ...(o.civ ? { job: o.job || pick(TRADES) } : {}) };
  /* old age and the wars take some of them */
  if (!o.keep) { const war = greatWarAt(o.b + 26); if (age > 70 && roll((age - 66) * 4)) { w.alive = false; w.diedY = c.year - rr(1, Math.max(1, Math.min(20, age - 64))); w.how = "died at " + (w.diedY - w.b); } else if (!o.civ && age > 20 && roll(war ? 14 : 7)) { w.alive = false; w.diedY = rr(o.b + 18, Math.min(c.year - 1, o.b + 44)); w.how = "was killed on a mission near " + placeOf(c); } }
  web(c).p[n] = w; return w;
}
const roleP = (c, n, W) => { if (n === c.name) return { n, g: c.gender, b: c.birthYear }; const w = webPerson(c, n); return w ? { n, g: w.g, b: w.b } : { n, g: (W || {}).g || "m", b: (W || {}).b }; };

/* one sentence about why two people are what they are to each other. A, B: { n, g, b, shin } */
export function reasonFor(c, k, A, B, y) {
  const kid = y - Math.max(A.b, B.b) < 13, war = !!greatWarAt(y), l = (REASONS[k] || []).filter((r) => r.need.every((q) => (q === "shin" ? A.shin && B.shin && !kid : q === "civ" ? !A.shin && !B.shin && !kid : q === "kid" ? kid : q === "war" ? war : q === "vil" ? y > (VILLAGE_FOUNDED[c.village] || 890) : /* not in your own family, whose funerals and weddings you know */ q === "far" ? ![A.n, B.n].some((n) => n === c.name || (c.spouse && c.spouse.name === n) || around(c).some((z) => z.n === n && ["par", "sib", "kin"].includes(z.as))) : true)) && !(kid && !r.need.includes("kid"))); if (!l.length) return null;
  const used = (c.web || {}).used || (web(c).used = []), free = l.filter((r) => !used.includes(r.t)), r = pick(free.length ? free : l); used.push(r.t); if (used.length > 70) used.shift(); return fill(r.t, { A, B }, { pl: placeOf(c) });
}

/* the squad somebody was young in: their Jonin and the two others. Made once */
function squadOf(c, x, no) {
  const l = linksOf(c, x.n).filter((q) => q.k === "squad").map((q) => q.o), s = linksOf(c, x.n).find((q) => q.k === "teacher" && q.side === 1); if (s && l.length) return { S: s.o, T: l[0], D: l[1] || l[0] };
  const S = person(c, { b: x.b - rr(14, 22), vid: x.vid }, no), T = person(c, { b: x.b + rr(-1, 1), vid: x.vid, keep: 1 }, no), D = person(c, { b: x.b + rr(-1, 1), vid: x.vid }, no), y = x.b + 12, all = [x.n, T.name, D.name];
  all.forEach((a) => tie(c, S.name, a, "teacher", "Taught them when they were Genin", { y })); [[0, 1], [0, 2], [1, 2]].forEach(([i, j]) => tie(c, all[i], all[j], "squad", "They were in the same squad when they were young", { y })); return { S: S.name, T: T.name, D: D.name };
}

/* ---------- giving a story ---------- */
const wars = (vid, y) => { const g = greatWarAt(y); return g && g.sides.flat().includes(vid) ? "the " + ORDINALS[g.no - 1] + " Great Ninja War" : null; };
function yearFor(c, S, x) {
  const now = c.year, f = VILLAGE_FOUNDED[x.vid], since = S.sq || S.foe || (S.v.includes("sen") && !S.civ) ? (f || 0) + 3 : 0, [a, b] = S.age || [10, 30], lo = Math.max(since, x.b + a), hi = Math.min(now - (S.ago || 1), x.b + b), l = []; if (S.before) { const [p, q] = S.before; for (let y = now - q; y <= now - p; y++) if (y - x.b >= 2) l.push(y); } else for (let y = lo; y <= hi; y++) if (S.war !== "must" || wars(x.vid, y)) l.push(y);
  const w = l.filter((y) => wars(x.vid, y)); return l.length ? (w.length && roll(45) ? pick(w) : pick(l)) : null;
}
export function give(c, x, S, no, o) {
  const y = o && o.y ? o.y : yearFor(c, S, x); if (y === null || !S.parts) return null; const pairs = pairsOf(c, x.vid).filter((q) => (VILLAGE_FOUNDED[q.v.id] || 0) < y - 1), other = ((greatWarAt(y) || {}).sides || []).filter((l) => (greatWarAt(y).sides.find((q) => q.includes(x.vid)) || l) !== l && greatWarAt(y).sides.some((q) => q.includes(x.vid))).flat().filter((v) => pairs.some((q) => q.v.id === v)), foe = o && o.foe ? o.foe : S.foe ? (other.length && S.k !== "abroad" ? pick(other) : pairs.length ? (roll(60) ? pairs[0] : pick(pairs)).v.id : null) : null; if (S.foe && !foe) return null;
  if (S.sq && (!x.shin || wild(c))) return null; if (!S.civ && !S.sq && !x.shin) return null; if (S.v.includes("par") && ["abroad", "winterhouse"].includes(S.k) && drawnTo(x.n) === "same") return null; if ((S.you && first(c.name).length < 2) || (S.only && S.only !== x.g)) return null;
  const alt = S.alt ? pick(S.alt.filter((q) => !q.shin || x.shin)) : null, R = { V: { n: x.n, g: x.g, b: x.b } }, W = { y, pl: placeOf(c), home: y > (VILLAGE_FOUNDED[x.vid] || 0) && !wild(c) ? vName2(x.vid) : "the " + landOf(x.vid), foe: foe ? vName2(foe) : "", foeland: foe ? landOf(foe) : "", war: wars(x.vid, y) ? ", in " + wars(x.vid, y) : "", inwar: wars(x.vid, y) ? "in " + wars(x.vid, y) : "on a mission", kidAt: x.as === "par" && [c.sibling].concat(c.sibs || []).some((q) => q && q.by && q.by < y) ? "a child at home" : "a child next door", ...(alt || {}), ...((o && o.words) || {}) }, who = { V: x.n, ...((o && o.who) || {}) };
  if (S.sq) { if (S.you) { /* whoever you are named after has your first name */ const old = linksOf(c, x.n).filter((q) => q.k === "squad"); if (old.length) return null; const Sx = person(c, { b: x.b - rr(14, 22), vid: x.vid }, no), T = person(c, { b: x.b + rr(-1, 1), vid: x.vid, keep: 1 }, no), D = person(c, { b: x.b + rr(-1, 1), vid: x.vid, n: first(c.name) + " " + sur(randName(c.gender)), g: c.gender, clan: null, keep: 1 }, no), all = [x.n, T.name, D.name]; all.forEach((a) => tie(c, Sx.name, a, "teacher", "Taught them when they were Genin", { y: x.b + 12 })); [[0, 1], [0, 2], [1, 2]].forEach(([i, j]) => tie(c, all[i], all[j], "squad", "They were in the same squad when they were young", { y: x.b + 12 })); Object.assign(who, { S: Sx.name, T: T.name, D: D.name }); } else Object.assign(who, squadOf(c, x, no)); }
  Object.entries(S.mk || {}).forEach(([k, q]) => {
    const g = q.g || (q.sex ? (x.g === "f" ? "m" : "f") : roll(50) ? "m" : "f"), kin = q.kin && ["par"].includes(x.as) && ["house", "gone"].includes(S.k) ? wider(c).filter((w) => w.gen === -1 && w.side === (x.g === "f" ? "mother" : "father") && w.alive && !storiesOf(c, w.name).length) : [], w = kin[0];
    if (w) { web(c).p[w.name] = { name: w.name, g: w.g, b: c.year - w.age, vid: x.vid, alive: true, clan: x.clan && x.clan !== "Civilian-born" ? x.clan : null, temper: pick(TEMPERS), rank: x.shin && roll(60) ? 3 : 0, job: x.shin ? undefined : pick(TRADES), lvl: 24, st: "", rel: 40, kin: 1 }; who[k] = w.name; return; }
    const b = x.b - (q.age || 0), p = person(c, { b, g, vid: q.foe ? foe : x.vid, civ: q.civ || (S.civ && !x.shin && !q.foe) || (S.civ && ["medicine", "sold", "gone"].includes(S.k)), kin: q.kin ? sur(x.n) || undefined : undefined, clan: q.kin ? x.clan && x.clan !== "Civilian-born" ? x.clan : null : undefined, keep: 1 }, no); if (S.k === "medicine") p.job = "somebody who sweeps yards"; if (S.k === "sold") p.job = "a moneylender"; if (q.child) { p.b = y - 2; p.rank = 0; p.lvl = 0; delete p.job; } who[k] = p.name;
  });
  if (o && o.two) who.T = o.two; if (!who.X) { const fam = around(c).filter((q) => q.as === "par" && q.n !== x.n && alive(q.p))[0]; who.X = fam && x.as === "par" ? fam.n : null; }
  Object.keys(who).forEach((k) => { if (!who[k]) { delete who[k]; return; } if (k !== "V") { const a = around(c).find((q) => q.n === who[k]); R[k] = a ? { n: a.n, g: a.g, b: a.b } : roleP(c, who[k]); } R[k].age = Math.max(0, y - R[k].b); }); if (S.k === "winter" && R.D) R.D.age = 2;
  const say = (t) => fill(t, R, W), s = { id: 0, k: S.k, n: say(S.n), y, ask: say(S.ask), who, parts: S.parts.map(([h, f, t]) => ({ h, from: f.split("").map((q) => who[q]).filter(Boolean), t: up(say(t)) })), go: S.go || [], ...(alt && (alt.bad || alt.clear || alt.soft) ? { alt: alt.bad ? "bad" : alt.clear ? "clear" : "soft" } : {}), ...(S.cash ? { cash: S.cash } : {}), ...(S.top ? { top: who[S.top] } : {}), ...(foe ? { foe } : {}), pl: W.pl };
  if (s.parts.some((p) => /\{[A-Za-z.]+\}|undefined|NaN/.test(p.t)) || /\{|undefined/.test(s.ask)) { if (typeof console !== "undefined") console.warn("a story with a hole: " + S.k, s); return null; }
  s.id = (web(c).id = (web(c).id || 0) + 1); web(c).s.push(s);
  (S.ties || []).forEach(([a, b, k, h, why]) => { if (who[a] && who[b]) tie(c, who[a], who[b], k, up(say(why)), { y, h, renew: 1 }); });
  /* what became of them */
  Object.entries(S.st || {}).forEach(([k, st]) => { const w = webPerson(c, who[k]); if (!w) return; if (st !== "dead") w.st = st; if (st === "dead") { w.alive = false; w.diedY = y; w.how = S.k === "winter" ? "died of a fever" : S.k === "fire" ? "died in a fire" : "was killed near " + W.pl; w.rank = Math.min(w.rank, R[k].age < 16 ? 2 : 3); } if (st === "lost") { w.since = y; w.how = "did not come back from a mission near " + W.pl; w.at = "lives in " + W.foe + " under another name"; w.now = foe; } if (st === "away") w.at = W.at ? W.at + " near " + W.pl : "lives far away"; if (st === "held") w.at = "in the Iron Vault"; if (st === "rogue") { w.rogue = true; w.at = "nobody knows where"; w.lvl = Math.max(w.lvl, rr(44, 72)); w.left = y; stray(c, w, S.k === "hand" ? "wounded somebody from the same squad who was in the way" : S.k === "student" ? "took a sealed scroll from the archive" : "left without permission"); } });
  if (S.top && webPerson(c, who[S.top])) { const w = webPerson(c, who[S.top]); w.st = ""; w.rank = 5; w.lvl = Math.max(w.lvl, 60); if (S.k === "report") w.job = "a member of the council"; } if (S.keep) S.keep.split("").forEach((k) => { const w = webPerson(c, who[k]); if (w && w.alive === false) { w.alive = true; delete w.diedY; delete w.how; } });
  if (S.hurt && x.p && x.as === "sib") { x.p.hurt = "the right hand"; x.p.trade = pick(["works at the mission desk", "teaches small children to read", "repairs roofs with one hand"]); } if (S.kid === "T" && who.T) { const t = webPerson(c, who.T), g = roll(50) ? "f" : "m", k = person(c, { b: y + 1, g, vid: t.vid, kin: sur(t.name), clan: t.clan, keep: 1, civ: t.rank === 0 }, no); k.half = x.n; s.kid = k.name; tie(c, t.name, k.name, "family", "Parent and child", { y: y + 1, h: 1 }); tie(c, x.n, k.name, "family", "Nobody has told anybody", { y: y + 1, h: 3 }); }
  return s;
}
export function stray(c, w, why) { if ((c.strays || []).some((p) => p.name === w.name) || wild(c)) return; const age = c.year - w.b; if (age < 15 || age > 62) return; (c.strays = c.strays || []).push({ name: w.name, g: w.g, b: w.b, lvl: w.lvl, vid: w.vid, left: w.left, rogue: true, alive: true, why, did: why, web: 1, temper: w.temper }); }

/* ---------- everybody gets one ---------- */
const CHANCE = { par: 78, sib: 82, sen: 86, love: 52, mate: 46, folk: 48, peer: 20, pupil: 40, kin: 0 };
function plant(c, x, no) {
  const l = leanOf({ temper: x.temper }), age = c.year - x.b, W = web(c), fits = STARTERS.filter((S) => S.v.includes(["peer", "pupil"].includes(x.as) ? "mate" : x.as) && !W.s.some((s) => s.k === S.k)), parents = around(c).filter((q) => q.as === "par"), last = x.as === "par" && parents.every((q) => q.n === x.n || W.had[q.n]) && !W.s.some((s) => parents.some((q) => q.n === s.who.V));
  let got = null; if (age >= 13 || ["mate", "peer", "love", "pupil"].includes(x.as) || (x.as === "sib" && age >= 9)) { if (last || roll(CHANCE[x.as] || 0)) { const pool = fits.slice(); while (pool.length && !got) { let n = Math.random() * pool.reduce((a, S) => a + S.w, 0); const i = pool.findIndex((S) => (n -= S.w) < 0), S = pool.splice(i < 0 ? 0 : i, 1)[0]; let two = null; if (S.two) { const o = around(c).filter((q) => q.as === "folk" && q.n !== x.n && q.g !== x.g && q.b <= x.b && x.b - q.b < 9 && c.year - q.b > 34); /* both were grown then: the younger one tells it */ if (!o.length) continue; two = pick(o).n; } got = give(c, x, S, no, { two }); } } }
  if (x.shin && age >= 17 && !wild(c) && ["par", "sen", "sib", "love"].includes(x.as) && !linksOf(c, x.n).some((q) => q.k === "squad")) squadOf(c, x, no);
  /* friends, and somebody they cannot stand */
  if (["par", "sen", "love", "sib"].includes(x.as) && age >= 12) {
    const me = { n: x.n, g: x.g, b: x.b, shin: x.shin }, make = (k, h) => { const b = x.b + rr(-4, 4), w = person(c, { b, g: ["ex", "love"].includes(k) ? partnerOf(x.n, x.g) : undefined, vid: x.vid, civ: !x.shin || roll(35), keep: k !== "grudge" }, no), y = Math.max(["ex", "love"].includes(k) ? Math.max(x.b, b) + 18 : x.b + 7, Math.min(c.year - 1, x.b + rr(8, Math.max(9, Math.min(34, age - 1))))), why = y >= c.year ? null : reasonFor(c, k, me, { n: w.name, g: w.g, b: w.b, shin: w.rank > 0 }, y); if (!why) { delete W.p[w.name]; return; } tie(c, x.n, w.name, k, why, { y, h }); };
    make("friend", 0); if ((l.trust || 0) + (l.kind || 0) >= 2) make("friend", 0); if (roll(34 - (l.kind || 0) * 9 - (l.trust || 0) * 5)) make("grudge", 1); if (x.as !== "love" && age > 24 && !W.s.some((s) => s.k === "abroad" && s.who.V === x.n) && roll(26)) make("ex", 2); if (roll(16)) make("debt", 2);
    if (x.as === "sen" && age > 26 && !linksOf(c, x.n).some((q) => q.k === "wed") && roll(58)) { const b = x.b + rr(-4, 4), w = person(c, { b, g: partnerOf(x.n, x.g), vid: x.vid, civ: roll(60), keep: 1 }, no), y = Math.min(c.year - 1, Math.max(x.b, b) + rr(20, 28)), why = reasonFor(c, "love", me, { n: w.name, g: w.g, b: w.b, shin: w.rank > 0 }, y); if (why) tie(c, x.n, w.name, "wed", why, { y }); }
  }
}
export function ensureRoots(c) {
  if (!c || !c.stats || !c.name || c.watching || c.canonId === "madara" || typeof c.year !== "number") return; const W = web(c); let no = null; names(c);
  around(c).forEach((x) => { if (W.had[x.n] || story(x.p) || (x.as === "sib" && c.year - x.b < 13) || (x.as === "peer" && c.age < 8) || (x.as === "folk" && c.age < 4)) return; if (!no) no = taken(c); W.had[x.n] = 1; try { plant(c, x, no); } catch (e) { if (typeof console !== "undefined") console.warn("no past for " + x.n, e); } });
}
const names = (c) => { apart(c); const l = new Set(Object.keys(web(c).p).concat(rosterOf(c).map((m) => m.name), around(c).map((x) => x.n), wider(c).map((w) => w.name), (c.kids || []).map((k) => k.name), (c.strays || []).map((p) => p.name), (c.foes || []).map((p) => p.name), (c.lineage || []).map((h) => h.name), Object.values(c.notable || {}).flat().map((p) => p.name), Object.values(c.kages || {}).map((k) => k && k.name).filter(Boolean), /* husbands and wives who are only a name: a child who was called the same would be taken for them */ Object.values(web(c).p).concat(rosterOf(c), (c.peers || {}).p || []).map((m) => m && m.wed).filter((w) => typeof w === "string" && w), c.name)); openIds(c, [...l], everyoneIn(c).map((p) => p.name)); setInUse(l); };
provide("names", (c) => { if (c && c.stats && c.name && typeof c.year === "number" && c.canonId !== "madara") names(c); return true; });
provide("roots", (c) => { ensureRoots(c); return true; });

/* ---------- who somebody is ---------- */
/* { t: in a few words, near: the one of yours they belong to }. A: everybody (systems/people.js), as far as it goes */
const ORDER = ["wed", "family", "love", "friend", "grudge", "teacher", "squad", "saved", "debt", "rival", "ex", "lost", "crush"];
export function roleOf(c, n, relOf) {
  const g = (webPerson(c, n) || {}).g || (isWoman(n) ? "f" : "m");
  const l = linksOf(c, n).filter((q) => q.h < 2 || knows(c, "t" + q.t.id)).map((q) => ({ ...q, r: relOf(q.o) })).filter((q) => q.r).sort((a, b) => (b.r === "you") - (a.r === "you") || /^your /.test(b.r) - /^your /.test(a.r) || ORDER.indexOf(a.k) - ORDER.indexOf(b.k)), q = l[0]; if (!q) return null; if (q.r === "you") return /^In your class/.test(q.why || "") && c.year - ((webPerson(c, n) || {}).b || 0) < 13 ? q.why : roleWord(q.k, q.side, g, "you", q.why, q.t.b === n ? 1 : 0); /* with two brothers it matters which one */ return roleWord(q.k, q.side, g, /^your (brother|sister)$/.test(q.r) && around(c).filter((x) => x.as === "sib").length > 1 ? first(q.o) : q.r, q.why, q.t.b === n ? 1 : 0);
}

/* ---------- asking, and being told ---------- */
/* somebody in prison can be written to, once you can write a letter that the guards do not read to each other */
export const byLetter = (c, n) => nowOf(c, n).st === "held" && (c.age || 0) >= 12;
const canSpeak = (c, n) => { const now = nowOf(c, n); if (byLetter(c, n)) return true; if (now.dead || ["lost", "held", "rogue", "away"].includes(now.st)) return false; const x = around(c).find((q) => q.n === n); return x ? alive(x.p) && !(x.p.st === "rogue" || x.p.gone) && c.year - x.b >= 6 : !!webPerson(c, n) || true; };
export const asked = (c) => ((c.web || {}).asked && c.web.asked.y === c.year ? c.web.asked.n : []);
export function asksFor(c, x) {
  if (!x || x.me || !x.alive || !canSpeak(c, x.n) || (c.age || 0) < 5) return []; const near = closeTo(c, x), lean = leanOf({ temper: temperIn(x.p) || (webPerson(c, x.n) || {}).temper });
  return storiesOf(c, x.n).map((s) => { const i = nextPart(c, s); if (i < 0) return null; const p = s.parts[i], can = p.from.includes(x.n); return { s, i, can, letter: byLetter(c, x.n), odds: Math.round(cl((near >= p.h ? 88 : near === p.h - 1 ? 42 : byLetter(c, x.n) ? 30 : 10) + (lean.trust || 0) * 5 - (p.h >= 3 ? 8 : 0), 4, 97)), label: s.ask === s.who.T ? askOf(s, x.n) : askOf(s), others: p.from.filter((n) => n !== x.n && canSpeak(c, n)) }; }).filter(Boolean);
}
/* one part of a story as one would tell it now. Whatever somebody did every year is told in the past once it is over */
const settled = (c, s) => ((c.web || {}).g || []).some((g) => g.s === s.id && g.done && ["mended", "paid"].includes(g.how));
export function partText(c, s, i) {
  let t = s.parts[i].t; const over = settled(c, s); (HABITS[s.k] || []).forEach(([p, who, re, to]) => { if (p === i && (over || who.split("").some((k) => s.who[k] && nowOf(c, s.who[k]).dead))) t = t.replace(re, to); });
  const T = webPerson(c, s.who.T); if (s.k === "apprentice" && T && c.year - T.b >= 18) (HABITS.apprentice).forEach(([p, , re, to]) => { if (p === i) t = t.replace(re, to); }); return early(c, t);
}
/* the same for the reason of a tie */
export const whyNow = (c, t) => { const why = t.why || ""; if (!t.end && !nowOf(c, t.a).dead && !nowOf(c, t.b).dead) return why; const w = WERE.find((q) => q[0].test(why)); return w ? why.replace(w[0], w[1]) : why; };
/* everything that you could ask somebody close to you about, what has been begun first. What you have asked about this year stays in the list (was: 1), because it is not answered yet */
export function openAsks(c, all) {
  if (!c.web || c.watching || c.alive === false || (c.age || 0) < 5) return []; const out = [], was = asked(c); around(c).forEach((x) => { const had = was.includes(x.n); if ((had && !all) || !alive(x.p)) return; const X = { n: x.n, p: x.p, alive: true, fam: ["par", "sib"].includes(x.as) || x.p === c.spouse }; asksFor(c, X).forEach((a) => { if (a.can && a.odds >= (had ? 25 : 40)) out.push({ n: x.n, s: a.s, i: a.i, odds: a.odds, label: a.label, was: had ? 1 : 0 }); }); });
  return out.sort((a, b) => a.was - b.was || (b.i > 0) - (a.i > 0) || b.odds - a.odds).filter((q, i, l) => l.findIndex((z) => z.s === q.s) === i);
}
const NOLETTER = ["There was no answer.", "{f} wrote back about the food and the weather, and did not say anything about it.", "The answer was two lines long, and {f} asks you not to write about it again."];
const NO = ["{f} did not want to talk about it. “That's an old story,” {he} said.", "{f} said that {he} had no time for that now.", "“Ask me when you're older,” said {f}.", "“Why do you want to know that?” asked {f}, and did not answer.", "{f} did not want to talk about it, and you did not press {him}."];
export function askAbout(c, L, x, sid) {
  const a = asksFor(c, x).find((q) => q.s.id === sid), W = web(c); if (!a || asked(c).includes(x.n)) return false; if (!W.asked || W.asked.y !== c.year) W.asked = { y: c.year, n: [] }; W.asked.n.push(x.n); const f = first(x.n), p = x.p || {}, lift = (n) => { if (typeof p.rel === "number") p.rel = cl(p.rel + n); else if (typeof p.bond === "number") p.bond = cl(p.bond + n); };
  if (!a.can) { P(L, f + " does not know more about it than you do." + (a.others.length ? " “Ask " + first(a.others[0]) + ",” said " + f + "." : ""), "n"); return true; }
  if (!roll(a.odds)) { if (!a.letter) lift(-1); const l = a.letter ? NOLETTER : NO.filter((t) => c.age < 16 || !/older/.test(t)); P(L, (a.letter ? "You wrote to " + f + " in prison and asked " : "You asked ") + aboutIt(askOf(a.s)) + ". " + pick(l).replace(/\{(\w+)\}/g, (m, k) => ({ f, he: x.g === "f" ? "she" : "he", him: x.g === "f" ? "her" : "him" }[k])) + " You can ask again in " + (c.year + 1) + ".", "n"); return true; }
  tell(c, L, a.s, a.i, x.n, a.letter ? "letter" : true); lift(3); return true;
}
/* somebody tells you the next part. It is written down who it was */
export function tell(c, L, s, i, by, told) {
  learn(c, partKey(s, i), by); const p = s.parts[i], who = by === c.name ? null : by; c.web.news = { y: c.year, s: s.id }; if (L) P(L, (who ? (told === "letter" ? first(who) + " has answered your letter about " + askOf(s, who) + ". " : told ? "You asked " + first(who) + " " + aboutIt(askOf(s, who)) + ". " : (ask("nameFull", c, who) || first(who)) + " told you something about " + askOf(s, who) + ". ") : "") + (who ? partText(c, s, i).split(who).join(first(who)) : partText(c, s, i)), p.h >= 2 ? "e" : "n");
  /* somebody who is a secret until then can be found on the page from now on */
  ((c.web || {}).t || []).forEach((t) => { if (t.h > 0 && t.h <= p.h && Object.values(s.who).includes(t.a) && Object.values(s.who).includes(t.b)) learn(c, "t" + t.id, by); }); if (s.kid && p.h >= 3) (c.web.t || []).forEach((t) => { if (t.a === s.kid || t.b === s.kid) learn(c, "t" + t.id, by); });
}
/* once in a while somebody begins to talk without being asked. Children are told stories more often than anybody else */
function tellTick(c, L) {
  /* somebody who has left the village is not at the table where such things are told */
  if (c.age < 5 || c.watching || c.rogue || !roll(c.age < 13 ? 52 : c.age < 20 ? 34 : 24)) return; const A = {}; around(c).forEach((x) => { A[x.n] = { n: x.n, p: x.p, fam: ["par", "sib"].includes(x.as) || x.p === c.spouse, alive: alive(x.p) }; });
  const l = []; (c.web.s || []).forEach((s) => { const i = nextPart(c, s); if (i < 0) return; const p = s.parts[i]; p.from.forEach((n) => { const x = A[n]; if (x && canSpeak(c, n) && closeTo(c, x) >= p.h) l.push([s, i, n]); }); }); if (!l.length) return; const [s, i, n] = pick(l); tell(c, L, s, i, n, false);
}

/* ---------- they live on ---------- */
function liveOn(c) {
  Object.values(web(c).p).forEach((w) => { if (w.alive === false || w.st === "lost") return; /* the story decides what happens to somebody of the story */ if (w.story) { if (isDead(c, w.story)) { w.alive = false; w.diedY = c.year; } return; } const age = c.year - w.b, war = !!c.war || !!greatWarAt(c.year); w.age = age; if (age > 60 && roll((age - 60) * 0.7)) { w.alive = false; w.diedY = c.year; w.how = "died at " + age; } else if (w.rank >= 2 && age > 14 && age < 60 && !w.st && roll(war ? 1.6 : 0.4)) { w.alive = false; w.diedY = c.year; w.how = "was killed on a mission near " + placeOf(c); } if (w.rank === 1 && age === 12) w.rank = 2; if (w.rank === 2 && age > 14 && roll(14)) w.rank = 3; if (w.rank === 3 && age > 21 && roll(5)) w.rank = 4; if (w.rank && w.alive && age < 34) w.lvl = Math.min(84, (w.lvl || 10) + rr(0, 3)); if (typeof w.rel === "number" && w.rel > 34 && roll(40)) w.rel -= 1; });
}
onYear("what people have behind them", (c, L) => { if (c.watching || c.alive === false) return; ensureRoots(c); if (!c.web) return; liveOn(c); tellTick(c, L); });

/* somebody whom a person of yours has lost before you were born. If there is nobody yet, there is one now, and everybody will remember them the same way */
provide("lostFriend", (c, n) => {
  if (!c.web || !n) return null; const x = around(c).find((q) => q.n === n); if (!x) return null; const old = linksOf(c, n, 1).filter((q) => ["squad", "friend"].includes(q.k)).map((q) => webPerson(c, q.o)).find((w) => w && w.alive === false && w.diedY < c.birthYear);
  if (old) return old; const w = person(c, { b: x.b + rr(-2, 2), vid: x.vid, keep: 1, clan: null }, taken(c)); w.alive = false; w.diedY = Math.max(x.b + 15, c.birthYear - rr(1, 9)); if (w.diedY >= c.birthYear) w.diedY = c.birthYear - 1; w.how = "was killed on a mission near " + placeOf(c); w.rank = 3;
  tie(c, n, w.name, "friend", "They were in the same squad when they were young", { y: x.b + 12, h: 0 }); return w;
});
/* a younger brother or sister */
onYear("a younger sibling", (c, L) => {
  if (c.age < 1 || c.age > 9 || c.canonId || !c.parents || !alive(c.parents.f) || !alive(c.parents.m) || (c.sibs || []).filter((s) => s.by > c.birthYear).length || !roll(7)) return; const m = c.parents.m, age = c.year - (m.b || c.year - 30); if (age > 43) return; const g = roll(50) ? "f" : "m", n = givenName(g, [first(c.name), first((c.sibling || {}).name)]) + " " + (sur(c.name) || sur(c.parents.f.name)), s = { name: n, g, gender: g, by: c.year, alive: true, rel: 60, clan: c.clan }, had = c.sibling; if (!c.sibling) c.sibling = s; else c.sibs = (c.sibs || []).concat([s]); P(L, "You have " + (had && had.g === g ? "another " : "a ") + (g === "f" ? "sister" : "brother") + (had && had.g !== g ? " as well" : "") + " now. " + (g === "f" ? "Her" : "His") + " name is " + first(n) + ".", "g");
});

/* ---------- the next life ---------- */
/* What happened to you becomes what your child knows about you. Friends, rivals and enemies of the life before are now the friends, rivals and enemies of a parent, with the reasons that they really have */
onHeir("what people have behind them", (old, nc) => {
  const W = JSON.parse(JSON.stringify(old.web || { p: {}, t: [], s: [], k: {}, g: [], had: {}, id: 0 })), who = old.name; W.g = []; W.asked = null; delete W.news; nc.web = W; const keep = (p, o) => { if (!p || !p.name) return null; if (!W.p[p.name]) W.p[p.name] = { name: p.name, g: p.g || p.gender || (isWoman(p.name) ? "f" : "m"), b: p.b || p.by || (typeof p.age === "number" ? old.year - p.age : old.birthYear || old.year - 30), vid: p.vid || old.village, clan: p.clan || null, temper: temperIn(p) || pick(TEMPERS), rank: p.rank === undefined ? 3 : p.rank, lvl: p.lvl || p.pw || 30, alive: p.alive !== false && !p.dead, st: p.st === "held" ? "held" : p.rogue ? "rogue" : "", rogue: !!p.rogue, diedY: p.diedY || p.died || undefined, job: p.job, rel: 30, ...(o || {}) }; return p.name; };
  const said = (n) => { const l = ((old.mem || {})[n] || []).slice().sort((a, b) => Math.abs(b.w) - Math.abs(a.w))[0]; return l ? { y: l.y, t: "“" + l.t.replace(/[.]$/, "") + ",” " + first(n) + " says about it to this day" } : null; }, mark = (p, k, why, o) => { const n = keep(p); if (!n) return; const s = said(n); nc.year = nc.year || old.year; tie(nc, who, n, k, why || (s && s.t) || "They have known each other since they were young", { y: (s && s.y) || old.year, h: 0, ...(o || {}) }); };
  (old.team || []).forEach((t) => mark(t, "squad", "They were in the same squad")); if (old.sensei && !story(old.sensei)) { const n = keep(old.sensei); if (n) tie(nc, n, who, "teacher", "Taught them when they were Genin", { y: (old.birthYear || 0) + 12 }); }
  everyPeer(old).filter((p) => !p.id).forEach((p) => { if (p.rv && !p.rv.over) mark(p, p.rv.k === "nemesis" ? "grudge" : "rival", p.rv.k === "nemesis" ? null : "They have measured themselves against each other since " + p.rv.y); else if (p.pupil && (p.rel || 0) >= 30) mark(p, "teacher", "Learned from " + first(who) + " as a Genin"); else if ((p.rel || 0) >= 66) mark(p, "friend"); }); (old.foes || []).filter((p) => p.rv && !p.rv.over && !p.id).forEach((p) => { const n = keep(p); if (n) { const s = said(n); tie(nc, n, who, "grudge", p.rv.say ? "“" + String(p.rv.say).replace(/[.]$/, "") + ",” " + first(n) + " says" : (s && s.t) || "They have fought each other", { y: p.rv.y, h: 0 }); } });
  if (old.crush && old.crush.name && !(old.spouse && old.spouse.name === old.crush.name)) mark(old.crush, "ex", null, { h: 2 }); W.had[who] = 1; if (old.spouse) W.had[old.spouse.name] = 1; thin(W, old, who);
});
/* a family remembers its own people, and those who mattered to them. Whoever was only a friend of a friend of a grandmother is forgotten, or the store would grow with every generation */
function thin(W, old, who) {
  const mine = [who, (old.spouse || {}).name, (old.mate0 || {}).name, ((old.parents || {}).m || {}).name, ((old.parents || {}).f || {}).name].concat([old.sibling].concat(old.sibs || [], old.kids || []).map((q) => q && q.name)).filter(Boolean), M = new Set(mine), late = (n) => { const w = W.p[n]; return !w || (w.alive === false && old.year - (w.diedY || w.since || old.year) > 25); }, near = new Set(mine);
  W.t.forEach((t) => { if (t.end && old.year - t.end.y > 12) return; const o = M.has(t.a) ? t.b : M.has(t.b) ? t.a : null; if (o && W.p[o] && (!late(o) || t.a === who || t.b === who)) near.add(o); });
  const weight = (q) => { const l = Object.values(q.who); return (l.includes(who) ? 9 : 0) + (l.includes((old.spouse || {}).name) ? 6 : 0) + l.filter((n) => M.has(n)).length * 2 + l.filter((n) => near.has(n) && !late(n)).length + ((W.k["s" + q.id + ":0"] || W.k["s" + q.id + ":1"]) ? 2 : 0); }; W.s = W.s.filter((q) => Object.values(q.who).some((n) => near.has(n))).sort((a, b) => weight(b) - weight(a)).slice(0, 9).sort((a, b) => a.y - b.y);
  const hold = new Set([...near].concat(W.s.flatMap((q) => Object.values(q.who).concat(q.kid || [], q.top || [])))); Object.keys(W.p).forEach((n) => { if (!hold.has(n)) delete W.p[n]; }); W.t = W.t.filter((t) => hold.has(t.a) && hold.has(t.b) && !(t.end && old.year - t.end.y > 12)); const S = new Set(W.s.map((q) => "s" + q.id)), Tn = new Set(W.t.map((t) => "t" + t.id)); Object.keys(W.k).forEach((k) => { if (!S.has(k.split(":")[0]) && !Tn.has(k)) delete W.k[k]; }); Object.keys(W.had).forEach((n) => { if (!hold.has(n)) delete W.had[n]; }); delete W.told; delete W.seen; delete W.asked2; delete W.love;
}
