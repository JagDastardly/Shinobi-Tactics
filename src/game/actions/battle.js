/* Between the game and a fight: who you are, who they are, what is in your pockets.
   The rules of the fight itself are in combat/, and combat/fight.js is the way in. */

import { openWay } from "../combat/hunterTricks.js";
import { sibsOf } from "../core/kin.js";
import { lvlOf } from "../world/calendar.js";
import { personFor } from "../combat/foes.js";
import { ENEMIES, NAMED, eraOf } from "../data/shinobi.js";
import { homeOf, homes } from "../world/homes.js";
import { STORIES } from "../data/lore.js";
import { ask } from "../systems/registry.js";
import { personLook } from "../data/looks.js";
import { grade } from "../core/grades.js";
import { pick, cl, clone, power, roll, rr, clanName } from "../core/helpers.js";
import { HAND_SEALS, enemyFighter, playerFighter, sealSeqFor } from "../battle/engine.jsx";
import { FORMS } from "../battle/forms.js";
import { begin, step } from "../combat/fight.js";
import { makeBoss } from "../combat/boss.js";
import { skillsFor } from "../combat/foeSkills.js";
import { firstName } from "../core/text.js";
import { down, hurt } from "../combat/rules.js";
import { movesOf } from "../combat/loadout.js";
import * as Grid from "../tactics/battle.js";
import { mapFor } from "../tactics/maps.js";
import { pickQuest } from "../tactics/field.js";
import { faceFor, lookOfLife } from "../ui/figures.js";
import { canRest } from "../ui/eyeArt.js";
import { kgMoves } from "../clans/founding.js";
import { holds } from "../systems/nindo.js";
import { isMatch } from "../systems/toll.js";
import { GATE } from "../data/gates.js";
import { closeGates, duelWave, gateCut, gateOf, mayOpen, openGates } from "../combat/gates.js";
import { don, formAs } from "../combat/cloak.js";
import { openOn } from "../tactics/gates.js";
import { gateMoves } from "../systems/gates.js";
import { eyesNow, settleFates, willFall } from "../systems/fallNow.js";
import { PERFECTS, filled, practice, quality, remembers, stepLine, stepOf } from "../core/seals.js";

export const EASE = { easy: ["Gentle", 0.86, "Opponents are weaker. For when you came for the story."], std: ["Standard", 1, "As written."], hard: ["Unforgiving", 1.12, "Opponents are stronger. Read them, or lose."] };

/* fights somebody goes into meaning to kill. Every other win is as many dead as the person who won it wants */
const DEADLY = ["hit", "raid", "remnant", "terror", "coup", "waytop", "waykage", "warpath", "akaorder", "akhunt", "descent", "clearname"];
export const deadly = (cx) => DEADLY.includes(cx.type) || (cx.type === "named" && !!cx.mean) || (cx.type === "register" && cx.terms === "death") || (cx.type === "feud" && cx.act === "strike") || (cx.type === "war" && !!(cx.decap || cx.kagevkage || cx.headDuel));

