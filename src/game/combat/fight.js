/* A fight from the first look to the last. begin() makes one, step() plays one of your turns and the
   answer to it. Everything a screen, a test or a simulation needs is here, and nothing else is. */
import { GATE_FX } from "../data/gates.js";
import { yearsWord } from "../core/years.js";
import { giftTurn } from "./clanGifts.js";
import { FORMS, ULT_RULES } from "../battle/forms.js";
import { cl, roll } from "../core/helpers.js";
import { rolesOf } from "../data/skillRoles.js";
import { joinList } from "../war/greatwars.js";
import { SPEC_COMBAT } from "./core.js";
import { act as foeActs, plan } from "./foe.js";
import { opensEye } from "../ui/eyeArt.js";
import { call, findAlly, together, turn as allyActs } from "./ally.js";
import { cleanse } from "./effects.js";
import { duelAfter } from "./deeds.js";
import { restOf, rest, rested, restsNow } from "../data/rests.js";
import { GROUND, breakFree, down, effectTick, fadeGround, hit, hurt, rattle, say, setGround, settle, show } from "./rules.js";
import { eachTurn, opening, phase } from "./traits.js";

export function begin(p, e, o) {
  const opt = o || {};
  const b = { p, e, log: [], turn: 1, over: false, win: false, used: {}, cool: {}, field: null, link: 0, ally: opt.c ? findAlly(opt.c, opt.ctx) : null, ...(opt.more || {}) };
  const r = opt.range || "mid"; p.range = r; e.range = r;
  p.momentum = opt.adv > 0 ? 1.5 : opt.adv < 0 ? -1 : 0; e.momentum = -p.momentum;
  if (opt.rules) { const R = opt.rules; b.rules = R; if (R.ck) p.ck = Math.round(p.ckMax * R.ck); if (R.hp) p.hp = Math.round(p.max * R.hp); if (R.style) e.style = R.style; if (R.ground) b.field = { k: R.ground, left: 99 }; if (R.solo) b.ally = null; }
  if (opt.ground) b.field = { k: opt.ground, left: 4 };
  (opt.lines || []).forEach((l) => b.log.push(l));
  opening(b);
  if (opt.rules && opt.rules.ground) b.field = { k: opt.rules.ground, left: 99 };
  if (p.spec && SPEC_COMBAT[p.spec]) say(b, "You fight as a " + SPEC_COMBAT[p.spec].label + ". " + SPEC_COMBAT[p.spec].p, "n");
  if (b.ally) say(b, b.ally.n + " is with you.", "g");
  plan(b);
  return b;
}

/* a technique big enough that it cannot be thrown in one breath */
export const isBig = (m) => !!m && !!m.big && !!m.made || !!m && (m.kind === "nin" || m.kind === "gen") && !((m.roles || []).includes("snap")) && (!!((ULT_RULES[m.name] || {}).charge) || ((m.tier || 0) >= 6 && (m.pow || 0) >= 150));
export const FOCUS = (p) => Math.max(30, Math.round(p.ckMax * 0.24)) + (p.gp && p.gp.breath ? 10 * p.gp.breath : 0);

