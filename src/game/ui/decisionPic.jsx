/* The picture in the window of a decision or a mission (Update 23): one low band with the country, the hour and the people who are really there.
     picOf(c, s, p)          a scene (data/decisionPics.js). s is the scene, p the person it is about
     casePic(c, q)           a step of a mission with decisions, picAt(c, key, s, step) every other window (data/missionPics.js)
     funeralPic(c, m)        the end of a life, with whoever has come (systems/mourners.js)
     picFor(c, s, p, line)   what all of them use: one line of text and one life make a picture, or null
     <DecisionPic pic label />
     pics.get(), pics.set()  "all", "big" (only where a picture belongs to the event itself, such as exams) or "none". Options, Display
   A line only says what the text says. The life adds the rest here: the country gives colors, houses, weather and clothes, whoever has a face keeps it, the dead are not there, whoever comes along on a
   mission stands beside you, so does an animal of the family, wounds are bandaged, a war can be seen on the horizon, and somebody's face and distance say what they think of you.
   When the one it is about cannot be drawn, there is no picture. */
import { UNIFORMS, dressed } from "../data/uniforms.js";
import React from "react";
import { DECISION_PICS, lineOf } from "../data/decisionPics.js";
import { MISSION_LINES } from "../data/missionPics.js";
import { VILLAGES } from "../data/villages.js";
import { drawn } from "../data/forms.js";
import { cultureLook } from "../data/cultures.js";
import { agedLook, isWoman } from "../data/looks.js";
import { VILLAGE_OF_PLACE } from "../core/facts.js";
import { placeIn } from "../core/made.js";
import { peer } from "../systems/peers.js";
import { personOf } from "../systems/scenes.js";
import { comingOf } from "../systems/party.js";
import { mugOf } from "../modals/person.jsx";
import { faceFor, lookOfLife } from "./figures.js";
import { SceneView, someLook } from "./sceneView.jsx";

