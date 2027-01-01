/* A fight on the grid. The rules of a hit, composure, illusions, weaving and the ground are the ones in
   combat/; this file adds what a map adds: who goes when, where they stand, which way they face, how
   high they are, what a technique covers, and what happens when somebody is thrown into a wall.

   The fight is one plain object, b:
     mode "grid", w, h, tiles, units[], casts[] (techniques still forming), time, turn, active, log, fx
     p and e are the player's fighter and the leader on the other side, for everything outside the fight.
   advance(b) runs the clock to the next thing that happens. perform(b, ...) is something somebody does. */
import { ask } from "../systems/registry.js";
import { ownWake } from "../combat/boss.js";
import { choosePlan, planHit, planMult, planTurn, shaken } from "./plans.js";
import { lvlOf } from "../world/calendar.js";
import { personFor } from "../combat/foes.js";
import { faceFor } from "../ui/figures.js";
import { opensEye } from "../ui/eyeArt.js";
import { ageOfMate } from "../systems/cell.js";
import { allyOf, comingOf } from "../systems/party.js";

import { bend } from "../core/luck.js";
import { habitsOf } from "../combat/passives.js";
import { EFFECTS, FX_KEYS, REACTIONS, reactionOf } from "../combat/effects.js";
import { ENEMIES, NAMED } from "../data/shinobi.js";
import { MOVES, NC } from "../data/jutsu.js";
import { groundOf, rolesOf } from "../data/skillRoles.js";
import { cl, clone, power, randName, roll } from "../core/helpers.js";
import { ORDERS, cloneLvl, isClones } from "../combat/clones.js";
import { calcDmg, enemyFighter } from "../combat/core.js";
import { rest, rested, restsNow } from "../data/rests.js";
import { FOCUS, after, applyBuff, isBig, limitOf, pay, rulesOf, remember, tick, useItem } from "../combat/fight.js";
import { GROUND, breakFree, down, hit, missHere, multHere, seenOf } from "../combat/rules.js";
import { eachTurn, fallen, opening, phase } from "../combat/traits.js";
import { DIRS, TERRAIN, alive, at, buildBoard, dirTo, dist, free, near, sideOf, stand, unitAt } from "./board.js";
import { AID, THROW, aimOf, covers } from "./shapes.js";
import { OPS, blocked, burst, dodge, ground, landed, lift as lifted, mirror, missed, outOfTheWay, prepare, priceOf, reachOf, show, spares, turnStart, usedExtra, extraMove, fixed, getsUp, guarded, pass, springs, suited, waitOf, woke, knows } from "./steps.js";
import { QUESTS, bind, lift, questState, setDown, setQuest, skyMiss, skyMult, skyOf, sync, wade, weatherFor } from "./field.js";
import { firstName } from "../core/text.js";
import { deedOf } from "../data/deeds.js";
import { unseen } from "./sight.js";
import * as Deeds from "./deeds.js";
import { canCopy, given } from "./guise.js";
import { GATE, gateNo } from "../data/gates.js";
import { gateHolds, gateOf, gatePace, gatesOfFoe, mayOpen } from "../combat/gates.js";
import { openOn, waveOn } from "./gates.js";
import { carried } from "./cloaks.js";

export { alive };
const WAITS = (u, m) => waitOf(u, m);
export const CAST_TICKS = 6;
const HERO_KEYS = ["caught", "lastUsed", "firstGen", "called", "used", "cool"];
const say = (b, t, k) => b.log.push({ t, k: k || "n" });
export const unit = (b, id) => b.units.find((u) => u.id === id);
export const hero = (b) => unit(b, "hero");
export const team = (b, t) => b.units.filter((u) => u.team === t && alive(u));
/* a copy to work on, with p and e pointing at the right people again */
export function openGrid(b0) { const b = clone(b0); b.p = unit(b, "hero"); b.e = unit(b, "boss"); return b; }
export const band = (d) => (d <= 1 ? "close" : d <= 4 ? "mid" : "far");
export const rate = (u) => 7 + (u.spd || 20) / 16 + gatePace(u);

/* ---------- who is here ---------- */
const spot = (b, list) => { const s = list.find(([x, y]) => free(b, x, y)); if (s) return s; const o = near(b, list[0][0], list[0][1], 5, (x, y) => free(b, x, y))[0]; return o || [0, 0]; };
export function place(b, f, t, at2) { const [x, y] = at2 || spot(b, b.starts[t]); const u = { move: 4, jump: 2, ct: 0, turns: 0, mem: {}, fx: {}, ...f, team: t, side: t, x, y, face: t === "p" ? 0 : 2 }; u.move = f.move || Math.round(3 + (u.spd || 20) / 38); u.jump = f.jump || (u.spd >= 60 ? 3 : 2); if (u.kit) u.kit = u.kit.map((m) => Deeds.fit(m, Deeds.skillOf(u))); b.units.push(u); return u; }

const KIT = {
  blade: ["Leaf Whirlwind", "Silent Killing"], medic: ["Mystical Palm Jutsu", "Chakra Scalpel"], scout: ["Dancing Leaf Shadow", "Pressure Point Strike"],
  caster: { Fire: ["Fire Style: Fireball Jutsu", "Fire Style: Phoenix Flower"], Water: ["Water Style: Water Dragon Bullet", "Water Style: Rising Tide"], Wind: ["Wind Style: Great Breakthrough", "Wind Style: Vacuum Bullet"], Earth: ["Earth Style: Mud Wall", "Earth Style: Mountain Uplift"], Lightning: ["Lightning Style: Lightning Blade", "Lightning Style: False Darkness"] },
};
const STRIKE = { name: "Strike", kind: "tai", pow: 14, cost: 0, nature: null, seals: 0 };
const mv = (n) => ({ ...MOVES[n], seals: 0 });
/* somebody on your side who is not you. k says what they are good at */
export function allyFighter(o) {
  const l = o.lvl; const h = String(o.n).split("").reduce((a, x) => a + x.charCodeAt(0), 0); const nature = o.nature || Object.keys(KIT.caster)[h % 5];
  const gates = Math.min(5, Math.max(0, ...(o.moves || []).map(gateNo))); const s = { blade: [1.3, 0.8, 1.1], medic: [0.9, 1, 1], caster: [0.85, 1.3, 0.95], scout: [1.1, 0.9, 0.9], civil: [0.5, 0.5, 0.95], beast: [1.45, 0.8, 1.5], puppet: [1.25, 1, 1], clone: [1, 1, 0.3] }[o.k] || [1, 1, 1];
  const max = Math.round((70 + l * 2.7) * s[2]);
  const own = (o.moves && o.moves.length ? o.moves : o.k === "caster" ? KIT.caster[nature] : KIT[o.k] || []).filter((n) => MOVES[n] && !gateNo(n)), kit = o.kit || own.concat(GATE.slice(1, gates + 1).flatMap((q) => q.arts).filter((n) => !own.includes(n))).map(mv);
  return { ...(gates ? { gates } : {}), ...(o.host ? { host: o.host, bond: o.bond } : {}), name: o.n, kind: o.k, lvl: Math.round(l), hp: max, max, ck: 60 + Math.round(l), ckMax: 60 + Math.round(l), atk: Math.round((14 + l * 1.05) * s[0]), nin: Math.round((14 + l * 1.05) * s[1]), gen: Math.round(10 + l * 0.7), def: Math.round(l * 0.4), eva: Math.round(8 + l * 0.32), spd: Math.round(26 + l * 0.5 + (o.k === "scout" ? 16 : 0)), nature: o.k === "caster" ? nature : null,
    poise: 0, poiseMax: Math.round(40 + l * 0.6), steady: 0, shield: 0, gp: {}, traits: [], style: o.k === "caster" ? "caster" : o.k === "scout" ? "trickster" : "duelist", form: null, formLeft: 0, weak: 0, weaving: null, guard: false, momentum: 0, range: "mid",
    fx: { evade: 0, atk: 0, def: 0, stun: 0, burn: 0, acc: 0, sage: 0, baryon: 0, held: 0, bleed: 0, bleedN: 0, poison: 0, blind: 0, fear: 0, seal: 0, pin: 0, open: 0 },
    kit: o.k === "civil" ? [] : [STRIKE].concat(["beast", "puppet"].includes(o.k) ? [] : [THROW], kit, ["beast", "puppet", "clone"].includes(o.k) ? [] : [AID]), young: !!o.young, shield2: !!o.shield, pair: o.pair || null, slow: !!o.slow, mate: !!o.mate, lookData: o.lookData, ai: !!o.ai || !!o.slow, ghost: !!o.ghost, rel: o.rel };
}
const SQUAD = ["mission", "incident", "canon", "patrol", "folk", "warfront", "crime", "field", "hosthunt"];
/* who comes with you. Later updates can push more: (c, ctx) => [{ n, k, lvl }] */
export const COMPANIONS = [
  /* the ones you chose, or your squad. A sensei fights by themselves, and stays near the back */
  (c, ctx) => (SQUAD.includes(ctx.type) ? comingOf(c).map((p) => { const a = allyOf(c, p); return { ...a, ai: a.sensei, young: ageOfMate(c, p) < 16, lookData: faceFor(c, p), ...carried(p, ageOfMate(c, p)) }; }) : []),
  (c) => (c.guardBattles > 0 ? [{ n: "Your hired sword", k: "blade", lvl: 52 }] : []),
  (c) => (c.reanimated || []).filter((id) => NAMED[id]).slice(0, 2).map((id) => ({ n: NAMED[id].name, k: "blade", lvl: lvlOf(c, id) * 0.72, ai: true })),
  (c) => (c.specialty === "pup" ? [{ n: "Your puppet", k: "puppet", lvl: power(c) * 0.6 + 8 + (habitsOf(c).includes("pup_string") ? 8 : 0) }] : []),
];
/* somebody you are paying takes a place before the last of the squad does */
export const companions = (c, ctx) => { const l = COMPANIONS.map((f) => f(c, ctx || {}) || []), hired = l[1]; const rest = l[0].slice(0, 3 - hired.length).concat(hired, l.slice(2).flat()); return rest.slice(0, 3); };
/* who stands with the leader, by who the leader is */
const FOLLOW = { bandit: ["thug", "bandit"], thug: ["bandit"], genin: ["genin"], chunin: ["genin", "chunin"], hunter: ["chunin"], puppet: ["puppet"], swordsman: ["chunin", "genin"], missing: ["bandit", "chunin"], akatsuki: ["missing"], jonin: ["chunin"], guard: ["chunin"], samurai: ["samurai"], beast: ["beast"], kage: ["guard", "jonin"] };
const ALONE = ["proving", "register", "chunin", "exam", "coup", "waytop", "waykage", "clanchallenge", "bench", "trial", "warden", "madara"];

