/* How women and men differ, without touching what they inherit (Update 22, for lives with c.art 2).
     The features (head, eyes, brow, nose, mouth, skin, hair color, marks) come from the people somebody belongs to and from the parents, as before.
     look.fin = "f" or "m" only says how these features are finished: the same almond eye gets lashes, or a heavier lid.
     USUAL says what is worn by whom. 95 of 100 people keep to it. The others take the finish and some of the things of the other list */
import { beardNow } from "./looks.js";
import { drawnTo } from "../core/drawn.js";
export const RARE = 5;
export const USUAL = {
  f: { hat: ["flower", "ribbon", "clip"], ears: ["drop", "tassel"], mouth: ["painted"], hairB: ["twin", "twinlow", "buns", "bob", "rings", "half", "wave", "layers", "lowbun", "puffs", "braids", "side"], hairF: ["hime", "crown", "loose", "framed", "airy", "swoop", "parted"], top: ["dress", "bind"], legs: ["skirt", "leggings"], neck: ["stone"], eyes: ["lashes"], mark: ["blush"] },
  m: { hat: ["straw"], ears: [], mouth: ["straw"], hairB: ["warrior", "sprout", "knot"], hairF: ["buzz", "crop", "upswept", "layered", "mohawk", "pomp", "under", "thin", "bald", "hightop", "slick"], top: ["bare", "suit"], legs: [], neck: [], eyes: [], mark: [] },
};
/* what somebody gets in place of a thing that is usual for the other list */
const INSTEAD = { f: { hat: ["none", "none", "none", "flower", "clip", "ribbon"], ears: ["stud", "none"], mouth: ["gentle", "flat"], hairB: ["long", "shoulder", "lowbun", "layers", "high", "bob"], hairF: ["curtain", "part", "loose", "airy", "swoop"], top: ["gi", "tunic", "collar"] }, m: { hat: ["none"], ears: ["stud", "none", "ring"], mouth: ["flat", "slight"], hairB: ["none", "none", "nape", "low", "warrior"], hairF: ["short", "crop", "layered", "upswept", "spiky"], top: ["gi", "collar", "tunic"], legs: ["trousers", "wide", "wrapped"], neck: ["none", "scarf"], eyes: ["almond", "narrow"], mark: ["none"] } };
/* the same for curly and tight hair, so that a cut always fits the hair somebody was born with */
const CURLED = { f: ["curls", "crown", "twists"], m: ["curls", "short", "twists", "buzz"] }, CURLY = ["curls", "crown", "afro", "hightop", "locs", "rows", "twists"], CURLYB = ["puffs", "locs", "wave", "rings"];
/* the wardrobe offers everything to a player, and only sorts it. Dice, strangers and the button for a random outfit keep to USUAL */
export const sorted = (slot, list, form, art) => { const o = (usualIn(art)[form === "f" ? "m" : "f"][slot] || []); return { usual: list.filter((x) => !o.includes(x)), other: list.filter((x) => o.includes(x)) }; };
/* Since 23 (c.art 3) women and men are easier to tell apart. What the other list has is hardly ever worn, and four people in a thousand look like the other list from head to foot.
   Nobody makes much of that: systems/mistaken.js. A player can always choose everything */
const USUAL3 = {
  f: { hat: ["flower", "ribbon", "clip"], ears: ["drop", "tassel"], mouth: ["painted", "lips"], hairB: ["twin", "twinlow", "buns", "bob", "rings", "half", "wave", "layers", "lowbun", "puffs", "braids", "side", "flick", "trio", "floor", "pinned", "aline"], hairF: ["hime", "crown", "loose", "framed", "airy", "swoop", "parted", "curtain", "veil"], top: ["dress", "bind", "wrap"], legs: ["skirt", "leggings", "long"], neck: ["stone", "collar"], eyes: ["lashes", "large", "bright"], mark: ["blush", "lids"], waist: ["obi"], under: ["bind"] },
  m: { hat: ["straw", "cap", "back"], ears: [], mouth: ["straw", "teeth"], hairB: ["warrior", "sprout", "knot", "mane", "nape"], hairF: ["buzz", "crop", "upswept", "layered", "mohawk", "pomp", "under", "thin", "rim", "bald", "hightop", "slick", "spiky", "wild", "flame", "bolt", "peaks", "tufts", "widow", "short"], top: ["bare", "suit", "vest", "open", "monk", "armor", "tee"], legs: ["cargo", "torn", "guards"], neck: [], eyes: [], mark: ["chin", "band"], build: ["big", "broad"], brow: ["thick", "angry"], over: ["straps", "scrolls", "shoulder", "armor", "vest", "monk"], waist: ["rope", "pelt"] },
};
const INSTEAD3 = { f: { hat: ["none", "none", "flower", "clip", "ribbon", "band"], ears: ["stud", "none"], mouth: ["gentle", "flat", "small"], hairB: ["long", "shoulder", "lowbun", "layers", "high", "bob", "braid", "pinned"], hairF: ["curtain", "part", "loose", "airy", "swoop", "choppy", "framed"], top: ["gi", "tunic", "collar", "wrap", "dress"], legs: ["leggings", "skirt", "shorts"], mark: ["none"], build: ["mid", "slim", "mid"], brow: ["plain", "thin"], over: ["none"], waist: ["obi", "sash"] },
  m: { hat: ["none"], ears: ["stud", "none", "ring"], mouth: ["flat", "slight"], hairB: ["none", "none", "nape", "low", "warrior", "none"], hairF: ["short", "crop", "layered", "upswept", "spiky", "tufts", "slick"], top: ["gi", "collar", "tunic", "tee", "open"], legs: ["trousers", "wide", "wrapped"], neck: ["none", "scarf"], eyes: ["almond", "narrow"], mark: ["none"], waist: ["sash", "none"], under: ["mesh", "none"] } };
