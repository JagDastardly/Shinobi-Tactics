/* What somebody becomes who has left the village: stronger than they were, and in a way that nobody at home would have allowed (data/spikes.js).
     spikeOf(c, p)      the kind, chosen once from who they are, and kept: p.sp = { k, y }
     jump(n)            how much stronger it makes somebody at this level. Below S it is a lot, above SSS hardly anything
     tieOf(c, p)        what somebody is to you: nemesis, rival, pupil, sensei, friend, kin, home, hunter, stranger
     bossFor(c, p, o)   what a fight needs to know about them: b.e.stages (combat/boss.js)
   The same happens to you. After you have left, a scene asks which road you take (rogue:power), and it is part of every fight from then on: c.spike */
import { likeOf } from "../core/where.js";
import { OWN, FAMOUS, SAY, SPIKES } from "../data/spikes.js";
import { P, STAT_KEYS, cl, pick, power, roll } from "../core/helpers.js";
import { shift } from "../core/mind.js";
import { note } from "../core/facts.js";
import { chron } from "../world/chronicle.js";
import { F, M, their, them, they } from "./arcs.js";
import { everyPeer, jot, living } from "./peers.js";
import { scenes } from "./scenes.js";
import { onYear, provide } from "./registry.js";

/* whose eyes can change like that */ const eyeClan = (n) => n === "Uchiha";
const hash = (t) => { let h = 11; for (const x of String(t)) h = (h * 33 + x.charCodeAt(0)) >>> 0; return h; }, up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const jump = (n) => (n >= 96 ? 1 : n >= 88 ? 3 : n >= 75 ? 6 : Math.round(16 - n * 0.09));
export const tell = (t, p) => String(t || "").replace(/\{(\w+)\}/g, (m, k) => ({ n: F(p), They: up(they(p)), they: they(p), them: them(p), their: their(p), is: "is" }[k] || m));
const factsOf = (c, p) => ({ like: likeOf(c, p.vid || c.village), eye: eyeClan(p.clan || String(p.name || "").split(" ").pop()), lvl: p.lvl || p.pw || 40, temper: p.temper || "" });
export function spikeOf(c, p) {
  if (!p || p.id) return null; if (p.sp && SPIKES[p.sp.k]) return p.sp.k; const x = factsOf(c, p), l = Object.entries(SPIKES).map(([k, s]) => [k, s.who(x)]).filter(([, w]) => w > 0), all = l.reduce((a, [, w]) => a + w, 0); let t = (hash(p.name) % 1000) / 1000 * all; const k = (l.find(([, w]) => (t -= w) <= 0) || l[0])[0];
  if (p.rogue) p.sp = { k, y: c.year }; return k;
}
/* they have left. From now on they are stronger, and there is a reason for it */
export function turned(c, p) { if (!p || p.id || p.sp || !living(p)) return; const k = spikeOf(c, p), key = p.pw !== undefined ? "pw" : "lvl", was = p[key] || 30; p[key] = Math.min(99, was + jump(was)); if (p.pw !== undefined && p.lvl) p.lvl = Math.max(p.lvl, p.pw); if (p.log) jot(c, p, tell(SPIKES[k].got, p).replace(/[.]$/, "").replace(/^(He|She) /, (m) => m.toLowerCase()), "power"); }
const runaways = (c) => [...new Set(everyPeer(c).concat(c.foes || [], c.strays || [], c.gone || []))].filter((p) => p && p.rogue && p.st !== "held" && !p.sp && living(p));
onYear("spikes", (c) => { if (c.watching) return; runaways(c).forEach((p) => turned(c, p)); });

