/* Taijutsu, genjutsu, the scroll broker, Kage arts, beasts, epithets, your bounty */
import "../story/madara.js"; /* load order: keep this line first */
import { lvlOf } from "../world/calendar.js";
import { BEASTS } from "../data/villages.js";
import { JUTSU, MOVES } from "../data/jutsu.js";
import { NAMED, newsItem } from "../data/shinobi.js";
import { studyableJutsu } from "../world/organisations.js";
import { KAGE_LINE, addTitle } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { homeName, revealBeast } from "../world/incidents.js";
import { P, cl, learn, money, power, roll, rr } from "../core/helpers.js";


/* ============================ THE OTHER THREE DISCIPLINES ============================ */
/* the file was almost entirely ninjutsu. this is everything else a shinobi actually trains. */
export const EXTRA_ARTS = [
  /* --- genjutsu: the discipline nobody in this file had --- */
  { n: "Demonic Illusion: False Surroundings", t: 2, k: "gen", p: 40, c: 12, e: null, pool: "general" },
  { n: "Demonic Illusion: Hell Viewing", t: 3, k: "gen", p: 58, c: 16, e: "stun", pool: "general" },
  { n: "Bringer of Darkness", t: 4, k: "gen", p: 70, c: 22, e: "acc", pool: "general" },
  { n: "Sly Mind Affect", t: 3, k: "gen", p: 52, c: 15, e: "acc", pool: "general" },
  { n: "Mist Servant Technique", t: 3, k: "gen", p: 56, c: 16, e: null, pool: "Water" },
  { n: "Demonic Illusion: Tree Binding Death", t: 4, k: "gen", p: 74, c: 24, e: "stun", pool: "general" },
  { n: "Temple of Nirvana", t: 5, k: "gen", p: 88, c: 30, e: "stun", pool: "general" },
  { n: "Demonic Illusion: Mirror Heaven and Earth", t: 5, k: "gen", p: 84, c: 28, e: null, pool: "general" },
  { n: "Illusion: Chain of Memory", t: 4, k: "gen", p: 66, c: 20, e: "acc", pool: "general" },
  { n: "Genjutsu Binding: Paralysis", t: 3, k: "gen", p: 48, c: 14, e: "stun", pool: "general" },
  { n: "Illusory Mist Prison", t: 4, k: "gen", p: 72, c: 22, e: "stun", pool: "Water" },
  { n: "Nightmare Loop", t: 5, k: "gen", p: 92, c: 32, e: "burn", pool: "general" },
  { n: "Breaking a Genjutsu", t: 2, k: "buff", p: 0, c: 8, e: "acc", pool: "general" },
  { n: "Layered Illusion", t: 5, k: "gen", p: 80, c: 26, e: "acc", pool: "general" },
  { n: "Illusion: Empty Field", t: 4, k: "gen", p: 68, c: 20, e: "evade", pool: "general" },
  { n: "Demonic Illusion: Shackling Stakes", t: 5, k: "gen", p: 94, c: 34, e: "stun", pool: "general" },
  /* --- taijutsu --- */
  { n: "Leaf Whirlwind", t: 2, k: "tai", p: 44, c: 6, e: null, pool: "general" },
  { n: "Shadow of the Dancing Leaf", t: 3, k: "tai", p: 58, c: 15, e: null, pool: "general" },
  { n: "Rising Twin Dragons", t: 3, k: "tai", p: 62, c: 16, e: null, pool: "general" },
  { n: "Iron Fist Combination", t: 4, k: "tai", p: 78, c: 22, e: null, pool: "general" },
  { n: "Falling Heaven Kick", t: 4, k: "tai", p: 82, c: 26, e: "stun", pool: "general" },
  { n: "Whirlwind Heel Drop", t: 3, k: "tai", p: 60, c: 15, e: null, pool: "general" },
  { n: "Front Lotus", t: 5, k: "tai", p: 104, c: 26, e: null, pool: "general" },
  { n: "Morning Peacock", t: 5, k: "tai", p: 112, c: 30, e: "burn", pool: "general" },
  { n: "Pressure Point Strike", t: 4, k: "tai", p: 66, c: 20, e: "stun", pool: "general" },
  { n: "Interception Stance", t: 3, k: "buff", p: 0, c: 10, e: "def", pool: "general" },
  /* --- weapons and blades --- */
  { n: "Crescent Moon Slash", t: 3, k: "wep", p: 64, c: 15, e: null, pool: "general" },
  { n: "Wire Trap Formation", t: 3, k: "wep", p: 56, c: 12, e: "stun", pool: "general" },
  { n: "Twin Rising Blades", t: 4, k: "wep", p: 80, c: 22, e: null, pool: "general" },
  { n: "Chakra Flow: Blade Extension", t: 4, k: "wep", p: 86, c: 25, e: null, pool: "general" },
  { n: "Shuriken Shadow Clone", t: 4, k: "wep", p: 76, c: 18, e: null, pool: "general" },
  { n: "Kunai Storm", t: 3, k: "wep", p: 58, c: 12, e: null, pool: "general" },
  { n: "Blade Dance: Three Cuts", t: 5, k: "wep", p: 100, c: 24, e: null, pool: "general" },
  { n: "Wind Blade Coating", t: 4, k: "wep", p: 88, c: 20, e: null, pool: "Wind" },
  /* --- medical --- */
  { n: "Chakra Scalpel", t: 3, k: "tai", p: 54, c: 14, e: "stun", pool: "general" },
  { n: "Cell Activation", t: 4, k: "heal", p: 54, c: 20, e: null, pool: "general" },
  { n: "Poison Extraction", t: 3, k: "heal", p: 34, c: 12, e: null, pool: "general" },
  { n: "Delicate Illness Extraction", t: 4, k: "heal", p: 46, c: 18, e: null, pool: "general" },
  { n: "Chakra Transfusion", t: 4, k: "heal", p: 50, c: 16, e: null, pool: "general" },
  { n: "Field Surgery", t: 5, k: "heal", p: 76, c: 26, e: null, pool: "general" },
  /* --- sealing and support --- */
  { n: "Five Elements Seal", t: 4, k: "buff", p: 0, c: 20, e: "stun", pool: "general" },
  { n: "Contract Seal", t: 5, k: "buff", p: 0, c: 26, e: "acc", pool: "general" },
  { n: "Barrier: Eight Trigram Wall", t: 4, k: "buff", p: 0, c: 22, e: "def", pool: "general" },
  { n: "Chakra Suppression Seal", t: 3, k: "buff", p: 0, c: 14, e: "def", pool: "general" },
  { n: "Sensory Field", t: 3, k: "buff", p: 0, c: 12, e: "acc", pool: "general" },
  { n: "Explosive Tag Lattice", t: 4, k: "nin", p: 84, c: 18, e: "burn", pool: "general" },
  { n: "Summoning: Tracking Hounds", t: 3, k: "nin", p: 60, c: 16, e: "acc", pool: "general" },
  { n: "Body Flicker: Combat Step", t: 3, k: "buff", p: 0, c: 10, e: "evade", pool: "general" },
];

