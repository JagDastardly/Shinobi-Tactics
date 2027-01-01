/* What an attack does besides damage. One keyword per job, so every technique in the game, and
   every move an enemy has, is read the same way. The engine (combat/engine.js) acts on these,
   the labels (battle/skills.js) explain them, and a new technique gets its roles from its name
   and nature unless it is listed in FIXED. */
import { actsAs } from "./natures.js";

export const ROLES = {
  crack:  { t: "breaks guards", d: "Goes through a guard and costs a guarding enemy extra composure." },
  snap:   { t: "interrupts", d: "Stops a technique they are in the middle of forming." },
  rattle: { t: "rattles", d: "Hits their composure hard." },
  bleed:  { t: "bleeds", d: "Opens a wound: damage every turn for three turns, and it stacks up to three times." },
  poison: { t: "poisons", d: "Poison that gets worse every turn until it is treated or runs out." },
  pin:    { t: "pins", d: "Holds them for two turns: they cannot dodge or change the distance." },
  push:   { t: "throws them back", d: "Sends the fight to long range." },
  pull:   { t: "drags them in", d: "Brings the fight to close range." },
  flurry: { t: "many hits", d: "Three smaller hits. Each can be critical, and each wears at their composure." },
  drain:  { t: "takes health", d: "Gives you back a third of the damage as health." },
  leech:  { t: "takes chakra", d: "Gives you back chakra, and weakens their next technique." },
  blind:  { t: "blinds", d: "They miss much more often for two turns." },
  fear:   { t: "shakes them", d: "They hit a quarter softer for two turns." },
  seal:   { t: "seals chakra", d: "Their ninjutsu and genjutsu are a third weaker for two turns." },
  finish: { t: "finishes", d: "Half as strong again against somebody below a third of their health." },
  first:  { t: "hits hardest at the beginning", d: "Much stronger if their composure has not been touched yet." },
  ward:   { t: "shields you", d: "Leaves you with a shield that soaks up some of the next damage." },
  echo:   { t: "strikes again", d: "Something you left behind hits them again next turn." },
  call:   { t: "calls an ally", d: "Something comes to fight beside you, if nobody is there already." },
  burn:   { t: "burns", d: "Sets them burning for two turns." },
  soak:   { t: "soaks", d: "Soaked for three turns. Fire does less to them; lightning and ice do much more." },
  numb:   { t: "numbs", d: "Numb for two turns: their composure does not come back, and they move less on the field." },
  chill:  { t: "chills", d: "Chilled for two turns: they dodge worse and move much less on the field." },
  sunder: { t: "cracks armor", d: "Their defense counts for a third less for two turns." },
  wind:   { t: "winds them", d: "Their fists and weapons hit a quarter softer for two turns." },
  mark:   { t: "marks them", d: "The next hit on them cannot miss, and lands a quarter harder." },
  tag:    { t: "leaves a bomb", d: "Leaves a paper bomb on them. It goes off in two turns, or at once if fire touches it." },
  oil:    { t: "covers in oil", d: "Oiled for three turns. The next fire goes up all at once." },
  mend:   { t: "mends you", d: "You get a little health back for two turns." },
  quick:  { t: "quickens you", d: "You are harder to hit, and move further on the field, for two turns." },
  thorn:  { t: "bristles", d: "For two turns, anybody who hits you with fists or a blade is hurt by it." },
  wake:   { t: "gentle", d: "Does not shake them out of an illusion." },
};

/* what a nature leaves on the ground */
export const GROUND_OF = { Fire: "fire", Water: "water", Wind: "wind", Earth: "earth", Lightning: "charge", "Lava Release": "fire", "Scorch Release": "fire", "Boil Release": "mist", "Storm Release": "charge", "Ice Release": "water", "Magnet Release": "earth", "Wood Release": "earth", "Mud Release": "water", "Blaze Release": "fire" };

