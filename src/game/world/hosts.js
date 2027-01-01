/* Where the nine tailed beasts are, who carries them, and what becomes of a beast when that person dies. There is one rule for everybody: for you, for the people around you, and for the hosts of other villages.
     c.world.hosts[id]   { name, g, village, born, since, alive, loose, named, canon, you, byYou, everTaken, taken, gone, line: [{ n, v, from, to, how }] }   line: whoever carried it in this world and is dead
     c.world.roam[id]    { y: free since, at: the country it was last seen in, seen: the year, anger: 0 to 100, from: who carried it last, hits: towns it has destroyed }
     c.world.gone[id]    { y, back, from }   it went with its host, and takes shape again in the year back. None of them can be killed for good
     fateOdds(c, o)            what will happen, in a hundred: { sealed, free, taken, gone }   o: { place: "home" | "away" | "war", v: whose village, or null, near: somebody who knows seals is there }
     hostDied(c, L, id, o)     somebody has died who carried it. o also: name, g, age, wish: { k: "free" } or { k: "p", p: a person }. What comes back says what became of it: { id, out, to, v, at, y, place, from }
     sealInto, setFree, intoStatue   what can be done with one
     hostsTick(c, L)           one year: hosts grow old, free beasts move, do damage or calm down, and villages go after the angry ones
     beastWhere(c, b)          where it is now, for every page that shows it. lineOf(c, id): everybody who has carried it
     c.fate9, c.call9          what concerns your own village in this year, for systems/jinchuriki.js: a host of yours has died, a free one has come to your country
   What you see of it, and what you can decide, is systems/jinchuriki.js. Going after one is systems/beastHunt.js */
import { BEASTS, VILLAGES, tailed } from "../data/villages.js";
import { isWoman } from "../data/looks.js";
import { cl, pick, randName, roll, rr } from "../core/helpers.js";
import { AH, BORN_YEAR, DEATH_YEAR, isGone } from "./calendar.js";
import { akaIsThere } from "./figures.js";
import { ask, provide } from "../systems/registry.js";
import { alive, fighting } from "./friction.js";
import { beastLabel, hostRows, vName2, yoursBeast } from "./incidents.js";
import { knowOf } from "./institutions.js";
import { AGELESS, cap, lifespanOf, villageExists } from "./kagelines.js";
import { NAMED, newsItem } from "../data/shinobi.js";
import { landAt, landOf } from "./lands.js";

