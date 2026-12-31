/* Safe Keeping: six lives, kept in the browser's own storage. Nothing is sent anywhere.
   - a slot is one life. Slot 1 uses the key the game has always used, so old saves are slot 1
   - when the year turns, the save from just before it is kept beside the slot as a spare
   - a save that cannot be read is set aside, never deleted, and the spare is used instead
   - a save that cannot be written tells the player (onSaveTrouble) */
import { plain } from "./ids.js";
import "../ui/pieces.jsx"; /* load order: keep this line first */
import { migrate } from "./migrate.js";
import { fromStore } from "./american.js";
import { isPacked, pack, unpack } from "./pack.js";
/* a stored life. The first four Raikage have another spelling since 23: "A the Third" looked like a mistake */
const readLife = (raw) => fromStore(unpack(raw).replace(/\bA the (Second|Third|Fourth)\b/g, "Ay the $1").replace(/"name":"A"/g, '"name":"Ay the First"'));

export const SAVE_KEY = "shinobiLife.save.v1";

export const PREFS_KEY = "shinobiLife.prefs.v1";

const SLOT_KEY = "shinobiLife.slot";

export const SLOTS = [1, 2, 3, 4, 5, 6];

const keyOf = (n) => (n === 1 ? SAVE_KEY : SAVE_KEY + ".s" + n);
const spareOf = (n) => keyOf(n) + ".spare";
const brokenOf = (n) => keyOf(n) + ".broken";

const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const drop = (k) => { try { localStorage.removeItem(k); } catch (e) { /* a blocked store has nothing to remove */ } };

/* ---------- which life is open ---------- */
let slot = (() => { const n = Number(get(SLOT_KEY)); return SLOTS.includes(n) ? n : 1; })();
let lastYear = null;
export function useSlot(n) { slot = SLOTS.includes(n) ? n : 1; lastYear = null; put(SLOT_KEY, String(slot)); }

/* ---------- telling the player ---------- */
let trouble = null;
let tell = null;
export function onSaveTrouble(fn) { tell = fn; if (trouble && fn) fn(trouble); return () => { if (tell === fn) tell = null; }; }
function setTrouble(t) { if ((trouble && trouble.k) === (t && t.k)) return; trouble = t; if (tell) tell(t); }

/* ---------- reading ---------- */
function parse(raw) {
  if (!raw) return null;
  try {
    const s = readLife(raw);
    if (!s || typeof s !== "object" || !s.c || typeof s.c.name !== "string" || !s.c.stats) return null;
    return { ...migrate({ c: s.c, log: Array.isArray(s.log) ? s.log : [] }), at: s.at || 0 };
  } catch (e) { return null; }
}

export function loadSave(n) {
  const at = n || slot;
  const raw = get(keyOf(at));
  const good = parse(raw);
  if (good) { if (at === slot) lastYear = good.c.year; return good; }
  if (!raw) return null;
  put(brokenOf(at), raw);
  const spare = parse(get(spareOf(at)));
  if (at === slot) setTrouble(spare
    ? { k: "spare", t: "Your save could not be read, so the game opened the spare kept from before the last year turned. The damaged one has been set aside." }
    : { k: "broken", t: "The save in this slot could not be read. It has been set aside, not deleted. If you have an exported copy, bring it in from Lives and saves." });
  return spare;
}

/* what each slot holds, for the Lives screen. Reads lightly: a slot that will not open says so. */
export function slotList() {
  return SLOTS.map((n) => {
    const raw = get(keyOf(n));
    if (!raw) return { n, empty: true, active: n === slot };
    try {
      const c = readLife(raw).c;
      return { n, active: n === slot, name: c.name, age: c.age, year: c.year, rank: c.rankName, village: c.village, rogue: !!c.rogue, alive: c.alive !== false, gens: (c.lineage || []).length + 1, kb: Math.round(raw.length / 1024) };
    } catch (e) { return { n, active: n === slot, damaged: true }; }
  });
}

