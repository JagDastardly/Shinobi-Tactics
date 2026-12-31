/* Enemies, eras and every named shinobi */
import "./training.js"; /* load order: keep this line first */
import { lvlOf } from "../world/calendar.js";
import { tidy } from "../core/text.js";
import { early } from "../core/oldwords.js";
import { fightsFor, rosterOf } from "../core/clanfolk.js";
import { VILLAGES } from "./villages.js";
import { onPast } from "../core/made.js";
import { MOVES } from "./jutsu.js";
import { namedVillage } from "../world/named.js";
import { CHRON_CAT, chron, chronById, echo } from "../world/chronicle.js";
import { thanks, whoMinds } from "../world/grief.js";
import { attachDeathViews, chainStart, surnameOf, vendettaStart } from "../world/consequences.js";
import { addTitle, calledIn, handOverSeat, namedTitle, villageExists } from "../world/kagelines.js";
import { P, R, RANKS, cl, money, pick, randName, roll, rr, clanName } from "../core/helpers.js";
import { keepFor, stay } from "../core/ids.js";
import { isPlayerNamed } from "../world/court.js";


/* ============================ ENEMIES ============================ */
/* what people call an animal. They do not have names of their own unless somebody gave them one */
const WILD = ["Gray Wolf", "Black Wolf", "Scarred Wolf", "Old Wolf", "Red Wolf", "One-Eared Wolf", "Mountain Wolf", "Hungry Wolf"];
const animal = (...a) => ({ ...EN(...a), called: WILD });
export const EN = (name, title, lvl, spd, nature, moves, desc) => ({ name, title, lvl, spd, nature, moves, desc });

/* moves: [name, damageFactor(x enemy attack), kind, ...] — 0 factor = support move */
export const ENEMIES = {
  classmate: EN("Academy Rival", "Classmate", 15, 10, null, [["Clumsy Punch", 1.0, "tai"], ["Kunai Toss", 1.15, "tai"]], "Somebody from your class. You have trained against each other many times."),
  bandit: EN("Bandit Chief", "Roadside scum", 30, 8, null, [["Cleaver Swing", 1.2, "tai"], ["Dirty Throw", 0.95, "tai"], ["Rally the Gang", 0, "buff"]], "He is big and loud, and is used to fighting farmers who have no weapons."),
  thug: EN("Hired Blade", "Ronin", 34, 14, null, [["Iaido Cut", 1.3, "tai"], ["Sweeping Slash", 1.0, "tai"], ["Read the Stance", 0, "buff"]], "He fights for whoever pays him this week."),
  genin: EN("Enemy Genin", "Border scout", 38, 16, "Earth", [["Kunai Barrage", 1.0, "tai"], ["Earth Style: Mud Wall", 0, "guard"], ["Rock Fist", 1.3, "nin"]], "As old as you are, and just as afraid."),
  chunin: EN("Enemy Chunin", "Squad leader", 50, 22, "Water", [["Water Bullet", 1.25, "nin"], ["Hiding in Mist", 0, "buff"], ["Kunai Flurry", 1.0, "tai"]], "He has a lot of experience, and waits for your mistakes."),
  hunter: EN("Hunter-nin", "Masked tracker", 60, 34, "Lightning", [["Lightning Needle", 1.2, "nin"], ["Silent Killing", 1.4, "tai"], ["Tracking Seal", 0, "buff"]], "Wears a mask, and does not talk to anybody he is hunting."),
  puppet: EN("Puppet Master", "Poison craftsman", 64, 26, null, [["Hidden Blade Barrage", 1.25, "tai"], ["Poison Senbon", 1.05, "nin"], ["Ten Puppet Guard", 0, "guard"]], "He never fights himself. His ten puppets do."),
  swordsman: EN("Mist Swordsman", "Blade of the Seven", 70, 30, "Water", [["Executioner's Arc", 1.35, "tai"], ["Hidden Mist Jutsu", 0, "buff"], ["Water Dragon Bullet", 1.2, "nin"]], "He has a sword that is longer than you are tall."),
  missing: EN("S-rank Missing-nin", "Bingo Book, top page", 78, 40, "Fire", [["Great Fire Annihilation", 1.35, "nin"], ["Silent Killing", 1.2, "tai"], ["Killing Intent", 0, "buff"]], "Every village wants this one dead."),
  akatsuki: EN("Akatsuki Operative", "Akatsuki", 84, 44, "Earth", [["Detonating Clay", 1.35, "nin"], ["Iron Sand Wave", 1.15, "nin"], ["Absorption Barrier", 0, "guard"]], "The Akatsuki always travel in pairs. You have only found one of them."),
  jin: EN("Enemy Jinchuriki", "Vessel", 92, 46, "Chakra", [["Tailed Beast Bomb", 1.3, "nin"], ["Chakra Arms", 1.1, "tai"], ["Version Two Cloak", 0, "buff"]], "A tailed beast is sealed inside, and its red chakra comes out in a fight."),
  jonin: EN("Enemy Jonin", "Elite", 66, 30, "Wind", [["Wind Style: Pressure Damage", 1.25, "nin"], ["Shadow Clone Feint", 0, "buff"], ["Chakra Blade", 1.15, "tai"]], "An experienced shinobi who teaches students."),
  guard: EN("Kage's Guard", "Personal guard", 74, 36, "Lightning", [["Lightning Style: False Darkness", 1.3, "nin"], ["Guard Formation", 0, "guard"], ["Iaido Draw", 1.2, "tai"]], "One of the people who have been chosen to protect the Kage."),
  beast: animal("Wild Beast", "Border beast", 48, 26, null, [["Goring Charge", 1.3, "tai"], ["Maul", 1.1, "tai"], ["Howl", 0, "buff"]], "It is larger than others of its kind, and hungry."),
  samurai: EN("Samurai", "Land of Iron", 70, 32, null, [["Chakra Blade Draw", 1.35, "tai"], ["Mountain Stance", 0, "guard"], ["Cross Cut", 1.15, "tai"]], "A samurai does not use any jutsu. His sword cuts through chakra."),
  kage: EN("Rival Kage", "The hat", 94, 52, "Lightning", [["Kirin", 1.35, "nin"], ["Lightning Armor", 0, "buff"], ["Guillotine Drop", 1.2, "tai"]], "The strongest shinobi of a whole village."),
  /* named, because enemyFighter hands anything unnamed a randName() — which meant
     you tracked down the Nine-Tails and fought a jinchuriki called Kenji Mori. */
  /* the Warden of the Iron Vault. Kage-level, and has never lost a prisoner */
  warden: { ...EN("Kurogane J\u016bz\u014d", "Warden of the Iron Vault", 95, 50, "Earth", [["Nine-Ring Iron Seal", 1.4, "nin"], ["Chakra Severance", 1.25, "tai"], ["The Deep Closes", 0, "guard"]], "He has guarded the lowest floor for thirty years, and nobody has ever got past him."), named: true },
  beastRaw: { ...EN("Rampaging Beast", "Tailed Beast", 90, 30, "Chakra", [["Tailed Beast Bomb", 1.35, "nin"], ["Tail Sweep", 1.15, "tai"], ["Chakra Roar", 1.0, "nin"]], "A tailed beast without a host. It attacks everything that moves."), named: true },
};



