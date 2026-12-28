/* Clans that have to leave, and the villages that come of it (Update 22). The same three stages for everybody: a camp, a settlement, a village.
     Who has to leave   clans whose village was destroyed, survivors of a clan that was destroyed and let go, the Yuki after the purge (or whoever
                        history does that to), and clans that have lost war after war
     Where they go      a village takes them in, or they build a camp in a country where there is room (SPOTS in core/made.js)
     Limits             one village in a country, NEW of them in the world of one family, and never sooner than YEARS after the first tent
   c.risen = { villages, move: { clan: village }, out: [{ n, from, why, y, camp }], camps: [{ spot, y, n, step, clans }], seen: [what has been dealt with] }
   A village that comes to be is put into the lists like one that a player has made (core/made.js: worldOf). A player who founds one goes the same
   way: c.camp = { spot, land, y, w: { wall, homes, school } }, and the clans in c.coalition help. Numbers: tests/newhomes.cjs */
import { P, cl, money, pick, power, randName, roll, rr } from "../core/helpers.js";
import { CLANS, VILLAGES } from "../data/villages.js";
import { SPOTS, lifeIn, mendVillage, ownPast, refresh, spotFor, worldOf } from "../core/made.js";
import { CULTURE } from "../data/customs.js";
import { villageIdeas } from "../data/placeNames.js";
import { isRel } from "../core/relblood.js";
import { snowStands } from "../data/founded.js";
import { BLOOD_COLORS } from "../data/blood.js";
import { WANDERING } from "../data/lore.js";
import { clanGone, eraOf, newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { there, vName2 } from "../world/incidents.js";
import { rememberVillage } from "../world/memory.js";
import { clanAt, homeOf, push, realm } from "../clans/realm.js";
import { caresOf } from "../core/ethos.js";
import { note } from "../core/facts.js";
import { hasTime, spendTime } from "../core/time.js";
import { onYear } from "./registry.js";

export const NEW = 2, YEARS = 8, SETTLE = 3, NEED = 3, STEPS = 3, CAMP_COST = 40000, WORK_COST = 20000;
/* the names are the ones that the source has for these countries, where it has any */
const NAMES = { snow: ["Shirogakure", "snow"], rivers: ["Tanigakure", "river"], tea: ["Chagakure", "sun"], bears: ["Hoshigakure", "moon"] };
export const WHY = { razed: (o) => "after " + o.from + " was destroyed", fall: () => "after their clan was destroyed", purge: () => "after the killings in " + "Kirigakure", wars: () => "after losing one war too many" };
const LESSON = { razed: "Endurance", fall: "Community", purge: "Freedom", wars: "Strength" };
export const risen = (c) => (c.risen = c.risen || { villages: [], move: {}, out: [], camps: [], seen: [] });
export const landOf = (spot) => SPOTS[spot][0];
/* countries where nobody has built anything yet */
export function freeSpots(c) { const R = c.risen || {}, used = new Set(((worldOf(c) || {}).villages || []).map((v) => v.spot).concat((R.camps || []).map((k) => k.spot), (c.camp || {}).spot || [], c.founded ? spotFor(c.founded.land) || [] : [])); return Object.keys(SPOTS).filter((k) => !used.has(k) && !(k === "snow" && snowStands(c))); }
const list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", the ") + " and the " + l[l.length - 1]);
const big = (c, t, mine) => { newsItem(c, t, "THE VILLAGES", true); chron(c, { cat: "villages", big: true, line: mine ? c.name : null, txt: t }); };

