/* What a person looks like: one small object, the same for you, your children and everybody in the world.
     { v, skin, build, height, head, eyes, eyeL, eyeR, brow, mouth, nose, mark, markC, scar, beard,
       hairF, hairB, hairC, hairC2, hairM, glasses, mask, hat, bandC,
       under, underC, top, topC, trimC, over, overC, overT, legs, legsC, coat, coatC, coatP, patC, feet, feetC, neck, neckC, hands, carry }
   Every part is an id from PARTS; every color is a hex. ui/figures.js draws it. Leave something out and
   mend() fills it in, so an old save or a new part never breaks anybody.

   Many of the hairstyles and clothes are redrawn from sprites in WoN, a BYOND game whose makers let anybody
   use them (docs/credits). Skin runs evenly from very light to very dark, after the Monk Skin Tone Scale. */
import { fromStore } from "../core/american.js";
import { grownAt, mendBeast, mendFolk } from "./beasts.js";
import { F_NAMES } from "./names.js";
import { plain } from "../core/ids.js";
import { F_ALL } from "./cultureNames.js";
import { MASKS, onlyJaw } from "./masks.js";
import { BY_SKILL, GEAR, OF_BLOOD, REGIONAL, SAND_JARS, mayUse, needOf, sandOf } from "./accessories.js";
import { grade } from "../core/grades.js";

export const SKINS = ["#fbe6d4", "#f7d7bd", "#f0c7a2", "#e6b48a", "#d9a074", "#c58a5e", "#ad7349", "#925b39", "#77472e", "#5d3725", "#46291d", "#33201a"];
/* a color in words, for a tooltip and for screen readers: "dark brown" */
export function colorWord(hex) {
  const k = HAIRS.indexOf(hex); if (k >= 0) return HAIR_WORD[k].toLowerCase(); /* the whites of data/kaguya.js */ const w = { "#f4f1ea": "white like snow", "#e6e8ee": "cold white", "#efeae0": "soft white" }[hex]; if (w) return w;
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || ""); if (!m) return "a color of your own"; const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  if (l < 0.13) return "black"; if (s < 0.13 || d < 0.05 || l > 0.87) return l > 0.88 ? "white" : l > 0.6 ? "light gray" : l > 0.36 ? "gray" : "dark gray"; const h = (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60, brown = h >= 12 && h < 45 && l < 0.5 && s < 0.68, n = brown ? "brown" : h < 14 || h >= 345 ? "red" : h < 38 ? "orange" : h < 66 ? "yellow" : h < 160 ? "green" : h < 195 ? "teal" : h < 252 ? "blue" : h < 292 ? "purple" : "pink";
  return (l < 0.27 ? "dark " : l > 0.74 ? "light " : "") + n;
}
export const ODD_SKINS = [["#b9bfc8", "Ash"], ["#8db3c6", "Tide"], ["#d8d2ea", "Moonlit"]];
export const HAIRS = ["#17151c", "#2d2320", "#4a3021", "#6d4327", "#96602f", "#c79a4a", "#e6cf8c", "#ece8df", "#9aa0a8", "#a8643c", "#b5402c", "#7d2430", "#d9789a", "#7a4d8f", "#3d4f94", "#4f9ac2", "#3f8a78", "#5c7a3c", "#e08a35", "#5d6470"];
export const EYES = ["#2b2024", "#4b2f1f", "#7a4f28", "#a9772f", "#c9a03a", "#5f7f3a", "#2f7d5f", "#2f7f9c", "#3b62b5", "#7fa9d6", "#7d55b0", "#b04a6d", "#b8392e", "#d9762b", "#8a9099", "#d8dde6"];
export const CLOTHS = ["#1f2430", "#2b3950", "#35506f", "#4f7fa3", "#24474a", "#2f5a45", "#5d6b4a", "#8a8f52", "#51402c", "#7a5534", "#a9824f", "#d2b87e", "#5a2f2c", "#8f3a2f", "#c25a35", "#d9912f", "#e3c04a", "#4a3140", "#6b4a80", "#a8587a", "#3d3a36", "#6a6964", "#a9a8a2", "#ece9df"];

