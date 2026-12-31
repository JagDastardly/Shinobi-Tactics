/* What somebody wears because of who they are. One wardrobe for everybody: you, your classmates, the guard at the gate, the Jonin of another village and the
   missing-nin on a poster. Who may wear what is decided in core/outfits.js, and ui/figureVests.js and ui/figureOutlaw.js draw it.
     VESTS     { village: { 3: Chunin, 4: Jonin } }. A village that a player has founded wears the vest of the village whose customs it has, in colors of its own
                 d: what it looks like   own: the same without its colors, for a village that somebody has founded   c: colors. a the cloth, b lighter parts, d darker parts, t the edges, m metal
                 p: the pieces it is put together from, in the order in which somebody puts them on: [piece, how, more]. All of them are in PIECES (ui/figureVests.js)
                 w: what is worn with it by those who have not chosen their own clothes, in the words of data/looks.js
                 late: pieces that nobody had yet before the third generation of the villages
     STYLES    how missing-nin dress, one way for each temperament. STYLE_OF says which. on: what they put on. face: how they look at people when nothing else is happening
                 Every piece is a part of the wardrobe that only missing-nin have, so a player can take one of these sets and change it, or wear a single piece with their own clothes
     ORIGINS   what stays of the village they come from: two colors, how the hem is cut, the clasp, and what lies on the shoulder
     EXTRAS    what a trait adds to it
   To add a village: one entry in VESTS and one in ORIGINS. To add a temperament: a line in STYLE_OF. To add a piece: a function in PIECES */

