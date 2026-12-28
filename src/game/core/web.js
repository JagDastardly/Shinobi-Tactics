/* The web between people: who is tied to whom, since when and why, and how much of it you know. Plain data that belongs to a life.
   systems/roots.js puts into it what people have behind them, systems/bonds.js what grows between them, systems/threads.js what you make of it, and modals/person.jsx shows it.
     c.web = {
       p  { name: person }  people who belong to somebody around you and are nowhere else in this life:
          { name, g, b: year of birth, vid, clan, temper, rank: 0 for a civilian, 2 genin to 5, job, lvl, alive, diedY, how, st: "" | "rogue" | "away" | "lost" | "held", at: where they are, rel: what they think of you }
       t  [{ id, a, b, k, y, why, h, end }]    ties. k: see KIND. end: { y, why } once it is over
       s  [{ id, k, n, y, ask, who: { V: name, T: name }, parts: [{ h, t, from: [names] }], go, cash, done }]    stories
       k  { key: { y, by } }    what you have been told or have found out. The key is "s3:1" for a part of a story and "t12" for a tie
       g  [goal]    what you have set out to do about it
       had { name: 1 }   who has been given a past already
       id  the last number that was given }
     h, how hidden something is: 0 everybody can see it, 1 people who are close to them know it, 2 they tell it to somebody they trust, 3 a secret */
import { fit } from "./lean.js";
import { TEMPER_LEAN } from "./lean.js";
import { firstName } from "./text.js";

export const web = (c) => c.web || (c.web = { p: {}, t: [], s: [], k: {}, g: [], had: {}, id: 0 });
/* [which group, how it feels: 1 good, -1 bad, 0 neither]. The words for them are in data/callings.js */
export const KIND = { friend: ["friends", 1], love: ["love", 1], wed: ["love", 1], ex: ["love", 0], crush: ["love", 1], grudge: ["odds", -1], rival: ["odds", -1], debt: ["owed", 0], saved: ["owed", 1], squad: ["squad", 0], teacher: ["squad", 0], family: ["family", 1], lost: ["lost", 0] };
const both = (k) => ["friend", "love", "wed", "ex", "rival", "squad", "family"].includes(k);
export const first = (n) => firstName(n || "");
/* what a story is about, as one would ask it. n: who is asked. Somebody who is asked about himself hears "his hands", and everybody else "Isamu's hands" */
export const askOf = (s, n) => { if (n && s.ask === s.who.T && n === s.who.T) return s.who.V; /* somebody who is asked about somebody else, and not about himself */ const v = first(s.who.V), own = /s$/.test(v) ? v + "'" : v + "'s"; return n && s.who.V === n ? s.ask : s.ask.replace(/\b(his|her)\b/, own).replace(/\b(he|she)\b/, v); };
/* a question in the middle of a sentence: "about the scar on his back", but "why nobody visits his family" */
export const aboutIt = (ask) => (/^(why|where|how) /.test(ask) ? ask : "about " + ask);
export const webPerson = (c, n) => ((c.web || {}).p || {})[n] || null;
/* Where somebody is who does not live at home. For classmates and the people of a clan "at" is a number, which says how far they have come with what they want, so a place has a field of its own: loc.
   Somebody who is held by another village has caught: { v: village, y: year } as well (systems/caught.js) */
export const locOf = (p) => (p && (p.loc || (typeof p.at === "string" ? p.at : ""))) || "";
export const nextId = (c) => (web(c).id = (web(c).id || 0) + 1);

