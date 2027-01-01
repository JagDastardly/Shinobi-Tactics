/* Scenes: a moment with somebody, a choice, and what came of it.
   Define one with scenes({ key: { ... } }):
     head  small line above the title           t     title        (c, s, p) or text
     d     what is happening   (c, s, p)        a     [{ t, s, can, e }] the choices
     ok    (c, s) whether it can be shown at all. Left out, it always can
     shot  (c, s) => the last picture of a film (ui/shots.js) instead of the small picture above the text
     faces (c, s) => [names] of the people whose faces stand beside the title, when it is not s.name
     who   false if nobody in particular; otherwise s.name must still be alive
     urgent  true for a warning, and for news that cannot wait. It comes even when the year is full, and something ordinary makes room for it
     kage  false for what does not happen to whoever leads the village: orders, a second job, a night on the wall
     once  true for what happens a single time in the history of a place. It comes even when the year is full, and something ordinary waits for it
   s is what the scene was queued with, p is the person it is about (or null).
   e(c, L, s, p) changes the life and says so with P(L, ...). */
import { clanPerson } from "../core/clanfolk.js";
import { TEMPER_LEAN } from "../core/lean.js";
import { moved } from "../core/mind.js";
import { cl, roll } from "../core/helpers.js";
import { ask, provide } from "./registry.js";
import { free, own } from "../core/leads.js";
import { isWoman } from "../data/looks.js";

export const SCENES = {};
export function scenes(defs) { Object.assign(SCENES, defs); }
/* scenes that are not written down one by one: (key) => a scene, or null */
const SOURCES = []; export const sceneSource = (f) => SOURCES.push(f);
export const sceneOf = (k) => { if (SCENES[k]) return SCENES[k]; for (const f of SOURCES) { const d = f(k); if (d) return d; } return null; };

export const val = (x, ...a) => (typeof x === "function" ? x(...a) : x);
/* {he} {him} {his} {himself} {He} {His} in a title, a choice or a note follow from the person the scene is about */
const PRO = { he: ["he", "she", "they"], him: ["him", "her", "them"], his: ["his", "her", "their"], himself: ["himself", "herself", "themselves"] };
export const say = (x, c, s, p) => { const t = own(c, val(x, c, s, p)); return typeof t === "string" && t.includes("{") ? t.replace(/\{(he|him|his|himself|He|Him|His)\}/g, (m, k) => { const g = p && (p.gender || p.g || (p.name ? (isWoman(p.name) ? "f" : "m") : null)), w = PRO[k.toLowerCase()][g === "f" ? 1 : g === "m" ? 0 : 2]; return k[0] === "H" ? w[0].toUpperCase() + w.slice(1) : w; }) : t; };

/* somebody who is there as well, and may do something: f(c, s, p) => { d: one more sentence, a: one more answer, front: what stands in the picture, nopet: 1 }, or null.
   The answer always comes last, so the others keep their places. as: it counts as another answer as well, without what is said about that one */
const JOINS = []; export const joins = (f) => JOINS.push(f);
export const joined = (c, s, p) => JOINS.map((f) => f(c, s, p)).filter(Boolean);
export function answersOf(c, s, p) {
  const d = sceneOf(s.k), list = val(d.a, c, s, p) || []; return list.concat(joined(c, s, p).map((x) => x.a).filter(Boolean).map((o) => (o.as === undefined || !list[o.as] ? o : { ...o, e: (c2, L, s2, p2) => { list[o.as].e(c2, [], s2, p2); o.e(c2, L, s2, p2); } })));
}

/* everybody the player is close enough to have a scene with, by name */
export function personOf(c, name) {
  if (!name) return null;
  const all = [].concat(c.team || [], c.rival || [], c.spouse || [], c.sibling || [], c.sensei || [], c.kids || [], (c.child && c.child.friend) || [], c.gone || [], c.students || [], c.formerStudents || [], (c.peers || {}).p || [], c.foes || [], c.crush || [], (c.parents || {}).m || [], (c.parents || {}).f || [], c.sibs || [], (c.folk || {}).list || [], (c.folk || {}).past || [], Object.values((c.web || {}).p || {}), clanPerson(c, name) || [], c.strays || []);
  return all.find((p) => p && p.name === name) || null;
}
/* how somebody around you feels about you, from 0 to 100, or null for a stranger. Asked by the world, which may not import this */
provide("relTo", (c, n) => { const p = personOf(c, n); return p && typeof p.rel === "number" ? p.rel : p && typeof p.bond === "number" ? p.bond : null; });
const living = (p) => !!p && p.alive !== false && !p.dead;

