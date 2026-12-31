/* Villages, tailed beasts, clans and clan lore */
import "../core/theme.js"; /* load order: keep this line first */


/* ============================ WORLD ============================ */
export const VILLAGES = [
  { id: "konoha", hidden: "the Village Hidden in the Leaves", name: "Konohagakure", short: "Leaf", land: "Land of Fire", kage: "Hokage", accent: "#6ea84f", bias: "Fire", d: "A large village in the forest, founded by the Senju and the Uchiha. More clans live here than anywhere else." },
  { id: "suna", hidden: "the Village Hidden in the Sand", name: "Sunagakure", short: "Sand", land: "Land of Wind", kage: "Kazekage", accent: "#d0a24c", bias: "Wind", d: "A village between cliffs in the desert. It is poor, and depends on its puppets, its poisons and its Kazekage." },
  { id: "kiri", hidden: "the Village Hidden in the Mist", name: "Kirigakure", short: "Mist", land: "Land of Water", kage: "Mizukage", accent: "#5b9fc4", bias: "Water", d: "An island village in thick fog. It was cut off from the world for years, and children had to kill each other in the exam." },
  { id: "kumo", hidden: "the Village Hidden in the Clouds", name: "Kumogakure", short: "Cloud", land: "Land of Lightning", kage: "Raikage", accent: "#9b8fd6", bias: "Lightning", d: "Towers high in the mountains, where there are thunderstorms on most days. The village has a large army and collects techniques from other countries." },
  { id: "iwa", hidden: "the Village Hidden in the Stones", name: "Iwagakure", short: "Stone", land: "Land of Earth", kage: "Tsuchikage", accent: "#b8794a", bias: "Earth", d: "A village carved out of the rock. It is known for its walls, and has fought several wars against Konohagakure." },
  { id: "ame", hidden: "the Village Hidden in the Rain", name: "Amegakure", short: "Rain", land: "Land of Rain", kage: "Village Leader", accent: "#5f7d8c", bias: "Water", d: "A small village where it nearly always rains. Bigger countries have fought two of their wars here." },
  { id: "taki", hidden: "the Village Hidden in the Waterfall", name: "Takigakure", short: "Waterfall", land: "Land of Waterfalls", kage: "Village Head", accent: "#4fa892", bias: "Water", d: "A small village behind a waterfall, beside a very old tree. No enemy has ever gotten in." },
  { id: "kusa", hidden: "the Village Hidden in the Grass", name: "Kusagakure", short: "Grass", land: "Land of Grass", kage: "Village Head", accent: "#7fa05a", bias: "Earth", d: "A small village between larger countries. It makes its living from trade, and from knowing what its neighbors are doing." },
  { id: "oto", hidden: "the Village Hidden in the Sound", name: "Otogakure", short: "Sound", land: "Land of Sound", kage: "Otokage", accent: "#8a6fa8", bias: "Lightning", d: "A young village without a daimyo, founded by Orochimaru. It takes in people nobody else wants, and experiments on some of them." },
  { id: "uzu", hidden: "the Village Hidden in the Whirlpools", name: "Uzushiogakure", short: "Whirlpool", land: "Land of Whirlpools", kage: "Uzukage", accent: "#c9603f", bias: "Water", d: "An island village surrounded by whirlpools. Its people know more about seals than anybody else." },
  { id: "yuki", hidden: "the Village Hidden Among Snow", name: "Yukigakure", short: "Snow", land: "Land of Snow", kage: "Village Head", accent: "#7fa9c4", bias: "Water", d: "A village in the mountains of the north, where it is winter for most of the year. People there know more about machines than anybody else, and its shinobi fight with ice and snow." },
  { id: "yu", hidden: "the Village Hidden in the Hot Water", name: "Yugakure", short: "Hot Water", land: "Land of Hot Water", kage: "Village Head", accent: "#c07d92", bias: "Fire", d: "A village of hot springs and inns. It has nearly given up its shinobi, and earns its living from the guests who come for the baths." },
];

/* the five with a Kage and a seat on the Summit — everyone else is a minor village */
export const GREAT_VILLAGES = ["konoha", "suna", "kiri", "kumo", "iwa"];


