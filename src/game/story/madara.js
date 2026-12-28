/* The life of Madara Uchiha */
import { renew } from "../world/figures.js";
import "../powers/eyes.js"; /* load order: keep this line first */
import { MOVES } from "../data/jutsu.js";
import { ERAS, NAMED, killNamed, newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { safeTick } from "../world/organizations.js";
import { historicOf, addTitle, advanceLines, eraAtYear } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { worldTick } from "../clans/feuds.js";
import { greatWarTick } from "../world/village.js";
import { P, cl, loss } from "../core/helpers.js";
import { eyeShow, mangekyoOpen, natureAll, rinneOpen, rinneganOpen } from "../powers/eyes.js";


/* ============================ THE LIFE OF MADARA UCHIHA ============================
   Play him from the riverbank to the moon. Every chapter the histories keep is on the
   calendar as a scene you choose your way through: five brothers, a friend across the river,
   a clan, a village, a tablet under a shrine, the Valley of the End, sixty years in a cave
   beside a statue, and a death that does not take. When he dies the world runs on without
   him until the Fourth Great Ninja War, and Kabuto Yakushi digs him back up. */
export const MADARA_JUTSU = [
  { n: "Fire Style: Great Fire Destruction", t: 5, k: "nin", nat: "Fire", p: 108, c: 48, e: "burn" },
  { n: "Uchiha Return", t: 4, k: "buff", p: 0, c: 14, e: "def", s: 0 },
  { n: "Uchiha Flame Formation", t: 5, k: "nin", nat: "Fire", p: 94, c: 46, e: "burn" },
  { n: "Summoning: Nine-Tails", t: 6, k: "nin", p: 166, c: 54, e: "burn", s: 0 },
  { n: "Wood Style: Deep Forest Emergence", t: 5, k: "nin", nat: "Wood Release", p: 120, c: 38, e: "stun" },
  { n: "Wood Style: Wood Dragon", t: 5, k: "nin", nat: "Wood Release", p: 126, c: 40, e: "stun" },
  { n: "Wood Clone Jutsu", t: 4, k: "buff", p: 0, c: 18, e: "evade" },
  { n: "Wood Style: Flower Tree World Descent", t: 6, k: "gen", p: 150, c: 50, e: "stun", s: 0 },
  { n: "Summoning: Gedo Statue", t: 6, k: "nin", p: 158, c: 52, e: "stun", s: 0 },
  { n: "Limbo: Border Jail", t: 6, k: "nin", p: 172, c: 50, e: null, s: 0 },
  { n: "Heavenly Meteorite", t: 6, k: "nin", p: 188, c: 62, e: "burn", s: 0 },
];

MADARA_JUTSU.forEach((m) => { if (!MOVES[m.n]) MOVES[m.n] = { name: m.n, tier: m.t, kind: m.k, nature: m.nat || null, pow: m.p, cost: m.c, eff: m.e || null, ...(m.s === 0 ? { seals: 0 } : {}) }; });

if (MOVES["Infinite Tsukuyomi"]) MOVES["Infinite Tsukuyomi"].seals = 0;

export function madaraLearn(c, list) {
  const got = [];
  list.forEach((j) => { if (MOVES[j] && !c.jutsu.includes(j)) { c.jutsu.push(j); got.push(j); } });
  return got;
}

export const madaraEyes = (c, lv) => {
  if (!c.eye || c.eye.t !== "Sharingan") c.eye = { t: "Sharingan", lv: 0, mangekyo: false, eternal: false, rinnegan: false, blind: 0, heart: 0, edge: 0, hist: [] };
  if ((c.eye.lv || 0) < lv) c.eye.lv = lv;
  return c.eye;
};

/* Madara is fire before he is anything else: born with it, and a new flame every few chapters */
export function madaraFire(c, L, list, line) {
  if (!(c.natures || []).includes("Fire")) c.natures = ["Fire"].concat(c.natures || []);
  const got = madaraLearn(c, ["Fire Style: Fireball Jutsu"].concat(list || []));
  if (got.length && line) P(L, line + " " + joinList(got) + ".", "e");
}

export function madaraBrother(c, L, who) {
  c.madara.brothers = Math.max(0, (c.madara.brothers == null ? 4 : c.madara.brothers) - 1);
  loss(c, L, who, { g: "m" });
}

/* the chapters. fights wait for you; everything else arrives on its year. */
export const MADARA_BEATS = [
  /* ---- the first life ---- */
  { id: "river", y: 865, part: 1, n: "The River", head: "THE RIVER", art: "river",
    story: "A boy of your age is trying to skip stones across the river, and is not good at it. His name is Hashirama. Neither of you says which clan he belongs to, because the clans are at war with each other. He wants a world where children do not have to go to war, and so do you.",
    choices: [
      { id: "name", t: "Tell him your first name", sub: "Only your first name, and not your clan.", fx: (c, L) => { c.madara.bond += 15; c.stats.con = cl(c.stats.con + 3); P(L, "You told each other your first names, and nothing else. You met him at the river every day that summer, and he became your best friend.", "g"); } },
      { id: "stone", t: "Show him how to throw it", sub: "Your stones reach the other bank.", fx: (c, L) => { c.madara.bond += 8; c.stats.spd = cl(c.stats.spd + 3); P(L, "You showed him how to do it, and by the end of the summer he was as good as you. You met at the river every day, and he became your friend.", "g"); } },
    ] },
  { id: "brother1", y: 866, part: 1, n: "The First Brother", head: "THE CLAN WARS", art: "graves",
    story: "Your youngest brother has been killed in the war against the Senju. He was six. There were five of you, and four are left.",
    choices: [{ id: "bury", t: "Bury him", fx: (c, L) => { madaraBrother(c, L, "your youngest brother"); madaraFire(c, L, ["Fire Style: Phoenix Flower"], "A week after the funeral your father taught you the Phoenix Flower."); } }] },
  { id: "stone", y: 867, part: 1, n: "The Stone", head: "YOUR FATHER KNOWS", art: "stone",
    story: "Your father has found out about the river, and so has Hashirama's father. The boy is a Senju. You are supposed to go there tomorrow, find out what you can, and kill him. You want to warn him, and scratch a word into a stone.",
    choices: [
      { id: "warn", t: "Throw him the warning", sub: "The word is “Run”.", fx: (c, L) => { c.madara.bond += 15; P(L, "Hashirama read the warning, and had written one for you as well. Both fathers came out of the forest, and nobody was killed that day. The two of you did not meet at the river again.", "n"); } },
      { id: "father", t: "Stand with your father", sub: "Say nothing, and let it happen.", fx: (c, L) => { c.madara.bond -= 15; if (c.eye) c.eye.heart = cl((c.eye.heart || 0) + 10, -100, 100); P(L, "You stood next to your father and said nothing. Nobody was killed that day, but Hashirama knows now that you would have let it happen.", "b"); } },
    ] },
  { id: "brothers", y: 869, part: 1, n: "Two More", head: "FIVE BECOME TWO", art: "graves",
    story: "Two more of your brothers have been killed this winter. Only you and Izuna are left, and you do not let him go anywhere alone anymore.",
    choices: [{ id: "izuna", t: "Protect Izuna", fx: (c, L) => { madaraBrother(c, L, "your brother"); madaraBrother(c, L, "another brother"); c.stats.tai = cl(c.stats.tai + 4); madaraFire(c, L, ["Fire Style: Dragon Flame Bomb"], "You and Izuna learned the Dragon Flame Bomb together."); } }] },
  { id: "head", y: 876, part: 1, n: "Head of the Uchiha", head: "THE UCHIHA HAVE A HEAD", art: "crest",
    story: "Your father, Tajima Uchiha, has been killed in battle. You are eighteen, and the clan has chosen you as its head. You get your father's war fan, and a list of the people who have died this year.",
    choices: [{ id: "fan", t: "TAKE THE GUNBAI", fx: (c, L) => {
      if (NAMED.tajima && !(c.dead || []).includes("tajima")) killNamed(c, "tajima", L, "was killed in the field, and his son Madara took the clan");
      c.clanRole = "Clan Head"; c.rank = Math.max(c.rank, 5); c.rankName = "Head of the Uchiha";
      if (c.clanHeads) c.clanHeads.Uchiha = c.name;
      addTitle(c, "Head of the Uchiha");
      const got = madaraLearn(c, ["Fire Style: Great Fire Annihilation", "Gunbai Sweep", "Uchiha Return", "Uchiha Flame Formation"]);
      c.stats.tai = cl(c.stats.tai + 6); c.stats.int = cl(c.stats.int + 4);
      P(L, "You are the head of the Uchiha now. " + (got.length ? "You learned " + joinList(got) + "." : ""), "e");
    } }] },
  { id: "mangekyo", y: 878, part: 1, n: "The Pattern", head: "BOTH OF YOU, THE SAME NIGHT", art: "eye",
    story: "You and Izuna have lost your father and three brothers, and that same night the pattern in your eyes changed. Both of you have the Mangekyo Sharingan now. With it you can build a giant warrior out of your chakra: the Susanoo.",
    choices: [{ id: "open", t: "LET IT STAND UP", fx: (c, L) => {
      const e = madaraEyes(c, 3);
      if (!e.mangekyo) mangekyoOpen(c, L, { k: "grief", power: "avatar" });
      madaraLearn(c, ["Susanoo", "Fire Style: Great Fire Destruction"]);
    } }] },
  { id: "izuna", y: 880, part: 1, n: "Izuna", head: "YOUR LAST BROTHER", art: "eye2",
    story: "Tobirama Senju has wounded Izuna so badly that he will not live until the morning. The Mangekyo is making you blind, and Izuna knows it. He wants you to take his eyes, so that you can protect the clan.",
    choices: [
      { id: "take", t: "Take his eyes", sub: "The Eternal Mangekyo. You will never go blind.", fx: (c, L) => {
        const e = madaraEyes(c, 3);
        if (c.sibling) { c.sibling.alive = false; c.sibling.diedAt = c.age; }
        if (NAMED.izuna && !(c.dead || []).includes("izuna")) killNamed(c, "izuna", L, "died of wounds from Tobirama Senju, and gave his brother his eyes");
        c.lostSomeone = (c.lostSomeone || 0) + 1;
        if (!e.mangekyo) mangekyoOpen(c, L, { k: "loss", who: "Izuna", g: "m", power: "avatar" });
        e.eternal = true; e.blind = 0;
        madaraLearn(c, ["Perfect Susanoo", "Susanoo: Yasaka Beads", "Fire Style: Majestic Destroyer Flame"]);
        addTitle(c, "Eternal Mangekyo");
        eyeShow(c, { stage: "emk", lv: 3, mk: e.power || "avatar", k: "eternal", head: "TWO PAIRS, ONE SIGHT", title: "Eternal Mangekyo Sharingan", story: "You have Izuna's eyes now. You will never go blind, and you can see more than anybody else who is alive.", gains: [], unlock: ["Perfect Susanoo", "Susanoo: Yasaka Beads", "Fire Style: Majestic Destroyer Flame"], btn: "PROTECT THE CLAN", btn2: null, dh: 0 });
      } },
      { id: "keep", t: "Keep your own", sub: "You will go blind, slowly.", fx: (c, L) => {
        const e = madaraEyes(c, 3);
        if (c.sibling) { c.sibling.alive = false; c.sibling.diedAt = c.age; }
        if (NAMED.izuna && !(c.dead || []).includes("izuna")) killNamed(c, "izuna", L, "died of wounds from Tobirama Senju");
        c.lostSomeone = (c.lostSomeone || 0) + 1;
        if (!e.mangekyo) mangekyoOpen(c, L, { k: "loss", who: "Izuna", g: "m", power: "avatar" });
        e.blind = cl((e.blind || 0) + 30); e.heart = cl((e.heart || 0) + 20, -100, 100);
        madaraLearn(c, ["Fire Style: Majestic Destroyer Flame"]);
        P(L, "You buried Izuna with his eyes. You see worse now than before, and one day you will be blind.", "b");
      } },
    ] },
  { id: "truce", y: 889, part: 1, n: "The Truce", head: "HASHIRAMA OFFERS PEACE", art: "hands",
    story: "Hashirama has beaten you, and offers you peace. You do not believe him, and tell him that he has to kill himself or his brother first. He agrees, says goodbye to his people, and lifts his knife.",
    choices: [
      { id: "stop", t: "Stop him", sub: "Now you know that he means it.", fx: (c, L) => { c.madara.bond += 20; P(L, "You held his hand at the last moment. You believe him now, and the Uchiha and the Senju have made peace. The war of the clans is over.", "e"); } },
      { id: "wait", t: "Wait a moment longer", sub: "You want to be certain that he means it.", fx: (c, L) => { c.madara.bond += 5; P(L, "He meant it. You stopped him so late that he was hurt, and he has noticed that you hesitated. The Uchiha and the Senju have made peace.", "n"); } },
    ] },
  { id: "founding", y: 890, part: 1, n: "Konohagakure", head: "THE VILLAGE", art: "leaf",
    story: "You and Hashirama have built a village together where children do not have to go to war. He asks what it should be called. You are standing on the cliff, and look at the forest through a hole in a leaf.",
    choices: [{ id: "name", t: "Call it Konohagakure", fx: (c, L) => { c.village = "konoha"; c.rank = Math.max(c.rank, 5); c.standing = cl(c.standing + 30); addTitle(c, "Co-Founder of Konohagakure"); P(L, "The village is called Konohagakure, because you wanted it. Hardly anybody will know that later.", "e"); chron(c, { txt: "Madara Uchiha named the new village Konohagakure.", cat: "legend", big: true, line: c.name }); } }] },
  { id: "hokage", y: 892, part: 1, n: "The Hat", head: "THE FIRST HOKAGE", art: "hat",
    story: "The people have voted, and Hashirama is the First Hokage. He had wanted it to be you. The Uchiha want to know what you will do about it, and Tobirama does not trust you.",
    choices: [
      { id: "swallow", t: "Congratulate him", sub: "For him, and for the village.", fx: (c, L) => { c.madara.bond += 10; c.standing = cl(c.standing + 10); P(L, "You congratulated him in front of everybody, although it was very hard for you.", "n"); } },
      { id: "speak", t: "Say what you think of Tobirama", sub: "In front of the whole council.", fx: (c, L) => { c.madara.bond -= 5; if (c.eye) c.eye.heart = cl((c.eye.heart || 0) + 10, -100, 100); c.standing = cl(c.standing - 10); P(L, "You said in front of the council that Tobirama killed your brother and will drive the Uchiha out one day. Nobody agreed with you, and Tobirama trusts you even less now.", "b"); } },
    ] },
  { id: "tablet", y: 900, part: 1, n: "The Tablet", head: "UNDER THE NAKA SHRINE", art: "tablet",
    story: "There is a stone tablet under the shrine of the Uchiha, and the more powerful your eyes are, the more of it you can read. It says that there can be peace if the whole world sleeps and dreams the same dream. The technique is called the Infinite Tsukuyomi.",
    choices: [{ id: "read", t: "Read all of it", fx: (c, L) => { c.madara.plan = true; c.stats.int = cl(c.stats.int + 6); c.stats.gen = cl(c.stats.gen + 4); addTitle(c, "Reader of the Stone Tablet"); P(L, "You have read the tablet to the end, and you believe it. You have a plan now: to put the whole world to sleep, so that nobody has to fight anymore.", "e"); } }] },
  { id: "leave", y: 902, part: 1, n: "Walking Out", head: "MADARA LEAVES THE VILLAGE", art: "road",
    story: "You have asked the Uchiha to leave the village with you, and nobody wants to. They have houses here, and peace. You will have to go alone. On the way you can take control of the Nine-Tails with your eyes.",
    choices: [{ id: "go", t: "Leave the village", fx: (c, L) => { c.war = null; c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0; c.infamy = cl((c.infamy || 0) + 40); addTitle(c, "Left Konohagakure"); madaraLearn(c, ["Summoning: Nine-Tails"]); c.madara.kurama = true; P(L, "You have left Konohagakure, and you control the Nine-Tails now.", "e"); newsItem(c, "Madara Uchiha has left Konohagakure. The Uchiha did not go with him.", "THE VILLAGES", true); } }] },
  { id: "valley", y: 910, part: 1, fight: { foe: "hashirama", title: "First Hokage, at the Valley of the End", opener: "You come back with the Nine-Tails to destroy the village. Hashirama is waiting for you at the river where you first met." },
    n: "The Valley of the End", head: "THE VALLEY OF THE END", art: "valley",
    story: "You come back with the Nine-Tails to destroy the village. Hashirama is waiting for you at the river where you first met. He does not want to fight you, but he will protect the village from everybody, even from his best friend.",
    choices: [{ id: "fight", t: "FIGHT HIM", fight: true }, { id: "later", t: "Not yet", later: true }],
    after: (c, L, win) => {
      if (win) P(L, "You beat Hashirama and let him live. You went away, and let everybody believe that you had died.", "e");
      else P(L, "Hashirama killed you with a sword, from behind, because you had been fighting a clone. You had prepared the Izanagi, and it brought you back to life. Everybody believes that you are dead.", "b");
      madaraCave(c, L, win);
    } },
  { id: "statue", y: 911, part: 1, n: "The Statue", head: "A CAVE IN THE MOUNTAINS", art: "statue",
    story: "You live in a cave under the mountains, and have called the Gedo statue there, the body of the Ten-Tails. You have grown servants from it. One of them is black and can talk. It says that it is made from your own will, and does everything that you want.",
    choices: [
      { id: "trust", t: "Let it work for you", fx: (c, L) => { P(L, "Black Zetsu does the things now that you are too old for. It has never refused anything.", "n"); } },
      { id: "wary", t: "Do not trust it", sub: "It is too helpful.", fx: (c, L) => { c.madara.wary = true; c.stats.int = cl(c.stats.int + 4); P(L, "You have watched Black Zetsu for years, and it has never done anything wrong. That has made you even more suspicious.", "n"); } },
    ] },
  { id: "rings", y: 960, part: 1, n: "The Rinnegan", head: "DECADES LATER", art: "eye3",
    story: "You had put some of Hashirama's cells into your own wounds, and nothing had happened for decades. This morning your eyes are different: you have the Rinnegan, as the Sage of the Six Paths did. You are a very old man now.",
    choices: [{ id: "rings", t: "Try the new eyes", fx: (c, L) => { const e = madaraEyes(c, 3); if (!e.mangekyo) mangekyoOpen(c, L, { k: "grief", power: "avatar" }); if (!e.rinnegan) rinneganOpen(c, L, "late"); madaraLearn(c, ["Limbo: Border Jail", "Heavenly Meteorite", "Preta Path Absorption"]); } }] },
  { id: "obito", y: 971, part: 1, n: "Obito", head: "A BOY UNDER A ROCK", art: "rock",
    story: "Zetsu has brought you a boy called Obito Uchiha. A rock had crushed half of his body, and you have replaced it with Hashirama's cells. When the girl he loves is killed by his best friend, he comes back to you, and does not want to live in this world anymore.",
    choices: [{ id: "wake", t: "Tell him about your plan", fx: (c, L) => { c.madara.obito = true; P(L, "You told him that this world can never be put right, and that everybody could be happy in a dream. He believed you, and will help you.", "e"); } }] },
  { id: "end1", y: 972, part: 1, n: "The End of the First Life", head: "THE STATUE LETS YOU GO", art: "statue",
    story: "You are so old that only the statue keeps you alive. You give Obito your name and your plan, and your Rinnegan is hidden in the head of a child in Amegakure. Nothing is left for you to do here.",
    choices: [{ id: "go", t: "Let go of the statue", fx: (c, L) => { c.madara.done.end1 = c.year; madaraDie(c, L, "let go of the Gedo statue that had kept him alive, after he had given his name and his plan to Obito Uchiha"); } }] },
  /* ---- the second life ---- */
  { id: "edo", y: 1000, part: 2, n: "Edo Tensei", head: "THE DEAD WALK", art: "edo",
    story: "It is the Fourth Great Ninja War, and Kabuto Yakushi has brought you back from the dead with Edo Tensei. He believes that he can control you. You know how to break the technique.",
    choices: [{ id: "field", t: "Free yourself, and fight", fx: (c, L) => { P(L, "You are back. Your body repairs itself, your chakra never runs out, and nobody can control you. The Allied Shinobi Forces do not know it yet.", "e"); } }] },
  { id: "kage", y: 1000, part: 2, fight: { foe: "kage", name: "The Five Kage", title: "Tsunade, Gaara, A, Onoki and Mei, together", opener: "All five Kage of this time have come to stop you. You ask which one of them is the Hokage, and whether she is as good as Hashirama was." },
    n: "The Five Kage", head: "AGAINST ALL FIVE", art: "kage",
    story: "The five Kage attack you together: Tsunade, Gaara, the Raikage, Onoki and the Mizukage. The Allied Shinobi Forces are behind them. You can let a meteor fall on them.",
    choices: [{ id: "fight", t: "FIGHT ALL FIVE", fight: true }, { id: "later", t: "Not yet", later: true }],
    after: (c, L, win) => { madaraLearn(c, ["Wood Style: Flower Tree World Descent", "Heavenly Meteorite"]); P(L, win ? "You beat all five Kage, and left them badly wounded." : "The five Kage held you up for a whole night. They needed all five of them for it.", win ? "e" : "n"); } },
  { id: "hashi2", y: 1000, part: 2, fight: { foe: "hashirama", title: "Reanimated, the First Hokage", opener: "Orochimaru has brought back the dead Hokage as well. Hashirama is standing in front of you again, and is pleased to see you." },
    n: "Hashirama, Again", head: "THE ONLY ONE WHO EVER BEAT YOU", art: "hands",
    story: "Orochimaru has brought back the dead Hokage as well, and Hashirama is on the battlefield. You have waited for this fight for ninety years.",
    choices: [{ id: "fight", t: "‘HASHIRAMA!’", fight: true }, { id: "later", t: "Not yet", later: true }],
    after: (c, L, win) => { c.madara.bond += 5; P(L, win ? "You beat Hashirama this time. Both of you knew that it was not the same as when you were alive." : "Hashirama held you back, as he always could. You were happier than you had been for ninety years.", win ? "e" : "n"); } },
  { id: "revive", y: 1000, part: 2, n: "Rinne Rebirth", head: "ALIVE", art: "statue",
    story: "Black Zetsu has taken over Obito's body, and uses it to bring you back to life. You are really alive again, and as strong as you were at your best. The nine tailed beasts attack you at once.",
    choices: [{ id: "breathe", t: "BREATHE", fx: (c, L) => { c.edo = false; c.madara.phase = "revived"; c.health = 100; c.rankName = "Madara Uchiha"; P(L, "You are alive again, and stronger than you have ever been.", "e"); } }] },
  { id: "tentails", y: 1000, part: 2, n: "The Ten-Tails' Jinchuriki", head: "THE TEN-TAILS", art: "tentails",
    story: "You have caught all nine tailed beasts, and they have become the Ten-Tails. You can seal it into yourself. No human except for the Sage of the Six Paths has ever been that strong.",
    choices: [{ id: "seal", t: "Seal it into yourself", fx: (c, L) => { madaraEyes(c, 3); c.madara.phase = "jin"; rinneOpen(c, L, true); madaraLearn(c, ["Limbo: Border Jail", "Truth-Seeking Orbs", "Six Paths Sage Mode", "Infinite Tsukuyomi"]); } }] },
  { id: "guy", y: 1000, part: 2, fight: { foe: "guy", title: "Eighth Gate: Night Guy", opener: "Might Guy opens the Gate of Death in front of you. It will kill him, and for the first time you believe that you could lose." },
    n: "Night Guy", head: "THE EIGHTH GATE", art: "gate",
    story: "Might Guy can use neither ninjutsu nor genjutsu. He opens all eight Gates in front of you, and will die because of it. For a few minutes he is stronger than any of the Kage.",
    choices: [{ id: "fight", t: "FACE HIM", fight: true }, { id: "later", t: "Not yet", later: true }],
    after: (c, L, win) => { c.health = cl(c.health - 20, 10, 100); P(L, win ? "You survived everything that Might Guy had, and told him that nobody has ever fought better against you." : "Night Guy destroyed half of your body, and you only survived because of the Ten-Tails.", win ? "e" : "b"); } },
  { id: "tsukuyomi", y: 1000, part: 2, n: "Infinite Tsukuyomi", head: "THE MOON'S EYE PLAN", art: "moon",
    story: "It is the night of the full moon, and nobody can stop you anymore. You can open the eye on your forehead and put the whole world to sleep.",
    choices: [{ id: "cast", t: "Cast the Infinite Tsukuyomi", fx: (c, L) => { c.tsuku = { y: c.year }; c.madara.cast = c.year; addTitle(c, "Cast the Infinite Tsukuyomi"); newsItem(c, "The Infinite Tsukuyomi has been cast. Everybody in the world has fallen asleep.", "THE VILLAGES", true); chron(c, { txt: "Madara Uchiha cast the Infinite Tsukuyomi, and the whole world went to sleep.", cat: "legend", big: true, line: c.name }); } }] },
  { id: "zetsu", y: 1000, part: 2, n: "The Hand at Your Back", head: "BLACK ZETSU", art: "zetsu",
    story: "The whole world is asleep, and you have won. Then Black Zetsu attacks you from behind. It was never made from your will: it is the will of Kaguya Otsutsuki, has lied to you all this time, and has used you to bring her back.",
    choices: [
      { id: "canon", t: "Let it happen", sub: "This is how it went.", fx: (c, L) => { c.madara.ending = "canon"; } },
      { id: "dream", t: "“I've been waiting for this.”", sub: "You never trusted it.", need: (c) => !!c.madara.wary, fx: (c, L) => { c.madara.ending = "dream"; } },
    ] },
  { id: "end", y: 1000, part: 2, n: "The End", head: "THE END OF MADARA UCHIHA", art: "end",
    story: (c) => c.madara.ending === "dream"
      ? "You were ready for it, and destroyed Black Zetsu. Everybody in the world is asleep under a red moon, and dreams of the life that they wanted. You are the only one who is awake, and there is nobody left you could tell that you have won."
      : "Kaguya came back through your body, and was sealed away in the end. You are dying on the battlefield, and Hashirama is sitting next to you. " + (c.madara.bond >= 40 ? "You talk about the river, and about what each of you did wrong. " : "You are friends again."),
    choices: [{ id: "close", t: "Close your eyes", fx: (c, L) => { c.madara.phase = "over"; madaraDie(c, L, c.madara.ending === "dream" ? "stayed awake alone after the Infinite Tsukuyomi, in a world where everybody else was asleep" : "died on the battlefield of the Fourth Great Ninja War, next to Hashirama Senju, after they had made peace with each other"); } }] },
];

export const madaraBeat = (id) => MADARA_BEATS.find((b) => b.id === id);

export const madaraNext = (c) => (c.madara ? MADARA_BEATS.find((b) => !c.madara.done[b.id]) || null : null);

/* open the next chapter when its year has come, one at a time and never over another screen */
export function madaraTick(c, L) {
  const M = c.madara;
  if (!M || c.canonId !== "madara" || M.phase === "dead" || M.phase === "over") return;
  /* an older save of Madara that was handed a random nature still gets his fire */
  if (!(c.natures || []).includes("Fire") || !c.jutsu.includes("Fire Style: Fireball Jutsu")) madaraFire(c, L, [], "");
  /* ash and paper: a reanimated body is whole again by the next morning */
  if (M.phase === "edo" && c.health < 100) c.health = 100;
  if (c.scene || c.eyeAwake || c.tsuku) return;
  const b = madaraNext(c);
  if (!b || c.year < b.y) return;
  if (b.part === 2 && M.phase !== "edo" && M.phase !== "revived" && M.phase !== "jin") return;
  c.scene = { beat: b.id, y: c.year };
}

export function madaraCave(c, L, win) {
  const M = c.madara;
  M.done.valley = c.year; M.phase = "cave"; M.valleyWon = !!win;
  c.war = null;
  if (win && NAMED.hashirama) M.spared = true;
  c.senjuCells = c.senjuCells || c.age;
  ["Earth", "Water"].forEach((n) => { if (!c.natures.includes(n)) c.natures.push(n); });
  if (!c.natures.includes("Wood Release")) c.natures.push("Wood Release");
  madaraLearn(c, ["Izanagi", "Wood Style: Deep Forest Emergence", "Wood Style: Wood Dragon", "Wood Clone Jutsu", "Summoning: Gedo Statue"]);
  c.rankName = "Dead, officially"; c.rogue = true;
  addTitle(c, "The Valley of the End");
  newsItem(c, "Madara Uchiha is dead at the Valley of the End, killed by the First Hokage. His body has not been recovered.", "OBITUARIES", true);
  chron(c, { txt: "Madara Uchiha fought Hashirama Senju at the Valley of the End, and the world believed he died there.", cat: "legend", big: true, line: c.name });
}

/* the world goes on without you. used for the long sleep in the cave and for the years you are dead. */
export function madaraSkipTo(c, L, to) {
  const was = !!c.watching;
  c.watching = true; c.dilemma = null;
  const junk = [];
  let n = 0;
  while ((c.birthYear || 0) + c.age < to && n < 200) {
    n += 1;
    c.age += 1; c.year = (c.birthYear || 0) + c.age;
    const nowEra = eraAtYear(c.year);
    if (nowEra !== c.era) {
      const to2 = ERAS.find((e) => e.id === nowEra);
      c.era = nowEra;
    }
    [advanceLines, (cc) => historicOf(cc, cc.year).forEach((h) => newsItem(cc, h.t, h.c, h.big)), worldTick, greatWarTick, renew].forEach((fn) => safeTick(fn, c, junk));
    c.dilemma = null;
  }
  c.watching = was;
  c.war = null; c.actions = 5;
  return n;
}

/* Madara does not get to stay dead the first time */
export function madaraDie(c, L, cause) {
  const M = c.madara;
  if (M && (M.phase === "life" || M.phase === "cave")) {
    M.died = { y: c.year, age: c.age, cause };
    M.phase = "dead";
    c.health = 0;
    P(L, c.name + " " + cause + " at " + c.age + ".", "b");
    chron(c, { txt: "Madara Uchiha died in " + c.year + " AH, but his plan was not over.", cat: "deaths", big: true, line: c.name });
    c.scene = { beat: "death", y: c.year };
    return true;
  }
  c.alive = false; c.cause = cause;
  P(L, c.name + " " + cause + " at " + c.age + ".", "b");
  return false;
}

/* the coffin opens: Kabuto, the Fourth War, and a body made of ash and paper */
export function madaraResurrect(c, L) {
  const M = c.madara;
  const from = c.year;
  const n = madaraSkipTo(c, L, 1000);
  /* every chapter of the first life that never came is closed, unlived */
  MADARA_BEATS.filter((b) => b.part === 1).forEach((b) => { if (!M.done[b.id]) M.done[b.id] = -1; });
  M.phase = "edo"; c.edo = true;
  c.health = 100; c.rogue = true; c.rankName = "Reanimated"; c.alive = true;
  const e = madaraEyes(c, 3);
  e.mangekyo = true; e.eternal = true; e.blind = 0;
  if (!e.power) { e.power = "avatar"; e.powerName = "Susanoo"; }
  if (!e.rinnegan) { e.rinnegan = true; e.paths = e.paths && e.paths.length ? e.paths : ["deva"]; natureAll(c, L); }
  madaraLearn(c, ["Susanoo", "Perfect Susanoo", "Susanoo: Yasaka Beads", "Almighty Push", "Universal Pull", "Chibaku Tensei", "Limbo: Border Jail", "Heavenly Meteorite", "Wood Style: Deep Forest Emergence", "Wood Style: Wood Dragon", "Fire Style: Majestic Destroyer Flame", "Gunbai Sweep", "Uchiha Return"]);
  P(L, "The world went on for " + n + " years after your death, from " + from + " to " + c.year + " AH.", "n");
  newsItem(c, "Madara Uchiha is fighting in the Fourth Great Ninja War, although he has been dead for " + n + " years. Somebody has brought him back.", "WAR", true);
  chron(c, { txt: "Kabuto Yakushi brought Madara Uchiha back from the dead with Edo Tensei in the Fourth Great Ninja War.", cat: "war", big: true, line: c.name });
  c.scene = null;
  madaraTick(c, L);
}
