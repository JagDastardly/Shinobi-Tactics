/* A dojutsu that somebody has designed: what can be chosen, and how a choice is put right. The drawing is ui/ownEye.js.
     { mark, n: how many, tilt: how far the marks lean, rings: 0 to 3, pupil, white, c: the iris, c2: the second color, ink: the color of the marks,
       span: how much of the eye it changes, round: what shows around the eye while it is used, only: "R" for one eye }
   How it fits the setting: the eyes of the story have one strong color and a few black shapes that repeat around the pupil. Most change only the iris. A few reach further: one is wide and pale,
   one has rings over the whole eyeball, one darkens the white. The shapes here follow the same rule, and are taken from old family crests: plants, water, weather, blades. None of them is a comma
   Every time the blood of the clan grows (WAYS in data/blood.js), the picture changes: heavier marks, smaller marks between them, or a band from the other family */
export const MARK_GROUPS = {
  "Plants": { petal: "Petals", leaf: "Leaves", blossom: "Blossoms", ginkgo: "Ginkgo", bamboo: "Bamboo", pine: "Pine Needles" },
  "Sky and Water": { drop: "Drops", wave: "Waves", flame: "Flames", crescent: "Crescents", bolt: "Lightning", snow: "Snow" },
  "Blades": { hook: "Hooks", claw: "Sickles", thorn: "Thorns", shard: "Shards", wheel: "Pinwheel", feather: "Arrow Feathers" },
  "Signs": { none: "No Marks", dot: "Stars", diamond: "Diamonds", scale: "Scales", spoke: "Spokes", lid: "Small Eyes" },
};
export const MARK_NAMES = Object.assign({}, ...Object.values(MARK_GROUPS));
export const PUPILS = { round: "Round", slit: "Slit", bar: "Bar", star: "Star", ring: "Ring", flower: "Flower", twin: "Twin", light: "Bright", none: "None" };
export const WHITE_NAMES = { plain: "White", tint: "Tinted", gray: "Gray", dark: "Dark" };
export const TILTS = { "0": "Straight", "32": "Leaning", "-32": "Leaning Back", "90": "Sideways" };
export const INKS = { dark: "Dark", light: "Light", second: "Second Color" };
export const SPANS = { iris: "Only the Iris", large: "A Wide Iris", whole: "The Whole Eye" };
export const AROUND = { none: "Nothing", veins: "Veins", shade: "Dark Lids", paint: "Painted Lids" };
export const EYE_COLORS = ["#c0392b", "#e0662f", "#e2b33a", "#8fb548", "#3f9a5a", "#2fa396", "#8ec6e6", "#3f8fd4", "#4a5cc4", "#8a55c4", "#cf5a94", "#e9b7c4", "#dfe3ea", "#8b929c", "#5b4036", "#2b2733"];
/* the names of all colors that somebody can choose from, for people who cannot see them or want to be sure */
export const COLOR_NAMES = { "#c0392b": "Red", "#e0662f": "Orange", "#e2b33a": "Gold", "#8fb548": "Lime", "#3f9a5a": "Green", "#2fa396": "Teal", "#8ec6e6": "Pale Blue", "#3f8fd4": "Blue", "#4a5cc4": "Indigo", "#8a55c4": "Violet", "#cf5a94": "Pink", "#e9b7c4": "Rose", "#dfe3ea": "Silver", "#8b929c": "Gray", "#5b4036": "Brown", "#2b2733": "Black",
  "#d9772f": "Orange", "#d9a92f": "Gold", "#5d9a4a": "Green", "#2f8f7d": "Teal", "#3f7fc4": "Blue", "#5a4fae": "Indigo", "#9a4fae": "Purple", "#c4547d": "Pink", "#b9c3cc": "Silver", "#f3e8cf": "Cream", "#1d2233": "Night Blue", "#2b1a22": "Dark Plum", "#5b2430": "Wine", "#24483f": "Dark Green", "#2a4468": "Navy", "#4b3a6b": "Dark Violet", "#8b929d": "Gray" };
