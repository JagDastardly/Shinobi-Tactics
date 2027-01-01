/* The one thing each named shinobi is known for, as rules. data/fighters.js says who has which.
   onStruck may turn an attack aside; onHitBy answers a hit; eachTurn runs once a turn; fallen
   decides whether they really went down. */
import { roll } from "../core/helpers.js";
import { PHASE_LINE } from "../data/fighters.js";
import { bossTurn, ownWake } from "./boss.js";
import { skillTurn } from "./foeSkills.js";
import { duelWave, gateCut, gatesOfFoe, openGates } from "./gates.js";
import { letOut } from "./cloak.js";

const say = (b, t, k) => b.log.push({ t, k: k || "n" });
const T = (e, k) => e.traits && e.traits.includes(k);

/* returns a line when the attack never arrives */
export function onStruck(b, a, d, m) {
  if (a.side !== "p") return null;
  const e = d; b.sent = (b.sent || 0) + 1;
  if (e.fx.stun > 0 || e.fx.pin > 0 || m.sure) return null;
  if (T(e, "through") && b.sent % 3 === 0) return m.name + " passes straight through " + e.name + ". For that one breath they were not here.";
  if (T(e, "clones") && b.cloneUp) { b.cloneUp = false; return m.name + " takes " + e.name + " in the chest, and " + e.name + " turns into smoke."; }
  if (T(e, "absorb") && m.kind === "nin") {
    b.eaten = (b.eaten || 0) + 1;
    if (b.eaten % 3 === 0) { const h = Math.round(e.max * 0.06); e.hp = Math.min(e.max, e.hp + h); return e.name + " puts a hand out, and " + m.name + " goes into it. They look better for it. +" + h + "."; }
  }
  return null;
}

export function onHitBy(b, a, d, m, dealt) {
  if (a.side === "e") {
    const p = d;
    if (T(a, "samehada")) { const t = Math.min(p.ck, 9); p.ck -= t; a.hp = Math.min(a.max, a.hp + 12); if (t) say(b, "The sword takes " + t + " chakra from you.", "b"); }
    if (T(a, "venom") && m.kind === "tai") { if (!p.fx.poison) say(b, "The blade was poisoned, and you are poisoned now.", "b"); p.fx.poison = Math.min(5, (p.fx.poison || 0) + 2); p.fx.poisonN = Math.max(1, p.fx.poisonN || 1); }
    if (T(a, "points")) p.fx.seal = Math.max(p.fx.seal, 1);
    if (T(a, "curse") && !b.cursed && dealt > 0) { b.cursed = true; say(b, a.name + " tastes your blood, and steps into a circle you had not noticed. What happens to one of you happens to both.", "b"); }
    return;
  }
  const e = d;
  if (T(e, "curse") && b.cursed && dealt > 3) { const r = Math.round(dealt * 0.25); a.hp -= r; say(b, "The same wound opens on you. " + r + " damage.", "b"); }
  if (T(e, "copy") && m.kind === "nin" && m.nature && !b.copied && e.fx.stun <= 0 && roll(45)) { b.copied = { name: m.name, kind: "nin", nature: m.nature, pow: Math.round((m.pow || 40) * 0.9), roles: ["snap"] }; say(b, e.name + " has seen how you do that, and can do it as well now.", "b"); }
}

/* once a turn, after both have acted */
export function eachTurn(b) {
  const { p, e } = b; const t = b.turn;
  if (e.hp <= 0 || p.hp <= 0) return; skillTurn(b);
  if (T(e, "regen") && !(e.fx.bleed > 0 || e.fx.poison > 0) && e.hp < e.max) e.hp = Math.min(e.max, e.hp + Math.round(e.max * 0.025));
  if (T(e, "clones") && t % 4 === 0) { b.cloneUp = true; say(b, e.name + " makes a clone. Your next attack may hit the wrong one.", "b"); }
  if (T(e, "flash") && t % 4 === 0 && !(e.fx.pin > 0)) e.fx.evade = 2;
  if (T(e, "sand") && t % 3 === 0) { e.shield = Math.max(e.shield || 0, Math.round(e.max * 0.09)); say(b, "The sand is a shield around " + e.name + " again.", "b"); }
  if (T(e, "mist") && t % 4 === 1 && !(b.field && ["wind", "mist"].includes(b.field.k))) { b.field = { k: "mist", left: 3 }; say(b, e.name + " covers the field in mist again.", "b"); }
  if (T(e, "natures") && t % 2 === 0 && !b.field) { const k = ["fire", "water", "wind", "earth", "charge"][Math.floor(Math.random() * 5)]; b.field = { k, left: 2 }; e.nature = { fire: "Fire", water: "Water", wind: "Wind", earth: "Earth", charge: "Lightning" }[k]; say(b, e.name + " uses " + e.nature + " Release now, and changes the ground.", "b"); }
  if (T(e, "shadow") && t % 3 === 0 && p.range !== "close" && !(p.fx.pinSafe > 0) && e.fx.stun <= 0) { p.fx.pin = 2; p.fx.pinSafe = 4; p.fx.evade = 0; say(b, "The shadow of " + e.name + " holds yours, and you cannot move your feet.", "b"); }
  if (T(e, "clay") && !b.grid) { /* on the grid it is a real bomb on a real tile: tactics/battle.js */
    if (b.clay) { b.clay = null; if (b.clayAt === p.range) { const d = Math.round(e.lvl * 0.62); p.hp -= d; say(b, "The clay next to you explodes, because you did not move away. " + d + " damage.", "b"); } else say(b, "The clay explodes where you were standing a moment ago.", "g"); }
    else if (t % 3 === 0 && e.fx.stun <= 0) { b.clay = true; b.clayAt = p.range; say(b, "A small clay figure has landed next to you, and explodes next turn. Change the distance.", "b"); }
  }
  if (T(e, "pack") && !(b.gap > 5) /* a dog does not run across the whole field */ && t % 3 === 0 && !(e.fx.stun > 0)) { const d = Math.max(3, Math.round(e.lvl * 0.16)); p.hp = Math.max(1, p.hp - d); say(b, e.name + "'s dog comes at you from the other side. " + d + " damage.", "b"); }
  if (T(e, "giant") && !e.grown && e.hp < e.max / 2) { e.grown = true; e.fx.atk = 4; e.shield = Math.max(e.shield || 0, Math.round(e.max * 0.12)); say(b, e.name + " swallows something green and grows to three times their size.", "b"); }
}

