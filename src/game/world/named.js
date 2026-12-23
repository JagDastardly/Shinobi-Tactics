/* Who is dead, held, defected; terror targets and bounty tiers */
import "../data/shinobi.js"; /* load order: keep this line first */
import { VILLAGES } from "../data/villages.js";
import { ENEMIES, NAMED, freshName, newsItem } from "../data/shinobi.js";
import { villageExists } from "./kagelines.js";
import { pick, randName, rr } from "../core/helpers.js";



/* ============================ THE DEAD ============================ */
export const isDead = (c, id) => (c.dead || []).includes(id);

/* somebody in the cells or struck off the roll is not on it. without this a
   Kage you imprisoned yesterday is still the strongest name in the village. */
export const isHeld = (c, id) => !!id && ((c.held || []).includes(id));

export const livingRoster = (c) => (c.roster || []).filter((x) => NAMED[x] && !isDead(c, x) && !isHeld(c, x));

export const news = (c, txt) => newsItem(c, txt);


/* ============================ TERROR STRIKES & ORGS ============================ */
export const DESTRUCTIVE = ["Fire", "Lava Release", "Explosion Release", "Scorch Release", "Boil Release", "Dust Release", "Storm Release"];

export const hasDestructive = (c) => c.natures.some((n) => DESTRUCTIVE.includes(n));

export const canBurnVillage = (c) => hasDestructive(c) || c.jutsu.includes("Fury");


export const TERROR = [
  { id: "faces", n: "Destroy the carved faces", d: "Every Kage they ever had, cut into the cliff above the village. Take their heads off.", dmg: 16, inf: 14, def: "hunter", pay: [0, 0], t: "Defaced the monument" },
  { id: "academy", n: "Burn the Academy", d: "Empty at night. It is the building, not the children, but they will not tell it that way.", dmg: 18, inf: 20, def: "chunin", fire: true, pay: [10000, 40000], t: "Burned the Academy" },
  { id: "armoury", n: "Blow the armoury", d: "Every sealing scroll and every crate of tags in one building.", dmg: 22, inf: 16, def: "hunter", fire: true, pay: [40000, 120000], t: "Destroyed the armoury" },
  { id: "archive", n: "Burn the archive", d: "Take the forbidden scroll on the way out and leave the rest as ash.", dmg: 14, inf: 15, def: "hunter", pay: [80000, 260000], t: "Burned the archive" },
  { id: "elder", n: "Assassinate a council elder", d: "One of the old ones who actually decides things. Quiet, and it will not stay quiet.", dmg: 12, inf: 22, def: "chunin", pay: [30000, 90000], t: "Killed an elder" },
  { id: "prison", n: "Break open the holding cells", d: "Let out everyone they buried under the interrogation block.", dmg: 16, inf: 18, def: "hunter", pay: [20000, 70000], t: "Emptied the cells" },
  { id: "gate", n: "Bring down the main gate", d: "The doors are older than the village. They will not go back up quickly.", dmg: 24, inf: 12, def: "chunin", pay: [0, 20000], t: "Broke the gate" },
];


export const ORGS = {
  warring: { n: "Clan renegades", ids: ["izuna", "butsuma"] },
  founding: { n: "The exiles", ids: ["madara", "mu"] },
  sannin: { n: "The shadow of the Sannin", ids: ["orochimaru", "danzo", "hanzo"] },
  third: { n: "The Mist defectors", ids: ["zabuza", "kisame", "obitoYoung"] },
  naruto: { n: "Akatsuki", ids: ["itachi", "kisame", "deidara", "sasori", "hidan", "kakuzu", "konan", "pain", "obito", "zetsu"] },
  boruto: { n: "Kara", ids: ["delta", "koji", "jigen", "momoshiki"] },
};

export const BOUNTY_TIERS = [
  { r: "C", key: "genin", pay: [40000, 90000] },
  { r: "B", key: "chunin", pay: [90000, 220000] },
  { r: "A", key: "hunter", pay: [220000, 500000] },
  { r: "A", key: "swordsman", pay: [260000, 560000] },
  { r: "S", key: "missing", pay: [500000, 1100000] },
  { r: "S", key: "puppet", pay: [420000, 900000] },
];

