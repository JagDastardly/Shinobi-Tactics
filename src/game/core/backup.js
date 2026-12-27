/* Everything as one file: all six lives, legacy points, what finished goals have opened, clothes, options and hints.
   It reads and writes the store by its keys, so whatever a later version keeps under "shinobiLife." comes along by itself.
     everything()      what goes into the file
     readAll(text)     what is in a file, or null: { lives: [...], keys, at, app }
     replaceAll(b)     the file instead of what is here. Either all of it is written or nothing changes
     addAll(b)         the lives go to free places, and the rest is joined with what is here: nobody loses anything
   The launcher (launcher/) reads the same file, and the file that it keeps for points, clothes and options can be brought in as well. */
import { SAVE_KEY, SLOTS, putInSlot, readSaveText } from "./save.js";
import { PATCHES } from "../data/patches.js";

const PRE = "shinobiLife."; const slotKey = (n) => (n === 1 ? SAVE_KEY : SAVE_KEY + ".s" + n);
const keys = () => { const l = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PRE)) l.push(k); } return l.sort(); };
export function everything() { const out = {}; keys().forEach((k) => { out[k] = localStorage.getItem(k); }); return { game: "shinobi-tactics", kind: "all", v: 1, app: PATCHES[0].v, at: new Date().toISOString(), keys: out }; }
/* what is in a slot, in the few words a list needs */
const brief = (raw, n) => { const s = readSaveText(raw); return s ? { n, name: s.c.name, age: s.c.age, year: s.c.year, alive: s.c.alive !== false, s } : null; };
export function readAll(text) {
  let b; try { b = JSON.parse(text); } catch (e) { return null; }
  /* the launcher's own file "Points, clothes and options.json" is only the keys, without anything around them */
  if (b && !b.game && !b.c && typeof b === "object" && !Array.isArray(b) && Object.keys(b).length && Object.keys(b).every((k) => k.startsWith(PRE) && typeof b[k] === "string")) b = { game: "shinobi-tactics", kind: "all", keys: b };
  if (!b || b.game !== "shinobi-tactics" || b.kind !== "all" || !b.keys || typeof b.keys !== "object") return null;
  const good = {}; Object.keys(b.keys).forEach((k) => { if (k.startsWith(PRE) && typeof b.keys[k] === "string") good[k] = b.keys[k]; }); if (!Object.keys(good).length) return null;
  return { keys: good, at: b.at || "", app: String(b.app || ""), lives: SLOTS.map((n) => (good[slotKey(n)] ? brief(good[slotKey(n)], n) : null)).filter(Boolean) };
}
export function replaceAll(b) {
  const was = everything().keys; const wipe = () => keys().forEach((k) => localStorage.removeItem(k)), fill = (o) => Object.entries(o).forEach(([k, v]) => localStorage.setItem(k, v));
  try { wipe(); fill(b.keys); return true; } catch (e) { try { wipe(); fill(was); } catch (e2) { /* it was all in there a moment ago, so it fits */ } return false; }
}
const read = (v) => { try { return JSON.parse(v) || null; } catch (e) { return null; } }, union = (a, b) => [...new Set([].concat(a || [], b || []).map((x) => (typeof x === "string" ? x : JSON.stringify(x))))].map((x) => { const q = x[0] === "{" ? read(x) : null; return q || x; });
/* two ledgers of the same family would count twice, so only lives the other one has not seen are added */
const JOIN = {
  "shinobiLife.legacy.v1": (a, b) => { const fresh = (b.seen || []).filter((x) => !(a.seen || []).includes(x)); if (!fresh.length) return a; const both = (b.seen || []).length !== fresh.length; return { n: both ? Math.max(a.n || 0, b.n || 0) : (a.n || 0) + (b.n || 0), all: both ? Math.max(a.all || 0, b.all || 0) : (a.all || 0) + (b.all || 0), seen: union(a.seen, b.seen) }; },
  "shinobiLife.makers.v1": (a, b) => Object.fromEntries(["clans", "villages", "worlds"].map((k) => { const l = Array.isArray(a[k]) ? a[k] : []; return [k, l.concat((Array.isArray(b[k]) ? b[k] : []).filter((x) => x && !l.some((y) => y && y.id === x.id)))]; })),
  "shinobiLife.openings.v1": (a, b) => ({ ...b, ...a }), "shinobiLife.wardrobe.v1": (a, b) => ({ ...b, ...a, got: union(a.got, b.got), fits: union(a.fits, b.fits) }),
};
export function addAll(b) {
  const free = SLOTS.filter((n) => !localStorage.getItem(slotKey(n))), here = SLOTS.map((n) => localStorage.getItem(slotKey(n))).filter(Boolean).map((r) => readSaveText(r)).filter(Boolean); const same = (x) => here.some((h) => h.c.name === x.name && h.c.birthYear === x.s.c.birthYear && h.c.year >= x.year); const want = b.lives.filter((x) => !same(x)); let put = 0;
  want.forEach((x) => { if (put < free.length && putInSlot(free[put], x.s)) put += 1; });
  Object.entries(JOIN).forEach(([k, f]) => { if (!b.keys[k]) return; const mine = localStorage.getItem(k), a = mine && read(mine), o = read(b.keys[k]); if (!o) return; try { localStorage.setItem(k, a ? JSON.stringify(f(a, o)) : b.keys[k]); } catch (e) { /* the lives matter more than the hats */ } });
  return { put, had: b.lives.length - want.length, left: want.length - put };
}
export const allFileName = (d) => { const t = d || new Date(), p = (n) => String(n).padStart(2, "0"); return "Shinobi-Tactics-everything-" + t.getFullYear() + "-" + p(t.getMonth() + 1) + "-" + p(t.getDate()) + ".json"; };
export function downloadAll() { const url = URL.createObjectURL(new Blob([JSON.stringify(everything())], { type: "application/json" })), a = document.createElement("a"); a.href = url; a.download = allFileName(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); }
/* set by the launcher: { folder, trial }. In a browser there is none */
export const launcher = () => (typeof window !== "undefined" && window.SHINOBI_LAUNCHER) || null;
