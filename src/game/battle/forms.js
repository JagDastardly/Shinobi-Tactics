/* Forms, ultimates, rituals, kinjutsu */
import "../life/starts.js"; /* load order: keep this line first */
import { MOVES } from "../data/jutsu.js";
import { power } from "../core/helpers.js";


/* ============================ FORMS, ULTIMATES AND RITUALS ============================ */
/* Three problems this fixes:
   - transformations were a +45% buff you cast and forgot
   - ultimates could be pressed every single turn
   - techniques that are not attacks at all were being used as attacks */

/* ---- FORMS: states you hold, that cost you every turn you hold them ---- */
export const FORMS = {
  sage: { n: "Sage Mode", d: "Nature energy, held still. It sharpens everything and it does not last.",
    atk: 1.35, def: 1.30, acc: 2, turns: 5, upkeep: 9, hpTick: 0, enter: 30,
    needs: (c) => c.sage, exhaust: { hp: 10, turnsWeak: 2 },
    line: "You stop moving entirely for a moment, and when you start again the whole field is legible.",
    fail: "You reached for the nature energy and took in too much. Your arm has gone heavy and grey to the elbow." },
  v1: { n: "One-Tail Cloak", d: "The seal thins and something else lends you its arm.",
    atk: 1.45, def: 1.15, turns: 6, upkeep: 6, hpTick: 5, enter: 18,
    needs: (c) => c.beast, exhaust: { hp: 16, turnsWeak: 2 },
    line: "Red chakra comes up through the seal and the air around you starts to blister." },
  v2: { n: "Version Two", d: "Four tails and something that is no longer only you doing the fighting.",
    atk: 1.9, def: 1.25, turns: 4, upkeep: 12, hpTick: 14, enter: 30,
    needs: (c) => c.beast && (c.beast.stage || 0) >= 2, exhaust: { hp: 34, turnsWeak: 3 },
    line: "The cloak takes shape over you. Your skin is coming off underneath it and you cannot feel that yet." },
  tbm: { n: "Tailed Beast Mode", d: "All of it, on your side, moving as one thing.",
    atk: 2.4, def: 1.6, turns: 4, upkeep: 18, hpTick: 0, enter: 45,
    needs: (c) => c.beast && (c.beast.stage || 0) >= 3, exhaust: { hp: 24, turnsWeak: 3 },
    line: "It steps out of you and you step out with it, and for a moment there is no line between the two." },
  susanoo: { n: "Susanoo", d: "A giant of chakra stands around you and takes the hits. It holds a weapon of its own.",
    atk: 1.8, def: 2.6, turns: 5, upkeep: 14, hpTick: 8, enter: 36,
    needs: (c) => c.eye && c.eye.mangekyo && (!c.eye.seed || (c.jutsu || []).includes("Susanoo")), exhaust: { hp: 26, turnsWeak: 2, blind: 8 },
    line: "Ribs of chakra close around you, then an arm, then the weapon it holds." },
  gates: { n: "The Gates", d: "The body's own limiters, opened one at a time, on purpose.",
    atk: 2.7, def: 0.85, turns: 3, upkeep: 0, hpTick: 26, enter: 0,
    needs: (c) => (c.gates || 0) >= 3, exhaust: { hp: 45, turnsWeak: 4 },
    line: "You open them in order and the ground goes out from under everything." },
  baryon: { n: "Baryon Mode", d: "Burning the two of you as fuel. It ends whatever it touches, and it ends you.",
    atk: 3.2, def: 1.8, turns: 3, upkeep: 20, hpTick: 34, enter: 50,
    needs: (c) => c.beast && (c.beast.stage || 0) >= 4 && (c.beast.rel || 0) >= 90, exhaust: { hp: 60, turnsWeak: 5, lifespan: 6 },
    line: "Neither of you says anything about what this costs. It has already started." },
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
  "Dead Demon Consuming Seal: Release": { once: 1, cost2: { fatal: true } },
  "Reaper Death Seal": { once: 1, cost2: { fatal: true } },
  "Eight Trigrams Sixty-Four Palms": { cd: 2 },
  "Front Lotus": { cd: 3, cost2: { hp: 14 } },
  "Morning Peacock": { cd: 4, cost2: { hp: 22 } },
  "Rasenshuriken": { cd: 3, cost2: { hp: 10 } },
  "Kirin Strike": { once: 1 },
  "Dust Style: Detachment of the Primitive World": { once: 1, charge: 2 },
  "Storm Style: Laser Circus": { cd: 2 },
  "Dead Man's Switch": { once: 1, cost2: { hp: 30 } },
  "Forbidden: Life Transfer": { once: 1, cost2: { lifespan: 4 } },
};

/* ---- RITUALS: legendary techniques that are not attacks and never were ---- */
export const RITUALS = [
  { id: "chiyo", n: "One's Own Life Reincarnation", needs: (c) => c.jutsu.includes("Creation Rebirth") || c.jutsu.includes("One's Own Life Reincarnation"),
    d: "Give your life to bring back somebody else's. There is no version of this where you walk away.",
    warn: "This ends your life." },
  { id: "edo", n: "Impure World Reincarnation", needs: (c) => c.jutsu.includes("Impure World Reincarnation"),
    d: "Raise the dead to fight for you. Each one needs a living sacrifice and each one remembers being alive.",
    warn: "Costs a life every time, and the Bingo Book will say so." },
  { id: "rinne", n: "Outer Path: Rinne Rebirth", needs: (c) => c.jutsu.includes("Outer Path: Rinne Rebirth"),
    d: "Bring back everybody who died where you are standing. It takes the years you had left instead.",
    warn: "Costs a decade of your own life." },
  { id: "seal", n: "Eight Trigrams Sealing Style", needs: (c) => c.jutsu.includes("Eight Trigrams Sealing Style"),
    d: "Put a loose tailed beast inside a person. Somebody has to hold the seal shut from the inside.",
    warn: "Somebody dies holding it." },
];


