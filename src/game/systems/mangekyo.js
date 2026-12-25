/* Whose eyes they are. A Sharingan has a bent, chosen when it matures. A Mangekyo opens one eye at a time, each with a power
   of its own; the second one opens a few years later, and only then can the giant stand. Each power has a second technique
   for whoever lives long enough with it. data/mangekyo.js has the words and numbers.
   c.eye: { bent, side, power, power2, eye2At, deep: [ids], seed, glow, lean: [ids from a parent] } */
import { P, cl, pick, rr } from "../core/helpers.js";
import { lucky } from "../core/luck.js";
import { ARMS, BENTS, EYE_POWERS, GLOWS, OLD_POWERS } from "../data/mangekyo.js";
import { eyeShow } from "../powers/eyes.js";
import { chron } from "../world/chronicle.js";
import { GEAR_BONUS, onHeir, onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

const ALL = EYE_POWERS.concat(OLD_POWERS); export const eyePower = (id) => ALL.find((p) => p.id === id) || null;
const has = (c) => !!c.eye && c.eye.t === "Sharingan";
/* which power opens. way: how the path ended. The heart, the family and the other eye all weigh on it, and none of them decides */
export function rollEye(c, way, not) {
  const e = c.eye || {}, h = e.heart || 0, first = not ? eyePower(not) : null; const w = EYE_POWERS.filter((p) => p.id !== not).map((p) => [p, (p.way === way ? 3 : 1) * (h >= 25 && p.way === "betray" ? 1.8 : 1) * (h <= -25 && p.way === "vow" ? 1.8 : 1) * ((e.lean || []).includes(p.id) ? 2.5 : 1) * (first && first.near.includes(p.id) ? 5 : 1)]);
  let r = Math.random() * w.reduce((a, x) => a + x[1], 0); for (const [p, n] of w) { r -= n; if (r <= 0) return p; } return w[0][0];
}
provide("rollEye", (c, way) => rollEye(c, way));
/* a pattern of its own, and the side it opened on */
provide("newEye", (c) => { const e = c.eye; e.seed = e.seed || rr(1, 9999); e.side = e.side || pick(["left", "right"]); e.glow = e.glow || pick(Object.keys(GLOWS)); });
export const sidesOf = (c) => { const e = c.eye || {}, a = { id: e.power, side: e.side || "left" }, b = { id: e.power2 || null, side: (e.side || "left") === "left" ? "right" : "left" }; return a.side === "left" ? [a, b] : [b, a]; };
const know = (c, j) => { if (!c.jutsu.includes(j)) c.jutsu.push(j); };
export function openSecond(c, L) {
  const e = c.eye; if (!has(c) || !e.mangekyo || e.power2 || e.rinnegan || !e.power) return false; const p = rollEye(c, null, e.power), side = (e.side || "left") === "left" ? "right" : "left"; e.side = e.side || "left"; e.seed = e.seed || rr(1, 9999); e.glow = e.glow || pick(Object.keys(GLOWS)); e.power2 = p.id; e.eye2At = c.age; know(c, p.j); c.stats.gen = cl(c.stats.gen + 4);
  const story = "Your " + side + " eye aches for a week, and then the same pattern opens in it. It does something different. " + p.n + ": " + p.d; P(L, story, "e"); chron(c, { txt: c.name + "'s second Mangekyo eye opened. Its power: " + p.n + ".", cat: "legend", line: c.name });
  eyeShow(c, { stage: "mk", lv: 3, mk: e.pattern || e.power, seed: e.seed, k: "second", head: "THE SECOND EYE OPENS", title: "Mangekyo Sharingan: " + p.n, story, gains: [["Genjutsu", 4]], unlock: [p.j], btn: "OPEN BOTH EYES", btn2: null, dh: 0 }); return true;
}
provide("giantArm", (c) => { const p = eyePower((c.eye || {}).power); if (!p || c.canonId) return null; const a = ARMS[p.arm]; know(c, a[1]); c.eye.glow = c.eye.glow || pick(Object.keys(GLOWS)); return { n: a[0], j: a[1], glow: c.eye.glow }; });
/* the second technique an eye has. It takes years with it, or a brother's eyes */
export const deepOf = (c, id) => ((c.eye || {}).deep || []).includes(id);
function deepen(c, L) { const e = c.eye; for (const [id, at] of [[e.power, e.mkAt], [e.power2, e.eye2At]]) { const p = eyePower(id); if (!p || !p.j2 || deepOf(c, id) || c.jutsu.includes(p.j2)) continue; const years = c.age - (at || c.age); if (!e.eternal && (years < 5 || c.stats.gen < 70)) continue; if (!lucky(c, e.eternal ? 45 : 16)) continue; e.deep = (e.deep || []).concat([id]); know(c, p.j2); P(L, "You found another technique inside " + p.n + ". You have learned " + p.j2 + ".", "e"); return; } }
onYear("whose eyes they are", (c, L) => {
  if (!has(c) || c.alive === false || c.watching || c.canonId) return; const e = c.eye;
  if (!e.bent && (e.lv || 0) >= 3) queueScene(c, "eye:bent", { id: "bent" });
  if (e.mangekyo && !e.rinnegan && !c.eyeAwake && !(e.graft && !e.graft.born)) { if (!e.power2 && e.power && c.age - (e.mkAt === undefined || e.mkAt === null ? c.age - 5 : e.mkAt) >= 2 && lucky(c, e.eternal ? 60 : 22)) { openSecond(c, L); return; } }
  if (e.mangekyo) deepen(c, L);
});
scenes({ "eye:bent": { who: false, head: "YOUR SHARINGAN", t: "What it does best", d: "Every mature Sharingan is better at one thing. Yours has been leaning for a while, and what you practice now will settle it. This is permanent.",
  a: () => Object.entries(BENTS).map(([k, B]) => ({ t: B.n + ". " + B.d, s: B.s, e: (c, L) => { if (!c.eye) { P(L, "You worked on your eyes, but there was no progress.", "n"); return; } c.eye.bent = k; P(L, { copy: "You watched a man fold paper once, and could do it at once. Your eyes are learning to copy.", dream: "You made a cat walk around a chair that was not there. Your illusions are becoming stronger.", sight: "You caught a cup before it fell. Your eyes are learning to see what is about to happen." }[k], "g"); } })) } });
GEAR_BONUS.push((c, k) => { const b = has(c) && (c.eye.lv || 0) >= 3 ? c.eye.bent : null; return !b ? 0 : b === "dream" && k === "gen" ? 6 : b === "sight" && k === "eva" ? 3 : b === "sight" && k === "read" ? 8 : 0; });
/* a child does not get the eyes. A child gets what they lean towards */
onHeir("the family's eyes", (old, nc) => { if (!nc.eye || nc.eye.t !== "Sharingan") return; const e = old.eye || {}; ["bent", "power2", "eye2At", "deep", "seed", "glow", "side", "pattern"].forEach((k) => { delete nc.eye[k]; }); const lean = [e.power, e.power2].concat(e.lean || []).filter((x) => x && EYE_POWERS.some((p) => p.id === x)); if (lean.length) nc.eye.lean = [...new Set(lean)].slice(0, 3); });
