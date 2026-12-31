/* Random rolls, stats, ranks, making a character */
import { ART } from "../data/art.js";
import { PATCHES } from "../data/patches.js";
import "../data/lore.js"; /* load order: keep this line first */
import { ask, gearBonus } from "../systems/registry.js";
import { aheadOf, mostAt } from "./grown.js";
import { BEASTS, CLANS, VILLAGES, clansIn } from "../data/villages.js";
import { MOVES, NATURES } from "../data/jutsu.js";
import { ERAS, TT, newsItem } from "../data/shinobi.js";
import { TIMELINE } from "../world/calendar.js";
import { addTitle } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { buildClanMembers } from "../world/village.js";
import { F_NAMES, M_NAMES, PERS, SURNAMES } from "../data/lore.js";
import { KEKKEI_TOTA, eyeAwaken, eyeEdge, madaraHold, mangekyoOpen, powerShow } from "../powers/eyes.js";
import { fxOf } from "./growth.js";
import { namesHere, world } from "./home.js";
import { basic, lateCap, lateOdds, paperLine, settleBirth, showBirth } from "./affinity.js";
import { calledAs } from "./text.js";
import { isTaken, own } from "./ids.js";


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

/* in a life with cultures, six of ten people have a name that is usual where they live */
const called = (g) => { const h = namesHere(g); return h && roll(60) ? h : g === "f" ? F_NAMES : M_NAMES; };
/* the names of the people around you (systems/roots.js keeps the list). Nobody new gets one of them, or two people would share a page */
let inUse = new Set(), firsts = new Set(); export const setInUse = (s) => { inUse = new Set(s); firsts = new Set([...s].map((n) => calledAs(n))); };
/* a name that has been given is taken at once, also by somebody who came along in the same year */
export const takeName = (n0) => { const n = own(n0); if (n) { inUse.add(n); firsts.add(calledAs(n)); } return n; };
/* the first name of somebody around you is only used again when nothing else comes up */
const again = (n, i) => !n || (i < 60 && (inUse.has(n) || isTaken(n))) || (i < 16 && firsts.has(calledAs(n)));
export const randName = (g) => { let n = ""; for (let i = 0; again(n, i); i++) n = pick(called(g)) + " " + pick(SURNAMES); return takeName(n); };

export const givenName = (g, avoid) => {
  const pool = called(g).filter((n) => !avoid || !avoid.includes(n)), free = pool.filter((n) => !firsts.has(n));
  return pick(free.length ? free : pool.length ? pool : g === "f" ? F_NAMES : M_NAMES);
};
/* a first name with the name of a family or a clan, not yet used around you */
export const clanName = (g, sur) => { let n = ""; for (let i = 0; again(n, i); i++) n = givenName(g) + " " + sur; return takeName(n); };

/* everybody whose name would be confusing a second time: the street, the slate at the harbor, the two who serve under you, and whoever has left */
const around = (c) => [].concat((c.folk || {}).list || [], ((c.reg || {}).list || []).map((x) => ({ name: x.n })), (c.cmd || {}).team || [], c.gone || [], c.sensei || [], c.sibling || [], c.crush || [], c.students || [], Object.values((c.court || {}).folk || {}));
export const takenGiven = (c) => [calledAs(c.name)].concat(around(c).map((p) => calledAs((p || {}).name || ""))).concat((c.kids || []).map((k) => calledAs(k.name))).concat(c.spouse ? [calledAs(c.spouse.name)] : []);

/* the name of somebody new who is going to be close to you: nobody else around you is called that */
export const newName = (c, g, also) => { const no = takenGiven(c).concat((also || []).concat(c.team || [], c.child && c.child.friend ? [c.child.friend] : [], c.child && c.child.foe ? [c.child.foe] : [], c.rival ? [c.rival] : []).map((p) => calledAs(p.name || ""))); let n = randName(g); for (let i = 0; i < 12 && no.includes(calledAs(n)); i++) n = randName(g); return n; };

/* born into a clan means you carry its name */
export const bornName = (g, clan) => takeName(givenName(g) + " " + (clan && clan !== "Civilian-born" ? clan : pick(SURNAMES)));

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

/* somebody who carries a tailed beast has its chakra as well */
export const maxCK = (c) => Math.round((45 + c.stats.cha * 1.4 + c.stats.con * 0.5) * (c.beast ? 1.35 : 1) + gearVal(c, "ck"));


