/* Enemies, eras and every named shinobi */
import "./training.js"; /* load order: keep this line first */
import { lvlOf } from "../world/calendar.js";
import { tidy } from "../core/text.js";
import { VILLAGES } from "./villages.js";
import { MOVES } from "./jutsu.js";
import { namedVillage } from "../world/named.js";
import { CHRON_CAT, chron, chronById, echo } from "../world/chronicle.js";
import { thanks, whoMinds } from "../world/grief.js";
import { attachDeathViews, chainStart, surnameOf, vendettaStart } from "../world/consequences.js";
import { addTitle, handOverSeat, namedTitle, villageExists } from "../world/kagelines.js";
import { P, R, RANKS, cl, givenName, money, pick, randName, roll, rr } from "../core/helpers.js";
import { isPlayerNamed } from "../world/court.js";


/* ============================ ENEMIES ============================ */
/* what people call an animal. They do not have names of their own unless somebody gave them one */
const WILD = ["Grey Wolf", "Black Wolf", "Scarred Wolf", "Old Wolf", "Red Wolf", "One-Eared Wolf", "Mountain Wolf", "Hungry Wolf"];
const animal = (...a) => ({ ...EN(...a), called: WILD });
export const EN = (name, title, lvl, spd, nature, moves, desc) => ({ name, title, lvl, spd, nature, moves, desc });

/* moves: [name, damageFactor(x enemy attack), kind, ...] — 0 factor = support move */
export const ENEMIES = {
  classmate: EN("Academy Rival", "Classmate", 15, 10, null, [["Clumsy Punch", 1.0, "tai"], ["Kunai Toss", 1.15, "tai"]], "You have been beating each other up since you were six."),
  bandit: EN("Bandit Chief", "Roadside scum", 30, 8, null, [["Cleaver Swing", 1.2, "tai"], ["Dirty Throw", 0.95, "tai"], ["Rally the Gang", 0, "buff"]], "Big, loud, and used to fighting unarmed farmers."),
  thug: EN("Hired Blade", "Ronin", 34, 14, null, [["Iaido Cut", 1.3, "tai"], ["Sweeping Slash", 1.0, "tai"], ["Read the Stance", 0, "buff"]], "Sells his sword to whoever pays that week."),
  genin: EN("Enemy Genin", "Border scout", 38, 16, "Earth", [["Kunai Barrage", 1.0, "tai"], ["Earth Style: Mud Wall", 0, "guard"], ["Rock Fist", 1.3, "nin"]], "Same age as you. Same fear, worse training."),
  chunin: EN("Enemy Chunin", "Squad leader", 50, 22, "Water", [["Water Bullet", 1.25, "nin"], ["Hiding in Mist", 0, "buff"], ["Kunai Flurry", 1.0, "tai"]], "Experienced enough to be patient with you."),
  hunter: EN("Hunter-nin", "Masked tracker", 60, 34, "Lightning", [["Lightning Needle", 1.2, "nin"], ["Silent Killing", 1.4, "tai"], ["Tracking Seal", 0, "buff"]], "No name, no face, no negotiation."),
  puppet: EN("Puppet Master", "Poison craftsman", 64, 26, null, [["Hidden Blade Barrage", 1.25, "tai"], ["Poison Senbon", 1.05, "nin"], ["Ten Puppet Guard", 0, "guard"]], "Ten fingers, and not one of them attached to his own body."),
  swordsman: EN("Mist Swordsman", "Blade of the Seven", 70, 30, "Water", [["Executioner's Arc", 1.35, "tai"], ["Hidden Mist Jutsu", 0, "buff"], ["Water Dragon Bullet", 1.2, "nin"]], "Carries a blade taller than you are."),
  missing: EN("S-rank Missing-nin", "Bingo Book, top page", 78, 40, "Fire", [["Great Fire Annihilation", 1.35, "nin"], ["Silent Killing", 1.2, "tai"], ["Killing Intent", 0, "buff"]], "Every village on the continent wants this one dead."),
  akatsuki: EN("Akatsuki Operative", "Akatsuki", 84, 44, "Earth", [["Detonating Clay", 1.35, "nin"], ["Iron Sand Wave", 1.15, "nin"], ["Absorption Barrier", 0, "guard"]], "They travel in pairs. You only found one of them."),
  jin: EN("Enemy Jinchuriki", "Vessel", 92, 46, "Chakra", [["Tailed Beast Bomb", 1.3, "nin"], ["Chakra Arms", 1.1, "tai"], ["Version Two Cloak", 0, "buff"]], "The chakra is red and not all of it is theirs."),
  jonin: EN("Enemy Jonin", "Elite", 66, 30, "Wind", [["Wind Style: Pressure Damage", 1.25, "nin"], ["Shadow Clone Feint", 0, "buff"], ["Chakra Blade", 1.15, "tai"]], "Somebody's teacher. Fights like it."),
  guard: EN("Kage's Guard", "Personal guard", 74, 36, "Lightning", [["Lightning Style: False Darkness", 1.3, "nin"], ["Guard Formation", 0, "guard"], ["Iaido Draw", 1.2, "tai"]], "Picked out of the whole village to stand between the hat and people like you."),
  beast: animal("Wild Beast", "Border beast", 48, 26, null, [["Goring Charge", 1.3, "tai"], ["Maul", 1.1, "tai"], ["Howl", 0, "buff"]], "Bigger than it should be, and hungry."),
  samurai: EN("Samurai", "Land of Iron", 70, 32, null, [["Chakra Blade Draw", 1.35, "tai"], ["Mountain Stance", 0, "guard"], ["Cross Cut", 1.15, "tai"]], "No jutsu, no seals, and a sword that cuts chakra."),
  kage: EN("Rival Kage", "The hat", 94, 52, "Lightning", [["Kirin", 1.35, "nin"], ["Lightning Armour", 0, "buff"], ["Guillotine Drop", 1.2, "tai"]], "A whole village decided this person was the strongest alive."),
  /* named, because enemyFighter hands anything unnamed a randName() — which meant
     you tracked down the Nine-Tails and fought a jinchuriki called Kenji Mori. */
  /* the Warden of the Iron Vault. Kage-level, and has never lost a prisoner */
  warden: { ...EN("Kurogane J\u016bz\u014d", "Warden of the Iron Vault", 95, 50, "Earth", [["Nine-Ring Iron Seal", 1.4, "nin"], ["Chakra Severance", 1.25, "tai"], ["The Deep Closes", 0, "guard"]], "Thirty years in the Deep and not one of them has ever got past him."), named: true },
  beastRaw: { ...EN("Rampaging Beast", "Tailed Beast", 90, 30, "Chakra", [["Tailed Beast Bomb", 1.35, "nin"], ["Tail Sweep", 1.15, "tai"], ["Chakra Roar", 1.0, "nin"]], "No seal, no host, no reason, no mercy."), named: true },
};