export function applyBuff(b, f, eff, name) {
  const You = f.side === "p" ? "You" : f.name;
  if (eff === "evade") { f.evadeUses = (f.evadeUses || 0) + 1; f.fx.evade = f.fx.pin > 0 ? 0 : 1; const u = f.evadeUses; say(b, f.fx.pin > 0 ? "You are held, and cannot use the substitution." : u <= 1 ? "You are ready for a substitution when the next attack comes." : u === 2 ? "You are ready for a substitution again. They expect it now, so it will work less often." : "You try the same substitution again, and they know it by now. It will hardly work.", u <= 2 && !(f.fx.pin > 0) ? "g" : "b"); }
  if (eff === "atk") { f.fx.atk = 3; say(b, You + " gather strength, and your attacks are harder for some turns.", "g"); }
  if (eff === "def") { f.fx.def = 3; f.guard = true; const v = Math.round(f.max * 0.12); f.shield = Math.min(Math.round(f.max * 0.35), (f.shield || 0) + v); say(b, "You put up a wall. It takes the next " + v + " damage.", "g"); }
  if (eff === "acc") { f.fx.acc = 4; settle(f, 12); say(b, "You see every movement early, and are hard to hit.", "g"); }
  if (eff === "ckback") { const n = Math.round(f.ckMax * 0.45); f.ck = Math.min(f.ckMax, f.ck + n); say(b, "+" + n + " chakra.", "g"); }
  if (eff === "grow") { f.fx.atk = 4; f.fx.def = 3; const h = Math.min(f.max - f.hp, Math.round(f.max * 0.14)); f.hp += h; settle(f, 14); say(b, You + " grow as tall as a house. You hit harder and can take more" + (h ? ", +" + h + " HP." : "."), "e"); }
  if (eff === "red") { f.fx.atk = 5; f.fx.def = 3; f.fx.acc = 3; f.ck = f.ckMax; f.hp = Math.min(f.max, f.hp + Math.round(f.max * 0.3)); settle(f, 40); say(b, "Wings of chakra open behind you. You are much stronger for a few turns.", "e"); }
  if (eff === "sage") { f.fx.atk = 3; f.fx.def = 2; f.fx.acc = 3; settle(f, 20); say(b, "You gather your strength. You attack, guard and notice things better for some turns.", "e"); }
  if (eff === "izanagi") { f.fx.izanagi = true; say(b, "You use Izanagi. If you are killed in this fight, it will not have happened, and it will cost you one eye.", "e"); }
  if (eff === "baryon") { f.fx.baryon = 5; f.fx.atk = 3; f.fx.acc = 3; say(b, "You enter Baryon Mode. Every attack hits much harder now.", "e"); }
  if (eff === "gate") { const G = GATE_FX[name] || GATE_FX["Gate of Life"]; f.fx.atk = Math.max(f.fx.atk || 0, G.atk); f.hp = Math.max(1, f.hp - G.hp); const h = G.heal ? Math.min(f.max - f.hp, Math.round(f.max * G.heal)) : 0; f.hp += h; Object.entries(G.more || {}).forEach(([k, n]) => { f.fx[k] = Math.max(f.fx[k] || 0, n); }); settle(f, 12 + G.n * 4); say(b, You + (f.side === "p" ? " open the " : " opens the ") + G.word + " Gate, the " + (GATE_FX[name] ? name : "Gate of Life") + ". " + (h ? "You do not feel tired anymore. +" + h + " HP." : f.side === "p" ? (G.n >= 5 ? "You are faster and stronger than a body should be, and it hurts you." : "You are much stronger now, and it hurts your body.") : "They are much stronger now."), "e"); }
}

export function tick(b, f) {
  const P = f.side === "p"; const g = P ? "b" : "g"; const F = P ? "You" : f.name; const sick = f.lvl >= 80 ? 0.75 : 1;
  ["atk", "def", "acc", "sage", "blind", "fear", "seal", "pin", "pinSafe", "evade", "open"].forEach((k) => { if (f.fx[k] > 0) f.fx[k] -= 1; });
  if (f.fx.stun > 0) f.fx.stun -= 1;
  const boom = effectTick(b, f); if (boom) { hurt(b, f, boom, { soft: true }); rattle(b, f, 9); }
  if (f.second > 0 && !f.breathed && f.hp > 0 && f.hp < f.max * 0.25) { f.breathed = true; const n = Math.round(f.ckMax * 0.3 * f.second); f.ck = Math.min(f.ckMax, f.ck + n); f.fx.quick = 2; say(b, "You find new strength. +" + n + " chakra.", "e"); }
  if (f.steady > 0) f.steady -= 1;
  if (f.pas && f.pas.med_pulse && f.hp > 0) f.hp = Math.min(f.max, f.hp + Math.round(f.max * 0.02));
  settle(f, P ? 5 : 4 + f.lvl * 0.02);
  giftTurn(b, f);
  if (f.weak > 0) f.weak -= 1;
  if (f.form) {
    const fm = FORMS[f.form]; f.formLeft -= 1;
    if (fm.upkeep) f.ck = Math.max(0, (f.ck || 0) - fm.upkeep);
    if (fm.hpTick) { f.hp -= fm.hpTick; say(b, F + " keep up the form, and it costs health. −" + fm.hpTick + " HP.", g); }
    const dry = fm.upkeep && (f.ck || 0) <= 0;
    if (fm.last && f.formLeft <= 0) { f.form = null; f.hp = 0; say(b, F + (P ? " have" : " has") + " burned up everything there was. " + (P ? "Your" : "Their") + " legs give way.", g); return; }
    if (f.formLeft <= 0 || dry) { const ex = fm.exhaust || {}; f.form = null; f.weak = ex.turnsWeak || 2; if (ex.hp) f.hp -= ex.hp; say(b, dry ? "You have no chakra left, and the form is over. You are weak for some turns." : "The form is over. You are weak for some turns.", g); }
  }
  if (f.fx.held > 0) {
    const d = Math.round((3 + f.fx.held * 3) + (P ? b.e.gen : b.p.gen) * 0.035 * f.fx.held); hurt(b, f, d, { inside: true });
    say(b, F + (P ? " are" : " is") + " still caught in the illusion. " + d + " damage.", g);
    if (roll(12 + (f.gen || 0) * 0.3 + (f.doujutsu ? 30 : 0))) { f.fx.held = 0; say(b, F + (P ? " find" : " finds") + " the way out of the illusion.", P ? "g" : "b"); }
  }
  if (f.fx.baryon > 0) { f.fx.baryon -= 1; const d = Math.round(f.max * 0.08); f.hp = Math.max(1, f.hp - d); say(b, "The form burns your life away. −" + d + " HP.", "b"); }
  if (f.fx.burn > 0) { const d = Math.round(10 + f.max * 0.012); f.hp -= d; f.fx.burn -= 1; say(b, "The fire still burns " + (P ? "you" : f.name) + ". −" + d + ".", g); }
  if (f.fx.bleed > 0) { const d = Math.round(f.max * 0.014 * sick * f.fx.bleedN) + 2; f.hp -= d; f.fx.bleed -= 1; if (!f.fx.bleed) f.fx.bleedN = 0; say(b, F + (P ? " lose" : " loses") + " " + d + " to the bleeding.", g); }
  if (f.fx.poison > 0) { const d = Math.round(f.max * 0.009 * sick * f.fx.poisonN) + 2; f.hp -= d; f.fx.poison -= 1; f.fx.poisonN = f.fx.poison ? Math.min(5, f.fx.poisonN + 1) : 0; say(b, "The poison takes " + d + " from " + (P ? "you" : f.name) + ".", g); }
  if (f.momentum > 0) f.momentum = Math.max(0, f.momentum - 0.35);
  if (f.momentum < 0) f.momentum = Math.min(0, f.momentum + 0.35);
}

