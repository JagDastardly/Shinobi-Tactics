/* The four-man cell: who your teammates are, what they think of you, whether they will come, and what you can do about it.

   In the save
     p.mind   { temper, way, tal, nature, role, clan }   who they are. Worked out once from their name, so an old save agrees
     p.rel    trust. Every older part of the game moves it already
     p.f      { r: respect, s: what they hold against you }
     p.causes [{ k, y, w }]                              the reasons, from CAUSES in data/cell.js
     p.rank, p.tr                                        their own rank, and what you have taught them
     c.cell   { since, until, tension: { k, a, b, step, next }, over: { y, why } }
     c.pairs  [{ who, n, y }]                            techniques made by two people
   What happens because of all this is systems/cellScenes.js. The limits it keeps to are measured by tools/squads.mjs. */
import { NAME_MAX, firstName } from "../core/text.js";
import { lvlOf } from "../world/calendar.js";
import { aheadOf, mostAt } from "../core/grown.js";
import { P, cl, pick, power, roll, rr } from "../core/helpers.js";
import { CLANS, VILLAGES } from "../data/villages.js";
import { NAMED } from "../data/shinobi.js";
import { TRAITS, TEMPERS } from "../data/gifts.js";
import { NINDO } from "../data/nindo.js";
import { CAUSES, IS_PER, PER_IS, POSTS, TENSIONS, like, natureOf } from "../data/cell.js";
import { fits } from "./nature.js";
import { dice } from "../data/looks.js";
import { NAMED_ID_OF } from "../world/pulse.js";

import { sensesOf } from "../combat/senses.js";
import { ask, onHeir, onYear, provide } from "./registry.js";
import { hasTime } from "../core/time.js";
import { NATURE_OF } from "../data/natures.js";

const F = (p) => firstName(p.name); const NAT = ["Fire", "Wind", "Lightning", "Earth", "Water"]; const RKEY = "shinobiLife.recent.v1";
const SKILL_IS = { Blade: "blade", Healer: "medic", Scout: "scout", Trapper: "scout", Deceiver: "caster", Speaker: "caster" }; /* what a student is good at (systems/pupils.js) */
const roleOf = (n) => ["blade", "medic", "caster", "scout"][String(n).split("").reduce((a, x) => a + x.charCodeAt(0), 0) % 4];
const lerp = (T, x) => { for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, b] = [T[i - 1], T[i]]; return b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * Math.max(0, x - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; };
/* most people of a clan have what the clan has */
const matesOwn = (x, clan) => { const l = NATURE_OF[clan] || []; return l.length && x < 0.65 ? l[Math.floor(x / 0.65 * l.length)] : NAT[Math.min(4, Math.floor((l.length ? (x - 0.65) / 0.35 : x) * 5))]; };
/* how strong an ordinary shinobi is at each age. The same people the growth simulation finds */
const CURVE = [[6, 14], [12, 30], [16, 40], [20, 48], [30, 57], [40, 62], [50, 61], [60, 55], [70, 46], [90, 34]];

