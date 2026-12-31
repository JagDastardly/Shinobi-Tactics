/* Rivals and nemeses: people who measure themselves against you, and people who want you gone.
   Every one of them begins with something that has happened: a promotion, a lost contest, a fight that one of you got away from. The reason is kept (rv.why, rv.say) and everything they do later refers to it.
     p.rv = { k: "rival" | "nemesis", y: since when, why: the reason as you would tell it, say: the reason in their words, heat: 0 to 100, w, l: contests that you won and lost, last: year they last did something, pl: where }
   A rival is somebody of your year (systems/peers.js). They want to be better than you, and most of them like you. It becomes bitter only if things between you go wrong again and again.
   A nemesis is anybody: a rival it went wrong with, or an enemy from a fight who escaped, or whom you escaped from. Strangers are kept in c.foes, with the way they fight, so that it is the same person every time.
     startRival, startNemesis, bitterOf(c), foeOf(c, name), fightCall(c, p)
     fightOver (asked by actions/battleOutcome.js after every fight) decides whether somebody from that fight will be back
   Nobody hates for ever for no reason: heat falls every year in which nothing happens. */
import { big } from "./bynames.js";
import { early } from "../core/oldwords.js";
import { sibsOf } from "../core/kin.js";
import { P, cl, money, pick, power, roll, rr } from "../core/helpers.js";
import { chimes, leaning, moved, near } from "../core/mind.js";
import { mostAt } from "../core/grown.js";
import { note, placeOf } from "../core/facts.js";
import { personLook } from "../data/looks.js";
import { TEMPERS } from "../data/gifts.js";
import { says } from "../data/voices.js";
import { NAMED, killFeat, killNamed, newsItem } from "../data/shinobi.js";
import { lvlOf } from "../world/calendar.js";
import { chron } from "../world/chronicle.js";
import { here } from "../world/figures.js";
import { vName2 } from "../world/incidents.js";
import { remember } from "../world/memory.js";
import { F, M, bond, them, their, they } from "./arcs.js";
import { changeHeart, everyPeer, jot, leanP, living, peer, wants } from "./peers.js";
import { odds, oddsWord, queueScene, sceneOf, scenes, tryOdds } from "./scenes.js";
import { ask, onHeir, onYear, provide } from "./registry.js";

const N = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], num = (n) => N[n] || String(n), times = (n) => (n === 1 ? "once" : n === 2 ? "twice" : num(n) + " times"), up = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1), low = (t) => String(t).replace(/^You /, "you ");
export const yearsAgo = (c, y) => { const n = c.year - y; return n <= 0 ? "this year" : n === 1 ? "last year" : num(n) + " years ago"; };
export const foesOf = (c) => c.foes || [];
export const foeOf = (c, n) => foesOf(c).find((p) => p.name === n) || null;
export const bitterOf = (c, k) => [...new Set(everyPeer(c).concat(foesOf(c)))].filter((p) => p.rv && !p.rv.over && living(p) && p.st !== "held" && (!k || p.rv.k === k));
const someone = (c, n) => foeOf(c, n) || peer(c, n);
const tally = (p) => (p.rv.w || 0) + (p.rv.l || 0);

/* ============================ how it begins ============================ */
export function startRival(c, L, p, why, say) {
  if (!living(p) || p.rv) return false; p.rv = { k: "rival", y: c.year, why, say, heat: 24 + Math.max(0, -(leanP(p).kind || 0)) * 6, w: 0, l: 0, last: c.year }; jot(c, p, "began to measure " + (M(p) ? "herself" : "himself") + " against " + c.name, "rival");
  if (!c.rival && p.b && !p.pupil) { c.rival = p; if (c.peers) c.peers.p = c.peers.p.filter((q) => q !== p); } return true;
}
export function startNemesis(c, L, p, why, say, heat, pl) {
  if (!living(p)) return false; const had = p.rv; p.rv = { k: "nemesis", y: c.year, why, say, heat: cl(heat || 60), w: had ? had.w : 0, l: had ? had.l : 0, last: c.year, pl: pl || null, from: had && had.k === "rival" ? had.y : null }; if (c.rival === p) { c.rival = null; if (c.peers && p.b) c.peers.p.push(p); } note(c, "foe", { who: p.name, pl }); return true;
}
/* what a student from whom you have parted can hold against you, or wants to prove to you (systems/pupils.js writes it down) */
function grudges(c, p) {
  const l = []; if (p.age < 16 || p.rank < 3) return l;
  if (p.left === "you") l.push(["You left the village, and " + F(p) + " was your student", "You were my teacher, and you left without a word", 4]); else if (p.left) l.push(["You did not tell " + F(p) + " yourself that " + p.left + " was dead", "I had to hear from a clerk that " + p.left + " was dead", 3]);
  if ((p.hard || 0) >= 2 && (p.rel || 0) < 42) l.push(["You were hard on " + F(p) + " when you were the teacher", "You never said one good word to me in all those years", 3]); if (p.second && (p.rel || 0) < 60) l.push(["You taught " + p.second + " more than " + F(p), "You always had more time for " + p.second, 2]);
  if (p.aim === "best" && !p.proud && (p.pw || 0) >= power(c) - 14) l.push([F(p) + " was your student, and wants to be better than you", "I want to be better than my teacher", 3]); return l;
}
/* what lies between you and somebody of your year, looked for in what has really happened */
function reasons(c, p) {
  const l = [], R = ["", "", "Genin", "Chunin", "Jonin", "Jonin commander"]; if (p.pupil) return grudges(c, p); const at = (k) => (p.log || []).find((x) => x.k === "rank" && x.t.toLowerCase().includes(R[k].toLowerCase())), mine = (c.facts || []).filter((x) => x.k === "rank").pop();
  if (mine && mine.y >= c.year - 1 && c.rank >= 3 && p.rank < c.rank) l.push(["You were made a " + R[Math.min(5, c.rank)] + " in " + mine.y + ", and " + F(p) + " was not", "You were made a " + R[Math.min(5, c.rank)] + ", and I was not", 3]);
  if (at(p.rank) && at(p.rank).y >= c.year - 1 && p.rank > c.rank && p.rank >= 3) l.push([F(p) + " was made a " + R[p.rank] + " before you", "I was made a " + R[p.rank] + " first, and people still ask about you", 2]);
  if (c.age <= 13 && Math.abs(power(c) - p.pw) < 9) l.push(["The two of you are the best of your year, and the teachers keep comparing you", "The teachers always compare me with you", 3]);
  const kill = (c.facts || []).filter((x) => x.k === "job" && x.r === "A" && x.y >= c.year - 1).pop(); if (kill && p.rank >= 3) l.push(["You were given the mission " + (kill.pl ? "near " + kill.pl : "") + " that " + F(p) + " had asked for", "You got the mission that I had asked for", 2]);
  if (c.crush && p.g === c.gender && !p.wed && c.age < 26) l.push(["Both of you like " + F(c.crush), "We both like " + F(c.crush), 2]); return l;
}

