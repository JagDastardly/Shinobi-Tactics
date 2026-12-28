/* The Road: life as a missing-nin */
import "./destinations.js"; /* load order: keep this line first */
import { newsItem } from "../data/shinobi.js";
import { becauseOf } from "./destinations.js";
import { greatWarAt, villageExists } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { P, cl, money, pick, power, roll, rr } from "../core/helpers.js";
import { townOf } from "../core/facts.js";
import { firstName } from "../core/text.js";
import { isWoman } from "../data/looks.js";

/* ---------- The Road: a missing-nin's life, and the way back ----------
   One place for everything a missing-nin does, the people left behind, and three ways home
   that move with what you do. Every number on the screen is one of these. */
export const ROAD_TOWNS = ["Tanzaku Town", "Otafuku Gai", "Shukuba Town", "the harbor at Degarashi"];

export const ROAD_FAVORS = 5;

export const ROAD_CAUSE = 3;

export function roadOf(c) {
  if (!c.road) c.road = { favors: 0, favorYear: null, paid: 0, cause: 0, causeYear: null, word: {}, fam: 55 };
  if (!c.road.word) c.road.word = {};
  return c.road;
}

export const roadHome = (c) => (c.v13m && c.v13m.vid) || c.village;

/* the towns that know your face now, worst first, and the one you still work out of */
export const roadClosed = (c) => ROAD_TOWNS.slice(0, (c.infamy || 0) >= 75 ? 3 : (c.infamy || 0) >= 50 ? 2 : (c.infamy || 0) >= 25 ? 1 : 0);

export const roadTown = (c) => ROAD_TOWNS[roadClosed(c).length];

/* the debt is your bounty. What you pay is taken off it, so the whole of it is what you have paid and what is still left. cut: paid since 23, before that the bounty stayed as it was */
export const roadOwed = (c) => { const R = c.road || {}; return Math.max(100000, R.cut ? (c.bounty || 0) + (R.paid || 0) : Math.round((c.bounty || 0) / 1000) * 1000); };
export const roadRest = (c) => Math.max(0, roadOwed(c) - ((c.road || {}).paid || 0));
/* in a year in which you pay, the price does not rise by itself (powers/arts.js) */
export const roadPaying = (c) => !!c.road && c.road.payY !== undefined && c.year - c.road.payY <= 1;
/* what you can do for them in secret: [it worked, it did not]. They know who it was, because you leave your old number there, or because somebody has seen you */
const FAVORS = [
  ["A rockfall had closed the road near {pl}. You cleared it in one night, and left your old registration number on a stone.", "A rockfall had closed the road near {pl}. You tried to clear it at night, but more stones came down, and you had to leave before it got light."],
  ["A gang had been taking money from the farmers near {pl}. You drove them out of the country, and the farmers told {V} who had done it.", "A gang had been taking money from the farmers near {pl}. There were more of them than you had thought, and you had to run."],
  ["Three Genin from {V} had lost their way near {pl}, and one of them was hurt. You carried him to the next patrol, and they have told everybody who it was.", "Three Genin from {V} had lost their way near {pl}. They knew your face from the Bingo Book, and ran away from you."],
  ["The bridge near {pl} had broken under a cart. You repaired it in two nights, and left your old registration number on the new beam.", "The bridge near {pl} had broken under a cart. You repaired it at night, and it broke again on the next day."],
  ["There was a fever in {pl}, and no medicine. You brought some from across the border, and the doctor has written to {V} about it.", "There was a fever in {pl}, and no medicine. You wanted to bring some from across the border, but the guards there took it from you."],
  ["A messenger from {V} had been robbed near {pl}. You got the bag back, and sent it to the Kage's office with your old registration number in it.", "A messenger from {V} had been robbed near {pl}. When you found the thieves, they had burned the letters already."],
];

export function roadHomeAtWar(c) {
  const v = roadHome(c); const W = c.world || {};
  return !!greatWarAt(c.year) || (W.wars || []).some((w) => w.years > 0 && (w.a === v || w.b === v));
}

