/* Forms, ultimates, rituals, kinjutsu */
import "../life/starts.js"; /* load order: keep this line first */
import { MOVES } from "../data/jutsu.js";
import { EIGHTH } from "../data/gates.js";
import { power } from "../core/helpers.js";


/* ============================ FORMS, ULTIMATES AND RITUALS ============================ */
/* Three problems this fixes:
   - transformations were a +45% buff you cast and forgot
   - ultimates could be pressed every single turn
   - techniques that are not attacks at all were being used as attacks */

/* ---- FORMS: states you hold, that cost you every turn you hold them ---- */
export const FORMS = {
  sage: { n: "Sage Mode", d: "You take in the energy of nature. Everything about you becomes stronger for a few turns.",
    atk: 1.35, def: 1.30, acc: 2, turns: 5, upkeep: 9, hpTick: 0, enter: 30,
    needs: (c) => c.sage, exhaust: { hp: 10, turnsWeak: 2 },
    line: "You stood still for a moment and took in the energy of nature. You see everything on the field now.",
    fail: "You took in too much of the energy of nature, and your arm has turned to stone as far as the elbow." },
  v1: { n: "One-Tail Cloak", d: "A cloak of red chakra comes out of the seal and fights with you.",
    atk: 1.45, def: 1.15, turns: 6, upkeep: 6, hpTick: 5, enter: 18,
    needs: (c) => c.beast, exhaust: { hp: 16, turnsWeak: 2 },
    line: "Red chakra comes out of the seal. The air around you is so hot that it hurts." },
  v2: { n: "Version Two", d: "Four tails. The beast is stronger than you now, and you are hardly in control.",
    atk: 1.9, def: 1.25, turns: 4, upkeep: 12, hpTick: 14, enter: 30,
    needs: (c) => c.beast && (c.beast.stage || 0) >= 2, exhaust: { hp: 34, turnsWeak: 3 },
    line: "The cloak covers your whole body, and it is burning your skin." },
  tbm: { n: "Tailed Beast Mode", d: "The beast and you fight together, as one.",
    atk: 2.4, def: 1.6, turns: 4, upkeep: 18, hpTick: 0, enter: 45,
    needs: (c) => c.beast && (c.beast.stage || 0) >= 3, exhaust: { hp: 24, turnsWeak: 3 },
    line: "The beast lends you all of its power, and you fight as one." },
  susanoo: { n: "Susanoo", d: "A giant of chakra stands around you and takes the hits. It holds a weapon of its own.",
    atk: 1.8, def: 2.6, turns: 5, upkeep: 14, hpTick: 8, enter: 36,
    needs: (c) => c.eye && c.eye.mangekyo && (!c.eye.seed || (c.jutsu || []).includes("Susanoo")), exhaust: { hp: 26, turnsWeak: 2, blind: 8 },
    line: "A giant of chakra stands up around you and protects you." },
  gates: { n: "The Gates", d: "You open the first Gates of your body, one after the other. You become much stronger, and it hurts you.",
    atk: 2.7, def: 0.85, turns: 3, upkeep: 0, hpTick: 26, enter: 0,
    needs: (c) => (c.gates || 0) >= 3, exhaust: { hp: 45, turnsWeak: 4 },
    line: "You opened the Gates, and the ground broke under your feet." },
  /* last: it is opened once, it fills you up again, and when its turns are over you fall. What becomes of you then is decided after the fight (systems/toll.js) */
  gate8: { n: "The Eighth Gate", last: 1, open: "the eighth Gate is open", d: "You open all eight Gates. For four turns nobody is as strong as you are, and nothing hurts. Then your body gives out, and hardly anybody has ever lived through that.",
    atk: 4.2, def: 1.9, turns: 4, upkeep: 0, hpTick: 0, enter: 0, needs: (c) => EIGHTH && (c.gates || 0) >= 7,
    line: "You open the eighth Gate. Your blood turns into red steam, and nothing hurts anymore. You have four turns." },
  baryon: { n: "Baryon Mode", d: "You burn your own chakra and that of the beast. Nothing hits harder, and it takes years off your life.",
    atk: 3.2, def: 1.8, turns: 3, upkeep: 20, hpTick: 34, enter: 50,
    needs: (c) => c.beast && (c.beast.stage || 0) >= 4 && (c.beast.rel || 0) >= 90, exhaust: { hp: 60, turnsWeak: 5, lifespan: 3 },
    line: "You and the beast burn your chakra together. It takes three years off your life." },
};