/* ============================ after a fight ============================ */
const HUMAN = ["genin", "chunin", "hunter", "jonin", "guard", "missing", "akatsuki", "swordsman", "puppet", "samurai"], WHERE = ["mission", "contract", "crime", "bounty", "patrol", "ambush", "org", "feud", "op"];
const rememberFight = (e) => ({ key: e.key, lvl: e.lvl, nature: e.nature || null, moves: e.moves, kit: e.kit, traits: e.traits, special: e.special || null, spd: e.spd, desc: e.desc, title: e.title });
function meet(c, e, pl) {
  const was = foeOf(c, e.name) || peer(c, e.name); if (was) return was; const g = e.g || (e.lookData && e.lookData.gender) || (roll(58) ? "m" : "f"), id = NAMED[e.key] ? e.key : null;
  const p = { name: id ? NAMED[id].name : e.name, g, id: id || undefined, vid: e.band || e.vid || null, rogue: !!e.cut, clan: null, temper: pick(TEMPERS), age: rr(19, 38), y0: c.year, lvl: Math.round(e.rated || e.lvl), rel: 12, alive: true, log: [], met: [], fights: rememberFight(e) }; if (e.lookData) p.look = e.lookData;
  c.foes = (c.foes || []).concat([p]); if (c.foes.length > 24) { const i = c.foes.findIndex((q) => (!living(q) || !q.rv || q.rv.over) && !q.owes); c.foes.splice(i >= 0 ? i : 0, 1); } return p;
}
const quiet = (c) => c.year - (c.foeY || -9) >= 4 && bitterOf(c, "nemesis").length < 2;
/* everything somebody has learned about the way you fight. They come back with an answer to it */
const learn = (p, b) => { const u = Object.entries((b.mode === "grid" ? ((b.units || []).find((q) => q.hero) || {}).used : b.used) || {}).sort((x, y) => y[1] - x[1])[0]; if (u) p.saw = u[0]; };
const scar = (c, p) => { if (p.id || p.scar || !roll(45)) return; p.scar = pick(["eyeR", "eyeL", "cheek", "nose", "lip"]); p.look = { ...(p.look || personLook(p.name, { gender: p.g, vid: p.vid })), scar: p.scar }; };
provide("fightOver", (c, L, b, more) => {
  const e = b && b.e, x = (b && b.ctx) || {}; if (!e || c.alive === false || c.watching || c.canonId === "madara") return; if (x.type === "bitter" || (x.type === "field" && x.foe)) return bitterFought(c, L, b, x.foe ? { act: "come", who: x.foe } : x, more || {}); if (x.type === "book") return ask("bookFought", c, L, b, x);
  if (!WHERE.includes(x.type) || x.sworn || c.age < 10 || (!HUMAN.includes(e.key) && !NAMED[e.key]) || (NAMED[e.key] && !here(c, e.key))) return; const pl = (c.jobNow && c.jobNow.pl) || placeOf(c), odd = (NAMED[e.key] ? 1.6 : (e.lvl || 0) >= 45 ? 1 : 0.6) * (x.hunt ? 2.4 : 1);
  if (b.win && e.left && quiet(c) && roll(40 * odd)) { const p = meet(c, e, pl); c.foeY = c.year; learn(p, b); scar(c, p); p.met.push({ y: c.year, pl, how: "away" }); startNemesis(c, L, p, "You beat " + F(p) + " near " + pl + " in " + c.year + ", and " + they(p) + " got away", "You beat me near " + pl + ", and I had to crawl to the road", rr(52, 72), pl); P(L, p.name + " got away. " + up(they(p)) + " has seen your face and how you fight.", "b"); return; }
  if (b.fled && quiet(c) && roll(30 * odd)) { const p = meet(c, e, pl); c.foeY = c.year; learn(p, b); p.met.push({ y: c.year, pl, how: "ran" }); startNemesis(c, L, p, "You ran away from " + F(p) + " near " + pl + " in " + c.year, "You ran away from me near " + pl + ", before it was finished", rr(46, 64), pl); P(L, "You got away from " + p.name + ". " + up(they(p)) + " shouted after you that it was not finished.", "b"); return; }
  if (!b.win && !b.fled && c.health > 0 && quiet(c) && roll(14 * odd)) { const p = meet(c, e, pl); c.foeY = c.year; p.met.push({ y: c.year, pl, how: "lost" }); startNemesis(c, L, p, F(p) + " beat you near " + pl + " in " + c.year + " and left you lying there", "I beat you near " + pl + ", and you were still alive. That was careless of me", rr(40, 55), pl); return; }
  /* you have won, and they are still alive: what now? Once in two years at most */
  if (b.win && !x.hunt && !e.left && !e.bound && !NAMED[e.key] && ["mission", "crime", "bounty", "ambush", "contract"].includes(x.type) && c.year - (c.downY || -9) >= 4 && c.age >= 12 && !c.dilemma && (c.scenes || []).length < 2 && roll(26)) {
    const p = meet(c, e, pl); p.st = "down"; p.met.push({ y: c.year, pl, how: "down" }); if (["mission", "crime"].includes(x.type)) c.kills = Math.max(0, (c.kills || 0) - 1); if (queueScene(c, "foe:down", { name: p.name, pl })) c.downY = c.year; else { p.alive = false; if (["mission", "crime"].includes(x.type)) c.kills += 1; }
  }
});

/* how good they are now. They train while you do, and never more than anybody could at their age */
const levelOf = (c, p) => (p.id ? lvlOf(c, p.id) : Math.max(p.lvl || p.pw || 20, Math.min(mostAt(p.age), Math.round((p.lvl || p.pw || 20) + Math.min(14, (c.year - (p.rv ? p.rv.y : c.year)) * 1.6)))));
/* the fight that a scene leads to. systems/scenes.js keeps it as c.fightCall, and modals/scene.jsx starts it */
export function fightCall(c, p, act, text, adv) {
  const f = p.fights || {}, lvl = levelOf(c, p), key = p.id || f.key || (lvl >= 60 ? "missing" : lvl >= 48 ? "jonin" : lvl >= 34 ? "hunter" : lvl >= 24 ? "chunin" : "genin");
  c.fightCall = { key, ctx: { type: "bitter", act, who: p.name, ...(p.id ? {} : { lvl }) }, adv: adv || 0, text, forced: p.id ? null : { name: p.name, title: p.rv && p.rv.k === "nemesis" ? "Has come for you" : "Your rival", same: p.fights || null, saw: p.saw || null, look: p.look || null } };
}
function bitterFought(c, L, b, x, more) {
  const p = someone(c, x.who); if (!p) return; p.fights = p.id ? null : rememberFight(b.e); p.lvl = p.id ? undefined : Math.max(p.lvl || 0, Math.round(b.e.rated || b.e.lvl)); if (p.b) p.pw = Math.max(p.pw || 0, Math.min(p.lvl || 0, mostAt(p.age))); const rv = p.rv || (p.rv = { k: "rival", y: c.year, heat: 30, w: 0, l: 0, why: "" }); rv.last = c.year; learn(p, b);
  if (x.act === "spar") { if (b.win) { rv.w += 1; c.wins = (c.wins || 0) + 1; bond(p, (leanP(p).kind || 0) + (leanP(p).trust || 0) >= 0 ? 5 : -3); rv.heat = cl(rv.heat + ((leanP(p).kind || 0) < 0 ? 7 : 2)); P(L, "You beat " + p.name + ". " + (tally(p) > 1 ? "You have won " + num(rv.w) + " of your " + num(tally(p)) + " contests." : "It was your first real fight against each other."), "g"); } else { rv.l += 1; bond(p, 4); rv.heat = cl(rv.heat - 5); P(L, p.name + " beat you, and helped you up afterward. " + (tally(p) > 1 ? up(they(p)) + " has won " + num(rv.l) + " of your " + num(tally(p)) + " contests." : "It was your first real fight against each other."), "n"); } c.health = Math.max(5, cl(c.health - rr(3, 9))); return; }
  const pl = rv.pl || placeOf(c); (p.met = p.met || []).push({ y: c.year, pl, how: b.win ? (b.e.left ? "away" : "down") : b.fled ? "ran" : "lost" });
  if (b.win) { rv.w += 1; c.wins = (c.wins || 0) + 1; c.health = Math.max(1, cl(c.health - rr(4, 12))); if (b.e.left) { rv.heat = cl(rv.heat - 6); scar(c, p); P(L, "You beat " + p.name + ", and " + they(p) + " got away again.", "n"); return; } p.st = "down"; P(L, p.name + " is on the ground in front of you and cannot get up.", "g"); if (!queueScene(c, "foe:down", { name: p.name, pl, again: 1 })) (c.scenes = c.scenes || []).unshift({ k: "foe:down", y: c.year, name: p.name, pl, again: 1 }); return; }
  rv.l += 1; if (b.fled) { rv.heat = cl(rv.heat + 5); c.health = cl(c.health - rr(3, 8)); P(L, "You got away from " + p.name + ". " + up(they(p)) + " will try again.", "b"); return; }
  const d = rr(18, 34), killer = rv.heat >= 78 && (leanP(p).kind || 0) <= 0; c.health = cl(c.health - d);
  if (c.health <= 0 && more.die) { more.die(c, L, "was killed by " + p.name + ", who had been looking for " + (c.gender === "f" ? "her" : "him") + " since " + rv.y); return; } if (c.health < 1) c.health = 3;
  if (killer) { rv.heat = cl(rv.heat - 14); P(L, p.name + " beat you and would have killed you, but people were coming. −" + d + " health.", "b"); } else { rv.heat = cl(rv.heat - 34); P(L, p.name + " beat you. “Now you know what it's like,” " + they(p) + " said, and left. −" + d + " health.", "b"); }
}

