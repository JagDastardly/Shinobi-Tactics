/* Sealing. A tailed beast that has been held has to be put somewhere: in yourself, in somebody close to you, in an object, or
   nowhere. Every chance here is shown before anybody decides, and is rolled as it is shown.
   c.sealing: { id, prep 0 to 1, left: seasons before it gets loose, did: {} }   c.beast.hold / p.host.hold: how good the seal is, 0 to 100
   c.jars: [{ id, hold }]   p.host: { id, y, hold, forced } on a child, student, squadmate, husband or wife, or sibling */
import { sibsOf } from "../core/kin.js";
import { P, cl, learn, loss, money, pick, roll, rr } from "../core/helpers.js";
import { door, refuses } from "../core/growth.js";
import { spendTime } from "../core/time.js";
import { TRAITS, perk } from "../data/gifts.js";
import { strLevel } from "../data/house.js";
import { BEASTS, tailed } from "../data/villages.js";
import { JUTSU, MOVES } from "../data/jutsu.js";
import { newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { claimBeast, revealBeast, vName2 } from "../world/incidents.js";
import { sealInto, setFree, tookFrom } from "../world/hosts.js";
import { addTitle } from "../world/kagelines.js";
import { rollGifts } from "./nature.js";
import { ask, onHeir, onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";
import { firstName } from "../core/text.js";

export const beastOf = (id) => BEASTS.find((b) => b.id === id) || BEASTS[0];
/* what makes somebody able to live through it */
const BODY = { reserves: 14, iron: 14, vessel: 16, healer: 8, body: 6, ox: 4, prodigy: 10, frail: -22, wasting: -28, thin: -18, leaky: -10, clumsy: -2 }, HOUSE = { Uzumaki: 14, Senju: 8 };
const byAge = (a) => (a < 1 ? -12 : a < 6 ? -4 : a < 12 ? 0 : a < 18 ? 8 : a < 36 ? 10 : a < 50 ? 0 : -14);
const giftOf = (p) => { const g = p.gift || p.carry || (p.carry = rollGifts(50, true)); if (p.sturdy === undefined) p.sturdy = rr(-8, 8); return { traits: (g.traits || []).map((t) => t.id || t), apt: g.apt || {} }; };
/* the strength of a vessel, about 50 for most people, and every part of it with a name */
export function vessel(c, p, me) {
  const g = me ? { traits: (c.traits || []).map((t) => t.id), apt: c.apt || {} } : giftOf(p), age = me ? c.age : p.age === undefined ? (p.role === "student" ? 14 : 25) : p.age, clan = me ? c.clan : p.clan || (["child", "sibling"].includes(p.role) ? c.clan : ""); const rows = [];
  if (g.apt.cha) rows.push([(g.apt.cha > 0 ? "Good" : "Poor") + " aptitude for chakra", 10 * g.apt.cha]); if (g.apt.con) rows.push([(g.apt.con > 0 ? "Good" : "Poor") + " aptitude for control", 10 * g.apt.con]); g.traits.forEach((id) => { if (BODY[id] && TRAITS[id]) rows.push([TRAITS[id].n, BODY[id]]); });
  if (HOUSE[clan]) rows.push([clan + " blood", HOUSE[clan]]); const line = me || p.role === "child" ? strLevel(c, "blood") : 0; if (line) rows.push(["The family's blood", line]); const a = byAge(age); if (a) rows.push([age < 1 ? "Only a baby" : age < 6 ? "Very young" : a > 0 ? "Grown and healthy" : "Past fifty", a]); const hurt = me ? (c.health < 50 ? -16 : 0) : p.hurt ? -16 : 0; if (hurt) rows.push(["Hurt", hurt]); const s = me ? 0 : p.sturdy || 0; if (Math.abs(s) >= 4) rows.push([s > 0 ? "Hardly ever ill" : "Often ill", s]);
  return { score: 50 + rows.reduce((q, r) => q + r[1], 0) + (Math.abs(s) < 4 ? s : 0), rows };
}
/* chance of living, in a hundred. prep: 0 in a hurry, 1 as good as it can be */
export const lives = (score, prep) => Math.round(cl(50 + ((score - 50) * 4) / 3 - (1 - Math.min(1, prep)) * 35, 3, 90));
export const strengthWord = (n) => (n >= 75 ? "Strong" : n >= 58 ? "Better than most" : n >= 42 ? "Average" : n >= 28 ? "Weak" : "Very weak");

/* everybody close enough to be asked */
export function people(c) {
  const out = [], add = (p, role) => { if (p && p.name && p.alive !== false && !p.dead && !p.host && !p.gone) { p.role = role; out.push(p); } };
  (c.kids || []).forEach((p) => add(p, "child")); (c.students || []).concat(c.formerStudents || []).forEach((p) => add(p, "student")); sibsOf(c).forEach((s) => add(s, "sibling")); add(c.spouse, "spouse"); (c.team || []).filter((p) => (p.rel || 0) >= 45).forEach((p) => add(p, "squadmate")); return out;
}
export const ROLE = { child: "your child", student: "your student", sibling: "your sibling", spouse: "your partner", squadmate: "in your squad" };
export const oldEnough = (p) => (p.role === "child" ? (p.age || 0) >= 8 : true);
const relOf = (p) => (p.rel === undefined ? (p.bond === undefined ? 55 : p.bond) : p.rel);
/* whether they say yes. Shown before asking */
export const willSay = (p) => Math.round(cl(relOf(p) * 0.95 - 8 + ((p.age || 25) < 16 ? 10 : 0) - (p.asked ? 25 : 0), 5, 92));

/* ---- your own hand ----
   Fuinjutsu, 0 to 100: control and Intellect most of all, some chakra, every sealing technique you know, and what you were
   taught or born with. Ordinary skill changes nothing. A master makes any seal safer, and never makes one certain */
export const sealArts = (c) => (c.jutsu || []).filter((n) => MOVES[n] && ((JUTSU.fuin || []).some((x) => x[0] === n) || /\bseal|barrier|sealing|adamantine/i.test(n)) && !/^cursed? /i.test(n));
export function craftParts(c) {
  const v = (k) => (c.stats || {})[k] || 0, arts = sealArts(c); const o = [["Control", v("con") * 0.34], ["Intellect", v("int") * 0.26], ["Chakra", v("cha") * 0.08]]; if (arts.length) o.push([arts.length + (arts.length === 1 ? " sealing technique" : " sealing techniques"), Math.min(22, arts.reduce((a, n) => a + 1.5 + (MOVES[n].tier || 2) * 0.6, 0))]);
  if (c.specialty === "fuin") o.push(["Your specialty", 8]); if (c.clan === "Uzumaki") o.push(["Uzumaki teaching", 6]); if (perk(c, "seal")) o.push(["Sealing Tradition", 2 * perk(c, "seal")]); return o;
}
export const craftOf = (c) => Math.round(cl(craftParts(c).reduce((a, x) => a + x[1], 0)));
/* what that is worth, in points of a hundred: up to 16 for the best there has ever been, and as much the other way for a
   hand that has hardly held a brush */
export const handBonus = (c) => { const n = craftOf(c) - 35; return Math.round(n > 0 ? n * 0.25 : n * 0.45); };
export const TOP_ODDS = 95;
const start = (c) => 0.05 * perk(c, "seal");
/* ---- after the fight ----
   Beating a beast gives you nothing of what it can do. While it is down it can be bound, and that takes Fuinjutsu: your own, or
   somebody else's for money. What is bound still has to be sealed, and only the one it is sealed in learns anything from it */
const MASTER = 200000;
/* a beast that you have let go remembers it, and does not fight the seal as hard */
export const letGoIn = (c, id) => (c.freed || {})[id] || null;
export const bindOdds = (c, b) => (sealArts(c).length ? Math.round(cl(12 + craftOf(c) * 0.95 + Math.min(10, sealArts(c).length * 2) - b.tails * 2.5 + (letGoIn(c, b.id) ? 16 : 0), 5, 90)) : 0);
export const hiredOdds = (b) => 68 - b.tails * 3;
export function beastDown(c, L, id) { c.scenes = (c.scenes || []).filter((s) => s.k !== "beast:down"); c.scenes.unshift({ k: "beast:down", y: c.year, id }); ask("film9", c, { step: "down", id, who: "me", top: "The " + tailed(beastOf(id).tails), t: "It Cannot Get Up", l: ["You have beaten it. Nobody can kill it, but for a few minutes it cannot move.", "Somebody has to bind it before it stands up again."], go: "Go to It" }); P(L, beastOf(id).name + " is on the ground. You have a few minutes to bind it.", "e"); return true; }
const slips = (c, L, b, hurt) => { free(c, null, b.id); if (hurt) { hurt = Math.min(rr(8, 18), Math.max(0, c.health - 4)); c.health -= hurt; } P(L, "The seal broke, and " + b.name + " got up and escaped." + (hurt ? " −" + hurt + " health." : ""), "b"); };
export function holdBeast(c, L, id, prep, way) {
  if (c.sealing) return false; const free = BEASTS.filter((b) => !(c.beast && c.beast.id === b.id) && !(c.jars || []).some((j) => j.id === b.id) && !people2(c).some((p) => p.host.id === b.id) && !((c.world || {}).akTaken || []).includes(b.id)); const loose = free.filter((b) => (((c.world || {}).loose) || []).includes(b.id)), of = (b) => ((c.world || {}).hosts || {})[b.id] || {}, others = free.filter((b) => !of(b).named && !of(b).canon); const b = id ? beastOf(id) : pick(loose.length ? loose : others.length ? others : free); if (!b) return false;
  /* somebody carried it, and has lost it before you found it */ if (!id && of(b).name && of(b).alive !== false && !of(b).you) { const n = of(b).name, v = of(b).village; tookFrom(c, b.id, "was killed on a mission"); newsItem(c, n + ", who carried the " + tailed(b.tails) + (v ? " for " + vName2(v) : "") + ", was killed on a mission some weeks ago. Nobody knows where the beast is.", "THE BEASTS", true); }
  claimBeast(c, b.id); revealBeast(c, b.id); c.beastsSealed = c.beastsSealed || []; if (!c.beastsSealed.includes(b.name)) c.beastsSealed.push(b.name); c.sealing = { id: b.id, prep: Math.min(0.75, prep + start(c)), left: 3, did: {}, way: way || "fight" };
  P(L, b.name + " is bound for now, for about three years. The ritual that seals it for good is under Hidden Arts.", "e"); return true;
}
const people2 = (c) => [].concat(c.kids || [], c.students || [], c.formerStudents || [], sibsOf(c), c.spouse || [], c.team || []).filter((p) => p && p.host && p.alive !== false && !p.dead);
export const hosts = people2;
/* what makes the seal better. Each can be done once */
export const PREP = {
  ink: { n: "Buy materials", d: "Good ink and sealing paper.", v: 0.15, cost: 60000 }, help: { n: "Get helpers", d: "Four people to hold the seal steady. Takes time for people.", v: 0.15, time: "people" },
  place: { n: "Prepare a safe place", d: "Somewhere away from other people. Takes a Duty action.", v: 0.15, time: "duty" }, study: { n: "Practice the seal", d: "Draw it until you make no mistakes. Takes training.", v: 0.15, time: "own" },
};
/* the ritual cannot be begun without these two. The others make it safer */
export const MUST = ["ink", "place"];
export const ritualReady = (s) => !!s && MUST.every((k) => (s.did || {})[k]);
export function prepare(c, L, k) { const s = c.sealing, W = PREP[k]; if (!s || !W || s.did[k]) return false; if (W.cost) { if (c.ryo < W.cost) return false; c.ryo -= W.cost; } else if (!spendTime(c, W.time)) return false; s.did[k] = 1; s.prep = Math.min(1, s.prep + W.v); P(L, { ink: "You have bought ink and sealing paper for the ritual.", help: "Four people have agreed to help you with the ritual.", place: "You have found an old quarry for the ritual, far away from other people.", study: "You practiced the seal until you could draw it with your eyes closed." }[k], "g"); return true; }

/* ---- where it goes ---- */
const done = (c) => { delete c.sealing; };
export function intoSelf(c, L) {
  const s = c.sealing; if (!s || c.beast || !ritualReady(s)) return false; const b = beastOf(s.id); const v = vessel(c, null, true), o = selfOdds(c); if (!door(c, L, "beast")) return true;
  if (roll(o)) { const notes = 10 * perk(c, "keeper"); c.beast = { id: b.id, name: b.name, tails: b.tails, nat: b.nat, stage: 1, rel: 5 + notes + (s.way === "talk" ? 12 : 0) + (letGoIn(c, b.id) ? 20 : 0), hold: Math.min(100, Math.round(50 + s.prep * 38 + craftOf(c) * 0.12)) }; done(c); ask("film9", c, { step: "sealed", id: b.id, who: "me", top: "The " + tailed(b.tails), t: "It Is Inside You", l: ["The ritual takes the whole night. Toward morning there is a black pattern on your stomach.", "When you close your eyes, you can hear something breathing."], go: "Go On" }); P(L, "You sealed " + b.name + " inside yourself. You can feel it moving.", "e"); chron(c, { txt: c.name + " became the host of the " + tailed(b.tails) + ".", cat: "legend", big: true, line: c.name }); }
  else { c.health = Math.max(4, c.health - rr(35, 55)); s.left -= 1; s.prep = Math.max(0, s.prep - 0.1); P(L, "The seal did not close, and somebody found you unconscious in the quarry two days later. " + b.name + " is still bound, but more weakly than before.", "b"); if (s.left <= 0) free(c, L); } void v; return true;
}
/* you are braver with yourself than you ought to be with anybody else: a failure hurts you badly and does not kill you */
/* the last word on every chance here: never certain, and never less than a small one */
const fair = (n) => Math.round(cl(n, 3, TOP_ODDS));
export const selfOdds = (c) => fair(lives(vessel(c, null, true).score, c.sealing ? c.sealing.prep : 1) + 12 + handBonus(c));
export const roomFor = (c) => !c.beast && refuses(c, "beast") !== "full";
export function askThem(c, L, p) { if (p.asked === c.year || p.agreed) return; const o = willSay(p); p.asked = c.year; if (roll(o)) { p.agreed = 1; P(L, p.name + " asked how long it would hurt. You said that you did not know, and " + he(p) + " agreed to do it.", "g"); } else P(L, p.name + " said no.", "n"); }
export const livesFor = (c, p) => fair(lives(vessel(c, p).score, c.sealing.prep) + handBonus(c));
export function intoPerson(c, L, p, force) {
  const s = c.sealing; if (!s || p.host || !ritualReady(s)) return false; const b = beastOf(s.id), young = !oldEnough(p), forced = !p.agreed && !young; if (forced && !force) return false; const o = livesFor(c, p), kin = p.role === "child" || p.role === "sibling" || p.role === "spouse"; done(c);
  if (forced) { p.rel = cl(relOf(p) - 45); if (p.bond !== undefined) p.bond = cl(p.bond - 45); c.standing = cl((c.standing || 0) - 14); c.darkDeeds = (c.darkDeeds || 0) + 1; }
  if (roll(o)) { p.host = { id: b.id, y: c.year, hold: Math.min(100, Math.round(50 + s.prep * 38 + craftOf(c) * 0.12)), forced: forced ? 1 : 0, young: young ? 1 : 0 }; delete p.agreed; if (c.world) { sealInto(c, b.id, { name: p.name, g: p.gender || p.g, age: p.age || (p.role === "student" ? 14 : 25) }, c.village, { byYou: true }); ask("film9", c, { step: "sealed", id: b.id, who: p.name, kid: (p.age === undefined ? 20 : p.age) < 13 ? 1 : 0, top: "The " + tailed(b.tails), t: p.name, l: ["It takes the whole night, and " + he(p) + " is alive.", young ? "Nobody has told " + him(p) + " yet what is inside." : forced ? he(p, 1) + " had not wanted it, and does not look at you." : "“Can it hear me?” " + he(p) + " asks."], go: "Go On" }); }
    P(L, p.name + " survived the ritual. " + (young ? he(p, 1) + " slept for two days, and nobody has told " + him(p) + " yet what is inside." : forced ? he(p, 1) + " had not wanted it, and has not looked at you since." : he(p, 1) + " asked for a glass of water, and then whether the beast can hear " + him(p) + ".") + " " + b.name + " is sealed inside " + him(p) + " now.", forced ? "b" : "e"); chron(c, { txt: c.name + " sealed the " + tailed(b.tails) + " into " + p.name + ", " + ROLE[p.role] + ".", cat: "legend", big: true, line: c.name }); return true; }
  p.alive = false; p.dead = true; p.diedY = c.year; free(c, null, b.id); c.sealDead = (c.sealDead || []).concat([p.name]); (c.team || []).concat(c.spouse || [], c.kids || [], c.sibling || []).forEach((q) => { if (q && q !== p && q.alive !== false) q.rel = cl((q.rel || 50) - (kin ? 18 : 12)); }); c.standing = cl((c.standing || 0) - 10); P(L, p.name + " died during the ritual. You had told " + him(p) + " that it might happen. The beast is free again.", "b"); loss(c, L, p.name, { how: "natural" }); chron(c, { txt: p.name + " died in the sealing of the " + tailed(b.tails) + ".", cat: "people", big: true, line: c.name }); queueScene(c, "seal:after", { n: p.name, role: p.role }); return true;
}
export function intoJar(c, L) { const s = c.sealing; if (!ritualReady(s)) return false; const b = beastOf(s.id); c.jars = (c.jars || []).concat([{ id: b.id, hold: Math.round(35 + s.prep * 35), y: c.year }]); done(c); P(L, b.name + " is sealed in an iron kettle. It will not hold forever, and people will come looking for it.", "e"); return true; }
export function takeOut(c, L, id) { const j = (c.jars || []).find((x) => x.id === id); if (!j || c.sealing) return false; c.jars = c.jars.filter((x) => x !== j); c.sealing = { id, prep: Math.min(0.75, 0.3 + start(c)), left: 2, did: {}, way: "jar" }; P(L, "You opened the kettle in the quarry, far away from other people. " + beastOf(id).name + " is bound again, and you have about two years to decide what to do with it.", "n"); return true; }
/* how: a key of HOW in world/hosts.js, for how angry it is afterward */
export function free(c, L, id0, how) { const id = id0 || (c.sealing || {}).id; if (!id) return; const b = beastOf(id); delete c.sealing; c.beastsSealed = (c.beastsSealed || []).filter((n) => n !== b.name); if (c.world) setFree(c, id, { how: how || "broke", v: c.village }); if (L) P(L, b.name + " broke free and walked away.", "b"); }
export function letGo(c, L) { const s = c.sealing; if (!s) return false; const b = beastOf(s.id); free(c, null, null, "friend"); c.freed = { ...(c.freed || {}), [b.id]: c.year }; c.standing = cl((c.standing || 0) - 4); P(L, "You rubbed out the line and let " + b.name + " go. It moved slowly, so that you would not be frightened.", "e"); return true; }

/* ---- seals wear out ---- */
export const wearOf = (c, tails) => Math.max(1, Math.round((2 + tails / 4) * (1 - 0.2 * perk(c, "seal"))));
export const holdWord = (h) => (h >= 75 ? "Sound" : h >= 50 ? "Holding" : h >= 30 ? "Worn" : h >= 12 ? "Leaking" : "About to go");
export const mendOdds = (c) => Math.round(cl(38 + craftOf(c) * 0.62, 20, 95));
/* it: anything with a hold on it. c.beast, p.host or a jar */
export function mend(c, L, it) { if (!spendTime(c, "own")) return false; if (roll(mendOdds(c))) { it.hold = cl((it.hold === undefined ? 60 : it.hold) + rr(28, 42)); P(L, "You drew every line of the seal again. It is " + holdWord(it.hold).toLowerCase() + " now.", "g"); } else { it.hold = cl((it.hold || 40) + 6); P(L, "You repaired one corner of the seal, and another one came loose. It is a little better than before.", "n"); } return true; }
export function loosen(c, L) { const b = c.beast; if (!b || (b.hold || 60) < 25 || !spendTime(c, "own")) return false; b.hold = cl((b.hold === undefined ? 60 : b.hold) - 18); b.rel = cl((b.rel || 0) + rr(9, 15)); c.stats.cha = cl(c.stats.cha + 2); P(L, "You loosened the seal a little, and told the beast that you had. After a long time it thanked you, almost politely.", "e"); return true; }
const wear = (c, it, tails) => { it.hold = Math.max(0, (it.hold === undefined ? 70 : it.hold) - wearOf(c, tails)); return it.hold; };

scenes({
  "beast:down": { who: false, head: "WHILE IT IS DOWN", shot: (c, s) => ask("beastPic", c, s, "down"), t: (c, s) => beastOf(s.id).name, d: (c, s) => { const b = beastOf(s.id); return "It is breathing, slowly. Each breath moves the trees. You have beaten the " + tailed(b.tails) + ", but you cannot use any of its powers yet. Somebody has to bind it before it gets up." + (letGoIn(c, b.id) ? " It knows you. You let it go in " + letGoIn(c, b.id) + ", and it is not afraid of you." : ""); },
    a: (c, s) => { const b = beastOf(s.id), o = bindOdds(c, b); return [
      { t: "Bind it with your own seal", s: o ? o + "% that the seal holds. It depends on your Fuinjutsu. If it fails the beast escapes, and you are hurt." : "You do not know any sealing technique.", can: () => o > 0, e: (c2, L) => { if (roll(o)) holdBeast(c2, L, b.id, 0.15, "fight"); else slips(c2, L, b, true); } },
      { t: "Send for a sealing master", s: money(MASTER) + ". " + hiredOdds(b) + "% that they get there in time and the seal holds. If it fails the beast escapes.", can: (c2) => c2.ryo >= MASTER, e: (c2, L) => { c2.ryo -= MASTER; if (roll(hiredOdds(b))) holdBeast(c2, L, b.id, 0.25, "fight"); else slips(c2, L, b, false); } },
      { t: "Leave it be", s: "The beast goes free. It will remember that you let it go.", e: (c2, L) => { free(c2, null, b.id, "friend"); c2.freed = { ...(c2.freed || {}), [b.id]: c2.year }; P(L, "You did not bind it. The beast looked at you for a while, and left.", "n"); } }]; } },
  "seal:after": { who: false, head: "AFTER THE RITUAL", t: (c, s) => s.n + " did not survive it", d: (c, s) => "What belonged to " + s.n + " is in a box by the door. On top of it lies one glove. Nobody has found the other one.",
    a: [{ t: "Take the box to the family yourself", s: "Your standing improves.", e: (c, L) => { c.standing = cl((c.standing || 0) + 4); P(L, "You took the box to the family. They let you in, and asked how long it had taken.", "n"); } }, { t: "Keep the glove", e: (c, L) => { c.keptGlove = 1; P(L, "You kept the glove, and sent the rest to the family.", "n"); } }, { t: "Never do this again", s: "You will not seal a beast into anybody else in this life.", e: (c, L) => { c.noVessels = 1; P(L, "You burned your brush. You will never seal a beast into anybody else again.", "n"); } }] },
  "seal:worn": { who: false, head: "THE SEAL", t: (c, s) => "The seal is wearing out", d: (c, s) => "The seal on " + (s.who === "you" ? "you" : s.who) + " is " + holdWord(s.h).toLowerCase() + ". " + (s.who === "you" ? "In the morning there was a burn mark on your pillow." : he(whoIs(c, s.who), 1) + " sleeps in the yard now, so that nobody gets hurt.") + " If nothing is done, the beast will break out for a while, and somebody will be hurt.",
    a: (c, s) => [{ t: "Repair it yourself", s: "It takes Training. " + mendOdds(c) + "% that you do it well.", e: (c2, L) => { const it = holdBy(c2, s); if (it && !mend(c2, L, it)) P(L, "You had no Training actions left this year to repair the seal.", "n"); } }, { t: "Pay a sealing master", s: "¥80,000. It always works.", can: (c2) => c2.ryo >= 80000, e: (c2, L) => { c2.ryo -= 80000; const it = holdBy(c2, s); if (it) it.hold = 85; P(L, "The sealing master was ninety, and repaired the seal with four strokes.", "g"); } }, { t: "Leave it for now", e: (c2, L) => P(L, "You did nothing about the seal. It will get worse.", "n") }] },
  "seal:told": { who: false, head: "AT HOME", t: (c, s) => s.n + " has found out", d: (c, s) => { const p = whoIs(c, s.n); return "A boy at the Academy said that his mother will not let him sit next to " + s.n + ", and would not say why. “It's in here, isn't it?” " + he(p) + " says, with a hand on " + his(p) + " stomach. “Did you do it?”"; },
    a: (c, s) => [{ t: "“Yes. I should have asked you.”", e: (c2, L) => { const p = whoIs(c2, s.n); if (p) { const ok = roll(62); p.rel = cl(relOf(p) + (ok ? 16 : -14)); p.host.knows = 1; P(L, ok ? firstName(s.n) + " thought about it, and said that it is all right, because the beast hums to " + him(p) + " at night. You are closer to each other than before." : firstName(s.n) + " stayed with a friend for a week, and has not forgiven you.", ok ? "e" : "b"); } } }, { t: "“Yes. Nobody else was strong enough.”", e: (c2, L) => { const p = whoIs(c2, s.n); if (p) { p.rel = cl(relOf(p) - 4); p.host.knows = 1; p.host.proud = 1; P(L, firstName(s.n) + " was silent for a while, and then asked how strong you had thought " + he(p) + " was.", "n"); } } }, { t: "Say that you do not know what {he} means".replace("{he}", he(whoIs(c, s.n))), e: (c2, L) => { const p = whoIs(c2, s.n); if (p) { p.rel = cl(relOf(p) - 22); P(L, firstName(s.n) + " nodded, but did not believe you, and trusts you much less now.", "b"); } } }] },
  "seal:host": { who: false, head: "AT YOUR DOOR", t: (c, s) => s.n + " is afraid of the beast", d: (c, s) => { const p = whoIs(c, s.n); return firstName(s.n) + " put a fist through the wall of the training hall today, and says that it was the beast that did it. Nobody was hurt. " + he(p, 1) + " has been sitting on your step since it got dark."; },
    a: (c, s) => [{ t: "Sit down next to " + him(whoIs(c, s.n)), e: (c2, L) => { const p = whoIs(c2, s.n); if (p) p.rel = cl(relOf(p) + 12); P(L, "You sat with " + firstName(s.n) + " until " + he(p) + " was calm again. " + he(p, 1) + " is grateful to you.", "e"); } }, { t: "Show " + him(whoIs(c, s.n)) + " how to hold it back", s: "The seal becomes a little stronger.", e: (c2, L) => { const p = whoIs(c2, s.n); if (p) { p.rel = cl(relOf(p) + 5); p.host.hold = cl((p.host.hold || 50) + 15); } P(L, "You showed " + firstName(s.n) + " how to hold the beast back, and drew it on the step with chalk. The seal is stronger now.", "g"); } }, { t: "Send " + him(whoIs(c, s.n)) + " home", e: (c2, L) => { const p = whoIs(c2, s.n); if (p) p.rel = cl(relOf(p) - 10); P(L, firstName(s.n) + " went home, and is disappointed in you. There are two burn marks on the step now.", "n"); } }] },
});
const whoIs = (c, n) => people2(c).find((p) => p.name === n), she = (p) => !!p && (p.gender || p.g) === "f";
const he = (p, cap) => (she(p) ? (cap ? "She" : "she") : cap ? "He" : "he"), him = (p) => (she(p) ? "her" : "him"), his = (p) => (she(p) ? "her" : "his");
const holdBy = (c, s) => (s.who === "you" ? c.beast : s.jar ? (c.jars || []).find((j) => j.id === s.jar) : (whoIs(c, s.who) || {}).host);

onYear("seals on beasts", (c, L) => {
  if (c.watching || c.alive === false) return; const s = c.sealing; if (s && s.y !== undefined) { s.left -= 1; if (s.left <= 0) free(c, L); else P(L, beastOf(s.id).name + " is still bound. The seal will hold for another " + (s.left === 1 ? "year" : s.left + " years") + ".", "b"); } if (c.sealing) c.sealing.y = c.year;
  if (c.beast && c.age >= 6) { const B = c.beast, h = wear(c, B, B.tails); if (h <= 0) { B.hold = 28; c.health = Math.max(6, c.health - rr(20, 34)); c.standing = cl((c.standing || 0) - 12); P(L, "Your seal broke for four minutes before it closed again. A whole street was destroyed. Nobody was there at the time, and that was luck.", "b"); } else if (h < 32 && (B.told || 0) < c.year - 4) { B.told = c.year; queueScene(c, "seal:worn", { who: "you", h }); } }
  people2(c).forEach((p) => { const b = beastOf(p.host.id), h = wear(c, p.host, b.tails); if (h <= 0) { p.host.hold = 30; p.rel = cl(relOf(p) - 8); c.standing = cl((c.standing || 0) - 8); P(L, "The beast broke out of " + p.name + " and was free for most of a night. " + he(p, 1) + " remembers all of it. A bridge was destroyed, and the village wants you to pay for it.", "b"); } else if (h < 32 && (p.host.told || 0) < c.year - 4) { p.host.told = c.year; queueScene(c, "seal:worn", { who: p.name, h }); }
    if (p.host.young && !p.host.knows && (p.age || 0) >= 8) { p.host.asked2 = 1; queueScene(c, "seal:told", { n: p.name }); if ((p.host.tries2 = (p.host.tries2 || 0) + 1) > 2) p.host.knows = 1; } else if (roll(9)) queueScene(c, "seal:host", { n: p.name }); });
  (c.jars || []).slice().forEach((j) => { const b = beastOf(j.id), h = wear(c, j, b.tails + 6); if (h <= 0) { c.jars = c.jars.filter((x) => x !== j); free(c, null, j.id, "jar"); P(L, "The kettle broke in the night. " + b.name + " is free.", "b"); newsItem(c, "The " + tailed(b.tails) + " is loose. Nobody will say where it had been.", "THE BEASTS", true); } else if (h < 32 && (j.told || 0) < c.year - 3) { j.told = c.year; P(L, "The seal on the kettle with " + b.name + " in it is getting weak, and needs to be repaired.", "b"); } });
});
onHeir("what was sealed in them", (old, nc) => { delete nc.sealing; const kid = (old.kids || []).find((k) => k.name === nc.name); nc.jars = (old.jars || []).map((j) => ({ ...j, told: 0 })); if (kid && kid.host) { const b = beastOf(kid.host.id); nc.beast = { id: b.id, name: b.name, tails: b.tails, nat: b.nat, stage: (nc.age || 0) >= 14 ? 2 : 1, rel: 15 + 10 * ((old.bequest || {}).keeper || 0), hold: kid.host.hold }; ["Version One Cloak"].concat(nc.beast.stage > 1 ? ["Version Two Transformation"] : []).forEach((j) => { if (!nc.jutsu.includes(j)) nc.jutsu.push(j); }); } });
provide("holdBeast", holdBeast); provide("beastDown", beastDown); provide("sealHand", (c) => Math.round((craftOf(c) - 40) * 0.2)); void addTitle;
