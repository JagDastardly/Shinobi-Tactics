/* A technique as somebody of this skill does it: its shape, how hard the hit still is, and what it goes through (data/deeds.js).
   lv is for people who have no levels of their own. pow0 keeps how hard it would hit without everything else that it does: a duel (combat/deeds.js) uses that */
import { deedOf } from "../data/deeds.js";
import { rolesOf } from "../data/skillRoles.js";
import { aimOf } from "./shapes.js";
export function fit(m, lv) {
  if (!m || m.fitted) return m; const q = m.lv || !lv ? m : { ...m, at: lv }, D = deedOf(q); if (!D) return m; const r = { ...q, fitted: 1, pow0: m.kind === "buff" ? 0 : m.pow || 0 };
  if (m.kind === "buff" && D.quiet) r.kind = "nin"; if (m.kind === "buff" && !m.eff) r.eff = { decoy: "evade", guardself: "def", wall: "def", sense: "acc" }[D.fam] || m.eff; if (D.free) r.free = true; if (D.quiet) { r.quiet = true; r.pow = 0; } else if (D.mult && r.pow > 0 && r.pow < 900) r.pow = Math.max(1, Math.round(r.pow * D.mult));
  let a = D.aim && r.kind !== "heal" ? { ...D.aim } : null; if ((D.far || D.nosight || D.grow || D.widen || D.long) && r.kind !== "heal") { a = a || { ...aimOf({ ...m, lv: 0 }) }; if (D.far && a.on !== "self") { a.r += D.far; if (a.a === "line") a.s += D.far; } if (D.nosight) a.sight = false; if (D.grow) a.s += D.grow; if (D.widen) { if (a.a === "one" && !a.dash) { a.a = "burst"; a.s = 1; } else if (a.a !== "one") a.s += 1; } if (D.long) a.long = D.long; } if (a) r.aim = a;
  if (D.roles) r.roles = [...new Set(rolesOf(m).concat(D.roles))]; if (D.pierce) r.pierce = true; if (D.sure) r.sure = true; if (D.cheap && r.cost) r.cost = Math.max(1, Math.round(r.cost * D.cheap)); if (D.notoll) r.self = 0; if (D.near) r.near = 1; return r;
}
