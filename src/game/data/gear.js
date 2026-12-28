/* Things you wear and carry into a fight. A piece is { id, n, slot, cost, rank, v, perk, d }.
   v adds to: atk nin gen def hp ck eva poise read. perk is one special thing, explained in GEAR_PERKS
   and acted on in combat/. q is how well it is made (core/helpers.js QUALITY) and lives on the copy you own. */
export const SLOTS = [["weapon", "Weapon"], ["armor", "Armor"], ["head", "Head"], ["hands", "Hands"], ["charm", "Charm"]];
export const STAT_SHORT = { atk: "attack", nin: "ninjutsu", gen: "genjutsu", def: "defense", hp: "HP", ck: "chakra", eva: "dodge", poise: "composure", read: "reading" };
export const GEAR_PERKS = {
  serrated: "Physical hits may open a wound.", venom: "Physical hits may poison.", edge: "Everything hits harder while they are bleeding.", keen: "More critical hits.",
  weight: "Your hits cost them more composure.", thirst: "Physical hits give you back 5 chakra.", riposte: "Guard against a physical attack and you answer it.", wall: "Your guard takes two thirds instead of half.",
  ward: "You start every fight behind a shield.", calm: "Landing a hit steadies you.", breath: "Focus gives 10 more chakra.", quick: "Your first item each turn is free.", carry: "You can bring one more technique to a fight.", last: "Once a fight, a blow that would kill you leaves you at 1 HP.",
};
const G = (id, n, slot, cost, rank, v, perk, d) => ({ id, n, slot, cost, rank, v, perk: perk || null, d, kind: "gear" });
export const GEAR = [
  G("tanto", "Plain Tantō", "weapon", 18000, 1, { atk: 6 }, "keen", "A short, straight blade."),
  G("wirespool", "Wire Spool and Kunai", "weapon", 26000, 2, { atk: 5, read: 6 }, "quick", "Kunai on a thin wire, for traps."),
  G("sawtooth", "Saw-toothed Kunai", "weapon", 34000, 2, { atk: 7 }, "serrated", "The teeth tear a wound open. It is forbidden in two countries."),
  G("trench", "Trench Knives", "weapon", 62000, 3, { atk: 9, nin: 5 }, "thirst", "Two short blades. The metal carries your chakra."),
  G("kusarigama", "Sickle and Chain", "weapon", 58000, 3, { atk: 10, poise: 6 }, "weight", "A blade on one end and a weight on the other."),
  G("senbonbelt", "Senbon Bandolier", "weapon", 52000, 3, { atk: 7, eva: 4 }, "venom", "Forty needles, and a small bottle of poison."),
  G("staff", "Ironwood Staff", "weapon", 70000, 3, { atk: 9, def: 6 }, "riposte", "A long staff, mostly for defense."),
  G("ninjato", "Matched Ninjatō", "weapon", 92000, 4, { atk: 14 }, "edge", "Two short swords that belong together."),
  G("odachi", "Field Ōdachi", "weapon", 145000, 4, { atk: 19, eva: -3 }, "weight", "Too long to draw indoors."),
  G("brush", "War Brush and Scrolls", "weapon", 98000, 4, { nin: 14, gen: 6 }, "ward", "Whatever you draw with it comes to life."),
  G("flute", "Lacquered Flute", "weapon", 105000, 4, { gen: 17, ck: 10 }, "calm", "An old flute that is used for genjutsu."),
  G("rodset", "Chakra Receivers", "weapon", 190000, 5, { nin: 19, atk: 8 }, "weight", "Black rods that disturb somebody else's chakra."),
  G("cloth", "Padded Field Coat", "armor", 16000, 1, { def: 4, hp: 14 }, null, "A warm, padded coat."),
  G("silkmesh", "Mesh Undershirt", "armor", 38000, 2, { def: 5, eva: 4 }, null, "A shirt of fine metal mesh, worn under everything else."),
  G("lamellar", "Lamellar Cuirass", "armor", 78000, 3, { def: 11, hp: 30, eva: -2 }, "wall", "Heavy armor. You are well protected, and slow."),
  G("inkcoat", "Sealed Greatcoat", "armor", 112000, 4, { def: 8, hp: 25, ck: 15 }, "ward", "Its lining is covered with seals."),
  G("lightcoat", "Courier's Leathers", "armor", 88000, 3, { def: 6, eva: 7 }, "calm", "Light leather for people who have to run far."),
  G("anbuplate", "White Breastplate", "armor", 165000, 4, { def: 13, hp: 35, poise: 8 }, "last", "The armor of the ANBU."),
  G("samuraiplate", "Iron Country Plate", "armor", 210000, 5, { def: 18, hp: 60, eva: -4 }, "wall", "Armor from the Land of Iron that takes in chakra."),
  G("bandana", "Reinforced Headband", "head", 14000, 1, { def: 2, poise: 5 }, null, "Its metal plate is twice as thick as usual."),
  G("goggles", "Scout's Goggles", "head", 30000, 2, { read: 14 }, null, "Glasses with orange lenses. You see movements sooner."),
  G("halfmask", "Filter Mask", "head", 36000, 2, { def: 3, hp: 12 }, "breath", "It protects you from poison and smoke."),
  G("porcelain", "Porcelain Mask", "head", 84000, 4, { poise: 12, eva: 4 }, "calm", "Nobody can see your face."),
  G("scholar", "Reading Glasses", "head", 48000, 2, { read: 10, gen: 6 }, null, "You read faster with them."),
  G("crownguard", "Horned Guard", "head", 120000, 4, { def: 7, atk: 6, poise: 8 }, "weight", "A mask with horns that frightens people."),
  G("wraps", "Hand Wraps", "hands", 9000, 1, { atk: 3 }, null, "Simple bandages for your hands."),
  G("sealgloves", "Seal-stitched Gloves", "hands", 44000, 3, { nin: 8 }, "breath", "Seals are sewn into them, and your hand signs become faster."),
  G("plated", "Plated Gloves", "hands", 40000, 2, { atk: 5, def: 4 }, null, "Gloves with metal plates on the back."),
  G("medgloves", "Surgeon's Gloves", "hands", 56000, 3, { ck: 18, hp: 10 }, null, "So thin that you can feel a pulse through them."),
  G("clawset", "Climbing Claws", "hands", 72000, 3, { atk: 8 }, "serrated", "Sold for climbing."),
  G("puppetrings", "String-puller's Rings", "hands", 96000, 4, { nin: 9, read: 8 }, "quick", "Ten rings for the threads of a puppet."),
  G("bell", "Two Small Bells", "charm", 12000, 1, { read: 5, poise: 4 }, null, "The bells that every student has to try to take from the teacher."),
  G("scrollcase", "Scroll Case", "charm", 60000, 3, { nin: 2 }, "carry", "Your notes about one more technique."),
  G("beads", "Prayer Beads", "charm", 28000, 2, { poise: 12 }, null, "They help you to stay calm."),
  G("necklace", "Crystal Necklace", "charm", 130000, 4, { ck: 25, hp: 15 }, null, "People say that it is cursed."),
  G("photograph", "Squad Photograph", "charm", 6000, 1, { poise: 7 }, null, "A photograph of your squad."),
  G("sealtag", "Last-breath Seal", "charm", 180000, 4, { hp: 20 }, "last", "It saves your life once in a fight."),
  G("feather", "Black Feather", "charm", 74000, 3, { gen: 10, eva: 3 }, "keen", "You found it on your windowsill. It belongs to a crow."),
  G("whetstone", "Old Whetstone", "charm", 46000, 3, { atk: 5 }, "keen", "It has belonged to somebody before you, and still sharpens every blade."),
];
/* one of each in the world. `of` is who carries it; beat them and it may be yours */
export const LEGENDS_GEAR = [
  ["kubikiri", "Kubikiribōchō", "weapon", { atk: 25, eva: -3 }, "edge", ["zabuza"], "The Executioner's Blade. It repairs itself with the iron in blood."],
  ["samehada", "Samehada", "weapon", { atk: 20, ck: 25 }, "thirst", ["kisame", "killerb"], "It has decided to put up with you."],
  ["hiramekarei", "Hiramekarei", "weapon", { atk: 19, nin: 10 }, "weight", ["chojuro"], "A blade with two handles that stores your chakra."],
  ["kusanagi", "Sword of Kusanagi", "weapon", { atk: 22, nin: 8 }, "keen", ["orochimaru", "sasuke", "sasukeAdult"], "It can become longer in the middle of an attack."],
  ["whitelight", "White Light Chakra Saber", "weapon", { atk: 21, eva: 5 }, "keen", ["sakumo", "kakashiYoung"], "Its blade is made of white chakra."],
  ["gunbai", "Uchiha War Fan", "weapon", { atk: 16, def: 14 }, "wall", ["madara", "madaraRe", "obito"], "It catches techniques and throws them back."],
  ["threemoon", "Three-star Fan", "weapon", { nin: 22, atk: 6 }, "weight", ["temari"], "It has three stars. When it is fully open, it makes a storm."],
  ["scythe", "Triple-bladed Scythe", "weapon", { atk: 23 }, "serrated", ["hidan"], "It only needs one drop of blood."],
  ["asumaknives", "Will of Fire Knives", "weapon", { atk: 16, nin: 12 }, "edge", ["mirai", "shikamaru"], "The trench knives of Asuma Sarutobi."],
  ["marked", "Marked Three-pronged Kunai", "weapon", { atk: 14, eva: 10 }, "quick", ["minato"], "The mark of the Flying Thunder God is still on the handle."],
  ["scrollsix", "Six-color Scroll", "weapon", { nin: 16, atk: 10 }, "quick", ["tenten"], "It holds hundreds of weapons."],
  ["hanzomask", "The Salamander's Mask", "head", { poise: 14, hp: 30 }, "venom", ["hanzo"], "It protects you from the poison of the salamander."],
  ["puppetheart", "Red Sand Core", "charm", { nin: 14, def: 8 }, "venom", ["sasori", "chiyo"], "The heart of a puppet. It is still warm."],
  ["gourd", "Sand Gourd", "armor", { def: 16, hp: 40 }, "ward", ["gaara", "rasa", "thirdKazekage"], "It is full of sand, and only somebody who controls sand can carry it for long."],
  ["firstneck", "The First's Necklace", "charm", { ck: 40, hp: 25 }, "last", ["tsunade", "hashirama"], "It belonged to the First Hokage. People say that everybody who wears it dies."],
  ["raigear", "Raikage's Vambraces", "hands", { atk: 14, poise: 14 }, "weight", ["ay", "thirdRaikage", "secondRaikage"], "Golden armor for the arms of a Raikage."],
  ["crowring", "Vermilion Ring", "charm", { gen: 18, read: 12 }, "calm", ["itachi"], "A ring of the Akatsuki."],
  ["paperflower", "Paper Flower", "head", { nin: 12, eva: 6 }, "ward", ["konan"], "A flower of paper that never gets wet."],
].map(([id, n, slot, v, perk, of, d]) => ({ id, n, slot, cost: 900000, rank: 6, v, perk, of, d, kind: "gear", q: "plain", legend: true }));
export const gearById = (id) => GEAR.concat(LEGENDS_GEAR).find((g) => g.id === id);
