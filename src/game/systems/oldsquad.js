/* The people whom somebody already knows when you play on as them. An heir of twenty-two used to have a rank, techniques and nobody beside them: no squad, no teacher, and no way to get one.
   Now whoever has been a Genin has had two teammates and a Jonin, as everybody else, and things that they went through together (data/shared.js).
   Where it fits, they belong to people whom the family knows: the teacher was in the squad of your mother, and a teammate is the son of somebody who went to the Academy with her.
     formerSquad(nc, old, kid)   makes them. old is the life before, or null when an older save is mended (core/migrate.js)
     squadLine(c)                one or two sentences about who they are
     askBlock(c), newSquad(c, L) whoever has nobody left can ask for a new squad. askBlock says why not */
import { own } from "../core/ids.js";
import { P, cl, givenName, newName, pick, roll, rr } from "../core/helpers.js";
import { placeOf } from "../core/facts.js";
import { hasTime, spendTime } from "../core/time.js";
import { firstName } from "../core/text.js";
import { NAMED_ID_BY_NAME, TT, eraOf } from "../data/shinobi.js";
import { CAUSES, IS_PER } from "../data/cell.js";
import { SHARED } from "../data/shared.js";
import { tie, web } from "../core/web.js";
import { cellOf, ensureCell, mindOf, newCell, postFor, withClans, wrong } from "./cell.js";
import { everyPeer } from "./peers.js";
import { slateHangs } from "./register.js";
import { ask, onYear, provide } from "./registry.js";