const finish = (b, who) => { b.over = true; b.win = who === "e"; say(b, who === "e" ? b.e.name + " has been beaten." : "You cannot get up anymore, and lose consciousness.", who === "e" ? "e" : "b"); return true; };
const check = (b) => { const w = down(b); return w ? finish(b, w) : false; };

/* everything after your own move */
export function answer(b, env) {
  const { p, e } = b; const E = env || {};
  const echo = (side) => { const x = (b.echo || []).find((y) => y.side === side && y.at !== b.turn); if (!x) return; b.echo = b.echo.filter((y) => y !== x); const t = side === "p" ? e : p; say(b, "What was left of " + x.n + " hits again. " + x.d + " damage.", side === "p" ? "g" : "b"); hurt(b, t, x.d, { soft: true }); };
  (b.echo || []).forEach((x) => { if (x.at === undefined) x.at = b.turn; });
  allyActs(b); if (E.extra) E.extra(b);
  echo("p"); if (check(b)) return b;
  foeActs(b); echo("e");
  b.lastGuard = p.guard; p.guard = false;
  if (E.god) { p.hp = p.max; p.ck = p.ckMax; p.fx.stun = 0; p.fx.held = 0; p.poise = 0; }
  if (check(b)) return b;
  const reel = p.fx.stun > 0;
  tick(b, p); tick(b, e); fadeGround(b); eachTurn(b); phase(b);
  if (check(b)) return b;
  rested(b); rested(e);
  if (b.rules && b.rules.ground) b.field = { k: b.rules.ground, left: 99 };
  if (b.rules && b.rules.turns && b.turn >= b.rules.turns) { b.over = true; b.win = false; b.timeUp = true; say(b, "The bell rings. The time is over.", "b"); return b; }
  b.turn += 1; b.freeItem = false; plan(b);
  if (reel && !b.reeled) { b.reeled = true; say(b, "You have no Composure left, and lose this turn. It falls when you are hit. A guard brings a good part of it back, and Focus a little.", "b"); answer(b, E); b.reeled = false; }
  return b;
}