/* what somebody is called goes with how strong they are: an S beside a Kage is no Genin */
const titleFor = (k, lv) => ENEMIES[["genin", "chunin", "jonin"].includes(k) ? (lv >= 62 ? "jonin" : lv >= 44 ? "chunin" : "genin") : k].name;
/* o: { map, flip, ctx, allies, crowd, adv, rules, lines, opener } */
export function begin(p, e, o) {
  const ctx = o.ctx || {}; const b = { mode: "grid", ...buildBoard(o.map, o.flip), units: [], casts: [], log: [], fx: [], time: 0, turn: 0, active: null, over: false, win: false, ctx, rules: o.rules || null, seq: 0, ...(o.more || {}) };
  const me = place(b, { ...p, id: "hero", hero: true, used: {}, cool: {} }, "p");
  (o.allies || []).forEach((a, i) => place(b, { ...allyFighter(a), id: "ally" + i }, "p"));
  const boss = place(b, { ...e, id: "boss", boss: true, look: e.key }, "e");
  const n = (o.crowd === undefined ? crowdFor(ctx, e, o.allies || []) : o.crowd) + ({ hold: 1, escape: (b.h > 11 ? 1 : 2) + ((o.allies || []).length ? 0 : 1) }[(o.quest || {}).k] || 0);
  /* what the other side brings to match your squad. See ANSWER */
  const H = help(o.allies || []), W = ANSWER[H], PUP = (o.allies || []).some((a) => a.k === "puppet"); b.squad = H; boss.hp = boss.max = Math.round(boss.max * (H ? W.boss : n ? 0.74 : 0.94) * (PUP ? 1.3 : 1));
  for (let i = 0; i < n; i++) {
    const list = FOLLOW[e.key] || (e.nature ? ["chunin", "genin"] : ["bandit"]); const k = list[i % list.length]; const lv = Math.max(12, Math.round(e.lvl * (W.lvl - i * 0.04))); const t = { ...ENEMIES[k], lvl: lv };
    const who = personFor(k, t, { minor: true, village: o.vid, plain: true }), f = enemyFighter(who.tpl, 1, false, { name: who.name || randName(roll(50) ? "m" : "f"), auto: true, title: titleFor(k, lv) }, false, k); f.hp = f.max = Math.round(f.max * W.hp); f.traits = []; f.named = false; f.minor = true; f.band = e.band; f.cut = e.cut; if (e.garb && k !== "beast") f.garb = { vid: e.garb.vid, kind: ["tracker", "blade", "keeper"].filter((q) => q !== e.garb.kind)[i % 2] }; f.kit = f.kit.filter((m) => !m.big).slice(0, 4);
    place(b, { ...f, id: "foe" + i, look: k }, "e");
  }
  b.units.forEach((u) => { if (u.team === "e") { u.kit = u.kit.concat(u.kit.some((m) => aimOf(m, u).r >= 3) ? [] : [{ ...THROW, pow: Math.round(u.atk * 0.55) }]); u.ck = u.ckMax = 999; } u.ct = Math.round(Math.random() * 30 + (u.spd || 20) * 0.3); });
  me.ct += (me.luck || 0) * 5 + (me.swift || 0); if (o.adv > 0) me.ct = 90; if (o.adv < 0) boss.ct = 90;
  if (b.rules) { const R = b.rules; if (R.ck) me.ck = Math.round(me.ckMax * R.ck); if (R.hp) me.hp = Math.round(me.max * R.hp); if (R.style) boss.style = R.style; if (R.ground) { b.units.length && b.tiles.forEach((t) => { if (stand(t)) t.g = { k: R.ground, until: 1e9 }; }); } }
  b.weather = b.rules || ctx.type === "proving" ? null : o.weather === undefined ? weatherFor(o.map.id, o.vid) : o.weather; b.p = me; b.e = boss; b.goal = n && !ctx.rout ? "leader" : "rout";
  (o.lines || []).forEach((l) => b.log.push(l)); say(b, o.map.n + ". " + o.map.d, "n");
  if ((o.allies || []).length) say(b, (o.allies || []).map((a) => a.n).join(", ").replace(/, ([^,]*)$/, " and $1") + ((o.allies || []).length > 1 ? " are" : " is") + " with you.", "g");
  if (b.weather) say(b, skyOf(b).n + ". " + skyOf(b).d, "n");
  if (o.quest) setQuest(b, o.quest, { name: o.quest.n || randName(o.quest.g || (roll(50) ? "m" : "f")), make: (nm, at3) => place(b, { ...allyFighter({ n: nm, k: "civil", lookData: o.quest.look, young: o.quest.young, lvl: Math.max(14, Math.round((e.lvl || 30) * 0.8)), ai: true }), style: "caster", id: "vip" }, "p", at3) });
  if (n) say(b, "Bring down " + boss.name + " and the rest will run.", "e");
  const v = view(b, me, boss); opening(v); stash(b, v); if (v.field) paint(b, near(b, boss.x, boss.y, 2, () => true), v.field.k, 40); v.log.forEach((l) => b.log.push(l));
  choosePlan(b, boss, o.vid, !!e.named && !e.auto); prepare(b);
  /* there is usually something lying about */
  if (ctx.type !== "proving" && roll(bend(55, me.luck || 0))) { const c = near(b, (b.w >> 1) - 1 + Math.round(Math.random() * 2), (b.h >> 1) - 1 + Math.round(Math.random() * 2), 3, (x, y) => free(b, x, y))[0]; if (c) at(b, c[0], c[1]).loot = true; }
  return b;
}
export function crowdFor(ctx, e, allies) { if (ALONE.includes(ctx.type) || (ctx.rules || {}).solo || ["beastRaw", "classmate"].includes(e.key)) return 0; const h = help(allies); if (!h && allies.some((a) => a.k === "puppet")) return 1; return h ? ANSWER[h].more : e.lvl >= 40 && roll(45) ? 1 : 0; }
/* How the other side answers a squad of one, two or three: how many come, how strong and how healthy they are,
   and how much healthier the leader is. A teammate must always be worth having: npm run balance checks it. */
export const ANSWER = [{ more: 0, lvl: 0.48, hp: 0.34, boss: 1, press: 0.57 }, { more: 1, lvl: 0.74, hp: 0.78, boss: 1.04, press: 0.48 }, { more: 2, lvl: 0.75, hp: 0.6, boss: 1.32, press: 0.75 }, { more: 3, lvl: 0.77, hp: 0.62, boss: 1.55, press: 0.8 }];
/* a puppet or a copy is part of whoever moves it, so it brings no answer of its own */
export const help = (l) => Math.min(3, l.filter((a) => !["puppet", "clone"].includes(a.k)).length);