/* a tie of a kind between two people exists once. A later reason replaces an older one only if it is asked for */
export function tieOf(c, a, b, k) { return ((c.web || {}).t || []).find((t) => t.k === k && !t.end && ((t.a === a && t.b === b) || (both(k) && t.a === b && t.b === a))) || null; }
export function tie(c, a, b, k, why, o) { if (!a || !b || a === b) return null; const was = tieOf(c, a, b, k); if (was) { if (o && o.renew) { was.why = why; was.y = o.y || c.year; } return was; } const t = { id: nextId(c), a, b, k, y: (o && o.y) || c.year, why, h: (o && o.h) || 0 }; web(c).t.push(t); return t; }
export const untie = (c, t, why) => { if (t) t.end = { y: c.year, why }; return t; };
/* every tie of one person, seen from their side */
export function linksOf(c, n, over) { return ((c.web || {}).t || []).filter((t) => (t.a === n || t.b === n) && (over || !t.end)).map((t) => ({ t, o: t.a === n ? t.b : t.a, k: t.k, side: t.a === n || both(t.k) ? 0 : 1, y: t.y, why: t.why, h: t.h, end: t.end || null })); }
export const storiesOf = (c, n) => ((c.web || {}).s || []).filter((s) => Object.values(s.who).includes(n));

/* what you know */
export const knows = (c, key) => ((c.web || {}).k || {})[key] || null;
export function learn(c, key, by) { const K = web(c).k; if (K[key]) return false; K[key] = { y: c.year, by: by || "" }; return true; }
export const partKey = (s, i) => "s" + s.id + ":" + i;
export const knowsPart = (c, s, i) => s.parts[i].h === 0 || !!knows(c, partKey(s, i));
/* the parts are told in their order. The next one that you do not know, or -1 */
export const nextPart = (c, s) => { const i = s.parts.findIndex((p, q) => !knowsPart(c, s, q)); return i; };

/* how close you are to somebody, from 0 to 4. A small child is told less */
export function closeTo(c, x) {
  if (!x) return 0; if (x.me) return 4; const p = x.p || {}, rel = typeof p.rel === "number" ? p.rel : typeof p.bond === "number" ? p.bond : null, a = c.age || 0;
  let n = x.fam && !x.far ? 2 + (rel === null || rel >= 45 ? (a >= 16 ? 1 : 0) : -1) + (rel !== null && rel >= 82 ? 1 : 0) : x.far ? (rel !== null && rel >= 60 ? 2 : 1) : rel === null ? 0 : rel >= 80 ? 3 : rel >= 58 ? 2 : rel >= 36 ? 1 : 0; if (rel !== null && rel >= 94) n += 1;
  return a < 5 ? 0 : a < 9 ? Math.min(n, 1) : a < 13 ? Math.min(n, 2) : Math.min(n, 4);
}

/* how two people suit each other: from about -4 to 4. People who value the same things get on, and two hard heads do not */
export function suits(t1, t2) { const a = TEMPER_LEAN[t1] || {}, b = TEMPER_LEAN[t2] || {}, s = fit(a, b); return Math.round((s * 0.5 + ((a.kind || 0) + (b.kind || 0)) * 0.55 + ((a.trust || 0) + (b.trust || 0)) * 0.35 - (t1 === t2 && ["stubborn", "jealous", "blunt", "reckless", "greedy", "suspicious"].includes(t1) ? 1.6 : 0)) * 10) / 10; }

/* ---------- words ---------- */
const PRO = { he: ["he", "she"], him: ["him", "her"], his: ["his", "her"], He: ["He", "She"], Him: ["Him", "Her"], His: ["His", "Her"], himself: ["himself", "herself"] };
/* R: { V: { n, g, age } }, W: the other words. {V} is a whole name, {v} a first name, {V.he} and so on follow from who it is, {T:sister|brother} chooses by gender */
export function fill(t, R, W) {
  const once = (s) => s.replace(/\{([A-Za-z]+)(?:\.([A-Za-z]+))?(?::([^{}|]*)\|([^{}|]*))?\}/g, (m, k, f, w, h) => {
    const r = k.length === 1 ? R[k.toUpperCase()] : null; if (r) { const she = r.g === "f"; if (w !== undefined) return she ? w : h; if (f) return f === "age" ? String(r.age === undefined ? "" : r.age) : PRO[f] ? PRO[f][she ? 1 : 0] : m; return k === k.toUpperCase() ? r.n : first(r.n); }
    return W && W[k] !== undefined ? W[k] : m; });
  let s = String(t); for (let i = 0; i < 3 && /\{[A-Za-z]/.test(s); i++) s = once(s); return s;
}