const LOWEST = { C: 0.84, B: 0.84, A: 0.91, S: 0.95 };
export const sentTo = (lvl, pw, key) => Math.max(LOWEST[key] || 1, 1 - (Math.max(0, lvl - 4 - pw) / lvl) * 0.75);
/* how strong the people on the other end of a job usually are, next to you: [the weakest, the strongest, in a word] */
export function dangerOf(c, key) {
  const pw = power(c), l = (STORIES[key] || []).filter((s) => s.e && ENEMIES[s.e]).map((s) => ENEMIES[s.e].lvl * sentTo(ENEMIES[s.e].lvl, pw, key)); if (!l.length) return null;
  const lo = Math.min(...l), hi = Math.max(...l), mid = l.reduce((a, n) => a + n, 0) / l.length - pw; return [grade(lo), grade(hi), mid > 20 ? "far too much for you alone" : mid > 9 ? "dangerous" : mid > -4 ? "a fair fight" : "easy work"];
}
export const dangerLine = (c, key) => { const d = dangerOf(c, key); return d ? " Opponents are likely " + (d[0] === d[1] ? "about " + d[0] : d[0] + " to " + d[1]) + ", and you are " + grade(power(c)) + ": " + d[2] + "." : ""; };
/* the hardest rank of missions that is a fair fight for this person, for the suggestions on the main page: { k, d } */
export function fairJob(c) { const l = ["S", "A", "B", "C"].filter((k) => c.rank >= (k === "S" || k === "A" ? 4 : k === "B" ? 3 : 2)).map((k) => [k, dangerOf(c, k)]).find(([, d]) => d && ["a fair fight", "easy work"].includes(d[2])); return l ? { k: l[0], d: l[1][2] === "easy work" ? "weaker than you are" : "about as strong as you are" } : { k: "D", d: null }; }
/* what there is to do besides fighting. If it is about somebody of yours, it is really them */
function goalOf(c, cx, key) {
  const q = pickQuest(cx, key, c.year); if (!q || !q.kin) return q; const n = (c.hostage || {}).n, p = sibsOf(c).concat(c.kids || []).find((x) => x.name === n);
  return n ? { ...q, n, look: p ? faceFor(c, p) : undefined, young: p && p.age < 13 } : q;
}
/* carry: a fighter from the fight before, for fights that follow straight on */
export function startBattle(game, enemyKey, ctx, adv, opener, forced, carry) {
  const { c, setQuest, cinema, setBt } = game;
  /* an unknown template used to leave the button looking dead — fall back rather than throw */
  let tpl = ENEMIES[enemyKey] || (NAMED[enemyKey] ? { ...NAMED[enemyKey], lvl: lvlOf(c, enemyKey) } : null);
  if (!tpl) { enemyKey = "hunter"; tpl = ENEMIES.hunter; }
  let cx = ctx || {};
  /* somebody who has sworn never to take a life is asked before going into a fight that is meant to end in one */
  if (holds(c, "life") && !cx.sworn && deadly(cx)) { game.guard("life", () => startBattle({ ...game, c: game.cRef.current }, enemyKey, { ...cx, sworn: true }, adv, opener, forced, carry)); return; }
  if (cx.type === "war" && c.war && c.war.intel) adv = Math.max(adv, 1);
  if (!forced && !NAMED[enemyKey] && cx.type === "war" && c.war && c.war.foeClan) {
    forced = { name: clanName(roll(50) ? "m" : "f", c.war.foeClan), title: null };
  }
  /* there are nine hosts, and no others: an enemy who is called one is one of them, if you could meet one now (systems/beastHunt.js) */
  if (enemyKey === "jin" && !forced && cx.type !== "proving") { const H = ask("strayHost", c, cx); if (H) { forced = H.forced; if (H.id) cx = { ...cx, beast: H.id, stray: 1 }; } }
  if (cx.lvl) tpl = { ...tpl, lvl: cx.lvl };
  /* the desk does not send somebody on their first B-rank against the worst of what is out there */
  const green = ctx && ["mission", "contract"].includes(ctx.type) && !ctx.beastId ? { C: Math.min(1, 0.92 + (c.missions || 0) * 0.01), B: Math.min(1, 0.84 + Math.max(0, (c.missions || 0) - 4) * 0.009), A: Math.min(1, 0.86 + Math.max(0, (c.missions || 0) - 12) * 0.006) }[ctx.key] || 1 : 1;
  /* and it matches the job to the person, as far as it can: somebody weaker than the work is sent to the easier end of it */
  const scale = (ctx && ["mission", "contract"].includes(ctx.type) && !ctx.beastId ? sentTo(tpl.lvl, power(c), ctx.key) : 1) * (adv > 0 ? 0.88 : adv < 0 ? 1.12 : 1) * (EASE[c.fightEase] || EASE.std)[1] * green;
  /* anybody without a name of their own gets one here, with a family, a nature and techniques that go with how strong they are */
  const abroad = homes(c).filter((v) => ["konoha", "suna", "kiri", "kumo", "iwa"].includes(v)), near = cx.vid || (cx.type === "patrol" || cx.type === "mission" ? pick(abroad.length ? abroad : ["konoha", "suna", "kiri", "kumo", "iwa"]) : null), who = personFor(enemyKey, { ...tpl, lvl: tpl.lvl * scale }, { name: forced && forced.name, village: near, plain: (forced && forced.auto) || cx.type === "chunin" });
  const e = enemyFighter(who.tpl, 1, false, who.name ? { ...(forced || {}), name: who.name } : forced, eraOf(c).hideVillages, enemyKey);
  if (forced && forced.same) { const k = e.kit.length, f = forced.same; if (f.kit && k) e.kit = f.kit.map((m) => ({ ...m, pow: m.pow ? Math.round(m.pow * e.lvl / Math.max(1, f.lvl || e.lvl)) : m.pow })); if (f.nature) e.nature = f.nature; if (f.traits) e.traits = f.traits.slice(); who.traits = null; who.special = f.special; }
  if (forced && forced.desc) e.desc = forced.desc; if (forced && forced.look) { /* somebody who has left a village wears in the fight what they wear in the scene before it */ e.lookData = { ...(forced.of ? faceFor(c, forced.of) : forced.look) }; delete e.lookData.feel; } if (forced && forced.saw) e.knows = forced.saw; if (forced && forced.garb) { e.garb = forced.garb; e.lookData = ask("inGarb", e.lookData || personLook(e.name, { gender: forced.g }), forced.garb.vid, forced.garb.kind); }
  if (who.traits && who.traits.length) e.traits = who.traits; if (who.tpl.rated) e.rated = who.tpl.rated; if (who.special) e.special = who.special;
  /* what is on their headband, and whether they have put a scratch through it */
  { const h = homeOf(c, enemyKey, cx, near, e.name); e.band = h.band; e.cut = h.cut; }
  /* which of the nine somebody lets out */ if (cx.beast) e.host = cx.beast;
  const p = playerFighter(c); { const S = ask("mySpike", c); if (S && cx.type !== "proving") p.spike = { ...S }; }
  /* a nemesis, a rival, or somebody without a village: a fight in stages (combat/boss.js) */
  { const B = cx.boss || ask("bossIn", c, e, cx, NAMED[enemyKey] ? enemyKey : null); if (B && !(cx.rules && cx.rules.turns)) makeBoss(e, B, c.combat === "grid");
    /* what somebody this strong has learned (combat/foeSkills.js) */
    if (!["beastRaw", "classmate"].includes(enemyKey) && !["proving", "chunin", "spar"].includes(cx.type)) e.traits = [...new Set(e.traits.concat(skillsFor(e.name, e.style, e.rated || e.lvl, e.stages ? 1 : 0)))]; }
  /* ordinary eyes until the first technique that needs more than that (tactics/battle.js and combat/fight.js set awake) */
  { const rests = canRest(c); p.lookData = lookOfLife({ ...c, look: c.look ? { ...c.look, eyesOn: undefined } : c.look }, !rests); delete p.lookData.feel; if (cx.hunt && c.hunter && c.hunter.wear) p.lookData = ask("myGarb", c, p.lookData) || p.lookData; if (rests) { p.lookAwake = lookOfLife(c, true); p.eyeMoves = c.myClan && c.clan === c.myClan.name && c.myClan.kg ? kgMoves(c.myClan.kg).map((m) => m.name) : []; } }
  if (cx.type === "proving") p.hp = p.max;
  if (cx.iron) { p.max = Math.round(p.max * 1.15); p.hp = Math.round(p.hp * 1.15); } /* armor that has been tied up well */
  if (carry) { p.hp = Math.min(p.max, Math.round(carry.hp + p.max * 0.33)); p.ck = Math.min(p.ckMax, Math.round(carry.ck + p.ckMax * 0.5)); }
  const close = ["op", "terror", "raid"].includes(cx.type);
  const lines = [];
  if (opener) lines.push({ t: opener, k: adv > 0 ? "g" : adv < 0 ? "b" : "n" });
  lines.push({ t: e.name + ": " + e.title + ". " + e.desc, k: "e" });
  if (e.stages) lines.push({ t: e.stages.open + " " + (e.stages.known ? "You know what " + firstName(e.name) + " is holding back: " + e.stages.n + "." : e.name + " is holding something back."), k: "e" });
  if (e.knows) lines.push({ t: e.name + " has fought you before and has prepared for " + e.knows + ".", k: "b" });
  if (close) lines.push({ t: "You are already on top of each other. No room for long-range work.", k: "n" });
  if (p.hp < p.max * 0.9 && cx.type !== "proving") lines.push({ t: "You came into this hurt, at " + Math.round(p.hp) + " of " + p.max + " health.", k: "b" });
  setQuest(null);
  /* a fight worth a movie moment — same tiers as a kill that matters, just before the first hit lands.
     Cinema Mode forces the same face-off and frame onto every fight, not just the legendary ones —
     it just doesn't lie about the tier when there isn't one. */
  const lv = e.rated || e.lvl, legendTier = lv >= 95 ? 3 : lv >= 85 ? 2 : lv >= 70 ? 1 : 0;
  const cinemaOn = cinema === "max";
  const showIntro = (legendTier > 0 || cinemaOn || !!e.stages) && !carry;
  if (c.combat === "grid") {
    const allies = (cx.rules || {}).solo ? [] : cx.with || Grid.companions(c, cx);
    const quest = carry ? null : goalOf(c, cx, enemyKey);
    setBt(willFall(c, openWay(Grid.begin(p, e, { map: mapFor(cx, enemyKey, cx.vid || c.village, Grid.help(allies), (quest || {}).k), flip: roll(50), ctx: cx, vid: cx.vid || c.village, quest, allies, adv, lines, rules: cx.rules, more: { god: !!(c.cheats && c.cheats.god), guard: c.guardBattles > 0, legendTier, cinemaOn, showIntro, upkeep: (c.reanimated || []).length ? game.reanimUpkeep(c) : 0 } }), cx.way), cx));
  } else setBt(openWay(begin(p, e, { c, ctx: cx, adv, lines, rules: cx.rules, range: close ? "close" : "mid", more: { ctx: cx, guard: c.guardBattles > 0, legendTier, cinemaOn, showIntro, where: mapFor(cx, enemyKey, cx.vid || c.village, 0).id } }), cx.way));
  if (showIntro) setTimeout(() => setBt((prev) => (prev && prev.showIntro ? { ...prev, showIntro: false } : prev)), 2700);
}