/* ============================ ERAS ============================ */
export const ERAS = [
  { id: "warring", n: "The Warring States Period", yr: "850\u2013889 AH", war: "The Clan Wars",
    t: { school: "the clan training yard", grad: "your first battle", gradPass: "You came back from your first battle. The clan counts you a fighter now.",
         exam: "the clan head's judgment", examPass: "The clan head named you a Warrior in front of everyone.", jonin: "elevation to Clan Elite", joninPass: "The clan head hands you a war banner of your own.",
         anbu: "nothing of the kind exists yet", anbuName: "Hidden Blade", squad: "War band", sensei: "war-band veteran", council: "the clan elders", body: "the clan council" },
    d: "There are no hidden villages yet. The clans fight for whichever lord pays them, and their children fight as well.",
    hideVillages: true, warChance: 32, warLen: [3, 6],
    ranks: ["Child", "Clan Apprentice", "Foot Soldier", "Warrior", "Clan Elite", "Clan Captain", "Clan Head"],
    kage: "Clan Head", foundBonus: true,
    pool: ["thug", "genin", "chunin"] },
  { id: "founding", turn: "Clans that have fought for generations begin to live behind the same walls. The first village has a Kage.", n: "The Founding Era", yr: "890\u2013926 AH", war: "The Unification Campaigns",
    t: { school: "the newly built Academy", grad: "the first graduation exam the village has ever held", gradPass: "You are one of the first Genin the village has ever had.",
         exam: "the first Chunin Exams", examPass: "You are a Chunin now. The rank is so new that hardly anybody knows what it means." },
    d: "The Senju and the Uchiha have made peace and founded the first hidden village. The other countries are founding theirs now.",
    warChance: 22, warLen: [2, 5], foundBonus: true,
    pool: ["genin", "chunin", "hunter"] },
  { id: "sannin", turn: "The villages are strong enough to fight each other now, and they argue about their borders.", n: "The Era of the Great Ninja Wars", yr: "927\u2013968 AH", war: "The Second Great Ninja War",
    d: "The First and the Second Great Ninja War. Both Senju brothers die in the first one, and three students of the Third Hokage become famous in the second.",
    a: "The First and the Second Great Ninja War. The first one lasts for thirteen years, and much of the second is fought in small countries that have nothing to do with it.",
    own: { n: "The Age of the First Villages", war: "None that is certain", warChance: 22, turn: "The villages are a generation old, and strong enough to fight each other.", d: "The villages are a generation old, and strong enough to fight each other. Whether they do depends on what happens between them." },
    warChance: 26, warLen: [3, 6],
    pool: ["chunin", "hunter", "swordsman"] },
  { id: "third", turn: "The villages are at war again, only a short time after the last peace.", n: "The Third Great Ninja War", yr: "969\u2013973 AH", war: "The Third Great Ninja War",
    d: "Four years of war, soon after the last one. Children are sent to the front, and a Jonin called Minato Namikaze becomes famous.",
    a: "Four years of war, soon after the last one. The villages do not have enough shinobi left, and send children to the front.",
    own: { n: "The Third Generation", war: "None that is certain", warChance: 22, turn: "The grandchildren of the founders are the Jonin of their villages now.", d: "The grandchildren of the founders are the Jonin of their villages now. They know the other countries from missions, and not only from stories." },
    warChance: 45, warLen: [4, 7],
    pool: ["hunter", "swordsman", "missing"] },
  { id: "naruto", turn: "There is peace between the villages. Everybody counts how many shinobi the others have left.", n: "The Interwar Period", yr: "974\u20131000 AH", war: "The Fourth Great Ninja War",
    d: "In 983 the Nine-Tails attacks Konohagakure. Later the Akatsuki begin to capture the tailed beasts, and that leads to the Fourth Great Ninja War.",
    own: { n: "The Age of Contracts", war: "None that is certain", warChance: 18, turn: "Most shinobi earn their living with missions for merchants and lords now.", d: "Most shinobi earn their living with missions for merchants and lords now. The villages compete for the same clients, and that is how most quarrels between them begin." },
    warChance: 16, warLen: [2, 3], allied: true,
    pool: ["missing", "akatsuki", "jin"], bosses: ["kabuto", "obito", "madaraRe", "kaguya"] },
  { id: "boruto", turn: "There are trains and phones now, and the villages work together.", n: "The New Era", yr: "1001 AH onward", war: "The Otsutsuki Incursion",
    d: "There are trains and phones, and the villages have been at peace for years. The next enemy is not from this world.",
    a: "There are trains and phones, and the villages have been at peace for years. Many people ask what shinobi are still needed for.",
    own: { war: "None that is certain", d: "There are trains and phones, and news reaches every country on the same day. Many people ask what shinobi are still needed for." },
    warChance: 14, warLen: [2, 3], allied: true,
    pool: ["akatsuki", "jin", "kage"], bosses: ["delta", "koji", "jigen", "momoshiki"] },
];

export const ERA_TERMS = {
  school: "the Academy", grad: "the graduation exam", gradPass: "You are a Genin now, and have your own headband.",
  exam: "the Chunin Exams", examPass: "You are a Chunin now, and may lead a squad.",
  jonin: "Jonin nomination", joninPass: "The Kage handed you a Jonin vest personally.",
  anbu: "the ANBU summons", anbuName: "ANBU Black Ops", squad: "Squad", sensei: "jonin-sensei", council: "the council", body: "the council",
};

/* how an age is described: with the people of the story, or without them */
export const eraSays = (c, E) => { const e = E || eraOf(c); return (c && c.noStory && e.a) || e.d; };
onPast((put) => ERAS.forEach((e) => Object.entries(e.own || {}).forEach(([k, v]) => { put(e, k, v); if (k === "d") put(e, "a", null); })));
export const eraOf = (c) => ERAS.find((e) => e.id === c.era) || ERAS[4];

export const TT = (c, k) => ((eraOf(c).t || {})[k]) || ERA_TERMS[k];

/* a small child is a child, whatever stands in the register */
export const rankShown = (c) => (!c.rank && c.rankName === "Civilian" && c.age < 13 ? "Child" : c.rankName);
export const rankLabel = (c, i) => (eraOf(c).ranks || RANKS)[i];


/* ============================ NAMED SHINOBI ============================ */
export const N = (name, title, lvl, spd, nature, desc, mv, sig) => ({ name, title, lvl, spd, nature, desc, moves: mv, sig, named: true });

