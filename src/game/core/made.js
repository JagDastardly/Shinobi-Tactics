/* Clans, villages and worlds that a player has made on the main menu (modals/makers.jsx).
     shelf()              what is kept: { clans, villages, worlds }. keep(s) writes it. Nothing in it is trusted: every part is put right by mend...
     worldFor(id)         the world with this id as a life takes it along (c.madeWorld), or null for the world of the story
     wear(made, clans)    makes the lists of the game fit that world: VILLAGES, CLANS, CULTURE and everything else that is kept by village.
                          It puts everything back first, so two lives in different worlds can be opened one after the other
     adopt(c, d)          a new life begins in a clan that somebody has made. From then on it is a clan somebody founded, like after an heir
   A village that is new takes everything it has not decided from the village it lives like, with the names changed.
   wear() is called by world() in core/home.js, which runs before anything is drawn, and before a life begins or is read. */
import { fromStore } from "./american.js";
import { familyOf, mendKin } from "../data/kinLooks.js";
import { mendRel } from "./clanRel.js";
import { CLANS, SHUT, VILLAGES } from "../data/villages.js";
import { CULTURE, VALUES } from "../data/customs.js";
import { VILLAGE_FELL, VILLAGE_FOUNDED, snowStands } from "../data/founded.js";
import { DRESS, FAMILY, MOOD } from "../data/cultures.js";
import { F_BY, M_BY } from "../data/cultureNames.js";
import { MARKS } from "../data/marks.js";
import { WORK, PLACES } from "../data/contracts.js";
import { NATURE_OF } from "../data/natures.js";
import { mendBuilt } from "../data/builds.js";
import { CALLINGS, POWERS, powerOf } from "../data/powers.js";
import { BEASTS } from "../data/beasts.js";
import { DISPUTES, GOODS } from "../data/disputes.js";
import { BLOOD_COLORS, IRISES, crestOf, crestWord, PRICES, pricesFor } from "../data/blood.js";
import { mendEye, setEyesOf } from "../data/ownEyes.js";
import { EMBLEMS, plateMark } from "../data/emblems.js";
import { chosen, mendFilm } from "../data/clanFilm.js";
import { firstName } from "./text.js";

