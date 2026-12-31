/* The Transformation Jutsu on the field: somebody looks exactly like one of the people on the other side, and the others take them for one of their own.
     canCopy(b, u, d)     whose shape can be taken: a person on the other side who is still standing. Not an animal, a puppet or a clone
     wear(b, u, d, G)     takes the shape. G: how good it is (guise in data/deeds.js). u.fx.guise is how many turns are left, and u.guise what it looks like and who knows
     wonder(b, e)         at the beginning of the turn of e: do they see through it, do they feel it, or are they taken in this turn?
     taken(b, e, q)       true if e leaves q alone in this turn
     mixed(b, e)          the real one, if e attacks them by mistake in this turn
     stab(a, d, m)        how much harder the first attack out of it hits somebody who did not expect it
     given(b, a, d, lost) somebody in a shape has attacked, or has been hit hard
   Eyes that see what is really there are never taken in (combat/clearEyes.js). Everybody can feel it a little, and people with a good sense for chakra much more. The better somebody is
   at the technique, the harder that gets. The figures are drawn by ui/figures.js, which asks for u.guise.src */
import { alive, dist } from "./board.js";
import { clearEyes, eyesOf } from "../combat/clearEyes.js";
import { likeness } from "../combat/likeness.js";
import { BORN } from "../data/senses.js";
import { roll } from "../core/helpers.js";
import { finds } from "./sight.js";
import { float, team, unit } from "./battle.js";
import { pass } from "./steps.js";

const say = (b, t, k) => b.log.push({ t, k: k || "n" }), foes = (b, u) => team(b, u.team === "p" ? "e" : "p"), good = (u) => (u.team === "p" ? "g" : "b");
const You = (u) => (u.hero ? "You" : u.name), you = (u) => (u.hero ? "you" : u.name);
export const worn = (u) => !!(u && u.guise && !u.form && u.fx && u.fx.guise > 0); /* nobody takes a tailed beast or a Susanoo for one of their own */
export const canCopy = (b, u, d) => !!d && alive(d) && d.team !== u.team && !d.shape && !["beast", "puppet", "clone"].includes(d.kind) && !["beast", "beastRaw", "puppet"].includes(d.look) && !worn(d);
const strength = (u) => u.lvl || Math.round(((u.atk || 40) + (u.nin || 40)) / 2.6);
/* how well somebody feels chakra. Whoever goes by scent, insects or chakra is much better at it than others */
const feels = (e) => (BORN[String(e.name || "").split(" ").pop()] || {}).felt || 0;
export const felt = (e, q) => { const G = q.guise, s = feels(e) + strength(e) * 0.15 + (e.kind === "scout" ? 16 : 0) + (finds(e) ? 22 : 0) + (eyesOf(e) ? 18 : 0); return Math.max(2, Math.min(85, Math.round(8 + s * 1.3 * (G.soft ? 0.5 : 1) + (strength(e) - strength(q)) * 0.35 - G.lv * 9))); };
/* nothing that only looks different can fool them */
export const sees = (e, q) => clearEyes(e) || pass(e, "seeall") || (e.gen || 0) >= (q.nin || 0) + 45;
const knows = (q, e) => q.guise.knows.includes(e.id);
function learn(b, q, e, how) { if (knows(q, e)) return; q.guise.knows.push(e.id); if (e.hero) q.guise.plain = 1; /* you see them as they are again */ delete q.guise.now[e.id]; float(b, e, "NOT FOOLED", "word"); if (how) say(b, how, q.team === "p" ? "b" : "g"); if (!foes(b, q).some((z) => alive(z) && !knows(q, z))) fall(b, q, null); }
export function fall(b, q, why) { if (!q.guise) return; q.guise = null; q.fx.guise = 0; float(b, q, "SEEN THROUGH", "word"); if (why) say(b, why, q.team === "p" ? "b" : "g"); }