const KEY = "shinobiLife.pics", hash = (t) => [...String(t)].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 9973, 7);
export const pics = { get: () => { try { return localStorage.getItem(KEY) || "all"; } catch (e) { return "all"; } }, set: (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* then it counts until the page is closed */ } } };
/* what kind of place a name stands for */
const KINDS = [[/pass|canyon|wall|terraces|gorge|ridge|glacier|cliff|stairs/i, "pass"], [/harbor|strait|island|reef|lighthouse|bay|shore|coast|shipping|waves/i, "harbor"], [/river|ford|bridge|falls|crossing/i, "river"], [/woods|forest|pines|tree|cloud road/i, "forest"], [/dunes|flats|salt road|Roran/i, "dunes"], [/springs|wells|steam|sulfur/i, "springs"], [/mine|quarry|tunnel|station/i, "mine"], [/fields|grass|gardens|Inaho/i, "fields"], [/inn/i, "inn"], [/road|border|front line|sledge/i, "post"], [/lake|flooded|mangrove/i, "marsh"]];
export const placeKind = (pl) => { const t = String(pl || ""); const k = KINDS.find(([r]) => r.test(t)); return k ? k[1] : t ? "market" : "wild"; };
/* the masks of ANBU that can be drawn. Birds get one, animals with ears the other, and everybody else the plain one */
export const maskOf = (code) => (/Crow|Falcon|Hawk|Owl|Heron/.test(code) ? "bird" : /Cat|Fox|Tiger|Dog|Hound|Wolf|Weasel|Badger/.test(code) ? "cat" : "blank");
const masked = (c, l) => ({ ...l, mask: maskOf((c.anbu || {}).code || "") });
/* somebody who is not in this life yet, but has a name in the text: the same face as in the list where you saw the name first */
const stranger = (c, s, n, g, o) => mugOf(c, n, { g: g || (isWoman(n) ? "f" : "m"), vid: s.vid, ...(o || {}) });
const small = (c, v, n, g, age) => { const l = drawn(cultureLook("child " + n, { vid: v, gender: g, rank: 1, art: c.art }), { gender: g, art: c.art, name: "child " + n, age, land: v }); return { ...agedLook(l, age), mask: "none", band: null, hat: "none", beard: "none", kid: age < 8 ? 2 : 1 }; };
const robed = (l) => ({ ...l, hairF: "bald", hairB: "none", hat: "none", top: "robe", topC: "#c9803a", carry: "none", neck: "beads", band: null });
/* a village of the game, or one that a player has made */
const known = (c, v) => VILLAGES.some((q) => q.id === v) || !!placeIn(c, v);
const by = (c, n) => (n && typeof n === "string" ? peer(c, n) || personOf(c, n) : null);
const AGE = [[/old|veteran|elder|widow/i, 68], [/mayor|monk|scholar|head/i, 57], [/jonin|hunter|engineer|doctor|captain/i, 41]];
function client(c, s, host) { const r = String(s.role || ""), nin = /jonin|hunter/i.test(r) ? 1 : 0, l = someLook(c, host, "client " + s.n, { g: isWoman(s.n) ? "f" : "m", nin, age: (AGE.find(([q]) => q.test(r)) || [0, 38])[1] }); return /monk/i.test(r) ? robed(l) : /merchant|trader/i.test(r) ? { ...l, coat: "haori", coatC: "#6b4a24", carry: "none" } : /doctor/i.test(r) ? { ...l, coat: "medic", coatC: "#f1ece0", carry: "none", band: null } : nin ? l : { ...l, carry: "none" }; }
function lookOf(c, s, p, id, host) {
  const P = c.parents || {}, mate = { a: 0, b: 1 }[id], N = (n) => { const q = by(c, n); return q ? faceFor(c, q) : n ? stranger(c, s, n) : null; };
  if (id === "me") return c.anbu && /^op:/.test(s.k || "") && !c.rogue ? masked(c, lookOfLife(c)) : lookOfLife(c);
  if (id === "p") return p ? faceFor(c, p) : s.name ? N(s.name) : null; if (id === "n") return s.n ? (by(c, s.n) ? faceFor(c, by(c, s.n)) : /^job:/.test(s.k) ? client(c, s, host) : stranger(c, s, s.n, s.g, { id: s.id || undefined, rogue: s.k === "op:hunt" || s.k === "aka:ask" ? 1 : undefined })) : null;
  if (id === "sv") return N(s.v); if (id === "q") return N(s.p); if (id === "m") return s.m && s.m.n ? N(s.m.n) : null; if (id === "vt") { const t = (c.nindo || {}).t; return t && t.name ? stranger(c, s, t.name, t.g) : null; }
  if (id === "gt" || id === "gf") { const g = ((c.web || {}).g || []).find((q) => q.id === s.g), n = g && (id === "gt" ? g.to : g.for); return n && n !== c.name ? N(n) : null; }
  if (/^f[otw]2?$/.test(id)) { const v = known(c, s.vid) ? s.vid : null, y = id[1] === "t"; return someLook(c, v || host, "side " + id + (s.pl || "") + s.y, { nin: v || y ? 1 : 0, age: y ? 13 : id === "fo2" ? 25 : 37, kid: y ? 1 : 0, g: id === "fw" || id === "ft2" ? "f" : id === "fo2" ? undefined : "m" }); }
  if (id === "k") return s.kid ? small(c, host, s.kid, s.kg || "m", s.ka || 10) : null; if (id === "o") return N(s.o || s.b || s.of || s.a); if (id === "o2") return N(s.b || s.n);
  if (mate !== undefined) { const q = (c.team || []).filter((t) => t.alive !== false && t.name !== s.name)[mate]; return q ? faceFor(c, q) : null; } if (id === "sensei") return c.sensei && c.sensei.alive !== false ? faceFor(c, c.sensei) : null;
  if (id === "mom" || id === "dad") { const q = P[id === "mom" ? "m" : "f"]; return q && q.alive !== false ? faceFor(c, q) : null; } if (id === "love") return c.spouse ? faceFor(c, c.spouse) : c.crush ? faceFor(c, c.crush) : null; if (id === "sib") return c.sibling ? faceFor(c, c.sibling) : null;
  if (id === "kid") { const k = (c.kids || []).find((q) => q.name === (s.name || s.kid)) || (c.kids || []).filter((q) => !q.dead)[0]; return k ? faceFor(c, k) : null; } const st = /^pu(\d)$/.exec(id); if (st) { const q = (c.students || []).filter((z) => !z.dead && z.alive !== false)[+st[1]]; return q ? faceFor(c, q) : null; }
  /* two of the Akatsuki, and nobody can see who they are */
  if (id === "cloak" || id === "cloak2") return { ...dressed(someLook(c, host, id + " " + c.year, { g: "m", age: id === "cloak" ? 34 : 41 }), UNIFORMS.akatsuki), hairB: "none", acc: "none", hat: id === "cloak" ? "hood" : "straw", mask: "cloth" };
  if (id === "hunter") return { ...someLook(c, host, "hunter " + (s.n || s.k), { nin: 1, age: 36 }), mask: "blank", hat: "none" };
  if (/^mask\d?$/.test(id)) return { ...someLook(c, host, id + " " + (s.n || s.k), { nin: 1, g: id === "mask2" ? "f" : undefined }), mask: ["blank", "cat", "bird"][(hash(s.k + c.year) + (+id[4] || 0)) % 3], hat: "none" };
  const J = { guard: { nin: 1, age: 34 }, guard2: { nin: 1, age: 27, g: "f" }, chief: { nin: 1, age: 52 }, man: { g: "m", age: 38 }, man2: { g: "m", age: 27 }, woman: { g: "f", age: 36 }, woman2: { g: "f", age: 25 }, old: { age: 71 }, oldw: { g: "f", age: 70 }, child: { age: 9, kid: 2 }, child2: { age: 10, kid: 2, g: "f" }, child3: { age: 7, kid: 2, g: "m" }, teen: { age: 14, kid: 1, nin: 1 }, girl: { age: 16, g: "f", kid: 1 }, boy: { age: 10, g: "m", kid: 2 }, man3: { g: "m", age: 46 }, medic: { nin: 1, age: 33, g: "f" }, merchant: { g: "m", age: 48 }, monk: { g: "m", age: 60 }, envoy: { nin: 1, age: 46 } }[id] || { age: 40 };
  const l = someLook(c, id === "envoy" ? s.vid || host : host, "pic " + id + (s.y || c.year) + (s.k || ""), J); return id === "medic" ? { ...l, coat: "medic", coatC: "#f1ece0", carry: "none" } : id === "monk" ? robed(l) : id === "merchant" ? { ...l, coat: "haori", coatC: "#6b4a24", carry: "none" } : l;
}
/* what somebody shows, when nothing is over the face. A mouth that belongs to a people, such as the teeth of the Hoshigaki, stays */
const MOOD = { glad: ["smile", 0], warm: ["gentle", 0], sad: ["frown", "worry"], angry: ["frown", "angry"], cold: ["flat", 0], sly: ["smirk", 0] }, PLAIN = ["flat", "smile", "grin", "smirk", "frown", "small", "open", "gentle", "slight", "wide", "crooked", "pout"];
/* where the mouth cannot say it, behind a mask or with fangs, the eyebrows do */
const show = (l, m) => { const M = MOOD[m]; if (!M) return l; const shut = (l.mask && l.mask !== "none") || !PLAIN.includes(l.mouth), b = M[1] || (shut && m === "cold" ? "angry" : 0); return { ...l, mouth: shut ? l.mouth : M[0], brow: b && l.brow !== "none" ? b : l.brow }; };
/* what somebody feels about you can be seen in the face and in the distance between the two of you */
const feeling = (c, p) => (!p ? null : (p.rv || {}).k === "nemesis" ? "angry" : p.shaken && c.year - p.shaken.y < 2 ? "sad" : p.rel >= 70 ? "warm" : p.rel <= 22 ? "angry" : p.rel <= 36 ? "cold" : null);
/* rooms are halls with something on the wall that says what they are for */
const ROOM = { home: "kake 500 252 112", office: "shelf 500 262 216", class: "board 500 262 250", ward: "curtain 500 284 220", shop: "noren 500 146 330", theater: "drape 0 0 1" };
/* where in the village you meet somebody: at work, and shinobi where they train */
const WORK = [[/smith|forge|weapon/, "forge"], [/farm|field|rice|garden|plant/, "fields"], [/fish|net|boat|sail|ferry/, "harbor"], [/cook|noodle|tea|inn|bath|brew/, "inn"], [/shop|merchant|sell|trade|market|tailor|potter|paint/, "market"], [/monk|temple|shrine|priest/, "shrine"], [/guard|watch|gate/, "post"]];
const spotOf = (p, seed) => { const t = p ? String(p.trade || p.job || p.role || "").toLowerCase() : "", w = t && WORK.find(([r]) => r.test(t)); return w ? w[1] : ["village", "post", "village", "river", "market"][seed % 5]; };
const TALL = { child: 205, child2: 205, child3: 190, teen: 238, k: 235, old: 235, oldw: 225, chief: 262 };
/* {id} in a line is the one of the scene */
const put = (t, s) => String(t || "").replace(/\{(\w+)\}/g, (m, k) => (s[k] === undefined ? "" : String(s[k])));
/* a line can depend on what has happened: "arc:out:2?free" counts when that is true of the scene or of the person's story */
const lineFor = (s, p, T, find) => { const f = { ...(((p || {}).arc || {}).f || {}), ...s }, q = Object.keys(T).find((k) => k.startsWith(s.k + "?") && f[k.slice(s.k.length + 1)]); return q ? T[q] : find(s.k); };
/* one line, read: "land @pl|evening|back|me 320,p 660 <|front|host|weather". ~ as a time changes with the event, ~ as a place depends on the person */
export function picFor(c, s, p, line, along) {
  const raw = line || lineFor(s, p, DECISION_PICS, lineOf); if (!raw || raw === "-") return null; const [where, time0, back, who, front, host0, weather] = raw.split("|"), seed = hash((s.k || "") + (s.name || s.n || "") + (s.y || c.year)), away = VILLAGE_OF_PLACE(s.pl), [st0, place0] = where.trim().split(" "), exists = (v) => known(c, v);
  const h0 = (host0 || "").trim(), host = h0 === "v" && exists(s.vid) ? s.vid : h0 === "o" && exists(away) ? away : h0 && exists(h0) ? h0 : /@pl/.test(where) && exists(away) ? away : c.homeland && c.rogue ? c.homeland : exists(c.village) ? c.village : "konoha";
  let place = place0 === "@pl" ? placeKind(s.pl) : place0 === "~" ? spotOf(p, seed) : place0; if (place === "village" && (c.rogue || c.founded) && host === c.village && !c.founded) place = "wild"; const time = time0 === "~" ? ["day", "evening", "day"][seed % 3] : time0 || "day";
  const room = ROOM[st0], stage = room ? (c.jail && st0 === "home" ? "cell" : "hall") : st0, out = stage === "land", things = put(front, s), wall = [host === "konoha" && !c.founded ? put(back, s) : put(back, s).replace(/(memorial \d+ \d+ \d+) 1/, "$1"), room && stage === "hall" ? room : "", out && c.war && host === c.village && time !== "night" ? "smokes " + (seed % 2 ? 90 + (seed % 5) * 16 : 850 + (seed % 5) * 14) + " 258 62" : ""].filter(Boolean).join(",");
  /* out: it does not concern you, so you are not there */
  const at = (who || "").split(",").filter((w) => w && !(s.out && /^me\b/.test(w.trim()))).map((w) => { const [id, x, ...r] = w.trim().split(" "); return { id, x: +x, r, tall: r.map(Number).find((n) => n > 0), pose: r.find((q) => ["down", "bound"].includes(q)), mood: r.find((q) => MOOD[q]), left: r.includes("<") } }), me = at.find((q) => q.id === "me"), clear = (x, d) => !at.some((q) => q.id !== "me" && Math.abs(q.x - x) < d) && !(things + "," + (back || "")).split(",").some((t) => { const [, a, , b] = t.trim().split(" "); return b > 24 && Math.abs(a - x) < d + b * 0.6; });
  const add = (id, k, x, look, tall, o) => ({ id: "z" + id, k: k + (look.kid || "") + (look.mouth || ""), look, x, tall, left: !!(o && o.left), pose: o && o.pose ? { [o.pose]: 1 } : undefined });
  const cast = at.map((q) => { const l0 = lookOf(c, s, p, q.id, host); if (!l0) return null; const feel = q.mood || (q.id === "p" && !q.pose ? feeling(c, p) : null), hurt = (q.id === "me" ? (c.health || 100) < 40 : q.id === "p" && sore(c, p)) && ["none", undefined].includes(l0.hands), look = show(hurt ? { ...l0, hands: "wraps", handC: "#efe6d2" } : l0, feel), near = q.id === "p" && me && !q.pose && !things ? (feel === "warm" ? -36 : feel === "angry" ? 30 : 0) : 0; return add(q.id, p && q.id === "p" ? p.name : q.id, q.x + (q.x > (me || q).x ? near : -near), look, (q.tall || TALL[q.id] || 250) * (["me", "a", "b"].includes(q.id) ? (c.age < 14 ? 0.86 : c.age < 17 ? 0.92 : 0.98) : 1), q); }).filter(Boolean);
  /* without the one it is about, a picture would show something else than the text says */
  if (!cast.length || at.some((q) => /^(p|n|k|m|kid|gt|vt)$/.test(q.id) && !cast.some((z) => z.id === "z" + q.id))) return null;
  /* whoever has come along on a mission stands behind you, and an animal of your family goes where you go */
  if (me && along) along.slice(0, 2).forEach((q, i) => { const x = me.x - 108 - i * 96; if (x > 40 && clear(x, 60)) cast.unshift(add("with" + i, q.name, x, faceFor(c, q), 246, null)); });
  const d = (c.keep || {}).dog, sp = (c.keep || {}).sp || "dog", pet = me && out && d && !/pet|hound/.test(things) && ["dog", "cat", "monkey"].includes(sp) && c.year - (d.b || c.year) > 0 ? [me.x + 78, me.x - 78].find((x) => clear(x, 66) && !cast.some((q) => q.id !== "zme" && Math.abs(q.x - x) < 60)) : 0;
  return { scene: { stage, place: place || "wild", time, back: wall, front: [things, pet ? "pet " + pet + " 408 78 " + (pet > me.x ? 1 : 0) + " " + sp + " " + (d.coat || "gray") : ""].filter(Boolean).join(","), who: [], weather: weather === "" ? undefined : weather, zoom: [1, 1.3, 1.55][seed % 3], pan: (seed % 11) / 10 }, who: cast, host, seed };
}
/* somebody who was wounded this year or the year before */
const sore = (c, p) => !!p && (p.st === "down" || (p.log || []).some((e) => e.k === "hurt" && c.year - e.y <= 1));
export function DecisionPic({ c, pic, label, tall }) { return <SceneView c={c} scene={pic.scene} who={pic.who} host={pic.host} seed={pic.seed} label={label} band={tall ? 0 : 312} />; }
/* missions, single fights and the other windows with a decision. The one who asked for a mission has the same face in every step */
const MORE = {}; MISSION_LINES.trim().split("\n").forEach((l) => { const i = l.indexOf("|"); MORE[l.slice(0, i)] = l.slice(i + 1); }); export const MISSION_PICS = MORE;
const lineAt = (k, step) => { for (let i = step || 0; i > 0; i--) if (MORE[k + ":" + i]) return MORE[k + ":" + i]; return MORE[k] || null; };
const petOf = (c) => { const d = (c.keep || {}).dog || {}; return { sp: (c.keep || {}).sp || "dog", coat: d.coat || "gray" }; };
const party = (c) => { try { return comingOf(c).filter((q) => q && q.name && q.alive !== false); } catch (e) { return []; } };
export function picAt(c, k, s, step) { if (pics.get() !== "all") return null; const line = lineAt(k, step); try { return line ? picFor(c, { k, y: c.year, ...petOf(c), ...(s || {}) }, null, line, /^(job|one):/.test(k) ? party(c) : null) : null; } catch (e) { return null; } }
export const casePic = (c, q) => picAt(c, "job:" + q.id, { n: q.by, role: q.role, pl: q.pl, vid: (q.sides || {}).vid }, Math.min(q.step, 9));
/* the last picture of a life: the stone, and whoever has come (systems/mourners.js). The closest stand next to it, and somebody who hated you stands far away */
export function funeralPic(c, m) {
  if (pics.get() === "none" || (!m.l.length && !m.foe)) return null; const X = [402, 598, 312, 688, 222, 778], who = m.l.slice(0, 6).map((q, i) => { const look = faceFor(c, q.p); return look ? { id: "zm" + i, k: q.n + (look.kid || ""), look: show(look, q.p.rel === undefined || q.p.rel >= 45 || q.fam ? "sad" : null), x: X[i], tall: (q.age !== null && q.age < 12 ? 205 : q.age !== null && q.age < 16 ? 236 : 250) - Math.floor(i / 2) * 4, left: i % 2 === 1 } : null; }).filter(Boolean);
  if (m.foe) { const look = faceFor(c, m.foe.p); if (look) who.push({ id: "zfoe", k: m.foe.n, look: show(look, "cold"), x: 926, y: 384, tall: 212, left: true }); }
  return who.length ? { scene: { stage: "land", place: c.rogue ? "wild" : "shrine", time: c.rogue ? "night" : "evening", back: "stone 500 372 112" + (m.foe ? ",arch 926 350 116" : ""), front: "flower 470 404 32,flower 528 404 28", who: [], weather: undefined }, who, host: known(c, c.village) ? c.village : "konoha", seed: hash(c.name + c.year) } : null;
}
/* the picture that belongs to a scene, if there is one and pictures are wanted */
export const picOf = (c, s, p) => (pics.get() === "all" && DECISION_PICS ? picFor(c, s, p) : null);