/* the same, with the life itself, for the front page: it draws the people and says when they were last played */
export function livesList() {
  return SLOTS.map((n) => { const raw = get(keyOf(n)); if (!raw) return { n, empty: true }; try { const s = readLife(raw), c = s.c; return { n, c, at: typeof s.at === "number" ? s.at : 0, name: c.name, age: c.age, year: c.year, rank: c.rankName, village: c.village, rogue: !!c.rogue, alive: c.alive !== false, gens: (c.lineage || []).length + 1 }; } catch (e) { return { n, damaged: true }; } });
}
/* whether this tab is in the middle of a life: a reload goes back to it, a new visit starts at the front page */
const IN_KEY = "shinobiLife.in";
export const inLife = () => { try { return sessionStorage.getItem(IN_KEY) === "1"; } catch (e) { return false; } };
export const setInLife = (on) => { try { if (on) sessionStorage.setItem(IN_KEY, "1"); else sessionStorage.removeItem(IN_KEY); } catch (e) { /* it only saves a click */ } };
export const slotNow = () => slot;

/* ---------- writing ---------- */
/* a copy is only replaced by a folded one that has been read back and is the same */
export function foldKey(k) { const raw = get(k); if (!raw || isPacked(raw)) return 0; try { const p = pack(raw); if (p.length >= raw.length || unpack(p) !== raw) return 0; return put(k, p) ? raw.length - p.length : 0; } catch (e) { return 0; } }
export function makeRoom() { return SLOTS.reduce((a, n) => a + foldKey(spareOf(n)) + (n === slot ? 0 : foldKey(keyOf(n))), 0); }
export function writeSave(c, log) {
  const raw = JSON.stringify({ c, log, at: Date.now() });
  const k = keyOf(slot);
  if (lastYear != null && c.year !== lastYear) { const before = get(k); if (before) put(spareOf(slot), before); }
  lastYear = c.year;
  if (put(k, raw)) { if (trouble && trouble.k === "full") setTrouble(null); return true; }
  /* out of room: fold up the lives nobody is playing, then let the spares go, and only then say so */
  makeRoom(); if (put(k, raw)) return true;
  SLOTS.forEach((n) => drop(spareOf(n)));
  if (put(k, raw)) return true;
  setTrouble({ k: "full", t: "This browser is not saving the game: its storage is full or blocked. Export your life now so you do not lose it." });
  return false;
}

export function clearSave(n) {
  const at = n || slot;
  drop(keyOf(at)); drop(spareOf(at));
  if (at === slot) lastYear = null;
}

/* ---------- a life as a file ---------- */
export const saveText = (c, log) => JSON.stringify({ game: "shinobi-life", at: new Date().toISOString(), c, log });

export function saveFileName(c) {
  return (plain(String(c.name || "life")).replace(/[^A-Za-z0-9āēīōūĀĒĪŌŪ]+/g, "-") + "-" + c.year + "AH-age-" + c.age + ".json").replace(/^-+/, "");
}

export function downloadSave(c, log) {
  const url = URL.createObjectURL(new Blob([saveText(c, log)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url; a.download = saveFileName(c); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* reads an exported life; null if the file is not one */
export const readSaveText = (txt) => parse(txt);

export function putInSlot(n, save) {
  const raw = JSON.stringify(save); if (!put(keyOf(n), raw)) { makeRoom(); if (!put(keyOf(n), raw)) return false; }
  drop(spareOf(n));
  return true;
}

export const spareText = () => get(spareOf(slot));
export function restoreSpare() { const s = get(spareOf(slot)); if (!parse(s)) return false; return put(keyOf(slot), s); }
export const rawSave = () => get(keyOf(slot));

/* ---------- preferences ---------- */
export function loadPrefs() {
  try { const raw = localStorage.getItem(PREFS_KEY); return raw ? fromStore(raw) : null; } catch (e) { return null; }
}

export function writePrefs(p) { put(PREFS_KEY, JSON.stringify(p)); }

/* read once, at module load — every component instance in this tab starts from the same save */
export const INITIAL_SAVE = loadSave();

export const INITIAL_PREFS = loadPrefs() || {};
