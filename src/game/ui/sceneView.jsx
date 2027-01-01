/* A large picture of what is happening: the country, the weather and the people, in one piece (ui/sceneMaker.js). The people are the ones of this life.
     <SceneView c scene={ data/examScenes.js } host={village} team={{ a, b }} rivals={{ v, names }} clan art seed label />
     who: other people than those of the scene, as { id, x, tall, left, y, look, k, form }. form: what they are more than themselves (ui/worn.js), drawn behind them and in front of them. look: how they look, k: a word that changes when they do
   It is drawn once, and again when the width changes */
import { safe } from "./guard.jsx";
import { useLost } from "./canvases.js";
import { TINTS, drawChase } from "./chase.js";
import { rushOf } from "./rush.js";
import { drawShot } from "./shots.js";
import { runFace } from "../data/runFaces.js";
import { noticed, tuned } from "../data/nerve.js";
import { armsOf, armsOfHunter, armsOfThem } from "../systems/readied.js";
import { freeHands } from "./readied.js";
import React, { useEffect, useRef } from "react";
import { T } from "../core/theme.js";
import { DRESS, cultureLook } from "../data/cultures.js";
import { drawn } from "../data/forms.js";
import { agedLook, isWoman } from "../data/looks.js";
import { hunterLook } from "../data/hunters.js";
import { COURTIERS } from "../data/court.js";
import { carvedOf } from "./mountain.js";
import { builtOf, yearsOf } from "../core/building.js";
import { attire } from "../data/attire.js";
import { placeIn } from "../core/made.js";
import { airFor } from "../core/where.js";
import { drawLook, faceFor, heightOf, lookOfLife, wearing } from "./figures.js";
import { mindOf } from "./shotOf.js";
import { drawScene, weatherOf } from "./sceneMaker.js";
import { drawMoment, glance, turned } from "./moments.js";
import { readScene } from "../systems/feelings.js";
import { mix, oval, rnd, scissors } from "./paper.js";
import { ROOM, clings, drawWorn, hides, hugOf, overOf, turns, wornOf } from "./worn.js";
import { suit } from "../core/outfits.js";
import { TEMPERS } from "../data/gifts.js";
import { NO_GEAR } from "../data/accessories.js";