EXTRA_ARTS.forEach((m) => {
  if (!MOVES[m.n]) MOVES[m.n] = { name: m.n, tier: m.t, kind: m.k, nature: m.pool === "general" ? null : m.pool, pow: m.p, cost: m.c, eff: m.e || null };
  const pool = m.pool || "general";
  if (!JUTSU[pool]) JUTSU[pool] = [];
  if (!JUTSU[pool].some((x) => x[0] === m.n)) JUTSU[pool].push([m.n, m.t]);
});

/* three techniques were filed under the wrong discipline because of the pool they sat in */
[["Silent Killing", "tai"], ["Shadow Shuriken Jutsu", "tai"], ["Mirror Heaven Illusion", "gen"]].forEach(([n, k]) => {
  if (!MOVES[n]) return;
  MOVES[n].kind = k;
  if (k === "tai") MOVES[n].seals = 0;
});


/* ---- the scroll broker: every technique you could learn, sorted by what it actually is ---- */
export const SCROLL_PRICE = [0, 20000, 30000, 45000, 65000, 90000, 140000];

export const SCROLL_TABS = [["nature", "Your releases"], ["nin", "Ninjutsu"], ["tai", "Taijutsu"], ["gen", "Genjutsu"], ["sup", "Support"], ["all", "All"]];

