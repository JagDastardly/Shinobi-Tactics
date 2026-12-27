/* Clans, villages and worlds that a player has made on the main menu (modals/makers.jsx).
     shelf()              what is kept: { clans, villages, worlds }. keep(s) writes it. Nothing in it is trusted: every part is put right by mend...
     worldFor(id)         the world with this id as a life takes it along (c.madeWorld), or null for the world of the story
     wear(made, clans)    makes the lists of the game fit that world: VILLAGES, CLANS, CULTURE and everything else that is kept by village.
                          It puts everything back first, so two lives in different worlds can be opened one after the other
     adopt(c, d)          a new life begins in a clan that somebody has made. From then on it is a clan somebody founded, like after an heir
   A village that is new takes everything it has not decided from the village it lives like, with the names changed.
   wear() is called by world() in core/home.js, which runs before anything is drawn, and before a life begins or is read. */
import { CLANS, SHUT, VILLAGES } from "../data/villages.js";
import { CULTURE, VALUES } from "../data/customs.js";
import { VILLAGE_FOUNDED, snowStands } from "../data/founded.js";
import { DRESS, MOOD } from "../data/cultures.js";
import { F_BY, M_BY } from "../data/cultureNames.js";
import { MARKS } from "../data/marks.js";
import { WORK, PLACES } from "../data/contracts.js";
import { JOINED, NATURE_OF, partsOf } from "../data/natures.js";
import { mendBuilt } from "../data/builds.js";
import { BLOOD_COLOURS, CRESTS, IRISES } from "../data/blood.js";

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