/* ---------- who has to leave ---------- */
export function leave(c, n, why, from) { const R = risen(c); if (n === "Otsutsuki" || R.out.some((o) => o.n === n) || (c.coalition || []).includes(n)) return false; R.out.push({ n, from: from || "", why, y: c.year }); return true; }
function look(c, L) {
  const R = risen(c), once = (k) => (R.seen.includes(k) ? false : (R.seen.push(k), true));
  (c.razed || []).forEach((name) => { const v = VILLAGES.find((x) => x.name === name); if (!v || !once("v:" + name)) return; const l = CLANS.filter((k) => homeOf(k.n) === v.id && !clanGone(c, k.n) && k.n !== c.clan && leave(c, k.n, "razed", name)).map((k) => k.n); if (l.length) big(c, "The " + list(l) + " have left the ruins of " + name + ", and are looking for a new home."); });
  const r = c.realm || {}, gone = (r.ruin || {}).gone || {}; Object.keys(gone).forEach((n) => { if (gone[n].how === "go" && once("c:" + n + gone[n].y) && leave(c, n, "fall", "")) newsItem(c, "The last of the " + n + " have been seen on the road with what they could carry.", "THE VILLAGES"); });
  if (!ownPast(c) && (r.done || []).includes("Yuki") && !(r.saved || []).includes("Yuki") && c.year >= 978 && c.year < 984 && c.clan !== "Yuki" && homeOf("Yuki") === "kiri" && once("purge")) leave(c, "Yuki", "purge", "Kirigakure");
  /* a clan that is very weak and has been beaten again and again gives up its houses */
  if (!eraOf(c).hideVillages && c.realm) Object.keys(realm(c).k).forEach((n) => { const k = clanAt(c, n); if (!k || clanGone(c, n) || n === c.clan || k.p > 11 || (((r.ruin || {}).won || {})[n] || []).length < 2 || !roll(20) || !once("w:" + n)) return; if (leave(c, n, "wars", "")) big(c, "The " + n + " have sold their houses and left. They had lost too many wars, and nobody would trade with them anymore."); });
  void L;
}

