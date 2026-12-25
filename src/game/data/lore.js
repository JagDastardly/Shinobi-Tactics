/* Legends, stories, names and word lists */
import "./changelog.js"; /* load order: keep this line first */
import { JUTSU, MOVES, NC } from "./jutsu.js";
import { eraIndex } from "./shinobi.js";
import { power } from "../core/helpers.js";


/* ============================ LEGENDARY TECHNIQUES ============================ */
/* Not studiable. Each is a multi-year pursuit with hard prerequisites. */
/* ============================ THE MISSING-NIN'S ART ============================ */
/* techniques nobody teaches in a village, because no village would sanction them.
   they are learned on the road, off corpses, and out of scrolls that were stolen twice. */
export const ROGUE_MOVES = [
  { name: "Silent Killing", tier: 3, kind: "tai", pow: 62, cost: 14, eff: null, d: "Kill in the dark by sound alone. They do not know you are there until it is finished." },
  { name: "Corpse Substitution", tier: 3, kind: "buff", eff: "evade", pow: 0, cost: 10, d: "Not a log. A body, and it is wearing your face." },
  { name: "Poison Mist", tier: 3, kind: "nin", pow: 48, cost: 18, eff: "burn", d: "Exhaled, colourless, and it stays in the lungs long after the fight." },
  { name: "Blood Clone", tier: 4, kind: "buff", eff: "def", pow: 0, cost: 22, d: "A clone made of your own blood. It bleeds convincingly because it is bleeding." },
  { name: "Bandit's Ambush", tier: 3, kind: "tai", pow: 70, cost: 12, eff: "stun", d: "From above, from behind, and never from where they are looking." },
  { name: "Severing Wire", tier: 4, kind: "wep", pow: 76, cost: 20, eff: null, d: "Chakra wire strung between two trees at neck height." },
  { name: "Flesh Puppet", tier: 5, kind: "gen", pow: 84, cost: 30, eff: "stun", d: "Strings in a body that has stopped objecting to them." },
  { name: "Chakra Leech", tier: 4, kind: "nin", pow: 58, cost: 16, eff: null, d: "Take what they are holding and use it yourself." },
  { name: "Living Corpse Reincarnation", tier: 5, kind: "gen", pow: 92, cost: 36, eff: "stun", d: "Trade bodies with somebody who was using theirs." },
  { name: "Hidden Mist Ambush", tier: 4, kind: "buff", eff: "evade", pow: 0, cost: 18, d: "You are in the mist. You will not see the hand that does it." },
  { name: "Cursed Tongue Seal", tier: 5, kind: "gen", pow: 0, cost: 26, eff: "stun", d: "They cannot say the thing they were about to say. Ever." },
  { name: "Butcher's Cleaver", tier: 4, kind: "wep", pow: 88, cost: 22, eff: null, d: "A blade too heavy to be legal and too heavy to block." },
  { name: "Bounty Hunter's Snare", tier: 3, kind: "wep", pow: 54, cost: 12, eff: "stun", d: "Taking them alive pays better, and it is harder." },
  { name: "Black Market Detonation", tier: 4, kind: "nin", pow: 96, cost: 28, eff: "burn", d: "Tags nobody sold you, in a quantity nobody should have." },
  { name: "Forbidden: Life Transfer", tier: 5, kind: "heal", pow: 90, cost: 40, eff: null, d: "Somebody else's years, in your body. They do not get them back." },
  { name: "Name-Taking", tier: 5, kind: "gen", pow: 78, cost: 32, eff: "stun", d: "Wear the face and the voice of somebody the guards will let through." },
];

ROGUE_MOVES.forEach((m) => {
  MOVES[m.name] = { name: m.name, tier: m.tier, kind: m.kind, nature: null, pow: m.pow, cost: m.cost, eff: m.eff || null };
  (JUTSU.rogue = JUTSU.rogue || []).push([m.name, m.tier]);
});