const P = (id, n, o) => ({ id, n, ...(o || {}) });
/* came in later: anybody can choose it, but the dice of a stranger's name do not know it, so that nobody in an old life gets a new face. Cultures hand these out */
const LATE = { late: 1 };
/* need: a key of UNLOCKS. common: strangers may wear it without asking */
/* R: only for somebody who has left their village. Nobody else can see these in the wardrobe (screens/creator.jsx), and whoever is forgiven takes them off (core/outfits.js). ui/figureOutlaw.js draws them */
const R = (id, n) => P(id, n, { need: "rogue", late: 1 });
/* K: only for the Kaguya, and B: only for whoever was born with their bone release. Nobody else sees these in the wardrobe. ui/figureBone.js draws them, data/kaguya.js puts them together */
const K = (id, n, o) => P(id, n, { need: "kaguya", late: 1, ...(o || {}) }), B = (id, n) => P(id, n, { need: "bone", late: 1 });
/* what people carry, sorted by where it is worn. Each of them opens at a grade of the skill it belongs to (data/accessories.js) */
const G = (at) => [].concat(...Object.values(BY_SKILL), REGIONAL, SAND_JARS, OF_BLOOD).filter((x) => x.at === at).map((x) => P(x.id, x.n, { need: needOf(x), late: 1, d: x.d, gear: 1 }));
export const PARTS = {
  build: [P("slim", "Slim"), P("mid", "Medium"), P("broad", "Broad"), P("big", "Heavy")],
  height: [P("short", "Short"), P("mid", "Average"), P("tall", "Tall")],
  head: [P("round", "Round"), P("oval", "Oval"), P("square", "Square"), P("sharp", "Sharp"), P("heart", "Heart-shaped", LATE), P("long", "Long", LATE), P("wide", "Wide", LATE), P("diamond", "High cheekbones", LATE), P("soft", "Soft", LATE), P("heavy", "Heavy", LATE), P("strong", "Strong jaw", LATE)],
  eyes: [P("open", "Open"), P("wide", "Wide"), P("soft", "Soft"), P("narrow", "Narrow"), P("sharp", "Sharp"), P("tired", "Tired"), P("droop", "Gentle"), P("fierce", "Fierce"), P("lashes", "Long lashes"), P("almond", "Almond"), P("dot", "Dots"), P("shut", "Smiling shut"), P("blank", "Bored"), P("round", "Round", LATE), P("hooded", "Hooded", LATE), P("mono", "Slim", LATE), P("cat", "Cat-like", LATE), P("down", "Turned down", LATE), P("little", "Small", LATE), P("large", "Large", LATE), P("kohl", "Lined", LATE), /* families have had these for longer than anybody could choose them (data/cultures.js) */ P("calm", "Calm", LATE), P("keen", "Keen", LATE), P("bright", "Bright", LATE), P("elegant", "Elegant", LATE)],
  brow: [P("plain", "Plain"), P("thin", "Thin"), P("thick", "Thick"), P("angry", "Angry"), P("worry", "Worried"), P("short", "Short"), P("split", "Split"), P("none", "None")],
  mouth: [P("flat", "Flat"), P("smile", "Smile"), P("grin", "Broad smile"), P("smirk", "Smirk"), P("frown", "Frown"), P("small", "Small"), P("fang", "Fang"), P("open", "Lips apart"), P("straw", "Grass stem"), P("gentle", "Gentle", LATE), P("slight", "Slight smile", LATE), P("wide", "Wide", LATE), P("crooked", "Crooked", LATE), P("pout", "Pout", LATE), P("lips", "Full lips", LATE), P("painted", "Painted lips", LATE), P("teeth", "Clenched teeth", LATE), P("round", "Surprised", LATE), P("fangs", "Two fangs", LATE), P("shark", "Pointed teeth", LATE), P("stick", "Dango stick", LATE)],
  nose: [P("none", "None"), P("dot", "Small"), P("line", "Straight"), P("strong", "Strong"), P("button", "Button", LATE), P("broad", "Broad", LATE), P("flat", "Flat", LATE), P("hook", "Hooked", LATE), P("long", "Long", LATE), P("point", "Pointed", LATE)],
  mark: [P("none", "None"), P("freckles", "Freckles"), P("blush", "Rosy"), P("mole", "Beauty mark"), P("shade", "Dark rings"), P("fangs", "Cheek fangs"), P("stripe", "Cheek stripe"), P("lines", "Eye lines"), P("brow", "Forehead mark"), P("dots", "Brow dots"), P("band", "War paint"), P("half", "Half painted"), P("chin", "Chin stripe"), P("tears", "Tear lines"), P("plaster", "Nose plaster"), P("seal", "Spreading seal", { need: "seal" }), P("lids", "Eye shadow", LATE), P("cold", "Red from cold", LATE), P("three", "Three dots", LATE), P("bars", "Two bars", LATE), P("wave", "Wave", LATE), P("crest", "Crescent", LATE), P("gills", "Gills", LATE), K("kg-eyes", "Dots and eye lines"), K("kg-fall", "Dots and falling lines"), K("kg-zig", "Dots and zigzag"), K("kg-row", "Row of dots"), K("kg-war", "War paint")],
  ears: [P("none", "Plain"), P("large", "Large", LATE), P("point", "Pointed", LATE), P("stud", "Studs", LATE), P("ring", "Rings", LATE), P("drop", "Drops", LATE), P("tassel", "Tassels", LATE)],
  scar: [P("none", "None"), P("eyeR", "Over one eye"), P("eyeL", "Over the other"), P("cheek", "Cheek"), P("cross", "Crossed cheek"), P("nose", "Across the nose"), P("lip", "Lip"), P("brow", "Forehead"), P("burn", "Burn")],
  beard: [P("none", "None"), P("stubble", "Stubble"), P("tache", "Mustache"), P("goatee", "Goatee"), P("full", "Full beard"), P("strap", "Chin strap"), P("long", "Long beard"), P("burns", "Sideburns"), P("drape", "Long mustache", LATE), P("patch", "Chin patch", LATE), P("plait", "Braided beard", LATE), P("shade", "Shaved yesterday", LATE), P("chin", "Chin tuft", LATE), P("duo", "Mustache and chin", LATE), P("jawline", "Short full beard", LATE), P("wisps", "Thin mustache", LATE), P("elder", "Beard of an elder", LATE)],
  hairF: [P("bald", "Bald"), P("buzz", "Buzzed"), P("short", "Neat"), P("bowl", "Bowl"), P("part", "Side part"), P("curtain", "Curtains"), P("sweep", "Over one eye"), P("spiky", "Spiky"), P("wild", "Wild"), P("slick", "Swept back"), P("flame", "Flame"), P("mohawk", "Mohawk"), P("afro", "Afro"), P("hightop", "High top"), P("locs", "Locs"), P("rows", "Cornrows"), P("curls", "Curls"), P("tufts", "Rough cut"), P("widow", "Widow's peak"), P("veil", "Over both eyes"), P("hime", "Princess cut"), P("bolt", "Lightning"), P("peaks", "Two peaks"), P("pomp", "Pompadour"), P("twists", "Short twists"), P("under", "Undercut"), P("wind", "Windswept"), P("choppy", "Choppy fringe"), P("crown", "Crown braid"), P("rim", "Bald on top", LATE), P("thin", "Receding"), P("crop", "Cropped", LATE), P("upswept", "Brushed up", LATE), P("layered", "Layered", LATE), P("loose", "Loose strands", LATE), P("framed", "Around the face", LATE), P("airy", "Light fringe", LATE), P("swoop", "Swept aside", LATE), P("parted", "Middle parting", LATE), K("kg-zig", "Zigzag parting"), K("kg-hanks", "Bound at the sides")],
  hairB: [P("none", "Nothing"), P("nape", "To the nape"), P("bob", "Bob"), P("flick", "Flicked out"), P("shoulder", "To the shoulders"), P("long", "Long"), P("floor", "Very long"), P("wave", "Long waves"), P("high", "High ponytail"), P("low", "Low ponytail"), P("side", "Side ponytail"), P("messy", "Messy ponytail"), P("twin", "Twin tails"), P("twinlow", "Low twin tails"), P("buns", "Two buns"), P("knot", "Topknot"), P("puffs", "Two puffs"), P("braid", "Braid"), P("braids", "Two braids"), P("locs", "Long locs"), P("mane", "Mane"), P("wrap", "Wrapped tail"), P("half", "Half up"), P("rings", "Ringlets"), P("sprout", "Short tail"), P("trio", "Three braids"), P("layers", "Long layers", LATE), P("lowbun", "Low bun", LATE), P("warrior", "Warrior's tail", LATE), P("pinned", "Bun with hair sticks", LATE), P("aline", "Bob, longer in front", LATE), P("bound", "Long, tied near the end", LATE), K("kg-loops", "Loops at the ears")],
  hairM: [P("none", "One color"), P("streak", "Streak"), P("tips", "Dyed tips"), P("split", "Half and half"), P("roots", "Dark roots")],
  glasses: [P("none", "None"), P("round", "Round"), P("square", "Square"), P("shades", "Dark"), P("goggles", "Goggles, pushed up"), P("patchR", "Eyepatch"), P("patchL", "Eyepatch, other eye"), P("mono", "One lens")],
  mask: [P("none", "None"), P("cloth", "Cloth mask"), P("wraps", "Bandaged jaw"), P("filter", "Filter mask"), P("scarf", "Pulled-up scarf"), P("cat", "Cat mask", { need: "anbu" }), P("bird", "Bird mask", { need: "anbu" }), P("blank", "White mask", { need: "anbu" }), P("oni", "Demon mask", { need: "trials" }), R("r-jaw", "Iron jaw"), R("r-half", "Half a white mask"), R("r-veil", "Black veil"),
    /* eight for every village (data/masks.js): "k-kiri-0" is the first one of Kirigakure */
    ...Object.entries(MASKS).flatMap(([v, l]) => l.map((m, i) => ({ ...R(`k-${v}-${i}`, m.n), of: v, d: m.d })))],
  hat: [P("none", "Nothing"), P("band", "Headband", { need: "genin", common: true }), P("tilt", "Headband, over one eye", { need: "genin", common: true }), P("tiltL", "Headband, over the other eye", { need: "genin", common: true }), P("side", "Headband, plate to one side", { need: "genin", common: true }), P("hair", "Headband, in the hair", { need: "genin", common: true }), P("long", "Headband, long ends", { need: "genin", common: true }), P("cap", "Headband, tied over", { need: "genin", common: true }), P("back", "Tied over, plate at the back", { need: "genin", common: true }), P("guard", "Metal face guard", { need: "genin", common: true }), P("straw", "Straw hat"), P("beanie", "Wool hat"), P("hood", "Hood"), P("flower", "Flower"), P("ribbon", "Ribbon"), P("feather", "Feather"), P("clip", "Hair clips"), P("ears", "Festival ears"), P("horns", "Small horns", { need: "beast" }), P("kage", "The hat", { need: "kage" }), P("crown", "Paper crown", { need: "stair" }), R("r-brim", "Wide black hat")],
  top: [P("tee", "T-shirt"), P("mesh", "Mesh shirt"), P("collar", "High collar"), P("gi", "Wrapped jacket"), P("open", "Open jacket"), P("vest", "Vest of your rank", { need: "chunin", common: true }), P("track", "Tracksuit"), P("wrap", "Sleeveless wrap"), P("tunic", "Tunic"), P("bind", "Chest wraps"), P("hoodie", "Hoodie"), P("blazer", "School blazer"), P("suit", "Suit and tie"), P("monk", "One bare shoulder"), P("stripes", "Striped"), P("dress", "Battle dress"), P("armor", "Lacquered armor"), P("robe", "Robe"), P("long", "Long sleeves"), P("shirt", "Buttoned shirt"), P("bare", "Nothing at all"), P("onearm", "One long sleeve", LATE), K("kg-camellia", "Camellia robe"), K("kg-willow", "Willow robe"), K("kg-larch", "Larch robe"), K("kg-clematis", "Clematis robe"), K("kg-bracken", "Bracken robe"), K("kg-old", "Old tunic")],
  /* what goes under the top and over it. Together with a coat, that is four layers */
  under: [P("none", "Nothing"), P("tee", "T-shirt"), P("long", "Long sleeves"), P("mesh", "Mesh shirt"), P("collar", "High collar"), P("stripes", "Striped"), P("shirt", "Buttoned shirt"), P("bind", "Chest wraps")],
  over: [P("none", "Nothing"), P("open", "Open jacket"), P("stand", "High-collared jacket"), P("fur", "Fur-lined jacket"), P("loose", "Loose robe jacket"), P("vest", "Vest of your rank, open", { need: "chunin", common: true }), P("tied", "Jacket tied at the waist"), P("armor", "Chest armor"), P("monk", "One-shoulder wrap"), P("scrolls", "Scroll harness"), P("straps", "Crossed straps"), P("tags", "Paper strips on a cord", { need: "hunter" }), P("hoodie", "Open hoodie"), P("waist", "Waistcoat"), P("blazer", "Open blazer"), P("strapvest", "One-strap vest", LATE), P("woven", "Woven vest", LATE), P("shoulder", "Shoulder guard", LATE), R("r-vest", "Old vest, dyed black"), K("kg-hide", "Hide on one shoulder")],
  legs: [P("trousers", "Pants"), P("shorts", "Shorts"), P("wide", "Wide pants"), P("skirt", "Skirt"), P("leggings", "Skirt and leggings"), P("cargo", "Pouches"), P("wrapped", "Wrapped shins"), P("torn", "Torn"), P("long", "Long skirt"), P("crop", "Cropped"), P("guards", "Striped shin guards", LATE)],
  coat: [P("none", "None"), P("cape", "Short cape"), P("cloak", "Long cloak"), P("high", "High-collared cloak"), P("haori", "Haori"), P("trench", "Long coat"), P("poncho", "Poncho"), P("medic", "Medic's coat"), P("fur", "Fur collar"), P("toggle", "Toggled greatcoat"), P("ragged", "Ragged cloak", { need: "left" }), P("kage", "Kage's robe", { need: "kage" }), P("mantle", "Feather mantle", { need: "hunter" }), P("half", "One-sided cloak", { need: "hunter" }), P("quilt", "Quilted coat", LATE), R("r-tails", "Long dark coat"), R("r-mantle", "Coat over the shoulders"), R("r-mourner", "Buttoned coat"), R("r-adept", "Stained coat"), R("r-gild", "Rich robe"), R("r-vesper", "Black priest's robe"), R("r-talon", "Cloak on one side"), R("r-cowl", "Torn layers"), R("r-blaze", "Burned jacket"), R("r-brute", "Half a cloak")],
  coatP: [P("none", "Plain"), P("hem", "Banded hem"), P("checks", "Checks"), P("mist", "Morning mist", { need: "dquiet" }), P("waves", "Harbor waves", { need: "dwayhome" }), P("peaks", "Mountain border", { need: "dslowclimb" }), P("leaves", "Falling leaves", { need: "dbroughthome" }), P("embers", "Embers", { need: "dnextflame" }), P("stars", "Constellation", { need: "doddsagainst" }), P("lamps", "Lit windows", { need: "dlights" }), P("seams", "Mended seams", { need: "dmended" }), P("plumes", "White feathers", { need: "dkeeper" }), P("rings", "Five rings", { need: "deverynature" }), P("rain", "Falling rain", { need: "akatsuki" }), P("dawn", "Red dawn", { need: "akatsuki" }), P("signs", "Written signs", LATE), R("names", "Written names"), R("stitch", "Sewn tears")],
  feet: [P("sandals", "Sandals"), P("tall", "Tall sandals"), P("boots", "Boots"), P("bare", "Bare"), P("wraps", "Foot wraps"), P("geta", "Wooden clogs"), P("shoes", "Shoes")],
  neck: [P("none", "None"), P("scarf", "Scarf"), P("long", "Long scarf"), P("band", "Headband", { need: "genin", common: true }), P("beads", "Beads"), P("collar", "Choker"), P("stone", "Crystal necklace"), R("r-teeth", "Teeth on a cord"), K("kg-curved", "Curved stones"), K("kg-tusk", "Two tusks")],
  /* a headband does not have to be on the head. scratch: only for somebody who has left the village it belongs to */
  tie: [P("none", "Nowhere else"), P("arm", "Round the arm", { need: "genin", common: true }), P("waist", "As a belt", { need: "genin", common: true }), P("leg", "Round the thigh", { need: "genin", common: true })],
  scratch: [P("yes", "Scratched through"), P("no", "Left as it is")],
  waist: [P("none", "Nothing"), P("sash", "Woven sash", LATE), P("rope", "Rope belt", LATE), P("obi", "Wide belt", LATE), P("pelt", "Fur skirt", LATE), P("charms", "Charms", LATE), R("r-strap", "Black belt"), R("r-pouches", "Two belts"), R("r-clout", "Torn cloth"), R("r-knives", "Knives at the thigh"), R("r-white", "White sash"), R("r-gold", "Gold sash"), K("kg-rope", "Heavy rope")],
  hands: [P("none", "Bare"), P("gloves", "Gloves"), P("fingerless", "Fingerless"), P("plated", "Plated"), P("wraps", "Wraps"), P("band", "Arm bands"), P("guards", "Striped guards", LATE), R("r-claws", "Iron claws"), K("kg-rings", "Shell bracelets")],
  /* carry: on the back. moved: it used to be in this list and is worn at the hip now. The dice of a stranger's name still throw it, and mend() puts it where it belongs */
  carry: [P("none", "Nothing"), P("sword", "Sword on the back"), P("hip", "Sword at the hip", { moved: "side" }), P("scroll", "Great scroll"), P("fan", "War fan"), P("umbrella", "Umbrella"), P("gourd", "Gourd"), P("twin", "Two swords"), P("staff", "Staff"), P("pouch", "Pouches", { moved: "side" }), P("cleaver", "Great cleaver", { need: "legend" }), ...G("back")],
  side: [P("none", "Nothing"), P("hip", "Sword at the hip", LATE), P("pouch", "Pouches", LATE), ...G("hip")], thigh: [P("none", "Nothing"), ...G("leg")], sling: [P("none", "Nothing"), ...G("chest")], bit: [P("none", "Nothing"), ...G("small")],
  /* four places that only missing-nin have something for */
  ruff: [P("none", "Nothing"), R("high", "High"), R("wide", "Far too large"), R("slant", "High on one side"), R("cowl", "Wound cloth"), R("fur", "Dark fur"), R("fan", "Stiff fan"), R("priest", "Split"), R("stiff", "Up to the chin"), R("fold", "Folded over"), R("crown", "Points like a crown")],
  pad: [P("none", "Nothing"), R("spikes", "Spikes"), R("bark", "Bark"), R("bone", "Bone"), R("fin", "Fins"), R("steel", "Steel edge"), R("stone", "Stone"), R("straw", "Straw"), R("lacquer", "Lacquer"), R("pelt", "Dark pelt")],
  padAt: [P("left", "One side"), P("right", "The other side"), P("both", "Both sides")],
  chest: [P("none", "Nothing"), R("harness", "Crossed straps"), R("line", "One bright line"), R("iron", "Iron patches"), R("vials", "Small bottles"), R("stole", "Written band"), R("chains", "Gold chains"), R("office", "Chain of office")],
  hem: [P("none", "Torn"), R("plain", "Straight"), R("leaf", "Like leaves"), R("dune", "Like sand"), R("fang", "Like teeth"), R("bolt", "Like lightning"), R("crack", "Broken"), R("drip", "Dripping"), R("falls", "In strips"), R("blades", "Like grass"), R("fringe", "Fringe"), R("round", "Round"), R("shard", "Splinters"), R("curl", "Curls")],
  pet: [P("none", "Nobody"), P("falkor", "Falkor", { need: "falkor", secret: true })],
  /* what grows out of a Kaguya. Their own clothes open where it comes out */
  horn: [P("none", "None"), K("nubs", "Small horns"), K("tall", "Tall horns"), K("back", "Swept back"), K("ram", "Like a ram's"), K("wide", "Wide apart"), K("crown", "Crown of horns"), K("one", "One horn"), K("antlers", "Antlers"), K("broken", "One broken off")],
  bone: [P("none", "None"), B("shoulder", "Out of the shoulders"), B("arm", "Out of the forearms"), B("spine", "Along the back"), B("ribs", "Around the chest"), B("brow", "Across the brow"), B("cheek", "At the cheeks"), B("lance", "Lance of bone"), B("all", "From neck to belt")],
};
/* What has to have happened before you may wear something. What you were given for who you are is yours, and the next
   life earns it again. What you made, won or can hand down belongs to the family once anybody in it has earned it.
   n: how, to somebody who has not.  ok(c): has this life done it.  at(c): how far along, or null.  live: only while it is true */
