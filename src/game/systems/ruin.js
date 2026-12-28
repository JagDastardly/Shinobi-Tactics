/* The end of a clan, theirs or yours. It is never quick, and it never happens by accident.
     Ending another clan: three wars won against it, over as many lives as that takes, until it is weak. Then a year of cutting it off,
     a last fight at its gate, and a decision about the people who are left. Some of them may come back a generation later and rebuild.
     Losing yours: three wars lost within thirty years, by a clan that has become weak. Then there are four ways out, and one of them
     always works. If you choose to fight, they have to beat you three years running before the clan falls.
   What history does to a clan (the Uchiha, the Kaguya) is in clans/realm.js. The night itself is in systems/clanfall.js.
     c.realm.ruin  { won: { clan: [years] }, lost: [{ y, f }], gone: { clan: { y, by, clan, how, back } }, hunt: { n, y, step }, siege: { f, y, lost, plan }, under: [clans that serve yours] }
   Numbers: node tools/ruin.mjs */
import { P, bornName, cl, money, power, roll, rr } from "../core/helpers.js";
import { breakClan, clanGone, eraOf, killClanFolk, newsItem } from "../data/shinobi.js";
import { chron, setClanRel } from "../world/chronicle.js";
import { addTitle } from "../world/kagelines.js";
import { headOf } from "../world/village.js";
import { allyOf, clanAt, course, damage, like, mineOf, near, others, push, realm, speaks } from "../clans/realm.js";
import { note } from "../core/facts.js";
import { found, household } from "./clanfall.js";
import { queueScene, scenes } from "./scenes.js";
import { ask, onYear, provide } from "./registry.js";
import { firstName } from "../core/text.js";

export const WINS = 3, WEAK = 30, LOST = 3, YEARS = 30, SIEGE = 3, COST = 200000;
export const ruin = (c) => { const r = realm(c); r.ruin = r.ruin || { won: {}, lost: [], gone: {}, hunt: null, siege: null, under: [] }; return r.ruin; };
const F = (n) => firstName(n || ""), office = (c) => (eraOf(c).hideVillages ? "the lord" : "the Kage's office");
const no = (n) => ["no", "one", "two", "three", "four", "five"][n] || n;