export const NAMED = {
  /* Warring States */
  madara: N("Madara Uchiha", "Head of the Uchiha", 102, 50, "Fire", "The head of the Uchiha, and the strongest of his time. Only Hashirama has ever beaten him.", [["Susanoo: Yasaka Beads", 1.35, "nin"], ["Fire Style: Majestic Destroyer Flame", 1.2, "nin"], ["Complete Susanoo", 0, "guard"]], "Susanoo: Yasaka Beads"),
  hashirama: N("Hashirama Senju", "God of Shinobi", 100, 44, "Wood Release", "The First Hokage. He would rather make friends with you than fight, and nobody is stronger than he is.", [["Wood Style: True Thousand Hands", 1.35, "nin"], ["Sage Art: Wood Dragon", 1.2, "nin"], ["Wood Regeneration", 0, "buff"]], "Wood Style: True Thousand Hands"),
  tobirama: N("Tobirama Senju", "The Second", 92, 54, "Water", "The Second Hokage. He invented many of the techniques that the village uses today, and does not trust the Uchiha.", [["Water Style: Grand Waterfall Flow", 1.25, "nin"], ["Flying Thunder God", 1.35, "tai"], ["Shadow Clone Jutsu", 0, "buff"]], "Flying Thunder God"),
  izuna: N("Izuna Uchiha", "Madara's brother", 88, 50, "Fire", "The younger brother of Madara, and nearly as strong.", [["Mirror Heaven Illusion", 1.2, "gen"], ["Fire Style: Dragon Flame Bomb", 1.25, "nin"], ["Sharingan Read", 0, "buff"]], "Mirror Heaven Illusion"),
  butsuma: N("Butsuma Senju", "Senju patriarch", 80, 30, "Earth", "The head of the Senju, and Hashirama's father. He has lost two of his sons in the war and goes on fighting.", [["Earth Style: Mountain Uplift", 1.25, "nin"], ["Iron Fist", 1.1, "tai"], ["Battle Formation", 0, "buff"]], "Earth Style: Mountain Uplift"),
  /* Founding */
  mu: N("Mu", "Second Tsuchikage", 90, 46, "Dust Release", "He is wrapped in bandages and can split into two people, and nobody can feel the chakra of either of them.", [["Dust Style: Primitive World", 1.35, "nin"], ["Fission Split", 0, "buff"], ["Earth Spear", 1.1, "tai"]], "Dust Style: Primitive World"),
  gengetsu: N("Gengetsu Hozuki", "Second Mizukage", 88, 44, "Water", "He is friendly, and tells you how you could beat him. His body turns into water when you hit it.", [["Steaming Danger Tyranny", 1.3, "nin"], ["Hydrification Jutsu", 0, "guard"], ["Water Gun Jutsu", 1.15, "nin"]], "Steaming Danger Tyranny"),
  onoki: N("Onoki", "Third Tsuchikage", 86, 34, "Dust Release", "He is small and old, can fly, and turns whatever he hits into dust.", [["Dust Style: Primitive World", 1.3, "nin"], ["Light-Weight Rock", 0, "buff"], ["Earth Style: Rock Fist", 1.15, "nin"]], "Dust Style: Primitive World"),
  /* Sannin era */
  hiruzen: N("Hiruzen Sarutobi", "The Professor", 92, 42, "Fire", "The Third Hokage. He knows more techniques than anybody else in the village.", [["Fire Style: Great Fire Annihilation", 1.25, "nin"], ["Summoning: Enma", 1.2, "tai"], ["Reaper Death Seal", 1.4, "nin"]], "Reaper Death Seal"),
  jiraiya: N("Jiraiya", "The Toad Sage", 92, 44, "Fire", "He behaves like a fool until he gets serious. Then he uses the power of the toads.", [["Sage Art: Goemon", 1.3, "nin"], ["Toad Sage Mode", 0, "buff"], ["Rasengan", 1.2, "nin"]], "Toad Sage Mode"),
  tsunade: N("Tsunade", "The Slug Princess", 92, 40, "Earth", "The best medic in the world. She can break a wall with one finger.", [["Chakra Enhanced Strength", 1.4, "tai"], ["Strength of a Hundred Seal", 0, "buff"], ["Summoning: Katsuyu", 1.1, "nin"]], "Strength of a Hundred Seal"),
  orochimaru: N("Orochimaru", "The Snake Sannin", 92, 46, "Wind", "He wants to learn every technique that exists, and changes his body when it becomes too old.", [["Edo Tensei", 1.3, "nin"], ["Eight Branches Attack", 1.25, "tai"], ["Shed Skin", 0, "buff"]], "Edo Tensei"),
  hanzo: N("Hanzo of the Salamander", "Lord of Amegakure", 90, 44, "Fire", "The ruler of Amegakure. He breathes poison, and gave the Sannin their name after they had survived a fight against him.", [["Poison Mist", 1.2, "nin"], ["Summoning: Ibuse", 1.3, "nin"], ["Kusarigama Sweep", 1.15, "tai"]], "Poison Mist"),
  danzo: N("Danzo Shimura", "Root", 86, 40, "Wind", "He leads the Root in secret, and does what he believes the village needs, even if it is a crime.", [["Wind Style: Vacuum Blade", 1.25, "nin"], ["Izanagi", 0, "guard"], ["Sealed Arm Release", 1.2, "nin"]], "Izanagi"),
  chiyo: N("Lady Chiyo", "Suna's puppet elder", 82, 32, null, "An old master of puppets from Sunagakure. She can move ten of them at once.", [["Ten Puppet Collection", 1.3, "tai"], ["White Secret Technique", 1.2, "nin"], ["Poison Coating", 0, "buff"]], "Ten Puppet Collection"),
  thirdRaikage: N("Ay the Third", "Unkillable", 96, 50, "Lightning", "The Third Raikage. He once fought alone against ten thousand shinobi for three days. No blade can cut his skin.", [["Hell Stab", 1.4, "tai"], ["Lightning Armor", 0, "guard"], ["Guillotine Drop", 1.2, "tai"]], "Hell Stab"),
  /* Third War */
  minato: N("Minato Namikaze", "The Yellow Flash", 96, 60, "Wind", "The Fourth Hokage. He is so fast that enemies had been ordered to run away from him.", [["Flying Thunder God", 1.35, "tai"], ["Rasengan", 1.3, "nin"], ["Marking Seal", 0, "buff"]], "Flying Thunder God"),
  sakumo: N("Sakumo Hatake", "The White Fang", 88, 52, "Lightning", "The father of Kakashi, and as well known as the Sannin. He died after the village had blamed him for a mission that failed because he had saved his team instead.", [["Chakra Flow Blade", 1.35, "tai"], ["White Light Slash", 1.2, "tai"], ["Battle Focus", 0, "buff"]], "Chakra Flow Blade"),
  kakashiYoung: N("Kakashi Hatake", "Teen prodigy", 78, 48, "Lightning", "A Jonin at the age of thirteen. He believes in rules, and not in friends.", [["Lightning Style: Lightning Blade", 1.3, "nin"], ["Copy Wheel Eye", 0, "buff"], ["Kunai Flurry", 1.1, "tai"]], "Lightning Style: Lightning Blade"),
  guyYoung: N("Might Guy", "Konoha's green beast", 80, 52, null, "The best at taijutsu in his year. He counts how often he has won against Kakashi.", [["Front Lotus", 1.35, "tai"], ["Gate of Life", 0, "buff"], ["Leaf Whirlwind", 1.1, "tai"]], "Front Lotus"),
  ay: N("Ay the Fourth", "Fourth Raikage", 92, 56, "Lightning", "The Fourth Raikage. Nobody can run faster than he does in his armor of lightning.", [["Lightning Release Chakra Mode", 0, "buff"], ["Liger Bomb", 1.35, "tai"], ["Guillotine Drop", 1.25, "tai"]], "Lightning Release Chakra Mode"),
  killerb: N("Killer B", "Eight-Tails jinchuriki", 92, 50, "Lightning", "The host of the Eight-Tails. He fights with seven swords and raps while he does it.", [["Lariat", 1.3, "tai"], ["Seven Sword Dance", 1.25, "tai"], ["Tailed Beast Mode", 0, "buff"]], "Lariat"),
  haku: N("Haku", "The Boy in the Mask", 76, 40, "Ice Release", "He fights with mirrors of ice, and does not want to kill anybody. He does it all the same if Zabuza needs it.", [["Ice Style: Demonic Mirrors", 1.3, "nin"], ["Ice Style: Thousand Needles", 1.2, "nin"], ["Thousand Flying Water Needles", 1.15, "nin"]], "Ice Style: Demonic Mirrors"),
  zabuza: N("Zabuza Momochi", "Demon of the Hidden Mist", 78, 44, "Water", "One of the Seven Swordsmen. As a child he killed all of the students who were taking the Academy's last exam.", [["Silent Killing", 1.35, "tai"], ["Hiding in Mist", 0, "buff"], ["Water Style: Water Dragon Bullet", 1.2, "nin"]], "Silent Killing"),
  kisame: N("Kisame Hoshigaki", "Tailless tailed beast", 88, 44, "Water", "One of the Seven Swordsmen, and a member of the Akatsuki. His sword eats chakra.", [["Water Style: Exploding Shark Bomb", 1.3, "nin"], ["Samehada Shave", 1.25, "tai"], ["Water Prison Dome", 0, "guard"]], "Water Style: Exploding Shark Bomb"),
  obitoYoung: N("Obito Uchiha", "Late for everything", 74, 40, "Fire", "He comes too late to everything because he helps old people on the way.", [["Fire Style: Fireball Jutsu", 1.2, "nin"], ["Sharingan Read", 0, "buff"], ["Kunai Rush", 1.1, "tai"]], "Fire Style: Fireball Jutsu"),
  /* Naruto era */
  kakashi: N("Kakashi Hatake", "The Copy Ninja", 88, 50, "Lightning", "He has copied more than a thousand techniques with his Sharingan, and reads novels at work.", [["Lightning Style: Lightning Blade", 1.3, "nin"], ["Kamui", 0, "buff"], ["Water Style: Water Dragon Bullet", 1.2, "nin"]], "Lightning Style: Lightning Blade"),
  guy: N("Might Guy", "Konoha's beautiful green beast", 90, 54, null, "He uses neither ninjutsu nor genjutsu, and can open all eight Gates.", [["Morning Peacock", 1.3, "tai"], ["Gate of Wonder", 0, "buff"], ["Evening Elephant", 1.35, "tai"]], "Morning Peacock"),
  naruto: N("Naruto Uzumaki", "Nine-Tails jinchuriki", 97, 56, "Wind", "The host of the Nine-Tails, which is his friend now. He fights together with hundreds of clones.", [["Rasenshuriken", 1.35, "nin"], ["Kurama Chakra Mode", 0, "buff"], ["Tailed Beast Rasengan", 1.3, "nin"]], "Rasenshuriken"),
  sasuke: N("Sasuke Uchiha", "The last Uchiha", 96, 56, "Lightning", "The last of the Uchiha. He has the Eternal Mangekyo Sharingan, and wants to change the world of the shinobi.", [["Lightning Style: Kirin", 1.35, "nin"], ["Susanoo", 0, "guard"], ["Amaterasu", 1.3, "nin"]], "Lightning Style: Kirin"),
  sakura: N("Sakura Haruno", "Tsunade's student", 84, 44, "Earth", "A student of Tsunade. She is an excellent medic, and as strong as her teacher.", [["Chakra Enhanced Strength", 1.35, "tai"], ["Strength of a Hundred Seal", 0, "buff"], ["Mystical Palm Jutsu", 0, "buff"]], "Strength of a Hundred Seal"),
  itachi: N("Itachi Uchiha", "Clan killer", 94, 52, "Fire", "He killed his own clan. Whoever looks into his eyes is caught in a genjutsu.", [["Tsukuyomi", 1.3, "gen"], ["Amaterasu", 1.35, "nin"], ["Susanoo", 0, "guard"]], "Tsukuyomi"),
  pain: N("Pain", "Leader of Akatsuki", 95, 48, "Chakra", "Six dead bodies that are moved by one person. One of them can push everything away and pull it closer.", [["Almighty Push", 1.3, "nin"], ["Chibaku Tensei", 1.4, "nin"], ["Preta Path Absorption", 0, "guard"]], "Chibaku Tensei"),
  konan: N("Konan", "God's Angel", 84, 44, "Wind", "Her body is made of paper, and she can turn it into millions of explosive tags.", [["Paper Ocean of Tags", 1.35, "nin"], ["Paper Shuriken", 1.15, "tai"], ["Paper Body", 0, "guard"]], "Paper Ocean of Tags"),
  deidara: N("Deidara", "The bomber from Iwagakure", 84, 46, "Explosion Release", "He makes bombs out of clay with the mouths in his hands, and thinks that explosions are art.", [["Explosion Style: Detonating Clay", 1.35, "nin"], ["C2 Dragon", 1.25, "nin"], ["Clay Clone", 0, "buff"]], "Explosion Style: Detonating Clay"),
  sasori: N("Sasori of the Red Sand", "Puppet master", 86, 42, null, "He made himself into a puppet so that he would never grow old. All of his blades are poisoned.", [["Red Secret Technique", 1.35, "tai"], ["Poison Senbon Rain", 1.2, "nin"], ["Iron Sand Shield", 0, "guard"]], "Red Secret Technique"),
  hidan: N("Hidan", "Immortal zealot", 76, 40, null, "He cannot die. If he gets a drop of your blood, every wound that he gives himself is yours as well.", [["Curse Ritual Scythe", 1.3, "tai"], ["Blood Circle", 0, "buff"], ["Triple Scythe Sweep", 1.15, "tai"]], "Curse Ritual Scythe"),
  kakuzu: N("Kakuzu", "The bounty collector", 86, 42, "Earth", "He has five hearts and five natures, and has to be killed five times.", [["Earth Grudge Fear", 1.3, "nin"], ["Fire Style: Searing Migraine", 1.25, "nin"], ["Iron Skin", 0, "guard"]], "Earth Grudge Fear"),
  /* the one member the game never had: half a spy, half something older than the villages */
  zetsu: N("Zetsu", "The one who watches from the ground", 74, 50, "Wood Release", "It comes out of the ground, spies for the Akatsuki, and can copy other people.", [["Spore Technique", 1.1, "nin"], ["Mayfly", 0, "guard"], ["Wood Release: Binding", 1.25, "nin"]], "Mayfly"),
  gaara: N("Gaara", "Fifth Kazekage", 88, 40, "Magnet Release", "The Fifth Kazekage. His sand protects him by itself.", [["Magnet Style: Sand Burial", 1.35, "nin"], ["Sand Shield", 0, "guard"], ["Sand Tsunami", 1.2, "nin"]], "Magnet Style: Sand Burial"),
  neji: N("Neji Hyuga", "Hyuga prodigy", 72, 46, null, "A genius of the branch house. He hits the points where your chakra flows, and closes them.", [["Eight Trigrams Sixty-Four Palms", 1.35, "tai"], ["Eight Trigrams Palm Rotation", 0, "guard"], ["Gentle Fist", 1.15, "tai"]], "Eight Trigrams Sixty-Four Palms"),
  lee: N("Rock Lee", "The hard worker", 70, 50, null, "He cannot use ninjutsu or genjutsu, and has become very strong because he trains more than anybody else.", [["Front Lotus", 1.35, "tai"], ["Gate of Life", 0, "buff"], ["Leaf Whirlwind", 1.15, "tai"]], "Front Lotus"),
  shikamaru: N("Shikamaru Nara", "Two hundred IQ", 68, 40, null, "He is lazy and very clever, and plans a fight to its end before it begins.", [["Shadow Possession", 1.1, "gen"], ["Shadow Strangle", 1.3, "gen"], ["Trap Setup", 0, "buff"]], "Shadow Possession"),
  kabuto: N("Kabuto Yakushi", "Snake sage", 90, 46, "Wind", "A medic and a spy. He has put the powers of many bloodlines into his own body.", [["Edo Tensei", 1.3, "nin"], ["Chakra Scalpel", 1.25, "tai"], ["Sage Mode", 0, "buff"]], "Edo Tensei"),
  obito: N("Obito Uchiha", "The masked man", 98, 56, "Fire", "He began the Fourth Great Ninja War, and wants to put the whole world to sleep. Attacks go through him.", [["Kamui Phase", 0, "guard"], ["Truth-Seeking Orbs", 1.35, "nin"], ["Ten-Tails Chakra Blast", 1.4, "nin"]], "Truth-Seeking Orbs"),
  madaraRe: N("Madara Uchiha", "Reanimated", 102, 54, "Fire", "Kabuto brought him back from the dead. He has the Rinnegan, and his body cannot be destroyed.", [["Susanoo: Yasaka Beads", 1.35, "nin"], ["Wood Style: True Thousand Hands", 1.3, "nin"], ["Perfect Susanoo", 0, "guard"]], "Susanoo: Yasaka Beads"),
  kaguya: N("Kaguya Otsutsuki", "The Rabbit Goddess", 110, 58, "Chakra", "The first human who had chakra. She wants all of it back.", [["All-Killing Ash Bones", 1.45, "nin"], ["Expansive Truth-Seeking Orb", 1.4, "nin"], ["Dimension Shift", 0, "guard"]], "All-Killing Ash Bones"),
  /* New Era */
  narutoAdult: N("Naruto Uzumaki", "Seventh Hokage", 100, 56, "Wind", "The Seventh Hokage. He is tired from all of the work, and still the strongest shinobi in the world.", [["Baryon Mode", 0, "buff"], ["Tailed Beast Rasenshuriken", 1.4, "nin"], ["Six Paths Sage Mode", 0, "buff"]], "Baryon Mode"),
  sasukeAdult: N("Sasuke Uchiha", "The shadow Hokage", 99, 56, "Lightning", "He protects the village from outside, and is hardly ever at home.", [["Susanoo: Yasaka Beads", 1.4, "nin"], ["Amaterasu", 1.3, "nin"], ["Rinnegan Shift", 0, "guard"]], "Susanoo: Yasaka Beads"),
  kawaki: N("Kawaki", "The vessel", 92, 50, "Chakra", "As a child he was changed so that an Otsutsuki could take over his body. He tries to prevent it.", [["Karma Absorption", 0, "guard"], ["Body Weapon Strike", 1.35, "tai"], ["Chakra Blade Arm", 1.25, "tai"]], "Body Weapon Strike"),
  boruto: N("Boruto Uzumaki", "The Hokage's son", 82, 50, "Lightning", "The son of the Seventh Hokage. He does not want to be compared with his father, and fights exactly like him.", [["Vanishing Rasengan", 1.35, "nin"], ["Lightning Style: Purple Lightning", 1.25, "nin"], ["Shadow Clone Jutsu", 0, "buff"]], "Vanishing Rasengan"),
  sarada: N("Sarada Uchiha", "Next in line", 80, 48, "Lightning", "The daughter of Sasuke and Sakura. She has the Sharingan and the strength of her mother, and wants to become Hokage.", [["Chakra Enhanced Strength", 1.3, "tai"], ["Lightning Style: Lightning Blade", 1.25, "nin"], ["Sharingan Read", 0, "buff"]], "Chakra Enhanced Strength"),
  mitsuki: N("Mitsuki", "Synthetic human", 80, 50, "Wind", "He was made in a laboratory by Orochimaru, who calls him his son.", [["Sage Transformation", 0, "buff"], ["Wind Style: Breakthrough", 1.25, "nin"], ["Snake Strike", 1.2, "tai"]], "Sage Transformation"),
  koji: N("Kashin Koji", "The masked toad sage", 92, 48, "Fire", "He uses the techniques of Jiraiya, and tells nobody why.", [["Fire Style: Flame Bullet", 1.3, "nin"], ["Toad Sage Mode", 0, "buff"], ["Rasengan", 1.25, "nin"]], "Toad Sage Mode"),
  delta: N("Delta", "Inner", 88, 52, null, "A girl with the body of a machine. She shoots beams from her hand and loses her temper quickly.", [["Absorption Beam", 1.35, "nin"], ["Reinforced Kick", 1.2, "tai"], ["Body Reboot", 0, "buff"]], "Absorption Beam"),
  jigen: N("Jigen", "The vessel of Isshiki", 104, 56, "Chakra", "He makes himself and other things tiny within a moment.", [["Shrink Rods", 1.4, "nin"], ["Sukunahikona Shift", 0, "guard"], ["Daikokuten Rod Rain", 1.35, "nin"]], "Shrink Rods"),
  /* ---- Twenty-four names the cast was missing. Twelve of eighty were women,
       and the absences were not obscure ones: Hinata, Ino, Shizune, Temari,
       Tenten, Kurenai, Anko, Mito Uzumaki who held the Nine-Tails for fifty
       years before Kushina did. They are in the rosters, the Bingo Book, the
       Village Roll, the reserves and the succession the same as anybody. ---- */
  mito: N("Mito Uzumaki", "The First's wife, first jinchuriki", 86, 34, "Water", "The wife of the First Hokage, and the first host of the Nine-Tails. Nobody knew more about seals than she did.", [["Adamantine Sealing Chains", 1.3, "nin"], ["Nine-Tails Chakra Suppression", 0, "guard"], ["Uzumaki Sealing Formula", 1.15, "nin"]], "Adamantine Sealing Chains"),
  pakura: N("Pakura", "The Hero of the Sand", 80, 46, "Scorch Release", "She turned her enemies to dust with balls of heat. Her own village betrayed her to Kirigakure for a truce, and built her a monument later.", [["Scorch Style: Incinerating Flare", 1.3, "nin"], ["Searing Palm", 1.15, "tai"], ["Heat Haze Mirage", 0, "buff"]], "Scorch Style: Incinerating Flare"),
  rin: N("Rin Nohara", "Team Minato's medic", 58, 40, "Water", "The medic of Team Minato. She looks after Kakashi and Obito.", [["Mystical Palm Jutsu", 0, "heal"], ["Water Style: Water Bullet", 1.1, "nin"], ["Field Surgery", 0, "heal"]], "Mystical Palm Jutsu"),
  yugito: N("Yugito Nii", "Two-Tails jinchuriki", 82, 58, "Fire", "The host of the Two-Tails. She trained for it since she was a small child, and can control it very well.", [["Cat Claw: Blazing Talon", 1.25, "tai"], ["Two-Tails Cloak", 0, "buff"], ["Hellcat Fireball", 1.2, "nin"]], "Cat Claw: Blazing Talon"),
  kurenai: N("Kurenai Yuhi", "Konoha's genjutsu mistress", 70, 44, "Fire", "A Jonin from Konohagakure, and one of the best at genjutsu.", [["Demonic Illusion: Tree Binding Death", 1.3, "gen"], ["Flower Petal Escape", 0, "evade"], ["Genjutsu Binding", 1.1, "gen"]], "Demonic Illusion: Tree Binding Death"),
  anko: N("Anko Mitarashi", "Special Jonin, Torture and Interrogation", 72, 52, "Earth", "A former student of Orochimaru, who left her behind with a curse mark. She works for the Torture and Interrogation Force.", [["Striking Shadow Snakes", 1.25, "nin"], ["Twin Snake Sacrifice", 1.3, "nin"], ["Hidden Shadow Snake Hands", 1.1, "tai"]], "Striking Shadow Snakes"),
  yugao: N("Yugao Uzuki", "ANBU, Squad Leader", 74, 60, "Wind", "A member of ANBU who fights with a sword.", [["Moonlight Slash", 1.3, "ken"], ["Crescent Moon Dance", 1.25, "ken"], ["Silent Approach", 0, "evade"]], "Moonlight Slash"),
  tsume: N("Tsume Inuzuka", "Head of the Inuzuka", 72, 56, "Earth", "The head of the Inuzuka. She and her dog Kuromaru are both very loud.", [["Fang Passing Fang", 1.25, "tai"], ["Kuromaru: Twin Fang", 1.2, "tai"], ["Beast Scent Tracking", 0, "buff"]], "Fang Passing Fang"),
  shizune: N("Shizune", "The Hokage's aide", 66, 46, "Water", "The assistant of the Fifth Hokage. She is a medic, and fights with poison and needles.", [["Poison Mist", 1.2, "nin"], ["Senbon Launcher", 1.15, "wep"], ["Mystical Palm Jutsu", 0, "heal"]], "Poison Mist"),
  hinata: N("Hinata Hyuga", "Heiress of the main house", 74, 54, "Water", "The elder daughter of the head of the Hyuga. She is gentle, and much stronger than her clan had believed.", [["Gentle Step: Twin Lion Fists", 1.3, "tai"], ["Eight Trigrams Sixty-Four Palms", 1.25, "tai"], ["Byakugan: Full Field", 0, "buff"]], "Gentle Step: Twin Lion Fists"),
  ino: N("Ino Yamanaka", "Sensor and mind-walker", 70, 52, "Earth", "The best at reading minds. In the war she connected the thoughts of a whole army.", [["Mind Body Switch Jutsu", 1.2, "gen"], ["Mind Transmission", 0, "buff"], ["Mind Destruction Jutsu", 1.25, "gen"]], "Mind Body Switch Jutsu"),
  tenten: N("Tenten", "The weapons mistress", 68, 56, "Earth", "She never misses, and keeps hundreds of weapons in her scrolls.", [["Rising Twin Dragons", 1.3, "wep"], ["Scroll of the Sky", 1.2, "wep"], ["Chain Bind", 1.1, "wep"]], "Rising Twin Dragons"),
  temari: N("Temari", "The Kazekage's sister", 78, 58, "Wind", "The sister of Gaara. She fights with a fan as large as a door, and plans every step ahead.", [["Wind Style: Great Sickle Weasel", 1.3, "nin"], ["Cyclone Scythe", 1.2, "nin"], ["Summoning: Kamatari", 1.25, "sum"]], "Wind Style: Great Sickle Weasel"),
  karin: N("Karin Uzumaki", "Sensor of the Hideout", 64, 46, "Water", "She can feel chakra from very far away. Whoever bites her is healed.", [["Mind's Eye of the Kagura", 0, "buff"], ["Adamantine Chains", 1.2, "nin"], ["Healing Bite", 0, "heal"]], "Mind's Eye of the Kagura"),
  tayuya: N("Tayuya", "One of the Sound Four", 68, 50, "Earth", "One of the Sound Four. She controls three giants with her flute.", [["Demon Flute: Phantom Sound Chains", 1.3, "gen"], ["Summoning: Doki", 1.2, "sum"], ["Curse Mark: Second State", 0, "buff"]], "Demon Flute: Phantom Sound Chains"),
  guren: N("Guren", "Crystal Release", 76, 50, "Crystal Release", "She can turn everything around her into crystal, and works for Orochimaru.", [["Crystal Style: Jade Crystal Blade", 1.3, "nin"], ["Crystal Encampment Wall", 0, "guard"], ["Shattering Petal Storm", 1.25, "nin"]], "Crystal Style: Jade Crystal Blade"),
  fu: N("Fu", "Seven-Tails jinchuriki", 78, 62, "Earth", "The host of the Seven-Tails. She is always in a good mood, and wants to make a hundred friends.", [["Scale Powder", 1.2, "nin"], ["Seven-Tails Cloak", 0, "buff"], ["Insect Wing Flurry", 1.25, "tai"]], "Scale Powder"),
  samui: N("Samui", "Kumo Jonin", 70, 54, "Water", "A calm Jonin from Kumogakure who hardly ever says a word.", [["Water Style: Rising Tide", 1.2, "nin"], ["Lightning Blade Guard", 0, "guard"], ["Cool Assessment", 0, "buff"]], "Water Style: Rising Tide"),
  karui: N("Karui", "Kumo Jonin", 68, 58, "Lightning", "A hot-tempered Jonin from Kumogakure who fights with a large sword.", [["Lightning Style: Sword Flash", 1.3, "ken"], ["Cleaving Strike", 1.15, "tai"], ["Kumo Blade Form", 0, "buff"]], "Lightning Style: Sword Flash"),
  mabui: N("Mabui", "The Raikage's assistant", 62, 44, "Lightning", "The assistant of the Raikage. She can send people to another country in a moment, if their bodies can bear it.", [["Heavenly Transfer Technique", 1.1, "nin"], ["Lightning Relay", 1.15, "nin"], ["Administrative Recall", 0, "buff"]], "Heavenly Transfer Technique"),
  hanabi: N("Hanabi Hyuga", "Head of the Hyuga", 76, 56, "Fire", "The younger daughter of the head of the Hyuga, who leads the clan now.", [["Eight Trigrams Sixty-Four Palms", 1.25, "tai"], ["Gentle Fist: Air Palm", 1.2, "tai"], ["Byakugan: Full Field", 0, "buff"]], "Eight Trigrams Sixty-Four Palms"),
  himawari: N("Himawari Uzumaki", "The Hokage's daughter", 66, 52, "Wind", "The younger child of the Seventh Hokage. She has the Byakugan, and is very hard to stop when she is angry.", [["Gentle Fist", 1.2, "tai"], ["Uzumaki Reserves", 0, "buff"], ["Air Palm", 1.15, "tai"]], "Gentle Fist"),
  sumire: N("Sumire Kakei", "Scientific Ninja Tool division", 68, 48, "Water", "She was raised as a weapon against the village, and works as a scientist now.", [["Nue: Rift Summon", 1.25, "sum"], ["Scientific Tool: Overcharge", 1.2, "nin"], ["Cursed Seal Release", 0, "buff"]], "Nue: Rift Summon"),
  chocho: N("Chocho Akimichi", "Konoha Chunin", 64, 44, "Earth", "The daughter of Choji Akimichi and Karui. She believes in herself, and can become as large as a house.", [["Expansion Jutsu", 1.2, "tai"], ["Butterfly Bullet Bombing", 1.3, "tai"], ["Partial Multi-Size", 0, "buff"]], "Butterfly Bullet Bombing"),
  mirai: N("Mirai Sarutobi", "Konoha Jonin", 70, 54, "Wind", "The daughter of Asuma Sarutobi, who died before she was born. She fights with his blades.", [["Wind Style: Blade Extension", 1.25, "ken"], ["Genjutsu: Bound Shadow", 1.15, "gen"], ["Twin Trench Knives", 1.2, "ken"]], "Wind Style: Blade Extension"),
  tajima: N("Tajima Uchiha", "Uchiha patriarch", 86, 40, "Fire", "The father of Madara and Izuna, and the head of the Uchiha.", [["Fire Style: Dragon Flame Bomb", 1.25, "nin"], ["Sharingan Read", 0, "buff"], ["Gunbai Sweep", 1.15, "tai"]], "Fire Style: Dragon Flame Bomb"),
  kawarama: N("Kawarama Senju", "Senju son", 70, 38, "Water", "A brother of Hashirama. He is still a child, and has to fight in the war of the clans.", [["Water Bullet", 1.1, "nin"], ["Kunai Rush", 1.15, "tai"]], "Water Bullet"),
  toka: N("Toka Senju", "Genjutsu guard", 78, 42, null, "She guards the compound of the Senju, and is their best at genjutsu.", [["Sly Mind Affect", 1.25, "gen"], ["Naginata Sweep", 1.2, "tai"], ["Illusion Screen", 0, "buff"]], "Sly Mind Affect"),
  secondRaikage: N("Ay the Second", "Kumo's founder-son", 92, 48, "Lightning", "The Second Raikage. He fights in an armor of lightning.", [["Lightning Armor", 0, "guard"], ["Hell Stab", 1.35, "tai"], ["Thunder Charge", 1.2, "tai"]], "Hell Stab"),
  byakuren: N("Byakuren", "First Mizukage", 84, 40, "Water", "The First Mizukage. He founded Kirigakure.", [["Water Style: Grand Waterfall Flow", 1.3, "nin"], ["Mist Veil", 0, "buff"], ["Water Prison", 1.15, "nin"]], "Water Style: Grand Waterfall Flow"),
  reto: N("Reto", "First Kazekage", 82, 40, "Wind", "The First Kazekage. He founded Sunagakure, and was assassinated on the way home from the first summit of the five.", [["Wind Style: Gale Palm", 1.2, "nin"], ["Wind Style: Vacuum Sphere", 1.25, "nin"], ["Earth Style: Mud Wall", 0, "guard"]], "Wind Style: Vacuum Sphere"),
  shamon: N("Shamon", "Second Kazekage", 84, 42, "Wind", "The Second Kazekage. He was the first to study jinchuriki, and Sunagakure began to use puppets in his time.", [["Puppet Technique", 1.2, "wep"], ["Wind Style: Gale Palm", 1.15, "nin"], ["Chakra Threads", 0, "buff"]], "Puppet Technique"),
  thirdKazekage: N("The Third Kazekage", "Wielder of the Iron Sand", 90, 50, "Magnet Release", "The strongest of all the Kazekage. He controls iron sand. Sasori killed him and made a puppet out of him.", [["Magnet Style: Iron Sand", 1.35, "nin"], ["Magnet Style: Sand Burial", 1.25, "nin"], ["Iron Sand Drizzle", 1.2, "nin"]], "Magnet Style: Iron Sand"),
  firstRaikage: N("Ay the First", "First Raikage", 84, 44, "Lightning", "The First Raikage. He founded Kumogakure, and every Raikage after him has the same name as he did.", [["Lightning Style: Static Shock", 1.2, "nin"], ["Lightning Release Chakra Mode", 0, "buff"], ["Lariat", 1.25, "tai"]], "Lightning Release Chakra Mode"),
  ishikawa: N("Ishikawa", "First Tsuchikage", 84, 44, "Earth", "The First Tsuchikage. He founded Iwagakure, and was the teacher of Mu.", [["Earth Style: Mud Wall", 0, "guard"], ["Earth Style: Golem", 1.25, "nin"], ["Earth Style: Sticky Earth Drop", 1.2, "nin"]], "Earth Style: Golem"),
  thirdMizukage: N("The Third Mizukage", "Third Mizukage", 82, 42, "Water", "He was the bodyguard of the First Mizukage before he became Mizukage himself.", [["Water Style: Water Dragon Bullet", 1.25, "nin"], ["Hiding in Mist", 0, "buff"], ["Water Style: Exploding Shark Bomb", 1.2, "nin"]], "Water Style: Water Dragon Bullet"),
  darui: N("Darui", "Fifth Raikage", 84, 44, "Lightning", "The Fifth Raikage. He uses Storm Release and black lightning, and is always relaxed.", [["Storm Style: Laser Circus", 1.3, "nin"], ["Black Panther", 1.2, "nin"], ["Lightning Style: False Darkness", 1.15, "nin"]], "Storm Style: Laser Circus"),
  kurotsuchi: N("Kurotsuchi", "Fourth Tsuchikage", 80, 42, "Lava Release", "The Fourth Tsuchikage, and the granddaughter of Onoki. She is as stubborn as he was.", [["Lava Style: Quicklime Congealing", 1.3, "nin"], ["Lava Style: Scorching Stream", 1.2, "nin"], ["Earth Style: Mud Wall", 0, "guard"]], "Lava Style: Quicklime Congealing"),
  yagura: N("Yagura Karatachi", "Fourth Mizukage", 86, 48, "Water", "The Fourth Mizukage. He looks like a child. In his time Kirigakure was called the Bloody Mist, and somebody controlled him.", [["Water Style: Water Mirror", 1.25, "nin"], ["Coral Palm", 1.2, "tai"], ["Version Two Transformation", 0, "buff"]], "Water Style: Water Mirror"),
  mei: N("Mei Terumi", "Fifth Mizukage", 85, 46, "Lava Release", "The Fifth Mizukage. She can use Lava Release and Boil Release, and has ended the time of the Bloody Mist.", [["Lava Style: Melting Apparition", 1.3, "nin"], ["Boil Style: Steam Ram", 1.25, "nin"], ["Water Style: Water Dragon Bullet", 1.15, "nin"]], "Lava Style: Melting Apparition"),
  chojuro: N("Chojuro", "Sixth Mizukage", 82, 44, "Water", "The Sixth Mizukage, and one of the Seven Swordsmen. As a boy he was afraid of everything.", [["Hiramekarei Unleashing", 1.3, "wep"], ["Water Style: Exploding Shark Bomb", 1.2, "nin"], ["Water Style: Hiding in Mist", 0, "buff"]], "Hiramekarei Unleashing"),
  shikadai: N("Shikadai Nara", "Jonin Commander", 74, 40, "Wind", "The son of Shikamaru and Temari. He is as clever as his father, and as impatient as his mother.", [["Shadow Possession Jutsu", 1.15, "gen"], ["Wind Style: Gale Palm", 1.1, "nin"], ["Shadow Sewing", 1.2, "gen"]], "Shadow Possession Jutsu"),
  rasa: N("Rasa", "Fourth Kazekage", 84, 42, "Magnet Release", "The Fourth Kazekage. He controls gold dust, and had the One-Tail sealed into his son Gaara.", [["Magnet Style: Gold Dust Wave", 1.3, "nin"], ["Gold Armor", 0, "guard"], ["Sand Spear", 1.15, "nin"]], "Magnet Style: Gold Dust Wave"),
  kushina: N("Kushina Uzumaki", "The Red Hot-Blooded Habanero", 82, 44, "Water", "The mother of Naruto, and the second host of the Nine-Tails. She can hold a tailed beast with chains made of chakra.", [["Adamantine Chains", 1.3, "nin"], ["Uzumaki Barrier", 0, "guard"], ["Kunai Flurry", 1.15, "tai"]], "Adamantine Chains"),
  kimimaro: N("Kimimaro", "Last of the Kaguya", 78, 46, null, "The last of the Kaguya. He pulls blades out of his own bones, and is dying of an illness.", [["Dance of the Larch", 1.3, "tai"], ["Dance of the Seedling Fern", 1.35, "tai"], ["Bone Armor", 0, "guard"]], "Dance of the Seedling Fern"),
  isshiki: N("Isshiki Otsutsuki", "The one inside Jigen", 108, 56, "Chakra", "He can make himself and other things tiny within a moment.", [["Shrink Rods", 1.4, "nin"], ["Sukunahikona Shift", 0, "guard"], ["Daikokuten Rod Rain", 1.35, "nin"]], "Shrink Rods"),
  code: N("Code", "The failed vessel", 94, 52, "Chakra", "He was meant to carry Isshiki, but his body was too weak. He enjoys fighting, and does not care about anything.", [["Claw Marks", 1.35, "nin"], ["Karma Surge", 0, "buff"], ["Chakra Claw", 1.2, "tai"]], "Claw Marks"),
  eida: N("Eida", "Senrigan", 86, 44, null, "She can see everything that happens and has ever happened, and everybody loves her.", [["Senrigan Read", 0, "buff"], ["Charm Wave", 1.3, "gen"], ["Perfect Counter", 1.25, "tai"]], "Charm Wave"),
  urashiki: N("Urashiki Otsutsuki", "The chakra thief", 96, 54, "Chakra", "He steals chakra from people, and can go back in time.", [["Time Rewind", 0, "guard"], ["Chakra Siphon Rod", 1.3, "nin"], ["Fishing Rod Snare", 1.2, "tai"]], "Chakra Siphon Rod"),
  momoshiki: N("Momoshiki Otsutsuki", "The harvester", 106, 54, "Chakra", "He eats the chakra of whole worlds, and absorbs every technique.", [["Absorb and Amplify", 1.4, "nin"], ["Rinnegan Shrink", 1.35, "nin"], ["Golden Barrier", 0, "guard"]], "Absorb and Amplify"),
};
keepFor(Object.values(NAMED).map((x) => x.name));