/* ---------- who they are ---------- */
/* the second side of somebody, with dice of its own so that nobody becomes another person because of it. About one in three has only one side */
function second(c, p) { const m = p.mind; if (m.also !== undefined) return m; const d = dice("also" + p.name + (c.birthYear || 0)), l = TEMPERS.filter((k) => fits(m.temper, k)); m.also = d.p(66) ? l[Math.floor(d.f() * l.length)] : null; return m; }
export function mindOf(c, p) {
  /* whoever has a temperament of their own already keeps it, also after a change of heart (systems/peers.js) */
  const own = TEMPERS.includes(p.temper) ? p.temper : TEMPERS.includes(p.adult) ? p.adult : null; if (p.mind) { if (own) p.mind.temper = own; return second(c, p); } const d = dice("mind" + p.name + (c.birthYear || 0)), one = (l) => l[Math.floor(d.f() * l.length)]; const last = String(p.name).split(" ").slice(1).pop(), clan = CLANS.some((x) => x.n === last && x.n !== "Civilian-born") ? last : "Civilian-born";
  const t0 = one(TEMPERS), temper = own || PER_IS[p.per] || Object.keys(IS_PER).find((k) => IS_PER[k] === p.per) || t0; const x = d.f(); p.mind = { temper, way: one(Object.keys(NINDO)), tal: x > 0.96 ? 16 : Math.round((d.f() + d.f() + d.f() - 1.5) * 13), nature: matesOwn(d.f(), clan), role: p.k || SKILL_IS[p.skill] || roleOf(p.name), clan };
  return second(c, p);
}
/* a child and an old student are written down with other words */
export const trustOf = (p) => (p.rel !== undefined ? p.rel || 0 : p.bond !== undefined ? p.bond : 68);
const feel = (p) => (p.f = p.f || { r: cl(38 + Math.round((trustOf(p) - 50) * 0.3)), s: 0 });
/* everybody who counts as squad, alive */
export const cellOf = (c) => (c.team || []).filter((p) => p && p.alive !== false);
export function ensureCell(c) {
  (c.team || []).concat(c.sensei || []).forEach((p) => { if (!p || !p.name) return; mindOf(c, p); feel(p); p.causes = p.causes || []; if (!p.rank) p.rank = p === c.sensei ? 4 : p.jonin ? 4 : p.chunin ? 3 : Math.min(3, Math.max(2, c.rank || 2)); });
  if (c.team && c.team.length && !c.cell) { const since = c.rank >= 2 ? c.year - Math.max(0, Math.min(8, (c.age || 12) - 12)) : c.year; c.cell = { since, until: since + rr(4, 6), over: null, tension: null, picked: c.year - since > 2 }; if (c.year > c.cell.until + 1) c.cell.over = { y: c.cell.until, why: "years" }; }
}
export const ageOfMate = (c, p) => (p === c.sensei ? c.age + 15 : typeof p.age === "number" ? p.age : p.teacher && p.year ? c.year - p.year + 17 : c.age);
/* how strong they really are, by themselves */
export const strengthOf = (c, p) => { const id = p.canon ? NAMED_ID_OF(p.name) : null; return id && NAMED[id] ? rawStrength(c, p) : Math.min(mostAt(ageOfMate(c, p), aheadOf(p)), rawStrength(c, p)); };
function rawStrength(c, p) {
  const id = p.canon ? NAMED_ID_OF(p.name) : null; const a = ageOfMate(c, p), m = mindOf(c, p); if (id && NAMED[id]) return Math.round(cl(lvlOf(c, id), 6, 99));
  if (typeof p.pw === "number") return Math.round(cl(p.pw + (p.teacher ? Math.min(14, (c.year - (p.year || c.year)) * 0.8) : 0) + (p.tr || 0), 6, 97));
  return Math.round(cl(lerp(CURVE, a) + m.tal * Math.min(1, a / 18) + (p.tr || 0) + (p === c.sensei ? 9 : 0), 6, 97));
}

/* ---------- what they think of you ---------- */
export const respectOf = (p) => feel(p).r;
export const soreOf = (p) => feel(p).s;
export function addRespect(p, n) { feel(p); p.f.r = cl(p.f.r + n); }
export function warm(c, p, n) { const k = p.rel === undefined && p.bond !== undefined ? "bond" : "rel", t = trustOf(p); p[k] = cl(Math.round(t + (n > 0 ? n * natureOf(mindOf(c, p)).gain * (t > 60 ? Math.max(0.25, (105 - t) / 45) : 1) : n))); }
/* a reason, said about one person: "they" is a man or a woman you know */
export const said = (p, t) => { const f = (p.gender || p.g) === "f", w = f ? ["she", "her", "her"] : ["he", "him", "his"]; return p.gender || p.g ? t.replace(/\bthey were\b/g, w[0] + " was").replace(/\bthey\b/g, w[0]).replace(/\bthem\b/g, w[1]).replace(/\btheir\b/g, w[2]) : t; };
/* something they will hold against you. It needs a reason: there is no way to add to it without one */
export function wrong(c, p, k, mult) {
  if (!p || p.alive === false || !CAUSES[k]) return; const w = CAUSES[k][1] * natureOf(mindOf(c, p)).sore * (mult || 1); feel(p); p.f.s = cl(p.f.s + w); p.causes = (p.causes || []).concat([{ k, y: c.year, w: Math.round(w) }]).slice(-8);
}
/* putting one of them right */
export function mend(p, part) {
  feel(p); const l = (p.causes || []).slice().sort((a, b) => b.w - a.w), x = l[0]; if (!x) { p.f.s = cl(p.f.s - 10); return null; } const n = Math.round(x.w * (part || 1)); p.f.s = cl(p.f.s - n - 4); if ((part || 1) >= 1) p.causes = p.causes.filter((y) => y !== x); else x.w -= n; return x;
}
/* what shows, and whether you can tell why */
export function signOf(c, p) {
  const s = soreOf(p), T = natureOf(mindOf(c, p)); if (s < 14) return null; const eye = sensesOf(c).judged, top = (p.causes || []).slice().sort((a, b) => b.w - a.w)[0];
  const t = s >= 62 ? "Does not look at you when you talk" : s >= 45 ? "Leaves the room soon after you come in" : s >= 28 ? "Has stopped making jokes around you" : "Quieter than usual"; const told = !!p.told || eye >= 34 || (T.warn >= 1 && s >= 20);
  return { s, t, why: told && top ? said(p, CAUSES[top.k][0]) : null, hint: !told && top ? (eye >= 20 ? "It is something you did. You are not sure what." : "You cannot tell why. Ask, or get better at reading people.") : null, hot: s >= 45 };
}