/* ---------- borrowing the rules of a duel ---------- */
/* combat/ thinks about two people. For one hit between any two units, this is those two. */
export function view(b, a, d) {
  const p = a.team === "p" ? a : d.team === "p" ? d : a, e = p === a ? d : a; const h = p.hero ? p : null; const t = at(b, d.x, d.y);
  const v = { ...(e.mem || {}), ...((h && h.mem) || {}), p, e, ally: null, field: t && t.g ? { k: t.g.k, left: 2 } : t && t.a && t.a.k === "mist" ? { k: "mist", left: 2 } : null, log: [], turn: e.turns || 1, grid: true, rules: { ground: true }, used: p.used || {}, cool: p.cool || {}, recent: p.recent || [], apart: dist(a, d) > 1, gap: dist(a, d) };
  a.range = d.range = band(dist(a, d)); return v;
}
const CORE = ["p", "e", "ally", "field", "log", "turn", "grid", "rules", "recent", "apart", "gap", "shake", "flash", "pop", "crit", "burstNature", "shakeP", "flashP", "popP", "critP", "burstNatureP", "echo", "met", "word", "wordP", "eyeCost", "eyeGone", "tolls", "fatalUse", "over", "win"];
export function stash(b, v) {
  const E = {}, H = {}; Object.keys(v).forEach((k) => { if (CORE.includes(k)) return; (HERO_KEYS.includes(k) ? H : E)[k] = v[k]; });
  if (v.e) v.e.mem = E; if (v.p && v.p.hero) { v.p.mem = { ...v.p.mem, ...H }; delete v.p.mem.used; delete v.p.mem.cool; v.p.used = v.used; v.p.cool = v.cool; v.p.recent = v.recent; }
  if (v.eyeCost) b.eyeCost = (b.eyeCost || 0) + v.eyeCost; if (v.tolls) { b.tolls = { ...(b.tolls || {}) }; Object.entries(v.tolls).forEach(([k, n]) => { b.tolls[k] = (b.tolls[k] || 0) + n; }); } if (v.eyeGone) b.eyeGone = true; if (v.fatalUse) b.fatalUse = v.fatalUse;
}

/* ---------- saying what changed ---------- */
const FXW = { bleed: "bleeding", poison: "poisoned", pin: "pinned", blind: "blinded", fear: "shaken", seal: "chakra sealed", burn: "burning", held: "in an illusion", ...Object.fromEntries(FX_KEYS.map((k) => [k, EFFECTS[k].w])) };
const snap = (u) => ({ hp: u.hp, ck: u.ck, sh: u.shield || 0, fx: { ...u.fx }, w: !!u.weaving });
function changes(s, u) { const o = []; Object.keys(FXW).forEach((k) => { if ((u.fx[k] || 0) > (s.fx[k] || 0)) o.push(FXW[k]); }); if (u.fx.stun > 0 && !(s.fx.stun > 0)) o.push("composure broken"); if (s.w && !u.weaving) o.push("technique lost"); if ((u.shield || 0) > s.sh) o.push("shielded"); return o; }
export function float(b, u, text, kind) { b.seq += 1; b.fx.push({ n: b.seq, id: u.id, x: u.x, y: u.y, text, kind }); }
/* where the sign of a step is shown: over everybody whom it changes, so that a mark on five enemies is not drawn over you */
const REACH = { mark: 5, pressure: 3, bluff: 6, sleep: 2, readall: 99, coldall: 99, current: 99 };
const feels = (b, u, m, op, x, y) => { const far = REACH[m.op], l = far ? b.units.filter((d) => d.team !== u.team && alive(d) && !d.gone && dist(d, u) <= far) : m.op === "courage" ? b.units.filter((d) => d.team === u.team && alive(d) && !d.gone) : []; return l.length ? l.slice(0, 8).map((d) => [d.x, d.y]) : [op.tile || m.aim && m.aim.a !== "self" ? [x, y] : [u.x, u.y]]; };
/* mv: the technique, so that the screen can draw what it is made of */
export function flash(b, tiles, col, kind, from, m) { b.seq += 1; b.fx.push({ n: b.seq, tiles, col, kind, from, ...(m ? { mv: { name: m.name, base: m.base, lv: m.lv || m.at || 0, ups: m.ups, kind: m.kind, nature: m.nature || null, tier: m.tier || 2, eff: m.eff || null, roles: m.roles || rolesOf(m), tint: m.tint, made: m.made, look: m.look, house: m.house, step: m.step, op: m.op, aim: { a: kind === "wall" ? "one" : kind, dash: !!(m.aim && m.aim.dash) } } } : {}) }); }
export const colorOf = (m) => (m.nature ? NC[m.nature] || "#e2b24a" : m.kind === "gen" ? "#b47fe0" : m.kind === "heal" ? "#6fcf97" : ["tai", "ken", "wep"].includes(m.kind) ? "#f0e6cf" : "#e2b24a");

/* ---------- the ground, tile by tile ---------- */
const MIX = { "fire>water": null };
export function paint(b, tiles, k, ticks) {
  if (!k || !GROUND[k] || (b.rules && b.rules.ground)) return;
  if (k === "mist") { const who = unit(b, b.active); Deeds.fill(b, tiles, who || null, { k: "mist", th: 1, n: Math.max(2, Math.round((ticks || 32) / 10) - 1) }); return; }
  if (k === "wind") tiles.forEach(([x, y]) => { const t = at(b, x, y); if (t.a) t.a = null; });
  if (k === "fire" && b.weather && skyOf(b).damp) ticks = Math.round((ticks || 32) * 0.5);
  tiles.forEach(([x, y]) => { const t = at(b, x, y); if (!stand(t)) return; if (k === "fire" && TERRAIN[t.k].wet) return; const was = t.g && t.g.k; const m = was ? MIX[was + ">" + k] : undefined; if (m === null) { t.g = null; return; } t.g = { k: m || k, until: b.time + (ticks || 32) }; });
}

/* ---------- being thrown ---------- */
export function shove(b, by, d, n, dir) {
  const [dx, dy] = DIRS[dir === undefined ? dirTo(by, d) : dir];
  for (let i = 0; i < n; i++) {
    const x = d.x + dx, y = d.y + dy, t = at(b, x, y), here = at(b, d.x, d.y); const o = unitAt(b, x, y);
    if (!t || !stand(t) || t.h > here.h + 1 || o) {
      const hurt = Math.max(4, Math.round(d.max * 0.05)); if (!t || TERRAIN[t.k].hole) return "edge";
      d.hp -= hurt; float(b, d, "−" + hurt, "dmg"); if (o && !o.down) { o.hp -= hurt; float(b, o, "−" + hurt, "dmg"); say(b, d.name + " goes into " + o.name + ". " + hurt + " damage each.", d.team === "e" ? "g" : "b"); settleFallen(b, by, o); } else { say(b, d.name + " hits " + (o ? "a body" : t.h > here.h + 1 && stand(t) ? "the bank" : "the " + TERRAIN[t.k].n.toLowerCase()) + ". " + hurt + " damage.", d.team === "e" ? "g" : "b"); if (TERRAIN[t.k].soft) { t.k = "d"; } }
      return "bump";
    }
    d.x = x; d.y = y; const drop = here.h - t.h;
    if (drop >= 2) { const hurt = Math.round(d.max * 0.035 * drop); d.hp -= hurt; float(b, d, "−" + hurt, "dmg"); say(b, d.name + " falls. " + hurt + " damage.", d.team === "e" ? "g" : "b"); return "fall"; }
  }
  if (d.team === "e" && b.tiles.some((t) => t.trap)) springs(b); return null;
}

