/* The Eight Gates on the field: what happens around somebody who opens one, and what everybody does who is not played by you. The rules themselves are combat/gates.js.
     openOn(b, u, n)     opens them, throws back whoever stands too near, and shows it       waveOn(b, u, w)   only the pressure
     gatesByThemselves   at the beginning of a turn of somebody on your side whom you do not move, and of you while the fight plays by itself */
import { GATE } from "../data/gates.js";
import { aiGates, closeGates, gateCut, openGates } from "../combat/gates.js";
import { alive, dist } from "./board.js";
import { float, settleFallen, shove, team } from "./battle.js";

const word = (n) => (GATE[n].word + " gate").toUpperCase();
export function waveOn(b, u, w) {
  if (!w) return; b.units.filter((d) => d.team !== u.team && alive(d) && !d.gone && dist(d, u) <= (w > 2 ? 2 : 1)).sort((p, q) => dist(q, u) - dist(p, u)).forEach((d) => {
    d.poise = Math.min((d.poiseMax || 40) - 1, (d.poise || 0) + 6 + w * 5); if (!(d.fx.pin > 0)) shove(b, u, d, w > 1 ? 2 : 1); settleFallen(b, u, d); });
}
export function openOn(b, u, n) { const r = openGates(b, u, n); if (!r) return null; float(b, u, word(n), "word"); gateCut(b, u, n); waveOn(b, u, r.wave); return r; }
export function gatesByThemselves(b, u) {
  if (u.team !== "p" || !u.gates || u.gateT === u.turns || b.moved || b.acted) return; u.gateT = u.turns; const n = aiGates(b, u, team(b, "e"));
  if (n > 0) openOn(b, u, n); else if (n < 0) { closeGates(b, u, "own"); float(b, u, "GATES SHUT", "word"); }
}