export function newChar(name, gender, vid, clanName, eraId, otsuEye) { /* from: the version in which the life begins, for reports */
  const v = VILLAGES.find((x) => x.id === vid), cult = { v: 1, vid }; world({ cult, art: ART }); /* who lives here, from the first name on */
  let clan;
  if (clanName === "__random") {
    const pool = clansIn(vid);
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
    from: PATCHES[0].v, name: name || bornName(gender, clan.n), gender, village: vid, cult, land: v.land, clan: clan.n, kg, eye, beast, era: eraId || "naruto",
    age: 0, rank: 0, rankName: (ERAS.find((e) => e.id === (eraId || "naruto")).ranks || RANKS)[0], specialty: null, natures: [], summon: null, sage: false, sageType: null,
    sixPaths: false, gates: 0, curse: 0, stats, health: 100, standing: 50, infamy: 0, ryo: rr(4000, 12000),
    jutsu: otsuBonusJutsu.slice(), jl: {}, otsu: otsuChakra, eyePaths: otsuEyePaths,
    titles: [], missions: 0, sMissions: 0, kills: 0, wins: 0, beastsSealed: [],
    dutyLog: {}, scouted: 0, summit: null, summitOpen: null, bench: null, booked: [],
    rogue: false, bingo: null, akatsuki: false, partner: null,
    team: null, sensei: null, rival: null, crush: null, spouse: null, kids: [],
    sibling: roll(55) ? (() => { const sg = roll(50) ? "m" : "f"; return { name: bornName(sg, clan.n), g: sg, alive: true }; })() : null,
    parents: { f: { name: bornName("m", clan.n), alive: true }, m: { name: bornName("f", clan.n), alive: true } },
    actions: 4, examCooldown: 0, chuninYears: 0, joninYears: 0, warYears: 0,
    gear: { weapon: null, armor: null }, perks: [], items: {}, guardBattles: 0,
    cheats: { god: false, infActions: false, oneShot: false },
    art: ART, hist: 2, homeland: vid, coalition: [], founded: null, pending: null, alive: true, cause: null, gradFails: 0,
    war: null, warTitles: [], defeated: [], pendingAmbush: null, mastery: {}, raid: null, destroyed: [], lineage: [], spoils: null,
    kages: {},
    rule: { built: [], allies: [], apprentice: null, successor: null },
    vdamage: {}, canRaze: [], razed: [], bounties: [],
    dead: [], reanimated: [], news: [], anbu: null, vil: null, retired: false, world: null,
    birthYear: 0, year: 0, line: {}, daimyo: {}, clanHeads: {}, broken: [], extinct: [], hunted: {}, clanMembers: members,
    roster: [],
  };
}


/* the log of the life that is being played. Whoever plays on as an heir has the lives before in the same log, above the line */
export const ownLog = (log) => { let i = log.length - 1; while (i >= 0 && !/^\u2014{4,}$/.test(log[i].txt || "")) i -= 1; return i < 0 ? log : log.slice(i + 1); };
export function P(L, txt, k = "n") { L.push({ txt, k }); }

/* set by core/know.js, which knows whose blood a technique needs */
export const GATE = { fit: null, eye: null };
export function learn(c, L, name, why) {
  if (c.jutsu.includes(name)) return false;
  /* somebody else's blood. What you get instead is knowing what it looks like when it starts */
  if (GATE.fit && !GATE.fit(c, name)) { if ((c.counters || []).includes(name)) return false; c.counters = (c.counters || []).concat([name]); P(L, "You understand " + name + " now, and you will never do it: it needs " + (GATE.eye && GATE.eye(name) ? "eyes" : "blood") + " that you do not have. You know how it begins, and it will hurt you less from here on.", "g"); return false; }
  c.jutsu.push(name); P(L, why || "Learned " + name + ".", "e"); return true; }


