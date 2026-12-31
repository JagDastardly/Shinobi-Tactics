/* The others of your year. Three squads of the same age as you, who live their own lives beside yours: exams, wounds, friends lost, weddings, a shop, a crime.
   c.peers = { y, sq: [{ n, sensei: { name, g, alive }, who: [names] }], p: [person] }
   A person: { name, g, b: year of birth, age, clan, temper, aim, at: how far they have come with it (0 to 100), rank, pw, rel, alive, st: null | "out" | "rogue",
     wed, kids, log: [{ y, t, k }], shaken: { y, k, t } the last thing that shook them, rv: rivalry (systems/bitter.js), id: somebody from the series }
   Everything that happens to them is written into p.log with its reason, and the page of a person, the scenes and the rivalries only use what is written there.
     meetYear(c)          makes them, and lives through the years that they have behind them
     peersOf(c), peer(c, name), squadOf(c, p), sinceOf(p)   to read
     shake(c, p, k, t)    something hard has happened to them. How they take it depends on who they are
   To add something that can happen: a line in LIFE. w: how likely (c, p, S), do: what it does; it returns the sentence for the log, without a name at the start */
import { slateHangs } from "./register.js";
import { classOf, giftOf } from "./school.js";
import { tie } from "../core/web.js";
import { P, cl, pick, randName, roll, rr, clanName } from "../core/helpers.js";
import { couldLove, partnerOf } from "../core/drawn.js";
import { leanOf } from "../core/lean.js";
import { mostAt, talentOf, topAt } from "../core/grown.js";
import { placeOf } from "../core/facts.js";
import { TEMPERS } from "../data/gifts.js";
import { clansIn } from "../data/villages.js";
import { NAMED, eraOf, newsItem } from "../data/shinobi.js";
import { BORN_YEAR, lvlOf } from "../world/calendar.js";
import { chron } from "../world/chronicle.js";
import { here } from "../world/figures.js";
import { vName2 } from "../world/incidents.js";
import { greatWarAt, villageExists } from "../world/kagelines.js";
import { isPlayerNamed } from "../world/court.js";
import { namedClan, namedVillage } from "../world/named.js";
import { ORDINALS } from "../world/village.js";
import { F, their, them, they } from "./arcs.js";
import { ask, onHeir, onYear } from "./registry.js";
import { calledAs, firstName } from "../core/text.js";

export const peersOf = (c) => (c.peers || {}).p || [];
/* whoever has become your rival is kept as c.rival, and still belongs to their squad. Those whom you have taught (systems/pupils.js) live on in the same way, and are in c.formerStudents with p.pupil */
export const everyPeer = (c) => peersOf(c).concat(c.rival && c.rival.b && !peersOf(c).some((p) => p.name === c.rival.name) ? [c.rival] : [], (c.formerStudents || []).filter((p) => p && p.pupil && p.b));
export const peer = (c, n) => everyPeer(c).find((p) => p.name === n) || null;
export const squadOf = (c, p) => (p.pupil ? { n: 0, own: 1, who: (c.formerStudents || []).filter((q) => q && q.squad === p.squad && q.b).map((q) => q.name), sensei: { name: c.name, g: c.gender, alive: true } } : ((c.peers || {}).sq || []).find((s) => s.who.includes(p.name)) || null);
export const matesOf = (c, p) => { const s = squadOf(c, p); return s ? s.who.filter((n) => n !== p.name).map((n) => peer(c, n)).filter((q) => q && q.alive !== false) : []; };
export const living = (p) => !!p && p.alive !== false && !p.dead;
export const leanP = (p) => leanOf({ temper: p.temper });
export const sinceOf = (p) => (p.shaken && p.shaken.t ? p.shaken : null);
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const jot = (c, p, t, k) => { (p.log = p.log || []).push({ y: c.year, t, k: k || "n" }); if (p.log.length > 26) { const i = p.log.findIndex((x) => x.k === "n"); p.log.splice(i >= 0 ? i : 1, 1); } return t; };