/* ---------- will they come ---------- */
export function willing(c, p) {
  ensureCell(c); if (p.hurtY && p.hurtY >= c.year) return { k: "no", why: "Still recovering" }; if (c.cell && c.cell.over && p.post && !p.free) return { k: "no", why: "Away with " + (POSTS.find((x) => x[0] === p.post) || ["", "another squad"])[1] }; return heart(c, p);
}
/* what they feel about it, for anybody */
export function heart(c, p) {
  const m = mindOf(c, p), s = soreOf(p), sc = trustOf(p) * 0.5 + respectOf(p) * 0.32 - s * 0.62; if (p.madeY === c.year && sc < 30) return { k: "slow", why: "Here because you insisted" };
  if (sc < 10) return { k: "no", sore: true, why: s >= 40 ? "Will not go anywhere with you at the moment" : respectOf(p) < 25 ? "Does not trust your judgment" : "Barely knows you" };
  if (sc < 30) return { k: "slow", why: s >= 25 ? "Coming because it is the job" : respectOf(p) < 35 ? "Not sure you know what you are doing" : like(m, ["suspicious"]) ? "Watching you" : "Has not made up their mind about you" }; return { k: "yes", why: sc >= 62 ? "Would follow you anywhere" : sc >= 42 ? "Glad to come" : "Will come" };
}
/* a sensei goes along while you are new to it */
export const senseiComes = (c) => !!(c.sensei && c.sensei.alive !== false && c.rank === 2 && !c.rogue && c.cell && !c.cell.over && c.year - c.cell.since <= 1);

/* ---------- after a fight together ---------- */
export function fought(c, L, b, ctx) {
  if (!["mission", "incident", "canon", "patrol", "folk", "warfront", "crime", "field"].includes(ctx.type)) return; const names = b.units ? b.units.filter((u) => u.team === "p" && !u.hero).map((u) => u.name) : b.ally ? [b.ally.n] : [];
  (ask("circle", c) || []).map((m) => m.p).filter((p) => names.includes(p.name)).forEach((p) => { feel(p); p.tr = Math.min(12, (p.tr || 0) + 0.15); p.with = (p.with || 0) + 1; if (b.win) { addRespect(p, rr(1, 3)); warm(c, p, 1); } else if (!b.fled) { addRespect(p, -3); if (roll(32)) wrong(c, p, "beat"); } });
}

