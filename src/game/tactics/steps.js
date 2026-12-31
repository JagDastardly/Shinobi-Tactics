/* What the steps of the trees do on the field (data/trees.js has their texts). battle.js, board.js and ai.js ask here at the right moments:
     prepare(b)            before the first turn
     blocked(b, u, m)      why something cannot be used now, or null. priceOf(b, u, m, cost): what it costs, and who pays
     lift(b, u, m)         what an earlier step adds to this technique, used up by asking
     OPS[op]               what a step does itself: instead of a hit, or after one
     dodge(b, a, d, m, o)  before a hit: whether it reaches d at all. missed, landed: after it
     turnStart, afterAct   the beginning of a turn, and what is left to do in one
   A step is known if u.steps has its id. Nobody can be made to lose two turns in a row. */
import { TERRAIN, alive, at, dist, free, near, stand, unitAt } from "./board.js";
import { GROUND_OF } from "../data/skillRoles.js";
import { STEPS } from "../data/trees.js";
import { cl, roll } from "../core/helpers.js";
import { natMult } from "../combat/core.js";
import { allyFighter, flash, float, forecast, paint, place, settleFallen, shove, strike, team, unit } from "./battle.js";
import { think } from "./ai.js";
import { readPlan } from "./plans.js";
import { notYet, price, rises, shut } from "./deeds.js";
import { unseen } from "./sight.js";

/* a rule that several clans share: how is "always:key" in data/treesClans.js */
export const pass = (u, k) => !!(u && u.steps && u.steps.some((id) => STEPS[id] && STEPS[id].how === "always:" + k));
export const knows = (u, id) => !!(u && u.steps && u.steps.includes(id));
const say = (b, t, k) => b.log.push({ t, k: k || "n" }), tech = (m) => !!m && !m.thrown && m.name !== "Strike" && !["guard", "evade"].includes(m.kind);
const it = (u) => (u.hero ? "You" : u.name), wetTile = (t) => !!t && (TERRAIN[t.k].wet || (t.g && t.g.k === "water"));
const SHADOWS = ["forest", "marsh", "gorge", "ruin"], PALE = ["fog", "rain", "storm"];
const hall = (b, u) => b.units.filter((q) => q.kind === "puppet" && q.team === u.team && alive(q));

export function blocked(b, u, m) {
  if (u.tired && tech(m)) return "No technique this turn"; { const no = notYet(b, u, m); if (no) return no; } if (shut(u) && ["nin", "gen", "heal", "buff"].includes(m.kind)) return "You cannot form anything right now"; if ((u.body > 0 || (u.hard && u.hard.nonin)) && ["nin", "gen", "heal"].includes(m.kind)) return "Only your body for now"; if (!m.step) return null;
  const w = (u.wait || {})[m.step]; if (w > u.turns) return w - u.turns > 50 ? "Once in a fight" : w - u.turns + (w - u.turns === 1 ? " turn" : " turns"); const o = OPS[m.op]; return o && o.can ? o.can(b, u, m) : null;
}
/* said on the label of a technique */
export const waitWord = (m) => (m.wait ? (m.wait > 50 ? "Once in a fight." : "It works again after " + (m.wait - 1) + " turns.") : null);
export const waitOf = (u, m) => (m.wait ? { ...(u.wait || {}), [m.step]: u.turns + m.wait } : null);
export function priceOf(b, u, m, cost, real) {
  let c = price(b, u, m, cost); if (m.op === "all") c = u.ck; else if (m.mine && knows(u, "Ninjutsu:M")) c = Math.round(c * 0.67);
  if (m.kind === "nin" && !u.scroll && pass(u, "scroll")) { c = 0; if (real) { u.scroll = true; float(b, u, "FROM THE SCROLL", "word"); } }
  if (c >= 30 && knows(u, "Chakra:B2") && m.op !== "all") { const q = b.units.find((x) => x !== u && x.team === u.team && alive(x) && dist(x, u) === 1 && x.ck >= Math.ceil(c / 2)); if (q) { const h = Math.ceil(c / 2); c -= h; if (real) { q.ck -= h; float(b, q, "−" + h + " CHAKRA", "word"); say(b, q.name + " pays half of " + m.name + ".", "g"); } } }
  return c;
}
/* the shadow also starts from a teammate, or reaches everywhere after a flash */
export function reachOf(b, u, m, aim) { if (aim.r === 1 && aim.a === "one" && ["tai", "ken", "wep"].includes(m.kind) && pass(u, "edge")) return { ...aim, r: 2 }; if (m.step !== "Nara:0") return aim; if (b.longShadow > u.turns) return { ...aim, r: 40, sight: false }; return knows(u, "Nara:A1") ? { ...aim, via: u.team, sight: false } : aim; }

/* ---------- holding somebody ---------- */
export const holdable = (d) => !d.still && !((d.freeTill || 0) > d.turns);
export function holdOn(b, u, d, k, mirror) {
  if (!holdable(d)) { float(b, d, "NOT AGAIN", "word"); say(b, d.name + " has just lost a turn, and cannot be made to lose the next one too.", "n"); return false; }
  d.still = { by: u.id, k, mirror: !!mirror }; d.weaving = null; float(b, d, k, "word");
  if (mirror && knows(u, "Nara:B1")) { const q = team(b, u.team).filter((x) => x !== u && x.kind !== "civil" && !x.ghost && dist(x, d) <= 4).sort((x, y) => dist(x, d) - dist(y, d))[0]; if (q) { const c = near(b, d.x, d.y, 1, (x, y) => free(b, x, y))[0]; if (dist(q, d) > 1 && c) { q.x = c[0]; q.y = c[1]; } say(b, q.name + " was waiting for this.", "g"); strike(b, q, d, { name: "the agreed attack", kind: "tai", pow: 24, cost: 0, roles: [], sure: true }, {}); } }
  return true;
}
/* what a push of the shadow does: the held one takes the same steps */
export function mirror(b, u, fx, fy) {
  b.units.filter((q) => q.still && q.still.mirror && q.still.by === u.id && alive(q)).forEach((q) => { const go = (dx, dy, n) => { for (let i = 0; i < n; i++) { const x = q.x + dx, y = q.y + dy; if (!free(b, x, y) || Math.abs(at(b, x, y).h - at(b, q.x, q.y).h) > 2) return; q.x = x; q.y = y; } }; const dx = u.x - fx, dy = u.y - fy; go(Math.sign(dx), 0, Math.abs(dx)); go(0, Math.sign(dy), Math.abs(dy)); if (at(b, q.x, q.y).g && at(b, q.x, q.y).g.k === "fire") q.fx.burn = Math.max(q.fx.burn || 0, 2); });
}

