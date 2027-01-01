/* Natures, techniques and what each one does */
import "./villages.js"; /* load order: keep this line first */


import { NATURES } from "./natures.js";
export { NATURES };

export const NC = {
  Fire: "#e0603a", Wind: "#6fc7a8", Lightning: "#e2c94f", Earth: "#b0824f", Water: "#59a2d6",
  "Ice Release": "#9fd8ea", "Lava Release": "#e2703a", "Magnet Release": "#c9a6d6", "Explosion Release": "#e0844a",
  "Storm Release": "#7fd0e0", "Wood Release": "#6ea84f", "Boil Release": "#d69cb8", "Scorch Release": "#e0a03a",
  "Dust Release": "#c9c2a8", Hydrification: "#7fc7d6", Shikotsumyaku: "#e0dcd0", Sharingan: "#c0392b",
  Byakugan: "#cfd6e0", Corrosion: "#a8c46a", Chakra: "#e08a3a", Rinnegan: "#a568c9",
};

export const ADVANCED = ["Ice Release", "Lava Release", "Magnet Release", "Explosion Release", "Storm Release", "Boil Release", "Scorch Release", "Dust Release", "Wood Release"];


export const SPECIALTIES = [
  { id: "nin", n: "Ninjutsu Specialist", d: "Raw technique output. Bigger jutsu, bigger costs.", g: { nin: 3, cha: 2 }, pool: "nin" },
  { id: "tai", n: "Taijutsu Specialist", d: "No hand signs, no warning. The body is the weapon.", g: { tai: 3, spd: 2, str: 2 }, pool: "tai" },
  { id: "gen", n: "Genjutsu Specialist", d: "You win the fight before it starts.", g: { gen: 3, con: 2, int: 2 }, pool: "gen" },
  { id: "med", n: "Medical-nin", d: "Keep the squad breathing. Chakra control above all.", g: { con: 3, int: 3 }, pool: "med" },
  { id: "sen", n: "Sensor-nin", d: "You feel chakra kilometers out. Nobody ambushes you.", g: { int: 3, con: 2, cha: 2 }, pool: "sen" },
  { id: "sum", n: "Summoner", d: "Sign a contract in blood, fight with beasts.", g: { cha: 3, nin: 2 }, pool: "sum" },
  { id: "fuin", n: "Fuinjutsu Master", d: "Seals, barriers, and things better left sealed.", g: { int: 3, con: 3 }, pool: "fuin" },
  { id: "ken", n: "Kenjutsu Specialist", d: "One blade, drawn faster than the eye.", g: { spd: 3, tai: 2, str: 2 }, pool: "ken" },
  { id: "pup", n: "Puppet Master", d: "Ten fingers, ten lives that aren't yours.", g: { con: 3, int: 2, nin: 2 }, pool: "pup" },
  { id: "wep", n: "Weapons Specialist", d: "Scrolls full of steel, and perfect aim.", g: { spd: 3, con: 2, str: 2 }, pool: "wep" },
];