const CLOSE = 58;
export function tieOf(c, p) {
  if (!p) return "stranger"; const n = p.name, rv = p.rv && !p.rv.over ? p.rv.k : null, F2 = c.parents || {}; if (rv === "nemesis") return "nemesis"; if ([c.sibling, F2.m, F2.f].concat(c.sibs || [], c.kids || []).some((q) => q && q.name === n)) return "kin"; if (p.pupil || (c.formerStudents || []).concat(c.students || []).some((q) => q && q.name === n)) return "pupil";
  if (c.sensei && c.sensei.name === n) return "sensei"; if ((p.rel !== undefined ? p.rel : p.bond || 0) >= CLOSE) return "friend"; if (rv === "rival") return "rival"; if (c.rogue && !p.rogue && p.vid === c.village) return "hunter"; if (p.vid && p.vid === c.village) return "home"; return "stranger";
}
/* o: { known: you have found out what they can do, k: a kind, hunter: 1 } */
export function bossFor(c, p, o) {
  const x = o || {}, tie = x.hunter ? "hunter" : x.strong ? "strong" : tieOf(c, p), rv = p && p.rv && !p.rv.over ? p.rv.k : null, own = !p || !p.id ? (p && p.rogue ? spikeOf(c, p) : OWN[rv] || x.k || (p ? spikeOf(c, p) : "hate")) : null, S = own ? SPIKES[own] : FAMOUS, w = SAY[tie], q = p || { name: "Somebody" };
  return { k: own || "famous", n: S.n, tie, known: !!x.known, wake: tell(S.wake, q), last: tell(S.last, q), open: pick(w.open), say: [pick(w.wake), pick(w.last)], fx: S.fx };
}
provide("bossFor", bossFor);

