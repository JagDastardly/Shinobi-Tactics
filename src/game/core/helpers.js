/* Random rolls, stats, ranks, making a character */
import "../data/lore.js"; /* load order: keep this line first */
import { ask, gearBonus } from "../systems/registry.js";
import { aheadOf, mostAt } from "./grown.js";
import { NATURE_OF, releaseOf } from "../data/natures.js";
import { BEASTS, CLANS, VILLAGES } from "../data/villages.js";
import { ADVANCED, MOVES, NATURES } from "../data/jutsu.js";
import { ERAS, TT, newsItem } from "../data/shinobi.js";
import { TIMELINE } from "../world/calendar.js";
import { addTitle } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { buildClanMembers } from "../world/village.js";
import { F_NAMES, M_NAMES, PERS, SURNAMES } from "../data/lore.js";
import { KEKKEI_TOTA, NATURE_TIERS, eyeAwaken, eyeEdge, madaraHold, mangekyoOpen, natureLine, powerShow } from "../powers/eyes.js";


/* ============================ HELPERS ============================ */
export const R = (n) => Math.floor(Math.random() * n);

export const rr = (a, b) => a + R(b - a + 1);

export const pick = (a) => a[R(a.length)];

/* a choice that depends on who it is for, so the same person always gets the same one */
export const freshPick = (list, key) => { let h = 7; String(key).split("").forEach((ch) => { h = (h * 31 + ch.charCodeAt(0)) >>> 0; }); return list[h % list.length]; };

export const roll = (p) => Math.random() * 100 < p;

export const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));

export const clone = (o) => JSON.parse(JSON.stringify(o));

export const money = (n) => "\u00A5" + Math.round(n).toLocaleString();

export const randName = (g) => (g === "f" ? pick(F_NAMES) : pick(M_NAMES)) + " " + pick(SURNAMES);

export const givenName = (g, avoid) => {
  const pool = (g === "f" ? F_NAMES : M_NAMES).filter((n) => !avoid || !avoid.includes(n));
  return pick(pool.length ? pool : g === "f" ? F_NAMES : M_NAMES);
};

export const takenGiven = (c) => [c.name.split(" ")[0]].concat((c.kids || []).map((k) => k.name.split(" ")[0])).concat(c.spouse ? [c.spouse.name.split(" ")[0]] : []);

/* born into a clan means you carry its name */
export const bornName = (g, clan) => givenName(g) + " " + (clan && clan !== "Civilian-born" ? clan : pick(SURNAMES));

/* what the children are called: the name you decided on (c.family), your own last name, or the name of your clan if you only have a first
   name. A player had called herself Kanade and picked the Yuki, and her son was Goro Kanade */
const inClan = (n) => (n && n !== "Civilian-born" ? n : null);
export const familyName = (c) => { if (c.family) return c.family; const w = String(c.name || "").trim().split(/\s+/); return w.length > 1 ? w[w.length - 1] : inClan(c.clan) || w[0]; };
export const fullName = (name, clan, single) => { const t = String(name || "").trim().replace(/\s+/g, " "); return t && !t.includes(" ") && inClan(clan) && clan !== "__random" && !single ? t + " " + clan : t; };


export const STAT_KEYS = [["nin", "Ninjutsu"], ["tai", "Taijutsu"], ["gen", "Genjutsu"], ["cha", "Chakra"], ["con", "Control"], ["spd", "Speed"], ["str", "Strength"], ["int", "Intellect"]];

export const RANKS = ["Civilian", "Academy Student", "Genin", "Chunin", "Jonin", "Jonin Commander", "Kage"];


/* What the letter for overall power asks for, whatever the sum says: [the grade's first point, skills that have to be at
   least this high, how many]. One great power (a tailed beast, Sage Mode, the great eyes, the Gates) stands in for one skill.
   So S is somebody with two skills at S, and SSS is somebody with six, two of them past that. */
export const ASKS = [[60, [[60, 2]]], [75, [[75, 2]]], [88, [[75, 4], [88, 1]]], [96, [[75, 6], [88, 2]]]];
const greatPower = (c) => (c.sage || c.sixPaths || (c.beast && (c.beast.stage || 0) >= 2) || (c.gates || 0) >= 6 || (c.eye && (c.eye.rinnegan || c.eye.tenseigan || c.eye.mangekyo)) || c.clan === "Otsutsuki" ? 1 : 0);
/* the first grade that is still closed to them: { at, lack: [[mark, have, need]] }, or null */
export function rankAsks(c) { const v = Object.values(c.stats || {}).filter((n) => typeof n === "number"), g = greatPower(c); for (const [at, l] of ASKS) { const lack = l.map(([m, n], i) => [m, v.filter((x) => x >= m).length + (i ? 0 : g), n]).filter(([, h, n]) => h < n); if (lack.length) return { at, lack, great: g }; } return null; }

