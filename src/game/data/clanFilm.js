/* The part of the opening film that belongs to a family somebody has made. It is chosen where the clan is made (modals/clan.jsx, ui/clanOpening.jsx), and everybody who begins a new life in this clan sees it. An heir does not, because there is no film then.
     film: { place, hour, does, look, animal, say }     a part of the clan (core/made.js)
     chosen(f)           what a player has chosen, and nothing else. A design keeps only this
     mendFilm(f, k)      all of it. What nobody has chosen follows from what the family can do, so that older designs have a fitting one as well
     homeOf(k, vid)      the scene at their home, as ui/filmScene.js reads it
     homeSays(k)         the two sentences under it           powerSays(k)   those under the picture of their power
   A new place: a line in PLACES. Something else that they do: a line in DOES. Another look of their power: a line in LOOKS, and a picture in ui/clanSigns.js.
   The people are gm, gf (old), pa, ma (your parents, if they are there), un (somebody of their age), te, tb (about fifteen), ki, kb (children), and those of the village (data/villageScenes.js) */
import { powerOf } from "./powers.js";

/* at: how ui/filmScene.js calls it. by: where it is something else, by village. in: 1 indoors */
export const PLACES = {
  yard: { n: "Their Yard", d: "Between the gate and the first house.", at: "close clan" },
  hall: { n: "A Large Room", d: "Mats on the floor, and space for everybody.", at: "hall", in: 1 },
  ground: { n: "A Training Ground", d: "Posts, targets and trampled grass.", at: "close train" },
  shrine: { n: "A Shrine", d: "A gate, and stones with names on them.", at: "land shrine" },
  wild: { n: "The Wild", d: "A forest, dunes, rocks or snow. It depends on the country.", at: "land wild" },
  water: { n: "By the Water", d: "A river, the sea or an oasis. It depends on the country.", at: "land river", by: { kiri: "land harbor", uzu: "land harbor", suna: "land dunes", yu: "land springs" } },
  height: { n: "High Up", d: "A path in the mountains.", at: "land pass" },
  fields: { n: "The Fields", d: "Far from the village, where nobody disturbs them.", at: "land fields" },
  forge: { n: "A Forge", d: "Fire, iron and smoke.", at: "land forge" },
  street: { n: "A Street", d: "In front of their door, where the neighbors can see it.", at: "land inn" },
};
export const HOURS = { day: "By day", evening: "In the evening", night: "At night", dawn: "At dawn", gray: "On a gray day", storm: "In a storm" };
/* say: the sentence under it. It is true at every hour, and in every place. flag: where their banners stand outdoors, and tall: how high. Left out: at both sides. Indoors their emblem hangs on the wall behind them */
export const DOES = {
  train: { n: "Training", say: "They train together from the time they can stand.", who: "te 398 494 1.1 spar; tb 560 496 1.1 spar2 <; gf 812 488 1.02 cross firm <; ki 168 502 1 fists wonder; kb 258 508 1 cheer shout; ma 912 490 0.98 hips gentle <", over: "hit 492 372 70", flag: [690], cam: "1.05 0.5 0.85 > 1.3 0.48 0.93" },
  table: { n: "Eating together", say: "They eat together every day, and there is always room for one more.", who: "gm 140 486 0.98 eat gentle +bowl; gf 258 484 1.02 sit smile +cup; ki 372 488 1.02 eat smile +bowl; te 628 488 1 sit gentle <; pa 742 484 1.04 eat smile < +bowl; ma 866 486 1 serve smile < +tray", front: "long 312 528 430,long 700 528 430", fx: "steam 500 440 60", cam: "1.05 0.5 0.8 > 1.24 0.46 0.9" },
  teach: { n: "Teaching the young ones", say: "The old ones teach the young ones what only this family knows.", who: "gf 800 490 1.04 tell talk <; ki 250 502 1 sit wonder; kb 345 508 1 sit wonder; tb 452 500 1 sit flat; te 150 498 1 sit gentle; ma 916 488 0.98 clasp gentle <", cam: "1.05 0.4 0.8 > 1.26 0.62 0.88" },
  dead: { n: "Remembering their dead", say: "Once a month they meet here and say the names of their dead.", who: "gm 380 502 1 kneel shut; gf 628 496 1.02 clasp shut <; pa 250 494 1.04 clasp shut; ma 748 494 1.02 clasp shut <; te 132 498 1 low down; ki 866 504 1 low down <", back: "memorial 504 468 268,mark 504 262 50", fx: "glow 504 380 210", flag: [], cam: "1.04 0.5 0.75 > 1.26 0.5 0.88" },
  feast: { n: "Celebrating", say: "Once a year they celebrate for three days, and the whole village hears it.", who: "pa 168 492 1.04 drum strain +sticks; gf 882 490 1.02 drum gentle < +sticks; ma 566 496 1.02 sing smile <; te 430 498 1.04 cheer smile; ki 328 508 1 cheer laugh; kb 680 508 1 cheer laugh <; gm 776 494 0.96 chest smile <", back: "drum 252 468 118,drum 798 468 118,lamps 500 128 430", flag: [330, 672], tall: 392, cam: "1.04 0.5 0.7 > 1.22 0.5 0.84" },
  guard: { n: "Standing guard", say: "They guard what others are afraid of losing, and one of them is always awake.", who: "pa 300 492 1.08 cross stern; un 702 492 1.06 back firm <; ma 500 486 1.04 hips stern; te 148 498 1.04 back firm; tb 856 498 1.04 back firm <", back: "toro 226 470 150,toro 776 470 150", fx: "glow 226 372 120,glow 776 372 120", flag: [400, 601], tall: 360, cam: "1.05 0.5 0.7 > 1.34 0.5 0.72" },
  care: { n: "Caring for the sick", say: "Whoever is hurt can knock at their door at any hour.", who: "jiro 540 496 1 sit worried; gm 418 496 1 lay gentle; ma 672 496 1 lay gentle <; te 210 498 1.02 bring flat v0.018 +bowl; ki 868 504 1 bring flat < v-0.018 +basket; gf 924 488 1 back gentle <", fx: "steam 560 470 40", cam: "1.05 0.5 0.8 > 1.3 0.52 0.9" },
  seals: { n: "Forming seals", say: "They form the same seals that the first of them formed.", who: "gf 500 498 1.06 seal shut; pa 296 494 1.04 seal shut; ma 704 494 1.02 seal shut <; te 158 502 1.02 seal shut; tb 846 502 1.02 seal shut <", fx: "seal 500 498 430", flag: [400, 602], tall: 360, cam: "1.04 0.5 0.75 > 1.26 0.5 0.86" },
  animals: { n: "Living with animals", say: "They live with animals, and every child grows up next to one.", who: "ma 318 492 1.02 reach gentle; ki 452 504 1 sit wonder; te 858 494 1.04 back gentle <; kb 120 508 1 sit smile; gf 955 488 1 sit gentle <", back: "friend 618 488 146,friend2 214 502 66", flag: [452], tall: 330, cam: "1.05 0.4 0.8 > 1.26 0.55 0.88" },
  craft: { n: "Building things", say: "They build things that others need, and people come from far away to buy them.", who: "pa 420 496 1.06 lift strain +wood; un 652 494 1.04 haul strain <; te 190 498 1.02 bring flat v0.016 +wood; gm 842 490 0.96 sit gentle <; ki 938 502 1 stand wonder <", back: "crates 110 476 96,bench2 752 476 130", fx: "dust 420 494 70", flag: [534], cam: "1.05 0.3 0.8 > 1.26 0.48 0.88" },
  music: { n: "Making music", say: "Everybody in this family learns an instrument before they learn to fight.", who: "gm 292 494 0.98 flute shut +flute; pa 806 492 1.04 drum gentle < +sticks; ma 618 490 1.02 sing gentle <; ki 410 506 1 sit smile; kb 508 508 1 sit smile; te 160 498 1.02 sit shut; gf 936 488 1 sit shut <", back: "drum 722 470 112", cam: "1.05 0.5 0.8 > 1.26 0.48 0.84" },
  still: { n: "Sitting still", say: "They sit still for an hour every day. Their children learn it first.", who: "gf 500 494 1.04 sit shut; pa 320 496 1.04 sit shut; ma 680 496 1.02 sit shut <; te 174 502 1.02 sit shut; ki 826 504 1 sit shut <", fx: "swirl 500 432 92", flag: [410, 591], tall: 330, cam: "1.05 0.5 0.8 > 1.34 0.5 0.9" },
  road: { n: "Traveling", say: "They are on the road for half of the year, and know people everywhere.", who: "pa 520 494 1.06 trudge firm v0.03 +pack; ma 392 496 1.02 walk gentle v0.03 +pack; te 266 500 1.02 walk flat v0.03 +pack; ki 154 506 1 walk smile v0.03; gf 30 492 1.02 walk gentle v0.03 +pack", flag: [], cam: "1.14 0.28 0.85 > 1.14 0.72 0.88" },
  oath: { n: "Taking an oath", say: "On their tenth birthday, children make the family a promise and have to keep it.", who: "kb 500 506 1.06 promise firm; gf 690 490 1.06 back stern <; gm 306 490 0.98 clasp gentle; pa 826 494 1.04 back gentle <; ma 180 494 1.02 clasp smile; te 926 498 1.02 chest firm <", flag: [500], tall: 400, big: 1, cam: "1.05 0.5 0.6 > 1.3 0.5 0.86" },
};
/* what it looks like when somebody of this family lets all of their power out */
export const LOOKS = {
  crest: ["Their Emblem", "It stands behind them, as high as a house."],
  fire: ["Flames", "They roll over the ground, in the color of the family."],
  bolts: ["Lightning", "It comes out of their hands, and out of the sky."],
  wave: ["A Wave", "It stands up like a wall, and then it falls."],
  shards: ["Crystal", "Points as tall as people grow out of the ground."],
  bands: ["Bands of Chakra", "They wind around everybody who is in the way."],
  hand: ["A Giant Hand", "It comes out of the ground and closes."],
  beast: ["A Great Animal", "It stands behind them, and its eyes glow."],
  eyes: ["Eyes in the Dark", "They open above everybody, and look down."],
  words: ["Written Signs", "They light up on the ground and in the air."],
  swarm: ["A Swarm", "Thousands of small things that move like one."],
  wind: ["Wind", "It cuts, and it can be heard before it arrives."],
  flowers: ["Vines and Flowers", "They grow within seconds, wherever somebody stands."],
  blades: ["A Hundred Blades", "They hang in the air behind them, and wait."],
};
/* for somebody who lives with animals, and for the great one. [name, the piece in ui/summons.js, the one in ui/animals.js] */
export const ANIMALS = { wolf: ["Wolf", "hound", "dog"], cat: ["Cat", "lion", "cat"], hawk: ["Hawk", "bird", "hawk"], snake: ["Snake", "serpent", null], boar: ["Boar", "boar", null], monkey: ["Monkey", "monkey", "monkey"], spider: ["Spider", "spider", null] };
export const SAY_MOST = 88;