/* ============================ the talk after a fight ============================ */
const reasonSaid = (c, p) => (p.rv && p.rv.say) || "You were in my way, and I was paid for it";
export const heartOdds = (c, p) => Math.round(cl(10 + (leanP(p).kind || 0) * 6 + (leanP(p).trust || 0) * 4 + (leaning(c).kind || 0) * 1.6 + chimes(c, leanP(p)) * 3 + Math.min(12, (c.spared || []).length * 2 + (c.mercy || 0)) + (c.stats.int || 0) * 0.12 - ((p.rv || {}).heat || 20) * 0.14, 3, 62));
const goOdds = (c, p) => Math.round(cl(58 + (leanP(p).kind || 0) * 7 + (leanP(p).trust || 0) * 5 - ((p.rv || {}).heat || 20) * 0.3 + (leaning(c).kind || 0), 12, 90));
const close = (c, L, p, how) => { if (p.rv) p.rv.over = c.year; p.st = null; p.end = how; };
const kill = (c, L, p, pl) => { p.st = null; c.kills = (c.kills || 0) + 1; moved(c, "kind", -0.6, "You killed " + p.name + ", who could not defend " + (M(p) ? "herself" : "himself") + " anymore"); if (p.id) { killNamed(c, p.id, L, "was killed near " + pl + " by " + c.name); killFeat(c, L, p.id); } p.alive = false; p.diedY = c.year; jot(c, p, "was killed by " + c.name + " near " + pl, "death"); };
scenes({
  "foe:down": {
    who: true, head: "AFTER THE FIGHT",
    t: (c, s, p) => (p.rv && p.rv.k === "nemesis" ? p.name + " cannot get up" : p.name + " is alive and cannot get up"),
    d: (c, s, p) => (p.rv && p.rv.why ? p.rv.why + ". " + (tally(p) > 1 ? "You have fought " + times(tally(p)) + " since then. " : "") + "Today, near " + s.pl + ", " + they(p) + " has lost. " : "It is over. " + (p.lies || (p.lies = pick([F(p) + " is lying on the road near " + s.pl + " with a broken arm, and the others have run away.", "Near " + s.pl + ", " + F(p) + " is sitting against a tree and holding " + their(p) + " side. The blade is too far away to reach.", F(p) + " tried to get up twice and has stopped trying. There is nobody else on the road near " + s.pl + ".", "The bridge near " + s.pl + " is burning behind you. " + F(p) + " is lying on your side of it, with a leg that points the wrong way.", F(p) + " is on both knees in the mud near " + s.pl + ", and cannot see out of one eye."]))) + " ") + (s.line || says(p.temper, "down")),
    ok: (c, s) => { const p = someone(c, s.name); return !!p && p.st === "down" && living(p); },
    a: (c, s, p) => [
      { t: "Kill " + them(p), breaks: "life", s: p.rv ? "It would be over for good." : "Nobody would ask you about it.", e: (c2, L, s2, q) => { kill(c2, L, q, s2.pl); P(L, "You killed " + q.name + "." + (q.rv && q.rv.k === "nemesis" ? " You do not have to be afraid of " + them(q) + " anymore." : ""), "b"); if (q.rv && q.rv.k === "nemesis") chron(c2, { cat: "people", line: c2.name, big: true, txt: c2.name + " kills " + q.name + ", who had been after " + (c2.gender === "f" ? "her" : "him") + " since " + q.rv.y + "." }); } },
      { t: "Hand " + them(p) + " over to the prison", can: (c2) => !c2.rogue, s: c.rogue ? "You are wanted yourself." : "There is a reward. People have escaped from there before.", e: (c2, L, s2, q) => { const pay = rr(30, 90) * 1000 + (q.lvl || 30) * 1500; c2.ryo += pay; c2.standing = cl(c2.standing + 3); q.st = "held"; q.heldY = c2.year; if (q.id) c2.held = [...new Set((c2.held || []).concat([q.id]))]; jot(c2, q, "was taken to prison by " + c2.name, "held"); moved(c2, "wait", 0.4, "You handed " + q.name + " over instead of settling it yourself"); P(L, "You brought " + q.name + " to the prison, and got a reward of " + money(pay) + ". Your standing has improved. You can visit " + them(q) + " there once a year.", "g"); } },
      { t: "Let " + them(p) + " go", s: (c2) => up(they(p)) + " may be grateful, or ashamed.", e: (c2, L, s2, q) => letGo(c2, L, q, s2.pl) },
      { t: p.rv && p.rv.k === "nemesis" ? "Ask why " + they(p) + " will not leave you alone" : "Ask " + them(p) + " how " + they(p) + " ended up here", s: "Then you can still decide.", e: (c2, L, s2, q) => { q.asked = 1; if (q.rv) q.rv.heat = cl(q.rv.heat - 10); moved(c2, "wonder", 0.4, "You asked " + q.name + " for the reason"); const line = q.rv ? says(q.temper, "why", { why: reasonSaid(c2, q) }) : pick(["“I had a farm. The army took the horses in the spring and the seed in the autumn,” " + they(q) + " says. “After that I had nothing to plant.”", "“I'm good at it. I was never good at anything else,” " + they(q) + " says.", "“My captain sold us to the other side for a house by the sea,” " + they(q) + " says. “I killed him. After that you can't go home.”", "“My village sent me away when I couldn't pay for my brother's medicine,” " + they(q) + " says. “Nobody else had work for somebody like me.”", "“I was a Genin once, like you were. My whole team died in one night, and I kept walking,” " + they(q) + " says.", "“They paid me forty thousand ryo. That's what you cost,” " + they(q) + " says, and laughs until it hurts."]); (c2.scenes = c2.scenes || []).unshift({ ...s2, y: c2.year, line, talk: 1 }); P(L, line, "n"); } },
      { t: "Tell " + them(p) + " to give it up and live differently", s: oddsWord(heartOdds(c, p) + (p.asked ? 10 : 0)), can: () => !!p.asked, e: (c2, L, s2, q) => { const w = tryOdds(heartOdds(c2, q) + 10); if (w) { const t = ask("afterMercy", c2, L, q, c2.name + " could have killed " + them(q) + " near " + s2.pl + ", and talked to " + them(q) + " instead", 12) ? q.temper : changeHeart(c2, q, "soft", "It was " + c2.name + " who talked to " + them(q) + " near " + s2.pl); moved(c2, "kind", 0.8, "You talked " + q.name + " out of it"); close(c2, L, q, "heart"); q.owes = c2.year; q.letter = c2.year + rr(2, 6); c2.mercy = (c2.mercy || 0) + 1; remember(c2, q.name, "You talked to me when you could have killed me", 9); P(L, says(q.temper, "heart") + " " + q.name + " has given up fighting because of what you said, and has left to begin another life.", "e"); if (t) chron(c2, { cat: "people", line: c2.name, big: true, txt: q.name + " gives up fighting after a talk with " + c2.name + " near " + s2.pl + "." }); } else { P(L, says(q.temper, "no") + " You could not change " + their(q) + " mind.", "n"); (c2.scenes = c2.scenes || []).unshift({ ...s2, y: c2.year, line: "“So,” " + they(q) + " says. “What's it going to be?”", tried: 1 }); } } },
    ].filter((o) => !((s.talk || s.tried) && /^Ask/.test(o.t)) && !(s.tried && /^Tell/.test(o.t)) && (s.talk || !/^Tell/.test(o.t))),
  },
  "foe:letter": {
    head: "A LETTER", who: true, t: (c, s, p) => "A letter from " + p.name,
    d: (c, s, p) => "It has been " + num(c.year - (p.owes || c.year)) + " years since you spared " + F(p) + " near " + ((p.met || []).slice(-1)[0] || {}).pl + ". " + up(they(p)) + " writes that " + they(p) + " " + (p.now || (p.now = pick(["has a small farm now, and that the goats are cleverer than most Jonin", "works on a ferry and has not hit anybody for two years", "teaches children to swim, because nobody had taught " + them(p), "is married, and that the wedding was on a boat, because the bridge was being repaired"]))) + ". There is an address on the envelope, so that you can write back.",
    ok: (c, s) => living(someone(c, s.name)),
    a: [
      { t: "Write back", e: (c, L, s, p) => { bond(p, 20); p.friend = 1; c.health = cl(c.health + 4); moved(c, "trust", 0.5, "You wrote back to " + p.name); P(L, "You wrote back, and the two of you are friends now. In the next letter " + they(p) + " warned you about three places where the road is watched.", "g"); } },
      { t: "Ask for a favor instead", s: (c, s, p) => up(they(p)) + " owes you one.", e: (c, L, s, p) => { p.owes = null; c.ryo += rr(40, 90) * 1000; moved(c, "thrift", 0.5, "You asked " + p.name + " to pay you back"); P(L, F(p) + " sent you money, and writes that you are even now.", "n"); } },
      { t: "Burn it", e: (c, L, s, p) => { moved(c, "trust", -0.5, "You burned the letter from " + p.name); P(L, "You burned the letter and did not answer. Nobody knows that you let " + them(p) + " go.", "n"); } },
    ],
  },
});
function letGo(c, L, p, pl) {
  const w = tryOdds(goOdds(c, p)); moved(c, "kind", 0.7, "You spared " + p.name + " near " + pl); c.mercy = (c.mercy || 0) + 1; remember(c, p.name, "You spared me near " + pl, w ? 6 : -3); p.st = null; note(c, "spared", { who: p.name });
  if (w && ask("afterMercy", c, L, p, c.name + " could have killed " + them(p) + " near " + pl + ", and let " + them(p) + " go")) { p.owes = c.year; p.letter = c.year + rr(2, 5); P(L, "You let " + p.name + " live, and that has changed " + them(p) + ". " + up(they(p)) + " left " + their(p) + " blade behind, and does not want to fight anymore.", "e"); return; }
  if (w) { if (p.rv && p.rv.k === "nemesis" && p.rv.heat > 55 && roll(50)) { p.rv.heat = cl(p.rv.heat - 32); p.rv.let = (p.rv.let || 0) + 1; P(L, says(p.temper, "thanks") + " " + F(p) + " hates you less than before, but it is not over yet.", "g"); } else { close(c, L, p, "spared"); p.owes = c.year; if (roll(45)) p.letter = c.year + rr(2, 6); P(L, says(p.temper, "thanks") + " " + p.name + " will not come after you " + (p.rv ? "anymore" : "for this") + ", and owes you something.", "g"); } return; }
  if (p.rv) p.rv.heat = cl(p.rv.heat + 9); else startNemesis(c, L, p, "You beat " + F(p) + " near " + pl + " in " + c.year + " and let " + them(p) + " go", "You let me go after our fight near " + pl + ", as if I were a child", rr(44, 60), pl); P(L, says(p.temper, "shame") + " " + p.name + " is ashamed that you let " + them(p) + " go, and hates you for it.", "b");
}