/* ---------- one attacker, one target ---------- */
const FACE = { front: [1, 1], side: [1.1, 0.6], back: [1.28, 0] };
export const highGround = (b, a, d) => 1 + cl(at(b, a.x, a.y).h - at(b, d.x, d.y).h, -3, 4) * 0.05;
/* what would happen, without anything happening. Used by the forecast and by everybody who is not you */
export function forecast(b, a, d, m, from, many) {
  const ox = a.x, oy = a.y; if (from) { a.x = from.x; a.y = from.y; }
  const friend = a.team === d.team; const v = view(b, a, d); const roles = m.roles || rolesOf(m); const bare = d.bare === d.turns, [fm, fe] = FACE[pass(d, "seeall") ? "front" : d.fx.pin > 0 || d.fx.stun > 0 || (!friend && unseen(b, d, a)) ? "back" : sideOf(a, d)], sharp = pass(a, "seeall") || pass(a, "track") || a.mist;
  const eva = d.eva, g = d.guard; d.eva = Math.round(eva * fe * (bare ? 0.6 : 1)) + (sharp ? 0 : skyMiss(b, a, d) + Deeds.airMiss(b, a, d)); if (fe === 0) d.guard = false; const s = d.side; if (friend) d.side = a.side === "p" ? "e" : "p"; if (!d.traits) d.traits = [];
  const sure = m.sure || d.fx.stun > 0 || d.fx.open > 0 || Deeds.hears(b, a, d); const blocked = d.guard && m.kind !== "gen" && !roles.includes("crack") && !m.pierce;
  const dmg = m.quiet ? 0 : Math.max(1, Math.round(calcDmg(a, d, m.kind, m.pow || 0, m.nature, m.pierce, 0.5) * multHere(v, a, d, m, roles, { woven: isBig(m) || m.big }) * (roles.includes("flurry") ? 1.11 : 1) * (blocked ? 0.45 : 1) * fm * skyMult(b, m) * highGround(b, a, d) * (many ? 0.85 : 1) * (friend ? 1 : Deeds.bonus(b, a, d, m))));
  const odds = sure ? 100 : Math.round(100 - Math.min(75, missHere(v, a, d, m.kind) + (a.hero ? seenOf(v, m) * 5 : 0)));
  d.eva = eva; d.guard = g; d.side = s; a.x = ox; a.y = oy;
  return { dmg, odds: d.fx.evade > 0 && !(d.fx.pin > 0) && !m.sure ? Math.min(odds, 20) : odds, face: fe === 0 ? "back" : fe < 1 ? "side" : "front", blocked, kill: dmg > 0 && dmg >= d.hp + (d.shield || 0), roles, met: a.hero && seenOf(v, m) > 1 ? null : reactionOf(d, m, roles), seen: a.hero ? seenOf(v, m) : 0, slip: d.fx.evade > 0 };
}
export function strike(b, a, d, m, o) {
  const way = dodge(b, a, d, m); if (way && way.miss) { missed(b, a, d, m); return { miss: true }; } if (way && way.to) return strike(b, a, way.to, m, { ...o, x2: way.mult }); m = suited(a, d, m); if (a.hero && pass(a, "firstcut") && ["tai", "ken", "wep"].includes(m.kind) && !m.answer && !(a.cutAt || []).includes(d.id)) { a.cutAt = (a.cutAt || []).concat([d.id]); m = { ...m, pierce: true }; o = { ...o, x2: (o.x2 || 1) * 1.33 }; } if (pass(a, "blood") && d.fx.bleed > 0) o = { ...o, x2: (o.x2 || 1) * 1.2 };
  const friend = a.team === d.team; const v = view(b, a, d); const side = d.side; if (friend) { d.side = a.side === "p" ? "e" : "p"; v.p = d.side === "p" ? d : a; v.e = v.p === d ? a : d; } if (!d.traits) d.traits = [];
  const roles = m.roles || rolesOf(m); const where = pass(d, "seeall") ? "front" : d.fx.pin > 0 || d.fx.stun > 0 || (!friend && unseen(b, d, a)) ? "back" : sideOf(a, d), more = friend ? 1 : Deeds.bonus(b, a, d, m), sharp = pass(a, "seeall") || pass(a, "track") || a.mist; const [fm, fe] = FACE[where]; const eva = d.eva, g = d.guard; d.eva = Math.round(eva * fe * (d.bare === d.turns ? 0.6 : 1)) + (sharp ? 0 : skyMiss(b, a, d) + Deeds.airMiss(b, a, d)); if (fe === 0) d.guard = false; if (!m.sure && Deeds.hears(b, a, d)) m = { ...m, sure: true };
  const s = snap(d), hp0 = a.hp; const evading = d.fx.evade > 0; v.finalKill = !!o.kill;
  const r = hit(v, a, m, { acc: o.acc, woven: o.woven, kill: o.kill, mult: (o.x2 || 1) * (o.many ? 0.85 : 1) * fm * skyMult(b, m) * highGround(b, a, d) * more * (a.team === "e" ? foePress(b) * planMult(a) : 1) });
  d.eva = eva; if (fe === 0 && !(d.fx.stun > 0)) d.guard = g; d.side = side; delete v.finalKill;
  if (friend) { v.p = a.team === "p" ? a : d; v.e = v.p; const mem = { ...a.mem }; stash(b, { ...v, e: null }); a.mem = mem; } else stash(b, v);
  if (v.echo && v.echo.length && d.hp > 0) b.casts.push({ kind: "echo", u: a.id, on: d.id, d: v.echo[0].d, m: { name: v.echo[0].n }, left: 9 });
  /* the short version for everybody, then the detail when it is about you */
  const good = a.team === "p"; const lost = s.hp - d.hp; const what = changes(s, d);
  if (r.miss) { float(b, d, r.trait ? "NOTHING" : "MISS", "miss"); say(b, a.name + ": " + m.name + " misses " + d.name + ".", good ? "b" : "g"); if (evading && !r.trait) { const f = near(b, d.x, d.y, 2, (x, y) => free(b, x, y)); if (f.length) { const q = f[Math.floor(Math.random() * f.length)]; d.x = q[0]; d.y = q[1]; } } }
  else { const shown = o.kill ? r.dealt : r.dealt || lost; float(b, d, "−" + (o.kill ? d.max : shown), r.crit ? "crit" : "dmg"); say(b, a.name + ": " + m.name + " hits " + d.name + (where !== "front" ? " from " + (where === "back" ? "behind" : "the side") : "") + ". " + (o.kill ? d.max : shown) + (r.crit ? ", critical" : "") + "." + (what.length ? " " + what.join(", ").replace(/^./, (x) => x.toUpperCase()) + "." : ""), good === !friend ? "g" : "b"); if (r.met) float(b, d, REACTIONS[r.met].n, "word"); if (what.includes("composure broken")) float(b, d, "BROKEN", "word"); else if (!r.met) { const f = FX_KEYS.find((k) => !EFFECTS[k].good && (d.fx[k] || 0) > (s.fx[k] || 0)); if (f) float(b, d, EFFECTS[f].n.toUpperCase(), "word"); } }
  if ((a.hero || d.hero) && !friend) v.log.slice(1).filter((l) => !/Long range|Close range/.test(l.t)).forEach((l) => b.log.push(l));
  if (!r.miss && d.hp > 0) {
    if (roles.includes("push") && !(d.fx.pin > 0) && !(d.guard && knows(d, "Strength:B2")) && !fixed(d)) shove(b, o.from || a, d, m.tier >= 5 || m.big ? 3 : 2);
    if (roles.includes("pull") && dist(a, d) > 1) { const [dx, dy] = DIRS[dirTo(d, a)]; for (let i = 0; i < 4 && dist(a, d) > 1; i++) { const x = d.x + dx, y = d.y + dy; if (!free(b, x, y) || Math.abs(at(b, x, y).h - at(b, d.x, d.y).h) > 2) break; d.x = x; d.y = y; } }
    if (roles.includes("crack") && roles.includes("rattle")) at(b, d.x, d.y).g = at(b, d.x, d.y).g || { k: "earth", until: b.time + 24 };
  }
  /* the technique you made together: once a fight, when you have hit somebody your partner can reach */
  if (a.hero && !friend && !r.miss && d.hp > 0 && m.kind !== "buff" && m.kind !== "heal") { const q = b.units.find((x) => x.team === "p" && x.pair && !x.paired && x.hp > 0 && !x.down && !(x.fx.stun > 0) && dist(x, d) <= 3); if (q) { q.paired = true; const n = Math.round(Math.max(a.atk, a.nin, a.gen) * 0.3 + q.lvl * 0.45); d.hp = Math.max(0, d.hp - n); if (d.poiseMax) d.poise = Math.min(d.poiseMax, (d.poise || 0) + 16); float(b, d, q.pair.toUpperCase(), "word"); float(b, d, "−" + n, "crit"); say(b, q.pair + ". " + q.name + " hits as well. " + n + " more damage.", "e"); } }
  if (a.hp < hp0 && a !== d) float(b, a, "−" + (hp0 - a.hp), "dmg");
  if (d.fx.held > 0 && !(s.fx.held > 0)) float(b, d, "ILLUSION", "word");
  if (r.miss) missed(b, a, d, m); else { landed(b, a, d, { ...m, roles }); planHit(b, a, d, m); if (d.charge && roles.some((q) => ["snap", "rattle", "push", "numb"].includes(q))) shaken(b, d); } if (a.hero && m.pow > 0 && ["nin", "tai"].includes(m.kind) && m.name !== "Strike" && !m.thrown) b.lastMine = { name: m.name, kind: m.kind, pow: m.pow, nature: m.nature || null, roles, tier: m.tier };
  if (!r.miss && !friend && lost > 0 && !m.link) b.units.forEach((q) => { if (q.linked && q.linked.to === d.id && q.linked.till >= q.turns && alive(q) && q !== d) { const n = Math.max(2, Math.round(lost * 0.6)); q.hp -= n; float(b, q, "\u2212" + n, "dmg"); say(b, q.name + " feels it as well. " + n + ".", q.team === "e" ? "g" : "b"); settleFallen(b, d, q); } });
  if (!r.miss && !friend && d.hp > 0) Deeds.jolted(b, a, d, lost, roles); if (!friend && (a.guise || d.guise)) given(b, a, d, r.miss ? 0 : lost);
  settleFallen(b, a, d); if (a.hp <= 0) settleFallen(b, d, a);
  return r;
}
/* they pick their moments better here than in a duel, so each blow is worth a little less */
export const foePress = (b) => ANSWER[b.squad || 0].press + Math.min(0.35, b.turn * 0.02);