/* jutsu pools: [name, tier] */
export const JUTSU = {
  general: [["Transformation Jutsu", 1], ["Clone Jutsu", 1], ["Substitution Jutsu", 1], ["Body Flicker", 2], ["Shadow Shuriken Jutsu", 2], ["Chakra Threads", 2], ["Shadow Clone Jutsu", 3], ["Silent Killing", 4], ["Flying Thunder God", 5], ["Reaper Death Seal", 5]],
  Fire: [["Fire Style: Ember Flare", 1], ["Fire Style: Fireball Jutsu", 2], ["Fire Style: Phoenix Flower", 2], ["Fire Style: Dragon Flame Bomb", 3], ["Fire Style: Great Fire Annihilation", 4], ["Fire Style: Majestic Destroyer Flame", 5]],
  Wind: [["Wind Style: Gale Palm", 1], ["Wind Style: Great Breakthrough", 2], ["Wind Style: Vacuum Bullet", 3], ["Wind Style: Blade of Wind", 3], ["Wind Style: Pressure Damage", 4], ["Rasenshuriken", 5]],
  Lightning: [["Lightning Style: Static Shock", 1], ["Lightning Style: Shadow Clap", 2], ["Lightning Style: False Darkness", 3], ["Lightning Style: Lightning Blade", 4], ["Lightning Style: Kirin", 5]],
  Earth: [["Earth Style: Hiding Like a Mole", 1], ["Earth Style: Mud Wall", 2], ["Earth Style: Earth Dome", 2], ["Earth Style: Rock Fist", 3], ["Earth Style: Swamp of the Underworld", 4], ["Earth Style: Mountain Uplift", 5]],
  Water: [["Water Style: Wild Wave", 1], ["Water Style: Hiding in Mist", 2], ["Water Style: Water Prison", 3], ["Water Style: Water Dragon Bullet", 3], ["Water Style: Exploding Shark Bomb", 4], ["Water Style: Grand Waterfall Flow", 5]],
  "Ice Release": [["Ice Style: Frost Needles", 3], ["Ice Style: Demonic Mirrors", 4], ["Ice Style: Glacial Tomb", 5]],
  "Lava Release": [["Lava Style: Melting Apparition", 3], ["Lava Style: Rubber Wall", 4], ["Lava Style: Scorching Stream", 5]],
  "Magnet Release": [["Magnet Style: Iron Sand", 3], ["Magnet Style: Gold Dust Wave", 4], ["Magnet Style: Sand Burial", 5]],
  "Explosion Release": [["Explosion Style: Landmine Fist", 3], ["Explosion Style: Detonating Clay", 4], ["Explosion Style: Ultra Blast", 5]],
  "Storm Release": [["Storm Style: Laser Circus", 3], ["Storm Style: Thunder Cloud", 4], ["Storm Style: Zero Distance Beam", 5]],
  "Wood Release": [["Wood Style: Binding Roots", 3], ["Wood Style: Great Forest", 4], ["Wood Style: True Thousand Hands", 5]],
  "Boil Release": [["Boil Style: Corrosive Mist", 3], ["Boil Style: Skilled Mist", 4]],
  "Scorch Release": [["Scorch Style: Halo Vapor", 3], ["Scorch Style: Steaming Danger Tyranny", 4]],
  "Dust Release": [["Dust Style: Primitive World", 5]],
  "Senju Healing": [["Face of Youth", 3]],
  Corrosion: [["Corrosive Slime Spray", 3]], Chakra: [["Chakra Transfer", 3]],
  Hydrification: [["Hydrification Jutsu", 3], ["Water Gun Jutsu", 3]],
  Shikotsumyaku: [["Dance of the Camellia", 3], ["Dance of the Larch", 4], ["Dance of the Seedling Fern", 5]],
  nin: [["Chakra Enhanced Barrage", 2], ["Rasengan", 4], ["Elemental Rasengan", 5]],
  /* the techniques that need one of the Eight Gates are not here: they come with the Gate (data/gates.js) */
  tai: [["Leaf Whirlwind", 1], ["Dancing Leaf Shadow", 2]],
  gen: [["Hell Viewing Illusion", 2], ["Sly Mind Affect", 3], ["Bringer of Darkness", 4], ["Infinite Embrace", 5]],
  med: [["Mystical Palm Jutsu", 2], ["Chakra Scalpel", 3], ["Poison Extraction", 3], ["Face of Youth", 3], ["Strength of a Hundred Seal", 5], ["Creation Rebirth", 5]],
  sen: [["Chakra Sensing", 1], ["Mind's Eye of the Kagura", 3], ["Barrier Detection Field", 4]],
  sum: [["Blood Contract", 2], ["Summoning: Combat Beast", 3], ["Summoning: Great Beast", 4], ["Summoning: Rashomon Gates", 5]],
  fuin: [["Storage Seal", 1], ["Five Elements Seal", 3], ["Contract Seal", 4], ["Four Symbols Seal", 5], ["Adamantine Chains", 5]],
  ken: [["Iaido Draw", 2], ["Crescent Moon Dance", 3], ["Chakra Flow Blade", 4], ["Samurai Saber Storm", 5]],
  pup: [["Puppet Performance", 2], ["Hidden Blade Barrage", 3], ["Ten Puppet Collection", 4], ["Red Secret Technique", 5]],
  wep: [["Shuriken Shadow Barrage", 2], ["Rising Twin Dragons", 3], ["Steel Rain", 4]],
  Byakugan: [["Gentle Fist", 2], ["Eight Trigrams Palm Rotation", 3], ["Eight Trigrams Sixty-Four Palms", 4], ["Eight Trigrams Vacuum Palm", 5]],
  Sharingan: [["Copy Wheel Eye", 2], ["Mirror Heaven Illusion", 4]],
};


