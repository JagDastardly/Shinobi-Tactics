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
  { name: "Silent Killing", tier: 3, kind: "tai", pow: 62, cost: 14, eff: null, d: "You kill in the dark, and find people only by the sounds that they make." },
  { name: "Corpse Substitution", tier: 3, kind: "buff", eff: "evade", pow: 0, cost: 10, d: "A dead body takes your place when somebody hits you. It looks like you." },
  { name: "Poison Mist", tier: 3, kind: "nin", pow: 48, cost: 18, eff: "burn", d: "You breathe out a poison that nobody can see. It hurts people long after the fight." },
  { name: "Blood Clone", tier: 4, kind: "buff", eff: "def", pow: 0, cost: 22, d: "A clone made of your own blood. It bleeds like a real person." },
  { name: "Bandit's Ambush", tier: 3, kind: "tai", pow: 70, cost: 12, eff: "stun", d: "You attack from above or from behind, before anybody has seen you." },
  { name: "Severing Wire", tier: 4, kind: "wep", pow: 76, cost: 20, eff: null, d: "A wire of chakra between two trees, at the height of the neck." },
  { name: "Flesh Puppet", tier: 5, kind: "gen", pow: 84, cost: 30, eff: "stun", d: "You move a dead body on strings of chakra, like a puppet." },
  { name: "Chakra Leech", tier: 4, kind: "nin", pow: 58, cost: 16, eff: null, d: "You take chakra from other people, and use it yourself." },
  { name: "Living Corpse Reincarnation", tier: 5, kind: "gen", pow: 92, cost: 36, eff: "stun", d: "You take over the body of somebody else, and leave your own." },
  { name: "Hidden Mist Ambush", tier: 4, kind: "buff", eff: "evade", pow: 0, cost: 18, d: "You hide in the mist and attack from there. Nobody can see you." },
  { name: "Cursed Tongue Seal", tier: 5, kind: "gen", pow: 0, cost: 26, eff: "stun", d: "The seal stops people from ever talking about one certain thing." },
  { name: "Butcher's Cleaver", tier: 4, kind: "wep", pow: 88, cost: 22, eff: null, d: "A blade so heavy that nobody can block it." },
  { name: "Bounty Hunter's Snare", tier: 3, kind: "wep", pow: 54, cost: 12, eff: "stun", d: "You catch people alive. It is harder, and it pays better." },
  { name: "Black Market Detonation", tier: 4, kind: "nin", pow: 96, cost: 28, eff: "burn", d: "More explosive tags than anybody is allowed to own." },
  { name: "Forbidden: Life Transfer", tier: 5, kind: "heal", pow: 90, cost: 40, eff: null, d: "You take years of life from somebody else. They are lost for the other one." },
  { name: "Name-Taking", tier: 5, kind: "gen", pow: 78, cost: 32, eff: "stun", d: "You take the face and the voice of somebody the guards know." },
];

ROGUE_MOVES.forEach((m) => {
  MOVES[m.name] = { name: m.name, tier: m.tier, kind: m.kind, nature: null, pow: m.pow, cost: m.cost, eff: m.eff || null };
  (JUTSU.rogue = JUTSU.rogue || []).push([m.name, m.tier]);
});