const has = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k), num = (t) => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
const BY_POWER = { burn: "fire", warp: "wind", gravity: "hand", sever: "bands", copy: "crest", blade: "blades", harden: "crest", surge: "bolts", regrow: "flowers", grow: "hand", loose: "wave", beast: "beast", drain: "hand", feel: "crest", voice: "wind", swarm: "swarm", partner: "beast", second: "crest", plants: "flowers", seals: "words", thread: "bands", puppet: "hand", ink: "beast", brew: "flowers", arms: "blades", shapes: "beast", shield: "shards" };
const BY_NATURE = { Fire: "fire", Lightning: "bolts", Water: "wave", Wind: "wind", Earth: "shards" }, BY_CALL = { guard: "guard", hunt: "road", heal: "care", duel: "train", lead: "oath", secret: "seals", craft: "craft" }, BY_DOES = { train: ["ground", "dawn"], table: ["hall", "evening"], teach: ["hall", "day"], dead: ["shrine", "evening"], feast: ["yard", "evening"], guard: ["yard", "night"], care: ["hall", "evening"], seals: ["shrine", "night"], animals: ["wild", "day"], craft: ["forge", "day"], music: ["hall", "evening"], still: ["height", "dawn"], road: ["fields", "day"], oath: ["yard", "day"] };
const BEAST = { cat: "cat", snake: "snake", owl: "hawk" };
/* a sentence of the player. Nothing in it can be read as anything but words */
export const cleanSay = (t) => { const s = String(t || "").replace(/[<>&"“”{}\\\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, SAY_MOST); return s && !/[.!?]$/.test(s) ? (s.length < SAY_MOST ? s + "." : s.slice(0, SAY_MOST - 1) + ".") : s; };
export function mendFilm(f0, k) {
  const f = f0 && typeof f0 === "object" ? f0 : {}, seed = num((k.id || "") + k.name), b = k.kin && k.kin.beast && k.kin.beast.k, does = has(DOES, f.does) ? f.does : ["partner", "swarm"].includes(k.power) ? "animals" : BY_CALL[k.calling] || ["train", "table", "teach", "dead", "feast", "music", "still", "oath"][seed % 8], [place, hour] = BY_DOES[does], say = cleanSay(f.say);
  return { place: has(PLACES, f.place) ? f.place : place, hour: has(HOURS, f.hour) ? f.hour : hour, does, look: has(LOOKS, f.look) ? f.look : BY_POWER[k.power] || (k.kind === "release" ? BY_NATURE[(k.nats || [])[0]] || "shards" : k.kind === "dojutsu" || k.kind === "sensory" ? "eyes" : "crest"), animal: has(ANIMALS, f.animal) ? f.animal : BEAST[b] || Object.keys(ANIMALS)[seed % 3], ...(say ? { say } : {}) };
}
/* only what somebody has chosen, and only if it exists. This is what a design keeps (core/made.js) */
export function chosen(f0) { const f = f0 && typeof f0 === "object" ? f0 : {}, o = {}, say = cleanSay(f.say); [["place", PLACES], ["hour", HOURS], ["does", DOES], ["look", LOOKS], ["animal", ANIMALS]].forEach(([k, l]) => { if (has(l, f[k])) o[k] = f[k]; }); if (say) o.say = say; return Object.keys(o).length ? o : undefined; }
/* somebody who walks past needs room, so nobody travels through a room */
export const fits = (place, does) => !(does === "road" && PLACES[place].in);
/* k: the clan, with its film. wild: what the country of the village is known for */
export function homeOf(k, vid, wild) {
  const f = k.film, D = DOES[f.does], P = PLACES[fits(f.place, f.does) ? f.place : "street"], at = (P.by && P.by[vid]) || P.at, dark = f.hour !== "day" && f.hour !== "gray", storm = f.hour === "storm" && !P.in, lamps = (t) => (t && !dark ? t.split(",").filter((q) => !/^(toro|glow)/.test(q)).join(",") || undefined : t), more = (...l) => l.filter(Boolean).join(",") || undefined, flag = D.flag || [64, 936], own = P.in ? "hanging 500 " + (D.big ? 216 : 190) + " " + (D.big ? 210 : 150) : flag.map((x) => "banner " + x + " 476 " + (D.tall || 320)).join(",");
  return { at: at.replace("wild", wild || "forest") + " " + f.hour, back: more(own, lamps(D.back)), front: D.front, who: D.who, fx: more(lamps(D.fx), storm && "bolt 560 20 300"), over: more(D.over, storm && "rain 0"), cam: D.cam, deep: 1, ...(f.place === "wild" && wild === "dunes" ? { waterless: 1 } : {}), ...(P.in ? { dry: 1, ...(["night", "storm", "gray"].includes(f.hour) ? { lit: "evening" } : {}) } : {}) };
}
const FIRST = { 0: (n) => "The " + n + " are a new family, and you are one of its first children.", 2: (n) => "Your family belongs to the " + n + ". People in the village know the name.", 4: (n) => "Your family belongs to the " + n + ", and has for generations." };
export const homeSays = (k) => [(FIRST[k.old] || FIRST[2])(k.name), k.film.say || DOES[k.film.does].say];
export const powerSays = (k) => ["Their " + (k.kind === "art" ? "art" : "bloodline") + " is called " + k.blood + ".", "It " + powerOf({ kind: k.kind, power: k.power }).n + "."];
/* the family that somebody has made, if this life is one in it: what the life knows about it, as a design */
export const ownClan = (c) => { const k = (c || {}).myClan, g = (k || {}).kg; return k && g && k.film && c.clan === k.name ? { name: k.name, kin: k.kin, crest: k.crest, blood: g.name, kind: g.kind, power: g.power, color: g.color, eye: g.eye, nats: g.nats || [], old: k.heirs > 3 ? 4 : k.heirs > 1 ? 2 : 0, film: k.film } : null; };
