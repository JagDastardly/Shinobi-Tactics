/* How bad things are between two villages, and why. One number for every pair, from 0 to 100, with the reasons for it. Wars between villages come from here and from nowhere else, apart from the great wars of history.
     frictionOf(c, a, b)            { n, log: [{ y, t, n, by }] }
     press(c, a, b, n, why, more)   makes it worse, or better if n is negative. more.by: who did it. How much it weighs depends on what the village cares about
     levelOf(n), reasonsFor(c, a, b), pairsOf(c, vid)
     frictionTick(c, L)             once a year: what the lands argue about, what is forgotten, and whether it comes to a war
   Shinobi work is hostile by nature, and every village knows it. The first few points a year between two villages do not count: "both sides do that". Only somebody who keeps on doing it makes enemies of a whole village.
   How people in a land see you (the farmers, merchants and the daimyo, not the shinobi): folkOf(c, vid), likeFolk(c, vid, n, why) */
import { TIES, ownPast } from "../core/made.js";
import { P, pick, roll, rr } from "../core/helpers.js";
import { VILLAGES } from "../data/villages.js";
import { DISPUTES, GOODS, TONES } from "../data/disputes.js";
import { eraOf, newsItem } from "../data/shinobi.js";
import { TEMPER_LEAN, fit, leanOf } from "../core/lean.js";
import { talentOf } from "../core/grown.js";
import { TEMPERS } from "../data/gifts.js";
import { caresOf } from "../core/ethos.js";
import { NEXT_TO } from "../data/neighbors.js";
import { chron } from "./chronicle.js";
import { greatWarAt, villageExists } from "./kagelines.js";
import { there, vName2 } from "./incidents.js";
import { landOf } from "./lands.js";
import { ask, provide } from "../systems/registry.js";
import { leads } from "../core/leads.js";