/* why a technique cannot be used just now, or null */
export const rulesOf = (m) => m.rule || ULT_RULES[m.name] || restOf(m);
export function limitOf(b, m) {
  if (m.cornered && b.p.hp > b.p.max / 2) return m.name + " only works when you are below half of your health.";
  const r = rulesOf(m); if (!r) return null;
  if (r.once && (b.used[m.name] || 0) >= r.once + (m.more || 0)) return "You have already spent that technique in this fight.";
  if (r.cd && (b.cool[m.name] || 0) > 0) return m.name + " needs " + (b.cool[m.name] === 1 ? "one more turn" : b.cool[m.name] + " more turns") + " before you can use it again.";
  if (r.needsForm && !r.needsForm.includes(b.p.form)) return m.name + " needs " + joinList(r.needsForm.map((f) => (FORMS[f] || {}).n || f)) + ".";
  return null;
}
/* a turn of yours. Returns false when nothing happened and the turn is still yours */
export function step(b, a, env) {
  const { p, e } = b; const E = env || {}; const no = (t) => { say(b, t, "b"); return false; };
  if (b.over) return false;
  const m = a.move; if (b.rules) { const k = a.t === "move" ? (["ken", "wep"].includes(m.kind) ? "tai" : m.kind) : a.t; if ((b.rules.ban || []).includes(k)) return no("Not in this trial."); }
  b.stopped = null; b.broke = null;
  if (p.weaving && !["release", "item"].includes(a.t)) { const w = p.weaving; p.weaving = null; p.ck = Math.min(p.ckMax, p.ck + Math.round(w.paid * 0.5)); say(b, "You let " + w.move.name + " go.", "n"); }

  if (a.t === "guard") { p.guard = true; settle(p, 16); p.ck = Math.min(p.ckMax, p.ck + 12); say(b, "You close your guard. The next attack will do less than half of its damage, unless it is an illusion.", "g"); answer(b, E); return true; }
  if (a.t === "focus") { const n = FOCUS(p); p.ck = Math.min(p.ckMax, p.ck + n); settle(p, 8); say(b, "You gather chakra. +" + n + ". You are easy to hit while you do it.", "g"); answer(b, E); return true; }
  if (a.t === "kai") { breakFree(b, p, !!a.trained); answer(b, E); return true; }
  if (a.t === "together") { if (!b.ally || !b.ally.up || b.link < 4) return no("You are not in step with each other yet."); together(b); if (check(b)) return true; answer(b, E); return true; }
  if (a.t === "call") {
    const cost = p.spec === "sum" ? 10 : 24; if (b.called) return no("It has already come once. It will not come twice."); if (p.ck < cost) return no("Not enough chakra to call it."); p.ck -= cost; b.called = true;
    call(b, a.name, Math.round((p.nin * 0.5 + p.ckMax * 0.12) * (p.spec === "sum" ? 1.45 : 1) * (p.pas && p.pas.sum_blood ? 1.2 : 1))); if (check(b)) return true; answer(b, E); return true;
  }
  if (a.t === "range") {
    const cost = rangeCost(b, m); if (a.to === p.range) return no("You are already at that distance."); if (p.fx.pin > 0) return no("You are held. You cannot change the distance."); if (p.ck < cost) return no("Not enough chakra to shift range.");
    p.ck -= cost; p.range = e.range = a.to; say(b, a.to === "close" ? "Body Flicker. You are at close range now." : a.to === "far" ? "You leap back. You are at long range now." : "You are at medium range now.", "n");
    /* it is hard to hit somebody who is not where the plan was */
    if (b.intent && b.intent.m && b.intent.act === "tai" && a.to === "far") { p.eva += 22; answer(b, E); p.eva -= 22; return true; }
    answer(b, E); return true;
  }
  if (a.t === "item") {
    const it = a.item; const wep = p.spec === "wep" || (p.gp && p.gp.quick); const free = wep && !b.freeItem; if (free) b.freeItem = true;
    useItem(b, it, p.spec === "wep" ? 1.5 : 1); if (check(b)) return true;
    if (free) { say(b, "You used it with your free hand, and still have your turn.", "g"); return true; }
    answer(b, E); return true;
  }
  if (a.t === "release") { const w = p.weaving; if (!w) return no("There is nothing left of it."); p.weaving = null; pay(b, w.move); if (E.oneShot) b.finalKill = true; hit(b, p, w.move, { acc: w.acc, woven: true, kill: E.oneShot }); after(b, w.move); remember(b, w.move); if (check(b)) return true; answer(b, E); return true; }

  /* ---------- a technique ---------- */
  if (!m) return false;
  const rule = rulesOf(m), stop = limitOf(b, m); if (stop) return no(stop);
  const cost = a.cost === undefined ? m.cost || 0 : a.cost;
  if (cost > p.ck) return no("Not enough chakra: " + cost + " needed.");
  p.ck -= cost;
  if (!p.awake && p.lookAwake && (opensEye(m, p.eyeMoves) || (m.kind === "gen" && !(p.eyeMoves || []).length))) p.awake = true;
  if (rule) { b.used[m.name] = (b.used[m.name] || 0) + 1; if (rule.cd) b.cool[m.name] = rule.cd + 1 - (m.soon || 0); /* this turn does not count */ }
  if (isBig(m) && !E.oneShot) { p.weaving = { move: m, acc: a.acc, paid: cost }; say(b, "You begin " + m.name + ". It needs another turn, and they can see you doing it.", "e"); answer(b, E); return true; }
  pay(b, m);
  /* one that hits nobody on the field does not hit anybody here either */ const quiet = m.fitted && m.quiet && !m.pow0;
  if (m.kind === "buff" || quiet) { show(b, "p", m); if (quiet) duelAfter(b, p, b.e, m, false); else applyBuff(b, p, m.eff || "atk", m.base || m.name); setGround(b, m.eff === "def" && /earth|mud|rock/i.test(m.name) ? "earth" : /mist/i.test(m.name) ? "mist" : null); answer(b, E); return true; }
  if (m.kind === "heal") {
    show(b, "p", m); const h = Math.min(Math.round((m.pow || 20) * (0.6 + Math.min(1, a.acc === undefined ? 1 : a.acc) * 0.4) * (p.spec === "med" ? 1.5 : 1)), p.max - p.hp); p.hp += h;
    const cured = p.fx.bleed || p.fx.poison; p.fx.bleed = p.fx.bleedN = 0; p.fx.poison = 0; p.fx.mend = 2; say(b, m.name + ". +" + h + " HP." + (cured ? " The bleeding stops." : ""), "g"); answer(b, E); return true;
  }
  if (E.oneShot) b.finalKill = true;
  const r = hit(b, p, m, { acc: a.acc, kill: E.oneShot });
  if (!r.miss) after(b, m, a);
  remember(b, m);
  if (check(b)) return true;
  answer(b, E); return true;
}

