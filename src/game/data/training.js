/* Regimens, duties of the rank, the shop */
import { MOVES } from "./jutsu.js"; /* load order: keep this line first */
import { atWall, paceOf, tooYoung } from "../core/growth.js";
import { ITEM_STOCK } from "./items.js";


/* ============================ TRAINING ============================ */
export const REGIMENS = [
  /* core — everyone benefits, no specialty penalty */
  /* what a child of four or five does all day. core/helpers and the training window show these and nothing else until six */
  { id: "chase", n: "Chasing", d: "You, the neighbour's dog, and most of the street.", s: { spd: 6, str: 3 }, min: 0, kid: true },
  { id: "climbing", n: "Climbing Things", d: "Walls, trees, the good cupboard.", s: { str: 5, tai: 5 }, min: 0, kid: true },
  { id: "leaf", n: "The Leaf Trick", d: "Make it stick to your forehead. Everybody can do it for a second.", s: { con: 6, cha: 4 }, min: 0, kid: true },
  { id: "pretend", n: "Pretending", d: "Today you are the Kage, and that is a dragon.", s: { gen: 6, nin: 3 }, min: 0, kid: true },
  { id: "stories", n: "Stories at Bedtime", d: "One more. And then one more after that.", s: { int: 7, gen: 2 }, min: 0, kid: true },
  { id: "medit", n: "Meditation", d: "Sit until the chakra settles.", s: { cha: 4, con: 3 }, min: 0 },
  { id: "study", n: "Archive Study", d: "Tactics, anatomy, seal theory.", s: { int: 5, gen: 2 }, min: 0 },
  { id: "weights", n: "Weighted Laps", d: "Ankle weights, five hundred laps.", s: { spd: 5, str: 5 }, min: 0 },
  { id: "forge", n: "Forge and Anvil Work", d: "A season swinging a smith's hammer. Nothing builds a back like it.", s: { str: 7, con: 2 }, min: 0 },
  { id: "boulder", n: "Boulder Hauling", d: "Carry it up the ridge. Carry it back down. Again.", s: { str: 6, cha: 3, con: 2 }, min: 1 },
  { id: "climb", n: "Cliff Ascent", d: "No ropes, no chakra, wet rock.", s: { str: 4, spd: 4, cha: 2 }, min: 1 },
  { id: "range", n: "Shuriken Range", d: "Moving targets. Then blindfolded.", s: { spd: 4, con: 3 }, min: 0 },
  { id: "handseals", n: "Hand Seal Drills", d: "The twelve seals in every order, until you no longer think about it.", s: { nin: 5, con: 3 }, min: 1 },
  { id: "release", n: "Release Practice", d: "Shape your chakra into fire, water or whatever it is, small first and then large.", s: { nin: 6, cha: 4 }, min: 2 },
  { id: "seethrough", n: "Seeing Through Illusions", d: "Somebody puts you under a weak genjutsu, and you find the way out.", s: { gen: 5, int: 3 }, min: 1 },
  { id: "nature", n: "Nature Transformation", d: "Learn a chakra release that you were not born with. It can take years.", s: { nin: 4, cha: 3 }, min: 2, nature: true },
  { id: "tree", n: "Tree Climbing", d: "Chakra to the soles. No hands.", s: { con: 5, cha: 2 }, min: 0 },
  { id: "water", n: "Water Walking", d: "Constant output, constant adjustment.", s: { con: 4, cha: 3, int: 2 }, min: 2 },
  { id: "fall", n: "Waterfall Endurance", d: "Stand under it until you stop shaking.", s: { str: 5, cha: 5 }, min: 2 },
  { id: "spar", n: "Spar with Your Squad", d: "Nothing beats a real opponent.", s: { tai: 3, spd: 3, nin: 3, gen: 2 }, min: 2, team: true },
  /* specialty — huge on your own path, near worthless off it */
  { id: "mold", n: "Chakra Molding", d: "Push nature chakra through a leaf until it cuts.", s: { nin: 5, cha: 3 }, min: 1, spec: "nin" },
  { id: "clones", n: "Shadow Clone Mass Training", d: "A thousand of you training at once, and a thousand memories at sunset.", s: { nin: 8, cha: 5, con: 3 }, min: 3, spec: "nin" },
  { id: "elements", n: "Element Drills", d: "Your release against a target, against the wind, and against the next one.", s: { nin: 7, cha: 4, con: 2 }, min: 2, spec: "nin" },
  { id: "basics", n: "Basic Forms", d: "Stance, step and strike, slowly and then fast. Everybody learns them.", s: { tai: 5, str: 2 }, min: 0 },
  { id: "kata", n: "Kata Drills", d: "The same strike, ten thousand times.", s: { tai: 5, spd: 2 }, min: 0, spec: "tai" },
  { id: "laps", n: "Five Hundred Laps on Your Hands", d: "And if you fail, a thousand push-ups. No excuses, no shortcuts.", s: { tai: 7, spd: 4, str: 2 }, min: 2, spec: "tai" },
  { id: "weightfight", n: "Fighting with Weights", d: "A fight with weights on your arms and legs, and then the same fight without them.", s: { tai: 8, spd: 5, str: 3 }, min: 3, spec: "tai" },
  { id: "illusion", n: "Illusion Drills", d: "Break out, then cast it back.", s: { gen: 5, int: 3 }, min: 1, spec: "gen" },
  { id: "layers", n: "Layered Illusions", d: "One illusion inside another, so that whoever breaks the first one thinks that it is over.", s: { gen: 7, int: 4, con: 2 }, min: 2, spec: "gen" },
  { id: "mirror", n: "Mirror Duel", d: "Fight your own genjutsu until you cannot tell which side you are standing on.", s: { gen: 8, int: 5, con: 3 }, min: 3, spec: "gen" },
  { id: "surgery", n: "Surgery Drills", d: "Chakra scalpel, live tissue, no margin for error.", s: { con: 6, int: 4 }, min: 1, spec: "med" },
  { id: "ward", n: "A Year on the Ward", d: "Real patients, and a teacher who only looks at the result.", s: { con: 7, int: 4, cha: 2 }, min: 2, spec: "med" },
  { id: "revive", n: "Fish Revival Training", d: "Bring it back. Then do it again with something bigger.", s: { con: 8, int: 5, cha: 3 }, min: 3, spec: "med" },
  { id: "blind", n: "Blind Sensing", d: "Blindfolded in a forest full of moving chakra signatures.", s: { int: 6, con: 4, cha: 2 }, min: 1, spec: "sen" },
  { id: "crowd", n: "One in a Crowd", d: "Find one person in a full market with your eyes closed.", s: { int: 7, con: 4, cha: 2 }, min: 2, spec: "sen" },
  { id: "reach", n: "Long-Range Sweep", d: "Hold a sensing field over a whole valley until your head aches.", s: { int: 8, cha: 5, con: 3 }, min: 3, spec: "sen" },
  { id: "commune", n: "Contract Communion", d: "Days at the summoning grounds learning their language.", s: { cha: 6, nin: 4, con: 2 }, min: 1, spec: "sum" },
  { id: "together", n: "Fighting Side by Side", d: "You and your summon learn to move without a word.", s: { cha: 7, nin: 4, con: 2 }, min: 2, spec: "sum" },
  { id: "reverse", n: "Reverse Summoning", d: "Let them pull you to their world and survive the welcome.", s: { cha: 8, nin: 5, con: 3 }, min: 3, spec: "sum" },
  { id: "calli", n: "Seal Calligraphy", d: "One wrong stroke and the array takes your hand off.", s: { int: 6, con: 5 }, min: 1, spec: "fuin" },
  { id: "tags", n: "Tags Under Pressure", d: "Write a seal that works while somebody throws things at you.", s: { int: 7, con: 4, cha: 2 }, min: 2, spec: "fuin" },
  { id: "array", n: "Barrier Array Practice", d: "Eight seals, one breath, no second attempt.", s: { int: 8, con: 6, cha: 3 }, min: 3, spec: "fuin" },
  { id: "iaido", n: "Iaido Drills", d: "Draw, cut, sheathe. Under one second.", s: { spd: 5, tai: 4 }, min: 1, spec: "ken" },
  { id: "cutting", n: "Cutting Practice", d: "Straw, bamboo and then falling leaves.", s: { spd: 7, tai: 4, str: 2 }, min: 2, spec: "ken" },
  { id: "duel", n: "Live Blade Duels", d: "Sharp steel, no padding. Real risk, real progress.", s: { tai: 8, spd: 6, nin: 2 }, min: 3, spec: "ken", risky: true },
  { id: "rig", n: "Puppet Rigging", d: "Ten fingers, a hundred threads, one mistake.", s: { con: 6, int: 4, nin: 3 }, min: 1, spec: "pup" },
  { id: "two", n: "Two Puppets at Once", d: "One attacks and one protects you, and both are your hands.", s: { con: 7, int: 4, nin: 2 }, min: 2, spec: "pup" },
  { id: "ten", n: "Ten-Puppet Control", d: "One on each finger, all moving differently, all at once.", s: { con: 8, int: 5, nin: 4 }, min: 3, spec: "pup" },
  { id: "scrolls", n: "Scroll Sealing Drills", d: "Draw steel out of a scroll mid-air and hit something with it.", s: { spd: 5, con: 4, str: 3 }, min: 1, spec: "wep" },
  { id: "draw", n: "Quick Change", d: "From one weapon to the next without a pause.", s: { spd: 7, con: 4, str: 2 }, min: 2, spec: "wep" },
  { id: "rain", n: "Steel Rain Practice", d: "Two scrolls, a hundred blades, every one on target.", s: { spd: 8, con: 5, tai: 4 }, min: 3, spec: "wep" },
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
    d: "A fortnight on the wire at the edge of the country. Long, cold, and occasionally not boring.",
    out: [
      { t: "Fourteen days of nothing but weather. You came back with a cough and a complete picture of who crosses where.", k: "n" },
      { t: "You turned back two smugglers and one man who would not say which village he was from. The Kage's office has his description now.", k: "g" },
      { t: "Something moved on the far ridge for three nights and stopped the night you doubled the watch. Nobody has explained it since.", k: "n" },
      { t: "You caught a courier going the wrong way with the wrong seal on his scroll. He is being questioned now.", k: "g", intel: true },
    ] },
  { vill: true, id: "desk", n: "Rotation on the Mission Desk", min: 3, max: 6, s: { int: 3 },
    pay: [4000, 11000], stand: 2,
    d: "Grading requests, matching cells to jobs, and telling people older than you that they are not taking that one.",
    out: [
      { t: "A week of paperwork and you now know exactly which cells get the good work and why.", k: "n" },
      { t: "You downgraded a request that smelled wrong. The cell that would have taken it is still alive, and one of them worked out why.", k: "g" },
      { t: "You put a name to a client who has now commissioned four separate jobs that all point at the same compound.", k: "g", intel: true },
      { t: "You argued a B-rank up to an A and were right. The desk has stopped talking over you.", k: "g" },
    ] },
  { id: "escort", n: "Shepherd a Genin Cell", min: 3, max: 5, s: { int: 1, gen: 1 },
    pay: [7000, 16000], stand: 4,
    d: "Three children and a D-rank that should not be able to go wrong. You are there in case it does.",
    out: [
      { t: "It went exactly the way it was supposed to. They never saw you.", k: "n" },
      { t: "One of them froze. You put yourself between it and them and it was over in a second, and they have not stopped watching you since.", k: "g" },
      { t: "They finished it without you having to move, and you let them believe that was always how it went.", k: "g" },
      { t: "It turned. You got all three home and the report is one paragraph long because the rest is not for writing down.", k: "b", hurt: true },
    ] },
  { vill: true, id: "proctor", n: "Proctor the Chunin Exams", min: 3, max: 6, s: { int: 2, gen: 2 },
    pay: [5000, 12000], stand: 5,
    d: "Stand in the arena, read the rules out, and decide which of them is ready and which is about to die proving they are not.",
    out: [
      { t: "You stopped two matches early. Both of them will hate you for a year and be alive to do it.", k: "g" },
      { t: "Nobody died, which is not always how this goes, and three of them are going to be a problem for somebody else's village one day.", k: "n" },
      { t: "You watched one of them lose and take it better than the winner took winning. You wrote that down.", k: "g", scout: true },
      { t: "One of them came out of the forest alone and would not say what happened to the other two. The Kage's office is handling it.", k: "b" },
    ] },
  { id: "council", n: "Sit the Jonin Council", min: 4, max: 6, s: { int: 3, cha: 2 },
    pay: [12000, 30000], stand: 6,
    d: "The room where the village argues about itself. Your voice counts here now, whether or not you want it to.",
    out: [
      { t: "Four hours on a border clause and you carried the room on the last line of it. People took note of which way you went.", k: "g" },
      { t: "You said nothing for the whole session and learned more about who actually decides things than a year on missions taught you.", k: "n" },
      { t: "You were asked your opinion first, which has not happened before, and the room went quiet to hear it.", k: "g" },
      { t: "You lost the vote and made an enemy of somebody with a long memory and a seat two along from the hat.", k: "b" },
    ] },
  { id: "command", n: "Take Field Command of a Platoon", min: 4, max: 6, s: { tai: 2, int: 2, cha: 1 },
    pay: [18000, 44000], stand: 7,
    d: "Forty shinobi and a map. Whatever happens out there is yours on the way back.",
    out: [
      { t: "You brought all forty home.", k: "g" },
      { t: "The objective held and the cost was two stretchers and no graves. Command has started using your name in the planning room.", k: "g", war: true },
      { t: "It went badly in the second hour and you got them out through ground nobody had mapped. They asked to serve under you again.", k: "n", war: true },
      { t: "You made the right call and it cost somebody anyway. You wrote the letter yourself rather than let the desk do it.", k: "b" },
    ] },
  { vill: true, id: "teach", n: "Run a Season at the Academy", min: 4, max: 6, s: { int: 3, cha: 2 },
    pay: [6000, 14000], stand: 4,
    d: "Thirty children, wooden kunai, and the part of this job that decides what the village looks like in fifteen years.",
    out: [
      { t: "Thirty of them can hold a seal properly now. Two of them are going to be genuinely dangerous and you know which two.", k: "g", scout: true },
      { t: "You taught them when to walk away. They were not listening.", k: "n" },
      { t: "One of them asked a question you could not answer and you went and found out rather than bluff it.", k: "g" },
      { t: "A parent came to complain about how hard you push them. You listened, and then did not change anything.", k: "n" },
    ] },
  { vill: true, id: "tandi", n: "A Rotation in the Interrogation Wing", min: 4, max: 6, s: { int: 4, gen: 2 },
    pay: [10000, 26000], stand: 2, dark: true,
    d: "The rooms under the Kage's office, and the part of the work the village does not put in the newsletter.",
    out: [
      { t: "He talked on the third day. You have not decided yet whether the part of you that found that satisfying is a problem.", k: "n", intel: true },
      { t: "She gave up a route, two names and a date. All three checked out, which means somebody's plan died this week.", k: "g", intel: true },
      { t: "Nothing. Four days, nothing, and then he died of something the medics say was already in him when he arrived.", k: "b" },
      { t: "You got it out of him without touching him once, which the wing considers a technique and you consider worse.", k: "n", intel: true },
    ] },
];