export const LEVELS = [[0, "Quiet", "Nobody thinks about the other one much."], [20, "Watchful", "Each side counts the other one's patrols."], [40, "Tense", "Patrols have been doubled, and letters are answered late."], [60, "Hostile", "Teams that meet on the road reach for their weapons first."], [80, "Close to war", "One more death could be enough."]];
export const levelOf = (n) => LEVELS.filter((l) => n >= l[0]).pop();
const key = (a, b) => (a < b ? a + "|" + b : b + "|" + a), FREE = 5;
const store = (c) => (c.friction = c.friction || {});
/* who leads it makes a difference. The temperament of a Kage is settled by the name, so that it stays the same for as long as they are in office */
export const leaderOf = (c, vid) => { const k = (c.kages || {})[vid]; if (!k || !k.name) return null; if (k.name === c.name) return { n: k.name, me: true }; return { n: k.name, title: k.title, temper: TEMPERS[Math.floor(talentOf({ name: k.name }) * TEMPERS.length)] }; };
export const leanOfVillage = (c, vid) => { const l = leaderOf(c, vid); return leanOf({ cares: caresOf(c, vid), more: l && l.temper ? [Object.fromEntries(Object.entries(TEMPER_LEAN[l.temper] || {}).map(([k, n]) => [k, n * 0.7]))] : [] }); };
/* how much a village minds. A patient one forgives, a bold one does not, and one that counts its money minds what costs money */
export const minds = (c, vid) => { const l = leanOfVillage(c, vid); return Math.max(0.6, Math.min(1.6, 1 + (l.bold || 0) * 0.16 - (l.wait || 0) * 0.12 - (l.kind || 0) * 0.1 - (l.trust || 0) * 0.05)); };
export function frictionOf(c, a, b) { const S = store(c), k = key(a, b); if (!S[k]) { const t = ((c.madeWorld || {}).ties || {})[k]; if (t && TIES[t]) { S[k] = { n: TIES[t][1], base: TIES[t][1], log: t === "tense" || t === "enemies" ? [{ y: c.year, t: "a quarrel that is older than anybody who takes part in it", n: 5, by: null }] : [] }; return S[k]; } const s = (((c.ag || {}).scars || {})[k] || (((c.ag || {}).scars || {})[b + "|" + a]) || {}).n || 0, d = DISPUTES.filter((x) => key(x.a, x.b) === k).length; S[k] = { n: Math.round(Math.min(58, 6 + s * 0.5 + d * 9 + ((k.length * 7 + (c.birthYear || 0)) % 9))), log: [] }; } return S[k]; }
export function press(c, a, b, n, why, more) {
  if (!a || !b || a === b || !n || !VILLAGES.some((v) => v.id === a) || !VILLAGES.some((v) => v.id === b)) return 0; const F = frictionOf(c, a, b), o = more || {}; let by = n;
  if (n > 0 && o.by && c.lowKey && c.lowKey.vid === b && c.year <= c.lowKey.until) n *= 0.5;
  if (n > 0) { by = n * (o.flat ? 1 : minds(c, b)); if (F.y !== c.year) { F.y = c.year; F.free = FREE; } const off = o.grave ? 0 : Math.min(F.free || 0, by); F.free = (F.free || 0) - off; by -= off; }
  by = Math.round(by * 10) / 10; F.n = Math.max(0, Math.min(100, Math.round((F.n + by) * 10) / 10)); if (why && (by || o.keep || n >= 3)) { const same = F.log.find((x) => x.t === why && x.y === c.year); if (same) { same.n = Math.round((same.n + by) * 10) / 10; same.x = (same.x || 1) + 1; } else F.log.push({ y: c.year, t: why, n: by, by: o.by || null, ...(o.poor ? { poor: o.poor } : {}) }); if (F.log.length > 14) F.log.splice(0, F.log.length - 14); } return by;
}
provide("press", press); provide("tension", (c, a, b) => frictionOf(c, a, b).n); /* world/memory.js and world/legacy.js tell it what they write down */
/* the reasons that weigh the most now. The newer ones first */
export function reasonsFor(c, a, b, n) { const G = {}; frictionOf(c, a, b).log.forEach((x) => { if (x.n <= 0 || c.year - x.y > 12) return; const g = G[x.t] || (G[x.t] = { t: x.t, y: x.y, n: 0, by: x.by, x: 0 }); g.y = Math.max(g.y, x.y); g.n += Math.max(0, x.n - (c.year - x.y) * 0.8); g.x += x.x || 1; if (x.poor) g.poor = x.poor; }); return Object.values(G).sort((p, q) => q.n - p.n).slice(0, n || 3); }
/* a reason inside a sentence. Some of them are a thing (the death of somebody), and some are something that happened */
export const because = (t) => (/^(the (death|killing|attack|murder) (of|on) |the envoy who |the war that |the case of |the trade |the treaty |a quarrel that |an accusation |their )/.test(t) ? "because of " : "because ") + t;
/* how much of it is your own doing, over the last few years */
export const mineIn = (c, vid, years) => frictionOf(c, c.village, vid).log.filter((x) => x.by === c.name && x.n > 0 && c.year - x.y <= (years || 3)).reduce((a, x) => a + x.n, 0);
export const alive = (c) => VILLAGES.filter((v) => villageExists(c, v.id) && there(c, v.id) && !(c.razed || []).includes(v.name));
export const pairsOf = (c, vid) => alive(c).filter((v) => v.id !== vid).map((v) => ({ v, F: frictionOf(c, vid, v.id) })).sort((a, b) => b.F.n - a.F.n);
export const fighting = (c, a, b) => a !== b && (((c.world || {}).wars || []).some((w) => w.years > 0 && [w.a, w.b].includes(a) && [w.a, w.b].includes(b)) || (!!c.war && !c.rogue && [a, b].includes(c.village) && (c.war.foes || []).some((f) => !f.out && f.kind === "village" && [a, b].includes(f.key))) || greatFoes(c, a, b));
export const greatFoes = (c, a, b) => { const g = greatWarAt(c.year); if (!g || !g.sides) return false; const s = g.sides.findIndex((l) => l.includes(a)), t = g.sides.findIndex((l) => l.includes(b)); return s >= 0 && t >= 0 && s !== t; };
export const toneOf = (c, vid) => { const l = leanOfVillage(c, vid); return TONES.slice().sort((a, b) => fit(l, b.like) - fit(l, a.like))[0]; };