export const KIND_WORD = { nin: "Ninjutsu", tai: "Taijutsu", gen: "Genjutsu", heal: "Medical", buff: "Support", guard: "Defence", ken: "Kenjutsu", wep: "Weapons" };

export function scrollCat(c, name) {
  const m = MOVES[name];
  if (!m) return "nin";
  const body = m.kind === "tai" || m.kind === "ken" || m.kind === "wep";
  /* your natures means your elemental ninjutsu: a fire-flavoured genjutsu is still a genjutsu */
  if (m.nature && (c.natures || []).includes(m.nature) && !body && m.kind !== "gen") return "nature";
  if (body) return "tai";
  if (m.kind === "gen") return "gen";
  if (m.kind === "heal" || m.kind === "buff" || m.kind === "guard") return "sup";
  return "nin";
}

export function scrollList(c, tab) {
  return studyableJutsu(c).filter((n) => MOVES[n] && (tab === "all" || scrollCat(c, n) === tab))
    .sort((a, b) => (MOVES[a].tier || 1) - (MOVES[b].tier || 1) || a.localeCompare(b));
}

export const scrollTag = (m) => (m.nature && m.nature !== "Chakra" ? m.nature + " \u00b7 " : "") + (KIND_WORD[m.kind] || "Ninjutsu") + " \u00b7 tier " + (m.tier || 1);


/* ============================ WHAT THE HAT TEACHES YOU ============================ */
/* every village keeps one technique in the tower and hands it over with the seat.
   the general ones any Kage learns; the signature one is theirs alone. */
export const KAGE_JUTSU = [
  { name: "Shadow Clone: Full Command", tier: 5, kind: "nin", pow: 96, cost: 30, eff: null, d: "Not clones. A command structure with your face on all of it." },
  { name: "Summoning: Guardian of the Seat", tier: 5, kind: "nin", pow: 104, cost: 34, eff: "stun", d: "The thing every holder of this seat has called on, and it remembers all of them." },
  { name: "Barrier: Four Violet Flames", tier: 5, kind: "buff", pow: 0, cost: 28, eff: "def", d: "A wall around your village that four people have to hold and nobody can enter." },
];