/* ============================ SHOP ============================ */
export const SHOP = [
  { id: "kunai", n: "Kunai & Wire Set", d: "+5 attack in every battle.", cost: 12000, kind: "gear", slot: "weapon", v: { atk: 5 } },
  { id: "sabre", n: "Chakra Sabre", d: "+12 attack. Channels your nature down the blade.", cost: 75000, kind: "gear", slot: "weapon", v: { atk: 12 } },
  { id: "fan", n: "Great War Fan", d: "+18 attack. Heavy, obvious, devastating.", cost: 170000, kind: "gear", slot: "weapon", v: { atk: 18 } },
  { id: "vest", n: "Flak Jacket", d: "+7 defence, +20 max HP.", cost: 40000, kind: "gear", slot: "armor", v: { def: 7, hp: 20 } },
  { id: "mesh", n: "Chain Mesh Armour", d: "+14 defence, +45 max HP.", cost: 140000, kind: "gear", slot: "armor", v: { def: 14, hp: 45 } },
  { id: "weights", n: "Training Weights", d: "Permanent: all training gains +20%.", cost: 55000, kind: "perk", perk: "weights" },
  { id: "manual", n: "Combat Manual Set", d: "Permanent: +15% damage with every jutsu.", cost: 110000, kind: "perk", perk: "manual" },
  { id: "gravity", n: "Gravity Seal", d: "Permanent: all training gains +15%. Stacks with the weights.", cost: 130000, kind: "perk", perk: "gravity" },
  { id: "clonestudy", n: "Clone Study Method", d: "Permanent: +15% training. Needs Shadow Clone Jutsu. A hundred of you read a hundred scrolls.", cost: 210000, kind: "perk", perk: "clonestudy", need: "Shadow Clone Jutsu" },
  { id: "iron", n: "Iron Body Regimen", d: "Permanent: Strength and Taijutsu gains are a third higher in every regimen.", cost: 160000, kind: "perk", perk: "iron" },
  { id: "diet", n: "Akimichi Diet Plan", d: "Permanent: +10% training and +2 health recovered every year.", cost: 120000, kind: "perk", perk: "diet" },
  { id: "retreat", n: "Mountain Retreat", d: "A year alone above the snowline. Big gains in your two strongest stats.", cost: 85000, kind: "svc" },
  ...ITEM_STOCK,
  { id: "scroll", n: "Jutsu Scrolls", d: "Pick the technique you want, sorted by type and starting with your own releases. Learned instantly, no failure roll.", cost: 20000, kind: "svc" },
  { id: "tutor", n: "Private Tutor", d: "A retired jonin drills you for a year. Big gains across four stats.", cost: 65000, kind: "svc" },
  { id: "medic", n: "Hospital Stay", d: "Restores your health to full.", cost: 18000, kind: "svc" },
  { id: "contract", n: "Summoning Contract", d: "Buy a contract from a broker.", cost: 100000, kind: "svc" },
  { id: "bribe", n: "Grease the Council", d: "+18 village standing.", cost: 45000, kind: "svc" },
  { id: "guard", n: "Hire a Bodyguard", d: "A hired sword fights beside you for 3 battles.", cost: 80000, kind: "svc" },
];