/* ---- the people of a land ---- */
const FOLK = [[-100, "They lock their doors when you come"], [-45, "They do not trust you"], [-15, "They hardly know you"], [15, "They have heard good things about you"], [40, "They like you, and ask for you by name"], [70, "They would hide you if you needed it"]];
export const folkOf = (c, vid) => { const n = ((c.folkRep || {})[vid] || {}).n || 0; return { n, word: FOLK.filter((f) => n >= f[0]).pop()[1], log: ((c.folkRep || {})[vid] || {}).log || [] }; };
export function likeFolk(c, vid, n, why) { if (!vid || !n || c.watching) return; const S = (c.folkRep = c.folkRep || {}), o = S[vid] || (S[vid] = { n: 0, log: [] }); o.n = Math.max(-100, Math.min(100, Math.round((o.n + (n > 0 ? n * (1 - Math.max(0, o.n) / 130) : n)) * 10) / 10)); if (why) { o.log.push({ y: c.year, t: why, n }); if (o.log.length > 8) o.log.shift(); } }
/* what a client pays, next to what he would pay a stranger */
export const folkPay = (c, vid) => 1 + Math.max(-0.2, Math.min(0.2, folkOf(c, vid).n / 400));

/* ---- a year ---- */
const edge = (c, a, b) => Math.max(0.55, Math.min(1.7, (minds(c, a) + minds(c, b)) / 2));
const warlike = (c) => (eraOf(c).warChance || 20) / 22, calm = (c) => (ownPast(c) ? 1 : c.year > 1001 && c.year < 1016 ? 0.7 : 1),
  brink = (c) => 62 + warlike(c) * 11; /* where a quarrel between two others becomes a war. In a time that is used to war it takes a little more */
