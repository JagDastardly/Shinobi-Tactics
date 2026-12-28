/* A large picture of what is happening: the country, the weather and the people, in one piece (ui/sceneMaker.js). The people are the ones of this life.
     <SceneView c scene={ data/examScenes.js } host={village} team={{ a, b }} rivals={{ v, names }} clan art seed label />
     who: other people than those of the scene, as { id, x, tall, left, y, look, k }. look: how they look, k: a word that changes when they do
   It is drawn once, and again when the width changes */
import { useLost } from "./canvases.js";
import React, { useEffect, useRef } from "react";
import { T } from "../core/theme.js";
import { DRESS, cultureLook } from "../data/cultures.js";
import { drawn } from "../data/forms.js";
import { agedLook, isWoman } from "../data/looks.js";
import { hunterLook } from "../data/hunters.js";
import { COURTIERS } from "../data/court.js";
import { carvedOf } from "./mountain.js";
import { builtOf } from "../core/building.js";
import { placeIn } from "../core/made.js";
import { drawLook, faceFor, heightOf, lookOfLife } from "./figures.js";
import { drawScene, weatherOf } from "./sceneMaker.js";
import { oval, rnd, scissors } from "./paper.js";

const like = (c, v) => { const m = placeIn(c, v); return m ? m.like : DRESS[v] ? v : "konoha"; };
/* somebody who lives there. nin: with the headband of the village */
function local(c, v, tag, o) {
  const x = o || {}, k = like(c, v), g = x.g || "mf"[(tag.length + tag.charCodeAt(0)) % 2], age = x.age || 30, l0 = cultureLook("scene " + tag, { vid: k, gender: g, clan: x.clan, rank: x.nin && age > 20 ? 3 : 2, art: c.art }), { band, ...l } = (c.art || 1) >= 2 ? drawn(l0, { gender: g, art: c.art, name: "scene " + tag, age, land: k }) : l0; void band;
  return { ...agedLook(l, age), mask: "none", kid: x.kid || 0, band: x.nin ? v : null, ...(x.kid === 2 ? { beard: "none" } : {}), ...(x.nin ? (l.hat === "none" ? { hat: "band" } : {}) : ["band", "tilt", "side", "hair", "cap", "back", "long", "guard", "tiltL"].includes(l.hat) ? { hat: "none" } : {}) };
}
/* a samurai of the Land of Iron, in armor and with a covered face. chief: the old one who gives the orders, without the mask of the guards */
export function samuraiLook(c, tag, chief) { const l = local(c, "iron", "samurai " + tag, { g: "m", age: chief ? 62 : 40 }); return { ...l, band: null, top: "armor", topC: chief ? "#46566e" : "#5f6f82", under: "long", over: "shoulder", coat: chief ? "haori" : "none", coatC: "#c9ced8", legs: "guards", legsC: "#343c4a", hands: "plated", hat: "guard", mask: chief ? "scarf" : "filter", neck: "none", carry: "hip", waist: "none" }; }
/* somebody who speaks for a village, in good clothes and with its headband */
export function envoyLook(c, v, tag) { const l = local(c, v, "envoy " + tag, { nin: 1, age: 44 }); return { ...l, mask: "none", coat: "haori", coatC: ["#5b4a6b", "#4a5f57", "#6b4a3a", "#3f4f70"][(String(tag).length + String(v).length) % 4], carry: "none" }; }
/* anybody else who has to stand somewhere in a picture */
export const someLook = (c, v, tag, o) => local(c, v, tag, o);
/* somebody at the daimyo's court: the clothes of the office, in the colors and faces of the country (data/court.js) */
export function courtLook(c, p) {
  const o = COURTIERS[p.office] || {}, l = local(c, c.village, "court " + p.name, { g: p.g || (isWoman(p.name) ? "f" : "m"), age: p.age || 46 }), n = [...String(p.name)].reduce((a, q) => a + q.charCodeAt(0), 0), rich = ["#5b2a3c", "#2f3f66", "#3c5a4a", "#6b4a24", "#4a3566"][n % 5];
  const base = { ...l, mask: "none", hat: "none", band: null, under: "shirt", over: "none", carry: o.carry || "none", waist: "obi", legs: "long", feet: "sandals", neck: p.office === "p" ? "beads" : "none", top: o.top || "robe", topC: rich, legsC: "#2b2a33", coat: o.coat || "none", coatC: "#e8dcc0" };
  return p.ruler ? { ...base, top: "robe", coat: "haori", topC: "#7a2230", coatC: "#d9a441", hat: "court" } : base;
}
/* the nine people of the street, in what they wear at work (life/folk.js) */
const WORK = { cook: { over: "waist", overC: "#e8dcc0", hat: "none", hands: "none", topC: "#7d4a3a" }, merchant: { coat: "haori", coatC: "#6b4a24", top: "robe", carry: "pouch" }, smith: { over: "strapvest", overC: "#4a3a30", hands: "gloves", handC: "#3b2f2a" }, guard: { nin: 1, over: "vest", carry: "staff" }, veteran: { nin: 1, coat: "cape", coatC: "#4c4a44" }, teacher: { nin: 1, carry: "scroll" }, medic: { coat: "medic", coatC: "#f1ece0" }, elder: { top: "robe", carry: "none" }, apprentice: { carry: "none" } };
export function folkLook(c, f) { const w = WORK[f.role] || {}, { nin, ...on } = w, her = (f.g || (isWoman(f.name) ? "f" : "m")) === "f"; return { ...local(c, c.village, "folk " + f.name, { g: her ? "f" : "m", age: f.age, nin: nin || (f.role === "apprentice" && f.rank > 0), kid: f.age < 13 ? 1 : 0 }), mask: "none", ...on }; }
function lookAs(c, id, q) {
  if (id.startsWith("fk:")) { const f = ((c.folk || {}).list || []).find((x) => x.role === id.slice(3)); return f ? folkLook(c, f) : local(c, c.village, id, {}); }
  if (id === "me") return lookOfLife(c); if (id === "sensei" && c.sensei) return faceFor(c, c.sensei); const mate = id === "a" ? 0 : id === "b" ? 1 : -1; if (mate >= 0) { const m = q.team[mate], p = m && (c.team || []).concat((c.cmd || {}).team || []).find((t) => t.name === m.name); return p ? faceFor(c, p) : local(c, c.village, (m || {}).name || id, { nin: 1, kid: 1, g: (m || {}).g }); }
  if (id === "rival" || id === "rival2" || id === "hurt") { const n = (q.rivals.names || [])[id === "rival2" ? 1 : 0] || {}; return local(c, q.rivals.v, n.name || n.n || id, { nin: 1, kid: c.age < 13 ? 1 : 0, age: Math.min(18, c.age), g: n.g }); }
  if (id === "guest") { const n = (q.rivals.names || [])[0] || {}; return local(c, q.rivals.v, n.n || id, { nin: 1, g: n.g, age: 37 }); }
  if (id.startsWith("ct:")) { const k = id.slice(3), p = ((c.court || {}).folk || {})[k]; return courtLook(c, k === "d" ? { ruler: 1, name: ((c.daimyo || {})[c.village] || {}).name || "daimyo" } : { ...(p || { name: k }), office: k }); } if (/^x\d$/.test(id)) return local(c, q.host, "court " + id + (q.seed || ""), { age: id === "x1" ? 38 : 52 });
  if (id.startsWith("clan:")) return local(c, q.host, id, { clan: id.slice(5), nin: 1, age: 35 }); if (id === "child") return local(c, q.host, "child", { kid: 2 }); if (id === "hunter") return hunterLook(local(c, q.host, "hunter", { nin: 1 }), like(c, q.host), "tracker"); if (id === "chief") return local(c, q.host, "chief", { nin: 1, age: 48 }); if (id.startsWith("guard")) return local(c, q.host, id, { nin: 1 });
  return local(c, q.host, id, { age: id === "old" ? 70 : 44 });
}
export function SceneView({ c, scene, host, team, rivals, clan, seed, label, who, band }) { const lost = useLost();
  const ref = useRef(null), key = JSON.stringify([scene, host, clan, seed, c.year, who ? who.map((p) => p.k || p.id) : 0]);
  useEffect(() => {
    const cv = ref.current; if (!cv || !scene) return undefined; let last = 0; const m = placeIn(c, host), air = m ? { like: m.like === "yuki" || m.spot === "snow" ? "yuki" : { tea: "kusa", rivers: "konoha", bears: "taki" }[m.spot] || m.like, roof: m.color } : host, cast = who || scene.who.concat(clan && !scene.who.some((p) => p.id === "hunter") ? [{ id: "clan:" + clan.clan, x: 925, tall: 225, left: true }] : []);
    const go = () => { const w = cv.clientWidth; if (w < 40 || Math.abs(w - last) < 3) return; last = w; const z = Math.min(2, window.devicePixelRatio || 1), W = 1000, H = 430, top = band ? H - band : 0, k = (w * z) / W; cv.width = Math.round(w * z); cv.height = Math.round((w * z * (H - top)) / W); const g = cv.getContext("2d"); /* a band is the same picture without the upper part of the sky */ g.setTransform(k, 0, 0, k, 0, -top * k);
      drawScene(g, W, H, { ...scene, air, seed, town: scene.place === "village" ? { ...builtOf(c, host), faces: host === "konoha" && !c.founded ? carvedOf(c) : [] } : null, weather: scene.weather || weatherOf(typeof air === "string" ? air : air.like, rnd(seed, 9)), back: clan ? clan.art + (scene.back ? "," + scene.back : "") : scene.back }, () => cast.forEach((p) => { const L = p.look || lookAs(c, p.id, { host, team, rivals, seed }), tall = (p.tall || 250) * (["me", "a", "b", "rival", "rival2", "hurt"].includes(p.id) ? (c.age < 14 ? 0.86 : c.age < 17 ? 0.92 : 0.98) : p.id === "chief" ? 1.08 : p.id === "child" ? 0.95 : 1), y = (p.y || H * 0.945) + (p.pose && p.pose.down ? tall * 0.2 : 0), S = scissors(g, W, { edge: 0.6 }); S.cut(oval(p.x, y + 2, tall * 0.17, tall * 0.03), "rgba(20,10,30,.24)", { flat: 1, plain: 1 }); g.save(); g.translate(p.x, y); drawLook(g, L, tall / heightOf({}, 1), { up: false, right: !p.left, t: 1 }, p.pose || (p.id === "hurt" ? { bound: true } : {})); g.restore(); })); };
    go(); if (typeof ResizeObserver === "undefined") return undefined; const R = new ResizeObserver(go); R.observe(cv); return () => R.disconnect();
  }, [key, lost]); // eslint-disable-line
  return <canvas ref={ref} role="img" aria-label={label} data-scene={(scene || {}).stage} style={{ display: "block", width: "100%", aspectRatio: "1000 / " + (band || 430), borderRadius: 12, border: "1px solid " + T.line }} />;
}
