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
    brief: "A bridge builder called Tazuna hired a C-rank escort and lied about what was waiting. Gato has bought two missing-nin out of the Mist and the bridge is the only thing keeping the country fed.",
    beats: ["Two Demon Brothers come out of a puddle on a road that has not seen rain in a week.", "A boy in a mask is faster than anybody you have ever fought, and does not want to kill you.", "A man with a sword as long as a door is standing on the water next to the bridge."],
    villain: "zabuza", second: "haku", pay: [90000, 180000],
    close: "Zabuza went down on the bridge with a kunai in his teeth and Gato's men ran. The villagers finished the bridge themselves and named it after nobody in particular." },
  { id: "chunin", rank: "B", era: ["naruto"], from: 996, to: 1000, t: "The Exams, and what came through the wall",
    brief: "Konoha is hosting. Halfway through the final round the genjutsu drops, the Kazekage is not the Kazekage, and there is a snake in the arena.",
    beats: ["Sound genin in the forest who are not taking the scroll and are not leaving either.", "A pale sannin in the trees who has been watching you specifically.", "The arena wall comes down and the invasion starts in the middle of a match."],
    villain: "orochimaru", pay: [140000, 320000],
    close: "The invasion broke. Hiruzen did not come down from the roof and the village buried him with the hat on." },
  { id: "retrieval", rank: "A", era: ["naruto"], from: 997, to: 1002, t: "The Sasuke Retrieval",
    brief: "One of your own walked out at night toward Otogakure. The team going after him is five genin and one of them is on crutches.",
    beats: ["Four of Orochimaru's own, each one a different kind of wrong.", "A barrel that opens and the thing inside it is not a person any more.", "The Valley of the End, and somebody you trained beside on the other statue."],
    villain: "kabuto", pay: [200000, 420000],
    close: "You came back with broken bones and without him. Nobody said it was a failure and everybody wrote it down as one." },
  { id: "rescue", rank: "A", era: ["naruto"], from: 999, to: 1002, t: "The Kazekage has been taken",
    brief: "Two Akatsuki walked into Sunagakure and walked out with Gaara. The extraction has already started and it takes three days.",
    beats: ["A puppeteer who fights from inside a scorpion shell and has poisoned every blade.", "A blond one who drops clay from a bird and calls it art.", "The statue, the seal, and a jinchuriki who has already stopped breathing."],
    villain: "sasori", second: "deidara", pay: [280000, 560000],
    close: "Chiyo gave the boy her life and did not make a speech about it. Suna buried her and Gaara stood up." },
  { id: "temple", rank: "A", era: ["naruto"], from: 999, to: 1003, t: "The Fire Temple",
    brief: "Two Akatsuki hit the temple in the Land of Fire. One of them cannot be killed and the other one keeps five hearts in his chest.",
    beats: ["A ritual circle drawn in somebody else's blood, and a man who stabs himself to do it.", "Five masks coming out of a back, each one a different nature.", "Whatever is left of the monks."],
    villain: "hidan", second: "kakuzu", pay: [300000, 620000],
    close: "One of them is in a hole in the Nara forest and will be there for a very long time. The other one had five hearts and you took the last of them." },
  { id: "pain", rank: "S", era: ["naruto"], from: 1000, to: 1003, t: "Six bodies over the village",
    brief: "Six figures with the same eyes came in from six directions and one of them asked, politely, where the jinchuriki was. Then the village stopped existing.",
    beats: ["A path that absorbs every technique you have.", "A path that summons things that should not fit through the sky.", "The one asking the questions, standing in a crater that used to be the district you grew up in."],
    villain: "pain", second: "konan", pay: [500000, 1100000],
    close: "The crater filled with people who came back. Whatever was said at the end of it, the dead got up and the man who killed them did not." },
  { id: "fourthwar", rank: "S", era: ["naruto", "boruto"], from: 1000, to: 1002, t: "The Fourth Great Ninja War",
    brief: "All five villages under one command for the first time in history, against an army of reanimated dead and the two men running it.",
    beats: ["The reanimated dead of every war before this one, wearing faces the older shinobi recognise.", "A masked man who has been behind all of it and will not say his name until he has to.", "Madara Uchiha, out of the ground, in the open field, entirely pleased about it."],
    villain: "obito", second: "madaraRe", pay: [900000, 2200000],
    close: "It ended in a genjutsu the whole world was inside and the argument that got everybody out of it. Nobody who was there describes it the same way twice." },
  { id: "sannin", rank: "B", era: ["sannin", "third"], from: 958, to: 975, t: "The Amegakure crossing",
    brief: "Three of yours are being sent through Amegakure in the middle of somebody else's war. Hanzo holds the country and does not distinguish between armies.",
    beats: ["Ame patrols in the rain, in numbers that do not make sense for a patrol.", "A salamander the size of a barn and the man standing on it.", "Three children in a bunker who have been eating the same ration for a week."],
    villain: "hanzo", pay: [160000, 340000],
    close: "Hanzo let three of yours live and gave them a name on the way out. He also let three orphans live, which he had more reason to regret." },
  { id: "kannabi", rank: "A", era: ["third"], from: 969, to: 974, t: "Kannabi Bridge",
    brief: "The bridge feeds Iwa's whole front. Your cell is three genin and a jonin, and the jonin is not coming with you past the treeline.",
    beats: ["Iwa scouts who are better than scouts should be.", "A cave-in, and a choice about who is under it.", "The bridge itself, and how much of it you can bring down before they reach you."],
    villain: "mu", pay: [180000, 400000],
    close: "The bridge came down. One of the three did not come back and the one who lived has been wearing their eye ever since." },
  { id: "nine", rank: "S", era: ["third"], from: 980, to: 985, t: "The night the Nine-Tails came over the wall",
    brief: "Something tore the seal out of a woman in labour and put the Nine-Tails on the village. There is a masked man behind it and nobody can touch him.",
    beats: ["The beast itself, on the rooftops, in the middle of the residential districts.", "A masked man who phases through everything you throw at him.", "A seal that needs a life to close and the Fourth already deciding whose."],
    villain: "obitoYoung", pay: [400000, 900000],
    close: "The Fourth and his wife closed the seal from both sides and the thing went into a newborn. The village spent twelve years blaming the newborn." },
];

