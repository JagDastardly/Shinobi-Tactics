/* Working at a mastery, using one, and what it gives and takes each year. c.mast = { id: { lv, put } }, c.mastOn = id */
import { P, cl } from "../core/helpers.js";
import { TIME_BONUS, spendTime } from "../core/time.js";
import { AT, MASTERIES, WORK } from "../data/masteries.js";
import { onHeir, onYear } from "./registry.js";

export const mastOf = (c, id) => (c.mast || {})[id] || { lv: 0, put: 0 };
/* what stands between you and the next stage, or null */
export function mastBlock(c, id) {
  const M = MASTERIES[id], m = mastOf(c, id); if (m.lv >= 3) return "There is nothing left to learn about it."; if (!M.can(c)) return M.needs + "."; if (c.age < 13) return "Not before thirteen.";
  const low = M.lean.filter((k) => ((c.stats || {})[k] || 0) < AT[m.lv]); return low.length ? { low, at: AT[m.lv] } : null;
}
export const mastActive = (c) => (c.mastOn && mastOf(c, c.mastOn).lv >= 2 ? c.mastOn : null);
export function mastWork(c, L, id) {
  if (mastBlock(c, id)) return false; if (!(c.cheats && c.cheats.infActions) && !spendTime(c, "own")) return false; const M = MASTERIES[id], m = { ...mastOf(c, id) }; m.put += 1; c.yr = c.yr || {}; c.yr.work = (c.yr.work || 0) + 1;
  const k = M.lean[m.put % 2]; c.stats[k] = cl(c.stats[k] + 1);
  if (m.put >= WORK[m.lv]) { m.lv += 1; m.put = 0; P(L, M.say[m.lv - 1], "e"); if (m.lv === 2 && !mastActive(c)) c.mastOn = id; } else P(L, "You worked on " + M.n + ". " + (WORK[m.lv] - m.put === 1 ? "One more session" : WORK[m.lv] - m.put + " more sessions") + " to the next stage.", "g");
  c.mast = { ...(c.mast || {}), [id]: m }; return true;
}
export function mastUse(c, L, id) { if (mastOf(c, id).lv < 2) return; const on = c.mastOn === id; c.mastOn = on ? null : id; P(L, on ? "You stopped living that way. The year will be shorter, and you will feel better." : MASTERIES[id].n + " is how you live now. It counts from the next year.", "n"); }
/* somebody too ill to keep it up does not get the time */
export const mastWell = (c) => (c.health === undefined ? 100 : c.health) >= 30;
TIME_BONUS.push((c) => { const id = mastActive(c); return id && mastWell(c) ? MASTERIES[id].gives[mastOf(c, id).lv - 1] : null; });
onYear("masteries", (c, L) => { const id = mastActive(c); if (!id) return; const t = MASTERIES[id].toll[mastOf(c, id).lv - 1]; if (!mastWell(c)) { P(L, "You were too ill this year to keep up " + MASTERIES[id].n + ".", "b"); return; } c.health = cl(c.health - t, 1); });
onHeir("masteries", (old, nc) => { nc.mast = null; nc.mastOn = null; });