/* ---------- what you can do about somebody ---------- */
const odds = (c, p, base) => Math.round(cl(base + trustOf(p) * 0.22 + respectOf(p) * 0.3 - soreOf(p) * 0.25 + (c.stats.int || 0) * 0.08, 8, 95));
export const INFLUENCE = {
  advise: { n: "Advise them", time: "people", s: "If they take it, Trust and Respect both go up.", o: (c, p) => odds(c, p, 30), can: (c, p) => (p.advY === c.year ? "Once a year is enough" : null) },
  teach: { n: "Teach them", time: "own", s: "They get stronger, and Respect goes up.", o: (c, p) => odds(c, p, 45), can: (c, p) => ((p.tr || 0) >= 12 ? "You have taught them what you can" : strengthOf(c, p) > power(c) + 12 ? "They are well ahead of you" : p.teachY === c.year ? "Once a year is enough" : null) },
  push: { n: "Push them", time: "own", s: "About twice what teaching gives. If it goes badly, they hold it against you.", o: (c, p) => odds(c, p, 22), can: (c, p) => ((p.tr || 0) >= 12 ? "You have taught them what you can" : p.teachY === c.year ? "Once a year is enough" : null) },
  ask: { n: "Ask what is wrong", time: "people", s: "If they tell you, making amends for it works better.", o: (c, p) => odds(c, p, 40), can: (c, p) => (soreOf(p) < 14 ? "Nothing is" : p.told ? "They have told you" : null) },
  amends: { n: "Make amends", time: "people", s: (c, p) => { const x = (p.causes || []).slice().sort((a, b) => b.w - a.w)[0]; return x && (p.told || sensesOf(c).judged >= 34) ? "For this: " + said(p, CAUSES[x.k][0]).toLowerCase() + ". If it works, it is forgiven." : "If it works, some of it is forgiven. It helps to know what for."; }, o: (c, p) => odds(c, p, p.told ? 48 : 26), can: (c, p) => (soreOf(p) < 8 ? "Nothing to mend" : p.sorryY === c.year ? "You have said it once this year" : null) },
  space: { n: "Give them some room", s: "It fades twice as fast this year. You see less of each other.", can: (c, p) => (soreOf(p) < 14 ? "They do not need it" : p.spaceY === c.year ? "You are" : null) },
};
const OUT = {
  advise: { loyal: "listened to all of it, and did it", stubborn: "said no, and did it two weeks later", curious: "asked you eleven questions, and thanked you for nine of the answers", merciful: "had been thinking the same, and wanted somebody to say it", jealous: "asked whether you would have said that to anybody else", reckless: "was already halfway out of the door, and came back", patient: "nodded, and was still thinking about it in spring", charming: "made you laugh, and then took it seriously", blunt: "told you which half of it was wrong", greedy: "asked what it would cost, and wrote it down", gentle: "made you tea afterward", suspicious: "asked who had told you to say it, and then believed you" },
};
export function influence(c, L, name, k) {
  ensureCell(c); const p = (c.team || []).concat(c.sensei || []).find((x) => x && x.name === name), A = INFLUENCE[k]; if (!p || !A || A.can(c, p)) return false; const f = F(p), m = mindOf(c, p), won = A.o ? roll(A.o(c, p)) : true;
  if (k === "advise") { p.advY = c.year; if (won) { addRespect(p, rr(4, 7)); warm(c, p, 4); calm(c, p, 1); P(L, "You gave them your honest advice. " + f + " " + OUT.advise[m.temper] + ".", "g"); } else { addRespect(p, -2); P(L, f + " listened to you, and then changed the subject.", "n"); } }
  else if (k === "teach") { p.teachY = c.year; const gap = power(c) - strengthOf(c, p); if (won) { const n = rr(10, 20) / 10; p.tr = Math.min(12, (p.tr || 0) + n); addRespect(p, rr(5, 9)); warm(c, p, 3); P(L, "You practiced one thing with " + f + " for a whole season, until both of you could do it without thinking.", "g"); if (m.temper === "jealous" && gap > 18) { wrong(c, p, "pushed", 0.6); P(L, f + " thanked you, but was not happy about it.", "n"); } } else P(L, "It did not work. " + f + " learns in a different way from you, and in the end both of you were tired of it.", "n"); }
  else if (k === "push") { p.teachY = c.year; p.tr = Math.min(12, (p.tr || 0) + rr(20, 32) / 10); if (won) { addRespect(p, rr(6, 10)); P(L, f + " was exhausted and angry with you, but is better than " + (F(p) === f ? "anybody had expected a year ago" : "before") + ".", "g"); } else { wrong(c, p, "pushed"); warm(c, p, -5); P(L, f + " got better. " + f + " also does not sit with you at lunch anymore.", "b"); } }
  else if (k === "ask") { if (won) { p.told = c.year; const x = (p.causes || []).slice().sort((a, b) => b.w - a.w)[0]; warm(c, p, 3); P(L, x ? f + " told you what is wrong. " + said(p, CAUSES[x.k][0]) + ", in " + x.y + "." : f + " says that nothing is wrong, and it seems to be true.", "n"); } else P(L, "“Nothing is wrong,” said " + f + ".", "n"); }
  else if (k === "amends") { p.sorryY = c.year; if (won) { const x = mend(p, p.told ? 1 : 0.6); warm(c, p, 6); addRespect(p, 3); P(L, x && p.told ? "You apologized, and said exactly what for. " + f + " needed a moment, and then asked you to sit down." : "You apologized, although you were not sure what you had done. " + f + " is less angry with you now.", "g"); } else { P(L, f + " said that everything was fine, and it was not true.", "b"); p.f.s = cl(p.f.s + 2); } }
  else if (k === "space") { p.spaceY = c.year; warm(c, p, -2); P(L, "You stopped asking, and are leaving " + f + " alone for a year.", "n"); }
  return true;
}
/* talking somebody down also quietens whatever the squad is living with */
function calm(c, p, n) { const t = c.cell && c.cell.tension; if (t && (t.a === p.name || t.b === p.name)) t.ease = (t.ease || 0) + n; }