/* ============================ rivals ============================ */
const FIELDS = [
  { t: "a race over the roofs, from the gate to the tower", st: "spd", w: (n) => "You touched the wall of the tower first. " + n + " had taken a short cut, and one of the roofs there gave way", l: (n) => n + " was already sitting on the wall of the tower when you arrived" },
  { t: "carrying a barrel of water up all the steps to the shrine", st: "str", w: (n) => "You reached the shrine with a full barrel, and " + n + " was forty steps behind you", l: (n) => "You had to put your barrel down twenty steps before the top, and " + n + " did not" },
  { t: "thirty shuriken and thirty targets, at dusk", st: "tai", w: (n) => "You hit twenty-seven targets, and " + n + " hit twenty-five", l: (n) => n + " hit twenty-eight targets, and you hit twenty-four" },
  { t: "standing on the lake on one leg until one of you falls in", st: "con", w: (n) => n + " fell in after two hours, because a duck had landed right in front of the two of you", l: () => "You had to sneeze after an hour and a half, and fell in" },
  { t: "a game of shogi", st: "int", w: (n) => "You won after four hours, with a piece that " + n + " had forgotten about", l: (n) => n + " won after four hours, and had been studying your opening for weeks" },
  { t: "who can keep a flame alive in the rain with nothing but chakra", st: "cha", w: (n) => "Your flame was still burning when " + n + "'s went out", l: (n) => "Your flame went out first, a moment before " + n + "'s" },
  { t: "finding a Genin who has been told to hide in the forest", st: "int", w: () => "You found the boy first, up in a tree. He had been eating an apple, and you had heard it", l: (n) => n + " came back with the boy while you were still looking at footprints" },
  { t: "climbing the cliff behind the village without using your hands", st: "con", w: (n) => "You were at the top first, and " + n + " had needed a hand twice", l: (n) => "You had to use a hand halfway up, and " + n + " did not" },
];
const theirs = (p, st) => (p.pw || p.lvl || 30) + { spd: 2, str: 0, tai: 3, con: 0, int: 1, cha: 0 }[st];
const contestOdds = (c, p, st) => Math.round(cl(50 + ((c.stats[st] || 0) - theirs(p, st)) * 1.5, 8, 92));
/* somebody who has planned for years to beat you comes and says so (world/minds.js). False if they are not somebody of your year */
provide("contestFor", (c, n) => { const p = everyPeer(c).find((q) => q.name === n); if (!p || !living(p) || p.st === "held" || (p.vid && c.village && p.vid !== c.village) || c.rogue) return false; if (!p.rv) p.rv = { k: "rival", y: c.year, why: F(p) + " has wanted to beat you for years", say: "I want to beat you once, and I want people to see it", heat: 30, w: 0, l: 0, last: c.year }; if (p.rv.over || p.rv.k !== "rival") return false; return queueScene(c, "rv:contest", { name: n, f: Math.floor(Math.random() * FIELDS.length) }); });
const after = (c, L, p, win, what) => { if (!win) ask("planWon", c, L, p.name); const rv = p.rv, soft = (leanP(p).kind || 0) + (leanP(p).trust || 0) >= 0; if (win) { rv.w += 1; bond(p, soft ? 4 : -4); rv.heat = cl(rv.heat + (soft ? 4 : 13)); } else { rv.l += 1; bond(p, 5); rv.heat = cl(rv.heat - 6); } rv.last = c.year; jot(c, p, (win ? "lost to " : "beat ") + c.name + " at " + what, "contest"); };
const count = (p) => (tally(p) ? " So far " + (p.rv.w ? "you have won " + times(p.rv.w) : "you have not won once") + ", and " + F(p) + " " + (p.rv.l ? times(p.rv.l) : "not at all") + "." : "");
scenes({
  "rv:start": {
    head: (c, s, p) => (p.pupil ? "A FORMER STUDENT" : early(c, "A CLASSMATE")), t: (c, s, p) => p.name + " wants to be better than you", d: (c, s, p) => p.rv.why + ". Today " + they(p) + " came up to you after training. " + says(p.temper, "race") + " " + up(they(p)) + " wants " + wants(p) + ".",
    a: [
      { t: "“Then we'll see each other here tomorrow.”", e: (c, L, s, p) => { bond(p, 8); c.stats[pick(["spd", "tai", "nin"])] += 1; moved(c, "bold", 0.4, "You accepted the contest with " + F(p)); P(L, "You accepted. The two of you train together every day now, and you like each other better than before.", "g"); } },
      { t: "“I'd rather be friends.”", e: (c, L, s, p) => { const w = (leanP(p).trust || 0) + (leanP(p).kind || 0) >= 0; bond(p, w ? 16 : 2); p.rv.heat = cl(p.rv.heat - 12); moved(c, "kind", 0.4, "You offered " + F(p) + " friendship instead of a contest"); P(L, w ? "“Why not both?” said " + F(p) + ". The two of you are friends now, and rivals as well." : F(p) + " still wants to beat you. “Friends lose as well,” " + they(p) + " said.", w ? "g" : "n"); } },
      { t: "Laugh", s: "Other people are listening.", e: (c, L, s, p) => { bond(p, -14); p.rv.heat = cl(p.rv.heat + 18); moved(c, "kind", -0.5, "You laughed at " + F(p) + " in front of others"); remember(c, p.name, "You laughed at me in front of everybody", -5); P(L, F(p) + " left, and is angry with you. People tell the story in the village, and " + they(p) + " will not forget it.", "b"); } },
    ],
  },
  "rv:contest": {
    head: "YOUR RIVAL", t: (c, s, p) => F(p) + " wants a contest", d: (c, s, p) => F(p) + " has chosen this one: " + FIELDS[s.f].t + "." + count(p) + (p.rv.heat >= 55 ? " " + up(they(p)) + " is not joking about it anymore." : ""),
    a: (c, s, p) => { const f = FIELDS[s.f]; return [
      { t: "Do your best", s: oddsWord(contestOdds(c, p, f.st)), e: (c2, L, s2, q) => { const w = tryOdds(contestOdds(c2, q, f.st)); c2.stats[f.st] = cl(c2.stats[f.st] + 1); after(c2, L, q, w, f.t); P(L, (w ? "You won. " + f.w(F(q)) : F(q) + " won. " + f.l(F(q))) + "." + count(q) + (w ? ((leanP(q).kind || 0) < 0 ? " " + F(q) + " was angry, and went home." : " " + F(q) + " took it well, and paid for dinner.") : ""), w ? "g" : "n"); } },
      { t: "Let " + them(p) + " win", s: up(they(p)) + " will be angry if " + they(p) + " notices.", e: (c2, L, s2, q) => { const seen = roll(35 + (q.pw || 30) * 0.3); after(c2, L, q, false, f.t); if (seen) { bond(q, -12); q.rv.heat = cl(q.rv.heat + 14); remember(c2, q.name, "You let me win on purpose", -5); P(L, F(q) + " noticed that you had let " + them(q) + " win. “Do that again and we're finished,” " + they(q) + " said.", "b"); } else { bond(q, 6); q.rv.heat = cl(q.rv.heat - 8); moved(c2, "kind", 0.4, "You let " + F(q) + " win"); P(L, F(q) + " believes that " + they(q) + " has really beaten you, and is in a good mood.", "g"); } } },
      { t: "“Not that. A real fight, on the training ground.”", s: "A fight. Nobody is meant to be badly hurt.", e: (c2, L, s2, q) => { fightCall(c2, q, "spar", F(q) + " has brought two witnesses and a bandage for each of you."); P(L, "“I'd hoped that you'd say that,” said " + F(q) + ".", "n"); } },
      { t: "Cheat", temper: "greedy", s: "You will win.", e: (c2, L, s2, q) => { const caught = roll(40); after(c2, L, q, true, f.t); moved(c2, "trust", -0.5, "You cheated against " + F(q)); if (caught) { bond(q, -18); q.rv.heat = cl(q.rv.heat + 22); remember(c2, q.name, "You cheated when we measured ourselves against each other", -7); P(L, "You won, but " + F(q) + " found out the next day that you had cheated, and is furious.", "b"); } else P(L, "You won, and nobody has noticed that you cheated.", "n"); } },
    ]; },
  },
  "rv:first": {
    head: "YOUR RIVAL", t: (c, s, p) => F(p) + " has been promoted before you", d: (c, s, p) => p.name + " is a " + ["", "", "Genin", "Chunin", "Jonin", "Jonin commander"][p.rank] + " now. " + up(they(p)) + " is standing in front of the tower in the new vest and has seen you." + count(p),
    a: [
      { t: (c, s, p) => "Congratulate " + them(p), e: (c, L, s, p) => { bond(p, 14); p.rv.heat = cl(p.rv.heat - 16); moved(c, "kind", 0.4, "You congratulated " + F(p)); P(L, F(p) + " was glad about it. “You'll be next,” " + they(p) + " said. The two of you get on better now.", "g"); } },
      { t: (c, s, p) => "Ask how " + they(p) + " did it", e: (c, L, s, p) => { bond(p, 8); c.stats.int = cl(c.stats.int + 2); p.rv.heat = cl(p.rv.heat - 8); moved(c, "wonder", 0.4, "You asked " + F(p) + " for advice"); P(L, F(p) + " told you what matters in the exam, and lent you " + their(p) + " notes. You have learned something from it.", "g"); } },
      { t: "Say that it was only luck", e: (c, L, s, p) => { bond(p, -10); p.rv.heat = cl(p.rv.heat + 14); moved(c, "kind", -0.4, "You told " + F(p) + " that it was only luck"); remember(c, p.name, "You said that I had only been lucky", -4); P(L, F(p) + " is angry with you. “Say that again when you have one,” " + they(p) + " said, and showed you the vest.", "b"); } },
    ],
  },
  "rv:behind": {
    head: "YOUR RIVAL", t: (c, s, p) => F(p) + " has not spoken to you since your promotion", d: (c, s, p) => "You were promoted, and " + F(p) + " was not. " + [up(they(p)) + " trains alone late at night now, when nobody else is there. You have seen the light on the training ground.", "Somebody told you that " + they(p) + " has asked to be moved to another district, so that " + they(p) + " does not have to walk past the tower.", up(they(p)) + " congratulated you in one word, and has walked on the other side of the street since then."][(p.name.length + c.rank) % 3] + (p.tries > 1 ? " It was " + their(p) + " " + ["", "first", "second", "third", "fourth", "fifth"][Math.min(5, p.tries)] + " attempt." : ""),
    a: [
      { t: (c, s, p) => "Join " + them(p) + " at training", s: "Without saying anything.", e: (c, L, s, p) => { bond(p, 14); p.rv.heat = cl(p.rv.heat - 14); p.gift = Math.min(1.14, (p.gift || 1) + 0.05); c.stats.tai = cl(c.stats.tai + 2); moved(c, "kind", 0.4, "You trained with " + F(p) + " at night"); P(L, pick(["You trained together, and after an hour " + F(p) + " began to talk to you again. Both of you have become better.", F(p) + " wanted to leave when you came. You said that you need somebody who hits harder than the others, and " + they(p) + " stayed. You talk to each other again.", "You train together in the evenings now, and " + F(p) + " is not angry about the promotion anymore."]), "e"); } },
      { t: (c, s, p) => "Put in a word for " + them(p), can: (c) => c.standing >= 40, s: "It costs you some of your standing.", e: (c, L, s, p) => { c.standing = cl(c.standing - 4); const w = roll(50); if (w && p.rank < 4) { p.rank += 1; jot(c, p, "was promoted after " + c.name + " had spoken for " + them(p), "rank"); } const proud = (leanP(p).trust || 0) < 0; bond(p, proud ? -6 : 16); p.rv.heat = cl(p.rv.heat + (proud ? 8 : -18)); P(L, (w ? F(p) + " was promoted. " + (proud ? up(they(p)) + " found out that it was because of you, and is angry, because " + they(p) + " had wanted to do it alone." : up(they(p)) + " came to thank you.") : "The council did not promote " + F(p) + " this year, although you had spoken for " + them(p) + ".") + " It has cost you 4 points of standing.", w && !proud ? "g" : "n"); } },
      { t: (c, s, p) => "Leave " + them(p) + " alone", e: (c, L, s, p) => { p.rv.heat = cl(p.rv.heat + 6); bond(p, -4); P(L, "You did not say anything about it. " + F(p) + " is still angry, and the two of you hardly talk.", "n"); } },
    ],
  },
  "rv:turn": {
    head: "YOUR RIVAL", t: (c, s, p) => F(p) + " wants to see you lose", d: (c, s, p) => { const m = ((c.mem || {})[p.name] || []).filter((x) => x.w < 0).slice(-2).map((x) => "“" + x.t + " in " + x.y + ".”"); return F(p) + " has asked to speak to you alone. " + (m.length ? up(they(p)) + " has a list. " + m.join(" ") : "“Everything that I've wanted, you were given,” " + they(p) + " says.") + " “I don't want to be better than you now. I want you to lose.”"; },
    a: (c, s, p) => [
      { t: "“You're right. I'm sorry.”", s: oddsWord(sorryOdds(c, p)), e: (c2, L, s2, q) => { const w = tryOdds(sorryOdds(c2, q)); moved(c2, "kind", 0.5, "You apologized to " + F(q)); if (w) { q.rv.heat = 30; bond(q, 24); remember(c2, q.name, "You said that you were sorry", 7); P(L, F(q) + " accepted it. You talked about all of it, and the two of you are only rivals again.", "e"); } else turned(c2, L, q, "It was too late for that. " + F(q) + " did not accept it, and is your enemy now."); } },
      { t: "“Then let's settle it now.”", s: "A fight, without witnesses.", e: (c2, L, s2, q) => { turned(c2, L, q, F(q) + " agreed to fight you, and is your enemy now."); fightCall(c2, q, "come", F(q) + " has waited for this for a long time."); } },
      { t: "Say nothing and go", e: (c2, L, s2, q) => turned(c2, L, q, "You left without an answer. " + F(q) + " is not your rival anymore, but your enemy.") },
      { t: "Ask what " + they(p) + " would need", temper: "patient", s: "It will take a while.", e: (c2, L, s2, q) => { q.rv.heat = 40; bond(q, 14); moved(c2, "wait", 0.5, "You listened to " + F(q) + " for a whole evening"); P(L, "“That somebody says my name first,” said " + F(q) + ". You do that now whenever people ask " + (q.pupil ? "who you have taught" : "who is the best of your year") + ", and " + F(q) + " does not hate you anymore.", "e"); } },
    ],
  },
});
const sorryOdds = (c, p) => Math.round(cl(44 + (leanP(p).kind || 0) * 8 + (leanP(p).trust || 0) * 7 + (leaning(c).kind || 0) * 2 + (p.rel || 0) * 0.3 - (p.rv.heat - 60) * 0.5, 8, 85));
function turned(c, L, p, txt) {
  const why = p.rv.why || "You were rivals"; startNemesis(c, L, p, "You were rivals from " + p.rv.y + " on, and it went wrong", (((c.mem || {})[p.name] || []).filter((x) => x.w < -3).pop() || { t: p.rv.say || "You were always given everything first" }).t, 66, null); p.rv.first = why; bond(p, -30); P(L, txt, "b");
  if (p.rank >= 3 && !p.wed && roll(45)) { p.st = "rogue"; p.rogue = true; jot(c, p, "left " + vName2(c.village) + " after a quarrel with " + c.name, "rogue"); newsItem(c, p.name + " has left " + vName2(c.village) + " without permission and is wanted.", "BINGO BOOK"); P(L, "Two weeks later " + F(p) + " left the village, and took a scroll from the archive along. " + up(they(p)) + " is wanted now.", "b"); } else jot(c, p, "has stopped speaking to " + c.name, "turn");
}