/* n: which of the Eight Gates. key "shut" closes them. id: which of your people on the field, if it is not you */
export function enterForm(game, key, n, id) {
  const { enterForm, setBt, c } = game;
  setBt((b0) => {
    if (!b0) return b0;
    const b = b0.mode === "grid" ? Grid.openGrid(b0) : clone(b0); const p = (id && b.units && b.units.find((q) => q.id === id)) || b.p; const lg = b.log;
    if (key === "shut") { if (closeGates(b, p, "own") && b.mode === "grid") Grid.float(b, p, "GATES SHUT", "word"); return b; }
    if (key === "gates") { const no = mayOpen(b, p, n, isMatch(b.ctx)); if (no) { lg.push({ t: (p === b.p ? "You" : p.name) + " cannot open the " + ((GATE[n] || {}).word || "next") + " Gate: " + no + ".", k: "n" }); return b; } if (b.mode === "grid") { openOn(b, p, n); Grid.judge(b); } else { const r = openGates(b, p, n); duelWave(b, p, r.wave); gateCut(b, p, n); } return b; }
    const fm = formAs(key, c.beast ? c.beast.stage || 0 : undefined); if (!fm) return b0;
    if (p.form === key) { lg.push({ t: "You are already holding it.", k: "n" }); return b; }
    if (p.weak > 0) { lg.push({ t: "You are still shaking from the last one. Not yet.", k: "b" }); return b; }
    if ((fm.enter || 0) > p.ck) { lg.push({ t: fm.n + " needs " + fm.enter + " chakra to open and you have " + p.ck + ".", k: "b" }); return b; }
    p.ck -= fm.enter || 0;
    if (key === "sage" && roll(cl(34 - (c.stats.con || 40) * 0.28, 4, 30))) {
      p.hp -= rr(18, 34); p.weak = 2;
      lg.push({ t: fm.fail || "It went wrong.", k: "b" });
      return b;
    }
    p.form = key; p.formLeft = fm.turns; if (c.beast && ["v1", "v2", "tbm", "baryon"].includes(key)) don(b, p, key, c.beast.id, c.beast.stage || 0); { const y = (fm.exhaust || {}).lifespan; if (y) b.tolls = { ...(b.tolls || {}), [fm.n]: ((b.tolls || {})[fm.n] || 0) + y }; }
    lg.push({ t: fm.line + " " + fm.n + ": " + fm.turns + " turns, " + (fm.upkeep ? fm.upkeep + " chakra a turn" : "no chakra cost") + (fm.hpTick ? " and " + fm.hpTick + " HP a turn" : "") + ".", k: "e" });
    return b;
  });
}