export const LEGENDS = [
  { j: "Baryon Mode", d: "You burn your own chakra together with that of the beast. Nothing in the world hits harder, and it costs you years of your life.", req: (c) => c.beast && c.beast.stage >= 5 && power(c) >= 80, rq: "Perfect Jinchuriki (beast stage 5) + power S", st: ["cha", "con"] },
  { j: "Six Paths Sage Mode", d: "You use sage chakra and the chakra of the beast at the same time.", req: (c) => c.sage && (c.sixPaths || (c.beast && c.beast.stage >= 4)) && power(c) >= 75, rq: "Sage Mode + Tailed Beast Mode + power S", st: ["con", "cha"] },
  { j: "Tailed Beast Bomb Barrage", d: "Many Tailed Beast Bombs at once.", req: (c) => c.beast && c.beast.stage >= 5, rq: "Perfect Jinchuriki (beast stage 5)", st: ["cha", "nin"] },
  { j: "Night Guy", d: "You open the eighth Gate for one single punch. It will probably kill you.", req: (c) => c.gates >= 7, rq: "Seven Gates opened", st: ["tai", "spd"] },
  { j: "Flying Thunder God", d: "You are where your mark is, in the same moment. Nobody can get out of the way.", req: (c) => c.stats.int >= 75 && c.stats.con >= 75, rq: "Intellect and Control at S", st: ["int", "con"] },
  { j: "Chibaku Tensei", d: "You pull rocks out of the ground, until your enemy is buried in the middle of a huge ball.", req: (c) => c.eye && c.eye.rinnegan, rq: "Rinnegan", st: ["nin", "cha"] },
  { j: "Perfect Susanoo", d: "A giant in full armor, made of your chakra. Hardly anything can get through it.", req: (c) => c.eye && (c.eye.eternal || c.eye.rinnegan), rq: "Eternal Mangekyo Sharingan", st: ["gen", "cha"] },
  { j: "Truth-Seeking Orbs", d: "Black balls made of all natures at once. Whatever they touch turns to dust.", req: (c) => c.sixPaths, rq: "Six Paths power", st: ["cha", "con"] },
  { j: "Lightning Style: Kirin", d: "You make a thunderstorm, and let its lightning strike.", req: (c) => c.natures.includes("Lightning") && c.stats.nin >= 75, rq: "Lightning nature + Ninjutsu at S", st: ["nin", "int"] },
  { j: "Rasenshuriken", d: "A Rasengan with wind in it. It cuts everything that it touches into tiny pieces.", req: (c) => c.natures.includes("Wind") && c.stats.nin >= 75 && c.jutsu.includes("Rasengan"), rq: "Wind nature + Rasengan + Ninjutsu at S", st: ["nin", "con"] },
  { j: "Wood Style: True Thousand Hands", d: "A wooden statue as large as a mountain, with a thousand arms.", req: (c) => c.natures.includes("Wood Release"), rq: "Wood Release bloodline", st: ["cha", "nin"] },
  { j: "Reaper Death Seal", d: "You call the Death God. He takes the soul of your enemy, and yours as well.", req: (c) => c.specialty === "fuin" || c.stats.int >= 88, rq: "Fuinjutsu Master, or Intellect at SS", st: ["int", "con"] },
  { j: "Edo Tensei", d: "You bring somebody back from the dead, who has to fight for you. A living person has to be sacrificed for it.", req: (c) => eraIndex(c) >= 1 && (c.specialty === "fuin" || (c.stats.int >= 75 && c.stats.con >= 75)), rq: "Founding era or later + Fuinjutsu Master, or Intellect and Control at S", st: ["int", "con"] },
  { j: "All-Killing Ash Bones", d: "A bone of the Otsutsuki. Whatever it hits turns to dust.", req: (c) => c.sixPaths && power(c) >= 90, rq: "Six Paths power + power SS", st: ["cha", "con"] },
  { j: "Fire Style: Majestic Destroyer Flame", d: "Fire, oil and wind together. It can burn down a whole valley.", req: (c) => c.natures.includes("Fire") && c.stats.nin >= 75, rq: "Fire nature + Ninjutsu at S", st: ["nin", "cha"] },
];

export const canPursue = (c, l) => { try { return l.req(c); } catch (e) { return false; } };