const beast = (id) => BEASTS.find((b) => b.id === +id) || BEASTS[8];
/* what each of them is like when nobody holds it. wild: how easily it gets angry. at: where it likes to be. deed: what it does when it is, calm: what it does when it is not */
export const TEMPER = {
  1: { wild: 24, at: ["suna", "iwa"], deed: "has buried a border town in sand", calm: ["was lying in the sun next to a well for a week, and nobody dared to fetch water", "dug a hole into the sand in one night, and there is a lake in it now"], is: "It attacks whoever comes near it, and it never sleeps." },
  2: { wild: -6, at: ["kumo", "yu", "yuki"], deed: "has burned down two villages and a temple", calm: ["sat on the roof of an empty temple for three nights", "kept two lost children warm for a night, and left before their parents came"], is: "It is polite to people who are polite to it." },
  3: { wild: -10, at: ["kiri", "uzu", "taki"], deed: "has flooded a fishing town", calm: ["swam through a harbor at night, and lifted two boats out of its way very carefully", "let a boy sit on its shell for a whole morning"], is: "It wants to be left alone, and stays in the water." },
  4: { wild: 8, at: ["iwa", "kumo"], deed: "has torn a mine open, and lava ran through the town below it", calm: ["sat on the edge of a crater for a whole evening and sang", "carried a rock off the road that thirty people had not been able to move"], is: "It is proud, and does not forgive anybody who laughs at it." },
  5: { wild: -14, at: ["iwa", "kusa", "yuki"], deed: "has run straight through a border town", calm: ["ran next to a caravan for half a day, and then turned off into the hills", "waited next to a bridge until everybody had crossed it, and then went through the river"], is: "It keeps away from people, and only fights if somebody follows it." },
  6: { wild: -8, at: ["kiri", "ame", "oto"], deed: "has dissolved the walls of a town", calm: ["blew bubbles over a village for an hour, and the children ran after them", "left a field of bubbles behind that did not burst for three days"], is: "It is friendly, and does not always notice what it destroys." },
  7: { wild: -14, at: ["taki", "konoha", "kusa"], deed: "has torn the roofs off a whole town", calm: ["flew over a wedding. There is still golden dust on the tables", "asked a farmer for the way, and thanked him"], is: "It is cheerful, and talks to everybody who can hear it." },
  8: { wild: 0, at: ["kumo", "uzu", "kiri"], deed: "has sunk a harbor and every ship in it", calm: ["pushed a ship that had lost its sail back into the harbor", "lay next to a lighthouse for a week, and listened to somebody who was learning to play the flute"], is: "It is careful, and waits to see what people want from it." },
  9: { wild: 26, at: ["konoha", "yu", "kusa"], deed: "has destroyed a town and the forest around it", calm: ["slept in a valley for a month, and the hunters went around it", "looked at a town for a long time, and lay down again"], is: "It hates people, and it can feel it when somebody hates it back." },
};
const SPOT = { konoha: "in the forests", suna: "in the desert", kiri: "off the coast", kumo: "in the mountains", iwa: "between the rocks", ame: "in the marshes", taki: "above the waterfalls", kusa: "in the high grass", oto: "near the rice fields", uzu: "near the ruins", yuki: "in the snow", yu: "near the hot springs" };
export const spotOf = (vid) => (SPOT[vid] ? SPOT[vid] + " of the " + landOf(vid) : VILLAGES.some((v) => v.id === vid) ? "near the border of the " + landOf(vid) : "in the border country");
export const angerWord = (n) => (n >= 75 ? "Raging" : n >= 50 ? "Angry" : n >= 28 ? "Restless" : n >= 12 ? "Wary" : "Calm");
const steady = (W, v, n) => { if (W.stability) W.stability[v] = cl((W.stability[v] === undefined ? 50 : W.stability[v]) + n); };
const H = (c) => (c.world = c.world || {}).hosts || (c.world.hosts = {}), R = (c) => c.world.roam || (c.world.roam = {}), G = (c) => c.world.gone || (c.world.gone = {});
export const roamOf = (c, id) => ((c.world || {}).roam || {})[id] || null;
/* the same, for somebody who changes something about it. In a life from before this update nobody had written down where a free one is */
export const freeOne = (c, id) => roamOf(c, id) || ((c.world || {}).loose || []).some((x) => +x === +id) && !yoursBeast(c, id) ? (R(c)[id] = R(c)[id] || fresh(c, id)) : null;
const fresh = (c, id) => ({ y: c.year, at: pick(TEMPER[id].at), seen: c.year, anger: Math.round(cl(base(c, id) + rr(-6, 6))), from: null, hits: 0 });

/* ---- what happens when a host dies ---- */
/* At home there is time: the seal is opened by people who know how, and closed again in somebody else. A village without much knowledge of seals sometimes fails.
   Away from home nobody is there who could do it. Most of the time the beast breaks free. Sometimes the squad brings it home in time, sometimes the enemy takes it, and sometimes it goes with the one who carried it, and is somewhere else a few years later */