export const STRIKE = { name: "Strike", kind: "tai", pow: 14, cost: 0, nature: null, seals: 0 };
export function playerMoves(game) {
  const { c, sealsNeeded } = game;
  const list = [STRIKE];
  movesOf(c).filter((m) => !m.op || (game.bt && game.bt.mode === "grid")).forEach((m) => { m.full = m.seals || 0; m.seals = sealsNeeded(m); list.push(m); });
  /* what an open Gate brings with it */ { const n = game.bt ? gateOf(game.bt.p) : 0; if (n) gateMoves(c, n).forEach((m) => { m.full = m.seals = 0; if (!list.some((q) => q.name === m.name)) list.push(m); }); }
  if (c.eye) list.push({ name: c.eye.t + " (focus)", kind: "buff", eff: "acc", cost: 8, pow: 0, seals: 0 });
  [].concat(ask("keepMoves", c, game.bt) || [], ask("oathMoves", c) || []).forEach((m) => list.push(m)); /* what the clan keeps */
  if (c.curse) list.push({ name: "Curse Mark", kind: "buff", eff: "atk", cost: 14, pow: 0, seals: 0 });
  list.push({ name: "Close in", kind: "range", to: "close", cost: 4 });
  list.push({ name: "Keep distance", kind: "range", to: "far", cost: 6 });
  list.push({ name: "Reset range", kind: "range", to: "mid", cost: 4 });
  return list;
}

