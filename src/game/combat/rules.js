/* What happens when something lands. Every hit in the game, yours or theirs, goes through hit().
   b is the fight: { p, e, ally, field, log, turn }. Nothing here knows about the screen. */
import { skillAfter, skillHit, skillIron } from "./foeSkills.js";
import { duelAfter, duelled, shapeEnds, shaped, unready } from "./deeds.js";
import { clearEyes, seesThrough } from "./clearEyes.js";
import { cl, roll } from "../core/helpers.js";
import { groundOf, rolesOf } from "../data/skillRoles.js";
import { NC } from "../data/jutsu.js";
import { calcDmg, missChance, natMult } from "./core.js";
import { noteMove } from "./insight.js";
import { habitMiss, habitMult } from "./passives.js";
import { actsAs, edge, isOwn, partsOf } from "../data/natures.js";
import { effectMult, effectTick, lay, meet, reactionOf, slipOf } from "./effects.js";
import { giftAim, giftBack, giftInto, giftLanded, giftOut, giftSave, giftSeen } from "./clanGifts.js";
import { fallen, onHitBy, onStruck } from "./traits.js";
import { gateBreaks, gateBurns, gateFirm, gateHolds, gateSlip } from "./gates.js";

export const say = (b, t, k) => b.log.push({ t, k: k || "n" });
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1); /* “a handful of shuriken” begins a sentence now and then */
const good = (f) => (f.side === "p" ? "g" : "b");   /* f did something good for f */
const bad = (f) => (f.side === "p" ? "b" : "g");
export const other = (b, f) => (f.side === "p" ? b.e : b.p);
const You = (f) => (f.side === "p" ? "You" : f.name);
const is = (f, a, z) => (f.side === "p" ? a : z);

/* ---------- the ground ---------- */
export const GROUND = {
  fire:   { n: "Burning ground", col: "#e0603a", up: { Fire: 1.2, Wind: 1.25, "Scorch Release": 1.2, "Lava Release": 1.2 }, down: { Water: 0.9, "Ice Release": 0.75 }, d: "Fire and Wind hit harder. Everybody standing in it burns a little. Water puts it out and leaves mist." },
  water:  { n: "Standing water", col: "#59a2d6", up: { Water: 1.2, Lightning: 1.35, "Ice Release": 1.3, "Storm Release": 1.3 }, down: { Fire: 0.75, "Scorch Release": 0.8 }, d: "Water hits harder and Lightning much harder. Fire is weaker." },
  wind:   { n: "High wind", col: "#6fc7a8", up: { Wind: 1.2, Fire: 1.3 }, down: { "Dust Release": 0.9 }, d: "Wind hits harder, and Fire spreads. No mist can settle." },
  earth:  { n: "Broken ground", col: "#b0824f", up: { Earth: 1.2, "Lava Release": 1.2, "Wood Release": 1.2 }, down: {}, d: "Earth hits harder. Nobody dodges well, and changing the distance costs twice as much." },
  charge: { n: "Charged air", col: "#e2c94f", up: { Lightning: 1.2, Water: 1.1, "Storm Release": 1.2 }, down: {}, d: "Lightning hits harder, and every hit shakes composure more." },
  mist:   { n: "Thick mist", col: "#9fb4c4", up: { Water: 1.15 }, down: { Fire: 0.9 }, d: "Everybody misses more. Ambushes are deadlier. Wind blows it away." },
};
export function setGround(b, k, who, turns) {
  if (!k || !GROUND[k] || (b.rules && b.rules.ground)) return;
  const was = b.field && b.field.k;
  if (was === "fire" && k === "water") { k = "mist"; say(b, "The water puts out the fire, and steam covers the field.", "n"); }
  else if (was === "mist" && k === "wind") { b.field = null; say(b, "The wind takes the mist with it.", "n"); return; }
  else if (was === "wind" && k === "mist") { say(b, "The mist will not settle in this wind.", "n"); return; }
  else if (was === "wind" && k === "fire") { b.field = { k, left: 4 }; say(b, "The wind spreads the fire.", "n"); return; }
  else if (was !== k) say(b, { fire: "The ground is burning.", water: "The field is ankle-deep in water.", wind: "The wind picks up and does not stop.", earth: "The ground is broken open. There is nowhere good to stand.", charge: "The air is full of lightning.", mist: "Thick mist covers everything." }[k], "n");
  b.field = { k, left: turns || 3 };
}
export const groundMult = (b, nature) => { const g = b && b.field && GROUND[b.field.k]; return !g || !nature ? 1 : isOwn(nature) ? actsAs(nature).reduce((a, x, i, l) => a + ((g.up[x] || 1) * (g.down[x] || 1)) / l.length, 0) : (g.up[nature] || 1) * (g.down[nature] || 1); };
export function fadeGround(b) {
  if (!b.field) return;
  if (b.field.k === "fire") [b.p, b.e].forEach((f) => { const d = Math.max(3, Math.round(f.max * 0.018)); f.hp -= d; });
  b.field.left -= 1;
  if (b.field.left <= 0) { say(b, { fire: "The fire burns itself out.", water: "The water drains away.", wind: "The wind drops.", earth: "The dust settles.", charge: "The lightning in the air is gone.", mist: "The mist thins, and then it is gone." }[b.field.k], "n"); b.field = null; }
}

