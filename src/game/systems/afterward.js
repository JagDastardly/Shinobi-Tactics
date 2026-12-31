/* What happens when the window has closed. Somebody who has hidden what they feel goes away and is alone with it, and you are told. It is never decided by a roll:
     who it is        the one whose feeling would come through if nobody were watching, and did not while everybody was (breaks() in data/moods.js)
     what they do     follows from what they always do with a feeling (data/afterward.js)
   A death always has one, if there is somebody like that. Everything else has one at most once a year.
     laterOf(c, s, p, a)   a: how the scene ended (systems/scenes.js). Gives { t, txt, line, next, q, d } or null */
import { AFTER } from "../data/afterward.js";
import { breaks, maskOf } from "../data/moods.js";
import { firstName } from "../core/text.js";
import { isWoman } from "../data/looks.js";
import { everyPeer, living, matesOf } from "./peers.js";
import { heartOf, nearTo } from "./feelings.js";
import { personOf } from "./scenes.js";
import { provide } from "./registry.js";

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1), hash = (t) => [...String(t)].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 9973, 7), pick = (l, n) => l[n % l.length];
const PRO = { he: ["he", "she"], him: ["him", "her"], his: ["his", "her"] };
export const told = (t, n, g, dead) => t.replace(/\{(he|him|his|He|His)\}/g, (m, k) => { const w = PRO[k.toLowerCase()][g === "f" ? 1 : 0]; return k[0] === "H" ? cap(w) : w; }).replace(/\{F\}/g, firstName(n || "")).replace(/\{D\}/g, firstName(dead || ""));
const sexOf = (p) => p.gender || p.g || (isWoman(p.name) ? "f" : "m");
const grown = (c, p) => (typeof p.age === "number" ? p.age : typeof p.b === "number" ? c.year - p.b : 30) >= 13;
/* the people who knew somebody, the closest to them first: whoever was in the same squad, then your own circle, then the family. Each with how much it means to them, 0 to 1 */
export function circleOf(c, p) {
  const out = [], add = (q, n) => { if (q && q.name && living(q) && q.name !== p.name && q.st !== "rog" && !q.rogue && !out.some((x) => x.p.name === q.name)) out.push({ p: q, near: n }); }, fam = [c.spouse, c.sibling, (c.parents || {}).m, (c.parents || {}).f].concat(c.sibs || [], (c.kids || []).filter((k) => (k.age || 0) >= 6)), mine = fam.includes(p) || p === c.spouse;
  if (typeof p.wed === "string") add(personOf(c, p.wed), 1); let m = []; try { m = matesOf(c, p); } catch (e) { m = []; } ((c.web || {}).t || []).filter((t) => !t.end && ["love", "wed"].includes(t.k) && (t.a === p.name || t.b === p.name)).forEach((t) => add(personOf(c, t.a === p.name ? t.b : t.a), 0.98)); m.forEach((q) => add(q, 0.88)); if (mine) fam.forEach((q) => add(q, 0.95)); if ((c.team || []).includes(p) || c.sensei === p) { (c.team || []).forEach((q) => add(q, 0.8)); add(c.sensei, 0.8); }
  everyPeer(c).filter((q) => q.rel >= 45 && q.clan && q.clan === p.clan).forEach((q) => add(q, 0.6)); everyPeer(c).filter((q) => q.rel >= 62).forEach((q) => add(q, 0.42)); return out;
}
const make = (c, what, mask, q, dead, seed) => { const l = (AFTER[what] || {})[mask]; if (!l) return null; const x = pick(l, hash(seed + c.year)), you = q === null; return { t: what === "grief" || what === "yours" ? "When the others had gone" : "Later", txt: told(x.t, you ? "" : q.name, you ? "" : sexOf(q), dead), line: x.pic, next: x.next, q: you ? null : q.name, d: dead || null, k: what === "joy" ? "g" : "n" }; };
export function laterOf(c, s, p, a) {
  const dead = a.dead || s.k === "fare"; if (c.age < 8 || c.rogue || c.jail) return null;
  if (dead) {
    const D = p || personOf(c, s.d); if (!D) return null; if (s.k !== "fare" && nearTo(c, D) >= 0.52) return null; /* there will be a funeral, and what comes after it belongs there */ const l = circleOf(c, D).filter((x) => grown(c, x.p)).map((x) => { const h = heartOf(c, x.p, x.near); return { ...x, h, gap: breaks({ ...h, alone: 1 }, "grief") - (maskOf(h) === "open" ? 9 : 0) }; }).filter((x) => x.gap > 0.45).sort((x, y) => y.near - x.near || y.gap - x.gap);
    const me = heartOf(c, null, nearTo(c, D)), mine = maskOf(me) !== "open" && breaks({ ...me, alone: 1 }, "grief") > 0.5 && breaks(me, "grief") < 0.8; if (mine && s.end !== "stay" && (!l.length || hash(D.name + "me") % 2)) return make(c, "yours", maskOf(me), null, D.name, D.name); return l.length ? make(c, "grief", maskOf(l[0].h), l[0].p, D.name, D.name + l[0].p.name) : null;
  }
  if (!p || !living(p) || !grown(c, p) || c.laterY === c.year || hash(p.name + s.k + c.year) % 5 > 2) return null; const mk = maskOf(heartOf(c, p, 0.5)), o = a.d >= 10 ? make(c, "joy", mk, p, null, p.name) : a.d <= -9 ? make(c, "hurt", mk, p, null, p.name) : null; if (o) c.laterY = c.year; return o;
}
provide("later", (c, s, p, a) => { try { return laterOf(c, s, p, a); } catch (e) { console.error("later", e); return null; } });
