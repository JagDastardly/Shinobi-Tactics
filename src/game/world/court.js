/* Transmigrants, the feudal court, the roll */
import { WINDOW } from "./figures.js";
import { lift } from "../core/grown.js";
import "../life/dilemmas.js"; /* load order: keep this line first */
import { tierOf } from "./book.js";
import { BEASTS, tailed } from "../data/villages.js";
import { NAMED, NAMED_ID_BY_NAME, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { namedClan, namedVillage } from "./named.js";
import { AH, BORN_YEAR, howDied, DEATH_YEAR, isGone, lvlOf } from "./calendar.js";
import { dossierV11 } from "./consequences.js";
import { GREAT_WARS, JUTSU_ORIGIN, KAGE_LINE, addTitle, cap, kageWordFor, namedName, namedTitle, villageExists } from "./kagelines.js";
import { CANON_HOSTS, hostRows, vName2 } from "./incidents.js";
import { CANON_HEADS, ORDINALS } from "./village.js";
import { P, cl, learn, pick, roll, rr } from "../core/helpers.js";
import { CANON_STARTS, SQUADS } from "../life/starts.js";
import { firstName } from "../core/text.js";


/* ============================ THE TRANSMIGRANTS ============================ */
/* two brothers, argued over once, reborn into every generation since. one of them
   might be you, and the other one is always somewhere in the same lifetime. */
export const TRANSMIGRANTS = {
  ashura: { n: "Ashura Otsutsuki", d: "The younger son of the Sage of the Six Paths. He was not talented, and people followed him because he asked for their help.",
    grants: ["Six Paths Sage Mode"], stats: { con: 12, cha: 14, tai: 8 },
    line: "You have always healed faster than other people, and others like to follow you." },
  indra: { n: "Indra Otsutsuki", d: "The elder son of the Sage of the Six Paths. He was a genius, and believed that power is all that one needs.",
    grants: ["Susanoo"], stats: { nin: 14, gen: 12, int: 8 },
    line: "You understand a technique the first time that you see it, and hardly anybody understands how you do it." },
};

/* the chakra decides, not you — but blood and bloodline weight it */
export function rollTransmigrant(c) {
  if (c.transmigrant) return null;
  const senjuish = c.clan === "Senju" || c.clan === "Uzumaki" || (c.kg === "Wood Release");
  const uchihaish = c.clan === "Uchiha" || (c.eye && c.eye.t === "Sharingan");
  if (!senjuish && !uchihaish && !roll(8)) return null;
  return senjuish ? "ashura" : uchihaish ? "indra" : roll(50) ? "ashura" : "indra";
}

export function awakenTransmigrant(c, L, which) {
  const t = TRANSMIGRANTS[which];
  if (!t || c.transmigrant) return;
  c.transmigrant = which;
  Object.entries(t.stats).forEach(([k, v]) => { c.stats[k] = cl(c.stats[k] + v); });
  addTitle(c, "Transmigrant of " + firstName(t.n));
  const other = which === "ashura" ? "indra" : "ashura";
  c.rivalTrans = firstName(TRANSMIGRANTS[other].n);
  P(L, "You have found out this year that you carry the chakra of somebody who died a thousand years ago. " + t.line, "e");
  P(L, "You carry the chakra of " + t.n + ". " + t.d.replace(/^The /, "He was the ").replace(/\. He was (?=a genius)/, ", ") + " Somewhere there is somebody who carries the chakra of " + TRANSMIGRANTS[other].n + ", and the two of you will meet.", "e");
  newsItem(c, "The temples say that " + c.name + " carries the chakra of somebody who died a thousand years ago. In the old books this is called transmigration.", "BINGO BOOK", true);
}

export function transmigrantTick(c, L) {
  if (!c.transmigrant) {
    if (c.age >= 12 && c.age <= 30 && roll(4)) {
      const which = rollTransmigrant(c);
      if (which) awakenTransmigrant(c, L, which);
    }
    return;
  }
  const t = TRANSMIGRANTS[c.transmigrant];
  if (c.age >= 20 && !c.transGrant && roll(9)) {
    c.transGrant = true;
    (t.grants || []).forEach((j) => learn(c, L, j, "You can use all of this old chakra now. " + j + "."));
    c.stats.cha = cl(c.stats.cha + 8);
  }
  if (c.age >= 18 && !c.transMet && roll(7)) {
    c.transMet = freshName(c, null);
    P(L, "You met somebody this year who seemed familiar to you at once. It is because this person carries the chakra of " + c.rivalTrans + ". The two of you will meet again and again.", "e");
    newsItem(c, c.name + " and " + c.transMet + " have fought twice in one year. The second time, a whole valley was destroyed.", "BINGO BOOK");
  }
}


/* the named figure the player *is*, if they chose one. you cannot hunt yourself. */
export const CANON_NAMED_ID = {
  naruto: "naruto", sasuke: "sasuke", sakura: "sakura", shikamaru: "shikamaru", neji: "neji", gaara: "gaara",
  kakashiY: "kakashiYoung", boruto: "boruto",
  /* the new playable women, so the game knows you cannot hunt, raise or be
     out-ranked by a second copy of yourself walking around the world */
  hinata: "hinata", ino: "ino", temari: "temari", saradaS: "sarada",
  hashirama: "hashirama", tobirama: "tobirama", hiruzen: "hiruzen", minatoK: "minato", madara: "madara",
  tsunadeK: "tsunade", kakashiK: "kakashi", narutoK: "narutoAdult",
};

export const playerNamedId = (c) => (c && c.canonId ? CANON_NAMED_ID[c.canonId] || null : null);

export const isPlayerNamed = (c, id) => !!id && playerNamedId(c) === id;


/* ============================ THE FEUDAL COURT ============================ */
/* above every hidden village sits a daimyo who signs its budget and never trains a day.
   the shinobi world runs on their money, and almost nobody in it can reach the seat. */
export const COURT_POSTS = [
  { id: "guard", n: "Captain of the Guard", d: "You lead the guards who protect the daimyo, and decide who gets close.", need: { rank: 4, standing: 55 }, favor: 12 },
  { id: "envoy", n: "Court Envoy", d: "You travel to other countries and speak there for the daimyo.", need: { rank: 3, int: 60 }, favor: 9 },
  { id: "advisor", n: "Military Advisor", d: "You explain to the court how shinobi work, and what they can and cannot do.", need: { rank: 5, int: 75 }, favor: 16 },
];

export const DAIMYO_ACTS = [
  { id: "stipend", n: "Set the village stipend", d: "The hidden villages in your country live on your money. If you pay well, they are loyal. If you do not, they are angry with you." },
  { id: "tax", n: "Raise the land tax", d: "You have more money then, and more people are angry with you." },
  { id: "appoint", n: "Appoint the Kage", d: "The village suggests somebody, and you have to agree." },
  { id: "court", n: "Hold court", d: "You listen to petitions and settle quarrels for a whole day, and people like you more for it." },
  { id: "levy", n: "Raise a standing army", d: "Samurai, and not shinobi. They are expensive and slow, but they only obey you." },
  { id: "decree", n: "Issue an edict", d: "A law for the whole country. The villages have to obey it as well." },
];

export function daimyoTick(c, L) {
  if (!c.daimyoSeat) return;
  const ds = c.daimyoSeat;
  const income = Math.round(rr(180000, 420000) * (1 + (ds.tax || 0) * 0.35));
  c.ryo += income;
  ds.years = (ds.years || 0) + 1;
  /* the court is never entirely still */
  if (roll(14)) {
    const bad = roll(50);
    if (bad) { ds.unrest = cl((ds.unrest || 20) + rr(5, 14)); P(L, pick([
      "A minister has been telling everybody for months that you rule badly. You heard about it from a servant.",
      "The merchants have written to you about the tax. They will move to another country if it stays like this.",
      "One of the provinces has not paid its taxes this year.",
    ]), "b"); }
    else { ds.unrest = cl((ds.unrest || 20) - rr(5, 12)); P(L, "The harvest was good, and it was quiet at the border. There is enough money, and nobody at court is complaining.", "g"); }
  }
  if ((ds.unrest || 20) >= 80 && roll(22)) {
    P(L, "Strangers got into the residence tonight to kill you, and the guards stopped them. Too many people are angry with you.", "b");
    newsItem(c, "Somebody has tried to kill the Daimyo of the " + ds.land + ". The court does not say who it was.", "THE COURTS", true);
    ds.unrest = cl(ds.unrest - 20);
    c.health = cl(c.health - rr(8, 20));
  }
}


/* ============================ THE PEOPLE ON THE ROLL ============================ */
/* a village is not a number per rank. it is people with names, ages and power,
   who get promoted when they earn it and mostly do not. */
export const ROLL_RANKS = ["Academy Student", "Genin", "Chunin", "Special Jonin", "Jonin", "Jonin Commander"];

/* Jonin's age floor used to sit at 30 flat, which quietly ruled out the exact thing the
   game's own canon starts brag about — "Jonin at thirteen, your father's name around
   your neck" is Kakashi's actual pitch at character creation. The power threshold (82)
   is still the real gate; dropping the age floor just stops blocking the outlier who
   clears it early, the way the fiction always said was possible. */
export const ROLL_GATE = { "Academy Student": { age: 12, pw: 17 }, "Genin": { age: 15, pw: 28 }, "Chunin": { age: 20, pw: 42 }, "Special Jonin": { age: 24, pw: 53 }, "Jonin": { age: 30, pw: 66 } };

export function makeVillager(c, rank) {
  const idx = Math.max(0, ROLL_RANKS.indexOf(rank));
  const base = [8, 14, 20, 26, 30, 40][idx] || 14;
  return {
    id: "v" + Math.random().toString(36).slice(2, 8),
    name: freshName(c, null),
    rank, age: base + rr(0, 9),
    pw: [10, 26, 42, 52, 60, 70][idx] + rr(-5, 6),
    born: c.year - (base + rr(0, 9)),
  };
}

export function seedRoll(c, vid) {
  const out = [];
  const shape = [["Academy Student", 10], ["Genin", 9], ["Chunin", 10], ["Special Jonin", 6], ["Jonin", 7]];
  shape.forEach(([r, n]) => { for (let i = 0; i < n; i++) out.push(makeVillager(c, r)); });
  return out;
}

/* the roll ages, promotes rarely, and loses people */
export function rollTick(c, L) {
  /* there is no roll before there is a village. in the clan eras nobody is being
     "raised to Chunin in Konohagakure" because neither the rank nor the place exists. */
  if (!villageExists(c, c.village)) return;
  if (eraOf(c).hideVillages) return;
  if (!c.roll) c.roll = {};
  const vid = c.village;
  if (!c.roll[vid]) c.roll[vid] = seedRoll(c, vid);
  const list = c.roll[vid];
  const promoted = [];
  list.forEach((p2) => {
    p2.age += 1;
    lift(p2, p2.age < 30 ? rr(1, 4) : p2.age < 45 ? rr(0, 2) : 0, p2.age);
    const gate = ROLL_GATE[p2.rank];
    const next = ROLL_RANKS[ROLL_RANKS.indexOf(p2.rank) + 1];
    if (gate && next && p2.age >= gate.age && p2.pw >= gate.pw) {
      /* rare on purpose: the roll above them is not empty and nobody is owed anything */
      /* a village promotes when it is short. hard when the rank above is full,
         much easier when it is not — which is how a roll keeps its shape for a century. */
      const TARGET = { "Genin": 16, "Chunin": 18, "Special Jonin": 8, "Jonin": 8, "Jonin Commander": 2 };
      const have = list.filter((x) => x.rank === next).length;
      const want = TARGET[next] || 8;
      const need = Math.max(0.5, Math.min(3.2, want / Math.max(1, have)));
      const base2 = next === "Jonin" ? 12 : next === "Special Jonin" ? 16 : next === "Chunin" ? 24 : 36;
      if (roll(cl(base2 * need, 2, 70))) { p2.rank = next; promoted.push(p2); }
    }
  });
  /* attrition: the field, age, and people who simply leave */
  for (let i = list.length - 1; i >= 0; i--) {
    const p2 = list[i];
    const risk = (p2.rank === "Genin" ? 1.6 : p2.rank === "Chunin" ? 2.0 : 1.1) * (c.war ? 2.2 : 1) + (p2.age > 58 ? 4 : 0);
    /* somebody who never makes chunin leaves the register in their thirties */
    const stalled = (p2.rank === "Genin" || p2.rank === "Academy Student") && p2.age >= 30 && roll(22);
    if (stalled) { list.splice(i, 1); continue; }
    /* people get old and stop. a roll of eighty-year-old jonin is not a village. */
    if (p2.age >= 58 && roll((p2.age - 56) * 6)) {
      list.splice(i, 1);
      if (p2.rank === "Jonin" && roll(30)) {
        newsItem(c, pick([
          p2.name + ", a Jonin of " + vName2(vid) + ", has retired at " + p2.age + ", after " + (p2.age - 12) + " years as a shinobi.",
          p2.name + ", a Jonin of " + vName2(vid) + ", has retired at " + p2.age + ". Many Jonin of today learned from " + firstName(p2.name) + ".",
        ]), "THE VILLAGES");
      }
      continue;
    }
    if (roll(risk)) {
      list.splice(i, 1);
      const foe = c.war ? c.war.name : null;
      if (p2.rank !== "Academy Student" && roll(foe ? 24 : 12)) newsItem(c, p2.name + ", a " + p2.rank + " of " + vName2(vid) + ", was killed " + (foe ? "in " + foe.replace(/^The /, "the ") : "on a mission") + " at the age of " + p2.age + ".", "OBITUARIES");
    }
  }
  /* and the Academy keeps feeding it */
  if (roll(80)) { const n = rr(1, 3); for (let i = 0; i < n; i++) list.push(makeVillager(c, "Academy Student")); }
  /* only what people talk about: somebody becomes a Jonin */
  const up = promoted.filter((p2) => p2.rank === "Jonin" || p2.rank === "Jonin Commander");
  if (up.length && roll(40)) newsItem(c, (up.length === 1 ? up[0].name + " is " + (up[0].rank === "Jonin" ? "a Jonin" : "the Jonin Commander") + " of " + vName2(vid) + " now, at the age of " + up[0].age : up.map((p2) => p2.name).slice(0, 3).join(", ").replace(/, ([^,]+)$/, " and $1") + " are Jonin of " + vName2(vid) + " now") + ".", "THE VILLAGES");
}


/* a full life, assembled from every table in the file that mentions them —
   so a dossier can never say something the world does not also say */
export function dossierLife(c, id, out) {
  out.life = ((c.lives || {})[id] || []).filter((x) => x.k === "wed" || /carried off the field|as the commander of/.test(x.t)).map((x) => ({ k: String(x.y), v: cap(x.t) + "." }));
  try { dossierV11(c, id, out); } catch (e) { /* a file with a page missing is still a file */ }
}

export function dossier(c, id) {
  const n = NAMED[id];
  if (!n) return null;
  const out = { id, name: namedName(c, id), title: namedTitle(c, id), lvl: lvlOf(c, id), desc: n.desc,
    village: namedVillage(id), clan: namedClan(id), sig: n.sig, lines: [] };
  const add = (k, v) => { if (v) out.lines.push({ k, v }); };

  /* born, died */
  const cs = (CANON_STARTS || []).find((x) => x.id === id);
  const born = cs && cs.born ? cs.born : null;
  const died = DEATH_YEAR[id];
  if (born) add("Born", AH(born) + (died && c.year >= died ? ", and was " + (died - born) + " when they died" : c.year >= born ? ", making them " + (c.year - born) + " now" : ""));
  if (died && c.year >= died) add("Died", AH(died) + (howDied(c, id) ? ": " + howDied(c, id) : ""));
  else if (isGone(c, id)) add("Now", "Nobody knows where they are");

  /* where they sat */
  const seats = [];
  Object.keys(KAGE_LINE || {}).forEach((vid) => {
    (KAGE_LINE[vid] || []).forEach((row, i) => { if (row.id === id) seats.push({ vid, i }); });
  });
  if (seats.length) {
    const vid = seats[0].vid;
    const ln = c.line && c.line[vid];
    const held = ln ? (ln.past || []).concat(ln.current ? [ln.current] : []).filter((k) => k.id === id) : [];
    /* who will hold it one day is not written down anywhere */
    if (held.length) add("Office", held.map((k) => k.name && k.from ? kageWordFor(c, vid) + (k.to != null && k.to <= c.year ? " from " + k.from + " to " + k.to : " since " + k.from) : "").filter(Boolean).join(", "));
  }

  /* who taught them and who they taught */
  Object.keys(SQUADS || {}).forEach((sid) => {
    const sq = SQUADS[sid], from = Math.max(0, ...(sq.mates || []).map((m) => BORN_YEAR[NAMED_ID_BY_NAME[m]] || 0)) + 12; if (c.year < from) return; /* they are not a squad yet */
    if (sq.sensei === n.name) add("Taught", (sq.mates || []).join(", ").replace(/, ([^,]+)$/, " and $1") + ", in " + sq.n);
    if ((sq.mates || []).includes(n.name)) add("Taught by", sq.sensei + ", in " + sq.n);
  });

  /* what they carried */
  Object.keys(CANON_HOSTS).forEach((bid) => {
    hostRows(c, bid).forEach((r2) => {
      if ((r2.id === id || r2.n === n.name) && r2.from <= c.year) {
        const bd = BEASTS.find((x) => x.id === +bid);
        add("Jinchuriki", "Host of the " + tailed(bd && bd.tails) + " " + (r2.to && r2.to <= c.year ? "from " + r2.from + " to " + r2.to : "since " + r2.from));
      }
    });
  });

  /* what they made */
  const made = Object.keys(JUTSU_ORIGIN).filter((j) => (JUTSU_ORIGIN[j].by || "").includes(n.name) && JUTSU_ORIGIN[j].year <= c.year);
  if (made.length) add("Invented", made.map((j) => j + ", in " + JUTSU_ORIGIN[j].year).join("; "));
  if (n.sig) add("Known for", n.sig);

  /* their house */
  if (out.clan) {
    const heads = (CANON_HEADS[out.clan] || []).filter((h) => h.id === id);
    const h = heads[0]; if (h && (h.from || 0) <= c.year) add("Clan", "Head of the " + out.clan + (h.to && h.to <= c.year ? (h.from ? " from " + h.from + " to " + h.to : " until " + h.to) : h.from ? " since " + h.from : ""));
  }

  /* the wars they were alive for */
  const firstYear = born || (WINDOW[id] ? WINDOW[id][0] : null);
  const wars = GREAT_WARS.filter((g) => g.from <= c.year && firstYear !== null && firstYear + 10 <= g.to && (!died || died >= g.from));
  if (wars.length) add("Wars", wars.map((g) => "the " + ORDINALS[g.no - 1] + (died && died <= c.year && died >= g.from && died <= g.to ? " (died in it)" : "")).join(", "));

  /* what the book says about them right now */
  if (!isGone(c, id)) add("Bingo Book", { S: "S-rank. Nobody should fight them alone.", A: "A-rank. Only a squad of Jonin should attack them.", B: "B-rank. A Jonin can deal with them.", C: "C-rank. A Chunin can deal with them." }[tierOf(lvlOf(c, id))]);

  /* anything you did to them */
  if ((c.defeated || []).includes(n.name)) add("Between you", "You beat them and let them live.");
  if ((c.titles || []).some((t) => t === "Beat " + n.name)) add("Between you", "You killed them.");
  if ((c.reanimated || []).includes(id)) add("Between you", "You raised them, and they knew what had been done to them.");
  dossierLife(c, id, out);
  return out;
}
