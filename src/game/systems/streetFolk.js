/* The nine people of your street are people. They have a temper and a past, they marry, quarrel, move away, grow old and die, and somebody else comes after them: a daughter who has helped there for years, somebody
   from another village, or somebody you know who has given up being a shinobi. (data/streetFolk.js has the words, life/folk.js what they ask of you and what they do for you.)
     known(c, f)           fills in what somebody from an older life is missing. It never changes a name or a face
     bondTo(c, f, n)       how close you are. Somebody who also is a classmate or a teammate has only one such number
     visit(c, L, id)       you stop by: a scene with a picture, what they talk about, and what you say
     showAsk(c, L, ...)    what came of helping somebody, with a picture
     streetYear(c, L)      once a year: who comes, who goes, and what happens between them
     streetNews(c)         what has changed there in the last years, the newest first
   c.folk.list: the nine. c.folk.past: whoever used to be here: { ..., how: "died" | "away" | "rest" | "grown", y, to }. Nobody disappears: people remember them, and some write
   What somebody talks about is always something that is true: about them, about you, about two others, or about somebody who is gone */
import { P, cl, givenName, money, pick, randName, roll, rr, takeName } from "../core/helpers.js";
import { fit, leanOf } from "../core/lean.js";
import { couldLove } from "../core/drawn.js";
import { firstName } from "../core/text.js";
import { linksOf, tie, untie } from "../core/web.js";
import { TEMPERS } from "../data/gifts.js";
import { MOODS } from "../data/moods.js";
import { isWoman } from "../data/looks.js";
import { AWAY, BEFORE, BYE, HELLO, MEMO, QUARRELS, REPLY, TALK, WORKS, WORKS_OLD } from "../data/streetFolk.js";
import { ASK_PIC, MEET_PIC, VISIT_PIC } from "../data/streetPics.js";
import { FOLK_SAY, fameTier, folkCalled, folkDone, folkEnsure, folkHome, folkPerkCheck, folkReq, folkReqFor, folkText, folkVillageName, isHer, meetAnswer, meetAt, meetText } from "../life/folk.js";
import { newsItem } from "../data/shinobi.js";
import { preVillage } from "../war/warroom.js";
import { alive as villages, fighting } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { atWarWith, landAt } from "../world/lands.js";
import { remember } from "../world/memory.js";
import { seen } from "../core/facts.js";
import { patrolOdds } from "../adventure/patrol.js";
import { everyPeer, jot, living, peer } from "./peers.js";
import { taken } from "./roots.js";
import { ask, provide } from "./registry.js";
import { odds, oddsWord, queueScene, sceneSource, scenes, tryOdds } from "./scenes.js";

const F = (n) => firstName(n || ""), up = (t) => t.charAt(0).toUpperCase() + t.slice(1), hash = (s) => [...String(s)].reduce((a, q) => (a * 31 + q.charCodeAt(0)) >>> 0, 7), PRO = (f) => (isHer(f) ? ["she", "her", "her"] : ["he", "him", "his"]), sur = (n) => String(n || "").split(" ").slice(1).join(" ");
const here = (c) => ((c.folk || {}).list || []).filter((f) => f && f.alive !== false), past = (c) => (c.folk || {}).past || [], find = (c, id) => ((c.folk || {}).list || []).find((f) => f.id === id) || null, works = (c, r) => { const W = preVillage(c) ? WORKS_OLD : WORKS; return W[r] || W.elder; }, at = (c, r) => works(c, r)[0]; export const does = (c, r) => works(c, r)[1];
/* and what somebody did, of whom it is over now */
const DID = { runs: "ran", teaches: "taught", works: "worked", sits: "sat", trades: "traded", stands: "stood", lives: "lived", cooks: "cooked", treats: "treated", goes: "went", trains: "trained" }, did = (c, r) => does(c, r).replace(/^\w+/, (m) => DID[m] || m);
const say = (c, f, t, more) => { const M = { N: F(f.name), of: F(f.of), from: f.from ? vName2(f.from) : "", V: folkVillageName(c), ...(more || {}) }; return folkText(c, f, String(t).replace(/\{(\w+)\}/g, (m, k) => (M[k] === undefined ? m : M[k]))).replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase()); };

/* ---------- who they are ---------- */
export function known(c, f) {
  if (!f || !f.name) return f; if (!f.g) f.g = isWoman(f.name) ? "f" : "m"; if (!f.temper) f.temper = TEMPERS[hash(f.name) % TEMPERS.length]; if (typeof f.b !== "number") f.b = c.year - (f.age || 30); if (f.since === undefined) f.since = Math.max(f.b + (f.role === "apprentice" ? 6 : 18), Math.min(c.year, (c.folk || {}).since || c.year)); if (!f.log) f.log = [];
  if (f.peer) { const p = peer(c, f.peer); if (p && typeof p.rel === "number") f.bond = p.rel; } return f;
}
export function bondTo(c, f, n) { if (!f) return; f.bond = cl((f.bond || 0) + n); const p = f.peer ? peer(c, f.peer) : null; if (p && typeof p.rel === "number") p.rel = f.bond; }
/* everybody in one look: the nine with everything that belongs to them */
export function streetOf(c) { const S = c.folk; if (!S || !S.list) return []; S.list.forEach((f) => known(c, f)); if (!S.past) S.past = []; return S.list; }