/* move metadata: kind = tai | nin | gen | heal | buff | guard */
export const MOVE_OVERRIDE = {
  "Substitution Jutsu": { kind: "buff", eff: "evade", cost: 6, txt: "swaps with a log" },
  "Body Flicker": { kind: "buff", eff: "evade", cost: 8 },
  "Shadow Clone Jutsu": { kind: "buff", eff: "atk", cost: 14 },
  "Clone Jutsu": { kind: "buff", eff: "evade", cost: 5 },
  "Transformation Jutsu": { kind: "buff", eff: "evade", cost: 5 },
  "Mystical Palm Jutsu": { kind: "heal", pow: 40, cost: 16 },
  "Face of Youth": { kind: "buff", eff: "evade", cost: 9 },
  "Creation Rebirth": { kind: "heal", pow: 999, cost: 55 },
  "Strength of a Hundred Seal": { kind: "heal", pow: 70, cost: 30 },
  "Poison Extraction": { kind: "heal", pow: 25, cost: 10 },
  "Earth Style: Mud Wall": { kind: "buff", eff: "def", cost: 12 },
  "Earth Style: Earth Dome": { kind: "buff", eff: "def", cost: 12 },
  "Lava Style: Rubber Wall": { kind: "buff", eff: "def", cost: 16 },
  Susanoo: { kind: "buff", eff: "def", cost: 24, pow: 0 },
  Tsukuyomi: { kind: "gen", pow: 104, cost: 30, eff: "stun" },
  Amaterasu: { kind: "nin", pow: 60, cost: 34, nature: "Fire", eff: "burn" },
  "Infinite Embrace": { kind: "gen", pow: 46, cost: 28, eff: "stun" },
  "Hell Viewing Illusion": { kind: "gen", pow: 22, cost: 12, eff: "stun" },
  "Chakra Sensing": { kind: "buff", eff: "acc", cost: 6 },
  "Mind's Eye of the Kagura": { kind: "buff", eff: "acc", cost: 10 },
  "Sage Mode": { kind: "buff", eff: "sage", cost: 25 },
  "Toad Sage Mode": { kind: "buff", eff: "sage", cost: 25 },
  "Snake Sage Mode": { kind: "buff", eff: "sage", cost: 25 },
  "Slug Sage Mode": { kind: "buff", eff: "sage", cost: 25 },
  "Tailed Beast Bomb": { kind: "nin", pow: 95, cost: 45 },
  "Tailed Beast Mode": { kind: "buff", eff: "sage", cost: 30 },
  "Chakra Mode": { kind: "buff", eff: "sage", cost: 20 },
  "Version One Cloak": { kind: "buff", eff: "atk", cost: 14 },
  "Version Two Transformation": { kind: "buff", eff: "sage", cost: 22 },
  "Almighty Push": { kind: "nin", pow: 70, cost: 30 },
  "Universal Pull": { kind: "nin", pow: 30, cost: 12, eff: "stun" },
  "Front Lotus": { kind: "tai", tier: 3, pow: 57, cost: 25 }, "Reverse Lotus": { kind: "tai", tier: 4, pow: 72, cost: 32 }, "Morning Peacock": { kind: "tai", tier: 5, pow: 87, cost: 39 },
  "Daytime Tiger": { kind: "tai", tier: 6, pow: 165, cost: 46, pierce: true, self: 26 },
  "Evening Elephant": { kind: "tai", tier: 6, pow: 125, cost: 14 },
  "Night Guy": { kind: "tai", tier: 6, pow: 230, cost: 65, pierce: true, self: 55 },
  "Six Paths Sage Mode": { kind: "buff", tier: 6, eff: "sage", cost: 35 },
  "Tailed Beast Bomb Barrage": { kind: "nin", tier: 6, pow: 200, cost: 60, pierce: true },
  "Flying Thunder God": { kind: "tai", tier: 6, pow: 150, cost: 40, pierce: true, sure: true },
  "Chibaku Tensei": { kind: "nin", tier: 6, pow: 190, cost: 58, eff: "stun" },
  "Perfect Susanoo": { kind: "buff", tier: 6, eff: "def", cost: 40 },
  "Truth-Seeking Orbs": { kind: "nin", tier: 6, pow: 175, cost: 50, pierce: true },
  "Lightning Style: Kirin": { kind: "nin", tier: 6, pow: 185, cost: 55, nature: "Lightning", pierce: true },
  "Rasenshuriken": { kind: "nin", tier: 6, pow: 165, cost: 50, nature: "Wind", pierce: true },
  "Wood Style: True Thousand Hands": { kind: "nin", tier: 6, pow: 180, cost: 55, nature: "Wood Release" },
  "Reaper Death Seal": { kind: "nin", tier: 6, pow: 210, cost: 60, pierce: true, self: 70 },
  "All-Killing Ash Bones": { kind: "nin", tier: 6, pow: 220, cost: 62, pierce: true },
  "Edo Tensei": { kind: "buff", tier: 6, eff: "atk", cost: 30 },
  "Fire Style: Majestic Destroyer Flame": { kind: "nin", tier: 6, pow: 170, cost: 52, nature: "Fire", eff: "burn" },
  "Baryon Mode": { kind: "buff", tier: 6, eff: "baryon", cost: 55 },
  "Baryon Mode: Adamantine Fist": { kind: "tai", pow: 150, cost: 45 },
  "Kurama Chakra Mode": { kind: "buff", eff: "sage", cost: 25 },
  "Lightning Release Chakra Mode": { kind: "buff", eff: "sage", cost: 22 },
  "Tenseigan Chakra Mode": { kind: "buff", eff: "sage", cost: 28 },
  "Susanoo: Yasaka Beads": { kind: "nin", pow: 110, cost: 40 },
  "Six Paths: Tailed Beast Rasenshuriken": { kind: "nin", pow: 165, cost: 60 },
};