/* did they go down? */
export function settleFallen(b, by, u) {
  if (u.hero && b.god) { u.hp = u.max; u.ck = u.ckMax; u.poise = 0; }
  if (u.gone || u.down || u.hp > 0 || gateHolds(u)) return; if (u.carry) setDown(b, u);
  if (u.team === "e") { const v = view(b, b.p, u); const back = !(b.killing) && fallen(v); stash(b, v); v.log.forEach((l) => b.log.push(l)); if (back) { float(b, u, "GETS UP", "word"); return; } u.hp = 0; u.gone = true; u.weaving = null; say(b, u.name + " goes down.", "e"); }
  else if (u.ghost) { u.hp = 0; u.gone = true; burst(b, u); say(b, u.name + (u.kind === "clone" ? " was a clone, and is gone." : u.kind === "puppet" ? " is broken." : " is hurt, and goes back to where it came from."), "n"); }
  else if ((u.hero || u.hearts) && getsUp(b, u)) return;
  else if (u.hero) { const v = view(b, by && by.team === "e" ? by : b.e, u); const w = down(v); stash(b, v); v.log.forEach((l) => b.log.push(l)); if (w === "p") { u.hp = 0; u.down = true; u.count = u.spent ? 99 : 3; u.weaving = null; u.form = null; say(b, "You are down, and cannot get up by yourself.", "b"); } }
  else { u.hp = 0; u.weaving = null; const F = ask("fateOf", b, u, by); if (F) { b.fell = (b.fell || 0) + 1; say(b, F.t, "b"); float(b, u, F.k === "killed" ? "KILLED" : F.k === "spared" ? "SPARED" : "DOWN", "word"); } else say(b, u.name + " goes down, and is alive.", "b"); if (F && F.k === "killed") { u.gone = true; u.dead = true; } else { u.down = true; u.count = 99; } }
  judge(b);
}
export function judge(b) {
  if (b.over) return true; const h = hero(b), boss = unit(b, "boss"); const q = questState(b, b.asked); b.asked = null;
  if (q === "lost") { b.over = true; b.win = false; b.active = null; b.how = "lost"; say(b, b.quest.name + " went down. The mission has failed.", "b"); return true; }
  if (q === "won") { b.over = true; b.win = true; b.active = null; b.how = b.quest.k; team(b, "e").forEach((u) => { u.gone = true; u.left = true; }); say(b, (b.quest.aim || {}).end || QUESTS[b.quest.k].end, "e"); return true; }
  if (!team(b, "e").length || (b.goal === "leader" && (boss.gone || boss.bound))) { b.over = true; b.win = true; b.active = null; if (team(b, "e").length) { say(b, boss.name + " is down, and the others run away.", "g"); team(b, "e").forEach((u) => { u.gone = true; }); } if (boss.bound) say(b, boss.name + " is coming with you.", "g"); if (b.quest) { const t = QUESTS[b.quest.k].left(b); if (t) say(b, t, "e"); } say(b, "The fight is over. You have won.", "e"); return true; }
  if (h.down && !team(b, "p").some((u) => !u.ghost && u.kind !== "civil")) { b.over = true; b.win = false; b.active = null; say(b, "You are down, and nobody who can fight is left on your side.", "b"); return true; }
  return false;
}

/* ---------- doing things ---------- */
export const optionsFor = (u) => (u.kit || []).filter((m) => (u.hero || !restsNow(u, m)) && (m.kind !== "evade" || !(u.fx.evade > 0)));
const facing = (u, x, y) => { if (x !== u.x || y !== u.y) u.face = dirTo(u, { x, y }); };