/* ---------- who comes after somebody ---------- */
const slot = (c, old, o) => ({ id: old.id, role: old.role, bond: rr(6, 16), alive: true, seen: null, req: null, rank: 0, mentor: 0, perked: false, since: c.year, log: [], ...o });
const nameFor = (c, g, last) => { const no = taken(c); here(c).concat(past(c)).forEach((f) => no.add(F(f.name))); let n = ""; const fam = new Set(here(c).concat(past(c).slice(-6)).map((f) => sur(f.name)).concat(sur(c.name))); for (let i = 0; i < 60; i++) { n = last ? givenName(g) + " " + last : randName(g); if (!no.has(F(n)) && (last || i > 40 || !fam.has(sur(n)))) break; } return last ? takeName(n) : n; };
/* { f: the new one, how: "kin" | "known" | "far" | "near", line: what it says in the story } */
export function successor(c, old, why) {
  const g = roll(50) ? "f" : "m", W = does(c, old.role), my = PRO(old), age = old.age || 40;
  /* somebody you know, who has given up the work of a shinobi */
  if (old.role !== "apprentice" && old.role !== "elder" && roll(38)) { const l = everyPeer(c).filter((p) => living(p) && p.st === "out" && !p.rogue && p.name && !here(c).some((f) => f.name === p.name) && (p.vid || c.village) === c.village && (old.role !== "medic" || (p.rank || 0) >= 2)), p = pick(l); if (p) { const f = slot(c, old, { name: p.name, g: p.g, temper: p.temper, b: p.b, age: c.year - p.b, bond: p.rel === undefined ? 40 : p.rel, peer: p.name, of: old.name }); p.job = W; jot(c, p, "began a new life, and " + W, "free"); return { f, how: "known", line: up(ask("calledAs", c, p.name)) + " " + W + " now." }; } }
  /* a child who grew up with it. They have known you for as long as you came by */
  if (age >= 46 && !["veteran", "elder", "apprentice", "guard"].includes(old.role) && roll(64)) { const n = nameFor(c, g, sur(old.name)), f = slot(c, old, { name: n, g, temper: pick(TEMPERS), b: c.year - rr(19, Math.min(30, age - 19)), bond: Math.round((old.bond || 0) * 0.55) + rr(4, 10), of: old.name }); f.age = c.year - f.b; tie(c, n, old.name, "family", F(n) + " is the " + (g === "f" ? "daughter" : "son") + " of " + old.name); return { f, how: "kin", line: up(my[2]) + " " + (g === "f" ? "daughter" : "son") + " " + F(n) + " " + W + " now. " + (g === "f" ? "She" : "He") + " has helped there since " + (g === "f" ? "she" : "he") + " was a child." }; }
  const l = villages(c).filter((v) => v.id !== c.village && !fighting(c, c.village, v.id)), far = l.length && !["veteran", "apprentice"].includes(old.role) && roll(46) ? pick(l).id : null, n = nameFor(c, g, preVillage(c) && c.clan && c.clan !== "Civilian-born" ? c.clan : null), a = old.role === "apprentice" ? rr(6, 8) : old.role === "veteran" || old.role === "elder" ? rr(61, 68) : rr(24, 44), before = far ? undefined : pick(BEFORE[old.role] || [""]) || undefined;
  return { f: slot(c, old, { name: n, g, temper: pick(TEMPERS), b: c.year - a, age: a, from: far || undefined, before, of: old.role === "apprentice" ? undefined : old.name }), how: far ? "far" : "near", line: old.role === "apprentice" ? n + ", a child of " + a + " from your street, follows you to the training ground now." : n + (before ? ", who " + before + "," : "") + " " + W + " now" + (far ? ", and comes from " + vName2(far) + "." : ".") };
}
/* one of the nine is gone, and the place is taken by somebody else */
export function goes(c, L, f, how, o) {
  const S = c.folk, i = S.list.indexOf(f); if (i < 0) return null; known(c, f); const x = successor(c, f, how), was = { ...f, how, y: c.year, ...(o || {}) }; if (how === "died") { was.alive = false; was.diedY = c.year; } S.past = (S.past || []).concat([was]).slice(-24); S.list[i] = x.f; jot(c, x.f, how === "died" ? "came after " + f.name + ", who had died" : f.role === "apprentice" ? "began to follow " + c.name + " around" : "came after " + f.name, "free"); S.fresh = { id: x.f.id, y: c.year, how: x.how }; if (S.now) S.now = {}; if (S.said && S.said.id === f.id) S.said = null; return { ...x, was };
}
const tell = (c, f, t) => ((f.bond || 0) >= 18 || f.role === "apprentice" ? up(folkCalled(c, f).replace(/^(\w)/, (m) => m.toLowerCase())) + " " + t : up(t));

