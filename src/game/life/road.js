/* The Road: life as a missing-nin */
import "./destinations.js"; /* load order: keep this line first */
import { newsItem } from "../data/shinobi.js";
import { becauseOf } from "./destinations.js";
import { greatWarAt, villageExists } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { P, cl, money, pick, power, roll, rr } from "../core/helpers.js";

/* ---------- The Road: a missing-nin's life, and the way back ----------
   One place for everything a missing-nin does, the people left behind, and three ways home
   that move with what you do. Every number on the screen is one of these. */
export const ROAD_TOWNS = ["Tanzaku Town", "Otafuku Gai", "Shukuba Town", "the harbour at Degarashi"];

export const ROAD_FAVOURS = 5;

export const ROAD_CAUSE = 3;

export function roadOf(c) {
  if (!c.road) c.road = { favours: 0, favourYear: null, paid: 0, cause: 0, causeYear: null, word: {}, fam: 55 };
  if (!c.road.word) c.road.word = {};
  return c.road;
}

export const roadHome = (c) => (c.v13m && c.v13m.vid) || c.village;

/* the towns that know your face now, worst first, and the one you still work out of */
export const roadClosed = (c) => ROAD_TOWNS.slice(0, (c.infamy || 0) >= 75 ? 3 : (c.infamy || 0) >= 50 ? 2 : (c.infamy || 0) >= 25 ? 1 : 0);

export const roadTown = (c) => ROAD_TOWNS[roadClosed(c).length];

/* the debt is your bounty: the price on you, paid back into the treasury of the village that set it */
export const roadOwed = (c) => Math.max(100000, Math.round((c.bounty || 0) / 1000) * 1000);

export function roadHomeAtWar(c) {
  const v = roadHome(c); const W = c.world || {};
  return !!greatWarAt(c.year) || (W.wars || []).some((w) => w.years > 0 && (w.a === v || w.b === v));
}

export function roadPaths(c) {
  const R = c.road || {}; const owed = roadOwed(c);
  return [
    { k: "pardon", n: "Pardon", have: R.favours || 0, need: ROAD_FAVOURS, f: Math.min(1, (R.favours || 0) / ROAD_FAVOURS), what: "the favours" },
    { k: "debt", n: "Debt", have: Math.min(R.paid || 0, owed), need: owed, money: true, f: Math.min(1, (R.paid || 0) / owed), what: "the debt" },
    { k: "cause", n: "A greater cause", have: R.cause || 0, need: ROAD_CAUSE, f: Math.min(1, (R.cause || 0) / ROAD_CAUSE), what: "the war" },
  ];
}

export const roadBest = (c) => roadPaths(c).reduce((a, p) => (p.f > a.f ? p : a));

/* what the village says to an envoy: long odds alone, better the further down any road home you are, certain at the end of one */
export const pardonOdds = (c) => (roadBest(c).f >= 1 ? 100 : cl(25 - (c.infamy || 0) * 0.35 + c.stats.int * 0.2 + roadBest(c).f * 55, 2, 90));

export const pardonWord = (o) => (o >= 100 ? "They are ready to take you back." : o >= 70 ? "They are likely to say yes." : o >= 45 ? "It could go either way." : o >= 20 ? "It could go either way, mostly no." : "They would almost certainly say no.");

export function roadBlocked(c) {
  if (c.akatsuki) return "You would have to leave the Akatsuki first.";
  if (c.canonId === "madara") return "This story does not go home.";
  if (!villageExists(c, roadHome(c))) return "There is no village left to go home to.";
  return null;
}

/* how likely somebody sees you near home, in words, from your notoriety and the state of the border */
export const roadSeen = (c) => cl(12 + (c.infamy || 0) * 0.4 + (roadHomeAtWar(c) ? 15 : 0), 5, 80);

export const roadSeenWord = (c) => { const s = roadSeen(c); return s < 25 ? "unlikely to be seen" : s < 50 ? "they may notice you" : "they are watching the road"; };