/* one number for how dangerous somebody is: half all of it, half what they are best at */
/* what somebody's techniques add to their power, 0 to 8: their best eight, and the harder one is to learn the more it is worth.
   Twenty Academy techniques are worth less than two that hardly anybody can do */
const WORTH = [0.3, 0.1, 0.25, 0.5, 0.8, 1, 1.15];
export const artsWorth = (l) => Math.min(8, (l || []).map((n) => (MOVES[n] ? WORTH[Math.min(6, MOVES[n].tier || 2)] : 0.4)).sort((a, b) => b - a).slice(0, 8).reduce((a, n) => a + n, 0));
export function power(c) {
  const s = c.stats;
  const all = s.nin * 0.17 + s.tai * 0.16 + s.gen * 0.09 + s.cha * 0.14 + s.con * 0.12 + s.spd * 0.14 + s.str * 0.08 + s.int * 0.1;
  const top = [s.nin, s.tai, s.gen, s.cha, s.con, s.spd, s.str, s.int].sort((a, b) => b - a); let p = all * 0.5 + ((top[0] + top[1] + top[2]) / 3) * 0.5;
  /* powers add up, but each one after the first adds less */
  const plus = [c.kg ? 0.06 : 0, c.clan === "Otsutsuki" ? 0.2 : 0, c.beast ? (c.beast.stage || 0) * 0.04 : 0, c.sage ? 0.12 : 0, c.sixPaths ? 0.18 : 0, c.eye ? (c.eye.rinnegan ? 0.2 : c.eye.eternal ? 0.15 : c.eye.mangekyo ? 0.12 : c.eye.lv >= 3 ? 0.06 : 0) : 0, (c.gates || 0) * 0.022, (c.curse || 0) * 0.06].sort((a, b) => b - a);
  p *= 1 + plus.reduce((a, n, i) => a + n * Math.pow(0.72, i), 0);
  p += artsWorth(c.jutsu);
  /* You cannot be Kage-grade at nineteen. Raw numbers get you most of the way; the last
     stretch is years in the field, and nothing else substitutes for it. */
  const yrs = Math.max(0, (c.age || 0) - 12);
  const seasoning = Math.min(1, yrs / 26) * 0.55 + Math.min(1, (c.missions || 0) / 60) * 0.25 + Math.min(1, (c.wins || 0) / 40) * 0.20;
  /* somebody born years ahead of their age does not need as many of them, until everybody else has caught up at thirty */
  const ahead = aheadOf(c), rare = ahead >= 3 ? (ahead - 2) * 9 * Math.max(0, Math.min(1, (30 - (c.age || 0)) / 10)) : 0;
  const ceiling = Math.max(c.clan === "Otsutsuki" ? 66 : 42, 42 + rare) + seasoning * 58;
  if (p > ceiling) p = ceiling + (p - ceiling) * 0.28;
  const R = rankAsks(c); if (R) p = Math.min(p, R.at - 1); return Math.round(Math.min(p, mostAt(c.age, ahead)));
}

/* how well a thing is made. Gear bought before 14.0 has no quality and counts as plain */
export const QUALITY = { worn: 0.8, plain: 1, fine: 1.2, master: 1.45, legend: 1.75 };
export const gearOne = (it, k) => (it && it.v && it.v[k] ? Math.round(it.v[k] * (QUALITY[it.q] || 1)) : 0);
export const gearVal = (c, k) => Object.values(c.gear || {}).reduce((a, it) => a + gearOne(it, k), 0) + gearBonus(c, k);
/* the special things worn gear does: { bleed: 1, ward: 2 } */
export const gearPerks = (c) => Object.values(c.gear || {}).reduce((a, it) => { if (it && it.perk && it.slot) a[it.perk] = (a[it.perk] || 0) + 1; return a; }, {});

export const maxHP = (c) => Math.round(90 + c.stats.str * 1.4 + c.stats.cha * 1.0 + c.rank * 14 + gearVal(c, "hp"));

export const maxCK = (c) => Math.round(45 + c.stats.cha * 1.4 + c.stats.con * 0.5 + gearVal(c, "ck"));