export const LEGENDS = [
  { j: "Baryon Mode", d: "Fuse your chakra with the beast's and burn both as fuel. It hits like nothing else in the world and it takes years off your life.", req: (c) => c.beast && c.beast.stage >= 5 && power(c) >= 80, rq: "Perfect Jinchuriki (beast stage 5) + power S", st: ["cha", "con"] },
  { j: "Six Paths Sage Mode", d: "Sage chakra and beast chakra held in the same body without either killing you.", req: (c) => c.sage && (c.sixPaths || (c.beast && c.beast.stage >= 4)) && power(c) >= 75, rq: "Sage Mode + Tailed Beast Mode + power S", st: ["con", "cha"] },
  { j: "Tailed Beast Bomb Barrage", d: "Not one bomb. As many as you can hold at once.", req: (c) => c.beast && c.beast.stage >= 5, rq: "Perfect Jinchuriki (beast stage 5)", st: ["cha", "nin"] },
  { j: "Night Guy", d: "The Eighth Gate, and a punch that dents the air. Your heart will not survive it twice.", req: (c) => c.gates >= 7, rq: "Seven Gates opened", st: ["tai", "spd"] },
  { j: "Flying Thunder God", d: "Space-time marking. It never misses, because you are already there.", req: (c) => c.stats.int >= 75 && c.stats.con >= 75, rq: "Intellect and Control at S", st: ["int", "con"] },
  { j: "Chibaku Tensei", d: "Pull the ground itself into a sphere and put your enemy inside it.", req: (c) => c.eye && c.eye.rinnegan, rq: "Rinnegan", st: ["nin", "cha"] },
  { j: "Perfect Susanoo", d: "The full avatar, from the ribs out. Nothing gets through it.", req: (c) => c.eye && (c.eye.eternal || c.eye.rinnegan), rq: "Eternal Mangekyo Sharingan", st: ["gen", "cha"] },
  { j: "Truth-Seeking Orbs", d: "Black spheres of all five natures and yin-yang. They delete what they touch.", req: (c) => c.sixPaths, rq: "Six Paths power", st: ["cha", "con"] },
  { j: "Lightning Style: Kirin", d: "Stop using your own chakra. Use the storm you spent an hour building.", req: (c) => c.natures.includes("Lightning") && c.stats.nin >= 75, rq: "Lightning nature + Ninjutsu at S", st: ["nin", "int"] },
  { j: "Rasenshuriken", d: "Shape transformation and nature transformation at once. Every cell it touches gets cut.", req: (c) => c.natures.includes("Wind") && c.stats.nin >= 75 && c.jutsu.includes("Rasengan"), rq: "Wind nature + Rasengan + Ninjutsu at S", st: ["nin", "con"] },
  { j: "Wood Style: True Thousand Hands", d: "A statue the size of a mountain, with a thousand arms.", req: (c) => c.natures.includes("Wood Release"), rq: "Wood Release bloodline", st: ["cha", "nin"] },
  { j: "Reaper Death Seal", d: "Call the Death God and pay for it with your own soul.", req: (c) => c.specialty === "fuin" || c.stats.int >= 88, rq: "Fuinjutsu Master, or Intellect at SS", st: ["int", "con"] },
  { j: "Edo Tensei", d: "Bind a soul to a living sacrifice and pull the dead back out of the ground. They do not stay bound easily.", req: (c) => eraIndex(c) >= 1 && (c.specialty === "fuin" || (c.stats.int >= 75 && c.stats.con >= 75)), rq: "Founding era or later + Fuinjutsu Master, or Intellect and Control at S", st: ["int", "con"] },
  { j: "All-Killing Ash Bones", d: "Otsutsuki bone. Whatever it touches turns to dust and does not come back.", req: (c) => c.sixPaths && power(c) >= 90, rq: "Six Paths power + power SS", st: ["cha", "con"] },
  { j: "Fire Style: Majestic Destroyer Flame", d: "Fire, then oil into the fire, then wind. It removes a valley.", req: (c) => c.natures.includes("Fire") && c.stats.nin >= 75, rq: "Fire nature + Ninjutsu at S", st: ["nin", "cha"] },
];

export const canPursue = (c, l) => { try { return l.req(c); } catch (e) { return false; } };


