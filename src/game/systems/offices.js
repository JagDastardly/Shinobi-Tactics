/* One office at a time. Whoever leads a village does not rule the country as well, and whoever wears a mask at night does not sit in the court by day.
   So nobody ever argues with themselves, borrows money from themselves or judges themselves.
     officesOf(c)          what this person is now: [ids of OFFICE]
     mayTake(c, id)        { no: why they cannot have it now, cost: what they would give up for it }. A page says it before anybody presses anything
     quit(c, id, why)      gives one up, and says who has it now. It goes to somebody who really exists, and who remembers it
     settle(c, L)          after every action and once a year: somebody has a new office, so the one before it is over. Whoever has left the village has none there
     goWith(f)             an exception, for a story or for something hidden: f(c, a, b) => true when this person may have both a and b
   c.offNow: the offices they had when somebody looked last. c.offY: { id: the year in which it began }
   A new office is one entry in OFFICE. Nothing else has to know about it.
     seat   true for the ones that nobody leaves for a smaller one       has(c)  they have it
     as     what stands behind "You are "                                it      what stands behind "You gave up "
     out    (c, vid, why) => who has it now, in one sentence or nothing  home    true when it belongs to a village, and ends with it
     free   offices that go with it although they are not in PAIRS below */
import { P, cl, pick, randName } from "../core/helpers.js";
import { leads } from "../core/leads.js";
import { folkOf } from "../core/clanfolk.js";
import { VILLAGES } from "../data/villages.js";
import { TT, eraOf, newsItem, rankLabel } from "../data/shinobi.js";
import { bornClan } from "../clans/ladder.js";
import { BENCH_SEATS } from "../law/tribunal.js";
import { ironEnd } from "../law/scales.js";
import { addTitle, handOverSeat } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { ensureCourt, postOf } from "./daimyoCourt.js";
import { headOf, leaveHunt } from "./hunters.js";
import { everyPeer, jot, living } from "./peers.js";
import { onHeir, onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

const old = (c) => !!eraOf(c).hideVillages, list = (l) => (l.length < 2 ? l[0] || "" : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
const kageWord = (c) => eraOf(c).kage || (VILLAGES.find((v) => v.id === c.village) || {}).kage || "Kage", MASKS = ["Heron", "Owl", "Badger", "Falcon", "Boar", "Viper", "Deer", "Rat"];
/* somebody of this village who could do it, and has nothing like it yet. They remember whom it came from */
function next(c, vid, what, least) {
  const l = everyPeer(c).filter((p) => living(p) && !p.st && !p.rogue && !p.id && (p.vid || c.village) === vid && (p.rank || 0) >= (least || 3) && (p.rank || 0) < 5 && (p.age || 30) >= 20).sort((a, b) => (b.pw || 0) - (a.pw || 0)).slice(0, 4), p = pick(l);
  if (p) { jot(c, p, "became " + what + ", after " + c.name, "rank"); return p.name; } const n = ((c.notable || {})[vid] || []).filter((q) => q && q.name && q.alive !== false); return n.length ? pick(n).name : null;
}
/* the next one who commands the Jonin */
function follow(c, vid) { const x = headOf({ ...c, village: vid }); if (!x) return ""; const p = x.p || everyPeer(c).find((q) => q.name === x.n && living(q)); if (p && p.rank !== 5) { p.rank = 5; jot(c, p, "became the " + rankLabel(c, 5) + ", after " + c.name, "rank"); } return x.n + " commands the Jonin now."; }
export const leadsClan = (c) => !!c && (bornClan(c) ? !!c.clanHeadIsYou || (old(c) && leads(c)) : !!c.myClan && (c.clanHeads || {})[c.myClan.name] === c.name && !c.myClan.regent);

export const OFFICE = {
  kage: { seat: 1, home: 1, has: (c) => (leads(c) || (!!c.founded && !c.retired && !c.rogue)) && (!old(c) || !!c.founded), as: (c) => "the " + kageWord(c), it: (c) => "the office of " + kageWord(c), out: (c, vid, why) => {
    const ln = c.line && c.line[vid], had = ln && ln.current && ln.current.player; c.leftHat = c.year; c.vil = null; if (c.rank >= 6) { c.rank = 4; if (!c.rogue) c.rankName = rankLabel(c, 4); } if (!had) return "";
    addTitle(c, kageWord(c) + " (retired)"); ln.current.player = false; const nw = handOverSeat(c, vid, { why: why === "rogue" ? "left the village" : "took another office", quiet: why !== "rogue" }), p = (ln.past || [])[ln.past.length - 1]; if (p) p.player = true;
    return nw ? nw.name + " leads " + vName2(vid) + " now." : ""; } },
  daimyo: { seat: 1, has: (c) => !!c.daimyoSeat, as: (c) => "the daimyo of the " + c.daimyoSeat.land, it: (c) => "the rule over the " + c.daimyoSeat.land, out: (c, vid, why) => {
    const ds = c.daimyoSeat, v = ds.vid || vid; if (!c.court || !c.court.folk) ensureCourt(c, null); const ct = c.court, h = (ct.folk || {}).h, n = h ? h.name : randName(); if (h) delete ct.folk.h; c.daimyo = c.daimyo || {}; c.daimyo[v] = { name: n, since: c.year }; ct.dm = n; ct.favor = cl(h ? Math.round((h.trust || 30) * (ds.how === "seized" || why === "rogue" ? 0.4 : 0.9)) : 20); if (c.rankName === "Daimyo") c.rankName = ds.rn || rankLabel(c, c.rank); c.lordWas = { land: ds.land, from: ds.since, to: c.year }; c.daimyoSeat = null; addTitle(c, "Daimyo of the " + ds.land + " (retired)");
    newsItem(c, n + " is the new daimyo of the " + ds.land + ", after " + c.name + ".", "THE COURTS", true); return n + (h ? ", who had been the heir," : "") + " rules the country now."; } },
  iron: { seat: 1, has: (c) => !!(c.iron && c.iron.seated), as: () => "the Arbiter of the Iron Scales", it: () => "the office of the Arbiter", say: (c, L, why, id) => ironEnd(c, L, why === "rogue" ? "rogue" : id === "kage" ? "hat" : "office"), out: () => "" },
  head: { home: 1, has: (c) => (c.rank || 0) === 5 && !c.retired && !c.rogue, then: (c, vid) => follow(c, vid), as: (c) => "the " + rankLabel(c, 5) + (old(c) ? " of the " + c.clan : " of " + vName2(c.village)), it: () => "the command of the Jonin", out: (c, vid) => {
    c.rank = 4; if (!c.rogue && c.rankName !== "Daimyo") c.rankName = rankLabel(c, 4); return follow(c, vid); } },
  anbu: { home: 1, has: (c) => !!c.anbu, as: (c) => (c.anbu.commander ? "the commander of ANBU" : c.anbu.captain ? "the captain of ANBU Squad " + c.anbu.squad : "a member of ANBU"), it: (c) => (c.anbu.commander ? "the command of ANBU" : c.anbu.captain ? "the lead of ANBU Squad " + c.anbu.squad : "your place in ANBU"), out: (c) => {
    const A = c.anbu; c.anbu = null; c.anbu0 = { code: A.code, squad: A.squad, missions: A.missions || 0, captain: !!A.captain, commander: !!A.commander, out: c.year }; addTitle(c, TT(c, "anbuName") + " (retired)"); const w = MASKS.filter((m) => m !== A.code)[(A.squad || 0) % 7]; return A.commander ? "Somebody who is called " + w + " commands ANBU now." : A.captain ? w + " leads the squad now." : ""; } },
  hunter: { home: 1, has: (c) => !!c.hunter, as: (c) => "one of the hunter-nin of " + vName2(c.hunter.vid || c.village), it: () => "your place among the hunter-nin", out: (c) => { leaveHunt(c, []); return ""; } },
  court: { has: (c) => !!postOf(c), as: (c) => postOf(c).n + " at the daimyo's court", it: (c) => "the post of " + postOf(c).n, out: (c, vid) => { const p = postOf(c); c.court.post = null; const n = next(c, vid, p.n + " at the court"); return n ? n + " is " + p.n + " now." : ""; } },
  bench: { home: 1, has: (c) => !!(c.bench && c.bench.seat), as: (c) => "the " + seatOf(c).n, it: (c) => "the seat of the " + seatOf(c).n, out: (c, vid) => { const s = seatOf(c); c.bench.seat = null; c.bench.docket = []; const n = next(c, vid, s.n); return n ? n + " is the " + s.n + " now." : ""; } },
  clan: { has: leadsClan, home: 1, as: (c) => "the head of the " + c.clan, it: (c) => "the lead of the " + c.clan, out: (c) => {
    const nh = folkOf(c).filter((m) => (m.age || 30) >= 22 && m.shin !== 0 && m.role !== "Elder").sort((a, b) => (b.role === "War Captain" ? 40 : 0) + (b.pw || 0) - (a.role === "War Captain" ? 40 : 0) - (a.pw || 0))[0]; if (!nh) return ""; c.clanHeads = c.clanHeads || {}; c.clanHeads[c.clan] = nh.name; if (c.myClan) { c.myClan.regent = nh.name; c.myClan.headIsYou = false; } else { c.clanHeadIsYou = false; c.clanRole = "War Captain"; } nh.role = "Clan Head"; jot(c, nh, "leads the clan, after " + c.name, "rank"); return nh.name + " leads the " + c.clan + " now."; } },
};
const seatOf = (c) => BENCH_SEATS.find((s) => s.id === (c.bench || {}).seat) || BENCH_SEATS[0];
/* the head of a clan belongs to a family and not to the state: it goes with everything except the two that must not belong to anybody */
const FREE = { clan: ["kage", "head", "anbu", "hunter", "court", "bench"] };
const EXCEPT = []; export const goWith = (f) => EXCEPT.push(f);
const apart = (c, a, b) => a !== b && !(FREE[a] || []).includes(b) && !(FREE[b] || []).includes(a) && !EXCEPT.some((f) => f(c, a, b) || f(c, b, a));

export const officesOf = (c) => (c && c.alive !== false ? Object.keys(OFFICE).filter((k) => OFFICE[k].has(c)) : []);
export const asWord = (c, k) => OFFICE[k].as(c);
/* what would have to be given up for this one */
const clashes = (c, id) => officesOf(c).filter((k) => apart(c, k, id));
export function mayTake(c, id) {
  const l = clashes(c, id), top = l.find((k) => OFFICE[k].seat); if (c.founded && l.includes("kage")) return { no: "You lead a village that you have founded yourself, and nobody can have two offices", cost: "" };
  if (top && !OFFICE[id].seat) return { no: "You are " + OFFICE[top].as(c) + ", and nobody can have two offices", cost: "" }; return { no: "", cost: list(l.map((k) => OFFICE[k].it(c))) };
}
/* the same as a sentence for the note under a button */
export const costText = (c, id) => { const x = mayTake(c, id); return x.no ? " " + x.no + "." : x.cost ? " You would give up " + x.cost + " for it, because nobody can have two offices." : ""; };

/* sure: they had it a moment ago, and whatever happened has already taken it from them */
export function quit(c, id, why, vid, forId, L, sure) { const O = OFFICE[id]; if (!O || (!sure && !O.has(c))) return null; const it = O.it(c); if (O.say) { O.say(c, L || [], why, forId); return { it: "", who: "" }; } const who = O.out(c, vid || c.village, why) || ""; if (c.offY) delete c.offY[id]; return { it, who }; }
function endAll(c, L, l, why, head, vid, forId, sure) {
  const out = l.map((k) => quit(c, k, why, vid, forId, L, sure)).filter(Boolean), its = out.map((o) => o.it).filter(Boolean), who = out.map((o) => o.who).filter(Boolean).join(" "); if (its.length) P(L, head(list(its)) + (who ? " " + who : ""), why === "rogue" ? "b" : "n");
}
const now = (c) => { c.offNow = officesOf(c); c.offAt = c.village; };
export function settle(c, L) {
  if (!c || c.alive === false || c.watching) return; const cur = officesOf(c); if (!c.offNow) { /* a life from before 24 may have several of them. They choose one themselves */
    now(c); c.offY = {}; cur.forEach((k) => { c.offY[k] = c.year; }); if (cur.some((a) => cur.some((b) => apart(c, a, b)))) queueScene(c, "office:two", {}); return; }
  c.offY = c.offY || {}; const went = c.offAt && c.offAt !== c.village && !c.rogue;
  if (went) { const l = cur.filter((k) => c.offNow.includes(k) && (OFFICE[k].home || k === "daimyo" || k === "court")); if (l.length) endAll(c, L, l, "moved", (t) => "When you moved away, you gave up " + t + ".", c.offAt); now(c); return; }
  /* a missing-nin has nothing in the village anymore. Only a country that they have taken by force afterward is theirs */
  if (c.rogue) { const had = [...new Set(c.offNow.concat(cur))], l = had.filter((k) => (OFFICE[k].home && !(k === "clan" && c.myClan)) || k === "court" || (k === "daimyo" && !c.offRogue && c.offNow.includes("daimyo"))).filter((k) => ["kage", "head"].includes(k) || OFFICE[k].has(c)); if (l.length && !c.founded) endAll(c, L, l, "rogue", (t) => "You have left the village, and lost " + t + ".", null, null, true); c.offRogue = 1; now(c); return; } c.offRogue = undefined;
  if ((c.scenes || []).some((s) => s.k === "office:two")) { now(c); return; }
  const fresh = cur.filter((k) => !c.offNow.includes(k)); fresh.forEach((k) => { c.offY[k] = c.year; const l = clashes(c, k).filter((q) => !fresh.includes(q) || !OFFICE[q].seat || OFFICE[k].seat); if (!l.length || !OFFICE[k].has(c)) return; const as = OFFICE[k].as(c); endAll(c, L, l, "two", (t) => "You are " + as + " now, and nobody can have two offices. You gave up " + t + ".", null, k); });
  /* whoever goes from the command of the Jonin to the office of the Kage leaves it to the next one */
  if (c.offNow.includes("head") && !cur.includes("head") && cur.includes("kage")) { const t = follow(c, c.village); if (t) P(L, t, "n"); }
  now(c);
}
/* before the deed, where the order matters: the daimyo who confirms a Kage must not be that Kage */
export function room(c, L, id) { const l = clashes(c, id); if (!l.length) return; endAll(c, L, l, "two", (t) => "You gave up " + t + ", because nobody can have two offices.", null, id); now(c); }
provide("offices", settle); provide("room", room); provide("quit", quit); provide("mayTake", mayTake); provide("leadsClan", leadsClan);
onYear("offices", settle);
/* what somebody ruled does not stay with a family. The seat of a daimyo goes back to the house that had it before */
onHeir("offices", (was, nc) => {
  nc.offNow = undefined; nc.offY = undefined; nc.offAt = undefined; if (!was.daimyoSeat) return; const ds = was.daimyoSeat, v = ds.vid || was.village, h = ((was.court || {}).folk || {}).h, n = h ? h.name : randName(); nc.daimyo = nc.daimyo || {}; if (!nc.daimyo[v] || nc.daimyo[v].name === was.name) nc.daimyo[v] = { name: n, since: nc.year };
});

/* ---------- a life from before 24 that has two of them ---------- */
scenes({
  "office:two": {
    who: false, urgent: true, ok: (c) => { const l = officesOf(c); return l.some((a) => l.some((b) => apart(c, a, b))); }, head: "A NEW LAW", t: "Nobody may have two offices anymore",
    line: "hall|day|lamp 90 100 14,lamp 910 100 14|me 300 235 thinking,envoy 620 235 < cold,old 760 225 < thinking|scroll 480 316 50,desk 480 392 90",
    d: (c) => "The daimyo and the council have made a new law, because too much was decided by people who sat on both sides of the same table. You are " + list(officesOf(c).filter((k) => officesOf(c).some((b) => apart(c, k, b))).map((k) => OFFICE[k].as(c))) + ". You may keep only one of these.",
    a: (c) => officesOf(c).filter((k) => clashes(c, k).length).map((k) => { const l = clashes(c, k); return { t: "Stay " + OFFICE[k].as(c), s: "You give up " + list(l.map((q) => OFFICE[q].it(c))) + ".", e: (c2, L) => { const as = OFFICE[k].as(c2); endAll(c2, L, clashes(c2, k), "two", (t) => "You are still " + as + ", and gave up " + t + ".", null, k); now(c2); newsItem(c2, "There is a new law in the whole country: nobody may have two offices at once.", "THE COURTS"); } }; }),
  },
});


