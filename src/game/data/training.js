/* Regimens, duties of the rank, the shop */
import { MOVES } from "./jutsu.js"; /* load order: keep this line first */
import { atWall, paceOf, tooYoung } from "../core/growth.js";
import { ITEM_STOCK } from "./items.js";


/* ============================ TRAINING ============================ */
/* Every skill has one training at every rank, and all trainings of one rank give the same number of points, so that no skill is easier to train than another one:
     from the Academy on 5 and 3, from Genin on 6 and 4, from Chunin on 7 and 5. Each skill is the main one three times and the second one three times.
     What a small child does all day gives 5 and 4. The three trainings of a specialty give 6 and 4, then 7, 4 and 2, then 8, 5 and 3.
   game: the small game that belongs to it (train/list.js). With several of them it is another one every time.
   How much of it somebody gets depends on how the game went (GAME_PAYS). Without the games it is the usual amount, and Destiny moves it by up to a tenth */
const core = (min, id, n, d, main, sec, game, more) => { const [a, b] = min >= 3 ? [7, 5] : min >= 2 ? [6, 4] : [5, 3]; return { id, n, d, s: { [main]: a, [sec]: b }, min, game: [].concat(game), ...(more || {}) }; };
const SHARE = { nin: ["nin", "cha", "con"], tai: ["tai", "spd", "str"], gen: ["gen", "int", "con"], med: ["con", "int", "cha"], sen: ["int", "cha", "gen"], sum: ["cha", "nin", "str"], fuin: ["int", "con", "nin"], ken: ["spd", "tai", "str"], pup: ["con", "nin", "int"], wep: ["str", "spd", "tai"] };
const own = (spec, step, id, n, d, game, more) => ({ id, n, d, s: Object.fromEntries([[6, 4], [7, 4, 2], [8, 5, 3]][step - 1].map((v, i) => [SHARE[spec][i], v])), min: step, spec, game: [].concat(game), ...(more || {}) });
const child = (id, n, d, a, b, game) => ({ id, n, d, s: { [a]: 5, [b]: 4 }, min: 0, kid: true, game: [].concat(game) });
export const REGIMENS = [
  /* what a child of four or five does all day. core/helpers and the training window show these and nothing else until six */
  child("chase", "Chasing", "You run after the other children of your street until you have caught one of them.", "spd", "tai", "cat"),
  child("climbing", "Climbing Things", "You climb up walls, trees and the kitchen cupboard.", "str", "con", "cliff"),
  child("leaf", "The Leaf Trick", "You make a leaf stick to your forehead with chakra, for as long as you can.", "cha", "con", "leaf"),
  child("pretend", "Pretending", "You play that you are the Kage and have to fight a dragon.", "nin", "gen", "dragon"),
  child("stories", "Stories at Bedtime", "You are told a story, and you always ask for one more.", "int", "gen", "story"),
  /* for everybody, without a penalty for the wrong specialty */
  core(0, "forge", "Forge Work", "You work for a smith, and your arms and your back become strong.", "str", "spd", "anvil"),
  core(0, "basics", "Basic Forms", "Stance, step and strike, slowly and then fast. Everybody learns them.", "tai", "str", "kata"),
  core(0, "weights", "Weighted Laps", "You run over the roofs with weights on your legs, until the day when they come off.", "spd", "tai", "roofs"),
  core(0, "handseals", "Hand Seal Drills", "The twelve seals in every order, until you no longer have to think about them.", "nin", "con", "seals"),
  core(0, "seethrough", "Breaking Genjutsu", "Somebody puts you under a genjutsu, and you find the way out.", "gen", "int", "wrong"),
  core(0, "medit", "Meditation", "You sit by the water and breathe until your chakra is calm.", "cha", "nin", "breath"),
  core(0, "tree", "Tree Climbing", "You run up a tree with chakra in the soles of your feet, and without your hands.", "con", "cha", "tree"),
  core(0, "study", "Archive Study", "You read how old battles were won, and find the move that decided them.", "int", "gen", ["shogi", "archive"]),
  core(2, "boulder", "Boulder Hauling", "You push a boulder up the ridge that is larger than you.", "str", "tai", "boulder"),
  core(2, "spar", "Squad Sparring", "You fight against one of your squad after the other, and then against your teacher.", "tai", "spd", "spar"),
  core(2, "range", "Shuriken Range", "Moving targets, and then the same targets with a blindfold.", "spd", "int", "range"),
  core(2, "release", "Release Practice", "You shape your chakra into a release that is exactly as large as you want it.", "nin", "cha", "flame"),
  core(2, "hold", "Genjutsu Casting", "You hide among your own illusions, while somebody tries to hit you.", "gen", "con", "casting"),
  core(2, "fall", "Waterfall Training", "You stand under a waterfall and shield yourself with your chakra.", "cha", "str", "fall"),
  core(2, "water", "Water Walking", "You walk on water. You have to adjust your chakra all the time, or you sink.", "con", "nin", "water"),
  core(2, "ambush", "Ambush Tactics", "You learn where everybody has to stand, and then you give the sign.", "int", "gen", "stood"),
  core(3, "climb", "Cliff Ascent", "No rope, no chakra and wet rock.", "str", "int", "cliff"),
  core(3, "three", "Encirclement Drills", "Three people attack you from three sides.", "tai", "spd", "three"),
  core(3, "flicker", "Body Flicker Practice", "You learn to be somewhere else before anybody has seen you move.", "spd", "cha", "flicker"),
  core(3, "combo", "Combination Ninjutsu", "You and somebody else release at the same moment, and it becomes one technique.", "nin", "con", "combo"),
  core(3, "fightill", "Genjutsu Dueling", "You fight against your own reflection, and it does not only do what you do.", "gen", "tai", "mirror"),
  core(3, "paths", "Chakra Flow Training", "You send your chakra through your whole body at once.", "cha", "str", "paths"),
  core(3, "upside", "Inverted Combat", "You both hang by your feet, and fight.", "con", "nin", "upside"),
  core(3, "code", "Codebreaking", "You read a message that was not meant for you, before it burns.", "int", "gen", "cipher"),
  { id: "nature", n: "Nature Transformation", d: "Learn a chakra release that you were not born with. It can take years.", s: { nin: 4, cha: 3 }, min: 2, nature: true },
  /* for a specialty: much better on your own path, and worth half outside it */
  own("nin", 1, "mold", "Chakra Molding", "You burst a water balloon with your chakra, then a rubber ball. Then you do it without a ball.", "balloon"),
  own("nin", 2, "elements", "Element Drills", "You answer every release with the one that beats it.", "nature"),
  own("nin", 3, "clones", "Shadow Clone Training", "Your clones train all day, and in the evening you know everything that they have learned.", "layers"),
  own("tai", 1, "kata", "Kata Drills", "The same strike, ten thousand times.", "kata"),
  own("tai", 2, "laps", "Handstand Laps", "You go around the village on your hands. If you fall, you do a thousand push-ups.", "hands"),
  own("tai", 3, "weightfight", "Weighted Sparring", "A fight with weights on your arms and legs, and then the same fight without them.", "spar"),
  own("gen", 1, "illusion", "Illusion Drills", "You break out of an illusion, and then cast it back.", "wrong"),
  own("gen", 2, "layers", "Layered Illusions", "One illusion inside another, so that whoever breaks the first one thinks that it is over.", "layers"),
  own("gen", 3, "mirror", "Mirror Duel", "You fight against your own genjutsu, until you no longer know which side you are standing on.", "mirror"),
  own("med", 1, "surgery", "Surgery Drills", "You cut with a blade of chakra, and may not make a mistake.", "steady"),
  own("med", 2, "ward", "Hospital Rounds", "Real patients, and a teacher who only looks at the result.", "ward"),
  own("med", 3, "revive", "Revival Training", "You bring a fish back to life, and then a larger one.", "pulse"),
  own("sen", 1, "blind", "Blind Sensing", "You find somebody with a blindfold on, only by their chakra.", "sense"),
  own("sen", 2, "crowd", "Crowd Sensing", "You find one person in a full street with your eyes closed.", "crowd"),
  own("sen", 3, "reach", "Long-Range Sweep", "You feel for everybody in a whole valley, until your head aches.", "sense"),
  own("sum", 1, "commune", "Summoning Bond", "The animal of your contract tries to throw you off. You stay on its back until the sun is down.", "ride"),
  own("sum", 2, "together", "Fighting Side by Side", "You and your animal learn to arrive at the same moment.", "pair"),
  own("sum", 3, "reverse", "Reverse Summoning", "Your summoning animals pull you into their world and test you there.", "trust"),
  own("fuin", 1, "calli", "Seal Calligraphy", "Every stroke has its place. If one is wrong, the seal breaks.", "brush"),
  own("fuin", 2, "tags", "Explosive Tag Drills", "You write a seal that works while somebody throws things at you.", "tags"),
  own("fuin", 3, "array", "Barrier Practice", "You draw a whole barrier with a single line.", "oneline"),
  own("ken", 1, "iaido", "Iaido Drills", "Draw, cut and sheathe, in less than a second.", "iai"),
  own("ken", 2, "cutting", "Cutting Practice", "Straw, then bamboo, and then falling leaves.", "cuts"),
  own("ken", 3, "duel", "Live Blade Duels", "You fight with sharp blades. You learn quickly, and you can be wounded.", "blades", { risky: true }),
  own("pup", 1, "rig", "Chakra Thread Practice", "One thread of chakra for every arm and leg of a puppet.", "strings"),
  own("pup", 2, "two", "Dual Puppetry", "You move two puppets at the same time.", "twin"),
  own("pup", 3, "ten", "Ten-Puppet Control", "One puppet on every finger, and all of them move differently.", "fingers"),
  own("wep", 1, "scrolls", "Weapon Scroll Drills", "You pull your weapons out of two scrolls and hit everything that you have marked.", "steel"),
  own("wep", 2, "draw", "Weapon Switching", "From one weapon to the next one without a pause.", "switching"),
  own("wep", 3, "rain", "Steel Rain", "A hundred blades at once, and every one of them has to hit.", "steel"),
];
/* what a training gives when its game has been played: by how many of the three rounds have worked */
export const GAME_PAYS = [0.6, 0.9, 1.2, 1.5], USUAL = 0.1;
/* how much of a training somebody gets. n: how many rounds worked, or nothing if there was no game. luck: -1 to 1 (core/luck.js) */
export const shareOf = (n, luck) => (n === undefined || n === null ? 1 + USUAL * (luck || 0) : GAME_PAYS[Math.max(0, Math.min(3, n))]);
/* which of its games it is this time. times: how often it has been trained */
export const gameOf = (reg, times) => { const l = (reg || {}).game || []; return l.length ? l[(times || 0) % l.length] : null; };
/* the skill that a training is about, and the order in which they stand on the page */
export const SKILL_ORDER = ["str", "tai", "spd", "nin", "gen", "cha", "con", "int"], mainOf = (r) => Object.keys(r.s).reduce((a, k) => (r.s[k] > r.s[a] ? k : a), Object.keys(r.s)[0]), bySkill = (l) => SKILL_ORDER.map((k) => [k, l.filter((r) => !r.nature && mainOf(r) === k)]).filter(([, q]) => q.length).concat([["nature", l.filter((r) => r.nature)]].filter(([, q]) => q.length));
/* the ones open to this person this year */
export const small = (c) => (c.age || 0) < 6 && (c.rank || 0) < 1;
export const regimensFor = (c) => REGIMENS.filter((r) => (small(c) ? r.kid : !r.kid) && c.rank >= r.min);