export const VESTS = {
  konoha: {
    3: { d: "A padded green vest with a high collar. Three scrolls fit into the pouches on each side of the chest, and there is a red spiral on the back.", own: "A padded vest with a high collar, and pouches for three scrolls on each side of the chest.", c: { a: "#64804a", b: "#7f9a60", d: "#465c34", t: "#33452a", m: "#c3c9d0" },
      p: [["body", "zip"], ["side"], ["band", 0.9, 0.075, "d"], ["zip"], ["tubes", 3, 0.2, 0.43], ["pocket", 0.56, 0.2], ["collar", "pad"], ["cap", "soft"], ["back", "whirl", "#b5382b"]], late: ["tubes", "pocket", "collar", "cap"], w: { top: "long", topC: "#27324c", trimC: "#27324c", legs: "trousers", legsC: "#27324c" } },
    4: { d: "The vest of a Jonin is darker, with plates on the shoulders, a second row of scrolls and a back that covers the hips. The edges are red.", own: "A darker vest with plates on the shoulders, two rows of pouches, and a back that covers the hips.", c: { a: "#40583a", b: "#5d7850", d: "#2c3d29", t: "#a8382c", m: "#c3c9d0" },
      p: [["tails", "split", 0.24, "a"], ["body", "zip"], ["side"], ["band", 0.88, 0.08, "d"], ["piping"], ["zip"], ["tubes", 3, 0.17, 0.4], ["tubes", 2, 0.52, 0.72, 0.62], ["collar", "peak"], ["cap", "plates"], ["back", "whirl", "#b5382b"]], late: ["tubes", "tails", "collar"], w: { top: "long", topC: "#222b40", trimC: "#222b40", legs: "trousers", legsC: "#222b40", hands: "plated" } },
  },
  suna: {
    3: { d: "A quilted vest in the color of sand that is tied at the side. A leather guard covers one shoulder, and the cloth around the neck can be pulled over the mouth.", own: "A quilted vest that is tied at the side, with a leather guard on one shoulder and a cloth at the neck that can be pulled over the mouth.", c: { a: "#b7965f", b: "#d3b985", d: "#8a6c40", t: "#7a4a2c", m: "#c9a35c" },
      p: [["skirt", "panels", 0.13, "a"], ["body", "wrap"], ["quilt", "slant"], ["belt", "strap", "t"], ["pouches", 2], ["collar", "cowl", "b"], ["cap", "leather", -1], ["back", "sign"]], w: { top: "long", topC: "#5a4632", trimC: "#5a4632", legs: "wide", legsC: "#e2d3ad", hands: "wraps" } },
    4: { d: "Dark red cloth with leather on both shoulders. The long panels keep the sand off the legs, and bronze rivets hold the seams.", own: "Heavy cloth with leather on both shoulders, and long panels that keep the sand off the legs.", c: { a: "#7d3f30", b: "#d3b985", d: "#54291f", t: "#c9a35c", m: "#c9a35c" },
      p: [["tails", "dune", 0.27, "a"], ["body", "wrap"], ["quilt", "slant"], ["rivets"], ["belt", "sash", "b"], ["collar", "cowl", "b"], ["cap", "leather"], ["back", "sign"]], w: { top: "long", topC: "#3b2c22", trimC: "#3b2c22", legs: "wide", legsC: "#cdb889", hands: "wraps" } },
  },
  kiri: {
    3: { d: "Gray waxed cloth that keeps the damp out, with plates around the ribs and a stiff collar that reaches to the chin.", own: "Waxed cloth that keeps the damp out, with plates around the ribs and a stiff collar that reaches to the chin.", c: { a: "#66747f", b: "#8797a2", d: "#46525c", t: "#ced8dc", m: "#aab6be" },
      p: [["body", "zip"], ["seam", "slant"], ["plates", "ribs", 0.5, 0.94], ["collar", "stiff"], ["cap", "soft", 0, "d"], ["back", "sign"]], w: { top: "collar", topC: "#2f3c4c", trimC: "#2f3c4c", legs: "guards", legsC: "#2f3c4c", hands: "guards", feet: "sandals" } },
    4: { d: "Dark blue plates that overlap like the scales of a fish. The collar is higher on one side, and the hem is cut like a wave.", own: "Plates that overlap like the scales of a fish, and a collar that is higher on one side.", c: { a: "#2f3e4e", b: "#4c6276", d: "#1e2933", t: "#b9cbd4", m: "#8fa5b2" },
      p: [["tails", "wave", 0.22, "a"], ["body", "zip"], ["plates", "scale", 0.14, 0.6], ["plates", "ribs", 0.62, 0.94], ["collar", "split"], ["cap", "scale", 1], ["cap", "soft", -1, "d"], ["back", "sign"]], w: { top: "collar", topC: "#1d2731", trimC: "#1d2731", legs: "guards", legsC: "#1d2731", hands: "guards", feet: "sandals" } },
  },
  kumo: {
    3: { d: "White leather that goes over one shoulder only, so that the sword arm stays free. A dark sash holds it at the waist.", own: "Leather that goes over one shoulder only, so that the sword arm stays free.", c: { a: "#ebe6d8", b: "#fbf7ec", d: "#c3bca9", t: "#3b3648", m: "#c7ccd4" },
      p: [["body", "one"], ["quilt", "slant"], ["edge", "one"], ["belt", "obi", "t"], ["cap", "soft", -1], ["back", "sign", "#3b3648"]], w: { top: "mesh", topC: "#474b57", trimC: "#a5adbb", legs: "trousers", legsC: "#2d2b38", hands: "plated" } },
    4: { d: "White and black leather with a steel plate on the shoulder that is cut like lightning. Gold runs along every edge.", own: "Leather in two colors, with a steel plate on the shoulder that is cut like lightning.", c: { a: "#f1ecdf", b: "#ffffff", d: "#cfc7b2", t: "#c99b2e", m: "#aeb9c6" },
      p: [["tails", "bolt", 0.26, "t2"], ["body", "one"], ["quilt", "slant"], ["edge", "one", "t"], ["belt", "obi", "k"], ["cap", "bolt", -1], ["back", "sign", "#c99b2e"]], c2: { t2: "#2b2838", k: "#2b2838" }, w: { top: "collar", topC: "#2b2838", trimC: "#2b2838", legs: "trousers", legsC: "#2b2838", hands: "plated" } },
  },
  iwa: {
    3: { d: "Brown leather with two slabs of light stone over the chest. It is heavy, and most of them wear it over a red shirt with one sleeve.", own: "Leather with two slabs of light stone over the chest.", c: { a: "#7d5b3d", b: "#a59884", d: "#573d29", t: "#3d2b1f", m: "#b9ad99" },
      p: [["body", "zip"], ["plates", "slab", 0.13, 0.52], ["band", 0.6, 0.05, "d"], ["pocket", 0.7, 0.18], ["belt", "strap", "t"], ["cap", "strap"], ["back", "sign"]], w: { top: "onearm", topC: "#93402f", trimC: "#5c271d", legs: "wide", legsC: "#473728", feet: "wraps" } },
    4: { d: "Plates of dark stone on the chest, on both shoulders and over the hips. A rope around the waist carries most of the weight.", own: "Plates of stone on the chest, on both shoulders and over the hips. A rope carries most of the weight.", c: { a: "#5b4432", b: "#7f7a72", d: "#3b2c20", t: "#b8583a", m: "#98928a" },
      p: [["skirt", "slabs", 0.12, "b"], ["body", "zip"], ["plates", "slab", 0.12, 0.6, 3], ["belt", "rope", "#cbb48a"], ["collar", "low", "b"], ["cap", "stone"], ["back", "sign"]], w: { top: "onearm", topC: "#7b3325", trimC: "#4b1f17", legs: "wide", legsC: "#372a20", feet: "wraps" } },
  },
  ame: {
    3: { d: "Dark rubber cloth with a short cape sewn onto the shoulders, so that the rain runs off. Two tubes lead to the breathing mask.", own: "Rubber cloth with a short cape sewn onto the shoulders, so that the rain runs off. Two tubes lead to the breathing mask.", c: { a: "#46515b", b: "#66737e", d: "#2f373f", t: "#d0a640", m: "#8b98a3" },
      p: [["body", "zip"], ["band", 0.9, 0.07, "d"], ["pocket", 0.62, 0.2], ["tube"], ["yoke"], ["collar", "stiff"], ["back", "sign"]], w: { top: "track", topC: "#2c333b", trimC: "#3d4650", legs: "cargo", legsC: "#2c333b", feet: "boots", hands: "gloves", mask: "filter" } },
    4: { d: "Nearly black, with long tails that keep the legs dry and a collar that stands up to the ears. The seams are taped in yellow.", own: "Long tails that keep the legs dry, and a collar that stands up to the ears.", c: { a: "#272d34", b: "#434d57", d: "#181c21", t: "#dcae3c", m: "#8b98a3" },
      p: [["tails", "drip", 0.3, "a"], ["body", "zip"], ["piping"], ["plates", "ribs", 0.62, 0.94], ["tube"], ["yoke"], ["collar", "peak"], ["back", "sign"]], w: { top: "collar", topC: "#1b2026", trimC: "#1b2026", legs: "cargo", legsC: "#1b2026", feet: "boots", hands: "gloves", mask: "filter" } },
  },
  taki: {
    3: { d: "Bamboo slats on blue-green cloth. It is light, it floats, and it dries while somebody is still walking out of the water.", own: "Bamboo slats on light cloth. It floats, and it dries while somebody is still walking out of the water.", c: { a: "#2f7770", b: "#4c9a90", d: "#1f5450", t: "#e6d9b4", m: "#cdb171" },
      p: [["body", "zip"], ["plates", "bamboo", 0.14, 0.7], ["belt", "sash", "t"], ["cap", "strap"], ["back", "sign"]], w: { top: "wrap", topC: "#e6d9b4", trimC: "#2f7770", legs: "crop", legsC: "#7a5a38", feet: "wraps" } },
    4: { d: "Lacquered strips of different lengths hang over the hips like falling water. Bark covers one shoulder.", own: "Lacquered strips of different lengths that hang over the hips like falling water, and bark on one shoulder.", c: { a: "#1f5a5c", b: "#3f9b94", d: "#133a3c", t: "#e9e2c8", m: "#cdb171" },
      p: [["skirt", "falls", 0.2, "b"], ["body", "zip"], ["plates", "strips", 0.12, 0.9], ["belt", "sash", "t"], ["collar", "low", "d"], ["cap", "bark", -1], ["cap", "strap", 1], ["back", "sign"]], w: { top: "gi", topC: "#143033", trimC: "#e9e2c8", legs: "crop", legsC: "#143033", feet: "wraps" } },
  },
  kusa: {
    3: { d: "A vest of woven reeds with a green collar. Whoever lies down in a field with it cannot be seen from the road. Dried herbs hang at the belt.", own: "A vest of woven reeds. Whoever lies down in a field with it cannot be seen from the road.", c: { a: "#b2965a", b: "#cdb67c", d: "#8a713e", t: "#62743a", m: "#9fae62" },
      p: [["body", "zip"], ["plates", "reeds", 0.0, 0.95], ["edge", "all"], ["belt", "rope", "t"], ["herbs"], ["collar", "roll", "t"], ["back", "sign"]], w: { top: "long", topC: "#4d5a34", trimC: "#4d5a34", legs: "wrapped", legsC: "#54452e", feet: "sandals" } },
    4: { d: "Layers of stiff leaves over dark green cloth, and straw on both shoulders. No two of them look the same, because everybody makes their own.", own: "Layers of stiff leaves, and straw on both shoulders. Everybody makes their own.", c: { a: "#4a5628", b: "#7b8a42", d: "#333c1c", t: "#d2b97a", m: "#a5b45c" },
      p: [["skirt", "blades", 0.17, "b"], ["body", "zip"], ["plates", "leaves", 0.1, 0.86], ["belt", "strap", "t"], ["pouches", 2], ["collar", "roll", "d"], ["cap", "straw"], ["back", "sign"]], w: { top: "long", topC: "#2f3820", trimC: "#2f3820", legs: "wrapped", legsC: "#3f3524", feet: "sandals" } },
  },
  oto: {
    3: { d: "A short gray vest that is held shut by a thick purple rope. The small forks on the chest hum when somebody comes close.", own: "A short vest that is held shut by a thick rope. The small forks on the chest hum when somebody comes close.", c: { a: "#8c8798", b: "#a9a4b6", d: "#65606f", t: "#6b4a94", m: "#c9c4d6" },
      p: [["body", "zip"], ["side"], ["forks", 3], ["belt", "rope", "#7a55a6"], ["collar", "roll", "d"], ["back", "sign"]], w: { top: "long", topC: "#35303f", trimC: "#35303f", legs: "torn", legsC: "#35303f", hands: "wraps" } },
    4: { d: "Black cloth with metal rings on the chest, one inside the other, that turn a voice into a blow. One shoulder is covered with plates.", own: "Metal rings on the chest, one inside the other, that turn a voice into a blow.", c: { a: "#362f42", b: "#544a66", d: "#221d2b", t: "#8f68c4", m: "#b7aad0" },
      p: [["tails", "fringe", 0.2, "a"], ["body", "zip"], ["rings"], ["piping"], ["belt", "rope", "#7a55a6"], ["collar", "split"], ["cap", "plates", 1], ["back", "sign"]], w: { top: "mesh", topC: "#474b57", trimC: "#a5adbb", legs: "torn", legsC: "#221d2b", hands: "wraps" } },
  },
  uzu: {
    3: { d: "Cream-colored cloth that closes across the chest, with red edges. The strips of paper on it are real seals, ready to be torn off.", own: "Cloth that closes across the chest. The strips of paper on it are real seals, ready to be torn off.", c: { a: "#ebe1ca", b: "#f8f1df", d: "#cabd9f", t: "#a83a2c", m: "#d2ab54" },
      p: [["body", "wrap"], ["edge", "wrap"], ["tags", 3], ["belt", "obi", "t"], ["cap", "soft"], ["back", "whirl", "#a83a2c"]], w: { top: "long", topC: "#7d2e24", trimC: "#7d2e24", legs: "wide", legsC: "#5a2620" } },
    4: { d: "Red lacquer on the shoulders, and a band of cloth down to the knees that is written on from top to bottom. Every line of it is a seal.", own: "Lacquer on the shoulders, and a band of cloth down to the knees that is written on from top to bottom.", c: { a: "#9c3527", b: "#bf5140", d: "#6c2219", t: "#e9d9b2", m: "#d2ab54" },
      p: [["tails", "round", 0.22, "a"], ["body", "wrap"], ["edge", "wrap"], ["stole", 0.24], ["belt", "obi", "g"], ["collar", "low", "d"], ["cap", "plates"], ["back", "whirl", "#e9d9b2"]], c2: { g: "#c99b3e" }, w: { top: "long", topC: "#e9e0cc", trimC: "#e9e0cc", legs: "wide", legsC: "#46190f" } },
  },
  yuki: {
    3: { d: "A thick vest, quilted in rows and filled with down. The fur at the neck can be turned up when the wind comes from the north.", own: "A thick vest, quilted in rows and filled with down, with fur at the neck.", c: { a: "#7d95a8", b: "#9fb4c4", d: "#587084", t: "#33465a", m: "#dfe6ea" },
      p: [["body", "zip"], ["quilt", "rows"], ["toggles", 3], ["pocket", 0.66, 0.2], ["collar", "fur"], ["back", "sign"]], w: { top: "long", topC: "#31404f", trimC: "#31404f", legs: "trousers", legsC: "#3d352e", feet: "boots", hands: "gloves" } },
    4: { d: "Dark blue and quilted, with a breastplate of steel over it. The pelt on the shoulder comes from a wolf that its owner has hunted.", own: "A quilted vest with a breastplate of steel over it, and a pelt on one shoulder.", c: { a: "#354a5e", b: "#51697f", d: "#223140", t: "#dfe6ea", m: "#a9b9c6" },
      p: [["tails", "shard", 0.2, "a"], ["body", "zip"], ["quilt", "rows"], ["plates", "breast", 0.12, 0.56], ["belt", "strap", "d"], ["collar", "fur"], ["cap", "pelt", -1], ["back", "sign"]], w: { top: "long", topC: "#1f2b37", trimC: "#1f2b37", legs: "trousers", legsC: "#2c2621", feet: "boots", hands: "gloves" } },
  },
  yu: {
    3: { d: "A short blue coat without sleeves, open at the front, with white bands and steam rising over the hem. The guests of the inns think it is part of the service.", own: "A short coat without sleeves, open at the front, with light bands and steam rising over the hem.", c: { a: "#3f5788", b: "#5c76a8", d: "#2b3d62", t: "#efe9da", m: "#c98aa0" },
      p: [["body", "open"], ["print", "steam", "t"], ["edge", "open"], ["belt", "sash", "m"], ["back", "sign", "#efe9da"]], w: { top: "gi", topC: "#e9e2d2", trimC: "#c98aa0", legs: "wide", legsC: "#2b3d62", feet: "geta" } },
    4: { d: "The same coat in dark red, longer, with a shirt of fine mail under it. The white bands are written on, and only the other Jonin can read them.", own: "The same coat, but longer, with a shirt of fine mail under it and writing on the bands.", c: { a: "#7a2d40", b: "#98485b", d: "#521c2b", t: "#efe9da", m: "#d9b36a" },
      p: [["tails", "curl", 0.17, "a"], ["body", "open"], ["print", "steam", "t"], ["edge", "open", "t", "signs"], ["belt", "sash", "k"], ["cap", "soft", 0, "d"], ["back", "sign", "#efe9da"]], c2: { k: "#2c2430" }, w: { top: "mesh", topC: "#474b57", trimC: "#a5adbb", legs: "wide", legsC: "#2c2430", feet: "geta" } },
  },
};
/* the word for it in a sentence. In a few places the armor is not a vest, but everybody calls it that */
export const VEST_NAME = { 3: "Chunin Vest", 4: "Jonin Vest" };