export function wear(b, u, d, G) {
  u.guise = { as: d.id, who: d.name, src: likeness(d), lv: G.lv || 1, hold: G.hold, stab: G.stab || 0, soft: !!G.soft, firm: !!G.firm, doubt: !!G.doubt, knows: [d.id], now: {}, mix: {} }; u.fx.guise = G.n; float(b, u, d.name.split(" ")[0].toUpperCase() + "?", "word");
  const rest = foes(b, u).filter((e) => e !== d && alive(e)); say(b, You(u) + (u.hero ? " look" : " looks") + " exactly like " + (d.hero ? "you" : d.name) + " now.", good(u));
  rest.forEach((e) => { if (sees(e, u)) learn(b, u, e, e.name + (eyesOf(e) ? " has eyes that see who it is." : " is not fooled.")); }); if (!u.guise) return;
  /* there is nobody else to fool. Whoever sees themselves does not know where to strike for a moment */
  if (!rest.length && !sees(d, u)) { u.fx.evade = Math.max(u.fx.evade || 0, 1); d.fx.blind = Math.max(d.fx.blind || 0, 1); say(b, d.hero ? "You do not know where to strike." : d.name + " does not know where to strike.", good(u)); }
}
export function wonder(b, e) {
  foes(b, e).forEach((q) => {
    if (!worn(q)) { if (q.guise) q.guise = null; return; } const G = q.guise; delete G.now[e.id]; delete G.mix[e.id]; if (knows(q, e)) return;
    if (sees(e, q)) { learn(b, q, e, e.name + " sees that it is " + you(q) + "."); return; }
    const real = unit(b, G.as); if (!alive(real) && roll(60)) { learn(b, q, e, e.name + " has seen " + G.who + " fall, and understands who " + (q.hero ? "you are" : "that is") + "."); return; }
    if (roll(felt(e, q))) { learn(b, q, e, e.name + " feels that " + (q.hero ? "your chakra is not that of " : "the chakra of " + q.name + " is not that of ") + G.who + "."); return; }
    if (!roll(G.hold)) return; G.now[e.id] = e.turns; if (G.doubt && alive(real) && roll(35)) { G.mix[e.id] = e.turns; float(b, e, "WHICH ONE?", "word"); say(b, e.name + " does not know which of the two is " + G.who + ".", q.team === "p" ? "g" : "b"); } else float(b, e, "?", "word");
  });
}
export const taken = (b, e, q) => worn(q) && q.team !== e.team && q.guise.now[e.id] === e.turns;
export const mixed = (b, e) => { const q = foes(b, e).find((z) => worn(z) && z.guise.mix[e.id] === e.turns), d = q && unit(b, q.guise.as); return d && alive(d) && d !== e ? d : null; };
/* the first attack out of it, on somebody who takes the attacker for a friend */
export const unready = (a, d) => worn(a) && a.team !== d.team && d.id !== a.guise.as && !knows(a, d);
export const stab = (a, d) => (unready(a, d) ? a.guise.stab || 1.2 : 1);
/* after a hit. a in a shape: whoever was attacked knows, and so do most of those who saw it. d in a shape: a hard hit breaks it */
export function given(b, a, d, lost) {
  if (worn(d) && !d.guise.firm && lost > d.max * 0.12) fall(b, d, "The hit breaks the shape, and everybody sees that it is " + you(d) + ".");
  if (!worn(a) || a.team === d.team) return; const G = a.guise; if (alive(d)) learn(b, a, d, null); if (!worn(a)) return;
  foes(b, a).forEach((e) => { if (worn(a) && e !== d && alive(e) && !knows(a, e) && dist(e, a) <= 7 && !G.firm && roll(88 - G.lv * 9)) learn(b, a, e, null); });
}
/* for whoever thinks: how much it is worth, and whose shape it should be */
export function wish(b, u, list) {
  if (worn(u)) return null; const l = list.filter((q) => canCopy(b, u, q)); if (list.length < 2 || !l.length) return null; const others = list.filter((e) => !sees(e, u)).length; if (others < 2) return null;
  const d = l.sort((p, q) => dist(p, u) - dist(q, u)); return { w: 5 + others * 2.5 + (u.hp / u.max < 0.5 ? 6 : 0), l: d };
}