export const KEY = "shinobiLife.makers.v1", MOST = { clans: 12, villages: 8, worlds: 8 }, INSIDE = 4;
const BASICS = ["Fire", "Wind", "Lightning", "Earth", "Water"], SKILLS = ["nin", "tai", "gen", "cha", "con", "spd", "str", "int"], CARES = Object.keys(VALUES);
/* where there is room for another village: [the country, x, y on the map, its neighbors] */
export const SPOTS = { rivers: ["Land of Rivers", 385, 425, ["suna", "ame", "konoha"]], tea: ["Land of Tea", 480, 515, ["konoha", "uzu"]], snow: ["Land of Snow", 655, 70, ["kumo", "taki", "yu"]], bears: ["Land of Bears", 268, 505, ["suna"]] };
/* a country with a way of life of its own: whoever founds a village there lives like this. The Land of Snow has the clothes, faces, names and customs of Yukigakure */
export const lifeIn = (spot) => (spot === "snow" ? "yuki" : null);
/* the country somebody means when they write one down themselves */
export const spotFor = (land) => { const t = String(land || "").toLowerCase(); return /snow|ice|winter|frost/.test(t) ? "snow" : Object.keys(SPOTS).find((k) => t.replace(/^land of /, "").startsWith(k.slice(0, 4))) || null; };
/* when it is founded */
export const WHEN = { first: [893, "With the first villages, in 893"], wars: [941, "After the first great war, in 941"], late: [974, "After the third great war, in 974"] };
/* clans that the story needs where they are, because their people become Kage or because the story is about them */
export const NEEDED = ["Otsutsuki", "Senju", "Uchiha", "Sarutobi", "Hatake", "Uzumaki", "Sabaku", "Terumi"];
const ring = (r, n) => Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * 6.2832) * r, Math.sin((i / n) * 6.2832) * r]);
/* marks for the headband. Our own, as in data/marks.js */
export const SIGNS = {
  sun: ["Sun", { d: "a sun", w: 0.18, l: [ring(0.42, 20), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * 6.2832; return [[Math.cos(a) * 0.62, Math.sin(a) * 0.62], [Math.cos(a) * 0.96, Math.sin(a) * 0.96]]; })] }],
  moon: ["Moon", { d: "a moon", w: 0.18, l: [Array.from({ length: 21 }, (_, i) => { const a = 0.9 + (i / 20) * 4.5; return [Math.cos(a) * 0.86, Math.sin(a) * 0.86]; }).concat(Array.from({ length: 15 }, (_, i) => { const a = 4.75 - (i / 14) * 3.2; return [0.36 + Math.cos(a) * 0.68, -0.02 + Math.sin(a) * 0.72]; }), [[0.535, 0.674]])] }],
  mountain: ["Mountain", { d: "a mountain", w: 0.2, l: [[[-0.96, 0.78], [-0.1, -0.84], [0.32, -0.08], [0.52, -0.36], [0.98, 0.78], [-0.96, 0.78]]] }],
  river: ["River", { d: "a river", w: 0.2, l: [-0.56, 0, 0.56].map((y) => Array.from({ length: 17 }, (_, i) => [-0.94 + i * 0.1175, y + Math.sin(i * 0.785) * 0.18])) }],
  bolt: ["Lightning", { d: "lightning", w: 0.14, l: [], f: [[[0.3, -0.98], [-0.62, 0.16], [-0.06, 0.12], [-0.3, 0.98], [0.62, -0.18], [0.06, -0.14]]] }],
  gate: ["Gate", { d: "a gate", w: 0.2, l: [[[-0.96, -0.72], [0.96, -0.72]], [[-0.78, -0.3], [0.78, -0.3]], [[-0.52, -0.72], [-0.56, 0.9]], [[0.52, -0.72], [0.56, 0.9]]] }],
  snow: ["Snowflake", { d: "a snowflake", w: 0.16, l: [0, 1, 2].flatMap((i) => { const a = (i / 3) * 3.1416 + 0.5236, c = Math.cos(a), s = Math.sin(a), arm = (k) => [[c * 0.5 * k - s * 0.26, s * 0.5 * k + c * 0.26], [c * 0.72 * k, s * 0.72 * k], [c * 0.5 * k + s * 0.26, s * 0.5 * k - c * 0.26]]; return [[[-c * 0.96, -s * 0.96], [c * 0.96, s * 0.96]]]; }) }],
  wheel: ["Wheel", { d: "a wheel", w: 0.17, l: [ring(0.88, 24), ring(0.26, 14), ...[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * 6.2832; return [[Math.cos(a) * 0.3, Math.sin(a) * 0.3], [Math.cos(a) * 0.86, Math.sin(a) * 0.86]]; })] }],
};

Object.entries(EMBLEMS).forEach(([k, [n, , e]]) => { if (!SIGNS[k]) SIGNS[k] = [n, plateMark(e, n)]; });
/* a village that you found yourself wears one of these: c.founded.sign */
Object.entries(SIGNS).forEach(([k, [, m]]) => { MARKS["sign:" + k] = m; });