export function newChar(name, gender, vid, clanName, eraId, otsuEye) {
  const v = VILLAGES.find((x) => x.id === vid);
  let clan;
  if (clanName === "__random") {
    const pool = CLANS.filter((x) => x.v === vid);
    clan = roll(62) && pool.length ? pick(pool) : CLANS.find((x) => x.n === "Civilian-born");
  } else clan = CLANS.find((x) => x.n === clanName) || CLANS.find((x) => x.n === "Civilian-born");

  const stats = {};
  STAT_KEYS.forEach(([k]) => (stats[k] = rr(8, 20)));
  Object.keys(clan.b).forEach((k) => (stats[k] = cl(stats[k] + clan.b[k])));
  const members = {};
  const chosenClan = clanName && clanName !== "__random";
  const kgOdds = clan.kg === "Wood Release" ? (chosenClan ? 60 : 22) : chosenClan ? 100 : 78;
  let kg = clan.kg && roll(kgOdds) ? clan.kg : null;
  let eye = null;
  if (kg === "Sharingan") eye = { t: "Sharingan", lv: 0, mangekyo: false, eternal: false, rinnegan: false, blind: 0 };
  if (kg === "Byakugan") eye = { t: "Byakugan", lv: 1, mangekyo: false, eternal: false, tenseigan: false, blind: 0 };
  /* the Otsutsuki are not shinobi — they choose which eye opens rather than roll for one,
     and whichever they choose, it opens fully matured rather than green. Byakugan is the
     one every one of them carries by default. */
  let otsuEyePaths = [], otsuBonusJutsu = [], otsuChakra = 0;
  if (clan.n === "Otsutsuki") {
    const choice = otsuEye === "sharingan" ? "sharingan" : otsuEye === "rinnegan" ? "rinnegan" : "byakugan";
    otsuChakra = rr(15, 25);
    if (choice === "sharingan") {
      kg = "Sharingan";
      eye = { t: "Sharingan", lv: 3, mangekyo: false, eternal: false, rinnegan: false, blind: 0 };
      stats.gen = cl(stats.gen + 21);
      otsuBonusJutsu = ["Copy Wheel Eye"];
    } else if (choice === "rinnegan") {
      kg = "Rinnegan";
      eye = { t: "Rinnegan", lv: 3, mangekyo: true, rinnegan: true, paths: ["deva"], blind: 0 };
      stats.nin = cl(stats.nin + 18); stats.cha = cl(stats.cha + 14); stats.int = cl(stats.int + 10);
      otsuEyePaths = ["rinnegan"];
      otsuBonusJutsu = ["Almighty Push", "Universal Pull", "Preta Path Absorption"];
    } else {
      kg = "Byakugan";
      eye = { t: "Byakugan", lv: 3, mangekyo: false, eternal: false, tenseigan: false, blind: 0 };
      stats.int = cl(stats.int + 8); stats.spd = cl(stats.spd + 6);
      otsuEyePaths = ["byakugan"];
      otsuBonusJutsu = ["Gentle Fist", "Eight Trigrams Palm Rotation", "Eight Trigrams Sixty-Four Palms", "Eight Trigrams Vacuum Palm"];
    }
  }
  if (clan.n !== "Civilian-born") members[clan.n] = buildClanMembers(clan.n);
  const local = BEASTS.filter((b) => b.v === vid);
  const eraStart = (TIMELINE.find((t) => t.id === (eraId || "naruto")) || { from: 890 }).from;
  let beast = null;
  if (eraStart >= 927 && local.length && roll(3)) { const b = pick(local); beast = { id: b.id, name: b.name, tails: b.tails, nat: b.nat, stage: 0, rel: 0 }; }

  return {
    name: name || bornName(gender, clan.n), gender, village: vid, land: v.land, clan: clan.n, kg, eye, beast, era: eraId || "naruto",
    age: 0, rank: 0, rankName: (ERAS.find((e) => e.id === (eraId || "naruto")).ranks || RANKS)[0], specialty: null, natures: [], summon: null, sage: false, sageType: null,
    sixPaths: false, gates: 0, curse: 0, stats, health: 100, standing: 50, infamy: 0, ryo: rr(4000, 12000),
    jutsu: otsuBonusJutsu.slice(), otsu: otsuChakra, eyePaths: otsuEyePaths,
    titles: [], missions: 0, sMissions: 0, kills: 0, wins: 0, beastsSealed: [],
    dutyLog: {}, scouted: 0, summit: null, summitOpen: null, bench: null, booked: [],
    rogue: false, bingo: null, akatsuki: false, partner: null,
    team: null, sensei: null, rival: null, crush: null, spouse: null, kids: [],
    sibling: roll(55) ? (() => { const sg = roll(50) ? "m" : "f"; return { name: bornName(sg, clan.n), g: sg, alive: true }; })() : null,
    parents: { f: { name: bornName("m", clan.n), alive: true }, m: { name: givenName("f") + " " + (clan.n !== "Civilian-born" ? clan.n : pick(SURNAMES)), alive: true } },
    actions: 4, examCooldown: 0, chuninYears: 0, joninYears: 0, warYears: 0,
    gear: { weapon: null, armor: null }, perks: [], items: {}, guardBattles: 0,
    cheats: { god: false, infActions: false, oneShot: false },
    coalition: [], founded: null, pending: null, alive: true, cause: null, gradFails: 0,
    war: null, warTitles: [], defeated: [], pendingAmbush: null, mastery: {}, raid: null, destroyed: [], lineage: [], spoils: null,
    kages: {},
    rule: { built: [], allies: [], apprentice: null, successor: null },
    vdamage: {}, canRaze: [], razed: [], bounties: [],
    dead: [], reanimated: [], news: [], anbu: null, vil: null, retired: false, world: null,
    birthYear: 0, year: 0, line: {}, daimyo: {}, clanHeads: {}, broken: [], extinct: [], hunted: {}, clanMembers: members,
    roster: (ERAS.find((e) => e.id === (eraId || "naruto")).roster || []).slice(),
  };
}


