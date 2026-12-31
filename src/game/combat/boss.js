/* Fights that somebody has been waiting for: a nemesis, a rival, somebody who has left their village (systems/spike.js, bossFor).
   They have stages. At first they hold back. When they have lost more than a third of their health, the thing wakes up that made them dangerous (data/spikes.js),
   and strong people and your own enemies have a third stage, when they have almost lost. Whoever has found out before what it is, has less to fear from it (systems/hunt.js).
   You have the same, once in a fight, if you have left your village: c.spike.
     b.e.stages   { k, n, tie, known, wake, last, say, fx }, st: the stage now, of: how many there are
     b.cut      what the screen shows for a moment: { side, n, t, say, st } (screens/cutIn.jsx) */
import { cl } from "../core/helpers.js";

const say = (b, t, k) => b.log.push({ t, k: k || "n" }), SKILLS = ["atk", "nin", "gen"], GROUND = { Fire: "fire", Water: "water", Wind: "wind", Earth: "earth", Lightning: "charge" };
export const AT = [0.64, 0.3];
/* field: on the field it takes more to change how a battle goes, because everybody has room to get out of the way (npm run balance bosses) */
export function makeBoss(e, x, field) { if (!x || !e) return e; const three = e.lvl >= 66 || ["nemesis", "rival", "pupil", "sensei", "kin", "friend"].includes(x.tie); e.stages = { ...x, st: 1, of: three ? 3 : 2, big: field ? 0.9 : 1 }; e.max = Math.round(e.max * 1.06); e.hp = e.max; return e; }
function gain(b, f, foe, fx, less) {
  const m = 1 + (fx.m ? fx.m - 1 : 0) * less; SKILLS.forEach((k) => { if (typeof f[k] === "number") f[k] = Math.round(f[k] * m); }); (f.kit || []).forEach((q) => { if (f.side === "e" && q.pow) q.pow = Math.round(q.pow * m); });
  if (fx.heal) f.hp = Math.min(f.max, f.hp + Math.round(f.max * fx.heal * less)); if (fx.sh) f.shield = Math.max(f.shield || 0, Math.round(f.max * fx.sh)); if (fx.evade) f.fx.evade = Math.max(f.fx.evade || 0, fx.evade); f.fx.stun = 0; f.fx.pin = 0; f.poise = 0; f.steady = Math.max(f.steady || 0, fx.steady || 2);
  if (!foe || less < 1) return; if (fx.held && !foe.doujutsu) foe.fx.held = Math.max(foe.fx.held || 0, 1); if (fx.poison) { foe.fx.poison = Math.max(foe.fx.poison || 0, fx.poison); foe.fx.poisonN = Math.max(1, foe.fx.poisonN || 1); }
}
/* once a turn, for the other side. True if there are stages, so that the ordinary second wind does not come as well */
export function bossTurn(b) {
  const { e } = b, B = e.stages; if (!B || e.hp <= 0) return !!B; const fx = B.fx || {};
  if (B.st > 1 && fx.burn) e.hp = Math.max(1, e.hp - Math.round(e.max * fx.burn));
  if (B.st === 1 && e.hp <= e.max * AT[0]) {
    B.st = 2; e.phase = 2; const less = B.known ? 0.2 : 1; gain(b, e, b.p, { ...fx, m: 1 + ((fx.m || 1) - 1) * B.big }, less); if (fx.trait && !e.traits.includes(fx.trait)) e.traits = e.traits.concat(fx.trait); if (fx.again && !B.known && !e.traits.includes("unbroken")) e.traits = e.traits.concat("unbroken");
    if (B.known && b.p) { b.p.fx.evade = Math.max(b.p.fx.evade || 0, 1); b.p.momentum = cl((b.p.momentum || 0) + 1, -3, 3); e.steady = 0; }
    if (fx.big) e.kit = e.kit.concat([{ name: B.n, kind: "nin", pow: Math.round(e.nin * fx.big * (B.known ? 0.85 : 1)), nature: e.nature || null, big: true }]); if (fx.field) b.field = { k: GROUND[e.nature] || "fire", left: 3 };
    say(b, B.wake, "b"); say(b, B.known ? "This is what you had found out about. You are ready for it." : B.n + ": " + e.name + " is much more dangerous now.", B.known ? "g" : "b"); b.cut = { side: "e", n: B.n, t: B.wake, say: B.say && B.say[0], st: 2, known: B.known }; b.phased = (b.phased || 0) + 1;
  } else if (B.st === 2 && B.of > 2 && e.hp <= e.max * AT[1]) {
    B.st = 3; e.phase = 3; gain(b, e, null, { m: 1 + 0.07 * B.big, heal: 0.05, evade: 1, steady: 3 }, 1); say(b, B.last, "b"); b.cut = { side: "e", n: B.n, t: B.last, say: B.say && B.say[1], st: 3 }; b.phased = (b.phased || 0) + 1;
  }
  return true;
}
/* the same for somebody without a village, who is losing */
export function ownWake(b, p) {
  const S = p && p.spike; if (!S || S.used || p.hp <= 0 || p.hp > p.max * 0.42) { if (S && S.used && S.fx.burn && p.hp > 0) p.hp = Math.max(1, p.hp - Math.round(p.max * S.fx.burn * 0.6)); return false; }
  S.used = true; const fx = S.fx; gain(b, p, null, { m: Math.max(1.1, fx.m), heal: Math.max(0.1, fx.heal || 0), sh: fx.sh || 0.04, evade: fx.evade ? 1 : 0, steady: 2 }, 1); p.ck = Math.min(p.ckMax, p.ck + Math.round(p.ckMax * 0.25)); p.fx.held = 0; p.momentum = cl((p.momentum || 0) + 1, -3, 3);
  say(b, S.n + ". You are losing, and it wakes up. You are stronger until the end of this fight.", "e"); b.cut = { side: "p", n: S.n, t: "You are losing, and it wakes up.", st: 2 }; return true;
}
/* for the line under a name: the stage, and what is known about it */
export const stageOf = (e) => (e && e.stages ? { st: e.stages.st, of: e.stages.of, n: e.stages.st > 1 || e.stages.known ? e.stages.n : null } : null);
