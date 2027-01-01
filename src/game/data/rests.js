/* How long a technique rests after it has been used, in turns of whoever has used it. What decides it is what the technique does (data/deeds.js), so a new one needs no line of its own.
     restOf(m)   { cd } or null. battle/forms.js (ULT_RULES) and m.rule come first
   Mist rests until it has thinned out, and two turns longer, so that nobody can stay in it for a whole fight. The shape of somebody else rests in the same way. */
import { deedOf } from "./deeds.js";
import { gateFor } from "./gates.js";

const LOSES = 2, TRICKS = 3, known = {};
export function restOf(m) {
  if (!m || m.op || m.step || m.thrown || m.keeps || m.kind === "heal" && !m.self) return null; const D = deedOf(m); if (!D) return null; const key = (m.base || m.name) + "|" + D.lv + "|" + (m.ups || []).join() + "|" + (m.tier || 0); if (known[key] !== undefined) return known[key];
  let n = 0; if (D.air && D.quiet) n = D.air.n + 2; else if (D.air) n = 2; if (D.dig) n = Math.max(n, 3); if (D.guise) n = Math.max(n, D.guise.n + 2); if (D.grip && D.grip.n && D.grip.lose) n = Math.max(n, LOSES); if (D.dark || D.sleep || D.wrong || D.away) n = Math.max(n, TRICKS); const s = D.self || {}; if (s.hide || s.ward || s.sip || s.copy) n = Math.max(n, 2); if (D.call || D.copies) n = Math.max(n, 2); if (D.fam === "mendself") n = Math.max(n, 2); if ((m.tier || 0) >= 5 && m.pow) n = Math.max(n, 2);
  return (known[key] = n ? { cd: n } : null);
}
/* the same for whoever is not the player: they have nothing else that stops them.
   shutNow: it needs one of the Eight Gates, and that one is not open. Somebody who cannot open any Gate has learned it in another way */
export const shutNow = (u, m) => { const n = gateFor(m.name); return n > 0 && !!(u.gates || (u.traits || []).includes("gates")) && (u.form === "gates" ? u.gate || 1 : 0) < n; };
export const restsNow = (u, m) => ((u.cool || {})[m.name] || 0) > 0 || shutNow(u, m);
export const rest = (u, m, r) => { if (r && r.cd) { if (!u.cool) u.cool = {}; u.cool[m.name] = r.cd + 1 - (m.soon || 0); } };
export const rested = (u) => { if (u.cool) Object.keys(u.cool).forEach((k) => { if (u.cool[k] > 0) u.cool[k] -= 1; }); };
const N = ["", "one turn", "two turns", "three turns", "four turns", "five turns", "six turns", "seven turns", "eight turns", "nine turns"];
export const restWords = (m) => { const r = restOf(m); return r ? ["After you have used it, it needs " + (N[r.cd] || r.cd + " turns") + "."] : []; };