const live = (p) => !!p && p.alive !== false && !p.dead, G = (p) => p.gender || p.g || "m", born = (o, p) => p.b || p.by || (typeof p.age === "number" ? o.year - p.age : o.birthYear || o.year - o.age);
const sur = (n) => String(n || "").split(" ").slice(1).join(" "), story = (p) => !!(p.id || p.canon || NAMED_ID_BY_NAME[p.name]);
const parentWord = (old) => (old.gender === "f" ? "mother" : "father");
/* people of the life before who could have taught somebody that year: Jonin of the village, old enough and not too old */
function teachers(old, y) {
  const out = [], put = (p, how) => { if (!p || !p.name || story(p) || p.rogue || ["rogue", "held", "away", "lost", "out"].includes(p.st) || (p.rank || 0) < 4 || (p.vid && p.vid !== old.village) || out.some((x) => x.p.name === p.name)) return; const b = born(old, p), a = y - b; if (a < 23 || a > 54 || (!live(p) && !(p.diedY && p.diedY >= y + 3))) return; if (old.spouse && old.spouse.name === p.name) return; out.push({ p, b, how }); };
  (old.team || []).forEach((p) => put(p, "had been in the same squad as")); (old.formerStudents || []).forEach((p) => put(p, "had been a student of")); everyPeer(old).forEach((p) => put(p, p.pupil ? "had been a student of" : eraOf(old).hideVillages ? "had learned to fight together with" : "had gone to the Academy with")); return out;
}
/* people of the life before whose child was born in that year. It is written down in what has happened to them, and nobody's child is given away twice (systems/pupils.js does the same) */
function parents(old, y) {
  const mine = [old.name, (old.spouse || {}).name], out = []; everyPeer(old).forEach((p) => { if (story(p) || p.pupil || p.rogue || mine.includes(p.name) || mine.includes(p.wed)) return; const x = (p.log || []).find((q) => q.k === "child" && !q.taught && Math.abs(q.y - y) <= 1); if (!x) return; const dad = G(p) === "m" ? p.name : p.wed, last = sur(dad) || sur(p.name); if (last && !out.some((q) => q.p.name === p.wed)) out.push({ p, last, x }); }); return out;
}
/* somebody who stands beside you from now on is no longer one of the people whom you only know through others */
const near = (nc, n) => { const W = web(nc); delete W.p[n]; W.had[n] = 1; };
function shared(nc, p, who, y0, n, said) {
  const exam = !eraOf(nc).hideVillages, now = nc.year, left = now - y0, made = ((nc.facts || []).find((f) => f.k === "rank" && f.r === 3) || {}).y; if (left < 1) return; const l = SHARED.filter((x) => x.who === who && !said.includes(x.t) && x.at[0] < left && (!x.exam || exam) && (!x.ok || x.ok(nc, p)) && (x.off === undefined || (made && made + x.off >= y0 && made + x.off < now)));
  for (let i = 0; i < n && l.length; i++) {
    const x = l.splice(Math.floor(Math.random() * l.length), 1)[0], y = x.off !== undefined ? made + x.off : Math.min(now - 1, y0 + rr(x.at[0], x.at[1])); said.push(x.t); nc.mem = nc.mem || {}; (nc.mem[p.name] = nc.mem[p.name] || []).push({ y, t: x.t.replace(/\{pl\}/g, placeOf(nc)), w: Math.max(-9, Math.min(9, Math.round(x.rel * 0.9 + (x.r || 0) * 0.2))), by: nc.name });
    p.rel = cl((p.rel || 50) + x.rel); if (p.f) p.f.r = cl(p.f.r + (x.r || 0)); if (x.k && CAUSES[x.k] && now - y <= 5) wrong(nc, p, x.k, 0.5); if (x.rel < 0) break;
  }
  nc.mem[p.name] = (nc.mem[p.name] || []).sort((a, b) => a.y - b.y);
}
export function formerSquad(nc, old, kid) {
  if (!nc || !nc.stats || nc.canonId || nc.rogue || nc.rank < 2 || nc.age < 12 || nc.cell || (nc.team || []).length) return false; if (typeof nc.birthYear !== "number") nc.birthYear = nc.year - nc.age;
  /* somebody who never went to the Academy is put into a squad now, later than everybody else */
  const late = !!kid && kid.path === "civilian", g0 = (kid && kid.grad ? kid.grad : 0) - nc.birthYear, y0 = late ? nc.year : Math.min(nc.year, nc.birthYear + (g0 >= 7 && g0 <= 15 ? g0 : 12)), years = nc.year - y0, t = [], said = [];
  for (let i = 0; i < 2; i++) { const g = roll(50) ? "m" : "f"; t.push({ name: newName(nc, g, t), gender: g, rel: rr(46, 62), alive: true }); } nc.team = t; ask("squadOfThree", nc);
  if (!t.some((p) => p.mind) && old) { const l = parents(old, nc.birthYear); t.forEach((p) => { if (!l.length || !roll(52)) return; const x = l.splice(Math.floor(Math.random() * l.length), 1)[0]; x.x.taught = 1; const n = own(givenName(p.gender, [nc.name].concat(t.map((q) => q.name)).map(firstName)) + " " + x.last); p.name = n; p.of = x.p.name; mindOf(nc, p); tie(nc, n, x.p.name, "family", firstName(n) + " is the " + (p.gender === "f" ? "daughter" : "son") + " of " + x.p.name + ", whom your " + parentWord(old) + " has known since they were young", { y: nc.birthYear, h: 0 }); }); }
  withClans(nc); t.forEach((p) => { const m = mindOf(nc, p), a = nc.age; p.per = IS_PER[m.temper]; p.rank = a < 14 ? 2 : a < 18 ? (roll(48) ? 3 : 2) : a < 24 ? (roll(86) ? 3 : 2) : roll(38 + m.tal * 2) ? 4 : 3; near(nc, p.name); });
  /* the squad itself, which has often ended by now */
  const until = y0 + rr(3, 5); nc.cell = { since: y0, until, over: null, tension: null, picked: years > 2, had: 1 }; if (nc.year > until) { nc.cell.over = { y: until, why: "years" }; t.forEach((p) => { p.post = postFor(nc, p); p.free = true; }); }
  /* the teacher. In Kirigakure nobody had one for many years */
  if (!(nc.village === "kiri" && slateHangs({ ...nc, year: y0 }))) {
    const l = old ? teachers(old, y0) : [], x = l.length && roll(72) ? pick(l) : null, g = x ? G(x.p) : roll(50) ? "m" : "f", b = x ? x.b : y0 - rr(26, 41), gone = x ? !live(x.p) : roll(Math.max(0, nc.year - until) * 0.8 + Math.max(0, nc.year - b - 60) * 2);
    nc.sensei = { name: x ? x.p.name : newName(nc, g, t), gender: g, rel: rr(48, 64), b, age: nc.year - b, alive: !gone, rank: Math.max(4, (x && x.p.rank) || 4), ...(x && x.p.mind ? { mind: JSON.parse(JSON.stringify(x.p.mind)) } : x && x.p.temper ? { temper: x.p.temper, per: IS_PER[x.p.temper] } : {}), ...(x && x.p.look ? { look: x.p.look } : {}), ...(x && x.p.clan ? { clan: x.p.clan } : {}), ...(x ? { knew: [old.name, x.how, parentWord(old)] } : {}) };
    const m = mindOf(nc, nc.sensei); nc.sensei.per = IS_PER[m.temper]; if (gone) { nc.sensei.diedY = x ? x.p.diedY : rr(Math.min(nc.year, until), nc.year); nc.sensei.how = (x && x.p.how) || (nc.sensei.diedY - b > 62 ? "died at " + (nc.sensei.diedY - b) : "was killed on a mission near " + placeOf(nc)); } near(nc, nc.sensei.name);
  }
  ensureCell(nc); t.forEach((p) => shared(nc, p, "mate", y0, years >= 4 ? rr(1, 2) : 1, said)); if (nc.sensei) shared(nc, nc.sensei, "sensei", y0, years >= 3 && roll(50) ? 2 : 1, said); return true;
}
export function squadLine(c) {
  const [a, b] = c.team || []; if (!a || !b) return ""; const S = c.sensei, on = !(c.cell || {}).over, w = String(TT(c, "squad")).toLowerCase(), k = S && S.knew;
  return (on ? "You are in a " + w + " with " + a.name + " and " + b.name + "." : a.name + " and " + b.name + " were in your " + w + " until " + c.cell.over.y + ".") + (S ? " " + S.name + (on && S.alive !== false ? " teaches" : " taught") + " the three of you" + (S.alive === false ? ", and died in " + S.diedY : "") + "." + (k ? " " + (S.gender === "f" ? "She " : "He ") + k[1] + " your " + k[2] + "." : "") : "");
}
/* a life from before 23 that was handed on: the people were missing, and are there now. You are told who they are at the end of the year */
provide("oldSquad", (c) => { if ((c.lineage || []).length && c.age >= 13 && !c.sensei && formerSquad(c, null, null)) c.cell.tell = 1; });
onYear("the squad they had", (c, L) => { if (!c.cell || !c.cell.tell || c.watching || c.alive === false) return; delete c.cell.tell; const l = cellOf(c); if (l.length === 2) P(L, "You met " + l[0].name + " and " + l[1].name + " this year, who were in your " + String(TT(c, "squad")).toLowerCase() + " when you were twelve. The three of you want to do that more often.", "g"); });