/* ---------- composure ---------- */
/* poise counts up from 0 to poiseMax. When it is full the fighter breaks: one lost turn, everything
   hits them harder, and then nothing can break them again for a while. */
export const BREAK_REST = 3;
export function rattle(b, f, n, why) {
  if (f.steady > 0 || f.fx.stun > 0 || n <= 0 || f.hp <= 0 || gateFirm(f)) return false;
  if (f.side === "e" && f.traits.includes("plated")) n *= 0.55;
  if (b.field && b.field.k === "charge") n *= 1.3;
  f.poise = Math.min(f.poiseMax, f.poise + Math.round(n));
  if (f.poise < f.poiseMax) return false;
  if (skillIron(b, f)) return false; f.poise = 0; f.fx.stun = 1; f.fx.open = 2; f.guard = false; f.steady = BREAK_REST + 1; f.fx.evade = 0;
  if (f.weaving) unweave(b, f, "break");
  say(b, f.side === "p" ? "You lose your composure, and your guard is open." : f.name + " loses composure, and is open to attacks now." + (why ? " " + why : ""), bad(f));
  b.broke = f.side;
  return true;
}
export function settle(f, n) { if (f.fx.numb > 0) return; f.poise = Math.max(0, f.poise - Math.round(n)); }

/* ---------- weaving ---------- */
export function unweave(b, f, how) {
  const w = f.weaving; if (!w || (w.move.sealed && how !== "break")) return; /* somebody who needs no seals cannot be stopped forming them */
  f.weaving = null; b.stopped = f.side;
  if (f.side === "p") { const back = Math.round((w.paid || 0) * (f.spec === "nin" ? 1 : 0.5)); f.ck = Math.min(f.ckMax, f.ck + back); }
  say(b, how === "break" ? w.move.name + " falls apart half formed." : is(f, "You lose the last seal. ", f.name + " loses the last seal. ") + w.move.name + " comes to nothing.", bad(f));
}

