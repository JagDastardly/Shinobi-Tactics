/* What the people of a family have in common, for a clan that somebody has made: kin = { beast, skin, hair, eye, build, height, sign, paint }
     beast   the blood of an animal { k, much, color } or null (data/beasts.js)
     skin    [from, to] in SKINS, at most four tones apart     hair, eye   one to three colors, the first one is the most common
     build, height   what is usual, or null                    sign   something that everybody recognizes them by: a key of KIN_SIGNS, or null
     paint   a mark that is painted on every child of the family, and its color: { k, c } or null
   Ancestors, relatives and everybody who carries the name are made from it: familyOf(kin) is an entry of FAMILY (data/cultures.js). Children get their looks from their parents
   (core/genes.js), so a family changes when somebody from elsewhere marries into it. drift() writes that down when the next one takes over */
import { EYES, HAIRS, SKINS, dice } from "./looks.js";
import { BEASTS, beastColor, mendBeast } from "./beasts.js";

export const KIN_SIGNS = {
  freckles: ["Freckles", { mark: "freckles" }], mole: ["A beauty mark", { mark: "mole" }], brows: ["Heavy eyebrows", { brow: ["thick"] }], thinbrows: ["Short eyebrows", { brow: ["short"] }], split: ["Split eyebrows", { brow: ["split"] }], teeth: ["Sharp teeth", { mouth: ["fang", "fangs", "fang"] }],
  bigears: ["Large ears", { ears: ["large"] }], pointed: ["Pointed ears", { ears: ["point"] }], nose: ["A strong nose", { nose: ["strong"] }], hook: ["A hooked nose", { nose: ["hook"] }], button: ["A small round nose", { nose: ["button"] }], round: ["Round faces", { head: ["round", "soft"] }], jaw: ["A strong jaw", { head: ["strong", "square"] }], bones: ["High cheekbones", { head: ["diamond"] }],
  narrow: ["Narrow eyes", { eyes: ["narrow", "sharp"] }], large: ["Large eyes", { eyes: ["large"] }], sleepy: ["Sleepy eyes", { eyes: ["hooded", "tired"] }], catlike: ["Slanted eyes", { eyes: ["cat"] }], lips: ["Full lips", { mouth: ["lips"] }], streak: ["A white streak in the hair", { streak: "#ece8df" }], curls: ["Curly hair", { front: ["curls", "twists"] }], wildhair: ["Hair that cannot be tamed", { front: ["wild", "spiky", "choppy"] }],
};
export const KIN_PAINT = { fangs: "Cheek fangs", stripe: "Cheek stripes", lines: "Eye lines", dots: "Brow dots", three: "Three dots", bars: "Two bars", wave: "Wave", crest: "Crescent", brow: "Forehead mark", chin: "Chin stripe" };
const has = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k), hexes = (l, all, n) => [...new Set((Array.isArray(l) ? l : []).filter((x) => all.includes(x)))].slice(0, n);
/* people as they are around a village, for families that nobody has thought about: skin, hair and eyes that go together */
const USUAL = [{ skin: [0, 2], hair: [0, 1], eye: [0, 1] }, { skin: [1, 3], hair: [1, 2], eye: [1, 2] }, { skin: [0, 2], hair: [5, 6], eye: [8, 9] }, { skin: [2, 4], hair: [2, 3], eye: [2, 5] }, { skin: [5, 8], hair: [0, 1], eye: [0, 1] }, { skin: [7, 10], hair: [0, 1], eye: [0, 2] }, { skin: [0, 1], hair: [7, 8], eye: [14, 9] }, { skin: [1, 3], hair: [9, 10], eye: [6, 2] }, { skin: [3, 5], hair: [3, 4], eye: [3, 1] }, { skin: [0, 2], hair: [14, 0], eye: [7, 8] }];
export function someKin(seed) { const r = dice("kin:" + seed), U = r.of(USUAL), s = Object.keys(KIN_SIGNS); return { beast: null, skin: U.skin.slice(), hair: U.hair.map((i) => HAIRS[i]), eye: U.eye.map((i) => EYES[i]), build: r.p(25) ? r.of(["slim", "broad"]) : null, height: r.p(25) ? r.of(["short", "tall"]) : null, sign: r.p(60) ? r.of(s) : null, paint: null }; }
/* put right. Nothing that comes from a file is trusted. seed: for whatever is missing */
export function mendKin(k, seed) {
  const o = someKin(seed); if (!k || typeof k !== "object") return o; const n = (v, d) => (Number.isInteger(v) && v >= 0 && v < SKINS.length ? v : d), S = Array.isArray(k.skin) ? k.skin : [], a = n(S[0], o.skin[0]), b = n(S[1], o.skin[1]), lo = Math.min(a, b), hair = hexes(k.hair, HAIRS, 3), eye = hexes(k.eye, EYES, 3), beast = mendBeast(k.beast);
  return { beast: beast && !BEASTS[beast.k].only ? beast : null, skin: [lo, Math.min(Math.max(a, b), lo + 3)], hair: hair.length ? hair : o.hair, eye: eye.length ? eye : o.eye, build: ["slim", "mid", "broad", "big"].includes(k.build) ? k.build : null, height: ["short", "mid", "tall"].includes(k.height) ? k.height : null, sign: has(KIN_SIGNS, k.sign) ? k.sign : null, paint: k.paint && has(KIN_PAINT, k.paint.k) && /^#[0-9a-f]{6}$/i.test(k.paint.c || "") ? { k: k.paint.k, c: k.paint.c } : null };
}
/* as an entry of FAMILY */
export function familyOf(kin) {
  if (!kin) return null; const S = kin.sign ? KIN_SIGNS[kin.sign][1] : {}, [a, b] = kin.skin; return { hair: kin.hair.concat(kin.hair.slice(0, 1)), skin: [a, b], eye: kin.eye.concat(kin.eye.slice(0, 1)), ...(kin.build ? { build: kin.build } : {}), ...(kin.height ? { height: [kin.height] } : {}), ...S, ...(kin.paint ? { mark: kin.paint.k, markC: kin.paint.c } : {}), ...(kin.beast ? { beast: kin.beast } : {}) };
}
/* the colors of hair in words, each once */
const near = (h) => { const p = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), a = p(h), W = [["black", "#17151c"], ["dark brown", "#2d2320"], ["dark brown", "#4a3021"], ["brown", "#6d4327"], ["light brown", "#96602f"], ["dark blond", "#c79a4a"], ["blond", "#e6cf8c"], ["white", "#ece8df"], ["silver", "#9aa0a8"], ["copper", "#a8643c"], ["red", "#b5402c"], ["dark red", "#7d2430"], ["pink", "#d9789a"], ["purple", "#7a4d8f"], ["blue", "#3d4f94"], ["light blue", "#4f9ac2"], ["green", "#3f8a78"], ["moss green", "#5c7a3c"], ["orange", "#e08a35"], ["gray", "#5d6470"]]; return W.map(([n, x]) => [n, p(x).reduce((t, v, i) => t + Math.abs(v - a[i]), 0)]).sort((x, y) => x[1] - y[1])[0][0]; };
const EYE_WORD = { "#2b2024": "black", "#4b2f1f": "dark brown", "#7a4f28": "brown", "#a9772f": "light brown", "#c9a03a": "golden", "#5f7f3a": "green", "#2f7d5f": "deep green", "#2f7f9c": "blue-green", "#3b62b5": "blue", "#7fa9d6": "light blue", "#7d55b0": "violet", "#b04a6d": "pink", "#b8392e": "red", "#d9762b": "orange", "#8a9099": "gray", "#d8dde6": "white" };
const or = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " or " + l[l.length - 1]), up = (t) => t.charAt(0).toUpperCase() + t.slice(1), uniq = (l) => [...new Set(l)];
export const kinHair = (k) => up(or(uniq(k.hair.map(near)))) + " hair", kinEyes = (k) => up(or(uniq(k.eye.map((e) => EYE_WORD[e] || "dark")))) + " eyes";
/* one or two sentences about how they look */
export function tellKin(k) {
  if (!k) return ""; const B = k.beast ? BEASTS[k.beast.k] : null, own = B && k.beast.much && beastColor(k.beast.k, k.beast.color).hair, first = B ? (k.beast.much ? "They have " + B.n.toLowerCase() + " blood, and it shows clearly. " : "They have a little " + B.n.toLowerCase() + " blood. ") : "";
  const parts = [own ? null : kinHair(k).toLowerCase(), B ? null : kinEyes(k).toLowerCase(), k.sign ? KIN_SIGNS[k.sign][0].toLowerCase().replace(/^hair that/, "hair that") : null].filter(Boolean); return first + (parts.length ? up(parts.length < 2 ? parts[0] : parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1]) + "." : "");
}
const closest = (h, all) => { const p = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), a = p(h); return all.map((x) => [x, p(x).reduce((t, v, i) => t + Math.abs(v - a[i]), 0)]).sort((x, y) => x[1] - y[1])[0][0]; };
const toneOf = (l) => SKINS.indexOf(closest(l.human || l.skin, SKINS));
/* a family that begins with somebody: it looks like that person, and like whoever they are married to */
export function kinFrom(look, other) {
  const L = [look, other].filter(Boolean), t = L.map(toneOf), b = mendBeast(look.beast), keep = b && !BEASTS[b.k].only ? b : null, marks = ["freckles", "mole"], sign = marks.includes(look.mark) ? look.mark : look.brow === "thick" ? "brows" : look.brow === "split" ? "split" : ["fang", "fangs"].includes(look.mouth) ? "teeth" : look.ears === "point" ? "pointed" : look.ears === "large" ? "bigears" : null;
  return { beast: keep, skin: [Math.min(...t), Math.min(Math.max(...t), Math.min(...t) + 3)], hair: uniq(L.map((l) => closest(l.born || l.hairC, HAIRS))), eye: uniq(L.map((l) => closest(l.eyeL, EYES))), build: null, height: null, sign, paint: null };
}
/* the next generation: what somebody new has brought with them belongs to the family now, and what nobody has any more is forgotten. Gives back [kin, what is new in words or null] */
export function drift(kin, look) {
  if (!kin || !look) return [kin, null]; const o = { ...kin, skin: kin.skin.slice(), hair: kin.hair.slice(), eye: kin.eye.slice() }, news = [], b = mendBeast(look.beast), h = closest(look.born || look.hairC, HAIRS), e = closest(look.eyeL, EYES), t = toneOf(look);
  if (b && !BEASTS[b.k].only) { if (!kin.beast) { o.beast = { ...b }; news.push(BEASTS[b.k].n.toLowerCase() + " blood"); } else if (kin.beast.k === b.k && b.much !== kin.beast.much) o.beast = { ...kin.beast, much: b.much }; } else if (kin.beast && kin.beast.much) o.beast = { ...kin.beast, much: 0 }; else if (kin.beast) o.beast = null;
  if (!(b && beastColor(b.k, b.color).hair)) { if (!o.hair.includes(h)) news.push(near(h) + " hair"); o.hair = [h].concat(o.hair.filter((x) => x !== h)).slice(0, 3); } if (!b) o.eye = [e].concat(o.eye.filter((x) => x !== e)).slice(0, 3);
  if (t < o.skin[0]) o.skin = [t, Math.min(o.skin[1], t + 3)]; else if (t > o.skin[1]) o.skin = [Math.max(o.skin[0], t - 3), t]; return [o, news.length ? news.join(" and ") : null];
}