export const VILLAGE_JUTSU = {
  konoha: { name: "Reaper Death Seal", tier: 6, kind: "nin", pow: 150, cost: 55, eff: "stun", d: "You call something older than the village and it takes what you point it at. It takes part of you with it." },
  suna: { name: "Magnet Style: Gold Dust Tsunami", tier: 6, kind: "nin", pow: 142, cost: 50, eff: null, d: "The country's entire gold reserve, in the air, moving." },
  kumo: { name: "Lightning Armour: Full Output", tier: 6, kind: "tai", pow: 138, cost: 46, eff: "atk", d: "The nervous system overclocked until you outrun the technique meant to catch you." },
  iwa: { name: "Dust Style: Detachment of the Primitive World", tier: 6, kind: "nin", pow: 156, cost: 58, eff: null, d: "Three releases at once. What it touches stops existing in every form it ever had." },
  kiri: { name: "Boil Style: Skilled Mist", tier: 6, kind: "nin", pow: 140, cost: 48, eff: "burn", d: "Acid worn as weather. It goes through armour, then through what the armour was protecting." },
  ame: { name: "Rain Tiger at Will", tier: 6, kind: "gen", pow: 132, cost: 46, eff: "acc", d: "Every drop falling on the country is an eye, and all of them are yours." },
  uzu: { name: "Adamantine Sealing Chains", tier: 6, kind: "nin", pow: 130, cost: 44, eff: "stun", d: "Chains out of your own body strong enough to hold a tailed beast still." },
  taki: { name: "Hero's Water Surge", tier: 6, kind: "buff", pow: 0, cost: 40, eff: "atk", d: "The village's own secret, drunk once, and it takes years off you for an hour of being unstoppable." },
  kusa: { name: "Grass Style: Devouring Field", tier: 6, kind: "nin", pow: 128, cost: 44, eff: "burn", d: "The ground opens and closes and there is nothing left to bury." },
  yu: { name: "Boiling Spring Eruption", tier: 6, kind: "nin", pow: 126, cost: 42, eff: "burn", d: "Everything under the country is hot and under pressure, and you know where the seams are." },
  yuki: { name: "Ice Style: White Pass", tier: 6, kind: "nin", pow: 130, cost: 44, eff: "stun", d: "You close the road through the mountains with ice and snow, and everybody who is on it stands still." },
  oto: { name: "Sound Style: Shattering Frequency", tier: 6, kind: "nin", pow: 130, cost: 44, eff: "stun", d: "A pitch that takes the fluid in the inner ear apart. They stand up and fall over and stand up." },
};

[...KAGE_JUTSU, ...Object.values(VILLAGE_JUTSU)].forEach((m) => {
  MOVES[m.name] = { name: m.name, tier: m.tier, kind: m.kind, nature: null, pow: m.pow, cost: m.cost, eff: m.eff || null };
});


/* ============================ THE THING IN THE SEAL ============================ */
/* it is a person. it has been in cages for a thousand years and it has opinions about that. */
export const BEAST_BOND = [
  { n: "Sealed", d: "It is in there and it is furious. You get chakra out of it the way you get anything out of an animal in a trap." },
  { n: "Bargaining", d: "It has started talking. Everything it says is true and everything it says is also a trade." },
  { n: "Named", d: "It told you what it is actually called. Nobody has asked it that in four hundred years." },
  { n: "Partner", d: "You fight together instead of one of you borrowing the other. The seal is still there and neither of you mentions it." },
  { n: "Complete", d: "There is no line between what you can do and what it can do. It stands behind you when you walk." },
];

export const BEAST_ACTS = [
  { id: "meditate", n: "Sit down in front of the bars", d: "No demands, no chakra taken. You just go in and sit there. It hates this and it keeps talking.", rel: [6, 14] },
  { id: "pull", n: "Pull chakra out of it", d: "Faster than asking. It costs the relationship every time and it always works.", rel: [-14, -6], power: true },
  { id: "argue", n: "Argue with it about the villages", d: "It has watched every one of them lie to a child with a seal on their stomach. It is not entirely wrong.", rel: [4, 12], int: true },
  { id: "name", n: "Ask it what it is called", d: "The thing nobody asks. It will not answer until it decides you are worth answering.", rel: [10, 20], needs: 1 },
  { id: "share", n: "Offer it something of yours", d: "Not chakra. A memory, a person's name, the reason you keep going. It has never been offered anything.", rel: [12, 22], needs: 2 },
  { id: "sync", n: "Train the transformation", d: "Not borrowing the cloak. Both of you moving as one thing, which takes years and nearly kills you first.", rel: [6, 12], needs: 3, power: true },
];

export const beastStageName = (c) => (c.beast ? (BEAST_BOND[Math.min(c.beast.stage || 0, 4)] || BEAST_BOND[0]).n : "");

