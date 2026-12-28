/* Black market, assigned missions, rarer bloodlines */
import "../adventure/strikes.js"; /* load order: keep this line first */
import { JUTSU, MOVES, NC } from "./jutsu.js";
import { NAMED } from "./shinobi.js";
import { isDead } from "../world/named.js";
import { pick, roll } from "../core/helpers.js";



/* a second batch of things no village teaches */
export const ROGUE_MOVES_2 = [
  { name: "Kubikiribocho Cleave", tier: 4, kind: "wep", pow: 92, cost: 20, eff: null },
  { name: "Water Prison Death", tier: 4, kind: "nin", pow: 70, cost: 24, eff: "stun" },
  { name: "Curse Ritual", tier: 5, kind: "gen", pow: 86, cost: 30, eff: "burn" },
  { name: "Heart Theft", tier: 5, kind: "heal", pow: 78, cost: 34, eff: null },
  { name: "Puppet Ambush: Hundred Arms", tier: 5, kind: "wep", pow: 98, cost: 32, eff: null },
  { name: "Clay Detonation", tier: 4, kind: "nin", pow: 88, cost: 26, eff: "burn" },
  { name: "Shark Skin Drain", tier: 4, kind: "wep", pow: 74, cost: 18, eff: null },
  { name: "Paper Shuriken Storm", tier: 4, kind: "nin", pow: 72, cost: 22, eff: null },
  { name: "Hiding in Scale Powder", tier: 3, kind: "buff", pow: 0, cost: 14, eff: "evade" },
  { name: "Bloodline Extraction", tier: 5, kind: "gen", pow: 80, cost: 30, eff: "stun" },
  { name: "Rat Swarm", tier: 3, kind: "nin", pow: 52, cost: 14, eff: null },
  { name: "Dead Man's Switch", tier: 5, kind: "nin", pow: 120, cost: 44, eff: "burn" },
];

ROGUE_MOVES_2.forEach((m) => {
  MOVES[m.name] = { name: m.name, tier: m.tier, kind: m.kind, nature: null, pow: m.pow, cost: m.cost, eff: m.eff || null };
  (JUTSU.rogue = JUTSU.rogue || []).push([m.name, m.tier]);
});


/* ============================ ASSIGNED MISSIONS ============================ */
/* the tower hands these out by name. they are era-gated, they have the people the
   histories put in them, and each one ends with somebody specific across the field. */
