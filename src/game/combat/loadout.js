/* The techniques you walk in with. How many is core/slots.js: it grows with rank, and some people hold more.
   c.load is what the player chose; empty places are filled with the best of what is left, so a new technique is
   never hidden by an old choice. c.sig is the one technique that is yours: { j, t, n }. */
import { ask } from "../systems/registry.js";
import { MOVES } from "../data/jutsu.js";
import { WHO_DOES } from "../data/deeds.js";
import { rolesOf } from "../data/skillRoles.js";
import { TWISTS } from "../data/passives.js";
import { canSign, techSlots } from "../core/slots.js";
import { habitsOf } from "./passives.js";
import { NEVER_IN_FIGHT, ULT_RULES } from "../battle/forms.js";
import { fit } from "../core/know.js";
import { leveled } from "../core/practice.js";
import { gateFor, gateNo } from "../data/gates.js";
import { CLOAK_ARTS } from "../data/beastBond.js";

/* a Gate is opened and not brought along, and its techniques come with it (systems/gates.js): neither of them takes a place */
const withGate = (c, n) => gateNo(n) > 0 || (gateFor(n) > 0 && (gateFor(n) >= 7 || (c.gates || 0) >= gateFor(n)));
export const fightable = (c) => [...new Set(c.jutsu || [])].filter((n) => MOVES[n] && !NEVER_IN_FIGHT.includes(n) && fit(c, n) > 0 && !withGate(c, n) && !(c.beast && CLOAK_ARTS.includes(n)));
const group = (m) => (["tai", "ken", "wep"].includes(m.kind) ? "tai" : m.kind);

export function bestLoad(c, start) {
  const max = techSlots(c), known = fightable(c); const out = (start || []).filter((n) => known.includes(n)).slice(0, max);
  const s = c.stats || {}; const worth = (n) => { const m = MOVES[n], g = group(m); const st = { tai: s.tai, nin: s.nin, gen: s.gen, heal: s.con, buff: 60 }[g] || 40;
    let w = (m.pow >= 900 ? 120 : m.pow || 42) * (0.5 + st / 120) - (m.cost || 0) * 0.6;
    if (g === "gen") w = w * 1.2 + 22; if (m.op) w = m.quiet ? 34 : 26; /* a step that does something of its own is brought along when somebody chooses it */ const other = WHO_DOES[n] === "guise"; /* it fools them for some turns, which no other trick does */ if (g === "buff" && m.eff === "evade") w += other ? 14 : 24; if (g === "buff" && m.eff === "acc") w += 6;
    if ((c.natures || []).includes(m.nature)) w *= 1.15;
    const have = out.filter((x) => group(MOVES[x]) === g).length; w *= [1.9, 1.15, 0.9, 0.7, 0.5, 0.4][have] || 0.3;
    if (g === "buff" && !other && out.some((x) => MOVES[x].kind === "buff" && WHO_DOES[x] !== "guise" && (MOVES[x].eff || "atk") === (m.eff || "atk"))) w *= 0.3;
    const seen = new Set(out.flatMap((x) => rolesOf(MOVES[x]))); w *= 1 + rolesOf(m).filter((r) => !seen.has(r)).length * 0.12;
    return w; };
  while (out.length < max) { const left = known.filter((n) => !out.includes(n)); if (!left.length) break; out.push(left.sort((a, b) => worth(b) - worth(a))[0]); }
  return out;
}
export const loadOf = (c) => bestLoad(c, c.load || []);

/* a technique can be made yours if it is not a legendary one and does harm */
export const signable = (n) => { const m = MOVES[n]; return !!m && !!m.pow && !["buff", "heal"].includes(m.kind) && (m.tier || 0) < 6 && !ULT_RULES[n] && m.pow < 140; };
export const sigOf = (c) => (c.sig && canSign(c) && TWISTS[c.sig.t] && signable(c.sig.j) && (c.jutsu || []).includes(c.sig.j) ? c.sig : null);
/* a technique as this person does it */
export function yours(c, n) {
  const m = { ...MOVES[n] }, s = sigOf(c), f = fit(c, n); if (f < 1) { m.weak = f; if (m.pow) m.pow = Math.round(m.pow * f); }
  Object.assign(m, leveled(c, m)); if (gateFor(n) && withGate(c, n)) m.gate = gateFor(n);
  if (m.kind === "nin" && habitsOf(c).includes("nin_short")) m.cost = Math.round((m.cost || 0) * 0.9);
  if (s && s.j === n) { const t = TWISTS[s.t]; m.base = n; m.roles = rolesOf(m).concat(t.role && !rolesOf(m).includes(t.role) ? [t.role] : []); if (t.f) t.f(m); m.name = s.n || n; m.mine = true; }
  return m;
}
export const movesOf = (c) => loadOf(c).map((n) => { const m = yours(c, n); return ask("thrift", c, m) || m; });