/* ---------- a year ---------- */
const adult = (f) => (f.age || 0) >= 20, single = (f) => f.wed === undefined && adult(f) && f.age <= 46 && f.role !== "apprentice";
const placeTo = (c) => { const l = villages(c).filter((v) => v.id !== c.village && !fighting(c, c.village, v.id)); return l.length ? pick(l).id : null; };
const EVENTS = [
  /* somebody moves away */
  { w: (c, f) => (f.role === "apprentice" || (f.age || 0) > 74 ? 0 : 1.2 + (atWarWith(c, c.village).length || c.war ? 2 : 0) + (((c.world || {}).stability || {})[c.village] < 40 ? 2 : 0) - (f.bond || 0) / 60), go: (c, L, f) => {
    const to = placeTo(c); if (!to) return false; const T = { war: !!c.war || atWarWith(c, c.village).length > 0, unrest: ((c.world || {}).stability || {})[c.village] < 40, work: !["veteran", "elder"].includes(f.role), any: (f.age || 0) < 52, single: single(f), young: (f.age || 0) < 34 }, why = pick(AWAY.filter((a) => T[a.when])); if (!why) return false;
    if ((f.bond || 0) >= 34 && queueScene(c, "nb:bye", { id: f.id, to, why: why.k, p: [f.name] })) { f.leaving = c.year; return true; } const x = goes(c, L, f, "away", { to, why: why.k }); P(L, say(c, f, f.name + ", who " + does(c, f.role) + ", has moved to " + vName2(to) + " " + why.t + ". ") + x.line, "n"); return true; } },
  /* old people hand it over, and stay in the village */
  { w: (c, f) => (["veteran", "elder", "apprentice"].includes(f.role) ? 0 : (f.age || 0) >= 62 ? 5 + (f.age - 62) : 0), go: (c, L, f) => { const x = goes(c, L, f, "rest"); P(L, f.name + ", who " + does(c, f.role) + ", is " + f.age + " and has stopped working. " + x.line, "n"); return true; } },
  /* two of them get married, or one of them and somebody from outside */
  { w: (c, f) => (single(f) ? 3.4 : 0), go: (c, L, f) => {
    const l = here(c).filter((q) => q !== f && single(q) && !q.peer && Math.abs(q.age - f.age) <= 11 && couldLove(f.name, f.g, q.g) && couldLove(q.name, q.g, f.g)), q = !f.peer && l.length && roll(60) ? pick(l) : null, g2 = couldLove(f.name, f.g, "f") ? "f" : "m", n = q ? q.name : nameFor(c, g2, null); if (f.peer) return false;
    f.wed = n; jot(c, f, "married " + n, "wed"); if (q) { q.wed = f.name; jot(c, q, "married " + f.name, "wed"); } tie(c, f.name, n, "wed", F(f.name) + " and " + F(n) + " got married"); if ((f.bond || 0) >= 30 || (q && q.bond >= 30)) { if (queueScene(c, "nb:wed", { id: f.id, b: n, both: q ? 1 : 0 })) return true; } P(L, q ? f.name + ", who " + does(c, f.role) + ", and " + q.name + ", who " + does(c, q.role) + ", got married this year." : f.name + ", who " + does(c, f.role) + ", got married this year, to " + n + ".", "g"); return true; } },
  { w: (c, f) => (typeof f.wed === "string" && (f.age || 0) <= 43 && (f.kids || []).length < 3 ? 8 : 0), go: (c, L, f) => { const g = roll(50) ? "f" : "m", q = here(c).find((x) => x.name === f.wed), last = sur(f.g === "m" ? f.name : f.wed), k = { n: nameFor(c, g, last), g, b: c.year }; f.kids = (f.kids || []).concat([k]); if (q) q.kids = f.kids; [f, q].filter(Boolean).forEach((x) => jot(c, x, "had a " + (g === "f" ? "daughter" : "son") + ", " + F(k.n), "child")); P(L, f.name + ", who " + does(c, f.role) + ", and " + F(f.wed) + " have a " + (g === "f" ? "daughter" : "son") + " now. The child is called " + F(k.n) + ".", "g"); return true; } },
  /* two neighbors who do not talk to each other anymore. You can do something about it */
  { w: (c, f) => (f.role !== "apprentice" && !S0(c).feud ? 1.6 - (leanOf({ temper: f.temper }).kind || 0) * 0.4 : 0), go: (c, L, f) => { const q = pick(here(c).filter((x) => x !== f && x.role !== "apprentice" && x.wed !== f.name)); if (!q) return false; const why = pick(QUARRELS).replace(/\{x\}/g, F(f.name)).replace(/\{y\}/g, F(q.name)); S0(c).feud = { a: f.name, b: q.name, why, y: c.year }; tie(c, f.name, q.name, "grudge", F(f.name) + " and " + F(q.name) + " do not talk to each other, " + why); [[f, q], [q, f]].forEach(([x, o]) => jot(c, x, "fell out with " + o.name, "quarrel")); if ((f.bond || 0) + (q.bond || 0) >= 50 && queueScene(c, "nb:two", { a: f.name, b: q.name, why })) return true; P(L, f.name + " and " + q.name + ", both from your street, do not talk to each other anymore, " + why + ".", "n"); return true; } },
  { w: (c, f) => { const D = S0(c).feud; return D && D.a === f.name && c.year - D.y >= 2 ? 6 : 0; }, go: (c, L, f) => { const D = S0(c).feud, t = linksOf(c, D.a).find((q) => q.k === "grudge" && q.o === D.b); if (t) untie(c, t.t, "they had both forgotten how it began"); P(L, D.a + " and " + D.b + ", both from your street, talk to each other again. Neither of them wanted to say who had begun.", "g"); S0(c).feud = null; void f; return true; } },
];
const S0 = (c) => c.folk || {};
export function streetYear(c, L) {
  if (c.rogue || c.alive === false || c.watching || !c.folk || c.age < 6 || c.folk.home !== folkHome(c)) return; const S = c.folk; streetOf(c);
  /* whoever used to be here gets older as well */
  S.past.forEach((f) => { if (f.how === "died" || f.alive === false) return; f.age = c.year - f.b; if (f.age > 66 && roll((f.age - 64) * 1.5)) { f.alive = false; f.diedY = c.year; if ((f.bond || 0) >= 30) P(L, f.name + ", who used to work at " + at(c, f.role) + (f.to ? " and had moved to " + vName2(f.to) : "") + ", has died at " + f.age + ".", "b"); } });
  if (S.feud && ![S.feud.a, S.feud.b].every((n) => here(c).some((f) => f.name === n))) S.feud = null;
  S.list.slice().forEach((f) => {
    f.age = c.year - f.b; const p = f.peer ? peer(c, f.peer) : null;
    /* somebody you know from before lives their own life. When it takes them somewhere else, the place here is free again */
    if (f.peer && (!p || !living(p) || p.st !== "out")) { const dead = p && !living(p), x = goes(c, L, f, dead ? "died" : "away", { peer: f.peer, ...(p && p.vid && p.vid !== c.village && !dead ? { to: p.vid } : {}) }); if (!dead) P(L, F(f.name) + " does not work at " + at(c, f.role) + " anymore. " + x.line, "n"); else P(L, x.line, "n"); return; }
    /* a child who follows you grows up */
    if (f.role === "apprentice" && ((f.rank || 0) >= 3 || f.age >= 22)) { const x = goes(c, L, f, "grown"); P(L, say(c, f, f.name + ", who used to follow you everywhere, has work and people of {his} own now, and still comes by. ") + x.line, "g"); return; }
    if (f.age > 66 && !f.peer && roll((f.age - 64) * 1.6)) { const x = goes(c, L, f, "died"); jot(c, x.was, "died at " + f.age, "death"); x.was.how2 = "died at " + f.age; P(L, f.name + ", who " + did(c, f.role) + ", died at " + f.age + ". " + x.line, "b"); if ((f.bond || 0) >= 62) newsItem(c, f.name + " has died at " + f.age + ". Everybody in " + folkVillageName(c) + " knew " + (isHer(f) ? "her" : "him") + ".", "OBITUARIES"); }
  });
  /* one thing happens between the living, in two of five years */
  if (roll(40) && (c.scenes || []).length < 2) { const l = []; here(c).forEach((f) => EVENTS.forEach((e) => { const w = e.w(c, f); if (w > 0) l.push([e, f, w]); })); for (let i = 0; i < 4 && l.length; i++) { let r = Math.random() * l.reduce((a, x) => a + x[2], 0), k = 0; for (; k < l.length - 1; k++) { r -= l[k][2]; if (r <= 0) break; } const [x] = l.splice(k, 1); if (x[0].go(c, L, x[1])) break; } }
  /* somebody new, who does not know anybody yet */
  if (S.fresh && S.fresh.y >= c.year - 1 && ["far", "near"].includes(S.fresh.how) && (c.scenes || []).length < 1) { const f = find(c, S.fresh.id); if (f && f.role !== "apprentice" && c.age >= 10 && roll(60)) { if (queueScene(c, "nb:new", { id: f.id })) S.fresh = null; } }
}
provide("streetYear", streetYear);

