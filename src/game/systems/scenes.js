/* Scenes: a moment with somebody, a choice, and what came of it.
   Define one with scenes({ key: { ... } }):
     head  small line above the title           t     title        (c, s, p) or text
     d     what is happening   (c, s, p)        a     [{ t, s, can, e }] the choices
     ok    (c, s) whether it can be shown at all. Left out, it always can
     who   false if nobody in particular; otherwise s.name must still be alive
   s is what the scene was queued with, p is the person it is about (or null).
   e(c, L, s, p) changes the life and says so with P(L, ...). */
import { cl, roll } from "../core/helpers.js";
import { ask } from "./registry.js";

export const SCENES = {};
export function scenes(defs) { Object.assign(SCENES, defs); }
/* scenes that are not written down one by one: (key) => a scene, or null */
const SOURCES = []; export const sceneSource = (f) => SOURCES.push(f);
export const sceneOf = (k) => { if (SCENES[k]) return SCENES[k]; for (const f of SOURCES) { const d = f(k); if (d) return d; } return null; };

export const val = (x, ...a) => (typeof x === "function" ? x(...a) : x);

/* everybody the player is close enough to have a scene with, by name */
export function personOf(c, name) {
  if (!name) return null;
  const all = [].concat(c.team || [], c.rival || [], c.spouse || [], c.sibling || [], c.sensei || [], c.kids || [], (c.child && c.child.friend) || [], c.gone || [], c.formerStudents || []);
  return all.find((p) => p && p.name === name) || null;
}
const living = (p) => !!p && p.alive !== false && !p.dead;

/* two a year at most: a life is not an inbox */
export function queueScene(c, k, data) {
  if (!sceneOf(k)) return false;
  c.scenes = c.scenes || [];
  if (c.scenes.length >= 2 || c.scenes.some((s) => s.k === k && s.name === (data || {}).name)) return false;
  c.scenes.push({ k, y: c.year, ...(data || {}) });
  return true;
}

const ok = (c, s) => { const d = sceneOf(s.k); return !!d && (!d.ok || d.ok(c, s)) && (d.who === false || living(personOf(c, s.name))); };

/* the scene to show now, skipping any whose person is gone */
export function currentScene(c) { return (c.scenes || []).find((s) => ok(c, s)) || null; }

export function answerScene(c, L, s, i) {
  const d = sceneOf(s.k);
  const at = c.scenes.findIndex((x) => x.k === s.k && x.name === s.name && x.y === s.y);
  const mine = at >= 0 ? c.scenes.splice(at, 1)[0] : s;
  c.scenes = c.scenes.filter((x) => ok(c, x));
  const p = personOf(c, mine.name);
  const list = val(d.a, c, mine, p);
  const about = val(d.t, c, mine, p), chose = val(list[i].t, c, mine, p), from = L.length;
  ask("chose", c, s.k, i, mine); list[i].e(c, L, mine, p);
  /* the log is read long after the window has closed: say what it was about, and what you did */
  L.slice(from, from + 1).forEach((x) => { x.of = about; x.did = chose; });
  c.sceneOut = { t: about, did: chose, lines: L.map((x) => ({ txt: x.txt, k: x.k })) };
}

/* odds shown to the player are the odds rolled */
export const odds = (c, stat, dc, extra) => Math.round(cl(50 + ((c.stats[stat] || 0) - dc) * 1.6 + (extra || 0), 8, 95));
export const tryOdds = (o) => roll(o);
export const oddsWord = (o) => (o >= 80 ? "very likely" : o >= 60 ? "likely" : o >= 40 ? "could go either way" : o >= 22 ? "unlikely" : "very unlikely") + " · " + o + "%";