/* categories, for the battle menu and the jutsu list */
export function moveCat(m) {
  if (!m) return { t: "Technique", c: "#aab3c0" };
  if (m.tier >= 6) return { t: "LEGENDARY", c: "#dCA84a" };
  if (m.kind === "heal") return { t: "Healing", c: "#63b972" };
  if (m.kind === "buff") return { t: m.eff === "sage" || m.eff === "baryon" ? "Transformation" : m.eff === "def" ? "Defence" : m.eff === "evade" ? "Evasion" : "Support", c: "#4a8fd6" };
  if (m.kind === "gen") return { t: "Illusion", c: "#b47fe0" };
  if (m.kind === "tai") return { t: "Taijutsu", c: "#d8624f" };
  return { t: "Ninjutsu", c: m.nature ? NC[m.nature] || "#aab3c0" : "#aab3c0" };
}


/* mission stories: intro, a tactical choice, then a fight */
export const STORIES = {
  D: [
    { t: "The Daimyo's Cat", i: "Tora has escaped again.", done: "You caught Tora in the bamboo grove after four hours and brought her back to the daimyo's wife. The cat had scratched you twice.", noFight: true },
    { t: "Bridge Repair", i: "The flood took the bridge.", done: "You carried timber for six hours in the rain, and people could cross the river again in the evening.", noFight: true },
    { t: "Kennel Duty", i: "Fourteen dogs have to be walked.", done: "You walked fourteen dogs for the kennel. The way home led past the fish market, and it took all of your strength to hold them.", noFight: true },
    { t: "Field Clearing", i: "A field has to be weeded.", done: "You weeded a field for an old farmer who can no longer bend down. He sat at the edge of it and told you about the last war.", noFight: true },
  ],
  C: [
    { t: "The Bridge Builder", i: "You're escorting a bridge engineer to the Land of Waves. Two shapes are standing in the puddle ahead, and it hasn't rained in a week.", c: { q: "The puddle is a giveaway. What do you do?", a: [{ t: "Attack first, hard", stat: "spd", dc: 30, g: "You throw before they move. First blood is yours.", b: "You commit too early and they read it." }, { t: "Signal the client to run", stat: "int", dc: 30, g: "The client is clear. You fight without a hostage.", b: "The client freezes in the open." }] }, e: "thug", pay: [18000, 34000] },
    { t: "Mountain Pass Thieves", i: "A caravan route has lost three convoys this month. You find the camp before dark.", c: { q: "Twelve bandits, one of you.", a: [{ t: "Night raid the camp", stat: "spd", dc: 28, g: "You cut the sentries before anyone shouts.", b: "A tripline. The whole camp wakes up." }, { t: "Draw the leader out alone", stat: "gen", dc: 28, g: "An illusion pulls him into the trees, alone.", b: "He brings four men with him." }] }, e: "bandit", pay: [14000, 28000] },
    { t: "The Relief Convoy", stake: "convoy", i: "Grain for four towns in a famine year, and a road the bandits have already heard about.", c: { q: "They are waiting at the ford, twenty of them.", a: [{ t: "Clear the ford first", stat: "tai", dc: 32, g: "You go ahead of the wagons and the ford is empty when they reach it.", b: "They were not all at the ford." }, { t: "Take the long road", stat: "int", dc: 30, g: "Two extra days, and nobody on the long road at all.", b: "The long road had its own people waiting." }] }, e: "bandit", pay: [9000, 20000] },
    { t: "The Shrine That Screams", i: "Villagers say the shrine howls at night. Behind the altar you find a genin from a rival village, wiring the walls.", c: { q: "He's already reaching for a scroll.", a: [{ t: "Close the distance", stat: "tai", dc: 30, g: "You're inside his range before the seal finishes.", b: "The seal goes off in your face." }, { t: "Break his concentration", stat: "int", dc: 30, g: "You call out his village. He hesitates.", b: "He doesn't take the bait." }] }, e: "genin", pay: [16000, 30000] },
  ],
  B: [
    { t: "Supply Depot Sabotage", i: "An enemy forward depot, four guards, and a chunin who sleeps light.", c: { q: "The fuel store is stacked against the east wall.", a: [{ t: "Burn it and fight the response", stat: "nin", dc: 48, g: "It goes up beautifully. They come to you, disorganised.", b: "The tags fail and the alarm goes first." }, { t: "Kill the chunin quietly first", stat: "spd", dc: 48, g: "He never wakes properly.", b: "A floorboard. He's up and shouting." }] }, e: "chunin", pay: [45000, 95000] },
    { t: "The Informant", i: "Your asset is in a hostile village and someone has already put a hunter on him.", c: { q: "The hunter-nin is between you and the safehouse.", a: [{ t: "Take the rooftops", stat: "spd", dc: 50, g: "You get above them. Height is everything.", b: "Tiles crack. They're waiting." }, { t: "Bait them into the canal", stat: "int", dc: 50, g: "Water fights favour you today.", b: "They see the trap forming." }] }, e: "hunter", pay: [50000, 110000] },
    { t: "The Envoy's Road", stake: "envoy", i: "A diplomat from your village is going to talk to a neighbour about something both of you would rather not fight over. You are the escort. Somebody would rather they never arrived.", c: { q: "The ambush is in the pass. You see it a heartbeat before it springs.", a: [{ t: "Put yourself between them and the envoy", stat: "con", dc: 50, g: "The first blade hits you and not the envoy.", b: "You were a heartbeat too slow." }, { t: "Hit the ambush first", stat: "spd", dc: 52, g: "You are in among them before the signal goes up.", b: "There were more of them behind the ridge." }] }, e: "hunter", pay: [30000, 60000] },
    { t: "The Puppet Workshop", i: "A rogue craftsman is selling human puppets. His workshop is full of them and they're all standing up.", c: { q: "Chakra threads run from the rafters.", a: [{ t: "Cut the threads", stat: "con", dc: 52, g: "Half the room collapses into parts.", b: "You cut the wrong ones. They all move." }, { t: "Rush the puppeteer", stat: "tai", dc: 52, g: "You get a hand on his throat.", b: "Three puppets get between you." }] }, e: "puppet", pay: [55000, 120000] },
  ],
  A: [
    { t: "Blade of the Mist", i: "A former Swordsman of the Mist has been taking contracts against your village. He's waiting on the water and the fog is already rolling in.", c: { q: "Visibility is gone. He knows this ground.", a: [{ t: "Blow the mist away", stat: "nin", dc: 68, g: "The fog tears open. He's exposed and furious.", b: "You waste chakra on weather." }, { t: "Close your eyes and listen", stat: "int", dc: 68, g: "You hear the step before the blade.", b: "The first cut lands on your shoulder." }] }, e: "swordsman", pay: [140000, 280000] },
    { t: "The Ceasefire Courier", stake: "courier", i: "Two other nations are at war and both have quietly asked for a way out. You are carrying the proposal across the front line to both commanders.", c: { q: "Both armies shoot at anything that moves between them.", a: [{ t: "Go under the line", stat: "nin", dc: 70, g: "Nobody sees you until you are standing in the command tent.", b: "Somebody saw you." }, { t: "Walk across it openly with a white banner", stat: "cha", dc: 72, g: "Both sides hold their fire, which nobody expected, including you.", b: "One side did not hold." }] }, e: "missing", pay: [80000, 140000] },
    { t: "Bloodline Recovery", i: "A stolen kekkei genkai sample is being moved through the mountains by an S-rank courier.", c: { q: "The courier will reach the bridge first. Where do you stop him?", a: [{ t: "Drop the bridge", stat: "nin", dc: 70, g: "He falls, and lands badly.", b: "He crosses before the seals finish." }, { t: "Ambush at the treeline", stat: "spd", dc: 70, g: "You are on him before his sword is out.", b: "He sensed you a kilometre out." }] }, e: "missing", pay: [160000, 320000] },
  ],
  S: [
    { t: "The Akatsuki", i: "Two of them entered the country. You found the one who stayed behind to slow you down.", c: { q: "Long range or close?", a: [{ t: "Stay outside his range", stat: "nin", dc: 82, g: "You force him to come to you.", b: "He was baiting exactly that." }, { t: "Never let him breathe", stat: "spd", dc: 82, g: "He can't finish a single sign.", b: "You run straight into a trap." }] }, e: "akatsuki", pay: [350000, 800000] },
    { t: "The Vessel", i: "A jinchuriki has lost control on the border. The village wants it stopped. Nobody said alive.", c: { q: "There is a person somewhere inside that.", a: [{ t: "Aim for the seal", stat: "con", dc: 84, g: "You know exactly where to strike.", b: "The chakra burns your hand off the mark." }, { t: "Hit it with everything", stat: "nin", dc: 84, g: "Overwhelming force, immediately.", b: "It absorbs the hit and grows a tail." }] }, e: "jin", pay: [400000, 900000] },
    { t: "Beast Without a Host", i: "It walked out of a broken seal three days ago and there is nothing left of the town.", c: { q: "It is the size of a hill.", a: [{ t: "Seal it as you fight", stat: "con", dc: 86, g: "You lay the array while it charges.", b: "The array breaks under the first step." }, { t: "Match it head on", stat: "cha", dc: 86, g: "You meet the roar with your own.", b: "You're thrown through a ridgeline." }] }, e: "beastRaw", pay: [500000, 1100000] },
  ],
};