/* ============================ ERAS ============================ */
export const ERAS = [
  { id: "warring", n: "The Warring States Period", yr: "850\u2013889 AH", war: "The Clan Wars",
    t: { school: "the clan training yard", grad: "your first battle", gradPass: "You came back from your first battle. The clan counts you a fighter now.",
         exam: "the clan head's judgement", examPass: "The clan head named you a Warrior in front of everyone.", jonin: "elevation to Clan Elite", joninPass: "The clan head hands you a war banner of your own.",
         anbu: "nothing of the kind exists yet", anbuName: "Hidden Blade", squad: "War band", sensei: "war-band veteran", council: "the clan elders", body: "the clan council" },
    d: "There are no hidden villages yet. The clans fight for whichever lord pays them, and their children fight as well.",
    hideVillages: true, warChance: 32, warLen: [3, 6],
    ranks: ["Child", "Clan Apprentice", "Foot Soldier", "Warrior", "Clan Elite", "Clan Captain", "Clan Head"],
    kage: "Clan Head", foundBonus: true,
    roster: ["madara", "hashirama", "tobirama", "izuna", "butsuma"], pool: ["thug", "genin", "chunin"] },
  { id: "founding", n: "The Founding Era", yr: "890\u2013926 AH", war: "The Unification Campaigns",
    t: { school: "the newly built Academy", grad: "the first graduation exam the village has ever held", gradPass: "You are one of the village's first genin. Nobody is quite sure what that means yet.",
         exam: "the first Chunin Exams", examPass: "Promoted to chunin. The rank is younger than you are." },
    d: "The Senju and the Uchiha have made peace and founded the first hidden village. The other countries are founding theirs now.",
    warChance: 22, warLen: [2, 5], foundBonus: true,
    roster: ["hashirama", "tobirama", "madara", "mito", "toka", "mu", "gengetsu", "onoki"], pool: ["genin", "chunin", "hunter"] },
  { id: "sannin", n: "The Era of the Great Ninja Wars", yr: "927\u2013968 AH", war: "The Second Great Ninja War",
    d: "The First and the Second Great Ninja War. Both Senju brothers die in the first one, and three students of the Third Hokage become famous in the second.",
    warChance: 26, warLen: [3, 6],
    roster: ["hiruzen", "jiraiya", "tsunade", "orochimaru", "hanzo", "danzo", "chiyo", "mito", "pakura", "thirdRaikage"], pool: ["chunin", "hunter", "swordsman"] },
  { id: "third", n: "The Third Great Ninja War", yr: "969\u2013973 AH", war: "The Third Great Ninja War",
    d: "Four years of war, soon after the last one. Children are sent to the front, and a Jonin called Minato Namikaze becomes famous.",
    warChance: 45, warLen: [4, 7],
    roster: ["minato", "kushina", "sakumo", "kakashiYoung", "guyYoung", "rin", "kurenai", "anko", "yugao", "tsume", "yugito", "ay", "killerb", "zabuza", "kisame", "obitoYoung"], pool: ["hunter", "swordsman", "missing"] },
  { id: "naruto", n: "The Interwar Period", yr: "974\u20131000 AH", war: "The Fourth Great Ninja War",
    d: "In 983 the Nine-Tails attacks Konohagakure. Later the Akatsuki begin to capture the tailed beasts, and that leads to the Fourth Great Ninja War.",
    warChance: 16, warLen: [2, 3], allied: true,
    roster: ["kakashi", "guy", "naruto", "sasuke", "sakura", "hinata", "ino", "tenten", "temari", "shizune", "kurenai", "anko", "itachi", "pain", "zetsu", "konan", "karin", "tayuya", "guren", "fu", "samui", "karui", "deidara", "sasori", "hidan", "kakuzu", "gaara", "neji", "lee", "shikamaru", "kabuto", "obito", "madaraRe"],
    pool: ["missing", "akatsuki", "jin"], bosses: ["kabuto", "obito", "madaraRe", "kaguya"] },
  { id: "boruto", n: "The New Era", yr: "1001 AH onward", war: "The Otsutsuki Incursion",
    d: "There are trains and phones, and the villages have been at peace for years. The next enemy is not from this world.",
    warChance: 14, warLen: [2, 3], allied: true,
    roster: ["narutoAdult", "sasukeAdult", "kawaki", "boruto", "sarada", "mitsuki", "himawari", "hanabi", "sumire", "chocho", "mirai", "temari", "hinata", "ino", "koji", "delta", "jigen", "momoshiki"],
    pool: ["akatsuki", "jin", "kage"], bosses: ["delta", "koji", "jigen", "momoshiki"] },
];

export const ERA_TERMS = {
  school: "the Academy", grad: "the graduation exam", gradPass: "You are a genin. The forehead protector is heavier than it looks.",
  exam: "the Chunin Exams", examPass: "Promoted to chunin. The vest fits badly and you do not care.",
  jonin: "jonin nomination", joninPass: "The Kage handed you a jonin vest personally.",
  anbu: "the ANBU summons", anbuName: "ANBU Black Ops", squad: "Squad", sensei: "jonin-sensei", council: "the council", body: "the council",
};

export const eraOf = (c) => ERAS.find((e) => e.id === c.era) || ERAS[4];

export const TT = (c, k) => ((eraOf(c).t || {})[k]) || ERA_TERMS[k];

export const rankLabel = (c, i) => (eraOf(c).ranks || RANKS)[i];


/* ============================ NAMED SHINOBI ============================ */
export const N = (name, title, lvl, spd, nature, desc, mv, sig) => ({ name, title, lvl, spd, nature, desc, moves: mv, sig, named: true });

