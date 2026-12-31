/* The storyteller: somebody who decides which of the things that could happen this year do happen. Groundwork for a later update. Without c.teller everything is as it always was, and nobody can choose one yet.
     tagOf(k)            what kind of moment a scene is: { mood, w, about } (data/sceneTags.js)
     pressure(c)         how much a life has had to carry in the last years, from 0 to 100
     told(c)             the last scenes: { y, k, mood, w, who }. This is written down for everybody, so that a storyteller knows an older life as well
     choose(c, id)       who tells this life from now on ("none" for nobody). The names are in TELLERS (data/tellers.js)
     why(c)              what was chosen in the last years and what for, for a page that shows it
   How it works: during the turn of a year every scene goes through one gate, queueScene in systems/scenes.js. With a storyteller it is put on a list there instead (c.maybe). When all systems have had their turn, the storyteller looks at the pressure,
   at what they want this year to be, and at the list, and takes at most two. What was not taken stays on the list for a few years, if it still fits. Whatever is urgent, or can only happen once, never waits.
   A scene that somebody has asked for (a button, a fight, a decision) does not come during the turn of a year, and is never held back */
import { cl } from "../core/helpers.js";
import { PRESS, SCENE_TAGS } from "../data/sceneTags.js";
import { TELLERS } from "../data/tellers.js";
import { onHeir, provide } from "./registry.js";
import { currentScene, holdGate, sceneOf } from "./scenes.js";

const known = {}, hashOf = (t) => [...String(t)].reduce((a, q) => (a * 33 + q.charCodeAt(0)) >>> 0, 11);
export function tagOf(k) { const key = String(k || ""); if (known[key]) return known[key]; const t = SCENE_TAGS.find((q) => q.re.test(key)); return (known[key] = t ? { mood: t.mood, w: t.w, about: t.about } : { mood: "tense", w: 1, about: "self", none: 1 }); }
const whoIn = (s) => [s.name, s.n, s.o, s.D, s.F, s.K, s.a, s.b].concat(s.who || [], s.by || []).filter((x) => typeof x === "string" && x.length > 2).slice(0, 6);

/* ---------- what has happened ---------- */
export const told = (c) => (c.told = c.told || []);
/* a scene that has been answered (systems/scenes.js) */
export function heard(c, s) { if (/^nb:(visit|ask|meet)/.test(s.k)) return; /* somebody has gone there on their own */ const t = tagOf(s.k), l = told(c); l.push({ y: c.year, k: s.k, mood: t.mood, w: t.w, who: whoIn(s) }); if (l.length > 40) l.splice(0, l.length - 40); }
/* what weighs on a life besides: [the name of a fact, how much]. Everything is worth half after three years */
const FACTS = { death: 26, hurt: 10, hostage: 14, wronged: 8, siege: 14, kill: 5, broke: 5, wed: -8, born: -9, rank: -5, rescue: -4 };
export function pressure(c) {
  const age = (y) => Math.pow(0.5, Math.max(0, c.year - y) / 3); let p = 24; told(c).forEach((q) => { p += (PRESS[q.mood] || 0) * q.w * age(q.y); }); (c.facts || []).forEach((f) => { if (FACTS[f.k] && c.year - f.y < 12) p += FACTS[f.k] * age(f.y); });
  if (c.war) p += 16; if (c.rogue) p += Math.min(18, (c.infamy || 0) * 0.18); if ((c.health || 100) < 40) p += 10; if (c.jail) p += 14; return Math.round(cl(p));
}