export function trainMult(c, reg) {
  let m = 1;
  if (c.perks.includes("weights")) m += 0.2;
  if (c.perks.includes("gravity")) m += 0.15;
  if (c.perks.includes("clonestudy")) m += 0.15;
  if (c.perks.includes("diet")) m += 0.1;
  if (reg.spec) m *= reg.spec === c.specialty ? 1.4 : 0.5;
  return m;
}

/* the same thing four times in one year is not four times as good */
/* and a grown body has had enough after two trainings in a year. Techniques can still be practiced then (core/practice.js), and that is what the rest of the time is for */
export const worked = (c) => (c.rank >= 2 ? Object.values((c.yr && c.yr.reg) || {}).reduce((a, n) => a + n, 0) : 0), WORN = 0.25;
export const tired = (c, reg) => [1, 0.7, 0.4, 0.25][Math.min(3, ((c.yr && c.yr.reg) || {})[reg.id] || 0)] * (worked(c) >= 2 ? WORN : 1);
/* what a gain comes to for this person, in arrows. A wall says so */
export function gainWord(c, k, g) { const n = { nin: "Ninjutsu", tai: "Taijutsu", gen: "Genjutsu", cha: "Chakra", con: "Control", spd: "Speed", str: "Strength", int: "Intellect" }[k]; if (tooYoung(c, k)) return n + " as good as it can be at " + c.age; if (atWall(c, k)) return n + " at a wall"; const r = g * paceOf(c, k); return n + " " + (r >= 4.5 ? "↑↑↑" : r >= 2 ? "↑↑" : "↑"); }
/* a technique asks for a certain grade in what it uses: C for tier 3, B for 4, A for 5, S for 6 */
const LEANS = { nin: "nin", tai: "tai", gen: "gen", ken: "tai", wep: "spd", heal: "con", buff: "con" };
export const wants = (n) => { const m = MOVES[n]; if (!m) return null; const need = [0, 0, 0, 30, 45, 60, 75][m.tier || 2] || 0; return need ? [LEANS[m.kind] || "nin", need] : null; };
export const ready = (c, n) => { const w = wants(n); return !w || (c.stats[w[0]] || 0) >= w[1]; };