/* ---- ULTIMATES: limits, so nothing can be pressed every turn ---- */
export const ULT_RULES = {
  "Tailed Beast Bomb": { once: 2, needsForm: ["tbm", "v2"], charge: 1 },
  "Tailed Beast Bomb Barrage": { once: 1, needsForm: ["tbm"], charge: 2 },
  "Six Paths: Tailed Beast Rasenshuriken": { once: 1, needsForm: ["tbm", "sage"], charge: 1 },
  "Tailed Beast Rasengan": { cd: 3, needsForm: ["v1", "v2", "tbm"] },
  "Amaterasu": { once: 2, cost2: { blind: 6 } },
  "Tsukuyomi": { once: 2, cost2: { blind: 8 } },
  "Kotoamatsukami": { once: 1, cd: 99 },
  "Izanagi": { once: 1, cost2: { eye: true } },
  "Izanami": { once: 1, cost2: { eye: true } },
  "Kamui": { cd: 3 },
  "Flying Thunder God": { cd: 3 },
  "Susanoo: Complete Body": { once: 1, needsForm: ["susanoo"] },
  "Chibaku Tensei": { once: 1, charge: 2 },
  "Almighty Push": { cd: 3 },
  "Planetary Devastation": { once: 1, charge: 2 },
  "Kirin": { once: 1, charge: 2 },
  "Dead Demon Consuming Seal: Release": { once: 1, cost2: { lifespan: 3 } },
  "Reaper Death Seal": { once: 1, cost2: { fatal: true } },
  "Eight Trigrams Sixty-Four Palms": { cd: 2 },
  "Front Lotus": { cd: 3, cost2: { hp: 14 } },
  "Morning Peacock": { cd: 4, cost2: { hp: 22 } },
  "Rasenshuriken": { cd: 3, cost2: { hp: 10 } },
  "Kirin Strike": { once: 1 },
  "Dust Style: Detachment of the Primitive World": { once: 1, charge: 2 },
  "Storm Style: Laser Circus": { cd: 2 },
  "Dead Man's Switch": { once: 1, cost2: { hp: 30 } },
  "Forbidden: Life Transfer": { once: 1, cost2: { lifespan: 2 } },
  "Baryon Mode": { once: 1, cost2: { lifespan: 3 } },
  "Body Revival Technique": { once: 1, cost2: { lifespan: 1 } },
  "Fury": { once: 1, cost2: { lifespan: 2 } },
  "Gate of View": { once: 1, cost2: { lifespan: 0.25 } },
  "Gate of Wonder": { once: 1, cost2: { lifespan: 0.5 } },
  ...(EIGHTH ? { "Night Guy": { once: 1, needsForm: ["gate8"] } } : {}),
};
/* what takes something from you that does not come back. Nobody but the player decides about that: the automatic fight leaves it alone, and it is never suggested */
export const lasting = (m) => { const k = (ULT_RULES[(m && (m.base || m.name)) || m] || {}).cost2 || {}; return !!(k.lifespan || k.fatal || k.eye); };

/* ---- RITUALS: legendary techniques that are not attacks and never were ---- */
export const RITUALS = [
  { id: "chiyo", n: "One's Own Life Reincarnation", needs: (c) => c.jutsu.includes("Creation Rebirth") || c.jutsu.includes("One's Own Life Reincarnation"),
    d: "You give your own life to bring somebody else back. You will die.",
    warn: "This ends your life." },
  { id: "edo", n: "Impure World Reincarnation", needs: (c) => c.jutsu.includes("Impure World Reincarnation"),
    d: "You bring back the dead, who have to fight for you. A living person has to be sacrificed for each of them.",
    warn: "It costs a life every time, and you will be in the Bingo Book for it." },
  { id: "rinne", n: "Outer Path: Rinne Rebirth", needs: (c) => c.jutsu.includes("Outer Path: Rinne Rebirth"),
    d: "You bring back everybody who was killed in this place. It takes ten years off your life.",
    warn: "Old age begins ten years earlier for you." },
  { id: "seal", n: "Eight Trigrams Sealing Style", needs: (c) => c.jutsu.includes("Eight Trigrams Sealing Style"),
    d: "You seal a free tailed beast inside a person. Somebody has to give their life for it.",
    warn: "Somebody dies holding it." },
];


/* ============================ KINJUTSU ============================ */
/* forbidden not because they are strong but because of what they take.
   every one of these is on a list somewhere with a line through it. */
