/* Canon starts, relationships, the Otsutsuki */
import "../battle/engine.jsx"; /* load order: keep this line first */
import { MOVES } from "../data/jutsu.js";
import { P, cl, pick, roll, rr } from "../core/helpers.js";


/* ============================ PLAYING A NAME FROM THE HISTORIES ============================ */
/* squads as the records have them: three genin and the jonin who got them */
export const SQUADS = {
  team7:   { n: "Team Seven", sensei: "Kakashi Hatake", mates: ["Naruto Uzumaki", "Sakura Haruno", "Sasuke Uchiha"], d: "Kakashi has never let a squad pass his test before." },
  team8:   { n: "Team Eight", sensei: "Kurenai Yuhi", mates: ["Hinata Hyuga", "Kiba Inuzuka", "Shino Aburame"], d: "A squad for finding people and things." },
  team10:  { n: "Team Ten", sensei: "Asuma Sarutobi", mates: ["Shikamaru Nara", "Ino Yamanaka", "Choji Akimichi"], d: "The children of three families who have always fought together." },
  guy:     { n: "Team Guy", sensei: "Might Guy", mates: ["Rock Lee", "Neji Hyuga", "Tenten"], d: "A squad for close combat. You train a great deal." },
  sand:    { n: "The Sand Siblings", sensei: "Baki", mates: ["Gaara", "Temari", "Kankuro"], d: "The three children of the Kazekage." },
  minato:  { n: "Team Minato", sensei: "Minato Namikaze", mates: ["Kakashi Hatake", "Obito Uchiha", "Rin Nohara"], d: "A squad in the Third Great Ninja War." },
  sannin:  { n: "The Sannin", sensei: "Hiruzen Sarutobi", mates: ["Jiraiya", "Tsunade", "Orochimaru"], d: "Three students of the Third Hokage." },
  next7:   { n: "Team Konohamaru", sensei: "Konohamaru Sarutobi", mates: ["Boruto Uzumaki", "Sarada Uchiha", "Mitsuki"], d: "Your teacher grew up with stories about the first Team Seven." },
};