/* each action: can it happen, does it cost the year an action, and what it does */
export const ROAD_ACTS = {
  word: {
    cost: false,
    can: (c, who) => roadOf(c).word[who] !== c.year,
    go: (c, L, who) => {
      const R = roadOf(c); R.word[who] = c.year;
      if (who === "squad") { (c.team || []).forEach((t) => { if (t.alive) t.rel = cl(t.rel + rr(3, 7)); }); P(L, "You sent word to your old squad through a courier who owes you. It said you were alive, and nothing else.", "n"); }
      if (who === "family") { R.fam = cl(R.fam + rr(4, 8)); P(L, "You sent word home. No return address. Somebody will read it twice.", "n"); }
      if (who === "apprentice") {
        const f = c.folk && c.folk.list.find((x) => x.role === "apprentice" && x.alive !== false);
        if (f) { f.bond = cl(f.bond + rr(3, 7)); P(L, "You left a note where " + f.name + " trains: three lines on their footwork. They will know who it is from.", "n"); }
      }
    },
  },
  sensei: {
    cost: true,
    can: (c) => !!(c.sensei && c.sensei.alive) && roadOf(c).word.sensei !== c.year,
    go: (c, L) => {
      roadOf(c).word.sensei = c.year;
      c.sensei.rel = cl(c.sensei.rel + rr(8, 14));
      P(L, "You found " + c.sensei.name + " at the old training ground before dawn. They did not raise the alarm. They did not say much either.", "g");
      if (roll(roadSeen(c))) {
        c.infamy = cl((c.infamy || 0) + 3);
        P(L, "Somebody saw you when you left the place, and can describe you.", "b");
        newsItem(c, c.name + " was seen near " + vName2(roadHome(c)) + " before dawn. The village has not said who they came to see.", "BINGO BOOK");
      }
    },
  },
  favour: {
    cost: true,
    can: (c) => !roadBlocked(c) && roadOf(c).favourYear !== c.year && (roadOf(c).favours || 0) < ROAD_FAVOURS,
    go: (c, L) => {
      const R = roadOf(c); R.favourYear = c.year;
      const V = vName2(roadHome(c));
      if (roll(cl(45 + power(c) * 0.4, 25, 92))) {
        R.favours = Math.min(ROAD_FAVOURS, (R.favours || 0) + 1);
        P(L, pick([
          "You cleared the rockfall off " + V + "'s eastern trade road before the first cart came through. Nobody saw who did it.",
          "A gang had been leaning on " + V + "'s border farms. They left this spring and did not say why.",
          "You carried a lost genin cell's injured back to the edge of " + V + "'s patrol line and left before they woke.",
          "The bridge on the river road into " + V + " was repaired overnight. The council has questions and no answers.",
        ]) + " Favour " + R.favours + " of " + ROAD_FAVOURS + ".", "g");
        if (R.favours >= 3) newsItem(c, "Somebody keeps doing " + V + " good turns and not staying to be thanked. The council has started keeping a list.", "THE VILLAGES");
      } else P(L, "You tried to do " + V + " a quiet favour and it did not come off. Nobody knows you were there.", "n");
    },
  },
  pay: {
    cost: false,
    can: (c) => !roadBlocked(c) && c.ryo >= 1000 && (roadOf(c).paid || 0) < roadOwed(c),
    go: (c, L, amt) => {
      const R = roadOf(c);
      const a = Math.max(0, Math.min(Math.round(amt || 0), c.ryo, roadOwed(c) - (R.paid || 0)));
      if (!a) return;
      c.ryo -= a; R.paid = (R.paid || 0) + a;
      P(L, "You had " + money(a) + " carried into " + vName2(roadHome(c)) + "'s treasury, unsigned. " + money(R.paid) + " of " + money(roadOwed(c)) + " paid back.", "n");
    },
  },
  cause: {
    cost: true,
    can: (c) => !roadBlocked(c) && roadHomeAtWar(c) && roadOf(c).causeYear !== c.year && (roadOf(c).cause || 0) < ROAD_CAUSE,
    go: (c, L) => {
      const R = roadOf(c); R.causeYear = c.year;
      const V = vName2(roadHome(c));
      if (roll(cl(40 + power(c) * 0.5, 20, 90))) {
        R.cause = Math.min(ROAD_CAUSE, (R.cause || 0) + 1);
        P(L, "You fought on " + V + "'s side at the edge of the war, without a headband and without being asked. Somebody on their side wrote it down. " + R.cause + " of " + ROAD_CAUSE + ".", "e");
        newsItem(c, "Soldiers from " + V + " describe a missing-nin fighting on their flank this year. Several of them say it was " + c.name + ".", "WAR");
      } else { c.health = cl(c.health - rr(6, 14)); P(L, "You went to fight for " + V + " and it went badly. They never knew you were there.", "b"); }
    },
  },
};

/* what turning the year will settle, in plain words */
export function advanceNotes(c) {
  const out = [];
  if (c.actions > 0) out.push(c.actions + " action" + (c.actions === 1 ? "" : "s") + " left unspent");
  if (c.field && !c.field.done) out.push("the battle at " + c.field.site + " ends in a withdrawal");
  if (c.patrol && !c.patrol.done) out.push("your patrol is cut short");
  if (c.hit && !c.hit.done && c.year - c.hit.year >= 1) out.push("the trail on " + c.hit.tgt + " goes cold");
  if (c.war) out.push(c.war.name + " goes on");
  if (c.study) out.push("your study of " + c.study.name + " continues");
  if ((c.rogue || c.akatsuki) && c.bounty) out.push("the price on your head goes up");
  if ((c.students || []).some((s) => s.alive)) out.push("your students train");
  if ((c.kids || []).some((k) => !k.dead)) out.push("your children grow");
  out.push("the world moves on");
  return out.slice(0, 4);
}

/* the year just turned, cut down to what mattered */
export function yearReview(L, c) {
  const rank = { e: 0, b: 1, g: 2 };
  const because = becauseOf(c, c.year).slice(0, 3).map((b) => ({ t: b.x.txt, id: b.x.id, why: b.root.txt, mine: b.mine, who: b.root.line }));
  const bt = because.map((b) => b.t);
  /* a consequence is told once, under what caused it, not again as a line of the year */
  const lines = (L || []).map((e, i) => ({ ...e, i })).filter((e) => e && e.txt && rank[e.k] !== undefined && !(because.length && (e.echo || bt.includes(e.txt))));
  const top = lines.slice().sort((a, b) => rank[a.k] - rank[b.k] || a.i - b.i).slice(0, 5).sort((a, b) => a.i - b.i);
  const said = top.map((e) => e.txt);
  const world = (c.news || []).filter((n) => n.big && n.year === c.year && !said.includes(n.txt) && !bt.includes(n.txt)).slice(0, 2).map((n) => n.txt);
  return { year: c.year, age: c.age, items: top.map((e) => ({ t: e.txt, k: e.k })), world, because, more: Math.max(0, (L || []).length - top.length) };
}
