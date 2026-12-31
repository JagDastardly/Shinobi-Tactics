/* The village council, decrees, clan heads */
import "../clans/feuds.js"; /* load order: keep this line first */
import { CLANS, VILLAGES } from "../data/villages.js";
import { NAMED, freshName, newsItem } from "../data/shinobi.js";
import { isDead } from "./named.js";
import { storyOn } from "./figures.js";
import { GREAT_WARS, greatWarAt, villageExists } from "./kagelines.js";
import { beginWar, joinList, lowerName } from "../war/greatwars.js";
import { WARRING_CLANS, vName2 } from "./incidents.js";
import { landAt } from "./lands.js";
import { firstName } from "../core/text.js";
import { pairsOf } from "./friction.js";
import { P, cl, givenName, money, pick, randName, rr, clanName } from "../core/helpers.js";
import { leads, lordOf } from "../core/leads.js";
import { ask } from "../systems/registry.js";
import { own } from "../core/ids.js";

/* ============================ THE VILLAGE ============================ */
export const ORDINALS = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth", "Eleventh", "Twelfth"];

export const COUNCIL_ROLES = ["War Chief", "Head of Intelligence", "Academy Head", "Medical Director", "Clan Elder"];

export const COUNCIL_STANCE = ["hawkish", "cautious", "traditionalist", "reformist", "opportunist", "loyalist"];


export const DECREES = [
  { id: "borders", n: "Open the Borders", d: "Merchants from other countries bring money, and see everything.", e: { prosperity: 18, defense: -10 }, t: "More trade, weaker walls." },
  { id: "conscript", n: "General Conscription", d: "Everybody who can fight has to serve.", e: { shinobi: 250, morale: -14, defense: 12 }, t: "More shinobi, and less happy ones." },
  { id: "isolate", n: "Close the Country", d: "Nobody comes in, and nobody leaves.", e: { defense: 20, prosperity: -14 }, t: "Very safe and very poor." },
  { id: "registry", n: "Bloodline Registry", d: "Every kekkei genkai in the village is written down, and whoever has one can be called up.", e: { defense: 12, morale: -12 }, t: "Stronger forces, angry clans." },
  { id: "academy", n: "Academy Reform", d: "Longer training, and fewer dead children.", e: { morale: 12, shinobi: 120 }, t: "Better shinobi, and they know it." },
  { id: "root", n: "Found the Root Division", d: "A group that answers only to you and writes nothing down.", e: { defense: 14, morale: -16 }, t: "Everything under control, and many people hate it.", dark: true },
  { id: "works", n: "Public Works", d: "Roads, water pipes, and a hospital that is not a tent.", e: { morale: 16, prosperity: 12 }, cost: 250000, t: "Expensive, and everybody likes it." },
  { id: "tax", n: "Raise the Levy", d: "The daimyo is pleased, and nobody else is.", e: { prosperity: -6, morale: -12 }, gold: 400000, t: "Money now, anger for years." },
];