/* ============================ KINJUTSU ============================ */
/* forbidden not because they are strong but because of what they take.
   every one of these is on a list somewhere with a line through it. */
export const FORBIDDEN = [
  { n: "Reaper Death Seal", t: 6, k: "nin", p: 168, c: 60, e: "stun", cost: "life",
    d: "You call it, it takes what you point at, and it takes you with it. There is no version of this you walk away from." },
  { n: "Impure World Reincarnation", t: 6, k: "nin", p: 0, c: 55, e: null, cost: "soul",
    d: "The dead get up and fight for you. Each one needs a living body to anchor it and the body does not survive the arrangement." },
  { n: "Eight Trigrams Sealing Style", t: 6, k: "buff", p: 0, c: 50, e: "def", cost: "life",
    d: "Puts a tailed beast inside a person. Somebody has to die holding it shut." },
  { n: "Multi-Shadow Clone Jutsu", t: 5, k: "nin", p: 108, c: 40, e: null, cost: "chakra",
    d: "Hundreds at once. It is forbidden because it kills ordinary people to attempt it, not because it is complicated." },
  { n: "Living Corpse Rebirth", t: 6, k: "gen", p: 122, c: 48, e: "stun", cost: "self",
    d: "Take somebody else's body and leave yours. You keep going. You do not stay yourself." },
  { n: "Izanagi", t: 6, k: "buff", p: 0, c: 46, e: "izanagi", cost: "eye",
    d: "Decide that the last few seconds did not happen. Cast it and the next thing that would kill you simply did not, once, and the eye that cast it closes for good." },
  { n: "Izanami", t: 6, k: "gen", p: 74, c: 52, e: "izanami", cost: "eye",
    d: "Not a blow. You put them in the same few seconds over and over and they do not get out of it until they accept what they are. They stop fighting. The eye that cast it closes for good." },
  { n: "Cursed Seal Application", t: 5, k: "buff", p: 0, c: 34, e: "atk", cost: "health",
    d: "Mark somebody with a piece of yourself. One in ten survive it and the nine are on you." },
  { n: "Human Sacrifice Ritual", t: 5, k: "heal", p: 96, c: 30, e: null, cost: "dark",
    d: "Trade one life for another on an altar drawn in the wrong direction." },
  { n: "Dead Demon Consuming Seal: Release", t: 6, k: "nin", p: 182, c: 66, e: "burn", cost: "life",
    d: "The version with no exchange at all. It ends whatever it touches, including the hand that formed it." },
  { n: "Chakra Draining Seal", t: 5, k: "nin", p: 88, c: 26, e: null, cost: "health",
    d: "Take another shinobi's chakra permanently. They stay alive and they do not get it back." },
  { n: "Body Revival Technique", t: 5, k: "heal", p: 118, c: 44, e: null, cost: "life",
    d: "Get up from wounds that finished you. Every use takes years off the end." },
  { n: "Mind Body Switch: Permanent", t: 6, k: "gen", p: 126, c: 50, e: "stun", cost: "self",
    d: "Go into a mind and do not come back out. Whoever is left in your body is not you." },
  { n: "Fury", t: 6, k: "nin", p: 235, c: 78, e: "burn", cost: "life", rare: true,
    /* Born to the house, the scroll is not a theft — it is what the elders have
       been deciding whether to hand you since you were old enough to be told
       there was a scroll. Still lethal to attempt, still the hardest thing in
       the game to survive, but it does not demand you first learn two other
       forbidden techniques from strangers. */
    req: (c) => c.clan === "Tsuchigumo"
      ? (power(c) >= 62 && c.age >= 16 && (c.clanStanding || 0) >= 30)
      : ((c.forbidden || []).length >= 2 && power(c) >= 88),
    reqTxt: "Two other forbidden techniques already learned, and real strength besides, unless you were born Tsuchigumo, in which case the house decides",
    d: "The last technique of the Tsuchigumo clan, sealed inside a scroll they buried their own dead defending rather than let it be read twice. It does not stop at a person. Cast to completion, it takes the village." },
];

export const KIN_COST = {
  life: { n: "Costs you years", d: "Every use takes measurable time off the end of your life." },
  soul: { n: "Costs somebody else", d: "It needs a living sacrifice each time and the game will make you notice." },
  chakra: { n: "Costs more than you have", d: "Attempting it below the chakra it needs can kill you outright." },
  self: { n: "Costs who you are", d: "Something of you is left behind each time and it does not come back." },
  eye: { n: "Costs the eye", d: "Permanent, and the eye that cast it never works again." },
  health: { n: "Costs the body", d: "Heavy, permanent damage every time." },
  dark: { n: "Costs your name", d: "Infamy, and a Bingo Book entry that specifies why." },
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