/* ---- the releases ---- what somebody is born with, and what can be learned later: core/affinity.js */
const wide = (c) => fxOf(c).rel || 0;
export const natureCap = (c) => (c.polymath ? 5 : Math.min(5, basic(c.inborn || c.natures).length + lateCap(c, wide(c))));
export const natureOdds = (c) => lateOdds(c, wide(c));
/* what stands in the way of learning one, or null */
export function natureBlock(c) {
  if (basic(c.natures).length >= 5) return "You have all five"; if (!(c.natures || []).length) return "After the chakra paper, at eight"; const max = lateCap(c, wide(c)), had = (c.lateNats || []).length;
  if ((c.traits || []).some((t) => t.id === "pure")) return "Your chakra only ever does one thing"; return had < max ? null : max === 0 ? "From Jonin, or Ninjutsu at B" : max === 1 ? "A second one needs Kage rank, a three-tomoe Sharingan, or Ninjutsu and Chakra at A" : max === 2 ? "A third one needs Ninjutsu, Chakra and Control at S" : "You have learned as many as anybody can";
}
/* learn a release you were not born with. Slow, and it does not always take */
export function trainNature(c, L) {
  settleBirth(c); const no = natureBlock(c); if (no) { P(L, "You cannot learn another release now. " + no + ".", "b"); return; }
  const left = NATURES.filter((n) => !c.natures.includes(n)), n = left.includes(c.relAim) ? c.relAim : pick(left);
  if (roll(natureOdds(c))) {
    c.natures.push(n); c.lateNats = (c.lateNats || []).concat([n]); c.natureTries = 0; delete c.relAim; c.stats.nin = cl(c.stats.nin + rr(2, 5)); const all = basic(c.natures).length;
    P(L, "You have learned " + n + " Release. You were not born with it, so it will always be a little weaker than " + joinWords(c.inborn) + ", and your children will not have it from you.", "e");
    if (all >= 5) {
      addTitle(c, "Master of Five Natures");
      newsItem(c, c.name + " can use all five releases. Almost nobody in the records has managed that.", "BINGO BOOK", true);
      powerShow(c, { stage: "five", head: "ALL FIVE", title: "Master of Five Natures", story: "You were born with " + joinWords(c.inborn) + " and learned the rest. Tonight you lit a lamp, blew it out, and lit it again with lightning, and nobody was there to see it.", gains: [["Ninjutsu", 3]], unlock: ["Title: Master of Five Natures"].concat(KEKKEI_TOTA.filter((k) => !(c.natures || []).includes(k.n)).map((k) => k.n + " (Kekkei Tota) can now be forged")), next: "Fire, wind and earth can be forced into one shape: Dust Release, the Kekkei Tota. The training ground has it.", btn: "GO ON", btn2: null, dh: 0, k: "five" });
    } else if (all >= 4) newsItem(c, c.name + " of " + (c.founded ? c.founded.name : vName2(c.village)) + " has been seen using a fourth release. The Kage's office has taken an interest.", "THE VILLAGES");
  } else {
    c.health = cl(c.health - rr(2, 6)); c.natureTries = (c.natureTries || 0) + 1; c.relAim = n;
    P(L, pick(["You worked on " + n + " Release all year, and it did not take. The next try is a little easier.", "You practiced " + n + " Release until your hands shook. Nothing came of it but a headache that lasted into the autumn. The next try is a little easier.", "You were close to " + n + " Release twice this year, and lost it both times. The next try is a little easier."]), "b");
  }
}
const joinWords = (l) => (l.length < 2 ? (l[0] || "what you have") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
/* the chakra paper, at eight: what you were born with shows itself */
export function assignNature(c, L) { if (showBirth(c).length) P(L, paperLine(c), "e"); }

export function makeTeam(c, L) {
  const t = [];
  for (let i = 0; i < 2; i++) { const g = roll(50) ? "m" : "f"; t.push({ name: newName(c, g, t), gender: g, per: pick(PERS), rel: rr(45, 68), alive: true }); }
  c.team = t; ask("newCell", c); ask("squadOfThree", c);
  const sg = roll(50) ? "m" : "f"; c.sensei = { name: newName(c, sg, t), gender: sg, per: pick(PERS), rel: rr(45, 62), alive: true };
  P(L, TT(c, "squad") + " assignment: you, " + t[0].name + " (" + t[0].per + ") and " + t[1].name + " (" + t[1].per + ").", "g");
  P(L, "Your " + TT(c, "sensei") + " is " + c.sensei.name + ", " + c.sensei.per + " and unimpressed so far.", "g");
}

export function loss(c, L, who, info) {
  c.lostSomeone = (c.lostSomeone || 0) + 1;
  const e = c.eye;
  if (!e || e.t !== "Sharingan" || e.rinnegan || c.age < 6 || c.alive === false) return;
  e.mild = info && info.how === "natural" ? c.lostSomeone : 0; /* somebody who died in bed: systems/eyeHeart.js */
  /* a death this close always answers. the eye decides how. */
  const cz = { k: "loss", who, g: info && info.g, how: (info && info.how) || "killed", ...(info && info.now !== undefined ? { foe: info.foe, now: info.now } : {}) };
  if ((e.lv || 0) >= 3 && !e.mangekyo) { if (madaraHold(c, "mangekyo")) { eyeEdge(c, L, 20); return; } if (!c.canonId) { P(L, "Your eyes will not stop hurting. You keep seeing " + who + " as they were at the end.", "b"); ask("mangekyoLoss", c); return; } mangekyoOpen(c, L, cz); return; }
  if (!e.mangekyo && (e.lv || 0) < 3) {
    if (madaraHold(c, "brother1")) { eyeEdge(c, L, 20); return; }
    if (!(roll(!e.lv ? 100 : cz.how === "natural" ? 45 : cz.how === "front" ? 88 : 75) && eyeAwaken(c, L, cz))) eyeEdge(c, L, 40);
  }
}
