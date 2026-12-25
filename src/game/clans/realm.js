/* The clans as a world of their own: how well each is doing, what it thinks of yours, the wars between them, and how
   much of that a village allows. The table of history is in data/realm.js. */
import { DOOM, FORTUNE, MIXES, PEACE, stateOf } from "../data/realm.js";
import { ROOMS, houseSum, levelOf, levels, thrift } from "../data/house.js";
import { CLANS } from "../data/villages.js";
import { P, cl, learn, money, roll, rr } from "../core/helpers.js";
import { breakClan, clanGone, eraOf, killClanFolk, newsItem } from "../data/shinobi.js";
import { addTitle, cap, villageExists } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { chron, clanRelOf, setClanRel } from "../world/chronicle.js";
import { headOf } from "../world/village.js";
import { JUTSU, MOVES } from "../data/jutsu.js";
import { bornClan, clanRankIdx } from "./ladder.js";
import { ask, onHeir, onYear, provide } from "../systems/registry.js";
import { teachable } from "../systems/nature.js";

const NONE = "Civilian-born";
export const mineOf = (c) => (c.clan && c.clan !== NONE && !(CLANS.find((x) => x.n === c.clan) || {}).celestial ? c.clan : null);
export const homeOf = (n) => (CLANS.find((x) => x.n === n) || {}).v || { Shimura: "konoha", Kurama: "konoha", Fuma: "yu", Hagoromo: "any", Chinoike: "any" }[n] || "any";
/* where history would have them */
export function course(c, n) { const row = (FORTUNE[n] || [[850, 50]]).filter(([y]) => y <= c.year); let at = row.length ? row[row.length - 1] : [850, 50]; if (((c.realm || {}).saved || []).includes(n) && DOOM[n] && c.year >= DOOM[n].y) at = (FORTUNE[n] || []).filter(([y]) => y < DOOM[n].y).pop() || at; return at; }
/* how strong the clan is that somebody is born into. 0 for nobody's child */
provide("clanPower", (c) => { const n = c.clan; if (!n || n === "Civilian-born") return 0; if (c.myClan && c.myClan.name === n) return ourStrength(c); const k = c.realm && c.realm.k[n]; return k ? k.p : FORTUNE[n] ? course(c, n)[1] : 0; });
export const ourStrength = (c) => cl(Math.round(14 + levels(c) * 2 + Math.min(20, ((c.myClan || {}).members || []).filter((m) => m.alive).length) * 0.9 + (c.standing || 0) * 0.12 + Math.min(4, (c.myClan || {}).heirs || 0) * 3), 4, 100);
export function realm(c) {
  if (!c.realm) { c.realm = { k: {}, law: {}, saved: [], warned: [] }; Object.keys(FORTUNE).forEach((n) => { c.realm.k[n] = { p: cl(course(c, n)[1] + rr(-4, 4), 1), off: 0, op: 0, walls: 100 }; }); (c.extinct || []).concat(c.broken || []).forEach((n) => { if (c.realm.k[n]) c.realm.k[n].p = 4; }); Object.keys(DOOM).forEach((n) => { if (c.year >= DOOM[n].y) c.realm.warned.push(n); if (c.year >= DOOM[n].y && DOOM[n].fall && !clanGone(c, n)) { c.realm.k[n].p = 2; if (n !== c.clan) (c.broken = c.broken || []).push(n); } }); const me = mineOf(c); if (me) (c.clanRel || []).forEach((r) => { const o = r.a === me ? r.b : r.b === me ? r.a : null; if (o && c.realm.k[o]) c.realm.k[o].op = { rivalry: -25, feud: -50, friendship: 25, alliance: 40, marriage: 45 }[r.kind] || 0; }); }
  const m = c.myClan; if (m && !c.realm.k[m.name]) c.realm.k[m.name] = { p: ourStrength(c), off: 0, op: 0, walls: 100, own: true }; return c.realm;
}
export const clanAt = (c, n) => realm(c).k[n] || null;
export const wordFor = (c, n) => (clanGone(c, n) && n !== c.clan ? "wiped out" : n === c.clan && (clanAt(c, n) || { p: 50 }).p < 7 && clanGone(c, n) ? ask("clanLeft", c) || "nearly gone" : stateOf((clanAt(c, n) || { p: 50 }).p));
export const push = (c, n, d) => { const k = clanAt(c, n); if (!k) return; k.off = cl((k.off || 0) + d, -60, 60); k.p = cl(k.p + d * 0.6, 1); };
export const like = (c, n, d) => { const k = clanAt(c, n); if (k) k.op = Math.max(-100, Math.min(100, (k.op || 0) + d)); };
export const others = (c) => Object.keys(realm(c).k).filter((n) => n !== c.clan && !clanGone(c, n) && clanAt(c, n).p >= 7);
export const near = (c, n) => { const h = homeOf(n); return h === "any" || h === c.village || eraOf(c).hideVillages; };