/* ============================ nemeses ============================ */
const LOVED = (c) => [].concat(c.spouse || [], (c.kids || []).filter((k) => k.age >= 6), c.team || [], sibsOf(c, 6), c.students || []).filter((p) => p && p.name && p.alive !== false && !p.dead);
const answerTo = (c, p) => (p.saw ? " " + up(they(p)) + " has seen your " + p.saw + " before and has prepared for it, so it will do a quarter less damage." : "");
const slipOdds = (c, p) => Math.round(cl(46 + ((c.stats.spd || 0) - levelOf(c, p)) * 1.1, 10, 88)), truceOdds = (c, p) => Math.round(cl(24 + (leanP(p).kind || 0) * 7 + (leanP(p).trust || 0) * 5 + chimes(c, leanP(p)) * 4 + (c.stats.int || 0) * 0.16 - (p.rv.heat - 50) * 0.6, 4, 70));
scenes({
  "nm:come": {
    /* a nemesis of A Rank and above arrives like one (ui/moves.js) */ line: (c, s, after) => { const q = after ? null : someone(c, s.name); return q && q.rogue && big(Math.max(q.lvl || 0, q.pw || 0)) ? "land @pl|night||p 500 angry,me 860 < guarded|shot move own" : null; },
    head: "SOMEBODY HAS BEEN LOOKING FOR YOU", t: (c, s, p) => p.name + " has found you", d: (c, s, p) => "You are on the road near " + s.pl + ". " + (p.scar ? "You recognize " + them(p) + " by the scar. " : "") + (p.rv.why ? p.rv.why + ". " : "") + says(p.temper, "back", { n: c.year === p.rv.y ? "You didn't get far" : "It's been " + num(c.year - p.rv.y) + (c.year - p.rv.y === 1 ? " year" : " years") + ", and you haven't changed much" }) + answerTo(c, p),
    a: (c, s, p) => [
      { t: "Fight", s: "A real fight. " + up(they(p)) + " means it.", e: (c2, L, s2, q) => { q.rv.pl = s2.pl; fightCall(c2, q, "come", q.name + " has been following you since " + s2.pl + "."); P(L, "You decided to fight " + q.name + ". Nobody else is on the road.", "n"); } },
      { t: "Get away", s: oddsWord(slipOdds(c, p)), e: (c2, L, s2, q) => { const w = tryOdds(slipOdds(c2, q)); q.rv.heat = cl(q.rv.heat + 5); if (w) P(L, "You got away by jumping into the river. " + F(q) + " could not follow you, and will try again.", "n"); else { const d = rr(8, 18); c2.health = Math.max(2, cl(c2.health - d)); P(L, "You got away, but " + F(q) + " wounded you in the shoulder. −" + d + " health.", "b"); } } },
      { t: "Talk to " + them(p), s: oddsWord(truceOdds(c, p)), e: (c2, L, s2, q) => { if (tryOdds(truceOdds(c2, q))) { moved(c2, "kind", 0.5, "You talked to " + q.name + " instead of fighting"); q.rv.heat = cl(q.rv.heat - 36); if (q.rv.heat < 26) { close(c2, L, q, "truce"); P(L, "You talked about it, and " + F(q) + " will leave you alone from now on. " + says(q.temper, "thanks"), "e"); chron(c2, { cat: "people", line: c2.name, big: true, txt: c2.name + " and " + q.name + " end their quarrel near " + s2.pl + ", without a fight." }); } else P(L, "You talked about it, and " + F(q) + " left without a fight. “Not today,” " + they(q) + " said. It is not over, but " + they(q) + " hates you less than before.", "g"); } else { P(L, says(q.temper, "no"), "b"); fightCall(c2, q, "come", F(q) + " has heard enough.", -1); } } },
      { t: "Say that you were wrong", temper: "blunt", s: "If it is true.", e: (c2, L, s2, q) => { q.rv.heat = cl(q.rv.heat - 24); moved(c2, "trust", 0.4, "You told " + q.name + " that you had been wrong"); P(L, "You admitted that you had been wrong, and " + F(q) + " left without a fight. " + (q.rv.heat < 26 ? up(they(q)) + " will leave you alone from now on." : up(they(q)) + " hates you less than before, but it is not over."), "g"); if (q.rv.heat < 26) close(c2, L, q, "truce"); } },
    ],
  },
  "nm:theft": {
    head: "WHILE YOU WERE AWAY", t: (c, s, p) => "Somebody has been in your house", d: (c, s, p) => "The lock is not broken. Nothing is untidy. " + money(s.n) + " is gone, and there is a note on the table with one line: “" + (p.rv.say || "You know why") + ".” You know the handwriting of " + p.name + ".",
    a: (c, s, p) => [
      { t: "Go after " + them(p), s: "A fight, if you find " + them(p) + ".", e: (c2, L, s2, q) => { if (tryOdds(odds(c2, "int", 34, 12))) { q.rv.pl = s2.pl; P(L, "You found " + F(q) + " in an inn near " + s2.pl + ", and took your money back.", "n"); c2.ryo += s2.n; fightCall(c2, q, "come", F(q) + " puts down the cup and gets up.", 1); } else { c2.ryo = Math.max(0, c2.ryo); P(L, "You followed the tracks for three days and lost them at the river. " + F(q) + " got away with the money.", "b"); } } },
      { t: "Let it go, and change the lock", e: (c2, L, s2, q) => { q.rv.heat = cl(q.rv.heat - 12); moved(c2, "wait", 0.4, "You did not follow " + q.name); P(L, "You did not go after " + F(q) + ". The money is gone, and there is a better lock on your door now.", "n"); } },
      { t: "Set a trap for the next time", temper: "suspicious", s: "You are good at this.", e: (c2, L, s2, q) => { q.st = "down"; (c2.scenes = c2.scenes || []).push({ k: "foe:down", y: c2.year, name: q.name, pl: "your house", again: 1 }); P(L, F(q) + " came back in the fifth night, and stepped into your trap.", "e"); } },
    ],
  },
  "nm:word": {
    head: "PEOPLE ARE TALKING", t: (c, s, p) => p.name + " tells a story about you", d: (c, s, p) => "It is told in every tavern between here and " + s.pl + ". In " + F(p) + "'s version you " + ((p.met || [])[0] && (p.met || [])[0].how === "ran" ? "ran away and left your own people behind" : "won because three others held " + them(p) + " from behind") + ". Some of it is true.",
    a: (c, s, p) => [
      { t: "Tell your side of it", s: oddsWord(odds(c, "int", 40, 6)), e: (c2, L, s2, q) => { const w = tryOdds(odds(c2, "int", 40, 6)); c2.standing = cl(c2.standing + (w ? 2 : -5)); P(L, w ? "People believed you, and nobody listens to " + F(q) + " anymore. Your standing has improved." : "People did not believe you. Your standing has suffered.", w ? "g" : "b"); } },
      { t: "Let people talk", e: (c2, L, s2, q) => { c2.standing = cl(c2.standing - 4); q.rv.heat = cl(q.rv.heat - 8); moved(c2, "wait", 0.3, "You let people talk"); P(L, "You did not answer. People talked about it until autumn, and your standing has suffered. " + F(q) + " is content with that for now.", "n"); } },
      { t: "Tell the part of it that is true, yourself", temper: "blunt", e: (c2, L, s2, q) => { c2.standing = cl(c2.standing + 4); moved(c2, "trust", 0.4, "You told the truth about " + s2.pl); q.rv.heat = cl(q.rv.heat - 14); P(L, "You told people in the tavern yourself which part of it is true. They respect you for it, and your standing has improved.", "e"); } },
    ],
  },
  "nm:near": {
    head: "A THREAT", t: (c, s, p) => p.name + " has been seen near " + F({ name: s.of }), d: (c, s, p) => "A neighbor describes " + them(p) + " exactly" + (p.scar ? ", down to the scar" : "") + ". " + up(they(p)) + " stood across from " + F({ name: s.of }) + "'s door for an hour and did nothing. " + (p.rv.why ? p.rv.why + ". That was " + (c.year === p.rv.y ? "not long ago" : yearsAgo(c, p.rv.y)) + "." : ""),
    ok: (c, s) => LOVED(c).some((p) => p.name === s.of) && living(someone(c, s.name)),
    a: (c, s, p) => [
      { t: "Stay with " + F({ name: s.of }) + " until it is over", s: "It takes one unit of time.", can: (c2) => c2.actions > 0, e: (c2, L, s2, q) => { c2.actions = Math.max(0, c2.actions - 1); const o = LOVED(c2).find((x) => x.name === s2.of); if (o) bond(o, 8); q.rv.heat = cl(q.rv.heat - 10); moved(c2, "trust", 0.3, "You stayed with " + F({ name: s2.of })); P(L, "You stayed with " + F({ name: s2.of }) + " for eleven days. " + F(q) + " came once, saw you, and left again.", "g"); } },
      { t: "Go and find " + them(p), s: "A fight, and you choose the place.", e: (c2, L, s2, q) => { q.rv.pl = s2.pl; fightCall(c2, q, "come", "You found " + F(q) + " first.", 1); P(L, "You found " + F(q) + " before " + they(q) + " could do anything.", "n"); } },
      { t: "Send word that you will meet " + them(p) + ", if " + they(p) + " leaves " + F({ name: s.of }) + " alone", s: oddsWord(goOdds(c, p)), e: (c2, L, s2, q) => { if (tryOdds(goOdds(c2, q))) { q.rv.heat = cl(q.rv.heat - 12); q.rv.last = c2.year - 2; P(L, F(q) + " agreed. “This is between you and me,” " + they(q) + " wrote back, and leaves " + F({ name: s2.of }) + " alone. " + up(they(q)) + " will come to you instead.", "g"); } else { const o = LOVED(c2).find((x) => x.name === s2.of); if (o) { o.hurtY = c2.year; bond(o, -6); } q.rv.heat = cl(q.rv.heat + 6); P(L, F(q) + " did not agree, and threw a stone through the window. " + F({ name: s2.of }) + " was hurt by the glass, and blames you for not having said anything about " + them(q) + ".", "b"); } } },
    ],
  },
  "nm:truce": {
    head: "AN OFFER", t: (c, s, p) => p.name + " needs your help", d: (c, s, p) => "The note is short. " + pick([up(their(p)) + " sister has been taken by slave traders near " + s.pl, "Somebody else is hunting " + them(p) + " near " + s.pl + ", and will come for you next", "The people who paid " + them(p) + " the first time want " + them(p) + " dead"]) + ". “I have nobody else who's good enough,” " + they(p) + " writes. " + (p.rv.why ? p.rv.why + ". " : ""),
    a: (c, s, p) => [
      { t: "Go", s: oddsWord(odds(c, "nin", 44, 14)), e: (c2, L, s2, q) => { const w = tryOdds(odds(c2, "nin", 44, 14)); if (!w) c2.health = Math.max(4, cl(c2.health - rr(10, 20))); moved(c2, "trust", 0.6, "You helped " + q.name + ", who had wanted to kill you"); bond(q, 40); q.rv.heat = 12; close(c2, L, q, "ally"); q.friend = 1; q.owes = c2.year; if (roll(50)) changeHeart(c2, q, "soft", "It was " + c2.name + " who came when " + they(q) + " asked for help"); chron(c2, { cat: "people", line: c2.name, big: true, txt: c2.name + " and " + q.name + " fight on the same side near " + s2.pl + "." }); P(L, "The two of you fought side by side and won" + (w ? "" : ", but both of you were wounded") + ". " + q.name + " is not your enemy anymore, and owes you something. " + says(q.temper, "thanks"), "e"); } },
      { t: "Do not answer", e: (c2, L, s2, q) => { if (roll(40)) { q.alive = false; q.diedY = c2.year; jot(c2, q, "was killed near " + s2.pl, "death"); P(L, "You did not answer. In the spring you heard that " + q.name + " had been killed near " + s2.pl + ".", "b"); } else { q.rv.heat = cl(q.rv.heat + 12); P(L, "You did not answer. " + F(q) + " survived without your help, and hates you even more now.", "n"); } } },
      { t: "Tell the office where " + they(p) + " will be", s: "There is a reward.", can: (c2) => !c2.rogue, e: (c2, L, s2, q) => { q.st = "held"; q.heldY = c2.year; c2.ryo += 120000; q.rv.heat = cl(q.rv.heat + 20); moved(c2, "trust", -0.8, "You betrayed " + q.name + ", who had asked you for help"); jot(c2, q, "asked " + c2.name + " for help and was arrested", "held"); P(L, F(q) + " was arrested at the meeting place because of you, and is in prison. You got " + money(120000) + ". " + up(they(q)) + " knows who betrayed " + them(q) + ".", "b"); } },
    ],
  },
});