/* two a year at most: a life is not an inbox */
/* nobody gives orders to the Kage, or to somebody who has been one */
const fits = (c, d) => !!d && !(d.kage === false && free(c));
/* a storyteller can put a scene on a list instead, and decide at the end of the year (systems/storyteller.js) */
let gate = null; export const holdGate = (f) => { gate = f; };
export function queueScene(c, k, data) {
  if (!fits(c, sceneOf(k))) return false;
  c.scenes = c.scenes || [];
  if (c.scenes.some((s) => s.k === k && s.name === (data || {}).name)) return false;
  if (gate && gate(c, { k, y: c.year, ...(data || {}) }, sceneOf(k))) return true;
  const first = (d) => !!d && !!(d.once || d.urgent); if (c.scenes.length >= 2) { const i = first(sceneOf(k)) ? c.scenes.findIndex((s) => !first(sceneOf(s.k))) : -1; if (i < 0) return false; c.scenes.splice(i, 1); }
  c.scenes.push({ k, y: c.year, ...(data || {}) });
  return true;
}

const ok = (c, s) => { const d = sceneOf(s.k); return fits(c, d) && (!d.ok || d.ok(c, s)) && (d.who === false || living(personOf(c, s.name))); };

/* the scene to show now, skipping any whose person is gone */
export function currentScene(c) { return (c.scenes || []).find((s) => ok(c, s)) || null; }

/* a choice that only somebody of a certain temperament has makes you a little more like that. lean: { kind: 1 } on a choice says the same thing directly */
export function lived(c, o, about, chose) { const m = o.lean || (o.temper ? TEMPER_LEAN[o.temper] : null); if (!m) return; Object.entries(m).forEach(([k, n]) => moved(c, k, n * (o.lean ? 0.6 : 0.3), String(about || "A decision").replace(/[.]$/, "") + ": “" + String(chose).replace(/[.“”]/g, "") + "”")); }
export function answerScene(c, L, s, i) {
  const d = sceneOf(s.k);
  const at = c.scenes.findIndex((x) => x.k === s.k && x.name === s.name && x.y === s.y);
  const mine = at >= 0 ? c.scenes.splice(at, 1)[0] : s;
  c.scenes = c.scenes.filter((x) => ok(c, x));
  const p = personOf(c, mine.name);
  const list = answersOf(c, mine, p);
  const about = say(d.t, c, mine, p), chose = say(list[i].t, c, mine, p), from = L.length;
  let after = null; ask("chose", c, s.k, i, mine); ask("heard", c, mine); lived(c, list[i], about, chose); { const from = (L || []).length, /* whom it is about, also when the scene does not say it by name */ P = p || (d.faces ? personOf(c, (val(d.faces, c, mine, p) || [])[0]) : null), how = (q) => (q ? (q.rel !== undefined ? q.rel : q.bond || 0) : 0), r0 = how(P), on = !p || p.alive !== false; list[i].e(c, L, mine, p); ask("grief", c); const k0 = ((L || [])[from] || {}).k; after = { s: { ...mine, k: mine.end ? mine.k + ":" + mine.end : mine.k }, good: k0 === "g" || k0 === "e", bad: k0 === "b", d: Math.round(how(P) - r0), of: P ? P.name : undefined, dead: !!p && on && p.alive === false }; /* an answer can say how everybody looks when it is over: felt: "me ashamed,dear sad", or { g, b, n } for how it went. "me away": you have not gone there */ const ft = list[i].felt; if (ft && !after.s.felt) after.s.felt = typeof ft === "string" ? ft : ft[after.good ? "g" : after.bad ? "b" : "n"]; /* what you have decided yourself always stands under Recently, however small it was */ if (L && L[from]) L[from].me = 1; }
  /* the log is read long after the window has closed: say what it was about, and what you did */
  L.slice(from, from + 1).forEach((x) => { x.of = about; x.did = chose; });
  c.sceneOut = { ...(d.wide ? { wide: 1 } : {}), of: mine.name || mine.d || undefined, t: about, did: chose, lines: L.map((x) => { x.seen = 1; return { txt: x.txt, k: x.k }; }), /* a scene can say in one line what it has changed: s.got */ ...(mine.got ? { got: mine.got } : {}), pic: after, later: ask("later", c, mine, p, after) || null };
}

/* odds shown to the player are the odds rolled */
export const odds = (c, stat, dc, extra) => Math.round(cl(50 + ((c.stats[stat] || 0) - dc) * 1.6 + (extra || 0), 8, 95));
export const tryOdds = (o) => roll(o);
export const oddsWord = (o) => (o >= 80 ? "very likely" : o >= 60 ? "likely" : o >= 40 ? "could go either way" : o >= 22 ? "unlikely" : "very unlikely") + " · " + o + "%";