/* a technique, aimed. Returns a reason when it cannot be done */
export function perform(b, u, m, x, y, o) {
  const E = o || {}; const aim = aimOf(m, u); const me = u.hero;
  { const no = blocked(b, u, m); if (no) return no; } const op = OPS[m.op], d0 = unitAt(b, x, y); if (op && op.needs && !(d0 && op.needs(d0, b, u))) return op.why + "."; if (op && op.tile && !op.tile(b, u, x, y)) return "Not on this tile."; if (d0 && aim.a === "one" && aim.on === "foe" && !E.kill && unseen(b, u, d0)) return "You do not know where they are."; if (m.fitted && (deedOf(m) || {}).guise && !canCopy(b, u, d0)) return "Choose a person on the other side.";
  const cost = priceOf(b, u, m, E.cost === undefined ? m.cost || 0 : E.cost), swift = m.mine && knows(u, "Ninjutsu:M");
  if (me) { const v = { p: u, used: u.used, cool: u.cool }; const no = limitOf(v, m); if (no) return no; const kd = ["ken", "wep"].includes(m.kind) ? "tai" : m.kind; if (b.rules && (b.rules.ban || []).includes(kd)) return "Not in this trial."; }
  if (!me && restsNow(u, m)) return "It needs time."; if (u.carry && (isBig(m) || m.big) && !knows(u, "Control:A1")) return "Not with somebody on your back.";
  if (cost > u.ck) return "Not enough chakra. " + cost + " needed.";
  if (u.weaving && !m.free && knows(u, "Control:A2") && u.weaving.paid) { u.ck = Math.min(u.ckMax, u.ck + u.weaving.paid); float(b, u, "+" + u.weaving.paid + " CHAKRA", "word"); }
  if (u.team === "p") { priceOf(b, u, m, E.cost === undefined ? m.cost || 0 : E.cost, true); u.ck -= cost; if (m.self && m.kind !== "heal") { const n = Math.min(u.hp - 1, m.self); if (n > 0) { u.hp -= n; float(b, u, "\u2212" + n, "dmg"); } } if (m.asks === "temper") b.temper = (b.temper || 0) + 1; } u.paid = m.kind === "buff" ? 0 : cost; if (aimOf(m, u).r) facing(u, x, y); if (m.wait) { const w = WAITS(u, m); if (w) u.wait = w; }
  if (!m.free) { if (u.two > 0) u.two -= 1; b.acted = !(u.two > 0); } u.weaving = u.weaving && m.free ? u.weaving : null; b.casts = b.casts.filter((c) => c.kind || c.u !== u.id);
  /* eyes that rested are open from the first technique that needs them. An illusion needs a Sharingan as well, if somebody has one */
  if (!u.awake && (u.lookAwake || (/ Uchiha$/.test(u.name || "") && !u.lookData)) && (opensEye(m, u.eyeMoves) || (m.kind === "gen" && !(u.eyeMoves || []).length))) { u.awake = true; const w = ((u.lookAwake || {}).eyeKind || {}).k; if (u.hero) say(b, w === "own" ? "You open the eyes of your clan." : "You open your Sharingan.", "e"); }
  if (me) { const k = m.base || m.name; b.cast = { ...(b.cast || {}), [k]: ((b.cast || {})[k] || 0) + 1 }; } /* practice, see systems/practice.js */
  { const r = rulesOf(m); if (r) { if (me) u.used[m.name] = (u.used[m.name] || 0) + 1; rest(u, m, r); } }
  if (!m.free) Deeds.acts(b, u, m); const D = m.fitted ? deedOf(m) : null, atOnce = D && D.sky && ["rain", "storm"].includes(b.weather); if ((isBig(m) || m.big) && !swift && !atOnce && !E.kill && ["nin", "gen"].includes(m.kind)) { u.weaving = { move: m, acc: E.acc, paid: cost }; b.casts.push({ u: u.id, m, x, y, acc: E.acc, left: CAST_TICKS }); say(b, u.name + " begins " + m.name + ". It lands a little later.", u.team === "p" ? "e" : "b"); float(b, u, "WEAVING", "word"); return null; }
  if (me) { const v = view(b, u, b.e); pay(v, m); v.log.forEach((l) => b.log.push(l)); stash(b, v); }
  release(b, u, m, x, y, E); return null;
}
function release(b, u, m, x, y, E) {
  const aim = reachOf(b, u, m, aimOf(m, u)); const from = { x: u.x, y: u.y }; let tiles = covers(b, from, x, y, aim); const op = OPS[m.op]; const col = colorOf(m); b.killing = !!E.kill;
  if (op && op.instead && (m.quiet || m.kind === "buff")) { if (m.kind !== "buff") show(b, u); flash(b, m.step ? feels(b, u, m, op, x, y) : tiles.slice(0, 40), col, aim.a, from, m); op.instead(b, u, m, x, y); b.killing = false; judge(b); return; }
  const D = m.fitted ? deedOf(m) : null; if (D && m.quiet) { flash(b, D.guise ? [[u.x, u.y]] : tiles.concat(aim.a === "ring" ? [[u.x, u.y]] : []).slice(0, 48), col, aim.a, aim.a === "ring" || aim.on === "self" ? { x: u.x, y: u.y } : from, m); Deeds.quietly(b, u, m, x, y, tiles); b.killing = false; judge(b); return; }
  if (m.kind === "buff") { buff(b, u, m, x, y, tiles); return; }
  if (m.kind === "guard" || m.kind === "evade") { stance(b, u, m); return; }
  if (m.kind === "heal") { const d = unitAt(b, x, y) || u; heal(b, u, d, m, E.acc); Deeds.helped(b, u, m, d); if (op && op.after && alive(u)) op.after(b, u, m, [d]); return; }
  if (aim.dash) { const d = unitAt(b, x, y); if (d && dist(u, d) > 1) { const c = near(b, d.x, d.y, 1, (cx, cy) => free(b, cx, cy)).sort((p, q) => dist(u, { x: p[0], y: p[1] }) - dist(u, { x: q[0], y: q[1] })); const back = c.find((q) => sideOf({ x: q[0], y: q[1] }, d) === "back"); const go = (rolesOf(m).includes("first") && back) || c[0]; if (go) { u.x = go[0]; u.y = go[1]; } facing(u, d.x, d.y); } }
  if (op && op.first) op.first(b, u, m); show(b, u); const up = lifted(b, u, m); if (up.wide) tiles = tiles.concat(near(b, x, y, 1, () => true)).filter(([p, q], i, l) => l.findIndex(([v, w]) => v === p && w === q) === i);
  flash(b, tiles, col, aim.a, from, m); Deeds.meets(b, u, m, tiles);
  let hits = tiles.map(([tx, ty]) => unitAt(b, tx, ty)).filter((d) => d && d !== u && alive(d) && !(d.team === u.team && (spares(u, m) || (m.fitted && (deedOf(m) || {}).spare)))); const many = aim.a !== "one"; if (many) hits = outOfTheWay(b, u, hits); const struck = [], was = D && D.crush ? hits.filter((d) => d.grip && d.grip.m === D.crush[0] && d.team !== u.team) : [], heard = Deeds.hears(b, u);
  if (!hits.length) say(b, u.name + ": " + m.name + " hits nobody.", "n");
  let any = null; hits.forEach((d) => { if (alive(d) && alive(u)) { const r = strike(b, u, d, up.pierce ? { ...m, pierce: true } : m, { ...E, x2: up.mult, many, from: aim.a === "burst" && (d.x !== x || d.y !== y) ? { x, y } : from }); if (!r.miss) { any = d; struck.push(d); } } });
  if (!(D && (D.zone || D.ground || D.air || D.black))) paint(b, tiles, groundOf(m), 32); if (up.nature) ground(b, tiles, up.nature); if (op && op.after && alive(u)) op.after(b, u, m, struck, from, tiles); was.forEach((d) => { if (struck.includes(d) && alive(d)) { Deeds.letGo(b, d, null); float(b, d, "CRUSHED", "word"); } }); if (D && alive(u) && !E.kill) Deeds.after(b, u, was.length ? { ...m, spent: 1 } : m, struck, from, tiles, x, y); if (!heard && !(D && D.keep)) { u.found = { t: u.turns, x: u.x, y: u.y }; if (u.hero && Deeds.ownAir(b, u)) b.extra = 2; } if (b.oncemore) { b.oncemore = false; b.acted = false; }
  /* loud things break soft things */
  if (rolesOf(m).some((r) => ["crack", "rattle", "push"].includes(r))) tiles.forEach(([tx, ty]) => { const t = at(b, tx, ty); if (TERRAIN[t.k].soft) t.k = "d"; if (t.wall && !(m.aim && m.aim.a === "wall")) { t.h = t.wall.h; t.wall = null; } }); Deeds.fades(b);
  if (u.hero) { const v = view(b, u, any || b.e); if (any && any.team === "e") after(v, m, { beast: null, roles: [] }); remember(v, m); v.log.forEach((l) => b.log.push(l)); stash(b, v); if (rolesOf(m).includes("call") && !D && any && !b.units.some((q) => q.kind === "beast" && q.team === "p" && !q.gone)) callBeast(b, u, E.beast || "Something with too many teeth", Math.round(u.nin * 0.5)); }
  b.killing = false; judge(b);
}
const WALL = { Rubber: "rubber", Embers: "fire", Ice: "ice", Clear: "glass", Crater: "rock", Trigram: "script" };
function buff(b, u, m, x, y, tiles) {
  const gn = gateNo(m.base || m.name); if (gn) { const n = u.team === "e" ? Math.min(3, gatesOfFoe(u)) : gn, no = mayOpen(b, { ...u, gates: Math.max(u.gates || 0, n) }, n); if (no) say(b, (u.hero ? "You cannot open the " + m.name + " now: " + no : u.name + " cannot open a Gate now") + ".", "b"); else openOn(b, u, n); return; }
  const E = m.eff || "atk"; const v = view(b, u, u.team === "p" ? b.e : b.p);
  if (isClones(m)) { const want = u.hero ? m.copies || 2 : 2; let n = 0; const l = u.lvl || Math.round((u.atk + u.nin) / 2.6), knows0 = (u.hero ? (u.kit || []) : []).filter((q) => q && q.name && MOVES[q.name] && ["nin", "tai"].includes(q.kind) && (q.cost || 0) <= 18 && !isClones(q)).slice(0, 2).map((q) => q.name);
    near(b, u.x, u.y, want > 4 ? 4 : 2, (cx, cy) => free(b, cx, cy)).slice(0, want).forEach(([cx, cy]) => { n += 1; b.seq += 1; place(b, { ...allyFighter({ lookData: u.lookData, n: (u.hero ? "Clone " + n : firstName(u.name) + "'s clone"), k: "clone", moves: knows0, lvl: l * cloneLvl(want), ai: !u.hero || n > ORDERS, ghost: true }), id: "clone" + b.seq + "x" + n, copyOf: u.id, look: u.look, ct: 55 - n * 3 }, u.team, [cx, cy]); });
    flash(b, [[u.x, u.y]], "#e8eef6", "one", null, m); say(b, n ? "There are " + (n + 1) + " of " + (u.hero ? "you. Whatever hits a clone makes it disappear." : u.name + ".") : "There is no room for another one of you.", "g"); if (n) u.fx.atk = Math.max(u.fx.atk, 2); return; }
  if (tiles.length && aimOf(m, u).a === "wall") { tiles.forEach(([tx, ty]) => { const t = at(b, tx, ty); if (m.step) { if (!t.wall) t.wall = { h: t.h }; t.wall.until = b.time + 30; t.h = t.wall.h + 4; } else { if (!t.wall) t.wall = { h: t.h }; t.wall.m = WALL[Object.keys(WALL).find((k) => m.name.includes(k))] || "earth"; t.wall.lv = m.lv || m.at || 2; t.wall.until = b.time + 40 + 8 * t.wall.lv + (m.aim && m.aim.long ? 30 : 0); t.h = Math.min(7, t.wall.h + (t.wall.lv > 3 ? 3 : 2)); } t.raised = b.time; }); flash(b, tiles, colorOf(m), "burst", { x: u.x, y: u.y }, m); const s = Math.round(u.max * 0.1); u.shield = Math.min(Math.round(u.max * 0.35), (u.shield || 0) + s); u.guard = true; Deeds.stood(b, u, m, tiles); say(b, u.name + ": " + m.name + ". There is a wall now.", u.team === "p" ? "g" : "b"); return; }
  flash(b, [[u.x, u.y]], colorOf(m), "one", null, m);
  if (u.team === "e" && m.fitted && ["evade", "def", "acc"].includes(E)) { if (E === "evade") u.fx.evade = 1; else if (E === "acc") u.fx.acc = 4; else { u.fx.def = 2; u.guard = true; } say(b, u.name + " uses " + m.name + (E === "evade" ? ". The next attack on them will probably miss." : E === "def" ? ", and is much harder to hurt." : ", and sees everything."), "b"); float(b, u, { evade: "READY TO SLIP", def: "GUARD", acc: "READING" }[E], "word"); return; }
  if (u.team === "e") { u.fx.atk = 3; u.poise = Math.max(0, u.poise - 10); say(b, u.name + " uses " + m.name + ", and hits harder for some turns.", "b"); float(b, u, "STRONGER", "word"); return; }
  if (u.hero) { applyBuff(v, u, E, m.base || m.name); v.log.forEach((l) => b.log.push(l)); stash(b, v); } else { if (E === "evade") u.fx.evade = 1; else if (E === "acc") u.fx.acc = 4; else if (E === "def") { u.fx.def = 2; u.guard = true; } else u.fx.atk = 3; say(b, u.name + " uses " + m.name + ".", "g"); }
  Deeds.stood(b, u, m, null);
  float(b, u, { evade: "READY TO SLIP", atk: "STRONGER", def: "GUARD", acc: "READING", sage: "STRONGER", ckback: "CHAKRA", grow: "GIANT", red: "ALL IN" }[E] || "READY", "word");
}
function stance(b, u, m) { if (m.kind === "guard") { u.guard = true; u.fx.def = Math.max(u.fx.def, 1); u.poise = Math.max(0, u.poise - 14); say(b, u.name + " uses " + m.name + ", and is on guard.", "n"); float(b, u, "GUARD", "word"); } else { u.fx.evade = 1; u.evadeUses = (u.evadeUses || 0) + 1; say(b, u.name + " is hard to see now. Attacks miss more often.", "n"); float(b, u, "SLIPPING", "word"); } }
export function heal(b, u, d, m, acc) {
  if (d.spent) { say(b, (d.hero ? "Your body has" : d.name + " has") + " nothing left that could heal.", "b"); return; } const was = d.down; const h = Math.min(d.max - Math.max(0, d.hp), Math.round((m.pow >= 900 ? d.max : m.pow || 20) * (0.6 + Math.min(1, acc === undefined ? 1 : acc) * 0.4) * (u.spec === "med" || u.kind === "medic" ? 1.5 : 1) * (1 + (u.lvl || 40) * 0.006)));
  d.hp = Math.max(0, d.hp) + h; d.fx.bleed = d.fx.bleedN = d.fx.poison = 0; d.fx.mend = 2; if (was && d.hp > 0) { d.down = false; if (d.bound) { d.bound = false; b.caught = Math.max(0, (b.caught || 0) - 1); } d.ct = 30; d.count = 0; say(b, u.name + " gets " + (d.hero ? "you" : d.name) + " back up.", "e"); } else say(b, u.name + ": " + m.name + " on " + (d === u ? "themselves" : d.name) + ". +" + h + ".", u.team === "p" ? "g" : "b");
  float(b, d, "+" + h, "heal"); flash(b, [[d.x, d.y]], "#6fcf97", "one", { x: u.x, y: u.y }, m && m.name ? m : { name: "Heal", kind: "heal", roles: [] });
}
export function callBeast(b, u, name, lvl) { const c = near(b, u.x, u.y, 3, (x, y) => free(b, x, y))[0]; if (!c) { say(b, "There is no free tile for it.", "b"); return false; } const o = place(b, { ...allyFighter({ n: name, k: "beast", lvl }), id: "beast" + b.seq, look: "beast", ct: 60 }, u.team, c); b.seq += 1; flash(b, [c], "#e2b24a", "burst", c); say(b, name + " comes up out of the smoke.", "g"); return o; }

