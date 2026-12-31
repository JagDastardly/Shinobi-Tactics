/* Regimens, duties of the rank, the shop */
import { MOVES } from "./jutsu.js"; /* load order: keep this line first */
import { atWall, paceOf, tooYoung } from "../core/growth.js";
import { ITEM_STOCK } from "./items.js";


/* ============================ TRAINING ============================ */
export const REGIMENS = [
  /* core — everyone benefits, no specialty penalty */
  /* what a child of four or five does all day. core/helpers and the training window show these and nothing else until six */
  { id: "chase", n: "Chasing", d: "You run after the neighbor's dog with the other children of your street.", s: { spd: 6, str: 3 }, min: 0, kid: true },
  { id: "climbing", n: "Climbing Things", d: "You climb up walls, trees and the kitchen cupboard.", s: { str: 5, tai: 5 }, min: 0, kid: true },
  { id: "leaf", n: "The Leaf Trick", d: "You make a leaf stick to your forehead with chakra, for as long as you can.", s: { con: 6, cha: 4 }, min: 0, kid: true },
  { id: "pretend", n: "Pretending", d: "You play that you are the Kage and have to fight a dragon.", s: { gen: 6, nin: 3 }, min: 0, kid: true },
  { id: "stories", n: "Stories at Bedtime", d: "Your parents read you stories, and you always ask for one more.", s: { int: 7, gen: 2 }, min: 0, kid: true },
  { id: "medit", n: "Meditation", d: "Sit until the chakra settles.", s: { cha: 4, con: 3 }, min: 0 },
  { id: "study", n: "Archive Study", d: "Tactics, anatomy, seal theory.", s: { int: 5, gen: 2 }, min: 0 },
  { id: "weights", n: "Weighted Laps", d: "Ankle weights, five hundred laps.", s: { spd: 5, str: 5 }, min: 0 },
  { id: "forge", n: "Forge and Anvil Work", d: "You work for a smith for a season, and your back becomes strong.", s: { str: 7, con: 2 }, min: 0 },
  { id: "boulder", n: "Boulder Hauling", d: "Carry it up the ridge. Carry it back down. Again.", s: { str: 6, cha: 3, con: 2 }, min: 1 },
  { id: "climb", n: "Cliff Ascent", d: "No ropes, no chakra, wet rock.", s: { str: 4, spd: 4, cha: 2 }, min: 1 },
  { id: "range", n: "Shuriken Range", d: "Moving targets. Then blindfolded.", s: { spd: 4, con: 3 }, min: 0 },
  { id: "handseals", n: "Hand Seal Drills", d: "The twelve seals in every order, until you no longer think about it.", s: { nin: 5, con: 3 }, min: 1 },
  { id: "release", n: "Release Practice", d: "Shape your chakra into fire, water or whatever it is, small first and then large.", s: { nin: 6, cha: 4 }, min: 2 },
  { id: "seethrough", n: "Seeing Through Illusions", d: "Somebody puts you under a weak genjutsu, and you find the way out.", s: { gen: 5, int: 3 }, min: 1 },
  { id: "nature", n: "Nature Transformation", d: "Learn a chakra release that you were not born with. It can take years.", s: { nin: 4, cha: 3 }, min: 2, nature: true },
  { id: "tree", n: "Tree Climbing", d: "Chakra to the soles. No hands.", s: { con: 5, cha: 2 }, min: 0 },
  { id: "water", n: "Water Walking", d: "You have to adjust your chakra all the time, or you sink.", s: { con: 4, cha: 3, int: 2 }, min: 2 },
  { id: "fall", n: "Waterfall Endurance", d: "You stand under a cold waterfall until you stop shaking.", s: { str: 5, cha: 5 }, min: 2 },
  { id: "spar", n: "Spar with Your Squad", d: "You fight against your own squad, and get a little better at everything.", s: { tai: 3, spd: 3, nin: 3, gen: 2 }, min: 2, team: true },
  /* specialty — huge on your own path, near worthless off it */
  { id: "mold", n: "Chakra Molding", d: "Push nature chakra through a leaf until it cuts.", s: { nin: 5, cha: 3 }, min: 1, spec: "nin" },
  { id: "clones", n: "Shadow Clone Mass Training", d: "Your clones train all day, and in the evening you know everything that they have learned.", s: { nin: 8, cha: 5, con: 3 }, min: 3, spec: "nin" },
  { id: "elements", n: "Element Drills", d: "You aim your chakra release at one target after another, also against the wind.", s: { nin: 7, cha: 4, con: 2 }, min: 2, spec: "nin" },
  { id: "basics", n: "Basic Forms", d: "Stance, step and strike, slowly and then fast. Everybody learns them.", s: { tai: 5, str: 2 }, min: 0 },
  { id: "kata", n: "Kata Drills", d: "The same strike, ten thousand times.", s: { tai: 5, spd: 2 }, min: 0, spec: "tai" },
  { id: "laps", n: "Laps on Your Hands", d: "You run around the village on your hands. If you fall, you do a thousand push-ups.", s: { tai: 7, spd: 4, str: 2 }, min: 2, spec: "tai" },
  { id: "weightfight", n: "Fighting with Weights", d: "A fight with weights on your arms and legs, and then the same fight without them.", s: { tai: 8, spd: 5, str: 3 }, min: 3, spec: "tai" },
  { id: "illusion", n: "Illusion Drills", d: "You break out of an illusion, and then cast it back.", s: { gen: 5, int: 3 }, min: 1, spec: "gen" },
  { id: "layers", n: "Layered Illusions", d: "One illusion inside another, so that whoever breaks the first one thinks that it is over.", s: { gen: 7, int: 4, con: 2 }, min: 2, spec: "gen" },
  { id: "mirror", n: "Mirror Duel", d: "Fight your own genjutsu until you cannot tell which side you are standing on.", s: { gen: 8, int: 5, con: 3 }, min: 3, spec: "gen" },
  { id: "surgery", n: "Surgery Drills", d: "You cut with a blade of chakra, and may not make a mistake.", s: { con: 6, int: 4 }, min: 1, spec: "med" },
  { id: "ward", n: "A Year on the Ward", d: "Real patients, and a teacher who only looks at the result.", s: { con: 7, int: 4, cha: 2 }, min: 2, spec: "med" },
  { id: "revive", n: "Fish Revival Training", d: "You bring a fish back to life, and then a larger one.", s: { con: 8, int: 5, cha: 3 }, min: 3, spec: "med" },
  { id: "blind", n: "Blind Sensing", d: "Blindfolded in a forest full of moving chakra signatures.", s: { int: 6, con: 4, cha: 2 }, min: 1, spec: "sen" },
  { id: "crowd", n: "One in a Crowd", d: "Find one person in a full market with your eyes closed.", s: { int: 7, con: 4, cha: 2 }, min: 2, spec: "sen" },
  { id: "reach", n: "Long-Range Sweep", d: "Hold a sensing field over a whole valley until your head aches.", s: { int: 8, cha: 5, con: 3 }, min: 3, spec: "sen" },
  { id: "commune", n: "Contract Communion", d: "You spend days with the animals of your contract, and learn their language.", s: { cha: 6, nin: 4, con: 2 }, min: 1, spec: "sum" },
  { id: "together", n: "Fighting Side by Side", d: "You and your summon learn to move without a word.", s: { cha: 7, nin: 4, con: 2 }, min: 2, spec: "sum" },
  { id: "reverse", n: "Reverse Summoning", d: "Your summoning animals pull you into their world and test you there.", s: { cha: 8, nin: 5, con: 3 }, min: 3, spec: "sum" },
  { id: "calli", n: "Seal Calligraphy", d: "If one stroke is wrong, the seal explodes.", s: { int: 6, con: 5 }, min: 1, spec: "fuin" },
  { id: "tags", n: "Tags Under Pressure", d: "Write a seal that works while somebody throws things at you.", s: { int: 7, con: 4, cha: 2 }, min: 2, spec: "fuin" },
  { id: "array", n: "Barrier Array Practice", d: "You draw eight seals within one breath.", s: { int: 8, con: 6, cha: 3 }, min: 3, spec: "fuin" },
  { id: "iaido", n: "Iaido Drills", d: "Draw, cut, sheathe. Under one second.", s: { spd: 5, tai: 4 }, min: 1, spec: "ken" },
  { id: "cutting", n: "Cutting Practice", d: "Straw, bamboo and then falling leaves.", s: { spd: 7, tai: 4, str: 2 }, min: 2, spec: "ken" },
  { id: "duel", n: "Live Blade Duels", d: "You fight with sharp blades. You learn quickly, and you can be wounded.", s: { tai: 8, spd: 6, nin: 2 }, min: 3, spec: "ken", risky: true },
  { id: "rig", n: "Puppet Rigging", d: "You move a puppet with a hundred threads.", s: { con: 6, int: 4, nin: 3 }, min: 1, spec: "pup" },
  { id: "two", n: "Two Puppets at Once", d: "You move two puppets. One attacks, and the other protects you.", s: { con: 7, int: 4, nin: 2 }, min: 2, spec: "pup" },
  { id: "ten", n: "Ten-Puppet Control", d: "One on each finger, all moving differently, all at once.", s: { con: 8, int: 5, nin: 4 }, min: 3, spec: "pup" },
  { id: "scrolls", n: "Scroll Sealing Drills", d: "Draw steel out of a scroll mid-air and hit something with it.", s: { spd: 5, con: 4, str: 3 }, min: 1, spec: "wep" },
  { id: "draw", n: "Quick Change", d: "From one weapon to the next without a pause.", s: { spd: 7, con: 4, str: 2 }, min: 2, spec: "wep" },
  { id: "rain", n: "Steel Rain Practice", d: "You throw a hundred blades out of two scrolls, and try to hit with every one.", s: { spd: 8, con: 5, tai: 4 }, min: 3, spec: "wep" },
];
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

export function trainGain(c, reg, k) {
  const iron = c.perks.includes("iron") && (k === "str" || k === "tai") ? 1.35 : 1;
  return Math.max(worked(c) >= 2 ? 0 : 1, Math.round(reg.s[k] * trainMult(c, reg) * iron * tired(c, reg) * (1 - c.stats[k] / 150)));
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
