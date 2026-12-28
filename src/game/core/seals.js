/* Hand seals. The character forms them, as well as somebody like that would; the player may do it for them.
   c.arts: { technique: practice }. Practice comes from using a technique, forming it by hand, and a year of carrying it. */
import { MOVES } from "../data/jutsu.js";

export const STEPS = [["New", "Read off the scroll, and a little weaker for it."], ["Known", "Formed without looking anything up."], ["Practiced", "Quick and clean."], ["Mastered", "Half the seals, and one hand is enough."], ["Second nature", "No seals at all. It cannot be interrupted or copied."]];
const AT = [3, 9, 22, 40];
const NEED = { 3: 36, 4: 50, 5: 64, 6: 78 };
export const SHOWS_ALL = 45; /* Intellect at B: they remember every seal of everything they know */
export const PERFECTS = 2; /* how often in a fight clean seals are worth something extra */

/* how fast they learn, and how good their hands are */
export const pick = (c) => 0.5 + (c.stats.int || 0) / 100;
export const handsOf = (c) => 0.42 * (c.stats.int || 0) + 0.38 * (c.stats.con || 0) + 0.2 * (c.stats.spd || 0);
export const practiceOf = (c, n) => ((c.arts || {})[n] || 0);
export function stepOf(c, n) { const x = practiceOf(c, n); let s = 0; while (s < 4 && x >= AT[s]) s += 1; return s; }
export const nextAt = (c, n) => { const s = stepOf(c, n); return s >= 4 ? null : { at: AT[s], have: practiceOf(c, n), was: s ? AT[s - 1] : 0 }; };
/* how well they do it on their own: 1 is every seal right */
export function quality(c, m) { const n = m.base || m.name, s = stepOf(c, n); if (s >= 4) return 1; return Math.max(0.72, Math.min(1, 0.9 + (handsOf(c) + s * 8 - (NEED[m.tier] || 36)) / 260)); }
/* how many seals it still takes them. The greatest techniques always keep one */
export function sealsLeft(c, name, full) { if (!full) return 0; const s = stepOf(c, name), top = ((MOVES[name] || {}).tier || 0) >= 6; return s >= 4 ? (top ? 1 : 0) : s === 3 ? Math.ceil(full / 2) : full; }
/* how many of them they remember, and so how many are shown */
export function remembers(c, name, n) { if ((c.stats.int || 0) >= SHOWS_ALL) return n; return Math.max(1, Math.min(n, Math.ceil(n * (0.35 + stepOf(c, name) * 0.2 + (c.stats.int || 0) / 160)))); }
/* what is already done by the time the player's hands are needed: a practiced technique takes one or two */
export const filled = (c, name, n) => { const s = stepOf(c, name); return s >= 3 ? Math.max(0, n - 1) : s === 2 ? Math.max(0, n - 2) : 0; };
/* said when a technique has become easier: over a year (systems/seals.js), or in the middle of a fight */
export const stepLine = (n, s) => (s >= 4 ? "You did " + n + " without one seal, and noticed it only afterward." : s === 3 ? "Half the seals of " + n + " turn out not to matter. You can do it with one hand now." : "");
export function practice(c, name, pts) { if (!MOVES[name] || !(MOVES[name].seals > 0)) return null; const was = stepOf(c, name); c.arts = { ...(c.arts || {}), [name]: Math.round((practiceOf(c, name) + pts * pick(c)) * 10) / 10 }; const now = stepOf(c, name); return now > was ? now : null; }

/* what clean seals can be worth, and only one of them at a time */
export const GIFTS = { power: { n: "Harder", d: "It hits about 7% harder than a perfect cast would on its own." }, thrift: { n: "Cheaper", d: "It costs a third less chakra." }, quick: { n: "Quicker", d: "You are harder to hit for two turns." } };