export const usualIn = (art) => (art >= 3 ? USUAL3 : USUAL);
const num = (s) => { let h = 11; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
export const isRare = (name, art) => (art >= 3 ? num("rare3:" + name) % 10000 < (drawnTo(name) === "same" ? 52 : 40) : num("rare:" + name) % 100 < RARE);
/* Years show on everybody at their own time. look.grows says when, and data/looks.js (agedLook) draws it at the age somebody has:
     { y: age at which a beard grows in, or 0 for never, full: 1 for a thick one, g: age of the first gray hair, t: age at which the hair of a man gets thin, or 0, s: a number that decides the rest }
   Few men have a beard at thirty, about half of them at fifty-three, and most of them in old age. land: full beards in some countries, thin ones in others */
const FULL = ["kumo", "suna", "iwa", "yuki"], SHARE = [[20, 0], [25, 3], [30, 7], [35, 12], [40, 21], [45, 31], [50, 43], [55, 55], [60, 66], [65, 75], [70, 82], [80, 88]];
const ageAt = (u) => { for (let i = 1; i < SHARE.length; i++) if (u < SHARE[i][1]) { const [a, p] = SHARE[i - 1], [b, q] = SHARE[i]; return a + ((b - a) * (u - p)) / (q - p); } return 0; };
/* grow, gray: 0 to 6 from the genes (core/genesMore.js): how full and how early a beard grows, and how early the hair turns gray. Without genes the country and chance decide */
export function growsFor(name, gender, land, grow, gray) {
  const s = num("years:" + name) % 997, k = grow === undefined ? (FULL.includes(land) ? 4 : 2) : grow, y = gender === "f" ? 0 : ageAt((num("beard:" + name) % 1000) / 10), h = gray === undefined ? 3 : gray;
  return { y: y ? Math.max(20, Math.round(y + (3 - k) * 1.5)) : 0, full: k >= 4 ? 1 : 0, g: Math.max(30, Math.round(47 - (h - 3) * 3 + (s % 7) - 3)), t: gender !== "f" && s % 10 < 3 ? 52 + (s % 17) : 0, s };
}
/* tx: curls from the genes, 0 to 3. Curly hair keeps the cuts that suit it */
export function finish(look, { gender, name, age, land, grow, gray, tx, art }) {
  const rare = isRare(name, art), s = gender === "f" ? "f" : "m", form = rare ? (s === "f" ? "m" : "f") : s, other = usualIn(art)[form === "f" ? "m" : "f"], IN = (art >= 3 ? INSTEAD3 : INSTEAD)[form], l = { ...look, fin: form, rare };
  const curled = tx === undefined ? CURLY.includes(look.hairF) || CURLYB.includes(look.hairB) : tx >= 1.6, pick = (k, a) => a[num(k + name) % a.length]; Object.keys(other).forEach((k) => { if (other[k].includes(l[k])) l[k] = pick(k, k === "hairF" && curled ? CURLED[form] : IN[k] || ["none"]); }); if (rare && s === "m" && num("bloom:" + name) % 2) l.hat = pick("hat", ["flower", "clip", "ribbon"]);
  /* hair of the people somebody belongs to stays. Only cuts that anybody has are changed for a new one now and then */
  const plain = ["short", "part", "sweep", "curtain", "choppy", "spiky", "wind", "tufts", "bowl", "veil", "wild"]; if (!curled && plain.includes(l.hairF) && (l.hairF === "veil" || num("cut:" + name) % 100 < 55)) l.hairF = pick("cut2", form === "f" ? ["loose", "framed", "airy", "swoop", "parted"] : ["crop", "upswept", "layered"]); if (form === "f" && ["none", "nape"].includes(l.hairB) && !["buzz", "afro", "hightop", "twists", "bald"].includes(l.hairF)) l.hairB = pick("back2", ["shoulder", "long", "layers", "lowbun", "bob", "high", "braid"]); if (form === "m" && l.hairB !== "none" && num("back3:" + name) % 100 < 45) l.hairB = pick("back4", ["none", "nape", "warrior", "low"]);
  if (art >= 3 && ["bald", "thin", "rim"].includes(l.hairF)) l.hairF = form === "f" ? "part" : "crop"; /* hair that is gone comes with the years, and not with a name */
  if (l.eyes === "dot") l.eyes = "little"; if (l.mark === "chin") l.mark = "none"; if (["patchL", "patchR", "square", "round"].includes(l.glasses) && ["veil", "sweep"].includes(l.hairF)) l.hairF = curled ? CURLED[form][0] : form === "f" ? "parted" : "crop"; if (l.hairF === "rows" && !(art >= 3)) l.hairF = form === "f" ? "curls" : "twists"; l.grows = growsFor(name, rare ? "f" : s, land, grow, gray); if (art >= 3 && / Uzumaki$/.test(name || "")) l.grows.g += 28; /* they live long, and their hair keeps its color for most of it */ /* white from birth (data/kaguya.js): it cannot turn gray */ if (l.white) { l.grows.g = 120; delete l.white; } l.beard = beardNow(l.grows, age || 25); return l;
}

/* somebody drawn in the style of 22. grow, tx: from the genes, when they are known */
export const drawn = (look, o) => ({ ...finish(look, o), eyeArt: "both" });
/* only the lines, for a face that somebody has chosen or has always had */
export const lines = (look, gender) => (look ? { ...look, fin: look.fin || (gender === "f" ? "f" : "m"), eyeArt: "both" } : look);
export const plainLines = (look) => { if (!look) return look; const { fin, eyeArt, rare, grows, ...l } = look; void fin; void eyeArt; void rare; void grows; return l; };