/* ---------- what a step does ---------- */
const lands = (b, u, d, m) => { const f = forecast(b, u, d, { ...m, pow: 10, kind: m.kind === "nin" ? "nin" : m.kind }), ok = roll(f.odds); if (!ok) { float(b, d, "MISS", "miss"); say(b, it(u) + ": " + m.name + " misses " + d.name + ".", u.team === "p" ? "b" : "g"); } return ok; };
/* an illusion that has been widened reaches everybody */
const aimed = (b, u, x, y) => { if (u.everyone) { u.everyone = false; return b.units.filter((q) => alive(q) && q.team !== u.team); } const d = unitAt(b, x, y); return d && alive(d) ? [d] : []; };
const bring = (b, u, n, o) => { let k = 0; near(b, u.x, u.y, 3, (x, y) => free(b, x, y)).slice(0, Math.min(n, Math.max(0, 3 - hall(b, u).length))).forEach((c) => { k += 1; b.seq += 1; { const q = place(b, { ...allyFighter({ n: "Puppet", k: "puppet", lvl: Math.round((u.puppetLv || 30) * 0.85), ai: true, ...o }), id: "puppet" + b.seq, ct: 60 }, u.team, c); q.hp = q.max = Math.round(q.max * 0.5); } arm(b, u); }); return k; };
/* needles in every puppet, if you know how */
const arm = (b, u) => { if (knows(u, "Kazekari:A2")) hall(b, u).forEach((q) => { q.kit = q.kit.map((m) => (m.name === "Strike" ? { ...m, roles: ["poison"] } : m)); }); };
const OK = (b, u, t) => say(b, t, "g"); /* what is shown over somebody is the name of the step and its sign: ui/stepSigns.js */
/* what lies hidden on a tile, and works as soon as an enemy comes near */
export function springs(b) {
  for (let i = 0; i < b.tiles.length; i++) { const t = b.tiles[i]; if (!t.trap) continue; const x = i % b.w, y = Math.floor(i / b.w), foe = !!t.trap.foe, side = foe ? "p" : "e", d = b.units.find((q) => alive(q) && q.team === side && q.kind !== "civil" && dist(q, { x, y }) <= (foe ? 0 : 1)), u = unit(b, t.trap.by); if (!d || !u) continue; if (foe) say(b, (d.hero ? "You have" : d.name + " has") + " stepped on a hidden paper bomb.", "b");
    const k = t.trap.k; t.trap = null; const l = pass(u, "chainseal") ? b.units.filter((q) => alive(q) && q.team === side && dist(q, d) <= 2) : [d]; flash(b, [[x, y]], k === "bomb" ? "#e2702f" : "#f4d789", "burst", { x, y });
    l.forEach((q) => { if (k !== "bomb") q.fx.pin = Math.max(q.fx.pin || 0, 2); if (k === "seal") q.fx.seal = Math.max(q.fx.seal || 0, 3); float(b, q, { seal: "SEALED", wire: "THE WIRE", bomb: "THE BOMB" }[k], "word"); if (k === "bomb") strike(b, u, q, { name: "The hidden paper bomb", kind: "nin", nature: null, pow: 38, cost: 0, roles: ["rattle"], sure: true, answer: true }, {}); else say(b, q.name + (k === "seal" ? " has stepped on your seal." : " falls over the wire."), "g"); }); if (b.over) return; }
}
/* several steps differ only in how many attacks they stop, what the copy does to whoever hits it, or who comes to help */
function warding(n) { return { instead(b, u, m, x, y) { const d = unitAt(b, x, y) || u; d.wards = Math.max(d.wards || 0, n); OK(b, d, n > 1 ? "The next " + n + " attacks on " + (d.hero ? "you" : d.name) + " will do nothing." : "The next attack on " + (d.hero ? "you" : d.name) + " will do nothing."); } }; }
function doubling(fx) { return { instead(b, u) { u.copy = { fx }; OK(b, u, "The next attack on you will hit something else."); }, after(b, u) { u.copy = { fx }; } }; }
function ally(n, o) { return { can: (b, u) => (near(b, u.x, u.y, 3, (x, y) => free(b, x, y)).length ? null : "No room"), instead(b, u) { near(b, u.x, u.y, 3, (x, y) => free(b, x, y)).slice(0, n).forEach((c) => { b.seq += 1; const q = place(b, { ...allyFighter({ n: o.n, k: "beast", lvl: Math.round((u.lvl || (u.atk + u.nin) / 2.6) * o.f), ai: true }), id: "helper" + b.seq, look: "beast", ct: 60 }, u.team, c); q.ghost = true; if (o.hp) q.hp = q.max = Math.round(q.max * o.hp); if (o.burst) q.steam = Math.round(u.nin * 0.6 + 20); flash(b, [c], "#e2b24a", "burst", c); }); OK(b, u, o.say || (n > 1 ? "Three wolves come out from between the trees." : o.n + " is with you.")); } }; }
/* !helper:Name;strength;health;1 if it bursts. !helpers: three of them */
const named = (m, n) => { const [w, f, hp, burst] = m.arg.split(";"), t = w.replace(/_/g, " "); return ally(n, { n: t, f: +f, hp: +hp || 0, burst: +burst || 0, say: n > 1 ? "They have come, all three of them." : null }); };
export const OPS = {
  /* families that players have made (data/powers.js) */
  spare: {}, helper: { can: (b, u) => (near(b, u.x, u.y, 3, (x, y) => free(b, x, y)).length ? null : "No room"), instead(b, u, m) { named(m, 1).instead(b, u); } }, helpers: { can: (b, u) => (near(b, u.x, u.y, 3, (x, y) => free(b, x, y)).length ? null : "No room"), instead(b, u, m) { named(m, 3).instead(b, u); } },
  hardskin: { instead(b, u) { u.steel = u.turns; OK(b, u, "Your skin is as hard as stone."); } }, hardskin3: { instead(b, u) { u.steel = u.turns + 2; u.shield = (u.shield || 0) + Math.round(u.max * 0.16); OK(b, u, "Your skin is as hard as stone, and stays like that. You have a shield against everything else."); } },
  change: { instead(b, u) { u.hard = { mult: 1.3, till: u.turns + 3, legs: 2 }; u.move += 2; u.fx.thorn = 4; OK(b, u, "You stop holding it back, and everybody can see it."); } }, drink: { instead(b, u) { u.hard = { mult: 1.05, till: u.turns + 3, drink: true }; OK(b, u, "It tastes terrible, and it works."); } },
  asone: { instead(b, u) { u.hard = { mult: 1.3, till: u.turns + 3, nonin: true }; u.two = 2; OK(b, u, "Nobody can tell the two of you apart."); } }, allout: { instead(b, u) { u.hard = { mult: 1.3, till: u.turns + 3, pierce: true }; u.fx.thorn = 4; OK(b, u, "You do not hold back anymore."); } },
  /* Nara */
  hold: { instead(b, u, m, x, y) { const d = unitAt(b, x, y); if (d && lands(b, u, d, m) && holdOn(b, u, d, "HELD", true)) say(b, it(u) + (u.hero ? " have " : " has ") + d.name + " by the shadow. " + d.name + " loses the next turn.", "g"); } },
  root: { after(b, u, m, hits) { hits.forEach((d) => { d.fx.pin = Math.max(d.fx.pin || 0, 2); }); } },
  flash: { instead(b, u, m) { b.longShadow = u.turns + 1; OK(b, u, "The light is behind you. Your shadow reaches across the whole field."); void m; } },
  oneshadow: { can: (b) => (SHADOWS.includes(b.map) || PALE.includes(b.weather) ? null : "Needs a forest, fog, rain or a storm"), instead(b, u) { let n = 0; team(b, "e").forEach((d) => { if (holdOn(b, u, d, "HELD", false)) n += 1; }); say(b, n ? "Every shadow on the field is yours. " + n + (n > 1 ? " enemies lose" : " enemy loses") + " the next turn." : "Nobody can be held right now.", n ? "e" : "n"); } },
  choke: { needs: (d) => d.still || d.fx.pin > 0 || d.fx.stun > 0, why: "They have to be held first", after(b, u, m, hits) { hits.forEach((d) => { d.choke = { by: u.id, n: 3, hit: u.hitAt || 0 }; float(b, d, "CHOKED", "word"); }); } },
  /* Hozuki */
  water: { can: (b, u) => ([[u.x, u.y]].concat(near(b, u.x, u.y, 1, () => true)).some(([x, y]) => wetTile(at(b, x, y))) ? null : "Needs water next to you"), tile: (b, u, x, y) => wetTile(at(b, x, y)) && free(b, x, y), instead(b, u, m, x, y) { u.x = x; u.y = y; OK(b, u, "You come out of the water somewhere else."); } },
  wave: { after(b, u, m, hits, from, tiles) { const last = tiles.slice().reverse().find(([x, y]) => free(b, x, y)); if (last) { u.x = last[0]; u.y = last[1]; } paint(b, tiles, "water", 60); u.late = true; } },
  steam: { can: (b, u) => (near(b, u.x, u.y, 1, (x, y) => free(b, x, y)).length ? null : "No room next to you"), instead(b, u) { const c = near(b, u.x, u.y, 1, (x, y) => free(b, x, y))[0]; b.seq += 1; const q = place(b, { ...allyFighter({ n: (u.hero ? "Your" : u.name + "'s") + " steam double", k: "clone", lvl: 20, ai: true, ghost: true, lookData: u.lookData }), id: "steam" + b.seq, copyOf: u.id, kit: [], steam: Math.round(u.nin * 0.55 + 16) }, u.team, c); q.hp = q.max = 1; q.move = 0; OK(b, u, "A copy of you stands there. When somebody hits it, it bursts and burns them."); } },
  /* Kazekari */
  puppet: { can: (b, u) => (hall(b, u).length > 2 ? "You already have three puppets on the field" : near(b, u.x, u.y, 3, (x, y) => free(b, x, y)).length ? null : "No room for it"), instead(b, u) { bring(b, u, 1); OK(b, u, "Your puppet unfolds beside you."); } },
  puppets: { can: (b, u) => (hall(b, u).length > 2 ? "You already have three puppets on the field" : near(b, u.x, u.y, 3, (x, y) => free(b, x, y)).length > 1 ? null : "No room for them"), instead(b, u) { const n = bring(b, u, 3, { lvl: Math.round((u.puppetLv || 30) * 0.45) }); OK(b, u, (n === 1 ? "One of your puppets comes" : n + " of your puppets come") + " onto the field."); } },
  fetch: { instead(b, u, m, x, y) { const d = unitAt(b, x, y); if (!d) return; const c = near(b, u.x, u.y, 1, (a, e) => free(b, a, e))[0]; if (c && dist(u, d) > 1) { d.x = c[0]; d.y = c[1]; } d.fx.pin = 0; d.still = null; d.fx.stun = 0; OK(b, d, "You pull " + d.name + " to you."); } },
  armor: { can: (b, u) => (hall(b, u).some((q) => dist(q, u) <= 2) ? null : "Needs a puppet next to you"), instead(b, u) { const q = hall(b, u).filter((p) => dist(p, u) <= 2).sort((p, r) => r.hp - p.hp)[0], n = Math.round(q.hp + u.max * 0.12); q.gone = true; u.shield = (u.shield || 0) + n; OK(b, u, "You climb into your puppet. It takes the next " + n + " damage."); } },
  /* Ninjutsu */
  charge: { instead(b, u) { u.built = u.turns + 2; OK(b, u, "You keep the chakra ready for your next ninjutsu."); } },
  wide: { instead(b, u) { u.wide = true; OK(b, u, "Your next ninjutsu will spread."); } },
  two: { instead(b, u) { u.two = 2; u.tireNext = true; OK(b, u, "You form two techniques at once."); } },
  combine: { can: (b, u) => pals(b, u), instead(b, u, m, x, y) { const d = unitAt(b, x, y); if (!d || d === u) return; d.boost = { mult: 1.5, nature: u.nature }; OK(b, d, "You put your chakra into the next technique of " + d.name + "."); } },
  handover: { can: (b, u) => pals(b, u), instead(b, u, m, x, y) { const d = unitAt(b, x, y); if (!d || d === u || !alive(d)) return; d.boost = { mult: 1.3, nature: null }; d.ck = Math.min(d.ckMax, d.ck + 20); d.ct = 130; OK(b, d, d.name + " acts at once, and gets 20 chakra from you."); } },
  /* Taijutsu */
  open: { after(b, u) { u.noGuard = u.turns + 1; } },
  finish: { needs: (d) => d.still || d.fx.pin > 0 || d.fx.stun > 0, why: "They have to be held, stuck or without Composure", after(b, u) { u.tireNext = true; } },
  weights: { instead(b, u) { u.two = 2; const t = at(b, u.x, u.y); if (t && !TERRAIN[t.k].wet) t.k = "m"; OK(b, u, "The weights fall, and the ground breaks. You can act twice."); } },
  body: { instead(b, u) { u.body = 3; u.still = null; u.fx.pin = 0; OK(b, u, "For three turns you use nothing but your body."); } },
  /* Genjutsu */
  false: { tile: (b, u, x, y) => stand(at(b, x, y)), instead(b, u, m, x, y) { [[x, y]].concat(near(b, x, y, 1, () => true)).forEach(([a, c]) => { const t = at(b, a, c); if (t) t.fear = b.time + 30; }); flash(b, [[x, y]].concat(near(b, x, y, 1, () => true)), "#b47fe0", "burst", null, m); say(b, "Your enemies see a danger there, and will walk around it.", "g"); } },
  memory: { instead(b, u, m, x, y) { aimed(b, u, x, y).forEach((d) => { if (!lands(b, u, d, m)) return; if (d.fx.stun > 0 && !d.boss) { d.gone = true; d.left = true; float(b, d, "RUNS AWAY", "word"); say(b, d.name + " sees it again, and runs.", "e"); } else if (holdOn(b, u, d, "AFRAID", false)) { say(b, d.name + " sees what they fear most, and loses the next turn.", "g"); second(b, u, d); } }); } },
  unseen: { instead(b, u, m, x, y) { aimed(b, u, x, y).forEach((d) => { if (!lands(b, u, d, m)) return; d.noSee = true; float(b, d, "CANNOT SEE YOU", "word"); say(b, d.name + " cannot see you until you attack.", "g"); }); } },
  wrong: { instead(b, u, m, x, y) { aimed(b, u, x, y).forEach((d) => { if (!lands(b, u, d, m)) return; if (!holdable(d)) { say(b, d.name + " is too careful right now.", "n"); return; } d.wrong = true; if (pass(u, "insight")) d.known = true; float(b, d, "CONFUSED", "word"); say(b, d.name + " takes the others for you.", "g"); second(b, u, d); }); } },
  wake: { instead(b, u, m, x, y) { const d = unitAt(b, x, y) || u; d.fx.held = 0; d.fx.stun = 0; d.fx.fear = 0; d.still = null; d.poise = 0; OK(b, d, it(d) + (d.hero ? " are" : " is") + " awake and calm."); } },
  everyone: { instead(b, u) { u.everyone = true; OK(b, u, "Your next illusion will reach every enemy."); } },
  /* Chakra */
  over: { instead(b, u) { u.over = true; OK(b, u, "You put far more chakra into your next ninjutsu."); } },
  pressure: { instead(b, u) { let n = 0; team(b, "e").filter((d) => dist(d, u) <= 3 && (d.lvl || 50) < (u.lvl || 50) + 6).forEach((d) => { n += 1; d.fx.fear = Math.max(d.fx.fear || 0, 2); d.fx.pin = Math.max(d.fx.pin || 0, 2); float(b, d, "AFRAID", "word"); }); say(b, n ? "They feel how strong you are, and " + (n > 1 ? "none of them moves." : "that one does not move.") : "Nobody near you is weaker than you.", n ? "g" : "n"); } },
  all: { can: (b, u) => (u.ck >= 20 ? null : "Not enough chakra"), after(b, u) { u.empty = true; u.ck = 0; } },
  lend: { can: (b, u) => pals(b, u), instead(b, u, m, x, y) { const d = unitAt(b, x, y); if (!d || d === u) return; d.ck = Math.min(d.ckMax, d.ck + 40); OK(b, d, d.name + " gets 40 chakra from you.", "+40 CHAKRA"); } },
  breath: { instead(b, u) { const n = Math.round(u.ckMax * 0.5); if (!u.empty) u.ck = Math.min(u.ckMax, u.ck + n); OK(b, u, u.empty ? "Nothing comes back." : "You stand still and breathe. " + n + " chakra comes back.", "+" + n + " CHAKRA"); } },
  /* Speed */
  pass: { after(b, u, m, hits, from) { const d = hits[0]; if (!d) return; const dx = Math.sign(d.x - from.x), dy = Math.sign(d.y - from.y), c = [[d.x + dx, d.y], [d.x, d.y + dy], [d.x + dx, d.y + dy]].concat(near(b, d.x, d.y, 1, () => true)).filter(([x, y]) => (x !== d.x || y !== d.y) && free(b, x, y)).sort((p, q) => Math.abs(q[0] - from.x) + Math.abs(q[1] - from.y) - Math.abs(p[0] - from.x) - Math.abs(p[1] - from.y))[0]; if (c) { u.x = c[0]; u.y = c[1]; } } },
  fast: { instead(b, u) { u.fast = u.turns + 2; OK(b, u, "No enemy can aim at you for two rounds."); } },
  /* Strength */
  throw: { can: (b, u) => (rock(b, u) ? null : "Nothing next to you to throw"), first(b, u) { const c = rock(b, u); if (c) at(b, c[0], c[1]).k = "d"; } },
  break: { tile: (b, u, x, y) => { const t = at(b, x, y); return !!t && !!TERRAIN[t.k].tall && dist(u, { x, y }) === 1; }, instead(b, u, m, x, y) { const t = at(b, x, y); if (!t || !TERRAIN[t.k].tall) return; const n = TERRAIN[t.k].n.toLowerCase(); t.k = "d"; if (!unitAt(b, x, y)) { u.x = x; u.y = y; } OK(b, u, "You run straight through the " + n + "."); } },
  ground: { after(b, u, m, hits) { hits.concat(u).forEach((d) => { d.fx.pin = Math.max(d.fx.pin || 0, 2); }); } },
  /* Intellect */
  order: { can: (b, u) => pals(b, u), instead(b, u, m, x, y) { const d = unitAt(b, x, y); if (!d || d === u || !alive(d)) return; if (d.told === u.turns - 1) { say(b, d.name + " had an extra turn just now, and needs a moment.", "n"); return; } d.told = u.turns; d.ct = 130; OK(b, d, d.name + " acts in your place."); } },
  bluff: { instead(b, u) { let n = 0; team(b, "e").filter((d) => dist(d, u) <= 6 && holdable(d)).forEach((d) => { n += 1; d.bluffed = true; float(b, d, "CAREFUL", "word"); }); say(b, n ? "You begin something that looks very large. They will guard." : "Nobody believes you.", n ? "g" : "n"); } },
  trap: { instead(b, u) { u.trap = true; OK(b, u, "You wait for an attack. Whoever attacks you from the next tile is hit first."); } },
  /* shared by the clans */
  stop: { instead(b, u, m, x, y) { aimed(b, u, x, y).forEach((d) => { if (lands(b, u, d, m)) holdOn(b, u, d, "HELD", false); }); }, after(b, u, m, hits) { hits.forEach((d) => { if (alive(d) && d.team !== u.team) holdOn(b, u, d, "HELD", false); }); } },
  stop3: { after(b, u, m, hits) { OPS.stop.after(b, u, m, hits); } },
  root2: { after(b, u, m, hits) { hits.forEach((d) => { if (d.team !== u.team) d.fx.pin = Math.max(d.fx.pin || 0, 3); }); } },
  far: {}, readall: { instead(b, u) { u.wary = u.turns + 2; OK(b, u, "For two turns, their attacks on you have only half of their chance to hit."); } },
  copy: { can: (b) => (b.lastFoe && MOVABLE(b.lastFoe) ? null : "No enemy has used a technique yet"), after(b, u, m, hits) { const c = b.lastFoe; hits.forEach((d) => { if (!alive(d)) return; say(b, "You use " + c.name + ", exactly as you have seen it.", "g"); strike(b, u, d, { ...c, name: c.name, cost: 0, pow: Math.min(70, c.pow), sure: true, answer: true }, {}); }); } },
  sealed: { needs: (d) => d.fx.seal > 0, why: "Their chakra points have to be closed first", after(b, u, m, hits) { OPS.stop.after(b, u, m, hits); } },
  both: { needs: (d, b, u) => b.units.some((q) => q !== u && q.team === u.team && alive(q) && dist(q, d) <= 3), why: "A teammate has to be close to them", after(b, u, m, hits) { OPS.stop.after(b, u, m, hits); } },
  ring: { after(b, u) { paint(b, near(b, u.x, u.y, 2, () => true), "fire", 70); } }, fog: { after(b, u, m, hits, from, tiles) { paint(b, tiles, "mist", 40); } }, fog9: { instead(b, u) { paint(b, near(b, u.x, u.y, 3, () => true).concat([[u.x, u.y]]), "mist", 50); OK(b, u, "Nobody can see much around you now."); } },
  flood: { after(b, u, m, hits, from, tiles) { paint(b, tiles.concat([[u.x, u.y]]), "water", 70); } }, charged: { after(b, u, m, hits, from, tiles) { paint(b, tiles, "charge", 40); } },
  wood: { after(b, u, m, hits, from, tiles) { OPS.root.after(b, u, m, hits); paint(b, tiles, "earth", 200); } }, dry: { after(b, u, m, hits, from, tiles) { tiles.forEach(([x, y]) => { const t = at(b, x, y); if (t.g && t.g.k === "water") t.g = null; if (t.a && t.a.k === "mist") t.a = null; if (t.k === "m") t.k = "d"; }); } },
  mud: { after(b, u, m, hits, from, tiles) { muddy(b, tiles); } }, swamp: { after(b, u, m, hits, from, tiles) { muddy(b, tiles); OPS.root.after(b, u, m, hits.filter((d) => d.team !== u.team)); } },
  room: { after(b, u, m, hits) { hits.forEach((d) => { if (d.team === u.team) return; d.fx.pin = Math.max(d.fx.pin || 0, 2); d.air = 3; float(b, d, "NO AIR", "word"); }); } }, dome: { after(b, u, m, hits) { paint(b, b.tiles.map((_, i) => [i % b.w, Math.floor(i / b.w)]), "water", 90); hits.forEach((d) => { if (d.team !== u.team) d.air = 3; }); } }, queen: {},
  power: { after(b, u) { const n = Math.min(u.hp - 1, Math.round(u.max * 0.33)); u.hp -= n; float(b, u, "−" + n, "dmg"); say(b, "It costs you " + n + " health.", "b"); } }, late: { after(b, u) { u.late = true; } },
  sword: { instead(b, u) { u.wards = (u.wards || 0) + 1; u.blade = true; OK(b, u, "A figure of chakra stands around you, and takes the next attack."); } },
  spin: { instead(b, u) { u.wards = Math.max(u.wards || 0, 2); u.spin = true; team(b, "e").filter((d) => dist(d, u) === 1).forEach((d) => shove(b, u, d, 1)); if (pass(u, "wider")) team(b, u.team).filter((q) => q !== u && dist(q, u) === 1).forEach((q) => { q.wards = Math.max(q.wards || 0, 1); }); OK(b, u, "You spin, and nothing gets through."); } },
  ward: warding(1), ward2: warding(2), ward3: warding(3), decoy: doubling(null), double: { instead(b, u, m) { doubling(m.arg).instead(b, u, m); } },
  givelife: { can: (b, u) => pals(b, u), instead(b, u, m, x, y) { const d = unitAt(b, x, y); if (!d || d === u) return; const n = Math.round(d.max * 0.36), c = Math.min(u.hp - 1, Math.round(u.max * 0.1)); d.hp = Math.min(d.max, Math.max(0, d.hp) + n); if (d.down) { d.down = false; d.ct = 30; d.count = 0; } u.hp -= c; float(b, d, "+" + n, "heal"); float(b, u, "−" + c, "dmg"); say(b, "You give " + d.name + " some of your own health. +" + n + " for them, −" + c + " for you.", "g"); } },
  fresh: { instead(b, u, m) { u.wait = Object.fromEntries(Object.entries(u.wait || {}).filter(([, n]) => n - u.turns > 50)); u.wait[m.step] = u.turns + 99; Object.keys(u.cool || {}).forEach((k) => { u.cool[k] = 0; }); OK(b, u, "You change your plan, and are ready for everything again."); } },
  blood: { can: (b, u) => (u.ck < u.ckMax * 0.4 ? null : "You still have enough chakra"), instead(b, u) { const n = Math.min(u.hp - 1, Math.round(u.max * 0.13)); u.hp -= n; u.ck = Math.min(u.ckMax, u.ck + 45); float(b, u, "−" + n, "dmg"); OK(b, u, "You pay with your health, and get 45 chakra.", "+45 CHAKRA"); } },
  closed: { instead(b, u) { u.fast = u.turns + 2; u.tireNext = true; OK(b, u, "Nobody can feel your chakra. No enemy can aim at you for two rounds."); } },
  grow: { instead(b, u) { u.hard = { mult: 1.45, till: u.turns + 2, root: true }; u.shield = (u.shield || 0) + Math.round(u.max * 0.16); OK(b, u, "You are as tall as a house. For two turns you hit harder, and you have a shield."); } },
  pills: { instead(b, u) { u.hard = { mult: 1.65, till: u.turns + 3, toll: true }; if (!u.empty) u.ck = u.ckMax; OK(b, u, "You swallow the pills. For three turns you hit much harder."); } },
  slowfire: { instead(b, u) { u.hard = { mult: 1, till: u.turns + 3, pierce: true, root: true }; u.still = null; OK(b, u, "Your body burns from the inside. For three turns a guard does not stop your attacks."); } },
  boil: { instead(b, u) { u.hard = { mult: 1.3, till: u.turns + 3, pierce: true }; u.fx.thorn = 4; OK(b, u, "Steam comes from your skin. For three turns you hit harder, and whoever hits you is burned."); } },
  wolf: { instead(b, u) { u.hard = { mult: 1.3, till: u.turns + 3, nonin: true }; u.two = 2; OK(b, u, "You and your dog are one animal for three turns. You hit harder, and act twice now."); } },
  shark: { instead(b, u) { u.hard = { mult: 1.3, till: u.turns + 3, legs: 2 }; u.move += 2; u.fx.thorn = 4; OK(b, u, "You are half a shark for three turns. You hit harder and move further."); } }, coat: { instead(b, u) { u.hard = { mult: 1, till: u.turns + 3, legs: 2 }; u.move += 2; u.fx.thorn = 4; OK(b, u, "Lightning runs over your skin for three turns. You move further, and whoever hits you is hurt."); } },
  living: { instead(b, u) { u.hard = { mult: 1.05, till: u.turns + 3, drink: true }; OK(b, u, "The sword grows into your hand. For three turns you get health back with every hit."); } }, thorns: { instead(b, u) { u.fx.thorn = 3; u.hard = { mult: 1, till: u.turns + 2, root: true }; u.fx.pin = 0; OK(b, u, "You spin, and there is a blade on every side."); } },
  kingstaff: { instead(b, u) { u.fx.thorn = 4; u.staff = u.turns + 2; u.wards = Math.max(u.wards || 0, 1); OK(b, u, "The king of the monkeys is a staff in your hands. Your blows reach further."); } },
  steel: { instead(b, u) { u.steel = u.turns; OK(b, u, "Your skin is steel. You are hardly hurt until your next turn."); } }, steel3: { instead(b, u) { u.steel = u.turns + 2; OK(b, u, "Your skin is steel, and stays like that."); } }, black: { instead(b, u) { u.steel = u.turns; u.black = u.turns; OK(b, u, "Your skin turns black."); } },
  control: { instead(b, u, m, x, y) { OPS.wrong.instead(b, u, m, x, y); } }, mark: { instead(b, u) { let n = 0; team(b, "e").filter((d) => dist(d, u) <= 5).forEach((d) => { n += 1; d.fx.mark = Math.max(d.fx.mark || 0, 2); float(b, d, "SEEN", "word"); }); say(b, n ? "Now all of you see them." : "There is nobody near enough.", n ? "g" : "n"); } },
  dog: ally(1, { n: "Your dog", f: 0.34, hp: 0.75 }), monkey: ally(1, { n: "Your monkey", f: 0.55 }), pack: ally(3, { n: "Wild wolf", f: 0.2, hp: 0.4 }), figure: ally(1, { n: "Ice figure", f: 0.5 }), giant: ally(1, { n: "Clay figure", f: 0.5, burst: 1 }),
  fly: { tile: (b, u, x, y) => free(b, x, y), instead(b, u, m, x, y) { const q = b.units.find((z) => z !== u && z.team === u.team && alive(z) && dist(z, u) === 1); u.x = x; u.y = y; const c = q && near(b, x, y, 1, (a, e) => free(b, a, e))[0]; if (c) { q.x = c[0]; q.y = c[1]; } OK(b, u, c ? "You are there, and " + q.name + " is with you." : "You are there."); } },
  blink: { tile: (b, u, x, y) => free(b, x, y), instead(b, u, m, x, y) { u.x = x; u.y = y; OK(b, u, "You are somewhere else."); } }, blaststep: { tile: (b, u, x, y) => free(b, x, y), instead(b, u, m, x, y) { const l = team(b, "e").filter((d) => dist(d, u) === 1); l.forEach((d) => shove(b, u, d, 2)); u.x = x; u.y = y; OK(b, u, "The explosion throws you through the air."); } },
  /* the releases and the professions */
  blaze: { after(b, u, m, hits, from, tiles) { paint(b, tiles, "fire", 50); } }, wet: { after(b, u, m, hits, from, tiles) { paint(b, tiles, "water", 80); } }, smoke: { instead(b, u, m, x, y) { paint(b, near(b, x, y, 1, () => true).concat([[x, y]]), "mist", 40); OK(b, u, "Smoke rises, and nobody can see through it."); } },
  clear: { instead(b, u) { let n = 0; near(b, u.x, u.y, 5, () => true).concat([[u.x, u.y]]).forEach(([x, y]) => { const t = at(b, x, y); if (t && t.a && t.a.team !== u.team) { t.a = null; n += 1; } }); team(b, "e").forEach((d) => { d.fx.evade = 0; }); if (b.weather === "fog") b.weather = null; OK(b, u, n ? "The wind takes the mist away, and there they are." : "The wind clears the air."); } },
  aloft: { instead(b, u) { u.steel = u.turns + 1; u.aloft = u.turns + 1; OK(b, u, "You are standing on the air, where hardly anything can hurt you."); } }, raise: { instead(b, u, m, x, y) { at(b, x, y).h += 2; const d = unitAt(b, x, y); OK(b, u, d ? "The ground lifts " + (d.hero ? "you" : d.name) + " up." : "The ground rises."); } },
  under: { instead(b, u) { u.fast = u.turns + 1; u.dug = true; OK(b, u, "You sink into the ground. No enemy can aim at you."); } },
  current: { can: (b, u) => (team(b, "e").some((d) => wetTile(at(b, d.x, d.y))) ? null : "No enemy stands in water"), instead(b, u) { team(b, "e").filter((d) => wetTile(at(b, d.x, d.y))).forEach((d) => { shove(b, u, d, 2); d.fx.pin = Math.max(d.fx.pin || 0, 2); }); OK(b, u, "The water pulls their feet away."); } },
  mistall: { instead(b, u) { b.weather = "fog"; u.mist = true; OK(b, u, "Mist covers everything. You know where they are."); } },
  cure: { instead(b, u, m, x, y) { const d = unitAt(b, x, y) || u, n = Math.round(d.max * 0.16); ["poison", "poisonN", "bleed", "bleedN", "burn", "chill", "numb", "pin", "seal", "soak", "blind"].forEach((k) => { if (d.fx[k]) d.fx[k] = 0; }); d.hp = Math.min(d.max, d.hp + n); float(b, d, "+" + n, "heal"); OK(b, d, (d.hero ? "You feel" : d.name + " feels") + " better at once."); } },
  clean: { instead(b, u, m, x, y) { const d = unitAt(b, x, y) || u; ["poison", "poisonN", "bleed", "bleedN", "burn", "chill", "numb", "pin", "seal", "soak", "blind"].forEach((k) => { if (d.fx[k]) d.fx[k] = 0; }); OK(b, d, (d.hero ? "You are" : d.name + " is") + " free of poison, cold and burns."); } },
  savelife: { after(b, u, m, hits) { const n = Math.min(u.hp - 1, Math.round(u.max * 0.2)); void hits; u.hp -= n; float(b, u, "−" + n, "dmg"); say(b, "It costs you " + n + " health.", "b"); } },
  mine: { tile: (b, u, x, y) => free(b, x, y), instead(b, u, m, x, y) { at(b, x, y).trap = { k: m.arg, by: u.id }; OK(b, u, { seal: "The seal is on the ground, and you can hardly see it.", wire: "The wire is stretched.", bomb: "The paper bomb is hidden." }[m.arg]); springs(b); } },
  lockall: { after(b, u, m, hits) { hits.forEach((d) => { if (!alive(d)) return; d.kit = (d.kit || []).filter((q) => !["nin", "gen"].includes(q.kind)); d.weaving = null; b.casts = b.casts.filter((c) => c.kind || c.u !== d.id); say(b, d.name + " cannot use ninjutsu or illusions anymore.", "e"); float(b, d, "SEALED", "word"); }); } },
  freeing: { instead(b, u, m, x, y) { const d = unitAt(b, x, y) || u; d.fx.pin = 0; d.fx.stun = 0; d.still = null; OK(b, d, (d.hero ? "You are" : d.name + " is") + " free again."); } },
  duel: { instead(b, u, m, x, y) { const d = unitAt(b, x, y); if (!d) return; u.duel = { with: d.id, till: u.turns + 3 }; d.duel = { with: u.id, till: u.turns + 3 }; OK(b, u, "You challenge " + d.name + ". Everybody else keeps out of it."); } },
  screen: { instead(b, u, m, x, y) { const d = unitAt(b, x, y); if (!d) return; u.screen = d.id; OK(b, u, "You hold " + d.name + " in front of you."); } }, take: { instead(b, u) { u.take = { hp: u.hp + (u.shield || 0) }; OK(b, u, "You stand still, and let them hit you. You will give it back."); } },
  paint: { instead(b, u, m, x, y) { const d = unitAt(b, x, y); if (!d) return; d.fx.mark = Math.max(d.fx.mark || 0, 4); d.fx.evade = 0; OK(b, d, "Everybody can see " + d.name + " now."); } },
  shot: { can: (b, u) => (team(b, u.team).some((q) => q !== u && q.kind !== "civil") ? null : "Nobody is with you"), instead(b, u, m, x, y) { const d = unitAt(b, x, y), q = d && team(b, u.team).filter((z) => z !== u && z.kind !== "civil").sort((p, z) => dist(p, d) - dist(z, d))[0]; if (!q) return; say(b, "You point at " + d.name + ", and " + q.name + " attacks at once.", "g"); strike(b, q, d, { name: "the shot you called", kind: "tai", pow: 34, cost: 0, roles: [], sure: true, answer: true }, {}); } },
  vanish: { instead(b, u) { u.fast = u.turns + 1; OK(b, u, "You have disappeared. No enemy can aim at you."); } }, clonestep: { tile: (b, u, x, y) => free(b, x, y), instead(b, u, m, x, y) { u.x = x; u.y = y; u.copy = { fx: null }; OK(b, u, "They are looking at your clone."); } },
  animal: ally(1, { n: "Your animal", f: 0.5 }), ink: ally(1, { n: "Ink tiger", f: 0.42 }),
  terms: { needs: (d) => d.hp > 0 && d.hp < d.max / 3, why: "They have to be badly wounded before they listen", instead(b, u, m, x, y) { const d = unitAt(b, x, y), ok = roll(d.boss ? 30 : 60); if (!ok) { say(b, d.name + " listens to you, and says no.", "n"); float(b, d, "NO", "word"); return; } say(b, d.name + " puts down the weapon and leaves.", "e"); d.hp = 0; float(b, d, "I GIVE UP", "word"); settleFallen(b, null, d); } },
  courage: { instead(b, u) { team(b, u.team).forEach((q) => { q.poise = 0; q.fx.fear = 0; q.shield = (q.shield || 0) + Math.round(q.max * 0.08); }); OK(b, u, "Your whole squad has its Composure back, and a small shield."); } }, calm: { instead(b, u, m, x, y) { const d = unitAt(b, x, y) || u; d.poise = 0; ["fear", "held", "blind", "stun"].forEach((k) => { d.fx[k] = 0; }); OK(b, d, (d.hero ? "You breathe" : d.name + " breathes") + " calmly again."); } },
  weak: { instead(b, u, m, x, y) { const d = unitAt(b, x, y); if (!d) return; d.guard = false; d.fx.def = 0; d.fx.sunder = Math.max(d.fx.sunder || 0, 3); OK(b, d, "You tell the others where " + d.name + " is weak."); } },
  sleep: { instead(b, u) { team(b, "e").filter((d) => dist(d, u) <= 2).forEach((d) => holdOn(b, u, d, "ASLEEP", false)); } },
  coldall: { instead(b, u) { team(b, "e").forEach((d) => { d.fx.chill = Math.max(d.fx.chill || 0, 4); }); OK(b, u, "It is freezing. Every enemy is slower."); } }, snow: { instead(b, u) { b.weather = "fog"; OPS.coldall.instead(b, u); say(b, "It snows so heavily that nobody can see further than four tiles.", "n"); } },
  storm: { instead(b, u) { b.hang = { k: "storm", n: 3, by: u.id }; OK(b, u, "The sky gets dark. For three turns lightning strikes your enemies."); } }, sun: { instead(b, u) { b.hang = { k: "sun", n: 3, by: u.id }; OK(b, u, "It is as hot as in the desert. For three turns the heat costs every enemy health."); } },
};
const MOVABLE = (m) => !!m && ["nin", "tai"].includes(m.kind) && (m.pow || 0) > 0;
const muddy = (b, l) => l.forEach(([x, y]) => { const t = at(b, x, y); if (stand(t) && !TERRAIN[t.k].wet) t.k = "m"; });
const pals = (b, u) => (b.units.some((q) => q !== u && q.team === u.team && alive(q)) ? null : "Nobody is with you");
const rock = (b, u) => near(b, u.x, u.y, 1, (x, y) => !!TERRAIN[at(b, x, y).k].soft && !!TERRAIN[at(b, x, y).k].tall)[0];
/* the second layer: whoever breaks out of the first one is caught again, once in a fight */
const second = (b, u, d) => { if (knows(u, "Genjutsu:A2") && !u.layer) { u.layer = true; d.fx.held = Math.max(d.fx.held || 0, 2); say(b, "Behind the first illusion there is another one.", "g"); } };
export function woke(b, u) { const h = b.units.find((q) => q.hero); if (u.team === "e" && knows(h, "Genjutsu:A2") && !h.layer && !(u.fx.held > 0)) { h.layer = true; u.fx.held = 1; float(b, u, "STILL UNDER", "word"); say(b, u.name + " breaks out, and is in another illusion.", "g"); } }