export function rollBounties(c) {
  const out = [];
  const pool = VILLAGES.filter((v) => villageExists(c, v.id));
  for (let i = 0; i < 4; i++) {
    const t = pick(BOUNTY_TIERS);
    const v = pool.length ? pick(pool) : pick(VILLAGES);
    out.push({ name: randName(Math.random() < 0.5 ? "m" : "f"), rank: t.r, key: t.key, from: pool.length ? v.name : "the " + v.land, pay: rr(t.pay[0], t.pay[1]), lvl: ENEMIES[t.key].lvl });
  }
  return out;
}






/* which village each named shinobi belongs to — null means no village at all */
export const NAMED_VILLAGE = {
  madara: "konoha", hashirama: "konoha", tobirama: "konoha", izuna: "konoha", butsuma: "konoha",
  tajima: "konoha", kawarama: "konoha", toka: "konoha", hiruzen: "konoha", jiraiya: "konoha",
  tsunade: "konoha", orochimaru: "konoha", danzo: "konoha", minato: "konoha", sakumo: "konoha",
  kakashiYoung: "konoha", guyYoung: "konoha", obitoYoung: "konoha", kakashi: "konoha", guy: "konoha",
  naruto: "konoha", sasuke: "konoha", sakura: "konoha", itachi: "konoha", neji: "konoha", lee: "konoha",
  shikamaru: "konoha", kabuto: "konoha", obito: "konoha", madaraRe: "konoha", narutoAdult: "konoha",
  sasukeAdult: "konoha", boruto: "konoha", sarada: "konoha", mitsuki: "konoha", kushina: "konoha",
  mito: "konoha", rin: "konoha", kurenai: "konoha", anko: "konoha", yugao: "konoha", tsume: "konoha",
  shizune: "konoha", hinata: "konoha", ino: "konoha", tenten: "konoha", hanabi: "konoha",
  himawari: "konoha", sumire: "konoha", chocho: "konoha", mirai: "konoha",
  pakura: "suna", temari: "suna",
  yugito: "kumo", samui: "kumo", karui: "kumo", mabui: "kumo",
  karin: "oto", tayuya: "oto", guren: "oto", fu: "taki",
  chiyo: "suna", sasori: "suna", gaara: "suna", rasa: "suna",
  ay: "kumo", killerb: "kumo", thirdRaikage: "kumo", secondRaikage: "kumo",
  mu: "iwa", onoki: "iwa", deidara: "iwa",
  gengetsu: "kiri", zabuza: "kiri", kisame: "kiri", byakuren: "kiri",
  hanzo: "ame", pain: "ame", konan: "ame",
  kakuzu: "taki", hidan: "yu", kimimaro: "oto",
  kaguya: null, jigen: null, koji: null, delta: null, isshiki: null, code: null,
  eida: null, urashiki: null, momoshiki: null, kawaki: null,
};

/* which clan a Warring/Founding-era named figure actually belongs to */
export const NAMED_CLAN = {
  hashirama: "Senju", tobirama: "Senju", butsuma: "Senju", kawarama: "Senju", toka: "Senju", tsunade: "Senju",
  madara: "Uchiha", izuna: "Uchiha", tajima: "Uchiha", itachi: "Uchiha", sasuke: "Uchiha",
  sasukeAdult: "Uchiha", sarada: "Uchiha", obito: "Uchiha", obitoYoung: "Uchiha", madaraRe: "Uchiha",
  mito: "Uzumaki", karin: "Uzumaki", himawari: "Uzumaki",
  hinata: "Hyuga", hanabi: "Hyuga", ino: "Yamanaka", chocho: "Akimichi",
  tsume: "Inuzuka", mirai: "Sarutobi", temari: "Sabaku",
  danzo: "Shimura", kimimaro: "Kaguya",
  gengetsu: "Hozuki",
  naruto: "Uzumaki", narutoAdult: "Uzumaki", kushina: "Uzumaki", boruto: "Uzumaki",
  hiruzen: "Sarutobi", neji: "Hyuga", shikamaru: "Nara",
  kakashi: "Hatake", kakashiYoung: "Hatake", sakumo: "Hatake",
  gaara: "Sabaku", rasa: "Sabaku",
  kaguya: "Otsutsuki", isshiki: "Otsutsuki", momoshiki: "Otsutsuki", urashiki: "Otsutsuki",
};