/* ---------- walls come down ---------- */
export const hurtRooms = (c) => Object.keys((c.house || {}).hurt || {});
export function damage(c, L, n, by) {
  const h = c.house; if (!h) return []; h.hurt = h.hurt || {}; const wall = h.hurt.wall ? 0 : levelOf(c, "wall"); const up = Object.keys(ROOMS).filter((id) => (h.rooms[id] || 0) > 0 && !h.hurt[id]); const out = [];
  for (let i = 0; i < n && up.length; i++) { if (roll(wall * 20)) continue; const id = up.splice(Math.floor(Math.random() * up.length), 1)[0]; h.hurt[id] = c.year || 1; out.push(id); }
  if (L) { if (out.length) P(L, by + " reached the compound. " + cap(out.map((id) => ROOMS[id].n.replace(/^The/, "the")).join(" and ")) + (out.length === 1 ? " is" : " are") + " a ruin. It gives nobody anything until somebody rebuilds it.", "b"); else P(L, by + " got as far as the outer wall, and no further.", "g"); }
  if (out.length) chron(c, { cat: "war", line: c.name, txt: by + " burned part of the compound of " + (mineOf(c) ? "the " + c.clan : c.name) + "." }); return out;
}
export const repairCost = (c, id) => Math.round((40000 + (c.house.rooms[id] || 1) * 45000) * ROOMS[id].x * thrift(c) / 1000) * 1000;
export function repair(c, L, id) { const n = repairCost(c, id); if (!c.house || !(c.house.hurt || {})[id] || c.ryo < n) return false; c.ryo -= n; delete c.house.hurt[id]; P(L, ROOMS[id].n + " is standing again. " + money(n) + ". Somebody has cut the year into a beam where you would have to know to look.", "g"); return true; }

/* ---------- the law ---------- */
const usual = (c) => (c.year < 927 ? 1 : c.year < 974 ? 2 : 2);
export const lawAt = (c, vid) => { const v = vid || c.village; if (eraOf(c).hideVillages || c.rogue && !vid) return 0; const l = realm(c).law[v]; return l ? l.lv : usual(c); };
export function setLaw(c, L, vid, lv, by) { const R = realm(c), was = lawAt(c, vid); if (lv === was) return false; R.law[vid] = { lv, by, since: c.year }; const up = lv > was; const t = by + " has " + (up ? "tightened" : "loosened") + " the law on clans in " + vName2(vid) + ". It is “" + PEACE[lv].n + "” now. " + PEACE[lv].d; chron(c, { cat: "villages", big: vid === c.village, line: by === c.name ? c.name : null, txt: t }); newsItem(c, t, "THE COURTS", vid === c.village);
  Object.keys(R.k).forEach((n) => { if (n !== c.clan && homeOf(n) === vid && by === c.name) like(c, n, up ? (R.k[n].p >= 60 ? -12 : 4) : R.k[n].p >= 60 ? 6 : -6); });
  if (lv === 3 && vid === c.village && c.clanWar && near(c, c.clanWar.foe)) endWar(c, L, "law"); return true; }