/* what a leader has to deal with in a year. c(v, c) says what has happened, and gives null if nothing has. f does what comes of it and says why */
const V = (c) => VILLAGES.find((x) => x.id === c.village), landHere = (c) => landAt(c, c.village) || {}, tense = (c) => pairsOf(c, c.village)[0];
export const VILLAGE_EVENTS = [
  { c: (v, c) => (v.prosperity > 58 ? { p: ((c.world || {}).pacts || []).find((q) => [q.a, q.b].includes(c.village)) } : null), f: (v, c, L, x) => { const g = rr(60000, 180000); v.treasury += g; P(L, "It was a good year for trade" + (x.p ? ", above all with " + vName2(x.p.a === c.village ? x.p.b : x.p.a) : "") + ". The village has " + money(g) + " more than expected.", "g"); } },
  { c: (v, c) => (v.prosperity < 45 || landHere(c).shortage ? { s: landHere(c).shortage } : null), f: (v, c, L, x) => { v.morale = cl(v.morale - rr(5, 12)); P(L, x.s ? "There is not enough " + x.s + " in the village, and people stand in line for it. They blame you." : "The harvest was bad, and people in the outer districts are hungry. They blame you.", "b"); } },
  { c: (v, c) => (!c.war && v.treasury > 60000 ? {} : null), f: (v, c, L) => { v.morale = cl(v.morale + rr(6, 14)); v.treasury = Math.max(0, v.treasury - 40000); P(L, pick(["You let the festival go on for three days this year. It was expensive, and people are happier.", "You had the old bathhouse repaired. It was expensive, and people talk about nothing else.", "You paid for new roofs in the poorest street of the village. People there are happier, and so are their neighbors.", "You gave every family a sack of rice at New Year. It was expensive, and people are happier."]), "g"); } },
  { c: (v, c) => { const t = c.war ? null : tense(c); return c.war ? { w: c.war.name } : t && t.F.n >= 45 ? { v: t.v } : null; }, f: (v, c, L, x) => { v.shinobi -= rr(10, 40); v.morale = cl(v.morale - rr(3, 8)); P(L, "A squad has not come back from the border" + (x.v ? " with the " + x.v.land + ". " + x.v.name + " says that it knows nothing about it." : ". You read out the names at the memorial stone."), "b"); } },
  { c: (v, c) => { const s = Object.entries((c.disc || {}).V || {}).flatMap(([a, S]) => Object.entries(S.got).filter(([, g]) => g.from === c.village && g.how === "stolen" && c.year - g.y <= 3).map(([n]) => ({ a, n })))[0], t = tense(c); return s || (t && t.F.n >= 50 ? { a: t.v.id } : null); }, f: (v, c, L, x) => { v.defense = cl(v.defense - rr(3, 9)); P(L, "A spy of " + vName2(x.a) + " has been caught inside the Academy. " + (x.n ? "That is how they got the plans for " + x.n + "." : "He had taught there for two years."), "b"); } },
  { c: (v, c) => (landHere(c).prosper < 46 ? {} : null), f: (v, c, L) => { const t = rr(80000, 250000); v.treasury = Math.max(0, v.treasury - t); P(L, "The daimyo needs money, because the " + V(c).land + " is poor at the moment. " + money(t) + " have been taken out of the treasury of the village.", "b"); } },
  { c: (v, c) => (v.morale >= 50 ? {} : null), f: (v, c, L) => { v.shinobi += rr(30, 90); v.morale = cl(v.morale + 4); P(L, pick(["More students than usual have graduated this year. The village has " + v.shinobi + " shinobi now.", "It was a good year at the Academy, and hardly anybody had to repeat it. The village has " + v.shinobi + " shinobi now.", "Shinobi from smaller villages have moved here with their families. The village has " + v.shinobi + " shinobi now."]), "g"); } },
  { c: (v, c) => { const l = CLANS.filter((q) => q.v === c.village).map((q) => q.n), r = (c.clanRel || []).find((q) => ["feud", "rivalry"].includes(q.kind) && l.includes(q.a) && l.includes(q.b)); return r ? { r } : null; }, f: (v, c, L, x) => { if (ask("kageClans", c, x.r)) return; v.morale = cl(v.morale - rr(4, 10)); P(L, "The " + x.r.a + " and the " + x.r.b + " came before the council because of their quarrel. It is about " + x.r.why + ". Neither of them accepted what you decided.", "b"); } },
  { c: (v) => (v.morale < 45 ? {} : null), f: (v, c, L) => { v.shinobi -= rr(20, 60); P(L, "More shinobi than last year have left the village without permission" + (c.war ? ", because of the war" : ", because they do not believe in it anymore") + ".", "b"); } },
];


export const CLAN_ROLES = [["Clan Head", 1], ["War Captain", 2], ["Warrior", 6], ["Blooded", 3], ["Untested", 3]];

/* The Otsutsuki are not a house with a compound and a ladder. There is no
   roll of them, no elders to impress, no War Captains — there are a handful of
   them in the whole of creation and most are already dead or sealed. Inventing
   fifteen relatives called Taro Otsutsuki and grading them Untested made the
   rarest bloodline in the game read like any other village family. */
export const CELESTIAL = "Otsutsuki";

export const isCelestialClan = (c) => c && c.clan === CELESTIAL;

