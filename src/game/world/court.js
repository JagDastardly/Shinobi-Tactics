/* Transmigrants, the feudal court, the roll */
import { lift } from "../core/grown.js";
import "../life/dilemmas.js"; /* load order: keep this line first */
import { BEASTS } from "../data/villages.js";
import { NAMED, NAMED_ERA, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { namedClan, namedVillage } from "./named.js";
import { AH, DEATH_HOW, DEATH_YEAR, TIMELINE, isGone, lvlOf } from "./calendar.js";
import { dossierV11 } from "./consequences.js";
import { GREAT_WARS, JUTSU_ORIGIN, KAGE_LINE, VILLAGE_FOUNDED, addTitle, cap, kageWordFor, namedName, namedTitle,
  villageExists } from "./kagelines.js";
import { CANON_HOSTS, vName2 } from "./incidents.js";
import { CANON_HEADS, ORDINALS } from "./village.js";
import { P, cl, learn, pick, roll, rr } from "../core/helpers.js";
import { CANON_STARTS, SQUADS } from "../life/starts.js";


/* ============================ THE TRANSMIGRANTS ============================ */
/* two brothers, argued over once, reborn into every generation since. one of them
   might be you, and the other one is always somewhere in the same lifetime. */
export const TRANSMIGRANTS = {
  ashura: { n: "Ashura Otsutsuki", d: "The younger son. He was given nothing and built it anyway, out of other people.",
    grants: ["Six Paths Sage Mode"], stats: { con: 12, cha: 14, tai: 8 },
    line: "You have always healed faster than you should, and people follow you for reasons neither of you can name." },
  indra: { n: "Indra Otsutsuki", d: "The elder son. He was given everything and it was still not the thing he wanted.",
    grants: ["Susanoo"], stats: { nin: 14, gen: 12, int: 8 },
    line: "Techniques come to you the first time you see them, and it has never once made you feel less alone." },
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
  addTitle(c, "Transmigrant of " + t.n.split(" ")[0]);
  const other = which === "ashura" ? "indra" : "ashura";
  c.rivalTrans = TRANSMIGRANTS[other].n.split(" ")[0];
  P(L, "Something older than your clan woke up in you this year. " + t.line, "e");
  P(L, "You are carrying the chakra of " + t.n + ". " + t.d + " Somewhere in this generation there is somebody carrying " + TRANSMIGRANTS[other].n + "'s, and the two of you will find each other.", "e");
  newsItem(c, "Something has woken in " + c.name + " that the temples have a word for and the villages do not. The old records call it transmigration.", "BINGO BOOK", true);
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
    (t.grants || []).forEach((j) => learn(c, L, j, "The chakra you are carrying finished what it started. " + j + "."));
    c.stats.cha = cl(c.stats.cha + 8);
  }
  if (c.age >= 18 && !c.transMet && roll(7)) {
    c.transMet = freshName(c, null);
    P(L, "You met somebody this year and neither of you could explain the recognition. They are carrying " + c.rivalTrans + "'s chakra. You will not be able to leave each other alone.", "e");
    newsItem(c, c.name + " and " + c.transMet + " have been seen together twice in a year, and the second time the ground did not survive it.", "BINGO BOOK");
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
  { id: "guard", n: "Captain of the Guard", d: "The daimyo's own protection detail. You are in the room for everything.", need: { rank: 4, standing: 55 }, favour: 12 },
  { id: "envoy", n: "Court Envoy", d: "Carry the daimyo's word between countries. Tedious, and you learn who owes what to whom.", need: { rank: 3, int: 60 }, favour: 9 },
  { id: "advisor", n: "Military Advisor", d: "The court has no idea how shinobi work. You explain it, slowly, for years.", need: { rank: 5, int: 75 }, favour: 16 },
];

export const DAIMYO_ACTS = [
  { id: "stipend", n: "Set the village stipend", d: "Every hidden village in your country is funded out of your treasury. Generous buys loyalty. Miserly buys resentment and a cheaper war." },
  { id: "tax", n: "Raise the land tax", d: "The farmers pay it and the merchants pass it on. Your treasury grows and so does the muttering." },
  { id: "appoint", n: "Appoint the Kage", d: "The village chooses and you sign. Or you do not sign, and they choose again." },
  { id: "court", n: "Hold court", d: "Petitions, disputes, executions. A day of it does more for your standing than a year of anything else." },
  { id: "levy", n: "Raise a standing army", d: "Samurai, not shinobi. Expensive, slow, and answerable to you alone." },
  { id: "decree", n: "Issue an edict", d: "Law across the whole country, whether the villages like it or not." },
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
      "A minister you barely know has been briefing against you all season. You found out from a servant.",
      "The merchant houses have written jointly about the tax. The letter is polite and it is a threat.",
      "A province stopped sending its share and sent an excuse instead.",
    ]), "b"); }
    else { ds.unrest = cl((ds.unrest || 20) - rr(5, 12)); P(L, "A good harvest, a quiet border and nothing on fire. The court is calm and the treasury is full.", "g"); }
  }
  if ((ds.unrest || 20) >= 80 && roll(22)) {
    P(L, "There were men in the corridor outside your chamber tonight. They were not yours.", "b");
    newsItem(c, "An attempt was made on the Daimyo of the " + ds.land + " in their own residence. The court is not saying by whom.", "THE COURTS", true);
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
          p2.name + " has stood down after " + (p2.age - 12) + " years on the roll. " + vName2(vid) + " is one jonin short and everybody under thirty noticed.",
          "After " + (p2.age - 12) + " years, " + p2.name + " has handed in the vest. " + vName2(vid) + " has not named a replacement yet.",
          p2.name + " is retiring from active duty at " + p2.age + ". The genin who trained under them are, by now, mostly jonin themselves.",
          "The Kage's office has confirmed " + p2.name + "'s retirement. " + (p2.age - 12) + " years on the roll ends with a desk, not a headstone, which counts as a good outcome.",
        ]), "THE VILLAGES");
      }
      continue;
    }
    if (roll(risk)) {
      list.splice(i, 1);
      if (roll(24)) {
        newsItem(c, pick([
          p2.name + ", " + p2.rank + " of " + vName2(vid) + ", has been struck off the roll. The Kage's office has not said which of the reasons it was.",
          vName2(vid) + " has quietly removed " + p2.name + " from the active roll. No cause was given and none was asked for.",
          p2.name + ", " + p2.rank + ", did not report for the spring muster. " + vName2(vid) + " has listed them as struck off.",
          "The roll at " + vName2(vid) + " is one " + p2.rank.toLowerCase() + " shorter. " + p2.name + " will not be replaced this season.",
        ]), "OBITUARIES");
      }
    }
  }
  /* and the Academy keeps feeding it */
  if (roll(80)) { const n = rr(1, 3); for (let i = 0; i < n; i++) list.push(makeVillager(c, "Academy Student")); }
  if (promoted.length && roll(45)) {
    if (promoted.length > 1 && roll(35)) {
      const lead = promoted[0];
      newsItem(c, promoted.length + " shinobi were raised in rank across " + vName2(vid) + " this season, " + lead.name + " to " + lead.rank + " among them.", "THE VILLAGES");
    } else {
      const p2 = pick(promoted);
      newsItem(c, pick([
        p2.name + " has been raised to " + p2.rank + " in " + vName2(vid) + " at " + p2.age + ".",
        vName2(vid) + " has raised " + p2.name + " to " + p2.rank + ". They are " + p2.age + ".",
        "The Kage's office has confirmed " + p2.name + "'s promotion to " + p2.rank + ", at " + p2.age + ", on schedule, for once.",
        p2.name + ", " + p2.age + ", is " + p2.rank + " now. Nobody outside their own squad will remember the ceremony.",
        "One more name for the " + p2.rank + " roll at " + vName2(vid) + ": " + p2.name + ", " + p2.age + ".",
      ]), "THE VILLAGES");
    }
  }
}