export function beastTick(c, L) {
  if (!c.beast) return;
  const b = c.beast;
  if (b.rel === undefined) b.rel = 5;
  if (b.stage === undefined) b.stage = 0;
  const bd = BEASTS.find((x) => x.id === b.id);
  /* the relationship decides the stage, not the other way round */
  const want = b.rel >= 92 ? 4 : b.rel >= 72 ? 3 : b.rel >= 48 ? 2 : b.rel >= 24 ? 1 : 0;
  if (want > b.stage) {
    b.stage = want;
    const st = BEAST_BOND[b.stage];
    P(L, "Something has changed between you and the thing in the seal. " + st.n + ": " + st.d, "e");
    if (b.stage === 2 && bd) { b.named = true; revealBeast(c, bd.id); P(L, "It told you its name. It is " + bd.name + ", and it has not heard anybody say it out loud since before the villages existed.", "e"); newsItem(c, c.name + " has been heard calling the " + bd.tails + "-Tails by a name nobody in the village has on record.", "THE BEASTS", true); }
    if (b.stage === 3) learn(c, L, "Tailed Beast Rasengan", "The two of you built something neither of you could make alone.");
    if (b.stage === 4) { addTitle(c, "Perfect Jinchuriki"); newsItem(c, c.name + " has been seen using the full cloak with the beast standing behind them and both of them moving the same way. There is no procedure for what to do about that.", "THE BEASTS", true); }
  } else if (want < b.stage && b.rel < 20) {
    b.stage = want;
    P(L, "Whatever you had built with it is gone. It is back behind the bars and it is not talking to you.", "b");
  }
  /* a bad relationship is dangerous to everybody near you */
  if (b.rel <= 15 && c.age >= 8 && roll(9)) {
    const tails = Math.min(4, 1 + Math.floor((20 - b.rel) / 6));
    c.health = cl(c.health - rr(8, 20));
    c.standing = cl(c.standing - rr(5, 14));
    c.kills += rr(0, 3);
    P(L, "You lost control. " + tails + " tails, in the middle of the village, and you do not remember any of it. They are still counting.", "b");
    newsItem(c, "Something came out of " + c.name + " in " + homeName(c) + " and " + rr(2, 14) + " people are dead. The Kage's office is calling it an incident.", "THE BEASTS", true);
  }
}


/* ============================ WHAT THEY CALL YOU ============================ */
/* a name people use when they are not using your name. earned, never chosen. */
export const EPITHETS = [
  { id: "demon", n: "the Demon of the Mist", w: (c) => c.rogue && c.kills >= 40 && c.village === "kiri", pri: 8 },
  { id: "copy", n: "the Copy Ninja", w: (c) => (c.copied || 0) >= 25, pri: 9 },
  { id: "flash", n: "the Yellow Flash", w: (c) => c.stats.spd >= 92 && c.jutsu.includes("Flying Thunder God"), pri: 9 },
  { id: "professor", n: "the Professor", w: (c) => c.natures && c.natures.length >= 5, pri: 9 },
  { id: "god", n: "the God of Shinobi", w: (c) => power(c) >= 95 && c.wins >= 40, pri: 10 },
  { id: "beastking", n: "the One Who Holds It", w: (c) => c.beast && c.beast.stage >= 4, pri: 7 },
  { id: "reaper", n: "the Reaper of the Border", w: (c) => c.kills >= 60, pri: 6 },
  { id: "ghost", n: "the Ghost", w: (c) => c.rogue && c.infamy >= 70 && (c.perks || []).includes("falseid"), pri: 7 },
  { id: "butcher", n: "the Butcher", w: (c) => (c.darkDeeds || 0) >= 6, pri: 7 },
  { id: "silent", n: "the Silent One", w: (c) => c.jutsu.includes("Silent Killing") && c.kills >= 25, pri: 6 },
  { id: "kinslayer", n: "the Kinslayer", w: (c) => c.clan !== "Civilian-born" && (c.broken || []).includes(c.clan) && c.rogue, pri: 8 },
  { id: "whitefang", n: "the White Fang", w: (c) => c.gear && c.gear.weapon && c.stats.tai >= 85 && c.wins >= 25, pri: 6 },
  { id: "sage", n: "the Sage", w: (c) => c.sage, pri: 8 },
  { id: "eyes", n: "the One With Those Eyes", w: (c) => c.eye && c.eye.mangekyo, pri: 7 },
  { id: "unkillable", n: "the Unkillable", w: (c) => c.health >= 90 && c.wins >= 30 && c.stats.con >= 85, pri: 7 },
  { id: "quiet", n: "the Quiet Death", w: (c) => c.anbu && c.kills >= 30, pri: 6 },
  { id: "bloodline", n: "the Last of Their Blood", w: (c) => c.clan !== "Civilian-born" && (c.extinct || []).includes(c.clan), pri: 8 },
  { id: "ringbearer", n: "of the Akatsuki", w: (c) => !!c.akatsuki, pri: 8 },
];