const FIXED = {
  "Crescent Moon Dance": ["bleed", "rattle"], "Chakra Flow Blade": ["crack", "sunder", "bleed"], "Samurai Saber Storm": ["flurry", "bleed"], "Rising Twin Dragons": ["pull", "rattle"], "Steel Rain": ["flurry", "crack", "thorn"],
  Strike: [], "Transformation Jutsu": [], "Red Secret Technique": ["echo", "poison"], "Body Weapon Strike": ["snap"], "Magnet Style: Gold Dust Tsunami": ["push", "pin"], Rasengan: ["crack", "rattle"], "Elemental Rasengan": ["crack", "rattle"], "Vanishing Rasengan": ["first", "crack"], Rasenshuriken: ["bleed", "finish"], "Tailed Beast Rasengan": ["crack", "push"],
  "Flying Thunder God": ["snap", "first"], "Reaper Death Seal": ["seal", "finish"], "Lightning Style: Lightning Blade": ["snap", "finish"], "Lightning Style: Kirin": ["rattle", "finish"], "Hell Stab": ["crack", "finish"],
  "Fire Style: Phoenix Flower": ["flurry"], "Fire Style: Fireball Jutsu": ["push"], "Fire Style: Dragon Flame Bomb": ["pin"], "Fire Style: Great Fire Annihilation": ["rattle"], "Fire Style: Majestic Destroyer Flame": ["rattle", "push"], "Fire Style: Great Fire Destruction": ["push"], "Fire Style: Ember Flare": ["first"],
  "Wind Style: Great Breakthrough": ["push"], "Wind Style: Pressure Damage": ["rattle", "push"], "Wind Style: Vacuum Bullet": ["snap"], "Wind Style: Drilling Air Bullet": ["rattle"], "Wind Style: Gale Palm": ["push"], "Wind Style: Vacuum Sphere": ["flurry"],
  "Water Style: Water Dragon Bullet": ["push", "rattle"], "Water Style: Wild Wave": ["push"], "Water Style: Grand Waterfall Flow": ["push", "crack"], "Water Style: Exploding Shark Bomb": ["leech"], "Water Style: Rising Tide": ["pin"], "Water Style: Water Mirror": ["ward"], "Water Bullet": ["snap"], "Water Gun Jutsu": ["snap", "first"], "Hydrification Jutsu": ["ward"], "Water Style: Hiding in Mist": ["blind", "first"],
  "Earth Style: Hiding Like a Mole": ["first", "pin"], "Earth Style: Mountain Uplift": ["crack", "rattle"], "Earth Style: Golem": ["echo", "crack"],
  "Shadow Clone: Full Command": ["echo", "flurry"], "Multi-Shadow Clone Jutsu": ["flurry", "echo"], "Silent Killing": ["first", "finish"], "Leaf Whirlwind": ["snap", "push"], "Dancing Leaf Shadow": ["first", "pull"], "Shadow of the Dancing Leaf": ["pull", "rattle"], "Front Lotus": ["crack", "rattle"], "Reverse Lotus": ["crack", "finish"],
  "Morning Peacock": ["flurry"], "Evening Elephant": ["push", "rattle"], "Daytime Tiger": ["push", "rattle"], "Night Guy": ["crack", "finish"], "Pressure Point Strike": ["seal", "snap"], "Gentle Fist": ["seal"], "Eight Trigrams Palm Rotation": ["push", "ward"], "Eight Trigrams Sixty-Four Palms": ["seal", "flurry"], "Eight Trigrams Vacuum Palm": ["push", "snap"], "Gentle Fist: Vacuum Palm": ["push", "snap"], "Gentle Step: Twin Lion Fists": ["leech", "crack"],
  "Chakra Enhanced Strength": ["crack", "rattle"], Lariat: ["snap", "push"], "Chakra Scalpel": ["seal"], "Almighty Push": ["push", "snap"], "Universal Pull": ["pull", "rattle"], "Chibaku Tensei": ["pin", "rattle"], "Heavenly Meteorite": ["crack", "rattle"], Amaterasu: ["pin"], "Preta Path Absorption": ["leech", "ward"],
  "Shadow Possession": ["pin"], "Shadow Possession Jutsu": ["pin"], "Mind Body Switch Jutsu": ["snap", "rattle"], "Truth-Seeking Orbs": ["crack", "ward"], "Tailed Beast Bomb": ["crack", "push"], "Tailed Beast Bomb Barrage": ["crack", "flurry"], "Mini Tailed Beast Bomb": ["rattle"], "Chakra Arms": ["pull"], "Chakra Sharing": ["echo"], "Curse Mark: Second State": ["crack"], "Chakra Transfer": ["rattle"], "Limbo: Border Jail": ["echo", "snap"],
  "Bringer of Darkness": ["blind"], "Hell Viewing Illusion": ["fear"], "Demonic Illusion: Hell Viewing": ["fear"], "Sly Mind Affect": ["blind"], "Infinite Embrace": ["pin"], Tsukuyomi: ["rattle", "fear"], "Temple of Nirvana": ["rattle"], "Genjutsu: Sharingan": ["snap"], "Charm Wave": ["fear"], "Flesh Puppet": ["fear"], "Nightmare Loop": ["fear"], "Layered Illusion": ["rattle"], "Illusion: Chain of Memory": ["fear"], "Illusion: Empty Field": ["blind"], "Name-Taking": ["fear"], Kotoamatsukami: ["fear", "rattle"], Kamui: ["snap", "finish"],
  "Mist Servant Technique": ["echo"], "Illusory Mist Prison": ["blind"], "Mirror Heaven Illusion": ["ward"], "Demonic Illusion: Mirror Heaven and Earth": ["ward"], "Demonic Illusion: False Surroundings": ["blind"], "Bloodline Extraction": ["leech"], "Rain Tiger at Will": ["seal"], "Curse Ritual": ["bleed"], "Curse Ritual Scythe": ["bleed", "drain"], "Living Corpse Reincarnation": ["drain"], "Living Corpse Rebirth": ["drain"], "Infinite Tsukuyomi": ["rattle"], "Rinne Sharingan: Reflection": ["ward"], "Mind Body Switch: Permanent": ["rattle"], "Cursed Tongue Seal": ["seal"],
  "Wood Style: Wood Dragon": ["leech", "pin"], "Wood Style: True Thousand Hands": ["flurry", "crack"], "Wood Style: Great Forest": ["bleed", "pin"], "Wood Style: Deep Forest Emergence": ["pin", "rattle"],
  "Dance of the Seedling Fern": ["bleed", "pin"], "Dance of the Larch": ["ward", "bleed"], "All-Killing Ash Bones": ["finish"], "Paper Ocean of Tags": ["rattle", "pin"], "Edo Tensei": ["call"], Fury: ["rattle", "crack"], "Heavenly Transfer Technique": ["first", "snap"], "Earth Grudge Fear": ["drain"], "Rat Swarm": ["flurry"], "Dead Man's Switch": ["finish"], "Human Path: Mind Reading": ["seal"], "Naraka Path: King of Hell": ["fear", "drain"], "Asura Mechanised Limb": ["flurry"], "Golden Wheel Reincarnation Explosion": ["finish", "crack"], "Expansive Truth-Seeking Ball": ["crack", "rattle"],
  "Ice Style: Demonic Mirrors": ["flurry", "blind"], "Ice Style: Glacial Tomb": ["pin"], "Storm Style: Zero Distance Beam": ["finish"], "Storm Style: Guiding Light": ["snap"], "Swift Style: Shadowless Flight": ["first", "snap"], "Barrier Detection Field": ["ward"], "Storage Seal": ["flurry"], "Blood Contract": ["call"], "Nue: Rift Summon": ["call"], "Shrink Rods": ["seal", "pin"], "Baryon Mode: Adamantine Fist": ["leech", "crack"], "Susanoo: Yasaka Beads": ["flurry"], "Uchiha Flame Formation": ["ward", "push"], "Chakra Wings": ["push"], "Blue Flame Cloak": ["ward"], "Nine-Tails Chakra Cloak": ["crack"], "Chakra Fruit Harvest": ["leech"],
};