/* who the histories give them for a family: [father, still alive], [mother, still alive], brother or sister */
export const CANON_KIN = {
  naruto: [["Minato Namikaze", 0], ["Kushina Uzumaki", 0], null], sasuke: [["Fugaku Uchiha", 1], ["Mikoto Uchiha", 1], ["Itachi Uchiha", "m"]], sakura: [["Kizashi Haruno", 1], ["Mebuki Haruno", 1], null],
  hinata: [["Hiashi Hyuga", 1], null, ["Hanabi Hyuga", "f"]], neji: [["Hizashi Hyuga", 1], null, null], ino: [["Inoichi Yamanaka", 1], null, null], shikamaru: [["Shikaku Nara", 1], ["Yoshino Nara", 1], null],
  temari: [["Rasa", 1], ["Karura", 1], ["Kankuro", "m"]], gaara: [["Rasa", 1], ["Karura", 0], ["Kankuro", "m"]], kakashi: [["Sakumo Hatake", 1], null, null], sarada: [["Sasuke Uchiha", 1], ["Sakura Uchiha", 1], null], boruto: [["Naruto Uzumaki", 1], ["Hinata Uzumaki", 1], ["Himawari Uzumaki", "f"]],
};
/* names you can be born as, or take the seat as */
export const CANON_STARTS = [
  { id: "own", n: "Somebody new", d: "You choose a name, a family and what you are good at.", era: null },
  /* --- born as --- */
  { id: "naruto", n: "Naruto Uzumaki", role: "born", era: "naruto", born: 983, village: "konoha", clan: "Uzumaki", squad: "team7", beast: 9,
    stats: { nin: 46, tai: 38, gen: 12, int: 20, spd: 40, cha: 92 }, jutsu: ["Shadow Clone Jutsu", "Rasengan"], d: "The Nine-Tails is sealed inside you, and people in the village avoid you because of it." },
  { id: "sasuke", n: "Sasuke Uchiha", role: "born", era: "naruto", born: 983, village: "konoha", clan: "Uchiha", squad: "team7", kg: "Sharingan",
    stats: { nin: 52, tai: 46, gen: 44, int: 58, spd: 54, cha: 48 }, jutsu: ["Fire Style: Fireball Jutsu", "Lightning Style: Lightning Blade"], d: "Your brother has killed your whole clan. You are one of the best in your class." },
  { id: "sakura", n: "Sakura Haruno", role: "born", era: "naruto", born: 983, village: "konoha", clan: "Civilian-born", squad: "team7",
    stats: { nin: 40, tai: 30, gen: 52, int: 74, spd: 36, cha: 34 }, jutsu: ["Mystical Palm Jutsu"], d: "You have no clan, and the best chakra control in your class." },
  { id: "hinata", n: "Hinata Hyuga", role: "born", era: "naruto", born: 983, village: "konoha", clan: "Hyuga", squad: "team8", kg: "Byakugan",
    stats: { nin: 30, tai: 54, gen: 26, int: 52, spd: 48, cha: 44 }, jutsu: ["Gentle Fist"], d: "You are the heir of the main house, and your father thinks that you are too gentle for it." },
  { id: "ino", n: "Ino Yamanaka", role: "born", era: "naruto", born: 983, village: "konoha", clan: "Yamanaka", squad: "team10",
    stats: { nin: 36, tai: 30, gen: 58, int: 62, spd: 42, cha: 38 }, jutsu: ["Mind Body Switch Jutsu"], d: "You can enter other people's minds. Your father runs a flower shop, and questions prisoners for the village." },
  { id: "temari", n: "Temari", role: "born", era: "naruto", born: 980, village: "suna", clan: "Sabaku", squad: "sand",
    stats: { nin: 52, tai: 34, gen: 24, int: 70, spd: 46, cha: 50 }, jutsu: ["Wind Style: Great Sickle Weasel"], d: "You are the Kazekage's daughter, and the older sister of Kankuro and Gaara." },
  { id: "saradaS", n: "Sarada Uchiha", role: "born", era: "boruto", born: 1005, village: "konoha", clan: "Uchiha", squad: "next7", kg: "Sharingan",
    stats: { nin: 44, tai: 40, gen: 38, int: 66, spd: 44, cha: 42 }, jutsu: ["Fire Style: Fireball Jutsu", "Mystical Palm Jutsu"], d: "You hardly know your father, and you want to become Hokage." },
  { id: "shikamaru", n: "Shikamaru Nara", role: "born", era: "naruto", born: 983, village: "konoha", clan: "Nara", squad: "team10",
    stats: { nin: 38, tai: 28, gen: 46, int: 98, spd: 30, cha: 36 }, jutsu: ["Shadow Possession Jutsu"], d: "You are the cleverest in your class, and would rather be asleep." },
  { id: "neji", n: "Neji Hyuga", role: "born", era: "naruto", born: 982, village: "konoha", clan: "Hyuga", squad: "guy", kg: "Byakugan",
    stats: { nin: 34, tai: 62, gen: 30, int: 66, spd: 58, cha: 40 }, jutsu: ["Gentle Fist", "Eight Trigrams Sixty-Four Palms"], d: "You are the most talented Hyuga of your generation, and you belong to the branch house." },
  { id: "gaara", n: "Gaara", role: "born", era: "naruto", born: 983, village: "suna", clan: "Sabaku", squad: "sand", beast: 1,
    stats: { nin: 58, tai: 20, gen: 26, int: 44, spd: 30, cha: 76 }, jutsu: ["Magnet Style: Sand Binding Coffin", "Sand Shield"], d: "The One-Tail is sealed inside you. You are the Kazekage's son, and everybody is afraid of you." },
  { id: "kakashiY", n: "Kakashi Hatake", copyNin: true, role: "born", era: "third", born: 966, village: "konoha", clan: "Hatake", squad: "minato", kg: "Sharingan", polymath: true, natures: ["Lightning"],
    stats: { nin: 60, tai: 52, gen: 48, int: 76, spd: 62, cha: 46 }, jutsu: ["Lightning Style: Lightning Blade", "Lightning Style: False Darkness"], d: "You become a Jonin at thirteen, in the middle of a war. Your father is dead." },
  { id: "boruto", n: "Boruto Uzumaki", role: "born", era: "boruto", born: 1006, village: "konoha", clan: "Uzumaki", squad: "next7",
    stats: { nin: 50, tai: 44, gen: 30, int: 52, spd: 52, cha: 60 }, jutsu: ["Shadow Clone Jutsu", "Rasengan"], d: "Your father is the Hokage, and is hardly ever at home." },
  { id: "madara", n: "Madara Uchiha", role: "born", era: "warring", born: 858, village: "konoha", clan: "Uchiha", kg: "Sharingan", natures: ["Fire"],
    stats: { nin: 52, tai: 50, gen: 44, int: 58, spd: 52, cha: 56 }, jutsu: ["Fire Style: Fireball Jutsu"],
    d: "You are the oldest of five brothers in the Warring States Period. You can live his whole life, from the first battles to the Fourth Great Ninja War, or change it." },
  /* --- take the seat as --- */
  { id: "hashirama", n: "Hashirama Senju", role: "kage", era: "founding", village: "konoha", clan: "Senju", kg: "Wood Release", seat: true, seatAge: 35,
    stats: { nin: 96, tai: 82, gen: 74, int: 80, spd: 78, cha: 99 },
    jutsu: ["Wood Style: Binding Roots", "Wood Style: Great Forest", "Wood Style: True Thousand Hands", "Water Style: Water Dragon Bullet", "Water Style: Wild Wave", "Sage Mode", "Shadow Clone Jutsu", "Body Flicker", "Substitution Jutsu"],
    d: "You founded the village, and are the First Hokage. You can use Wood Release." },
  { id: "tobirama", n: "Tobirama Senju", role: "kage", era: "founding", village: "konoha", clan: "Senju", seat: true, seatAge: 38,
    stats: { nin: 92, tai: 74, gen: 78, int: 96, spd: 90, cha: 84 },
    jutsu: ["Water Style: Water Dragon Bullet", "Water Style: Grand Waterfall Flow", "Water Style: Hiding in Mist", "Water Style: Water Prison", "Flying Thunder God", "Shadow Clone Jutsu", "Body Flicker", "Edo Tensei"],
    d: "You are the Second Hokage, in a time of war. You invented the Flying Thunder God." },
  { id: "hiruzen", n: "Hiruzen Sarutobi", role: "kage", era: "sannin", village: "konoha", clan: "Sarutobi", seat: true, seatAge: 22, polymath: true, natures: ["Fire", "Earth"],
    stats: { nin: 94, tai: 76, gen: 88, int: 92, spd: 74, cha: 88 },
    jutsu: ["Reaper Death Seal", "Fire Style: Fireball Jutsu", "Fire Style: Dragon Flame Bomb", "Fire Style: Great Fire Annihilation", "Earth Style: Mud Wall", "Earth Style: Earth Dome", "Earth Style: Mountain Uplift", "Shadow Clone Jutsu", "Body Flicker", "Substitution Jutsu", "Transformation Jutsu", "Chakra Sensing"],
    d: "You are the Third Hokage. You become Kage young, and know more techniques than anybody else." },
  { id: "minatoK", n: "Minato Namikaze", role: "kage", era: "third", village: "konoha", clan: "Namikaze", seat: true, seatAge: 23,
    stats: { nin: 92, tai: 78, gen: 70, int: 94, spd: 99, cha: 82 },
    jutsu: ["Flying Thunder God", "Rasengan", "Reaper Death Seal", "Contract Seal", "Five Elements Seal", "Sage Mode", "Body Flicker", "Shadow Clone Jutsu"],
    d: "You are the Fourth Hokage, and the fastest shinobi of your time. The Nine-Tails attacks the village in your third year." },
  { id: "tsunadeK", n: "Tsunade", role: "kage", era: "naruto", village: "konoha", clan: "Senju", seat: true, seatAge: 51,
    stats: { nin: 84, tai: 96, gen: 62, int: 88, spd: 68, cha: 80 },
    jutsu: ["Mystical Palm Jutsu", "Creation Rebirth", "Strength of a Hundred Seal", "Chakra Scalpel", "Poison Extraction", "Body Flicker"],
    d: "You are the Fifth Hokage, and the best healer of your time." },
  { id: "kakashiK", n: "Kakashi Hatake", copyNin: true, role: "kage", era: "boruto", village: "konoha", clan: "Hatake", seat: true, seatAge: 31, polymath: true, natures: ["Lightning", "Water", "Earth"],
    stats: { nin: 88, tai: 76, gen: 74, int: 92, spd: 80, cha: 70 },
    jutsu: ["Lightning Style: Lightning Blade", "Lightning Style: Kirin", "Kamui", "Copy Wheel Eye", "Water Style: Water Dragon Bullet", "Earth Style: Mud Wall", "Fire Style: Fireball Jutsu", "Silent Killing", "Body Flicker", "Substitution Jutsu"],
    d: "You are the Sixth Hokage, after the Fourth Great Ninja War." },
  { id: "narutoK", n: "Naruto Uzumaki", role: "kage", era: "boruto", village: "konoha", clan: "Uzumaki", seat: true, seatAge: 31, beast: 9,
    stats: { nin: 98, tai: 88, gen: 40, int: 70, spd: 90, cha: 99 },
    jutsu: ["Shadow Clone Jutsu", "Multi-Shadow Clone Jutsu", "Rasengan", "Rasenshuriken", "Tailed Beast Rasengan", "Sage Mode", "Toad Sage Mode", "Six Paths Sage Mode", "Six Paths: Tailed Beast Rasenshuriken", "Tailed Beast Bomb", "Kurama Chakra Mode", "Baryon Mode"],
    d: "You are the Seventh Hokage, in a long time of peace." },
];


