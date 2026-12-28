/* What villages find out, year by year (Update 21). The answers are in data/discoveries.js. A village works on eight fields at once, one question after the other. Which answer it gives depends
   on what it cares about now (core/ethos.js), on what it has already, on its neighbors, on what the story did, and on whoever works on it. Every answer changes something for the
   people who live there, and it also moves what the village cares about a little.
     c.disc   { y, V: { [village]: { q: [8 numbers], p: [8 numbers], got: { [answer]: { y, how, by } } } }, work: { f, i }, workY, no, log }
     fxHere(c)   everything that your village has found out, as numbers. fxHere(c).heal and so on */
import { VILLAGE_FELL, VILLAGE_FOUNDED } from "../data/founded.js";
import { ANSWER, FIELDS, LAWS, YEARS } from "../data/discoveries.js";
import { caresOf, move, styleOf } from "../core/ethos.js";
import { P, cl, power, roll } from "../core/helpers.js";
import { hasTime, spendTime, timeOf } from "../core/time.js";
import { VILLAGES } from "../data/villages.js";
import { villageExists } from "../world/kagelines.js";
import { atWarWith, landAt } from "../world/lands.js";
import { vName2 } from "../world/incidents.js";
import { chron } from "../world/chronicle.js";
import { lift } from "../core/grown.js";
import { bond } from "./arcs.js";
import { onHeir, onYear, provide } from "./registry.js";
void styleOf;

/* what the story does. These are likely, and nothing is certain */
const ALL = ["Healing Palm", "Village Hospital", "Medic in Every Squad", "Storage Scrolls", "Barrier Around the Village", "Sealed in a Person", "Smiths for Everybody", "Uniform Vests", "Chakra Blades", "Ninja Tools for Everybody", "Messenger Birds", "Spies Under False Names", "Sensor Teams", "The Academy", "One of Each Kind", "Promotion by Judges", "Walled Villages", "Defenses First", "Hot Water and Light", "A Modern City", "Caravans with Guards", "Railway", "Hand Seals for Everybody", "Second Release", "Passes at the Gate"];
export const STORY = { konoha: ["A Union of Villages", "Replaced Limbs", "Marked Places", "Natural Energy", "Homes First"], kiri: ["Survival Tests", "Watched Streets", "Seals on the Skin", "Fast Ships", "Promotion by Combat"], iwa: ["Paper Bombs", "Old Ways", "Defenses First", "One Release, Mastered"], suna: ["A Union of Villages", "Puppets", "Antidote for Every Poison", "Poisoned Weapons", "Water Works", "Sealed in an Object"], kumo: ["Training Grounds", "Two Squads per Mission", "Rivals Together", "Files on Everybody", "An Agreement with the Beast"], ame: ["Watched Streets", "Closed Borders", "Light Armor"], oto: ["Stronger Bodies", "Copied Bloodlines"], uzu: ["Protective Charms", "Locked Techniques"], taki: ["Secret Seals"], kusa: ["Bought Information"], yu: ["Guests of a Family"], yuki: ["Light Armor", "Water Works"] };
/* answers that cannot be in one village together */
const NOT = [["Closed Borders", "Shared Money"], ["Closed Borders", "Open Embassies"], ["Closed Borders", "Open Gates"], ["Closed Borders", "Exchange"], ["Hidden Camps", "House Seals"], ["Free Trade", "A Protected Old Town"], ["Old Ways", "Ninja Tools for Everybody"], ["Old Ways", "Chakra Batteries"], ["Tools Only for Emergencies", "Chakra Batteries"], ["Theory of Chakra", "Secret Seals"], ["Open Archives", "Only the Leader Knows"], ["Quiet Chakra", "Measured Chakra"], ["A Gift", "Measured Chakra"], ["The Seal of the Dead", "Stored Memories"]];
export const blockedBy = (S, n) => { const p = NOT.find((x) => x.includes(n) && S.got[x[0] === n ? x[1] : x[0]]); return p ? (p[0] === n ? p[1] : p[0]) : null; };
/* what one answer does to later ones */
const FOR = { "Files on Everybody": ["Watched Streets"], "Spies Under False Names": ["Files on Everybody"], "Open Embassies": ["Fair Trials", "A Union of Villages"], "Promotion by Judges": ["Many Professions"], "Barrier Around the Village": ["Passes at the Gate", "Watched Streets"], "Open Gates": ["Free Trade", "A Modern City"], "Hidden Camps": ["Closed Borders"], "Village Hospital": ["Medic in Every Squad", "Replaced Limbs"], "Clan Healers": ["Stronger Bodies", "A Protected Old Town"], "Antidote for Every Poison": ["Poisoned Weapons"], "Stronger Bodies": ["Copied Bloodlines"], "Smiths for Everybody": ["Chakra Blades"], "Family Weapons": ["Tools Only for Emergencies"], "Puppets": ["Replaced Limbs", "Ninja Tools for Everybody"], "Railway": ["A Modern City", "Free Trade"] };
const AGAINST = { "Files on Everybody": ["Open Archives"], "Spies Under False Names": ["Open Archives"], "Open Gates": ["Closed Borders"], "Healing Palm": [], "Village Hospital": ["Clan Healers"] };
const seat = () => ({ q: FIELDS.map(() => 0), p: FIELDS.map(() => 0), got: {} });
export const stateOf = (c, vid) => (c.disc && c.disc.V[vid]) || seat();
/* a village cannot be far ahead in one field while most of the others are behind */
export const open = (S, f) => S.q[f] < 5 && S.q.filter((n) => n >= S.q[f]).length >= 4;