/* read in order; a technique keeps the first two that fit */
const RULES = [
  [/summoning|summon/i, "call"], [/poison|venom|acid|corrosive|scale powder|miasma/i, "poison"], [/siphon|leech|shark|samehada|absor|skin drain/i, "leech"], [/heart theft|drain/i, "drain"],
  [/prison|bind|swamp|roots|chain|trap|snare|coffin|burial|quicklime|shackl|paralysis|sinking|syrup|stakes|possession|web/i, "pin"],
  [/seal|pressure point|gentle|trigram|severance/i, "seal"], [/mist|darkness|smoke|ash cloud|dust cloud|\bink\b|powder|vapor/i, "blind"],
  [/clone|puppet|limbo|golem|servant|phantom/i, "echo"], [/shield|barrier|mirror|armou?r|iron skin|cloak|rotation|formation/i, "ward"],
  [/shuriken|kunai|barrage|combination|hundred|thousand|swarm|flower|bullets|rain|peacock|needles|flurry|volley|circus/i, "flurry"],
  [/blade|slash|cleav|cut|sword|scythe|iaido|sab(?:re|er)|moon|sickle|claw|fang|talon|arc\b|steel|senbon|needle|wing|bone|camellia|willow|severing/i, "bleed"],
  [/explo|detonat|blast|bomb|landmine|tag\b|tags|burst|eruption|meteor|shatter|frequency|thunder/i, "rattle"],
  [/fist|strength|uplift|crush|ram\b|lotus|hammer|heel|charge|press|crater|golem|maul|swing/i, "crack"],
  [/palm|push|breakthrough|wave|gale|kick|whirlwind|torrent|stream|dragon|tide|sweep|roar/i, "push"], [/pull|threads|gravity|drag/i, "pull"],
  [/lightning|shock|flash|flicker|swift|stab|draw|laser|bullet|clap|bolt|static|spear/i, "snap"], [/cube|primitive|particle|reaper|executioner|guillotine|beam|kirin/i, "finish"],
  [/ambush|from behind|mole|hidden|silent|surprise/i, "first"], [/hell|fear|nightmare|killing intent|death/i, "fear"],
];
const BY_NATURE = { Fire: "rattle", Water: "push", Wind: "bleed", Lightning: "snap", Earth: "crack", "Ice Release": "pin", "Lava Release": "crack", "Wood Release": "pin", "Boil Release": "blind", "Scorch Release": "finish", "Storm Release": "snap", "Magnet Release": "pin", "Explosion Release": "rattle", "Dust Release": "finish", "Crystal Release": "bleed", "Steel Release": "ward", "Swift Release": "first", Shikotsumyaku: "bleed" };