/* categories, for the battle menu and the jutsu list */
export function moveCat(m) {
  if (!m) return { t: "Technique", c: "#aab3c0" };
  if (m.tier >= 6) return { t: "LEGENDARY", c: "#dCA84a" };
  if (m.kind === "heal") return { t: "Healing", c: "#63b972" };
  if (m.kind === "buff") return { t: m.eff === "sage" || m.eff === "baryon" ? "Transformation" : m.eff === "def" ? "Defense" : m.eff === "evade" ? "Evasion" : "Support", c: "#4a8fd6" };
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
    { t: "The Bridge Builder", i: "You are protecting a bridge builder on his way to the Land of Waves. In front of you there is a puddle on the road, although it has not rained for a week. Two shinobi are hiding in it.", c: { q: "They do not know that you have noticed them. What do you do?", a: [{ t: "Attack first", stat: "spd", dc: 30, g: "You hit them before they could move.", b: "You attacked too early, and they were ready for it." }, { t: "Send the client away", stat: "int", dc: 30, g: "The client is safe, and you can fight.", b: "The client was too afraid to move." }] }, e: "thug", pay: [18000, 34000] },
    { t: "Mountain Pass Thieves", i: "Three caravans have been robbed on this road within a month. You have found the camp of the robbers, and it is getting dark.", c: { q: "There are twelve of them.", a: [{ t: "Attack at night", stat: "spd", dc: 28, g: "You caught the guards before anybody could shout.", b: "You stepped on a wire, and the whole camp woke up." }, { t: "Draw their leader away from the camp", stat: "gen", dc: 28, g: "Your illusion led him into the forest, alone.", b: "He brought four men along." }] }, e: "bandit", pay: [14000, 28000] },
    { t: "The Relief Convoy", stake: "convoy", i: "You are bringing grain to four towns that have nothing to eat. The robbers in this area know about it.", c: { q: "Twenty of them are waiting where the road crosses the river.", a: [{ t: "Attack them before the carts arrive", stat: "tai", dc: 32, g: "You went ahead and drove them off, and the carts could cross the river.", b: "Some of them had hidden somewhere else, and attacked the carts." }, { t: "Take another road", stat: "int", dc: 30, g: "It took two days longer, and nobody attacked you.", b: "Other robbers were waiting on that road." }] }, e: "bandit", pay: [9000, 20000] },
    { t: "The Shrine That Screams", i: "The people of a village say that their shrine screams at night. Behind the altar you find a Genin from another village, who is hiding explosive tags in the walls.", c: { q: "He has seen you, and reaches for a scroll.", a: [{ t: "Run at him", stat: "tai", dc: 30, g: "You reached him before he had finished his seal.", b: "His seal exploded in front of you." }, { t: "Talk to him", stat: "int", dc: 30, g: "You told him that you know which village he comes from, and he hesitated.", b: "He did not listen to you." }] }, e: "genin", pay: [16000, 30000] },
  ],
  B: [
    { t: "Supply Depot Sabotage", i: "The enemy keeps its supplies here. There are four guards, and a Chunin who does not sleep well.", c: { q: "The fuel is stacked at the east wall.", a: [{ t: "Set fire to it, and wait for them", stat: "nin", dc: 48, g: "Everything is burning, and they came out one by one.", b: "Your tags did not work, and somebody gave the alarm." }, { t: "Kill the Chunin first", stat: "spd", dc: 48, g: "The Chunin did not even wake up.", b: "A floorboard creaked, and the Chunin is awake now." }] }, e: "chunin", pay: [45000, 95000] },
    { t: "The Informant", i: "Somebody in another village has been giving information to yours. They have found out about it, and a hunter-nin is looking for him.", c: { q: "The hunter-nin is between you and the hiding place.", a: [{ t: "Go over the roofs", stat: "spd", dc: 50, g: "You came from above, and nobody saw you.", b: "A tile broke, and they heard you." }, { t: "Draw them to the canal", stat: "int", dc: 50, g: "They followed you, and you had the better position there.", b: "They noticed that it was a trap." }] }, e: "hunter", pay: [50000, 110000] },
    { t: "The Envoy's Road", stake: "envoy", i: "Somebody from your village is going to another village to prevent a war. You are the guard. There are people who want this war.", c: { q: "They are waiting in the pass, and you have noticed them just in time.", a: [{ t: "Stand in front of the envoy", stat: "con", dc: 50, g: "The first blade hit you and not the envoy.", b: "You were a moment too late." }, { t: "Attack them first", stat: "spd", dc: 52, g: "You reached them before they had given the signal.", b: "There were more of them behind the hill." }] }, e: "hunter", pay: [30000, 60000] },
    { t: "The Puppet Workshop", i: "A craftsman makes puppets out of dead people and sells them. His workshop is full of them, and all of them are standing up.", c: { q: "He controls them from above, with threads of chakra.", a: [{ t: "Cut the threads", stat: "con", dc: 52, g: "Half of the puppets fell down.", b: "You cut the wrong threads, and all of the puppets are moving now." }, { t: "Attack the craftsman", stat: "tai", dc: 52, g: "You got past the puppets and reached him.", b: "Three puppets stood in your way." }] }, e: "puppet", pay: [55000, 120000] },
  ],
  A: [
    { t: "Blade of the Mist", i: "One of the Seven Swordsmen of the Mist has left his village, and kills people from yours for money. He is waiting for you on the water, and it is getting foggy.", c: { q: "You cannot see anything, and he knows this place.", a: [{ t: "Blow the fog away", stat: "nin", dc: 68, g: "The fog is gone, and you can see him.", b: "It cost you a lot of chakra, and the fog came back." }, { t: "Close your eyes and listen", stat: "int", dc: 68, g: "You heard him coming.", b: "You did not hear him, and he cut your shoulder." }] }, e: "swordsman", pay: [140000, 280000] },
    { t: "The Ceasefire Courier", stake: "courier", i: "Two other countries are at war, and both of them want it to end. You are bringing the offer to both commanders, and have to cross the front for it.", c: { q: "Both armies shoot at everything that moves between them.", a: [{ t: "Go there in secret", stat: "nin", dc: 70, g: "Nobody saw you before you were standing in the tent of the commander.", b: "Somebody saw you." }, { t: "Walk across with a white flag, and talk to them", stat: "int", dc: 72, g: "Nobody shot at you.", b: "One of the armies shot at you." }] }, e: "missing", pay: [80000, 140000] },
    { t: "Bloodline Recovery", i: "Somebody has stolen blood from a clan of your village, in order to copy its kekkei genkai. A very strong shinobi is bringing it over the mountains.", c: { q: "He will soon be at the bridge. Where do you want to stop him?", a: [{ t: "Destroy the bridge", stat: "nin", dc: 70, g: "He fell with the bridge, and was hurt.", b: "He was across before you were ready." }, { t: "Wait for him in the forest", stat: "spd", dc: 70, g: "You reached him before he could draw his sword.", b: "He had felt your chakra from far away." }] }, e: "missing", pay: [160000, 320000] },
  ],
  S: [
    { t: "The Akatsuki", i: "Two members of the Akatsuki have come into the country. One of them has stayed behind to stop you.", c: { q: "Do you want to fight from far away, or from close by?", a: [{ t: "From far away", stat: "nin", dc: 82, g: "He had to come to you.", b: "That was exactly what he had wanted." }, { t: "From close by", stat: "spd", dc: 82, g: "He had no time to make a single seal.", b: "It was a trap." }] }, e: "akatsuki", pay: [350000, 800000] },
    { t: "The Vessel", i: "A jinchuriki at the border has lost control. The village wants you to stop the beast, and has not said anything about the person.", c: { q: "The host is still alive in there.", a: [{ t: "Attack the seal", stat: "con", dc: 84, g: "You hit the seal in the right place.", b: "The chakra burned your hand, and you missed the seal." }, { t: "Attack with everything that you have", stat: "nin", dc: 84, g: "The beast could not hold out against it.", b: "The beast survived it, and has become stronger." }] }, e: "jin", pay: [400000, 900000] },
    { t: "Beast Without a Host", i: "A tailed beast broke out of its seal three days ago, and has destroyed a whole town.", c: { q: "It is as large as a hill.", a: [{ t: "Draw a seal while you are fighting", stat: "con", dc: 86, g: "You finished the seal while the beast was running toward you.", b: "The beast stepped on the seal, and it broke." }, { t: "Attack it from the front", stat: "cha", dc: 86, g: "You held out against it.", b: "It threw you through a wall of rock." }] }, e: "beastRaw", pay: [500000, 1100000] },
  ],
};

