/* Where a new system plugs into the game.
   A system is a file in this folder that calls onYear(...) and scenes(...). ageUp runs every
   yearly function once a year; one that throws is skipped and the year still turns.
   Add the file to systems/index.js and it is part of the game. */
export const YEARLY = [];
/* first: it is asked before the others. Two scenes a year are all there is room for, and what comes seldom would otherwise never get one */
export function onYear(name, fn, first) { YEARLY[first ? "unshift" : "push"]({ name, fn }); }

/* whoever is new has a number of their own (core/ids.js, systems/roots.js) */
const numbered = (c) => { try { ask("names", c); } catch (err) { console.error("names", err); } };
export function runYearly(c, L) {
  YEARLY.forEach(({ name, fn }) => { try { fn(c, L); } catch (err) { console.error("yearly system failed: " + name, err); } }); numbered(c);
}

/* what passes to whoever plays on after you: (old life, new life) */
export const HEIRS = [];
export function onHeir(name, fn) { HEIRS.push({ name, fn }); }
export function runHeirs(old, nc) {
  HEIRS.forEach(({ name, fn }) => { try { fn(old, nc); } catch (err) { console.error("inheritance failed: " + name, err); } }); numbered(nc);
}

/* what the world and the core may ask of a system without importing it, which would tie the load order in a knot.
   A system says provide("name", fn); anybody may ask("name", ...) and gets undefined if nobody has */
const ANSWERS = {};
export const provide = (name, fn) => { ANSWERS[name] = fn; };
export const knows = (name) => !!ANSWERS[name];
export const ask = (name, ...a) => (ANSWERS[name] ? ANSWERS[name](...a) : undefined);

/* extra attack, defense or battle HP from things that are not gear: (c, stat) => number */
export const GEAR_BONUS = [];
export const gearBonus = (c, stat) => GEAR_BONUS.reduce((a, fn) => a + (fn(c, stat) || 0), 0);