/* what somebody wants, how likely each temperament is to want it, and how it reads: once as a wish, once when it is done */
export const AIMS = {
  rank: { w: (p) => (p && p.wild ? "to be one of the Clan Elite" : "to be made a Jonin"), like: { bold: 1, wait: 1 } },
  best: { w: () => "to be the strongest of your year", like: { bold: 2, kind: -1 } },
  craft: { w: () => "to invent a technique that others will learn", like: { wonder: 2, wait: 1 } },
  house: { w: () => "a family and a quiet house", like: { kind: 1, bold: -1, trust: 1 } },
  truth: { rare: 1, w: (p) => "to find out who killed " + their(p) + " father", like: { trust: -2, wait: 1 } },
  money: { w: () => "enough money that nobody in the family has to work", like: { thrift: 2 } },
  heal: { w: (p) => "to find a treatment for " + their(p) + " sick brother", like: { kind: 2, wait: 1 } },
  roam: { w: () => "to see every country at least once", like: { wonder: 2, wait: -1 } },
  care: { w: () => "to bring everybody home, every time", like: { trust: 1, kind: 1 } },
  seen: { own: 1, w: () => "a place in a squad", like: {} }, /* only for whoever was left over */
};
const fitOf = (p, like) => { const l = leanP(p); return Object.entries(like || {}).reduce((a, [k, n]) => a + n * (l[k] || 0), 0); };
const weigh = (l) => { const s = l.reduce((a, x) => a + Math.max(0, x[1]), 0); if (s <= 0) return null; let r = Math.random() * s; for (const [k, w] of l) { r -= Math.max(0, w); if (r < 0) return k; } return l[l.length - 1][0]; };
/* fam: a child of the player, whose brothers, father and house are known, so nothing about them is invented */
export const aimOf = (p) => weigh(Object.keys(AIMS).filter((k) => !AIMS[k].own && !(p.fam && ["truth", "heal", "money"].includes(k)) && !(p.plain && ["rank", "best"].includes(k))).map((k) => [k, Math.max(0.3, (2 + fitOf(p, AIMS[k].like)) * (AIMS[k].rare ? 0.35 : 1))]));
export const wants = (p) => (AIMS[p.aim] || AIMS.rank).w(p);

/* ---- making them ---- */
const used = (c) => [].concat(c.name, (c.team || []).map((t) => t.name), c.rival || [], (c.child && c.child.friend) || [], (c.child && c.child.foe) || [], c.sibling || []).map((x) => (x && x.name) || x).filter(Boolean).map((n) => calledAs(n));
export function makeOne(c, b, no) {
  const g = roll(50) ? "m" : "f", clans = eraOf(c).hideVillages && c.clan !== "Civilian-born" ? [{ n: c.clan }] : clansIn(c.village).filter((x) => !ask("clanOver", c, x.n)), cl2 = eraOf(c).hideVillages ? clans[0] : roll(42) && clans.length ? pick(clans) : null;
  let n = ""; for (let i = 0; i < 20; i++) { n = cl2 && cl2.n !== "Civilian-born" ? clanName(g, cl2.n) : randName(g); if (!no.includes(calledAs(n))) break; } no.push(calledAs(n));
  const p = { name: n, g, b, age: c.year - b, clan: cl2 && cl2.n !== "Civilian-born" ? cl2.n : null, vid: c.village, temper: pick(TEMPERS), rank: 1, pw: 8, rel: rr(34, 52), alive: true, log: [] }; p.aim = aimOf(p); p.at = 0; return p;
}
/* people of the series who are the same age as you and live in your village go to the Academy with you */
const famousClass = (c, b) => Object.keys(NAMED).filter((id) => BORN_YEAR[id] !== undefined && Math.abs(BORN_YEAR[id] - b) <= 1 && namedVillage(id) === c.village && here(c, id) && !isPlayerNamed(c, id) && !/Adult$|Re$/.test(id)).sort(() => Math.random() - 0.5).slice(0, 4);
export function meetYear(c, quiet) {
  if (c.peers || !c.stats) return; const b = c.year - c.age, no = used(c), l = [], sq = [], hide = eraOf(c).hideVillages; const near = (n) => (c.team || []).some((t) => t.name === n) || (c.rival || {}).name === n;
  const cast = c.canonId || hide ? [] : famousClass(c, b).filter((id) => !near(NAMED[id].name)).map((id) => ({ id, name: NAMED[id].name, g: /f|m/.test(NAMED[id].g || "") ? NAMED[id].g : undefined, b: BORN_YEAR[id], age: c.year - BORN_YEAR[id], clan: namedClan(id), vid: c.village, temper: pick(TEMPERS), aim: "rank", at: 0, rank: 1, pw: lvlOf(c, id), rel: rr(30, 48), alive: true, log: [] }));
  for (let s = 0; s < 3; s++) { const who = []; for (let i = 0; i < 3; i++) { const p = i === 0 && cast.length ? cast.shift() : makeOne(c, b + (roll(70) ? 0 : roll(50) ? 1 : -1), no); l.push(p); who.push(p.name); } const g = roll(65) ? "m" : "f"; sq.push({ n: [2, 5, 9][s] + rr(0, 1), who, sensei: { name: randName(g), g, alive: true, age: rr(26, 44) } }); }
  /* how good the Academy was makes a difference for all of them (systems/school.js). A class cannot always be divided by three, and whoever is left over is somebody with little talent for whom nobody speaks. It is uncommon, and less so where the Academy is good */
  l.forEach((p) => { if (!p.id) p.gift = giftOf(c, c.village, p.b); });
  if (!c.canonId && !hide && !(c.village === "kiri" && slateHangs({ ...c, year: b + 12 })) && roll(Math.max(4, Math.min(45, 20 - classOf(c, c.village, b) * 26 + (greatWarAt(b + 12) ? 12 : 0))))) { let p = null; for (let i = 0; i < 14; i++) { const q = makeOne(c, b, no); if (!p || talentOf(q) < talentOf(p)) p = q; if (talentOf(p) < 0.25) break; } p.gift = giftOf(c, c.village, b) * 0.96; p.left = 1; p.aim = "seen"; l.push(p); }
  c.peers = { y: c.year, sq, p: l };
  const foe = c.rival && !c.rival.b ? c.rival : null; if (foe) { /* the rival you have already belongs to one of the squads */ Object.assign(foe, { b, age: c.age, temper: foe.temper || pick(["jealous", "stubborn", "reckless", "blunt"]), aim: "best", at: 0, rank: Math.min(c.rank, 4), pw: foe.pw || 20, log: foe.log || [], g: foe.g || foe.gender || "m", alive: foe.alive !== false }); const q = sq[0].who.pop(); c.peers.p = l.filter((p) => p.name !== q); sq[0].who.push(foe.name); }
  /* a life that is older than this system: they have lived as well */
  if (c.age > 12) { const year = c.year; for (let y = b + 12; y < year; y++) { c.year = y; everyPeer(c).forEach((p) => { if (living(p)) { p.age = y - p.b; year1(c, p, true); } }); } c.year = year; }
}