/* half health: the fight they were not going to show you */
export function phase(b) {
  const { e } = b;
  if (!b.grid) ownWake(b, b.p); if (e.hp <= 0) return; const staged = bossTurn(b);
  if (T(e, "gates") && !e.gated && e.hp < e.max * 0.5) { e.gated = true; e.phase = 2; e.fx.stun = 0; e.steady = 4; const n = gatesOfFoe(e), r = openGates(b, e, n); if (!r) return; say(b, "They are much stronger now, and it wears them down. When their body cannot hold the Gates any longer, they are weak.", "n"); gateCut(b, e, n); if (b.grid) b.pushed = r.wave; else duelWave(b, e, r.wave); return; }
  if (T(e, "beast") && !e.beastOut && e.hp < e.max * 0.5) { e.beastOut = true; e.phase = 2; ["atk", "nin", "gen"].forEach((k) => { e[k] = Math.round(e[k] * 1.18); }); e.hp = Math.min(e.max, e.hp + Math.round(e.max * 0.1)); e.poise = 0; letOut(b, e); say(b, "The tailed beast in " + e.name + " takes over. They hit much harder now.", "b"); return; }
  if (staged) return;
  const need = e.phase === 1 && e.lvl >= 66 ? 0.5 : e.phase === 2 && e.lvl >= 95 && e.named ? 0.22 : 0;
  if (!need || e.hp > e.max * need) return;
  e.phase += 1; e.poise = 0; e.steady = Math.max(e.steady, 2);
  ["atk", "nin", "gen"].forEach((k) => { e[k] = Math.round(e[k] * 1.1); });
  say(b, e.name + " " + PHASE_LINE[e.style], "b"); b.phased = (b.phased || 0) + 1;
}

/* true when they do not stay down */
export function fallen(b) {
  const { e } = b; const up = (k, f, line) => { e.traits = e.traits.filter((x) => x !== k); e.hp = Math.round(e.max * f); e.fx.bleed = e.fx.poison = e.fx.burn = 0; e.fx.stun = 0; say(b, line, "b"); return true; };
  if (b.finalKill) return false;
  if (T(e, "hearts")) { b.hearts = (b.hearts || 0) + 1; e.hp = Math.round(e.max * 0.22); e.fx.stun = 0; e.fx.bleed = e.fx.poison = e.fx.burn = 0; if (b.hearts >= 2) e.traits = e.traits.filter((x) => x !== "hearts"); say(b, e.name + " should be dead, but one of the masks broke instead. " + (b.hearts >= 2 ? "That was the last spare heart." : "There are more hearts left."), "b"); return true; }
  if (T(e, "denial")) return up("denial", 0.25, e.name + " is dead at your feet. Then they are standing behind you, and one of their eyes has closed.");
  if (T(e, "shed")) return up("shed", 0.24, e.name + "'s jaw opens too wide, and " + e.name + " climbs out of it, whole and wet.");
  if (T(e, "unbroken")) return up("unbroken", 0.18, e.name + " goes down on one knee. You wait. " + e.name + " gets up.");
  return false;
}

export function opening(b) {
  const { p, e } = b;
  if (T(e, "flash")) e.fx.evade = 2;
  if (T(e, "sand")) e.shield = Math.round(e.max * 0.1);
  if (T(e, "mist")) b.field = { k: "mist", left: 3 };
  if (T(e, "crows") && !p.doujutsu) { p.fx.held = 1; say(b, "You have been in an illusion since the fight began.", "b"); }
}
