/* The decisions that say something about somebody, written down when they are made: c.turns [{ th, w, say, a, y }]. Which ones, and what
   they say, is in data/ways.js. The end of a life is told from them (systems/ending.js) */
import { THEMES, TURNS } from "../data/ways.js";
import { provide } from "./registry.js";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n || ""), REL = (c, s) => { const e = (c.elders || []).find((q) => q.n === s.n); return e ? (e.rel === "uncle" ? (e.g === "f" ? "aunt" : "uncle") : e.rel) : "parent"; };
export function chose(c, key, i, s) {
  const x = (TURNS[key] || [])[i]; if (!x || !THEMES[x.th]) return; const say = x.say.replace(/\{(\w+)\}/g, (m, k) => (k === "rel" ? REL(c, s || {}) : k === "n" || k === "clan" ? (s || {})[k] || "clan" : F((s || {})[k]) || "somebody"));
  c.turns = (c.turns || []).filter((q) => !(q.say === say && c.year - q.y < 8)).concat([{ th: x.th, w: x.w, say, a: c.age, y: c.year }]);
  if (c.turns.length > 70) c.turns.splice(c.turns.reduce((lo, q, j) => (q.w < c.turns[lo].w ? j : lo), 0), 1);
}
provide("chose", chose);
