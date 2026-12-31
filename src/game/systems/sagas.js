/* The stories of the Hidden Techniques in a life: which cause, conflict, victory and moments of power somebody gets, and when. The parts are in data/sagas.
     c.saga[id] = { c, f, v, p: which parts, T, R, L, D: who is in it, s: how far it has come, due: the year of the next moment of power, was: the ones that have been }
       s: 0 the cause, 1 the conflict is over, 2 the power is there
     tale(c, id)            begins one, or gives the one there is
     causeOf / conflictNow / victory / moment      the four parts, as systems/paths.js needs them
   Destiny decides how often something happens by itself on the way. Working at it is slower, and always possible */
import { P, cl, pick, randName, rr } from "../core/helpers.js";
import { isWoman } from "../data/looks.js";
import { firstName } from "../core/text.js";
import { destinyOf } from "../core/growth.js";
import { SAGAS, WORTH, sagaLine, sagaOf } from "../data/sagas/index.js";
import { PATHS } from "../data/paths.js";
import { clanGone, newsItem } from "../data/shinobi.js";
import { cut } from "./cuts.js";
import { ask, onYear, provide } from "./registry.js";
import { odds, oddsWord, queueScene, scenes } from "./scenes.js";

const lives = (p) => p && p.name && p.alive !== false && !p.dead && !p.rogue && !["held", "gone", "rogue", "rog"].includes(p.st), rel = (p) => (p.rel !== undefined ? p.rel : p.bond !== undefined ? p.bond : 50);
const PR = { m: ["he", "him", "his", "himself"], f: ["she", "her", "her", "herself"] }, sexOf = (p) => p.g || p.gender || (isWoman(p.name || p.n) ? "f" : "m"), up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/* whoever is closest to you, and somebody close who has died */
function closest(c) { const F = c.parents || {}; return [c.spouse, F.m, F.f, c.sibling].concat(c.sibs || [], c.team || [], [c.sensei], (c.kids || []).filter((k) => k && (k.age || 0) >= 10)).filter(lives).sort((a, b) => rel(b) - rel(a) + (b === c.spouse ? 30 : 0) - (a === c.spouse ? 30 : 0))[0] || null; }
function lost(c) { const F = c.parents || {}; return [c.spouse, F.m, F.f, c.sibling].concat(c.sibs || [], c.team || [], c.gone || [], [c.sensei]).filter((p) => p && p.name && (p.alive === false || p.dead) && rel(p) >= 45).sort((a, b) => rel(b) - rel(a))[0] || null; }
const callOf = (c, p) => { const F = c.parents || {}; return p === F.m ? "your mother" : p === F.f ? "your father" : null; };
const made = (g, age, b) => { const n = randName(g); return { n, g, age: undefined, b, nin: 1 }; };
const real = (c, p) => (p ? { n: p.name, g: sexOf(p), own: 1, call: callOf(c, p) || undefined } : null);
/* the closest one can die, or go away, while the story goes on. Then somebody else stands there */
function fresh(c, S) { const p = S.L && !S.L.new && closestBy(c, S.L.n); if (!S.L || (!S.L.new && !lives(p))) S.L = real(c, closest(c)) || { ...made(Math.random() < 0.5 ? "f" : "m", 0, c.year - c.age - rr(-3, 3)), new: 1, vid: c.village }; return S; }
const closestBy = (c, n) => { const F = c.parents || {}; return [c.spouse, F.m, F.f, c.sibling, c.sensei].concat(c.sibs || [], c.team || [], c.kids || []).find((p) => p && p.name === n); };
export function tale(c, id0, late) {
  const id = sagaOf(id0), D = SAGAS[id]; if (!D) return null; c.saga = c.saga || {}; if (c.saga[id]) return fresh(c, c.saga[id]);
  const dead = lost(c), can = D.cause.map((q, i) => [q, i]).filter(([q]) => (q.need === "dead" ? !!dead : q.need === "fallen" ? c.clan && c.clan !== "Civilian-born" && clanGone(c, c.clan) : true)), g = () => (Math.random() < 0.5 ? "f" : "m"), born = c.year - c.age, any = (l) => Math.floor(Math.random() * l.length);
  /* a cause that is about somebody you have lost, or about your clan, comes before any other */
  const own = can.filter(([q]) => q.need), k = (own.length && Math.random() < 0.6 ? pick(own) : pick(can))[1];
  const S = { c: k, f: any(D.conflict), v: any(D.victory), p: any(D.power), T: { ...made(g(), 0, born - rr(24, 38)), vid: c.village }, R: { ...made(g(), 0, born + rr(-1, 2)), vid: c.village }, D: real(c, dead), s: late ? 2 : 0, y: c.year, was: [] };
  while (firstName(S.R.n) === firstName(S.T.n) || firstName(S.R.n) === firstName(c.name)) S.R.n = randName(S.R.g); while (firstName(S.T.n) === firstName(c.name) || firstName(S.T.n) === firstName(S.R.n)) S.T.n = randName(S.T.g); if (late) S.late = 1; /* whoever put the mark on you is the one it is about (systems/darkCalls.js) */ if (id === "curse" && ((c.calls || {}).mark || {}).who) S.T = { ...c.calls.mark.who, b: born - 26 }; c.saga[id] = S; return fresh(c, S);
}
/* the words of a part, with the people of this life. At the start of a sentence "your mother" gets a capital */
export function tell(c, S, text, id) {
  const q = SAGAS[sagaOf(id)], C = q.cause[S.c] || {}, F = q.conflict[S.f] || {}, W = { T: S.T, R: S.R, L: S.L, D: S.D || { n: "somebody", g: "m" } }; let t = String(text || "").replace(/\{why\}/g, C.why || "").replace(/\{vow\}/g, C.vow || "").replace(/\{cost\}/g, F.cost || "");
  t = t.replace(/\{([TRLD])(?:\.(\w+))?\}/g, (m, k, w) => { const p = W[k]; if (!w) return p.call || firstName(p.n); const i = ["he", "him", "his", "himself"].indexOf(w.toLowerCase()), v = PR[p.g || "m"][Math.max(0, i)]; return w[0] === "H" ? up(v) : v; });
  return t.replace(/(^|[.!?] |[.!?]” |[.!?] “|[.!?]” “|^“)(your (?:mother|father))\b/g, (m, a, b) => a + up(b));
}
/* nobody in a story is only a name: who they are is said the first time they appear */
function meet(c, S, id, text) {
  S.met = S.met || {}; const l = []; if (/\{T[.}]/.test(text) && !S.met.T) { S.met.T = 1; l.push("{T} teaches you."); } if (/\{R[.}]/.test(text) && !S.met.R) { S.met.R = 1; l.push("{R} has been your rival since the Academy."); }
  if (S.L.new && /\{L[.}]/.test(text) && !S.met.L) { S.met.L = 1; l.push("{L} is your closest friend."); } return l.length ? tell(c, S, l.join(" "), id) : "";
}
const castOf = (S) => ({ t: S.T, r: S.R, l: S.L, ...(S.D ? { d: S.D } : {}) });
/* ---- the cause: this is how somebody hears about a power ---- */
export const hasTale = (id) => !!SAGAS[sagaOf(id)];
export function causeOf(c, id) { const S = tale(c, id), C = SAGAS[sagaOf(id)].cause[S.c]; return { S, t: tell(c, S, C.n, id), text: tell(c, S, C.t, id), who: whoIn(C.t, c, S, id), line: sagaLine(C.pic, { text: C.t }), cast: castOf(S) }; }
const whoIn = (raw, c, S, id) => { const l = []; if (/\{T[.}]/.test(raw)) l.push("{T} would teach you."); if (/\{R[.}]/.test(raw)) l.push("{R} has been your rival since the Academy."); if (S.L.new && /\{L[.}]/.test(raw)) l.push("{L} is your closest friend."); return tell(c, S, l.join(" "), id); };
/* in one sentence, for the page of Hidden Arts: why you began, and what it has cost */
export function soFar(c, id) { const S = (c.saga || {})[sagaOf(id)]; if (!S || S.late) return null; const q = SAGAS[sagaOf(id)], a = "You began " + tell(c, S, "{why}", id) + "."; return { a, vow: tell(c, S, "{vow}", id), cost: S.s >= 1 && q.conflict[S.f].cost ? up(tell(c, S, "{cost}", id)) : null, T: S.T.n, s: S.s }; }
/* every power of a life in a line or two, for the last page */
export function talesOf(c) { return Object.entries(c.saga || {}).filter(([, S]) => S.s >= 2).map(([id, S]) => { const q = SAGAS[id], n = ((PATHS[id] || {}).n || id).replace(/^A Family Secret$/, c.kg || "A bloodline"); fresh(c, S); return { id, n, t: [S.late ? "" : "You began " + tell(c, S, "{why}", id) + ", and on the way you lost " + tell(c, S, "{cost}", id) + ".", (S.was || []).length ? "People remember it for: " + (S.was || []).map((i) => tell(c, S, q.power[i].n, id)).join(", ") + "." : ""].filter(Boolean).join(" ") || "You carried it to the end." }; }); }
/* ---- the conflict: in the middle of the work ---- */
export function conflictNow(c, id) { const S = tale(c, id); if (!S || S.s > 0 || S.asked) return false; if (!queueScene(c, "saga:conflict", { id: sagaOf(id), cast: castOf(S) })) return false; S.asked = 1; return true; }
const dcOf = (c) => Math.round(26 + Math.min(34, (c.age || 16) * 0.9));
/* ---- it works ---- */
export function victory(c, id) {
  const k = sagaOf(id), S = tale(c, id); if (!S) return; const V = SAGAS[k].victory[S.v], first = S.late ? "" : tell(c, S, "You began {why}. On the way you lost {cost}.", id), who = meet(c, S, id, V.t); S.s = 2; S.due = c.year + rr(1, 3);
  cut(c, { k: "saga:won:" + k, t: tell(c, S, V.n, id), head: PATHS[id] ? PATHS[id].n : "", s: { cast: castOf(S) }, frames: [{ txt: [first, [who, tell(c, S, V.t, id)].filter(Boolean).join(" ")].filter(Boolean), pic: sagaLine(V.pic, { text: V.t, id: k, way: "solo", was: "train" }), k: "e" }].concat(S.late ? [] : [{ txt: "Years ago you made yourself a promise: " + tell(c, S, "{vow}", id).replace(/[.]?$/, ".") + " You have kept it. You have " + ((PATHS[id] || {}).n || "it").replace(/^The /, "the ") + " now.", pic: sagaLine("aura", { text: "", id: k, way: "solo", was: "wild" }), k: "g" }]) });
}
/* ---- a day on which everybody can see it ---- */
export function moment(c, id) {
  const S = tale(c, id); if (!S || S.s < 2 || (c.cuts || []).length) return false; const l = SAGAS[id].power, left = l.map((q, i) => i).filter((i) => !(S.was || []).includes(i)); if (!left.length) return false; const n = left.includes(S.p) ? S.p : pick(left); fresh(c, S);
  if (!queueScene(c, "saga:power", { id, n, cast: castOf(S) })) return false; const M = l[n], who = meet(c, S, id, M.t + M.now.t); S.was = (S.was || []).concat(n); S.last = c.year; delete S.due;
  cut(c, { k: "saga:power:" + id, t: tell(c, S, M.n, id), s: { cast: castOf(S) }, frames: [{ txt: [who, tell(c, S, M.t, id)].filter(Boolean), pic: sagaLine(M.pic, { text: M.t }) }] }); return true;
}
const near = (c, S, n) => { [S.L].concat(S.R && S.R.own ? [S.R] : []).forEach((q) => { const p = q && closestBy(c, q.n); if (!p) return; if (p.rel !== undefined) p.rel = cl(p.rel + n); else if (p.bond !== undefined) p.bond = cl(p.bond + n); }); };
/* what an ending is worth */
function pays(c, w, S, id) {
  c.standing = cl((c.standing || 0) + { mercy: 4, fear: 1, save: 6, fame: 8, bond: 3, cost: 4 }[w]); c.karma = (c.karma || 0) + { mercy: 6, fear: -5, save: 6, fame: 1, bond: 3, cost: 2 }[w]; if (w === "fear" || w === "fame") c.infamy = (c.infamy || 0) + (w === "fear" ? 6 : 3); if (w === "bond" || w === "save") near(c, S, w === "bond" ? 14 : 6);
  c.bt = c.bt || {}; c.bt.n = (c.bt.n || 0) + (w === "cost" ? 2 : 1); if (w === "cost") c.health = Math.max(8, (c.health || 100) - 14); const top = ["nin", "tai", "gen", "cha"].sort((a, b) => (c.stats[b] || 0) - (c.stats[a] || 0))[0]; c.stats[top] = cl(c.stats[top] + (w === "cost" ? 3 : 2)); c.stats.cha = cl(c.stats.cha + 1);
}
scenes({
  "saga:conflict": { who: false, wide: 1, head: (c, s) => ((PATHS[s.id] || {}).n || "").toUpperCase(), t: (c, s) => { const S = tale(c, s.id); return tell(c, S, SAGAS[s.id].conflict[S.f].n, s.id); }, line: (c, s) => { const F = SAGAS[s.id].conflict[tale(c, s.id).f]; return sagaLine(F.pic, { text: F.t }); },
    d: (c, s) => { const S = tale(c, s.id), F = SAGAS[s.id].conflict[S.f]; return [S.met && S.met.T ? "" : whoIn(F.t, c, S, s.id).replace("would teach", "teaches"), tell(c, S, F.t, s.id)].filter(Boolean).join(" "); },
    a: (c, s) => { const S = tale(c, s.id), F = SAGAS[s.id].conflict[S.f]; return F.a.map(([b, st], i) => { const o = odds(c, st, dcOf(c) + (i ? 0 : 2), 6); return { t: tell(c, S, b, s.id), s: up(oddsWord(o).replace(/ · .*/, "")) + " to work. Whatever happens, it will cost you: " + tell(c, S, F.cost, s.id) + ".", e: (c2, L) => {
      const S2 = tale(c2, s.id), won = Math.random() * 100 < o; S2.s = Math.max(1, S2.s); S2.way = i; S2.won = won ? 1 : 0; S2.met = { ...(S2.met || {}), T: 1, R: 1 }; ask("sagaPush", c2, s.id, won ? 0.09 : 0.03); if (!won) { c2.health = Math.max(6, (c2.health || 100) - 7); if (/\{L[.}]/.test(F.t)) near(c2, S2, -4); }
      P(L, tell(c2, S2, won ? F.win : F.lose, s.id) + (won ? " You have come a good deal closer." : " You go on with it."), won ? "g" : "b"); } }; }); } },
  "saga:power": { who: false, wide: 1, head: (c, s) => ((PATHS[s.id] || {}).n || "").toUpperCase(), t: (c, s) => tell(c, tale(c, s.id), SAGAS[s.id].power[s.n].n, s.id), line: (c, s, after) => { const M = SAGAS[s.id].power[s.n]; const S = tale(c, s.id), w = S.end; return after ? sagaLine("aura", { text: M.now.t, id: s.id, was: M.pic, wasText: M.t, way: w === "mercy" ? "mercy" : "after", mood: { mercy: "tender", fear: "angry", save: "brave", fame: "glad", bond: "warm", cost: "pain" }[w] }) : sagaLine(M.now.pic, { text: M.now.t, id: s.id, way: "hold", was: M.pic, wasText: M.t }); },
    d: (c, s) => tell(c, tale(c, s.id), SAGAS[s.id].power[s.n].now.t, s.id),
    a: (c, s) => SAGAS[s.id].power[s.n].ends.map((E) => ({ t: tell(c, tale(c, s.id), E.b, s.id), s: WORTH[E.w], e: (c2, L) => { const S2 = tale(c2, s.id); S2.end = E.w; pays(c2, E.w, S2, s.id); if (E.w === "fame" || E.w === "fear") newsItem(c2, c2.name + " has used " + ((PATHS[s.id] || {}).n || "a hidden technique").replace(/^The /, "the ") + " in front of everybody. " + (E.w === "fame" ? "People talk about it in every country." : "Even people who were not there are afraid now."), "THE VILLAGES", true); P(L, tell(c2, S2, E.t, s.id), "e"); } })) },
});
/* once a year. A power that came in another way has no cause and no conflict, and it still has its day */
const ALSO = ["gates", "curse", "beast", "mangekyo", "rinnegan", "tenseigan", "sage", "six", "blood", "dark", "dust", "blaze", "yin", "yang"];
onYear("sagas", (c) => {
  if (c.watching || c.alive === false || c.canonId || c.age < 13 || c.jail) return; const has = (id) => ask("roadHas", c, id); if (!c.sagaSeen) { c.sagaSeen = c.year; }
  for (const id of ALSO) { if (!SAGAS[id] || !has(id)) continue; const S = (c.saga || {})[id]; if (id === "beast" && S && S.s < 2 && !S.late && (c.trails || {}).done && c.trails.done.beast) { if (!(c.cuts || []).length) victory(c, id); continue; } if (!S || S.s < 2) { const q = tale(c, id, 1); q.late = S && S.s ? q.late : 1; q.s = 2; q.due = c.year + rr(1, 6); continue; } if ((S.due !== undefined ? c.year >= S.due : (S.was || []).length < 3 && c.year - (S.last || c.year) >= 5 && Math.random() < 0.05 + destinyOf(c) / 900) && !(c.scenes || []).some((s) => s.k === "saga:power") && c.momentY !== c.year && !(c.momentY >= c.year - 2)) { if (moment(c, id)) { c.momentY = c.year; return; } } }
});
provide("sagaOn", hasTale);