/* ---------- a technique two people made ---------- */
export const pairBlock = (c, p) => ((c.pairs || []).some((x) => x.who === p.name) ? "You have one already" : (p.rel || 0) < 72 ? "Needs their trust at 72" : respectOf(p) < 55 ? "Needs their respect at 55" : (p.with || 0) < 5 ? "Fight beside each other a few more times first" : c.rank < 3 ? "You are both too new for it" : null);
export function makePair(c, L, name, n) {
  const p = cellOf(c).find((x) => x.name === name); if (!p || pairBlock(c, p) || !hasTime(c, "own")) return false; const nm = String(n || "").trim().slice(0, NAME_MAX) || PAIR_NAMES[mindOf(c, p).role][0];
  c.pairs = (c.pairs || []).concat([{ who: p.name, n: nm, y: c.year, k: mindOf(c, p).role }]); warm(c, p, 6); addRespect(p, 4); P(L, "You and " + F(p) + " worked on it together for most of a year. You call it " + nm + ".", "e"); return true;
}
export const PAIR_NAMES = { blade: ["Two Blades", "The Closing Gate"], medic: ["Hands and Heart", "Second Breath"], caster: ["Twin Seals", "Weather for Two"], scout: ["Flush and Strike", "The Long Way Round"] };

/* ---------- how they get on in the world ---------- */
const RN = ["", "", "Genin", "Chunin", "Jonin", "Jonin Commander"];
function career(c, L, p) {
  const s = strengthOf(c, p), a = ageOfMate(c, p); let up = false; if (p.canon) return; if (p.rank === 2 && a >= 13 && (s >= 33 && roll(30) || a >= 21 && roll(40))) { p.rank = 3; p.chunin = true; up = true; }
  else if (p.rank === 3 && a >= 19 && s >= 50 && roll(14)) { p.rank = 4; p.jonin = true; up = true; } else if (p.rank === 4 && a >= 27 && s >= 66 && roll(8)) { p.rank = 5; up = true; }
  if (up) { p.upY = c.year; P(L, p.name + " made " + RN[p.rank] + ".", "g"); if (p.rank > c.rank && !c.rogue) addRespect(p, -4); }
}
export const rankOfMate = (p) => p.rank || 2;