const some1 = (o) => Object.values(o.gear || {}).concat(o.bag || []);
export const UNLOCKS = {
  genin: { n: "Become a Genin", ok: (c) => c.rank >= 2 || !!c.rogue, live: true },
  chunin: { n: "Become a Chunin of your village", ok: (c) => c.rank >= 3 && !c.rogue, live: true },
  rogue: { n: "Leave a village behind", ok: (c) => !!c.rogue && !c.founded, live: true },
  anbu: { n: "Serve in the ANBU", ok: (c) => !!c.anbu },
  kage: { n: "Become Kage", ok: (c) => c.rank >= 6 },
  akatsuki: { n: "Join the Akatsuki", ok: (c) => !!c.akatsuki },
  beast: { n: "Hold a tailed beast", ok: (c) => !!c.beast },
  seal: { n: "Carry a curse mark", ok: (c) => !!c.curse },
  legend: { n: "Own a legendary weapon", ok: (c) => some1(c).some((g) => g && g.legend), live: true },
  trials: { n: "Pass twelve trials", fam: true, ok: (c) => trials(c) >= 12, at: (c) => trials(c) + " of 12" },
  stair: { n: "Reach step 15 of the Stair", fam: true, ok: (c) => ((c.prove || {}).best || 0) >= 15, at: (c) => ((c.prove || {}).best || 0) + " of 15" },
  falkor: { n: "Be chosen by a luck dragon", fam: true, secret: true, ok: (c) => !!c.falkor },
  hunter: { n: "Somebody in the family belongs to the hunter-nin, and has brought back four people", fam: true, ok: (c) => (((c.hunter || c.hunter0) || {}).n || 0) >= 4 },
  left: { n: "Somebody in the family leaves a village behind", fam: true, ok: (c) => !!c.rogue },
  /* clan: a family has it, and nobody else ever sees it, not even as something that is locked */
  kaguya: { n: "Belong to the Kaguya", ok: (c) => c.clan === "Kaguya", live: true, clan: "Kaguya" },
  bone: { n: "Be born with the bone release of the Kaguya", ok: (c) => c.kg === "Shikotsumyaku", live: true, clan: "Kaguya" },
};
/* may somebody see this part at all: what only missing-nin or only one family has is not in the wardrobe of anybody else */
export const shownTo = (p, got) => !p.need || got.includes(p.need) || !(p.need === "rogue" || (UNLOCKS[p.need] || {}).clan);
/* what a clan has before a life has begun. boneless: born without the release */
export const clanKeys = (clan, boneless) => Object.keys(UNLOCKS).filter((k) => UNLOCKS[k].clan === clan && !(boneless && k === "bone"));
/* what people carry: one key for each thing, at a grade of the skill it belongs to. The jars belong to whoever moves sand, for as long as they can */
const SKILL_NAME = { nin: "Ninjutsu", tai: "Taijutsu", gen: "Genjutsu", cha: "Chakra", con: "Control", spd: "Speed", str: "Strength", int: "Intellect" };
UNLOCKS.sand = { n: "Learn a technique that moves sand", ok: (c) => !!sandOf(c), live: true, gear: 1 };
Object.values(GEAR).filter((x) => x.s && !x.free && !x.blood).forEach((x) => { UNLOCKS[needOf(x)] = { n: SKILL_NAME[x.s] + " at grade " + ["F", "D", "C", "B", "A", "S"][x.g] + (x.of ? ", in the village that makes it" : ""), ok: (c) => mayUse(c, x), at: (c) => "Yours is " + grade((c.stats || {})[x.s] || 0), gear: 1 }; });
/* coat patterns: one for each of these Deeds, and the family keeps them. [the Deed, how it is done] */
export const WOVEN = { quiet: "Reach seventy without taking a life", wayhome: "Leave your village, earn a pardon, and come back", slowclimb: "Become a Jonin after thirty-five", broughthome: "Complete fifty missions without losing a teammate", nextflame: "Raise a child who grows stronger than you", oddsagainst: "Beat ten opponents as strong as you or stronger", lights: "Stay married for thirty years", mended: "Win back a child who had stopped coming by", keeper: "Do what a parent asked of you", everynature: "Have all five chakra releases" };
Object.keys(WOVEN).forEach((d) => { UNLOCKS["d" + d] = { n: WOVEN[d], fam: true, ok: (c) => !!(c.deeds || {})[d], by: (c) => ({ by: c.deeds[d].who, y: c.deeds[d].y }) }; });
/* what the Akatsuki wear: a greatcoat with the rain of the village they started in */
/* what a Deed lets the family wear, by name */
export const wovenFor = (d) => (PARTS.coatP.find((p) => p.need === "d" + d) || {}).n || null;
const trials = (c) => Object.keys((c.prove || {}).done || {}).length;
export const NEEDS = Object.fromEntries(Object.entries(UNLOCKS).map(([k, u]) => [k, u.n]));
const did = (c, k) => { try { return !!UNLOCKS[k].ok(c); } catch (e) { return false; } };
/* everything this person may wear: what they have done, and what the family has */
export const earned = (c) => (c ? Object.keys(UNLOCKS).filter((k) => did(c, k) || (!UNLOCKS[k].live && (UNLOCKS[k].fam ? (c.fam || {})[k] : (c.unl || {})[k]))) : []);
/* written down when it happens, with the name and the year, so that it is still there when it has stopped being true */
export function noteEarned(c) { const fresh = []; Object.keys(UNLOCKS).forEach((k) => { const u = UNLOCKS[k]; if (u.live || !did(c, k)) return; const f = u.fam ? "fam" : "unl"; c[f] = c[f] || {}; if (c[f][k]) return; c[f][k] = u.fam ? (u.by ? u.by(c) : { by: c.name, y: c.year }) : c.year || 1; fresh.push(k); }); return fresh; }
/* looks saved to wear again, in any life in this browser. got: what the browser had opened before unlocks belonged to anybody */
const KEY = "shinobiLife.wardrobe.v1";
export function wardrobe() { try { const v = fromStore(localStorage.getItem(KEY) || "{}"); return { ...v, got: Array.isArray(v.got) ? v.got : [], fits: Array.isArray(v.fits) ? v.fits : [] }; } catch (e) { return { got: [], fits: [] }; } }
export function saveWardrobe(w) { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) { /* it only means asking again */ } }
export const partOf = (slot, id) => (PARTS[slot] || []).find((p) => p.id === id);
/* without what belongs to a family that somebody is no part of. like: what they wear in its place */
export const unclanned = (l, clan, like) => { const o = { ...l }; Object.keys(PARTS).forEach((k) => { const p = partOf(k, o[k]), f = p && p.need && (UNLOCKS[p.need] || {}).clan; if (f && f !== clan) { const q = like && like[k], t = q && partOf(k, q); o[k] = t && !(UNLOCKS[t.need] || {}).clan ? q : partOf(k, "none") ? "none" : PARTS[k][0].id; } }); return o; };
export const mayWear = (slot, id, got) => { const p = partOf(slot, id); return !!p && (!p.need || got.includes(p.need)); };
/* how each temperament stands */
export const STANCE = { loyal: "chest", stubborn: "cross", curious: "chin", merciful: "open", jealous: "hip", reckless: "fist", patient: "low", charming: "wave", blunt: "hips", greedy: "pockets", gentle: "clasp", suspicious: "half" };
export const BANDS = ["band", "tilt", "tiltL", "side", "hair", "long", "cap", "back", "guard"];
/* without a headband anywhere */
export const unbound = (l) => ({ ...l, hat: BANDS.includes(l.hat) ? "none" : l.hat, neck: l.neck === "band" ? "none" : l.neck, tie: "none" });
/* the same few people wear it the same way every time */
const wayOf = (seed) => ["band", "band", "band", "hair", "long", "back"][hash("way" + seed) % 6], elsewhere = (seed) => ["none", "none", "arm", "waist", "leg"][hash("tie" + seed) % 5];