/* ---------- what somebody talks about ---------- */
const rankOf = (c) => seen(c, "rank", 1)[0], other = (c, f) => { const l = here(c).filter((q) => q !== f && q.role !== "apprentice"); return l.length ? l[hash(f.name + c.year) % l.length] : null; };
const WHO = (c, n) => (/^your /.test(n) ? n : ask("calledAs", c, n) || n);
export function talkOf(c, f) {
  const S = c.folk, own = (f.log || []).filter((e) => ["wed", "child"].includes(e.k) && e.y >= c.year - 1).slice(-1)[0], d = seen(c, "death", 1)[0], b = seen(c, "born", 1)[0], w = seen(c, "wed", 1)[0], g = other(c, f), gone = past(c).filter((q) => q.name !== f.name && q.y >= f.since && q.how !== "grown" && (q.bond || 0) >= 12), o = gone.length ? gone[hash(f.name + c.year) % gone.length] : null, foe = atWarWith(c, c.village)[0], m = ((c.mem || {})[f.name] || []).filter((q) => q.w > 0 && c.year - q.y >= 2)[0], land = landAt(c, c.village) || {}, D = S.feud && ![S.feud.a, S.feud.b].includes(f.name) ? S.feud : null;
  const busy = Math.max(1, f.age - 16); const x = { c, f, age: f.age, since: f.since, job: seen(c, "job", 1).find((j) => j.pl) || null, rank: c.rank >= 2 && f.since < c.year - 2 ? rankOf(c) : null, wed: w ? w.who : null, born: b ? F(b.who) : null, loss: d ? WHO(c, d.who) : null, own: own ? { k: own.k, n: own.k === "wed" ? F(f.wed) : F(((f.kids || []).slice(-1)[0] || {}).n) } : null, g: D ? null : g && { new: g.since >= c.year - 1 && g.from }, feud: D ? D.why : null, past: o ? { dead: o.alive === false, rest: o.how !== "away" || !o.to } : null, mem: m || null, war: foe ? vName2(foe) : c.war && c.war.enemyName ? c.war.enemyName : null, short: land.shortage || null, other: g ? F(g.name) : "somebody else" };
  const had = Array.isArray(f.told) ? {} : f.told || {}, l = TALK.map((t, i) => ({ t, i })).filter(({ t, i }) => (!t.role || t.role === f.role) && !(had[i] && c.year - had[i] < (t.k === "you" || t.k === "loss" || t.k === "glad" ? 1 : 8)) && !(t.kin && !linksOf(c, f.name).some((q) => q.k === "family" && F(q.o) === F(f.of))) && (!t.ok || t.ok(x))); if (!l.length) return null; let r = Math.random() * l.reduce((a, q) => a + q.t.w, 0), k = 0; for (; k < l.length - 1; k++) { r -= l[k].t.w; if (r <= 0) break; } const q = l[k];
  return { i: q.i, k: q.t.k, m: q.t.m, t: say(c, f, q.t.t(x), { x: D ? F(D.a) : g ? F(g.name) : "", y: D ? F(D.b) : "", xfrom: g && g.from ? vName2(g.from) : "", o: o ? F(o.name) : "", oy: o ? o.diedY || o.y : "", to: o && o.to ? vName2(o.to) : "", years: busy }) };
}
const TITLE = { cook: "A Bowl at {N}'s", teacher: "After School with {N}", smith: "At {N}'s Forge", veteran: "On the Bench with {N}", medic: "A Break with {N}", merchant: "At {N}'s Stall", guard: "At the Gate with {N}", elder: "Tea with {N}", apprentice: "{N} Has Found You" };
/* you stop by. The first sentence is what they do when they see you, and that depends on how well known you are */
export function visit(c, L, id) {
  const S = folkEnsure(c, L); if (!S) return false; streetOf(c); const f = find(c, id); if (!f || f.seen === c.year) return false; f.seen = c.year;
  if (c.rogue) { const ok = roll(patrolOdds(c, "spd", 45)); if (!ok) { c.infamy = cl(c.infamy + 2); P(L, "Somebody in the street where " + f.name + " lives recognized you. You got away before the guard came, but you did not see " + f.name + ".", "b"); } else { bondTo(c, f, rr(2, 5)); P(L, "You visited " + f.name + " after dark for a few minutes. Nobody asked where you had been.", "n"); } show(c, L, f, { k: "nb:visit", t: say(c, f, TITLE[f.role]), good: ok, bad: !ok, s: { id, night: 1, ...(ok ? {} : { felt: "me worried,fk:" + f.role + " away" }) } }); return true; }
  const tier = fameTier(c), own1 = f.saidT !== tier || roll(10), H = HELLO[f.role] || [], hi = own1 || !H.length ? null : H.filter((_, i) => i !== f.hi), k = hi ? Math.floor(Math.random() * hi.length) : 0, hello = say(c, f, hi ? hi[k] : FOLK_SAY[f.role][Math.min(tier, FOLK_SAY[f.role].length - 1)]), T = talkOf(c, f); f.saidT = tier; if (hi) f.hi = H.indexOf(hi[k]); if (T) f.told = { ...(Array.isArray(f.told) ? {} : f.told || {}), [T.i]: c.year }; if (f.role === "cook" && roll(30)) c.health = cl(c.health + 3); if (!f.req && roll(35)) { f.req = folkReqFor(c, f); f.reqY = c.year; }
  (c.scenes = c.scenes || []).unshift({ k: "nb:visit", y: c.year, id, hello, talk: T ? T.t : "", kind: T ? T.k : "own", mood: T ? T.m : "content" }); return true;
}
/* the picture and the words of something that has just happened, in the window of a scene */
function show(c, L, f, o) { c.sceneOut = { of: f.name, t: o.t, ...(o.did ? { did: o.did } : {}), lines: (L || []).slice(o.from || 0).map((x) => { x.seen = 1; return { txt: x.txt, k: x.k }; }), pic: { s: { k: o.k, y: c.year, ...(o.s || {}) }, good: !!o.good, bad: !!o.bad, d: 0, dead: false, of: f.name, /* these pictures were made for how it ends */ own: !o.bad } }; }
/* helping somebody: what they asked, what you did, and how it went. It comes with its own picture (data/streetPics.js) */
export function showAsk(c, L, id, ok, from) {
  const f = find(c, id), r = f && folkReq(f); if (!f || !r) return; known(c, f); const t = folkText(c, f, r.n), key = f.role + ":" + r.id, b0 = f.bond; folkDone(c, L, id, ok); if (f.peer) bondTo(c, f, 0); if (MEMO[key]) remember(c, f.name, MEMO[key], ok ? 8 : 4); jot(c, f, "asked " + c.name + " for help, and got it", "free"); void b0; show(c, L, f, { k: "nb:ask", t: up(t), good: ok, bad: !ok, from: from || 0, s: { id, ask: key } });
}