export function roadPaths(c) {
  const R = c.road || {}; const owed = roadOwed(c);
  return [
    { k: "pardon", n: "Pardon", have: R.favors || 0, need: ROAD_FAVORS, f: Math.min(1, (R.favors || 0) / ROAD_FAVORS), what: "the favors" },
    { k: "debt", n: "Debt", have: Math.min(R.paid || 0, owed), need: owed, money: true, f: Math.min(1, (R.paid || 0) / owed), what: "the debt" },
    { k: "cause", n: "A greater cause", have: R.cause || 0, need: ROAD_CAUSE, f: Math.min(1, (R.cause || 0) / ROAD_CAUSE), what: "the war" },
  ];
}

export const roadBest = (c) => roadPaths(c).reduce((a, p) => (p.f > a.f ? p : a));

/* what the village says to an envoy: long odds alone, better the further down any road home you are, certain at the end of one */
export const pardonOdds = (c) => (roadBest(c).f >= 1 ? 100 : cl(25 - (c.infamy || 0) * 0.35 + c.stats.int * 0.2 + roadBest(c).f * 55, 2, 90));

export const pardonWord = (o) => (o >= 100 ? "They are ready to take you back." : o >= 70 ? "They are likely to say yes." : o >= 45 ? "It could go either way." : o >= 20 ? "They would probably say no." : "They would almost certainly say no.");

export function roadBlocked(c) {
  if (c.akatsuki) return "You would have to leave the Akatsuki first.";
  if (c.canonId === "madara") return "This life has no way back to the village.";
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
      if (who === "squad") { (c.team || []).forEach((t) => { if (t.alive) t.rel = cl(t.rel + rr(3, 7)); }); P(L, "You sent your old squad a letter through a courier, and told them how you are.", "n"); }
      if (who === "family") { R.fam = cl(R.fam + rr(4, 8)); P(L, "You sent a letter home, and told your family how you are. You did not write where you are.", "n"); }
      if (who === "apprentice") {
        const f = c.folk && c.folk.list.find((x) => x.role === "apprentice" && x.alive !== false);
        if (f) { f.bond = cl(f.bond + rr(3, 7)); P(L, "You left a note at the place where " + f.name + " trains, with some advice about footwork. " + firstName(f.name) + " knew at once who it was from.", "n"); }
      }
    },
  },
  sensei: {
    cost: true,
    can: (c) => !!(c.sensei && c.sensei.alive) && roadOf(c).word.sensei !== c.year,
    go: (c, L) => {
      roadOf(c).word.sensei = c.year;
      c.sensei.rel = cl(c.sensei.rel + rr(8, 14));
      P(L, "You met " + c.sensei.name + " at the old training ground before sunrise. " + (isWoman(c.sensei.name) ? "She" : "He") + " did not call the guards, and the two of you talked for a while.", "g");
      if (roll(roadSeen(c))) {
        c.infamy = cl((c.infamy || 0) + 3);
        P(L, "Somebody saw you when you left the place, and can describe you.", "b");
        newsItem(c, c.name + " was seen near " + vName2(roadHome(c)) + " before sunrise. Nobody knows who the visit was for.", "BINGO BOOK");
      }
    },
  },
  favor: {
    cost: true,
    can: (c) => !roadBlocked(c) && roadOf(c).favorYear !== c.year && (roadOf(c).favors || 0) < ROAD_FAVORS,
    go: (c, L) => {
      const R = roadOf(c); R.favorYear = c.year;
      const V = vName2(roadHome(c)), pl = townOf(roadHome(c)), free = FAVORS.map((_, i) => i).filter((i) => !(R.did || []).includes(i)), i = pick(free.length ? free : FAVORS.map((_, k) => k)), told = (t) => t.replace(/\{pl\}/g, pl).replace(/\{V\}/g, V); R.did = (free.length ? R.did || [] : []).concat(i);
      if (roll(cl(45 + power(c) * 0.4, 25, 92))) {
        R.favors = Math.min(ROAD_FAVORS, (R.favors || 0) + 1);
        P(L, told(FAVORS[i][0]) + " That is favor " + R.favors + " of " + ROAD_FAVORS + ".", "g");
        if (R.favors >= 3) newsItem(c, "A missing-nin has helped " + V + " in secret, for the " + ["third", "fourth", "fifth"][R.favors - 3] + " time. The council is talking about it.", "THE VILLAGES");
      } else P(L, told(FAVORS[i][1]) + " It does not count as a favor. You can try to help them again next year.", "n");
    },
  },
  pay: {
    cost: false,
    can: (c) => !roadBlocked(c) && roadRest(c) > 0 && c.ryo >= Math.min(1000, roadRest(c)),
    go: (c, L, amt) => {
      const R = roadOf(c);
      const a = Math.max(0, Math.min(Math.round(amt || 0), c.ryo, roadOwed(c) - (R.paid || 0)));
      if (!a) return;
      if (!R.cut) { c.bounty = Math.max(0, (c.bounty || 0) - (R.paid || 0)); R.cut = 1; }
      c.ryo -= a; R.paid = (R.paid || 0) + a; c.bounty = Math.max(0, (c.bounty || 0) - a); R.payY = c.year;
      P(L, "You sent " + money(a) + " to " + vName2(roadHome(c)) + ", and it has been taken off your bounty. You have paid " + money(R.paid) + " of " + money(roadOwed(c)) + ".", "n");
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
        P(L, "You fought on " + V + "'s side in the war, without a headband and without having been asked. Their captain has reported it. That is battle " + R.cause + " of " + ROAD_CAUSE + ".", "e");
        newsItem(c, "Soldiers from " + V + " say that a missing-nin has fought at their side this year. Several of them recognized " + c.name + ".", "WAR");
      } else { c.health = cl(c.health - rr(6, 14)); P(L, "You wanted to fight for " + V + ", but the enemy found you before the battle began. You were hurt, and nobody in " + V + " knows about it.", "b"); }
    },
  },
};