/* ---------- a new squad ---------- */
export const askBlock = (c) => (c.rank < 2 || c.rank > 5 || c.rogue || c.canonId || eraOf(c).hideVillages || cellOf(c).length || (c.reg && !c.reg.done) ? "no" : c.age > 58 ? "The mission desk does not put anybody over 58 into a new squad" : c.squadY && c.year - c.squadY < 3 ? "You can ask again in " + (c.squadY + 3) : !hasTime(c, "people") ? "No People actions left this year" : null);
export function newSquad(c, L) {
  if (askBlock(c)) return false; spendTime(c, "people"); c.squadY = c.year; const lost = (c.team || []).filter((p) => p && p.alive === false), t = []; for (let i = 0; i < 2; i++) { const g = roll(50) ? "m" : "f"; t.push({ name: newName(c, g, t.concat(lost)), gender: g, rel: rr(34, 50), alive: true }); }
  c.gone = (c.gone || []).concat(lost.map((p) => ({ ...p, left: p.left || "died" }))); c.team = t; newCell(c); t.forEach((p) => { p.rank = Math.max(2, Math.min(4, c.rank - (roll(40) ? 1 : 0))); }); P(L, "The mission desk has put you into a new squad with " + t[0].name + " and " + t[1].name + ". You will have to get to know each other first.", "g"); return true;
}
