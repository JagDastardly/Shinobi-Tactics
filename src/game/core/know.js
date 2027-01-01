/* Who can learn a technique, and how well they can do it. The rules themselves are data: WHO in data/techniques.js */
import { BEASTS } from "../data/beasts.js";
import { beastIn, beastTier } from "./beastBlood.js";
import { CLANS } from "../data/villages.js";
import { JUTSU, MOVES, SPECIALTIES } from "../data/jutsu.js";
import { WHO } from "../data/who.js";
import { ready } from "../data/training.js";
import { GATE, gateFor } from "../data/gates.js";

const RANKS = ["Untested", "Blooded", "Warrior", "War Captain", "Clan Head"];
/* the houses somebody belongs to: the one whose name they carry (by birth, or because it has taken them in), and the one their other parent came from */
export const houses = (c) => [c.clan, (c.kin || {}).half].filter((n) => n && n !== "Civilian-born");
/* does this blood run in them? */
export function hasBlood(c, w) {
  if (!w || c.canonId) return true;
  if (w.far && (c.far || {})[w.far]) return true;
  if (w.beast) { const b = beastIn(c); return !!b && b.k === w.beast; }
  if (w.house && houses(c).includes(w.house)) return true;
  if (w.eye && c.eye && (c.eye.t === w.eye || (w.eye === "Sharingan" && c.eye.rinnegan))) return true;
  if (w.kg && (c.kg === w.kg || houses(c).some((h) => (CLANS.find((x) => x.n === h) || {}).kg === w.kg && h === c.clan && c.kg === w.kg))) return true;
  if (w.nature && ((c.natures || []).includes(w.nature) || c.kg === w.nature || c.tota === w.nature || (c.beast && c.beast.nat === w.nature && (c.beast.stage || 0) >= 2))) return true;
  if (w.nature && c.kg && (CLANS.find((x) => x.n === c.clan) || {}).also === w.nature) return true; /* two bloodlines in one house */
  return false;
}
/* what needs one of the Eight Gates cannot be learned without it. Whoever knew it already keeps it, and does it the old way */
export const shutTo = (c, n) => gateFor(n) > 0 && (c.gates || 0) < gateFor(n) && !(c.jutsu || []).includes(n) && !c.canonId;
/* 1 for somebody who does it as it is meant to be done, less for somebody without the blood, 0 for not at all */
export function fit(c, name) { if (shutTo(c, name)) return 0; const w = WHO[name]; if (!w || hasBlood(c, w) || (c.oldArts || []).includes(name)) return 1; return w.only ? 0 : w.soft || 1; }
const whose = (w) => (w.eye ? "the " + w.eye : w.house ? "the " + w.house : w.kg ? w.kg : w.far ? w.far : w.beast ? BEASTS[w.beast].n.toLowerCase() + " blood" : w.nature);
/* said on every label: who it is for, and what it is worth to you */
export function whoLine(c, name) {
  { const n = gateFor(name); if (n && (!c || (c.gates || 0) >= n || n >= 7 || shutTo(c, name))) return "Only with the " + GATE[n].word + " of the Eight Gates open."; }
  const w = WHO[name]; if (!w) return ""; const f = c ? fit(c, name) : null;
  if (w.only) return w.eye ? "Needs " + whose(w) + "." : w.nature ? "Needs " + w.nature + " in the blood." : w.house ? "Only for " + whose(w) + "." : (w.far ? "Only for those who have learned the art: " : "Only for those born with ") + whose(w) + ".";
  return "Made for " + whose(w) + "." + (f !== null && f < 1 ? " Without that it is " + (w.soft <= 0.65 ? "much " : "") + "weaker." : f === 1 ? "" : " Anybody can learn it, and it is weaker without the blood.");
}
/* how far a house opens its scrolls: by your place in it */
export const houseTier = (c) => (c.clanHeadIsYou || c.canonId ? 5 : c.age < 8 ? 0 : 2 + Math.min(3, Math.max(0, RANKS.indexOf(c.clanRole || "Untested"))));
/* every technique somebody could sit down and learn: [name, tier]. What needs one of the Eight Gates comes with that Gate, and nobody can learn it without (systems/gates.js). rank: by the village. A house has its own order */
export function open(c, o = {}) {
  const cap = o.tier || (c.rank >= 4 ? 4 : c.rank >= 3 ? 3 : c.rank >= 2 ? 2 : 1); const out = [], seen = new Set(c.jutsu || []);
  const take = (pool, top) => (JUTSU[pool] || []).forEach(([n, t]) => { const m = MOVES[n]; if (seen.has(n) || t > top || (m && m.tier >= 6) || !fit(c, n) || (o.ready && !ready(c, n))) return; seen.add(n); out.push([n, t]); });
  take("general", cap); (c.natures || []).forEach((n) => take(n, cap));
  if (c.rogue || c.akatsuki) take("rogue", cap); /* nobody teaches these inside a village */
  const sp = c.specialty && SPECIALTIES.find((x) => x.id === c.specialty); if (sp) take(sp.pool, cap);
  /* the easier half of what the other paths teach is open to everybody who has the skills for it */
  if (c.rank >= 2) SPECIALTIES.forEach((x) => { if (x !== sp) take(x.pool, Math.max(2, cap - 1)); });
  /* what runs in the blood goes one step further than what the village teaches, for a jonin who has the house behind them */
  const far = Math.max(cap, c.rank >= 4 || c.rogue ? Math.min(5, houseTier(c)) : 0); if (c.eye) take(c.eye.t, far); if (c.kg && JUTSU[c.kg]) take(c.kg, c.myClan && c.kg === c.myClan.kg.name ? cap : far);
  if ((c.houseArts || []).length) take("the family", c.age < 8 ? 0 : Math.max(cap, 3) + (c.rank >= 4 ? 1 : 0)); /* what somebody before you invented */
  Object.keys(c.far || {}).forEach((n) => take(n, far)); const an = beastIn(c); if (an && BEASTS[an.k].pool) take(BEASTS[an.k].pool, beastTier(an, c.age < 8 ? 0 : cap));
  const also = c.kg && (CLANS.find((x) => x.n === c.clan) || {}).also; if (also) take(also, far);
  if (c.clan && c.clan !== "Civilian-born" && !c.rogue && JUTSU[c.clan] && !c.myClan) take(c.clan, Math.min(houseTier(c), Math.max(2, c.rank >= 4 ? 5 : c.rank >= 3 ? 4 : 2)));
  /* what somebody has shown you, whatever your rank: systems/shown.js. Nobody teaches you these in passing, so not when o.ready */
  if (!o.ready) Object.keys(c.shown || {}).forEach((n) => { const m = MOVES[n]; if (m && !seen.has(n) && fit(c, n)) { seen.add(n); out.push([n, m.tier || 2]); } });
  return out;
}