/* ---------- taking damage ---------- */
export function hurt(b, f, d, opt) {
  const o = opt || {};
  if (d <= 0) return 0;
  if (f.shield > 0 && !o.inside) {
    const s = Math.min(f.shield, d); f.shield -= s; d -= s;
    if (s) say(b, f.shield > 0 ? is(f, "Your", f.name + "'s") + " shield takes " + s + " of it." : is(f, "Your", f.name + "'s") + " shield takes " + s + " and breaks.", good(f));
  }
  const al = b.ally;
  if (f.side === "p" && al && al.up && al.order === "cover" && !o.inside && d > 3) {
    const s = Math.round(d * (al.k === "beast" ? 0.5 : 0.4)); d -= s; al.hp -= s;
    if (al.hp <= 0) { al.up = false; say(b, al.n + " takes " + s + " of it for you, and is out of the fight, but alive.", "b"); }
    else say(b, al.n + " gets in the way and takes " + s + " of it.", "g");
  }
  /* somebody who trusts you with their life gets in the way of the one that would have ended yours. Once */
  if (f.side === "p" && f === b.p && !o.inside && f.hp - d <= 0 && !b.shielded) { const near = al && al.up && al.shield ? al : b.units ? b.units.find((q) => q.team === "p" && q.shield2 && q.hp > 0 && !q.down && Math.abs(q.x - f.x) + Math.abs(q.y - f.y) <= 3) : null; if (near) { b.shielded = near.n || near.name; near.hp = 0; if (near === al) al.up = false; say(b, b.shielded + " steps in front of you and is hit instead. It would have killed you.", "b"); return 0; } }
  f.hp -= d; gateHolds(f);
  /* once in a fight, somebody whose luck is with them is left standing by what should have finished them. And
     somebody whose luck is not finds that the other one is still on their feet */
  if (f.hp <= 0 && !f.spared && d < f.max * 1.5) { const l = f.luck || 0, against = f.side === "e" && !f.minor && b.p ? -(b.p.luck || 0) : 0; const odds = Math.max(0, Math.max(l, against) - 0.4) * 14; if (odds > 0 && roll(odds)) { f.spared = true; f.hp = 1; say(b, is(f, "That would have beaten anybody else. You are still standing.", "That should have finished " + f.name + ". " + f.name + " is still standing."), good(f)); } }
  /* pain is a way out of an illusion */
  if (f.fx.held > 0 && !o.inside && !o.soft && d > f.max * 0.07) {
    const deep = f.side === "e" && b.p.spec === "gen" ? 0.45 : 1;
    if (roll(cl(18 + (d / f.max) * 190, 20, 75) * deep)) { f.fx.held = 0; say(b, is(f, "The pain is real, and so you are awake.", "The pain wakes " + f.name + ". The illusion is gone."), good(f)); }
  }
  if (f.weaving && !o.inside && d > f.max * 0.15) unweave(b, f);
  return d;
}

/* ---------- the hit itself ---------- */
/* the chance of missing here and now, for the engine and for the labels */
export function missHere(b, a, d, kind) {
  let m = missChance(a, d, kind) + slipOf(d) + gateSlip(d) + habitMiss(a, kind) - giftAim(a, kind); if (d.fx.mark > 0) return 1;
  if (a.fx.blind > 0) m += 28;
  if (b && b.field && b.field.k === "mist" && !(a.fx.acc > 0) && !clearEyes(a)) m += 13;
  if (b && b.field && b.field.k === "earth") m -= 7;
  if (d.guard && d.spec === "sen") m += 14;
  /* a few points of it are luck. This is what the forecast reads as well, so what you are shown is what is rolled */
  m += (d.luck || 0) * 2 - (a.luck || 0) * 1.2;
  if (d.fx.pin > 0) m = Math.min(m, 4) + (a.fx.blind > 0 ? 14 : 0);
  return cl(m, 1, 70);
}
/* they learn. Every time a technique is one of your last four, it does less and is easier to avoid */
export const SEEN = [1, 0.74, 0.48, 0.32, 0.24];
/* e.knows: what somebody who has fought you before has prepared for. It counts as seen once, from the first second on */
export const seenOf = (b, m) => (m.unseen || !b ? 0 : (b.e && b.e.knows === m.name ? 1 : 0) + (b.recent ? b.recent.filter((n) => n === m.name).length : 0));
/* everything except luck, criticals and guards that changes a hit's size */
export function multHere(b, a, d, m, roles, o) {
  let x = groundMult(b, m.nature) * effectMult(b, a, d, m, roles);
  if (roles.includes("first") && d.poise <= 0) x *= b && b.field && b.field.k === "mist" ? 1.7 : 1.45;
  if (roles.includes("finish") && d.hp < d.max * 0.34) x *= 1.5;
  if (d.fx.stun > 0 || d.fx.open > 0) x *= 1.3;
  if (a.fx.fear > 0) x *= 0.75;
  if (m.kind === "gen" && seesThrough(d, a, m)) x *= 0.6;
  if (a.fx.seal > 0 && (m.kind === "nin" || m.kind === "gen")) x *= 0.67;
  if (a.side === "p") { const s = SEEN[seenOf(b, m)]; x *= a.pas && a.pas.fresh && seenOf(b, m) === 1 ? 1 : s; }
  x *= habitMult(b, a, d, m, o) * giftOut(b, a, d, m) * giftInto(b, a, d, m);
  if (o && o.woven) x *= a.spec === "nin" ? 1.75 : 1.5;
  if (a.gp && a.gp.edge && d.fx.bleed > 0) x *= 1 + 0.12 * a.gp.edge;
  return x;
}
/* composure a hit takes off, before what is left of their nerve is counted */
export function poiseOf(a, m, roles, crit) {
  /* an illusion frightens, but it does not knock anybody off their feet */
  const mind = m.kind === "gen"; let n = mind ? 6 : 11;
  if (roles.includes("rattle")) n += mind ? 9 : 19;
  if (m.eff === "stun") n += mind ? 5 : 11;
  if (roles.includes("flurry")) n += 8;
  if (crit) n += 9;
  if (a.spec === "tai" && a.range === "close" && m.kind === "tai") n *= 1.5;
  if (a.gp && a.gp.weight) n *= 1 + 0.15 * a.gp.weight;
  return n;
}