/* ---------- chance, but the same chance every time for the same name ---------- */
export const hash = (s) => { let h = 2166136261; String(s || "").split("").forEach((c) => { h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; }); return h; };
export function dice(seed) { let a = typeof seed === "number" ? seed >>> 0 : hash(seed); const next = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return { f: next, of: (l) => l[Math.floor(next() * l.length)], p: (n) => next() * 100 < n, n: (k) => Math.floor(next() * k) }; }
const some = (r, slot, weights) => { const list = PARTS[slot].filter((p) => !p.late && (!p.need || p.common) && (!weights || weights[p.id] !== 0)); if (!weights) return r.of(list).id; const t = list.reduce((a, p) => a + (weights[p.id] || 1), 0); let x = r.f() * t; for (const p of list) { x -= weights[p.id] || 1; if (x <= 0) return p.id; } return list[0].id; };
export const mixHex = (a, b, f) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * f).toString(16).padStart(2, "0")).join(""); };

/* outfits whose colors go together, so that a random person looks dressed and not spilled on */
const SETS = [["#2b3950", "#a9a8a2", "#1f2430", "#8f3a2f"], ["#5d6b4a", "#d2b87e", "#2b3950", "#c25a35"], ["#8f3a2f", "#ece9df", "#3d3a36", "#d9912f"], ["#24474a", "#e3c04a", "#1f2430", "#a9824f"], ["#ece9df", "#8f3a2f", "#3d3a36", "#5a2f2c"], ["#4a3140", "#d2b87e", "#3d3a36", "#a8587a"], ["#51402c", "#d2b87e", "#5d6b4a", "#c25a35"], ["#6b4a80", "#ece9df", "#1f2430", "#e3c04a"], ["#35506f", "#e3c04a", "#51402c", "#ece9df"], ["#1f2430", "#c25a35", "#1f2430", "#c25a35"], ["#2f5a45", "#ece9df", "#51402c", "#d9912f"], ["#a9a8a2", "#2b3950", "#2b3950", "#4f7fa3"], ["#d9912f", "#1f2430", "#3d3a36", "#35506f"], ["#a8587a", "#ece9df", "#4a3140", "#e3c04a"], ["#7a5534", "#ece9df", "#3d3a36", "#2f5a45"], ["#4f7fa3", "#ece9df", "#d2b87e", "#8f3a2f"]];
/* some families run true. Loose likelihoods, not rules */
const CLAN = {
  Uchiha: { hair: ["#17151c"], eyes: ["#2b2024"], skin: [0, 4] }, Hyuga: { hair: ["#17151c", "#2d2320"], eyes: ["#d8dde6"], skin: [0, 4] }, Uzumaki: { hair: ["#b5402c", "#7d2430"], eyes: ["#7d55b0", "#3b62b5"] }, Senju: { hair: ["#2d2320", "#ece8df", "#4a3021"] },
  Hatake: { hair: ["#ece8df", "#9aa0a8"] }, Yamanaka: { hair: ["#e6cf8c", "#c79a4a"], eyes: ["#4f9ac2", "#7fa9d6"] }, Nara: { hair: ["#17151c", "#2d2320"], back: "knot" }, Akimichi: { hair: ["#a8643c", "#4a3021"], build: "big" }, Inuzuka: { hair: ["#2d2320", "#4a3021"], mark: "fangs", markC: "#8f2f2a" }, Aburame: { glasses: "shades", hair: ["#2d2320"] },
  Hozuki: { hair: ["#ece8df", "#9aa0a8"], mouth: "fang" }, Kaguya: { hair: ["#ece8df"], mark: "dots", markC: "#8f2f2a" }, Hoshigaki: { hair: ["#3d4f94"], skin: "#8db3c6", mouth: "fang" }, Otsutsuki: { hair: ["#ece8df"], skin: [0, 2] },
};
/* the women of the histories, by first name: the rest are read off the lists names are drawn from */
const WOMEN = new Set("Mito Toka Tsunade Kushina Rin Kurenai Anko Shizune Sakura Hinata Hanabi Ino Tenten Temari Karin Konan Tayuya Guren Mei Samui Karui Mabui Yugito Fu Chiyo Pakura Kurotsuchi Kaguya Sarada Himawari Sumire Chocho Eida Delta Mirai Yugao Tsume Hana Moegi Mikoto Biwako Natsu Tsubaki Matsuri".split(" "));
export const isWoman = (name) => { const w = plain(String(name)).replace(/^(Lady|Lord|Old|Elder|Captain|The) (?=\S)/, "").split(" "); return F_NAMES.includes(w[0]) || F_ALL.has(w[0]) || WOMEN.has(w[0]) || WOMEN.has(w[1]) && w[0].length < 3; };
/* What is worn with what, by chance. Each top has the things that show under it and the things that look right over it,
   and the colors are taken from the same outfit, far enough from what is next to them to be told apart */