export const namedClan = (id) => (NAMED_CLAN[id] !== undefined ? NAMED_CLAN[id] : null);


/* the year each of the missing-nin actually left their village, on this calendar.
   Without it the rolls kept listing Sasori as a Suna jonin and Itachi as a
   Konoha one long after both were in the Akatsuki. */
export const DEFECTED = { sasori: 960, kakuzu: 950, obito: 971, kisame: 978, orochimaru: 985, itachi: 991, deidara: 991, hidan: 993 };

export const hasDefected = (c, id) => DEFECTED[id] != null && c && c.year >= DEFECTED[id];

export const namedVillage = (id) => (NAMED_VILLAGE[id] !== undefined ? NAMED_VILLAGE[id] : null);

/* somebody who could plausibly be fighting against you.
   a named shinobi only ever fights for their own clan, or for their own village once it exists. */
export function loyalTo(c, id, foeClan, vid) {
  if (!NAMED[id] || isDead(c, id)) return false;
  const cl2 = namedClan(id), v = namedVillage(id);
  if (foeClan) return cl2 === foeClan;                       /* clan war: blood only */
  if (!vid) return v !== c.village;
  if (v !== vid) return false;                               /* wrong village, not their war */
  if (!villageExists(c, v)) return false;                    /* their village does not exist yet */
  return true;
}

export function enemyNamed(c, vid, foeClan) {
  return livingRoster(c).filter((id) => loyalTo(c, id, foeClan, vid));
}


/* ---------------- WHO A SIDE CAN ACTUALLY SEND FORWARD ----------------
   The champion call used to fall back to the era's enemy pool, which is a pool
   of rogues — missing-nin, Akatsuki operatives, jinchuriki. So an enemy VILLAGE
   answered your challenge by sending an Akatsuki operative forward, then another
   one, then another, for ever: the wrong people, and an unlimited supply of them,
   which is also why the war never felt like it was being won by winning.

   A side has a roster and the roster is finite. A village sends its own jonin,
   its ANBU, its squad leaders. A coalition like the Akatsuki really does send
   operatives and jinchuriki — that part was only ever wrong for villages — but
   it runs out of them too. Beat them all and they have nobody left to put in
   front of you, and the option says so instead of dealing another one. */
export const CHAMP_RANKS = [
  { t: "Jonin commander", tpl: "swordsman" },
  { t: "ANBU captain", tpl: "hunter" },
  { t: "Squad leader", tpl: "chunin" },
  { t: "Elite jonin", tpl: "swordsman" },
  { t: "Front-line captain", tpl: "chunin" },
  { t: "Their best blade", tpl: "swordsman" },
  { t: "Seal corps veteran", tpl: "puppet" },
];

export const COALITION_RANKS = [
  { t: "operative", tpl: "akatsuki" },
  { t: "vessel", tpl: "jin" },
  { t: "hired blade", tpl: "missing" },
];

/* warChamps: the names the war itself says are fighting for that side. A coalition
   has no village roster to draw on, so those names ARE its roster — without this
   the Fourth War sent nobodies forward while Itachi and Kisame sat in the panel
   being listed as still fighting. */
export function champRoster(c, f, pool, warChamps) {
  if (!f.champRoster) {
    const isVillage = f.kind === "village";
    const ranks = isVillage ? CHAMP_RANKS : COALITION_RANKS;
    const gen = [];
    const n = isVillage ? rr(2, 4) : rr(2, 3);
    for (let i = 0; i < n; i++) {
      const r = pick(ranks);
      gen.push({ u: "c" + i + "_" + rr(10000, 99999), name: freshName(c, null), title: r.t, tpl: ENEMIES[r.tpl] ? r.tpl : pick(pool || ["chunin"]) });
    }
    f.champRoster = { named: isVillage ? enemyNamed(c, f.key) : (warChamps || []).slice(), gen };
  }
  f.champRoster.named = (f.champRoster.named || []).filter((id) => !isDead(c, id) && NAMED[id]);
  return f.champRoster;
}

/* for the panel: how many they have left, without building the roster during a render */
export function champsLeft(c, f) {
  if (!f || !f.champRoster) return -1;
  return f.champRoster.named.filter((id) => !isDead(c, id)).length + f.champRoster.gen.length;
}