/* the hat signs it; anybody else has to persuade the council. One step at a time */
export const lawOdds = (c) => { const friends = others(c).filter((n) => homeOf(n) === c.village); const op = friends.reduce((a, n) => a + clanAt(c, n).op, 0) / Math.max(1, friends.length); return cl(Math.round((c.rank >= 6 ? 62 : 4) + c.standing * 0.25 + op * 0.35 + (mineOf(c) ? clanAt(c, c.clan).p * 0.1 : 0)), 3, 95); };
export function proposeLaw(c, L, d) { const lv = lawAt(c) + d; if (lv < 0 || lv > 3 || eraOf(c).hideVillages || c.rogue) return false; if (roll(lawOdds(c))) { setLaw(c, L, c.village, lv, c.name); P(L, "The council voted. It is “" + PEACE[lv].n + "” now. " + (d > 0 ? "Two clan heads left without bowing." : "Somewhere, somebody is sharpening something."), "e"); } else { c.standing = cl(c.standing - 2); P(L, "You put it to the council. The clans had put it to the council first.", "b"); } return true; }

/* ---------- clan against clan ---------- */
export const speaks = (c) => !!(c.myClan && (c.clanHeads || {})[c.myClan.name] === c.name) || (bornClan(c) && (!!c.clanHeadIsYou || clanRankIdx(c) >= 3));
const cause = (c, n) => { const r = clanRelOf(c, c.clan, n); return !!r && (r.kind === "feud" || r.kind === "rivalry"); };
export function warBlock(c, n) {
  if (!mineOf(c)) return "You have no clan to call out"; if (c.clanWar) return "One at a time"; if (c.age < 16) return "You are too young to be listened to"; if (!speaks(c)) return "Only the head or a War Captain can call the clan out"; if (clanGone(c, n) || clanAt(c, n).p < 7) return "There is nobody left to fight"; const r = clanRelOf(c, c.clan, n); if (r && ["alliance", "marriage"].includes(r.kind)) return "You are bound to them. Break that first"; if ((c.truce || {})[n] > c.year) return "You signed a truce until " + c.truce[n];
  if (near(c, n)) { const lv = lawAt(c); if (lv >= 1 && lv < 3 && !cause(c, n)) return PEACE[lv].n + ": you need a grievance"; if (lv === 2 && c.standing < 60) return PEACE[lv].n + ": the tower does not think enough of you"; } return null;
}
export const outlawed = (c, n) => near(c, n) && lawAt(c) === 3;
export function declare(c, L, n) {
  if (warBlock(c, n)) return false; const out = outlawed(c, n); c.clanWar = { foe: n, score: 0, y: c.year, walls: 100, acts: 0, dead: 0, out }; setClanRel(c, c.clan, n, "feud", "a war between the two, called by " + c.name); like(c, n, -60);
  P(L, "You had it nailed to their gate, with your name at the bottom. The " + c.clan + " are at war with the " + n + "." + (out ? " It is against the law of the village, and everybody involved knows it." : ""), "e"); chron(c, { cat: "war", big: true, line: c.name, txt: c.name + " calls the " + c.clan + " out against the " + n + "." }); newsItem(c, "The " + c.clan + " and the " + n + " are at war. " + (out ? "The tower has called it a crime." : "Shops between the two compounds have put their shutters up."), "WAR", true);
  if (out) { c.standing = cl(c.standing - 30); c.infamy = cl(c.infamy + 18); } return true;
}
/* it takes a year to get people ready again */
export const raidBlock = (c) => (c.clanWar && c.clanWar.raid === c.year ? "Your people need until next year" : c.health < 25 ? "You can hardly stand" : null);
/* who comes out to meet you: the best they have, and behind their own walls to begin with */
export const foeLevel = (c) => Math.round(cl(45 + clanAt(c, c.clanWar.foe).p * 0.48 + (c.clanWar.out ? 6 : 0) - (100 - c.clanWar.walls) * 0.06, 40, 92));
export const allyOf = (c) => others(c).find((n) => { const r = clanRelOf(c, c.clan, n); return r && ["alliance", "marriage"].includes(r.kind) && n !== (c.clanWar || {}).foe && clanAt(c, n).p >= 24; }) || null;
export const RAID = (c) => { const f = c.clanWar.foe, l = foeLevel(c); return ["jonin", { type: "clanwar", foe: f, lvl: l, kind: "raid" }, (allyOf(c) ? 1 : 0) - (c.clanWar.walls > 60 ? 1 : 0), "The " + f + " knew you were coming. There is a light in every window.", { name: headOf(c, f), title: (c.clanWar.walls > 35 ? "In front of the gate of the " : "In what is left of the hall of the ") + f }]; };
export function raidDone(c, L, b) {
  const w = c.clanWar; if (!w) return; const f = w.foe, k = clanAt(c, f); w.acts += 1; w.raid = c.year; if (b.win) { const g = rr(18, 28); w.score = cl(w.score + g, -100); w.walls = cl(w.walls - rr(22, 36)); push(c, f, -7); push(c, c.clan, 2); const loot = Math.round(k.p * rr(700, 1300)); c.ryo += loot; c.wins += 1; const d = killClanFolk(c, f, rr(1, 2)); w.dead += d.length; P(L, "You went through the gate of the " + f + ". " + (w.walls < 30 ? "There is not much of it left to go through again." : "Part of the compound burned.") + " " + money(loot) + " came back with you, and " + d[0] + " will not be coming out of there.", "e"); }
  else { w.score = Math.max(-100, w.score - rr(14, 22)); push(c, c.clan, -4); c.health = cl(c.health - rr(8, 18), 3); if ((c.clanMembers || {})[c.clan]) { const d = killClanFolk(c, c.clan, 1); P(L, "They were ready. You got most of your people home. " + d[0] + " was not one of them.", "b"); } else P(L, "They were ready. You got most of your people home.", "b"); }
}
export const TERMS = {
  tribute: { n: "Make them pay", d: (c) => "They pay " + money(tribute(c)) + ", and remember it.", go: (c, L, f) => { const n = tribute(c); c.ryo += n; push(c, f, -8); like(c, f, -15); P(L, money(n) + ", in instalments, delivered by hand by the same silent boy every month.", "g"); } },
  scroll: { n: "Take what they know", d: () => "A technique out of their library, or breakthroughs if there is nothing in it for you.", go: (c, L, f) => { const kg = (CLANS.find((x) => x.n === f) || {}).kg; const own = (JUTSU[f] || []).map((x) => x[0]).concat(teachable(c, Math.max(3, c.rank))).filter((n) => MOVES[n] && !c.jutsu.includes(n) && MOVES[n].nature !== kg); const t = own.sort((a, b) => (MOVES[b].tier || 2) - (MOVES[a].tier || 2))[0]; if (t) learn(c, L, t, "It was in a locked room, in a hand three hundred years old. " + t + "."); else c.bt.n += 2; push(c, f, -5); like(c, f, -25); } },
  marry: { n: "End it with a wedding", d: () => "Peace, properly. The two of you are joined, and they come when you call.", go: (c, L, f) => { setClanRel(c, c.clan, f, "marriage", "a wedding that ended a war"); like(c, f, 85); push(c, f, 4); push(c, c.clan, 4); if (!c.spouse && !c.crush) c.promised = f; P(L, "Both clans came. Both clans were searched at the door. By midnight somebody was singing, and it was one of theirs.", "e"); } },
  break: { n: "Finish them", d: () => "The clan ends. Others will hear what you did.", need: 90, go: (c, L, f) => { breakClan(c, f, "The " + f + " are finished. The " + c.clan + " burned the last of it, with " + c.name + " standing in the road."); clanAt(c, f).p = 3; c.infamy = cl(c.infamy + 20); others(c).forEach((n) => like(c, n, clanRelOf(c, f, n) ? -30 : -10)); addTitle(c, "Ended the " + f); P(L, "It was quiet afterwards. A dog came out from under a step and looked at all of you, one at a time.", "b"); } },
};
const tribute = (c) => Math.round(clanAt(c, c.clanWar.foe).p * 5200 / 1000) * 1000;
export const termOpen = (c, id) => c.clanWar && c.clanWar.score >= (TERMS[id].need || 60);
export function endWar(c, L, how, term) {
  const w = c.clanWar; if (!w) return false; const f = w.foe, me = c.clan; c.clanWar = null; c.truce = { ...(c.truce || {}), [f]: c.year + 10 }; const k = clanAt(c, f);
  if (how === "won") { c.clanWar = w; TERMS[term].go(c, L, f); c.clanWar = null; if (term !== "marry" && term !== "break") setClanRel(c, me, f, "rivalry", "a war the " + f + " lost"); c.clanWins = (c.clanWins || 0) + 1; push(c, me, 8); }
  if (how === "lost") { const n = Math.round(c.ryo * 0.35); c.ryo -= n; damage(c, L, 1, "The " + f); push(c, me, -10); k.off = cl(k.off + 6, -60, 60); setClanRel(c, me, f, "rivalry", "a war the " + me + " lost"); P(L, "You signed what they put in front of you. " + money(n) + ", and an apology, read aloud, twice.", "b"); }
  if (how === "peace") { setClanRel(c, me, f, "rivalry", "a war that neither of them won"); like(c, f, 15); P(L, "Two old women from the two clans met at the well and agreed that it was finished. You and " + headOf(c, f) + " signed something afterwards, for the look of it.", "g"); }
  if (how === "law") { setClanRel(c, me, f, "rivalry", "a war the tower put a stop to"); c.ryo = Math.round(c.ryo * 0.92); P(L, "The tower put its own people in the road between the two compounds, and fined you both.", "n"); }
  chron(c, { cat: "war", big: true, line: c.name, txt: "The war between the " + me + " and the " + f + " ends. " + { won: "The " + me + " dictate terms.", lost: "The " + f + " dictate terms.", peace: "Nobody dictates anything.", law: "The tower ends it for them." }[how] }); return true;
}
export const peaceOdds = (c) => cl(Math.round(26 + c.clanWar.score * 0.8 + (c.year - c.clanWar.y) * 9 + (c.stats.int || 0) * 0.15), 4, 95);
export function sue(c, L) { if (!c.clanWar) return false; if (roll(peaceOdds(c))) return endWar(c, L, "peace"); c.clanWar.score = Math.max(-100, c.clanWar.score - 4); P(L, "They sent your letter back with the spelling corrected.", "b"); return true; }