/* what a beast is called when nobody says its name: the One-Tail, the Two-Tails and so on */
export const tailed = (n) => ["", "One-Tail", "Two-Tails", "Three-Tails", "Four-Tails", "Five-Tails", "Six-Tails", "Seven-Tails", "Eight-Tails", "Nine-Tails", "Ten-Tails"][n] || "tailed beast";
export const BEASTS = [
  { id: 1, name: "Shukaku", tails: 1, v: "suna", nat: "Magnet Release", j: ["Sand Shield", "Wind Style: Drilling Air Bullet", "Magnet Style: Sand Binding Coffin"], t: "a one-tailed tanuki made of sand and insomnia" },
  { id: 2, name: "Matatabi", tails: 2, v: "kumo", nat: "Fire", j: ["Blue Flame Cloak", "Fire Style: Cat Claw Blaze"], t: "a two-tailed cat wrapped in blue fire" },
  { id: 3, name: "Isobu", tails: 3, v: "kiri", nat: "Water", j: ["Coral Palm", "Water Style: Shell Shockwave"], t: "a three-tailed turtle that would rather be left alone" },
  { id: 4, name: "Son Goku", tails: 4, v: "iwa", nat: "Lava Release", j: ["Lava Style: Molten Fist", "Lava Style: Scorching Torrent"], t: "a four-tailed ape who calls himself a king" },
  { id: 5, name: "Kokuo", tails: 5, v: "iwa", nat: "Boil Release", j: ["Boil Style: Steam Ram", "Boil Style: Pressure Burst"], t: "a five-tailed dolphin-horse with the patience of stone" },
  { id: 6, name: "Saiken", tails: 6, v: "kiri", nat: "Corrosion", j: ["Corrosive Slime Spray", "Acid Mist Barrier"], t: "a six-tailed slug that apologizes before it dissolves you" },
  { id: 7, name: "Chomei", tails: 7, v: "taki", nat: "Wind", j: ["Scale Powder", "Wind Style: Wing Cutter", "Chakra Wings"], t: "a seven-tailed beetle that never stops talking" },
  { id: 8, name: "Gyuki", tails: 8, v: "kumo", nat: "Lightning", j: ["Ink Clone", "Lariat", "Tentacle Bind"], t: "an eight-tailed ox-octopus with a temper" },
  { id: 9, name: "Kurama", tails: 9, v: "konoha", nat: "Chakra", j: ["Nine-Tails Chakra Cloak", "Tailed Beast Rasengan", "Mini Tailed Beast Bomb"], t: "the nine-tailed fox, oldest grudge in the world" },
];

export const BEAST_STAGES = [
  { n: "Sealed", d: "It's in there. You've never spoken to it.", j: [] },
  { n: "Leaking", d: "Anger opens the seal. One tail of red chakra.", j: ["Version One Cloak"] },
  { n: "Version Two", d: "The cloak takes shape. You are not fully driving.", j: ["Version Two Transformation"] },
  { n: "Partnership", d: "You know its name and it knows yours.", j: ["Chakra Mode", "Chakra Arms"] },
  { n: "Tailed Beast Mode", d: "Full transformation, fully in control.", j: ["Tailed Beast Mode", "Tailed Beast Bomb"] },
  { n: "Perfect Jinchuriki", d: "The beast and its host act as one.", j: ["Tailed Beast Bomb Barrage", "Chakra Sharing"] },
];


/* the clans somebody from there can be born into. The Uzumaki of the whirlpools moved to the Leaf, and some of them stayed */
/* clans that are gone in the world that is open (core/made.js). Nobody can be born into them */
export const SHUT = new Set();
export const clansIn = (vid, any) => CLANS.filter((x) => !SHUT.has(x.n) && (x.v === vid || (vid === "uzu" && x.n === "Uzumaki") || (any && x.v === "any")));
/* s: how they fight, on the card. d: one fact about who they are, then what you do in a fight. No closing line that only sounds good.
   how: the same in two or three words. col: their color.
   Their mark is drawn in ui/clanMarks.jsx, and their techniques come from data/who.js */
