/* Who an enemy without a name of their own is. Their grade decides how good their techniques can be and whether they carry
   anything special; their family decides which. Until 19.1 every Jonin was the same Jonin: Wind Release and a shadow clone,
   whatever their name was.
     personFor(key, tpl, o)   the same enemy with a name, a family, a nature, techniques and perhaps a special power of their own
                              o: { name, clan, year, village, minor }
   The numbers stay where they were. What a special power is worth is taken off the rest of them, so a grade means the same with
   it as without. Everything here is data: add a row to SPECIAL or a family to HOUSE. */
import { poolOfClan, tenderOfClan } from "../core/beastBlood.js";
import { JUTSU, MOVES } from "../data/jutsu.js";
import { CLANS } from "../data/villages.js";
import { pick, randName } from "../core/helpers.js";
import { gradeIdx } from "../core/grades.js";
import { firstName } from "../core/text.js";

const PEOPLE = ["genin", "chunin", "hunter", "jonin", "guard", "missing", "akatsuki", "kage"];
const BASIC = ["Fire", "Wind", "Lightning", "Earth", "Water"]; export const LAND = { konoha: "Fire", suna: "Wind", kumo: "Lightning", iwa: "Earth", kiri: "Water" };
/* what a family fights with: nature, what their blood does in a fight, and the grade it needs before it shows. 3 is B */
const HOUSE = {
  Uchiha: { nature: "Fire", pool: "Sharingan", trait: "copy", at: 3 }, Hyuga: { pool: "Byakugan", trait: "points", at: 3 }, Nara: { trait: "shadow", at: 3 }, Yamanaka: { trait: "crows", at: 4 }, Aburame: { trait: "venom", at: 3 },
  Inuzuka: { trait: "pack", at: 3 }, Akimichi: { nature: "Earth", trait: "giant", at: 3 },
  Senju: { nature: "Water", trait: "regen", at: 4 }, Uzumaki: { nature: "Wind", trait: "regen", at: 4 }, Hatake: { nature: "Lightning", trait: "parry", at: 4 }, Sabaku: { nature: "Wind", trait: "sand", at: 4 }, Kazekari: { trait: "venom", at: 3 },
  Yuki: { nature: "Water", trait: "flash", at: 4 }, Hozuki: { nature: "Water", trait: "through", at: 5 }, Hoshigaki: { nature: "Water", trait: "regen", at: 4 }, Kaguya: { trait: "parry", at: 3 }, Terumi: { nature: "Water", trait: "venom", at: 4 }, Yotsuki: { nature: "Lightning", trait: "plated", at: 4 },
  Kurogane: { nature: "Lightning" }, Gansaku: { nature: "Earth", trait: "clay", at: 4 }, Akabane: { nature: "Fire" }, Kanagi: { nature: "Earth", trait: "plated", at: 4 }, Kazama: { nature: "Wind", trait: "flash", at: 4 }, Doroki: { nature: "Earth" }, Suisho: { nature: "Earth", trait: "plated", at: 4 }, Kamizuru: { nature: "Earth", trait: "venom", at: 3 },
};
/* the special powers: [the lowest grade that has it, the highest it is still news for, how common, what it does in a fight, levels it is worth, what is said, who can have it] */
export const SPECIAL = { /* there are only nine hosts in the world, and who they are is world/hosts.js. Anybody else can only have the chakra of a beast in them */
  curse1:   { from: 4, to: 5, w: 3, traits: ["unbroken"], worth: 3, say: "There is a Curse Mark on the side of their neck.", n: "Curse Mark" },
  gates4:   { from: 4, to: 5, w: 2, traits: ["gates"], worth: 3, say: "They can open the first four of the Eight Gates.", n: "Four Gates" },
  curse2:   { from: 5, to: 6, w: 4, traits: ["unbroken", "regen"], worth: 5, say: "Their Curse Mark has reached its second state.", n: "Curse Mark, second state" },
  sage:     { from: 5, to: 6, w: 3, traits: ["regen", "plated"], worth: 5, say: "They have learned Sage Mode.", n: "Sage Mode", move: ["Sage Art: Goemon", "nin"] },
  gates6:   { from: 5, to: 6, w: 2, traits: ["gates"], worth: 4, say: "They can open six of the Eight Gates.", n: "Six Gates" },
  host:     { from: 5, to: 7, w: 1, traits: ["beast"], worth: 5, say: "They have some of the chakra of a tailed beast in them, although none is sealed there.", n: "Beast Chakra" },
  tota:     { from: 6, to: 6, w: 1, traits: ["dust"], worth: 5, say: "They have Dust Release.", n: "Dust Release", nature: "Dust Release" },
  mangekyo: { from: 6, to: 7, w: 9, traits: ["copy", "crows"], worth: 6, say: "They have the Mangekyo Sharingan.", n: "Mangekyo Sharingan", clan: "Uchiha" },
  tenseigan:{ from: 7, to: 7, w: 5, traits: ["points", "absorb"], worth: 7, say: "They have the Tenseigan.", n: "Tenseigan", clan: "Hyuga" },
  rinnegan: { from: 7, to: 7, w: 4, traits: ["absorb", "natures"], worth: 7, say: "They have the Rinnegan.", n: "Rinnegan" },
  six:      { from: 7, to: 7, w: 3, traits: ["absorb", "regen"], worth: 7, say: "They have the chakra of the Six Paths.", n: "Six Paths" },
  rinne:    { from: 7, to: 7, w: 1, traits: ["denial", "absorb"], worth: 8, say: "They have the Rinne Sharingan.", n: "Rinne Sharingan", clan: "Uchiha" },
};
/* how many in a hundred of a grade carry one: none to C, few at B and A, most from S, and everybody at the top */
const CARRY = [0, 0, 0, 0, 12, 55, 95, 100];
const chance = (n) => Math.random() * 100 < n;
export const clanOfName = (name) => { const last = String(name || "").split(" ").pop(); return CLANS.some((x) => x.n === last) ? last : null; };
/* what a technique is for, and whether an enemy could use it at all */
const HITS = ["nin", "tai", "gen", "ken", "wep"]; const hits = (n) => MOVES[n] && HITS.includes(MOVES[n].kind) && (MOVES[n].pow || 0) > 0;
const tierFor = (g) => Math.max(1, Math.min(5, g)); /* E and F: 1. D: 1, C: 2, B: 3, A: 4, S and over: 5 */
const from = (pool, top, low) => (JUTSU[pool] || []).filter(([n, t]) => MOVES[n] && t <= top && t >= (low || 1)).map((x) => x[0]);
/* what they do when they are not hitting you. Shadow Clones are a forbidden technique: one in twenty or so, and only from B */
const SUPPORT = { Earth: [["Earth Style: Mud Wall", "guard"], ["Earth Style: Earth Dome", "guard"]], Water: [["Water Style: Hiding in Mist", "buff"], ["Water Wall", "guard"]], Wind: [["Wind Scythe Stance", "buff"], ["Air Cushion", "guard"]], Fire: [["Ash Cloud", "buff"], ["Heat Haze", "buff"]], Lightning: [["Lightning Coat", "buff"], ["Static Field", "guard"]] };
const ANYONE = [["Body Flicker", "evade"], ["Substitution Jutsu", "evade"], ["Smoke Bomb", "evade"], ["Soldier Pill", "buff"], ["Kunai Guard", "guard"], ["Killing Intent", "buff"], ["Chakra Focus", "buff"]];
const BODY = [["Leaf Whirlwind", 1], ["Kunai Flurry", 1], ["Dancing Leaf Shadow", 2], ["Chakra Blade", 2], ["Iaido Draw", 2], ["Crescent Moon Dance", 3], ["Silent Killing", 4], ["Shoulder Throw", 1]];