export const NAMED = {
  /* Warring States */
  madara: N("Madara Uchiha", "Uchiha clan head", 102, 50, "Fire", "He has never lost and has stopped expecting to.", [["Susanoo: Yasaka Beads", 1.35, "nin"], ["Fire Style: Majestic Destroyer Flame", 1.2, "nin"], ["Complete Susanoo", 0, "guard"]], "Susanoo: Yasaka Beads"),
  hashirama: N("Hashirama Senju", "God of Shinobi", 100, 44, "Wood Release", "The only man Madara ever feared, and the friendliest person in the field.", [["Wood Style: True Thousand Hands", 1.35, "nin"], ["Sage Art: Wood Dragon", 1.2, "nin"], ["Wood Regeneration", 0, "buff"]], "Wood Style: True Thousand Hands"),
  tobirama: N("Tobirama Senju", "The Second", 92, 54, "Water", "Invented half the techniques you use. Sees no reason to be warm about it.", [["Water Style: Grand Waterfall Flow", 1.25, "nin"], ["Flying Thunder God", 1.35, "tai"], ["Shadow Clone Jutsu", 0, "buff"]], "Flying Thunder God"),
  izuna: N("Izuna Uchiha", "Madara's brother", 88, 50, "Fire", "Faster than his brother. Not luckier.", [["Mirror Heaven Illusion", 1.2, "gen"], ["Fire Style: Dragon Flame Bomb", 1.25, "nin"], ["Sharingan Read", 0, "buff"]], "Mirror Heaven Illusion"),
  butsuma: N("Butsuma Senju", "Senju patriarch", 80, 30, "Earth", "Buried three sons and kept sending the fourth out.", [["Earth Style: Mountain Uplift", 1.25, "nin"], ["Iron Fist", 1.1, "tai"], ["Battle Formation", 0, "buff"]], "Earth Style: Mountain Uplift"),
  /* Founding */
  mu: N("Mu", "Second Tsuchikage", 90, 46, "Dust Release", "Splits into two, and neither half has a pulse you can sense.", [["Dust Style: Primitive World", 1.35, "nin"], ["Fission Split", 0, "buff"], ["Earth Spear", 1.1, "tai"]], "Dust Style: Primitive World"),
  gengetsu: N("Gengetsu Hozuki", "Second Mizukage", 88, 44, "Water", "Charming, apologetic, and entirely made of water when you swing.", [["Steaming Danger Tyranny", 1.3, "nin"], ["Hydrification Jutsu", 0, "guard"], ["Water Gun Jutsu", 1.15, "nin"]], "Steaming Danger Tyranny"),
  onoki: N("Onoki", "Third Tsuchikage", 86, 34, "Dust Release", "Small, ancient, and able to delete matter from the air.", [["Dust Style: Primitive World", 1.3, "nin"], ["Light-Weight Rock", 0, "buff"], ["Earth Style: Rock Fist", 1.15, "nin"]], "Dust Style: Primitive World"),
  /* Sannin era */
  hiruzen: N("Hiruzen Sarutobi", "The Professor", 92, 42, "Fire", "Knows every jutsu in the village and most of everyone else's.", [["Fire Style: Great Fire Annihilation", 1.25, "nin"], ["Summoning: Enma", 1.2, "tai"], ["Reaper Death Seal", 1.4, "nin"]], "Reaper Death Seal"),
  jiraiya: N("Jiraiya", "The Toad Sage", 92, 44, "Fire", "Plays the fool until the sage markings spread around his eyes.", [["Sage Art: Goemon", 1.3, "nin"], ["Toad Sage Mode", 0, "buff"], ["Rasengan", 1.2, "nin"]], "Toad Sage Mode"),
  tsunade: N("Tsunade", "The Slug Princess", 92, 40, "Earth", "One finger. That is all it takes and she knows exactly where to put it.", [["Chakra Enhanced Strength", 1.4, "tai"], ["Strength of a Hundred Seal", 0, "buff"], ["Summoning: Katsuyu", 1.1, "nin"]], "Strength of a Hundred Seal"),
  orochimaru: N("Orochimaru", "The Snake Sannin", 92, 46, "Wind", "Has died several times as a matter of scheduling.", [["Edo Tensei", 1.3, "nin"], ["Eight Branches Attack", 1.25, "tai"], ["Shed Skin", 0, "buff"]], "Edo Tensei"),
  hanzo: N("Hanzo of the Salamander", "Lord of Amegakure", 90, 44, "Fire", "Named the Sannin after failing to kill all three.", [["Poison Mist", 1.2, "nin"], ["Summoning: Ibuse", 1.3, "nin"], ["Kusarigama Sweep", 1.15, "tai"]], "Poison Mist"),
  danzo: N("Danzo Shimura", "Root", 86, 40, "Wind", "Believes the village needs a shadow, and volunteered to be it.", [["Wind Style: Vacuum Blade", 1.25, "nin"], ["Izanagi", 0, "guard"], ["Sealed Arm Release", 1.2, "nin"]], "Izanagi"),
  chiyo: N("Lady Chiyo", "Suna's puppet elder", 82, 32, null, "Ten puppets, all of them faster than she is.", [["Ten Puppet Collection", 1.3, "tai"], ["White Secret Technique", 1.2, "nin"], ["Poison Coating", 0, "buff"]], "Ten Puppet Collection"),
  thirdRaikage: N("A the Third", "Unkillable", 96, 50, "Lightning", "Held off ten thousand shinobi for three days. Alone.", [["Hell Stab", 1.4, "tai"], ["Lightning Armour", 0, "guard"], ["Guillotine Drop", 1.2, "tai"]], "Hell Stab"),
  /* Third War */
  minato: N("Minato Namikaze", "The Yellow Flash", 96, 60, "Wind", "Enemy shinobi had standing orders to flee on sight.", [["Flying Thunder God", 1.35, "tai"], ["Rasengan", 1.3, "nin"], ["Marking Seal", 0, "buff"]], "Flying Thunder God"),
  sakumo: N("Sakumo Hatake", "The White Fang", 88, 52, "Lightning", "A name spoken in the same breath as the Sannin.", [["Chakra Flow Blade", 1.35, "tai"], ["White Light Slash", 1.2, "tai"], ["Battle Focus", 0, "buff"]], "Chakra Flow Blade"),
  kakashiYoung: N("Kakashi Hatake", "Teen prodigy", 78, 48, "Lightning", "Thirteen, jonin, and colder than the mission spec.", [["Lightning Style: Lightning Blade", 1.3, "nin"], ["Copy Wheel Eye", 0, "buff"], ["Kunai Flurry", 1.1, "tai"]], "Lightning Style: Lightning Blade"),
  guyYoung: N("Might Guy", "Konoha's green beast", 80, 52, null, "Loses to Kakashi constantly and keeps the score anyway.", [["Front Lotus", 1.35, "tai"], ["Gate of Life", 0, "buff"], ["Leaf Whirlwind", 1.1, "tai"]], "Front Lotus"),
  ay: N("A the Fourth", "Fourth Raikage", 92, 56, "Lightning", "Runs faster than the Flying Thunder God can be aimed.", [["Lightning Release Chakra Mode", 0, "buff"], ["Liger Bomb", 1.35, "tai"], ["Guillotine Drop", 1.25, "tai"]], "Lightning Release Chakra Mode"),
  killerb: N("Killer B", "Eight-Tails jinchuriki", 92, 50, "Lightning", "Seven swords, terrible rhymes, perfect control.", [["Lariat", 1.3, "tai"], ["Seven Sword Dance", 1.25, "tai"], ["Tailed Beast Mode", 0, "buff"]], "Lariat"),
  haku: N("Haku", "The Boy in the Mask", 76, 40, "Ice Release", "Ice mirrors, senbon, and a boy who does not want to kill you and will if he has to.", [["Ice Style: Demonic Mirrors", 1.3, "nin"], ["Ice Style: Thousand Needles", 1.2, "nin"], ["Thousand Flying Water Needles", 1.15, "nin"]], "Ice Style: Demonic Mirrors"),
  zabuza: N("Zabuza Momochi", "Demon of the Hidden Mist", 78, 44, "Water", "Killed his entire graduating class before he was old enough to enrol.", [["Silent Killing", 1.35, "tai"], ["Hiding in Mist", 0, "buff"], ["Water Style: Water Dragon Bullet", 1.2, "nin"]], "Silent Killing"),
  kisame: N("Kisame Hoshigaki", "Tailless tailed beast", 88, 44, "Water", "Carries a sword that eats chakra and enjoys the work.", [["Water Style: Exploding Shark Bomb", 1.3, "nin"], ["Samehada Shave", 1.25, "tai"], ["Water Prison Dome", 0, "guard"]], "Water Style: Exploding Shark Bomb"),
  obitoYoung: N("Obito Uchiha", "Late for everything", 74, 40, "Fire", "Loud, kind, and about to be crushed under a boulder.", [["Fire Style: Fireball Jutsu", 1.2, "nin"], ["Sharingan Read", 0, "buff"], ["Kunai Rush", 1.1, "tai"]], "Fire Style: Fireball Jutsu"),
  /* Naruto era */
  kakashi: N("Kakashi Hatake", "The Copy Ninja", 88, 50, "Lightning", "A thousand copied jutsu and the laziest posture in the village.", [["Lightning Style: Lightning Blade", 1.3, "nin"], ["Kamui", 0, "buff"], ["Water Style: Water Dragon Bullet", 1.2, "nin"]], "Lightning Style: Lightning Blade"),
  guy: N("Might Guy", "Konoha's beautiful green beast", 90, 54, null, "No ninjutsu, no genjutsu, and eight gates.", [["Morning Peacock", 1.3, "tai"], ["Gate of Wonder", 0, "buff"], ["Evening Elephant", 1.35, "tai"]], "Morning Peacock"),
  naruto: N("Naruto Uzumaki", "Nine-Tails jinchuriki", 97, 56, "Wind", "Shadow clones past counting and a beast that finally likes him.", [["Rasenshuriken", 1.35, "nin"], ["Kurama Chakra Mode", 0, "buff"], ["Tailed Beast Rasengan", 1.3, "nin"]], "Rasenshuriken"),
  sasuke: N("Sasuke Uchiha", "The last Uchiha", 96, 56, "Lightning", "Eyes that cost him everything, used exactly as intended.", [["Lightning Style: Kirin", 1.35, "nin"], ["Susanoo", 0, "guard"], ["Amaterasu", 1.3, "nin"]], "Lightning Style: Kirin"),
  sakura: N("Sakura Haruno", "Tsunade's student", 84, 44, "Earth", "Perfect control, monstrous strength, and no patience left.", [["Chakra Enhanced Strength", 1.35, "tai"], ["Strength of a Hundred Seal", 0, "buff"], ["Mystical Palm Jutsu", 0, "buff"]], "Strength of a Hundred Seal"),
  itachi: N("Itachi Uchiha", "Clan killer", 94, 52, "Fire", "Every fight with him is a genjutsu you lost before it started.", [["Tsukuyomi", 1.3, "gen"], ["Amaterasu", 1.35, "nin"], ["Susanoo", 0, "guard"]], "Tsukuyomi"),
  pain: N("Pain", "Leader of Akatsuki", 95, 48, "Chakra", "Six bodies, one will, and gravity taking orders.", [["Almighty Push", 1.3, "nin"], ["Chibaku Tensei", 1.4, "nin"], ["Preta Path Absorption", 0, "guard"]], "Chibaku Tensei"),
  konan: N("Konan", "God's Angel", 84, 44, "Wind", "Six hundred billion explosive tags, folded into paper.", [["Paper Ocean of Tags", 1.35, "nin"], ["Paper Shuriken", 1.15, "tai"], ["Paper Body", 0, "guard"]], "Paper Ocean of Tags"),
  deidara: N("Deidara", "Art is an explosion", 84, 46, "Explosion Release", "Mouths in his hands and a very short definition of beauty.", [["Explosion Style: Detonating Clay", 1.35, "nin"], ["C2 Dragon", 1.25, "nin"], ["Clay Clone", 0, "buff"]], "Explosion Style: Detonating Clay"),
  sasori: N("Sasori of the Red Sand", "Puppet master", 86, 42, null, "Turned himself into a puppet so he would never have to age.", [["Red Secret Technique", 1.35, "tai"], ["Poison Senbon Rain", 1.2, "nin"], ["Iron Sand Shield", 0, "guard"]], "Red Secret Technique"),
  hidan: N("Hidan", "Immortal zealot", 76, 40, null, "Cannot be killed and will explain his religion while you try.", [["Curse Ritual Scythe", 1.3, "tai"], ["Blood Circle", 0, "buff"], ["Triple Scythe Sweep", 1.15, "tai"]], "Curse Ritual Scythe"),
  kakuzu: N("Kakuzu", "The bounty collector", 86, 42, "Earth", "Five hearts, five natures, and a grudge older than your village.", [["Earth Grudge Fear", 1.3, "nin"], ["Fire Style: Searing Migraine", 1.25, "nin"], ["Iron Skin", 0, "guard"]], "Earth Grudge Fear"),
  /* the one member the game never had: half a spy, half something older than the villages */
  zetsu: N("Zetsu", "The one who watches from the ground", 74, 50, "Wood Release", "Comes up out of the floor, remembers everything, and was never entirely one thing.", [["Spore Technique", 1.1, "nin"], ["Mayfly", 0, "guard"], ["Wood Release: Binding", 1.25, "nin"]], "Mayfly"),
  gaara: N("Gaara", "Fifth Kazekage", 88, 40, "Magnet Release", "The sand moves before he decides to move it.", [["Magnet Style: Sand Burial", 1.35, "nin"], ["Sand Shield", 0, "guard"], ["Sand Tsunami", 1.2, "nin"]], "Magnet Style: Sand Burial"),
  neji: N("Neji Hyuga", "Hyuga prodigy", 72, 46, null, "Sees all 361 points and intends to close 64 of them.", [["Eight Trigrams Sixty-Four Palms", 1.35, "tai"], ["Eight Trigrams Palm Rotation", 0, "guard"], ["Gentle Fist", 1.15, "tai"]], "Eight Trigrams Sixty-Four Palms"),
  lee: N("Rock Lee", "The hard worker", 70, 50, null, "No ninjutsu at all. Still might be faster than you.", [["Front Lotus", 1.35, "tai"], ["Gate of Life", 0, "buff"], ["Leaf Whirlwind", 1.15, "tai"]], "Front Lotus"),
  shikamaru: N("Shikamaru Nara", "Two hundred IQ", 68, 40, null, "Has already run this fight two hundred moves ahead.", [["Shadow Possession", 1.1, "gen"], ["Shadow Strangle", 1.3, "gen"], ["Trap Setup", 0, "buff"]], "Shadow Possession"),
  kabuto: N("Kabuto Yakushi", "Snake sage", 90, 46, "Wind", "Rebuilt himself out of every bloodline he could steal.", [["Edo Tensei", 1.3, "nin"], ["Chakra Scalpel", 1.25, "tai"], ["Sage Mode", 0, "buff"]], "Edo Tensei"),
  obito: N("Obito Uchiha", "The masked man", 98, 56, "Fire", "Started the war. Intends to end the world with it.", [["Kamui Phase", 0, "guard"], ["Truth-Seeking Orbs", 1.35, "nin"], ["Ten-Tails Chakra Blast", 1.4, "nin"]], "Truth-Seeking Orbs"),
  madaraRe: N("Madara Uchiha", "Reanimated", 102, 54, "Fire", "Brought back against his will and delighted about it anyway.", [["Susanoo: Yasaka Beads", 1.35, "nin"], ["Wood Style: True Thousand Hands", 1.3, "nin"], ["Perfect Susanoo", 0, "guard"]], "Susanoo: Yasaka Beads"),
  kaguya: N("Kaguya Otsutsuki", "The Rabbit Goddess", 110, 58, "Chakra", "The origin of every drop of chakra in the world, and it wants it back.", [["All-Killing Ash Bones", 1.45, "nin"], ["Expansive Truth-Seeking Orb", 1.4, "nin"], ["Dimension Shift", 0, "guard"]], "All-Killing Ash Bones"),
  /* New Era */
  narutoAdult: N("Naruto Uzumaki", "Seventh Hokage", 100, 56, "Wind", "Older, tireder, and still the strongest thing in the room.", [["Baryon Mode", 0, "buff"], ["Tailed Beast Rasenshuriken", 1.4, "nin"], ["Six Paths Sage Mode", 0, "buff"]], "Baryon Mode"),
  sasukeAdult: N("Sasuke Uchiha", "The shadow Hokage", 99, 56, "Lightning", "Walks the borders so nobody else has to.", [["Susanoo: Yasaka Beads", 1.4, "nin"], ["Amaterasu", 1.3, "nin"], ["Rinnegan Shift", 0, "guard"]], "Susanoo: Yasaka Beads"),
  kawaki: N("Kawaki", "The vessel", 92, 50, "Chakra", "A body rebuilt as someone else's container, fighting it the whole way.", [["Karma Absorption", 0, "guard"], ["Body Weapon Strike", 1.35, "tai"], ["Chakra Blade Arm", 1.25, "tai"]], "Body Weapon Strike"),
  boruto: N("Boruto Uzumaki", "The Hokage's son", 82, 50, "Lightning", "Resents the name and fights exactly like the man who gave it to him.", [["Vanishing Rasengan", 1.35, "nin"], ["Lightning Style: Purple Lightning", 1.25, "nin"], ["Shadow Clone Jutsu", 0, "buff"]], "Vanishing Rasengan"),
  sarada: N("Sarada Uchiha", "Next in line", 80, 48, "Lightning", "Sharingan from one parent, punching power from the other.", [["Chakra Enhanced Strength", 1.3, "tai"], ["Lightning Style: Lightning Blade", 1.25, "nin"], ["Sharingan Read", 0, "buff"]], "Chakra Enhanced Strength"),
  mitsuki: N("Mitsuki", "Synthetic human", 80, 50, "Wind", "Grown in a tank by someone who calls him a son anyway.", [["Sage Transformation", 0, "buff"], ["Wind Style: Breakthrough", 1.25, "nin"], ["Snake Strike", 1.2, "tai"]], "Sage Transformation"),
  koji: N("Kashin Koji", "The masked toad sage", 92, 48, "Fire", "Uses Jiraiya's techniques and will not say why.", [["Fire Style: Flame Bullet", 1.3, "nin"], ["Toad Sage Mode", 0, "buff"], ["Rasengan", 1.25, "nin"]], "Toad Sage Mode"),
  delta: N("Delta", "Inner", 88, 52, null, "Eyes that fire beams and a temper shorter than the fight.", [["Absorption Beam", 1.35, "nin"], ["Reinforced Kick", 1.2, "tai"], ["Body Reboot", 0, "buff"]], "Absorption Beam"),
  jigen: N("Jigen", "The vessel of Isshiki", 104, 56, "Chakra", "Shrinks the world down to a corridor you cannot leave.", [["Shrink Rods", 1.4, "nin"], ["Sukunahikona Shift", 0, "guard"], ["Daikokuten Rod Rain", 1.35, "nin"]], "Shrink Rods"),
  /* ---- Twenty-four names the cast was missing. Twelve of eighty were women,
       and the absences were not obscure ones: Hinata, Ino, Shizune, Temari,
       Tenten, Kurenai, Anko, Mito Uzumaki who held the Nine-Tails for fifty
       years before Kushina did. They are in the rosters, the Bingo Book, the
       Village Roll, the reserves and the succession the same as anybody. ---- */
  mito: N("Mito Uzumaki", "The First's wife, first jinchuriki", 86, 34, "Water", "Held the Nine-Tails inside herself for fifty years and ran the village's seals while she did it.", [["Adamantine Sealing Chains", 1.3, "nin"], ["Nine-Tails Chakra Suppression", 0, "guard"], ["Uzumaki Sealing Formula", 1.15, "nin"]], "Adamantine Sealing Chains"),
  pakura: N("Pakura", "The Hero of the Sand", 80, 46, "Scorch Release", "Scorch Release, and a country that traded her life for a truce and then built her a statue.", [["Scorch Style: Incinerating Flare", 1.3, "nin"], ["Searing Palm", 1.15, "tai"], ["Heat Haze Mirage", 0, "buff"]], "Scorch Style: Incinerating Flare"),
  rin: N("Rin Nohara", "Team Minato's medic", 58, 40, "Water", "The best medic in her year, and the reason two of her squad became what they became.", [["Mystical Palm Jutsu", 0, "heal"], ["Water Style: Water Bullet", 1.1, "nin"], ["Field Surgery", 0, "heal"]], "Mystical Palm Jutsu"),
  yugito: N("Yugito Nii", "Two-Tails jinchuriki", 82, 58, "Fire", "Kumogakure raised her to hold the Two-Tails and she held it better than anyone expected.", [["Cat Claw: Blazing Talon", 1.25, "tai"], ["Two-Tails Cloak", 0, "buff"], ["Hellcat Fireball", 1.2, "nin"]], "Cat Claw: Blazing Talon"),
  kurenai: N("Kurenai Yuhi", "Konoha's genjutsu mistress", 70, 44, "Fire", "The best genjutsu in the village and absolutely no interest in proving it twice.", [["Demonic Illusion: Tree Binding Death", 1.3, "gen"], ["Flower Petal Escape", 0, "evade"], ["Genjutsu Binding", 1.1, "gen"]], "Demonic Illusion: Tree Binding Death"),
  anko: N("Anko Mitarashi", "Special jonin, Torture and Interrogation", 72, 52, "Earth", "Orochimaru's discarded student, carrying his mark and an appetite for the work he trained into her.", [["Striking Shadow Snakes", 1.25, "nin"], ["Twin Snake Sacrifice", 1.3, "nin"], ["Hidden Shadow Snake Hands", 1.1, "tai"]], "Striking Shadow Snakes"),
  yugao: N("Yugao Uzuki", "ANBU, Squad Leader", 74, 60, "Wind", "Carries a sword for the black operations and does not talk about where it has been.", [["Moonlight Slash", 1.3, "ken"], ["Crescent Moon Dance", 1.25, "ken"], ["Silent Approach", 0, "evade"]], "Moonlight Slash"),
  tsume: N("Tsume Inuzuka", "Head of the Inuzuka", 72, 56, "Earth", "Runs the clan and the tracking corps in the same voice, which is a loud one.", [["Fang Passing Fang", 1.25, "tai"], ["Kuromaru: Twin Fang", 1.2, "tai"], ["Beast Scent Tracking", 0, "buff"]], "Fang Passing Fang"),
  shizune: N("Shizune", "The Hokage's aide", 66, 46, "Water", "Ran the hospital, the paperwork and the Hokage herself, usually all three in the same afternoon.", [["Poison Mist", 1.2, "nin"], ["Senbon Launcher", 1.15, "wep"], ["Mystical Palm Jutsu", 0, "heal"]], "Poison Mist"),
  hinata: N("Hinata Hyuga", "Heiress of the main house", 74, 54, "Water", "Written off by her own house for being gentle, which turned out to be the wrong reading of her entirely.", [["Gentle Step: Twin Lion Fists", 1.3, "tai"], ["Eight Trigrams Sixty-Four Palms", 1.25, "tai"], ["Byakugan: Full Field", 0, "buff"]], "Gentle Step: Twin Lion Fists"),
  ino: N("Ino Yamanaka", "Sensor and mind-walker", 70, 52, "Earth", "Goes into other people's heads for a living and came out of the war running the whole allied network.", [["Mind Body Switch Jutsu", 1.2, "gen"], ["Mind Transmission", 0, "buff"], ["Mind Destruction Jutsu", 1.25, "gen"]], "Mind Body Switch Jutsu"),
  tenten: N("Tenten", "The weapons mistress", 68, 56, "Earth", "Perfect aim, a scroll full of steel, and a standing argument that weapons are a discipline.", [["Rising Twin Dragons", 1.3, "wep"], ["Scroll of the Sky", 1.2, "wep"], ["Chain Bind", 1.1, "wep"]], "Rising Twin Dragons"),
  temari: N("Temari", "The Kazekage's sister", 78, 58, "Wind", "A fan the size of a door and the most dangerous tactical mind in the Sand delegation.", [["Wind Style: Great Sickle Weasel", 1.3, "nin"], ["Cyclone Scythe", 1.2, "nin"], ["Summoning: Kamatari", 1.25, "sum"]], "Wind Style: Great Sickle Weasel"),
  karin: N("Karin Uzumaki", "Sensor of the Hideout", 64, 46, "Water", "Uzumaki blood, a sensor range nobody can match, and a bite that heals whatever is wrong with you.", [["Mind's Eye of the Kagura", 0, "buff"], ["Adamantine Chains", 1.2, "nin"], ["Healing Bite", 0, "heal"]], "Mind's Eye of the Kagura"),
  tayuya: N("Tayuya", "The Sound Four", 68, 50, "Earth", "Plays three summoned giants with a flute.", [["Demon Flute: Phantom Sound Chains", 1.3, "gen"], ["Summoning: Doki", 1.2, "sum"], ["Curse Mark: Second State", 0, "buff"]], "Demon Flute: Phantom Sound Chains"),
  guren: N("Guren", "Crystal Release", 76, 50, "Crystal Release", "Grows crystal out of the air and out of people, and was the only one Orochimaru never quite owned.", [["Crystal Style: Jade Crystal Blade", 1.3, "nin"], ["Crystal Encampment Wall", 0, "guard"], ["Shattering Petal Storm", 1.25, "nin"]], "Crystal Style: Jade Crystal Blade"),
  fu: N("Fu", "Seven-Tails jinchuriki", 78, 62, "Earth", "Takigakure's jinchuriki, cheerful about a life that gave her almost no reason to be.", [["Scale Powder", 1.2, "nin"], ["Seven-Tails Cloak", 0, "buff"], ["Insect Wing Flurry", 1.25, "tai"]], "Scale Powder"),
  samui: N("Samui", "Kumo jonin", 70, 54, "Water", "Says about four words a mission and every one of them is the operative one.", [["Water Style: Rising Tide", 1.2, "nin"], ["Lightning Blade Guard", 0, "guard"], ["Cool Assessment", 0, "buff"]], "Water Style: Rising Tide"),
  karui: N("Karui", "Kumo jonin", 68, 58, "Lightning", "Swings first, apologises never, and is usually right about who deserved it.", [["Lightning Style: Sword Flash", 1.3, "ken"], ["Cleaving Strike", 1.15, "tai"], ["Kumo Blade Form", 0, "buff"]], "Lightning Style: Sword Flash"),
  mabui: N("Mabui", "The Raikage's assistant", 62, 44, "Lightning", "Moves people across countries in an instant, which very nearly kills whoever is being moved.", [["Heavenly Transfer Technique", 1.1, "nin"], ["Lightning Relay", 1.15, "nin"], ["Administrative Recall", 0, "buff"]], "Heavenly Transfer Technique"),
  hanabi: N("Hanabi Hyuga", "Head of the Hyuga", 76, 56, "Fire", "Took the main house young and runs it better than the generation that trained her.", [["Eight Trigrams Sixty-Four Palms", 1.25, "tai"], ["Gentle Fist: Air Palm", 1.2, "tai"], ["Byakugan: Full Field", 0, "buff"]], "Eight Trigrams Sixty-Four Palms"),
  himawari: N("Himawari Uzumaki", "The Hokage's daughter", 66, 52, "Wind", "Byakugan out of nowhere, her mother's calm, and her father's absolute refusal to be talked out of anything.", [["Gentle Fist", 1.2, "tai"], ["Uzumaki Reserves", 0, "buff"], ["Air Palm", 1.15, "tai"]], "Gentle Fist"),
  sumire: N("Sumire Kakei", "Scientific Ninja Tool division", 68, 48, "Water", "Built as somebody's weapon, chose research instead, and is better at it than the people who made her.", [["Nue: Rift Summon", 1.25, "sum"], ["Scientific Tool: Overcharge", 1.2, "nin"], ["Cursed Seal Release", 0, "buff"]], "Nue: Rift Summon"),
  chocho: N("Chocho Akimichi", "Konoha chunin", 64, 44, "Earth", "Absolutely certain of her own worth, which in this line of work is most of the battle.", [["Expansion Jutsu", 1.2, "tai"], ["Butterfly Bullet Bombing", 1.3, "tai"], ["Partial Multi-Size", 0, "buff"]], "Butterfly Bullet Bombing"),
  mirai: N("Mirai Sarutobi", "Konoha jonin", 70, 54, "Wind", "Asuma's daughter, born after he died, carrying his blades and none of his habits.", [["Wind Style: Blade Extension", 1.25, "ken"], ["Genjutsu: Bound Shadow", 1.15, "gen"], ["Twin Trench Knives", 1.2, "ken"]], "Wind Style: Blade Extension"),
  tajima: N("Tajima Uchiha", "Uchiha patriarch", 86, 40, "Fire", "Madara's father. Buried more sons than he raised.", [["Fire Style: Dragon Flame Bomb", 1.25, "nin"], ["Sharingan Read", 0, "buff"], ["Gunbai Sweep", 1.15, "tai"]], "Fire Style: Dragon Flame Bomb"),
  kawarama: N("Kawarama Senju", "Senju son", 70, 38, "Water", "Died young, the way most of them did back then.", [["Water Bullet", 1.1, "nin"], ["Kunai Rush", 1.15, "tai"]], "Water Bullet"),
  toka: N("Toka Senju", "Genjutsu guard", 78, 42, null, "Guards the Senju compound and nobody gets past her twice.", [["Sly Mind Affect", 1.25, "gen"], ["Naginata Sweep", 1.2, "tai"], ["Illusion Screen", 0, "buff"]], "Sly Mind Affect"),
  secondRaikage: N("A the Second", "Kumo's founder-son", 92, 48, "Lightning", "Armour of lightning and a temper to match it.", [["Lightning Armour", 0, "guard"], ["Hell Stab", 1.35, "tai"], ["Thunder Charge", 1.2, "tai"]], "Hell Stab"),
  byakuren: N("Byakuren", "First Mizukage", 84, 40, "Water", "Founded a village out of a country that kept drowning.", [["Water Style: Grand Waterfall Flow", 1.3, "nin"], ["Mist Veil", 0, "buff"], ["Water Prison", 1.15, "nin"]], "Water Style: Grand Waterfall Flow"),
  reto: N("Reto", "First Kazekage", 82, 40, "Wind", "Founded Sunagakure and sat at the first summit of the five. Assassinated for it.", [["Wind Style: Gale Palm", 1.2, "nin"], ["Wind Style: Vacuum Sphere", 1.25, "nin"], ["Earth Style: Mud Wall", 0, "guard"]], "Wind Style: Vacuum Sphere"),
  shamon: N("Shamon", "Second Kazekage", 84, 42, "Wind", "The first to research jinchuriki, and the first Suna puppeteer worth the name.", [["Puppet Technique", 1.2, "wep"], ["Wind Style: Gale Palm", 1.15, "nin"], ["Chakra Threads", 0, "buff"]], "Puppet Technique"),
  thirdKazekage: N("The Third Kazekage", "Wielder of the Iron Sand", 90, 50, "Magnet Release", "Iron Sand, drawn out of studying a jinchuriki. The strongest Kazekage they ever had, and Sasori took him.", [["Magnet Style: Iron Sand", 1.35, "nin"], ["Magnet Style: Sand Burial", 1.25, "nin"], ["Iron Sand Drizzle", 1.2, "nin"]], "Magnet Style: Iron Sand"),
  firstRaikage: N("A", "First Raikage", 84, 44, "Lightning", "Founded Kumogakure and gave every Raikage after him the same name.", [["Lightning Style: Static Shock", 1.2, "nin"], ["Lightning Release Chakra Mode", 0, "buff"], ["Lariat", 1.25, "tai"]], "Lightning Release Chakra Mode"),
  ishikawa: N("Ishikawa", "First Tsuchikage", 84, 44, "Earth", "Founded Iwagakure, taught Mu, and was old at the first summit of the five.", [["Earth Style: Mud Wall", 0, "guard"], ["Earth Style: Golem", 1.25, "nin"], ["Earth Style: Sticky Earth Drop", 1.2, "nin"]], "Earth Style: Golem"),
  thirdMizukage: N("The Third Mizukage", "Third Mizukage", 82, 42, "Water", "Byakuren's bodyguard before the seat, and never named in any record since.", [["Water Style: Water Dragon Bullet", 1.25, "nin"], ["Hiding in Mist", 0, "buff"], ["Water Style: Exploding Shark Bomb", 1.2, "nin"]], "Water Style: Water Dragon Bullet"),
  darui: N("Darui", "Fifth Raikage", 84, 44, "Lightning", "Laconic, left-handed, and holds Storm Release nobody else in Kumo can.", [["Storm Style: Laser Circus", 1.3, "nin"], ["Black Panther", 1.2, "nin"], ["Lightning Style: False Darkness", 1.15, "nin"]], "Storm Style: Laser Circus"),
  kurotsuchi: N("Kurotsuchi", "Fourth Tsuchikage", 80, 42, "Lava Release", "Onoki's granddaughter, and harder to argue with than he was.", [["Lava Style: Quicklime Congealing", 1.3, "nin"], ["Lava Style: Scorching Stream", 1.2, "nin"], ["Earth Style: Mud Wall", 0, "guard"]], "Lava Style: Quicklime Congealing"),
  yagura: N("Yagura Karatachi", "Fourth Mizukage", 86, 48, "Water", "A child's face on the man who made it the Bloody Mist, and something else behind his eyes.", [["Water Style: Water Mirror", 1.25, "nin"], ["Coral Palm", 1.2, "tai"], ["Version Two Transformation", 0, "buff"]], "Water Style: Water Mirror"),
  mei: N("Mei Terumi", "Fifth Mizukage", 85, 46, "Lava Release", "Boil and Lava both, and a temper about being unmarried.", [["Lava Style: Melting Apparition", 1.3, "nin"], ["Boil Style: Steam Ram", 1.25, "nin"], ["Water Style: Water Dragon Bullet", 1.15, "nin"]], "Lava Style: Melting Apparition"),
  chojuro: N("Chojuro", "Sixth Mizukage", 82, 44, "Water", "Carries Hiramekarei and used to apologise for it.", [["Hiramekarei Unleashing", 1.3, "wep"], ["Water Style: Exploding Shark Bomb", 1.2, "nin"], ["Water Style: Hiding in Mist", 0, "buff"]], "Hiramekarei Unleashing"),
  shikadai: N("Shikadai Nara", "Jonin Commander", 74, 40, "Wind", "His father's mind and his mother's patience, which is to say none.", [["Shadow Possession Jutsu", 1.15, "gen"], ["Wind Style: Gale Palm", 1.1, "nin"], ["Shadow Sewing", 1.2, "gen"]], "Shadow Possession Jutsu"),
  rasa: N("Rasa", "Fourth Kazekage", 84, 42, "Magnet Release", "Gold dust, and a son he sealed a beast into.", [["Magnet Style: Gold Dust Wave", 1.3, "nin"], ["Gold Armour", 0, "guard"], ["Sand Spear", 1.15, "nin"]], "Magnet Style: Gold Dust Wave"),
  kushina: N("Kushina Uzumaki", "The Red Hot-Blooded Habanero", 82, 44, "Water", "Chakra chains that can hold a tailed beast still.", [["Adamantine Chains", 1.3, "nin"], ["Uzumaki Barrier", 0, "guard"], ["Kunai Flurry", 1.15, "tai"]], "Adamantine Chains"),
  kimimaro: N("Kimimaro", "Last of the Kaguya", 78, 46, null, "Dying of something nobody can name, and still the hardest fight in the country.", [["Dance of the Larch", 1.3, "tai"], ["Dance of the Seedling Fern", 1.35, "tai"], ["Bone Armour", 0, "guard"]], "Dance of the Seedling Fern"),
  isshiki: N("Isshiki Otsutsuki", "The one inside Jigen", 108, 56, "Chakra", "Shrinks his own body through the gaps in yours.", [["Shrink Rods", 1.4, "nin"], ["Sukunahikona Shift", 0, "guard"], ["Daikokuten Rod Rain", 1.35, "nin"]], "Shrink Rods"),
  code: N("Code", "The failed vessel", 94, 52, "Chakra", "White Karma, no limiter, and a grudge he enjoys.", [["Claw Marks", 1.35, "nin"], ["Karma Surge", 0, "buff"], ["Chakra Claw", 1.2, "tai"]], "Claw Marks"),
  eida: N("Eida", "Senrigan", 86, 44, null, "Sees everything that happens anywhere, and everyone loves her for it.", [["Senrigan Read", 0, "buff"], ["Charm Wave", 1.3, "gen"], ["Perfect Counter", 1.25, "tai"]], "Charm Wave"),
  urashiki: N("Urashiki Otsutsuki", "The chakra thief", 96, 54, "Chakra", "Steals chakra, rewinds time, and gloats through both.", [["Time Rewind", 0, "guard"], ["Chakra Siphon Rod", 1.3, "nin"], ["Fishing Rod Snare", 1.2, "tai"]], "Chakra Siphon Rod"),
  momoshiki: N("Momoshiki Otsutsuki", "The harvester", 106, 54, "Chakra", "Eats chakra fruit and treats your world as an orchard.", [["Absorb and Amplify", 1.4, "nin"], ["Rinnegan Shrink", 1.35, "nin"], ["Golden Barrier", 0, "guard"]], "Absorb and Amplify"),
};