/* ---------- where they go ---------- */
const KIND = ["Compassion", "Community", "Freedom", "Trade"];
const BECAUSE = { Compassion: "People there take in whoever needs help.", Community: "People there say that a street can always make room.", Freedom: "Nobody there asks where somebody comes from.", Trade: "The merchants there are glad about every pair of hands." };
function takeIn(c, o) {
  const l = VILLAGES.filter((v) => there(c, v.id) && v.name !== o.from && !(o.why === "purge" && v.id === "kiri")), w = l.flatMap((v) => Array(caresOf(c, v.id).some((k) => KIND.includes(k)) ? 4 : 1).fill(v)); if (!w.length) return false; const v = pick(w), why = caresOf(c, v.id).find((k) => KIND.includes(k)), R = risen(c);
  if (CLANS.some((k) => k.n === o.n)) R.move[o.n] = v.id; R.out = R.out.filter((x) => x !== o); push(c, o.n, 8); big(c, v.name + " has taken in the " + o.n + ". " + (why ? BECAUSE[why] : "The village needs shinobi, and the " + o.n + " needed a roof."), v.id === c.village); return true;
}
export const campOf = (c, spot) => ((c.risen || {}).camps || []).find((k) => k.spot === spot) || null;
function wander(c) {
  const R = risen(c); R.out = R.out.filter((o) => !clanGone(c, o.n) || o.why === "fall"); R.out.slice().forEach((o) => {
    if (o.camp || c.year - o.y < 1) return; const x = rr(1, 100); if (o.why !== "fall" && x <= 24 && takeIn(c, o)) return; const free = freeSpots(c), room = R.camps.filter((k) => k.clans.length < 5 && k.step === 0); if (x > 48 || (!room.length && (!free.length || R.camps.length + R.villages.length >= NEW))) return;
    let k = room.length && (roll(75) || !free.length || R.camps.length + R.villages.length >= NEW) ? pick(room) : null; if (!k) { const spot = pick(free); k = { spot, y: c.year, n: "", step: 0, clans: [] }; R.camps.push(k); big(c, "The " + o.n + " have built a camp in the " + landOf(spot) + ", " + WHY[o.why](o) + "."); } else big(c, "The " + o.n + " have joined the camp of the " + list(k.clans) + " in the " + landOf(k.spot) + "."); k.clans.push(o.n); o.camp = k.spot;
  });
}
function grow(c) {
  const R = risen(c); R.camps.slice().forEach((k) => {
    const age = c.year - k.y; if (k.step === 0) { if (age >= SETTLE && (k.clans.length >= 2 || age >= 7)) { k.step = 1; big(c, "The camp in the " + landOf(k.spot) + " has streets, wells and a school now. " + (k.clans.length > 1 ? "The " + list(k.clans) + " run it together." : "The " + k.clans[0] + " have invited others to live there.")); } return; }
    /* somebody without a home has heard about it */
    if (k.clans.length < 2) { const o = R.out.find((q) => !q.camp); if (o && roll(40)) { o.camp = k.spot; k.clans.push(o.n); } else if (roll(12)) { const w = WANDERING.filter((n) => !(c.coalition || []).includes(n) && !R.camps.some((q) => q.clans.includes(n))); if (w.length) { const n = pick(w); k.clans.push(n); big(c, (/'s kin$/.test(n) ? "" : "The ") + n + " have moved into the settlement in the " + landOf(k.spot) + "."); } } }
    if (age < YEARS || k.clans.length < 2 || R.villages.length >= NEW || (age - YEARS) % 5 || !roll(17)) return; rise(c, k); /* they talk about it every five years, and many settlements stay what they are */
  });
}
export function rise(c, k) {
  const R = risen(c), first = R.out.find((o) => o.n === k.clans[0]) || { why: "wars", from: "" }, home = (VILLAGES.find((v) => v.name === first.from) || {}).id || homeOf(k.clans[0]), life = lifeIn(k.spot) || (home !== "any" && VILLAGES.some((v) => v.id === home && !v.made) ? home : "konoha"), sign = NAMES[k.spot][1], idea = villageIdeas({ spot: k.spot, cares: [LESSON[first.why]].concat((CULTURE[life] || {}).cares || []), sign, rels: k.clans.map((n) => { const q = CLANS.find((x) => x.n === n) || {}; return q.nat || (isRel(q.kg) ? q.kg : null); }).filter(Boolean), seed: c.year % 97 }, 0, VILLAGES.map((v) => v.name).concat((c.founded || {}).name || []))[0] || { name: NAMES[k.spot][0], kage: "Village Head" };
  const why = "The " + list(k.clans) + " founded it " + WHY[first.why](first) + ", in " + c.year + ".", v = mendVillage({ id: "r" + k.spot + c.year, name: idea.name, kage: idea.kage, like: life, spot: k.spot, when: "late", y: c.year, why, cares: [LESSON[first.why]], sign, color: BLOOD_COLORS[(c.year + k.spot.length) % BLOOD_COLORS.length], bias: "Water" }); if (!v) return null;
  R.villages.push(v); R.camps = R.camps.filter((q) => q !== k); k.clans.forEach((n) => { if (CLANS.some((q) => q.n === n)) R.move[n] = v.id; push(c, n, 14); }); R.out = R.out.filter((o) => !k.clans.includes(o.n)); (c.broken || []).slice().forEach((n) => { if (k.clans.includes(n)) { c.broken = c.broken.filter((q) => q !== n); if (c.realm && !c.realm.saved.includes(n)) c.realm.saved.push(n); const g = (((c.realm || {}).ruin || {}).gone || {})[n]; if (g) g.back = null; } }); refresh(c);
  if (c.daimyo) c.daimyo[v.id] = c.daimyo[v.id] || { name: randName(roll(50) ? "f" : "m"), since: c.year }; if (c.world && c.world.stability) c.world.stability[v.id] = 58; big(c, v.name + " has been founded in the " + landOf(k.spot) + ". " + why.replace("founded it", "built it"));
  if (c.razed && c.razed.includes(first.from) && (c.destroyed || []).includes(first.from)) rememberVillage(c, v.id, c.name + " destroyed " + first.from, -40); return v;
}
onYear("clans that have to leave", (c, L) => { if (c.watching || c.alive === false || c.canonId === "madara") return; look(c, L); const R = c.risen; if (!R || (!R.out.length && !R.camps.length)) return; wander(c); grow(c); });

/* ---------- a village of your own, in the same stages ---------- */
export const WORKS = { wall: ["Walls", "A wall of earth and wood, with a gate that can be closed.", "You worked on the wall of the camp."], homes: ["Houses and Wells", "Roofs for everybody who came with you, and clean water.", "You helped to build houses, and the first well has water."], school: ["Academy and Mission Desk", "A place where children learn, and a table where work is given out.", "You put up the walls of the Academy, and hung the first missions on a board."] };
/* clans you can ask, the ones without a home first */
export function askable(c) { const R = c.risen || {}, mine = c.coalition || [], hate = (n) => { const g = (((c.realm || {}).ruin || {}).gone || {})[n]; return !!g && (g.by === c.name || g.clan === c.clan); }; return (R.out || []).filter((o) => !o.camp && !mine.includes(o.n)).map((o) => ({ n: o.n, home: false, why: "They have no home, " + WHY[o.why](o) + "." + (hate(o.n) ? " Your clan did that to them." : ""), hate: hate(o.n) || ((c.destroyed || []).includes(o.from)) })).concat(WANDERING.filter((n) => !mine.includes(n) && !(R.camps || []).some((k) => k.clans.includes(n)) && !(R.out || []).some((o) => o.n === n)).map((n) => ({ n, home: null, why: "They have never belonged to a village.", hate: false }))); }
export const askOdds = (c, x) => Math.round(cl(35 + power(c) * 0.5 + (c.stats.int || 0) * 0.3 - (c.coalition || []).length * 6 + (c.ryo > 300000 ? 12 : 0) + (x.home === false ? 22 : 0) - (x.hate ? 60 : 0) + (c.camp ? 10 : 0), 5, 92));
export function askClan(c, L, n) {
  const x = askable(c).find((q) => q.n === n); if (!x || c.age < 16 || !hasTime(c, "people") || c.ryo < CAMP_COST) return false; spendTime(c, "people"); if (!roll(askOdds(c, x))) { P(L, "You asked the " + n + " to come with you, and they said no." + (x.hate ? " They know what you did to them." : " They do not think that you can protect them yet."), "b"); return true; }
  c.coalition.push(n); c.ryo -= CAMP_COST; const R = c.risen; if (R) R.out = R.out.filter((o) => o.n !== n); if ((c.broken || []).includes(n)) c.broken = c.broken.filter((q) => q !== n); P(L, "The " + n + " will come with you. You gave them " + money(CAMP_COST) + " for the journey. " + (c.coalition.length >= NEED ? "That is enough people for a village." : c.coalition.length + " of the " + NEED + " clans that a village needs."), "e"); note(c, "joined", { who: n }); return true;
}
export const campBlock = (c) => (c.founded ? "You have founded a village already" : c.camp ? "You have a camp" : c.age < 18 ? "From eighteen years old" : !(c.coalition || []).length ? "At least one clan has to come with you" : c.ryo < CAMP_COST ? "You need " + money(CAMP_COST) : null);
export function startCamp(c, L, spot, land) { if (campBlock(c) || (spot && !freeSpots(c).includes(spot))) return false; c.ryo -= CAMP_COST; c.camp = { spot: spot || spotFor(land), land: spot ? landOf(spot) : land, y: c.year, w: { wall: 0, homes: 0, school: 0 } }; P(L, "You and the " + list(c.coalition) + " have put up the first tents in " + (/^Land/.test(c.camp.land) ? "the " : "") + c.camp.land + ".", "e"); chron(c, { cat: "villages", line: c.name, txt: c.name + " starts a camp in " + (/^Land/.test(c.camp.land) ? "the " : "") + c.camp.land + ", together with the " + list(c.coalition) + "." }); return true; }
export const workBlock = (c, k) => (!c.camp ? "You have no camp" : c.camp.w[k] >= STEPS ? "Finished" : (c.camp.did || {}).y === c.year && c.camp.did.n >= 2 ? "Twice a year at most" : c.ryo < WORK_COST ? "You need " + money(WORK_COST) : !hasTime(c, "people") ? "No time left this year" : null);
export function workCamp(c, L, k) { if (!WORKS[k] || workBlock(c, k)) return false; spendTime(c, "people"); c.ryo -= WORK_COST; c.camp.w[k] += 1; const d = c.camp.did || {}; c.camp.did = { y: c.year, n: d.y === c.year ? d.n + 1 : 1 }; P(L, WORKS[k][2] + (c.camp.w[k] >= STEPS ? " This part is finished." : ""), "g"); return true; }
export const campReady = (c) => !!c.camp && Object.values(c.camp.w).every((n) => n >= STEPS);
/* what is still missing before it can be founded, each with whether it is there */
export const foundList = (c, pw) => [[(c.coalition || []).length >= NEED, NEED + " clans", (c.coalition || []).length + " so far"], [!!c.camp, "A camp", c.camp ? c.camp.land : "not yet"], [campReady(c), "Walls, houses and an Academy", c.camp ? Object.values(c.camp.w).reduce((a, n) => a + n, 0) + " of " + STEPS * 3 + " parts" : "not yet"], [pw >= 60 || (c.coalition || []).length > NEED, "Somebody who can protect it", pw >= 60 ? "you can" : "overall grade A, or a fourth clan"]];
export const canFoundVillage = (c, pw) => !c.founded && c.age >= 18 && foundList(c, pw).every(([ok]) => ok);
onYear("the camp grows", (c, L) => { const k = c.camp; if (!k || c.founded || c.alive === false) return; let done = 0; (c.coalition || []).slice(0, 4).forEach(() => { const open = Object.keys(k.w).filter((w) => k.w[w] < STEPS); if (open.length) { k.w[pick(open)] += 1; done += 1; } }); if (done) P(L, "The clans in your camp kept building. " + (campReady(c) ? "The walls, the houses and the Academy are finished." : Object.values(k.w).reduce((a, n) => a + n, 0) + " of " + STEPS * 3 + " parts are done."), campReady(c) ? "e" : "n"); });
void vName2;