export const missionOpen = (c, m) => (!m.era || m.era.includes(c.era)) && c.year >= (m.from || 0) && c.year <= (m.to || 9999)
  && !(c.doneMissions || []).includes(m.id)
  && (m.villain ? NAMED[m.villain] && !isDead(c, m.villain) : true);

export const RANK_MIN = { D: 2, C: 2, B: 3, A: 4, S: 4 };


/* ============================ MORE BLOOD ============================ */
/* bloodlines beyond the great clans — rarer, regional, and mostly feared locally */
export const EXTRA_KG = [
  { n: "Shikotsumyaku", d: "Your skeleton is a weapon rack. You can pull a blade out of your own arm.", v: "kiri", nat: null, j: [["Dance of the Camellia", 3], ["Dance of the Willow", 4], ["Ten-Finger Drilling Bullets", 5]] },
  { n: "Ice Release", d: "Water and wind at once, and the mirrors that come with it.", v: "kiri", nat: "Ice Release", j: [["Ice Style: Demonic Mirrors", 4], ["Ice Style: Thousand Needles", 3], ["Ice Style: Black Dragon", 5]] },
  { n: "Boil Release", d: "Corrosive mist that goes through armour and the people inside it.", v: "kiri", nat: "Boil Release", j: [["Boil Style: Steam Ram", 4], ["Boil Style: Skilled Mist", 5]] },
  { n: "Explosion Release", d: "You can make anything you touch detonate, including things you did not mean to.", v: "iwa", nat: "Explosion Release", j: [["Explosion Style: Landmine Fist", 4], ["Explosion Style: Blast Barrage", 5]] },
  { n: "Dust Release", d: "Three releases at once. What it touches stops existing in any form.", v: "iwa", nat: "Dust Release", j: [["Dust Style: Detachment of the Primitive World", 6]] },
  { n: "Steel Release", d: "Skin that turns to iron on contact, and bones that do not break.", v: "iwa", nat: null, j: [["Steel Style: Iron Skin", 3], ["Steel Style: Hardening Fist", 4]] },
  { n: "Storm Release", d: "Lightning bent into beams that follow their target around corners.", v: "kumo", nat: "Storm Release", j: [["Storm Style: Laser Circus", 5], ["Storm Style: Guiding Light", 4]] },
  { n: "Scorch Release", d: "It boils the water out of a living body from across a field.", v: "suna", nat: "Scorch Release", j: [["Scorch Style: Incinerating Halo", 5]] },
  { n: "Crystal Release", d: "You grow crystal out of the air and everything inside it stops moving.", v: "konoha", nat: "Crystal Release", j: [["Crystal Style: Jade Crystal Prison", 5], ["Crystal Style: Crystal Needles", 3]] },
  { n: "Swift Release", d: "You are simply somewhere else. The eye does not follow it and neither does the Sharingan.", v: "konoha", nat: null, j: [["Swift Style: Shadowless Flight", 5]] },
  { n: "Lava Release", d: "Rock made liquid and thrown.", v: "kumo", nat: "Lava Release", j: [["Lava Style: Melting Apparition", 4], ["Lava Style: Quicklime Congealing", 5]] },
  { n: "Ranton Chains", d: "Chakra chains out of your own back, strong enough to hold a tailed beast still.", v: "uzu", nat: null, j: [["Adamantine Sealing Chains", 5], ["Chakra Chain Bind", 4]] },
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
