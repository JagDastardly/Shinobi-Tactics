/* What a technique does in a duel, one against one and without a field: the same things (data/deeds.js), as far as two people can do them to each other.
   A duel has no tiles, so mist is over everything, and somebody who is held cannot dodge */
import { deedOf } from "../data/deeds.js";
import { say, setGround } from "./rules.js";
import { clearEyes, seesMist, seesThrough } from "./clearEyes.js";
import { likeness } from "./likeness.js";

/* the hit as strong as it would be without everything else, because half of the rest needs a field */
export function duelled(m) { if (!m || !m.fitted) return m; const D = deedOf(m); return D && D.air && D.quiet ? { ...m, pow: Math.round((m.pow0 || 40) * 0.35), quiet: false } : D && D.dig ? { ...m, pow: Math.round((m.pow0 || 30) * 0.7), quiet: false } : { ...m, quiet: false, pow: m.pow > 0 ? Math.round((m.pow + (m.pow0 || m.pow)) / 2) : m.pow0 || 0 }; }
const up = (d, k, n) => { d.fx[k] = Math.max(d.fx[k] || 0, n); };
/* somebody in the shape of the one they fight. The first attack out of it is not expected, and ends it. A hard hit ends it as well */
export const shaped = (a) => !!(a.guise && a.fx.guise > 0);
export const unready = (a, m) => (shaped(a) && m.pow > 0 ? { ...m, pow: Math.round(m.pow * (a.guise.stab || 1.2)), sure: m.sure || a.guise.stab > 0 } : m);
export function shapeEnds(b, a, d, m, r) {
  const end = (q, t) => { q.guise = null; q.fx.guise = 0; say(b, t, q.side === "p" ? "b" : "g"); };
  if (shaped(a) && m.pow > 0) end(a, a.side === "p" ? d.name + " knows now that it is you." : "You know now that it is " + a.name + "."); if (shaped(d) && !d.guise.firm && r && !r.miss && r.dealt > d.max * 0.12) end(d, "The hit breaks the shape.");
}
export function duelAfter(b, a, d, m, miss) {
  const D = m && m.fitted ? deedOf(m) : null; if (!D) return; const s = D.self || {}, you = a.side === "p", who = you ? d.name : "you", S = (t) => say(b, t, you ? "g" : "b");
  /* there is nobody else to fool, but nobody likes to strike at their own face */
  if (D.guise) { if (clearEyes(d)) { S(you ? d.name + " sees that it is you." : "Your eyes see that it is " + a.name + "."); return; } a.guise = { as: d.key || d.name, who: d.name, src: likeness(d), lv: D.lv, knows: [], now: {}, mix: {}, stab: D.guise.stab || 0, firm: !!D.guise.firm }; a.fx.guise = D.guise.n + 1; a.fx.evade = 1; a.evadeUses = (a.evadeUses || 0) + 1; /* the same trick works less often every time */ up(d, "blind", D.lv >= 4 ? 2 : 1); S(you ? "You look exactly like " + d.name + ", who does not know where to strike." : a.name + " looks exactly like you, and you do not know where to strike."); return; }
  if (D.air && ["mist", "ash", "steam", "snow"].includes(D.air.k)) { if (D.air.k === "mist") setGround(b, "mist"); if (seesMist(d, D.air.th || 1)) S(you ? d.name + " sees you all the same." : "Your eyes see " + a.name + " all the same."); else { up(d, "blind", Math.min(3, D.air.th + 1)); a.fx.evade = 1; S(you ? "They cannot see you." : "You cannot see " + a.name + "."); } }
  if (s.evade || s.hide || s.copy || D.dig) a.fx.evade = 1; if (s.ward) a.shield = (a.shield || 0) + Math.round(a.max * 0.1); if (s.shield) a.shield = (a.shield || 0) + Math.round((a.max * s.shield) / 100); if (s.ck) a.ck = Math.min(a.ckMax, a.ck + s.ck); if (miss || d.hp <= 0 || seesThrough(d, a, m)) return;
  if (D.air && ["poison", "acid"].includes(D.air.k)) { up(d, "poison", 3); d.fx.poisonN = Math.max(1, d.fx.poisonN || 0); } if (D.grip && D.grip.n) { up(d, "pin", 2); if (D.grip.seal) up(d, "seal", 2); if (D.grip.hurt > 6) up(d, "bleed", 2); } if (D.zone) up(d, D.zone.k === "spike" || D.zone.k === "cut" ? "bleed" : D.zone.k === "lava" || D.zone.k === "black" ? "burn" : D.zone.k === "ice" ? "chill" : "pin", 2); if (D.zone && D.zone.k === "spike") d.fx.bleedN = Math.max(1, d.fx.bleedN || 0);
  if (D.black) up(d, "burn", D.black + 1); if (D.bugs || D.leech) a.ck = Math.min(a.ckMax, a.ck + (D.leech || D.bugs * 3)); if (D.fx) Object.keys(D.fx).forEach((k) => up(d, k, D.fx[k])); if (D.dark || D.wrong) up(d, "blind", 2); if (D.sleep) up(d, "pin", 2); if (D.shock) d.poise = Math.min(d.poiseMax || 60, (d.poise || 0) + D.shock); if (D.lock || D.points > 1) up(d, "seal", 2); void who;
}