/* ---------- missing-nin ---------- */
/* Each way of dressing says something about a person. d: what everybody sees, {o} is the village they come from. on: what they put on, in the words of data/looks.js. The colors come from ORIGINS */
export const STYLES = {
  tails: { n: "Long Coat", d: "A long dark coat, closed with three clasps, with a collar that stands up to the ears and two long points behind.", face: { mouth: "flat", lid: 0.34, brow: 0.012, knit: 0.1 }, on: { coat: "r-tails", ruff: "high", waist: "r-strap", top: "collar", legs: "trousers", feet: "tall", hands: "gloves" } },
  cowl: { n: "Cowl", d: "Dark cloth, wound around the shoulders and over the mouth, with a torn edge. Only the eyes can be seen.", face: { mouth: "firm", lid: 0.36, brow: 0.03, knit: 0.5, gx: 0.5 }, on: { coat: "r-cowl", ruff: "cowl", waist: "r-pouches", top: "long", legs: "wrapped", feet: "tall", hands: "wraps", mask: "scarf" } },
  mantle: { n: "Coat over the Shoulders", d: "A coat that is only laid over the shoulders, with fur at the collar and empty sleeves. Whoever wears it like this does not expect to have to run.", face: { mouth: "smirk", lid: 0.3, brow: 0.014 }, on: { coat: "r-mantle", ruff: "fur", waist: "sash", top: "open", legs: "trousers", feet: "boots", hands: "gloves" } },
  gild: { n: "Rich Robe", d: "A long robe with a patterned edge, chains of gold on the chest and a sash that is worth more than a house.", face: { mouth: "slight", lid: 0.38, brow: 0.01, tilt: -0.04 }, on: { coat: "r-gild", ruff: "fan", chest: "chains", waist: "r-gold", top: "robe", legs: "wide", feet: "tall", hands: "none" } },
  brute: { n: "One Shoulder", d: "A heavy guard with spikes on one shoulder, leather straps across the chest, and half a torn cloak on the other side.", face: { mouth: "firm", lid: 0.12, brow: 0.045, knit: 0.9 }, on: { coat: "r-brute", pad: "spikes", chest: "harness", waist: "r-clout", top: "bind", under: "mesh", legs: "torn", feet: "boots", hands: "wraps" } },
  relic: { n: "Old Vest", d: "The vest that everybody in {o} wears, dyed black and mended with iron. The sign on the back has been cut through.", face: { mouth: "pressed", lid: 0.2, brow: 0.034, knit: 0.6 }, on: { over: "r-vest", chest: "iron", waist: "r-clout", top: "wrap", under: "mesh", legs: "torn", feet: "boots", hands: "plated" } },
  mourner: { n: "Dark Uniform", d: "Black cloth without a crease, buttoned to the chin, with a white sash. The old headband is tied around the arm.", face: { mouth: "flat", lid: 0.3, brow: 0.008, knit: 0.2 }, on: { coat: "r-mourner", ruff: "stiff", waist: "r-white", top: "collar", legs: "trousers", feet: "tall", hands: "gloves", hat: "none", tie: "arm" } },
  blaze: { n: "Torn Jacket", d: "A short jacket without sleeves. Its collar is far too large, and its hem looks as if it had burned. Bandages, and a long scarf.", face: { mouth: "smirk", lid: 0.06, brow: 0.036, knit: 0.3 }, on: { coat: "r-blaze", ruff: "wide", waist: "r-pouches", neck: "long", top: "bind", legs: "torn", feet: "tall", hands: "wraps" } },
  talon: { n: "Half Cloak", d: "Tight black cloth with one bright line across it. A cloak hangs on one side only, and hides the hand that is about to move.", face: { mouth: "pressed", lid: 0.3, brow: 0.036, knit: 0.5, gx: -0.4 }, on: { coat: "r-talon", ruff: "slant", chest: "line", waist: "r-knives", padAt: "right", top: "long", legs: "trousers", feet: "tall", hands: "r-claws" } },
  adept: { n: "Coat with Vials", d: "A long coat full of straps. In every loop there is a small bottle, and no two of them have the same color.", face: { mouth: "slight", lid: 0.1, brow: 0.01, lift: 0.012, tilt: 0.05 }, on: { coat: "r-adept", ruff: "fold", chest: "vials", waist: "r-strap", top: "shirt", legs: "trousers", feet: "boots", hands: "gloves" } },
  vesper: { n: "Black Robe", d: "The robe of a priest, but black. A band of cloth with writing on it hangs down to the knees, and the voice of whoever wears it is always kind.", face: { mouth: "gentle", lid: 0.34, brow: -0.004 }, on: { coat: "r-vesper", ruff: "priest", chest: "stole", neck: "beads", top: "robe", legs: "wide", feet: "sandals", hands: "none" } },
};
export const STYLE_OF = { patient: "tails", suspicious: "cowl", charming: "mantle", greedy: "gild", blunt: "brute", stubborn: "relic", loyal: "mourner", reckless: "blaze", jealous: "talon", curious: "adept", merciful: "vesper", gentle: "vesper" };
/* k: the cloth, k2: under it, a: the color that shines, m: metal or bone. hem: how it is cut. clasp. shoulder: what lies there. weave: a pattern of ui/figureCloth.js that they paint on it when they are feared */
export const ORIGINS = {
  konoha: { k: "#222d25", k2: "#171e19", a: "#c8452f", m: "#a9b1a4", hem: "leaf", clasp: "leaf", shoulder: "bark", weave: "embers" },
  suna: { k: "#3a2c22", k2: "#241b15", a: "#d9b36a", m: "#e2d2a8", hem: "dune", clasp: "disk", shoulder: "bone", weave: "seams" },
  kiri: { k: "#1f2a36", k2: "#141b23", a: "#8fb7cc", m: "#c2ced4", hem: "fang", clasp: "hook", shoulder: "fin", weave: "mist" },
  kumo: { k: "#26232f", k2: "#17151d", a: "#dcae3c", m: "#c3cad4", hem: "bolt", clasp: "bar", shoulder: "steel", weave: "stars" },
  iwa: { k: "#33261f", k2: "#201812", a: "#c0603c", m: "#8e877d", hem: "crack", clasp: "stone", shoulder: "stone", weave: "peaks" },
  ame: { k: "#20262c", k2: "#13171b", a: "#c9b23e", m: "#7f8d98", hem: "drip", clasp: "pipe", shoulder: "steel", weave: "rain" },
  taki: { k: "#17302f", k2: "#0f1f1f", a: "#49b3a2", m: "#c9ad6c", hem: "falls", clasp: "shell", shoulder: "bark", weave: "waves" },
  kusa: { k: "#272d1b", k2: "#191d11", a: "#a3b84a", m: "#cbb478", hem: "blades", clasp: "leaf", shoulder: "straw", weave: "leaves" },
  oto: { k: "#29212f", k2: "#19141e", a: "#9d72d0", m: "#b9aecb", hem: "fringe", clasp: "bell", shoulder: "steel", weave: "rings" },
  uzu: { k: "#35191a", k2: "#211011", a: "#d8503a", m: "#d2ab54", hem: "round", clasp: "whirl", shoulder: "lacquer", weave: "signs" },
  yuki: { k: "#25303c", k2: "#171f28", a: "#cfe2ee", m: "#dfe6ea", hem: "shard", clasp: "tooth", shoulder: "pelt", weave: "plumes" },
  yu: { k: "#331f29", k2: "#20131a", a: "#dd7f94", m: "#e6d8c0", hem: "curl", clasp: "disk", shoulder: "lacquer", weave: "mist" },
  none: { k: "#2a2829", k2: "#1b1a1b", a: "#a8583c", m: "#a7a39b", hem: "torn", clasp: "disk", shoulder: "bark", weave: "hem" },
};
/* what a trait adds to it, in the words of data/looks.js. The first two that somebody has. t: what everybody sees */
export const EXTRAS = {
  cold: { on: { patC: "#b0241f" }, t: "a lining as red as blood" }, proud: { on: { ruff: "crown" }, t: "a collar with points like a crown" }, grudge: { on: { coatP: "names" }, t: "names written along the hem" }, haunted: { on: { neck: "beads" }, t: "beads, one for everybody who is gone" }, drinker: { on: { carry: "gourd" }, t: "a gourd that is never empty" }, gambler: { on: { waist: "charms" }, t: "dice and coins at the belt" },
  hardened: { on: { hands: "plated" }, t: "scratched iron on the arms" }, unbroken: { on: { coatP: "stitch" }, t: "tears that have been sewn up with thick thread" }, outcast: { on: { hat: "hood" }, t: "a hood" }, homesick: { on: { neck: "band" }, t: "the old headband around the neck" }, oldwound: { on: { hands: "wraps" }, t: "bandages on both arms" }, leader: { on: { chest: "office" }, t: "a chain of office that nobody has given them" },
  scholar: { on: { carry: "scroll" }, t: "a large scroll on the back" }, hot: { on: { hem: "none", coatP: "embers" }, t: "burned edges" }, temper: { on: { hem: "none", coatP: "embers" }, t: "burned edges" }, coolhead: { on: { patC: "#e9e4d6", handC: "#e9e4d6" }, t: "white gloves and a white lining" },
};
/* a village that somebody has founded has colors of its own, whatever customs it has: eight pairs, for Chunin and for Jonin */
export const OWN_DYES = [
  { 3: { a: "#4f6f8a", b: "#7393ab", d: "#375067", t: "#22323f" }, 4: { a: "#2c4256", b: "#4b677f", d: "#1c2c3b", t: "#d2ab54" } }, { 3: { a: "#8a5a50", b: "#ab7a6e", d: "#643e37", t: "#3f2723" }, 4: { a: "#5c2f2b", b: "#824c46", d: "#3b1d1a", t: "#dcc79a" } },
  { 3: { a: "#6f7f4a", b: "#8f9f66", d: "#515e34", t: "#343d20" }, 4: { a: "#414d2a", b: "#647342", d: "#2a331a", t: "#d2ab54" } }, { 3: { a: "#74648f", b: "#9484ae", d: "#54476a", t: "#352c45" }, 4: { a: "#42345a", b: "#62517f", d: "#2b203d", t: "#d9c4e6" } },
  { 3: { a: "#c2a468", b: "#dcc48f", d: "#937a48", t: "#5a4726" }, 4: { a: "#80602f", b: "#a8864f", d: "#57401d", t: "#efe3c2" } }, { 3: { a: "#3f7f79", b: "#62a099", d: "#2b5a56", t: "#1b3a37" }, 4: { a: "#235350", b: "#3f7d78", d: "#153634", t: "#e6d9b4" } },
  { 3: { a: "#d8d2c2", b: "#efeadb", d: "#b0a994", t: "#4a4438" }, 4: { a: "#3b3944", b: "#5a5766", d: "#25232c", t: "#e9e4d6" } }, { 3: { a: "#a5653a", b: "#c58a5c", d: "#784626", t: "#472a16" }, 4: { a: "#6f3c1d", b: "#96603a", d: "#4a2711", t: "#e8cf9a" } },
];