/* nobody on the roll of a clan is called like somebody of your family who is somebody else: the father who died when you were twenty would be the head of the clan again */
export function ownNames(c) {
  const F = [c.parents && c.parents.f, c.parents && c.parents.m, c.sibling, c.spouse].concat(c.sibs || [], c.kids || [], c.ancestors || []).filter((p) => p && p.name), at = (p) => (typeof p.b === "number" ? c.year - p.b : p.by ? c.year - p.by : p.age), used = new Set(F.map((p) => firstName(p.name)).concat(firstName(c.name || "")));
  Object.entries(c.clanMembers || {}).forEach(([clan, l]) => (Array.isArray(l) ? l : []).forEach((m) => {
    if (!m || !m.name) return; const p = m.name === c.name ? { name: c.name, b: c.birthYear } : F.find((q) => q.name === m.name); if (!p) return; const old = at(p); if (!(p.alive === false || p.dead) && (old === undefined || Math.abs(old - (m.age || 0)) <= 6)) return;
    const was = m.name; m.name = own(givenName(m.gender, [...used].concat(l.map((q) => firstName(q.name)))) + " " + clan); used.add(firstName(m.name)); if ((c.clanHeads || {})[clan] === was && !c.clanHeadIsYou) c.clanHeads[clan] = m.name;
  })); return c;
}
export function buildClanMembers(clan) {
  if (!clan || clan === "Civilian-born" || clan === CELESTIAL) return [];
  const out = []; const taken = [];
  CLAN_ROLES.forEach(([role, n]) => {
    for (let i = 0; i < n; i++) {
      const g = Math.random() < 0.5 ? "m" : "f";
      const gn = givenName(g, taken); taken.push(gn);
      out.push({
        name: gn + " " + clan, role, gender: g, alive: true,
        pw: role === "Clan Head" ? rr(55, 80) : role === "War Captain" ? rr(40, 60) : role === "Warrior" ? rr(25, 45) : role === "Blooded" ? rr(12, 26) : rr(4, 12),
        age: role === "Untested" ? rr(6, 11) : role === "Blooded" ? rr(12, 16) : rr(17, 52),
      });
    }
  });
  return out;
}

export function initClanHeads(c) {
  const out = {};
  const all = WARRING_CLANS.concat([c.clan]).filter((x, i, a) => x && x !== "Civilian-born" && a.indexOf(x) === i);
  all.forEach((cl2) => {
    /* nobody heads the Otsutsuki. Naming a "Kenji Otsutsuki" to sit at the top
       of a house that has four members in all of history read as a joke. */
    if (cl2 === CELESTIAL) return;
    const cn = canonHead(c, cl2);
    out[cl2] = cn ? NAMED[cn].name : clanName(Math.random() < 0.5 ? "m" : "f", cl2);
  });
  return out;
}

export const liveClans = (c) => WARRING_CLANS.filter((x) => !(c.extinct || []).includes(x) && !(c.broken || []).includes(x));

/* the clans people actually remember were led by people people actually remember.
   windows are by year, and a canon head only holds the seat while alive and while the era fits. */
export const CANON_HEADS = {
  Uchiha: [{ id: "tajima", to: 886 }, { id: "madara", to: 926 }],
  Senju: [{ id: "butsuma", to: 886 }, { id: "hashirama", to: 926 }],
  Shimura: [{ id: "danzo", from: 940, to: 999 }],
  Sabaku: [{ id: "rasa", from: 972, to: 987 }],
};

/* the canon head for a clan right now, or null if the seat is held by an ordinary name */
export function canonHead(c, clan) {
  const rows = CANON_HEADS[clan];
  if (!rows || c.noStory) return null;
  for (const r of rows) {
    if (c.year < (r.from || 0) || c.year > (r.to || 9999)) continue;
    if (isDead(c, r.id) || !NAMED[r.id]) continue;
    if (c.deadFolk && c.deadFolk.includes(NAMED[r.id].name)) continue;
    return r.id;
  }
  return null;
}

export const headIdOf = (c, clan) => canonHead(c, clan);

/* is the name currently on file for this house somebody the world has buried? */
export const headIsGone = (c, name) => {
  if (!name) return true;
  if ((c.deadFolk || []).includes(name)) return true;
  return (c.dead || []).some((id) => NAMED[id] && NAMED[id].name === name);
};

export const headOf = (c, clan) => {
  if (!clan || clan === "Civilian-born") return "nobody in particular";
  if (!c.clanHeads) c.clanHeads = {};
  const cn = canonHead(c, clan);
  if (cn) { c.clanHeads[clan] = NAMED[cn].name; return c.clanHeads[clan]; }
  /* a dead head is a dead head, whether they were a name out of the histories or not */
  if (headIsGone(c, c.clanHeads[clan])) c.clanHeads[clan] = freshName(c, clan);
  return c.clanHeads[clan];
};