/* the dead you raised move whether or not you tell them to */
function souls(game, b) {
  const { c, reanimUpkeep } = game; const ids = (c.reanimated || []).filter((id) => NAMED[id]); if (!ids.length) return;
  const up = reanimUpkeep(c);
  if (b.p.ck < up) { b.p.ck = 0; b.log.push({ t: "You cannot feed the bindings. Your reanimations stand still this turn.", k: "b" }); return; }
  b.p.ck -= up;
  ids.forEach((id) => { if (!roll(48)) return; const n = NAMED[id]; const d = Math.round(lvlOf(c, id) * 0.5 * (0.8 + Math.random() * 0.5)); b.log.push({ t: n.name + " moves without being told to and strikes. " + d + " damage.", k: "g" }); hurt(b, b.e, d, { soft: true }); });
}

/* a technique in the menu was chosen. Most of the time the character forms the seals; by hand is a setting */
export function cast(game, move) { if (move.seals > 0 && game.sealMode === "hand") openSealQTE(game, move); else act(game, move); }

export function openSealQTE(game, move) {
  const { bt, sealQTE, sealsNeeded, evadeCost, c, setSealQTE } = game;
  if (!bt || bt.over || sealQTE) return;
  const need = sealsNeeded(move), name = move.base || move.name;
  const cost = move.kind === "buff" && move.eff === "evade" ? evadeCost(bt.p, move.cost || 0) : (move.cost || 0);
  if (cost > bt.p.ck) return;
  const sequence = sealSeqFor(name, 9).slice(0, need).map((id) => HAND_SEALS.find((x) => x.id === id) || HAND_SEALS[0]);
  const done = game.sealFull ? 0 : Math.min(filled(c, name, sequence.length), sequence.length - 1);
  setSealQTE({ move, sequence, index: done, hits: done, start: done, results: sequence.slice(0, done).map(() => true), picks: sequence.slice(0, done).map((q) => q.id), shown: remembers(c, name, sequence.length), step: stepOf(c, name), left: Math.max(0, PERFECTS - (bt.perfect || 0)) });
}