export function weights(cares, vid, S, f, others) {
  return FIELDS[f].q[S.q[f]].a.map((a) => { if (blockedBy(S, a.n)) return 0; let n = 1; a.v.forEach((x, i) => { const k = cares.indexOf(x); if (k >= 0) n += (i ? 1.7 : 2.4) + (k === 0 ? 0.8 : 0); }); Object.keys(S.got).forEach((g) => { if ((FOR[g] || []).includes(a.n)) n += 1.8; if ((AGAINST[g] || []).includes(a.n)) n -= 1.6; }); if ((STORY[vid] || []).includes(a.n)) n += 7; else if (ALL.includes(a.n)) n += 3.2; n += (others || []).filter((o) => o.got[a.n]).length * 0.16; return Math.max(0.25, n); });
}
const draw = (W) => { let t = Math.random() * W.reduce((a, b) => a + b, 0); for (let i = 0; i < W.length; i++) { t -= W[i]; if (W[i] > 0 && t <= 0) return i; } return Math.max(0, W.findIndex((x) => x > 0)); };
/* how much of the way is done in one year. 1 is all of it */
export function pace(year, S, f, wealth, help) { if (!open(S, f)) return 0; const q = S.q[f], gap = Math.max(18, YEARS[q] - (q ? YEARS[q - 1] : 850)), early = YEARS[q] - year; let n = (1.5 / gap) * wealth * (1 + (help || 0)); if (early > 0) n /= 1 + early / 22; else if (early < -12) n *= 1.6; return n; }
const wealthAt = (c, vid) => { const l = landAt(c, vid); return Math.max(0.5, Math.min(1.4, (l ? l.prosper / 55 : 1) * (atWarWith(c, vid).length ? 0.6 : 1))); };
/* how much you help in a year in which you work on it: by Intellect, by people of yours who know the field, and by rank */
const KNOWS = ["Healer", "Sealer", "Smith", "Archivist", "Teacher", "Smith", "Trader", "Ninjutsu"];
export const helpOf = (c, f) => { const t = KNOWS[f], step = Object.keys((c.tree || {}).have || {}).filter((x) => x.startsWith(t + ":")).length; return 0.5 + (c.stats.int || 0) / 38 + step * 0.3 + (c.rank >= 6 ? 1 : c.rank >= 4 ? 0.4 : 0) + (((c.tree || {}).have || {})["Intellect:C2"] !== undefined ? 0.8 : 0); };
export function eta(c, f, helped) { const S = { ...stateOf(c, c.village) }, w = wealthAt(c, c.village); let p = S.p[f], n = 0, y = c.year; if (!open(S, f)) return null; while (p < 1 && n < 99) { n++; y++; p += pace(y, S, f, w, helped ? helpOf(c, f) : 0); } return Math.max(1, n); }