const UNDER = { tee: ["mesh", "mesh", "long"], gi: ["mesh", "mesh", "collar", "long"], wrap: ["mesh", "mesh", "long", "bind"], open: ["mesh", "mesh", "tee", "tee", "long", "collar", "bind", "stripes"], vest: ["long", "long", "mesh", "collar"], tunic: ["mesh", "long"], dress: ["mesh", "mesh", "long"], monk: ["mesh", "mesh", "bind", "long"], robe: ["mesh", "collar", "long"], armor: ["long", "mesh"], blazer: ["tee", "collar", "stripes"], mesh: ["bind"], bare: ["bind", "mesh"] };
const OVERS = { tee: ["open", "stand", "stand", "fur", "vest", "loose", "tied", "scrolls"], mesh: ["open", "stand", "stand", "vest", "vest", "loose", "fur", "monk", "tied"], collar: ["vest", "vest", "armor", "scrolls", "straps", "monk", "tied"], stripes: ["stand", "vest", "fur", "tied"], long: ["vest", "vest", "armor", "loose", "scrolls", "stand", "tied"], shirt: ["waist", "open", "vest"], wrap: ["loose", "stand", "armor", "scrolls"], tunic: ["armor", "scrolls", "straps", "monk"], gi: ["armor", "vest", "scrolls", "straps"], bind: ["open", "loose", "stand", "fur"] };
/* what people wear who do not fight for a living. The school blazer and the waistcoat are theirs */
const TOWN = { tee: ["open", "hoodie", "waist", "loose", "blazer", "tied"], collar: ["waist", "open"], stripes: ["open", "hoodie"], long: ["waist", "open", "loose"], shirt: ["waist", "waist", "blazer", "open"], tunic: ["waist", "loose"], gi: ["loose"], mesh: ["open"], wrap: ["loose"] };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); export const apart = (a, b) => { const x = rgb(a), y = rgb(b); return Math.sqrt(2 * (x[0] - y[0]) ** 2 + 4 * (x[1] - y[1]) ** 2 + 3 * (x[2] - y[2]) ** 2) / 3; };
const FAR = 38, STAPLES = ["#ece9df", "#1f2430", "#a9a8a2", "#3d3a36"];
const pickFar = (r, list, from, n) => { const ok = list.filter((h) => from.every((q) => apart(h, q) >= (n || FAR))); return ok.length ? r.of(ok) : list.slice().sort((a, b) => Math.min(...from.map((q) => apart(b, q))) - Math.min(...from.map((q) => apart(a, q))))[0]; };
/* colors for every layer that go with the four an outfit is built on. set: top, trim, legs, accent */
export function layerColors(l, r, set) {
  const [a, b, c, d] = set || [l.topC, l.trimC, l.legsC, l.neckC], overC = pickFar(r, [c, d, d, "#1f2430", "#51402c", b], [a, l.skin || "#e6b48a"]), overT = pickFar(r, [b, a, "#ece9df", "#d2b87e"], [overC], 46), underC = pickFar(r, STAPLES.concat([b]), [a, overC]); return { underC, overC, overT };
}
export function layered(l, r, o) {
  const x = o || {}, U = UNDER[l.top] || [], V = l.coat === "none" ? (x.civil ? TOWN : OVERS)[l.top] || [] : [], open = ["open", "monk", "bare"].includes(l.top); const under = U.length && r.p(open && x.f ? 100 : open ? 72 : l.top === "vest" ? 55 : 40) ? r.of(U) : "none", over = V.length && !x.plain && r.p(l.top === "bind" ? 80 : 36) ? r.of(V) : "none"; return { ...l, under, over, ...layerColors(l, r) };
}
/* new colors for the whole outfit, that go together */
export function newColors(l0, seed) { const r = dice(seed), s = r.of(SETS), l = { ...l0 }; EXTRA_DYES.forEach((k) => { delete l[k]; }); const n = { ...l, topC: s[0], trimC: s[1], legsC: s[2], neckC: s[3], patC: s[1], coatC: pickFar(r, [s[2], s[3], "#1f2430", "#51402c"], [s[0]]) }; return { ...n, ...layerColors(n, r, s) }; }
/* what is on, and cannot be seen */
export function buried(l) { const cover = ["collar", "track", "hoodie", "armor"]; if (!l.under || l.under === "none") return null; const long = !["tee", "bind"].includes(l.under), short = ["wrap", "dress", "vest", "armor", "tee", "tunic", "bind", "bare", "monk"].includes(l.top); if (l.top === "bare" || long && short) return null; if (["vest", "wrap", "dress", "monk", "open", "suit", "blazer", "mesh", "gi", "robe", "bind"].includes(l.top)) return l.under === "bind" && ["vest"].includes(l.top) ? "top" : null; return cover.includes(l.top) || !long || ["long", "shirt", "stripes"].includes(l.top) ? "top" : null; }
/* o: { clan, gender, rank, team, look } */
/* Nobody is born with glasses. A player can choose them, and the Aburame wear dark ones, but strangers do not. The dice are still thrown, so that
   everything else about a person stays as it was */