/* ---------- around a technique ---------- */
export function lift(b, u, m) {
  const r = { mult: 1, wide: false, pierce: false, nature: null }; if (u.boost && tech(m)) { r.mult *= u.boost.mult; r.nature = u.boost.nature; u.boost = null; } if (u.body > 0 && m.kind === "tai") r.mult *= 1.25; if (m.op === "all") r.mult *= cl(0.6 + (u.paid || 40) / 90, 0.7, 2.2);
  if (u.hard) { if (["tai", "ken", "wep"].includes(m.kind) || u.hard.drink) r.mult *= u.hard.mult; if (u.hard.pierce) r.pierce = true; }
  if (u.hero && ["tai", "ken", "wep"].includes(m.kind)) { r.mult *= (pass(u, "forged") ? 1.1 : 1) * (pass(u, "masterpiece") ? 1.06 : 1); if (pass(u, "masterpiece")) r.pierce = true; if (u.take) { r.mult *= 1 + Math.min(0.75, (Math.max(0, u.take.hp - u.hp - (u.shield || 0)) / u.max) * 1.9); u.take = null; } }
  if (m.kind === "nin" && m.pow && u.kept) { u.kept = false; r.mult *= 1.5; }
  if (u.boned && m.step && m.step.startsWith("Kaguya:")) r.mult *= 1.2;
  if (m.kind === "nin" && m.nature) { if (pass(u, "combo") && u.lastNat && u.lastNat !== m.nature) r.mult *= 1.2; u.lastNat = m.nature; }
  if (m.kind === "nin" && m.pow) { if (u.built) { if (u.built >= u.turns) r.mult *= 1.9; u.built = 0; } if (u.wide) { r.wide = true; r.mult *= 0.66; u.wide = false; } if (u.over) { r.pierce = true; r.mult *= 1.33; u.over = false; } } return r;
}
export const spares = (u, m) => knows(u, "Control:M") || pass(u, "safe") || (!!m.step && ["spare", "root", "ring", "flood", "dry", "dome", "queen", "swamp", "power", "wood", "room"].includes(m.op));
/* the release that suits an enemy best, for somebody who knows all of them */
export const suited = (a, d, m) => { if (m.kind !== "nin" || !m.nature || !pass(a, "suit")) return m; const n = (a.natures || []).slice().sort((x, y) => natMult(y, d.nature, d.natures) - natMult(x, d.nature, d.natures))[0]; return n && natMult(n, d.nature, d.natures) > natMult(m.nature, d.nature, d.natures) ? { ...m, nature: n } : m; };
export function outOfTheWay(b, u, hits) { const h = b.units.find((q) => q.hero); if (u.team !== "e" || !knows(h, "Speed:B2") || h.carried || !hits.includes(h)) return hits; const q = hits.find((x) => x !== h && x.team === "p" && dist(x, h) === 1); if (!q) return hits; h.carried = true; float(b, h, "GONE", "word"); say(b, "You take " + q.name + " and are out of it before it lands.", "e"); return hits.filter((x) => x !== h && x !== q); }
export function ground(b, tiles, nature) { if (nature && GROUND_OF[nature]) paint(b, tiles, GROUND_OF[nature], 40); }