/* ============================ ENDING ANOTHER CLAN ============================ */
export const wonOver = (c, n) => (ruin(c).won[n] || []).length;
export const lostTo = (c) => ruin(c).lost.filter((x) => c.year - x.y <= YEARS).length;
/* why it cannot be done, or null */
export function huntBlock(c, n) {
  const r = ruin(c), w = wonOver(c, n); if (!mineOf(c)) return "You have no clan"; if (!speaks(c)) return "Only the head or a War Captain can decide this"; if (clanGone(c, n)) return "There is nobody left"; if (r.hunt) return "One at a time"; if (r.siege) return "Your own clan is under attack"; if (c.clanWar) return "End the war first";
  if (w < WINS) return "It takes " + no(WINS) + " wars won against them. You have " + (w ? no(w) : "none"); if (clanAt(c, n).p >= WEAK) return "They are still too strong. A clan has to be waning first"; if (c.ryo < COST) return "It costs " + money(COST); return null;
}
export function startHunt(c, L, n) {
  if (huntBlock(c, n)) return false; const r = ruin(c); c.ryo -= COST; r.hunt = { n, y: c.year, step: 1 }; const home = near(c, n) && !eraOf(c).hideVillages; if (home) { c.standing = cl(c.standing - 15); } others(c).forEach((q) => { if (q !== n) like(c, q, -8); }); setClanRel(c, c.clan, n, "feud", "the " + c.clan + " have set out to destroy them");
  P(L, "You have begun to destroy the " + n + ". You bought up their debts, and told every trader in the country that whoever sells to them does not sell to you. It cost " + money(COST) + "." + (home ? " The village has noticed, and your standing is lower for it." : ""), "b"); chron(c, { cat: "war", big: true, line: c.name, txt: c.name + " sets out to destroy the " + n + "." }); return true;
}
export const huntFightBlock = (c) => { const h = ruin(c).hunt; return !h ? "Nobody" : h.step < 2 ? "Next year. They have to run out of food first" : c.health < 25 ? "You can hardly stand" : null; };
/* the last fight. They have nowhere else to go, so they fight better than their numbers */
export const huntLevel = (c) => Math.round(cl(56 + clanAt(c, ruin(c).hunt.n).p * 0.5, 50, 88));
export const HUNT = (c) => { const n = ruin(c).hunt.n; return ["jonin", { type: "clanwar", foe: n, lvl: huntLevel(c), kind: "end" }, allyOf(c) ? 1 : 0, "The " + n + " have nowhere left to go. Everybody who can hold a weapon is standing in the yard.", { name: headOf(c, n), title: "Last head of the " + n }]; };
export function stopHunt(c, L) { const h = ruin(c).hunt; if (!h) return false; ruin(c).hunt = null; push(c, h.n, 6); like(c, h.n, 12); c.standing = cl(c.standing + 4); P(L, "You called it off. Traders sell to the " + h.n + " again. The money is gone, and nobody has thanked you.", "g"); return true; }
function huntDone(c, L, b) {
  const h = ruin(c).hunt; if (!h) return; if (b.win) { c.wins += 1; h.step = 3; queueScene(c, "ruin:rest", { n: h.n }); P(L, "You beat " + headOf(c, h.n) + " in the yard of the " + h.n + ", and the others put down their weapons. Now you have to decide what happens to them.", "e"); return; }
  ruin(c).hunt = null; ruin(c).won[h.n] = (ruin(c).won[h.n] || []).slice(1); push(c, h.n, 14); push(c, c.clan, -5); c.health = cl(c.health - rr(12, 24), 3); const d = (c.clanMembers || {})[c.clan] ? killClanFolk(c, c.clan, 2) : []; c.truce = { ...(c.truce || {}), [h.n]: c.year + 10 };
  P(L, "The " + h.n + " fought like people who have nowhere to go, and beat you back out of the gate." + (d.length ? " " + d.join(" and ") + " did not come home." : "") + " Other clans have begun to sell to them again. You would have to win another war against them before you could try this a second time.", "b");
}
const HOW = { all: 10, children: 14, go: 38 };
function ended(c, L, n, how) {
  const r = ruin(c), k = clanAt(c, n); r.hunt = null; r.gone[n] = { y: c.year, by: c.name, clan: c.clan, how, back: roll(HOW[how]) ? c.year + rr(14, 32) : null }; breakClan(c, n, "The " + n + " clan does not exist anymore. The " + c.clan + " took their last compound this year, with " + c.name + " leading them."); if (k) { k.p = 3; k.off = 0; } addTitle(c, "Ended the " + n); note(c, "ended", { who: n, how });
  chron(c, { cat: "war", big: true, line: c.name, txt: c.name + " destroys the " + n + ". " + { all: "Nobody who was in the compound was left alive.", children: "The children were taken into the " + c.clan + ".", go: "The people who were left were allowed to go." }[how] }); ask("clanFate", c, L, n, how);
}
/* the letter waits for a year with room for it */
function letter(c, g) { if (!g.letter || c.age < 14 || !mineOf(c)) return; if (queueScene(c, "ruin:back", g.letter)) g.letter = null; }
/* somebody lived. They come back as a very small clan, and grow again over many years */
function comeBack(c, L, n) {
  const g = ruin(c).gone[n], k = clanAt(c, n); g.back = null; const R0 = realm(c); if ((c.extinct || []).includes(n) || !(c.broken || []).includes(n)) return; c.broken = c.broken.filter((x) => x !== n); g.again = c.year; if (!R0.saved.includes(n)) R0.saved = R0.saved.concat([n]); if (k) { k.p = 13; k.off = 13 - course(c, n)[1]; k.walls = 100; k.op = g.clan === c.clan ? -85 : 0; } ruin(c).won[n] = []; if (c.hunted) delete c.hunted[n];
  const w = c.year - g.y, x = roll(50) ? "f" : "m", who = bornName(x, n), a = rr(3, 9), he = x === "f" ? "She" : "He"; (c.clanHeads = c.clanHeads || {})[n] = who; if (g.clan === c.clan) setClanRel(c, c.clan, n, "feud", "the " + g.clan + " destroyed them in " + g.y);
  const t = who + " has opened a house and put the name of the " + n + " over the door. " + he + " was " + a + " when the " + n + " were destroyed, " + w + " years ago, and " + (g.how === "children" ? "grew up in the house of the people who did it." : g.how === "go" ? "was one of the people who were allowed to leave." : "had been counted among the dead."); newsItem(c, t, "THE VILLAGES", true); chron(c, { cat: "villages", big: true, line: g.clan === c.clan ? c.name : null, txt: t });
  if (g.clan === c.clan) g.letter = { n, who, g: x, y: g.y, by: g.by }; letter(c, g);
}