const patchOnly = (g) => (g === "patchL" || g === "patchR" ? g : "none");
export function randomLook(seed, o) {
  const x = o || {}, r = dice(seed), words = String(seed).split(" "), C = CLAN[x.clan] || CLAN[words[words.length - 1]] || {}, set = r.of(SETS); const f = x.gender ? x.gender === "f" : isWoman(seed), m = !f; const vest = r.p(55), any = some(r, "top", { bare: 0.1, vest: 0.3, armor: 0.3, dress: m ? 0.1 : 1, bind: 0.5, suit: 0.3, blazer: 0.4, long: 0, shirt: 0 }), plain = r.p(80);
  const skin = typeof C.skin === "string" ? C.skin : Array.isArray(C.skin) ? SKINS[C.skin[0] + r.n(C.skin[1] - C.skin[0] + 1)] : r.of(SKINS); const dark = SKINS.indexOf(skin) >= 7;
  const hair = C.hair ? r.of(C.hair) : r.p(dark ? 82 : 62) ? r.of(HAIRS.slice(0, dark ? 4 : 7)) : r.of(HAIRS); const eye = C.eyes ? r.of(C.eyes) : r.p(55) ? r.of(EYES.slice(0, 5)) : r.of(EYES);
  const hairF = some(r, "hairF", { bald: 0.5, thin: 0, mohawk: 0.5, veil: 0.5, afro: dark ? 3 : 0.5, locs: dark ? 3 : 0.5, rows: dark ? 3 : 0.3, hightop: dark ? 2 : 0.3, hime: m ? 0.3 : 2, twists: dark ? 3 : 0.3, crown: m ? 0.15 : 1.2, under: f ? 0.4 : 1.2, buzz: f ? 0.4 : 1.2 });
  const alone = ["bald", "buzz", "afro", "hightop", "mohawk", "thin"].includes(hairF);
  const l = mend({
    skin, build: C.build || some(r, "build", { mid: 4, big: 0.6 }), height: some(r, "height", { mid: 3 }), head: some(r, "head"), eyes: some(r, "eyes", { shut: 0.3, dot: 0.6, lashes: m ? 0.3 : 2 }), eyeL: eye, eyeR: r.p(3) ? r.of(EYES) : eye,
    brow: some(r, "brow", { none: 0.3, plain: 3 }), mouth: C.mouth || some(r, "mouth", { flat: 3, open: 0.3, straw: 0.4, fang: 0.5 }), nose: some(r, "nose", { none: 2, dot: 3 }), mark: C.mark || (r.p(28) ? some(r, "mark", { none: 0 }) : "none"), markC: C.markC || r.of(["#8f2f2a", "#3d4f94", "#2b2024", "#7a4d8f"]), scar: r.p(12) ? some(r, "scar", { none: 0 }) : "none", beard: m && r.p(20) ? some(r, "beard", { none: 0, long: 0.4 }) : "none",
    hairF, hairB: C.back && r.p(60) ? C.back : alone ? "none" : hairF === "locs" ? r.of(["locs", "none", "high", "nape"]) : hairF === "rows" ? r.of(["braids", "nape", "puffs", "none", "braid"]) : some(r, "hairB", { none: m ? 6 : 1, nape: 2, floor: 0.4, puffs: dark ? 2 : 0.2, locs: 0, half: m ? 0.5 : 1.4, rings: m ? 0.1 : 1, trio: m ? 0.3 : 0.7, twin: m ? 0.1 : 1, twinlow: m ? 0.1 : 1, buns: m ? 0.1 : 1, braids: m ? 0.3 : 1 }), hairC: hair, hairC2: r.of(HAIRS), hairM: r.p(9) ? some(r, "hairM", { none: 0 }) : "none",
    glasses: C.glasses || patchOnly(r.p(10) ? some(r, "glasses", { none: 0, mono: 0.3, patchL: 0.4, patchR: 0.4 }) : "none"), mask: r.p(9) ? r.of(["cloth", "wraps", "scarf", "filter"]) : "none", hat: x.civil ? (plain ? "none" : ["straw", "beanie", "flower", "ribbon"][hash(seed) % 4]) : r.of(["band", "band", "band", "tilt", "cap", "none", "clip"]), bandC: r.of(["#23304a", "#23304a", "#5a2420", "#1f2430", "#2f5a45"]),
    top: x.rank >= 3 && vest ? "vest" : x.civil && ["vest", "armor", "bare", "bind"].includes(any) ? "tunic" : any, topC: set[0], trimC: set[1], legs: some(r, "legs", { trousers: 3, skirt: m ? 0.05 : 1, leggings: m ? 0.05 : 1.4, long: m ? 0.1 : 0.7 }), legsC: set[2], coat: r.p(14) ? some(r, "coat", { none: 0 }) : "none", coatC: r.of([set[2], set[3], "#1f2430"]), coatP: ["none", "none", "none", "hem", "checks"][hash("cloth:" + seed) % 5], patC: set[1],
    feet: some(r, "feet", { sandals: 4, geta: 0.4, bare: 0.3 }), feetC: "#23232b", neck: r.p(24) ? some(r, "neck", { none: 0 }) : "none", neckC: set[3], hands: r.p(40) ? some(r, "hands", { none: 0 }) : "none", carry: r.p(48) ? some(r, "carry", { none: 0, umbrella: 0.4, gourd: 0.3, fan: 0.4 }) : "none",
  }); /* the layers have dice of their own, so that nobody's face changed when they came in */
  if (!x.civil) { if (l.hat === "band") l.hat = wayOf(seed); else if (["none", "clip"].includes(l.hat) && l.neck !== "band") l.tie = elsewhere(seed); }
  return layered(l, dice("layers:" + seed), { f, civil: x.civil, plain: x.civil && hash("plain:" + seed) % 2 });
}
/* four more, for whoever wants them. Left alone, each follows the rest of the outfit */
export const EXTRA_DYES = ["underT", "beltC", "handC", "coatT"];
const COLORS = { underC: CLOTHS[23], overC: CLOTHS[0], overT: CLOTHS[11], skin: SKINS[3], eyeL: EYES[1], eyeR: EYES[1], markC: "#8f2f2a", hairC: HAIRS[1], hairC2: HAIRS[10], bandC: "#23304a", topC: CLOTHS[1], trimC: CLOTHS[11], legsC: CLOTHS[20], coatC: CLOTHS[0], patC: CLOTHS[23], feetC: "#23232b", neckC: CLOTHS[13] };
const PLAIN = { build: "mid", height: "mid", hat: "band", padAt: "left" };
export function mend(l) { const o = { ...(l || {}), v: 1 }; if (o.hat === "cut") o.hat = "band"; /* before 20 a scratched headband was a hat of its own */ if (o.carry === "hip" || o.carry === "pouch") { if (!partOf("side", o.side) || o.side === "none") o.side = o.carry; o.carry = "none"; } Object.keys(PARTS).forEach((k) => { if (!partOf(k, o[k])) o[k] = PLAIN[k] || (partOf(k, "none") ? "none" : PARTS[k][0].id); }); Object.keys(COLORS).forEach((k) => { if (!/^#[0-9a-f]{6}$/i.test(o[k] || "")) o[k] = COLORS[k]; }); if (o.grows) { const g = o.grows, n = (k, m) => (Number.isFinite(g[k]) && g[k] >= 0 && g[k] <= m ? g[k] : 0); o.grows = { y: n("y", 120), full: n("full", 1), g: n("g", 120), t: n("t", 120), s: n("s", 997) }; } EXTRA_DYES.forEach((k) => { if (k in o && !/^#[0-9a-f]{6}$/i.test(o[k] || "")) delete o[k]; }); if (o.folk) o.folk = mendFolk(o.folk); if (o.beast) o.beast = mendBeast(o.beast); return o; }
/* the tops somebody has on, from the skin outwards: [{ k, c: color, t: trim, over }] */
/* a woman always wears chest wraps where there would be nothing else, whatever somebody has chosen */
export const decent = (l, gender) => (gender === "f" && (!l.under || l.under === "none") && ["bare", "open", "monk", "kg-camellia", "kg-clematis"].includes(l.top) ? { ...l, under: "bind", underC: "#e9dfc6" } : l);
export function layersOf(l0) {
  const l = decent(l0, l0.fin), out = []; if (l.under && l.under !== "none") out.push({ k: l.under, c: l.underC || CLOTHS[23], t: l.underT || l.trimC }); if (!(out.length && l.top === "bare")) out.push({ k: l.top, c: l.topC, t: l.trimC }); if (l.over && l.over !== "none") out.push({ k: l.over, c: l.overC || CLOTHS[0], t: l.overT || l.trimC, over: 1 }); return out;
}
/* Who can have a beard: men, from sixteen. Everything that draws or changes somebody goes through this, so there is
   no way around it: not the mirror, a saved look, an old save or a stranger's name. who: { gender, age } */
export const BEARD_AGE = 16;
export const canBeard = (who) => !!who && who.gender !== "f" && !(typeof who.age === "number" && who.age < BEARD_AGE);
export const shave = (l, who) => (l && l.beard && l.beard !== "none" && !canBeard(who) ? { ...l, beard: "none" } : l);
/* the look a person has always had, if nobody ever chose one. A boy keeps the beard he was given at creation, and grows it at sixteen */
export const lookFor = (c) => decent(bearded(shave(c.look ? mend(c.look) : styled((c.cult && culture && culture(c.name, { clan: c.clan, gender: c.gender, rank: c.rank }, c.cult.vid)) || randomLook(c.name, { clan: c.clan, gender: c.gender, rank: c.rank }), { name: c.name, gender: c.gender, age: c.age, land: (c.cult || {}).vid }, c.art || 1), { gender: c.gender }), c.age), c.gender);

/* Coloring is somewhere between two parents, and usually nearer one of them than the middle. 0 is one parent, 1 the other */
const between = (r) => Math.sin((r.f() * Math.PI) / 2) ** 2;
/* How children looked before 20. Only for old saves, so that nobody gets a new face. Now: core/genes.js and core/kin.js */
function childThen(a, b, name, o) {
  const r = dice("child:" + name), own = randomLook("own:" + name, o), A = mend(a), B = mend(b), one = (k) => (r.p(50) ? A : B)[k]; const ia = SKINS.indexOf(A.skin), ib = SKINS.indexOf(B.skin);
  const skin = ia >= 0 && ib >= 0 ? SKINS[Math.max(0, Math.min(SKINS.length - 1, Math.round(ia + (ib - ia) * between(r))))] : one("skin"); const nat = (L) => L.born || (L.hairM === "roots" ? L.hairC2 : L.hairC); const hair = mixHex(nat(A), nat(B), between(r)); const eye = mixHex(A.eyeL, r.p(50) ? B.eyeL : B.eyeR, between(r));
  return mend({ ...own, skin, hairC: hair, born: hair, eyeL: eye, eyeR: (A.eyeL !== A.eyeR || B.eyeL !== B.eyeR) && r.p(25) ? one("eyeR") : eye, eyes: one("eyes"), brow: one("brow"), nose: one("nose"), head: one("head"), mouth: r.p(60) ? one("mouth") : own.mouth, build: r.p(65) ? one("build") : own.build, hairF: r.p(45) ? one("hairF") : own.hairF, mark: ["fangs", "dots", "freckles", "mole", "brow"].includes(A.mark) && r.p(60) ? A.mark : ["fangs", "dots", "freckles", "mole", "brow"].includes(B.mark) && r.p(60) ? B.mark : own.mark, markC: A.markC, scar: "none", beard: "none", glasses: own.glasses, mask: "none" });
}
/* What kind of beard somebody has at an age. Young men have a little of one, and old men a long one */
export function beardNow(g, age) {
  if (!g || !g.y || !(age >= g.y)) return "none"; if (age >= 63 && g.s % 3) return g.full ? "elder" : "wisps"; if (age < 34) return g.s % 2 ? "shade" : "chin";
  const l = g.full ? ["jawline", "duo", "jawline", "shade"] : ["chin", "duo", "shade", "jawline"]; return l[g.s % 4];
}
const bearded = (l, age) => { const b = l.grows && l.grows.y ? beardNow(l.grows, age) : "none"; return b === "none" ? l : { ...l, beard: b }; };
/* somebody has chosen a beard or shaved it off. From then on nothing grows by itself */
export const ownBeard = (l) => (l.grows ? { ...l, grows: { ...l.grows, y: 0 } } : l);
/* Years show. Hair turns gray unless somebody is dyeing it. Since 22 everybody has their own time for it (data/forms.js: growsFor): first single gray locks (salt), then all of it. me: the player, whose haircut is their own choice */
const GRAYS = ["#d9d6cf", "#e9e6df", "#aeb2b6", "#c9c7c4"];
const YOUNG = { thin: "short", rim: "short" };
export function agedLook(l1, age, dye, me) {
  /* antlers and the tail of a cat change with the years, and a high hairline is for people who are old enough for it */
  const l0 = typeof age === "number" && l1 && (l1.folk || (age < 30 && YOUNG[l1.hairF])) ? { ...l1, ...(l1.folk ? { folk: { ...l1.folk, grown: grownAt(age) } } : {}), ...(age < 30 && YOUNG[l1.hairF] ? { hairF: YOUNG[l1.hairF] } : {}) } : l1; if (!age) return l0; if (!l0.grows) { if (age < 45 || dye) return l0; const f = Math.min(0.92, (age - 45) / 34); return { ...l0, hairC: mixHex(l0.hairC, "#d9d6cf", f), hairC2: mixHex(l0.hairC2, "#d9d6cf", f * 0.8), old: age >= 62 }; }
  const l = { ...bearded(l0, age), old: age >= 62 }, g = l.grows; if (!me && g.t && age >= g.t && !["bald", "buzz", "thin", "hightop", "afro", "locs"].includes(l.hairF)) l.hairF = age >= g.t + 15 ? "rim" : "thin"; /* whoever has white hair from birth never gets gray, unless somebody has chosen another color for it */ const from = g.g >= 120 && !/^#[c-f].[c-f].[c-f]/i.test(l.hairC || "") ? 44 + (g.s % 7) : g.g; if (dye || age < from) return l;
  const f = Math.min(0.94, (age - from) / 26), to = GRAYS[g.s % 4]; if (l.hairM === "none" && f < 0.4) return { ...l, salt: mixHex(l.hairC, to, 0.3 + f), hairC: mixHex(l.hairC, to, f * 0.55) }; return { ...l, hairC: mixHex(l.hairC, to, f), hairC2: mixHex(l.hairC2, to, f * 0.8) };
}

/* anybody at all, by name: the same person looks the same wherever you meet them */
/* in a life with cultures, strangers look like the place they come from. core/home.js puts its answer in here */
let culture = null; export const setCulture = (fn) => { culture = fn; };
/* since 22, people in a new life are drawn in another style. core/home.js puts that in here: (look, { name, gender, age, land }, art) => look. art: the style of a life that is not on the screen */
let restyle = null; export const setStyle = (fn) => { restyle = fn; }; const styled = (l, o, art) => (restyle ? restyle(l, o, art) : l);
export const personLook = (name, o) => styled((culture && culture(name || "Nobody", o)) || randomLook(name || "Nobody", o), { ...(o || {}), name: name || "Nobody" });
export const spouseLook = (c) => (c.spouse ? (c.spouse.look ? mend(c.spouse.look) : personLook(c.spouse.name, { gender: c.spouse.gender })) : null);
export const childBefore20 = (c, k) => childThen(lookFor(c), k.relative ? personLook("aunt or uncle of " + k.name) : spouseLook(c) || personLook("the other parent of " + k.name), k.name, { gender: k.gender });
/* a wound that shows */
export function scarOn(c, id) {
  if (id !== "scar" && id !== "eye") return; const l = lookFor(c);
  c.look = id === "eye" ? { ...l, glasses: "patchR" } : { ...l, scar: l.scar === "none" ? ["eyeR", "eyeL", "cheek", "nose", "cross", "lip"][hash(c.name + c.year) % 6] : l.scar };
}
/* what you may not change in a mirror */
export const FIXED = ["skin", "height", "build", "head", "eyes", "eyeL", "eyeR", "nose", "scar"];
/* and what somebody born to people you played keeps as well: the hair they grew up with, though they can cut it how they like */
export const INHERITED = ["hairC", "brow"];
/* what belongs to an outfit. What somebody carries does not: it stays when they change (data/accessories.js) */
export const CLOTHES = ["waist", "glasses", "mask", "hat", "bandC", "under", "underC", "top", "topC", "trimC", "over", "overC", "overT", "underT", "beltC", "handC", "coatT", "legs", "legsC", "coat", "coatC", "coatP", "patC", "feet", "feetC", "neck", "neckC", "tie", "scratch", "hands", "ruff", "pad", "padAt", "chest", "hem", "clasp", "vestR", "vestOpen"];
export const FULL_MASKS = ["cat", "bird", "blank", "oni"];
/* most masks of missing-nin cover all of a face too. Some only cover the jaw */
export const roadMasked = (l) => !!l && /^k-/.test(l.mask || "") && !onlyJaw(l.mask), jawMasked = (l) => !!l && onlyJaw(l.mask);
export const hidden = (l) => !!l && (FULL_MASKS.includes(l.mask) || roadMasked(l));

/* somebody you do not know, as a witness would put it */
export const HAIR_WORD = ["Black", "Dark brown", "Brown", "Chestnut", "Light brown", "Dark blond", "Blond", "White", "Silver", "Copper", "Red", "Dark red", "Pink", "Purple", "Blue", "Light blue", "Green", "Moss green", "Orange", "Gray"];
/* the word for a color of hair: the nearest of HAIRS */
export const hueOf = (hex) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), a = p(hex); return HAIRS.map((h, n) => [HAIR_WORD[n].toLowerCase(), p(h).reduce((t, v, i) => t + (v - a[i]) ** 2, 0)]).sort((x, y) => x[1] - y[1])[0][0]; };
const HAIRY = { spiky: "spiky", wild: "wild", afro: "an afro of", locs: "locs of", rows: "cornrows of", curls: "curly", mohawk: "a mohawk of", slick: "swept-back", bolt: "wild", peaks: "wild", flame: "tall", hightop: "a high top of", pomp: "a great wave of", twists: "twists of", wind: "windblown", crown: "braided" };
const LONG = { long: "long", floor: "very long", wave: "long, wavy", mane: "a mane of", braid: "braided", braids: "braided", high: "tied-back", twin: "twin tails of", locs: "locs of", rings: "ringlets of", trio: "braided" };
export function describe(l) {
  const size = l.height === "tall" ? (l.build === "big" || l.build === "broad" ? "Big and tall" : "Tall") : l.height === "short" ? "Short" : l.build === "slim" ? "Slim" : l.build === "big" ? "Heavy-set" : l.build === "broad" ? "Broad" : "Medium height"; const hw = LONG[l.hairB] || HAIRY[l.hairF]; const bits = [];
  if (roadMasked(l)) return size + ", with a mask: " + (partOf("mask", l.mask) || { d: "a face that is not their own" }).d + ".";
  if (hidden(l)) bits.push({ cat: "a cat mask", bird: "a bird mask", blank: "a white mask", oni: "a demon's face over their own" }[l.mask]); else if (l.hat === "straw" || l.hat === "hood") bits.push(l.hat === "straw" ? "a straw hat pulled low" : "a hood"); else bits.push(l.hairF === "bald" && l.hairB === "none" ? "no hair at all" : (hw ? hw + " " : "") + hueOf(l.hairC) + " hair");
  if (jawMasked(l)) return size + ", with " + bits.join(" and ") + " and a mask over the lower half of the face: " + (partOf("mask", l.mask) || {}).d + ".";
  if (l.scar !== "none") bits.push(l.scar === "burn" ? "an old burn" : "a scar " + { eyeR: "through one eye", eyeL: "through one eye", cheek: "on the cheek", cross: "like a cross on the cheek", nose: "across the nose", lip: "through the lip", brow: "on the forehead" }[l.scar]); else if (["patchR", "patchL"].includes(l.glasses)) bits.push("an eyepatch"); else if (["cloth", "wraps", "filter", "scarf"].includes(l.mask)) bits.push("half the face covered"); else if (l.beard !== "none" && l.beard !== "stubble") bits.push("a " + ({ tache: "mustache", goatee: "goatee", full: "beard", strap: "thin beard", long: "long beard", burns: "pair of sideburns" }[l.beard] || "beard"));
  if (l.horn && l.horn !== "none") bits.splice(1, 0, { nubs: "two small horns", tall: "two tall horns", back: "horns that are swept back", ram: "the horns of a ram", wide: "horns that stand wide apart", crown: "a crown of horns", one: "one horn", antlers: "antlers", broken: "two horns, one of them broken" }[l.horn] || "horns");
  return size + ", with " + (bits.length > 2 ? bits.slice(0, -1).join(", ") + ", and " + bits[bits.length - 1] : bits.join(" and ")) + ".";
}