/* ---------- putting things right ---------- */
const word = (s, n) => String(s === undefined || s === null ? "" : s).replace(/[^A-Za-z\u00C0-\u017F'\- ]/g, "").replace(/\s+/g, " ").trim().slice(0, n), has = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k), some = (l, all, n) => [...new Set((Array.isArray(l) ? l : []).filter((x) => all.includes(x)))].slice(0, n), idOf = (x, p) => (typeof x === "string" && /^[a-z0-9]{2,20}$/.test(x) ? x : p + Math.random().toString(36).slice(2, 9));
const three = (l) => some(l, CARES, 3).concat(CARES).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
const KINDS = { dojutsu: ["read", "pierce", "bind", "burn", "copy", "warp", "gravity", "sever", "foresee", "command"], release: ["crush", "corrode", "freeze", "shield"], body: ["blade", "harden", "surge", "regrow"], sensory: ["track", "invade", "drain", "warp"] };
const TAKEN = () => BASE.clans.concat(["Civilian-born", "__random"]);
export const nameTaken = (n) => TAKEN().some((x) => x.toLowerCase() === word(n, 24).toLowerCase());
export function mendClan(k) {
  if (!k || typeof k !== "object") return null; const kind = has(KINDS, k.kind) ? k.kind : "dojutsu", good = some(k.good, SKILLS, 2); SKILLS.forEach((s) => { if (good.length < 2 && !good.includes(s)) good.push(s); });
  let name = word(k.name, 24); if (!name || nameTaken(name)) name = (name || "New") + " House"; name = name.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ").slice(0, 24);
  return { id: idOf(k.id, "c"), name, blood: word(k.blood, 40) || name + " Art", kind, power: KINDS[kind].includes(k.power) ? k.power : KINDS[kind][0], good, ...(JOINED.includes(k.rel) ? { nats: partsOf(k.rel).slice(), rel: k.rel } : { nats: some(k.nats, BASICS, 1) }), crest: has(CRESTS, k.crest) ? k.crest : "moon", colour: BLOOD_COLOURS.includes(k.colour) ? k.colour : BLOOD_COLOURS[0], iris: has(IRISES, k.iris) ? k.iris : "petal", old: [0, 2, 4].includes(k.old) ? k.old : 0 };
}
export function mendVillage(v) {
  if (!v || typeof v !== "object") return null; const like = BASE.villages.includes(v.like) ? v.like : "konoha"; let name = word(v.name, 20).replace(/ /g, "") || "Tsukigakure"; name = name.charAt(0).toUpperCase() + name.slice(1); if (BASE.names.some((n) => n.toLowerCase() === name.toLowerCase())) name = "New" + name.toLowerCase();
  /* one that came to be during a life has a year of its own, and a reason */
  const y = Number.isInteger(v.y) && v.y > 850 && v.y < 1200 ? { y: v.y, why: String(v.why || "").replace(/[<>&"\\\u0000-\u001f]/g, "").slice(0, 200) } : {};
  const built = mendBuilt(v.built);
  return { ...y, ...(built ? { built } : {}), id: idOf(v.id, "v"), name, kage: word(v.kage, 18) || "Village Head", like, spot: has(SPOTS, v.spot) ? v.spot : "rivers", when: has(WHEN, v.when) ? v.when : "first", cares: three(v.cares || CULTURE[like].cares), sign: has(SIGNS, v.sign) ? v.sign : "sun", colour: BLOOD_COLOURS.includes(v.colour) ? v.colour : BLOOD_COLOURS[4], bias: BASICS.includes(v.bias) ? v.bias : "Water" };
}
export const MODES = ["chronicle", "sandbox", "historical", "saga", "legend"];
export function mendWorld(w) {
  if (!w || typeof w !== "object") return null; const o = { id: idOf(w.id, "w"), n: String(w.n || "").replace(/[<>&"\\\u0000-\u001f]/g, "").trim().slice(0, 30) || "My World", sim: MODES.includes(w.sim) ? w.sim : "chronicle", villages: [], move: {}, gone: [], cares: {} }, spots = new Set();
  (Array.isArray(w.villages) ? w.villages : []).map(mendVillage).filter(Boolean).forEach((v) => { if (o.villages.length < INSIDE && !spots.has(v.spot) && !o.villages.some((q) => q.id === v.id || q.name === v.name)) { spots.add(v.spot); o.villages.push(v); } });
  const homes = BASE.villages.concat(o.villages.map((v) => v.id)), may = BASE.clans.filter((n) => !NEEDED.includes(n)); Object.entries(w.move && typeof w.move === "object" ? w.move : {}).forEach(([n, v]) => { if (may.includes(n) && homes.includes(v)) o.move[n] = v; });
  o.gone = some(w.gone, may, may.length); Object.entries(w.cares && typeof w.cares === "object" ? w.cares : {}).forEach(([v, l]) => { if (BASE.villages.includes(v)) o.cares[v] = three(l); }); return o;
}

/* ---------- the shelf ---------- */
let mem = null;
export function shelf() { let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; } s = s || mem || {}; const l = (k, f) => (Array.isArray(s[k]) ? s[k] : []).slice(0, MOST[k]).map(f).filter(Boolean); const out = { clans: l("clans", mendClan), villages: l("villages", mendVillage), worlds: l("worlds", mendWorld) };
  /* what came without a number of its own gets one, and keeps it */
  if (["clans", "villages", "worlds"].some((k) => out[k].some((x) => !(s[k] || []).some((y) => y && y.id === x.id)))) keep(out); return out; }
export function keep(s) { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
export const worldFor = (id) => (id ? shelf().worlds.find((w) => w.id === id) || null : null);

/* ---------- the lists of the game ---------- */
/* others put their own lists here: tables(VSHORT, LAND_POP, ...). Each is an object by village */
const TABLES = [VILLAGE_FOUNDED, DRESS, MOOD, F_BY, M_BY, CULTURE, MARKS, WORK]; export const tables = (...t) => TABLES.push(...t);
const NEXT = []; export const neighbors = (t) => NEXT.push(t);
const SEATS = []; export const seatsOf = (t) => SEATS.push(t);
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
  const L = FIRSTV[v.like], [land, x, y, next] = SPOTS[v.spot], cut = v.name.replace(/gakure$/i, ""), swap = (t) => t.split(L.name).join(v.name).split(L.kage).join(v.kage).split(L.land).join(land);
  add(VILLAGES, { ...L, id: v.id, name: v.name, short: cut, land, kage: v.kage, accent: v.colour, bias: v.bias, hidden: "a hidden village in the " + land, d: v.why || "A village in the " + land + ". People there live much like in " + L.name + ".", made: true });
  TABLES.forEach((t) => { if (Object.prototype.hasOwnProperty.call(t, v.like) && t[v.like] !== undefined) put(t, v.id, other(t[v.like], swap)); });
  put(VILLAGE_FOUNDED, v.id, v.y || WHEN[v.when][0]); put(CULTURE, v.id, { ...other(CULTURE[v.like], swap), cares: v.cares.slice() }); put(MARKS, v.id, SIGNS[v.sign][1]);
  SEATS.forEach((t) => put(t, v.id, [27, 31, 25, 29, 28].map((n) => ({ id: null, term: n }))));
  NEXT.forEach((t) => { put(t, v.id, next.slice()); next.forEach((n) => { if (t[n]) put(t, n, t[n].concat([v.id])); }); }); SPOT_ON.forEach((t) => put(t, v.id, [x, y]));
  PLACES.forEach((p) => { if (p.lands && p.lands.includes(v.like)) put(p, "lands", p.lands.concat([v.id])); });
}
/* a clan that is being chosen for a new life. Later the life carries it (c.myClan), and it is not in the list any more */
const shown = (k) => ({ n: k.name, v: "any", kg: k.blood, b: { [k.good[0]]: 8, [k.good[1]]: 6 }, s: "A clan that you have made", d: "You made this clan yourself. Its bloodline is called " + k.blood + ", and nobody else has it." + (k.old ? " It is " + (k.old > 2 ? "an old family with a compound that several generations have built" : "in its third generation") + "." : " It has only just begun, and you belong to its first children."), how: ["Your own", "Your bloodline"], col: k.colour, made: k });
/* what has changed in the world during a life lies on top of the world it began in: c.risen = { villages, move }, see systems/newHomes.js */
export const worldOf = (c) => {
  const a = (c && c.madeWorld) || null, b = (c && c.risen) || null, early = history(c), none = !b || (!(b.villages || []).length && !Object.keys(b.move || {}).length); if (none && !Object.keys(early).length) return a;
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
  SHUT.clear(); if (made) { made.gone.forEach((n) => SHUT.add(n)); /* somebody has put another village into the Land of Snow, and there is only room for one */ if (made.villages.some((v) => v.spot === "snow" && !v.y)) { const i = VILLAGES.findIndex((v) => v.id === "yuki"); if (i >= 0) { const [was] = VILLAGES.splice(i, 1); undo.push(() => VILLAGES.splice(i, 0, was)); } } made.villages.forEach(found); Object.entries(made.move).forEach(([n, v]) => { const k = CLANS.find((x) => x.n === n); if (!k) return; put(k, "v", v); if (k.first && k.first[0] === v) put(k, "d", k.first[1]); }); Object.entries(made.cares).forEach(([v, l]) => { if (CULTURE[v]) put(CULTURE, v, { ...CULTURE[v], cares: l.slice() }); }); }
  (clans || []).forEach((k) => { add(CLANS, shown(k)); if (k.nats.length) put(NATURE_OF, k.name, k.nats.slice()); });
}
/* the world of a life has changed while it is open */
export const refresh = (c) => wear(worldOf(c), last[1]);
/* do something in the world of a life, and come back */
export function within(c, f) { const was = last; wear(worldOf(c)); try { return f(); } finally { wear(...was); } }
/* the name of the place somebody lives in, also when that life is not open */
export const placeIn = (c, vid) => ((worldOf(c) || {}).villages || []).find((v) => v.id === vid) || null;
/* a new life in a clan that somebody has made. Call it when the people of the clan are there */
export function adopt(ch, d, cost, stage) {
  const l = (ch.clanMembers || {})[d.name] || [], head = (ch.clanHeads || {})[d.name] || (l[0] || {}).name;
  ch.myClan = { name: d.name, founded: ch.birthYear - 9 - d.old * 26, land: ch.land, good: d.good.slice(), crest: d.crest, heirs: d.old + 1, headIsYou: false, regent: head, members: l, kg: { name: d.blood, kind: d.kind, power: d.power, colour: d.colour, stage, cost, ways: stage ? ["deep"] : [], iris: d.iris, nats: d.nats.slice(), ...(d.rel ? { rel: d.rel } : {}), look: null } };
  ch.clan = d.name; ch.kg = d.blood; ch.eye = null; ch.family = d.name; if (d.old) ch.house = { rooms: d.old > 2 ? { hearth: 2, library: 1, dojo: 1, shrine: 1 } : { hearth: 1, dojo: 1 }, log: [], gen: 0, own: true, y0: ch.myClan.founded };
}
export const homeAtFirst = (n) => BASE.home[n];

const list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
const nameOf = (w, v) => (w.villages.find((x) => x.id === v) || {}).name || BASE.names[BASE.villages.indexOf(v)];
/* what is different in a world, in whole sentences */
export function tellWorld(w) {
  const o = [], m = Object.entries(w.move).filter(([n, v]) => BASE.home[n] !== v && !w.gone.includes(n)); if (w.villages.length) o.push(list(w.villages.map((v) => v.name)) + (w.villages.length > 1 ? " exist" : " exists") + " here."); if (m.length) o.push(list([...new Set(m.map((q) => q[1]))].map((v) => "the " + list(m.filter((q) => q[1] === v).map((q) => q[0])) + " live in " + nameOf(w, v))).replace(/^t/, "T") + "."); if (w.gone.length) o.push("The " + list(w.gone) + " have been destroyed.");
  const c = Object.entries(w.cares).filter(([v, l]) => l.join() !== FIRST[v].join()); if (c.length) o.push(list(c.map(([v]) => nameOf(w, v))) + (c.length > 1 ? " care" : " cares") + " about other things than in the story."); return o.join(" ") || "Nothing is different from the story yet.";
}
export const carePlain = (v) => FIRST[v];