const like = (c, v) => { const m = placeIn(c, v); return m ? m.like : DRESS[v] ? v : "konoha"; };
/* a shinobi of that place, dressed for the rank: with the vest, and with what they carry (core/outfits.js) */
const serving = (l, c, v, k, tag, x, age) => suit(l, { name: "scene " + tag, vid: v, like: k, rank: x.rank || (age >= 34 ? 4 : age >= 18 ? 3 : 2), temper: TEMPERS[(tag.length + tag.charCodeAt(tag.length - 1)) % TEMPERS.length], traits: [], year: c.year, fear: 0, clan: x.clan, lvl: age >= 34 ? 62 : age >= 18 ? 38 : 18, homes: [v, k] });
/* somebody who lives there. nin: a shinobi of the village, with its headband. loose: in their own clothes, without a vest */
/* what somebody is wrapped in, in six pictures that come round again. They are cut once and kept */
function wrapped(g, keep, p, side, t) {
  const W = wornOf(p.L, p.form); if (!W) return; const fr = still() ? 2 : Math.floor(t * 9) % 6, id = ["wrap", p.n, p.form, W.n, W.id, side, fr].join(), u = (p.tall / heightOf({}, 1)) * heightOf(p.L, 1), [hw, tall, low] = ROOM[W.k], z = Math.min(2, Math.hypot(g.getTransform().a, g.getTransform().b) || 1); let s = keep[id];
  if (!s) { s = keep[id] = document.createElement("canvas"); s.width = Math.ceil(hw * 2 * u * z); s.height = Math.ceil((tall + low) * u * z); const x = s.getContext("2d"); x.scale(z, z); drawWorn(x, W, hw * u, tall * u, u, turns(W.k) ? fr / 6 : 1 + fr * 0.17, side, { up: false, right: !p.left, near: clings(W.k) }); } g.drawImage(s, p.x - hw * u, p.y - tall * u, hw * 2 * u, (tall + low) * u);
}
/* chakra that clings to them: behind them, and a thin sheet of it over them. Also in six pictures, made from themselves as they stand there */
function hugged(g, keep, p, over, t) {
  const W = wornOf(p.L, p.form), fr = still() ? 2 : Math.floor(t * 9) % 6, z = Math.min(2, Math.hypot(g.getTransform().a, g.getTransform().b) || 1), u = (p.tall / heightOf({}, 1)) * heightOf(p.L, 1), w = p.tall * 1.8, h = p.tall * 1.5, id = ["hug", p.n, p.form, W.id, fr, Math.round(p.tall), JSON.stringify(p.pose || 0).slice(0, 90)].join(); let s = keep[id];
  if (!s) { const c = document.createElement("canvas"); c.width = Math.ceil(w * z); c.height = Math.ceil(h * z); const x = c.getContext("2d"); x.scale(z, z); x.translate(w / 2, h * 0.92); drawLook(x, p.L, p.tall / heightOf({}, 1), { up: false, right: !p.left }, { ...p.pose, t: fr * 0.66 + p.n, mood: p.face }); s = keep[id] = { a: hugOf(c, u * z, W, fr / 6), o: overOf(c, W) }; }
  const q = over ? { c: s.o, pad: 0 } : s.a; g.save(); if (over) g.globalAlpha *= 0.3; g.drawImage(q.c, p.x - w / 2 - q.pad / z, p.y - h * 0.92 - q.pad / z, q.c.width / z, q.c.height / z); g.restore();
}
function local(c, v, tag, o) {
  const x = o || {}, k = like(c, v), g = x.g || "mf"[(tag.length + tag.charCodeAt(0)) % 2], age = x.age || 30, l0 = cultureLook("scene " + tag, { vid: k, gender: g, clan: x.clan, rank: x.nin && age > 20 ? 3 : 2, art: c.art }), { band, ...l } = (c.art || 1) >= 2 ? drawn(l0, { gender: g, art: c.art, name: "scene " + tag, age, land: k }) : l0; void band;
  const st = yearsOf(c, v), nin = x.nin && st !== "camp"; /* before there is a village, nobody wears its headband */
  const on = attire({ ...agedLook(l, age), mask: "none", ...(["half", "band"].includes(l.mark) ? { mark: "none" } : {}), kid: x.kid || 0, band: nin ? v : null, ...(x.kid >= 2 ? { beard: "none" } : {}), ...(nin ? (l.hat === "none" ? { hat: "band" } : {}) : ["band", "tilt", "side", "hair", "cap", "back", "long", "guard", "tiltL"].includes(l.hat) ? { hat: "none" } : {}) }, st, { fighter: x.nin && !x.kid, year: c.year }); return nin && !x.kid && !x.loose ? serving(on, c, v, k, tag, x, age) : on;
}
/* a samurai of the Land of Iron, in armor and with a covered face. chief: the old one who gives the orders, without the mask of the guards */
export function samuraiLook(c, tag, chief) { const l = local(c, "iron", "samurai " + tag, { g: "m", age: chief ? 62 : 40 }); return { ...l, band: null, top: "armor", topC: chief ? "#46566e" : "#5f6f82", under: "long", over: "shoulder", coat: chief ? "haori" : "none", coatC: "#c9ced8", legs: "guards", legsC: "#343c4a", hands: "plated", hat: "guard", mask: chief ? "scarf" : "filter", neck: "none", ...NO_GEAR, side: "hip", waist: "none" }; }
/* somebody who speaks for a village, in good clothes and with its headband */
export function envoyLook(c, v, tag) { const l = local(c, v, "envoy " + tag, { nin: 1, loose: 1, age: 44 }); return { ...l, mask: "none", coat: "haori", coatC: ["#5b4a6b", "#4a5f57", "#6b4a3a", "#3f4f70"][(String(tag).length + String(v).length) % 4], ...NO_GEAR }; }
/* anybody else who has to stand somewhere in a picture */
export const someLook = (c, v, tag, o) => local(c, v, tag, o);
/* somebody at the daimyo's court: the clothes of the office, in the colors and faces of the country (data/court.js) */
export function courtLook(c, p) {
  const o = COURTIERS[p.office] || {}, l = local(c, c.village, "court " + p.name, { g: p.g || (isWoman(p.name) ? "f" : "m"), age: p.age || 46 }), n = [...String(p.name)].reduce((a, q) => a + q.charCodeAt(0), 0), rich = ["#5b2a3c", "#2f3f66", "#3c5a4a", "#6b4a24", "#4a3566"][n % 5];
  const base = { ...l, mask: "none", hat: "none", band: null, under: "shirt", over: "none", ...NO_GEAR, side: o.side || "none", waist: "obi", legs: "long", feet: "sandals", neck: p.office === "p" ? "beads" : "none", top: o.top || "robe", topC: rich, legsC: "#2b2a33", coat: o.coat || "none", coatC: "#e8dcc0" };
  return p.ruler ? { ...base, top: "robe", coat: "haori", topC: "#7a2230", coatC: "#d9a441", hat: "court" } : base;
}
/* somebody who rules a country, in the clothes of a daimyo and with their own face and hair */
export const ruled = (l) => ({ ...l, mask: "none", band: null, hat: "none", under: "shirt", over: "none", ...NO_GEAR, neck: "none", waist: "obi", top: "robe", topC: "#7a2230", coat: "haori", coatC: "#d9a441", coatP: undefined, legs: "long", legsC: "#2b2a33", feet: "sandals", hands: "none" });
/* the nine people of the street, in what they wear at work (life/folk.js) */
const WORK = { cook: { over: "waist", overC: "#e8dcc0", hat: "none", hands: "none", topC: "#7d4a3a" }, merchant: { coat: "haori", coatC: "#6b4a24", top: "robe", side: "pouch" }, smith: { over: "strapvest", overC: "#4a3a30", hands: "gloves", handC: "#3b2f2a" }, guard: { nin: 1, rank: 3, carry: "staff" }, veteran: { nin: 1, coat: "cape", coatC: "#4c4a44" }, teacher: { nin: 1, carry: "scroll" }, medic: { coat: "medic", coatC: "#f1ece0" }, elder: { top: "robe", ...NO_GEAR }, apprentice: NO_GEAR };
/* what belongs to the work of one of them, over the clothes that somebody has anyway: for a classmate who runs the noodle stall now */
export const workOf = (f) => { const { nin, carry, ...on } = WORK[f.role] || {}; void nin; return { ...NO_GEAR, ...on, ...(carry && f.role !== "guard" ? { carry } : {}), hat: "none", band: null, mask: "none" }; };
export function folkLook(c, f) { const old = f.peer ? ((c.peers || {}).p || []).concat(c.formerStudents || []).find((q) => q && q.name === f.peer) : null; if (old) return { ...faceFor(c, old), ...workOf(f) }; const w = WORK[f.role] || {}, { nin, rank, ...on } = w, from = f.from || c.village, her = (f.g || (isWoman(f.name) ? "f" : "m")) === "f"; const l = { ...local(c, from, "folk " + f.name, { g: her ? "f" : "m", age: f.age, nin: nin || (f.role === "apprentice" && f.rank > 0), kid: f.age < 13 ? 1 : 0, loose: !rank }), mask: "none", ...on }; return { ...(l.coat === "medic" && f.role !== "medic" ? { ...l, coat: "none" } : l), ...(nin && from !== c.village ? { band: c.village } : {}), ...(rank ? { ...serving(l, c, c.village, like(c, c.village), "folk " + f.name, { rank }, f.age), ...on, mask: "none" } : {}) }; }
function lookAs(c, id, q) {
  if (id.startsWith("fk:")) { const f = ((c.folk || {}).list || []).find((x) => x.role === id.slice(3)); return f ? folkLook(c, f) : local(c, c.village, id, {}); }
  if (id === "me") return lookOfLife(c); if (id === "sensei" && c.sensei) return faceFor(c, c.sensei); const mate = id === "a" ? 0 : id === "b" ? 1 : -1; if (mate >= 0) { const m = q.team[mate], p = m && (c.team || []).concat((c.cmd || {}).team || []).find((t) => t.name === m.name); return p ? faceFor(c, p) : local(c, c.village, (m || {}).name || id, { nin: 1, kid: 1, g: (m || {}).g }); }
  if (id === "rival" || id === "rival2" || id === "hurt") { const n = (q.rivals.names || [])[id === "rival2" ? 1 : 0] || {}; return local(c, q.rivals.v, n.name || n.n || id, { nin: 1, kid: c.age < 13 ? 1 : 0, age: Math.min(18, c.age), g: n.g }); }
  if (id === "girl" || id === "boy") return local(c, q.host, id, { kid: c.age < 13 ? 1 : 0, age: Math.min(18, c.age), g: id === "girl" ? "f" : "m" });
  if (id === "guest") { const n = (q.rivals.names || [])[0] || {}; return local(c, q.rivals.v, n.n || id, { nin: 1, g: n.g, age: 37 }); }
  if (id.startsWith("ct:")) { const k = id.slice(3), p = ((c.court || {}).folk || {})[k]; return courtLook(c, k === "d" ? { ruler: 1, name: ((c.daimyo || {})[c.village] || {}).name || "daimyo" } : { ...(p || { name: k }), office: k }); } if (/^x\d$/.test(id)) return local(c, q.host, "court " + id + (q.seed || ""), { age: id === "x1" ? 38 : 52 });
  if (id.startsWith("clan:")) return local(c, q.host, id, { clan: id.slice(5), nin: 1, age: 35 }); if (id === "child") return local(c, q.host, "child", { kid: 2 }); if (id === "hunter") return hunterLook(local(c, q.host, "hunter", { nin: 1, loose: 1 }), like(c, q.host), "tracker"); if (id === "chief") return local(c, q.host, "chief", { nin: 1, age: 48 }); if (id.startsWith("guard")) return local(c, q.host, id, { nin: 1 });
  return local(c, q.host, id, { age: id === "old" ? 70 : 44 });
}
/* the clock of everything that moves on a page: ten pictures a second, like paper that is moved by hand. Whoever has asked their computer, or this game, for less movement gets one that stands still */
const live = new Set(), quick = new Set(); let last = 0, soon = 0, going = false;
/* the large moments are filmed: they get twenty-four pictures a second */
const beat = (now) => { if (!live.size && !quick.size) { going = false; return; } if (now - last > 95) { last = now; live.forEach((f) => f(now / 1000)); } if (quick.size && now - soon > 39) { soon = now; quick.forEach((f) => f(now / 1000)); } requestAnimationFrame(beat); };
export const still = () => typeof window === "undefined" || !!window.NO_MOTION || (typeof document !== "undefined" && !!document.body && document.body.classList.contains("sl-motion-off")) || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
export const onBeat = (f, fast) => { const set = fast ? quick : live; set.add(f); if (!going) { going = true; requestAnimationFrame(beat); } return () => set.delete(f); };
export const blinks = (t, n) => (t + n * 1.37) % (3.7 + (n % 3) * 0.9) < 0.13;
/* a canvas that is drawn once, and again on every beat as long as somebody can see it. draw(g, t, keep): keep is empty again when the size changes */
export function useMoving(ref, w, h, draw, deps, fast) {
  useEffect(() => {
    const cv = ref.current; if (!cv) return undefined; let keep = {}, size = 0, on = true, broken = false, seen = 1; const z = Math.min(still() ? 2 : 1.6, window.devicePixelRatio || 1);
    const go = (t) => { const cw = cv.clientWidth; if (cw < 40 || broken) return; if (Math.abs(cw - size) > 2) { size = cw; keep = {}; cv.width = Math.round(cw * z); cv.height = Math.round((cw * z * h) / w); } else if (!on && t !== 1) return; seen = t; const g = cv.getContext("2d"), k = cv.width / w; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, 0, 0); try { draw(g, t, keep); } catch (e) { broken = true; console.error("a picture", e); } };
    go(1); const R = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => go(/* the time goes on. With 1 a scene that has already begun was drawn long before its beginning */ seen)); if (R) R.observe(cv); if (still()) return () => R && R.disconnect();
    const V = !window.IntersectionObserver ? null : new window.IntersectionObserver((l) => { on = l[0].isIntersecting; }); if (V) V.observe(cv); const off = onBeat(go, fast); return () => { off(); if (R) R.disconnect(); if (V) V.disconnect(); };
  }, deps); // eslint-disable-line
}
function SceneViewIn({ c, scene, host, team, rivals, clan, seed, label, who, band }) { const lost = useLost();
  const ref = useRef(null), key = JSON.stringify([scene, host, clan, seed, c.year, builtOf(c, host).stage, who ? who.map((p) => [p.k || p.id, p.face, p.pose, p.x, p.beats]) : 0]), W = 1000, H = 430, top = band ? H - band : 0;
  const all = () => {
    const built = builtOf(c, host), air = airFor(c, host), cast = who || scene.who.concat(clan && !scene.who.some((p) => p.id === "hunter") ? [{ id: "clan:" + clan.clan, x: 925, tall: 225, left: true }] : []);
    const o = { ...scene, air, seed, age: built.stage, flag: built.flag, built, town: scene.place === "village" ? { ...built, faces: host === "konoha" && !c.founded ? carvedOf(c) : [] } : null, weather: scene.weather || weatherOf(typeof air === "string" ? air : air.like, rnd(seed, 9)), back: clan ? clan.art + (scene.back ? "," + scene.back : "") : scene.back };
    /* what a scene says that people feel (data/sceneFeel.js), and what this one makes of it. Whoever has no name here is still somebody, and always the same one */
    const mates = (c.team || []).concat((c.cmd || {}).team || []), soul = (id) => (id === "me" ? null : id === "sensei" ? c.sensei : id === "a" || id === "b" ? mates.find((t) => team && team[id === "a" ? 0 : 1] && t.name === team[id === "a" ? 0 : 1].name) : null), heart = (p, L) => {
      const id = p.id.replace(/^z(?=me$|a$|b$)/, ""), m = (scene.feel || {})[id] || "rest", x = soul(id) || { name: "the " + id + " " + (seed || ""), age: L.kid ? 9 : 34, bond: 40 }, f = readScene(c, id === "me" ? null : x, id, m, 0.45, (seed || 0) + (scene.over ? 1 : 0), 0, (scene.said || {})[id] ? 2 : cast.length > 1 ? 0 : 1), later = (scene.then || []).filter(([, l]) => l[id]).map(([at, l]) => { const q = readScene(c, id === "me" ? null : x, id, l[id], 0.95, (seed || 0) + 2), end = (q.beats || []).slice(-1)[0] || q; return { at, face: end.face, pose: end.pose && end.pose.arms ? end.pose : { arms: "hang" } }; });
      const busy = p.pose && Object.keys(p.pose).length; return { face: f.face, beats: busy ? null : later.length ? later : f.beats, pose: { ...f.pose, ...(p.pose || {}), arms: busy ? undefined : f.pose.arms || (L.stance === "wave" && m !== "glad" && m !== "content" ? "hang" : undefined) } }; };
    const people = cast.map((p, i) => { const L = attire(p.look || lookAs(c, p.id, { host, team, rivals, seed }), built.stage, { own: /^z?me$/.test(p.id), year: c.year }), tall = (p.tall || 250) * (["me", "a", "b", "rival", "rival2", "hurt"].includes(p.id) ? (c.age < 14 ? 0.86 : c.age < 17 ? 0.92 : 0.98) : p.id === "chief" ? 1.08 : p.id === "child" ? 0.95 : 1), flat = p.pose && (p.pose.down || p.pose.bound); return { L, tall, form: p.form, x: p.x, y: (p.y || H * 0.945) + (p.pose && p.pose.down ? tall * 0.2 : 0), left: p.left, heart: p.heart, mood: p.mood, id: String(p.id || "").replace(/^z/, ""), n: i + 1, flat, pose: p.pose || (p.id === "hurt" ? { bound: true } : {}), ...(p.face || flat ? { face: p.face, beats: p.beats } : heart(p, L)), shake: (p.pose || {}).shake }; });
    return { o, people };
  };
  useMoving(ref, W, H - top, (g, t, keep) => {
    if (!scene) return; const q = keep.q || (keep.q = all()), part = (k, warm) => { if (keep[k]) return; const cv = document.createElement("canvas"); cv.width = g.canvas.width; cv.height = g.canvas.height; const x = cv.getContext("2d"); x.setTransform(g.getTransform()); x.translate(0, -top); /* a band is the same picture without the upper part of the sky */ keep.warm = drawScene(x, W, H, { ...q.o, part: k, warm }); keep[k] = cv; }, lay = (cv) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); g.restore(); };
    /* somebody runs: the camera runs along (ui/chase.js). Whoever is farther ahead is the one who is being chased */
    const runs = q.people.filter((p) => p.pose && p.pose.run); if (runs.length) { if (!keep.t0 && t !== 1) keep.t0 = t; part("back"); const T = TINTS[(scene || {}).like] || TINTS.konoha, night = scene.time === "night", tone = night ? [mix(T.tint[0], "#0a0d22", 0.62), mix(T.tint[1], "#3a4a86", 0.5)] : T.tint, l = runs.slice().sort((a, b) => a.x - b.x), of = (p, how) => ({ L: p.L, moods: [0, 1].map((b) => (["flee", "hunt"].includes(how) ? tuned(runFace(how, p.heart, b), p.heart) : runFace(how, p.heart, b))) }); drawChase(g, W, H - top, { ...T, tint: tone, ...(night ? { road: mix(T.road || "#8a7a5a", "#0f1430", 0.62), dust: "#5a6488" } : {}), base: T.road, rush: rushOf(scene.place, scene.like), rain: scene.weather === "rain" || scene.like === "ame", seed: scene.seed || 0, cut: runs.length > 1 ? scene.chase || "ground" : scene.chase === "grass" ? "grass" : "ground", who: l.length > 1 ? [of(l[0], scene.how === "dear" ? "after" : scene.how || "hunt"), of(l[l.length - 1], scene.how === "dear" ? "leave" : scene.how || "flee")] : [of(l[0], scene.how || "help")], back: keep.back, tune: scene.tune, dear: scene.how === "dear", ...mindOf((l[0] || {}).heart, scene.how === "dear" ? "sad" : "angry"), night, t: keep.t0 ? Math.max(0, t - keep.t0) : 0, still: still() }, keep.chase || (keep.chase = {})); return; }
    /* a large moment, with a camera of its own (ui/shots.js). The first in the picture is the one it is about */
    if (scene.shot && q.people.length) { if (!keep.t0 && t !== 1) keep.t0 = t; part("back"); const T = TINTS[scene.like] || TINTS.konoha, night = scene.time === "night", tone = night ? [mix(T.tint[0], "#0a0d22", 0.62), mix(T.tint[1], "#3a4a86", 0.5)] : T.tint, mine = q.people.find((p) => p.id === "me"), lead = q.people.find((p) => p.id === scene.lead);
      const me = ["sign", "eye", "move"].includes(scene.shot) ? lead || mine || q.people[0] : scene.shot === "burst" ? q.people.slice().sort((a, b) => Math.abs(a.x - 500) - Math.abs(b.x - 500))[0] : mine || q.people[0], rest = q.people.filter((p) => p !== me && !(p.flat && scene.shot !== "sign")), o = rest[0], as = (p) => ({ L: p.L, moods: [p.face] });
      const X = keep.x || (keep.x = (() => { const pal = rest.find((p) => p.x < me.x), them = rest.filter((p) => p.x > me.x), hearts = them.map((p) => p.heart), foes = them.map((p) => p.L); if (["after", "sign", "move"].includes(scene.shot) && scene.how !== "solo" && scene.shot !== "eye" ? !foes.length : scene.shot === "eye" && !foes.length) ["man", "woman", "man2"].slice(0, 3 - foes.length).forEach((id) => foes.push(attire(lookAs(c, id, { host, team, rivals, seed: (seed || 0) + 3 }), builtOf(c, host).stage, { year: c.year }))); return { pal, foes, hearts, m: mindOf(me.heart, me.mood, !!pal) }; })());
      if (scene.shot === "bond") { const them = rest[0] || me; drawShot(g, W, H - top, { ...T, tint: tone, cut: "bond", back: keep.back, who: [as(me), as(them)], beat: scene.beat, taken: scene.taken, tie: scene.tie, then: scene.then, kinds: [mindOf(me.heart).kind, mindOf(them.heart).kind], tune: scene.tune, feel: "grief", t: keep.t0 ? Math.max(0, t - keep.t0) : 0, still: still() }, keep.shot || (keep.shot = {})); return; }
      /* the hunter-nin of a village, in what they wear */ if (scene.shot === "hunters") { const n = q.people.find((p) => p.id === "zn" || p.id === "n") || rest[0] || me, vid = (scene.corps || {}).vid || host, crew = keep.crew || (keep.crew = ["woman", "man2"].map((id, i) => hunterLook(lookAs(c, id, { host, team, rivals, seed: (seed || 0) + 11 }), vid, ["tracker", "keeper", "blade"].filter((k) => k !== (scene.corps || {}).kind)[i]))); drawShot(g, W, H - top, { ...T, tint: tone, cut: "hunters", way: scene.way, take: scene.take, opener: scene.opener, me: mine ? { ...as(mine), nerve: scene.nerve, arms: freeHands(armsOf(c, mine.L), scene.opener, -1) } : undefined, crewArms: ["tracker", "keeper", "blade"].filter((k) => k !== (scene.corps || {}).kind).map((k, i) => freeHands(armsOfHunter(vid, k, crew[i]), scene.opener, i + 1)), night, base: T.road, back: keep.back, rush: rushOf(scene.place, scene.like), seed: seed || 0, who: [{ ...as(n), arms: freeHands(armsOfHunter(vid, (scene.corps || {}).kind || "blade", n.L), scene.opener, 0) }], crew, tune: scene.tune, ...X.m, t: keep.t0 ? Math.max(0, t - keep.t0) : 0, still: still() }, keep.shot || (keep.shot = {})); return; }
      /* two who fight with their hands and feet */ if (scene.shot === "blows" && o) { const as2 = (p) => ({ L: p.L, heart: p.heart, moods: [0, 1].map((b) => tuned(runFace("hunt", p.heart, b), p.heart)) }); drawShot(g, W, H - top, { ...T, tint: tone, cut: "blows", night, base: T.road, color: scene.glow, back: keep.back, rush: rushOf(scene.place, scene.like), rain: scene.weather === "rain" || scene.like === "ame", seed: seed || 0, how: scene.how, who: [as2(me), as2(o)], tune: scene.tune, ...X.m, t: keep.t0 ? Math.max(0, t - keep.t0) : 0, still: still() }, keep.shot || (keep.shot = {})); return; }
      const who = ["sign", "eye", "move"].includes(scene.shot) ? [me, X.pal].filter(Boolean).map(as) : [me, o].filter(Boolean).map(as); drawShot(g, W, H - top, { ...T, tint: tone, cut: scene.shot, color: scene.glow, back: keep.back, who: scene.shot === "eye" ? [who[0], who[1] || { L: X.foes[0] }, { L: X.foes[0] }] : who, foes: scene.how === "solo" ? [] : X.foes, hearts: X.hearts, ...(scene.shot === "move" && mine && mine !== me && me.id !== "me" ? { duel: { me: { ...as(mine), nerve: scene.nerve || noticed(mine.heart, "enemy"), arms: armsOf(c, mine.L) }, who: [{ ...as(me), arms: armsOfThem({ name: scene.boss || "", nature: scene.nature }, me.L) }] }, base: T.road, rush: rushOf(scene.place, scene.like) } : {}), sign: scene.sign, nature: scene.nature, tune: scene.tune, move: scene.move, alt: scene.alt, mode: scene.how, ...X.m, seed: seed || 0, wear: me.id === "me" ? wearing(c) : undefined, host: me.id === "me" && c.beast ? c.beast.id : undefined, ...(scene.eye || {}), why: scene.why, t: keep.t0 ? Math.max(0, t - keep.t0) : 0, still: still() }, keep.shot || (keep.shot = {})); return; }
    if (!keep.t0 && t !== 1) keep.t0 = t; const since = still() ? 99 : keep.t0 ? Math.max(0, t - keep.t0) : 0; part("back"); part("front", keep.warm); lay(keep.back); g.save(); g.translate(0, -top); const S = scissors(g, W, { edge: 0.6 });
    q.people.forEach((p0) => { const p = turned({ ...p0, blink: blinks(t, p0.n) }, since); S.cut(oval(p.x, p.y + 2, p.tall * 0.17, p.tall * 0.03), "rgba(20,10,30,.24)", { flat: 1, plain: 1 }); const F = p.flat ? null : p.form, hug = F && clings(F), gone = F && hides(F); if (F) wrapped(g, keep, p, "back", t); if (hug) hugged(g, keep, p, false, t); if (!gone) { g.save(); g.translate(p.x + (p.shake ? Math.sin(t * 31) * 0.7 * p.shake : 0), p.y); if (!p.flat) g.scale(1, 1 + Math.sin(t * 1.6 + p.n * 1.7) * 0.0035); drawLook(g, p.L, p.tall / heightOf({}, 1), { up: false, right: !p.left }, { t: t + p.n, ...p.pose, mood: glance(p.face, t, p.n), blink: p.blink }); g.restore(); } if (hug) hugged(g, keep, p, true, t); if (F) wrapped(g, keep, p, "front", t); });
    g.restore(); lay(keep.front);
  }, [key, lost], !!(scene && (scene.shot || scene.chase)));
  return <canvas ref={ref} role="img" aria-label={label} data-scene={(scene || {}).stage} style={{ display: "block", width: "100%", aspectRatio: "1000 / " + (band || 430), borderRadius: "var(--rad, 12px)", border: "1px solid " + T.line }} />;
}
/* a room with a bed in it (ui/moments.js) */
function MomentViewIn({ m, label, sig }) { const lost = useLost(), ref = useRef(null); useMoving(ref, 1000, 430, (g, t, keep) => { if (!keep.t0 && t !== 1) keep.t0 = t; drawMoment(g, 1000, 430, { ...m, people: m.people.map((p) => ({ ...p, blink: blinks(t, p.n || 0) })), bed: m.bed ? { ...m.bed, blink: !m.bed.face.shut && blinks(t, 4) } : null }, t, still() ? 99 : keep.t0 ? Math.max(0, t - keep.t0) : 0, keep); }, [sig, lost]); return <canvas ref={ref} role="img" aria-label={label} data-scene={m.place} style={{ display: "block", width: "100%", aspectRatio: "1000 / 430", borderRadius: "var(--rad, 12px)", border: "1px solid " + T.line }} />; }
/* if it cannot be drawn, only its place stays empty (ui/guard.jsx) */
export const SceneView = safe(SceneViewIn), MomentView = safe(MomentViewIn);