/* one line for the mission board: what kind of work it is, and what it pays */
const WORK = { D: "Errands and small troubles in the village.", C: "Work outside the walls: people who need help, and bandits.", B: "Work that other villages would like to stop.", A: "Work that can start a war, or end one. People die on these.", S: "Work for the very few who might come back from it." };
export const boardLine = (k) => { const p = STORIES[k].map((s) => s.pay).filter(Boolean); const yen = (n) => "¥" + n.toLocaleString("en-US"); return WORK[k] + " Pays " + (p.length ? yen(Math.min(...p.map((x) => x[0]))) + " to " + yen(Math.max(...p.map((x) => x[1]))) : "¥4,000 to ¥12,000") + "."; };
export const CRIME_STORIES = {
  Low: [{ t: "Convoy Robbery", i: "A merchant train, two guards, and nobody who will report it properly.", e: "thug", pay: [18000, 50000] }, { t: "Records House", i: "A client wants a birth registry to stop existing.", e: "genin", pay: [20000, 48000] }],
  Mid: [{ t: "The Advisor", i: "A feudal lord's advisor, in his own compound, with a chunin guard.", e: "chunin", pay: [70000, 190000] }, { t: "Forbidden Scroll", i: "A village vault, a sealed scroll, and the hunter waiting when you come out.", e: "hunter", pay: [80000, 210000] }],
  High: [{ t: "Bounty Collection", i: "Another missing-nin is worth more dead than you are.", e: "missing", pay: [260000, 700000] }, { t: "Silence the Squad", i: "The ANBU cell that has been tracking you for two years found you first.", e: "hunter", pay: [200000, 600000] }, { t: "Take the Vessel", i: "The organisation wants a beast, and you were the one closest to it.", e: "jin", pay: [400000, 1000000] }],
};


