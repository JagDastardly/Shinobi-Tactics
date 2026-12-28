/* The great wars, running with or without you */
import { here, storyOn } from "../world/figures.js";
import "../world/news.js"; /* load order: keep this line first */
import { VILLAGES } from "../data/villages.js";
import { NAMED, clanGone, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { remember, rememberVillage } from "../world/memory.js";
import { GREAT_WARS, cap, greatWarAt, villageExists } from "../world/kagelines.js";
import { WAR_DEFS } from "../world/news.js";
import { isAnnexed, worldEnsure, there, vName2 } from "../world/incidents.js";
import { ORDINALS, headIdOf, headOf, liveClans } from "../world/village.js";
import { P, cl, pick, roll, rr } from "../core/helpers.js";
import { leads } from "../core/leads.js";


/* ============================ THE WAR SYSTEM ============================ */
/* a war is no longer one enemy and one line. it is a set of foes, a set of allies who
   have to be asked, and a front for each of them that can be won or lost on its own. */
export const joinList = (a) => (!a.length ? "" : a.length === 1 ? a[0] : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);

export const BATTLE_SITES = ["Kannabi Bridge", "the Kikyo Pass", "the Kamizuru Flats", "the Valley of Clouds", "the Tenchi Bridge", "the Rain border", "the Grass corridor", "the Salt Flats", "Sanshu Beach", "the Northern Hills"];


export function clanFoe(c, clan) {
  const id = headIdOf(c, clan);
  return {
    kind: "clan", key: clan, name: "the " + clan + " clan", army: "the " + clan + " war bands",
    leaderName: headOf(c, clan), leaderTitle: "head of the " + clan, leaderId: id,
    strength: rr(38, 62), pressure: rr(8, 14), front: pick(BATTLE_SITES), out: false,
  };
}

export function villageFoe(c, v) {
  const k = c.kages[v.id];
  const exists = villageExists(c, v.id);
  return {
    kind: "village", key: v.id, name: exists ? v.name : "the " + v.land,
    army: exists ? v.name + "'s forces" : "the " + v.land + " levies",
    leaderName: k && exists ? k.name : freshName(c, null), leaderTitle: k && exists ? k.title : "field commander",
    leaderId: k && k.named ? k.named : null,
    strength: rr(40, 68) + (c.world && c.world.stability ? Math.round((c.world.stability[v.id] || 50) / 8) : 0),
    pressure: rr(9, 16), front: pick(BATTLE_SITES), out: false,
  };
}

export function allyEntry(c, key, committed) {
  const v = VILLAGES.find((x) => x.id === key);
  return {
    kind: v ? "village" : "clan", key,
    name: v ? (villageExists(c, key) ? v.name : "the " + v.land) : "the " + key + " clan",
    /* a sworn ally who has not marched has no front. one who is in it from the
       opening day holds ground of their own, which is the whole point: a great
       war is not five countries queueing up to fight one person. */
    /* A country that is in the war from the opening day has mobilised. At the
       old numbers an allied front could not win a single engagement against a
       great-war enemy, so every ally simply crumbled and the coalition was
       decoration. */
    strength: committed ? rr(56, 84) : rr(34, 62), committed: !!committed, asked: !!committed, spent: false,
    front: committed ? pick(BATTLE_SITES) : null,
  };
}

/* point the legacy war fields at whichever foe you are currently fighting */
export function focusFoe(w, i) {
  const live = w.foes.filter((f) => !f.out);
  if (!live.length) return;
  const f = w.foes[i] && !w.foes[i].out ? w.foes[i] : live[0];
  w.active = w.foes.indexOf(f);
  w.enemyName = f.name; w.enemyArmy = f.army;
  w.leaderName = f.leaderName; w.leaderTitle = f.leaderTitle; w.leader = f.leaderId;
  w.front = f.front;
  w.foeClan = f.kind === "clan" ? f.key : null;
  w.enemyClan = w.foeClan;
  w.vid = f.kind === "village" ? f.key : null;
}

export const liveFoes = (w) => (w && w.foes ? w.foes.filter((f) => !f.out) : []);

/* how much fight a country has left in it, as distinct from how much army. a
   coalition partner that is still strong can still decide this is not its war. */
export const foeWill = (f) => (f.will == null ? 70 : f.will);

/* your whole side, for the times the game has to say who is actually fighting */
export function sideNames(c, w) {
  const mine = w.side;
  const withYou = committedAllies(w).map((a) => a.name);
  return joinList([cap(mine)].concat(withYou));
}

/* eight names in a sentence is not a headline, it is a list. */
export const shortList = (names, max) => {
  const m = max || 3;
  if (names.length <= m) return joinList(names);
  return names.slice(0, 2).join(", ") + " and " + (names.length - 2) + " others";
};

export const foeSummary = (w, max) => shortList(liveFoes(w).map((f) => f.name), max);

export const committedAllies = (w) => (w && w.allies ? w.allies.filter((a) => a.committed) : []);

/* how hard the war is pressing on you this year */
export function warPressure(w) {
  const foes = liveFoes(w).reduce((s, f) => s + f.pressure, 0);
  const help = committedAllies(w).reduce((s, a) => s + Math.round(a.strength / 12), 0);
  return foes - help;
}


export const countGreatWarsBefore = (c) => GREAT_WARS.filter((g) => g.from <= c.year).length;

const bare = (n) => String(n).replace(/gakure$/, "");
export function buildWar(c, L, opts) {
  const ERA = eraOf(c);
  const foes = opts.foes.filter(Boolean);
  if (!foes.length) return;
  const sworn = ((c.rule && c.rule.allies) || []).filter((a) => !foes.some((f) => f.key === a));
  /* Countries that are in this war on your side from the opening day. Without
     these a canon great war read "Konohagakure against Iwagakure, Kumogakure
     and Kirigakure" and never once mentioned that Sunagakure was standing next
     to you the whole time — which is exactly why it felt like the world versus
     one person. */
  const coalition = (opts.withMe || []).filter((k) => k !== c.village && !foes.some((f) => f.key === k) && !sworn.includes(k));
  const multi = foes.length > 1;
  /* the calendar alone does not make a war "the Great War" — a random single-front
     border roll that happens to land inside those years is still just a border war.
     it only gets the canon name and treatment when it is either explicitly flagged
     (the scripted conscription in greatWarTick) or is itself a multi-nation fight. */
  const canonAt = greatWarAt(c.year);
  const canon = canonAt && (opts.great || multi) ? canonAt : null;
  const great = !!canon || opts.great || foes.length >= 3;
  /* three or more at once is not a border war any more, whatever you meant it to be */
  const declaredGreat = foes.length >= 3 && !canon;
  if (declaredGreat) {
    c.greatWars = (c.greatWars || 0) + 1;
    const prior = (c.world && c.world.greatNo) || countGreatWarsBefore(c);
    worldEnsure(c);
    c.world.greatNo = prior + 1;
  }
  const side = ERA.hideVillages ? "the " + c.clan + " clan" : c.founded ? c.founded.name : (VILLAGES.find((v) => v.id === c.village) || {}).name || "your village";
  const w = {
    id: ERA.id,
    name: opts.name || (canon ? "The " + ORDINALS[canon.no - 1] + " Great Ninja War"
      : declaredGreat ? "The " + (ORDINALS[((c.world && c.world.greatNo) || 1) - 1] || "Latest") + " Great " + (ERA.hideVillages ? "Clan" : "Ninja") + " War"
      : multi ? "The war against " + shortList(foes.map((f) => f.name), 2)
      : ERA.hideVillages || foes[0].kind !== "village" || !villageExists(c, c.village) ? "The war with " + foes[0].name : "The " + bare(vName2(c.village)) + "–" + bare(foes[0].name) + " War of " + c.year),
    no: canon ? canon.no : declaredGreat ? ((c.world && c.world.greatNo) || 1) : 0,
    /* A canon great war runs to the year the histories close it, not to a
       private countdown. This is why the Second Great Ninja War could report
       itself "over" in 963 when it ran to 969: the player's war object rolled
       its own 3-6 year span and then announced the end of the whole war.
       One more than the difference, because the year in which it begins counts
       as well: the Fourth would be over in the same moment otherwise. */
    years: canon ? Math.max(1, canon.to - c.year + 1) : rr(3, 6) + (multi ? foes.length - 1 : 0),
    momentum: cl(50 - (foes.length - 1) * 8), contribution: 0, stage: 0,
    side, great, allied: false,
    foes, allies: coalition.map((a) => allyEntry(c, a, true)).concat(sworn.map((a) => allyEntry(c, a))), active: 0,
    pool: ERA.hideVillages ? ["thug", "genin", "chunin"] : ERA.pool, champs: opts.champs || null,
    reinforced: 0, called: 0, joined: 0,
    blurb: opts.blurb || (multi
      ? "You are at war with " + foes.length + " of them at once, and they have joined together against you."
      : "Both sides have called up everybody who can fight."),
  };
  w.foes.forEach((f) => { if (f.will == null) f.will = rr(58, 84); });
  w.foes.forEach((f) => { if (f.kind === "village") { rememberVillage(c, f.key, cap(side) + " went to war with " + f.name, -4); if (c.rank >= 6 && f.leaderName) remember(c, f.leaderName, "You made war on my village in " + c.year, -5); } });
  /* no two fronts on the same ground */
  const used = [];
  w.foes.forEach((f) => {
    if (used.includes(f.front)) {
      const free = BATTLE_SITES.filter((x) => !used.includes(x));
      f.front = free.length ? pick(free) : f.front;
    }
    used.push(f.front);
  });
  focusFoe(w, 0);
  (w.allies || []).forEach((a) => { if (a.committed) { a.front = null; a.front = pick(freeSites(w, a)); } });
  c.war = w;
  const joiningLate = canon && c.year > canon.from;
  P(L, joiningLate
    ? w.name + " is in its " + (ORDINALS[Math.min(9, Math.max(1, c.year - canon.from + 1)) - 1] || "later").toLowerCase() + " year, and now you have to fight in it as well. "
      + cap(side) + " against " + foeSummary(w) + (leads(c) ? ". You lead your army at " : ". You have been sent to ") + lowerName(w.front) + "."
    : w.name + " has begun. " + cap(side) + " against " + foeSummary(w) + ". The fighting begins at " + lowerName(w.front) + ".", "e");
  if (w.blurb) P(L, w.blurb, "n");
  const inFromTheStart = w.allies.filter((a) => a.committed);
  const notYet = w.allies.filter((a) => !a.committed);
  if (inFromTheStart.length) P(L, joinList(inFromTheStart.map((a) => a.name)) + (inFromTheStart.length > 1 ? " fight" : " fights") + " on your side, at " + joinList(inFromTheStart.map((a) => lowerName(a.front))) + ".", "g");
  if (notYet.length) P(L, "These have promised to help you, but are not fighting yet: " + joinList(notYet.map((a) => a.name)) + ". You have to ask them.", "n");
  /* one headline for the declaration, however many they are — but a canon Great War was
     already announced to the world on the calendar year it actually started (see HISTORIC).
     somebody posted to its front years late (too young at the outbreak, for instance) is
     not a fresh declaration, and saying so a second time, years off, is exactly the "the
     war doesn't happen in the year it's supposed to" bug: the headline that actually
     matters here is that this village has joined a war already in progress. */
  const against = shortList(foes.map((f) => f.name), 3) + (multi ? "" : ", led by " + foes[0].leaderName), many = ERA.hideVillages;
  newsItem(c, canon ? cap(side) + (many ? " are" : " is") + " fighting in " + w.name + " now, against " + against + "."
    : cap(w.name) + " has begun. " + cap(side) + (many ? " fight" : " fights") + " against " + against + ".", "WAR", true);
  if (declaredGreat) P(L, "This is not a border war anymore. " + foes.length + " countries at once: this is a Great War, and it began with you.", "e");
}


export function beginClanWar(c, L, foeArg) {
  const asked = foeArg !== undefined && foeArg !== null;
  const wanted = (Array.isArray(foeArg) ? foeArg : asked ? [foeArg] : []).filter(Boolean);
  const clans = wanted.filter((x) => x !== c.clan && !clanGone(c, x));
  if (asked) {
    /* you named your targets. if every one of them is already gone, there is no war to start
       — the world does not get to substitute somebody you never asked for. */
    if (!clans.length) { if (L) P(L, wanted.length ? "There is nobody left who could fight for " + joinList(wanted.map((x) => "the " + x)) + "." : "There is nobody left to fight.", "n"); return; }
    buildWar(c, L, { foes: clans.map((x) => clanFoe(c, x)) });
    return;
  }
  const list = liveClans(c).filter((x) => x !== c.clan && !pactHolds(c, x));
  if (!list.length) return;
  buildWar(c, L, { foes: [clanFoe(c, pick(list))] });
}


export const pactHolds = (c, key) => !!(c.pacts && c.pacts[key] > c.year);

export function beginWar(c, L, forcedEnemy, great, withMe) {
  const ERA = eraOf(c);
  const targets = Array.isArray(forcedEnemy) ? forcedEnemy : forcedEnemy ? [forcedEnemy] : [];
  if (ERA.hideVillages && !targets.length) { beginClanWar(c, L); return; }
  if (ERA.hideVillages && targets.length) {
    const clanTargets = targets.filter((t) => !VILLAGES.some((v) => v.id === t));
    if (clanTargets.length) { beginClanWar(c, L, clanTargets); return; }
  }
  const own = WAR_DEFS[ERA.id], def = own && c.year >= (own.since || 0) ? own : WAR_DEFS.third; /* before the Akatsuki and Kara make war openly, wars are between countries */
  worldEnsure(c);
  const canon = greatWarAt(c.year);
  if (def.fixed && !targets.length) {
    buildWar(c, L, {
      name: canon ? "The " + ORDINALS[canon.no - 1] + " Great Ninja War" : "The War against " + def.enemyName,
      great: true, champs: (def.champs || []).filter((id) => here(c, id)), blurb: def.blurb,
      withMe: (def.withMe || []).filter((k) => k !== c.village && villageExists(c, k)),
      foes: [{
        kind: "org", key: def.enemyName, name: def.enemyName, army: def.army,
        leaderName: !storyOn(c) ? freshName(c, null) : NAMED[def.leader] ? NAMED[def.leader].name : def.enemyName,
        leaderTitle: "their command", leaderId: storyOn(c) ? def.leader : null,
        strength: rr(70, 90), pressure: rr(14, 20), front: pick(BATTLE_SITES), out: false,
      }],
    });
    if (c.war) { c.war.pool = def.pool; c.war.side = def.side; c.war.allied = true; }
    return;
  }
  const opts = VILLAGES.filter((v) => v.id !== c.village && villageExists(c, v.id) && !c.razed.includes(v.name) && !pactHolds(c, v.id) && !isAnnexed(c, v.id));
  const evs = targets.length
    ? targets.map((t) => VILLAGES.find((v) => v.id === t)).filter(Boolean)
    : (opts.length ? [pick(opts)] : []);
  if (!evs.length) return;
  buildWar(c, L, { foes: evs.map((v) => villageFoe(c, v)), great, withMe });
}


/* the enemy is losing and sends for help */
export function enemyReinforce(c, L) {
  const w = c.war;
  if (!w || w.reinforced >= 2) return false;
  const taken = w.foes.map((f) => f.key).concat(committedAllies(w).map((a) => a.key), [c.village, c.clan]);
  const free = (k) => !taken.includes(k) && !pactHolds(c, k);
  let f = null;
  if (eraOf(c).hideVillages) {
    const opt = liveClans(c).filter(free);
    if (opt.length) f = clanFoe(c, pick(opt));
  } else {
    const opt = VILLAGES.filter((v) => there(c, v.id) && free(v.id) && !c.razed.includes(v.name));
    if (opt.length) f = villageFoe(c, pick(opt));
  }
  if (!f) return false;
  f.pressure = Math.round(f.pressure * 0.85);
  w.foes.push(f); w.reinforced += 1;
  w.momentum = cl(w.momentum - rr(8, 15));
  P(L, liveFoes(w)[0].name + " has asked " + f.name + " for help, and gets it. There is a second front now, at " + f.front + ".", "b");
  newsItem(c, f.name + " has entered " + w.name + " on the side of " + w.foes[0].name + ". There are " + liveFoes(w).length + " fronts now.", "WAR", true);
  return true;
}

/* a foe you have beaten out of the war */
export const lowerName = (n) => (n || "").replace(/^The /, "the ");

export function knockFoeOut(c, L, f, quiet) {
  f.out = true;
  const rest = liveFoes(c.war);
  P(L, cap(f.name) + " has pulled out of " + lowerName(c.war.name) + ". " + f.leaderName + " has signed a peace, because the war had cost too much.", "g");
  if (!quiet) reportWithdrawals(c, [f]);
  if (rest.length) focusFoe(c.war, 0);
}

/* several of them dropping out in the same year is one story, not five */
export function reportWithdrawals(c, gone) {
  if (!gone.length || !c.war) return;
  const rest = liveFoes(c.war);
  const tail = rest.length
    ? cap(shortList(rest.map((x) => x.name), 3)) + (rest.length > 1 ? " fight on." : " fights on.")
    : cap(c.war.side) + " is left holding the field.";
  if (gone.length === 1) {
    newsItem(c, cap(gone[0].name) + " has withdrawn from " + lowerName(c.war.name) + " after losing " + gone[0].front + ". " + tail, "WAR", true);
    return;
  }
  newsItem(c, cap(shortList(gone.map((f) => f.name), 3)) + " have all left " + lowerName(c.war.name) + " within one year. " + tail, "WAR", true);
}


/* ---------------- THE WAR, RUNNING WITHOUT YOU ----------------
   The old model was one number on a random walk with the player at the center
   of it. Every front was yours, every enemy was fighting you and nobody else,
   and the countries on your own side existed only as a button marked "call
   them" — so a great war read as five nations queueing up to fight one person.

   Now each committed ally holds a front of its own and fights on it whether or
   not you are there; enemies press whichever front is weakest rather than
   always yours; and every country in the enemy coalition has a will to keep
   going that is separate from its army. Countries leave when that runs out,
   and the war can be going well nationally while you are losing your own
   ground, or the reverse. */

/* places where nobody of your side stands yet */
export function freeSites(w, a) { const used = [w.front].concat((w.allies || []).filter((x) => x !== a && x.committed).map((x) => x.front)), l = BATTLE_SITES.filter((x) => !used.includes(x)); return l.length ? l : BATTLE_SITES; }
/* one off-screen engagement: somebody of ours against somebody of theirs */
export function frontClash(c, L, w, a, f, news) {
  /* two fronts in one year are not told with the same sentence */
  const one = (l, k) => { const u = (news.used = news.used || {}); let i = (c.year + site.length) % l.length; for (let t = 0; t < l.length && u[k + i]; t++) i = (i + 1) % l.length; u[k + i] = 1; return l[i]; };
  const ours = a.strength / 8.5 + rr(-3, 6);
  const theirs = f.strength / 8.5 + f.pressure / 6.0 + rr(-3, 6);
  const site = a.front || f.front;
  if (ours >= theirs) {
    f.strength -= rr(5, 12);
    f.will = cl(foeWill(f) - rr(4, 10));
    a.strength = cl(a.strength + rr(0, 3), 4, 100);
    news.push([one([cap(a.name) + " held " + site + (site === w.front ? " together with you against " + f.name + "." : " against " + f.name + ", without your help."), cap(f.name) + " attacked " + site + " twice this year, and " + a.name + " drove them back both times.", cap(a.name) + " has taken back the road at " + site + ". " + cap(f.name) + " lost a whole company there."], "g"), "g"]);
    return 3;
  }
  a.strength = cl(a.strength - rr(5, 12), 0, 100);
  f.strength += rr(0, 5);
  f.will = cl(foeWill(f) + rr(1, 4));
  news.push([one([cap(f.name) + " broke through the line at " + site + ". " + cap(a.name) + " had to fall back, and does not say how many people it has lost.", cap(a.name) + " has lost another two miles at " + site + ". " + cap(f.name) + " holds the hill above the road now.", cap(f.name) + " attacked " + site + " at night. " + cap(a.name) + " has lost the " + (/Bridge/.test(site) ? "bridge" : "camp") + " there, and has asked everybody for medics.", "There was fighting at " + site + " until the first snow, and " + f.name + " had the better of it. " + cap(a.name) + " cannot send anybody to you this year."], "b"), "b"]);
  return -3;
}


/* a country decides the war is not worth the next season of it */
export function foeSuesForPeace(c, L, f) {
  const w = c.war;
  f.out = true;
  P(L, cap(f.name) + " has asked for peace. " + f.leaderName + " signed it without telling the other allies.", "g");
  newsItem(c, cap(f.name) + " has withdrawn from " + lowerName(w.name) + ". " + f.leaderName + " signed a peace alone. The others call it a betrayal.", "WAR", true);
  liveFoes(w).forEach((o) => { o.will = cl(foeWill(o) - rr(5, 14)); });
}


/* the coalition decides where to put its weight this year */
export function enemyPlan(c, L, w, news) {
  const foes = liveFoes(w);
  if (!foes.length) return 0;
  const allies = committedAllies(w);
  let net = 0;
  /* they press whoever is weakest, which is not automatically you */
  const weakestAlly = allies.slice().sort((x, y) => x.strength - y.strength)[0];
  if (weakestAlly && weakestAlly.strength < 38 && roll(46)) {
    const f = foes.slice().sort((x, y) => y.strength - x.strength)[0];
    weakestAlly.strength = cl(weakestAlly.strength - rr(6, 14), 0, 100);
    net -= 3;
    news.push([cap(f.name) + " is attacking " + weakestAlly.name + " now, and not you.", "b"]);
    if (weakestAlly.strength <= 0) {
      weakestAlly.committed = false; weakestAlly.spent = true; weakestAlly.front = null;
      news.push([cap(weakestAlly.name) + " has been beaten. Its soldiers have gone home, and there is nobody left at that front.", "b"]);
      newsItem(c, cap(weakestAlly.name) + " has left " + lowerName(w.name) + ", because it had lost too much ground. " + cap(w.side) + " has to hold that front alone now.", "WAR", true);
      net -= 4;
    }
  }
  /* the ones who are losing lose their nerve, and some of them act on it.
     Will has to move at the speed a war actually moves or no country ever
     reaches the point of signing and the whole mechanic is decoration. */
  foes.forEach((f) => {
    if (f.strength < 34) f.will = cl(foeWill(f) - rr(4, 11));
    if (f.strength > 70) f.will = cl(foeWill(f) + rr(1, 4));
    /* losing the war overall wears them down even where their own front holds */
    if (w.momentum >= 60) f.will = cl(foeWill(f) - rr(3, 8));
    else if (w.momentum <= 34) f.will = cl(foeWill(f) + rr(1, 5));
    /* and every year of it costs something */
    f.will = cl(foeWill(f) - rr(0, 3));
  });
  const quitting = foes.filter((f) => foeWill(f) <= 0 || (foeWill(f) < 30 && roll(42)));
  /* never all of them at once — a war that evaporates is not a war either */
  quitting.slice(0, Math.max(0, foes.length - 1)).forEach((f) => { foeSuesForPeace(c, L, f); net += 5; });
  return net;
}


/* a neutral country reads which way it is going and picks a side */
export function neutralJoins(c, L, w, news) {
  if (eraOf(c).hideVillages || (w.joined || 0) >= 2) return 0;
  /* countries do not pick a side every single year, but they do pick one */
  if (!roll(26)) return 0;
  const taken = liveFoes(w).map((f) => f.key)
    .concat((w.allies || []).map((a) => a.key), [c.village]);
  const free = VILLAGES.filter((v) => there(c, v.id) && !taken.includes(v.id) && !c.razed.includes(v.name));
  if (!free.length) return 0;
  const v = pick(free);
  w.joined = (w.joined || 0) + 1;
  /* they join whichever side is winning, because that is what countries do */
  if (w.momentum >= 53 && !pactBroken(c, v.id)) {
    const a = allyEntry(c, v.id, true);
    w.allies.push(a);
    news.push([cap(a.name) + " is fighting on your side now, although you had not asked. They believe that you will win.", "g"]);
    newsItem(c, cap(a.name) + " has entered " + lowerName(w.name) + " alongside " + w.side + ", because of an old treaty.", "WAR", true);
    return 5;
  }
  if (w.momentum <= 46) {
    const f = villageFoe(c, v);
    f.will = rr(55, 80);
    w.foes.push(f);
    news.push([cap(f.name) + " is fighting against you now. They believe that you will lose.", "b"]);
    newsItem(c, cap(f.name) + " has entered " + lowerName(w.name) + " against " + w.side + ". There are " + liveFoes(w).length + " fronts now.", "WAR", true);
    return -6;
  }
  return 0;
}

export const pactBroken = (c, k) => false;


/* the whole war year: your front, their plan, and every front that is not yours */
export function warYear(c, L, roomMode) {
  const w = c.war;
  if (!w) return;
  const news = [];
  let net = 0;
  liveFoes(w).forEach((f) => { if (f.will == null) f.will = rr(58, 84); });
  (w.allies || []).forEach((a) => { if (a.committed && !a.front) a.front = pick(freeSites(w, a)); });

  /* every ally holds a front, and it goes how it goes */
  const allies = committedAllies(w);
  const foes = liveFoes(w);
  allies.forEach((a, i) => { const f = foes[i % foes.length]; if (f) net += frontClash(c, L, w, a, f, news); });

  net += enemyPlan(c, L, w, news);
  net += neutralJoins(c, L, w, news);

  /* your own front, which is the one you actually stand on */
  const yours = roomMode ? 0 : rr(-4, 5) - Math.round(warPressure(w) / 2.6);
  net += yours;
  if (roomMode && w.room) {
    /* the allies' fronts and the enemy's plans still move the war; they move your lines, and the lines are the war */
    const Fs = Object.values(w.room.fronts).filter((F) => liveFoes(w).some((f) => f.key === F.key));
    Fs.forEach((F) => { F.line = cl(F.line + Math.round(net / Math.max(1, Fs.length))); });
    if (Fs.length) w.momentum = cl(Math.round(Fs.reduce((s2, F) => s2 + F.line, 0) / Fs.length));
  } else w.momentum = cl(w.momentum + net);

  /* two lines at most, or a long war is nothing but bulletins */
  news.slice(0, 2).forEach(([t, k]) => P(L, t, k));
  return { net, yours, reported: news.length };
}