/* ============================ you ============================ */
const open1 = (c) => { const like = likeOf(c, c.homeland || c.village), eye = eyeClan(c.clan) || (c.eye || {}).t === "Sharingan"; return Object.keys(SPIKES).filter((k) => { const m = SPIKES[k].me; return m && !(m.eye && !eye) && !(m.can && !m.can(c, like)) && !(m.mark && (c.curse || c.unmarked)); }); };
/* three roads that fit, always the same three for the same life */
export function roads(c) { const like = likeOf(c, c.homeland || c.village), x = { like, eye: eyeClan(c.clan) || (c.eye || {}).t === "Sharingan", lvl: power(c), temper: (c.traits || []).join(" ") }, l = open1(c).map((k) => [k, SPIKES[k].who(x) * (0.4 + (hash(c.name + k) % 100) / 100) + 0.1]).sort((a, b) => b[1] - a[1]).map(([k]) => k); return l.slice(0, 3); }
export function take(c, k) {
  const m = SPIKES[k].me, G = jump(power(c)), was = { ...c.stats }; c.spike = { k, y: c.year }; STAT_KEYS.forEach(([s]) => { c.stats[s] = cl((c.stats[s] || 0) + Math.round(m.st.includes(s) ? G * 1.05 : G * 0.45)); });
  if (k === "eyes" && c.eye) c.eye.lv = Math.min(3, (c.eye.lv || 0) + 1); if (m.mark) c.curse = Math.max(1, c.curse || 0); if (m.hp) c.health = Math.max(12, cl(c.health - m.hp)); if (m.inf) c.infamy = cl((c.infamy || 0) + m.inf); if (m.lean) shift(c, m.lean, "You left your village, and thought of nothing else for a year"); return STAT_KEYS.filter(([s]) => c.stats[s] > was[s] && m.st.includes(s)).map(([, n]) => n);
}
const list = (l) => l.join(", ").replace(/, ([^,]*)$/, " and $1");
scenes({
  "rogue:power": {
    who: false, once: true, head: "WITHOUT A VILLAGE", ok: (c) => !!c.rogue && !c.spike && !c.canonId, wide: 1, line: (c, s, after) => (after ? (c.spike && c.spike.k !== "none" ? "land wild|night||me 400 angry|shot sign " + c.spike.k + " solo" : "land wild|dawn||me 500 resolved pack|") : "land wild|night||me 500 thinking scratched|fire 640 404 80"),
    t: "What nobody at home would have allowed", d: (c) => "You have left " + (c.scarred ? "your village" : "everything behind") + ", and there are people on the road who are stronger than you and want the money for your head. " + (power(c) >= 88 ? "There is not much in the world that could still make you stronger, but there is something." : power(c) >= 60 ? "You are good. You are not good enough to live like this for long." : "As you are now, you will not live through the winter.") + " Three things are within your reach, and each of them has its price.",
    a: (c) => roads(c).map((k) => { const S = SPIKES[k], m = S.me; return { t: S.n, end: k, s: m.d + " " + (m.risk ? "It can go wrong. " : "") + m.cost, e: (c2, L) => {
      const bad = m.risk && roll(m.risk), l = take(c2, k); if (bad) c2.health = Math.max(6, cl(c2.health - 30)); note(c2, "spike", { n: S.n }); chron(c2, { cat: "people", line: c2.name, txt: c2.name + " leaves the village and comes back with something new: " + S.n + "." });
      P(L, S.n + ". You are much stronger than on the day you left: your " + list(l) + " have grown, and everything else has as well." + (bad ? " It almost killed you, and you are badly hurt." : "") + " When you are losing a fight, it will wake up once.", "e"); } }; }).concat([{ t: "None of them", s: "You go on as the person you are. The road does not get easier.", e: (c2, L) => { c2.spike = { k: "none", y: c2.year }; shift(c2, { wait: 1, kind: 0.6 }, "You left your village and did not take the short way to more strength"); STAT_KEYS.forEach(([s]) => { c2.stats[s] = cl((c2.stats[s] || 0) + 3); }); P(L, "You took none of them. You have become a little stronger on the road, as everybody does who has to live there, and you owe nobody anything for it.", "g"); } }]),
  },
});
/* you, in a fight */
export const mySpike = (c) => (c && c.rogue && c.spike && SPIKES[c.spike.k] ? { k: c.spike.k, n: SPIKES[c.spike.k].n, fx: SPIKES[c.spike.k].fx } : null);
provide("mySpike", mySpike);
/* a life that has just gone the other way: the scene comes at once (src/ShinobiLife.jsx, commit) */
provide("leftNow", (was, c) => { if (!c.rogue || c.spike || c.canonId || c.watching || c.madara || c.alive === false || c.age < 12 || (c.scenes || []).some((s) => s.k === "rogue:power")) return; if (!was.rogue) return; (c.scenes = c.scenes || []).unshift({ k: "rogue:power", y: c.year }); });
/* is this one of the fights that have stages? Asked by actions/battle.js for every fight */
const STAGED = ["bitter", "bounty", "book", "named", "org", "hit", "field", "ambush", "akhunt", "hosthunt", "clearname"];
provide("bossIn", (c, e, x, id) => {
  if (!e || !x || x.act === "spar") return null; /* anybody of S rank and above, whoever they are, does not show everything at once */
  if (!STAGED.includes(x.type)) return (e.rated || e.lvl) >= 75 && !["proving", "chunin", "spar", "register", "beast"].includes(x.type) && !/beast|puppet|classmate/i.test(e.key || "") ? bossFor(c, { name: e.name, g: x.g, id: id || "x", vid: e.band }, { strong: 1 }) : null; const know = !!x.known; if (id) return ["named", "bitter", "org", "akhunt", "hosthunt"].includes(x.type) ? bossFor(c, (c.foes || []).find((q) => q.id === id) || { name: e.name, id, vid: e.band }, { known: know }) : null;
  const p = [].concat(everyPeer(c), c.foes || [], c.strays || [], c.gone || [], c.team || [], Object.values(c.notable || {}).flat(), c.wantedL || []).find((q) => q && q.name === e.name); if (!p) return x.type === "bounty" ? bossFor(c, { name: e.name, g: x.g, vid: x.vid, lvl: e.lvl, rogue: true }, { known: know }) : null;
  if (p.rv && !p.rv.over) return bossFor(c, p, { known: know }); if (x.type === "bounty" || p.rogue || x.st === "rogue") return bossFor(c, p.rogue ? p : { ...p, rogue: true }, { known: know }); return x.st === "hunter" || x.st === "war" || x.st === "watch" ? bossFor(c, p, { known: know, hunter: x.st === "hunter", k: "nature" }) : null;
});