/* ============================ PEOPLE ============================ */
/* relationships were a number. now they have a state, they drift when neglected,
   and they do things on their own. */
export const REL_STATES = [
  { at: 0,  n: "distant", d: "does not seek you out anymore" },
  { at: 20, n: "polite", d: "is polite to you, and no more than that" },
  { at: 40, n: "friendly", d: "helps when you ask" },
  { at: 62, n: "close", d: "goes out of their way for you" },
  { at: 80, n: "devoted", d: "would risk everything for you" },
];

export const relState = (v) => REL_STATES.filter((r) => (v || 0) >= r.at).pop() || REL_STATES[0];

export function relationTick(c, L) {
  const drift = (o, floor) => { if (!o) return; if (o.rel === undefined) return; if (roll(45)) o.rel = cl(o.rel - rr(1, 3), floor || 0, 100); };
  /* people you do not see drift. it is not personal and that is the problem. */
  (c.team || []).forEach((t) => { if (t.alive) drift(t, 0); });
  if (c.sensei && c.sensei.alive) drift(c.sensei, 0);
  (c.kids || []).forEach((k) => { if (!k.dead && roll(35)) k.bond = cl((k.bond || 50) - rr(1, 2)); });
  /* and they act on their own */
  if (roll(9)) {
    const alive = (c.team || []).filter((t) => t.alive);
    if (alive.length) {
      const t = pick(alive);
      const st = relState(t.rel);
      if (t.rel >= 70 && roll(50)) { c.health = cl(c.health + rr(3, 8)); P(L, t.name + " noticed that you were not well, and brought you something to eat. You feel better.", "g"); }
      else if (t.rel <= 22 && roll(45)) { P(L, "You and " + t.name + " have hardly talked to each other for two years. There was no quarrel. Neither of you has asked the other one.", "b"); }
      else if (roll(25)) P(L, pick([
        t.name + " asked you to be a witness at the wedding, and you said yes.",
        t.name + " has started to ask for the same missions as you.",
        "You and " + t.name + " were drunk, and told each other things that you had never told anybody. You trust each other more now.",
      ]), "g");
    }
  }
  if ((c.kids || []).some((k) => k.bond <= 15 && !k.dead) && roll(10)) {
    const k = c.kids.find((x) => x.bond <= 15 && !x.dead);
    if (k && !k.estranged) { k.estranged = true; P(L, k.name + " does not visit you anymore, because you had so little time for " + (k.gender === "f" || k.g === "f" ? "her." : "him."), "b"); }
  }
}