/* ---------- the scenes ---------- */
/* what they are talking about can be seen in their face, and what it does to you in yours. Whoever is not glad does not wave either */
const YOURS = { sad: "tender", worried: "worried", tired: "tender", pain: "worried", angry: "surprised", glad: "glad", tender: "tender", brave: "tender" }, LIGHT = ["open", "hips", "wave", "heart"];
const feeling = (line, mood) => { const l = line.split("|"); l[3] = (l[3] || "").split(",").map((w) => { const [id, ...r] = w.trim().split(" "), m = id === "me" ? YOURS[mood] || "content" : id === "p" ? mood : null; if (!m) return w; const q = r.filter((z) => !MOODS[z] && !(LIGHT.includes(z) && !["glad", "content", "tender"].includes(m))); return [id].concat(q, m).join(" "); }).join(","); return l.join("|"); };
const atVisit = (f, s) => { const l = VISIT_PIC[f.role] || VISIT_PIC.elder; return l[hash(f.name + (s.y || 0)) % l.length]; };
const SEE = (c, s) => { const f = find(c, s.id); return f; }, fLine = (line, f) => line.replace(/\bp (\d)/g, "fk:" + f.role + " $1"), HOME = (c, f) => (f.role === "guard" || f.role === "veteran" ? "AT THE GATE" : f.role === "elder" || f.role === "medic" || f.role === "apprentice" ? "IN THE QUIET STREETS" : f.role === "teacher" ? "AT THE ACADEMY" : "AT THE MARKET");
const likes = (f, l) => { const n = fit(leanOf({ temper: f.temper }), l); return n >= 1.4 ? 2 : n <= -1.2 ? 0 : 1; };
const leanS = (t) => Object.fromEntries(t.split(",").map((q) => q.trim().split(" ")).map(([k, n]) => [k, +n]));
scenes({
  "nb:visit": {
    who: false, ok: (c, s) => !!SEE(c, s) && !c.rogue, faces: (c, s) => [(SEE(c, s) || {}).name], head: (c, s) => HOME(c, SEE(c, s)), t: (c, s) => say(c, SEE(c, s), TITLE[SEE(c, s).role]), d: (c, s) => s.hello + (s.talk ? " " + s.talk : ""),
    line: (c, s) => { const f = SEE(c, s), l = f && feeling(atVisit(f, s), s.mood || "content"); return f ? fLine(s.night ? l.replace(/\|(~|day|evening)\|/, "|night|") : l, f) : null; },
    a: (c, s) => { const f = SEE(c, s); return (REPLY[s.kind] || REPLY.own).map(([t, l, good, flat]) => ({ t: say(c, f, t), lean: leanS(l), e: (c2, L) => { const q = SEE(c2, s), n = likes(q, leanS(l)); /* it was not what they had wanted to hear, or it has helped a little */ const low = ["sad", "worried", "tired", "pain", "brave"].includes(s.mood); if (!n) s.felt = "me thinking,fk:" + q.role + " " + (low ? s.mood : "guarded"); else if (n === 1 && low) s.felt = "me " + (s.kind === "loss" ? "tender" : "content") + ",fk:" + q.role + " " + (s.kind === "loss" ? "tender" : "content"); bondTo(c2, q, [2, 5, 8][n] + fameTier(c2)); P(L, say(c2, q, pick(n ? good : flat)).replace(q.role === "apprentice" ? F(q.name) + " did not let you go without dinner" : "|", F(q.name) + "'s mother did not let you go without dinner") + (s.kind !== "loss" && n && roll(42) && BYE[q.temper] ? " " + say(c2, q, pick(BYE[q.temper])) : "") + say(c2, q, ["", " You know {him} a little better now.", " It has brought you closer."][n]), n === 2 ? "g" : "n"); if (n === 2 && !(c2.mem || {})[q.name]) remember(c2, q.name, s.kind === "loss" ? "You told me about somebody who had died" : "You sat down with me when I needed to tell somebody", 3); folkPerkCheck(c2, L, q); } })); } },
  /* only for the picture: it is never asked */
  "nb:ask": { who: false, ok: () => false, head: "", t: "", d: "", a: [], line: (c, s, after) => { const S = (c.sceneOut || {}).pic, bad = after && S && S.bad, l = (bad && ASK_PIC[s.ask + ">b"]) || ASK_PIC[s.ask], f = SEE(c, s); return l && f ? fLine(l, f) : null; } },
  "nb:bye": {
    who: false, ok: (c, s) => !!SEE(c, s), faces: (c, s) => [(SEE(c, s) || {}).name], head: "IN YOUR STREET", t: (c, s) => F(SEE(c, s).name) + " Is Moving Away", /* by name: when it is over, somebody else may work there already */ line: (c, s) => fLine("land village|evening||me 360 sad," + (s.p ? "q0" : "p") + " 640 < brave pack|bundle 800 404 60", SEE(c, s)),
    d: (c, s) => { const f = SEE(c, s), w = AWAY.find((a) => a.k === s.why) || AWAY[2]; return say(c, f, f.name + ", who " + does(c, f.role) + ", is moving to " + vName2(s.to) + " " + w.t + ". " + w.say + " The cart leaves in the morning."); },
    a: (c, s) => { const f = SEE(c, s), o = Math.round(cl(14 + (f.bond || 0) * 0.5 + (c.stats.int || 0) * 0.15 - (["war", "kin"].includes(s.why) ? 14 : 0), 6, 78)); return [
      { t: say(c, f, "Ask {him} to stay"), s: oddsWord(o) + ". If {he} goes all the same, {he} is glad that you asked.".replace(/\{he\}/g, PRO(f)[0]), lean: { bold: 1, trust: 1 }, e: (c2, L) => { const q = SEE(c2, s); if (tryOdds(o)) { q.leaving = null; bondTo(c2, q, 10); jot(c2, q, "wanted to move away, and stayed because " + c2.name + " had asked", "free"); remember(c2, q.name, "You asked me to stay, and I stayed", 9); P(L, say(c2, q, "{N} thought about it for the whole night, and unpacked in the morning. {He} is staying."), "g"); } else { bondTo(c2, q, 5); const x = goes(c2, L, q, "away", { to: s.to, why: s.why }); remember(c2, q.name, "You asked me to stay", 6); P(L, say(c2, q, "{N} thanked you for it, and went all the same. ") + x.line, "n"); } } },
      { t: say(c, f, "Help {him} pack"), s: "It takes the whole evening.", lean: { kind: 1 }, e: (c2, L) => { const q = SEE(c2, s); bondTo(c2, q, 8); const x = goes(c2, L, q, "away", { to: s.to, why: s.why }); remember(c2, q.name, "You packed my things with me on the last evening", 7); c2.health = cl(c2.health + 2); P(L, say(c2, q, "You carried boxes until midnight, and {he} told you where every single thing had come from. {He} has promised to write. ") + x.line, "g"); } },
      { t: say(c, f, "Give {him} money for the way"), s: money(20000), can: (c.ryo || 0) >= 20000, lean: { thrift: -1, trust: 0.5 }, e: (c2, L) => { const q = SEE(c2, s); c2.ryo -= 20000; bondTo(c2, q, 10); const x = goes(c2, L, q, "away", { to: s.to, why: s.why, helped: 1 }); remember(c2, q.name, "You gave me money for the way when I moved away", 7); P(L, say(c2, q, "{N} did not want to take it, and then did. {He} has written that it paid for the first month. ") + x.line, "g"); } },
      { t: "Say goodbye at the gate", s: "It costs you nothing.", e: (c2, L) => { const q = SEE(c2, s), x = goes(c2, L, q, "away", { to: s.to, why: s.why }); P(L, say(c2, q, "You stood at the gate until the cart was gone. ") + x.line, "n"); } },
    ]; } },
  "nb:new": {
    who: false, ok: (c, s) => !!SEE(c, s), faces: (c, s) => [(SEE(c, s) || {}).name], head: "IN YOUR STREET", t: (c, s) => "Somebody New at " + up(at(c, SEE(c, s).role)).replace(/^The /, "the "), line: (c, s) => fLine(feeling(atVisit(SEE(c, s), s), "thinking"), SEE(c, s)),
    d: (c, s) => { const f = SEE(c, s), W = works(c, f.role); return say(c, f, "{N} has not been here for a year yet. {He} came " + (f.from ? "from {from}, " + W[2] : "from the other end of the village") + (f.of ? ", and works where {of} used to work" : "") + (f.before ? ". {He} " + f.before : "") + ". People buy from {him} and talk to {him}, and nobody has sat down with {him} yet.".replace("People buy from {him} and talk to {him}", ["cook", "merchant", "smith"].includes(f.role) ? "People buy from {him}" : "People greet {him}")); },
    a: (c, s) => { const f = SEE(c, s), o = odds(c, "int", 34, 12); return [
      { t: say(c, f, "Sit down, and ask {him} about {himself}"), s: up(oddsWord(o)) + ".", lean: { wonder: 1, kind: 0.5 }, e: (c2, L) => { const q = SEE(c2, s); if (tryOdds(o)) { bondTo(c2, q, 16); remember(c2, q.name, "You were the first one who sat down with me", 7); P(L, say(c2, q, "{N} talked until it was dark, first carefully and then all at once. You are the first person here who knows the whole story."), "g"); } else { bondTo(c2, q, 4); P(L, say(c2, q, "{N} answered every question with one word. It was still more than anybody else had gotten."), "n"); } } },
      { t: say(c, f, "Bring your friends along"), s: "Everybody will know {him} after that.".replace("{him}", PRO(f)[1]), lean: { trust: 1, bold: 0.5 }, e: (c2, L) => { const q = SEE(c2, s); bondTo(c2, q, 10); c2.standing = cl((c2.standing || 0) + 1); P(L, say(c2, q, "You came with six people. {N} was overwhelmed, and has been greeted by everybody in the street since then."), "g"); } },
      f.of ? { t: "Tell " + PRO(f)[1] + " what " + F(f.of) + " was like", s: "It may help, or it may not.", lean: { trust: 1, wait: 0.5 }, e: (c2, L) => { const q = SEE(c2, s), n = likes(q, { trust: 1, wait: 0.5 }); bondTo(c2, q, n ? 12 : 1); P(L, say(c2, q, n ? "{N} was glad to know whose place it was, and has kept a cup of {of} on the shelf." : "“I'm not {of},” said {N}. You had not wanted to say that."), n ? "g" : "n"); } } : null,
      { t: "Let " + PRO(f)[1] + " settle in first", s: "You can come by later.", e: (c2, L) => { P(L, say(c2, SEE(c2, s), "You nodded to {N} in passing, and {he} nodded back."), "n"); } },
    ].filter(Boolean); } },
  "nb:wed": {
    who: false, ok: (c, s) => !!SEE(c, s), faces: (c, s) => [(SEE(c, s) || {}).name], head: "AN INVITATION", t: (c, s) => F(SEE(c, s).name) + " Is Getting Married", line: (c, s) => fLine("land village|evening|wagasa 500 130 300|me 260 glad,p 560 glad rite,n 700 < glad rite|table 420 404 80", SEE(c, s)).replace(",n 700", s.both ? ",fk:" + ((here(c).find((q) => q.name === s.b) || {}).role || "elder") + " 700" : (isHer(SEE(c, s)) ? ",man2 700" : ",woman2 700")),
    d: (c, s) => { const f = SEE(c, s), q = here(c).find((x) => x.name === s.b); return say(c, f, f.name + ", who " + does(c, f.role) + ", is marrying " + s.b + (q ? ", who " + does(c, q.role) : "") + ". The whole street is invited, and you have been asked whether you would say a few words."); },
    a: (c, s) => { const f = SEE(c, s), o = odds(c, "int", 30, 14), both = (c2, n) => { bondTo(c2, SEE(c2, s), n); const q = here(c2).find((x) => x.name === s.b); if (q) bondTo(c2, q, n); }; return [
      { t: "Say a few words", s: up(oddsWord(o)) + ".", lean: { trust: 0.5, bold: 0.5 }, e: (c2, L) => { if (tryOdds(o)) { both(c2, 12); P(L, "You told them how the two of them had looked at each other across the street for a year, and everybody had known it except them. People laughed, and " + F(f.name) + " had to wipe " + PRO(f)[2] + " eyes.", "g"); } else { both(c2, 6); P(L, "You had written it down and lost the paper. You said “Congratulations” and sat down again, and they clapped all the same.", "n"); } } },
      { t: "Pay for the food", s: money(30000), can: (c.ryo || 0) >= 30000, lean: { thrift: -1, kind: 0.5 }, e: (c2, L) => { c2.ryo -= 30000; both(c2, 14); P(L, "Everybody ate until late, and nobody told the two of them who had paid for it. They found out all the same.", "g"); } },
      { t: "Dance until the lamps go out", s: "+4 health.", lean: { bold: 0.5 }, e: (c2, L) => { c2.health = cl(c2.health + 4); both(c2, 8); P(L, "You danced with everybody who asked, and with two people who had not. Your feet hurt for three days.", "g"); } },
    ]; } },
  "nb:two": {
    who: false, ok: (c, s) => !!S0(c).feud && here(c).filter((f) => [s.a, s.b].includes(f.name)).length === 2, faces: (c, s) => [s.a, s.b], head: "IN YOUR STREET", t: (c, s) => F(s.a) + " and " + F(s.b) + " Do Not Talk", line: (c, s) => { const l = here(c), r = (n) => "fk:" + ((l.find((f) => f.name === n) || {}).role || "elder"); return "land village|day||" + r(s.a) + " 260 angry,me 500 thinking," + r(s.b) + " 760 < angry|"; },
    d: (c, s) => s.a + " and " + s.b + " do not talk to each other anymore, " + s.why + ". Each of them has told you about it, and each of them has asked you not to tell the other one.",
    a: (c, s) => { const o = odds(c, "int", 42, 8), P2 = (c2, n) => here(c2).find((f) => f.name === n), end = (c2, why) => { const t = linksOf(c2, s.a).find((q) => q.k === "grudge" && q.o === s.b); if (t) untie(c2, t.t, why); S0(c2).feud = null; }; return [
      { t: "Invite both, and do not tell them", s: up(oddsWord(o)) + ". If it goes wrong, both of them are angry with you.", lean: { bold: 1, kind: 0.5 }, e: (c2, L) => { if (tryOdds(o)) { end(c2, c2.name + " had put them at one table"); [s.a, s.b].forEach((n) => { bondTo(c2, P2(c2, n), 9); remember(c2, n, "You put me at one table with somebody I did not want to see", 6); }); P(L, "It worked. They sat there without a word until the soup came, and then both of them said at the same time that it needed salt. They talk to each other again.", "g"); } else { [s.a, s.b].forEach((n) => bondTo(c2, P2(c2, n), -6)); P(L, "It did not work. Both of them got up when they saw each other, and left by different doors. They are angry with you now as well.", "b"); } } },
      { t: "Say that " + F(s.a) + " is right", s: F(s.b) + " will hear about it.", e: (c2, L) => { bondTo(c2, P2(c2, s.a), 9); bondTo(c2, P2(c2, s.b), -9); P(L, F(s.a) + " is glad that you see it the same way. " + F(s.b) + " does not greet you anymore.", "n"); } },
      { t: "Say that " + F(s.b) + " is right", s: F(s.a) + " will hear about it.", e: (c2, L) => { bondTo(c2, P2(c2, s.b), 9); bondTo(c2, P2(c2, s.a), -9); P(L, F(s.b) + " is glad that you see it the same way. " + F(s.a) + " does not greet you anymore.", "n"); } },
      { t: "Stay out of it", s: "They may make up by themselves, one day.", lean: { wait: 1 }, e: (c2, L) => { P(L, "You told both of them that you like both of them. It was true, and it did not help.", "n"); } },
    ]; } },
});
/* what happens on the way through the village, once a year in each place (life/folk.js, data/street.js) */
sceneSource((key) => {
  if (!String(key).startsWith("nb:meet:")) return null; const where = String(key).split(":")[2], id = String(key).slice(8); return {
    who: false, ok: (c, s) => !!meetAt(c, where) || !!s, head: { market: "AT THE MARKET", gate: "AT THE GATE", lane: "IN THE QUIET STREETS" }[where] || "ON THE WAY", t: (c, s) => (s.t || ""), d: (c, s) => s.d || "", line: (c, s, after) => { const l = MEET_PIC[id]; void after; return l ? l.replace(/\b(cook|merchant|smith|guard|veteran|teacher|medic|elder|apprentice)(?= \d)/g, "fk:$1") : null; },
    a: (c) => { const m = meetAt(c, where); return m ? m.a.map((a, i) => ({ t: meetText(c, a.t), e: (c2, L) => { meetAnswer(c2, L, where, i); } })) : []; } };
});
export function openMeet(c, where) { const m = meetAt(c, where); if (!m) return false; (c.scenes = c.scenes || []).unshift({ k: "nb:meet:" + m.id, y: c.year, t: m.t, d: meetText(c, m.d) }); return true; }