export function answerSealQTE(game, pickedId) {
  const { sealQTETimer, sealQTE, setSealQTE, c } = game;
  if (sealQTETimer.current) { clearTimeout(sealQTETimer.current); sealQTETimer.current = null; }
  const prev = sealQTE;
  if (!prev || prev.done || !pickedId) return;
  const correct = prev.sequence[prev.index].id === pickedId;
  const hits = prev.hits + (correct ? 1 : 0), results = [...prev.results, correct], picks = [...(prev.picks || []), pickedId], nextIndex = prev.index + 1;
  if (nextIndex < prev.sequence.length) { setSealQTE({ ...prev, hits, results, picks, index: nextIndex }); return; }
  const clean = hits === prev.sequence.length, gift = clean && prev.left > 0 ? c.sealGift || "power" : null, mv = prev.move;
  /* it is never worse than they would have done alone */
  const acc = gift === "power" ? 1.15 : clean ? 1 : quality(c, mv);
  setSealQTE({ ...prev, hits, results, picks, index: nextIndex, done: true, gift });
  sealQTETimer.current = setTimeout(() => { sealQTETimer.current = null; act(game, mv, null, { acc, clean, gift }); setSealQTE(null); }, 520);
}

/* somebody of yours has gone down, and what happens to them is written into the life now, and not at the end. If an eye opens because of it, the fight waits until you have seen it */
export function fallNow(game) { const b = Grid.openGrid(game.bt); let eye = false; b.seen = b.fell; b.fx = []; game.commit((c, L) => { eye = settleFates(c, L, b); }); if (eye) b.eyes = 1; game.setBt(b); }
export function eyesOpen(game) { const b = Grid.openGrid(game.bt), c = game.cRef.current || game.c; delete b.eyes; b.fx = []; eyesNow(c, b, lookOfLife(c, true)); Grid.float(b, b.p, "THE EYES OPEN", "word"); game.setBt(b); }