/* ---- somebody who was left over ---- */
/* without two others nobody can take the Chunin Exams, so they stay a Genin until something changes: a place that has become free, a Jonin who has seen them train, or you (systems/leftover.js) */
export const leftOver = (c) => peersOf(c).find((p) => p.left && p.rank === 2 && living(p) && !p.st) || null;
export function placed(c, p, t, more) { p.left = 0; p.leftEnd = c.year; p.aim = aimOf(p); p.at = 0; p.gift = Math.min(1.12, (p.gift || 1) + (more || 0.03)); p.shaken = null; p.turn = "close"; return jot(c, p, t, "place"); }
function lookUp(c, p) {
  const S = (c.peers || {}).sq || [], up1 = (n) => { const q = peer(c, n); return living(q) && active(q); }, free = S.map((s) => [s, s.who.filter(up1), s.who.map((n) => peer(c, n)).filter((q) => q && !(living(q) && active(q)))]).find(([, a, d]) => a.length === 2 && d.length === 1); if (free && p.age < 23 && roll(40)) { const [s, a, d] = free; s.who.push(p.name); a.forEach((n) => { const q = peer(c, n); if (q && !q.id) jot(c, q, "got a new teammate, " + p.name, "n"); }); return placed(c, p, "got the place of " + d[0].name + " in the squad of " + a[0] + " and " + a[1]); }
  const J = S.filter((s) => s.sensei.alive).map((s) => s.sensei); if (J.length && p.age < 26 && roll(4 + talentOf(p) * 14 + Math.max(0, leanP(p).bold || 0) * 2)) { const j = pick(J); tie(c, j.name, p.name, "teacher", "Saw " + (p.g === "f" ? "her" : "him") + " training alone, and took " + (p.g === "f" ? "her" : "him") + " as a student", { y: c.year }); return placed(c, p, "was seen training alone at five in the morning by " + j.name + ", who took " + (p.g === "f" ? "her" : "him") + " as a student the same day", 0.09); } return null;
}
/* ---- what can happen to them in a year ---- */
const warOf = (c) => { const g = greatWarAt(c.year); return g && villageExists(c, c.village) ? "the " + ORDINALS[g.no - 1] + " Great Ninja War" : c.war && !c.rogue ? String(c.war.name || "the war").replace(/^The /, "the ") : null; };
const seenK = (p, k, n) => (p.log || []).some((x) => x.k === k && (n === undefined || x.y >= n));
/* whoever you are together with lives with you. What can happen to them is in systems/family.js */
export const yours = (c, p) => !!p && [(c.spouse || {}).name, (c.crush || {}).name].includes(p.name);
const single = (c, p) => !p.wed && p.age >= 20 && p.age <= 48 && !(c.spouse && c.spouse.name === p.name) && !(c.crush && c.crush.name === p.name);
const active = (p) => !["out", "rogue", "held", "away"].includes(p.st);
export const RANKS = ["", "still at the Academy", "Genin", "Chunin", "Jonin", "Jonin commander"];
/* before there are villages there is no Academy, no exam and no Jonin, and the clans have words of their own (ranks in ERAS, data/shinobi.js). p.wild says that somebody lives in that time */
export const wildNow = (c) => !!eraOf(c).hideVillages, WILD = ["", "", "is a Foot Soldier now", "is a Warrior now", "is one of the Clan Elite now", "is a Clan Captain now"], isNow = (c, r) => (wildNow(c) ? WILD[r] : "is a " + RANKS[r] + " now");
const mourn = (c, p, t, quiet) => matesOf(c, p).forEach((q) => { if (q.id) return; shake(c, q, "loss", "lost " + p.name + ", who was in the same squad", quiet); });
/* whoever is good at it comes home more often. About 1 for somebody who is as strong as most people of that rank */
const able = (p) => cl(0.95 - ((p.pw || 20) - [6, 14, 34, 46, 57][Math.min(4, Math.max(0, p.rank || 0))]) / 30, 0.4, 1.5);
/* k: what kind of line it is. news: whether it is worth telling somebody who hardly knows them */
export const LIFE = [
  { k: "wound", w: (c, p, S) => (p.rank >= 2 && active(p) ? (S.war ? 9 : 4) + (leanP(p).bold || 0) : 0), do: (c, p, S) => { p.hurtY = c.year; const where = S.war ? "in " + S.war : "on a mission near " + placeOf(c); shake(c, p, "wound", "was badly wounded " + where, S.quiet, 40); return "was wounded " + where + " and could not work for half a year"; } },
  { k: "death", w: (c, p, S) => (p.rank >= 2 && active(p) && p.age >= 12 ? (S.war ? 3.4 : 0.9) * (ask("saferY", c, c.village) ? 0.6 : 1) * able(p) + Math.max(0, leanP(p).bold || 0) * 0.3 : 0) + (p.age > 62 ? (p.age - 60) * 1.1 : 0), do: (c, p, S) => { p.alive = false; p.diedY = c.year; const old = p.age > 62; const how = old ? "died at " + p.age + ", at home" : S.war ? "was killed in " + S.war : "was killed on a mission near " + placeOf(c); if (!old) mourn(c, p, how, S.quiet); return how; } },
  { k: "wed", w: (c, p, S) => (single(c, p) ? 5 + Math.max(0, leanP(p).trust || 0) * 2 + (p.aim === "house" ? 6 : 0) : 0), do: (c, p, S) => { const o = everyPeer(c).filter((q) => q !== p && living(q) && !q.id && single(c, q) && couldLove(p.name, p.g, q.g) && couldLove(q.name, q.g, p.g) && Math.abs(q.b - p.b) < 6 && active(q) === active(p)), q = o.length && roll(45) ? pick(o) : null; if (q) { p.wed = q.name; q.wed = p.name; jot(c, q, "married " + p.name, "wed"); return "married " + q.name; } const g = partnerOf(p.name, p.g); p.wed = randName(g); return "married " + p.wed + ", " + pick(eraOf(c).hideVillages ? (g === "f" ? ["a healer", "a weaver", "the daughter of an innkeeper", "a farmer"] : ["a carpenter", "a cook", "a farmer", "a smith"]) : g === "f" ? ["a medic from the hospital", "a weaver", "the daughter of an innkeeper", "a teacher"] : ["a carpenter", "a cook", "a clerk from the mission desk", "a medic from the hospital"]); } },
  { k: "child", w: (c, p) => (p.wed && p.age < 46 && (p.kids || 0) < 3 ? 14 : 0), do: (c, p) => { p.kids = (p.kids || 0) + 1; const q = peer(c, p.wed); if (q) { q.kids = p.kids; jot(c, q, "had " + (p.kids === 1 ? "a first child" : "another child") + " with " + p.name, "child"); } return p.kids === 1 ? "had a first child" : "had another child"; } },
  { k: "feat", w: (c, p, S) => (p.rank >= 3 && active(p) ? 4 + (leanP(p).bold || 0) : 0), do: (c, p, S) => { p.pw += 2; p.at = cl((p.at || 0) + 12); return pick(["brought a whole team home after an ambush near " + placeOf(c), "held a bridge near " + placeOf(c) + " alone until help came"].concat(wildNow(c) ? ["caught a man who had robbed three farms near " + placeOf(c)] : ["caught a missing-nin near " + placeOf(c), "found a spy in the archive of " + vName2(c.village)])); } },
  { k: "quarrel", w: (c, p, S) => (matesOf(c, p).filter((q) => !q.id).length && p.age >= 13 && active(p) && !seenK(p, "quarrel", c.year - 8) ? 3 - (leanP(p).trust || 0) - (leanP(p).kind || 0) * 0.5 : 0), do: (c, p, S) => { const q = pick(matesOf(c, p).filter((x) => !x.id)), why = pick(["money that was never paid back", "who was to blame for a failed mission", "a report that made one of them look bad", "a girl both of them liked", "a promotion that only one of them got"].filter((t) => !/girl/.test(t) || (p.g === "m" && q.g === "m"))); jot(c, q, "fell out with " + p.name + " over " + why, "quarrel"); p.not = q.name; q.not = p.name; return "fell out with " + q.name + " over " + why; } },
  { k: "peace", w: (c, p) => (p.not && living(peer(c, p.not)) ? 9 + (leanP(p).kind || 0) * 3 : 0), do: (c, p) => { const q = peer(c, p.not); p.not = null; if (q) { q.not = null; jot(c, q, "made up with " + p.name, "peace"); } return "made up with " + q.name; } },
  { k: "out", w: (c, p, S) => (p.rank >= 2 && active(p) && p.age >= 17 && sinceOf(p) && c.year - p.shaken.y <= 4 && ["loss", "wound"].includes(p.shaken.k) ? Math.max(0, 5 - (leanP(p).bold || 0) * 2 + (leanP(p).kind || 0)) : 0), do: (c, p) => { p.st = "out"; p.job = pick(["teaches small children to read", "keeps bees", "repairs roofs", "has taken over the family farm"].concat(wildNow(c) ? [] : ["runs a noodle shop on the main street", "works at the hospital"])); p.aim = "house"; return "stopped working as a shinobi after " + they(p) + " " + p.shaken.t + (/^has /.test(p.job) ? ", and " : ", and now ") + p.job; } },
  { k: "back", w: (c, p) => (p.st === "out" && !p.hurt && p.age < 45 ? 2 + (leanP(p).bold || 0) : 0), do: (c, p) => { p.st = null; p.job = null; p.aim = "care"; return "went back to work as a shinobi"; } },
  { k: "mask", w: (c, p) => (p.rank >= 3 && active(p) && !p.mask && p.age >= 18 && p.age <= 40 && p.pw >= 54 && !wildNow(c) ? 1.2 + (p.pw - 54) / 14 : 0), do: (c, p) => { p.mask = c.year; return "joined the ANBU"; } },
  { k: "mask", w: (c, p) => (p.mask > 1 && active(p) && c.year - p.mask >= 4 && p.pw >= 64 && !p.maskTop ? 3 : 0), do: (c, p) => { p.maskTop = 1; return "leads a unit of the ANBU now"; } },
  { k: "art", w: (c, p) => (p.rank >= 3 && active(p) && p.pw >= 52 && (p.learned || []).length < (p.pw >= 74 ? 3 : p.pw >= 62 ? 2 : 1) ? 2.4 : 0), do: (c, p) => { const n = ask("highArt", c, p); if (!n) return null; p.learned = (p.learned || []).concat(n); return "can use " + n + " now, after " + rr(2, 5) + " years of practice"; } },
  { k: "head", w: (c, p) => (p.rank === 4 && active(p) && (p.pw >= 75 || (p.pw >= 58 && !everyPeer(c).some((q) => q !== p && living(q) && !q.rogue && (q.pw || 0) > p.pw))) && p.age >= 28 && p.age <= 56 && c.rank !== 5 && !everyPeer(c).some((q) => q !== p && q.rank === 5 && living(q)) && !wildNow(c) ? 1.6 : 0), do: (c, p) => { p.rank = 5; return "was made Jonin commander of the village"; } },
  { k: "teach", w: (c, p) => (p.rank >= 4 && active(p) && !p.teaches && p.age >= 26 ? 5 + (leanP(p).kind || 0) * 2 + (leanP(p).wait || 0) : 0), do: (c, p) => { p.teaches = c.year; return wildNow(c) ? "was given three children of the clan to train" : "was given three Genin to teach"; } },
  { k: "rogue", w: (c, p, S) => (p.rank >= 2 && active(p) && p.age >= 16 && !p.wed && sinceOf(p) && c.year - p.shaken.y <= 5 && p.turn === "bitter" ? 7 - (leanP(p).trust || 0) * 2 + (p.side === "evil" ? 12 : 0) : 0), do: (c, p, S) => { p.st = "rogue"; p.rogue = true; matesOf(c, p).forEach((q) => { if (!q.id) shake(c, q, "betrayed", "found out that " + p.name + ", from the same squad, had left the " + (wildNow(c) ? "clan" : "village"), S.quiet); }); if (!S.quiet && !wildNow(c)) newsItem(c, p.name + " has left " + vName2(c.village) + " without permission and is wanted.", "BINGO BOOK"); return (wildNow(c) ? "left the clan without a word." : "left the village without permission.") + " It began when " + they(p) + " " + p.shaken.t; } },
];
/* their rank in the words of their time */
export const rankText = (c, r) => (wildNow(c) ? ["", "learning to fight", "Foot Soldier", "Warrior", "one of the Clan Elite", "Clan Captain"] : RANKS)[r] || "";
/* how somebody takes something hard. Not everybody becomes harder because of it, and not everybody kinder */
export const TURNS = {
  bitter: { t: (p) => "blames the " + (p && p.wild ? "clan" : "village") + " for it", like: { trust: -2, kind: -1 } },
  driven: { t: (p) => "trains every night, so that it does not happen again", like: { bold: 1, wait: 1, kind: -0.5 } },
  gentle: { t: (p) => "has become more careful with people since then", like: { kind: 2 } },
  quiet: { t: (p) => "hardly talks to anybody about it", like: { trust: -1, wait: 1 } },
  close: { t: (p) => "has spent every free evening with " + their(p) + " friends since then", like: { trust: 2 } },
};
export function shake(c, p, k, t, quiet, odds) {
  if (!living(p)) return; p.shaken = { y: c.year, k, t }; if (ask("trauma", c, p, k, t, quiet)) return; if (odds && !roll(odds)) return; const turn = weigh(Object.keys(TURNS).map((q) => [q, Math.max(0.35, 1.6 + fitOf(p, TURNS[q].like))])); p.turn = turn; p.turnY = c.year; if (["loss", "betrayed", "sensei"].includes(k)) jot(c, p, t + ", and " + TURNS[turn].t(p), "shaken"); if (turn === "driven") p.gift = Math.min(1.12, (p.gift || 1) + 0.04); if (turn === "bitter") p.aim = roll(50) ? "best" : "truth"; if (turn === "gentle") p.aim = "care";
}
/* how people change in the ordinary way: seldom, because of something that has happened, and by one step to a temperament that is not far away. The large kind is systems/heart.js */
const NEAR = { reckless: ["loyal", "blunt"], blunt: ["loyal", "stubborn"], jealous: ["greedy", "stubborn"], greedy: ["suspicious", "charming"], suspicious: ["patient", "stubborn"], stubborn: ["patient", "loyal"], loyal: ["merciful", "gentle"], curious: ["charming", "patient"], patient: ["gentle", "curious"], charming: ["loyal", "merciful"], merciful: ["gentle", "loyal"], gentle: ["merciful", "patient"] };
const HARD = ["reckless", "blunt", "jealous", "greedy", "suspicious", "stubborn"], SOFT = ["loyal", "curious", "patient", "charming", "merciful", "gentle"];
/* way: "soft" or "hard", or left out for either. by: who had a part in it, for the log */
export function changeHeart(c, p, way, by) {
  const l = (NEAR[p.temper] || []).filter((t) => (way === "soft" ? SOFT : way === "hard" ? HARD : SOFT.concat(HARD)).includes(t)), t = pick(l.length ? l : way === "soft" ? ["loyal", "patient"] : way === "hard" ? ["suspicious", "blunt"] : NEAR[p.temper] || ["loyal"]); if (!t || t === p.temper) return null; const was = p.temper; p.temper = t; p.heartY = c.year; p.was = was; jot(c, p, "has changed. " + cap(they(p)) + " used to be " + ADJ[was] + " and is " + ADJ[t] + " now" + (by ? ". " + by : p.shaken ? ". It began when " + they(p) + " " + p.shaken.t : ""), "heart"); return t;
}
export const ADJ = { loyal: "loyal", stubborn: "stubborn", curious: "curious", merciful: "merciful", jealous: "jealous", reckless: "reckless", patient: "patient", charming: "charming", blunt: "blunt", greedy: "greedy", gentle: "gentle", suspicious: "suspicious" };