/* for the screen: what was just done, and by whom. ui/fxStage.jsx draws the last few */
export function show(b, side, m, miss) { b.showN = (b.showN || 0) + 1; b.shows = (b.shows || []).concat([{ n: b.showN, side, miss: !!miss, m: { name: m.name, lv: m.lv || 0, ups: m.ups, kind: m.kind, nature: m.nature || null, tier: m.tier || 2, eff: m.eff || null, roles: m.roles || rolesOf(m), tint: m.tint, made: m.made, look: m.look, house: m.house, aim: m.aim ? { a: m.aim.a, dash: m.aim.dash } : null } }]).slice(-4); }

export function hit(b, a, m0, o) { const d = a === b.p ? b.e : b.p, m = b.grid ? m0 : unready(a, duelled(m0)), r = strikeAt(b, a, m, o); if (!b.grid) { shapeEnds(b, a, d, m, r); duelAfter(b, a, d, m, r && r.miss); } if (a.side) show(b, a.side, m, r && r.miss); return r; }
function strikeAt(b, a, m, o) {
  const opt = o || {}; const d = other(b, a); const roles = m.roles || rolesOf(m); const has = (k) => roles.includes(k);
  noteMove(a, m); const mine = a.side === "p"; const phys = m.kind === "tai" || m.kind === "ken" || m.kind === "wep";
  a._lastKind = m.kind; b.met = null;

  /* swinging at something that is not there */
  if (a.fx.held > 0 && roll(5 + a.fx.held * 6) && !opt.sure) { say(b, mine ? m.name + " hits nothing. You were aiming at an illusion." : a.name + " is still in the illusion, and hits nothing with " + m.name + ".", mine ? "b" : "g"); return { miss: true }; }
  const pass = onStruck(b, a, d, m, roles); if (pass) { say(b, pass, mine ? "b" : "g"); return { miss: true, trait: true }; }

  if (d.fx.evade > 0 && !(d.fx.pin > 0)) {
    d.fx.evade = 0; const copy = shaped(d);
    const seen = m.sure ? 100 : cl(((d.evadeUses || 1) - 1) * 24 + (a.fx.acc > 0 ? 30 : 0), 0, 85);
    if (!roll(seen)) { say(b, copy ? is(a, "You do", a.name + " does") + " not know where to strike, and " + m.name + " misses." : d.side === "p" ? "You use a substitution. " + cap(m.name) + " hits a log." : d.name + " uses a substitution. You have hit a log.", good(d)); a.momentum = Math.max(-4, (a.momentum || 0) - 0.7); return { miss: true }; }
    say(b, copy ? is(a, "You were not fooled, and hit", a.name + " is not fooled, and hits you") + " all the same." : mine ? "You saw the substitution coming, and hit all the same." : a.name + " saw your substitution coming, and hits you all the same.", good(a));
  } else if (!m.sure && !opt.sure && d.fx.stun <= 0 && !(d.fx.open > 0) && roll(missHere(b, a, d, m.kind) + (mine ? seenOf(b, m) * 5 : 0))) {
    say(b, mine ? m.name + " misses. " + d.name + " has dodged." : a.name + " misses with " + m.name + ".", bad(a));
    a.momentum = Math.max(-4, (a.momentum || 0) - 0.7); return { miss: true };
  }

  /* how hard */
  const n = has("flurry") ? 3 : 1; const mult = multHere(b, a, d, m, roles, opt) * (opt.mult || 1); giftSeen(b, a, d, m);
  let total = 0, crits = 0;
  for (let i = 0; i < n; i++) {
    let x = calcDmg(a, d, m.kind, m.pow, m.nature, m.pierce) * mult * (n > 1 ? 0.37 : 1);
    const sharp = a.eva * (mine ? 0.36 : 0.3) + (a.gp && a.gp.keen ? 7 * a.gp.keen : 0) + (a.luck || 0) * 2.4 - (d.luck || 0) * 1.8;
    if (roll(sharp * (opt.acc === undefined ? 1 : cl(0.4 + opt.acc, 0.4, 1.3)))) { crits += 1; x *= mine ? 1.6 : 1.5; }
    total += x;
  }
  if (!mine && (d.counters || []).includes(m.name)) total *= 0.78; /* you have had this one explained to you */
  if (opt.acc !== undefined) total *= cl(0.55 + opt.acc * 0.53, 0.55, 1.16);
  let guarded = false;
  if (d.guard && m.kind !== "gen") {
    if (has("crack") || m.pierce || gateBreaks(a, m)) { say(b, m.name + is(d, " comes straight through your guard.", " goes straight through the guard."), good(a)); }
    else { guarded = true; total *= d.gp && d.gp.wall ? 0.34 : 0.45; }
  }
  total = Math.max(mine ? 2 : 1, Math.round(total));
  total = giftSave(b, d, skillHit(b, a, d, m, total)); if (opt.kill) total = 999999;
  const nm = natMult(m.nature, d.nature, d.natures);
  let line = mine
    ? m.name + (n > 1 ? " lands three times. " : crits ? " hits. Critical. " : " hits. ") + total + " damage."
    : a.name + (n > 1 ? " catches you three times with " + m.name + ". " : crits ? " lands " + m.name + " clean. Critical. " : " hits you with " + m.name + ". ") + total + " damage.";
  if (opt.woven) line += " It had been prepared for a whole turn.";
  if (guarded) line += mine ? " Their guard took more than half of it." : " Your guard took more than half of it.";
  if (mine && opt.acc !== undefined) line += opt.acc > 1.05 ? " Every hand seal was right." : opt.acc < 0.4 ? " The hand seals were not clean, so it was weaker." : "";
  if (nm > 1.15) line += mine ? " Your release beats theirs." : " Their release beats yours."; else if (nm < 0.85) line += mine ? " Their release is strong against it." : " Your release is strong against it.";
  const soft = m.nature && [d.frail ? [d.frail, 0, "family"] : null, d.tender].find((q) => q && partsOf(m.nature).includes(q[0])); if (soft) line += (mine ? " " + soft[0] + " hurts them more than others, because of their " : " " + soft[0] + " hurts you more than others, because of your ") + soft[2].toLowerCase() + " blood.";
  if (mine && seenOf(b, m)) line += seenOf(b, m) > 1 ? " They have seen it so often that it does much less now." : " They have seen it before.";
  if (has("first") && d.poise <= 0) line += mine ? " They were not ready." : " You were not ready.";
  if (has("finish") && d.hp < d.max * 0.34) line += " It was meant to end this.";
  say(b, line, good(a));
  const met = mine && seenOf(b, m) > 1 ? null : reactionOf(d, m, roles); d.fx.mark = 0; b[mine ? "word" : "wordP"] = met;
  let dealt = hurt(b, d, total, { soft: has("wake") || m.kind === "gen" });
  const more = met ? meet(b, a, d, met, total) : {}; if (more.dmg) dealt += hurt(b, d, more.dmg, { soft: true });
  if (d.fx.thorn > 0 && phys && !b.apart) { const r = Math.max(3, Math.round(total * 0.14)); say(b, is(a, "You hurt yourself on the spikes. ", a.name + " cuts themselves on you. ") + r + " damage.", bad(a)); hurt(b, a, r, { soft: true }); }
  a.momentum = Math.min(5, (a.momentum || 0) + 1.1); d.momentum = Math.max(-5, (d.momentum || 0) - 1);

  { const G = giftBack(b, a, d, m, dealt); if (G.dmg > 0 && !b.apart) { say(b, (a.side === "p" ? "It costs you something to touch them. " : a.name + " is hurt by touching you. ") + G.dmg + " damage.", bad(a)); hurt(b, a, G.dmg, { soft: true }); } if (G.poise) rattle(b, a, G.poise); }
  /* for the screen */
  const col = m.nature ? NC[m.nature] || "#e2b24a" : m.kind === "gen" ? "#b47fe0" : mine ? "#e0dcd0" : "#c0392b";
  if (mine) Object.assign(b, { shake: (b.shake || 0) + 1, flash: col, pop: total, crit: crits > 0, burstNature: m.nature || null });
  else Object.assign(b, { shakeP: (b.shakeP || 0) + 1, flashP: col, popP: dealt, critP: crits > 0, burstNatureP: m.nature || null });
  if (d.hp <= 0) return { dealt: total, crit: crits > 0, met };

  /* composure */
  let n2 = poiseOf(a, m, roles, crits > 0) * (mine ? SEEN[seenOf(b, m)] : 1);
  if (guarded) n2 *= 0.35; else if (d.guard && has("crack")) n2 += 14;
  if (opt.woven) n2 *= 1.4;
  n2 += more.poise || 0;
  if (a.gp && a.gp.calm && mine) settle(a, 3 * a.gp.calm);
  rattle(b, d, n2);

  /* and what else it does */
  /* somebody who knows a technique by heart takes the hit and nothing else */
  if (!(mine && seenOf(b, m) > 1)) { land(b, a, d, m, roles, { guarded, total, react: met }); giftLanded(b, a, d, m); }
  if (gateBurns(a, m) && d.hp > 0 && !(d.fx.soak > 0) && !(d.fx.burn > 1)) { d.fx.burn = 2; say(b, is(d, "The heat of it sets you on fire.", "The heat of it sets " + d.name + " on fire."), good(a)); }
  if (guarded && phys && d.hp > 0 && !b.apart) {
    if (d.side === "p" && (d.spec === "ken" || (d.gp && d.gp.riposte)) || d.side === "e" && d.traits.includes("parry")) {
      const r = Math.max(4, Math.round(calcDmg(d, a, "tai", 14, null, true) * 0.6));
      say(b, d.side === "p" ? "You turn the attack aside and hit back. " + r + " damage." : d.name + " turns it aside and hits back. " + r + " damage.", good(d)); hurt(b, a, r);
    }
  }
  onHitBy(b, a, d, m, dealt); skillAfter(b, a, d, m, dealt);
  return { dealt: total, crit: crits > 0, met };
}

