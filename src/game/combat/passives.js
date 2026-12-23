/* What habits do in a fight, and which ones are on. The list itself is data/passives.js.
   The player's own choices come first (c.habits); empty places are filled with the best of what is earned. */
import { PAS, PASSIVES } from "../data/passives.js";
import { habitSlots } from "../core/slots.js";
import { edge } from "../data/natures.js";

const ok = (p, c) => { try { return !!p.need[1](c); } catch (e) { return false; } };
export const earned = (c) => PASSIVES.filter((p) => ok(p, c));
export function habitsOf(c) {
  const n = habitSlots(c); if (!n) return []; const have = earned(c).map((p) => p.id); const out = (c.habits || []).filter((id) => have.includes(id)).slice(0, n);
  /* your own speciality first, then whatever does most for the way you fight */
  const s = c.stats || {}, body = (s.tai || 0) + (s.str || 0) >= (s.nin || 0) + (s.cha || 0); const LIKE = { opening: 8, patience: 7, second: body ? 2 : 6, wheel: body ? 2 : 5, hands: body ? 6 : 1, feet: 5, breath: 4, fresh: 4, old: 5 }; const worth = (id) => (PAS[id].spec ? 20 : 0) + (LIKE[id] || 1);
  if (out.length < n && !c.habitsOff) have.filter((id) => !out.includes(id)).sort((a, b) => worth(b) - worth(a)).slice(0, n - out.length).forEach((id) => out.push(id));
  return out;
}
export const habitFx = (c, stat) => habitsOf(c).reduce((a, id) => a + ((PAS[id].fx || {})[stat] || 0), 0);
/* for the fighter: which are on, and the gear perks they stand in for */
export function habitSet(c) { const on = {}, gp = {}; habitsOf(c).forEach((id) => { on[id] = 1; Object.entries(PAS[id].gp || {}).forEach(([k, v]) => { gp[k] = (gp[k] || 0) + v; }); }); return { on, gp }; }

const PHYS = ["tai", "ken", "wep"];
/* everything a habit changes about the size of one hit */
export function habitMult(b, a, d, m, o) {
  const h = a.pas; if (!h) return 1; let x = 1; const phys = PHYS.includes(m.kind), gen = m.kind === "gen";
  if (h.patience && d.hp < d.max * 0.34) x *= 1.15;
  if (h.opening && d.poise <= 0) x *= 1.18;
  if (h.wheel && m.nature && d.nature && edge(m.nature, d.nature) > 0) x *= 1.08;
  if (h.second && m.nature && a.nature && m.nature !== a.nature) x *= 1.12;
  if (h.nin_over && o && o.woven) x *= 1.15;
  if (h.tai_space && phys && a.range === "close") x *= 1.1;
  if (h.gen_layers && gen && d.fx.held > 0) x *= 1 + 0.06 * d.fx.held;
  if (h.med_where && phys) x *= 1.15;
  if (h.ken_draw && m.cost > 0 && !Object.keys((b && b.used) || {}).length) x *= 1.33;
  if (h.wep_arc && phys && a.range !== "close") x *= 1.12;
  return x;
}
export const habitMiss = (a, m) => (a.pas && a.pas.gen_voice && m === "gen" ? -5 : 0);
