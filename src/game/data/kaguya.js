/* How the Kaguya look since c.art 6 (data/art.js): pale, with white hair, all of them, hardly any eyebrows, two dots or more on the forehead, and clothes that nobody else wears. ui/figureBone.js draws all of it.
     dressKaguya(l, r, m, o)   the look l in the clothes of one of their dances. r: dice (data/looks.js), m: a man, o: { rank, civil }
     bonesOf(who)              what grows out of somebody: { bone, horn }. who: { name, kg, rank, rogue, plain, kid }
     swordOf(name)             which sword somebody carries who was born without the release: a part of data/accessories.js
   Everybody of the clan learns the same dances. Whoever was born with the release does it with their own bones, and everybody else with a sword that was carved from one.
   A new outfit: a line in DANCES, a top in ui/figureBone.js and its name in data/looks.js */
import { SKINS, dice } from "./looks.js";

export const RELEASE = "Shikotsumyaku";
/* The hair of everybody in the clan is white from birth, and stays it: nothing turns gray (data/forms.js). Who the other parent is makes no difference. */
export const WHITES = ["#f4f1ea", "#ece8df", "#e6e8ee", "#efeae0"];
/* light cloth, as they have always worn it, and for one in three something dark, on which the white hair stands out. Each with the colors that go with it */
const DARKS = ["#3b3542", "#4a3f59", "#343a4c"], CLOTH = ["#ece6d6", "#ece6d6", "#ece6d6", "#e4dccb", "#dcd6cf", "#d8cdb6", ...DARKS], TRIM = ["#96302b", "#96302b", "#a8452f", "#5a3f6b", "#35406b", "#4f5f3a", "#2b2530"], ON_DARK = ["#d8cdb6", "#b5483a", "#a9824f"], LEGS = ["#2b2530", "#3d3a36", "#4a3a34", "#d8cdb6", "#5a4f5e"];
/* one for each dance. w: how usual it is. What is not named here is left away */
const DANCES = [
  { w: 3, top: "kg-camellia", legs: ["wrapped", "leggings", "crop"], feet: ["bare", "wraps", "sandals"], hands: ["kg-rings", "wraps", "none"], neck: ["none", "kg-tusk"], waist: ["none"] },
  { w: 4, top: "kg-willow", legs: ["wrapped", "wide", "crop"], feet: ["bare", "wraps", "sandals"], hands: ["none", "none", "wraps"], neck: ["kg-curved", "none", "kg-tusk"], waist: ["none", "kg-rope"] },
  { w: 3, top: "kg-larch", legs: ["wrapped", "leggings", "trousers"], feet: ["wraps", "bare", "sandals"], hands: ["kg-rings", "wraps", "none"], neck: ["kg-tusk", "none"], waist: ["none", "kg-rope"] },
  { w: 2, top: "kg-clematis", legs: ["wide", "trousers"], feet: ["bare", "bare", "wraps"], hands: ["kg-rings", "none"], neck: ["none"], waist: ["none"] },
  { w: 3, top: "kg-bracken", legs: ["wide", "trousers"], feet: ["bare", "sandals", "wraps"], hands: ["none"], neck: ["kg-curved", "none"], waist: ["none", "kg-rope"] },
  { w: 2, top: "kg-old", legs: ["wide", "wrapped", "crop"], feet: ["bare", "wraps"], hands: ["kg-rings", "none"], neck: ["kg-curved", "kg-tusk", "none"], waist: ["kg-rope", "kg-rope", "none"] },
];
const EVERY_DAY = DANCES.filter((d) => ["kg-old", "kg-bracken", "kg-willow"].includes(d.top));
const weigh = (r, list) => { let x = r.f() * list.reduce((n, d) => n + d.w, 0); return list.find((d) => { x -= d.w; return x <= 0; }) || list[0]; };
const MARK = { dots: 30, "kg-eyes": 22, "kg-row": 14, "kg-zig": 12, "kg-fall": 12, "kg-war": 10 };
const of = (r, W) => { let x = r.f() * Object.values(W).reduce((a, b) => a + b, 0); return Object.keys(W).find((k) => { x -= W[k]; return x <= 0; }) || Object.keys(W)[0]; };
export function dressKaguya(l, r, m, o) {
  const civil = !!(o || {}).civil, d = weigh(r, civil ? EVERY_DAY : DANCES), top = r.of(CLOTH), dark = DARKS.includes(top), trim = r.of(dark ? ON_DARK : TRIM), n = { ...l };
  n.hairC = n.born = r.of(WHITES); n.white = 1; n.hairM = "none"; n.hairF = of(r, { "kg-zig": 42, "kg-hanks": 22, parted: 12, framed: m ? 4 : 12, curtain: 10, part: 6 }); n.hairB = n.hairF === "kg-zig" && r.p(46) ? "kg-loops" : r.of(m ? ["long", "low", "bound", "none", "nape", "long"] : ["long", "floor", "bound", "low", "long", "braid"]);
  n.brow = r.of(["none", "none", "thin", "short"]); n.mark = civil ? r.of(["dots", "dots", "kg-row"]) : of(r, MARK); n.markC = r.p(74) ? "#8f2f2a" : r.of(["#2b2024", "#5a3f6b", "#a8322a"]); n.eyes = r.of(["narrow", "almond", "calm", "sharp", "mono", "hooded", m ? "keen" : "elegant"]); n.eyeL = n.eyeR = r.of(["#2b2024", "#3c3a3e", "#4c6b55", "#5f7a5a", "#6b6f78", "#4b2f1f"]); n.mouth = r.of(["flat", "small", "frown", "flat", m ? "flat" : "painted"]); n.head = r.of(["oval", "long", "sharp", "diamond", "heart"]); if (["full", "long", "strap"].includes(n.beard)) n.beard = "none"; if (n.beard !== "none" && r.p(70)) n.beard = "none";
  Object.assign(n, { top: d.top, topC: top, trimC: trim, under: "none", over: "none", coat: "none", coatP: "none", mask: "none", glasses: ["patchL", "patchR"].includes(n.glasses) ? n.glasses : "none", legs: r.of(d.legs), legsC: r.of(LEGS.filter((x) => x !== top)), feet: r.of(d.feet), hands: r.of(d.hands), neck: r.of(d.neck), waist: r.of(d.waist), neckC: trim, carry: "none", side: "none" });
  if (!civil && ["kg-willow", "kg-old", "kg-larch"].includes(d.top) && r.p(16)) { n.over = "kg-hide"; n.overC = r.of(["#8a7358", "#6b6258", "#a89a86", "#4a4038"]); n.overT = trim; } if (["straw", "hood", "cap", "beanie", "back"].includes(n.hat)) n.hat = "none"; return n;
}
/* A relative, whose face comes from the genes (core/kin.js): the eyes and the shape of the face stay, and everything else is as in every family of the clan, the white hair included. Hair that is too curly for a zigzag parting stays as well */
const FACE = ["eyes", "eyeL", "eyeR", "mouth", "head", "beard"], CURLY = ["afro", "hightop", "locs", "rows", "twists", "curls", "bald", "buzz", "thin", "rim"];
export function inRobes(l, clan, art, name, m, old) {
  if (clan !== "Kaguya" || !(art >= 6) || l.body || l.beast) return l; const n = dressKaguya(l, dice("dance of:" + name), m, {}); FACE.concat(CURLY.includes(l.hairF) ? ["hairF", "hairB"] : []).forEach((k) => { n[k] = l[k]; }); /* old: somebody from a generation that only married among themselves. Children of today can look like their other parent */ if (old && SKINS.indexOf(n.skin) > 2) n.skin = SKINS[2]; return n;
}
/* a throw for a name that does not depend on the other ones for the same name */
const roll = (s, n) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0; return ((h ^ (h >>> 16)) >>> 0) % n; };
const pick = (s, W) => { let x = roll(s, Object.values(W).reduce((a, b) => a + b, 0)); return Object.keys(W).find((k) => { x -= W[k]; return x < 0; }); };
/* not everybody who could shows it. Bone in the face is rare, and so is somebody who lets all of it out at once */
const SHOWS = 46, WHERE = { arm: 24, shoulder: 22, spine: 16, ribs: 12, cheek: 10, brow: 8, lance: 4, all: 4 }, HORNS = { nubs: 30, tall: 16, back: 16, wide: 10, ram: 8, crown: 6, one: 6, antlers: 4, broken: 4 };
export function bonesOf(who) {
  if (!who || !who.name) return {}; const has = who.kg === RELEASE, out = {}, fights = !who.plain && !who.kid && ((who.rank || 0) >= 2 || who.rogue); if (roll("horns:" + who.name, 100) < (has ? 26 : 9)) out.horn = who.kid ? "nubs" : pick("which horns:" + who.name, HORNS);
  if (has && fights && roll("bone:" + who.name, 100) < SHOWS) out.bone = pick("where the bone is:" + who.name, WHERE); return out;
}
export const swordOf = (name) => pick("which sword:" + name, { "kg-sword": 52, "kg-pair": 26, "kg-blade": 22 });
/* the look of somebody without the release: no bone, and one of the swords, unless they have another blade already. blades: does a part of the wardrobe have an edge */
export const withSword = (l, k, isBlade) => { const n = { ...l, bone: "none" }; if (!isBlade(n.carry) && !isBlade(n.side)) n[k === "kg-sword" ? "side" : "carry"] = k; return n; };
/* seven out of ten would rather have their own clothes than the vest of a village, and six out of ten keep them when they leave it */
export const keepsOwn = (name, rogue) => roll("own clothes:" + name, 10) < (rogue ? 6 : 7);