/* the keywords, once it has landed */
function land(b, a, d, m, roles, r) {
  const mine = a.side === "p"; const tell = (t) => say(b, t, good(a)); const D = d.side === "p" ? "You" : d.name; const s = d.side === "p" ? "" : "s";
  const long = a.spec === "fuin" ? 1 : 0;
  /* whoever sees that it is not real is hurt a little by the chakra in it, and by nothing else */ const clear = seesThrough(d, a, m); if (clear) say(b, mine ? d.name + " sees through the illusion." : "You see through the illusion.", bad(a));
  roles.forEach((k) => {
    if (clear && ["blind", "fear", "pin", "rattle"].includes(k)) return; if (lay(b, a, d, k, r, tell)) return;
    if (k === "burn" && !(d.fx.soak > 0) && !(d.fx.burn > 1)) { d.fx.burn = 2; tell(D + (mine ? " is" : " are") + " burning."); }
    if (k === "snap" && d.weaving) unweave(b, d);
    if (k === "bleed" && !r.guarded) { d.fx.bleed = 3; d.fx.bleedN = Math.min(3, (d.fx.bleedN || 0) + 1); tell(D + (mine ? " is bleeding" : " are bleeding") + (d.fx.bleedN > 1 ? " from " + d.fx.bleedN + " places." : ".")); }
    if (k === "poison") { d.fx.poison = Math.min(6, (d.fx.poison || 0) + 3); d.fx.poisonN = Math.max(1, d.fx.poisonN || 1); tell(D + (mine ? " is" : " are") + " poisoned. It gets worse every turn."); }
    if (k === "pin" && !(d.fx.pinSafe > 0)) { d.fx.pin = 2 + long; d.fx.pinSafe = 5 + long; d.fx.evade = 0; tell(D + (mine ? " is held where they stand." : " are held where you stand.")); }
    if (k === "push" && a.range !== "far" && !(d.fx.pin > 0)) { a.range = d.range = "far"; tell(mine ? "It throws " + d.name + " back. Long range." : "It throws you back. Long range."); }
    if (k === "pull" && a.range !== "close") { a.range = d.range = "close"; tell(mine ? "It drags " + d.name + " in. Close range." : "It drags you in. Close range."); }
    if (k === "drain") { const h = Math.min(a.max - a.hp, Math.round(r.total * 0.33)); if (h > 0) { a.hp += h; tell(You(a) + (mine ? " take" : " takes") + " " + h + " health from it."); } }
    if (k === "leech") { if (mine) { a.ck = Math.min(a.ckMax, a.ck + 14); d.fx.seal = Math.max(d.fx.seal, 1); tell("You take 14 chakra from " + d.name + "."); } else { const t = Math.min(d.ck, 14); d.ck -= t; tell("You lose " + t + " chakra."); } }
    if (k === "blind") { d.fx.blind = 2; tell(D + (mine ? " cannot see well, and misses more often." : " cannot see well, and miss more often.")); }
    if (k === "fear") { d.fx.fear = 2; tell(D + (mine ? " is afraid, and hits softer for two turns." : " are afraid, and hit softer for two turns.")); }
    if (k === "seal") { d.fx.seal = 2 + long; tell((mine ? d.name + "'s" : "Your") + " chakra is sealed. Ninjutsu and illusions are weaker for two turns."); }
    if (k === "ward") { const v = Math.round(a.max * 0.09); a.shield = Math.min(Math.round(a.max * 0.3), (a.shield || 0) + v); tell(You(a) + (mine ? " are" : " is") + " protected now. The shield takes the next " + v + " damage."); }
    if (k === "echo") { b.echo = (b.echo || []).filter((x) => x.side !== a.side).concat({ side: a.side, d: Math.max(4, Math.round(r.total * 0.4)), n: m.name }); }
  });
  /* the wheel turns: what beats the nature they are forming puts it out before it leaves their hands. Not with something they have just seen */
  if (d.weaving && m.nature && !r.guarded && !(mine && seenOf(b, m)) && edge(m.nature, d.weaving.move.nature) > 0) { tell(m.nature.replace(" Release", "") + " beats " + d.weaving.move.nature.replace(" Release", "") + "."); unweave(b, d); }
  if (m.kind === "gen" && !clear && !(m.fitted && /shadow/i.test(m.name))) holdIn(b, a, d);
  if (m.eff === "burn") { d.fx.burn = 3; tell(m.name === "Amaterasu" ? "The black flame burns " + (d.side === "p" ? "you" : d.name) + ", and will not go out." : D + (mine ? " is" : " are") + " burning, and it does not stop soon."); }
  if (a.gp && !r.guarded && ["tai", "ken", "wep"].includes(m.kind)) {
    if (a.gp.serrated && roll(30 * a.gp.serrated)) { d.fx.bleed = 3; d.fx.bleedN = Math.min(3, (d.fx.bleedN || 0) + 1); tell(D + (mine ? " is" : " are") + " bleeding from the serrated blade."); }
    if (a.gp.venom && roll(26 * a.gp.venom)) { d.fx.poison = Math.min(6, (d.fx.poison || 0) + 2); d.fx.poisonN = Math.max(1, d.fx.poisonN || 1); tell("The blade was poisoned, and " + (mine ? d.name + " is" : "you are") + " poisoned now."); }
    if (a.gp.thirst) { a.ck = Math.min(a.ckMax, a.ck + 5 * a.gp.thirst); }
  }
  setGround(b, groundOf(m));
}