onYear("the squad", (c, L) => {
  if (c.alive === false || c.watching || !c.team || !c.team.length) return; ensureCell(c); const all = cellOf(c), rk = c.cell.rk === undefined ? c.rank : c.cell.rk;
  all.concat(c.sensei && c.sensei.alive !== false ? [c.sensei] : []).forEach((p) => {
    const m = mindOf(c, p), N = natureOf(m); feel(p); if (p !== c.sensei) career(c, L, p);
    /* respect goes toward what they see: how good you are, and how people speak of you */
    const see = cl(46 + (power(c) - strengthOf(c, p)) * 0.9 + ((c.rogue ? 20 : c.standing || 50) - 50) * 0.18 + (p.with ? 5 : 0)); p.f.r = cl(p.f.r + (see - p.f.r) * 0.14);
    /* and time takes some of the weight off everything */
    const go = (p.spaceY === c.year - 1 || p.spaceY === c.year ? 0.3 : p.warned ? 0.02 : 0.12) * N.fade; p.f.s = cl(p.f.s * (1 - go) - 0.6); (p.causes || []).forEach((x) => { x.w = Math.round(x.w * (1 - go)); }); p.causes = (p.causes || []).filter((x) => x.w >= 3); if (p.f.s < 10) p.told = null;
    if (p.rel > 58) p.rel = cl(Math.round(p.rel - (p.rel - 58) * (like(m, ["loyal"]) ? 0.03 : 0.065))); /* trust has to be kept up */
    if (p === c.sensei) return;
    if (c.rank > rk && rk >= 2 && p.rank < c.rank) wrong(c, p, "passed", like(m, ["jealous"]) ? 1.6 : 0.6);
    const seen = p.seenRel !== undefined && p.rel <= p.seenRel; p.quiet = seen ? (p.quiet || 0) + 1 : 0; p.seenRel = p.rel; if (p.quiet >= 4 && !c.cell.over && !c.rogue) { wrong(c, p, "alone"); p.quiet = 0; }
    if (c.cell.over) p.free = roll(34 + (p.rel || 50) * 0.55);
  });
  c.cell.rk = c.rank;
});
/* what your lives have been through lately comes around less often. Kept with the browser, not with the life */
export const recent = () => { try { const v = JSON.parse(localStorage.getItem(RKEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
export const remind = (k) => { try { localStorage.setItem(RKEY, JSON.stringify([k].concat(recent()).slice(0, 14))); } catch (e) { /* it only means it may repeat */ } };
export function weigh(list, w) { const seen = recent(); const L2 = list.map((k) => [k, w(k) * (seen.indexOf(k) < 0 ? 1 : seen.indexOf(k) < 5 ? 0.25 : 0.6)]).filter((x) => x[1] > 0); let x = Math.random() * L2.reduce((a, y) => a + y[1], 0); for (const [k, n] of L2) { x -= n; if (x <= 0) return k; } return L2.length ? L2[L2.length - 1][0] : null; }
/* one thing a squad has to live with, or nothing */
export function pickTension(c) {
  const l = cellOf(c); if (c.cell.picked || l.length < 1) return; c.cell.picked = true; const a = pick(l), b = l.find((x) => x !== a) || null; [a, b].forEach((p) => p && mindOf(c, p));
  const k = weigh(Object.keys(TENSIONS), (q) => { const D = TENSIONS[q]; return D.two && !b ? 0 : D.need && !D.need(c, a, b) ? 0 : D.w; }); if (!k || k === "none") { c.cell.quiet = true; return; } remind(k); c.cell.tension = { k, a: a.name, b: b ? b.name : null, step: 0, next: c.year + rr(1, 2) };
}
/* where each of them goes */
export function postFor(c, p) { const m = mindOf(c, p), l = POSTS.filter((x) => x[2](p, m)); return pick(l)[0]; }

/* people who belong to a clan carry its name. Half of a new squad does */
export function withClans(c) {
  if (c.squadLocked) return; const v = VILLAGES.find((x) => x.id === c.village), l = CLANS.filter((x) => v && x.v === v.id && !(c.extinct || []).includes(x.n) && !(c.broken || []).includes(x.n)).map((x) => x.n); if (!l.length) return;
  (c.team || []).forEach((p) => { if (p.canon || p.mind || !roll(50)) return; const k = pick(l); if ((c.team || []).some((q) => q !== p && q.name.endsWith(" " + k)) || k === c.clan && roll(60)) return; p.name = firstName(p.name) + " " + k; });
}
export function newCell(c) { withClans(c); (c.team || []).forEach((p) => { const m = mindOf(c, p); if (!p.canon) p.per = IS_PER[m.temper]; }); c.cell = { since: c.year, until: c.year + rr(3, 5), over: null, tension: null }; ensureCell(c); }
export const blurb = (c, p) => { const m = mindOf(c, p); return TRAITS[m.temper].n + (m.also ? " and " + TRAITS[m.also].n.toLowerCase() : ""); };
/* whoever is grown has their squad already (systems/oldsquad.js) */
onHeir("the squad", (old, nc) => { nc.pairs = []; if (nc.cell && nc.cell.had) return; nc.cell = null; if (nc.team && nc.team.length) newCell(nc); });
/* somebody from your squad who has come far enough for the crowd to call their name when a seat is empty */
export function risenMate(c, vid) { if (vid !== c.village || c.rogue) return null; const l = (c.team || []).concat(c.gone || []).filter((p) => p && p.alive !== false && !p.rogue && !p.shop && (p.rank || 2) >= 4 && strengthOf(c, p) >= 60); return l.length ? pick(l).name : null; }

provide("newCell", newCell); provide("risenMate", risenMate); provide("rankOfMate", rankOfMate); provide("strengthOf", strengthOf);