/* one line for the mission board: what kind of work it is, and what it pays */
const WORK = { D: "Errands and small troubles in the village. It is done at once, without a fight.", C: "Work outside the walls: people who need help, and bandits.", B: "Work that other villages would like to stop.", A: "Work that can begin a war, or end one. It is very dangerous.", S: "Only very few people can do this work and survive." };
export const boardLine = (k) => { const p = STORIES[k].map((s) => s.pay).filter(Boolean); const yen = (n) => "¥" + n.toLocaleString("en-US"); return WORK[k] + " Pays " + (p.length ? yen(Math.min(...p.map((x) => x[0]))) + " to " + yen(Math.max(...p.map((x) => x[1]))) : "¥4,000 to ¥12,000") + "."; };
/* contracts of a missing-nin that are one fight. The others are in data/crimes.js. ok: when there is such work */
/* how dangerous a contract is, in the words that stand on every page */
export const RISK = { Low: "Low risk", Mid: "Some risk", High: "High risk" };
export const CRIME_LINE = { Low: "Debts, untaxed salt, things that have to disappear. Pays ¥15,000 to ¥50,000.", Mid: "Registers, storehouses and garrisons, at night. Pays ¥45,000 to ¥210,000.", High: "Work that somebody else has already failed at. Pays ¥130,000 to ¥600,000 and more." };
export const CRIME_STORIES = {
  Low: [{ t: "Convoy Robbery", i: "A merchant has two guards, and will not report it, because his goods are illegal.", e: "thug", pay: [18000, 50000] }, { t: "Records House", i: "Somebody wants a list of births to disappear.", e: "genin", pay: [20000, 48000] }],
  Mid: [{ t: "The Advisor", i: "The advisor of a lord lives behind a high wall, and a Chunin guards him.", e: "chunin", pay: [70000, 190000] }, { t: "Forbidden Scroll", i: "A sealed scroll in the archive of a village. A hunter-nin will be waiting for you when you come out.", e: "hunter", pay: [80000, 210000] }],
  High: [{ t: "Silence the Squad", i: "An ANBU squad has been looking for you for two years, and has found you.", e: "hunter", pay: [200000, 600000] }, { t: "Take the Vessel", ok: (c) => c.year >= 985 && c.year <= 1000 && !c.noStory, i: "The Akatsuki want this tailed beast, and you are the one who is closest to it.", e: "jin", pay: [400000, 1000000] }],
};