/* reverse lookup — a student's name to whichever NAMED entry it belongs to, if any.
   a canon figure already has a real death year and a real history tracked elsewhere;
   nothing that only knows how to make up genin fates should be allowed near them. */
export const NAMED_ID_BY_NAME = {};

Object.entries(NAMED).forEach(([id, v]) => { NAMED_ID_BY_NAME[v.name] = id; });


export const ERA_RESERVE = {
  warring: ["tajima", "kawarama", "toka", "izuna", "butsuma"],
  founding: ["secondRaikage", "byakuren", "toka", "mito", "hiruzen", "danzo", "onoki"],
  sannin: ["sakumo", "onoki", "minato", "ay", "killerb", "rasa", "kushina", "mito", "pakura", "tsume"],
  third: ["hiruzen", "jiraiya", "tsunade", "orochimaru", "danzo", "chiyo", "onoki", "rasa", "kushina", "shizune", "mabui", "pakura"],
  naruto: ["tsunade", "jiraiya", "orochimaru", "hiruzen", "onoki", "ay", "killerb", "danzo", "kimimaro", "zabuza", "chiyo", "rasa", "mei", "kurotsuchi", "yugito", "mabui", "tsume", "yugao"],
  boruto: ["isshiki", "code", "eida", "urashiki", "kawaki", "gaara", "kakashi", "narutoAdult", "shizune", "mei", "kurotsuchi", "tenten"],
};