export function P(L, txt, k = "n") { L.push({ txt, k }); }

/* set by core/know.js, which knows whose blood a technique needs */
export const GATE = { fit: null };
export function learn(c, L, name, why) {
  if (c.jutsu.includes(name)) return false;
  /* somebody else's blood. What you get instead is knowing what it looks like when it starts */
  if (GATE.fit && !GATE.fit(c, name)) { if ((c.counters || []).includes(name)) return false; c.counters = (c.counters || []).concat([name]); P(L, "You understand " + name + " now, and you will never do it: it needs blood you do not have. You know how it begins, and it will hurt you less from here on.", "g"); return false; }
  c.jutsu.push(name); P(L, why || "Learned " + name + ".", "e"); return true; }


/* how many natures this person can hold. most shinobi manage two, a strong jonin three.
   the ones the histories call complete — the Professor, the Copy Ninja — learn all five. */
export function natureCap(c) {
  if (c.polymath) return 5;
  let cap = 2;
  [3, 4, 5].forEach((n) => { if (NATURE_TIERS[n].ok(c)) cap = Math.max(cap, n); });
  return cap;
}

/* take a new nature by working at it rather than by being handed one */
export function trainNature(c, L) {
  const cap = natureCap(c);
  const base = NATURES.filter((n) => !c.natures.includes(n));
  if (!base.length) { P(L, "There are no basic natures left to take. You hold all five.", "n"); return; }
  const held = c.natures.filter((n) => NATURES.includes(n)).length;
  if (held >= cap) {
    P(L, "You cannot hold another yet. " + natureLine(c), "b");
    return;
  }
  /* each one after the first is markedly harder than the last — the fourth and fifth
     are the work of a decade, which is why so few names in the records hold them */
  const odds = cl(20 + c.stats.nin * 0.30 + c.stats.cha * 0.22 + c.stats.int * 0.12 - held * 16 + (c.polymath ? 15 : 0) + (c.natureTries || 0) * 5, 5, 84);
  if (roll(odds)) {
    const n = pick(base);
    c.natures.push(n);
    c.natureTries = 0;
    c.stats.nin = cl(c.stats.nin + rr(2, 5));
    P(L, "It took the whole year and it took. " + n + " Release is yours. That is " + (held + 1) + " natures now, and most people never get past one.", "e");
    if (held + 1 >= 5) {
      addTitle(c, "Master of Five Natures");
      newsItem(c, c.name + " is being called complete. All five nature transformations, held by one person, which almost nobody in the records has managed.", "BINGO BOOK", true);
      P(L, "All five. There is a very short list of people who have done this and everybody on it is remembered.", "e");
      powerShow(c, { stage: "five", head: "ALL FIVE", title: "Master of Five Natures", story: "Fire, wind, lightning, earth and water, and all of them answer you. The chakra paper does not know what to do: it burns, splits, crumples, crumbles and soaks through at once.", gains: [["Ninjutsu", 3]], unlock: ["Title: Master of Five Natures"].concat(KEKKEI_TOTA.filter((k) => !(c.natures || []).includes(k.n)).map((k) => k.n + " (Kekkei Tota) can now be forged")), next: "Fire, wind and earth can be forced into one shape: Dust Release, the Kekkei Tota. The training ground has it.", btn: "HOLD THEM ALL", btn2: null, dh: 0, k: "five" });
    } else if (held + 1 >= 3) {
      newsItem(c, c.name + " of " + (c.founded ? c.founded.name : vName2(c.village)) + " is fielding a third nature. The tower has taken an interest.", "THE VILLAGES");
    }
  } else {
    c.health = cl(c.health - rr(2, 6));
    c.natureTries = (c.natureTries || 0) + 1;
    P(L, pick([
      "A year of leaves that would not cut and water that would not climb. The nature did not take.",
      "You burned through the exercises and got nothing back but a headache that lasted into autumn.",
      "Close, twice. Both times it slipped. Nature transformation does not care how hard you tried.",
    ]), "b");
  }
}

