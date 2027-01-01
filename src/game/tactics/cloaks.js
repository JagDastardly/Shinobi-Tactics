/* Somebody next to you carries a tailed beast (p.host, systems/sealing.js). When they are half beaten it comes out of them, and then the same rules count as for you (combat/cloak.js): it makes them stronger, it costs them health every turn, and afterward they are weak.
     beastByItself(b, u)   at the beginning of a turn of somebody on your side whom you do not move. Once a fight
     carried(p, age)       what the field has to know about them: { host, bond }. Nothing for a small child. A good seal is as much worth here as trust */
import { formAs, don } from "../combat/cloak.js";
import { gateOf } from "../combat/gates.js";
import { say } from "../combat/rules.js";
import { float } from "./battle.js";

export const carried = (p, age) => (p && p.host && !p.host.over && age >= 12 ? { host: p.host.id, bond: p.host.hold >= 70 ? 3 : p.host.hold >= 40 ? 2 : 1 } : {});
export function beastByItself(b, u) {
  if (u.team !== "p" || u.hero || !u.host || u.beastOut || u.form || gateOf(u) || u.weak > 0 || u.hp > u.max * 0.55) return;
  const form = (u.lvl || 0) >= 74 ? "v2" : "v1"; u.beastOut = true; u.form = form; u.formLeft = formAs(form, u.bond).turns; u.hp = Math.min(u.max, u.hp + Math.round(u.max * 0.12)); don(b, u, form, u.host, u.bond);
  float(b, u, form === "v1" ? "VERSION ONE" : "VERSION TWO", "word"); say(b, "The beast inside " + u.name + " comes out. " + u.name + " hits much harder now, and it costs health every turn.", "e");
}