/* ============================ THE OTSUTSUKI ============================ */
/* They are not shinobi. They are what shinobi are made out of, and they came back for it. */
/* the blood before you. all of them are long dead — that is the point of listing them. */
export const OTSUTSUKI_ANCESTORS = [
  { id: "kaguya", n: "Kaguya Otsutsuki", d: "The first one who ate the fruit of the God Tree, and the mother of Hagoromo and Hamura. Her sons sealed her away, and the seal became the moon." },
  { id: "hagoromo", n: "Hagoromo Otsutsuki", d: "The Sage of the Six Paths. He carried the Ten-Tails inside him, divided it into the nine tailed beasts before he died, and taught people to use chakra." },
  { id: "hamura", n: "Hamura Otsutsuki", d: "The brother of Hagoromo. He went to the moon to guard what is sealed there, and his descendants have the Byakugan." },
  { id: "ashura", n: "Ashura Otsutsuki", d: "The younger son of Hagoromo. People followed him because he asked them for help, and his father chose him. The Senju and the Uzumaki descend from him." },
  { id: "indra", n: "Indra Otsutsuki", d: "The elder son of Hagoromo. He was the more talented one, and his father did not choose him. The Uchiha descend from him." },
];

export const DOJUTSU_PATHS = [
  { id: "byakugan", n: "Byakugan", tier: 1,
    d: "You see in nearly every direction, through walls, and even the chakra inside a body.",
    needs: () => true,
    grants: ["Eight Trigrams Sixty-Four Palms", "Gentle Fist: Vacuum Palm"],
    stats: { int: 8, spd: 6 } },
  { id: "tenseigan", n: "Tenseigan", tier: 3,
    d: "A Byakugan that has changed because of the blood of the Otsutsuki. With it you can pull things closer, push them away, and make them heavy.",
    needs: (c) => c.eye && c.eye.t === "Byakugan" && (c.otsu || 0) >= 30,
    grants: ["Tenseigan Chakra Mode", "Golden Wheel Reincarnation Explosion", "Gravity Seal: Pull"],
    stats: { nin: 14, cha: 16, spd: 10 }, form: "tenseigan" },
  { id: "rinnegan", n: "Rinnegan", tier: 4,
    d: "The strongest of the great eyes. With it you can push and pull whatever you look at, swallow techniques, and call back the dead.",
    needs: (c) => ((c.eye && c.eye.mangekyo) || (c.otsu || 0) >= 45),
    grants: ["Almighty Push", "Universal Pull", "Preta Path Absorption"],
    stats: { nin: 18, cha: 14, int: 10 } },
  { id: "rinnesharingan", n: "Rinne Sharingan", tier: 5,
    d: "A third eye in the middle of the forehead, as Kaguya had it.",
    needs: (c) => (c.otsu || 0) >= 70 && c.fruit,
    grants: ["Infinite Tsukuyomi", "Rinne Sharingan: Reflection"],
    stats: { nin: 20, cha: 22, gen: 20 }, form: "rinnesharingan" },
  { id: "jogan", n: "Jogan", tier: 3,
    d: "It sees the places where one world touches another, and can open them. Nobody knows what else it can do.",
    needs: (c) => (c.clan === "Otsutsuki" || c.karmaHost) && c.age >= 8 && (c.otsu || 0) >= 20,
    grants: ["Jogan: Dimensional Sight", "Vanishing Rasengan"],
    stats: { int: 16, gen: 12 } },
];