/* ============================ LOSING YOURS ============================ */
provide("clanWonWar", (c, n) => { const r = ruin(c); r.won[n] = (r.won[n] || []).filter((y) => c.year - y <= 80).concat([c.year]); });
provide("clanLostWar", (c, L, f) => {
  if (!mineOf(c)) return; const r = ruin(c); r.lost = r.lost.filter((x) => c.year - x.y <= YEARS).concat([{ y: c.year, f }]); const n = r.lost.length, p = (clanAt(c, c.clan) || { p: 50 }).p;
  if (n === 2) P(L, "It is the second war that the " + c.clan + " have lost in " + Math.max(1, c.year - r.lost[0].y) + " years. If they lose a third while they are this weak, somebody will come to finish them. " + (p >= 35 ? "For now the clan is still too strong for that." : "The clan is weak enough for it now."), "b");
  if (n >= LOST && p < 35 && !r.siege && f && !clanGone(c, f)) { r.siege = { f, y: c.year, lost: 0, plan: null }; if (c.clanWar) c.clanWar = null; note(c, "siege", { who: f }); queueScene(c, "ruin:last", { f }); P(L, "The " + c.clan + " have lost " + no(Math.min(5, n)) + " wars in " + YEARS + " years, and the " + f + " have decided that there will not be another one. They are coming to destroy the clan.", "b"); chron(c, { cat: "war", big: true, line: c.name, txt: "The " + f + " set out to destroy the " + c.clan + "." }); }
});
export const siegeBlock = (c) => { const s = ruin(c).siege; return !s ? "Nobody" : s.fought === c.year ? "They will be back next year" : c.health < 15 ? "You can hardly stand" : null; };
/* you are behind your own walls, and you know the ground */
export const siegeLevel = (c) => Math.round(cl(44 + (clanAt(c, ruin(c).siege.f) || { p: 50 }).p * 0.42, 40, 84));
export const SIEGE_FIGHT = (c) => { const f = ruin(c).siege.f; return ["jonin", { type: "clanwar", foe: f, lvl: siegeLevel(c), kind: "hold" }, 1, "The " + f + " are at your gate again. Your family is behind you.", { name: headOf(c, f), title: "Head of the " + f }]; };
export const yieldCost = (c) => Math.round(c.ryo * 0.4 / 1000) * 1000;
export function giveIn(c, L) {
  const r = ruin(c), s = r.siege; if (!s) return false; const n = yieldCost(c); c.ryo -= n; r.siege = null; r.lost = []; r.serves = { f: s.f, until: c.year + 12 }; c.standing = cl(c.standing - 10); like(c, s.f, 40); setClanRel(c, c.clan, s.f, "friendship", "the " + c.clan + " promised to serve them for twelve years"); c.truce = { ...(c.truce || {}), [s.f]: c.year + 12 };
  P(L, "You went to the head of the " + s.f + " and gave in. The " + c.clan + " serve them for twelve years, and pay them for it: " + money(n) + " now, and a part of what you have every year. Nobody has died, and the clan still exists.", "n"); chron(c, { cat: "war", big: true, line: c.name, txt: "The " + c.clan + " give in to the " + s.f + ", and serve them for twelve years." }); return true;
}
const held = (c, L) => { const r = ruin(c), s = r.siege, f = s.f; r.siege = null; r.lost = []; push(c, c.clan, 12); push(c, f, -9); c.truce = { ...(c.truce || {}), [f]: c.year + 15 }; c.savedClan = (c.savedClan || 0) + 1; note(c, "held", { who: f }); P(L, "You held the gate against the " + f + ", and they have given up. The " + c.clan + " are still there. Nobody has laughed at the name since then.", "e"); const t = "The " + f + " tried to destroy the " + c.clan + ", and " + c.name + " stopped them at the gate."; chron(c, { cat: "war", big: true, line: c.name, txt: t }); newsItem(c, t, "WAR", true); };
function siegeLost(c, L, why) {
  const r = ruin(c), s = r.siege; s.lost += 1; push(c, c.clan, -4); if (s.lost >= SIEGE) { fall(c, L); return; } const d = (c.clanMembers || {})[c.clan] ? killClanFolk(c, c.clan, 1) : []; damage(c, L, 1, "The " + s.f);
  P(L, why + (d.length ? " " + d[0] + " was killed." : "") + " They have beaten you " + (s.lost === 1 ? "once" : "twice") + " now. " + (SIEGE - s.lost === 1 ? "If it happens again next year, the clan falls. You can still give in: under Clan Relations." : "After the third time there is nothing left to defend. You can still give in: under Clan Relations."), "b");
}
function siegeDone(c, L, b) { const s = ruin(c).siege; if (!s) return; s.fought = c.year; if (b.win) { c.wins += 1; held(c, L); return; } c.health = cl(c.health - rr(8, 18), 3); siegeLost(c, L, "The " + s.f + " got over the wall, and it took your people until the morning to drive them out."); }
/* the clan falls. What you can do, what is in your blood and the land stay. The houses can be built again */
function fall(c, L) {
  const r = ruin(c), f = r.siege.f, N = c.clan, plan = r.siege.plan; r.siege = null; r.lost = []; r.fell = (r.fell || []).concat([{ y: c.year, by: f }]); const t = "The " + f + " have taken the compound of the " + N + ". It was the third attack in three years, and nobody was left to hold the gate."; c.clanNight = { ...(c.clanNight || {}), plan: plan || "watch", risk: undefined };
  ask("clanNight", c, L, N, { t, most: t, intro: "You were at the gate when it gave way. ", safe: { out: "Your family was in another country. ", watch: "Your family got out through the stables. " } }); c.health = cl(c.health - 25, 5); damage(c, null, 9, "The " + f); killClanFolk(c, N, 9); if (c.myClan) { let kept = 0; (c.myClan.members || []).forEach((m) => { if (m.alive && kept >= 3) m.alive = false; else if (m.alive) kept += 1; }); } newsItem(c, t, "OBITUARIES", true); breakClan(c, N, null, null, true); c.fallen = { y: c.year, by: f }; const k = clanAt(c, N); if (k) { k.p = 4; k.off = Math.min(k.off || 0, -30); } setClanRel(c, N, f, "feud", "they destroyed the compound of the " + N); note(c, "fell", { who: f });
  P(L, "The " + N + " are not a clan anymore. What you know, what is in your blood, and the land are still yours. If the family lives and you rebuild two of the houses, there can be a clan of that name again in eight years.", "n");
}
export const REBUILD = 8;
export const backIn = (c) => (c.fallen && (c.broken || []).includes(c.clan) ? { years: Math.max(0, REBUILD - (c.year - c.fallen.y)), rooms: Object.keys((c.house || {}).rooms || {}).filter((id) => c.house.rooms[id] > 0 && !(c.house.hurt || {})[id]).length, family: household(c).length } : null);