/* the plain things anybody can do. k: guard | focus | kai | call | face */
export function basic(b, u, k, arg) {
  if (k === "face") { u.face = arg; return null; }
  if (b.rules && (b.rules.ban || []).includes(k)) return "Not in this trial.";
  if (k !== "guard") { if (u.weaving && knows(u, "Control:A2") && u.weaving.paid) u.ck = Math.min(u.ckMax, u.ck + u.weaving.paid); u.weaving = null; b.casts = b.casts.filter((c) => c.kind || c.u !== u.id); }
  if (k === "lift") { lift(b, u, unit(b, arg)); judge(b); return null; }
  if (k === "drop") { setDown(b, u); say(b, (u.hero ? "You set" : u.name + " sets") + " them down.", "n"); return null; }
  if (k === "bind") { const d = unit(b, arg); if (bind(b, u, d)) judge(b); return null; }
  if (k === "guard" && u.noGuard > u.turns) return "You are open after that, and cannot guard in this turn."; if (u.two > 0) u.two = 0; b.acted = true;
  if (k === "guard") { u.guard = true; u.poise = Math.max(0, u.poise - 16); u.ck = Math.min(u.ckMax, u.ck + 12); say(b, u.name + " guards the front and the sides until the next turn.", "g"); float(b, u, "GUARD", "word"); guarded(b, u); }
  if (k === "focus") { const n = u.hero ? FOCUS(u) : 34; u.ck = Math.min(u.ckMax, u.ck + n); u.poise = Math.max(0, u.poise - 8); say(b, u.name + " gathers chakra. +" + n + " chakra.", "g"); float(b, u, "+" + n + " CHAKRA", "word"); }
  if (k === "kai") { const v = view(b, u, u.team === "p" ? b.e : b.p); const ok = breakFree(v, u, !!arg); stash(b, v); say(b, ok ? u.name + " breaks the illusion." : u.name + " tries to break the illusion, and it does not work.", ok === (u.team === "p") ? "g" : "b"); float(b, u, ok ? "AWAKE" : "STILL UNDER", "word"); if (ok) woke(b, u); }
  if (k === "call") { const cost = u.spec === "sum" ? 10 : 24; if (u.called) return "It has already come once."; if (u.ck < cost) return "Not enough chakra to call it."; if (callBeast(b, u, arg, Math.round((u.nin * 0.5 + u.ckMax * 0.12) * (u.spec === "sum" ? 1.45 : 1) * (u.pas && u.pas.sum_blood ? 1.2 : 1)))) { u.called = true; u.ck -= cost; } }
  return null;
}
export const itemAim = (it) => (["ck", "hp", "cure", "calm", "wake", "ward", "atk", "evade"].includes(it.f) ? { r: 3, a: "one", s: 0, sight: false, on: "friend" } : it.f === "ground" ? { r: 4, a: "burst", s: 1, sight: true, on: "tile" } : { r: 4, a: it.f === "dmg" ? "burst" : "one", s: it.f === "dmg" ? 1 : 0, sight: true, on: "foe" });
export function useOn(b, u, it, x, y) {
  if (b.rules && (b.rules.ban || []).includes("item")) return "Not in this trial.";
  const free1 = u.spec === "wep" || (u.gp && u.gp.quick); if (free1 && !b.freeItem) b.freeItem = true; else b.acted = true; facing(u, x, y);
  const aim = itemAim(it); const tiles = covers(b, u, x, y, aim); const mul = u.spec === "wep" ? 1.5 : 1; flash(b, tiles, "#e2b24a", aim.a, { x: u.x, y: u.y });
  if (aim.on === "tile") { say(b, u.name + ": " + it.n + ".", "g"); paint(b, near(b, x, y, 2, () => true).concat([[x, y]]), it.g, 50); return null; }
  const list = tiles.map(([tx, ty]) => unitAt(b, tx, ty)).filter((d) => d && (aim.on === "friend" ? d.team === u.team : alive(d) && (d.team !== u.team || aim.a === "burst")));
  list.forEach((d) => {
    const s = snap(d); const v = aim.on === "friend" ? view(b, d, u.team === "p" ? b.e : b.p) : view(b, u, d); const f = d.field; const side = d.side; if (aim.on !== "friend") { v.p = u; v.e = d; d.side = "e"; if (!d.traits) d.traits = []; } v.field = null;
    if (aim.on === "friend" && d.down && (it.f !== "hp" || d.spent)) return;
    const t = { ...it }; useItem(v, t, mul); d.side = side; void f; if (aim.on === "friend" || d.team === "e") stash(b, v);
    if (d.down && d.hp > 0) { d.down = false; d.ct = 30; }
    const dh = d.hp - s.hp, dc = d.ck - s.ck, w = changes(s, d); if (dh) float(b, d, (dh > 0 ? "+" : "−") + Math.abs(dh), dh > 0 ? "heal" : "dmg"); else if (dc > 0 && d.team === "p") float(b, d, "+" + dc + " CHAKRA", "word");
    say(b, u.name + ": " + it.n + " on " + d.name + "." + (dh ? " " + (dh > 0 ? "+" : "−") + Math.abs(dh) + " HP." : "") + (dc > 0 && d.team === "p" ? " +" + dc + " chakra." : "") + (w.length ? " " + w.join(", ").replace(/^./, (c) => c.toUpperCase()) + "." : ""), "g");
    settleFallen(b, u, d);
  });
  if (it.f === "evade") paint(b, near(b, x, y, 1, () => true).concat([[x, y]]), "mist", 30);
  judge(b); return null;
}
export function walk(b, u, x, y) { const fx = u.x, fy = u.y; if (b.moved || b.acted) { if (extraMove(b, u) && b.moved) usedExtra(b); } facing(u, x, y); u.x = x; u.y = y; mirror(b, u, fx, fy); Deeds.steps(b, u); if (!alive(u)) { judge(b); return; } springs(b); const t = at(b, x, y); b.moved = true; if (t.loot && u.team === "p") { delete t.loot; b.found = (b.found || 0) + 1; say(b, u.name + " picks up something that somebody has dropped.", "g"); float(b, u, "FOUND", "word"); } sync(b); judge(b); }