export const CANON_MISSIONS = [
  { id: "waves", rank: "C", era: ["naruto"], from: 995, to: 1000, t: "Escort to the Land of Waves",
    brief: "A bridge builder called Tazuna has paid for a C-rank escort, and has not told the whole truth. The merchant Gato has hired Zabuza Momochi, a missing-nin from Kirigakure, to stop his bridge.",
    beats: ["The Demon Brothers, who are hiding in a puddle, although it has not rained for a week.", "Haku, who wears the mask of a hunter-nin, fights with mirrors of ice, and does not want to kill anybody.", "Zabuza, who is standing on the water next to the bridge with a sword that is as long as he is."],
    villain: "zabuza", second: "haku", pay: [90000, 180000],
    close: "Haku died to protect Zabuza. Zabuza killed Gato with a kunai between his teeth, and died next to Haku. The villagers finished the bridge and called it the Great Naruto Bridge." },
  { id: "chunin", rank: "B", era: ["naruto"], from: 996, to: 1000, t: "The Exams and the Invasion",
    brief: "Konohagakure hosts the Chunin Exams. During the final round, everybody in the arena is put to sleep by a genjutsu, and the Kazekage turns out to be Orochimaru.",
    beats: ["Genin from Otogakure in the forest, who have come to kill one of the other candidates and not to win a scroll.", "Orochimaru in disguise, who is looking for somebody with a Sharingan.", "An invasion that begins in the middle of a match, when the wall of the arena breaks."],
    villain: "orochimaru", pay: [140000, 320000],
    close: "The invasion failed. Hiruzen Sarutobi died on the roof of the arena, fighting against Orochimaru, and the whole village came to his funeral." },
  { id: "retrieval", rank: "A", era: ["naruto"], from: 997, to: 1002, t: "The Sasuke Retrieval",
    brief: "Sasuke Uchiha has left the village at night to go to Otogakure. Five Genin are sent after him, and a sixth follows them although he should still be in the hospital.",
    beats: ["The Sound Four, who wait for you one after the other so that the rest can get away.", "Kimimaro, who fights with his own bones and is dying of an illness.", "The Valley of the End, where Sasuke is waiting between the two statues."],
    villain: "kabuto", pay: [200000, 420000],
    close: "You came back badly wounded, and without Sasuke. The village has written it down as a failed mission." },
  { id: "rescue", rank: "A", era: ["naruto"], from: 999, to: 1002, t: "The Rescue of the Kazekage",
    brief: "Two members of the Akatsuki have taken Gaara, the Kazekage, out of Sunagakure. They are pulling the One-Tail out of him, and that takes three days.",
    beats: ["Sasori, who fights from inside one of his puppets and has poisoned every blade.", "Deidara, who drops exploding clay from the back of a bird that is made of clay as well.", "Gaara himself, who is already dead when you reach him."],
    villain: "sasori", second: "deidara", pay: [280000, 560000],
    close: "Chiyo gave her life to bring Gaara back. Sunagakure buried her with every honor, and Gaara stood at her grave." },
  { id: "temple", rank: "A", era: ["naruto"], from: 999, to: 1003, t: "The Fire Temple",
    brief: "Two members of the Akatsuki have attacked the Fire Temple. One of them cannot die, and the other one has five hearts.",
    beats: ["Hidan, who needs a drop of your blood for his ritual. After that, every wound that he gives himself is yours as well.", "Kakuzu and his masks, each of which uses another nature.", "The monks who are still alive."],
    villain: "hidan", second: "kakuzu", pay: [300000, 620000],
    close: "Hidan is lying in pieces under the forest of the Nara, where nobody will dig him out. Kakuzu has lost the last of his hearts." },
  { id: "pain", rank: "S", era: ["naruto"], from: 1000, to: 1003, t: "The Attack of Pain",
    brief: "Pain has come to Konohagakure with six bodies, and is looking for the host of the Nine-Tails. He has destroyed most of the village with one attack.",
    beats: ["A body that absorbs every technique.", "A body that summons animals as large as houses.", "The body that destroyed the village. It is standing in the crater and asks you where the host is."],
    villain: "pain", second: "konan", pay: [500000, 1100000],
    close: "Nagato used his last strength to bring back everybody who had died on that day, and died himself. The village has to be built again." },
  { id: "fourthwar", rank: "S", era: ["naruto", "boruto"], from: 1000, to: 1002, t: "The Fourth Great Ninja War",
    brief: "The five villages fight under one command for the first time. On the other side there is an army of dead shinobi who have been brought back, and the two people who lead it.",
    beats: ["Famous shinobi of the past who have been brought back from the dead. The older ones among you recognize some of them.", "A man with a mask, who says that he is Madara Uchiha.", "The real Madara Uchiha, who defeats a whole division alone."],
    villain: "obito", second: "madaraRe", pay: [900000, 2200000],
    close: "The whole world had been asleep in the Infinite Tsukuyomi. It ended when Kaguya Otsutsuki was sealed away, and everybody woke up on the battlefield." },
  { id: "sannin", rank: "B", era: ["sannin", "third"], from: 958, to: 975, t: "The Amegakure crossing",
    brief: "Three of your people are sent through Amegakure in the middle of the war. Hanzo rules there, and treats every foreign army as an enemy.",
    beats: ["Patrols in the rain, many more of them than you had been told.", "Hanzo on the back of his salamander, which is as large as a barn and breathes poison.", "Three orphans, who ask you for something to eat."],
    villain: "hanzo", pay: [160000, 340000],
    close: "Hanzo let the three of them live because they had fought well, and gave them the name everybody knows them by today: the Sannin." },
  { id: "kannabi", rank: "A", era: ["third"], from: 969, to: 974, t: "Kannabi Bridge",
    brief: "The Kannabi Bridge carries the supplies for the whole front of Iwagakure. Your squad has to destroy it without its teacher, who is needed at the front.",
    beats: ["Shinobi from Iwagakure, who take one of you prisoner.", "A cave that collapses while you are still inside.", "The bridge itself, with guards at both ends."],
    villain: "mu", pay: [180000, 400000],
    close: "The bridge is destroyed. Obito Uchiha was buried under the rocks, and had given his Sharingan to Kakashi." },
  { id: "nine", rank: "S", era: ["third"], from: 980, to: 985, t: "The Night of the Nine-Tails",
    brief: "A man with a mask has pulled the Nine-Tails out of Kushina Uzumaki on the night her son was born, and has set it on the village.",
    beats: ["The Nine-Tails, in the middle of the village.", "The man with the mask. Everything that you throw at him goes right through him.", "The sealing, which costs somebody their life."],
    villain: "obitoYoung", pay: [400000, 900000],
    close: "Minato Namikaze and Kushina Uzumaki sealed the Nine-Tails into their newborn son, and died. Many people in the village are afraid of the child." },
];