/* ---------- what has changed ---------- */
export function streetNews(c) {
  const S = c.folk; if (!S) return []; const l = past(c).map((f) => ({ y: f.how === "died" ? f.diedY || f.y : f.y, n: f.name, t: f.how === "died" ? f.name + " died at " + (f.diedY ? f.diedY - f.b : f.age) + "." : f.how === "away" ? f.name + (f.to ? " moved to " + vName2(f.to) + "." : " went away.") : f.how === "rest" ? f.name + " stopped working at " + f.age + "." : f.name + " grew up." }));
  here(c).forEach((f) => (f.log || []).forEach((e) => { if (["wed", "child", "quarrel"].includes(e.k)) l.push({ y: e.y, n: f.name, t: f.name + " " + e.t.replace(/[.]$/, "") + "." }); })); const no = new Set(); return l.sort((a, b) => b.y - a.y).filter((x) => { const k = x.y + x.t.replace(/[.,]/g, "").split(" ").sort().join(""); if (no.has(k)) return false; no.add(k); return true; }).slice(0, 6);
}
/* what they do, in one sentence. A child who follows you around does not stay a child */
export function workLine(c, f, pre) { if (f.role !== "apprentice") return up(pre || does(c, f.role)) + "."; const r = f.rank || 0; return say(c, f, r >= 2 ? "A Chunin now. {He} does not ask you anymore, and tells you everything afterward." : r ? "A Genin now. {He} still comes to you before every mission." : pre ? up(pre) + "." : (f.age || 0) < 7 ? "A child from your street, who follows you around and copies everything you do." : "Goes to the Academy, and has told everybody there that {he} knows you."); }
/* one line about who somebody is: since when, from where, and who belongs to them */
export function aboutFolk(c, f) {
  known(c, f); const o = []; if (f.role === "apprentice") return ""; if (f.from) o.push("Came from " + vName2(f.from) + " in " + f.since); else if (f.of && f.since) o.push("Here since " + f.since + ", after " + F(f.of)); if (f.before) o.push(o.length ? f.before : up(f.before)); if (typeof f.wed === "string") o.push((o.length ? "married to " : "Married to ") + F(f.wed)); const k = (f.kids || []).length; if (k) o.push(k === 1 ? "one child, " + F(f.kids[0].n) : k + " children"); return o.length ? o.join(", ") + "." : "";
}
provide("folkVisit", visit); provide("folkAskShown", showAsk); provide("folkMeet", openMeet);