/* ---------- time ---------- */
/* runs the clock until somebody can act, or something lands. Returns the unit whose turn it is, or null */
export function advance(b) {
  if (b.over) return null; if (b.active) return unit(b, b.active);
  for (let i = 0; i < 400; i++) {
    b.time += 1;
    b.tiles.forEach((t) => { if (t.g && t.g.until <= b.time) t.g = null; if (t.wall && t.wall.until <= b.time) { t.h = t.wall.h; t.wall = null; } });
    b.casts.forEach((c) => { c.left -= 1; }); const due = b.casts.filter((c) => c.left <= 0);
    if (due.length) { b.casts = b.casts.filter((c) => c.left > 0); due.forEach((c) => land(b, c)); return null; }
    b.units.forEach((u) => { if (!u.gone) u.ct += rate(u); });
    const next = b.units.filter((u) => !u.gone && u.ct >= 100).sort((p, q) => q.ct - p.ct)[0];
    if (next) return startTurn(b, next);
  }
  return null;
}
function land(b, c) {
  const u = unit(b, c.u);
  if (c.kind === "echo") { const d = unit(b, c.on); if (alive(d)) { d.hp -= c.d; float(b, d, "−" + c.d, "dmg"); say(b, "What was left of " + c.m.name + " hits " + d.name + " again. " + c.d + ".", d.team === "e" ? "g" : "b"); settleFallen(b, u, d); } return; }
  if (c.kind === "again" || c.kind === "fuse") { Deeds.again(b, c); judge(b); return; }
  if (c.kind === "bomb") { const t = near(b, c.x, c.y, 1, () => true).concat([[c.x, c.y]]); flash(b, t, "#e2683f", "burst", c); t.forEach(([x, y]) => { const d = unitAt(b, x, y); if (d && alive(d)) { d.hp -= c.d; float(b, d, "−" + c.d, "dmg"); say(b, "The clay goes off under " + d.name + ". " + c.d + ".", d.team === "e" ? "g" : "b"); settleFallen(b, u, d); } }); return; }
  if (!alive(u) || !u.weaving || u.weaving.move.name !== c.m.name) return;
  const w = u.weaving; u.weaving = null; say(b, u.name + ": " + c.m.name + ".", u.team === "p" ? "e" : "b");
  if (u.hero) { const v = view(b, u, b.e); pay(v, c.m); v.log.forEach((l) => b.log.push(l)); stash(b, v); }
  facing(u, c.x, c.y); release(b, u, c.m, c.x, c.y, { acc: w.acc, woven: true });
}
/* when a rule takes a technique away, its place in the queue goes with it */
export const tidyCasts = (b) => { b.casts = b.casts.filter((c) => c.kind || (unit(b, c.u) || {}).weaving); };

function startTurn(b, u) {
  if (u.down) { u.ct = 0; if (u.hero && !u.held) { u.count -= 1; if (u.count <= 0) { b.over = true; b.win = false; say(b, "Nobody got to you in time.", "b"); } else say(b, "You can hold on for " + u.count + " more turn" + (u.count === 1 ? "" : "s") + ". Somebody has to help you.", "b"); } return null; }
  u.turns += 1; if (u.hero) { b.turn += 1; if (b.quest && b.quest.k === "hold") { b.asked = "turn"; if (judge(b)) return null; } }
  if (u.hero && b.rules && b.rules.turns && b.turn > b.rules.turns + 3) { b.over = true; b.win = false; b.timeUp = true; say(b, "The bell rings. The time is over.", "b"); return null; }
  if (u.hero && b.upkeep) u.ck = Math.max(0, u.ck - b.upkeep);
  u.guard = false; const reel = u.fx.stun > 0; const hp0 = u.hp; const v = view(b, u, u.team === "p" ? b.e : b.p); if (u.lvl === undefined) u.lvl = 50;
  const open0 = gateOf(u); tick(v, u); rested(u); if (u.hero) { v.log.forEach((l) => b.log.push(l)); } if (open0 && !gateOf(u)) { float(b, u, "GATES SHUT", "word"); if (!u.hero) v.log.filter((l) => /Gates/.test(l.t)).forEach((l) => b.log.push(l)); }
  stash(b, v); const t = at(b, u.x, u.y); if (t.g && t.g.k === "fire" && !pass(u, "ground")) u.hp -= Math.max(3, Math.round(u.max * 0.04)); u.hp -= wade(b, u);
  if (u.hp < hp0) float(b, u, "−" + (hp0 - u.hp), "dmg"); settleFallen(b, null, u); if (b.over || !alive(u)) return null;
  if (u.hero && u.spike && ownWake(b, u)) float(b, u, "AWAKE", "word"); if (u.team === "e") planTurn(b, u); const gone = Deeds.begins(b, u); if (b.over || !alive(u)) return null; const lost = turnStart(b, u) || gone; if (b.over || !alive(u)) return null; if (lost) { u.ct = 0; b.active = null; return null; }
  if (u.team === "p" && !u.hero) u.ck = Math.min(u.ckMax, u.ck + 8);
  b.again = false; b.active = u.id; b.plan = null; b.moved = false; b.acted = false; b.freeItem = false; b.home = { x: u.x, y: u.y, face: u.face };
  if (reel && (u.freeTill || 0) > u.turns) { say(b, (u.hero ? "You have" : u.name + " has") + " no Composure left, but " + (u.hero ? "you have" : "has") + " just lost a turn, and can act this time.", "n"); return u; }
  if (reel) { u.freeTill = u.turns + 2; say(b, u.hero ? "You have no Composure left, and lose this turn. It falls when you are hit. A guard brings a good part of it back, and Focus a little." : u.name + " has no Composure left, and loses this turn.", u.team === "e" ? "g" : "b"); float(b, u, "REELING", "word"); u.ct = 0; b.active = null; return null; }
  return u;
}
/* what you do not use you keep: act and move, and you start again from nothing; skip one and you are back sooner */
export function endTurn(b) {
  const u = unit(b, b.active); if (!u) return; u.ct = 40 - (b.moved ? 20 : 0) - (b.acted ? 20 : 0) - (u.late ? 45 : 0); u.late = false; u.wrong = false; b.active = null; tidyCasts(b);
  if (u.team === "e" && alive(u)) {
    const near1 = team(b, "p").filter((q) => !q.ghost).sort((p, q) => dist(u, p) - dist(u, q))[0]; if (near1) {
      const v = view(b, near1, u); v.field = null; eachTurn(v); phase(v); if (v.cut) { b.cut = v.cut.gate || v.cut.cloak ? { ...v.cut, who: u.id } : v.cut; float(b, u, v.cut.gate || v.cut.cloak ? v.cut.n.toUpperCase() : v.cut.st > 2 ? "LAST STAND" : "AWAKE", "word"); delete v.cut; } const pushed = v.pushed; delete v.pushed; if (v.field) paint(b, near(b, u.x, u.y, 2, () => true).concat([[u.x, u.y]]), v.field.k, 36); stash(b, v); v.log.forEach((l) => b.log.push(l)); if (v.log.some((l) => /pens the gates|not them|this stance|starts? to|laughs|stops playing/.test(l.t))) float(b, u, "!", "word"); if (pushed) waveOn(b, u, pushed);
      if (u.traits.includes("clay") && u.turns % 3 === 1) { b.casts.push({ kind: "bomb", u: u.id, x: near1.x, y: near1.y, d: Math.round(u.lvl * 0.6), left: 9, m: { name: "Clay" } }); say(b, "A small clay figure has landed next to " + (near1.hero ? "you" : near1.name) + ", and will explode.", "b"); }
      settleFallen(b, near1, u); settleFallen(b, u, near1);
    }
  }
  sync(b); judge(b);
}
/* who goes next, as far as speed can say */
export function queue(b, n) {
  const s = b.units.filter((u) => !u.gone && !u.down).map((u) => ({ id: u.id, ct: u.id === b.active ? 1e4 : u.ct, r: rate(u) })); const casts = b.casts.filter((c) => !c.kind || c.kind === "bomb").map((c) => ({ cast: c, left: c.left })); const out = [];
  if (b.active) { out.push({ id: b.active }); const a = s.find((x) => x.id === b.active); if (a) a.ct = 40 - (b.moved ? 20 : 0) - (b.acted ? 20 : 0); }
  for (let i = 0; i < 300 && out.length < n; i++) { casts.forEach((c) => { c.left -= 1; if (c.left === 0) out.push({ cast: c.cast }); }); s.forEach((x) => { x.ct += x.r; }); const q = s.filter((x) => x.ct >= 100).sort((p, z) => z.ct - p.ct)[0]; if (q) { out.push({ id: q.id }); q.ct = 0; } }
  return out.slice(0, n);
}