/* ============================ THE YEAR ============================ */
onYear("the end of a clan", (c, L) => {
  if (c.watching || c.alive === false || !c.realm) return; const r = ruin(c), me = mineOf(c);
  Object.keys(r.gone).forEach((n) => { if (r.gone[n].back && c.year >= r.gone[n].back) comeBack(c, L, n); else if (r.gone[n].letter) letter(c, r.gone[n]); });
  const h = r.hunt; if (h) { if (!me || clanGone(c, h.n)) r.hunt = null; else if (h.step === 1) { h.step = 2; push(c, h.n, -8); if (roll(55) && queueScene(c, "ruin:offer", { n: h.n })) { /* they ask first */ } else P(L, "The " + h.n + " have sold their horses. You can attack their compound now: under Clan Relations.", "n"); } else if (h.step === 2 && c.year - h.y >= 5) { P(L, "Nobody came for the " + h.n + " in the end. After " + (c.year - h.y) + " years traders sell to them again.", "n"); r.hunt = null; } else if (h.step === 3 && !(c.scenes || []).some((s) => s.k === "ruin:rest")) queueScene(c, "ruin:rest", { n: h.n }); }
  const s = r.siege; if (s) { if (!me || clanGone(c, s.f)) r.siege = null; else if (c.year - 1 > s.y && s.fought !== c.year - 1) { if (roll(cl(30 + power(c) * 0.35, 20, 65))) P(L, "The " + s.f + " came again. You were not there, and your people held the gate without you.", "n"); else siegeLost(c, L, "The " + s.f + " came again while you were busy elsewhere, and burned what they could reach."); } }
  if (r.serves) { if (c.year >= r.serves.until) { P(L, "The twelve years are over. The " + c.clan + " do not serve the " + r.serves.f + " anymore.", "e"); r.serves = null; } else if (c.ryo > 20000) c.ryo -= Math.round(c.ryo * 0.06); }
  r.under = (r.under || []).filter((n) => !clanGone(c, n)); if (me && r.under.length) { c.ryo += 25000 * r.under.length; }
  const b = backIn(c); if (b && !b.years && b.rooms >= 2 && b.family >= 1) { c.broken = c.broken.filter((n) => n !== c.clan); c.fallen = null; const R0 = realm(c); if (!R0.saved.includes(c.clan)) R0.saved = R0.saved.concat([c.clan]); const k = clanAt(c, c.clan); if (k) { k.p = 14; k.off = Math.min(0, 14 - (c.myClan ? 30 : course(c, c.clan)[1])); } c.savedClan = (c.savedClan || 0) + 1; const t = "There is a clan called " + c.clan + " again. " + c.name + " has rebuilt the houses, and the name is back on the village's list."; P(L, t, "e"); chron(c, { cat: "people", big: true, line: c.name, txt: t }); newsItem(c, t, "THE VILLAGES", true); }
});
provide("ruinFought", (c, L, b, kind) => (kind === "end" ? huntDone(c, L, b) : siegeDone(c, L, b)));

