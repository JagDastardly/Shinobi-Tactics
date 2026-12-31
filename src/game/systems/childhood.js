/* The years before the headband. One event most years. What you do in them makes you who you are: the six leanings of your Inner Mind (core/lean.js), which temperaments people see in you at four, what sort of child you were, who is close to you, and what comes back years later.
   The texts are in data/childhood.js. Here is what happens with them:
     choose(c, C)        which event comes this year. What this device has shown lately comes last, so that two childhoods in a row are not the same (core/lately.js)
     live(c, L, k, o, s) an answer, and everything it changes. The page says it under the answer before (noteOf) and below the text afterward (gotOf)
     c.child = { t: how much of each sort of child, l: leanings from before you were four, log: the same with the reasons, did: what you did, tales: what your family tells about it, met, friend, foe, dream, word, seen }
   Before four there is no Inner Mind yet. What you have done until then goes into it on the day it begins (firstYears) */
import { CHILDHOOD, COMES_BACK, DREAMS, callOf } from "../data/childhood.js";
import { P, STAT_KEYS, cl, power, randName, roll, rr, takenGiven } from "../core/helpers.js";
import { lately, shown } from "../core/lately.js";
import { MORE } from "../core/lean.js";
import { shift } from "../core/mind.js";
import { sibAge } from "../core/kin.js";
import { calledAs } from "../core/text.js";
import { TT, eraOf, newsItem } from "../data/shinobi.js";
import { chron, echo, ECHOES } from "../world/chronicle.js";
import { kageWordFor } from "../world/kagelines.js";
import { remember } from "../world/memory.js";
import { F } from "./arcs.js";
import { wayDay } from "./nindo.js";
import { ask, onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

export const CHILD_KINDS = {
  bold: { n: "a bold child", d: "You tried things first and thought about them afterward.", s: { tai: 3, spd: 3 }, squad: "goes in ahead of everybody" },
  kind: { n: "a kind child", d: "You always stopped to help.", s: { con: 3, cha: 3 }, squad: "will not leave anybody behind" },
  sharp: { n: "a sharp child", d: "You noticed things and remembered them.", s: { int: 4, gen: 2 }, squad: "has already read the room" },
  quiet: { n: "a quiet child", d: "You listened more than you talked, and learned a great deal that way.", s: { gen: 3, spd: 2, con: 1 }, squad: "is easily overlooked, which is useful on a mission" },
};
/* which sort of child does that: [less, more] of each leaning */
const SORT = { bold: [["quiet", 1], ["bold", 2]], kind: [["sharp", 1], ["kind", 2]], trust: [["sharp", 1], ["kind", 1]], thrift: [["kind", 1], ["sharp", 1]], wonder: [["quiet", 1], ["sharp", 2]], wait: [["bold", 1], ["quiet", 2]] };
const fresh = (c) => c.child || (c.child = { t: {}, seen: [] }), add = (c, k, n) => { const C = fresh(c); C.t[k] = (C.t[k] || 0) + (n === undefined ? 1 : n); };
export const childKind = (c) => { const t = (c.child && c.child.t) || {}; const k = Object.keys(CHILD_KINDS).sort((a, b) => (t[b] || 0) - (t[a] || 0))[0]; return t[k] ? k : null; };
const st = (c, k, n) => { c.stats[k] = cl(c.stats[k] + n); };

/* ---------- the people in it ---------- */
const alive = (p) => !!p && !!p.name && p.alive !== false && !p.dead, parent = (c, k) => { const p = (c.parents || {})[k]; return alive(p) ? p : null; };
/* the one that this event is about: s.par is "m" or "f". Somebody who has died in the meantime is not in it anymore */
const sideOf = (c, s) => (s && s.par && parent(c, s.par) ? s.par : parent(c, "m") ? "m" : parent(c, "f") ? "f" : null), parOf = (c, s) => { const k = sideOf(c, s); return k ? c.parents[k] : null; };
/* a brother or sister who is old enough to look after a small child, and still a child as well */
const older = (c) => { const q = c.sibling, a = alive(q) ? sibAge(c, q) : null; return typeof a === "number" && a >= 6 && a <= 15 && a - c.age >= 4 ? q : null; };
const PRO = { m: ["he", "him", "his", "himself"], f: ["she", "her", "her", "herself"] }, up1 = (t) => t.charAt(0).toUpperCase() + t.slice(1), list = (l) => (l.length < 2 ? l[0] || "" : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
export const wild = (c) => !!eraOf(c).hideVillages;
function words(c, s, p) {
  const k = sideOf(c, s), A = PRO[k === "f" ? "m" : "f"], o = p ? { n: p.name, f: F(p), g: p.gender || p.g } : { n: (s.rel ? s.rel + " " : "") + (s.pn || ""), f: s.fn || "", g: s.g }, B = PRO[o.g === "f" ? "f" : "m"];
  return { p: k === "m" ? "your mother" : k === "f" ? "your father" : "the woman who looks after you", she: A[0], her: A[1], hers: A[2], herself: A[3], call: callOf(k), n: o.n, f: o.f, he: B[0], him: B[1], his: B[2], kage: wild(c) ? "the head of the clan" : kageWordFor(c, c.village) };
}
export function tell(c, s, t, p) { const W = words(c, s || {}, p), x = typeof t === "function" ? t(c, s || {}, KIT, p) : t; return String(x || "").replace(/\{(\w+)\}/g, (m, k) => { const w = W[k.toLowerCase()]; return w === undefined ? m : k[0] === k[0].toUpperCase() ? up1(w) : w; }); }

/* how you noticed somebody who is alone. Which one it is goes by the name, so that not everybody's oldest friend ate alone: [as it was, as it is] */
const MET = [["ate alone at the Academy", "eats alone at the Academy every day. {He} pretends not to mind, but you can see that it is not true."], ["was the last one to be picked up every evening", "is the last one to be picked up from the Academy every evening, and sits on the step until it is dark."], ["was laughed at for a patched coat", "wears a coat with eleven patches. The others laugh about it, and today they have hidden it."], ["had just moved to your village", "moved to your village last week and does not know anybody yet."]];
const metOf = (c, s) => { const l = s.old ? MET.slice(0, 3) : MET; return l[[...String(s.fn)].reduce((a, x) => a + x.charCodeAt(0), 0) % l.length]; };
/* what data/childhood.js can use */
const KIT = { roll, st, power, wild, older, echo: (c, k, n, o) => echo(c, k, n, o), hurt: (c, n) => { c.health = cl(c.health - n); }, par: (c, s, n) => { const p = parOf(c, s); if (p) p.rel = cl((p.rel === undefined ? 60 : p.rel) + n); }, first: (p) => F(p), lost: (c, s) => { const p = parOf(c, s); return p ? ask("lostFriend", c, p.name) : null; }, met: (c, s) => ({ d: s.old ? "{N}, who " + s.old + ", " + metOf(c, s)[1] : "{N} " + metOf(c, s)[1] }) };

/* ---------- what an answer brings ---------- */
const leansOf = (o) => Object.entries(o.lean || {}).filter(([, n]) => Math.abs(n) >= 0.5).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([k, n]) => MORE[k][n > 0 ? 1 : 0]), skillsOf = (u) => STAT_KEYS.filter(([k]) => (u || {})[k] > 0).map(([, n]) => n);
/* the same two sentences for whoever has leanings of their own to give (systems/customs.js) */
export const leadsTo = (lean) => { const l = leansOf({ lean }); return l.length ? up1(list(l)) + "." : ""; }, madeYou = (lean) => { const l = leansOf({ lean }); return l.length ? "You have become " + list(l) + "." : ""; };
/* under the answer, before: what it makes of you, what it is good for, and what can go wrong */
function noteOf(c, s, o, p) {
  const U = o.up || {}, l = leansOf(o), k = skillsOf(U), a = o.s ? tell(c, s, o.s, p) : "", who = sideOf(c, s) ? tell(c, s, "{p}") : null, t = []; if (l.length) t.push(up1(list(l))); if (k.length) t.push(list(k) + (k.length > 1 ? " grow" : " grows"));
  if (who && U.par >= 3) t.push("Brings you closer to " + who); else if (who && U.par < 0 && !/\{[pP]\}/.test(o.s || "")) t.push(up1(who) + " will not like it"); if (U.sib >= 3) t.push(s.fn + " will like it"); if (U.like > 0) t.push("People will think better of you"); return t.map((x) => x + ".").concat(a || []).join(" ");
}
/* below the text, afterward: what has really changed */
function gotOf(c, s, o, x) {
  const t = [], l = leansOf(o), k = skillsOf(x.up), who = sideOf(c, s) ? tell(c, s, "{p}") : null; if (l.length) t.push("You have become " + list(l) + "."); if (k.length) t.push("Your " + list(k) + (k.length > 1 ? " have" : " has") + " grown."); const U = x.up;
  if (who && U.par) t.push(up1(who) + (U.par > 0 ? " feels closer to you." : " feels less close to you.")); if (U.sib) t.push(s.fn + (U.sib > 0 ? " feels closer to you." : " feels less close to you.")); if (U.like) t.push("People think " + (U.like > 0 ? "better" : "less") + " of you."); if (U.hp) t.push(U.hp > 0 ? "It has done you good." : "It has cost you some health."); return t.join(" ");
}
/* the child whose name comes up again: whoever you have met when you were small, or somebody new */
const PER = { friend: ["loyal", "cheerful", "quiet", "reckless"], foe: ["arrogant", "cold", "hot-headed"] };
function somebody(c, kind) { const g = roll(50) ? "m" : "f"; let n = randName(g); for (let i = 0; i < 8 && takenGiven(c).includes(calledAs(n)); i++) n = randName(g); const l = PER[kind] || PER.friend; return { pn: n, fn: calledAs(n), g, per: l[rr(0, l.length - 1)] }; }
export function peopleFor(c, k) {
  const x = CHILDHOOD[k], C = c.child || {}, both = ["m", "f"].filter((q) => parent(c, q)), s = { par: both.length ? both[rr(0, both.length - 1)] : null }; if (x.kid) { const M = k === "friend" && C.met && !takenGiven(c).includes(C.met.fn) ? C.met : null; Object.assign(s, M ? { pn: M.pn, fn: M.fn, g: M.g, per: M.per, old: M.t } : somebody(c, k)); }
  if (x.sib) { const q = older(c); if (q) Object.assign(s, { pn: q.name, fn: F(q), g: q.g || q.gender || "m", rel: (q.g || q.gender) === "f" ? "your sister" : "your brother" }); } if (x.who) s.name = (C.friend || {}).name; return s;
}

const person = (c, s, rel) => ({ name: s.pn, gender: s.g, rel, alive: true, per: s.per, since: c.year, childhood: true });
export function make(c, s, rel, how) { const C = fresh(c); C.friend = { ...person(c, s, rel), how }; C.met = null; chron(c, { cat: "people", line: c.name, txt: c.name + " and " + s.pn + " meet, at " + c.age + "." }); }

export function live(c, L, k, o, s, p) {
  const C = fresh(c), z = o.go ? o.go(c, s, KIT) || {} : {}, U = { ...(o.up || {}) }; Object.entries(z.up || {}).forEach(([q, n]) => { U[q] = (U[q] || 0) + n; });
  STAT_KEYS.forEach(([q]) => { if (U[q]) st(c, q, U[q]); }); if (U.hp) c.health = cl(c.health + U.hp); if (U.like) c.standing = cl((c.standing || 0) + U.like); if (U.ryo) c.ryo = Math.max(0, (c.ryo || 0) + U.ryo); if (U.par) KIT.par(c, s, U.par); if (U.fr && p) p.rel = cl(p.rel + U.fr); if (U.sib && c.sibling) c.sibling.rel = cl((c.sibling.rel === undefined ? 60 : c.sibling.rel) + U.sib);
  const title = tell(c, s, CHILDHOOD[k].t, p), label = tell(c, s, o.t, p).replace(/[.“”]/g, "");
  Object.entries(o.lean || {}).forEach(([q, n]) => { const [w, m] = SORT[q][n > 0 ? 1 : 0]; add(c, w, Math.round(m * Math.abs(n) * 10) / 10); if (c.age < 4) { C.l = C.l || {}; C.l[q] = Math.round(((C.l[q] || 0) + n) * 10) / 10; (C.log = C.log || []).push({ y: c.year, k: q, n: Math.round(n * 6) / 10, t: title.replace(/[.“”]/g, "") + ": “" + label + "”" }); } });
  if (c.age < 5) (C.did = C.did || []).push([title.replace(/[“”]/g, ""), label]);
  if (o.met) C.met = { pn: s.pn, fn: s.fn, g: s.g, per: s.per, t: tell(c, s, o.met) }; if (o.make) make(c, s, o.make, metOf(c, s)[0] + ", " + o.how); if (o.foe) C.foe = person(c, s, o.foe); if (o.word) C.word = o.word === "call" ? callOf(sideOf(c, s)) : o.word; if (o.dream) C.dream = o.dream; if (o.vow) C.vow = o.vow; if (o.later) echo(c, "child:" + o.later, rr(6, 9)); if (o.mem) remember(c, tell(c, s, o.mem[0], p), o.mem[1], o.mem[2]); if (o.tale) (C.tales = C.tales || []).push(tell(c, s, o.tale, p));
  const x = { r: z.r || o.r, k: z.k || o.k, up: U }; P(L, tell(c, s, x.r, p), x.k); return x;
}

/* ---------- as scenes ---------- */
const AT = { 1: "YOU ARE ONE", 2: "YOU ARE TWO", 3: "YOU ARE THREE" }, ID = { m: "mom", f: "dad" };
/* "par" in a picture is whoever it is this time */
const drawnBy = (c, s, t) => { const f = (q) => q.replace(/\bpar\b/g, ID[sideOf(c, s)] || "oldw"); return t && typeof t === "object" ? Object.fromEntries(Object.entries(t).map(([a, b]) => [a, f(b)])) : t ? f(t) : t; };
const asScene = (k, x) => ({ who: x.who ? undefined : false, head: (c) => AT[c.age] || "GROWING UP", t: (c, s, p) => tell(c, s, x.t, p), d: (c, s, p) => tell(c, s, tell(c, s, x.d, p), p), line: (c, s) => drawnBy(c, s, x.pic), faces: x.who ? undefined : (c, s) => { const q = x.sib ? c.sibling : parOf(c, s); return q && (x.sib || /\bpar\b/.test(x.pic || "")) ? [q.name] : []; },
  a: (c, s, p) => x.o.map((o) => ({ t: tell(c, s, o.t, p), s: noteOf(c, s, o, p), lean: o.lean, felt: drawnBy(c, s, o.felt), e: (c2, L, s2, p2) => { const r = live(c2, L, k, o, s2, p2); s2.got = gotOf(c2, s2, o, r); } })) });
Object.entries(CHILDHOOD).forEach(([k, x]) => scenes({ ["child:" + k]: asScene(k, x) }));
/* two of them had other names before. A save can still be waiting for one */
scenes({ "child:reach": asScene("shiny", CHILDHOOD.shiny), "child:walk": asScene("steps", CHILDHOOD.steps) });
ECHOES.wellMan = (c, L) => { if (c.watching || c.rank < 2) return; c.health = cl(c.health + 12); P(L, "Three men had captured you on a road far from home. An old man with a scratched headband fought them off. He was the stranger you had once given water to, and he had not forgotten it.", "e"); chron(c, { cat: "people", line: c.name, big: true, txt: "An old missing-nin saves the life of " + c.name + " on the road, because of a cup of water many years ago." }); };
Object.entries(COMES_BACK).forEach(([k, f]) => { ECHOES[k === "childBird" ? k : "child:" + k] = (c, L) => { if (c.watching || c.alive === false) return; const r = f(c, KIT); if (r) P(L, ...r); }; });

/* ---------- which one ---------- */
const ALONE = ["friend", "foe", "promise"], WAS = { shiny: "reach", steps: "walk" };
function choose(c, C, age) {
  const l = Object.entries(CHILDHOOD).filter(([k, x]) => age >= x.a[0] && age <= x.a[1] && !C.seen.includes(k) && !C.seen.includes(WAS[k]) && (!x.can || x.can(c, KIT)) && (k !== "promise" || (C.friend && alive(C.friend))) && /* a canon squad already has its own friends and its own rival */ !(c.squadLocked && ALONE.includes(k))), must = l.find(([, x]) => x.must === age); if (must) return must[0]; if (!l.length) return null;
  /* the longer ago this device has shown it, the likelier it is again */ const seen = lately("child"), w = l.map(([k, x]) => { const i = seen.indexOf(k), far = i < 0 ? 1 : (seen.length - 1 - i) / 26; return (x.w || 1) * (0.01 + 0.99 * far * far); }); let r = Math.random() * w.reduce((a, b) => a + b, 0); return (l.find((_, i) => (r -= w[i]) <= 0) || l[0])[0];
}
onYear("growing up", (c) => {
  if (c.watching || c.canonId === "madara" || c.age < 1 || c.rank >= 2 || c.age > 13) return; const C = fresh(c); if (c.scenes && c.scenes.length) return;
  /* before four there is nothing else in a year, so there is always something */ const k = choose(c, C, c.age); if (!k || (c.age >= 4 && CHILDHOOD[k].must !== c.age && !roll(72))) return;
  if (queueScene(c, "child:" + k, peopleFor(c, k))) { C.seen.push(k); shown("child", k); }
});
/* what you wanted to be when you were a child, on the day it comes true */
onYear("what you wanted to be", (c, L) => { const C = c.child; if (!C || !C.dream || C.dreamt || c.watching || c.alive === false || !DREAMS[C.dream]) return; const D = DREAMS[C.dream]; if (!D.when(c, KIT)) return; C.dreamt = c.year; Object.entries(D.up || {}).forEach(([k, n]) => { if (k === "like") c.standing = cl(c.standing + n); else st(c, k, n); }); P(L, D.r, "e"); });

/* a life that starts at four: the years before it, answered for you, and written down with everything else */
export function earlyYears(c, L) {
  const C = fresh(c), was = c.age, y = c.year; [1, 2, 3].forEach((age) => { c.age = age; c.year = y - (was - age); const k = choose(c, C, age); if (!k) return; const s = peopleFor(c, k), l = CHILDHOOD[k].o, out = []; live(c, out, k, l[rr(0, l.length - 1)], s, null); C.seen.push(k); out.forEach((x) => L.push({ ...x, age, txt: "At " + ["one", "two", "three"][age - 1] + ". " + x.txt })); }); c.age = was; c.year = y;
}
/* the Inner Mind begins at four, with your temperament. What you did before that is already in it, with the reasons */
provide("firstYears", (c) => { const C = c.child; if (!C || !C.log || C.minded) return; C.minded = c.year; const by = {}; C.log.forEach((x) => { by[x.k + "|" + x.t] = x; }); Object.values(by).forEach((x) => { shift(c, { [x.k]: x.n }, x.t); const M = c.mind; M.log[M.log.length - 1].y = x.y; }); delete c.mind.shiftY; });

/* the people a child has time for, until there is a squad: [kind, what it says, about it] */
export function kidPeople(c) {
  if (c.rank >= 2 || c.rogue || c.age < 4 || c.age > 15) return []; const out = [], p = c.parents || {};
  if (p.m && p.m.alive !== false) out.push(["mother", "Spend the day with your mother", p.m.name]); if (p.f && p.f.alive !== false) out.push(["father", "Spend the day with your father", p.f.name]);
  const C = c.child || {}; if (C.friend) out.push(["pal", "Play with " + F(C.friend), "Your friend"]); else if (!c.squadLocked && !(C.seen || []).includes("friend")) out.push(["newpal", "Look for somebody to play with", "There are children playing in the street"]);
  if (!out.length) out.push(["elder", "Sit with the woman who looks after you", "She tells you stories"]); return out;
}
const DAY = {
  mother: [["You helped her to hang up the washing.", "con"], ["She taught you how to fold a paper bird.", "con"], ["You went to the market with her, and she let you bargain for the vegetables.", "int"], ["She drew a map of the village for you and had you draw it again from memory.", "int"]],
  father: [["He put you on his shoulders, and you steered.", "spd"], ["He carried you around the village on his shoulders and told you who lives where.", "str"], ["You helped him to carry firewood into the house.", "tai"], ["He taught you how to fall without hurting yourself. You practiced it forty times.", "con"]],
  elder: [["You went fishing together until it was dark. You did not catch anything.", "con"], ["She told you the story of the Nine-Tailed Fox.", "int"]],
};
export function kidTime(c, L, k) {
  const C = fresh(c);
  if (k === "pal" && C.friend) { C.friend.rel = cl((C.friend.rel || 60) + rr(5, 9)); add(c, "kind"); st(c, ["spd", "tai", "gen"][rr(0, 2)], rr(1, 2)); P(L, "You and " + F(C.friend) + [" built a dam in the stream.", " played ninja all day.", " found a hiding place behind the bathhouse that nobody else knows about."][rr(0, 2)], "g"); return; }
  if (k === "newpal") { C.seen.push("friend"); if (queueScene(c, "child:friend", peopleFor(c, "friend"))) P(L, "You went out to look for somebody to play with.", "n"); return; }
  const d = (DAY[k] || DAY.elder)[rr(0, (DAY[k] || DAY.elder).length - 1)]; st(c, d[1], rr(1, 2)); c.health = cl(c.health + 3); /* a day together brings you closer */ const p = { mother: parent(c, "m"), father: parent(c, "f") }[k]; if (p) p.rel = cl((p.rel === undefined ? 60 : p.rel) + rr(3, 5)); P(L, d[0], "g");
}

/* the day you get the headband: who you were, and who you are standing next to */
export function childhoodEnds(c, L) {
  wayDay(c, L);
  const C = c.child; if (!C || C.over) return; C.over = c.year;
  const k = childKind(c);
  if (k) { C.kind = k; const K = CHILD_KINDS[k]; Object.keys(K.s).forEach((x) => st(c, x, K.s[x])); P(L, "You were " + K.n + ". " + K.d + " On a squad, you are the one who " + K.squad + ".", "e"); }
  /* on such a day your family tells everybody what you were like when you were small */ { const q = sideOf(c, {}); if (q && (C.tales || []).length && !c.squadLocked) { const p = c.parents[q]; p.rel = cl((p.rel === undefined ? 60 : p.rel) + 2); P(L, "At dinner " + tell(c, { par: q }, "{p}") + " told everybody what you were like when you were small: " + C.tales[rr(0, C.tales.length - 1)] + ".", "g"); } }
  if (C.friend && c.team && c.team.length && !c.squadLocked) {
    const f = C.friend; C.friend = null; c.team[0] = { ...f, rel: cl(f.rel + 6) };
    P(L, "The squads were announced today. You are in the same squad as " + f.name + ", your best friend.", "e");
  }
  if (C.foe && !c.rival) { c.rival = { ...C.foe, rel: C.foe.rel }; C.foe = null; P(L, c.rival.name + " has been put into another squad, and wants to be better than you.", "n"); }
  if (c.age <= 9 && !eraOf(c).hideVillages) { newsItem(c, c.name + " has finished the Academy " + TT(c, "school") + " at " + c.age + ", and is one of the youngest who ever did.", "THE VILLAGES"); chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " is a Genin at " + c.age + "." }); if (!c.titles.includes("The Child Genin")) c.titles.push("The Child Genin"); }
}
