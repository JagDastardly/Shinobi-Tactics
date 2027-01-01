/* What somebody lets out in a fight who carries a tailed beast, whoever they are. The numbers of the forms are in battle/forms.js, how they look is ui/cloakLook.js, and the films are ui/cloakShots.js.
     CLOAKS                     the forms, in the order in which somebody learns them
     beastIdOf(c)               which of the nine, for you
     don(b, f, form, id)        somebody takes on a form. Called once for every time they do
     growTail(b, f)             at the beginning of their turn: in the first cloak one more tail comes out, up to three, and each makes it stronger and costs more
     tailHit(f), tailCost(f)    what the tails are worth
     formAs(k, bond)            a form as it is for somebody whose bond is that far (0 to 4, data/beastBond.js): a beast that hates you burns you
     letOut(b, e)               an enemy who carries one is half beaten, and it takes over (combat/traits.js)
     cloakCut(b, f, form, n)    for a moment the fight stops and everybody sees it (screens/cloakCut.jsx). Once for each form
   An enemy in a cloak looks like it and hits harder, but it costs them nothing that one could wait for: their numbers are set in combat/traits.js */
import { BEASTS, tailed } from "../data/villages.js";
import { FORMS } from "../battle/forms.js";

export const CLOAKS = ["v1", "v2", "tbm"];
export const isCloak = (k) => CLOAKS.includes(k);
/* health a turn, and how many turns somebody is weak for afterward, for each of the five steps */
const PRICE = { v1: [[8, 6, 5, 3, 0], [3, 2, 2, 1, 1]], v2: [[22, 18, 14, 8, 4], [4, 4, 3, 2, 2]], tbm: [[0, 0, 0, 0, 0], [3, 3, 3, 3, 2], [4, 4, 4, 4, 6]] };
export function formAs(k, bond) { const f = FORMS[k], P = PRICE[k]; if (!f || !P || bond === undefined || bond === null) return f; const n = Math.max(0, Math.min(4, +bond || 0)); return { ...f, hpTick: P[0][n], turns: P[2] ? P[2][n] : f.turns, exhaust: { ...f.exhaust, turnsWeak: P[1][n] } }; }
const mine = (b, f) => f === b.p || !!f.hero;
export const mostTails = (id) => (id === 7 ? 1 : Math.min(3, id));
export const tailHit = (f) => (f && f.form === "v1" && f.tails > 1 && f.side !== "e" ? 1 + 0.07 * (f.tails - 1) : 1);
export const tailCost = (f) => (f && f.form === "v1" && f.tails > 1 ? 2 * (f.tails - 1) : 0);
export function cloakCut(b, f, form, n) {
  if ((f.cloakSeen || []).includes(form)) return; f.cloakSeen = (f.cloakSeen || []).concat(form); const id = f.host || 9, t = BEASTS.find((x) => x.id === id) || {}, me = mine(b, f);
  b.cut = { side: f.side || "p", cloak: form, host: id, tails: n || 1, who: f.id || null, n: form === "v1" ? "Version One" : form === "v2" ? "Version Two" : t.name || "Tailed Beast", t: (me ? "You let out " : f.name + " lets out ") + "the " + tailed(t.tails || id) + ".", st: 2 };
}
export function don(b, f, form, id, bond) { f.bond = bond; f.host = id || f.host || 9; f.tails = form === "v1" ? 1 : f.host; if (isCloak(form)) cloakCut(b, f, form, form === "v1" ? mostTails(f.host) : f.host); }
export function growTail(b, f) { if (!f || f.form !== "v1" || f.side === "e") return 0; const top = mostTails(f.host || 9); if ((f.tails || 1) >= top) return 0; f.tails = (f.tails || 1) + 1; return f.tails; }
export function letOut(b, e) { e.host = e.host || 1 + ((String(e.name).length * 7 + (e.lvl || 0)) % 9); e.form = (e.lvl || 0) >= 78 ? "v2" : "v1"; e.tails = e.form === "v1" ? mostTails(e.host) : e.host; cloakCut(b, e, e.form, e.tails); }
