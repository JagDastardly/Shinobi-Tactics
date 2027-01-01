/* The part of the opening film that belongs to a family somebody has made (data/clanFilm.js), with everything that is needed to draw it.
     ownFilm(c, vid)             for a life that begins in it: { K, home, look, crest, friend, cast, fighter }, or null. The people are the real ones: your parents and grandparents, and whoever else lives there
     tryFilm(k, vid, seed)       for a design that is still being made: what ui/filmScene.js and ui/signature.js need, with people as they would look (core/portrait.js)
   Used by ui/villageFilm.js and ui/clanOpening.jsx */
import { NO_GEAR } from "../data/accessories.js";
import { PLACES, homeOf, mendFilm, ownClan } from "../data/clanFilm.js";
import { ART } from "../data/art.js";
import { drawn } from "../data/forms.js";
import { mendKin } from "../data/kinLooks.js";
import { FIRST_EYE, mendEye } from "../data/ownEyes.js";
import { freshLook } from "../core/home.js";
import { unbound } from "../data/looks.js";
import { wider } from "../core/kin.js";
import { portrait } from "../core/portrait.js";
import { builtOf } from "../core/building.js";
import { TINTS } from "./chase.js";
import { signParts } from "./clanSigns.js";
import { faceFor, kinFace } from "./figures.js";
import { rushOf } from "./rush.js";
import { WILD } from "./sceneMaker.js";

const sum = (t) => { let h = 7; for (const x of String(t)) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h; };
/* at home nobody covers their face, and only those who stand guard or travel carry what they fight with. Nobody wears a headband indoors, and children never do */
const HATS = ["hood", "kage", "straw", "ears", "tilt", "tiltL"], ease = (armed, inside) => (l0) => { if (!l0) return null; const l = { ...l0, ...(armed && !l0.kid ? {} : NO_GEAR), mask: "none", hat: HATS.includes(l0.hat) ? "none" : l0.hat }; return inside || l.kid ? unbound(l) : l; };
const ROLES = ["gm", "gf", "pa", "ma", "un", "te", "tb", "ki", "kb"];
/* people as they would look. Two families, so that the children are not all the same */
function drawnCast(k, vid, seed) {
  const A = portrait(k.kin, seed, { vid }), B = portrait(k.kin, seed + "b", { vid }), son = (P) => P[2][0] === "Their son", two = (P) => (son(P) ? [P[2][1], P[3][1]] : [P[3][1], P[2][1]]), [pa, ma] = two(A);
  return { gm: A[0][1], gf: A[1][1], pa, ma, un: B[2][1], te: A[4][1], tb: B[4][1], ki: A[5][1], kb: B[5][1], jiro: B[3][1] };
}
/* whoever really lives there. A place that nobody has yet is given to somebody who could be one of them */
function realCast(c, K, vid) {
  const y = c.year || 0, out = {}, taken = new Set([c.name]), P = c.parents || {}, up = (p) => p && p.alive !== false, ageOf = (p) => (typeof p.age === "number" ? p.age : p.b ? y - p.b : 30), seed = sum(c.name), face = (f) => { try { return f(); } catch (e) { return null; } };
  const put = (k, p, f) => { if (out[k] || !p || taken.has(p.name)) return; const l = face(() => f(p)); if (l) { out[k] = l; taken.add(p.name); } }, mine = (p) => faceFor(c, p), far = (w) => kinFace(c, w, w.age);
  put("pa", up(P.f) && P.f, mine); put("ma", up(P.m) && P.m, mine); const kin = wider(c).filter((w) => w.alive !== false && !w.dead && w.look), sib = [c.sibling].concat(c.sibs || []).filter(up), home = ((c.clanMembers || {})[K.name] || (c.myClan || {}).members || []).filter((p) => up(p) && p.name), pick = (lo, hi, n) => { const l = home.filter((p) => !taken.has(p.name) && ageOf(p) >= lo && ageOf(p) <= hi); return l.length ? l[(seed + n) % l.length] : null; };
  const gender = (p) => p.g || p.gender; kin.filter((w) => w.gen === -2).forEach((w) => put(gender(w) === "f" ? "gm" : "gf", w, far)); ["gm", "gf"].forEach((k) => { if (!out[k]) put(k, home.find((p) => !taken.has(p.name) && ageOf(p) > 54 && (gender(p) === "f") === (k === "gm")), mine); });
  kin.filter((w) => w.gen === -1 && w.age > 17 && w.age < 55).forEach((w) => put("un", w, far)); put("un", pick(20, 50, 3), mine); sib.forEach((s) => { const a = ageOf(s); if (a > 4 && a < 12) put(out.ki ? "kb" : "ki", s, mine); else if (a > 12 && a < 19) put(out.te ? "tb" : "te", s, mine); });
  put("te", pick(13, 18, 1), mine); put("tb", pick(13, 18, 2), mine); put("ki", pick(5, 11, 4), mine); put("kb", pick(5, 11, 5), mine);
  if (ROLES.some((k) => !out[k])) { const D = drawnCast(K, vid, c.name); ROLES.forEach((k) => { if (!out[k]) out[k] = D[k]; }); } return out;
}
const scene = (K, vid) => ({ home: homeOf(K, vid, WILD[vid]), look: signParts(K), crest: { id: K.crest, col: K.color }, friend: K.film.animal }), calm = (K, cast) => { const f = ease(["guard", "road"].includes(K.film.does), PLACES[K.film.place].in); return Object.fromEntries(Object.entries(cast).map(([k, l]) => [k, f(l)])); };
export function ownFilm(c, vid) { const K = ownClan(c); if (!K) return null; const cast = calm(K, realCast(c, K, vid)), P = c.parents || {}, up = (p) => p && p.alive !== false, blood = (p) => up(p) && ((p.genes || {}).kg || []).includes(K.blood), l = ["m", "f"].filter((k) => blood(P[k])), all = l.length ? l : ["m", "f"].filter((k) => up(P[k])), one = all.length ? faceFor(c, P[all[sum(c.name) % all.length]]) : null; return { K, ...scene(K, vid), cast, fighter: one || cast.un }; }
const YEAR = 985;
/* whom they fight in it. They come from somewhere else */ const foesOf = (vid, seed) => ["a", "b", "c"].map((q, i) => ({ ...drawn(freshLook(seed + "foe" + q, { vid, gender: i === 1 ? "f" : "m", age: 30 }), { gender: i === 1 ? "f" : "m", name: seed + "foe" + q, age: 30, land: vid, art: ART }), ...NO_GEAR, band: "plain" }));
export function tryFilm(k0, vid, seed) { const k = { ...k0, kin: k0.kin || mendKin(null, k0.name || "a new family"), film: mendFilm(k0.film, k0) }, T = TINTS[vid] || TINTS.konoha, cast = calm(k, drawnCast(k, vid, seed)); return { c: { year: YEAR }, vid, T, base: { ...T, base: T.road, rush: rushOf("wild", vid) }, built: { ...builtOf({ year: YEAR, village: vid }, vid), pad: 0, weather: "", is: { clan: null, color: k.color, crest: { id: k.crest, col: k.color }, names: [], clans: [], cast: [], war: false } }, place: WILD[vid] || "forest", ...scene(k, vid), cast, name: k.name, I: {}, fighters: [{ ...cast.un, ...NO_GEAR, ...(k.kind === "dojutsu" ? { eyeKind: { k: "made", ...(mendEye(k.eye) || FIRST_EYE), grow: [], on: true } } : {}) }], foes: foesOf(vid === "iwa" ? "suna" : "iwa", seed) }; }
