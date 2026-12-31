/* Who stands in the pictures of the three days (data/trialScenes.js): the people of this life with the faces they have on every other page, and strangers in the clothes of their country.
     castOf(c, E, scene, no)   for SceneView's who. no: the number of the part, because the last opponent is somebody else than the one you have spared
     lookFor2(c, E, k)         how one of them looks, for the fight and for the small pictures */
import { NO_GEAR } from "../data/accessories.js";
import { rosterOf } from "../core/clanfolk.js";
import { everyPeer } from "../systems/peers.js";
import { faceFor, lookOfLife } from "./figures.js";
import { dyeOf } from "../data/builds.js";
import { courtLook, folkLook, someLook } from "./sceneView.jsx";

const wild = (c) => !c.clan || c.clan === "Civilian-born", kidAt = (a) => (a < 8 ? 2 : a < 13 ? 1 : 0), small = (c) => (c.age < 14 ? 0.86 : c.age < 17 ? 0.92 : 0.98);
export function lookFor2(c, E, k) {
  const w = E.who[k] || {}, own = wild(c) ? undefined : c.clan, there = E.foeV || c.village;
  if (k === "me" || k === "me2") return lookOfLife(c); if (k === "T2") return lookFor2(c, E, "T");
  if (/^kid\d$/.test(k)) return someLook(c, c.village, "pupil " + k + E.seed, { age: c.age, kid: kidAt(c.age) }); if (k === "K2") return someLook(c, c.village, "field child", { age: 7, kid: 2 });
  if (/^own\d$/.test(k)) return someLook(c, c.village, k + " " + (c.clan || ""), { clan: own, nin: 1, g: k === "own3" ? "f" : undefined, age: 24 + k.charCodeAt(3) % 5 * 5 }); if (/^foe\d$/.test(k)) return someLook(c, there, k + " " + E.foe, { clan: E.foe, nin: 1, g: k === "foe1" ? "m" : undefined, age: 24 + k.charCodeAt(3) % 5 * 5 });
  if (k === "farmer") return someLook(c, c.village, "farmer", { g: "m", age: 45 }); if (k === "old") return someLook(c, c.village, "old", { g: "m", age: 72 }); if (k === "granny") return someLook(c, c.village, "granny", { g: "f", age: 74 }); if (k === "white") return { ...someLook(c, there, "white hair", { g: "m", clan: E.foe, nin: 1, age: 58 }), hairF: "slick", hairB: "long", hairM: "none", hairC: "#ece8df", hairC2: "#ece8df", ...NO_GEAR, side: "hip" };
  if (k === "L") return courtLook(c, { name: w.name, office: "t", g: w.g, age: w.age });
  if (w.as === "folk") { const f = ((c.folk || {}).list || []).find((x) => x.name === w.name); if (f) return folkLook(c, f); }
  if (w.as === "peer") { const p = everyPeer(c).find((x) => x.name === w.name); if (p) return faceFor(c, p); }
  if (w.as === "clan") { const p = rosterOf(c).find((x) => x && x.name === w.name); if (p) return faceFor(c, p); }
  if (w.as === "parent") { const p = Object.values(c.parents || {}).find((x) => x && x.name === w.name); if (p) return faceFor(c, p); }
  const foe = k === "O" || k === "P"; return someLook(c, foe ? there : c.village, w.name || k, { g: w.g, age: w.age, kid: kidAt(w.age || 30), clan: foe ? E.foe : own, nin: foe || !["T", "R", "M"].includes(k) });
}
/* the two sides carry the colors of their clans, and never the same one */
export function colorsOf(c, E, scene) { const own = ((c.myClan || {}).kg || {}).color || dyeOf(c.clan), f = dyeOf(E.foe), foe = f === own ? "#8f2f35" : f, put = (t) => String(t || "").replace(/:own/g, ":" + own.slice(1)).replace(/:foe/g, ":" + foe.slice(1)); return { ...scene, back: put(scene.back), front: put(scene.front) }; }
export function castOf(c, E, scene, no) {
  const young = { yard: ["me2", "T2", "R", "kid1", "kid2"], first: ["F", "O", "P"], head: [] }[E.kind]; return scene.who.map((p) => { const id = p.id === "O" && no === E.parts.length && E.who.P ? "P" : p.id, k = E.who[id] ? E.who[id].name : id; return { id: p.id, x: p.x, left: p.left, y: p.y, pose: p.pose, tall: p.tall * (young.includes(id) ? small(c) : 1), look: p.id === "me" ? undefined : lookFor2(c, E, id), k: id + " " + k + (p.pose ? " " + Object.keys(p.pose)[0] : "") }; });
}