/* and the house says so out loud when it happens */
/* a great war is not a headline you read — your village is in it and so are you */
export function greatWarTick(c, L) {
  /* in its last year it is over: the papers say so, and nobody is sent to the front anymore */
  const at = greatWarAt(c.year), g = at && c.year < at.to ? at : null;
  if (c.world) {
    c.world.greatFought = GREAT_WARS.filter((x) => c.year >= x.to).length;
    c.world.greatNow = g ? 1 : 0;
  }
  if (!g) { if (c.greatWar) { const done = c.greatWar; c.greatWar = null;
      /* whoever is still at the front hears how it ended there (actions/war.js, endWar) */
      if (c.war && c.war.great && (!c.war.no || c.war.no === done.no)) c.war.over = true; else P(L, "The last soldiers of the " + (ORDINALS[done.no - 1] || "") + " Great Ninja War have come home.", "e"); } return; }
  if (c.greatWar && c.greatWar.no === g.no) {
    /* already registered for this great war — but somebody who was too young to be
       posted when it opened does not get to sit the rest of it out just because the
       enrollment check only used to run on the opening tick. it comes for them too,
       the year they turn 12, same as the war promised. */
    if (c.greatWar.side >= 0 && !c.greatWar.enrolled && c.age >= 12 && !c.war && !c.rogue) {
      const mine2 = c.village;
      const rawFoes2 = g.all ? g.all.filter((k) => k !== mine2) : (g.sides[1 - c.greatWar.side] || []);
      const vFoes2 = rawFoes2.filter((k) => k !== "akatsuki");
      const mates2 = (g.all ? [] : (g.sides[c.greatWar.side] || [])).filter((k) => k !== mine2 && k !== "akatsuki");
      P(L, "You are " + c.age + " now. The " + (ORDINALS[g.no - 1] || "") + " Great Ninja War is still going on, and there are not enough shinobi left. Your year has been called up.", "e");
      beginWar(c, L, vFoes2.length ? vFoes2 : null, true, mates2); /* null: the war of this age, against the Akatsuki */
      if (c.war) { c.war.great = true; c.war.no = g.no; }
      c.greatWar.enrolled = true;
    }
    return;
  }
  const mine = c.village;
  const inIt = g.all ? g.all.includes(mine) : (g.sides || []).some((sd) => sd.includes(mine));
  const side = g.all ? (inIt ? 0 : -1) : (g.sides || []).findIndex((sd) => sd.includes(mine));
  c.greatWar = { no: g.no, side, from: g.from, to: g.to, all: !!g.all, enrolled: false };
  if (side < 0) {
    P(L, "The " + (ORDINALS[g.no - 1] || "") + " Great Ninja War has begun, and " + (villageExists(c, mine) ? vName2(mine) : "your country") + " has stayed out of it so far.", "n");
    return;
  }
  const rawFoes = g.all ? g.all.filter((k) => k !== mine) : (g.sides[1 - side] || []);
  /* The Fourth is the five nations against the Akatsuki, so stripping the
     Akatsuki out left the war with no enemy in it at all and the declaration
     read "against , and everybody who can hold a kunai is in it". Only drop
     them when there is somebody else on that side to fight. */
  const villageFoes = rawFoes.filter((k) => k !== "akatsuki");
  const foes = villageFoes.length ? villageFoes : rawFoes;
  /* who is standing on YOUR side of it. This was never read, so every canon
     great war announced itself as your village alone against a coalition. */
  const mates = (g.all ? [] : (g.sides[side] || [])).filter((k) => k !== mine && k !== "akatsuki");
  const nameOf = (k) => k === "akatsuki" ? "the Akatsuki" : vName2(k);
  /* smaller wars end here, or become a part of this one. Nobody fights an ally of the great war at the same time */
  const all = (g.all || (g.sides || []).flat()); ((c.world || {}).wars || []).forEach((w) => { if (w.years > 0 && all.includes(w.a) && all.includes(w.b)) w.years = 0; });
  if (c.war && !c.war.great && (c.war.foes || []).some((f) => f.kind === "village" && all.includes(f.key))) {
    const now = c.war.foes.filter((f) => f.kind === "village" && !f.out && mates.includes(f.key)); c.war = null;
    if (now.length) P(L, joinList([mine].concat(now.map((f) => f.key)).map(vName2)) + " have made peace, because they need each other now.", "n");
  }
  const ourSide = joinList([mine].concat(mates).map(nameOf));
  /* whoever has left is not called up. In the years of the war they can fight for their old village on their own (life/road.js) */
  if (c.rogue) { for (let i = L.length - 1; i >= 0; i--) if (/^The \w+ Great Ninja War has begun/.test(L[i].txt || "")) L.splice(i, 1); P(L, "The " + (ORDINALS[g.no - 1] || "") + " Great Ninja War. " + (g.all ? "Every great nation is fighting against every other" : ourSide + " are fighting against " + joinList(foes.map(nameOf))) + ". You have left " + vName2(mine) + ", so nobody sends you to a front.", "n"); return; }
  /* the calendar has said it already, and this says it better */
  for (let i = L.length - 1; i >= 0; i--) if (/^The \w+ Great Ninja War has begun/.test(L[i].txt || "")) L.splice(i, 1);
  P(L, "The " + (ORDINALS[g.no - 1] || "") + " Great Ninja War. " + (g.all
      ? "Every great nation against every other: " + vName2(mine) + " against " + joinList(foes.map(nameOf)) + "."
      : ourSide + " against " + joinList(foes.map(nameOf)) + ", and everybody who can hold a kunai is in it.")
    + (c.age < 12 ? " You are " + c.age + ", and too young to be sent. If the war lasts, they will call up your year as well." : leads(c) ? " You lead your village through it." : lordOf(c, c.village) ? " The shinobi of your country fight in it, and you have to pay for it." : c.retired ? " You sit with the elders, and nobody sends you to a front anymore." : " You have been posted to a front."), "e");
  if (c.age >= 12 && !c.war) {
    beginWar(c, L, villageFoes.length ? villageFoes : null, true, mates); /* the Akatsuki are no village. Before 23 the Fourth War was announced, and then there was none */
    if (c.war) {
      c.war.great = true; c.war.no = g.no;
      /* one line, and it says where */
      const n = L.findIndex((x) => String(x.txt || "").startsWith(c.war.name + " has begun")); if (n >= 0) L.splice(n, 1); const m = L.find((x) => / (You have been posted to a front|You lead your village through it)[.]$/.test(x.txt || "")); if (m) m.txt = m.txt.replace(/You have been posted to a front[.]|You lead your village through it[.]/, (leads(c) ? "You lead your army at " : "You have been sent to ") + lowerName(c.war.front) + ".");
    }
    c.greatWar.enrolled = true;
  }
}