/* ---------- one hit ---------- */
export function dodge(b, a, d, m) {
  const phys = ["tai", "ken", "wep"].includes(m.kind), side = d.team === "p" ? "g" : "b", stop = (t, w) => { float(b, d, w, "word"); say(b, t, side); return { miss: true }; };
  if (a.team === "e" && ["nin", "tai"].includes(m.kind) && m.pow > 0 && m.name !== "Strike" && !m.thrown) b.lastFoe = { name: m.name, kind: m.kind, pow: m.pow, nature: m.nature || null, roles: m.roles, tier: m.tier };
  if (a.team !== d.team && !m.answer) {
    if (pass(a, "track") || (pass(a, "blood") && d.fx.bleed > 0)) d.fx.evade = 0;
    if (d.steel >= d.turns && phys) return d.aloft >= d.turns ? stop(a.name + " cannot reach you up there.", "TOO HIGH") : stop(a.name + ": " + m.name + " hits steel.", "STEEL"); if (d.black >= d.turns && m.nature !== "Lightning") return stop(m.name + " does nothing to black steel.", "BLACK STEEL");
    if ((d.duel && d.duel.till > (unit(b, "hero") || d).turns && d.duel.with !== a.id && b.units.some((q) => q.id === d.duel.with && alive(q)))) return stop(a.name + " keeps out of the duel.", "A DUEL");
    if (d.screen) { const q = unit(b, d.screen); d.screen = null; if (q && alive(q) && q !== a && dist(q, d) <= 1) { const r = stop("The attack hits " + q.name + " instead of you.", "HUMAN SHIELD"); strike(b, a, q, { ...m, sure: true, answer: true }, {}); return r; } }
    if (m.kind === "gen" && pass(d, "mind")) return stop("The illusion does nothing to you.", "CALM"); if (d.hero && pass(d, "notes") && tech(m) && !(d.seenOnce || []).includes(a.id)) { d.seenOnce = (d.seenOnce || []).concat([a.id]); return stop("You have read about " + m.name + ", and step aside.", "KNOWN"); }
    if (m.kind === "nin" && d.sip > 0 && !m.sure) { d.sip -= 1; const n = Math.round(10 + (m.cost || 12) * 0.8); d.ck = Math.min(d.ckMax, d.ck + n); const r = stop((d.hero ? "You swallow " : d.name + " swallows ") + m.name + ". +" + n + " chakra.", "SWALLOWED"); if (d.sipBack) strike(b, d, a, { ...m, pow: Math.round((m.pow || 0) * 0.8), cost: 0, sure: true, answer: true, fitted: 0 }, {}); return r; }
    if (d.windy > d.turns - 1 && (m.thrown || m.kind === "wep" || /shuriken|kunai|senbon|needle/i.test(m.name)) && roll(70)) return stop("The wind around " + (d.hero ? "you" : d.name) + " throws it aside.", "BLOWN AWAY");
    if (m.kind === "nin" && pass(d, "catchscroll") && !d.scrolled) { d.scrolled = true; d.kept = true; return stop("You catch " + m.name + " in a scroll.", "IN THE SCROLL"); }
    if (d.take && phys) return null; if (phys && pass(d, "parry") && roll(25)) return stop("You turn the blow aside.", "PARRIED");
    if (d.wards > 0) { d.wards -= 1; const r = stop("The attack on " + (d.hero ? "you" : d.name) + " is stopped.", "STOPPED"); if (d.blade && dist(a, d) <= 2) { d.blade = false; strike(b, d, a, { name: "The sword", kind: "nin", pow: 46, cost: 0, roles: [], sure: true, answer: true }, {}); } return r; }
    if (d.copy) { const fx = d.copy.fx; d.copy = null; if (fx === "poison") { a.fx.poison = 3; a.fx.poisonN = Math.max(1, a.fx.poisonN || 0); } if (fx === "bleed") { a.fx.bleed = 3; a.fx.bleedN = Math.max(1, a.fx.bleedN || 0); } if (fx === "stuck") a.fx.pin = Math.max(a.fx.pin || 0, 2); const res = stop(a.name + " hits a copy." + (fx === "boom" ? " It explodes." : fx === "poison" ? " " + a.name + " is poisoned." : fx === "bleed" ? " " + a.name + " is cut." : fx === "stuck" ? " " + a.name + " is stuck in it." : ""), "A COPY"); if (fx === "boom") strike(b, d, a, { name: "The clone", kind: "nin", pow: 44, cost: 0, roles: ["rattle"], sure: true, answer: true }, {}); return res; }
    if (d.wary > d.turns && roll(50)) return stop("You had seen it coming.", "SEEN"); if (a.known && roll(25)) return stop("You know how " + a.name + " thinks, and are not there anymore.", "KNOWN");
    if (m.kind === "gen" && pass(d, "mirrorgen") && !d.sentBack) { d.sentBack = true; a.fx.held = Math.max(a.fx.held || 0, 2); return stop("The illusion goes back to " + a.name + ".", "SENT BACK"); }
    if (m.nature === "Lightning" && pass(d, "catchbolt") && !d.bolt) { d.bolt = true; d.ck = Math.min(d.ckMax, d.ck + 30); return stop("You catch the lightning, and it is yours now. +30 chakra.", "CAUGHT"); }
    if (m.kind === "nin" && pass(d, "cutnin") && !d.cutOnce) { d.cutOnce = true; return stop("You cut " + m.name + " in half before it reaches you.", "CUT"); }
    if (m.kind === "nin" && (pass(d, "mirrornin") || pass(d, "mirrorhalf")) && !d.bounced) { const all = pass(d, "mirrornin"); d.bounced = true; const r = stop(m.name + (all ? " bounces off your crystal." : " is sent back to whoever used it."), "REFLECTED"); strike(b, d, a, { ...m, pow: Math.round((m.pow || 0) * (all ? 1 : 0.5)), name: m.name, cost: 0, sure: true, answer: true }, {}); return r; }
    if (phys && pass(d, "catch") && !d.trapped) { d.trapped = true; const r = stop("You catch the weapon of " + a.name + " and do not let go.", "CAUGHT"); holdOn(b, d, a, "HELD", false); return r; }
  }
  if (a.team === d.team || !d.steps) { const h = b.units.find((q) => q.hero); if (a.team === "e" && d.team === "p" && !d.hero && !d.ghost && alive(h) && (knows(h, "Speed:B1") || pass(h, "saver")) && !h.saved && dist(h, d) <= 3 && forecast(b, a, d, m).kill) { h.saved = true; float(b, h, "IN TIME", "word"); say(b, "You are in front of " + d.name + " before it lands.", "e"); return { to: h, mult: 0.5 }; } return null; }
  if (phys && knows(d, "Hozuki:0") && m.nature !== "Lightning" && !(d.wetAt > d.turns)) { d.wetAt = d.turns + 3; return stop(a.name + ": " + m.name + " goes through water.", "WATER"); }
  if (phys && dist(a, d) === 1 && knows(d, "Strength:M") && !(d.bareAt > d.turns)) { d.bareAt = d.turns + 4; const r = stop("You catch it with your bare hands, and throw " + a.name + " back.", "CAUGHT"); shove(b, d, a, 2); return r; }
  if (knows(d, "Taijutsu:B2")) { d.read2 = d.read2 || {}; const n = (d.read2[a.id] || 0) + 1; d.read2[a.id] = n > 2 ? 0 : n; if (n > 2) return stop("You know by now how " + a.name + " moves. " + m.name + " misses.", "READ"); }
  if (d.trap && dist(a, d) === 1) { d.trap = false; say(b, a.name + " attacks you, as you had planned.", "g"); strike(b, d, a, { name: "Your answer", kind: "tai", pow: 48, cost: 0, roles: [], sure: true }, {}); if (!alive(a)) return { miss: true }; }
  return null;
}
export function missed(b, a, d, m) { if (!m.answer && d.steps && alive(d) && alive(a) && a.team !== d.team && dist(a, d) === 1 && knows(d, "Taijutsu:B1") && !d.still) { say(b, "You hit back at once.", "g"); strike(b, d, a, { name: "Counter", kind: "tai", pow: 22, cost: 0, roles: [], answer: true }, {}); } if (a.steps && a.paid > 0 && knows(a, "Control:B2") && !a.saved2) { const n = Math.round(a.paid * 0.7); a.ck = Math.min(a.ckMax, a.ck + n); a.saved2 = true; float(b, a, "+" + n + " CHAKRA", "word"); } }
export function landed(b, a, d, m) { d.hitAt = b.time; if (a.steps && d.hp <= 0 && a.paid > 0 && knows(a, "Control:B1") && !a.saved2) { const n = Math.round(a.paid * 0.5); a.ck = Math.min(a.ckMax, a.ck + n); a.saved2 = true; float(b, a, "+" + n + " CHAKRA", "word"); } if (m && m.nature === "Lightning" && !m.answer && pass(a, "conduct") && wetTile(at(b, d.x, d.y))) team(b, "e").filter((q) => q !== d && dist(q, d) <= 4 && wetTile(at(b, q.x, q.y))).forEach((q) => strike(b, a, q, { name: "The current in the water", kind: "nin", nature: "Lightning", pow: 22, cost: 0, roles: ["numb"], sure: true, answer: true }, {}));
  if (a.body > 0 || (pass(a, "hitmove") && m && ["tai", "ken", "wep"].includes(m.kind))) b.extra = 1; if (a.hard && a.hard.drink && d.team !== a.team) { const n = Math.round(a.max * 0.07); a.hp = Math.min(a.max, a.hp + n); float(b, a, "+" + n, "heal"); } if (pass(a, "sip") && d.team !== a.team && a.hp < a.max) { const n = Math.max(1, Math.round(a.max * 0.06)); a.hp = Math.min(a.max, a.hp + n); float(b, a, "+" + n, "heal"); }
  if (a.hero && d.hp <= 0 && d.team === "e" && pass(a, "again") && a.againAt !== a.turns) { a.againAt = a.turns; b.acted = false; b.oncemore = true; say(b, "You are not finished yet. You can act again.", "e"); }
  if (m && a.hero && d.hp > 0 && d.team === "e" && pass(a, "pass") && !m.answer && (m.roles || []).includes("push")) { const q = team(b, a.team).find((x) => x !== a && dist(x, d) === 1); if (q) { say(b, q.name + " was waiting there.", "g"); strike(b, q, d, { name: "a second hit", kind: "tai", pow: 24, cost: 0, roles: [], sure: true, answer: true }, {}); } } }