/* ---------- everything short of that ---------- */
export const COURT = {
  gift: { n: "Send something", d: () => money(50000) + ", chosen with care.", can: (c) => c.ryo >= 50000, go: (c, L, n) => { c.ryo -= 50000; like(c, n, rr(9, 15)); P(L, "It was a very good horse. The " + n + " have named it after you, which could be meant in more than one way.", "g"); } },
  sit: { n: "Sit down with their head", d: () => "Tea, and what is under it.", can: () => true, go: (c, L, n) => { const w = roll(cl(34 + c.stats.int * 0.5 + c.standing * 0.15, 10, 92)); like(c, n, w ? rr(8, 14) : -5); P(L, w ? headOf(c, n) + " talked about the weather for an hour, and then, at the door, about everything else." : "You used the wrong cup. It took them the whole visit to stop looking at it.", w ? "g" : "b"); } },
  help: { n: "Stand up for them", d: () => "Spend your own good name on theirs. They do better for it, and it may matter one day.", can: (c) => c.standing >= 30, go: (c, L, n) => { c.standing = cl(c.standing - 5); push(c, n, 6); like(c, n, 10); P(L, "You said, in front of people, that the " + n + " were owed better. The room went quiet, and then somebody agreed with you.", "g"); } },
  slight: { n: "Pick a quarrel", d: () => "A reason, if you should ever need one.", can: () => true, go: (c, L, n) => { like(c, n, -22); const r = clanRelOf(c, c.clan, n); setClanRel(c, c.clan, n, r && r.kind === "rivalry" ? "feud" : "rivalry", "something " + c.name + " said at a funeral"); P(L, "You said it at the funeral, just loudly enough. The " + n + " have stopped using your road.", "b"); } },
  ally: { n: "Offer an alliance", d: () => "They fight beside you, and you are expected to notice when they need it.", can: (c, n) => clanAt(c, n).op >= 40 && speaks(c) && !["alliance", "marriage"].includes((clanRelOf(c, c.clan, n) || {}).kind), go: (c, L, n) => { setClanRel(c, c.clan, n, "alliance", "an oath between " + c.name + " and " + headOf(c, n)); like(c, n, 15); P(L, "You each cut a thumb, which was their idea. The " + n + " will come if you call.", "e"); } },
  mend: { n: "Let it go", d: () => "End a quarrel between you.", can: (c, n) => cause(c, n) && clanAt(c, n).op >= 0, go: (c, L, n) => { setClanRel(c, c.clan, n, "friendship", "an apology that " + c.name + " made first"); like(c, n, 20); P(L, "You went first. It was easier than you had been told all your life that it would be.", "e"); } },
};
export function courtBlock(c, n, k) { if (!mineOf(c)) return "You have no clan to speak for"; if (c.clanWar && c.clanWar.foe === n) return "You are at war with them"; if (!COURT[k].can(c, n)) return k === "ally" ? "They would have to like you more" : k === "mend" ? "They are not ready to" : "Not now"; return null; }
export function courtAct(c, L, n, k) { if (courtBlock(c, n, k)) return false; COURT[k].go(c, L, n); return true; }

