/* Things you wear and carry into a fight. A piece is { id, n, slot, cost, rank, v, perk, d }.
   v adds to: atk nin gen def hp ck eva poise read. perk is one special thing, explained in GEAR_PERKS
   and acted on in combat/. q is how well it is made (core/helpers.js QUALITY) and lives on the copy you own. */
export const SLOTS = [["weapon", "Weapon"], ["armor", "Armour"], ["head", "Head"], ["hands", "Hands"], ["charm", "Charm"]];
export const STAT_SHORT = { atk: "attack", nin: "ninjutsu", gen: "genjutsu", def: "defence", hp: "HP", ck: "chakra", eva: "dodge", poise: "composure", read: "reading" };
export const GEAR_PERKS = {
  serrated: "Physical hits may open a wound.", venom: "Physical hits may poison.", edge: "Everything hits harder while they are bleeding.", keen: "More critical hits.",
  weight: "Your hits cost them more composure.", thirst: "Physical hits give you back 5 chakra.", riposte: "Guard against a physical attack and you answer it.", wall: "Your guard takes two thirds instead of half.",
  ward: "You start every fight behind a shield.", calm: "Landing a hit steadies you.", breath: "Focus gives 10 more chakra.", quick: "Your first item each turn is free.", carry: "You can bring one more technique to a fight.", last: "Once a fight, a blow that would kill you leaves you at 1 HP.",
};
const G = (id, n, slot, cost, rank, v, perk, d) => ({ id, n, slot, cost, rank, v, perk: perk || null, d, kind: "gear" });
export const GEAR = [
  G("tanto", "Plain Tantō", "weapon", 18000, 1, { atk: 6 }, "keen", "Short, straight and honest."),
  G("wirespool", "Wire Spool and Kunai", "weapon", 26000, 2, { atk: 5, read: 6 }, "quick", "Half the work is done before you throw."),
  G("sawtooth", "Saw-toothed Kunai", "weapon", 34000, 2, { atk: 7 }, "serrated", "Banned in two countries. Sold in both."),
  G("trench", "Trench Knives", "weapon", 62000, 3, { atk: 9, nin: 5 }, "thirst", "The metal takes chakra and gives a little back."),
  G("kusarigama", "Sickle and Chain", "weapon", 58000, 3, { atk: 10, poise: 6 }, "weight", "The weight at the other end does the damage."),
  G("senbonbelt", "Senbon Bandolier", "weapon", 52000, 3, { atk: 7, eva: 4 }, "venom", "Forty needles, and one small bottle."),
  G("staff", "Ironwood Staff", "weapon", 70000, 3, { atk: 9, def: 6 }, "riposte", "It is mostly for not being hit."),
  G("ninjato", "Matched Ninjatō", "weapon", 92000, 4, { atk: 14 }, "edge", "The second one goes where the first one opened."),
  G("odachi", "Field Ōdachi", "weapon", 145000, 4, { atk: 19, eva: -3 }, "weight", "Too long to draw indoors."),
  G("brush", "War Brush and Scrolls", "weapon", 98000, 4, { nin: 14, gen: 6 }, "ward", "Whatever you draw first is a wall."),
  G("flute", "Lacquered Flute", "weapon", 105000, 4, { gen: 17, ck: 10 }, "calm", "It is older than the village. It has been used for this before."),
  G("rodset", "Chakra Receivers", "weapon", 190000, 5, { nin: 19, atk: 8 }, "weight", "Black, cold, and always slightly humming."),
  G("cloth", "Padded Field Coat", "armor", 16000, 1, { def: 4, hp: 14 }, null, "Your mother would approve."),
  G("silkmesh", "Mesh Undershirt", "armor", 38000, 2, { def: 5, eva: 4 }, null, "Everybody has one. This one fits."),
  G("lamellar", "Lamellar Cuirass", "armor", 78000, 3, { def: 11, hp: 30, eva: -2 }, "wall", "Made for standing somewhere and not moving."),
  G("inkcoat", "Sealed Greatcoat", "armor", 112000, 4, { def: 8, hp: 25, ck: 15 }, "ward", "The lining is one long sentence."),
  G("lightcoat", "Courier's Leathers", "armor", 88000, 3, { def: 6, eva: 7 }, "calm", "You can run in it for three days. Somebody did."),
  G("anbuplate", "White Breastplate", "armor", 165000, 4, { def: 13, hp: 35, poise: 8 }, "last", "It has no name on it and neither do you."),
  G("samuraiplate", "Iron Country Plate", "armor", 210000, 5, { def: 18, hp: 60, eva: -4 }, "wall", "It hums if you hold chakra in it."),
  G("bandana", "Reinforced Headband", "head", 14000, 1, { def: 2, poise: 5 }, null, "The plate is twice as thick as the regulation."),
  G("goggles", "Scout's Goggles", "head", 30000, 2, { read: 14 }, null, "Orange lenses. You see the shoulder move first."),
  G("halfmask", "Filter Mask", "head", 36000, 2, { def: 3, hp: 12 }, "breath", "You stop noticing the smell after a while."),
  G("porcelain", "Porcelain Mask", "head", 84000, 4, { poise: 12, eva: 4 }, "calm", "Nobody can see what you think of any of this."),
  G("scholar", "Reading Glasses", "head", 48000, 2, { read: 10, gen: 6 }, null, "You have started doing the thing where you push them up."),
  G("crownguard", "Horned Guard", "head", 120000, 4, { def: 7, atk: 6, poise: 8 }, "weight", "It makes people decide things about you early."),
  G("wraps", "Hand Wraps", "hands", 9000, 1, { atk: 3 }, null, "Changed every morning, or they should be."),
  G("sealgloves", "Seal-stitched Gloves", "hands", 44000, 3, { nin: 8 }, "breath", "Your fingers find the shapes on their own."),
  G("plated", "Plated Gloves", "hands", 40000, 2, { atk: 5, def: 4 }, null, "The Leaf's crest is stamped on the back, and then on other people."),
  G("medgloves", "Surgeon's Gloves", "hands", 56000, 3, { ck: 18, hp: 10 }, null, "Thin enough to feel a pulse through."),
  G("clawset", "Climbing Claws", "hands", 72000, 3, { atk: 8 }, "serrated", "Sold for climbing."),
  G("puppetrings", "String-puller's Rings", "hands", 96000, 4, { nin: 9, read: 8 }, "quick", "Ten of them. You wear six."),
  G("bell", "Two Small Bells", "charm", 12000, 1, { read: 5, poise: 4 }, null, "You have never let anybody take them."),
  G("scrollcase", "Scroll Case", "charm", 60000, 3, { nin: 2 }, "carry", "Your notes about one more technique, always at hand."),
  G("beads", "Prayer Beads", "charm", 28000, 2, { poise: 12 }, null, "One is a different colour. Nobody remembers why."),
  G("necklace", "Crystal Necklace", "charm", 130000, 4, { ck: 25, hp: 15 }, null, "They say it is cursed. It is only sad."),
  G("photograph", "Squad Photograph", "charm", 6000, 1, { poise: 7 }, null, "Four people squinting. You keep it dry."),
  G("sealtag", "Last-breath Seal", "charm", 180000, 4, { hp: 20 }, "last", "It works once a day, and it does not work twice."),
  G("feather", "Black Feather", "charm", 74000, 3, { gen: 10, eva: 3 }, "keen", "It was on the windowsill. It has not faded."),
  G("whetstone", "Old Whetstone", "charm", 46000, 3, { atk: 5 }, "keen", "Worn into the shape of somebody else's hand."),
];
/* one of each in the world. `of` is who carries it; beat them and it may be yours */
export const LEGENDS_GEAR = [
  ["kubikiri", "Kubikiribōchō", "weapon", { atk: 25, eva: -3 }, "edge", ["zabuza"], "The Executioner's Blade. It mends itself on other people's iron."],
  ["samehada", "Samehada", "weapon", { atk: 20, ck: 25 }, "thirst", ["kisame", "killerb"], "It has decided to put up with you."],
  ["hiramekarei", "Hiramekarei", "weapon", { atk: 19, nin: 10 }, "weight", ["chojuro"], "Two grips. It holds chakra like a jar holds water."],
  ["kusanagi", "Sword of Kusanagi", "weapon", { atk: 22, nin: 8 }, "keen", ["orochimaru", "sasuke", "sasukeAdult"], "It is longer than it was a moment ago."],
  ["whitelight", "White Light Chakra Sabre", "weapon", { atk: 21, eva: 5 }, "keen", ["sakumo", "kakashiYoung"], "It leaves a white line in the air, and then the line is gone."],
  ["gunbai", "Uchiha War Fan", "weapon", { atk: 16, def: 14 }, "wall", ["madara", "madaraRe", "obito"], "It gives back what it is given."],
  ["threemoon", "Three-star Fan", "weapon", { nin: 22, atk: 6 }, "weight", ["temari"], "When you see the third star, you have already lost."],
  ["scythe", "Triple-bladed Scythe", "weapon", { atk: 23 }, "serrated", ["hidan"], "One cut is all it was ever for."],
  ["asumaknives", "Will of Fire Knives", "weapon", { atk: 16, nin: 12 }, "edge", ["mirai", "shikamaru"], "They still smell faintly of cigarettes."],
  ["marked", "Marked Three-pronged Kunai", "weapon", { atk: 14, eva: 10 }, "quick", ["minato"], "The formula on the handle is still live."],
  ["scrollsix", "Six-colour Scroll", "weapon", { nin: 16, atk: 10 }, "quick", ["tenten"], "Everything is in there. Finding it is the skill."],
  ["hanzomask", "The Salamander's Mask", "head", { poise: 14, hp: 30 }, "venom", ["hanzo"], "Breathe through it, and only through it."],
  ["puppetheart", "Red Sand Core", "charm", { nin: 14, def: 8 }, "venom", ["sasori", "chiyo"], "It is warm. It should not be."],
  ["gourd", "Sand Gourd", "armor", { def: 16, hp: 40 }, "ward", ["gaara", "rasa", "thirdKazekage"], "Heavier in the mornings."],
  ["firstneck", "The First's Necklace", "charm", { ck: 40, hp: 25 }, "last", ["tsunade", "hashirama"], "Worth three mountains, and it has buried two people."],
  ["raigear", "Raikage's Vambraces", "hands", { atk: 14, poise: 14 }, "weight", ["ay", "thirdRaikage", "secondRaikage"], "Gold, and dented from the inside."],
  ["crowring", "Vermilion Ring", "charm", { gen: 18, read: 12 }, "calm", ["itachi"], "It was on the right hand. Nobody asked for it back."],
  ["paperflower", "Paper Flower", "head", { nin: 12, eva: 6 }, "ward", ["konan"], "It has never once been wet."],
].map(([id, n, slot, v, perk, of, d]) => ({ id, n, slot, cost: 900000, rank: 6, v, perk, of, d, kind: "gear", q: "plain", legend: true }));
export const gearById = (id) => GEAR.concat(LEGENDS_GEAR).find((g) => g.id === id);