const E = (mark, n, tilt, rings, pupil, c, c2, ink, more) => ({ mark, n, tilt, rings, pupil, white: "plain", c, c2, ink, span: "iris", round: "none", ...(more || {}) });
/* finished ones to begin with */
export const READY = {
  tide: ["Tide", E("wave", 3, 0, 1, "round", "#2fa396", "#2b2733", "dark")], winter: ["Winter", E("snow", 6, 0, 0, "light", "#3f8fd4", "#dfe3ea", "light")], ember: ["Ember", E("flame", 5, 0, 0, "slit", "#e0662f", "#5b4036", "dark")], orchid: ["Orchid", E("petal", 5, 0, 1, "flower", "#8a55c4", "#e9b7c4", "second")],
  forest: ["Deep Forest", E("leaf", 4, 0, 1, "round", "#3f9a5a", "#2b2733", "dark")], harvest: ["Harvest", E("ginkgo", 5, 0, 0, "round", "#e2b33a", "#5b4036", "second")], storm: ["Storm", E("bolt", 4, 0, 1, "ring", "#4a5cc4", "#dfe3ea", "light", { white: "gray" })], night: ["Night Sky", E("dot", 7, 0, 0, "light", "#2b2733", "#dfe3ea", "light")],
  pond: ["Still Pond", E("none", 3, 0, 3, "round", "#2fa396", "#2b2733", "dark", { span: "whole" })], moon: ["Two Moons", E("crescent", 2, 0, 0, "round", "#8b929c", "#2b2733", "dark", { white: "dark" })], spring: ["Spring", E("blossom", 5, 0, 0, "flower", "#cf5a94", "#e9b7c4", "second")], briar: ["Briar", E("thorn", 8, 0, 1, "star", "#5b4036", "#e2b33a", "second")],
  serpent: ["Serpent", E("scale", 6, 0, 0, "slit", "#8fb548", "#2b2733", "dark", { round: "shade" })], fox: ["Fox", E("none", 3, 0, 1, "slit", "#e2b33a", "#c0392b", "dark", { round: "paint" })], heron: ["Heron", E("feather", 6, 32, 0, "none", "#dfe3ea", "#4a5cc4", "second", { span: "large", round: "veins" })], mill: ["Windmill", E("wheel", 4, 0, 0, "ring", "#8ec6e6", "#2b2733", "dark")],
};
export const FIRST_EYE = READY.tide[1];
const has = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k), col = (v, d) => (EYE_COLORS.includes(v) ? v : d), one = (o, v, d) => (has(o, String(v)) ? String(v) : d);
export function mendEye(e) {
  if (!e || typeof e !== "object") return null; const F = FIRST_EYE, n = Math.round(+e.n);
  return { mark: one(MARK_NAMES, e.mark, F.mark), n: n >= 1 && n <= 8 ? n : F.n, tilt: +one(TILTS, e.tilt, "0"), rings: [0, 1, 2, 3].includes(+e.rings) ? +e.rings : F.rings, pupil: one(PUPILS, e.pupil, F.pupil), white: one(WHITE_NAMES, e.white, F.white), c: col(e.c, F.c), c2: col(e.c2, F.c2), ink: one(INKS, e.ink, "dark"), span: one(SPANS, e.span, "iris"), round: one(AROUND, e.round, "none"), ...(e.only === "R" ? { only: "R" } : {}) };
}
const pickOne = (l) => l[Math.floor(Math.random() * l.length)], DARK = ["#2b2733", "#5b4036"], PALE = ["#dfe3ea", "#e9b7c4", "#8ec6e6"];
/* one by chance. It keeps to what looks right: marks can be told from the iris, and most eyes change only the iris */
export function someEye() {
  const c = pickOne(EYE_COLORS), dark = DARK.includes(c), pale = PALE.includes(c), ink = dark ? pickOne(["light", "second"]) : pale ? pickOne(["dark", "dark", "second"]) : pickOne(["dark", "dark", "dark", "light"]), c2 = pickOne(EYE_COLORS.filter((x) => x !== c && (ink !== "second" || (dark ? !DARK.includes(x) : !PALE.includes(x)))));
  return { mark: pickOne(Object.keys(MARK_NAMES).filter((k) => k !== "none")), n: pickOne([2, 3, 3, 4, 4, 5, 5, 6, 8]), tilt: +pickOne(["0", "0", "0", "32", "-32", "90"]), rings: pickOne([0, 1, 1, 2]), pupil: pickOne(Object.keys(PUPILS)), white: pickOne(["plain", "plain", "plain", "plain", "tint", "gray", "dark"]), c, c2, ink, span: pickOne(["iris", "iris", "iris", "iris", "iris", "large", "whole"]), round: pickOne(["none", "none", "none", "veins", "shade", "paint"]) };
}
/* whose eyes are whose, by the family name: clans that a player has made. { n: name, eye, grow } */
const OF = {};
export const eyesOfClan = (name) => OF[name] || null;
export function setEyesOf(name, kg) { if (name && kg && kg.kind === "dojutsu" && kg.eye) OF[name] = { eye: mendEye(kg.eye), grow: (kg.ways || []).filter((w) => ["deep", "wide", "mixed"].includes(w)) }; }