export const SUMMONS = ["Toads of Mount Myoboku", "Snakes of Ryuchi Cave", "Slugs of Shikkotsu Forest", "War Hawks", "Ninken Hounds", "Monkeys of the Deep Valley", "Crows of the Black Pine", "Weasels of the Blade Wind", "Ox of the Iron Plain", "Spiders of the Hollow"];

export const SAGE_TYPES = { "Toads of Mount Myoboku": "Toad Sage Mode", "Snakes of Ryuchi Cave": "Snake Sage Mode", "Slugs of Shikkotsu Forest": "Slug Sage Mode" };

export const GATES = ["Gate of Opening", "Gate of Healing", "Gate of Life", "Gate of Pain", "Gate of Limit", "Gate of View", "Gate of Wonder", "Gate of Death"];

export { F_NAMES, M_NAMES } from "./names.js";


export const SURNAMES = ["Tanaka", "Morino", "Kurosawa", "Shirogane", "Hayashi", "Kirigaya", "Amemori", "Tsukino", "Watanabe", "Hoshino", "Fujimoto", "Nakamura", "Ishikawa", "Aoyama", "Kagami", "Sumeragi", "Ikeda", "Matsuda", "Onodera", "Saito", "Takahashi", "Ueda", "Yamashita", "Nishimura", "Okabe", "Sakurai", "Tachibana", "Miyamoto", "Kondo", "Arakawa", "Hasegawa", "Kuroda", "Maeda", "Shimizu", "Toyoda", "Yoshida",
  "Asano", "Chiba", "Endo", "Fukuda", "Goto", "Hamada", "Harada", "Hirano", "Hirata", "Igarashi", "Imai", "Iwasaki", "Kaneko", "Kawaguchi", "Kimura", "Kinoshita", "Kojima", "Kubota", "Matsumoto", "Miura", "Mizuno", "Murakami", "Nagai", "Nakajima", "Nakayama", "Nishida", "Noguchi", "Ogawa", "Okada", "Otsuka", "Sasaki", "Sugawara", "Sugiyama", "Takeda", "Tamura", "Uchida", "Ueno", "Yamada", "Yamaguchi", "Yokoyama"];

export const PERS = ["hot-headed", "quiet", "arrogant", "loyal", "lazy but brilliant", "obsessive", "cheerful", "cold", "reckless", "calculating"];

export const WANDERING = ["Kurama", "Fuma", "Shimura", "Tsuchigumo", "Chinoike", "Iburi", "Wagarashi", "Kedouin", "Ryu", "Hagoromo remnants", "Ame outcasts", "Jugo's kin"];
