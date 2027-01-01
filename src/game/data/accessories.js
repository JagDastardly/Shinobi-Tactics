/* What people carry besides their clothes: five things for each of the eight skills, one that only a certain village makes, and eight jars for those who carry sand.
     at        where it is worn: back, hip, leg, chest, or small (a wrist, an ear). One thing for each place. SLOT says which part of a look that is (data/looks.js)
     s, g      the skill it belongs to and the grade that is needed for it (core/grades.js: 1 is D, 5 is S)
     like      who is likely to have it, among all the people who could: temperaments and traits (data/gifts.js). A + is twice as likely again. not: who hardly ever has it
     y         the year in which somebody first made it
     clan      families that are known for it          of: the only village that makes it          blood: the only family that makes it          arm: how somebody fights with it (systems/readied.js)
   FREE: what anybody may carry without having learned anything for it. more: villages where many people do
   core/accessories.js decides who carries what, ui/gearPieces.js draws each of them, and ui/figureGear.js puts them on somebody.
   A new one: a line here and an entry in ITEMS. The wardrobe, everybody in the world and all scenes know it then, and tests/accessories.cjs checks it */
import { gradeIdx } from "../core/grades.js";

export const SLOT = { back: "carry", hip: "side", leg: "thigh", chest: "sling", small: "bit" };
/* somebody without any of it: at home, at a wedding, in bed */
export const NO_GEAR = { carry: "none", side: "none", thigh: "none", sling: "none", bit: "none" };
export const PLACE_NAME = { back: "Back", hip: "Hip", leg: "Leg", chest: "Across the chest", small: "Wrist or ear" };
const T = (id, at, g, n, d, o) => ({ id, at, g, n, d, ...(o || {}) }), l = (s) => s.split(" ");
/* the order of the skills is that of the page with your skills */
export const BY_SKILL = {
  nin: [
    T("scrolls", "hip", 1, "Two Scrolls", "One is full of techniques. The other one is still empty, for whatever you find.", { like: l("curious scholar raisedbook"), not: l("blunt literal") }),
    T("tags", "leg", 2, "Paper Tags", "Four seals on a strap around the thigh. Three of them explode.", { like: l("reckless+ suspicious hot spark"), not: l("gentle merciful timid"), clan: l("Gansaku Uzumaki") }),
    T("rolls", "chest", 3, "Row of Scrolls", "Five small scrolls on a belt across the chest, each with a seal of its own color.", { like: l("patient scholar spark wide") }),
    T("contract", "back", 4, "Summoning Contract", "A thick scroll that an animal has signed as well. It is worn across the lower back.", { like: l("loyal+ gentle animal+ beloved"), not: l("suspicious"), clan: l("Senju Hatake Sarutobi") }),
    T("ringstaff", "back", 5, "Ringed Staff", "A staff with six loose rings. The man who taught the first shinobi is said to have walked with one, and you can hear it from far away.", { like: l("patient+ merciful teacher coolhead enduring"), not: l("reckless"), clan: l("Sarutobi"), arm: "blade" }),
  ],
  gen: [
    T("bells", "hip", 1, "Small Bells", "Three bells on a red cord. Whoever has heard them once listens for them, and that is when it begins.", { like: l("charming curious jealous") }),
    T("flute", "hip", 2, "Flute", "Black lacquer with gold. Somebody who shuts their eyes can still hear.", { like: l("charming patient dream"), not: l("blunt literal"), clan: l("Yamanaka") }),
    T("mirror", "chest", 3, "Black Mirror", "Polished black stone in a frame of bronze. Whoever looks into it sees themselves a moment too late.", { like: l("suspicious jealous proud cold"), clan: l("Yuki Suisho Akabane") }),
    T("incense", "hip", 4, "Incense Burner", "Brass, on three chains. The smoke smells like the house where somebody grew up.", { like: l("patient+ suspicious dream haunted"), not: l("reckless"), clan: l("Yamanaka") }),
    T("biwa", "back", 5, "Biwa", "A lute with four strings. Armies have laid down their swords to listen to one, and did not pick them up again.", { like: l("charming+ proud silver dream"), not: l("blunt") }),
  ],
  tai: [
    T("weights", "leg", 1, "Shin Weights", "Iron bars, sewn into cloth. Whoever has worn them for a year and takes them off is much faster.", { like: l("stubborn+ late drilled body unbroken"), not: l("greedy charming"), clan: l("Yotsuki") }),
    T("nunchaku", "hip", 2, "Nunchaku", "Two sticks with a chain between them. Everybody who learns it hits their own head first.", { like: l("reckless hot body quick"), not: l("clumsy patient") }),
    T("staves", "back", 3, "Three-Section Staff", "Three short staffs on two chains. It reaches around somebody who blocks.", { like: l("patient stubborn drilled steady"), not: l("clumsy"), clan: l("Akimichi Sarutobi") }),
    T("knuckles", "hip", 4, "Knuckle Blades", "Two short blades, one for each fist. The grip goes around all four fingers.", { like: l("blunt+ jealous temper cold body"), not: l("gentle merciful blood"), clan: l("Inuzuka Kaguya"), arm: "blade" }),
    T("beads", "chest", 5, "Monk's Beads", "Prayer beads as large as plums, worn across the chest. The monks of the fire temples fight in them.", { like: l("loyal merciful patient coolhead enduring"), not: l("greedy"), clan: l("Hyuga") }),
  ],
  str: [
    T("coil", "chest", 1, "Rope and Hook", "Sixty feet of rope over one shoulder, and an iron hook at the end of it.", { like: l("loyal stubborn curious") }),
    T("axe", "hip", 2, "Hand Axe", "It splits wood, doors and shields.", { like: l("blunt+ stubborn ox"), not: l("charming"), arm: "blade" }),
    T("sickle", "hip", 3, "Sickle and Chain", "A sickle in one hand, and a chain with an iron weight in the other.", { like: l("jealous suspicious cold grudge"), not: l("gentle clumsy"), arm: "blade" }),
    T("club", "back", 4, "Iron Club", "Iron with studs, as long as an arm and a half. It does not need an edge.", { like: l("blunt+ stubborn reckless ox temper"), not: l("gentle"), clan: l("Akimichi Yotsuki"), arm: "blade" }),
    T("hammer", "back", 5, "Great Hammer", "The head weighs more than a grown man. The straps on it are there so that the stone does not break before the wall does.", { like: l("stubborn+ loyal blunt ox+"), clan: l("Kanagi Yotsuki"), arm: "blade" }),
  ],
  spd: [
    T("holster", "leg", 1, "Kunai Holster", "At the thigh, where the hand is anyway.", { like: l("reckless loyal feet quick"), clan: l("Inuzuka Hatake") }),
    T("stars", "small", 2, "Shuriken at the Wrist", "Three shuriken on a plate at the forearm. Nobody sees a hand go to a pouch.", { like: l("jealous suspicious quick feet"), clan: l("Kazama Uchiha") }),
    T("ribbons", "hip", 3, "Long Ribbons", "Two ribbons that hang from the belt behind you. Most people never see more than these.", { like: l("charming reckless feet+ proud"), not: l("suspicious"), clan: l("Kazama") }),
    T("knives", "chest", 4, "Belt of Kunai", "Six kunai in a row across the chest.", { like: l("blunt suspicious jealous coolhead"), clan: l("Kurogane") }),
    T("windmill", "back", 5, "Windmill Shuriken", "Four blades, each nearly as long as an arm. It comes back, if somebody has thrown it well.", { like: l("reckless+ proud charming"), clan: l("Uchiha+ Hatake") }),
  ],
  con: [
    T("medkit", "hip", 1, "Medical Kit", "Bandages, scissors and thread. The sign on it means medicine.", { like: l("merciful+ gentle+ healer+ loyal"), not: l("cold blunt greedy blood"), clan: l("Senju Nara") }),
    T("spools", "leg", 2, "Wire Spools", "Three spools of steel wire. It is so thin that nobody sees it unless it is raining.", { like: l("suspicious patient steady control"), clan: l("Kazekari Tsuchigumo Uchiha") }),
    T("needles", "chest", 3, "Roll of Needles", "Needles and scalpels in a row. Whoever knows where to put them can heal somebody, or do the opposite.", { like: l("merciful patient steady healer cold"), not: l("clumsy reckless"), clan: l("Yuki Kazekari") }),
    T("puppet", "back", 4, "Wrapped Puppet", "A wooden puppet, tied up in dark cloth. Its face looks out at the top, and so does one hand.", { like: l("curious suspicious patient steady outcast"), clan: l("Kazekari+") }),
    T("medchest", "back", 5, "Medicine Chest", "Ten drawers, and a remedy for nearly everything in one of them. Healers carry it from village to village.", { like: l("merciful+ gentle+ healer+ teacher"), not: l("cold reckless"), clan: l("Senju") }),
  ],
  cha: [
    T("pills", "hip", 1, "Pill Case", "Soldier pills in a small box of lacquer. They help for a day, and you pay for it on the next one.", { like: l("greedy reckless thin leaky frail"), clan: l("Akimichi+") }),
    T("cuffs", "small", 2, "Sealed Bands", "Bands around both forearms with a formula on them. They hold back what you do not need yet.", { like: l("suspicious coolhead temper host vessel"), clan: l("Uzumaki") }),
    T("magatama", "chest", 3, "Magatama", "Curved stones on a cord, as the oldest families wear them.", { like: l("loyal proud charming pure"), clan: l("Senju Suisho") }),
    T("cloth", "hip", 4, "Written Cloth", "A long cloth with a seal on it. It takes the chakra that comes out of you when you are angry.", { like: l("stubborn temper hot haunted reserves"), clan: l("Uzumaki") }),
    T("rope", "back", 5, "Sacred Rope", "A rope from a shrine, with folded paper on it. People tie one around whatever is too strong to be touched.", { like: l("loyal reserves+ vessel+ enduring"), clan: l("Senju Uzumaki") }),
  ],
  int: [
    T("notebook", "hip", 1, "Notebook", "What people have said, and where they were looking while they said it.", { like: l("curious+ suspicious scholar mind raisedbook"), not: l("reckless slow"), clan: l("Nara Aburame") }),
    T("radio", "small", 2, "Radio", "A plug for the ear and a microphone in front of the mouth. It reaches about a mile.", { like: l("loyal leader coolhead raisedbond"), clan: l("Yamanaka"), y: 958 }),
    T("maps", "back", 3, "Map Case", "Maps of four countries, and a compass for the parts that nobody has drawn yet.", { like: l("curious+ patient senses homesick") }),
    T("brush", "back", 4, "Great Brush", "A brush as long as a person. Somebody who knows how can write a seal with it that covers a whole street.", { like: l("curious charming gentle scholar star"), arm: "blade" }),
    T("warfan", "hip", 5, "Commander's Fan", "Lacquer with a red sun. Whoever holds it up is the one who gives the orders.", { like: l("proud leader+ greedy silver mind"), not: l("timid"), clan: l("Uchiha Nara") }),
  ],
};
/* one for every village. Nobody else knows how to make it. usual: how much more often somebody there has it than something else (3 if nothing is said). The two swords are less usual, because swords are what Kumogakure is known for */
export const REGIONAL = [
  T("shortsword", "back", 2, "Sword across the Back", "A short sword with its handle at the hip. The ANBU of Konohagakure began to wear it like this, because it does not catch on branches.", { s: "spd", of: "konoha", usual: 1.8, like: l("loyal suspicious quick"), clan: l("Hatake+"), arm: "blade" }),
  T("khopesh", "hip", 2, "Curved Sword", "Bronze, and bent like the moon. It hooks the edge of a shield and pulls it away. The oldest ones were found in the desert.", { s: "tai", of: "suna", usual: 1.6, like: l("proud blunt stubborn"), arm: "blade" }),
  T("harpoon", "back", 2, "Harpoon", "For the large animals in the cold sea around Kirigakure. The teeth on it are from one of them.", { s: "str", of: "kiri", like: l("blunt cold stubborn"), clan: l("Hoshigaki+"), arm: "blade" }),
  T("broadblade", "back", 2, "Broad Blade", "Wide, straight and heavy, worn at the lower back. In Kumogakure children learn to carry it before they learn to use it.", { s: "tai", of: "kumo", like: l("loyal proud hot stubborn"), clan: l("Yotsuki Kurogane"), arm: "blade" }),
  T("pick", "back", 2, "Stonecutter's Pick", "It has opened mines, and later gates. Many in Iwagakure still have the one of their grandparents.", { s: "str", of: "iwa", like: l("stubborn loyal patient"), clan: l("Kanagi Gansaku"), arm: "blade" }),
  T("tank", "back", 2, "Air Tanks", "Air for half an hour under water, or in a gas that nobody else can breathe. Built from what was left of the old factories.", { s: "con", of: "ame", y: 948, like: l("suspicious curious patient") }),
  T("hoop", "back", 2, "Ring Blade", "A ring with an edge nearly all the way around. The people of Takigakure throw it through falling water to practice.", { s: "tai", of: "taki", like: l("charming reckless steady") }),
  T("blowpipe", "back", 2, "Blowpipe", "A long pipe of green bamboo, and darts with the down of reeds. In tall grass nobody knows where they come from.", { s: "con", of: "kusa", like: l("patient suspicious gentle") }),
  T("handdrum", "hip", 2, "Hand Drum", "A drum like an hourglass. Pull the cords and the tone goes up, until somebody next to it loses their balance.", { s: "gen", of: "oto", like: l("charming patient cold") }),
  T("chains", "chest", 2, "Sealed Chain", "A chain with two paper seals on it. The people of Uzushiogakure used it for whatever did not want to stay where it was.", { s: "cha", of: "uzu", like: l("stubborn loyal patient") }),
  T("bow", "back", 2, "Hunting Bow", "A tall bow, and arrows with white feathers that nobody finds again in the snow.", { s: "con", of: "yuki", like: l("patient gentle senses steady") }),
  T("lantern", "hip", 1, "Paper Lantern", "In the evening every guest of Yugakure is met with one. In the steam it is the only thing that anybody can see.", { s: "gen", of: "yu", like: l("charming gentle merciful") }),
];
/* for people who move sand. It has to come from somewhere, so they never go without one of them. like: whose it is at first, before somebody chooses another one */
export const SAND_JARS = [
  T("jar-gourd", "back", 0, "Great Gourd", "Baked from the sand that is in it. The cracks close by themselves over night.", { like: l("stubborn loyal") }),
  T("jar-amphora", "back", 0, "Oasis Jar", "With two handles, as people carry water home from an oasis.", { like: l("gentle merciful") }),
  T("jar-falcon", "back", 0, "Falcon Jar", "Its lid is the head of a falcon. Jars like this stood in the graves of the first Kazekage's family.", { like: l("suspicious jealous") }),
  T("jar-urn", "back", 0, "Brass Urn", "Brass with blue stones. It was made for perfume, and a little of the smell is still in it.", { like: l("charming greedy") }),
  T("jar-hourglass", "back", 0, "Hourglass", "The sand in it does not stop when the upper half is empty.", { like: l("patient") }),
  T("jar-twins", "back", 0, "Twin Jars", "Two small ones, tied together. One is for attacks, and one stays closed.", { like: l("reckless") }),
  T("jar-bottle", "back", 0, "Glass Jar", "Green glass in a net, filled with the sand of five oases. Each of them has a color of its own.", { like: l("curious") }),
  T("jar-mended", "back", 0, "Mended Jar", "It has been broken. Somebody put it together again and filled the cracks with gold.", { like: l("blunt") }),
];
/* what only one family makes (blood). The Kaguya carve swords out of bone, for everybody among them who was born without the release. s and g do not matter: whoever belongs to them may carry one, and core/accessories.js gives one to all the others */
export const OF_BLOOD = [
  T("kg-sword", "hip", 0, "Bone Sword", "Short, slender and light. The guard is carved like an open flower, and the grip is bound with red cord.", { s: "tai", blood: "Kaguya", arm: "blade" }),
  T("kg-pair", "back", 0, "Pair of Bone Swords", "Two that were carved from the same bone, one for each hand. Most of their dances are for two swords.", { s: "tai", blood: "Kaguya", arm: "blade" }),
  T("kg-blade", "back", 0, "Long Bone Sword", "As long as a leg and hardly wider than a finger. There are three holes in the blade, and it hums when somebody dances with it.", { s: "tai", blood: "Kaguya", arm: "blade" }),
];
/* what has always been in the wardrobe. s and g only matter for everybody else in the world: whoever has never learned it does not carry a great scroll around */
export const FREE = [
  T("sword", "back", 1, "Sword on the back", "A long sword. You draw it over your shoulder.", { s: "tai", more: { kumo: 3.6, kiri: 2, yuki: 1.4 }, like: l("loyal proud blunt"), clan: l("Hatake Hozuki"), arm: "blade" }),
  T("hip", "hip", 1, "Sword at the hip", "A long sword at the belt, as the samurai wear it.", { s: "tai", more: { kumo: 3.6, kiri: 2 }, like: l("loyal coolhead patient"), clan: l("Hatake"), arm: "blade" }),
  T("twin", "back", 3, "Two swords", "One sword for each hand.", { s: "tai", more: { kumo: 3.6, kiri: 1.6 }, like: l("reckless proud hot"), clan: l("Hozuki"), arm: "blade" }),
  T("staff", "back", 1, "Staff", "A plain staff with two bands of brass.", { s: "tai", more: { iwa: 2.4, kusa: 2, yu: 1.6 }, like: l("patient merciful gentle"), clan: l("Sarutobi"), arm: "blade" }),
  T("scroll", "back", 2, "Great scroll", "A scroll that is wider than your shoulders.", { s: "nin", like: l("curious loyal") }),
  T("fan", "back", 2, "War fan", "A war fan, open on the back. People in the desert steer the wind with one.", { s: "nin", more: { suna: 4, konoha: 0.6 }, like: l("charming proud") }),
  T("umbrella", "back", 1, "Umbrella", "Red paper on bamboo. It keeps the rain off, and now and then something else.", { s: "con", more: { ame: 6, yu: 2.4, kiri: 1.4, suna: 0.2 }, like: l("charming patient") }),
  T("gourd", "back", 1, "Gourd", "For water, or for something stronger.", { s: "str", more: { yu: 1.6 }, like: l("reckless drinker+ curious"), clan: l("Doroki") }),
  T("pouch", "hip", 1, "Pouches", "Two bags at the belt, for everything that is small.", { s: "int", like: l("curious greedy loyal"), clan: l("Inuzuka Aburame") }),
  T("cleaver", "back", 9, "Great cleaver", "A blade as long as you are tall. Whoever owns a legendary weapon may carry one.", { s: "str", arm: "blade" }),
];
/* what robbers have with them: whatever was lying around */
export const ROUGH = ["axe", "hip", "staff", "axe", "sickle", "coil", "club", "pouch"];
Object.entries(BY_SKILL).forEach(([s, L]) => L.forEach((x) => { x.s = s; })); FREE.forEach((x) => { x.free = 1; });
export const GEAR = Object.fromEntries([].concat(...Object.values(BY_SKILL), REGIONAL, SAND_JARS, OF_BLOOD, FREE).map((x) => [x.id, x]));
export const isJar = (id) => /^jar-/.test(id || "");
/* the key that opens it in the wardrobe (UNLOCKS in data/looks.js) */
export const needOf = (x) => (isJar(x.id) ? "sand" : x.blood ? x.blood.toLowerCase() : "g-" + x.id);
/* have you learned enough for it, and are you from the only place where it is made */
export const mayUse = (c, x) => !isJar(x.id) && (!x.blood || c.clan === x.blood) && gradeIdx(((c.stats || {})[x.s]) || 0) >= x.g && !(x.y && (c.year || 999) < x.y) && (!x.of || [c.village, c.homeland].includes(x.of));
/* Sand that somebody has under control, and what it is made of: 1 the sand of the desert, "iron" or "gold". The last of these techniques that they have learned decides */
const SAND = /Sand|Gold Dust|^Magnet Style|^Gourd/, KIND = (n) => (/Gold Dust/.test(n) ? "gold" : /Iron Sand/.test(n) ? "iron" : 1);
export const sandOf = (c) => { const L = (c.jutsu || []).filter((n) => SAND.test(n)); return L.length ? KIND(L[L.length - 1]) : null; };