/* ---------- the council ---------- */
export function support(c, a) {
  const S = stateOf(c, c.village), cares = caresOf(c, c.village), out = [], v = a.v.filter((x) => cares.includes(x)); if (LAWS.includes(a.n)) out.push([-20, "It is a law, and everybody would have to live by it"]);
  if (v.length) out.push([5 + 13 * v.length, "The village cares about " + v.join(" and ").toLowerCase()]); else out.push([-8, "It does not fit what the village cares about"]); const y = Object.keys(S.got).find((g) => (FOR[g] || []).includes(a.n)), n = Object.keys(S.got).find((g) => (AGAINST[g] || []).includes(a.n)); if (y) out.push([8, "It goes well with " + y + ", which the village has already"]); if (n) out.push([-12, "It goes against " + n + ", which the village has already"]);
  if (wealthAt(c, c.village) < 0.75 && !LAWS.includes(a.n)) out.push([-12, "The village is poor, and this costs money"]); const s = Math.round(((c.standing || 0) - 40) / 4); if (Math.abs(s) >= 3) out.push([s, s > 0 ? "People listen to you" : "Your word does not count for much"]); if (c.rank >= 6) out.push([30, "You are the leader of the village"]); else if (c.rank >= 4) out.push([6, "You are a Jonin"]); if ((c.disc || {}).no) out.push([-4 * Math.min(3, c.disc.no), "The council has already refused something that you asked for"]); return out;
}
export const chanceOf = (c, a) => Math.round(cl(56 + support(c, a).reduce((n, x) => n + x[0], 0), 5, 95));