const EXAM = { 2: [13, 9], 3: [19, 7] };
/* o: { full: there is no place for another Jonin among them, skip: kinds of events that do not happen to them, keep: somebody else decides how strong they are, wed: how much likelier a marriage is, plain: they never were a shinobi } */
export function year1(c, p, quiet, o) {
  const O = o || {}; if (wildNow(c)) p.wild = 1; else if (p.wild) delete p.wild;
  if (p.id) { p.pw = lvlOf(c, p.id); if (!here(c, p.id)) { p.alive = false; p.diedY = c.year; jot(c, p, "died", "death"); return "died"; } const r = p.age >= 24 ? 4 : p.age >= 16 ? 3 : p.age >= 12 ? 2 : 1; if (r > p.rank) { p.rank = r; if (r >= 4 && p.aim === "rank") { p.aim = aimOf(p); if (p.aim === "rank") p.aim = "care"; p.at = 0; } return jot(c, p, isNow(c, r), "rank"); } if (p.rank >= 4 && p.aim === "rank") p.aim = "care"; return null; }
  /* nobody is promoted in a cell. They come out after some years, and remember who sent them there */
  if (p.st === "held") { if (c.year - (p.heldY || c.year) >= 3 && roll(16)) { p.st = null; p.rogue = false; p.freeY = c.year; return jot(c, p, "was released from prison after " + (c.year - p.heldY) + " years", "free"); } if (p.age > 62 && roll((p.age - 60) * 1.4)) { p.alive = false; p.diedY = c.year; return jot(c, p, "died in prison at " + p.age, "death"); } return null; }
  const S = { war: warOf(c), quiet }, top = Math.min(mostAt(p.age), Math.round(topAt(p, p.age, { clan: p.clan }) * (p.gift || 1))); if (!O.keep) p.pw = Math.max(Math.min(p.pw || 8, p.age > 60 ? 70 - (p.age - 60) : 99), Math.min(top, (p.pw || 8) + rr(2, 6))); let out = null;
  if (O.plain) p.rank = 0; else if (p.left && p.rank < 2 && p.age >= 12) { p.rank = 2; out = jot(c, p, "finished the Academy at " + p.age + ". When the squads were put together, " + they(p) + " was the one who was left over", "rank"); shake(c, p, "left", "was left without a squad", quiet); }
  else if (p.left && p.rank === 2 && active(p)) out = lookUp(c, p);
  else if (p.rank < 2 && !p.left && p.age >= 11 && (p.age >= 13 || roll(55))) { p.rank = 2; out = jot(c, p, (wildNow(c) ? "fought in a first battle at " : "finished the Academy at ") + p.age, "rank"); }
  else if (p.rank === 2 && active(p) && p.age >= 13 && roll(12 + (p.pw - 24) * 1.1)) { p.rank = 3; out = jot(c, p, wildNow(c) ? "was named a Warrior by the head of the clan" : "was made a Chunin" + (p.tries ? ", at the " + ["second", "third", "fourth", "fifth"][Math.min(3, p.tries - 1)] + " attempt" : ""), "rank"); p.at = cl((p.at || 0) + 20); } else if (p.rank === 2 && active(p) && p.age >= 13 && !wildNow(c) && roll(40)) { p.tries = (p.tries || 0) + 1; if (p.tries === 1 || p.tries === 3) out = jot(c, p, p.tries === 1 ? "failed the Chunin Exams" : "failed the Chunin Exams for the third time", "fail"); }
  else if (p.rank === 3 && !O.full && active(p) && p.age >= 19 && roll(3 + (p.pw - 46) * 0.7 + (p.aim === "rank" ? 4 : 0))) { p.rank = 4; out = jot(c, p, wildNow(c) ? WILD[4] : "was made a Jonin", "rank"); if (p.aim === "rank") { p.at = 100; p.aim = aimOf(p); if (p.aim === "rank") p.aim = "care"; p.at = 0; } }
  /* the thing they want */
  if (p.age >= 14 && !p.left) { p.at = cl((p.at || 0) + rr(1, 6)); if (p.at >= 100) { const said = { craft: () => { p.made = 1; return "finished a technique of " + their(p) + " own after " + rr(4, 9) + " years, and teaches it to others"; }, truth: () => "found out who had killed " + their(p) + " father. It was " + pick(["a man from " + (wildNow(c) ? "another clan" : vName2(c.village)) + ", who had been dead for years", "one of his own teammates, by mistake and at night", "a smuggler, who is in prison for something else", "nobody. He had fallen from a bridge, and the report had been lost"]), money: () => "has bought the house where " + they(p) + " grew up, and three others in the same street", heal: () => (roll(60) ? "found a medic who could treat " + their(p) + " brother. He can walk again" : "lost " + their(p) + " brother to the illness, after years of looking for a treatment"), roam: () => "has now been to every one of the great countries", best: () => null, care: () => (p.log || []).some((x) => ["shaken"].includes(x.k) && c.year - x.y < 7) ? null : "has led missions for " + rr(6, 11) + " years without losing anybody" }[p.aim]; const t = said && said(); if (t) { if (/lost/.test(t) && p.aim === "heal") shake(c, p, "loss", "lost " + their(p) + " brother", true); out = jot(c, p, t, "aim"); } p.at = 0; p.aim = aimOf(p); } }
  if (!out && roll(O.wed ? 40 : 26)) { const k = weigh(LIFE.map((e, i) => [i, (O.skip || []).includes(e.k) || (O.plain && ["feat", "teach", "back", "out", "rogue", "wound"].includes(e.k)) ? 0 : e.w(c, p, S) * (e.k === "wed" && O.wed ? O.wed : 1)]).concat([[-1, 26]])); if (k >= 0) { const e = LIFE[k], t = e.do(c, p, S); if (t) out = jot(c, p, t, e.k); } }
  else if (!(O.skip || []).includes("death") && roll((S.war ? 2 : 0.45) * able(p)) && p.rank >= 2 && active(p)) { out = jot(c, p, LIFE[1].do(c, p, S), "death"); }
  /* somebody who was shaken in the last three years may change. One year in seventy otherwise unshaken people never do */
  if (living(p) && p.age >= 15 && sinceOf(p) && c.year - p.shaken.y <= 3 && (!p.heartY || c.year - p.heartY > 12) && !p.side && roll(p.turn === "gentle" || p.turn === "bitter" ? 4 : 1.2)) changeHeart(c, p, p.turn === "gentle" || p.turn === "close" ? "soft" : p.turn === "bitter" ? "hard" : null);
  return out;
}
const BIGK = ["death", "rogue", "home", "out", "wed", "head", "place", "rank", "mask", "aim", "art", "heart", "harm"];
onYear("the others of your year", (c, L) => {
  if (c.canonId === "madara" || !c.stats) return; if (!c.peers) { if (c.age < 6) return; meetYear(c); }
  const told = []; const l = everyPeer(c); l.forEach((p) => { if (!living(p)) return; p.age = c.year - p.b; if (p.rel > 45 && roll(50)) p.rel -= 1; const n = (p.log || []).length, was = p.temper, t = year1(c, p, false, yours(c, p) ? { skip: ["death", "rogue", "wed", "out", "quarrel"] } : undefined); if (t && (p.log || []).length >= n) told.push({ p, t, k: (p.log[p.log.length - 1] || {}).k, near: (p.rel || 0) >= 58 || !!p.rv || p === c.rival }); if (was !== p.temper && p.rel >= 40) told.push({ p, t: "has changed. " + cap(they(p)) + " is " + ADJ[p.temper] + " now", k: "heart", near: true }); });
  ((c.peers || {}).sq || []).forEach((s) => { if (s.sensei.alive) { s.sensei.age += 1; if (roll(s.sensei.age > 60 ? 6 : warOf(c) ? 3 : 0.8)) { s.sensei.alive = false; s.who.map((n) => peer(c, n)).filter((p) => living(p) && !p.id).forEach((p) => shake(c, p, "sensei", "lost " + their(p) + " old sensei, " + s.sensei.name)); } } });
  /* one line a year, about somebody you care about, or about something big */
  const now = told.filter((x) => (x.near && BIGK.concat("wound", "fail", "feat", "child").includes(x.k)) || (["death", "rogue"].includes(x.k) && c.age < 40)).sort((a, b) => (b.near ? 10 : 0) + BIGK.length - BIGK.indexOf(b.k) - ((a.near ? 10 : 0) + BIGK.length - BIGK.indexOf(a.k)))[0];
  if (now && c.rank >= 1 && c.age >= 11) { P(L, now.p.name + " " + now.t + ".", now.k === "death" || now.k === "rogue" ? "b" : "n"); if (now.near && ["death", "rogue"].includes(now.k)) chron(c, { cat: "people", line: c.name, txt: now.p.name + " " + now.t + "." }); c.peers.last = { y: c.year, n: now.p.name, k: now.k }; }
});
/* the children of the people you grew up with are the year of your heir */
onHeir("the others of your year", (old, nc) => { nc.peers = null; delete nc.peers; });
/* an evening with whoever has time. Somebody tells you what is on their mind, and what you say about it can matter years later */
export function meetPeers(c, L) {
  c.metYear = c.year; const l = everyPeer(c).filter((p) => living(p) && !p.pupil && p.st !== "rogue" && !(p.rv && p.rv.k === "nemesis")).sort((a, b) => (b.rel || 0) + Math.random() * 30 - (a.rel || 0) - Math.random() * 30).slice(0, 3); if (!l.length) { P(L, "Nobody of your year is left to meet.", "n"); return; }
  l.forEach((p) => { p.rel = cl((p.rel || 40) + rr(4, 9)); }); const p = l.find((q) => sinceOf(q) && c.year - q.shaken.y <= 2) || l[0], x = (p.log || []).slice(-1)[0], names = l.map(F);
  const said = sinceOf(p) && c.year - p.shaken.y <= 2 ? F(p) + " " + p.shaken.t + " and talked about it for the first time" : x && x.k !== "rival" && c.year - x.y <= 3 ? F(p) + " told you how " + they(p) + " " + x.t.replace(/\. .*$/, "") : F(p) + " told you that " + they(p) + " still wants " + wants(p);
  if (p.turn === "bitter" && roll(30)) { p.turn = "close"; p.shaken = null; } P(L, "You spent the evening with " + (names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0]) + ". " + said + ".", "g");
}
