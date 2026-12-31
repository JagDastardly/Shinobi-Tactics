/* What the hunter-nin of a village do in the first moments of a fight. Each trick is one thing that one can see, that ends after a while, and that somebody can be prepared for (data/hunterWays.js, omen).
     openWay(b, way)   way: { k, by: "e" or "p", ready }   by: who does it. ready: the other side was prepared, and nothing happens
   It works in a duel (combat/fight.js) and on the field (tactics/battle.js). A new trick: a line in DO, with p for whoever it is done to and e for whoever does it */
import { stand } from "../tactics/board.js";
import { TRICKS } from "../data/hunterWays.js";

const ground = (b, k, turns) => { if (b.mode === "grid") b.tiles.forEach((t) => { if (stand(t) && !t.g) t.g = { k, until: (b.time || 0) + turns * 9 }; }); else b.field = { k, left: turns }; };
const fx = (u, k, n) => { u.fx = u.fx || {}; u.fx[k] = Math.max(u.fx[k] || 0, n); };
/* whoever is surprised has their first turn a little later */ const late = (b, p) => { if (b.mode === "grid" && p.ct) p.ct = Math.max(0, p.ct - 30); else if (typeof p.momentum === "number") p.momentum = Math.max(0, p.momentum - 1); };
const DO = {
  decoy: (b, p, e) => fx(e, "evade", 2),
  mist: (b, p) => { ground(b, "mist", 4); if (p === b.e) fx(p, "blind", 2); },
  walls: (b) => { b.shut = true; },
  poison: (b, p) => { fx(p, "poison", 3); p.fx.poisonN = Math.max(p.fx.poisonN || 0, Math.round(p.max * 0.03)); },
  storm: (b, p, e) => { ground(b, "charge", 4); e.momentum = (e.momentum || 0) + 1.5; if (b.mode === "grid") { e.ct = 92; if (p.ct) p.ct = Math.min(p.ct, 60); } },
  /* nobody can dodge somebody who always knows where they are */ rain: (b, p) => { fx(p, "mark", 3); if (p.fx.evade) p.fx.evade = 0; },
  water: (b, p, e) => { ground(b, "water", 4); e.momentum = (e.momentum || 0) + 1; p.ck = Math.round((p.ck || 0) * 0.92); late(b, p); },
  wires: (b, p) => { fx(p, "pin", 2); late(b, p); },
  surprise: (b, p) => fx(p, "open", 1),
  ringing: (b, p) => { fx(p, "blind", 2); late(b, p); if (typeof p.poise === "number") p.poise += 22; },
  seal: (b, p) => fx(p, "seal", 2),
  white: (b, p) => { fx(p, "blind", 2); late(b, p); },
};
export function openWay(b, way) {
  const T = way && TRICKS[way.k]; if (!b || !T) return b; const mine = way.by === "p", you = b.p, them = b.e, say = (t, k) => b.log.push({ t, k: k || "n" });
  if (way.ready) { say(T.ready, "g"); return b; } if (!DO[way.k]) return b; DO[way.k](b, mine ? them : you, mine ? you : them); /* whoever has set the trap also has the first idea */ if (mine) you.momentum = (you.momentum || 0) + 1.5; say(mine ? T.on : T.you, mine ? "g" : "b"); b.trick = { k: way.k, by: way.by || "e" }; return b;
}