/* a full life, assembled from every table in the file that mentions them —
   so a dossier can never say something the world does not also say */
export const NAMED_ERA_ID = {};

(function () {
  const order = ["warring", "founding", "wars", "third", "interwar", "boruto"];
  Object.keys(NAMED_ERA || {}).forEach((k) => { NAMED_ERA_ID[k] = order[NAMED_ERA[k]] || null; });
})();

export function dossierLife(c, id, out) {
  out.life = ((c.lives || {})[id] || []).map((x) => ({ k: String(x.y), v: cap(x.t) + "." }));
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
  if (died && c.year >= died) add("Died", AH(died) + (DEATH_HOW[id] ? ": " + DEATH_HOW[id] : ""));
  else add("Status", isGone(c, id) ? "Unaccounted for" : "Alive as far as anybody knows");

  /* where they sat */
  const seats = [];
  Object.keys(KAGE_LINE || {}).forEach((vid) => {
    (KAGE_LINE[vid] || []).forEach((row, i) => { if (row.id === id) seats.push({ vid, i }); });
  });
  if (seats.length) {
    const vid = seats[0].vid;
    const ln = c.line && c.line[vid];
    const held = ln ? (ln.past || []).concat(ln.current ? [ln.current] : []).filter((k) => k.id === id) : [];
    add("The seat", held.length
      ? held.map((k) => k.name && k.from ? "Held " + kageWordFor(c, vid) + " " + k.from + "–" + (k.to != null ? k.to : "present") : "").filter(Boolean).join(", ")
      : "In the line of " + vName2(vid) + ", " + (c.year < (VILLAGE_FOUNDED[vid] || 890) ? "in a village not yet founded" : "not yet seated"));
  }

  /* who taught them and who they taught */
  Object.keys(SQUADS || {}).forEach((sid) => {
    const sq = SQUADS[sid];
    if (sq.sensei === n.name) add("Taught", (sq.mates || []).join(", ") + ": " + sq.n);
    if ((sq.mates || []).includes(n.name)) add("Taught by", sq.sensei + ", on " + sq.n);
  });

  /* what they carried */
  Object.keys(CANON_HOSTS).forEach((bid) => {
    (CANON_HOSTS[bid] || []).forEach((r2) => {
      if (r2.id === id || r2.n === n.name) {
        const bd = BEASTS.find((x) => x.id === +bid);
        add("Jinchuriki", "Carried the " + (bd ? bd.tails : bid) + "-Tails from " + AH(r2.from) + (r2.to ? " until " + AH(r2.to) : " onward"));
      }
    });
  });

  /* what they made */
  const made = Object.keys(JUTSU_ORIGIN).filter((j) => (JUTSU_ORIGIN[j].by || "").includes(n.name.split(" ")[0]));
  if (made.length) add("Made", made.map((j) => j + " (" + AH(JUTSU_ORIGIN[j].year) + ")").join(", "));
  if (n.sig) add("Known for", n.sig);

  /* their house */
  if (out.clan) {
    const heads = (CANON_HEADS[out.clan] || []).filter((h) => h.id === id);
    if (heads.length) add("Their house", "Head of the " + out.clan + (heads[0].from ? " from " + AH(heads[0].from) : "") + (heads[0].to ? " until " + AH(heads[0].to) : ""));
    else add("Their house", "Of the " + out.clan);
  }

  /* the wars they were alive for */
  /* only wars they could actually have been in — if we have no birth year, fall back to
     the era they belong to rather than claiming they fought in all of them */
  const eraRow = TIMELINE.find((t) => t.id === (NAMED_ERA_ID ? NAMED_ERA_ID[id] : null));
  const firstYear = born || (eraRow ? eraRow.from : null);
  const wars = GREAT_WARS.filter((g) => firstYear !== null && firstYear <= g.to && (!died || died >= g.from));
  if (wars.length) add("Wars", wars.map((g) => "the " + ORDINALS[g.no - 1] + (died && died >= g.from && died <= g.to ? " (died in it)" : "")).join(", "));

  /* what the book says about them right now */
  if (isGone(c, id)) add("The book", "Entry closed.");
  else if (lvlOf(c, id) >= 88) add("The book", "S-rank. Flee on sight.");
  else if (lvlOf(c, id) >= 75) add("The book", "A-rank. Approach with a jonin cell, or do not approach.");
  else add("The book", "Listed.");

  /* anything you did to them */
  if ((c.defeated || []).includes(n.name)) add("Between you", "You beat them and let them live.");
  if ((c.titles || []).some((t) => t === "Beat " + n.name)) add("Between you", "You killed them.");
  if ((c.reanimated || []).includes(id)) add("Between you", "You raised them, and they knew what had been done to them.");
  dossierLife(c, id, out);
  return out;
}