export const missionOpen = (c, m) => !c.noStory && (!m.era || m.era.includes(c.era)) && c.year >= (m.from || 0) && c.year <= (m.to || 9999)
  && !(c.doneMissions || []).includes(m.id)
  && (m.villain ? NAMED[m.villain] && !isDead(c, m.villain) : true);

export const RANK_MIN = { D: 2, C: 2, B: 3, A: 4, S: 4 };


/* ============================ MORE BLOOD ============================ */
/* bloodlines beyond the great clans — rarer, regional, and mostly feared locally */
export const EXTRA_KG = [
  { n: "Shikotsumyaku", d: "You can change the shape of your own bones, and pull blades out of your arms.", v: "kiri", nat: null, j: [["Dance of the Camellia", 3], ["Dance of the Willow", 4], ["Ten-Finger Drilling Bullets", 5]] },
  { n: "Ice Release", d: "Water and wind together. You can freeze the air, and move from one mirror of ice to the next.", v: "kiri", nat: "Ice Release", j: [["Ice Style: Demonic Mirrors", 4], ["Ice Style: Thousand Needles", 3], ["Ice Style: Black Dragon", 5]] },
  { n: "Boil Release", d: "A mist that eats its way through armor.", v: "kiri", nat: "Boil Release", j: [["Boil Style: Steam Ram", 4], ["Boil Style: Skilled Mist", 5]] },
  { n: "Explosion Release", d: "Whatever you touch can explode.", v: "iwa", nat: "Explosion Release", j: [["Explosion Style: Landmine Fist", 4], ["Explosion Style: Blast Barrage", 5]] },
  { n: "Dust Release", d: "Three releases at once. Whatever it hits turns to dust.", v: "iwa", nat: "Dust Release", j: [["Dust Style: Detachment of the Primitive World", 6]] },
  { n: "Steel Release", d: "Your skin becomes as hard as steel.", v: "iwa", nat: null, j: [["Steel Style: Iron Skin", 3], ["Steel Style: Hardening Fist", 4]] },
  { n: "Storm Release", d: "Lightning that flies like a beam of light, and can be bent around a corner.", v: "kumo", nat: "Storm Release", j: [["Storm Style: Laser Circus", 5], ["Storm Style: Guiding Light", 4]] },
  { n: "Scorch Release", d: "Balls of heat that dry out everything that they touch.", v: "suna", nat: "Scorch Release", j: [["Scorch Style: Incinerating Halo", 5]] },
  { n: "Crystal Release", d: "You make crystal out of the ground and the air, and can lock an opponent into it.", v: "konoha", nat: "Crystal Release", j: [["Crystal Style: Jade Crystal Prison", 5], ["Crystal Style: Crystal Needles", 3]] },
  { n: "Swift Release", d: "You are so fast that not even the Sharingan can follow you.", v: "konoha", nat: null, j: [["Swift Style: Shadowless Flight", 5]] },
  { n: "Lava Release", d: "Molten rock, which you can throw or pour.", v: "kumo", nat: "Lava Release", j: [["Lava Style: Melting Apparition", 4], ["Lava Style: Quicklime Congealing", 5]] },
  { n: "Ranton Chains", d: "Chains of chakra that come out of your back and can hold a tailed beast.", v: "uzu", nat: null, j: [["Adamantine Sealing Chains", 5], ["Chakra Chain Bind", 4]] },
];

EXTRA_KG.forEach((k) => {
  if (!JUTSU[k.n]) JUTSU[k.n] = [];
  k.j.forEach(([n2, t]) => {
    if (!MOVES[n2]) MOVES[n2] = { name: n2, tier: t, kind: t >= 5 ? "nin" : "nin", nature: k.nat || k.n, pow: 44 + t * 16, cost: 12 + t * 6, eff: t >= 5 ? "burn" : null };
    if (!JUTSU[k.n].some((x) => x[0] === n2)) JUTSU[k.n].push([n2, t]);
  });
  if (k.nat && !NC[k.nat]) NC[k.nat] = "#b47fe0";
  if (!NC[k.n]) NC[k.n] = "#b47fe0";
});

/* a rare chance of one of these waking up in anybody, weighted to the right country */
export function rollExtraKG(c) {
  if (c.kg || c.myClan) return null;
  const local = EXTRA_KG.filter((k) => k.v === c.village);
  const pool = local.length && roll(70) ? local : EXTRA_KG;
  return pick(pool);
}