/* Kara fights against all villages at once, in 1018, and is over in the year in which its leaders die. Until 23 such a war could begin in any year of this age, by a throw of the dice */
export function karaTick(c, L) {
  if (c.war && c.war.kara && c.year >= 1019) { P(L, isDead(c, "jigen") ? "What is left of Kara has scattered." : "Jigen is dead, and what is left of Kara has scattered.", "e"); c.war.over = true; return; }
  if (c.year !== 1018 || c.karaWar || c.rogue || c.watching || c.canonId || c.age < 12 || !storyOn(c) || !villageExists(c, c.village) || (c.war && c.war.great)) return;
  c.karaWar = c.year; c.war = null; ((c.world || {}).wars || []).forEach((w) => { w.years = 0; }); beginWar(c, L, null, true); if (!c.war) return; Object.assign(c.war, { kara: true, story: true, years: 2 });
  /* it stands where the other line stood: first what has happened, and then who is where */
  const n = L.findIndex((x) => String(x.txt || "").startsWith(c.war.name + " has begun")); L.splice(Math.max(0, n), n >= 0 ? 1 : 0, { txt: "Kara, a group that hardly anybody had heard of, has attacked laboratories in four countries. The villages have stopped their quarrels to fight it together. " + (leads(c) ? "You lead your army at " : "You have been sent to ") + lowerName(c.war.front) + ".", k: "e" });
}

export function clanHeadTick(c, L) {
  if (!c.clanHeads) return;
  Object.keys(c.clanHeads).forEach((clan) => {
    const was = c.clanHeads[clan];
    if (!headIsGone(c, was)) return;
    const now = headOf(c, clan);
    if (now && now !== was) {
      newsItem(c, now + " leads the " + clan + " now, after " + was + ".", "THE VILLAGES", clan === c.clan);
      if (clan === c.clan) P(L, now + " leads the " + clan + " now, after " + was + ".", "n");
    }
  });
}


export function makeCouncil() {
  return COUNCIL_ROLES.map((r) => ({ name: randName(Math.random() < 0.5 ? "m" : "f"), role: r, loyalty: rr(45, 78), stance: pick(COUNCIL_STANCE) }));
}

export function initVillage(c, name, kageWord) {
  if (c.vil) return;
  c.vil = {
    name, kageWord, gen: 1, treasury: rr(250000, 600000), morale: 62, defense: 58, prosperity: 55,
    shinobi: rr(320, 760), decrees: [], council: makeCouncil(), history: [], reignStart: c.age,
  };
}

export const councilLoyalty = (v) => (v && v.council.length ? Math.round(v.council.reduce((a, m) => a + m.loyalty, 0) / v.council.length) : 0);

export const kageTitleFor = (v, gen) => (ORDINALS[(gen || v.gen) - 1] || "Latest") + " " + v.kageWord;