export const OTSU_MOVES = [
  { n: "Tenseigan Chakra Mode", t: 6, k: "buff", p: 0, c: 40, e: "atk" },
  { n: "Golden Wheel Reincarnation Explosion", t: 6, k: "nin", p: 175, c: 62, e: "burn" },
  { n: "Gravity Seal: Pull", t: 5, k: "nin", p: 96, c: 30, e: "stun" },
  { n: "Infinite Tsukuyomi", t: 6, k: "gen", p: 190, c: 70, e: "stun" },
  { n: "Rinne Sharingan: Reflection", t: 6, k: "gen", p: 150, c: 52, e: "acc" },
  { n: "Jogan: Dimensional Sight", t: 5, k: "buff", p: 0, c: 22, e: "acc" },
  { n: "Vanishing Rasengan", t: 5, k: "nin", p: 118, c: 36, e: null },
  { n: "Gentle Fist: Vacuum Palm", t: 4, k: "tai", p: 84, c: 16, e: null },
  { n: "All-Killing Ash Bones", t: 6, k: "wep", p: 168, c: 48, e: null },
  { n: "Expansive Truth-Seeking Ball", t: 6, k: "nin", p: 182, c: 58, e: "burn" },
  { n: "Chakra Fruit Harvest", t: 6, k: "heal", p: 140, c: 40, e: null },
  { n: "Karma: Rewrite", t: 6, k: "buff", p: 0, c: 44, e: "def" },
];

OTSU_MOVES.forEach((m) => { if (!MOVES[m.n]) MOVES[m.n] = { name: m.n, tier: m.t, kind: m.k, nature: null, pow: m.p, cost: m.c, eff: m.e || null }; });

/* they do not age the way people do, and the power is in the blood rather than the training */
export function otsutsukiTick(c, L) {
  if (c.clan !== "Otsutsuki" && !c.karmaHost) return;
  c.otsu = (c.otsu || 0) + (c.clan === "Otsutsuki" ? rr(1, 3) : 1);
  if (c.clan === "Otsutsuki") {
    /* a century is a season to them */
    if (c.age > 30 && roll(70)) c.health = cl(c.health + rr(1, 4));
    if (c.age === 40) P(L, "You have stopped growing older. Everybody of your age is gray by now, and people have begun to ask about it.", "e");
  }
  if (c.otsu === 20) P(L, "Your chakra does not run out in the way it used to.", "e");
  if (c.otsu === 45) P(L, "You can feel the roots of a God Tree, deep under the ground.", "e");
}

export const otsuAvailable = (c) => c.clan === "Otsutsuki" || c.karmaHost || (c.otsu || 0) >= 20 || c.karma;