export function frictionTick(c, L, hold) {
  if (eraOf(c).hideVillages) return; const live = alive(c), W = c.world || {}, lands = W.lands || {}, ids = live.map((v) => v.id), five = ["konoha", "suna", "kiri", "kumo", "iwa"], home = c.rogue ? null : c.village;
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = ids[i], b = ids[j], D = DISPUTES.filter((d) => key(d.a, d.b) === key(a, b)), near = (NEXT_TO[a] || []).includes(b) || (NEXT_TO[b] || []).includes(a); if (!D.length && !near && !(five.includes(a) && five.includes(b))) continue;
    const F = frictionOf(c, a, b), at = fighting(c, a, b); if (at) { F.war = c.year; F.st = null; F.n = Math.max(F.n, 70); continue; }
    if (F.war && c.year - F.war === 1) { F.n = 30; F.st = null; F.truce = c.year + rr(6, 12); F.log.push({ y: c.year, t: "the war that ended in " + F.war, n: 6, by: null }); }
    /* what the lands argue about: more in a bad year, and more in a warlike time */
    D.forEach((d) => { const poor = [a, b].find((v) => lands[v] && (lands[v].shortage || lands[v].prosper < 36)), p = (poor ? 46 : 30) * (F.truce > c.year ? 0.5 : 1) * warlike(c) * calm(c) * edge(c, a, b); if (roll(p)) { const n = rr(6, 17); press(c, a, b, n, d.why, { flat: 1, grave: 1, poor: poor ? landOf(poor) : null }); if ((a === home || b === home) && F.n >= 38) newsItem(c, "The " + landOf(a) + " and the " + landOf(b) + " are arguing about " + d.n + " again" + (poor ? ". The harvest in the " + landOf(poor) + " was poor" : "") + ".", "WAR"); } });
    /* teams of two villages that got in each other's way */
    if (roll(26 * warlike(c) * calm(c) * edge(c, a, b))) press(c, a, b, rr(4, 11), pick(["a team from " + vName2(roll(50) ? a : b) + " was attacked on the road", "a spy from " + vName2(roll(50) ? a : b) + " was caught", "two teams had been hired for opposite sides of the same quarrel", "a messenger from " + vName2(roll(50) ? a : b) + " never arrived"]), { flat: 1 });
    /* and what is forgotten */
    const l = [leanOfVillage(c, a), leanOfVillage(c, b)], ease = 2.2 + Math.max(0, (l[0].wait || 0) + (l[1].wait || 0)) * 0.35 + Math.max(0, (l[0].kind || 0) + (l[1].kind || 0)) * 0.35 + F.n * 0.03; F.n = Math.max(F.base ? Math.min(F.n, F.base * 0.8) : 4, Math.round((F.n - (F.base && F.n < F.base ? 0 : ease)) * 10) / 10);
    if (home && (a === home || b === home)) { homeStage(c, L, a === home ? b : a, F, hold); continue; }
    if (F.n >= brink(c) && !(F.truce > c.year) && (W.wars || []).length < 2 && !greatWarAt(c.year) && !(hold && hold(c, L, a, b)) && roll((F.n - brink(c) + 6) * 3)) { const R = reasonsFor(c, a, b, 2); if (!W.wars) W.wars = []; W.wars.push({ a, b, years: rr(1, 4), great: false, no: 0, why: R.map((x) => x.t) }); newsItem(c, vName2(a) + " and " + vName2(b) + " are at war." + (R[0] ? " It is about this: " + R.map((x) => x.t).join("; ") + "." : ""), "WAR", true); chron(c, { cat: "war", big: true, txt: vName2(a) + " and " + vName2(b) + " go to war" + (R[0] ? ", " + because(R[0].t) : "") + "." }); }
  }
}
/* your own village and one other: a warning, then a demand, then a war. Every step can still be taken back */
function homeStage(c, L, vid, F, hold) {
  if (c.war || greatWarAt(c.year) || F.truce > c.year) return; const vn = vName2(vid), R = reasonsFor(c, c.village, vid, 1)[0];
  if (F.n < 48) { F.st = null; return; }
  /* a bold or a guarded village does not always send anybody first */
  if (F.n >= 88 && (leanOfVillage(c, vid).bold || 0) - (leanOfVillage(c, vid).trust || 0) >= 1.5 && !(hold && hold(c, L, c.village, vid)) && roll(24)) { P(L, vn + " has begun a war. It did not even send an envoy first.", "b"); openWar(c, L, vid); return; }
  if (!F.st && F.n >= 55) { F.st = "watched"; F.stY = c.year; if (c.rank >= 1) P(L, vn + " has called its envoy home" + (R ? ". The reason it gives: " + R.t : "") + ".", "b"); newsItem(c, vn + " has called its envoy home from " + vName2(c.village) + ".", "WAR", true); return; }
  if (F.st === "watched" && F.n >= 67 && c.year > F.stY) { F.st = "demand"; F.stY = c.year; F.tone = toneOf(c, vid).k; newsItem(c, "An envoy from " + vn + " has arrived in " + vName2(c.village) + " with a demand.", "WAR", true); if (!ask("demand", c, L, vid)) settle(c, L, vid, roll(38)); return; }
  if (F.st === "demand" && c.year > F.stY && F.n >= 60 && !(hold && hold(c, L, c.village, vid)) && roll(48 + (F.n - 60) * 1.6)) openWar(c, L, vid);
}
/* without you: the Kage gives in, or does not */
export function settle(c, L, vid, gave) { const F = frictionOf(c, c.village, vid), vn = vName2(vid), T = TONES.find((t) => t.k === F.tone), asked = vn + " had asked for " + (T ? T.want : "compensation in money") + ". "; if (gave) { F.n = Math.max(30, F.n - rr(20, 30)); F.st = null; if (c.rank >= 1) P(L, asked + (leads(c) ? "Nobody had answered the envoy in time, so the council agreed to most of it. The envoy has gone home." : "Your Kage has agreed to most of it, and the envoy has gone home."), "n"); } else { F.n = Math.min(100, F.n + 8); if (c.rank >= 1) P(L, asked + (leads(c) ? "Nobody had answered the envoy in time, and he has gone home without an answer." : "Your Kage has refused."), "b"); } }
export function openWar(c, L, vid) { const R = reasonsFor(c, c.village, vid, 3); frictionOf(c, c.village, vid).st = null; ask("beginWar", c, L, vid); if (c.war) { c.war.why = R.map((x) => x.t); if (R.length) P(L, "This is what it is about: " + R.map((x) => x.t).join("; ") + ".", "n"); chron(c, { cat: "war", big: true, txt: vName2(c.village) + " and " + vName2(vid) + " go to war" + (R[0] ? ", " + because(R[0].t) : "") + "." }); } }
/* one sentence for a mission card: what this village would make of it */
export const wouldMind = (c, vid) => { const F = frictionOf(c, c.village, vid), m = minds(c, vid); return { level: levelOf(F.n)[1], n: F.n, much: m >= 1.18 ? "It takes such things very seriously" : m <= 0.86 ? "It forgives a good deal" : "It minds as much as anybody would" }; };
export { GOODS };