/* one of your turns. `move` is a technique or { kind: guard | focus | kai | release | together | call | range } */
export function act(game, move0, itemId, hand) {
  let move = move0, qteAcc = hand ? hand.acc : undefined, up = ""; /* up: this technique has just become easier */
  if (move && move.full > 0 && game.bt && !game.bt.over) {
    const nm = move.base || move.name, { c: who, setC: put } = game; if (qteAcc === undefined) qteAcc = quality(who, move);
    if (hand && hand.gift === "thrift") move = { ...move, cost: Math.round((move.cost || 0) * 0.67) };
    if ((move.cost || 0) <= game.bt.p.ck) { const k = hand && hand.clean ? 2 : 1; up = stepLine(nm, practice({ ...who }, nm, k)); put((p0) => { if (!p0) return p0; const n = { ...p0 }; practice(n, nm, k); return n; }); }
    if (stepOf(who, nm) >= 4) move = { ...move, sealed: true };
  }
  const { bt, setTsukuFx, setBt, c, ITEM_DEF, setC, evadeCost } = game;
  if (!bt || bt.over || (!move && !itemId)) return;
  if (bt.mode === "grid") { gridCast(game, move, qteAcc, hand, up); return; }
  const b = clone(bt); const { p, e } = b; if (hand && hand.gift) { b.perfect = (b.perfect || 0) + 1; if (hand.gift === "quick") p.fx.quick = Math.max(p.fx.quick || 0, 2); }
  if (up) b.log.push({ t: up, k: "g" });
  const cheats = c.cheats || {};
  const env = { god: cheats.god, oneShot: cheats.oneShot, extra: (x) => souls(game, x) };
  /* the moon, in the middle of a fight: anyone short of a legend is simply asleep */
  if (move && move.name === "Infinite Tsukuyomi" && p.ck >= (move.cost || 0)) {
    setTsukuFx(Date.now());
    setTimeout(() => setTsukuFx(null), 4300);
    if ((e.lvl || 0) < 100) {
      p.ck -= move.cost || 0;
      b.log.push({ t: "The moon turns red. " + e.name + " looks up at it like everybody else in the world, and does not look down again.", k: "e" });
      e.hp = 0; b.over = true; b.win = true;
      b.log.push({ t: e.name + " is dreaming the life they wanted. The fight is over.", k: "e" });
      setBt(b); return;
    }
    b.log.push({ t: e.name + " is strong enough to feel the dream and refuse it. It still costs them.", k: "e" });
  }
  let a;
  if (itemId) {
    const it = ITEM_DEF[itemId]; if (!it || !c.items[itemId]) return;
    if (!(b.rules && (b.rules.ban || []).includes("item"))) setC((prev) => { const n = clone(prev); n.items[itemId] -= 1; if (n.items[itemId] <= 0) delete n.items[itemId]; return n; });
    a = { t: "item", item: it };
  } else if (["guard", "focus", "release", "together", "kai"].includes(move.kind)) a = { t: move.kind };
  else if (move.kind === "call") a = { t: "call", name: beastOf(c) };
  else if (move.kind === "range") a = { t: "range", to: move.to, move };
  else if (move.name === "Breaking a Genjutsu") { if (p.ck < (move.cost || 0)) return; p.ck -= move.cost || 0; a = { t: "kai", trained: true }; }
  else a = { t: "move", move, acc: qteAcc, beast: beastOf(c), cost: move.kind === "buff" && move.eff === "evade" ? evadeCost(p, move.cost || 0) : move.cost || 0 };
  step(b, a, env);
  setBt(b);
}
export const beastOf = (c) => (c.summon ? "One of the " + String(c.summon).split(" of ")[0].toLowerCase() : "Something with too many teeth");

/* the same technique, aimed at a tile. bt.pend is where */
function gridCast(game, move, acc, hand, up) {
  const { bt, setBt, c, evadeCost, setTsukuFx } = game; const b = Grid.openGrid(bt); const at = b.pend || { x: b.p.x, y: b.p.y }; b.pend = null; b.fx = []; if (hand && hand.gift) { b.perfect = (b.perfect || 0) + 1; if (hand.gift === "quick") b.p.fx.quick = Math.max(b.p.fx.quick || 0, 2); }
  if (b.active !== "hero") return; if (up) b.log.push({ t: up, k: "g" });
  if (move.name === "Infinite Tsukuyomi" && b.p.ck >= (move.cost || 0) && b.e.lvl < 100) {
    setTsukuFx(Date.now()); setTimeout(() => setTsukuFx(null), 4300); b.p.ck -= move.cost || 0;
    b.log.push({ t: "The moon turns red. Everybody looks up, and nobody looks down again.", k: "e" }); b.units.forEach((u) => { if (u.team === "e") u.gone = true; }); Grid.judge(b); setBt(b); return;
  }
  const no = Grid.perform(b, b.p, move, at.x, at.y, { acc, cost: move.kind === "buff" && move.eff === "evade" ? evadeCost(b.p, move.cost || 0) : move.cost || 0, beast: beastOf(c), kill: !!(c.cheats && c.cheats.oneShot) });
  if (no) b.log.push({ t: no, k: "b" });
  setBt(b);
}

export function orderAlly(game, k) { game.setBt((b) => (b && b.ally ? { ...b, ally: { ...b.ally, order: k } } : b)); }