export function checkEpithet(c, L) {
  const earned = EPITHETS.filter((e) => { try { return e.w(c); } catch (err) { return false; } })
    .sort((a, b) => b.pri - a.pri)[0];
  if (!earned) return;
  const isNew = !(c.epithets || []).includes(earned.n);
  if (isNew) c.epithets = (c.epithets || []).concat([earned.n]);
  /* once you have picked one yourself, the world stops overwriting it on its own —
     new ones still get earned and added to the list, just not forced on you */
  if (c.epithetPicked) {
    if (isNew) P(L, "People have started calling you something new: " + earned.n + ". You can pick it up under Profile if you want it.", "n");
    return;
  }
  if (c.epithet === earned.n) return;
  const first = !c.epithet;
  c.epithet = earned.n;
  P(L, first
    ? "People have started calling you something. " + c.name + " " + earned.n + ", you did not pick it and you cannot stop it."
    : "What they call you has changed. You are " + c.name + " " + earned.n + " now.", "e");
  newsItem(c, c.name + " is being called " + earned.n + " in three countries. Nobody has recorded who said it first.", "BINGO BOOK", true);
}


/* ---------- your own page in the book ---------- */
/* ---- names this playthrough put in the book ----
   The Bingo Book used to be a pure view of the named roster plus the era's
   bosses, so nothing in the game could ever add to it. Every line that said a
   name had been entered in it \u2014 the court's own rider, an exile walked to the
   gate, a hunter order \u2014 printed and then did nothing at all. It holds
   entries now, and they show up in the book with the reason and the bounty. */
export function bookName(c, e) {
  if (!c || !e || !e.name) return false;
  if (!c.booked) c.booked = [];
  if (c.booked.some((x) => x.name === e.name)) return false;
  c.booked.push({
    name: e.name, rank: e.rank || null, tier: e.tier || "C",
    why: e.why || "listed by order of a court", year: c.year,
    by: e.by || (c.name || "the bench"), vid: c.village,
    bounty: e.bounty != null ? e.bounty : ({ S: 1200000, A: 480000, B: 160000, C: 45000 }[e.tier || "C"] || 45000),
    pw: e.pw || null, dead: false,
    from: e.from || null, age: e.age || null, named: e.named || null, kage: !!e.kage, warrant: e.warrant || null,
  });
  return true;
}

export const bookedOf = (c) => ((c && c.booked) || []).filter((x) => !x.dead && !x.pardoned && !x.withdrawn);


export const BINGO_TIERS = [
  { r: "C", at: 20, d: "a nuisance with a name" },
  { r: "B", at: 40, d: "approach with a squad" },
  { r: "A", at: 60, d: "approach with a jonin cell, or do not approach" },
  { r: "S", at: 80, d: "flee on sight. Do not engage. Report the direction they were going" },
];