/* ---------- a year ---------- */
function learn(c, L, vid, S, f, i, how) {
  const a = FIELDS[f].q[S.q[f]].a[i]; S.got[a.n] = { y: c.year, how, ...(how === "you" ? { by: c.name } : {}) }; S.q[f] += 1; S.p[f] = 0; move(c, vid, { [a.v[0]]: 5, [a.v[1]]: 3 }); return a;
}
export function begin(c) {
  /* everything up to the year in which this life begins */
  const D = (c.disc = { y: c.year, V: {}, work: null, no: 0, log: [] }), BORN = { oto: 985 }; VILLAGES.forEach((v) => { D.V[v.id] = seat(); });
  for (let y = 860; y < c.year; y++) VILLAGES.forEach((v) => { const S = D.V[v.id]; if (BORN[v.id] > y || (VILLAGE_FELL[v.id] && y > VILLAGE_FELL[v.id]) || (v.id === "yuki" && y < VILLAGE_FOUNDED.yuki)) return; FIELDS.forEach((_, f) => { const n = pace(y, S, f, 1); if (!n) return; S.p[f] += n * (0.6 + Math.random() * 0.8); if (S.p[f] >= 1) { const W = weights(caresOf(null, v.id), v.id, S, f, Object.values(D.V)), a = FIELDS[f].q[S.q[f]].a[draw(W)]; S.got[a.n] = { y, how: "time" }; S.q[f] += 1; S.p[f] = 0; } }); });
}
const lives = (c, vid) => vid === c.village || villageExists(c, vid);
onYear("discoveries", (c, L) => {
  if (!c.disc || !c.disc.V) begin(c); const D = c.disc; VILLAGES.forEach((v) => {
    if (!lives(c, v.id)) return; const S = D.V[v.id] || (D.V[v.id] = seat()), mine = v.id === c.village, others = VILLAGES.filter((x) => x.id !== v.id && lives(c, x.id)).map((x) => D.V[x.id] || seat());
    FIELDS.forEach((F0, f) => { const W0 = mine && D.work && D.work.f === f && D.workY === c.year - 1; const n = pace(c.year, S, f, wealthAt(c, v.id), W0 ? helpOf(c, f) : 0); if (!n) return; S.p[f] += n * (0.6 + Math.random() * 0.8); if (S.p[f] < 1) return;
      const H0 = (D.hand || {})[v.id + ":" + f] || null; if (H0) delete D.hand[v.id + ":" + f]; const Q = F0.q[S.q[f]], W = weights(caresOf(c, v.id), v.id, S, f, others); let i = draw(W), how = "time", asked = null; if (mine && D.work && D.work.f === f) { const a = Q.a[D.work.i]; if (a && !blockedBy(S, a.n)) { asked = a; if (roll(chanceOf(c, a))) { i = D.work.i; how = "you"; } else { how = "council"; D.no = (D.no || 0) + 1; const l = W.map((x, j) => (j === D.work.i ? 0 : x)); if (l.some((x) => x > 0)) i = draw(l); } } D.work = null; }
      const a = learn(c, L, v.id, S, f, i, how); if (H0 && how !== "you") { S.got[a.n].how = "hand"; S.got[a.n].by = H0.who; chron(c, { cat: "villages", cause: H0.cause, txt: H0.who + " has worked on it for years, and " + vName2(v.id) + " has it now: " + a.n + "." }); } if (!mine) return; D.log = (D.log || []).concat([{ y: c.year, n: a.n, how }]).slice(-30);
      if (how === "you") { c.standing = cl(c.standing + 8); P(L, "The council has agreed to your proposal. " + vName2(v.id) + " has " + a.n + " now, and it carries your name. " + a.d, "e"); chron(c, { cat: "villages", line: c.name, big: true, txt: c.name + " brings " + a.n + " to " + vName2(v.id) + "." }); }
      else if (how === "council") P(L, "The council refused " + asked.n + ", which you had worked on, and chose " + a.n + " instead. " + a.d, "b"); else if (!c.watching) P(L, Q.t + " " + (villageExists(c, v.id) ? vName2(v.id) + " has" : "The clans of the " + v.land + " have") + " found an answer: " + a.n + ". " + (H0 ? "Most of the work was done by " + H0.who + ". " : "") + a.d, "n"); }); });
  /* what it does for you */
  const X = fxHere(c), child = c.age >= 6 && c.age <= 15; if (X.heal && c.health < 100) c.health = cl(c.health + X.heal); if (X.ryo && c.age >= 16) c.ryo = Math.max(0, (c.ryo || 0) + X.ryo * 1000); if (X.name && !c.rogue && ((X.name > 0 && c.standing < 60) || (X.name < 0 && c.standing > 30))) c.standing = cl(c.standing + Math.max(-1, Math.min(1, X.name * 0.34)));
  if (child) Object.keys(X).filter((k) => k.startsWith("young:")).forEach((k) => { if (roll(45)) c.stats[k.slice(6)] = cl(c.stats[k.slice(6)] + 1); }); if (X.kids) (c.kids || []).forEach((k) => { if (!k.dead && !k.relative && k.age >= 6 && k.age <= 17 && roll(25 * X.kids)) lift(k, 1, k.age, { by: power(c) }); });
  if (X.trip && c.rank >= 2 && c.year % 3 === 0) { timeOf(c).any = (timeOf(c).any || 0) + 1; c.actions += 1; } if (X.bond) (c.team || []).filter((t) => t && t.alive !== false).forEach((t) => bond(t, Math.min(3, X.bond)));
});
/* spend an action on it. The answer that you want is proposed to the council when the work is done */
export function workOn(c, L, f, i) { const S = stateOf(c, c.village), D = c.disc; if (!D || !open(S, f) || D.workY === c.year || !hasTime(c, "people") || c.rogue || c.age < 14) return false; const a = FIELDS[f].q[S.q[f]].a[i]; if (!a || blockedBy(S, a.n) || !spendTime(c, "people")) return false; D.work = { f, i }; D.workY = c.year; P(L, "You worked on a question that " + vName2(c.village) + " has not answered yet: " + FIELDS[f].q[S.q[f]].t + " You would like it to be " + a.n + ".", "n"); return true; }
/* ---------- what it changes ---------- */
let memo = null, key = "";
export function fxHere(c) { if (!c || !c.disc || !c.disc.V || c.rogue) return {}; const S = c.disc.V[c.village]; if (!S) return {}; const l = Object.keys(S.got), k = c.name + c.village + l.join(); if (k === key && memo) return memo; const o = {}; l.forEach((n) => { Object.entries((ANSWER[n] || {}).fx || {}).forEach(([x, v]) => { o[x] = (o[x] || 0) + v; }); }); key = k; memo = o; return o; }
provide("villageFx", fxHere);
onHeir("discoveries", (old, nc) => { if (old.disc) { nc.disc = JSON.parse(JSON.stringify(old.disc)); nc.disc.work = null; nc.disc.workY = null; nc.disc.no = 0; } });