export const CLANS = [
  { n: "Otsutsuki", v: "any", kg: "Byakugan", celestial: true, b: { nin: 26, tai: 18, gen: 14, cha: 32, con: 20, spd: 16, str: 14, int: 20 },
    s: "Stronger than everybody else from birth", d: "They come from another world, and chakra came here with them. You choose which eyes you are born with (Byakugan, Sharingan or Rinnegan, fully open), and you have far better skills than other children. It costs nearly all of your talent points.", how: ["Very strong", "Rare eyes"], col: "#b7a6e8" },
  { n: "Uchiha", v: "konoha", kg: "Sharingan", b: { gen: 8, nin: 6 }, s: "Illusions, fire, and eyes that copy", d: "They founded Konohagakure together with the Senju. The Sharingan shows you what an opponent is about to do, copies techniques and catches people in illusions, and the clan's fire techniques do the damage. The eyes grow stronger when an Uchiha loses somebody close.", how: ["Illusions", "Fire", "Counterattacks"], col: "#d9544a" },
  { n: "Hyuga", v: "konoha", kg: "Byakugan", b: { tai: 9, con: 5 }, s: "Close combat that blocks chakra", d: "The main house rules, and people in the branch house carry a seal on the forehead. With the Byakugan you see an opponent's chakra points, and with the Gentle Fist you close them, so that they cannot use techniques. You have to get close to do it.", how: ["Close range", "Precise", "Blocks chakra"], col: "#c9c4ea" },
  { n: "Senju", v: "konoha", kg: "Wood Release", b: { cha: 8, con: 6 }, s: "Endurance, healing and wood", d: "The First Hokage was a Senju, and so was the Second. You have more chakra than most people, can heal yourself in a fight, and learn any kind of technique well. Hardly anybody has had Wood Release since the First Hokage. A Senju you make here has it about six times in ten.", how: ["Endurance", "All-rounder", "Healing"], col: "#7fb069" },
  { n: "Uzumaki", v: "konoha", kg: null, b: { cha: 12, con: 6 }, s: "Chakra chains, seals and endurance", d: "Known for red hair and for living very long. Their village was destroyed because other countries feared their seals. You tie opponents up with chains made of chakra, lock their techniques with seals, and rarely run out of chakra yourself.", how: ["Control", "Seals", "Endurance"], col: "#e0703f" },
  { n: "Nara", v: "konoha", kg: null, b: { int: 12, gen: 4 }, s: "Holds enemies still by their shadows", d: "The family looks after a forest full of deer and makes medicine from the antlers. You catch opponents by their shadow so that they cannot move, and leave the hitting to your squad. At home you plan ahead and can prevent bad luck before it happens.", how: ["Control", "Planning", "Medium range"], col: "#8d93b8" },
  { n: "Akimichi", v: "konoha", kg: null, b: { str: 12, con: 4 }, s: "Grows huge and hits hard", d: "Their restaurants are the best in the village. What you eat becomes strength that you use up in a fight, to make a fist or your whole body many times larger. They also have three pills, and most people who take the red one die of it.", how: ["Heavy hits", "Close range", "Needs food"], col: "#e2a04a" },
  { n: "Yamanaka", v: "konoha", kg: null, b: { gen: 10, int: 5 }, s: "Takes over minds and finds out secrets", d: "The family runs a flower shop and questions prisoners for the village. In a fight you confuse opponents or take over their bodies for a moment, and connect your squad so that they act together. Outside of fights you learn what people are hiding.", how: ["Mind control", "Secrets", "Helps the squad"], col: "#c98bd0" },
  { n: "Inuzuka", v: "konoha", kg: null, b: { tai: 8, spd: 7 }, s: "Fights side by side with a dog", d: "Children get their dog at about seven, and the two train together from then on. You attack together at high speed and close range, and the dog finds tracks and warns you of ambushes.", how: ["Fast", "Close range", "A dog"], col: "#c08457" },
  { n: "Aburame", v: "konoha", kg: null, b: { int: 8, con: 7 }, s: "Insects that drain chakra", d: "Every Aburame carries a colony of insects in the body from birth. You send them out to scout, to protect you and to eat an opponent's chakra. Your fights take longer than other people's, and get easier with every turn.", how: ["Drains chakra", "Long fights", "Scouting"], col: "#8fa35a" },
  { n: "Sarutobi", v: "konoha", kg: null, b: { nin: 8, int: 4 }, s: "Every element, a staff, a monkey", d: "The Third Hokage came from this family and was called the Professor because he knew so many techniques. You can use all kinds of techniques, fight with a staff, and have a monkey as a companion.", how: ["Every element", "Flexible", "A monkey"], col: "#c9764a" },
  { n: "Hatake", v: "konoha", kg: null, b: { spd: 9, nin: 5 }, s: "Fast sword strikes and lightning", d: "A very small family, known for the White Fang and his short sword. You move first, hit hard with lightning on the blade, and have dogs that track people for you.", how: ["Very fast", "Blades", "Lightning"], col: "#b9c4d4" },
  { n: "Sabaku", v: "suna", kg: "Magnet Release", b: { nin: 8, cha: 6 }, s: "Sand that shields and crushes", d: "Most of the Kazekage have come from this family. You move sand and metal with Magnet Release: it stops attacks before they reach you, and closes around opponents from a distance.", how: ["Strong defense", "Control", "Long range"], col: "#d3a75c" },
  { n: "Kazekari", v: "suna", kg: null, b: { int: 7, con: 7 }, s: "Puppets and poison, from far away", d: "They founded Sunagakure's puppet corps and still build for it. A puppet takes the hits for you while you stay at a distance, and poisoned needles wear the opponent down.", how: ["Long range", "Poison", "Traps"], col: "#a98a68" },
  { n: "Yuki", v: "kiri", first: ["yuki", "They come from Yukigakure and are at home in the cold. You freeze opponents so that they become slow, then surround them with mirrors of ice and attack from all of them."], kg: "Ice Release", b: { nin: 9, spd: 5 }, s: "Ice mirrors and many quick strikes", d: "People in Kirigakure hunted clans with a bloodline, and the Yuki more than most. You freeze opponents so that they become slow, then surround them with mirrors of ice and attack from all of them.", how: ["Many hits", "Ice", "Slows"], col: "#9fd3e6" },
  { n: "Hozuki", v: "kiri", kg: "Hydrification", b: { nin: 7, con: 7 }, s: "Turns to water when hit", d: "The Second Mizukage was a Hozuki, and many of them carry one of the seven famous swords. Your body turns to water, so that ordinary blows do little to you. Lightning does a great deal.", how: ["Hard to hurt", "Water", "Weak to lightning"], col: "#6fb3d6" },
  { n: "Hoshigaki", v: "kiri", kg: null, b: { cha: 10, str: 5 }, s: "Floods the field and fights in water", d: "They were fishers once, and can stay under water for a long time. You have a great deal of chakra, cover the field with water, and send sharks at opponents who are already bleeding.", how: ["Much chakra", "Water", "Close range"], col: "#6b8fa8" },
  { n: "Kaguya", v: "kiri", kg: "Shikotsumyaku", b: { tai: 11, str: 6 }, s: "Sword dances with blades of bone", d: "A small clan of fighters that nearly died out when it attacked Kirigakure alone. You pull blades of bone from your own arms, protect yourself with your ribs, and fight at close range with techniques that are named after dances.", how: ["Close range", "Heavy hits", "Bones"], col: "#e6dfcf" },
  { n: "Terumi", v: "kiri", kg: "Lava Release", also: "Boil Release", b: { nin: 9, con: 4 }, s: "Lava that covers the ground", d: "The Fifth Mizukage comes from this family. Lava makes parts of the field dangerous to stand on, and hardens into walls that protect you. A second bloodline, Boil Release, lets you fill the air with acid mist.", how: ["Area control", "Lava", "Acid"], col: "#e0603a" },
  { n: "Yotsuki", v: "kumo", kg: null, b: { str: 10, spd: 6 }, s: "Charges in, covered in lightning", d: "Many of the Raikage's guards are Yotsuki. You wrap yourself in lightning, which makes you faster and hurts whoever touches you, and fight with elbows, shoulders and fists.", how: ["Heavy hits", "Fast", "Close range"], col: "#e4c84f" },
  { n: "Kurogane", v: "kumo", kg: "Storm Release", b: { nin: 8, spd: 6 }, s: "Light beams that turn corners", d: "They live in the highest towers of Kumogakure and hunt missing-nin for the village. You shoot beams of light with Storm Release that change direction in the air, and can hit several opponents at once.", how: ["Long range", "Many targets", "Storm"], col: "#8fb2e8" },
  { n: "Kamizuru", v: "iwa", kg: null, b: { int: 8, con: 5 }, s: "Bees, honey traps and wax", d: "The First Tsuchikage came from this family, but it lost its influence after a war against the Aburame. You trap opponents in honey, protect yourself with wax, and let the bees attack.", how: ["Traps", "Defense", "Bees"], col: "#e0b340" },
  { n: "Gansaku", v: "iwa", kg: "Explosion Release", b: { nin: 9, str: 5 }, s: "Exploding clay and exploding fists", d: "They break walls for Iwagakure in wars and dig its mines in peacetime. You throw figures of clay that explode, plant mines, and hit with fists that go off.", how: ["Heavy hits", "Traps", "Explosions"], col: "#d98452" },
  { n: "Akabane", v: "suna", kg: "Scorch Release", b: { nin: 9, con: 4 }, s: "Balls of heat, and mirages", d: "They are glassmakers in Sunagakure, and heat the furnaces themselves. You burn opponents with balls of heat that take the water out of them, and hide yourself behind mirages.", how: ["Burns", "Mirages", "Medium range"], col: "#e98b3d" },
  { n: "Kanagi", v: "iwa", kg: "Steel Release", b: { str: 8, con: 5 }, s: "Skin as hard as steel", d: "They were miners before Iwagakure was founded, and stand in the first row in wars. Your skin turns to black steel, which stops most attacks, and your arms become blades.", how: ["Strong defense", "Close range", "Steel"], col: "#9aa3ad" },
  { n: "Kazama", v: "kumo", kg: "Swift Release", b: { spd: 12, nin: 3 }, s: "The fastest clan. Hits and moves away", d: "They carried messages through the mountains before there was a village. With Swift Release you usually act first, hit in passing and are out of reach again. You are easier to hurt when somebody does catch you.", how: ["Very fast", "Hit and run", "Fragile"], col: "#8fd0b8" },
  { n: "Suisho", v: "konoha", kg: "Crystal Release", b: { nin: 8, con: 6 }, s: "Crystal blades, mirrors and prisons", d: "They came to Konohagakure from another country and do not say why. You make crystal out of the air and the ground: needles, blades, walls that stop techniques, and a block that closes around an opponent.", how: ["Traps", "Defense", "Crystal"], col: "#d58fc0" },
  { n: "Doroki", v: "iwa", kg: "Mud Release", b: { nin: 7, str: 6 }, s: "Mud that slows and swallows", d: "They are potters, and other clans make jokes about them. You turn the ground to mud, so that opponents get stuck or sink, and a copy of yourself made of mud can take a hit for you.", how: ["Slows", "Traps", "Defense"], col: "#a6805a" },
  { n: "Tsuchigumo", v: "any", kg: null, b: { nin: 7, con: 6, int: 4 }, s: "Sticky threads, venom, a forbidden scroll", d: "They guard a technique called the Fury, which could destroy a whole village. You tie opponents up with threads and poison them. Somebody who is born here can learn the Fury later in life.", how: ["Traps", "Poison", "Forbidden technique"], col: "#8a6fa8" },
  { n: "Civilian-born", v: "*", kg: null, b: { con: 3, int: 3 }, s: "No clan techniques, more talent points", d: "Your parents are not shinobi. You learn no techniques at home, get three more talent points, and depend on teachers and your squad. Sakura Haruno started this way.", how: ["No bloodline", "Three more points"], col: "#cfc8b8" },
];