/* ---------- illusions ---------- */
export function holdIn(b, a, d) {
  const add = a.spec === "gen" && !b.firstGen ? 2 : 1; if (a.side === "p") b.firstGen = true;
  d.fx.held = Math.min(3, (d.fx.held || 0) + add);
  const deep = d.fx.held;
  say(b, d.side === "p"
    ? deep === 1 ? "You are caught in an illusion, and misjudge every distance." : deep === 2 ? "You are in two illusions at once, and hear somebody who is not there." : "You are in three illusions at once, and do not know what is real anymore."
    : deep === 1 ? d.name + " is caught in your illusion, and attacks something that is not there." : deep === 2 ? d.name + " is caught in two illusions at once." : d.name + " is caught in three illusions at once, and does not see anything real anymore.", good(a));
}
export { effectTick };
/* anybody who has been under once knows the feeling. Each illusion they get out of makes the next one easier to leave */
export function breakFree(b, f, trained) {
  if (!f.fx.held) return false;
  if (roll(cl((f.gen || 0) * 0.45 + (trained ? 45 : 24) + (f.doujutsu ? 25 : 0) - f.fx.held * 6 + (f.wise || 0) * 9 + (f.pas && f.pas.stubborn ? 20 : 0), 12, 97))) {
    f.fx.held = 0; f.wise = (f.wise || 0) + 1; say(b, is(f, "You stopped the flow of your chakra for a moment, and the illusion is broken.", f.name + " has broken the illusion."), good(f)); return true;
  }
  say(b, is(f, "You tried to break the illusion, and it did not work.", f.name + " tried to break the illusion, and it did not work."), bad(f)); return false;
}

/* did somebody fall? Returns "p", "e" or null. Tricks for not dying are spent here. */
export function down(b) {
  const { p, e } = b;
  if (e.hp <= 0 && !fallen(b)) return "e";
  if (p.hp <= 0 && !gateHolds(p)) {
    if (p.fx.izanagi) {
      p.fx.izanagi = false; p.fx.izanagiSpent = true; p.hp = Math.max(1, Math.round(p.max * 0.45));
      say(b, "You were killed, and Izanagi undid it. You are standing where you were a moment ago, and one of your eyes is blind forever.", "e"); return null;
    }
    if (p.gp && p.gp.last && !b.lastUsed) { b.lastUsed = true; p.hp = 1; say(b, "That would have killed you. The charm at your neck broke instead, and you are still standing.", "e"); return null; }
    return "p";
  }
  if (p.spec === "med" && p.hp < p.max * 0.28 && !b.caught) { b.caught = true; const h = Math.round(p.max * 0.22); p.hp += h; p.fx.bleed = p.fx.bleedN = p.fx.poison = 0; p.fx.mend = 2; say(b, "You heal the worst of it without thinking. +" + h + " HP.", "g"); }
  return null;
}