export const remember = (b, m) => { b.recent = (b.recent || []).concat(m.name).slice(-4); };
export function pay(b, m) {
  if (b.p && b.p.side === "p") { const k = m.base || m.name; b.p.cast = { ...(b.p.cast || {}), [k]: ((b.p.cast || {})[k] || 0) + 1 }; } /* what you did in this fight is practice (systems/practice.js) */
  const p = b.p; const x = (ULT_RULES[m.name] || {}).cost2 || {};
  if (x.hp) { p.hp -= x.hp; say(b, "The technique costs you " + x.hp + " health.", "b"); }
  if (x.blind) { b.eyeCost = (b.eyeCost || 0) + x.blind; say(b, "Your eyesight has become worse.", "b"); }
  if (x.eye) { b.eyeGone = true; say(b, "That eye is blind now.", "b"); }
  if (x.lifespan) { const k = m.base || m.name; b.tolls = { ...(b.tolls || {}), [k]: ((b.tolls || {})[k] || 0) + x.lifespan }; say(b, x.lifespan >= 1 ? "It takes " + yearsWord(x.lifespan) + " off your life." : "No body is made for this, and yours wears down.", "b"); }
  if (x.fatal) { b.fatalUse = m.base || m.name; say(b, "You will die of this technique when the fight is over.", "b"); }
}
export function after(b, m, a) {
  const { p, e } = b; if (e.hp <= 0) return;
  if (m.eff === "izanami") { const legend = (e.lvl || 0) >= 88; e.fx.stun = legend ? 4 : 99; e.fx.izanami = true; say(b, legend ? e.name + " is caught in Izanami, and lives through the same few seconds again and again. Somebody this strong will get out of it after some turns." : e.name + " is caught in Izanami, and lives through the same few seconds again and again. The fight is as good as won.", "g"); }
  if (m.eff === "izanagi") applyBuff(b, p, "izanagi");
  if (["acc", "evade", "atk", "def"].includes(m.eff)) applyBuff(b, p, m.eff);
  if (m.self) { p.hp = Math.max(1, p.hp - m.self); say(b, "The technique costs you " + m.self + " HP.", "b"); }
  if (rolesOf(m).includes("call") && !(b.ally && b.ally.up)) call(b, (a && a.beast) || "Something with too many teeth", Math.round(p.nin * 0.55));
}