export function specialFor(g, clan, any) {
  const H = HOUSE[clan]; if (clan === "Uchiha" && g >= 6) return Math.random() < (g >= 7 ? 0.3 : 0) ? "rinne" : g >= 7 && Math.random() < 0.3 ? "rinnegan" : "mangekyo"; if (!chance(CARRY[g] - (H && H.trait && g < 6 ? 25 : 0))) return null;
  const l = Object.entries(SPECIAL).filter(([, s]) => g >= s.from && g <= s.to && (!s.clan || s.clan === clan || any)); let r = Math.random() * l.reduce((a, [, s]) => a + s.w, 0); for (const [id, s] of l) { r -= s.w; if (r <= 0) return id; } return l.length ? l[0][0] : null;
}
export function personFor(key, tpl, o = {}) {
  if (!PEOPLE.includes(key) || !tpl || tpl.named) return { tpl, name: o.name || null, special: null };
  const g = gradeIdx(tpl.lvl); let clan = o.clan || clanOfName(o.name), name = o.name;
  /* about one in four from B upwards comes from a family you would know */
  let sp = o.minor ? null : specialFor(g, clan, !name && !o.plain && (!["guard", "kage"].includes(key) || o.village === "konoha")); if (!name && sp && SPECIAL[sp].clan) { clan = SPECIAL[sp].clan; name = firstName(randName(Math.random() < 0.5 ? "m" : "f")) + " " + clan; }
  if (!name) { const near = CLANS.filter((x) => HOUSE[x.n] && (!o.village || o.village === "any" || x.v === o.village)), born = g >= 3 && !o.plain && near.length && chance(26) ? pick(near).n : null; if (born) clan = born; name = randName(Math.random() < 0.5 ? "m" : "f"); if (born) name = firstName(name) + " " + born; }
  const H = HOUSE[clan] || {}, S = sp ? SPECIAL[sp] : null, top = tierFor(g);
  const nature = H.nature || (chance(45) && LAND[o.village]) || pick(BASIC), kg = (CLANS.find((x) => x.n === clan) || {}).kg, house = [...new Set([].concat(from(H.pool || "", top), from(clan || "", top), kg && kg !== H.pool ? from(kg, top) : [], from(poolOfClan(clan) || "", top)))].filter(hits);
  const el = from(nature, top, Math.max(1, top - 2)).filter(hits), big = (g >= 4 && house.length && chance(65) ? pick(house) : null) || (S && S.nature && pick(from(S.nature, 5).filter(hits).concat("Dust Style: Primitive World"))) || (el.length ? el[el.length - 1 - (el.length > 1 && chance(35) ? 1 : 0)] : null);
  const rest = el.filter((n) => n !== big), hand = BODY.filter(([, t]) => t <= top && t >= Math.min(3, top - 2)), two = house.filter((n) => n !== big); const second = two.length && chance(60) ? pick(two) : chance(55) || !rest.length ? pick(hand)[0] : pick(rest);
  const third = g >= 3 && chance(6) ? ["Shadow Clone Jutsu", "buff"] : pick((SUPPORT[nature] || []).concat(SUPPORT[nature] || [], ANYONE));
  /* the same weights as before, in the same order: the strong one, the other one, and what they do in between */
  const was = tpl.moves.filter((m) => m[1] > 0).sort((a, b) => b[1] - a[1]), kind = (n, d) => { const m = MOVES[n]; return m ? (["ken", "wep"].includes(m.kind) ? "tai" : m.kind) : d; };
  const moves = big ? [[big, was[0][1], kind(big, was[0][2])], [second, (was[1] || was[0])[1], kind(second, "tai")], [third[0], 0, third[1]]] : tpl.moves;
  if (S && S.move && g >= 6) moves.push([S.move[0], 1.1, S.move[1]]);
  const traits = o.minor ? [] : [...new Set([].concat(H.trait && g >= H.at ? H.trait : [], S ? S.traits : []))].slice(0, 2), worth = (S ? S.worth : 0) + (H.trait && g >= H.at && !o.minor ? 2 : 0);
  const desc = [S ? S.say : null, H.trait && g >= H.at && clan ? "Of the " + clan + "." : null].filter(Boolean).join(" ") || tpl.desc;
  const thin = tenderOfClan(clan); return { tpl: { ...tpl, ...(thin ? { tender: thin } : {}), lvl: tpl.lvl - worth, rated: Math.round(tpl.lvl), nature: S && S.nature ? S.nature : nature, moves, desc }, name, traits, special: sp, clan: clan || null };
}