/* reverse lookup — a student's name to whichever NAMED entry it belongs to, if any.
   a canon figure already has a real death year and a real history tracked elsewhere;
   nothing that only knows how to make up genin fates should be allowed near them. */
export const NAMED_ID_BY_NAME = {};

Object.entries(NAMED).forEach(([id, v]) => { NAMED_ID_BY_NAME[v.name] = id; });


export const eraIndex = (c) => ERAS.findIndex((e) => e.id === c.era);


export function newsItem(c, txt, cat, big) {
  if (!c.news) c.news = [];
  txt = early(c, tidy(txt));
  if (c.news.some((n) => n.txt === txt)) return;
  c.news.unshift({ age: c.age, year: c.year, txt, cat: cat || "THE VILLAGES", big: !!big });
  if (c.news.length > 160) c.news.pop();
  /* anything big enough for the front page is big enough for the Chronicle */
  if (big && c.year) chron(c, { txt, cat: CHRON_CAT[cat] || "villages", big: true, line: c.name && txt.includes(c.name) ? c.name : null });
}


/* ---------- nobody dies twice, nothing breaks twice ---------- */
export const folkDead = (c, name) => (c.deadFolk || []).includes(name);

export function killFolk(c, name) {
  if (!name) return false;
  if (!c.deadFolk) c.deadFolk = [];
  if (c.deadFolk.includes(name)) return false;
  c.deadFolk.push(name);
  return true;
}