export function burst(b, u) { if (!u.steam || u.burst) return; u.burst = true; const l = near(b, u.x, u.y, 1, () => true); flash(b, l, "#d8e4e6", "burst", u); l.forEach(([x, y]) => { const d = unitAt(b, x, y); if (d && alive(d) && d.team !== u.team) { d.hp -= u.steam; float(b, d, "−" + u.steam, "dmg"); say(b, "The copy bursts. " + d.name + " is burned. " + u.steam + ".", "g"); settleFallen(b, null, d); } }); paint(b, l.concat([[u.x, u.y]]), "mist", 40); }

/* ---------- a turn ---------- */
/* whether an enemy can aim at somebody */
export const seesYou = (u, q) => !(q.team !== u.team && q.fast > q.turns) && !(q.hero && u.team === "e" && (u.noSee || q.fast > q.turns || (knows(q, "Control:C2") && !q.openly && q.turns < 3)));
export const show = (b, u) => { if (!u.hero) return; u.openly = true; b.units.forEach((q) => { q.noSee = false; }); };
/* returns true if they lose this turn */
export function turnStart(b, u) {
  u.saved2 = false; u.tired = !!u.tireNext; u.tireNext = false; if (u.two) u.two = 0; if (u.built && u.built < u.turns) u.built = 0; if (u.body > 0) { u.body -= 1; u.fx.pin = 0; } if (u.trap) u.trap = false; b.extra = 0; if (u.empty) u.ck = 0;
  if (u.spin) { u.spin = false; u.wards = 0; } if (u.staff >= u.turns) u.wards = Math.max(u.wards || 0, 1);
  if (u.hard && u.hard.till <= u.turns) { const h = u.hard; u.hard = null; if (h.legs) u.move -= h.legs; if (h.toll) { const n = Math.min(u.hp - 1, Math.round(u.max * 0.2)); u.hp -= n; u.tired = true; float(b, u, "−" + n, "dmg"); say(b, "The pills stop working. You lose " + n + " health, and cannot use a technique in this turn.", "b"); } }
  if (u.dug) rises(b, u);
  if (u.air > 0) { u.air -= 1; const n = Math.max(3, Math.round(u.max * (u.boss ? 0.035 : 0.06))); u.hp -= n; float(b, u, "−" + n, "dmg"); say(b, u.name + " cannot breathe. " + n + ".", "g"); settleFallen(b, null, u); if (!alive(u)) return true; }
  if (u.hero && b.hang) { const h = b.hang; h.n -= 1; const l = team(b, "e"); if (l.length) { if (h.k === "storm") { const d = l.slice().sort((p, q) => (q.fx.soak || 0) - (p.fx.soak || 0) || Math.random() - 0.5)[0], n = Math.round(u.nin * 0.42 + 12); d.hp -= n; flash(b, [[d.x, d.y]], "#c9a6ff", "burst", d); float(b, d, "−" + n, "dmg"); say(b, "Lightning strikes " + d.name + ". " + n + ".", "g"); settleFallen(b, u, d); } else l.forEach((d) => { const n = Math.round(u.nin * 0.24 + 7); d.hp -= n; float(b, d, "−" + n, "dmg"); settleFallen(b, u, d); }); if (h.k === "sun") say(b, "The heat costs every enemy health.", "g"); } if (h.n < 1) b.hang = null; if (b.over) return true; }
  if (knows(u, "Hozuki:B1") || u.body > 0 || pass(u, "rooted") || (u.hard && u.hard.root)) u.fx.pin = 0;
  if (u.choke) { const q = unit(b, u.choke.by); if (!alive(q) || (q.hitAt || 0) > (u.choke.hit || 0) || u.choke.n < 1) { u.choke = null; say(b, "The shadow lets go of " + u.name + ".", "n"); } else { const n = Math.max(4, Math.round(u.max * (u.boss ? 0.05 : 0.08))); u.choke.n -= 1; u.hp -= n; float(b, u, "−" + n, "dmg"); say(b, "The shadow closes around " + u.name + "'s neck. " + n + ".", "g"); settleFallen(b, q, u); if (!alive(u)) return true; } }
  if (u.still) { const k = u.still.k; u.still = null; u.freeTill = u.turns + (u.boss ? 3 : 2); say(b, u.name + (k === "AFRAID" ? " cannot move for fear." : " is held, and cannot do anything."), u.team === "e" ? "g" : "b"); return true; }
  if (u.bluffed) { u.bluffed = false; u.freeTill = u.turns + 2; u.guard = true; say(b, u.name + " guards against something that is not coming.", "g"); float(b, u, "GUARD", "word"); return true; }
  if (u.hero && (knows(u, "Intellect:0") || u.wary > u.turns || (pass(u, "ahead") && u.turns < 2))) { const d = team(b, "e").filter((q) => q.turns >= 2 && !q.still).sort((p, q) => dist(u, p) - dist(u, q))[0]; if (d) { let p = null; try { p = think(b, d, null, true); } catch (e) { p = null; } const o = p && p.act && p.act.m && unitAt(b, p.act.x, p.act.y); say(b, d.name + (p && p.act && p.act.m ? " is going to use " + p.act.m.name + (o ? " on " + (o.hero ? "you" : o.name) : "") + ", if nothing changes." : " is going to wait."), "e"); } }
  return false;
}
/* one more tile after everything else */
export const extraMove = (b, u) => !!u && u.hero && b.active === u.id && (b.extra > 0 || (b.acted && knows(u, "Speed:0") && !b.again)) && !(u.fx.pin > 0);
export const usedExtra = (b) => { if (b.extra > 0) b.extra = 0; else b.again = true; };