export function trainGain(c, reg, k, part) {
  const iron = c.perks.includes("iron") && (k === "str" || k === "tai") ? 1.35 : 1;
  return Math.max(worked(c) >= 2 ? 0 : 1, Math.round(reg.s[k] * trainMult(c, reg) * iron * tired(c, reg) * (part === undefined ? 1 : part) * (1 - c.stats[k] / 150)));
}


/* ============================ DUTIES ============================ */
/* The rank you hold is supposed to mean something between missions. A chunin is
   trusted with other people's lives and a jonin is trusted with the village's;
   both used to have nothing to do but train and take the same mission list as a
   twelve-year-old. These are the jobs that come with the rank — repeatable, each
   worth an action, each with its own way of going well or badly. */
export const DUTIES = [
  { id: "border", n: "Take the Border Watch", min: 3, max: 5, s: { con: 2, spd: 1 },
    pay: [6000, 18000], stand: 3,
    d: "You guard the border for two weeks. It is long and cold, and sometimes dangerous.",
    out: [
      { t: "Nothing happened for two weeks except for bad weather. You know now who crosses the border, and where.", k: "n" },
      { t: "You sent back two smugglers, and a man who did not want to say where he came from. The Kage's office knows what he looks like.", k: "g" },
      { t: "Somebody was moving on the other side of the border for three nights. You doubled the guard, and it stopped.", k: "n" },
      { t: "You caught a messenger with a forged seal on his scroll. He is being questioned now.", k: "g", intel: true },
    ] },
  { vill: true, id: "desk", n: "The Mission Desk", min: 3, max: 6, s: { int: 3 },
    pay: [4000, 11000], stand: 2,
    d: "You decide how difficult each request is, and which squad gets it.",
    out: [
      { t: "You did paperwork for a week, and know now which squads get the good missions, and why.", k: "n" },
      { t: "You noticed that a request was much more dangerous than the client had said, and gave it to a stronger squad. All of them came home.", k: "g" },
      { t: "You found out that one client was behind four different requests, and that all of them were about the same house. The Kage's office is looking into it.", k: "g", intel: true },
      { t: "You insisted that a B-rank mission was really an A-rank, and you were right. People at the mission desk listen to you now.", k: "g" },
    ] },
  { id: "escort", n: "Accompany a Genin Squad", min: 3, max: 5, s: { int: 1, gen: 1 },
    pay: [7000, 16000], stand: 4,
    d: "Three Genin go on an easy D-rank mission. You come along in case something goes wrong.",
    out: [
      { t: "Everything went as it should, and the Genin never noticed that you were there.", k: "n" },
      { t: "One of the Genin was too afraid to move. You stood in front of the child and ended the fight, and all three of them admire you now.", k: "g" },
      { t: "The Genin did it alone, and you did not have to help.", k: "g" },
      { t: "It was a trap, and much more dangerous than a D-rank. You brought all three Genin home unhurt, but you were wounded, and the mission had failed.", k: "b", hurt: true },
    ] },
  { vill: true, id: "proctor", n: "Proctor the Chunin Exams", min: 3, max: 6, s: { int: 2, gen: 2 },
    pay: [5000, 12000], stand: 5,
    d: "You explain the rules in the arena, and stop a fight before somebody is killed.",
    out: [
      { t: "You ended two fights early. Both of the losers are angry with you, and both of them are alive.", k: "g" },
      { t: "Nobody was killed, and three of the candidates were very good.", k: "n" },
      { t: "You noticed somebody who had lost and stayed calm, and wrote it into the report.", k: "g", scout: true },
      { t: "One of the candidates came back from the forest alone, and did not want to say what had happened to the other two. You were responsible for all three, and had to explain it to the Kage's office.", k: "b" },
    ] },
  { id: "council", n: "Sit on the Jonin Council", min: 4, max: 6, s: { int: 3, cha: 2 },
    pay: [12000, 30000], stand: 6,
    d: "You have a voice in the council for a season, and people will remember how you used it.",
    out: [
      { t: "The council argued for four hours about the border, and then decided what you had suggested.", k: "g" },
      { t: "You said nothing, and learned who really decides things in the village.", k: "n" },
      { t: "For the first time you were asked first what you think.", k: "g" },
      { t: "The council voted against you, and one of its members is your opponent now.", k: "b" },
    ] },
  { id: "command", n: "Command a Platoon", min: 4, max: 6, s: { tai: 2, int: 2, cha: 1 },
    pay: [18000, 44000], stand: 7,
    d: "You lead forty shinobi, and you are responsible for all of them.",
    out: [
      { t: "You brought all forty home.", k: "g" },
      { t: "You reached your goal. Two of your people were wounded, and nobody was killed. The commanders think highly of you now.", k: "g", war: true },
      { t: "It went wrong, but you got all of them out. They would like to serve under you again.", k: "n", war: true },
      { t: "You gave the right order, but one of your people was killed. You wrote the letter to the family yourself, and they blame you for it.", k: "b" },
    ] },
  { vill: true, id: "teach", n: "Teach at the Academy", min: 4, max: 6, s: { int: 3, cha: 2 },
    pay: [6000, 14000], stand: 4,
    d: "You teach thirty children, with wooden kunai.",
    out: [
      { t: "All thirty of them can make a seal properly now, and two of them are very talented.", k: "g", scout: true },
      { t: "You taught them when it is better to run away. Not all of them listened.", k: "n" },
      { t: "A child asked you something that you did not know. You looked it up, and told the class the next day.", k: "g" },
      { t: "A parent complained that you are too hard on the children. You listened, and changed nothing.", k: "n" },
    ] },
  { vill: true, id: "tandi", n: "The Interrogation Wing", min: 4, max: 6, s: { int: 4, gen: 2 },
    pay: [10000, 26000], stand: 2, dark: true,
    d: "You question prisoners in the rooms under the Kage's office. The village does not talk about this work.",
    out: [
      { t: "He told you everything on the third day. You were proud of it, and that worries you.", k: "n", intel: true },
      { t: "She told you about a road, two names and a date. All of it was true, and an attack was prevented because of it.", k: "g", intel: true },
      { t: "The prisoner said nothing for four days, and then he died. The medics say that he had been poisoned before he was brought in, and that you should have noticed it.", k: "b" },
      { t: "You got him to talk without touching him. The others admire you for it, and you do not like that.", k: "n", intel: true },
    ] },
];