export function freshName(c, clan) {
  if (!c) return clan ? clanName(roll(50) ? "m" : "f", clan) : randName(roll(50) ? "m" : "f");
  for (let i = 0; i < 30; i++) {
    const n = (clan ? clanName(roll(50) ? "m" : "f", clan) : randName(roll(50) ? "m" : "f"));
    if (!folkDead(c, n) && !(Array.isArray(c.kinW) && c.kinW.some((w) => w.name === n))) return stay(n); /* and nobody who is not family has the name of somebody who is */
  }
  return clan ? clanName(roll(50) ? "m" : "f", clan) : randName(roll(50) ? "m" : "f");
}

export function setClanHead(c, clan, name) {
  if (!c.clanHeads) c.clanHeads = {};
  c.clanHeads[clan] = name || freshName(c, clan);
  return c.clanHeads[clan];
}

export const clanGone = (c, clan) => (c.extinct || []).includes(clan) || (c.broken || []).includes(clan);

/* the one place a clan is ever broken. returns false if it was already broken or already extinct */
export function breakClan(c, clan, txt, cat, own) {
  if (!clan || clan === "Civilian-born" || (clan === c.clan && !own)) return false; /* yours ends in systems/ruin.js or by history, and by nothing else */
  if (!c.broken) c.broken = [];
  if (!c.extinct) c.extinct = [];
  if (clanGone(c, clan)) return false;
  c.broken.push(clan);
  setClanHead(c, clan);
  if (txt) newsItem(c, txt, cat || "OBITUARIES", true);
  return true;
}