export function fateOdds(c, o) {
  const k = o.v && villageExists(c, o.v) ? knowOf(c, o.v).sealing : 0, all = (l) => ({ ...l, free: Math.max(0, 100 - l.sealed - l.taken - l.gone) });
  if (o.place === "home") return o.v ? all({ sealed: Math.min(95, 82 + 3 * k + (o.near ? 3 : 0)), taken: 0, gone: 0 }) : all({ sealed: o.near ? 40 : 8, taken: 2, gone: 6 });
  return o.place === "war" ? all({ sealed: o.v ? 12 + 3 * k : 2, taken: 18, gone: 10 }) : all({ sealed: o.v ? 8 + 3 * k : 2, taken: 6, gone: 12 });
}
const base = (c, id) => 34 + TEMPER[id].wild, HOW = { friend: -40, home: 0, away: 26, war: 30, broke: 24, jar: 40, statue: -12, back: 0, lost: 18, left: -8 };
/* whoever carried it is written down, and so is when it ended */
function closeLine(c, id, o) { const h = H(c)[id] || {}, n = o.name || h.name; if (!n) return; const row = hostRows(c, id).find((r) => r.n === n), l = (h.line || []).concat([{ n, v: o.v === undefined ? h.village || null : o.v, from: h.since || (row && row.from) || null, to: c.year, how: o.how || null, ...(o.you ? { you: 1 } : {}) }]); h.line = l.slice(-12); H(c)[id] = h; }
const off = (c, id) => { c.world.loose = (c.world.loose || []).filter((x) => +x !== +id); c.world.akTaken = (c.world.akTaken || []).filter((x) => +x !== +id); delete R(c)[id]; delete G(c)[id]; };
/* everTaken: from now on this world goes its own way, and the histories do not decide anymore who carries it. soft: it only happened in between, and they still do */
export function sealInto(c, id, who, v, o) { off(c, id); const line = (H(c)[id] || {}).line; H(c)[id] = { name: who.name, g: who.g || who.gender || (isWoman(who.name) ? "f" : "m"), born: c.year - (who.age || 0), village: v, since: c.year, alive: true, loose: false, everTaken: true, ...(line ? { line } : {}), ...(o || {}) }; }
/* how: a key of HOW. at: where it happened */
export function setFree(c, id, o) {
  const x = o || {}; off(c, id); const line = (H(c)[id] || {}).line, at = x.at && SPOT[x.at] ? x.at : pick(TEMPER[id].at); H(c)[id] = { name: null, alive: false, loose: true, village: x.v || beast(id).v, everTaken: !x.soft, ...(line ? { line } : {}) }; c.world.loose = [...new Set((c.world.loose || []).concat([+id]))];
  R(c)[id] = { y: c.year, at, seen: c.year, anger: Math.round(cl(base(c, id) + (HOW[x.how] || 0) + (x.anger || 0) + rr(-6, 6), 2, 100)), from: x.from || null, hits: 0, how: x.how || null }; return R(c)[id];
}
/* the Akatsuki has it */
export function intoStatue(c, id, how) { const h = H(c)[id] || {}; if (h.name && h.alive !== false) closeLine(c, id, { how: how || "was taken by the Akatsuki" }); off(c, id); const line = (H(c)[id] || {}).line; H(c)[id] = { name: null, alive: false, taken: true, village: h.village || beast(id).v, everTaken: true, ...(line ? { line } : {}) }; c.world.akTaken = (c.world.akTaken || []).concat([+id]); }
provide("intoStatue", intoStatue); provide("setFree", setFree);
const sleep = (c, id, o) => { off(c, id); const line = (H(c)[id] || {}).line; H(c)[id] = { name: null, alive: false, gone: true, village: o.v || beast(id).v, ...(o.until ? { canon: true } : {}), everTaken: !o.until && !o.later, ...(line ? { line } : {}) }; G(c)[id] = { y: c.year, back: o.until || c.year + rr(2, 6), from: o.name || null }; };
/* whom a village chooses: mostly a child, because a seal that grows up with somebody holds best */
export const chosen = () => { const g = roll(50) ? "f" : "m", kid = roll(68); return { name: randName(g), g, age: kid ? rr(0, 8) : rr(15, 26) }; };
export const howOld = (n) => (n < 1 ? "a newborn child" : n < 2 ? "a one-year-old child" : n < 13 ? "a child of " + ["", "", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] : "a shinobi of " + n);
export function hostDied(c, L, id, o) {
  const x = o || {}, v = x.v && villageExists(c, x.v) ? x.v : null, at = x.at || (x.place === "home" && v) || pick(TEMPER[id].at), odds = fateOdds(c, { ...x, v }), r = Math.random() * 100, w = x.wish || {}; closeLine(c, id, x);
  const res = { id: +id, y: c.year, place: x.place, v, at, from: x.name || null, you: x.you ? 1 : 0 };
  let out1 = r < odds.sealed ? "sealed" : r < odds.sealed + odds.taken ? "taken" : r < odds.sealed + odds.taken + odds.gone ? "gone" : "free"; if (w.k === "free") out1 = "free"; if (x.force) out1 = x.force;
  if (out1 === "taken") { const foe = alive(c).filter((q) => q.id !== v && (x.by ? q.id === x.by : !v || fighting(c, v, q.id))).map((q) => q.id)[0] || (pick(alive(c).filter((q) => q.id !== v)) || {}).id; if (!foe) out1 = "free"; else { const t = chosen(); sealInto(c, id, t, foe, x.later ? { everTaken: false } : {}); return { ...res, out: "taken", to: t, v: foe }; } }
  if (out1 === "sealed") { const p = w.k === "p" && w.p, t = p ? { name: p.name, g: p.gender || p.g, age: p.age || 20 } : chosen(); sealInto(c, id, t, v, p ? { byYou: true } : x.later ? { everTaken: false } : {}); return { ...res, out: "sealed", to: t, p: p || null }; }
  if (out1 === "gone") { sleep(c, id, { ...x, v }); return { ...res, out: "gone", back: G(c)[id].back }; }
  setFree(c, id, { how: w.k === "free" ? "friend" : x.place, at, v, from: x.name, anger: x.anger, soft: !!x.later }); return { ...res, out: "free" };
}
/* what the papers write about it. who: "X, who carried the One-Tail for Y," */
export function fateNews(r, who) { const b = beast(r.id), T = "The " + tailed(b.tails).replace(/^the /, ""); return r.out === "sealed" ? who + " The beast has been sealed into " + r.to.name + ", " + howOld(r.to.age) + "." : r.out === "taken" ? who + " " + cap(vName2(r.v)) + " has taken the beast, and sealed it into " + r.to.name + "." : r.out === "gone" ? who + " " + T + " is gone as well. It will take shape again somewhere, in a few years. It always has." : who + " " + T + " has broken free" + (r.place === "home" ? " and left the village." : "."); }