/* ============================ WHERE YOUR NAME COMES FROM ============================ */
/* seat: where the clan lives. past: what there is to know about its history. names: people from it whom others have heard of */
export const CLAN_LORE = {
  Otsutsuki: { seat: "Another world", past: "They came here for the fruit of a tree that makes chakra. One of them stayed, and so all chakra in this world goes back to them.",
    names: [["Kaguya", "ate the fruit and became the first person with chakra"], ["Hagoromo", "her son, who sealed her away and taught people how to use chakra"], ["Hamura", "her other son, who went to the moon to guard the seal"]] },
  Uchiha: { seat: "Konohagakure, in a district of their own", past: "They descend from the elder son of Hagoromo. For generations they were at war with the Senju, until both clans founded Konohagakure together. The village later gave them its police, and never a seat on its council.",
    names: [["Madara", "founded the village with Hashirama Senju, and left it a few years later"], ["Izuna", "his brother, who gave him his eyes before he died"], ["Itachi", "killed the clan on the village's orders, and let everybody believe that he had wanted to"]] },
  Hyuga: { seat: "Konohagakure, a main house and a branch house", past: "The clan is older than the village. Everybody in the branch house gets a seal on the forehead as a child. It destroys the Byakugan when they die, so that nobody can steal it, and the main house can use it to hurt them.",
    names: [["Hizashi", "died in the place of his twin brother, the head of the clan"], ["Neji", "came from the branch house and was the most talented of his generation"], ["Hinata", "was the heir, and was thought too gentle for it"]] },
  Senju: { seat: "Konohagakure, which they founded", past: "For generations the Senju were at war with the Uchiha. They ended it by founding a village together. Since then many of them have died in wars or married into other families, and few still use the name.",
    names: [["Hashirama", "the First Hokage, the only one who could really use Wood Release"], ["Tobirama", "the Second Hokage, who invented the Shadow Clone and founded the Academy"], ["Tsunade", "the Fifth Hokage, and the best healer of her time"]] },
  Uzumaki: { seat: "Uzushiogakure, in the Land of Whirlpools", past: "They are distant relatives of the Senju. Other countries were afraid of their seals, and destroyed their village. The survivors live in many countries now, and Konohagakure still wears their spiral on its vests.",
    names: [["Mito", "was the first person to carry the Nine-Tails"], ["Kushina", "was the second, and died on the night when it got out"], ["Nagato", "grew up in Amegakure, and later led the Akatsuki"]] },
  Nara: { seat: "Konohagakure, beside the forest", past: "They look after the forest and the deer in it, and nobody else may go there. Many of them have planned the village's wars. They have a reputation for being lazy, and most of them do not mind it.",
    names: [["Shikaku", "planned the defense of the allied villages in the Fourth Great Ninja War"], ["Shikamaru", "his son, who did the same work after him"]] },
  Akimichi: { seat: "Konohagakure, with several restaurants", past: "The Akimichi, the Nara and the Yamanaka have fought side by side for sixteen generations. Three pills make an Akimichi much stronger for a short time. The third, the red one, has killed most of those who took it.",
    names: [["Choza", "fought in two wars together with his friends from the Nara and the Yamanaka"], ["Choji", "took the red pill, and lived"]] },
  Yamanaka: { seat: "Konohagakure, behind a flower shop", past: "Because they can read minds, they question prisoners for the village and pass on messages in wars. They do not talk about it much. The flowers are a real business as well.",
    names: [["Inoichi", "connected thousands of minds with each other in the Fourth Great Ninja War"], ["Ino", "his daughter, who took over his work"]] },
  Inuzuka: { seat: "Konohagakure, with kennels", past: "Children get their dog when they are about seven. From then on the two of them train, eat and go on missions together. The clan does most of the village's tracking.",
    names: [["Tsume", "the head of the clan, with her dog Kuromaru, who can speak"], ["Kiba", "her son, with his dog Akamaru"]] },
  Aburame: { seat: "Konohagakure, in quiet houses", past: "A child is given its insects at birth and shares its chakra with them for a whole life. The insects find people, listen, and can eat an opponent's chakra. Other people find it hard to get used to.",
    names: [["Shibi", "the head of the clan, who spoke very little"], ["Shino", "his son, who became a teacher"]] },
  Sarutobi: { seat: "Konohagakure, near the Hokage's office", past: "They have lived in the Land of Fire for longer than the village has existed. They can call monkeys to help them in a fight.",
    names: [["Hiruzen", "the Third Hokage, who led the village for longer than anybody else"], ["Asuma", "his son, who taught the squad of Shikamaru, Ino and Choji"]] },
  Hatake: { seat: "Konohagakure, one house", past: "A very small family. Sakumo Hatake once saved his squad instead of finishing a mission. The village blamed him for it, and he took his own life.",
    names: [["Sakumo", "was called the White Fang, and was as respected as the Sannin"], ["Kakashi", "his son, who later became the Sixth Hokage"]] },
  Sabaku: { seat: "Sunagakure, the Kazekage's house", past: "Most of the Kazekage have come from this family. The desert is poor, and they have more than once sealed the One-Tail into a child so that the village would have a weapon.",
    names: [["Rasa", "the Fourth Kazekage, who had the One-Tail sealed into his son"], ["Gaara", "that son, who became the Fifth Kazekage"]] },
  Kazekari: { seat: "Sunagakure, the puppet workshops", past: "They founded the village's puppet corps. Many of the poisons and antidotes that are used in the Land of Wind come from their workshops.",
    names: [["Chiyo", "led the puppet corps, and gave her life to bring Gaara back"], ["Sasori", "her grandson, who turned people into puppets"]] },
  Yuki: { seat: "Yukigakure at first, and later small villages in the Land of Water", past: "When Yukigakure was given up, most of the clan moved to the Land of Water. After a civil war people in Kirigakure hated everybody with a bloodline. Many of the Yuki were killed, often by their own neighbors. The others hide what they can do.",
    names: [["Haku", "lost his family because of his bloodline, and was taken in by Zabuza Momochi"]] },
  Hozuki: { seat: "Kirigakure", past: "It is hard to hurt somebody who turns into water. Only lightning really works. The clan has often held two of the village's seven famous swords.",
    names: [["Gengetsu", "the Second Mizukage"], ["Suigetsu", "who wants to collect all seven swords"]] },
  Hoshigaki: { seat: "Kirigakure, close to the sea", past: "They were fishers before they were shinobi. They can stay under water for a very long time, and many people in the village are a little afraid of them.",
    names: [["Kisame", "was one of the seven swordsmen of the Mist, and later joined the Akatsuki"]] },
  Kaguya: { seat: "The Land of Water", past: "They have never cared much about plans or alliances. In the end they attacked Kirigakure without help from anybody, and nearly all of them were killed.",
    names: [["Kimimaro", "was the last of them who could use their bloodline"]] },
  Terumi: { seat: "Kirigakure", past: "In the years when people with bloodlines were being killed in Kirigakure, the village needed the Terumi too much to touch them.",
    names: [["Mei", "the Fifth Mizukage, who put an end to those years"]] },
  Yotsuki: { seat: "Kumogakure", past: "Many of the Raikage's guards come from this family. They train their bodies first, and learn techniques second.",
    names: [] },
  Kurogane: { seat: "Kumogakure, the high towers", past: "A small family. Many of the shinobi Kumogakure sends after missing-nin come from it.",
    names: [] },
  Kamizuru: { seat: "Iwagakure, near the old hives", past: "They once fought the Aburame, bees against insects, and lost. The First Tsuchikage came from their family, but today they have little influence in the village.",
    names: [["Suzumebachi", "tried to win back the clan's good name, and failed"]] },
  Gansaku: { seat: "Iwagakure, outside the walls", past: "The village uses them for mining in peacetime and for breaking down walls in wars. They live outside the walls because of the noise, and because of accidents.",
    names: [] },
  Tsuchigumo: { seat: "A village of their own, with a small fort on Mount Katsuragi", past: "The founder of the clan invented the Fury, a technique that can destroy a whole village, and then forbade it. Ever since, the family has argued about whether to destroy it as well. Other people keep trying to steal it.",
    names: [["En no Gyoja", "invented the Fury, and forbade it"], ["Hotaru", "had it sealed into her back as a child"], ["Tonbee", "looked after her"], ["Utakata", "a missing-nin who became her teacher"]] },
  Akabane: { seat: "Sunagakure, by the south wall", past: "They were glassmakers, and still are. With Scorch Release they need no wood for the furnaces.",
    names: [] },
  Kanagi: { seat: "Iwagakure, at the old mine", past: "They were miners before the village was founded. In wars they stand in the first row, because few weapons can cut them.",
    names: [] },
  Kazama: { seat: "Kumogakure, the messenger towers", past: "They carried messages through the mountains before there was a village. In wars they still do.",
    names: [] },
  Suisho: { seat: "Konohagakure, behind the hot springs", past: "They came to Konohagakure from another country three generations ago, with one cart. They do not say why they had to leave.",
    names: [] },
  Doroki: { seat: "Iwagakure, by the clay fields", past: "They were potters before they were shinobi. Other clans make jokes about them, but not anybody who has fought one of them.",
    names: [] },
  "Civilian-born": { seat: "Wherever your parents live", past: "Your parents have a normal job. There are no elders, no clan's land and no techniques that belong to the family. If you become well known, it will be because of what you did yourself. You can also found a clan of your own.",
    names: [] },
};