/* kill named members off a clan's roll and return who died */
export function killClanFolk(c, clan, n, how) {
  const out = [];
  const roster = rosterOf(c, clan);
  if (roster.length) {
    /* those who fight. A child or a potter is not sent to the wall */
    const able = roster.filter((m) => m.alive && m.role !== "Clan Head" && !m.st), live = able.some(fightsFor) ? able.filter((m) => m.log === undefined || fightsFor(m)) : able;
    for (let i = 0; i < n && live.length; i++) {
      const idx = R(live.length);
      const m = live[idx]; live.splice(idx, 1);
      m.alive = false; m.diedY = c.year; m.how = how || "was killed in a fight for the clan"; if (m.log) m.log.push({ y: c.year, t: m.how, k: "death" }); killFolk(c, m.name); out.push(m.name);
    }
  }
  while (out.length < n) { const nm = freshName(c, clan); killFolk(c, nm); out.push(nm); }
  return out;
}

export function killNamed(c, id, L, how, claimVid) {
  if (!id || !NAMED[id] || c.dead.includes(id) || isPlayerNamed(c, id)) return;
  c.dead.push(id); (c.deadY = c.deadY || {})[id] = c.year; /* so that an event of the story knows whether they were still there */
  c.roster = c.roster.filter((x) => x !== id);
  c.reanimated = (c.reanimated || []).filter((x) => x !== id);
  newsItem(c, calledIn(c, id) + " " + how + ".", "OBITUARIES", lvlOf(c, id) >= 88);
  if (!c.watching) try { attachDeathViews(c, NAMED[id].name, how, namedVillage(id), lvlOf(c, id)); } catch (e) { /* the record can live without four versions */ }
  VILLAGES.forEach((v) => {
    const ln = c.line && c.line[v.id];
    if (ln && ln.current && ln.current.id === id) {
      /* if you are taking this seat yourself, the village does not get to name anyone else */
      if (claimVid === v.id) return;
      const kt = c.kages[v.id] ? c.kages[v.id].title : "Kage";
      /* the papers may have written it down already. One entry is enough */
      const had = (c.chron || []).slice(-8).find((x) => x.y === c.year && x.cat === "deaths" && x.txt.startsWith(NAMED[id].name)); if (had) { had.big = true; had.kind = "kage"; had.txt = (NAMED[id].name.includes(kt) ? NAMED[id].name + " of " + v.name : NAMED[id].name + ", the " + kt + " of " + v.name + ",") + " " + how + "."; }
      const root = had ? had.id : chron(c, { cat: "deaths", big: true, kind: "kage", txt: (NAMED[id].name.includes(kt) ? NAMED[id].name + " of " + v.name : NAMED[id].name + ", the " + kt + " of " + v.name + ",") + " " + how + "." });
      c.lastKageDeath = { id, vid: v.id, name: NAMED[id].name, title: kt, root, year: c.year };
      echo(c, "kageMemory", 20, { vid: v.id, name: NAMED[id].name, root });
      echo(c, "kageHistorians", 50, { vid: v.id, name: NAMED[id].name, root });
      /* the one way a seat changes hands: through the line, with the next holder
         checked for being alive, of their era and old enough. this used to take
         the next name off the queue blind, which is how Gaara became Kazekage at 7. */
      const nw = handOverSeat(c, v.id, { why: "died in office" });
      if (nw) newsItem(c, nw.name + " leads " + v.name + " now, as the " + nw.title + ".", "THE VILLAGES", true);
    } else if (c.kages[v.id] && c.kages[v.id].named === id) {
      c.kages[v.id] = { named: null, name: randName(Math.random() < 0.5 ? "m" : "f"), title: c.kages[v.id].title };
    }
  });
}

