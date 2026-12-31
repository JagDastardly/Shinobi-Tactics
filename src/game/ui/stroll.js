/* People who walk through the streets of a village, drawn small. They wear the clothes of their country and of their time, and in a life the people of its street are among them (systems/streetFolk.js).
     crowdOf(c, n, seed)     who is out there: [{ id, look, kid, slow }]
     castOf(c), kinOf(c)     the people on the bridge and in the arena, and the ones in the photograph at home
     livingIn(c)             the same people, with the clans whose signs hang there. All that ui/plan.js wants to know about who lives in the village
     strip(p, s, z)          one of them, s pixels tall, as pictures: { w, h, jobs }. A job is [kind, number, draw]. kind: walk, run (children only), stand or talk
     whole(p, s, z)          the same, with everything drawn at once: { w, h, walk: [], run: [], stand: [], talk: [] }
     REACH                   how far somebody gets with one whole step, as a part of how tall they are. A foot that stands on the ground stays where it is if they go exactly that far
   Used by the village that one can press (next/folk.jsx) and by the film at the beginning (ui/villageFilm.js) */
import { NO_GEAR } from "../data/accessories.js";
import { DYE, marksIn } from "./clanMarks.jsx";
import { drawLook, faceFor, heightOf, lookOfLife } from "./figures.js";
import { folkLook, someLook } from "./sceneView.jsx";

export const STEP = 14, LONG = { walk: 1.32, run: 1.7 }, REACH = { walk: 0.344 * LONG.walk, run: 0.344 * LONG.run }; const TAU = Math.PI * 2, REST = ["hang", "hips", "low", "cross", "hang", "hips"];
/* age, and whether they are a shinobi of the village */
const KIND = [{ age: 34, g: "f" }, { age: 41, g: "m" }, { age: 27, nin: 1, g: "m" }, { age: 9, kid: 1, g: "f" }, { age: 52, g: "m" }, { age: 38, nin: 1, g: "f" }, { age: 71, g: "f" }, { age: 24, g: "m" }, { age: 10, kid: 1, g: "m" }, { age: 30, g: "f" }, { age: 19, nin: 1, g: "m" }, { age: 66, g: "m" }];
const bare = (l) => ({ ...l, pet: 0, stance: "none" });
export function crowdOf(c, n, seed) {
  const v = c.village || "konoha", real = ((c.folk || {}).list || []).filter((f) => f.alive !== false && f.role !== "guard").slice(0, 5), out = [];
  for (let i = 0; i < n; i++) { const f = i % 2 ? null : real[i / 2], k = KIND[(i + seed) % KIND.length], tag = "street " + seed + " " + i; try { out.push({ id: (f ? f.name : tag) + v + (c.year || 0), look: bare(f ? folkLook(c, f) : someLook(c, v, tag, k)), kid: (f ? f.age < 13 : k.kid) ? 1 : 0, slow: (f ? f.age : k.age) > 60 }); } catch (e) { /* somebody who cannot be drawn stays at home */ } }
  return out;
}
/* the ones who stand in a building: three Genin on the bridge, who are your own students if you have some, and two people who practice */
export function castOf(c) {
  const v = c.village || "konoha", mine = (c.students || []).filter((s) => s.alive !== false).slice(0, 3), some = (tag, o) => bare(someLook(c, v, tag, o)); try { return { students: [0, 1, 2].map((i) => (mine[i] ? { ...bare(faceFor(c, mine[i])), kid: 1 } : some("bridge " + i, { nin: 1, kid: 1, age: 12, g: i % 2 ? "f" : "m" }))), proving: [0, 1].map((i) => some("arena " + i, { nin: 1, age: 22 + i * 6, g: i ? "f" : "m" })) }; } catch (e) { return null; }
}
/* everything that a picture of the village has to know about the people in it: o.is in ui/plan.js */
export const livingIn = (c) => { const { clan, color, others } = marksIn(c); return { cast: castOf(c), war: !!c.war, clan, color, names: others, clans: others.map((n) => (DYE[n] || [])[0]) }; };
/* the photograph at home: you and the family you have, or the family you come from */
export function kinOf(c) {
  const P = c.parents || {}, own = [c.spouse].concat(c.kids || []).filter(Boolean), from = [P.m, P.f, c.sibling].concat(c.sibs || []).filter((p) => p && p.name), rest = (own.length ? own : from).slice(0, 4), half = Math.ceil(rest.length / 2); try { const l = rest.map((p) => bare(faceFor(c, p))); return l.slice(0, half).concat([bare(lookOfLife(c))], l.slice(half)).map((L) => ({ ...L, ...NO_GEAR, hat: ["straw", "hood"].includes(L.hat) ? "none" : L.hat, mask: "none" })); } catch (e) { return null; }
}
export function strip(p, s, z) {
  const w = Math.ceil(s * 1.3), h = Math.ceil(s * 1.32), draw = (pose, mood) => { const cv = document.createElement("canvas"); cv.width = Math.round(w * z); cv.height = Math.round(h * z); const g = cv.getContext("2d"); g.scale(z, z); g.fillStyle = "rgba(24,16,28,.2)"; g.beginPath(); g.ellipse(w / 2, h - s * 0.045, s * 0.17, s * 0.035, 0, 0, 7); g.fill(); g.translate(w / 2, h - s * 0.05); drawLook(g, p.look, s / heightOf(p.look, 1), { up: false, right: true }, { t: 0, wind: 0.12, ...pose, ...(mood ? { mood } : {}) }); return cv; };
  const jobs = [], at = (i) => ((i + 0.001) / STEP) * TAU / 11; for (let i = 0; i < STEP; i++) jobs.push(["walk", i, () => draw({ walk: at(i), arms: "hang", stride: LONG.walk })]); if (p.kid) for (let i = 0; i < STEP; i++) jobs.push(["run", i, () => draw({ walk: at(i), arms: "jog", stride: LONG.run, tip: 0.07 }, { mouth: "smile" })]);
  /* everybody stands in their own way */ const own = REST[[...String(p.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % (p.kid ? 3 : REST.length)]; jobs.push(["stand", 0, () => draw({ arms: own })], ["stand", 1, () => draw({ arms: own, blink: true })], ["talk", 0, () => draw({ arms: "open" }, { mouth: "open" })], ["talk", 1, () => draw({ arms: "chest" }, { mouth: "open" })]); return { w, h, jobs };
}
export function whole(p, s, z) { const o = strip(p, s, z), out = { w: o.w, h: o.h, walk: [], run: [], stand: [], talk: [] }; o.jobs.forEach(([k, i, f]) => { out[k][i] = f(); }); return out; }