const kids = (c) => (c.clanMembers || {})[c.clan];
scenes({
  "ruin:offer": { who: false, ok: (c, s) => !!s.n && (ruin(c).hunt || {}).n === s.n, head: "THEY ASK FOR PEACE", t: (c, s) => "The " + s.n + " offer to serve you", d: (c, s) => headOf(c, s.n) + " came to your gate alone and without a weapon. There are thirty-one of them left, and nine are children. They would give up their seat in the village, fight under your name, and pay you every year, if you let them live.",
    a: (c, s) => [
      { t: "Accept", s: money(25000) + " every year, and they are never your enemies again.", e: (c2, L) => { const r = ruin(c2); r.hunt = null; r.under = (r.under || []).filter((n) => n !== s.n).concat([s.n]); r.won[s.n] = []; like(c2, s.n, 70); push(c2, c2.clan, 6); c2.standing = cl(c2.standing + 10); setClanRel(c2, c2.clan, s.n, "alliance", "they serve the " + c2.clan); note(c2, "spared", { who: s.n }); P(L, "You accepted. The " + s.n + " serve the " + c2.clan + " now. " + headOf(c2, s.n) + " bowed, and asked whether the children could keep their name.", "e"); chron(c2, { cat: "war", big: true, line: c2.name, txt: "The " + s.n + " give in, and serve the " + c2.clan + "." }); } },
      { t: "Send them away", s: "You go on. The last fight will be at their gate.", e: (c2, L) => { c2.infamy = cl(c2.infamy + 4); P(L, "You said no. " + headOf(c2, s.n) + " walked back the same way, and nobody stopped them. You can attack their compound now: under Clan Relations.", "b"); } },
    ] },
  "ruin:rest": { who: false, ok: (c, s) => !!s.n && (ruin(c).hunt || {}).n === s.n, head: "THE LAST OF THEM", t: (c, s) => "What happens to the " + s.n + " who are left?", d: (c, s) => "Twenty-two people are sitting on the ground in the yard of the " + s.n + ". Seven of them are children. Your own people are waiting for you to say something.",
    a: (c, s) => [
      { t: "Let them go", s: "Standing +4. They lose the name and the land. It is quite possible that they come back one day.", e: (c2, L) => { c2.standing = cl(c2.standing + 4); c2.infamy = cl(c2.infamy + 5); ended(c2, L, s.n, "go"); P(L, "You let them go, with what they could carry. The " + s.n + " do not exist anymore. A boy looked back at the gate for a long time, and you know that he will not forget it.", "n"); } },
      { t: "Take the children into your clan, and send the others away", s: "Your clan becomes larger. Infamy +12. They will ask you about it when they are older.", e: (c2, L) => { c2.infamy = cl(c2.infamy + 12); others(c2).forEach((n) => like(c2, n, -10)); push(c2, c2.clan, 5); if (kids(c2)) for (let i = 0; i < 3; i++) kids(c2).push({ name: bornName(roll(50) ? "f" : "m", c2.clan), role: "Untested", age: rr(4, 10), pw: rr(8, 14), alive: true }); ended(c2, L, s.n, "children"); P(L, "Seven children of the " + s.n + " came home with you, and are called " + c2.clan + " now. Two of them are old enough to remember what happened.", "n"); } },
      { t: "Leave nobody alive", s: "Infamy +30, standing −12. Every other clan will know what you are. It is very unlikely that anybody comes back.", e: (c2, L) => { c2.infamy = cl(c2.infamy + 30); c2.standing = cl(c2.standing - 12); c2.kills = (c2.kills || 0) + 22; c2.darkDeeds = (c2.darkDeeds || 0) + 1; others(c2).forEach((n) => like(c2, n, -28)); ended(c2, L, s.n, "all"); P(L, "You gave the order, and it was carried out. Twenty-two people, seven of them children. Three of your own fighters refused, and have left the clan.", "b"); } },
    ] },
  "ruin:back": { who: false, ok: (c, s) => !!s.who && !clanGone(c, s.n) && !!mineOf(c), head: "SOMEBODY LIVED", t: (c, s) => "The " + s.n + " are back", d: (c, s) => s.who + " has written to you. " + (s.by === c.name ? "You" : s.by) + " destroyed the " + s.n + " in " + s.y + ". There are twelve of them now, in two houses. The letter does not ask for anything. It says that they know who did it, and that they wanted you to know that they are there.",
    a: (c, s) => { const n = 150000, p = Math.round(cl(35 + (c.stats.int || 0) * 0.3 + (s.by === c.name ? 0 : 15), 20, 85)); return [
      { t: "Give them back what was taken", s: money(n) + ". " + p + "% that it ends there", can: c.ryo >= n, e: (c2, L) => { c2.ryo -= n; const ok = roll(p); like(c2, s.n, ok ? 80 : 25); push(c2, s.n, 8); if (ok) setClanRel(c2, c2.clan, s.n, "friendship", "the land was given back"); c2.standing = cl(c2.standing + 5); note(c2, "gaveback", { who: s.n }); P(L, ok ? "You gave the " + s.n + " their land back, and went there yourself to say what had been done to them. " + F(s.who) + " heard you out, and shook your hand. It is over." : "You gave the " + s.n + " their land back. " + F(s.who) + " took it, and said that land is not what they lost.", ok ? "e" : "n"); } },
      { t: "Leave them alone", s: "They will grow, slowly, and they hate you.", e: (c2, L) => { P(L, "You did not answer the letter. The " + s.n + " have bought a third house.", "n"); } },
      { t: "Finish it before there are more of them", s: "You are at war with them at once. Infamy +12.", can: !c.clanWar && speaks(c), e: (c2, L) => { c2.infamy = cl(c2.infamy + 12); c2.clanWar = { foe: s.n, score: 0, y: c2.year, walls: 45, acts: 0, dead: 0, out: false }; P(L, "You have declared war on twelve people in two houses. Some of your own clan have asked you whether that is necessary.", "b"); } },
    ]; } },
  "ruin:last": { who: false, ok: (c, s) => !!s.f && !!ruin(c).siege, head: "THE CLAN", t: (c, s) => "The " + s.f + " are coming to destroy your clan", d: (c, s) => "They have told everybody that they will come every year until the " + c.clan + " are gone. You have to stop them once, at your own gate. If they beat you three years running, the clan falls, and your family is in danger that night. You do not have to fight.",
    a: (c, s) => { const H = Math.round(cl(22 + (c.standing || 0) * 0.45 + (allyOf(c) ? 18 : 0), 15, 82)); return [
      { t: "Give in to the " + s.f, s: "It costs " + money(yieldCost(c)) + ", and a part of your money for twelve years. The clan and everybody in it live.", e: (c2, L) => { giveIn(c2, L); } },
      { t: "Ask " + (allyOf(c) ? "the " + allyOf(c) + " and " : "") + office(c) + " for help", s: H + "% that they step in and it ends here. If they do not, you have to fight.", e: (c2, L) => { if (roll(H)) { const r = ruin(c2); r.siege = null; r.lost = r.lost.slice(-1); c2.truce = { ...(c2.truce || {}), [s.f]: c2.year + 8 }; c2.standing = cl(c2.standing - 6); P(L, "They stepped in. The " + s.f + " were told that whoever attacks the " + c2.clan + " will have to fight more than one clan, and went home. You owe a great many people something now.", "e"); } else { ruin(c2).siege.plan = "watch"; P(L, "You asked for help, and got a polite letter. You will have to hold the gate yourself: under Clan Relations.", "b"); } } },
      { t: "Send your family away, and hold the gate", s: "If the clan falls: " + found(c, "out") + "% that your family is found. The clan will think less of you.", e: (c2, L) => { ruin(c2).siege.plan = "out"; c2.clanStanding = cl((c2.clanStanding || 0) - 8); P(L, "Your family has gone to live with people in another country. You are staying. You can fight at the gate once a year: under Clan Relations.", "n"); } },
      { t: "Hold the gate, all of you together", s: "If the clan falls: " + found(c, "watch") + "% that your family is found.", e: (c2, L) => { ruin(c2).siege.plan = "watch"; push(c2, c2.clan, 3); P(L, "Everybody stays, and everybody knows what that means. You can fight at the gate once a year: under Clan Relations.", "n"); } },
    ]; } },
});