/* the difference between a kill and a kill that MATTERS. call right after killNamed(), only for a
   kill the player actually delivered — never for ambient/background deaths. id must still resolve
   in NAMED (killNamed does not delete the entry, only marks it dead, so this is always safe after it). */
export function killFeat(c, L, id) {
  if (!id || !NAMED[id]) return;
  const n = NAMED[id], lv = lvlOf(c, id); /* what they were worth is what they were that year. How many people mind goes by the name */
  const tier = lv >= 95 ? 4 : lv >= 85 ? 3 : lv >= 70 ? 2 : 1;
  const bonusRyo = Math.round(lv * lv * 35);
  c.ryo += bonusRyo;
  const rep = Math.round(6 + lv * 0.4);
  if (c.rogue) c.infamy = cl(c.infamy + rep); else c.standing = cl(c.standing + Math.round(rep * 0.7));
  addTitle(c, "Killed " + n.name);
  c.legendaryKills = (c.legendaryKills || []).concat([id]);
  const count = c.legendaryKills.length;
  const tierLine = tier === 4
    ? n.name + " is dead. Nobody can remember a time without this name, and people will talk about it for a long time."
    : tier === 3 ? n.name + " is dead, and you did it. The Bingo Book will have to be changed."
    : tier === 2 ? n.name + " is dead, and you did it. Everybody knew this name."
    : n.name + " is dead, and you did it.";
  P(L, tierLine + " +" + money(bonusRyo) + ".", "e");
  newsItem(c, c.name + " has killed " + calledIn(c, id).replace(/,$/, "") + ".", "OBITUARIES", n.lvl >= 80);
  const milestone = count === 1 ? "First Kill of Note" : count === 5 ? "Executioner" : count === 10 ? "Death Incarnate" : count === 20 ? "The Reaper Made Flesh" : null;
  if (milestone) { addTitle(c, milestone); newsItem(c, c.name + " has now killed " + count + " names the Bingo Book tracked. " + milestone + ".", "BINGO BOOK", count >= 10); }
  c.killFlash = { name: n.name, title: namedTitle(c, id), tier, count, ryo: bonusRyo };
  const minds = whoMinds(c, id, n.name); if (minds === "thanks") thanks(c, L, id);
  if (minds === "feud" && n.lvl >= 60 && roll(tier >= 3 ? 55 : 35)) vendettaStart(c, L, n.name, "the death of " + n.name, 40 + tier * 10);
  /* what happened, and what the world was told */
  const secret = (c.rogue || c.anbu) && roll(50);
  const kd = c.lastKageDeath && c.lastKageDeath.id === id && c.lastKageDeath.year === c.year ? c.lastKageDeath : null;
  if (kd || n.lvl >= 85) {
    const eid = kd ? kd.root : chron(c, { cat: "deaths", big: true, txt: calledIn(c, id) + " was killed." });
    const x = chronById(c, eid);
    if (x) {
      x.line = c.name;
      if (secret) { x.truth = c.name + " killed " + n.name; x.reported = "an unknown shinobi killed " + n.name; x.revealed = false; echo(c, "truth", rr(8, 30), { entry: eid }); }
      else x.txt = x.txt.replace(/\.$/, "") + ", by the hand of " + c.name + ".";
    }
    (c.echoes || []).forEach((e) => { if (kd && e.root === kd.root) e.killer = c.name; });
    if (x && x.views) x.views.act = n.name + " was killed by " + c.name + (secret ? ", and the world was told otherwise" : "") + ".";
    if (!kd && x && minds === "feud" && roll(55)) chainStart(c, "vendetta", { victim: n.name, victimVid: namedVillage(id), killer: c.name, killerVid: c.rogue ? pick(VILLAGES.filter((v) => villageExists(c, v.id)).map((v) => v.id)) || c.village : c.village, rel: freshName(c, surnameOf(n.name)), relWord: pick(["a cousin", "a younger sibling", "a nephew", "a former student", "a child"]), fam: surnameOf(n.name) || n.name }, eid);
    if (kd) echo(c, "kageTension", 10, { vid: kd.vid, name: kd.name, root: kd.root, killer: c.name, killerVid: c.rogue ? null : c.village });
  }
}


/* every named shinobi's signature must be a real, usable technique */
(function registerSignatures() {
  Object.values(NAMED).forEach((n) => {
    if (!n.sig || MOVES[n.sig]) return;
    const row = n.moves.find((m) => m[0] === n.sig);
    const raw = row ? row[2] : "nin";
    const kind = raw === "guard" || raw === "buff" ? "buff" : raw;
    const tier = n.lvl >= 95 ? 5 : n.lvl >= 80 ? 4 : 3;
    MOVES[n.sig] = {
      name: n.sig, tier, kind, nature: n.nature || null,
      pow: kind === "buff" ? 0 : Math.round(12 + tier * 15 + Math.max(0, n.lvl - 80) * 0.9),
      cost: kind === "buff" ? 22 : 4 + tier * 7,
      eff: kind === "buff" ? (raw === "guard" ? "def" : "atk") : undefined,
    };
  });
})();