export function flee(game) {
  const { bt, c, setBt } = game;
  if (bt.mode === "grid") { gridFlee(game); return; }
  const b = clone(bt); if (b.shut) { b.log.push({ t: "There are walls of rock on every side. You cannot run away from here.", k: "b" }); setBt(b); return; }
  if (b.p.fx.pin > 0) { b.log.push({ t: "You turn to run, and your feet do not come with you.", k: "b" }); setBt(b); return; }
  const chance = cl(32 + c.stats.spd * 0.65 + (b.p.range === "far" ? 18 : b.p.range === "close" ? -12 : 0) + (b.field && b.field.k === "mist" ? 15 : 0), 18, 95);
  if (roll(chance)) {
    b.over = true; b.win = false; b.fled = true;
    b.log.push({ t: "You break contact, Body Flicker, and vanish into the trees. The fight is over, for now.", k: "n" });
  } else {
    b.log.push({ t: "You turn to run. They are already on you. The price of the attempt is paid in blood.", k: "b" });
    b.p.hp -= rr(14, 28);
    if (down(b) === "p") { b.over = true; b.win = false; b.log.push({ t: "You do not get back up.", k: "b" }); }
  }
  setBt(b);
}

/* putting your hands up. It always works, and it always costs: some of what you are carrying, and what people say.
   Nobody takes a surrender where the whole point was that one of you would not walk away */
const NO_QUARTER = ["proving", "exam", "chunin", "madara", "warden", "vaultalert", "coup", "descent", "iron", "trial"];
export const canYield = (b) => !!b && !b.over && !NO_QUARTER.includes((b.ctx || {}).type) && !(b.ctx || {}).headDuel && (b.turn || 1) >= 2;
export function surrender(game) {
  const { bt, setBt, c } = game; if (!canYield(bt)) return;
  const go = () => setBt((b0) => { const b = b0.mode === "grid" ? Grid.openGrid(b0) : clone(b0); b.fx = []; b.over = true; b.win = false; b.fled = true; b.yielded = true; b.active = null; b.log.push({ t: "You put your hands where they can see them. " + b.e.name + " looks at you for a while, and then holds out a hand for your purse.", k: "n" }); return b; });
  if (holds(c, "giveup")) game.guard("giveup", go); else go();
}

/* on the grid, the edge of the board is the way out */
function gridFlee(game) {
  const { bt, c, setBt } = game;
  /* leaving somebody on the ground is a choice, and it is marked */
  if (!game.leaving && holds(c, "comrades") && bt.units.some((q) => q.team === "p" && q.down && !q.bound && !q.hero && !q.ghost && q.id !== bt.p.carry && (c.team || []).some((t) => t.name === q.name && t.alive))) { game.guard("comrades", () => gridFlee({ ...game, leaving: true, c: game.cRef.current })); return; } const b = Grid.openGrid(bt), u = b.p; b.fx = []; if (b.active !== "hero" || b.acted) return;
  if (b.shut) { b.log.push({ t: "There are walls of rock on every side. You cannot run away from here.", k: "b" }); setBt(b); return; }
  if (u.fx.pin > 0) { b.log.push({ t: "You turn to run, and your feet do not come with you.", k: "b" }); setBt(b); return; }
  const edge = u.x === 0 || u.y === 0 || u.x === b.w - 1 || u.y === b.h - 1; const close = Math.min(...Grid.team(b, "e").map((q) => Math.abs(q.x - u.x) + Math.abs(q.y - u.y)));
  if (roll(edge ? (close > 1 ? 100 : 80) : cl(12 + c.stats.spd * 0.4 + close * 6, 10, 75))) { b.over = true; b.win = false; b.fled = true; b.active = null; b.leftBehind = b.units.filter((q) => q.team === "p" && q.down && !q.bound && !q.hero && q.id !== u.carry).map((q) => q.name); if (u.carry) b.brought = (b.units.find((q) => q.id === u.carry) || {}).name; b.log.push({ t: "You are over the edge of it and gone before they have turned around. The fight is over, for now.", k: "n" }); }
  else { b.acted = true; b.log.push({ t: "You look for a way out, and they are standing in it.", k: "b" }); Grid.float(b, u, "NO WAY OUT", "word"); }
  setBt(b);
}