/* ---------- items ---------- */
export function useItem(b, it, x) {
  const { p, e } = b; const v = it.v || 0; const T = (t, k) => say(b, it.n + ". " + t, k || "g"); const mul = x || 1;
  const boom = (d, roles) => { hurt(b, e, d); Object.assign(b, { shake: (b.shake || 0) + 1, flash: "#e2b24a", pop: d, crit: false }); (roles || []).forEach((r) => r()); };
  if (it.f === "ck") { p.ck = Math.min(p.ckMax, p.ck + v); T("You get " + v + " chakra back."); }
  if (it.f === "hp") { const h = Math.round(v * (p.spec === "med" ? 1.5 : 1)); p.hp = Math.min(p.max, p.hp + h); T("It closes the worst of your wounds. +" + h + " HP."); }
  if (it.f === "evade") { p.fx.evade = 1; setGround(b, "mist", null, 2); T("Smoke is everywhere, and the next attack on you is easy to avoid."); }
  if (it.f === "dmg") { const d = Math.round(v * mul); T("It explodes beside " + e.name + ". " + d + " damage."); boom(d); if (e.hp > 0) { rattle(b, e, 12); } }
  if (it.f === "snap") { const d = Math.round(v * mul); T((e.weaving ? "It hits " + e.name + " in the middle of a hand seal. " : "It hits " + e.name + " in the hand. ") + d + " damage."); if (e.weaving) { const w = e.weaving; e.weaving = null; b.intent = { act: "reel" }; say(b, w.move.name + " is broken off.", "g"); } boom(d); }
  if (it.f === "poison") { e.fx.poison = Math.min(6, (e.fx.poison || 0) + 4); e.fx.poisonN = Math.max(2, e.fx.poisonN || 0); T(e.name + " is poisoned."); boom(Math.round(8 * mul)); }
  if (it.f === "pin") { e.fx.pin = 3; e.fx.evade = 0; e.fx.pinSafe = 5; T("The wire is tight around " + e.name + "'s legs, and holds them where they are."); }
  if (it.f === "blind") { e.fx.blind = 3; T("The light blinds " + e.name + ", who misses more often now."); if (e.weaving && roll(50)) { e.weaving = null; b.intent = { act: "reel" }; } }
  if (it.f === "lay") { e.fx[it.k] = Math.max(e.fx[it.k] || 0, it.t); T({ oil: e.name + " is covered in oil. The next fire will burn much more.", chill: e.name + " is half frozen, and slower.", mark: "There is a white mark on " + e.name + " now. The next hit cannot miss, and is harder." }[it.k]); }
  if (it.f === "cure") { cleanse(p); p.hp = Math.min(p.max, p.hp + v); T("Poison, bleeding, burns and everything else on you are gone. +" + v + " HP."); }
  if (it.f === "calm") { p.poise = 0; p.fx.fear = 0; p.steady = Math.max(p.steady, 2); T("You are calm again, and have all of your Composure back."); }
  if (it.f === "wake") { p.fx.held = 0; p.fx.blind = 0; T("The smell wakes you up. The illusion is gone, and you can see again."); }
  if (it.f === "ward") { const s = Math.round(p.max * v); p.shield = Math.min(Math.round(p.max * 0.4), (p.shield || 0) + s); T("A shield rises in front of you. It takes the next " + s + " damage."); }
  if (it.f === "ground") { b.field = null; setGround(b, it.g, null, 4); T("You break it open, and the ground changes. " + GROUND[it.g].d); }
  if (it.f === "atk") { p.fx.atk = 4; p.hp = Math.max(1, p.hp - v); T("Your attacks are stronger for some turns. It costs you " + v + " HP."); }
  if (it.f === "crack") { const d = Math.round(v * mul); e.guard = false; e.shield = 0; T("It breaks the guard and the shield of " + e.name + ". " + d + " damage."); boom(d); if (e.hp > 0) rattle(b, e, 24); }
}
export const rangeCost = (b, m) => ((m && m.cost) || 4) * (b.field && b.field.k === "earth" ? 2 : 1);
export const kaiChance = (p) => cl(Math.round((p.gen || 0) * 0.45 + 24 + (p.doujutsu ? 25 : 0) - (p.fx.held || 1) * 6 + (p.wise || 0) * 9 + (p.pas && p.pas.stubborn ? 20 : 0)), 12, 97);
