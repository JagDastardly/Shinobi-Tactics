/* Where a new system plugs into the game.
   A system is a file in this folder that calls onYear(...) and scenes(...). ageUp runs every
   yearly function once a year; one that throws is skipped and the year still turns.
   Add the file to systems/index.js and it is part of the game. */
export const YEARLY = [];
export function onYear(name, fn) { YEARLY.push({ name, fn }); }

export function runYearly(c, L) {
  YEARLY.forEach(({ name, fn }) => { try { fn(c, L); } catch (err) { console.error("yearly system failed: " + name, err); } });
}

/* what passes to whoever plays on after you: (old life, new life) */
export const HEIRS = [];
export function onHeir(name, fn) { HEIRS.push({ name, fn }); }
export function runHeirs(old, nc) {
  HEIRS.forEach(({ name, fn }) => { try { fn(old, nc); } catch (err) { console.error("inheritance failed: " + name, err); } });
}

/* what the world and the core may ask of a system without importing it, which would tie the load order in a knot.
   A system says provide("name", fn); anybody may ask("name", ...) and gets undefined if nobody has */
const ANSWERS = {};
export const provide = (name, fn) => { ANSWERS[name] = fn; };
export const knows = (name) => !!ANSWERS[name];
export const ask = (name, ...a) => (ANSWERS[name] ? ANSWERS[name](...a) : undefined);

/* extra attack, defence or battle HP from things that are not gear: (c, stat) => number */
export const GEAR_BONUS = [];
export const gearBonus = (c, stat) => GEAR_BONUS.reduce((a, fn) => a + (fn(c, stat) || 0), 0);