onYear("rivals and nemeses", (c, L) => {
  if (c.watching || c.canonId === "madara" || !c.stats) return; const R = bitterOf(c, "rival"), Nm = bitterOf(c, "nemesis");
  foesOf(c).forEach((p) => { if (!living(p)) return; p.age += 1; if (p.age > 58 && roll((p.age - 56) * 2.4)) { p.alive = false; p.diedY = c.year; if (p.rv && !p.rv.over) P(L, p.name + " has died of old age, at " + p.age + "." + (p.rv.k === "nemesis" ? " " + up(they(p)) + " had been your enemy since " + p.rv.y + "." : ""), "n"); return; } if (p.id && !here(c, p.id)) { p.alive = false; return; } if (p.st === "held" && !p.id && c.year - p.heldY >= 2 && roll(9)) { p.st = null; p.rogue = true; if (!p.rv) startNemesis(c, L, p, "You brought " + F(p) + " to prison in " + p.heldY + ", and " + they(p) + " escaped in " + c.year, "I was in a cell for " + num(c.year - p.heldY) + " years because of you", 62); else { p.rv.over = null; p.rv.heat = cl(Math.max(p.rv.heat, 58) + 6); } P(L, p.name + " has escaped from prison after " + num(c.year - p.heldY) + " years, and is looking for you.", "b"); } });
  R.concat(Nm).forEach((p) => { const rv = p.rv; if (rv.last < c.year) rv.heat = cl(rv.heat - (rv.k === "nemesis" ? 2 : 1) - (leanP(p).kind || 0) * 0.6); if (rv.k === "nemesis" && rv.heat < 14) { rv.over = c.year; p.end = "tired"; P(L, p.name + " has stopped looking for you. " + (p.b && !p.rogue ? up(they(p)) + " greets you in the street again, for the first time since " + rv.y + "." : up(they(p)) + " lives in a village by the sea now, and repairs nets."), "g"); } });
  if (c.rogue && R.length) return void 0;
  if ((c.scenes || []).length >= 2 || c.rank < 1 && c.age < 7) return;
  /* somebody whom you have sentenced in court is free again, and has had years to think about it (systems/cast.js) */
  const j = everyPeer(c).find((p) => living(p) && p.judged && !p.judged.said && !p.st && !p.rv && (p.judged.k === "lower" || p.freeY)); if (j) {
    j.judged.said = c.year; const q = j.judged, prison = q.k === "prison", years = c.year - q.y; if (roll(cl(36 + (q.wrong ? 34 : 0) - (leanP(j).kind || 0) * 10 - (j.rel || 0) * 0.3, 6, 90))) { startNemesis(c, L, j, prison ? "You sent " + F(j) + " to prison in " + q.y : "You took " + F(j) + "'s rank away in court in " + q.y, q.wrong ? "You sentenced me for something that I hadn't done" : prison ? "I was in a cell for " + num(Math.max(1, years)) + " years because of you" : "You took my rank from me in front of everybody", q.wrong ? 70 : 54); P(L, j.name + (prison ? " is out of prison, and tells everybody" : " tells everybody") + (q.wrong ? " that the court was wrong, and that you will pay for it." : " that you will pay for the sentence."), "b"); return; }
    if (prison) P(L, j.name + " is out of prison. " + up(they(j)) + " saw you in the street and looked away. " + up(they(j)) + " does not want anything from you.", "n");
  }
  /* a letter from somebody you let go */
  const w = foesOf(c).find((p) => living(p) && p.letter && p.letter <= c.year); if (w) { w.letter = null; if (queueScene(c, "foe:letter", { name: w.name })) return; }
  /* nemeses: one of them at most in a year, and each of them no more than every other year */
  const act = Nm.filter((p) => c.year - p.rv.last >= 2 && c.age >= 11).sort((a, b) => b.rv.heat - a.rv.heat)[0]; if (act && roll(16 + act.rv.heat * 0.32)) {
    const l = LOVED(c), k = pick([].concat(Array(5).fill("nm:come"), c.ryo > 60000 && !c.rogue ? ["nm:theft"] : [], c.rank >= 3 && !c.rogue ? ["nm:word"] : [], l.length && act.rv.heat >= 50 ? ["nm:near", "nm:near"] : [], (leanP(act).trust || 0) + (leanP(act).kind || 0) >= 0 && c.year - act.rv.y >= 4 ? ["nm:truce", "nm:truce"] : [], act.rv.let ? ["nm:truce", "nm:truce"] : [])), n = Math.min(c.ryo, rr(3, 12) * 10000);
    if (sceneOf(k) && queueScene(c, k, { name: act.name, pl: placeOf(c), n, of: l.length ? pick(l).name : null })) { act.rv.last = c.year; if (k === "nm:theft") c.ryo -= n; return; }
  }
  /* rivals */
  const r = R.sort((a, b) => a.rv.last - b.rv.last)[0]; if (r && r.b) { const rv = r.rv, up1 = (r.log || []).some((x) => x.k === "rank" && x.y === c.year), mine = (c.facts || []).some((x) => x.k === "rank" && x.y >= c.year - 1 && x.r >= 3);
    const k = rv.heat >= 62 && (r.rel || 0) <= 44 && roll(60) ? "rv:turn" : up1 && r.rank > c.rank && r.rank >= 3 && c.rank < 5 ? "rv:first" : mine && !r.pupil && r.rank < c.rank && rv.behind !== c.rank ? "rv:behind" : c.year - rv.last >= 3 && c.age <= 44 && r.st !== "out" && roll(40) ? "rv:contest" : null;
    if (k && queueScene(c, k, { name: r.name, f: (rv.f = ((rv.f === undefined ? rr(0, 7) : rv.f) + 3) % FIELDS.length) })) { rv.last = c.year; if (k === "rv:behind") rv.behind = c.rank; return; } }
  /* a new one: in childhood, and again whenever something lies between you and somebody of your year */
  if (R.length < 2 && c.age >= 7 && (c.age <= 40 || (c.formerStudents || []).some((p) => p.pupil)) && !c.rogue && c.year - (c.rvY || -9) >= (R.length ? 7 : 3)) {
    const l = everyPeer(c).filter((p) => living(p) && !p.rv && (c.age <= 40 || p.pupil) && p.st !== "out" && p.st !== "rogue" && !(c.spouse && c.spouse.name === p.name)).map((p) => { const q = reasons(c, p).sort((a, b) => b[2] - a[2])[0]; return q ? [p, q, q[2] + Math.max(0, leanP(p).bold || 0) + (p.temper === "jealous" ? 3 : 0) + (p.aim === "best" ? 2 : 0)] : null; }).filter(Boolean).sort((a, b) => b[2] - a[2])[0];
    if (l && roll(12 + l[2] * 5)) { c.rvY = c.year; startRival(c, L, l[0], l[1][0], l[1][1]); queueScene(c, "rv:start", { name: l[0].name }); }
  }
});
/* a rival from before 23 gets a record as well */
export function oldRival(c) { const p = c.rival; if (p && !p.rv) p.rv = { k: "rival", y: Math.max((c.birthYear || c.year) + 7, c.year - 10), why: "You have been rivals since you were children", say: "It has always been you and me", heat: cl(60 - (p.rel || 40)), w: 0, l: 0, last: c.year - 1 }; }
onYear("an older rival", (c) => { if (c.rival) oldRival(c); });
/* what your heir gets: whoever still wanted something from you */
onHeir("nemeses", (old, nc) => { const l = bitterOf(old, "nemesis").filter((p) => p.age < 50 && p.rv.heat >= 45 && !p.b).slice(0, 2); if (l.length) nc.foes = JSON.parse(JSON.stringify(l)).map((p) => ({ ...p, rv: { ...p.rv, why: F({ name: old.name }) + " and " + F(p) + " were enemies: " + low(p.rv.why.replace(/^You/, F({ name: old.name })).replace(/ you /g, " " + F({ name: old.name }) + " ")), say: "Your family owes me something", heat: cl(p.rv.heat - 16), last: nc.year, w: 0, l: 0 } })); });
provide("bitterOf", bitterOf); provide("foes", foesOf); provide("foeFight", (c, n) => { const p = someone(c, n); return p ? { same: p.fights || null, saw: p.saw || null, look: p.look || null } : null; });