/* what a technique leaves behind on top of its roles, from its name first and its nature second. One each, at most */
const TOUCH = [
  [/\boil\b|toad|grease|resin/i, "oil"], [/\btags?\b|landmine|paper bomb|explosive/i, "tag"],
  [/shuriken|kunai|senbon|needle|thread|insect|beetle|crow|\beyes?\b|marking|arrow|string/i, "mark"], [/bone|quill|iron skin|spike|thorn|steel|crystal/i, "thorn"],
  [/swift|flicker|flash|body flicker|gate|peacock|leaf shadow|vanish/i, "quick"], [/wood style|regenerat|blossom|petal|slug/i, "mend"],
  [/frost|frozen|glaci|snow|\bice\b/i, "chill"],
];
const LEAVES = { Water: "soak", Lightning: "numb", Fire: "burn", Earth: "sunder", Wind: "wind", "Ice Release": "chill", "Boil Release": "soak", "Storm Release": "numb", "Scorch Release": "burn", "Lava Release": "burn", "Steel Release": "thorn", "Swift Release": "quick", "Wood Release": "mend", "Crystal Release": "thorn", "Explosion Release": "tag", "Magnet Release": "mark", "Dust Release": "sunder", "Mud Release": "soak", "Blaze Release": "burn" };
const BLOWS = [[/kick|heel|knee|elbow|fist|palm|punch|lariat|whirlwind|lotus|elephant|strength/i, "wind"], [/draw|iaido|hammer|maul|cleav|crush/i, "sunder"]];
function touchOf(m, r) {
  if (m.name === "Strike" || m.kind === "gen") return null; const hit = TOUCH.find(([re]) => re.test(m.name)); if (hit) return hit[1];
  if (m.nature && LEAVES[m.nature]) return LEAVES[m.nature] === "burn" && m.eff === "burn" ? null : LEAVES[m.nature];
  if (["tai", "ken", "wep"].includes(m.kind)) { const q = BLOWS.find(([re]) => re.test(m.name)); return q ? q[1] : null; } return null;
}
const memo = {};
export function rolesOf(m) {
  if (!m || ["buff", "heal", "range", "focus", "guard"].includes(m.kind)) return [];
  if (m.roles) return m.roles;
  const key = m.name + "|" + m.kind + "|" + (m.nature || "");
  if (memo[key]) return memo[key];
  let r = FIXED[m.name];
  if (!r) {
    r = [];
    RULES.forEach(([re, k]) => { if (r.length < 2 && !r.includes(k) && re.test(m.name)) r.push(k); });
    if (!r.length && m.nature && BY_NATURE[m.nature]) r.push(BY_NATURE[m.nature]);
    if (!r.length && m.kind === "gen") r.push("fear");
    if (m.kind === "gen" && !r.includes("wake")) r = r.filter((k) => !["bleed", "crack", "push"].includes(k));
    if (m.kind === "gen" && !r.length) r.push("fear");
  }
  if (m.eff === "stun" && !r.includes("rattle") && r.length < 2) r = r.concat("rattle");
  const t = touchOf(m, r); if (t && !r.includes(t)) r = r.concat(t);
  return (memo[key] = r);
}
export const groundOf = (m) => (m && !["buff", "heal", "gen"].includes(m.kind) && m.nature ? GROUND_OF[m.nature] || GROUND_OF[actsAs(m.nature)[0]] || null : null);