/* ---------- putting things right ---------- */
const word = (s, n) => String(s === undefined || s === null ? "" : s).replace(/[^A-Za-z\u00C0-\u017F'\- ]/g, "").replace(/\s+/g, " ").trim().slice(0, n), has = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k), some = (l, all, n) => [...new Set((Array.isArray(l) ? l : []).filter((x) => all.includes(x)))].slice(0, n), idOf = (x, p) => (typeof x === "string" && /^[a-z0-9]{2,20}$/.test(x) ? x : p + Math.random().toString(36).slice(2, 9));
const three = (l) => some(l, CARES, 3).concat(CARES).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
const KINDS = {}; Object.values(POWERS).forEach((p) => { (KINDS[p.kind] = KINDS[p.kind] || []).push(p.id); });
const TAKEN = () => BASE.clans.concat(["Civilian-born", "__random"]);
export const nameTaken = (n) => TAKEN().some((x) => x.toLowerCase() === word(n, 24).toLowerCase());
/* the parts of a bloodline that came with Update 23: what the family uses it for, what it asks for, and the names of its techniques. A family from before keeps what it had */
export function bloodParts(k, kind) {
  const names = Array.isArray(k.names) ? [0, 1, 2].map((i) => word(k.names[i], 26)) : null, cost = has(PRICES, k.cost) && pricesFor(kind).includes(k.cost) ? k.cost : null;
  return { ...(has(CALLINGS, k.calling) ? { calling: k.calling } : {}), ...(cost ? { cost } : {}), ...(cost === "weak" ? { weakTo: BASICS.includes(k.weakTo) ? k.weakTo : "Lightning" } : {}), ...(k.v === 2 ? { v: 2 } : {}), ...(names && names.some(Boolean) ? { names } : {}) };
}
export function mendClan(k) {
  if (!k || typeof k !== "object") return null; const kind = has(KINDS, k.kind) ? k.kind : "dojutsu", good = some(k.good, SKILLS, 2); SKILLS.forEach((s) => { if (good.length < 2 && !good.includes(s)) good.push(s); });
  let name = word(k.name, 24); if (!name || nameTaken(name)) name = (name || "New") + " House"; name = name.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ").slice(0, 24);
  const o = { id: idOf(k.id, "c"), name, blood: word(k.blood, 40) || name + " Art", kind, power: KINDS[kind].includes(k.power) ? k.power : KINDS[kind][0], good, ...mendRel(k, k.old, kind), crest: typeof k.crest === "string" ? crestWord(crestOf(k.crest)) : "moon", color: BLOOD_COLORS.includes(k.color) ? k.color : BLOOD_COLORS[0], iris: has(IRISES, k.iris) ? k.iris : "petal", ...(kind === "dojutsu" && k.eye ? { eye: mendEye(k.eye) } : {}), old: [0, 2, 4].includes(k.old) ? k.old : 0, kin: mendKin(k.kin, name), ...bloodParts(k, kind) }; const film = chosen(k.film); return film ? { ...o, film } : o;
}
export function mendVillage(v) {
  if (!v || typeof v !== "object") return null; const like = BASE.villages.includes(v.like) ? v.like : "konoha"; let name = word(v.name, 20).replace(/ /g, "") || "Tsukigakure"; name = name.charAt(0).toUpperCase() + name.slice(1); if (BASE.names.some((n) => n.toLowerCase() === name.toLowerCase())) name = "New" + name.toLowerCase();
  /* one that came to be during a life has a year of its own, and a reason */
  const y = Number.isInteger(v.y) && v.y > 850 && v.y < 1200 ? { y: v.y, why: String(v.why || "").replace(/[<>&"\\\u0000-\u001f]/g, "").slice(0, 200) } : {};
  const built = mendBuilt(v.built);
  return { ...y, ...(built ? { built } : {}), ...(v.hunt && typeof v.hunt === "object" ? { hunt: mendHunt(v.hunt) } : {}), id: idOf(v.id, "v"), name, kage: word(v.kage, 18) || "Village Head", like, ...(BASE.villages.includes(v.ways) && v.ways !== like ? { ways: v.ways } : {}), spot: has(SPOTS, v.spot) ? v.spot : "rivers", when: has(WHEN, v.when) ? v.when : "first", cares: three(v.cares || CULTURE[like].cares), sign: has(SIGNS, v.sign) ? v.sign : "sun", color: BLOOD_COLORS.includes(v.color) ? v.color : BLOOD_COLORS[4], bias: BASICS.includes(v.bias) ? v.bias : "Water", rich: has(WARES, v.rich) ? v.rich : "timber", lacks: has(WARES, v.lacks) && v.lacks !== v.rich ? v.lacks : v.rich === "iron" ? "rice" : "iron" };
}
/* what a land can have more than enough of, and what it can lack. A village and its neighbors argue about it (data/disputes.js) */
export const WARES = { iron: "iron", rice: "rice", timber: "timber", water: "water", salt: "salt", medicine: "medicine plants", coal: "coal", fish: "fish", horses: "horses", glass: "glass", land: "farmland", steel: "steel" };
/* how two villages get on when a life begins: [the word, the number in world/friction.js] */
export const TIES = { friends: ["Friends", 4], calm: ["Calm", 16], tense: ["Tense", 44], enemies: ["Enemies", 64] };
const tieKey = (a, b) => (a < b ? a + "|" + b : b + "|" + a);
export const tieOf = (w, a, b) => ((w || {}).ties || {})[tieKey(a, b)] || null;
export const withTie = (w, a, b, k) => { const t = { ...(w.ties || {}) }; if (k) t[tieKey(a, b)] = k; else delete t[tieKey(a, b)]; return t; };
export const MODES = ["chronicle", "sandbox", "historical", "saga", "legend"];
export function mendWorld(w) {
  if (!w || typeof w !== "object") return null; const o = { id: idOf(w.id, "w"), n: String(w.n || "").replace(/[<>&"\\\u0000-\u001f]/g, "").trim().slice(0, 30) || "My World", sim: MODES.includes(w.sim) ? w.sim : "chronicle", villages: [], clans: [], move: {}, gone: [], cares: {}, ties: {}, people: w.people === false ? false : w.people === "kage" ? "kage" : true, ...(w.people === false && w.past === "own" ? { past: "own" } : {}) }, spots = new Set();
  (Array.isArray(w.villages) ? w.villages : []).map(mendVillage).filter(Boolean).forEach((v) => { if (o.villages.length < INSIDE && !spots.has(v.spot) && !o.villages.some((q) => q.id === v.id || q.name === v.name)) { spots.add(v.spot); o.villages.push(v); } });
  const homes = BASE.villages.concat(o.villages.map((v) => v.id)); (Array.isArray(w.clans) ? w.clans : []).slice(0, MOST.clans).forEach((k) => { const d = mendClan(k); if (d && homes.includes(k.home) && !o.clans.some((q) => q.id === d.id || q.name === d.name)) o.clans.push({ ...d, home: k.home }); });
  const may = BASE.clans.filter((n) => n !== "Otsutsuki" && (o.people === false || !NEEDED.includes(n))); Object.entries(w.move && typeof w.move === "object" ? w.move : {}).forEach(([n, v]) => { if (may.includes(n) && homes.includes(v)) o.move[n] = v; });
  o.gone = some(w.gone, may, may.length); Object.entries(w.cares && typeof w.cares === "object" ? w.cares : {}).forEach(([v, l]) => { if (BASE.villages.includes(v)) o.cares[v] = three(l); }); Object.entries(w.ties && typeof w.ties === "object" ? w.ties : {}).forEach(([k, t]) => { const [a, b] = k.split("|"); if (homes.includes(a) && homes.includes(b) && a < b && has(TIES, t)) o.ties[k] = t; }); return o;
}

/* ---------- the shelf ---------- */
let mem = null;
export function shelf() { let s = null; try { s = fromStore(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; } s = s || mem || {}; const l = (k, f) => (Array.isArray(s[k]) ? s[k] : []).slice(0, MOST[k]).map(f).filter(Boolean); const out = { clans: l("clans", mendClan), villages: l("villages", mendVillage), worlds: l("worlds", mendWorld) };
  /* what came without a number of its own gets one, and keeps it */
  if (["clans", "villages", "worlds"].some((k) => out[k].some((x) => !(s[k] || []).some((y) => y && y.id === x.id)))) keep(out); return out; }
export function keep(s) { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
export const worldFor = (id) => (id ? shelf().worlds.find((w) => w.id === id) || null : null);

/* ---------- the lists of the game ---------- */
/* others put their own lists here: tables(VSHORT, LAND_POP, ...). Each is an object by village */
/* the hunter-nin of a village of your own: how they work, what they are called, and their mask (data/hunterWays.js, ui/hunterMask.js) */
const HEX = /^#[0-9a-f]{6}$/i; export const mendHunt = (h) => { const m = h.mk && typeof h.mk === "object" ? h.mk : null, w = (x) => (typeof x === "string" && /^[a-z]{1,12}$/.test(x) ? x : undefined); return { way: w(h.way) || "", n: word(h.n, 28), ...(m ? { mk: { form: w(m.form) || "human", eyes: w(m.eyes) || "slit", art: w(m.art) || "none", c: HEX.test(m.c) ? m.c : "#e9ecea", m: HEX.test(m.m) ? m.m : "#4f7fa3" } } : {}) }; };
const TABLES = [VILLAGE_FOUNDED, DRESS, MOOD, F_BY, M_BY, CULTURE, MARKS, WORK]; export const tables = (...t) => TABLES.push(...t);
/* whoever wants to put something of their own into a village that a player has made: f(v, put) */ const VILL = []; export const onVillage = (f) => VILL.push(f);
/* of these, the ones that say how people live and not how they look: a village can take them from another one (v.ways) */
const CUSTOMS = new Set([CULTURE, WORK]), LOOKS = ["land", "col", "wear", "rare", "homes"]; export const customTables = (...t) => t.forEach((x) => CUSTOMS.add(x));
const NEXT = []; export const neighbors = (t) => NEXT.push(t);
const SEATS = []; export const seatsOf = (t) => SEATS.push(t);
/* A world without the people of the story can also do without its wars and disasters (past: "own"). What belongs to them is told here:
   f(put, keep). put(object, key, value) changes one thing, keep(list, test) leaves only what passes the test. Both are undone with the world */
const PAST = []; export const onPast = (f) => PAST.push(f); export const ownPast = (c) => ((c && c.madeWorld) || {}).past === "own";
const keepOnly = (l, test) => { const was = l.slice(); l.splice(0, l.length, ...was.filter(test)); undo.push(() => l.splice(0, l.length, ...was)); };
onPast((put1) => Object.keys(VILLAGE_FELL).forEach((v) => put1(VILLAGE_FELL, v, 9999)));
const SPOT_ON = []; export const mapOf = (t) => SPOT_ON.push(t);
const BASE = { clans: CLANS.map((k) => k.n), villages: VILLAGES.map((v) => v.id), names: VILLAGES.map((v) => v.name), home: Object.fromEntries(CLANS.map((k) => [k.n, k.v])) };
const FIRSTV = Object.fromEntries(VILLAGES.map((v) => [v.id, v]));
const FIRST = Object.fromEntries(BASE.villages.map((v) => [v, (CULTURE[v] || { cares: [] }).cares.slice()]));
/* the same words with other names in them, also in what a function will say */
const other = (x, f) => (typeof x === "string" ? f(x) : typeof x === "function" ? (...a) => other(x(...a), f) : Array.isArray(x) ? x.map((y) => other(y, f)) : x && typeof x === "object" && Object.getPrototypeOf(x) === Object.prototype ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === "e" ? v : other(v, f)])) : x);
let worn = "", undo = [], last = [null, null];
const put = (o, k, v) => { const was = Object.prototype.hasOwnProperty.call(o, k), old = o[k]; undo.push(() => { if (was) o[k] = old; else delete o[k]; }); o[k] = v; };
const add = (l, x) => { l.push(x); undo.push(() => { const i = l.indexOf(x); if (i >= 0) l.splice(i, 1); }); };
function found(v) {
  const L = FIRSTV[v.like], [land, x, y, next] = SPOTS[v.spot], cut = v.name.replace(/gakure$/i, ""), swapper = (O) => (t) => t.split(O.name).join(v.name).split(O.kage).join(v.kage).split(O.land).join(land), swap = swapper(L), from = v.ways || v.like, O2 = FIRSTV[from], swap2 = swapper(O2);
  add(VILLAGES, { ...L, id: v.id, name: v.name, short: cut, land, kage: v.kage, accent: v.color, bias: v.bias, hidden: "a hidden village in the " + land, d: v.why || "A village in the " + land + (v.ways ? ". People there dress and build as in " + L.name + ", and have the customs of " + O2.name + "." : ". People there live much like in " + L.name + "."), made: true });
  TABLES.forEach((t) => { const k = CUSTOMS.has(t) ? from : v.like; if (Object.prototype.hasOwnProperty.call(t, k) && t[k] !== undefined) put(t, v.id, other(t[k], CUSTOMS.has(t) ? swap2 : swap)); });
  put(VILLAGE_FOUNDED, v.id, v.y || WHEN[v.when][0]); put(CULTURE, v.id, { ...other(CULTURE[from], swap2), ...(v.ways ? other(Object.fromEntries(LOOKS.map((k) => [k, CULTURE[v.like][k]])), swap) : {}), cares: v.cares.slice() }); put(MARKS, v.id, SIGNS[v.sign][1]);
  VILL.forEach((f) => f(v, put));
  const g = WARES[v.rich], w = WARES[v.lacks]; put(GOODS, v.id, { has: g, needs: w });
  next.forEach((n) => { const O = GOODS[n]; if (!O || !FIRSTV[n]) return; const N = FIRSTV[n].name, sells = O.has.includes(firstName(w)), wants = O.needs.includes(firstName(g)); add(DISPUTES, sells ? { a: v.id, b: n, n: "the price of " + w, why: v.name + " has no " + w + " of its own, and " + N + " knows it" } : wants ? { a: v.id, b: n, n: "the " + g + " of " + v.name, why: N + " needs " + g + ", and " + v.name + " decides who gets it" } : { a: v.id, b: n, n: "the border between them", why: v.name + " and " + N + " have never agreed where the border is" }); });
  SEATS.forEach((t) => put(t, v.id, [27, 31, 25, 29, 28].map((n) => ({ id: null, term: n }))));
  NEXT.forEach((t) => { put(t, v.id, next.slice()); next.forEach((n) => { if (t[n]) put(t, n, t[n].concat([v.id])); }); }); SPOT_ON.forEach((t) => put(t, v.id, [x, y]));
  PLACES.forEach((p) => { if (p.lands && p.lands.includes(v.like)) put(p, "lands", p.lands.concat([v.id])); });
}
/* a clan that is being chosen for a new life. Later the life carries it (c.myClan), and it is not in the list any more */
const AGE = (k) => (k.old > 2 ? "It is an old family, with a compound that several generations have built." : k.old ? "It is in its third generation." : "It has only just begun, and its first children are growing up now.");
/* how it is listed with the clans of the story. home: the village where it lives in this world, or nothing for one that is only offered to a new life */
const shown = (k, home) => ({ n: k.name, v: home || "any", kg: k.blood, b: { [k.good[0]]: 8, [k.good[1]]: 6 }, s: powerOf(k).n.replace(/^./, (x) => x.toUpperCase()), d: "You made this clan yourself. Its bloodline is called " + k.blood + ", and nobody else has it. " + AGE(k), how: ["Your own", powerOf(k).t].concat(k.kin && k.kin.beast && BEASTS[k.kin.beast.k] ? [BEASTS[k.kin.beast.k].people] : []), col: k.color, made: k });
/* what has changed in the world during a life lies on top of the world it began in: c.risen = { villages, move }, see systems/newHomes.js */
export const worldOf = (c) => {
  const w0 = (c && c.madeWorld) || null, a = w0 && (w0.clans || []).length && c.myClan ? { ...w0, clans: w0.clans.filter((k) => k.name !== c.myClan.name) } : w0, b = (c && c.risen) || null, early = history(c), none = !b || (!(b.villages || []).length && !Object.keys(b.move || {}).length); if (none && !Object.keys(early).length) return a;
  const o = a || { villages: [], move: {}, gone: [], cares: {} }; return { ...o, villages: o.villages.concat((b || {}).villages || []), move: { ...early, ...o.move, ...((b || {}).move || {}) } };
};
/* where a clan lived before the story begins: the Yuki belong to Yukigakure for as long as it exists */
export const history = (c) => (snowStands(c) ? Object.fromEntries(CLANS.filter((k) => k.first).map((k) => [k.n, k.first[0]])) : {});
const KNOWN = (n) => typeof n === "string" && n.length < 30 && /^[A-Za-z' \-]+$/.test(n);
export function mendRisen(r) {
  if (!r || typeof r !== "object") return null; const w = mendWorld({ villages: r.villages }), ok = (x) => (typeof x === "number" && isFinite(x) ? Math.round(x) : 0), homes = BASE.villages.concat(w.villages.map((v) => v.id)), clean = (t, n) => String(t || "").replace(/[<>&"\\\u0000-\u001f]/g, "").slice(0, n), camps = (Array.isArray(r.camps) ? r.camps : []).filter((k) => k && has(SPOTS, k.spot)).slice(0, 4).map((k) => ({ spot: k.spot, y: ok(k.y), n: clean(k.n, 40), step: k.step === 1 ? 1 : 0, clans: (Array.isArray(k.clans) ? k.clans : []).filter(KNOWN).slice(0, 8) }));
  const move = {}; Object.entries(r.move && typeof r.move === "object" ? r.move : {}).forEach(([n, v]) => { if (BASE.clans.includes(n) && homes.includes(v)) move[n] = v; });
  return { villages: w.villages, move, camps, out: (Array.isArray(r.out) ? r.out : []).filter((o) => o && KNOWN(o.n)).slice(0, 30).map((o) => ({ n: o.n, from: clean(o.from, 40), why: ["razed", "fall", "purge", "wars"].includes(o.why) ? o.why : "wars", y: ok(o.y), ...(has(SPOTS, o.camp) ? { camp: o.camp } : {}) })), seen: (Array.isArray(r.seen) ? r.seen : []).filter((x) => typeof x === "string").map((x) => clean(x, 40)).slice(0, 80) };
}
export function wear(made, clans) {
  const key = JSON.stringify([made || null, clans || null]); if (key === worn) return; while (undo.length) undo.pop()(); worn = key; last = [made || null, clans || null];
  SHUT.clear(); if (made) { if (made.past === "own") PAST.forEach((f) => f(put, keepOnly)); made.gone.forEach((n) => SHUT.add(n)); /* somebody has put another village into the Land of Snow, and there is only room for one */ if (made.villages.some((v) => v.spot === "snow" && !v.y)) { const i = VILLAGES.findIndex((v) => v.id === "yuki"); if (i >= 0) { const [was] = VILLAGES.splice(i, 1); undo.push(() => VILLAGES.splice(i, 0, was)); } } made.villages.forEach(found); Object.entries(made.move).forEach(([n, v]) => { const k = CLANS.find((x) => x.n === n); if (!k) return; put(k, "v", v); if (k.first && k.first[0] === v) put(k, "d", k.first[1]); }); Object.entries(made.cares).forEach(([v, l]) => { if (CULTURE[v]) put(CULTURE, v, { ...CULTURE[v], cares: l.slice() }); }); }
  const here = (made && made.clans) || [], put1 = (k, home) => { add(CLANS, shown(k, home)); put(FAMILY, k.name, familyOf(k.kin)); setEyesOf(k.name, { kind: k.kind, eye: k.eye }); if (k.nats.length) put(NATURE_OF, k.name, k.nats.slice()); };
  here.forEach((k) => { put1(k, k.home); GROW.forEach((f) => f({ name: k.name, kin: k.kin, kg: bloodOf(k) })); }); (clans || []).forEach((k) => { if (!here.some((q) => q.id === k.id || q.name === k.name)) put1(k); });
}
/* a clan that lives in this world has a bloodline and techniques, also when nobody plays it. clans/founding.js puts them into the game */
const GROW = []; export const growClans = (f) => GROW.push(f);
const bloodOf = (d, cost, stage) => ({ ...(d.eye ? { eye: { ...d.eye } } : {}), name: d.blood, kind: d.kind, power: d.power, color: d.color, stage: stage === undefined ? (d.old > 2 ? 1 : 0) : stage, cost: d.cost || cost || powerOf(d).cost, ways: (stage === undefined ? d.old > 2 : stage) ? ["deep"] : [], ...bloodParts({ ...d, cost: d.cost || cost || powerOf(d).cost }, d.kind), iris: d.iris, nats: d.nats.slice(), hold: Object.fromEntries(d.nats.map((n) => [n, d.old])), ...(d.rel ? { rel: d.rel } : {}), look: null });
/* the world of a life has changed while it is open */
export const refresh = (c) => wear(worldOf(c), last[1]);
/* do something in the world of a life, and come back */
export function within(c, f) { const was = last; wear(worldOf(c)); try { return f(); } finally { wear(...was); } }
/* the name of the place somebody lives in, also when that life is not open */
export const placeIn = (c, vid) => ((worldOf(c) || {}).villages || []).find((v) => v.id === vid) || null;
/* a new life in a clan that somebody has made. Call it when the people of the clan are there */
export function adopt(ch, d, cost, stage) {
  const l = (ch.clanMembers || {})[d.name] || [], head = (ch.clanHeads || {})[d.name] || (l[0] || {}).name;
  ch.myClan = { name: d.name, founded: ch.birthYear - 9 - d.old * 26, land: ch.land, good: d.good.slice(), crest: d.crest, heirs: d.old + 1, headIsYou: false, regent: head, members: l, kin: mendKin(d.kin, d.name), kg: bloodOf(d, cost, stage), film: mendFilm(d.film, d) };
  if (d.rel) ch.blood = { [d.rel]: d.old ? 1 + d.old / 2 : 0 }; ch.clan = d.name; ch.kg = d.blood; ch.eye = null; ch.family = d.name; if (d.old) ch.house = { rooms: d.old > 2 ? { hearth: 2, library: 1, dojo: 1, shrine: 1 } : { hearth: 1, dojo: 1 }, log: [], gen: 0, own: true, y0: ch.myClan.founded };
}
export const homeAtFirst = (n) => BASE.home[n];
/* where a clan lives in a world when a life begins there in this year */
export const homeIn = (world, n, year) => ((world || {}).move || {})[n] || history({ year })[n] || BASE.home[n];
/* Clans that live somewhere else, and could have moved to a village before a life begins there. story: whether the people of the story live in this world */
export const elsewhere = (vid, world, story, year) => CLANS.filter((k) => !k.made && !k.celestial && k.n !== "Civilian-born" && !((world || {}).gone || []).includes(k.n) && !(vid === "uzu" && k.n === "Uzumaki") && !(story && NEEDED.includes(k.n))).map((k) => ({ n: k.n, from: homeIn(world, k.n, year) })).filter((k) => k.from !== vid);
/* what a new life has to write down so that the clan lives in its village: c.risen */
export const movedHere = (n, vid) => ({ villages: [], move: { [n]: vid }, out: [], camps: [], seen: [] });

const list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
const nameOf = (w, v) => (w.villages.find((x) => x.id === v) || {}).name || BASE.names[BASE.villages.indexOf(v)];
/* what is different in a world, in whole sentences */
export function tellWorld(w) {
  const o = [], m = Object.entries(w.move).filter(([n, v]) => BASE.home[n] !== v && !w.gone.includes(n)); if (w.villages.length) o.push(list(w.villages.map((v) => v.name)) + (w.villages.length > 1 ? " exist" : " exists") + " here."); if (m.length) o.push(list([...new Set(m.map((q) => q[1]))].map((v) => "the " + list(m.filter((q) => q[1] === v).map((q) => q[0])) + " live in " + nameOf(w, v))).replace(/^t/, "T") + "."); if ((w.clans || []).length) o.push(list([...new Set(w.clans.map((k) => k.home))].map((v) => "the " + list(w.clans.filter((k) => k.home === v).map((k) => k.name)) + " live in " + nameOf(w, v))).replace(/^t/, "T") + ". You have made " + (w.clans.length > 1 ? "these clans" : "this clan") + " yourself."); if (w.gone.length) o.push("The " + list(w.gone) + " have been destroyed.");
  const c = Object.entries(w.cares).filter(([v, l]) => l.join() !== FIRST[v].join()); if (c.length) o.push(list(c.map(([v]) => nameOf(w, v))) + (c.length > 1 ? " care" : " cares") + " about other things than in the story."); const T = Object.entries(w.ties || {}), say = (k, f) => { const l = T.filter(([, t]) => k.includes(t)).map(([q]) => q.split("|").map((v) => nameOf(w, v)).join(" and ")); if (l.length) o.push(f(l)); }; say(["enemies", "tense"], (l) => list(l) + " do not get on."); say(["friends"], (l) => list(l) + " are friends."); if (w.people === false) o.push("Nobody from the story lives here" + (w.past === "own" ? ", and none of its wars and disasters happen." : ".")); if (w.people === "kage") o.push("Only the Kage are those of the story."); return o.join(" ") || "Nothing is different from the story yet.";
}
export const carePlain = (v) => FIRST[v];

/* ---------- giving one to somebody else ----------
   A clan, a village or a world as one line of text. Reading one back trusts nothing in it: it goes through the same mend... as everything else */
const MENDS = { clans: mendClan, villages: mendVillage, worlds: mendWorld }, SIGN = "ST1.";
export function toText(kind, x) { const { id, ...rest } = x; void id; return SIGN + globalThis.btoa(encodeURIComponent(JSON.stringify([kind, rest]))); }
export function fromText(t) { try { const s = String(t || "").replace(/\s+/g, ""); if (!s.startsWith(SIGN) || s.length > 60000) return null; const [kind, x] = fromStore(decodeURIComponent(globalThis.atob(s.slice(SIGN.length)))); if (!Object.prototype.hasOwnProperty.call(MENDS, kind)) return null; const m = MENDS[kind](x); return m ? [kind, m] : null; } catch (e) { return null; } }