export function assignNature(c, L) {
  const v = VILLAGES.find((x) => x.id === c.village);
  /* releases run in families. Your own clan passes on what is in its blood; an old clan leans hard towards its own */
  const kg = (c.myClan || {}).kg, mine = kg && c.kg === kg.name ? kg.nats || [] : []; if (mine.length) { mine.forEach((x, i) => { if (!c.natures.includes(x) && (i === (c.birthYear || 0) % mine.length || roll(55))) c.natures.push(x); }); const rel = kg.kind === "release" && (kg.stage || 0) >= 1 ? releaseOf(mine) : null; if (rel && !c.natures.includes(rel)) c.natures.push(rel); P(L, "The chakra paper reacts, and nobody at home is surprised. You have " + c.natures.join(" and ") + ".", "e"); return; }
  const line = (NATURE_OF[c.clan] || []).concat(NATURE_OF[(c.kin || {}).half] || []); const bag = [...NATURES, v.bias, v.bias, ...line, ...line, ...line];
  const n = pick(bag.filter((x) => !c.natures.includes(x)));
  if (n) { c.natures.push(n); P(L, "The chakra paper reacts. Your nature is " + n + " Release.", "e"); }
  if (c.kg && ADVANCED.includes(c.kg) && !c.natures.includes(c.kg)) { c.natures.push(c.kg); P(L, "Your bloodline burns through: " + c.kg + " awakens alongside it.", "e"); }
}

export function makeTeam(c, L) {
  const t = [];
  for (let i = 0; i < 2; i++) { const g = roll(50) ? "m" : "f"; t.push({ name: randName(g), gender: g, per: pick(PERS), rel: rr(45, 68), alive: true }); }
  c.team = t; ask("newCell", c);
  const sg = roll(50) ? "m" : "f"; c.sensei = { name: randName(sg), gender: sg, per: pick(PERS), rel: rr(45, 62), alive: true };
  P(L, TT(c, "squad") + " assignment: you, " + t[0].name + " (" + t[0].per + ") and " + t[1].name + " (" + t[1].per + ").", "g");
  P(L, "Your " + TT(c, "sensei") + " is " + c.sensei.name + ", " + c.sensei.per + " and unimpressed so far.", "g");
}

export function loss(c, L, who, info) {
  c.lostSomeone = (c.lostSomeone || 0) + 1;
  const e = c.eye;
  if (!e || e.t !== "Sharingan" || e.rinnegan || c.age < 6 || c.alive === false) return;
  /* a death this close always answers. the eye decides how. */
  const cz = { k: "loss", who, g: info && info.g, how: (info && info.how) || "killed" };
  if ((e.lv || 0) >= 3 && !e.mangekyo) { if (madaraHold(c, "mangekyo")) { eyeEdge(c, L, 20); return; } if (!c.canonId) { P(L, "Your eyes will not stop hurting. You keep seeing " + who + " as they were at the end.", "b"); ask("mangekyoLoss", c); return; } mangekyoOpen(c, L, cz); return; }
  if (!e.mangekyo && (e.lv || 0) < 3) {
    if (madaraHold(c, "brother1")) { eyeEdge(c, L, 20); return; }
    if (!(roll(!e.lv ? 100 : cz.how === "natural" ? 45 : 75) && eyeAwaken(c, L, cz))) eyeEdge(c, L, 40);
  }
}