export const NAMED_ERA = {};

ERAS.forEach((e, i) => {
  [].concat(e.roster || [], ERA_RESERVE[e.id] || [], e.bosses || []).forEach((id) => { if (NAMED_ERA[id] === undefined) NAMED_ERA[id] = i; });
});

export const eraIndex = (c) => ERAS.findIndex((e) => e.id === c.era);


export function newsItem(c, txt, cat, big) {
  if (!c.news) c.news = [];
  txt = tidy(txt);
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
  if (!c) return clan ? givenName(roll(50) ? "m" : "f") + " " + clan : randName(roll(50) ? "m" : "f");
  if (!c.usedNames) c.usedNames = [];
  for (let i = 0; i < 30; i++) {
    const n = (clan ? givenName(roll(50) ? "m" : "f") + " " + clan : randName(roll(50) ? "m" : "f"));
    if (!c.usedNames.includes(n) && !folkDead(c, n)) { c.usedNames.push(n); return n; }
  }
  return clan ? givenName(roll(50) ? "m" : "f") + " " + clan : randName(roll(50) ? "m" : "f");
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
export function killClanFolk(c, clan, n) {
  const out = [];
  const roster = c.clanMembers && c.clanMembers[clan];
  if (roster) {
    const live = roster.filter((m) => m.alive && m.role !== "Clan Head");
    for (let i = 0; i < n && live.length; i++) {
      const idx = R(live.length);
      const m = live[idx]; live.splice(idx, 1);
      m.alive = false; killFolk(c, m.name); out.push(m.name);
    }
  }
  while (out.length < n) { const nm = freshName(c, clan); killFolk(c, nm); out.push(nm); }
  return out;
}

export function killNamed(c, id, L, how, claimVid) {
  if (!id || !NAMED[id] || c.dead.includes(id) || isPlayerNamed(c, id)) return;
  c.dead.push(id);
  c.roster = c.roster.filter((x) => x !== id);
  c.reanimated = (c.reanimated || []).filter((x) => x !== id);
  newsItem(c, NAMED[id].name + ", " + namedTitle(c, id) + ", " + how + ".", "OBITUARIES", lvlOf(c, id) >= 88);
  if (!c.watching) try { attachDeathViews(c, NAMED[id].name, how, namedVillage(id), lvlOf(c, id)); } catch (e) { /* the record can live without four versions */ }
  VILLAGES.forEach((v) => {
    const ln = c.line && c.line[v.id];
    if (ln && ln.current && ln.current.id === id) {
      /* if you are taking this seat yourself, the village does not get to name anyone else */
      if (claimVid === v.id) return;
      const kt = c.kages[v.id] ? c.kages[v.id].title : "Kage";
      const root = chron(c, { cat: "deaths", big: true, kind: "kage", txt: NAMED[id].name + ", " + kt + " of " + v.name + ", " + how + "." });
      c.lastKageDeath = { id, vid: v.id, name: NAMED[id].name, title: kt, root, year: c.year };
      echo(c, "kageMemory", 20, { vid: v.id, name: NAMED[id].name, root });
      echo(c, "kageHistorians", 50, { vid: v.id, name: NAMED[id].name, root });
      /* the one way a seat changes hands: through the line, with the next holder
         checked for being alive, of their era and old enough. this used to take
         the next name off the queue blind, which is how Gaara became Kazekage at 7. */
      const nw = handOverSeat(c, v.id, { why: "died in office" });
      if (nw) newsItem(c, nw.name + " has taken the hat as " + nw.title + " of " + v.name + ".", "THE VILLAGES", true);
    } else if (c.kages[v.id] && c.kages[v.id].named === id) {
      c.kages[v.id] = { named: null, name: randName(Math.random() < 0.5 ? "m" : "f"), title: c.kages[v.id].title };
    }
  });
  const res = (ERA_RESERVE[c.era] || []).filter((x) => !c.dead.includes(x) && !c.roster.includes(x) && !isPlayerNamed(c, x));
  if (res.length) {
    const r = pick(res);
    c.roster.push(r);
    newsItem(c, NAMED[r].name + ", " + namedTitle(c, r) + ", has been entered into the Bingo Book among the strongest alive.", "BINGO BOOK");
  }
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
    ? n.name + " is dead. There has not been a kill like this in a generation, and every history from here treats it as a hinge point."
    : tier === 3 ? n.name + " is dead by your hand. The Bingo Book is already being reprinted."
    : tier === 2 ? n.name + " is dead. That name meant something, and you are the reason it is past tense now."
    : n.name + " is dead. One more name off the list that matters.";
  P(L, tierLine + " +" + money(bonusRyo) + ".", "e");
  newsItem(c, c.name + " has killed " + n.name + ", " + namedTitle(c, id) + ".", "OBITUARIES", n.lvl >= 80);
  const milestone = count === 1 ? "First Kill of Note" : count === 5 ? "Executioner" : count === 10 ? "Death Incarnate" : count === 20 ? "The Reaper Made Flesh" : null;
  if (milestone) { addTitle(c, milestone); newsItem(c, c.name + " has now killed " + count + " names the Bingo Book tracked. " + milestone + ".", "BINGO BOOK", count >= 10); }
  c.killFlash = { name: n.name, title: namedTitle(c, id), tier, count, ryo: bonusRyo };
  const minds = whoMinds(c, id, n.name); if (minds === "thanks") thanks(c, L, id);
  if (minds === "feud" && n.lvl >= 60 && roll(tier >= 3 ? 55 : 35)) vendettaStart(c, L, n.name, "the death of " + n.name, 40 + tier * 10);
  /* what happened, and what the world was told */
  const secret = (c.rogue || c.anbu) && roll(50);
  const kd = c.lastKageDeath && c.lastKageDeath.id === id && c.lastKageDeath.year === c.year ? c.lastKageDeath : null;
  if (kd || n.lvl >= 85) {
    const eid = kd ? kd.root : chron(c, { cat: "deaths", big: true, txt: n.name + ", " + namedTitle(c, id) + ", is killed." });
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