export const FORBIDDEN = [
  { n: "Reaper Death Seal", t: 6, k: "nin", p: 168, c: 60, e: "stun", cost: "death",
    d: "The Reaper takes the soul of whoever you want, and yours as well. You will die." },
  { n: "Impure World Reincarnation", t: 6, k: "nin", p: 0, c: 55, e: null, cost: "soul",
    d: "The dead fight for you. A living person has to be sacrificed for each of them." },
  { n: "Eight Trigrams Sealing Style", t: 6, k: "buff", p: 0, c: 50, e: "def", cost: "soul",
    d: "You seal a tailed beast inside a person. Somebody has to give their life for it." },
  { n: "Multi-Shadow Clone Jutsu", t: 5, k: "nin", p: 108, c: 40, e: null, cost: "chakra",
    d: "Hundreds of clones at once. It is forbidden because it needs so much chakra that most people die of it." },
  { n: "Living Corpse Rebirth", t: 6, k: "gen", p: 122, c: 48, e: "stun", cost: "self",
    d: "You take over the body of somebody else, and leave your own. You live longer, and become a different person." },
  { n: "Izanagi", t: 6, k: "buff", p: 0, c: 46, e: "izanagi", cost: "eye",
    d: "If you are killed in the next moments, it will not have happened. The eye that you use for it goes blind forever." },
  { n: "Izanami", t: 6, k: "gen", p: 74, c: 52, e: "izanami", cost: "eye",
    d: "Your enemy lives through the same few seconds again and again, until they accept the truth, and cannot fight anymore. The eye that you use for it goes blind forever." },
  { n: "Cursed Seal Application", t: 5, k: "buff", p: 0, c: 34, e: "atk", cost: "health",
    d: "You put a part of yourself into somebody else. Nine out of ten people die of it." },
  { n: "Human Sacrifice Ritual", t: 5, k: "heal", p: 96, c: 30, e: null, cost: "dark",
    d: "You sacrifice one life for another." },
  { n: "Dead Demon Consuming Seal: Release", t: 6, k: "nin", p: 182, c: 66, e: "burn", cost: "life",
    d: "It kills whatever it touches, and it takes years off your own life." },
  { n: "Chakra Draining Seal", t: 5, k: "nin", p: 88, c: 26, e: null, cost: "health",
    d: "You take the chakra of another shinobi for good. They stay alive, and never get it back." },
  { n: "Body Revival Technique", t: 5, k: "heal", p: 118, c: 44, e: null, cost: "life",
    d: "You get up again although you should be dead. It costs you years of your life every time." },
  { n: "Mind Body Switch: Permanent", t: 6, k: "gen", p: 126, c: 50, e: "stun", cost: "self",
    d: "You go into the mind of somebody else and never come back. Somebody else lives in your body after that." },
  { n: "Fury", t: 6, k: "nin", p: 235, c: 78, e: "burn", cost: "life", rare: true,
    /* Born to the house, the scroll is not a theft — it is what the elders have
       been deciding whether to hand you since you were old enough to be told
       there was a scroll. Still lethal to attempt, still the hardest thing in
       the game to survive, but it does not demand you first learn two other
       forbidden techniques from strangers. */
    req: (c) => c.clan === "Tsuchigumo"
      ? (power(c) >= 62 && c.age >= 16 && (c.clanStanding || 0) >= 30)
      : ((c.forbidden || []).length >= 2 && power(c) >= 88),
    reqTxt: "You need two other forbidden techniques and a lot of strength, unless you were born as a Tsuchigumo",
    d: "The secret technique of the Tsuchigumo clan, which many of them died to protect. It can destroy a whole village." },
];

export const KIN_COST = {
  death: { n: "Costs you your life", d: "Whoever uses it dies of it." },
  life: { n: "Costs you years", d: "Every use takes years off your life. Old age begins that much earlier." },
  soul: { n: "Costs somebody else", d: "A living person has to be sacrificed every time." },
  chakra: { n: "Costs more than you have", d: "If you do not have enough chakra for it, it can kill you." },
  self: { n: "Costs who you are", d: "You change a little every time, and it cannot be undone." },
  eye: { n: "Costs the eye", d: "The eye that you use for it goes blind forever." },
  health: { n: "Costs the body", d: "It damages your body every time, for good." },
  dark: { n: "Costs your name", d: "You will be in the Bingo Book for it, and people will be afraid of you." },
};

FORBIDDEN.forEach((m) => { if (!MOVES[m.n]) MOVES[m.n] = { name: m.n, tier: m.t, kind: m.k, nature: null, pow: m.p, cost: m.c, eff: m.e || null, forbidden: true }; });

export const forbiddenOpen = (c) => (c.rank >= 4 || c.rogue || c.akatsuki) && c.age >= 16;

/* a named shinobi's signature is registered before this file runs, as a plain strike of their nature.
   These are not strikes, so the real thing replaces it. */
FORBIDDEN.filter((m) => m.e === "izanagi" || m.e === "izanami").forEach((m) => { MOVES[m.n] = { ...(MOVES[m.n] || {}), name: m.n, tier: m.t, kind: m.k, nature: null, pow: m.p, cost: m.c, eff: m.e, forbidden: true }; });

/* techniques that are rituals, not attacks — they never belonged on a battle screen */
export const NEVER_IN_FIGHT = ["Creation Rebirth", "One's Own Life Reincarnation", "Impure World Reincarnation",
  "Outer Path: Rinne Rebirth", "Eight Trigrams Sealing Style", "Human Sacrifice Ritual", "Cursed Seal Application",
  "Forbidden: Life Transfer", "Body Revival Technique", "Contract Seal", "Five Elements Seal"];