export function bingoTick(c, L) {
  if (!c.rogue && c.infamy < 30) return;
  if (!c.rogue && c.pardonedY && c.year - c.pardonedY < 3) return; /* a village that has just taken somebody back does not list them the same year */
  if (c.madara && c.madara.phase === "cave") return;   /* the Bingo Book does not update the page of a dead man */
  const tier = BINGO_TIERS.filter((t) => c.infamy >= t.at).pop();
  if (!tier) return;
  if (c.bingo === tier.r) return;
  const rising = !c.bingo || BINGO_TIERS.findIndex((t) => t.r === tier.r) > BINGO_TIERS.findIndex((t) => t.r === c.bingo);
  c.bingo = tier.r;
  if (!rising) return;
  c.bounty = Math.max(c.bounty || 0, Math.round((30000 + c.infamy * 9000 + power(c) * 4000) / 1000) * 1000);
  P(L, "Your page in the Bingo Book has been updated to " + tier.r + "-rank. The standing order on you now reads: " + tier.d + ".", "b");
  newsItem(c, c.name + (c.epithet ? " " + c.epithet : "") + " has been raised to " + tier.r + "-rank in the Bingo Book. The bounty stands at " + money(c.bounty) + " and the entry reads: " + tier.d + ".", "BINGO BOOK", tier.r === "S" || tier.r === "A");
}


/* ---- the price on your head: it only goes one way ----
   Every kill adds to it at your current rank's rate, a named kill adds what that name was
   worth (twice over for a Kage), new infamy and every tailed beast you take add more, and
   every year you stay free the stations raise it again. There is no ceiling. */
export const BOUNTY_PER_KILL = { C: 20000, B: 45000, A: 90000, S: 180000 };

export const BOUNTY_YEARLY = { C: 10000, B: 30000, A: 80000, S: 200000 };

export const BOUNTY_MARKS = [1e6, 2.5e6, 5e6, 10e6, 25e6, 50e6, 100e6, 250e6, 500e6, 1e9];

export const bountyWanted = (c) => !!(c.rogue || c.wrongful) && !(c.madara && c.madara.phase === "cave");

/* anyone who ever held a village's hat, by the lines the histories keep, or whose title says so */
export const isKageId = (id) => Object.values(KAGE_LINE).some((arr) => (arr || []).some((e) => e.id === id)) || /Hokage|Kazekage|Raikage|Tsuchikage|Mizukage|Kage\b/.test((NAMED[id] && NAMED[id].title) || "");

export const bountyNamed = (c, id) => { const n = NAMED[id]; return n ? Math.round(lvlOf(c, id) * lvlOf(c, id) * 70 * (isKageId(id) ? 2 : 1)) : 0; };

/* what the record alone is worth, used once to bring an existing page up to date */
export function bountyRecord(c) {
  const tier = c.bingo || "C";
  return Math.round((30000 + (c.infamy || 0) * 9000 + power(c) * 4000 + (c.kills || 0) * BOUNTY_PER_KILL[tier]
    + (c.legendaryKills || []).reduce((a, id) => a + bountyNamed(c, id), 0) + (((c.akatsuki && c.akatsuki.taken) || []).length) * 1500000) / 1000) * 1000;
}