/* ---------- the gate ---------- */
const teller = (c) => TELLERS[c.teller] && c.teller !== "none" ? TELLERS[c.teller] : null;
let open = null;
/* during the turn of a year, for a life with a storyteller: true if the scene has been put on the list instead */
holdGate((c, s, d) => { if (!open || open !== c.name + c.year || !teller(c) || (d && (d.urgent || d.once))) return false; const l = (c.maybe = c.maybe || []); if (l.some((q) => q.s.k === s.k && q.s.name === s.name)) return true; l.push({ s, y: c.year }); return true; });
export function opened(c) { open = teller(c) ? c.name + c.year : null; }
/* how good something would be now: [points, why] */
function judge(c, T, q, want, p) {
  const t = tagOf(q.s.k), why = [], push = PRESS[t.mood] * t.w, need = want - p; let n = 10; const add = (x, w) => { if (Math.abs(x) >= 0.5) { n += x; why.push([w, Math.round(x)]); } };
  /* somebody who has had enough needs something light, and somebody who has had it easy does not */ add(Math.max(-9, Math.min(9, (need * push) / 90)), need > 0 ? "it should become harder" : "it should become easier"); add(((T.mood || {})[t.mood] || 1) * 4 - 4, "likes " + t.mood); add(((T.about || {})[t.about] || 1) * 4 - 4, "likes " + t.about);
  const ago = told(c).filter((x) => x.k === q.s.k).slice(-1)[0], people = whoIn(q.s), met = told(c).filter((x) => c.year - x.y <= 5 && x.who.some((w) => people.includes(w))).length; if (ago) add(-Math.max(0, 8 - (c.year - ago.y)), "has happened before"); if (people.length && met) add(Math.min(3, met) * (T.same - 1) * 3, T.same >= 1 ? "goes on with somebody" : "somebody else's turn"); add(-(c.year - q.y) * 0.6, "has waited"); return [n, why];
}
export function closed(c) {
  const T = teller(c); open = null; if (!T) { if (c.maybe) delete c.maybe; return; } const l = (c.maybe || []).filter((q) => c.year - q.y <= T.keep), S = (c.story = c.story || { y0: c.year, peak: c.year - 9, log: [] }), p = pressure(c), r = (hashOf(c.name + c.year) % 1000) / 1000, last = c.year - S.peak, want = Math.round(cl(T.want({ y: c.year - S.y0, age: c.age, p, last, r })));
  const can = l.filter((q) => { const d = sceneOf(q.s.k), was = c.scenes; if (!d) return false; c.scenes = [q.s]; const fine = !!currentScene(c); c.scenes = was; return fine; }).map((q) => { const [n, why] = judge(c, T, q, want, p), z = hashOf(q.s.k + c.name + c.year) % 100; return { q, n: n * (1 - T.chance) + (z / 6) * T.chance, why }; }).sort((a, b) => b.n - a.n);
  /* a year of rest takes only what is light */ const rests = last <= T.rest && S.peak > S.y0 - 9, room = Math.max(0, T.room[1] - (c.scenes || []).length), must = Math.max(0, T.room[0] - (c.scenes || []).length), got = []; can.forEach((x) => { const t = tagOf(x.q.s.k); if (got.length >= room || (rests && ["tense", "dark"].includes(t.mood)) || (got.length >= must && x.n < 6 + T.chance * 3) || (got.length && tagOf(got[0].q.s.k).mood === "dark" && t.mood === "dark" && c.teller !== "wild")) return; got.push(x); });
  got.forEach((x) => { (c.scenes = c.scenes || []).push({ ...x.q.s, y: c.year }); }); c.maybe = l.filter((q) => !got.some((x) => x.q === q)).slice(-24); if (p + got.reduce((a, x) => a + PRESS[tagOf(x.q.s.k).mood] * tagOf(x.q.s.k).w, 0) >= 70) S.peak = c.year;
  S.log.push({ y: c.year, p, want, rest: rests ? 1 : 0, had: can.length, got: got.map((x) => ({ k: x.q.s.k, n: Math.round(x.n * 10) / 10, why: x.why })), not: can.filter((x) => !got.includes(x)).slice(0, 4).map((x) => ({ k: x.q.s.k, n: Math.round(x.n * 10) / 10 })) }); if (S.log.length > 30) S.log.shift();
}
export function choose(c, id) { if (!TELLERS[id] || id === "none") { delete c.teller; delete c.maybe; return !id || id === "none"; } c.teller = id; c.story = { y0: c.year, peak: c.year - 9, log: [] }; return true; }
export const why = (c) => ((c.story || {}).log || []).slice().reverse();
onHeir("storyteller", (old, nc) => { if (old.teller) choose(nc, old.teller); });
provide("yearOpens", opened); provide("yearCloses", closed); provide("heard", heard); provide("chooseTeller", choose); provide("whyTold", why); provide("pressure", pressure);