/* ---------- a year of it ---------- */
onYear("the clans", (c, L) => {
  if (c.watching) return; const R = realm(c), me = mineOf(c);
  Object.keys(R.k).forEach((n) => { const k = R.k[n]; if (n === (c.myClan || {}).name) { k.off = (k.off || 0) * 0.94; k.p = cl(ourStrength(c) + k.off, 2); return; } if (clanGone(c, n) && n !== c.clan) { k.p = Math.min(k.p, 5); return; } k.off = (k.off || 0) * 0.965; const to = cl(course(c, n)[1] + k.off, 2); k.p = cl(k.p + (to - k.p) * 0.16 + rr(-1, 1), 1); k.op = (k.op || 0) * 0.97; });
  if (c.burnt) { const b = c.burnt; c.burnt = null; damage(c, L, b.n, b.by); }
  /* being good at something is good for your clan */
  if (me && !c.rogue && c.age >= 14 && R.k[me]) push(c, me, (c.rank >= 6 ? 1.2 : c.rank >= 4 ? 0.6 : 0.2) + (c.clanHeadIsYou ? 0.5 : 0) + houseSum(c, "warm") * 0.1 - (hurtRooms(c).length ? 0.4 : 0)); if (me && c.rogue && R.k[me]) push(c, me, -0.8);
  if (me && bornClan(c) && c.age >= 16 && !c.rogue && R.k[me]) c.ryo += Math.round(R.k[me].p * (c.clanHeadIsYou ? 420 : 110));
  const mates = me ? others(c).filter((n) => homeOf(n) === c.village && R.k[n].op >= 45).length : 0; if (mates && c.standing < 85) c.standing = cl(c.standing + Math.min(2, mates));
  /* what history has in store */
  Object.keys(DOOM).forEach((n) => { const D = DOOM[n], k = R.k[n]; if (!k || clanGone(c, n) || (R.saved || []).includes(n)) return;
    if (c.year >= D.y - 6 && c.year < D.y && !R.warned.includes(n)) { R.warned.push(n); newsItem(c, D.warn, "THE VILLAGES", true); if (n === c.clan) P(L, "Something is coming for the " + n + ". You can hear it in how carefully people say good morning. If the clan stood better than it does, or had better friends, it might not come.", "b"); if (n === c.clan && D.fall) ask("clanWarned", c, n); }
    /* the question waits until it is answered, for whoever grew up or came into the house after the warning */
    if (n === c.clan && D.fall && R.warned.includes(n) && c.year < D.y && !(c.clanNight || {}).plan && !(c.scenes || []).some((s) => s.k === "clan:warned")) ask("clanWarned", c, n);
    if (c.year < D.y || (R.done || []).includes(n)) return; R.done = (R.done || []).concat([n]); const helped = (k.off || 0) >= D.save;
    if (helped) { R.saved = (R.saved || []).concat([n]); newsItem(c, D.ok, "THE VILLAGES", true); const mine = n === c.clan || c.year > 0 && (k.op || 0) >= 25; chron(c, { cat: "villages", big: true, line: mine ? c.name : null, txt: D.ok }); if (mine) { P(L, D.ok + " You were part of why.", "e"); c.savedClan = (c.savedClan || 0) + 1; } return; }
    const own = n === c.clan && D.fall ? ask("clanNight", c, L, n, D) : null; if (n !== c.clan && D.fall && c.spouse && c.spouse.clan === n) P(L, D.t + " " + c.spouse.name.split(" ")[0] + " was here, with you. Everybody else they grew up with was in there.", "b"); newsItem(c, own && D.fall ? own : D.t, "OBITUARIES", true); if (!own || !D.fall) chron(c, { cat: "villages", big: true, line: n === c.clan ? c.name : null, txt: D.t }); k.p = D.fall ? 2 : Math.min(k.p, 26); k.off = 0;
    if (D.fall) breakClan(c, n, null); if (n === c.clan) { damage(c, null, D.fall ? 9 : 3, "They"); killClanFolk(c, n, D.fall ? 12 : 5); c.health = cl(c.health - 25, 5); c.lostSomeone = (c.lostSomeone || 0) + 1; if (own && D.fall) P(L, "The land is still yours, and there is hardly anybody now to tell you what may be built on it.", "b"); else P(L, D.fall ? "You were on a road three days from home. " + D.t + " You are what is left. The land is still yours, and there is nobody now to tell you what may be built on it." : D.t + " You got out. Most of what you grew up in did not.", "b"); if (D.fall && bornClan(c)) { c.clanHeadIsYou = true; c.clanRole = "Clan Head"; (c.clanHeads = c.clanHeads || {})[n] = c.name; c.house = c.house || { rooms: {}, log: [], gen: 0 }; c.house.own = true; } } });
  /* the law drifts when nobody is holding it */
  if (!eraOf(c).hideVillages && roll(5) && villageExists(c, c.village) && !(R.law[c.village] || {}).by) { const lv = lawAt(c), to = cl(lv + (roll(50) ? 1 : -1), 0, 3); if (to !== lv) setLaw(c, L, c.village, to, "The council"); }
  /* a war of your own */
  const w = c.clanWar; if (w) {
    if (!me || clanGone(c, w.foe)) { c.clanWar = null; return; } const k = R.k[w.foe]; const yrs = c.year - w.y; const chance = cl(28 + (k.p - (R.k[me] ? R.k[me].p : 40)) * 0.5 + (w.walls - 50) * 0.3, 8, 78);
    if (roll(chance)) { w.score = Math.max(-100, w.score - rr(9, 16)); const hit = damage(c, L, 1 + (roll(25) ? 1 : 0), "The " + w.foe); if (hit.length && (c.clanMembers || {})[me]) killClanFolk(c, me, 1); } else if (yrs > 0) { w.score = cl(w.score + 4, -100); }
    w.walls = cl(w.walls + 6); if (w.out) c.standing = cl(c.standing - 5); if (w.score <= -60) endWar(c, L, "lost"); else if (yrs >= 3 && near(c, w.foe) && lawAt(c) >= 2) endWar(c, L, "law"); return;
  }
  /* and wars that come to you */
  if (me && c.age >= 12 && c.house && !c.rogue && lawAt(c) < 3 && roll(3)) { const f = others(c).filter((n) => R.k[n].op <= -45 && near(c, n) && !((c.truce || {})[n] > c.year))[0]; if (f) { c.clanWar = { foe: f, score: 0, y: c.year, walls: 100, acts: 0, dead: 0 }; setClanRel(c, me, f, "feud", "a war the " + f + " called"); P(L, "There is a notice nailed to your gate. The " + f + " are at war with the " + me + ", from this morning. Somebody has drawn a small face in the corner of it.", "b"); chron(c, { cat: "war", big: true, line: c.name, txt: "The " + f + " call themselves out against the " + me + "." }); } }
});
/* the world does not start again because you did */
onHeir("the clans", (old, nc) => { if (!old.realm) return; nc.realm = JSON.parse(JSON.stringify(old.realm)); nc.clanWar = old.clanWar && nc.clan === old.clan ? { ...old.clanWar } : null; nc.truce = { ...(old.truce || {}) }; });
export { MIXES, PEACE };