export function bountyTick(c, L, yearly) {
  if (!bountyWanted(c)) return;
  const beastsNow = ((c.akatsuki && c.akatsuki.taken) || []).length;
  if (!c.bountyLog) {
    c.bountyLog = { kills: c.kills || 0, named: (c.legendaryKills || []).length, infamy: c.infamy || 0, beasts: beastsNow, mark: 0, year: c.year, gain: 0 };
    const rec = bountyRecord(c);
    if (rec > (c.bounty || 0)) c.bounty = rec;
    c.bountyLog.mark = BOUNTY_MARKS.filter((m) => (c.bounty || 0) >= m).pop() || 0;
    return;
  }
  const B = c.bountyLog;
  const tier = c.bingo || "C";
  let add = 0;
  const why = [];
  const kills = Math.max(0, (c.kills || 0) - B.kills);
  if (kills) { add += kills * BOUNTY_PER_KILL[tier]; why.push(kills + " kill" + (kills === 1 ? "" : "s")); }
  (c.legendaryKills || []).slice(B.named).forEach((id) => { const v = bountyNamed(c, id); if (v) { add += v; why.push(NAMED[id].name); } });
  const inf = Math.max(0, (c.infamy || 0) - B.infamy);
  if (inf) add += inf * 12000;
  const beasts = Math.max(0, beastsNow - B.beasts);
  if (beasts) { add += beasts * 1500000; why.push(beasts + " tailed beast" + (beasts === 1 ? "" : "s")); }
  if (yearly) { add += BOUNTY_YEARLY[tier] + Math.round((c.bounty || 0) * 0.06); if (!why.length) why.push("another year at large"); }
  B.kills = c.kills || 0; B.named = (c.legendaryKills || []).length; B.infamy = c.infamy || 0; B.beasts = beastsNow;
  if (add <= 0) return;
  add = Math.round(add / 1000) * 1000;
  c.bounty = (c.bounty || 0) + add;
  if (B.year !== c.year) { B.year = c.year; B.gain = 0; }
  B.gain += add;
  if (add >= 100000) P(L, "The price on your head went up by " + money(add) + " (" + joinList(why) + "). It stands at " + money(c.bounty) + ".", "b");
  const mark = BOUNTY_MARKS.filter((m) => c.bounty >= m).pop();
  if (mark && mark > (B.mark || 0)) {
    B.mark = mark;
    newsItem(c, "The bounty on " + c.name + (c.epithet ? ", " + c.epithet + "," : "") + " has passed " + money(mark) + ". Every bounty station in five countries has the page pinned behind the counter.", "BINGO BOOK", mark >= 10e6);
    if (mark >= 10e6) addTitle(c, "Worth " + money(mark));
  }
}


/* ============================ THE ORGANISATION ============================ */
/* ten rings, ten fingers, and a list of people no village will admit it cannot catch. */
export const AKATSUKI_RINGS = [
  { ring: "Rei", who: "pain", n: "Zero" }, { ring: "Byakku", who: "konan", n: "White Tiger" },
  { ring: "Shu", who: "itachi", n: "Vermilion" }, { ring: "Nan", who: "kisame", n: "South" },
  { ring: "Kai", who: "deidara", n: "Blue" }, { ring: "Gyoku", who: "sasori", n: "Jewel" },
  { ring: "San", who: "hidan", n: "Three" }, { ring: "Hoku", who: "kakuzu", n: "North" },
  { ring: "Sei", who: "obito", n: "Green" }, { ring: "Kuu", who: null, n: "Sky" },
];

export const AKATSUKI_ERAS = ["sannin", "third", "naruto"];

/* what a member is actually for */
export const AKATSUKI_JOBS = [
  { id: "bounty", n: "Work the bounty stations", d: "The organisation runs on money and somebody has to bring in heads. Unglamorous and it pays for everything else.", pay: [180000, 460000], inf: 6 },
  { id: "seal", n: "Sit the sealing", d: "Three days of nothing but holding a hand sign while a statue does the work. Everyone attends, nobody enjoys it.", pay: [0, 0], inf: 4, seal: true },
  { id: "hunt", n: "Hunt a jinchuriki", d: "You and your partner, against somebody carrying something that does not want to be taken.", pay: [400000, 900000], inf: 20, fight: true },
  { id: "recruit", n: "Bring somebody in", d: "There is always an empty ring. Find somebody strong enough and unattached enough to wear it.", pay: [60000, 160000], inf: 8 },
  { id: "cell", n: "Take a country's underworld", d: "Every smuggler and mercenary in one country, working for the organisation and not knowing it.", pay: [250000, 620000], inf: 12 },
];

export const canJoinAkatsuki = (c) => c.rogue && !c.akatsuki && AKATSUKI_ERAS.includes(c.era) && c.infamy >= 45 && power(c) >= 62;