/* what turning the year will settle, in plain words */
export function advanceNotes(c) {
  const out = [];
  if (c.actions > 0) out.push("you lose the " + (c.actions === 1 ? "action" : c.actions + " actions") + " that you have not used");
  if (c.field && !c.field.done) out.push("the battle at " + c.field.site + " ends in a withdrawal");
  if (c.patrol && !c.patrol.done) out.push("your patrol is cut short");
  if (c.hit && !c.hit.done && c.year - c.hit.year >= 1) out.push("the trail on " + c.hit.tgt + " goes cold");
  if (c.war) out.push(c.war.name + " goes on");
  if (c.study) out.push("your study of " + c.study.name + " continues");
  if ((c.rogue || c.akatsuki) && c.bounty && !(c.road && c.road.payY === c.year)) out.push("the price on your head goes up");
  if ((c.students || []).some((s) => s.alive)) out.push("your students train");
  if ((c.kids || []).some((k) => !k.dead)) out.push("your children grow");
  if (!out.length) out.push("everybody is a year older");
  return out.slice(0, 4);
}

/* the year just turned, cut down to what mattered */
export function yearReview(L, c) {
  const rank = { e: 0, b: 1, g: 2 };
  const because = becauseOf(c, c.year).slice(0, 3).map((b) => ({ t: b.x.txt, id: b.x.id, why: b.root.txt, mine: b.mine, who: b.root.line }));
  const bt = because.map((b) => b.t);
  /* a consequence is told once, under what caused it, not again as a line of the year */
  const lines = (L || []).map((e, i) => ({ ...e, i })).filter((e) => e && e.txt && rank[e.k] !== undefined && !(because.length && (e.echo || bt.includes(e.txt))));
  /* the death of somebody in your family is never left out */
  const must = (e) => (/^Your (husband|wife|father|mother|son|daughter|brother|sister)\b.*\b(died|dead|was killed)\b/.test(e.txt) ? 0 : 1);
  const top = lines.slice().sort((a, b) => must(a) - must(b) || rank[a.k] - rank[b.k] || a.i - b.i).slice(0, 5).sort((a, b) => a.i - b.i);
  const said = top.map((e) => e.txt);
  const world = (c.news || []).filter((n) => n.big && n.year === c.year && !said.includes(n.txt) && !bt.includes(n.txt)).slice(0, 2).map((n) => n.txt);
  return { year: c.year, age: c.age, items: top.map((e) => ({ t: e.txt, k: e.k })), world, because, more: Math.max(0, (L || []).length - top.length) };
}