/* ============================ SHOP ============================ */
export const SHOP = [
  { id: "kunai", n: "Kunai & Wire Set", d: "+5 attack in every battle.", cost: 12000, kind: "gear", slot: "weapon", v: { atk: 5 } },
  { id: "saber", n: "Chakra Saber", d: "+12 attack. Channels your nature down the blade.", cost: 75000, kind: "gear", slot: "weapon", v: { atk: 12 } },
  { id: "fan", n: "Great War Fan", d: "+18 attack. It is heavy, and everybody sees it coming, but it hits very hard.", cost: 170000, kind: "gear", slot: "weapon", v: { atk: 18 } },
  { id: "vest", n: "Flak Jacket", d: "+7 defense, +20 max HP.", cost: 40000, kind: "gear", slot: "armor", v: { def: 7, hp: 20 } },
  { id: "mesh", n: "Chain Mesh Armor", d: "+14 defense, +45 max HP.", cost: 140000, kind: "gear", slot: "armor", v: { def: 14, hp: 45 } },
  { id: "weights", n: "Training Weights", d: "Permanent: all training gains +20%.", cost: 55000, kind: "perk", perk: "weights" },
  { id: "manual", n: "Combat Manual Set", d: "Permanent: +15% damage with every jutsu.", cost: 110000, kind: "perk", perk: "manual" },
  { id: "gravity", n: "Gravity Seal", d: "Permanent: all training gains +15%. Stacks with the weights.", cost: 130000, kind: "perk", perk: "gravity" },
  { id: "clonestudy", n: "Clone Study Method", d: "Permanent: +15% training. Needs Shadow Clone Jutsu. A hundred of you read a hundred scrolls.", cost: 210000, kind: "perk", perk: "clonestudy", need: "Shadow Clone Jutsu" },
  { id: "iron", n: "Iron Body Regimen", d: "Permanent: Strength and Taijutsu gains are a third higher in every regimen.", cost: 160000, kind: "perk", perk: "iron" },
  { id: "diet", n: "Akimichi Diet Plan", d: "Permanent: +10% training and +2 health recovered every year.", cost: 120000, kind: "perk", perk: "diet" },
  { id: "retreat", n: "Mountain Retreat", d: "A year alone above the snowline. Big gains in your two strongest stats.", cost: 85000, kind: "svc" },
  ...ITEM_STOCK,
  { id: "scroll", n: "Jutsu Scrolls", d: "Pick the technique you want, sorted by type and starting with your own releases. Learned instantly, no failure roll.", cost: 20000, kind: "svc" },
  { id: "tutor", n: "Private Tutor", d: "A retired Jonin drills you for a year. Big gains across four stats.", cost: 65000, kind: "svc" },
  { id: "medic", n: "Hospital Stay", d: "Restores your health to full.", cost: 18000, kind: "svc" },
  { id: "contract", n: "Summoning Contract", d: "Buy a contract from a broker.", cost: 100000, kind: "svc" },
  { id: "bribe", n: "Bribe the Council", d: "+18 village standing.", cost: 45000, kind: "svc" },
  { id: "guard", n: "Hire a Bodyguard", d: "A hired sword fights beside you for 3 battles.", cost: 80000, kind: "svc" },
];