/* ---- one year ---- */
const bornOf = (c, id, h) => { if (h.born !== undefined) return h.born; const row = hostRows(c, id).find((r) => r.n === h.name); h.born = h.named && BORN_YEAR[h.named] !== undefined ? BORN_YEAR[h.named] : row ? row.from - (row.from === 983 && +id === 9 ? 0 : 12 + (h.name.length % 9)) : c.year - rr(17, 42); if (h.since === undefined && row) h.since = row.from; return h.born; };
/* how old whoever carries it is, or null if nobody does. Somebody from the histories is as old as they say */
export const hostAge = (c, id) => { const h = H(c)[id]; if (!h || !h.name || h.alive === false) return null; const a = c.year - bornOf(c, id, h); return a >= 0 && a < 120 ? a : null; };
/* somebody has taken it out of the one who carried it, and that one is dead. What becomes of the beast is for whoever has done it */
export function tookFrom(c, id, how) { const h = H(c)[id] || {}; if (h.name) closeLine(c, id, { how }); off(c, id); }
const near = (c, id) => { const h = H(c)[id] || {}; return !!(h.you || h.byYou || yoursBeast(c, id)); };
/* somebody from the histories, who can be in them more than once: as a child and as a grown person */
const died = (c, id) => { const ids = Object.keys(NAMED).filter((k) => NAMED[k].name === NAMED[id].name), b = BORN_YEAR[id]; return ids.some((k) => (c.dead || []).includes(k)) || (ids.every((k) => DEATH_YEAR[k] !== undefined) ? ids.every((k) => isGone(c, k)) : ids.length === 1 && isGone(c, id)) || (b !== undefined && !AGELESS.includes(id) && DEATH_YEAR[id] === undefined && c.year - b > lifespanOf(id) + 6); };
function grow(c, L) {
  for (const b of BEASTS) { const h = H(c)[b.id]; if (!h || !h.alive || !h.name || near(c, b.id)) continue; const age = c.year - bornOf(c, b.id, h), v = h.village; if (!villageExists(c, v)) continue;
    /* somebody else is written down for a later year: whatever happens until then, they will carry it */ const later = h.canon || !h.everTaken ? hostRows(c, b.id).find((r) => r.from > c.year) : null;
    /* somebody from the story dies when the histories say so, and nobody asks how */ const dead = h.named ? died(c, h.named) : !(h.canon && later) && age > 56 && roll(Math.min(36, (age - 55) * 1.7)), foe = alive(c).find((q) => fighting(c, v, q.id)), lost = (!later || later.from - c.year > 8) && !h.named && !h.canon && !dead && age >= 15 && age <= 60 && c.year - (h.since || 0) >= 4 && roll(foe ? 3.4 : 0.9); if (!dead && !lost) continue;
    /* whoever leads the village says who comes next */ if (dead && !later && v === c.village && ask("kageChooses", c, b.id, h, age > 0 && age < 110 ? age : 0)) { closeLine(c, b.id, { how: "died" + (age > 0 && age < 110 ? " at " + age : "") }); H(c)[b.id] = { name: null, alive: false, wait: c.year, village: v, everTaken: true, line: H(c)[b.id].line }; newsItem(c, h.name + ", who carried the " + tailed(b.tails) + " for " + vName2(v) + ", has died.", "THE BEASTS", true); return; }
    const place = dead ? "home" : foe ? "war" : "away", r = hostDied(c, L, b.id, { name: h.name, g: h.g, age, v, place, at: lost ? pick(TEMPER[b.id].at) : v, by: foe && foe.id, ...(later ? (h.canon ? { force: "gone", until: later.from } : { later: 1 }) : {}), how: dead ? "died" + (age > 0 && age < 110 ? " at " + age : "") : foe ? "was killed in the war against " + foe.name : "was killed on a mission" }); if (r.out === "free") steady(c.world, v, -rr(8, 18));
    newsItem(c, fateNews(r, h.name + ", who carried the " + tailed(b.tails) + " for " + vName2(v) + ", " + (dead ? "has died" + (age > 0 && age < 110 ? " at " + age : "") : foe ? "was killed in the war against " + foe.name : "was killed on a mission") + "."), "THE BEASTS", true); c.fate9 = (c.fate9 || []).concat([{ ...r, who: h.name, home: v === c.village ? 1 : 0 }]).slice(-4); return; }
}
function back(c) { Object.entries(G(c)).forEach(([id, g]) => { if (c.year < g.back || yoursBeast(c, id)) { if (yoursBeast(c, id)) delete G(c)[id]; return; } const r = setFree(c, +id, { how: "back", soft: (H(c)[id] || {}).everTaken === false }), b = beast(id); newsItem(c, "The " + tailed(b.tails) + " has taken shape again. Somebody has seen it " + spotOf(r.at) + ".", "THE BEASTS", true); }); }
/* the histories say that one of them lived in freedom for a while, and was caught after that (the last field of CANON_HOSTS) */
function caught(c) { for (const b of BEASTS) { const r = R(c)[b.id]; if (!r || !r.until || c.year < r.until) continue; delete r.until; if (c.hunt9 && c.hunt9.id === b.id) continue; if (akaIsThere(c) && !c.akatsuki) { intoStatue(c, b.id); newsItem(c, "Nobody has seen the " + tailed(b.tails) + " for months. Whoever went to look for it found a dry lake and two sets of footprints.", "THE BEASTS", true); } } }
/* when the Akatsuki is gone, nobody holds the ones that it has caught */
function unbound(c) { const l = (c.world.akTaken || []).filter((id) => !yoursBeast(c, id)); if (!l.length || akaIsThere(c) || c.akatsuki) return; l.forEach((id) => setFree(c, id, { how: "statue" })); c.world.peace9 = c.year; newsItem(c, (l.length === 1 ? "The tailed beast" : "The " + ["", "", "two", "three", "four", "five", "six", "seven", "eight", "nine"][l.length] + " tailed beasts") + " that the Akatsuki had caught " + (l.length === 1 ? "is" : "are") + " free. The villages have agreed to leave alone every one that leaves people alone.", "THE BEASTS", true); }
function roam(c) {
  const W = c.world; W.loose = (W.loose || []).filter((x) => !yoursBeast(c, x)); let said = 0;
  for (const id of W.loose.slice().sort(() => Math.random() - 0.5)) { const b = beast(id), T = TEMPER[id], r = freeOne(c, id), cap9 = cap(beastLabel(c, b));
    /* somebody is on its trail: it stays where it is, for as long as they keep looking */ if (c.hunt9 && c.hunt9.id === id) continue; /* nobody can be angry forever, and some are never quite calm, unless they have promised it */ const peace = r.peace && c.year < r.peace; r.anger = Math.round(cl(r.anger - rr(3, 9), peace ? 0 : Math.max(0, T.wild), 100)); if (roll(34)) r.at = pick(T.at.concat(VILLAGES.map((v) => v.id).filter((v) => SPOT[v] && villageExists(c, v)).slice(0, 3)));
    if (said >= 1) continue;
    const want = (r.anger >= 45 && !peace) || (r.hit && c.year - r.hit <= 3); const sent = r.sent && villageExists(c, r.sent.v) ? r.sent.v : null; delete r.sent; if (sent || (want && roll(30))) { const v = alive(c).filter((q) => q.id === sent || !Object.values(W.hosts).some((h) => h.alive && h.village === q.id)).map((q) => [q, knowOf(c, q.id).sealing + Math.random() * 1.5]).sort((p, q) => (q[0].id === sent) - (p[0].id === sent) || q[1] - p[1])[0]; if (v) { said += 1; if (roll(sent === v[0].id ? 66 : 52)) { const t = chosen(); sealInto(c, id, t, v[0].id, (W.hosts[id] || {}).everTaken === false ? { everTaken: false } : {}); newsItem(c, v[0].name + " has caught the " + tailed(b.tails) + " and sealed it into " + t.name + ", " + howOld(t.age) + ".", "THE BEASTS", true); } else { r.anger = Math.round(cl(r.anger + rr(8, 18))); r.seen = c.year; newsItem(c, v[0].name + " sent its best sealers after the " + tailed(b.tails) + ". It broke the seal, and is angrier than before.", "THE BEASTS", true); } continue; } }
    if (!peace && roll(r.anger * 0.42)) { const v = VILLAGES.find((q) => q.id === r.at && villageExists(c, q.id)) || pick(alive(c)); if (!v) continue; said += 1; r.at = v.id; r.hits = (r.hits || 0) + 1; r.hit = r.seen = c.year; if (v.id === c.village) c.call9 = { id, why: "hit", y: c.year }; steady(W, v.id, -rr(5, 14)); const l = landAt(c, v.id); if (l) l.prosper = cl(l.prosper - 4); newsItem(c, cap9 + " " + T.deed + " in the " + v.land + ". " + v.name + " is looking for people who can seal it.", "THE BEASTS", true); continue; }
    if (c.year - (W.seen9 || 0) >= 4 && roll(18)) { said += 1; r.seen = W.seen9 = c.year; const l = T.calm.filter((t) => t !== r.did), t = pick(l); r.did = t; newsItem(c, cap(spotOf(r.at)) + ", " + beastLabel(c, b) + " " + t + ".", "THE BEASTS"); } }
}
export function hostsTick(c, L) { const W = c.world; if (c.year < 900 || !W || !W.hosts) return; unbound(c); back(c); caught(c); grow(c, L); roam(c); }