export const SUMMONS = ["Toads of Mount Myoboku", "Snakes of Ryuchi Cave", "Slugs of Shikkotsu Forest", "War Hawks", "Ninken Hounds", "Monkeys of the Deep Valley", "Crows of the Black Pine", "Weasels of the Blade Wind", "Ox of the Iron Plain", "Spiders of the Hollow"];

export const SAGE_TYPES = { "Toads of Mount Myoboku": "Toad Sage Mode", "Snakes of Ryuchi Cave": "Snake Sage Mode", "Slugs of Shikkotsu Forest": "Slug Sage Mode" };

export const GATES = ["Gate of Opening", "Gate of Healing", "Gate of Life", "Gate of Pain", "Gate of Limit", "Gate of View", "Gate of Wonder", "Gate of Death"];

export { F_NAMES, M_NAMES } from "./names.js";


export const SURNAMES = ["Tanaka", "Morino", "Kurosawa", "Shirogane", "Hayashi", "Kirigaya", "Amemori", "Tsukino", "Watanabe", "Hoshino", "Fujimoto", "Nakamura", "Ishikawa", "Aoyama", "Kagami", "Sumeragi", "Ikeda", "Matsuda", "Onodera", "Saito", "Takahashi", "Ueda", "Yamashita", "Nishimura", "Okabe", "Sakurai", "Tachibana", "Miyamoto", "Kondo", "Arakawa", "Hasegawa", "Kuroda", "Maeda", "Shimizu", "Toyoda", "Yoshida"];

export const PERS = ["hot-headed", "quiet", "arrogant", "loyal", "lazy but brilliant", "obsessive", "cheerful", "cold", "reckless", "calculating"];

export const WANDERING = ["Kurama", "Fuma", "Shimura", "Tsuchigumo", "Chinoike", "Iburi", "Wagarashi", "Kedouin", "Ryu", "Hagoromo remnants", "Ame outcasts", "Jugo's kin"];