export const MOVES = {};

(function buildMoves() {
  const kindOf = (pool) => {
    if (["tai", "ken", "wep", "Byakugan", "Shikotsumyaku"].includes(pool)) return "tai";
    if (["gen"].includes(pool)) return "gen";
    if (pool === "med") return "heal";
    return "nin";
  };
  Object.entries(JUTSU).forEach(([pool, arr]) => {
    arr.forEach(([name, tier]) => {
      if (MOVES[name]) return;
      const nature = NATURES.includes(pool) || ADVANCED.includes(pool) ? pool : null;
      MOVES[name] = { name, tier, kind: kindOf(pool), nature, pow: 12 + tier * 15, cost: 4 + tier * 7 };
    });
  });
  const extras = ["Amaterasu", "Tsukuyomi", "Susanoo", "Perfect Susanoo", "Sage Mode", "Toad Sage Mode", "Snake Sage Mode", "Slug Sage Mode", "Six Paths Sage Mode", "Tailed Beast Bomb", "Tailed Beast Bomb Barrage", "Tailed Beast Mode", "Chakra Mode", "Chakra Arms", "Chakra Sharing", "Version One Cloak", "Version Two Transformation", "Almighty Push", "Universal Pull", "Chibaku Tensei", "Preta Path Absorption", "Outer Path: Rinne Rebirth", "Night Guy", "Evening Elephant", "Daytime Tiger", "Curse Mark: Second State", "Tenseigan Chakra Mode", "Truth-Seeking Orbs", "Baryon Mode", "Baryon Mode: Adamantine Fist", "Kurama Chakra Mode", "Lightning Release Chakra Mode", "Susanoo: Yasaka Beads", "Six Paths: Tailed Beast Rasenshuriken", "Blue Flame Cloak", "Fire Style: Cat Claw Blaze", "Sand Shield", "Wind Style: Drilling Air Bullet", "Magnet Style: Sand Binding Coffin", "Coral Palm", "Water Style: Shell Shockwave", "Lava Style: Molten Fist", "Lava Style: Scorching Torrent", "Boil Style: Steam Ram", "Boil Style: Pressure Burst", "Corrosive Slime Spray", "Acid Mist Barrier", "Scale Powder", "Wind Style: Wing Cutter", "Chakra Wings", "Ink Clone", "Lariat", "Tentacle Bind", "Nine-Tails Chakra Cloak", "Tailed Beast Rasengan", "Mini Tailed Beast Bomb", "Gate of Opening", "Gate of Healing", "Gate of Life", "Gate of Pain", "Gate of Limit", "Gate of View", "Gate of Wonder", "Gate of Death"];
  extras.forEach((n) => { if (!MOVES[n]) MOVES[n] = { name: n, tier: 4, kind: "nin", nature: null, pow: 62, cost: 26 }; });
  Object.entries(MOVE_OVERRIDE).forEach(([n, o]) => {
    const base = MOVES[n] || { name: n, tier: 4, nature: null, pow: 55, cost: 25, kind: "nin" };
    MOVES[n] = { ...base, ...o, name: n };
  });
  ["Gate of Opening", "Gate of Healing", "Gate of Life", "Gate of Pain", "Gate of Limit", "Gate of View", "Gate of Wonder", "Gate of Death"].forEach((g, i) => {
    MOVES[g] = { name: g, tier: 3 + Math.floor(i / 3), kind: "buff", eff: "gate", nature: null, pow: 0, cost: 0, seals: 0 };
  });
  ["Lariat", "Coral Palm", "Gentle Fist", "Front Lotus", "Reverse Lotus", "Morning Peacock", "Dance of the Camellia"].forEach((n) => { if (MOVES[n]) MOVES[n].kind = "tai"; });
  /* One price for power, whoever wrote the technique down. A blow costs less chakra than a weaving: blades and
     fists from the first lists were charged like ninjutsu, and newer ones were nearly free. */
  const PRICE = { tai: [2.6, 3.3], ken: [2.6, 3.3], wep: [2.7, 3.6], nin: [2.3, 3.1], gen: [2.25, 2.95] };
  Object.values(MOVES).forEach((m) => { const p = PRICE[m.kind]; if (!p || !m.pow || m.pow < 20 || m.tier >= 6 || m.self || m.pow >= 140) return; m.cost = Math.min(Math.max(m.cost, Math.round(m.pow / p[1])), Math.max(8, Math.round(m.pow / p[0]))); });
  /* hand seals: how many seals a technique takes before it fires,
     resolved in the same turn as the cast rather than spent across several. Taijutsu and
     pure physical techniques are instant. Support casts (buffs/heals) are capped low so
     keeping yourself alive never turns into the hardest thing in the fight. Computed last,
     from the final tier and kind, so a MOVE_OVERRIDE that changes either one is never stale. */
  Object.values(MOVES).forEach((m) => {
    const t = m.tier || 2;
    let seals = t <= 2 ? 0 : t === 3 ? 3 : t === 4 ? 4 : t === 5 ? 5 : 6;
    if (m.kind === "tai" || m.kind === "ken" || m.kind === "wep") seals = 0;
    if (m.kind === "heal" || m.kind === "buff") seals = Math.min(seals, 2); if (m.eff === "gate") seals = 0; /* nobody needs their hands for a Gate */
    m.seals = seals;
  });
})();