/* ---------- before the first turn ---------- */
export function prepare(b) {
  const u = b.units.find((q) => q.hero); if (!u || !u.steps || !u.steps.length) return; const mates = b.units.filter((q) => q.team === "p" && q !== u);
  if (knows(u, "Chakra:C2")) { u.ck = u.ckMax; mates.forEach((q) => { q.ckMax += 20; q.ck = q.ckMax; }); }
  if (pass(u, "file") || pass(u, "ahead") || pass(u, "seeall")) { const d0 = b.units.find((q) => q.boss); if (d0) readPlan(b, d0); } if (pass(u, "file")) { const d = b.units.find((q) => q.boss) || team(b, "e")[0]; if (d) d.known = true; } if (pass(u, "late")) team(b, "e").forEach((q) => { q.ct = (q.ct || 0) - 100; }); if (pass(u, "ahead")) u.ct = 200;
  if (pass(u, "field")) { const d = team(b, "e").sort((p, q) => dist(p, u) - dist(q, u))[0]; if (d) near(b, Math.round((u.x + d.x) / 2), Math.round((u.y + d.y) / 2), 2, (x, y) => free(b, x, y) && dist({ x, y }, d) > 1 && dist({ x, y }, u) > 1).filter((_, i) => i % 3 === 0).slice(0, 3).forEach(([x, y]) => { at(b, x, y).trap = { k: "bomb", by: u.id }; }); }
  const early = knows(u, "Nara:2") || pass(u, "first"); if (pass(u, "firsthit")) u.wards = (u.wards || 0) + 1; if (pass(u, "meal")) mates.concat(u).forEach((q) => { q.shield = (q.shield || 0) + Math.round(q.max * 0.1); q.poiseMax = Math.round((q.poiseMax || 0) * 1.25); });
  if (pass(u, "draw")) { const d = team(b, "e").sort((p, q) => dist(u, p) - dist(u, q))[0]; if (d && (dist(u, d) <= 4 || b.w < 12)) { say(b, "Your blade is out before anybody has moved.", "e"); strike(b, u, d, { name: "Quick Draw", kind: "tai", pow: 34, cost: 0, roles: ["bleed"], sure: true, answer: true }, {}); } }
  if (early || knows(u, "Intellect:A2")) { mates.concat(early ? u : []).forEach((q) => { q.ct = Math.max(q.ct, 92); }); say(b, mates.length ? "Everybody on your side knows what to do first." : "You know what to do first.", "g"); }
  if (knows(u, "Intellect:A2")) mates.forEach((q) => { q.shield = (q.shield || 0) + Math.round(q.max * 0.15); });
  if (knows(u, "Speed:A2")) u.ct = Math.max(u.ct || 0, 110);
  if (knows(u, "Kazekari:L1") && !b.rules) { bring(b, u, 1, { n: "Free Puppet", lvl: Math.round((u.puppetLv || 30) * 0.5) }); say(b, "Your Free Puppet has come along by itself.", "g"); }
}
/* guarding, for people with a strong life force */
export function guarded(b, u) { if (!pass(u, "guardheal")) return; const n = Math.round(u.max * 0.05 + u.max * 0.02 * team(b, u.team).filter((q) => q !== u && dist(q, u) === 1).length); u.hp = Math.min(u.max, u.hp + n); float(b, u, "+" + n, "heal"); }
/* once in a fight, somebody gets up again */
export function getsUp(b, u) { if (u.hearts) { u.hearts = 0; u.hp = Math.round(u.max * 0.25); float(b, u, "ANOTHER HEART", "word"); say(b, (u.hero ? "One of your hearts stops, and another one beats on." : "One of " + u.name + "'s hearts stops, and another one beats on."), u.team === "p" ? "e" : "b"); return true; } if (!u.hero || u.stoodUp || !pass(u, "revive")) return false; u.stoodUp = true; u.hp = Math.round(u.max * 0.33); float(b, u, "NOT YET", "word"); say(b, "You were on the ground, and now you are standing again.", "e"); return true; }
export const fixed = (d) => pass(d, "rooted") || !!(d.hard && d.hard.root);