/* ---- for the pages ---- */
/* the Akatsuki goes after one that is free, or whose host has grown up. Nobody takes what somebody close to you carries behind your back */
provide("mayTake", (c, id) => { const w = beastWhere(c, beast(id)), a = hostAge(c, id); return w.k === "free" || (w.k === "host" && a !== null && a >= 16); });
/* k: yours, near (somebody you know), host, free, gone, wait (you have to decide), statue, jar, bound, unknown */
export function beastWhere(c, b) {
  const id = b.id, W = c.world || {}, h = (W.hosts || {})[id], r = (W.roam || {})[id]; if (c.beast && c.beast.id === id && !c.beast.ended) return { k: "yours", t: "Sealed inside you" };
  if (c.sealing && c.sealing.id === id) return { k: "bound", t: "Bound, and waiting for the ritual" }; if ((c.jars || []).some((j) => j.id === id)) return { k: "jar", t: "In your iron kettle" };
  if ((W.akTaken || []).includes(id)) return { k: "statue", t: "In the Akatsuki's statue" }; if (h && h.byYou && h.name && h.alive !== false) return { k: "near", t: "Inside " + h.name, host: h.name, vid: h.village };
  if (h && h.alive !== false && h.name && !h.loose) return { k: "host", t: (h.village ? vName2(h.village) : "No village") + ", inside " + h.name, host: h.name, vid: h.village || b.v };
  if (h && h.wait) return { k: "wait", t: "Held by the sealers until you have decided", vid: h.village }; if ((W.gone || {})[id]) return { k: "gone", t: "Gone since " + AH(W.gone[id].y) + ". It will take shape again" }; if (h && h.loose) return { k: "free", t: r ? "Free, last seen " + spotOf(r.at) + (r.seen !== c.year ? " in " + AH(r.seen) : "") : "Free", at: r ? r.at : b.v, r: r || null }; return { k: "unknown", t: "Nobody knows where it is", vid: b.v };
}
export function lineOf(c, id) { const h = ((c.world || {}).hosts || {})[id] || {}, l = h.line || [], rows = hostRows(c, id).filter((r) => r.from <= c.year && (!l.length || (r.to || 9999) <= (l[0].from || 9999) || r.n !== l[0].n)), old = rows.filter((r) => !l.some((q) => q.n === r.n) && r.n !== h.name && (!l.length || r.from < (l[0].from || 9999))).map((r) => ({ n: r.n, v: beast(id).v, from: r.from, to: Math.min(r.to || c.year, c.year) })); return old.concat(l); }
provide("beastWhere", beastWhere); provide("beastLine", lineOf);
