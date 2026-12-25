/* The life of Madara Uchiha */
import "../powers/eyes.js"; /* load order: keep this line first */
import { MOVES } from "../data/jutsu.js";
import { ERAS, NAMED, killNamed, newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { safeTick } from "../world/organisations.js";
import { HISTORIC, addTitle, advanceLines, eraAtYear } from "../world/kagelines.js";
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
    story: "A boy your age is skipping stones across the river and making a mess of it. He says his name is Hashirama. He does not say his clan, and you do not ask, which is how you both know. He wants a world where children do not have to be sent to the front. So do you.",
    choices: [
      { id: "name", t: "TELL HIM YOUR NAME", sub: "Madara. Just Madara.", fx: (c, L) => { c.madara.bond += 15; c.stats.con = cl(c.stats.con + 3); P(L, "You told him your first name and nothing else. He told you his. You met at the river every day that summer.", "g"); } },
      { id: "stone", t: "Show him how to throw it", sub: "Five skips, all the way to the far bank.", fx: (c, L) => { c.madara.bond += 8; c.stats.spd = cl(c.stats.spd + 3); P(L, "Five skips to the far bank. He made it in four by the end of summer and would not stop talking about it.", "g"); } },
    ] },
  { id: "brother1", y: 866, part: 1, n: "The First Brother", head: "THE CLAN WARS", art: "graves",
    story: "There were five of you. The clan brings the youngest home on a door they took off somebody's house. He was six. The Senju were paid by the same lord who paid the Uchiha the year before.",
    choices: [{ id: "bury", t: "BURY HIM", fx: (c, L) => { madaraBrother(c, L, "your youngest brother"); madaraFire(c, L, ["Fire Style: Phoenix Flower"], "Your father teaches you Phoenix Flower the week after the funeral. It is what Uchiha fathers do instead of talking."); } }] },
  { id: "stone", y: 867, part: 1, n: "The Stone", head: "THE FATHERS FIND OUT", art: "stone",
    story: "Your father knows about the river. So does his. Tajima tells you to go tomorrow and find out which clan the boy belongs to, and kill him if he is Senju. You already know the answer. You scratch a word into a stone.",
    choices: [
      { id: "warn", t: "THROW THE WARNING", sub: "'Run.' Across the water, into his hand.", fx: (c, L) => { c.madara.bond += 15; P(L, "Hashirama caught the stone and read it, and the fathers came out of the trees on both banks. Nobody died at the river that day. Nobody went back to it either.", "n"); } },
      { id: "father", t: "Stand with your father", sub: "Say nothing and let it happen.", fx: (c, L) => { c.madara.bond -= 15; if (c.eye) c.eye.heart = cl((c.eye.heart || 0) + 10, -100, 100); P(L, "You stood behind your father and said nothing. Hashirama looked at you across the water the whole time.", "b"); } },
    ] },
  { id: "brothers", y: 869, part: 1, n: "Two More", head: "FIVE BECOME TWO", art: "graves",
    story: "Two more of your brothers come home on doors before the winter is out. There were five of you. There are two now, you and Izuna, and you have stopped letting him out of your sight.",
    choices: [{ id: "izuna", t: "PROTECT IZUNA", fx: (c, L) => { madaraBrother(c, L, "your brother"); madaraBrother(c, L, "another brother"); c.stats.tai = cl(c.stats.tai + 4); madaraFire(c, L, ["Fire Style: Dragon Flame Bomb"], "You and Izuna learn the Dragon Flame Bomb off the same scroll, racing each other for it."); } }] },
  { id: "head", y: 876, part: 1, n: "Head of the Uchiha", head: "THE UCHIHA HAVE A HEAD", art: "crest",
    story: "Tajima Uchiha does not come back from the field. The elders do not put it to a vote. At eighteen you are head of the Uchiha, and the first thing anybody hands you is the list of the dead. The second is your father's war fan.",
    choices: [{ id: "fan", t: "TAKE THE GUNBAI", fx: (c, L) => {
      if (NAMED.tajima && !(c.dead || []).includes("tajima")) killNamed(c, "tajima", L, "was killed in the field, and his son Madara took the clan");
      c.clanRole = "Clan Head"; c.rank = Math.max(c.rank, 5); c.rankName = "Head of the Uchiha";
      if (c.clanHeads) c.clanHeads.Uchiha = c.name;
      addTitle(c, "Head of the Uchiha");
      const got = madaraLearn(c, ["Fire Style: Great Fire Annihilation", "Gunbai Sweep", "Uchiha Return", "Uchiha Flame Formation"]);
      c.stats.tai = cl(c.stats.tai + 6); c.stats.int = cl(c.stats.int + 4);
      P(L, "You are head of the Uchiha. " + (got.length ? "You learned " + joinList(got) + "." : ""), "e");
    } }] },
  { id: "mangekyo", y: 878, part: 1, n: "The Pattern", head: "BOTH OF YOU, THE SAME NIGHT", art: "eye",
    story: "All of it at once: the brothers, the doors, the list. One night you and Izuna both look up and the pattern in your eyes is not tomoe any more. Yours wants to stand up. Bones of chakra, then muscle, then armour, then a blade.",
    choices: [{ id: "open", t: "LET IT STAND UP", fx: (c, L) => {
      const e = madaraEyes(c, 3);
      if (!e.mangekyo) mangekyoOpen(c, L, { k: "grief", power: "avatar" });
      madaraLearn(c, ["Susanoo", "Fire Style: Great Fire Destruction"]);
    } }] },
  { id: "izuna", y: 880, part: 1, n: "Izuna", head: "YOUR LAST BROTHER", art: "eye2",
    story: "Tobirama Senju's blade finds Izuna in the middle of a fight you were winning. He lasts the night. Near the end he asks you to take his eyes. ‘You are going blind, brother. Use mine. Protect the clan.’",
    choices: [
      { id: "take", t: "TAKE HIS EYES", sub: "The Eternal Mangekyo. It will never go dark.", fx: (c, L) => {
        const e = madaraEyes(c, 3);
        if (c.sibling) { c.sibling.alive = false; c.sibling.diedAt = c.age; }
        if (NAMED.izuna && !(c.dead || []).includes("izuna")) killNamed(c, "izuna", L, "died of wounds from Tobirama Senju, and gave his brother his eyes");
        c.lostSomeone = (c.lostSomeone || 0) + 1;
        if (!e.mangekyo) mangekyoOpen(c, L, { k: "loss", who: "Izuna", g: "m", power: "avatar" });
        e.eternal = true; e.blind = 0;
        madaraLearn(c, ["Perfect Susanoo", "Susanoo: Yasaka Beads", "Fire Style: Majestic Destroyer Flame"]);
        addTitle(c, "Eternal Mangekyo");
        eyeShow(c, { stage: "emk", lv: 3, mk: e.power || "avatar", k: "eternal", head: "TWO PAIRS, ONE SIGHT", title: "Eternal Mangekyo Sharingan", story: "Izuna's eyes in yours. The patterns lock together and the dark that was closing in from the edges pulls back for good. Nobody alive will ever see as much as you do now.", gains: [], unlock: ["Perfect Susanoo", "Susanoo: Yasaka Beads", "Fire Style: Majestic Destroyer Flame"], btn: "PROTECT THE CLAN", btn2: null, dh: 0 });
      } },
      { id: "keep", t: "Keep your own", sub: "Let him go with his eyes, and go blind slowly.", fx: (c, L) => {
        const e = madaraEyes(c, 3);
        if (c.sibling) { c.sibling.alive = false; c.sibling.diedAt = c.age; }
        if (NAMED.izuna && !(c.dead || []).includes("izuna")) killNamed(c, "izuna", L, "died of wounds from Tobirama Senju");
        c.lostSomeone = (c.lostSomeone || 0) + 1;
        if (!e.mangekyo) mangekyoOpen(c, L, { k: "loss", who: "Izuna", g: "m", power: "avatar" });
        e.blind = cl((e.blind || 0) + 30); e.heart = cl((e.heart || 0) + 20, -100, 100);
        madaraLearn(c, ["Fire Style: Majestic Destroyer Flame"]);
        P(L, "You buried him with his eyes. The dark at the edges came on faster after that, and you let it.", "b");
      } },
    ] },
  { id: "truce", y: 889, part: 1, n: "The Truce", head: "HASHIRAMA OFFERS", art: "hands",
    story: "Hashirama Senju walks out in front of the whole Uchiha line and offers you a choice: kill him, here, and the Senju stand down for good, or take his hand. He means it. He starts to do it himself.",
    choices: [
      { id: "stop", t: "STOP HIM", sub: "Catch his wrist.", fx: (c, L) => { c.madara.bond += 20; P(L, "You caught his wrist with the blade already against his own stomach. 'Enough. I have seen your guts.' The Warring States ended on that sentence.", "e"); } },
      { id: "wait", t: "Let him try", sub: "See whether he means it.", fx: (c, L) => { c.madara.bond += 5; P(L, "He did mean it. You stopped him anyway, a second later than you should have, and he noticed.", "n"); } },
    ] },
  { id: "founding", y: 890, part: 1, n: "Konohagakure", head: "THE VILLAGE", art: "leaf",
    story: "A village with no clan's name on it, where children are not sent to the front. Hashirama asks what to call it. You look at the forest around it and say: hidden in the leaves. Konohagakure.",
    choices: [{ id: "name", t: "NAME IT", fx: (c, L) => { c.village = "konoha"; c.rank = Math.max(c.rank, 5); c.standing = cl(c.standing + 30); addTitle(c, "Co-Founder of Konohagakure"); P(L, "You named Konohagakure. The histories will mostly forget that you did.", "e"); chron(c, { txt: "Madara Uchiha named the new village Konohagakure.", cat: "legend", big: true, line: c.name }); } }] },
  { id: "hokage", y: 892, part: 1, n: "The Hat", head: "THE FIRST HOKAGE", art: "hat",
    story: "The daimyo's men, Tobirama, and a vote you were never going to win. Hashirama is Hokage. The Uchiha watch you to see what you will do about it, and Tobirama watches the Uchiha.",
    choices: [
      { id: "swallow", t: "SWALLOW IT", sub: "For him, and for the village.", fx: (c, L) => { c.madara.bond += 10; c.standing = cl(c.standing + 10); P(L, "You congratulated him in public. It cost you more than any fight ever has.", "n"); } },
      { id: "speak", t: "Say what you think of Tobirama", sub: "Out loud, in the council.", fx: (c, L) => { c.madara.bond -= 5; if (c.eye) c.eye.heart = cl((c.eye.heart || 0) + 10, -100, 100); c.standing = cl(c.standing - 10); P(L, "You said it aloud in front of everybody, and Tobirama wrote it down.", "b"); } },
    ] },
  { id: "tablet", y: 900, part: 1, n: "The Tablet", head: "UNDER THE NAKA SHRINE", art: "tablet",
    story: "The Uchiha stone tablet has more on it than the elders ever read. With the Mangekyo you can read further: the Sage of Six Paths, the moon, the tree, and a dream big enough to hold everybody in the world at once. There is a name for it. Infinite Tsukuyomi.",
    choices: [{ id: "read", t: "READ ALL OF IT", fx: (c, L) => { c.madara.plan = true; c.stats.int = cl(c.stats.int + 6); c.stats.gen = cl(c.stats.gen + 4); addTitle(c, "Reader of the Stone Tablet"); P(L, "You read the tablet to the end. The Moon's Eye Plan started that night, in your head, and never stopped.", "e"); } }] },
  { id: "leave", y: 902, part: 1, n: "Walking Out", head: "MADARA LEAVES THE VILLAGE", art: "road",
    story: "The Uchiha will not follow you; they have houses now. You go alone. On the road you find the Nine-Tails and look it in the eye until it stops saying no.",
    choices: [{ id: "go", t: "WALK OUT", fx: (c, L) => { c.war = null; c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0; c.infamy = cl((c.infamy || 0) + 40); addTitle(c, "Left Konohagakure"); madaraLearn(c, ["Summoning: Nine-Tails"]); c.madara.kurama = true; P(L, "You walked out of the village you named. The Nine-Tails walks behind you now, because your eyes tell it to.", "e"); newsItem(c, "Madara Uchiha has left Konohagakure. The Uchiha did not go with him.", "THE VILLAGES", true); } }] },
  { id: "valley", y: 910, part: 1, fight: { foe: "hashirama", title: "First Hokage, at the Valley of the End", opener: "You come back with the Nine-Tails at your shoulder. Hashirama is waiting at the river where it started, and the two of you cut a valley into the earth." },
    n: "The Valley of the End", head: "THE VALLEY OF THE END", art: "valley",
    story: "You come back with the Nine-Tails at your shoulder. Hashirama is waiting at the river where it all started, wider now, and he has not stopped being your friend. The maps will call what you do to that river the Valley of the End.",
    choices: [{ id: "fight", t: "FIGHT HIM", fight: true }, { id: "later", t: "Not yet", later: true }],
    after: (c, L, win) => {
      if (win) P(L, "You beat him. He lay in the river and laughed at the sky, and you did not finish it. You walked away and let the world think the other thing.", "e");
      else P(L, "His blade went in from behind, through a clone you should have seen. You were dead in the river for a few seconds. Izanagi decided you were not.", "b");
      madaraCave(c, L, win);
    } },
  { id: "statue", y: 911, part: 1, n: "The Statue", head: "SIXTY YEARS IN A CAVE", art: "statue",
    story: "In a cave under the mountains you summon the husk of the Ten-Tails, the Gedo statue, and grow bodies out of it to be your hands. One of them is black, and it talks. It says it is your will, made flesh. It is very helpful.",
    choices: [
      { id: "trust", t: "LET IT SERVE", fx: (c, L) => { P(L, "Black Zetsu took over the things you were too old to do yourself. It never once said no.", "n"); } },
      { id: "wary", t: "Watch it closely", sub: "Nothing is that helpful.", fx: (c, L) => { c.madara.wary = true; c.stats.int = cl(c.stats.int + 4); P(L, "You never turned your back on it. It never gave you a reason to, which you noticed too.", "n"); } },
    ] },
  { id: "rings", y: 960, part: 1, n: "The Rings", head: "DECADES LATER", art: "eye3",
    story: "Fifty years after the Valley, an old man in a cave wakes up and the red is gone from his eyes. Hashirama's cells did what you put them there to do. Rings, like a stone dropped into still water.",
    choices: [{ id: "rings", t: "OPEN THEM", fx: (c, L) => { const e = madaraEyes(c, 3); if (!e.mangekyo) mangekyoOpen(c, L, { k: "grief", power: "avatar" }); if (!e.rinnegan) rinneganOpen(c, L, "late"); madaraLearn(c, ["Limbo: Border Jail", "Heavenly Meteorite", "Preta Path Absorption"]); } }] },
  { id: "obito", y: 971, part: 1, n: "Obito", head: "A BOY UNDER A ROCK", art: "rock",
    story: "Zetsu brings you a boy from Kannabi Bridge with half of him crushed under a boulder: Obito Uchiha. You put Hashirama's cells where the crushed half was. When the girl he loves dies on his best friend's hand, he comes back to the cave a different person.",
    choices: [{ id: "wake", t: "WAKE HIM UP TO REALITY", fx: (c, L) => { c.madara.obito = true; P(L, "'Wake up to reality. Nothing ever goes as planned in this world.' He listened. They always do, at that age.", "e"); } }] },
  { id: "end1", y: 972, part: 1, n: "The End of the First Life", head: "THE STATUE LETS YOU GO", art: "statue",
    story: "You are an old man and the statue is all that has kept you breathing. You give Obito your name, your plan, and the Rinnegan to hide in somebody else's head until it is needed. Then you pull yourself free.",
    choices: [{ id: "go", t: "LET GO", fx: (c, L) => { c.madara.done.end1 = c.year; madaraDie(c, L, "pulled himself free of the Gedo statue in a cave under the mountains, having handed his name and his plan to Obito Uchiha"); } }] },
  /* ---- the second life ---- */
  { id: "edo", y: 1000, part: 2, n: "Edo Tensei", head: "THE DEAD WALK", art: "edo",
    story: "Kabuto Yakushi's coffin opens on a battlefield in the Fourth Great Ninja War. Ash, paper, and a body that will not stay broken. Kabuto's hold on you lasts about as long as it takes you to notice it is there.",
    choices: [{ id: "field", t: "TAKE THE FIELD", fx: (c, L) => { P(L, "You are back, dead, and you cannot run out of chakra. The Allied Shinobi Forces have not been told yet.", "e"); } }] },
  { id: "kage", y: 1000, part: 2, fight: { foe: "kage", name: "The Five Kage", title: "Tsunade, Gaara, A, Onoki and Mei, together", opener: "Five hats in front of you, and all five of them have read about you in a textbook. 'Which one of you is the Hokage? Let me see your strongest.'" },
    n: "The Five Kage", head: "FIVE HATS", art: "kage",
    story: "The five Kage come at you together: Tsunade, Gaara, the Raikage, Onoki and the Mizukage. They have an alliance, a plan and a hundred thousand shinobi behind them. You have a meteor.",
    choices: [{ id: "fight", t: "FIGHT ALL FIVE", fight: true }, { id: "later", t: "Not yet", later: true }],
    after: (c, L, win) => { madaraLearn(c, ["Wood Style: Flower Tree World Descent", "Heavenly Meteorite"]); P(L, win ? "All five Kage are on the ground in a crater you made. You left them breathing, which they will not understand for days." : "They held you for a night. It took all five of them, and you were dead already.", win ? "e" : "n"); } },
  { id: "hashi2", y: 1000, part: 2, fight: { foe: "hashirama", title: "Reanimated, the First Hokage", opener: "Orochimaru brought the Hokage back too. Hashirama is standing in front of you again, a corpse like you, and he looks pleased to see you." },
    n: "Hashirama, Again", head: "THE ONLY ONE WHO EVER BEAT YOU", art: "hands",
    story: "Orochimaru has brought the Hokage back as well. Hashirama, dead like you, is on the field. You have waited for this for ninety years.",
    choices: [{ id: "fight", t: "‘HASHIRAMA!’", fight: true }, { id: "later", t: "Not yet", later: true }],
    after: (c, L, win) => { c.madara.bond += 5; P(L, win ? "You beat him this time. You both knew it was not the same fight." : "He held you, the way he always did. You laughed, which you had not done in ninety years.", win ? "e" : "n"); } },
  { id: "revive", y: 1000, part: 2, n: "Rinne Rebirth", head: "ALIVE", art: "statue",
    story: "Black Zetsu takes Obito's body and makes it say the words: Outer Path, Samsara of Heavenly Life. Your heart beats. You are alive, in your prime, and every one of the nine beasts in the statue is reaching for you.",
    choices: [{ id: "breathe", t: "BREATHE", fx: (c, L) => { c.edo = false; c.madara.phase = "revived"; c.health = 100; c.rankName = "Madara Uchiha"; P(L, "Alive. Paper falls off you like snow. You have never felt this strong in your life, either of them.", "e"); } }] },
  { id: "tentails", y: 1000, part: 2, n: "The Ten-Tails' Jinchuriki", head: "ALL NINE AT ONCE", art: "tentails",
    story: "You open yourself and the Ten-Tails goes in, all of it. Nine beasts and the thing they were before they were nine. A third eye opens in your forehead and the black orbs start to circle you.",
    choices: [{ id: "seal", t: "SEAL IT INTO YOURSELF", fx: (c, L) => { madaraEyes(c, 3); c.madara.phase = "jin"; c.tenTails = true; rinneOpen(c, L, true); madaraLearn(c, ["Limbo: Border Jail", "Truth-Seeking Orbs", "Six Paths Sage Mode", "Infinite Tsukuyomi"]); } }] },
  { id: "guy", y: 1000, part: 2, fight: { foe: "guy", title: "Eighth Gate: Night Guy", opener: "Might Guy opens the Gate of Death in front of you. The air around him is burning red, and for the first time in two lives you think you might lose." },
    n: "Night Guy", head: "THE EIGHTH GATE", art: "gate",
    story: "A man with no ninjutsu and no genjutsu opens all eight gates in front of you. He is going to die doing it. He might take you with him.",
    choices: [{ id: "fight", t: "FACE HIM", fight: true }, { id: "later", t: "Not yet", later: true }],
    after: (c, L, win) => { c.health = cl(c.health - 20, 10, 100); P(L, win ? "You took everything he had and stood up. 'Might Guy. In my whole life, in both of them, nobody has given me a better fight.'" : "Night Guy broke half your body. The Ten-Tails' chakra put it back together, which is the only reason you are still in this war.", win ? "e" : "b"); } },
  { id: "tsukuyomi", y: 1000, part: 2, n: "Infinite Tsukuyomi", head: "THE MOON'S EYE PLAN", art: "moon",
    story: "The moon is full. Everything you have done in two lives was for the next minute. You turn the Rinne Sharingan up at it, and the moon looks back.",
    choices: [{ id: "cast", t: "CAST IT", fx: (c, L) => { c.tsuku = { y: c.year }; c.madara.cast = c.year; addTitle(c, "Cast the Infinite Tsukuyomi"); newsItem(c, "Every person on the surface of the world looked up at the moon at the same moment. Nobody has woken up since.", "THE VILLAGES", true); chron(c, { txt: "Madara Uchiha cast the Infinite Tsukuyomi, and the whole world went to sleep.", cat: "legend", big: true, line: c.name }); } }] },
  { id: "zetsu", y: 1000, part: 2, n: "The Hand at Your Back", head: "BLACK ZETSU", art: "zetsu",
    story: "The world is asleep, and you are the only one awake to enjoy it. Then your will, made flesh, puts its hand through your chest from behind. ‘I am not your will, Madara. I never was. I am Kaguya's.’",
    choices: [
      { id: "canon", t: "LET IT HAPPEN", sub: "The way the histories have it.", fx: (c, L) => { c.madara.ending = "canon"; } },
      { id: "dream", t: "YOU WERE WAITING FOR THIS", sub: "You never turned your back on it.", need: (c) => !!c.madara.wary, fx: (c, L) => { c.madara.ending = "dream"; } },
    ] },
  { id: "end", y: 1000, part: 2, n: "The End", head: "THE END OF MADARA UCHIHA", art: "end",
    story: (c) => c.madara.ending === "dream"
      ? "You tore the black thing off your back before it finished the sentence and burned it out of the world. Nobody is coming. Everyone on earth is asleep and dreaming the life they wanted, under a red moon, and you are the only one awake. You won. There is nobody to tell."
      : "Kaguya came out of you and took the beasts with her. When it is over you are lying at the edge of the field with nothing left in you, and Hashirama sits down beside you, the way he did at the river. " + (c.madara.bond >= 40 ? "‘We were friends, weren't we?’ ‘Yes. We were.’" : "Neither of you says much. You don't need to."),
    choices: [{ id: "close", t: "CLOSE YOUR EYES", fx: (c, L) => { c.madara.phase = "over"; madaraDie(c, L, c.madara.ending === "dream" ? "ruled a world asleep under the Infinite Tsukuyomi, the only one left awake in it" : "died beside Hashirama Senju at the end of the Fourth Great Ninja War, having been everything he set out to be except right"); } }] },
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
      if (to2) c.roster = (to2.roster || []).filter((id) => !(c.dead || []).includes(id) && !(NAMED[id] && NAMED[id].name === c.name));
    }
    [advanceLines, (cc) => HISTORIC.filter((h) => h.y === cc.year).forEach((h) => newsItem(cc, h.t, h.c, h.big)), worldTick, greatWarTick].forEach((fn) => safeTick(fn, c, junk));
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
    chron(c, { txt: "Madara Uchiha died in " + c.year + " AH. He was not finished.", cat: "deaths", big: true, line: c.name });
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
  P(L, "The world went on for " + n + " years without you, from " + from + " to " + c.year + " AH.", "n");
  newsItem(c, "Madara Uchiha has been seen on the battlefield of the Fourth Great Ninja War. He has been dead for " + n + " years.", "WAR", true);
  chron(c, { txt: "Kabuto Yakushi reanimated Madara Uchiha with Edo Tensei in the Fourth Great Ninja War.", cat: "war", big: true, line: c.name });
  c.scene = null;
  madaraTick(c, L);
}
