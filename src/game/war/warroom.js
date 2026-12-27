/* The War Room: armies, orders, plans, peace, occupation */
import "../world/pulse.js"; /* load order: keep this line first */
import { lvlOf } from "../world/calendar.js";
import { BEASTS, CLANS, VILLAGES } from "../data/villages.js";
import { MOVES } from "../data/jutsu.js";
import { NAMED, NAMED_ERA, eraIndex, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { isDead, namedClan, namedVillage } from "../world/named.js";
import { buildIronCase, ironFix, ironInit } from "../law/scales.js";
import { ECHOES, chron, echo, isAncestor, relOf } from "../world/chronicle.js";
import { atWarWith, landAt, landOf } from "../world/lands.js";
import { safeTick } from "../world/organisations.js";
import { injure } from "../life/wholelife.js";
import { momentOf, movementStart, rumour } from "../world/consequences.js";
import { attitudeOf, kageDecide, placeAdd, remember, rememberVillage } from "../world/memory.js";
import { settleFoe } from "../world/pulse.js";
import { h12 } from "../world/minds.js";
import { v12CouncilVoice } from "../world/legacy.js";
import { addTitle, cap, livingAge, villageExists } from "../world/kagelines.js";
import { MAP_POS } from "../world/news.js";
import { allyEntry, committedAllies, foeWill, joinList, knockFoeOut, liveFoes, lowerName } from "./greatwars.js";
import { vName2, there } from "../world/incidents.js";
import { P, cl, pick, roll, rr } from "../core/helpers.js";
import { isPlayerNamed } from "../world/court.js";


/* ============================================================
   11.2 — THE AGE OF WAR
   The war is not a minigame. It is another way of playing the world.
   The War Room sits on top of the war that already exists: its foes
   become fronts, its momentum becomes the average of those front lines,
   and everything a front does lands in the same Chronicle, the same
   Times, the same prices and the same families as everything else.
   Once you have opened it, your side of the war runs month by month.
   ============================================================ */
export const VSHORT = { konoha: "Leaf", suna: "Sand", kiri: "Mist", kumo: "Cloud", iwa: "Stone", ame: "Rain", taki: "Waterfall", kusa: "Grass", oto: "Sound", uzu: "Whirlpool", yu: "Hot Water", yuki: "Snow" };

/* before the villages there are only clans: the War Room speaks of clans, war bands and clan lands */
export const preVillage = (c) => !!c && !c.founded && (!!eraOf(c).hideVillages || !villageExists(c, c.village));

export const myClanWord = (c) => (c.clan && c.clan !== "Civilian-born" ? c.clan : "Ronin");

export const roomShort = (c, key) => (key === c.village && preVillage(c) ? myClanWord(c) : VSHORT[key] || (VILLAGES.some((v) => v.id === key) ? vName2(key) : key));

export function roomPos(c, key) {
  if (MAP_POS[key] && !(preVillage(c) && key !== c.village)) return MAP_POS[key];
  const cv = (CLANS.find((x) => x.n === key) || {}).v;
  const home = MAP_POS[c.village] || [500, 300];
  /* a clan from the same land as yours is drawn across the field from you, spread out if there are several */
  if (cv === c.village || !MAP_POS[cv]) {
    const same = ((c.war && liveFoes(c.war)) || []).map((f) => f.key);
    const i = Math.max(0, same.indexOf(key)); const a = (-25 + i * 50) * Math.PI / 180;
    return [Math.max(80, Math.min(920, home[0] + Math.cos(a) * 260)), Math.max(60, Math.min(540, home[1] + Math.sin(a) * 170))];
  }
  const base = MAP_POS[cv]; const a = (h12(String(key)) % 360) * Math.PI / 180;
  return [Math.max(80, Math.min(920, base[0] + Math.cos(a) * 60)), Math.max(60, Math.min(540, base[1] + Math.sin(a) * 45))];
}

export const CLAN_RAIDS = ["THE NIGHT RAID", "THE RIVER CROSSING", "THE HILL CHARGE", "THE BURNING FIELDS", "THE WOLF PINCER", "THE BLOOD DAWN", "THE LONG AMBUSH", "THE FEINT AT THE FORD"];

export const GEN_TRAITS = {
  Brilliant: { d: "Better at everything, a little", atk: 1.1, def: 1.1 },
  Defensive: { d: "Holds a line like it owes them money", def: 1.25 },
  Aggressive: { d: "Wants to be moving forward", atk: 1.2, cas: 1.15 },
  Reckless: { d: "Wins big or loses big, and gets hurt", atk: 1.25, cas: 1.3, wound: 2.2 },
  Strategic: { d: "Sees the encirclement before anybody else", enc: 20 },
  Cautious: { d: "Brings people home", cas: 0.8, atk: 0.92 },
  Improviser: { d: "Makes something out of a bad month", swing: 2 },
  Beloved: { d: "People fight harder for them", morale: 3 },
  Intelligent: { d: "Reads the enemy before the enemy reads them", intel: 3 },
  Relentless: { d: "Breakthroughs are their speciality", brk: 15 },
};

export const CANON_GENERALS = { kakashi: ["Brilliant", "Defensive", "Improviser"], guy: ["Aggressive", "Beloved", "Relentless"], shikamaru: ["Strategic", "Cautious", "Intelligent"], shikaku: ["Strategic", "Brilliant"], minato: ["Brilliant", "Aggressive"], jiraiya: ["Improviser", "Beloved"], tsunade: ["Cautious", "Beloved"], ay: ["Aggressive", "Reckless"], onoki: ["Defensive", "Strategic"], gaara: ["Defensive", "Beloved"], mei: ["Brilliant", "Cautious"], kitsuchi: ["Defensive"], darui: ["Improviser", "Defensive"], hiruzen: ["Brilliant", "Defensive"], hashirama: ["Brilliant", "Beloved"], tobirama: ["Strategic", "Brilliant"], madara: ["Aggressive", "Brilliant"], asuma: ["Beloved", "Aggressive"], kurotsuchi: ["Aggressive"], rasa: ["Defensive"], chiyo: ["Strategic", "Intelligent"], killerb: ["Aggressive", "Beloved"], yagura: ["Reckless"], ino: ["Intelligent"], neji: ["Brilliant"], hinata: ["Cautious"] };

export const ARMY_ATTACH = ["Shinobi division", "Medical unit", "Sensor unit", "ANBU detachment", "Fortification unit", "Supply column", "Samurai company", "Puppet brigade", "Barrier corps"];

export const XP_LVL = [["Green", 0.85], ["Regular", 1], ["Veteran", 1.12], ["Elite", 1.25]];

export const ORDERS = {
  attack: { n: "Attack", d: "Push forward aggressively.", atk: 1.2, def: 0.9, push: true, cas: 1.3 },
  hold: { n: "Hold", d: "Maintain the line.", atk: 1, def: 1.1, cas: 0.9 },
  defend: { n: "Defend", d: "Prioritise casualties and territory.", atk: 0.8, def: 1.35, cas: 0.7 },
  breakthrough: { n: "Breakthrough", d: "Concentrate everything on one point.", atk: 1.1, def: 0.85, push: true, cas: 1.6, brk: true },
  encircle: { n: "Encircle", d: "Try to surround an enemy army. Needs ground to work with.", atk: 1, def: 0.9, push: true, cas: 1.3, enc: true },
  withdraw: { n: "Withdraw", d: "Give up ground to save the army.", atk: 0.5, def: 0.8, cas: 0.4, line: -4 },
  scorched: { n: "Scorched earth", d: "Destroy everything before you fall back. It will be remembered.", atk: 0.5, def: 0.9, cas: 0.5, line: -6, scorched: true },
};

export const PRIORITIES = {
  mobilize: { n: "War mobilisation", d: "More soldiers every month. The country gets poorer slowly.", men: 1.012, prosper: 1 },
  medical: { n: "Emergency medical programme", d: "Fewer of the wounded die. It costs.", cas: 0.72, prosper: 0.5 },
  fortify: { n: "Border fortification", d: "Every line is harder to push.", def: 1.25, prosper: 0.5 },
  total: { n: "Total mobilisation", d: "Everything for the war. Prosperity, approval and food pay for it, and people start to flee.", men: 1.03, atk: 1.15, prosper: 3, exhaust: 1.5, refugees: true },
};

export const ALLOC = [["weapons", "Weapons", "More equipment: attacks hit harder"], ["medicine", "Medicine", "Faster recovery, fewer dead"], ["fort", "Fortifications", "Lines are harder to push"], ["research", "Research", "Better techniques over time"], ["intel", "Intelligence", "Better information about the enemy"], ["food", "Food", "Keeps armies supplied"], ["relief", "Civilian relief", "Less unrest, fewer refugees"]];

export const OP_NAMES = ["IRON FANG", "RED LANTERN", "SILENT RAIN", "BROKEN MOON", "WHITE CRANE", "FALLING ASH", "LONG SHADOW", "NINE GATES", "BLACK TIDE", "PAPER STORM"];

export const OP_PHASES = [["break", "Break the front", "Push the line past 60."], ["encircle", "Encircle an army", "Destroy one of their armies in the field."], ["advance", "Advance on their capital", "Push the line past 85."], ["surrender", "Force surrender", "Take them out of the war."]];


export function warRole(c) {
  if ((c.rank >= 6 || !!c.founded) && !c.retired && (c.vil || c.founded)) return "kage";
  if (preVillage(c) && !c.retired && (c.clanRole === "Clan Head" || (c.myClan && c.myClan.headIsYou))) return "kage";
  if (c.anbu) return "anbu";
  if (c.iron && c.iron.seated) return "arbiter";
  if (c.rank >= 4) return "jonin";
  if (c.rank === 3) return "chunin";
  return "genin";
}

export function commanderPool(c, vid, n, clan) {
  const ids = Object.keys(NAMED).filter((id) => (clan ? namedClan(id) === clan : namedVillage(id) === vid) && !isDead(c, id) && !isPlayerNamed(c, id) && (NAMED_ERA[id] === undefined || NAMED_ERA[id] <= eraIndex(c)) && (() => { const a = livingAge(c, id); return a != null ? a >= 20 && a <= 80 : (c.roster || []).includes(id); })());
  ids.sort((a, b) => (CANON_GENERALS[b] ? 20 : 0) + lvlOf(c, b) - ((CANON_GENERALS[a] ? 20 : 0) + lvlOf(c, a)));
  const out = ids.slice(0, n).map((id) => ({ name: NAMED[id].name, id, traits: (CANON_GENERALS[id] || [pick(Object.keys(GEN_TRAITS))]).slice(0, 3) }));
  while (out.length < n) { const t = Object.keys(GEN_TRAITS); out.push({ name: freshName(c, clan && clan !== "Civilian-born" ? clan : null), id: null, traits: [pick(t), pick(t)].filter((x, i, a) => a.indexOf(x) === i) }); }
  return out;
}

export const ORDINAL_N = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

export function makeArmy(c, i, vid, men, cmd, front, foe) {
  return {
    id: (foe ? "e" : "m") + vid + i, n: !foe && preVillage(c) ? ORDINAL_N[i] + " " + myClanWord(c) + " war band" : ORDINAL_N[i] + " " + (VSHORT[vid] || (villageExists(c, vid) ? vName2(vid) : "Clan")) + " Army", vid,
    men, morale: rr(62, 82), org: rr(70, 90), supply: rr(62, 85), xp: rr(0, 2), cmd, front,
    att: foe ? [] : ARMY_ATTACH.slice().sort(() => Math.random() - 0.5).slice(0, rr(2, 4)), wounded: 0, plan: null,
  };
}

/* an enemy arrives with armies, whether it was there on the first day or joined in the third year */
export function roomAddFoe(c, R, f) {
  if (R.foes[f.key]) return;
  const w = c.war;
  const vid = f.kind === "village" ? f.key : null;
  const n = 1 + (f.strength >= 55 ? 1 : 0) + (w && w.great ? 1 : 0);
  const ecmd = vid ? commanderPool(c, vid, n) : [{ name: f.leaderName, id: f.leaderId || null, traits: ["Aggressive"] }].concat(commanderPool(c, null, n, f.key).filter((x) => x.name !== f.leaderName));
  R.foes[f.key] = [];
  for (let i = 0; i < n; i++) R.foes[f.key].push(makeArmy(c, i, vid || f.key, Math.round(f.strength * rr(300, 480)), ecmd[i] || ecmd[0], f.key, true));
  if (!vid) R.foes[f.key].forEach((a, i2) => { a.n = ORDINAL_N[i2] + " " + f.key + " war band"; });
  if (!R.fronts[f.key]) R.fronts[f.key] = { key: f.key, site: f.front, line: 50, order: "hold", occupied: false, encircled: 0, cas: 0 };
}

export function warRoomInit(c) {
  const w = c.war; if (!w) return null;
  if (w.room) return w.room;
  const foes = liveFoes(w);
  const home = c.village;
  const base = c.vil ? Math.max(45000, (c.vil.shinobi || 600) * 90) : rr(45000, 75000);
  const nA = Math.min(6, 2 + foes.length + (w.great ? 1 : 0));
  const cmds = preVillage(c) ? commanderPool(c, home, nA, c.clan && c.clan !== "Civilian-born" ? c.clan : "__none") : commanderPool(c, home, nA);
  const R = {
    month: 0, armies: [], foes: {}, fronts: {}, alloc: { weapons: 20, medicine: 15, fort: 15, research: 10, intel: 10, food: 20, relief: 10 },
    priority: null, doctrine: null, intel: 25, research: 0, exhaust: 8, cas: { mine: 0, theirs: 0 }, assets: [], ops: [], offers: {}, part: -1, resign: 0, began: c.year, log: [],
  };
  foes.forEach((f) => { R.fronts[f.key] = { key: f.key, site: f.front, line: cl(50 + Math.round((w.momentum - 50) / 2), 20, 80), order: "hold", occupied: false, encircled: 0, cas: 0 }; });
  for (let i = 0; i < nA; i++) {
    const f = foes[i % Math.max(1, foes.length)];
    R.armies.push(makeArmy(c, i, home, Math.round(base / nA * (0.8 + Math.random() * 0.4)), cmds[i], f ? f.key : null, false));
  }
  foes.forEach((f) => roomAddFoe(c, R, f));
  w.room = R;
  roomFix(c, R);
  cmdTally(c, "wars");
  chron(c, { cat: "war", line: c.rank >= 6 ? c.name : null, txt: w.name + ": the War Room opens. " + R.armies.length + " armies, " + foes.length + " front" + (foes.length === 1 ? "" : "s") + "." });
  return R;
}

export const trMul = (a, k, dflt) => ((a && a.cmd && !a.wounded ? a.cmd.traits : []) || []).reduce((m, t) => m * ((GEN_TRAITS[t] || {})[k] || 1), dflt == null ? 1 : dflt);

export const trAdd = (a, k) => ((a && a.cmd && !a.wounded ? a.cmd.traits : []) || []).reduce((m, t) => m + ((GEN_TRAITS[t] || {})[k] || 0), 0);

export function armyStr(a, R) {
  const xp = (XP_LVL[a.xp] || XP_LVL[1])[1];
  return (a.men / 1000) * (a.morale / 70) * (a.org / 80) * (0.55 + a.supply / 170) * xp * (1 + (R ? R.research : 0) / 400);
}

export function spreadLoss(list, n) {
  const tot = list.reduce((s, a) => s + a.men, 0) || 1;
  list.forEach((a) => { a.men = Math.max(0, a.men - Math.round(n * a.men / tot)); });
}

/* what several months of it did to everybody else */
export function warAftermath(c, L, months, cas, theirs) {
  const w = c.war; const R = w && w.room; if (!R) return;
  const dead = cas + theirs;
  if (dead >= 3000) newsItem(c, dead.toLocaleString() + " FALL IN " + (months === 1 ? "A MONTH" : months === 3 ? "THREE MONTHS" : months + " MONTHS") + " OF FIGHTING in " + lowerName(w.name) + ". " + cap(w.side) + " lost " + cas.toLocaleString() + ".", "WAR", dead >= 10000);
  const st = (c.formerStudents || []).filter((s2) => !s2.dead && !s2.rogue);
  if (st.length && roll(12 * months)) { const s2 = pick(st); s2.path = (s2.path || []).concat([{ y: c.year, t: "was wounded at " + (Object.values(R.fronts)[0] || {}).site }]); P(L, "Your former student " + s2.name + " was wounded at the front. They wrote to say it was nothing. It was not nothing.", "b"); }
  (c.kids || []).forEach((k) => { if (!k.dead && k.age >= 16 && k.age <= 45 && k.drafted !== w.name && roll(40)) { k.drafted = w.name; P(L, k.name + " has been called up for " + lowerName(w.name) + ". They did not tell you until the orders were already signed.", "b"); } });
  if (R.exhaust >= 60 && roll(20 * months / 3 + 5) && c.year !== R.resignY) {
    R.resignY = c.year; R.resign += 1;
    if (warRole(c) === "kage") { c.standing = cl(c.standing - 4); if (c.vil && c.vil.council) c.vil.council.forEach((m) => { m.loyalty = cl(m.loyalty - 4); }); P(L, "The opposition in council has demanded your resignation over the war. They have the casualty lists and they read them out.", "b"); }
    if (preVillage(c)) {
      chron(c, { cat: "villages", txt: "Among the " + myClanWord(c) + ", the elders demand that the head of the clan end " + lowerName(w.name) + "." });
      newsItem(c, "War-weariness among the " + myClanWord(c) + ": the elders count " + R.cas.mine.toLocaleString() + " dead and want the war ended.", "THE VILLAGES");
    } else {
    chron(c, { cat: "villages", txt: "In " + (villageExists(c, c.village) ? vName2(c.village) : "the village") + ", the opposition demands the " + (c.rank >= 6 ? "Kage's" : "tower's") + " resignation over " + lowerName(w.name) + "." });
    newsItem(c, "War-weariness in " + (villageExists(c, c.village) ? vName2(c.village) : "the village") + ": the opposition demands resignation after " + R.cas.mine.toLocaleString() + " dead.", "THE VILLAGES");
    }
  }
}


/* ---- war plans ---- */
export function opStart(c, L, key, armyId) {
  const R = c.war && c.war.room; if (!R) return;
  const F = R.fronts[key]; if (!F) return;
  const a = R.armies.find((x) => x.id === armyId) || R.armies.find((x) => x.front === key);
  const n = "OPERATION " + pick(OP_NAMES.filter((x) => !(R.ops || []).some((o) => o.n.endsWith(x))) || OP_NAMES);
  const op = { id: (R.opNo = (R.opNo || 0) + 1), n, key, phase: 0, started: c.year, month: R.month, age: 0, army: a ? a.id : null, done: null };
  R.ops.push(op);
  cmdTally(c, "ops");
  if (a) a.front = key;
  F.order = "breakthrough";
  chron(c, { cat: "war", line: c.name, txt: n + " begins against " + (liveFoes(c.war).find((f) => f.key === key) || {}).name + " at " + F.site + "." });
  P(L, n + " has begun. Phase one: break the front at " + F.site + ".", "e");
}

export function opCheck(c, L, op, ev) {
  const w = c.war; const R = w && w.room; if (!R || op.done) return;
  const F = R.fronts[op.key]; const f = (w.foes || []).find((x) => x.key === op.key);
  op.age += 1;
  const ph = OP_PHASES[op.phase][0];
  const met = ph === "break" ? F.line >= 60 : ph === "encircle" ? F.encircled > (op.enc0 || 0) : ph === "advance" ? F.line >= 85 : !f || f.out || foeWill(f) <= 10;
  if (ph === "encircle" && op.enc0 == null) op.enc0 = F.encircled;
  if (met) {
    op.phase += 1; op.age = 0;
    if (op.phase >= OP_PHASES.length) {
      op.done = "success"; cmdTally(c, "opsWon");
      chron(c, { cat: "war", big: true, line: c.name, txt: op.n + " succeeds: " + (f ? f.name : "the enemy") + " is out of the war." });
      c.standing = cl(c.standing + 8); addTitle(c, "Planner of " + op.n.replace("OPERATION ", "Operation ").toLowerCase().replace(/(^|\s)\S/g, (m) => m.toUpperCase()));
      momentOf(c, op.n, "Every phase, as planned.", "gold");
      return;
    }
    const nx = OP_PHASES[op.phase];
    F.order = nx[0] === "encircle" ? "encircle" : "attack";
    ev.push([op.n + ": phase " + op.phase + " complete. Next: " + nx[1].toLowerCase() + ".", "e"]);
  } else if (op.age >= 10) {
    op.done = "failed";
    F.order = "hold";
    chron(c, { cat: "war", line: c.name, txt: op.n + " is abandoned at phase " + (op.phase + 1) + ", " + OP_PHASES[op.phase][1].toLowerCase() + "." });
    ev.push([op.n + " has stalled for ten months and been called off.", "b"]);
  }
}


/* ---- strategic assets ---- */
export const ASSETS = [
  { id: "beast", n: (c) => "Release the " + ((BEASTS.find((b) => c.beast && b.id === c.beast.id) || {}).tails || "") + "-Tails", ok: (c) => !!c.beast, push: [18, 26], kill: [6000, 14000], fear: 16, blame: 8, t: "a tailed beast", self: (c, L) => { c.health = cl(c.health - rr(10, 25)); P(L, "It came out of you and it did what it does. You were not entirely in there while it did.", "b"); } },
  { id: "edo", n: () => "Raise the dead with Edo Tensei", ok: (c) => (c.jutsu || []).includes("Edo Tensei"), push: [14, 22], kill: [4000, 9000], fear: 14, blame: 10, t: "Edo Tensei", self: (c) => { c.darkDeeds = (c.darkDeeds || 0) + 2; } },
  { id: "gates", n: () => "Open the Eight Gates", ok: (c) => (c.jutsu || []).some((j) => /^Gate of/.test(j)), push: [10, 16], kill: [1500, 4000], fear: 8, blame: 0, t: "the Eight Gates", self: (c, L) => { c.health = cl(c.health - rr(20, 40)); if (roll(35) && typeof injure === "function") injure(c, L, "The gates took something and did not give it back."); } },
  { id: "forbidden", n: () => "Use a forbidden technique", ok: (c) => (c.jutsu || []).some((j) => MOVES[j] && MOVES[j].tier >= 6 && j !== "Edo Tensei"), push: [12, 20], kill: [3000, 8000], fear: 10, blame: 6, t: "a forbidden technique", self: (c) => { c.health = cl(c.health - rr(5, 15)); } },
  { id: "summon", n: (c) => "Call your summons to the front", ok: (c) => !!c.summon, push: [8, 13], kill: [800, 2500], fear: 5, blame: 0, t: "a legendary summoning" },
  { id: "baryon", n: () => "Baryon Mode", ok: (c) => (c.jutsu || []).includes("Baryon Mode"), push: [20, 28], kill: [5000, 12000], fear: 12, blame: 2, t: "Baryon Mode", self: (c, L) => { c.health = cl(c.health - 35); P(L, "You used a power that burns up your own life, and it took years off the end of it.", "b"); } },
  { id: "strike", n: (c) => (preVillage(c) ? "Send the clan's strongest as a strike team" : "Send a Kage-level strike team"), ok: (c) => warRole(c) === "kage", push: [8, 12], kill: [1000, 3000], fear: 6, blame: 0, t: "a Kage-level strike" },
];

export function useAsset(c, L, id, key) {
  const w = c.war; const R = w && w.room; const A = ASSETS.find((x) => x.id === id); if (!R || !A || !A.ok(c) || R.assets.includes(id)) return;
  const F = R.fronts[key]; const f = liveFoes(w).find((x) => x.key === key); if (!F || !f) return;
  R.assets.push(id);
  roomFix(c, R);
  const dcA = docOf(R);
  const push = Math.round(rr(A.push[0], A.push[1]) * (dcA.asset || 1)); const dead = Math.round(rr(A.kill[0], A.kill[1]) * (dcA.asset || 1));
  F.line = cl(F.line + push); f.will = cl(foeWill(f) - A.fear * (dcA.fear || 1));
  styleTally(c, R, "assets");
  const breach = R.roe.forbidden && ["edo", "forbidden", "baryon"].includes(id);
  if (breach) { polAdd(R, "civilian", -5); polAdd(R, "council", -5); P(L, "You broke your own rules of engagement: forbidden techniques were prohibited in this war. You prohibited them.", "b"); }
  const blameX = (A.blame || 0) * (dcA.blame || 1) * (breach ? 2 : 1); f.strength = Math.max(0, f.strength - dead / 900);
  spreadLoss((R.foes[key] || []).filter((a) => a.men > 0), dead);
  R.cas.theirs += dead;
  if (A.self) A.self(c, L);
  const root = chron(c, { cat: "war", big: true, line: c.name, txt: cap(w.side) + " uses " + A.t + " at " + F.site + " in " + lowerName(w.name) + ". " + dead.toLocaleString() + " dead in an afternoon." });
  momentOf(c, A.n(c).toUpperCase(), dead.toLocaleString() + " dead at " + F.site + ".", "blood");
  if (blameX) {
    newsItem(c, cap(w.side) + " has used " + A.t + " at " + F.site + ". Every major nation has condemned the action." + (breach ? " It had promised not to." : ""), "WAR", true);
    VILLAGES.forEach((v) => { if (villageExists(c, v.id) && v.id !== c.village) rememberVillage(c, v.id, cap(w.side) + " used " + A.t + " in " + c.year, -Math.round(blameX / 2)); });
    if (c.rogue) c.infamy = cl(c.infamy + blameX); else c.standing = cl(c.standing - Math.round(blameX / 3));
    R.crimes = (R.crimes || 0) + 1;
    const I = c.iron;
    if (I && !I.seated && roll(40 + blameX * 2)) chron(c, { cat: "courts", cause: root, big: true, txt: "The Iron Scales opens an inquiry into the use of " + A.t + " at " + F.site + "." });
    else if (I && I.seated && typeof buildIronCase === "function" && roll(50)) { try { const k2 = buildIronCase(c, { kind: "orders" }); if (k2) I.docket.push(k2); } catch (e) { /* not every era has the case */ } }
  } else newsItem(c, cap(w.side) + " turned " + F.site + " with " + A.t + ".", "WAR", true);
}


/* ---- the table where it ends ---- */
/* what you cannot ask for when you came to the table because you had to */
export const WEAK_BARRED = ["annex", "abdicate", "disarm", "reparations"];

export const PEACE_TERMS = [
  { id: "annex", g: "Territory", n: "Annex their land", w: 60, kind: "land", need: (F) => F.line >= 85, needTxt: "your line past 85", not: ["return"] },
  { id: "return", g: "Territory", n: "Return occupied ground", w: -10, not: ["annex"] },
  { id: "neutral", g: "Territory", n: "Create a neutral zone", w: 5 },
  { id: "reparations", g: "Resources", n: "Reparations", w: 20, kind: "reparations" },
  { id: "trade", g: "Resources", n: "Trade rights", w: 10 },
  { id: "disarm", g: "Military", n: "Disarm them", w: 30, kind: "disarm" },
  { id: "demil", g: "Military", n: "Demilitarise the border", w: 10 },
  { id: "prisoners", g: "Military", n: "Prisoner exchange", w: -5 },
  { id: "recognize", g: "Political", n: "Recognise their government", w: -10, not: ["abdicate"] },
  { id: "abdicate", g: "Political", n: "Force their Kage to abdicate", w: 40, kind: "puppet", not: ["recognize"], village: true },
  { id: "refugees", g: "Humanitarian", n: "Refugee return", w: 0 },
  { id: "rebuild", g: "Humanitarian", n: "Reconstruction, paid by you", w: -12 },
  { id: "crimes", g: "Humanitarian", n: "War-crimes investigation", w: 15, kind: "trial" },
];

export function peaceOdds(c, key, terms) {
  const w = c.war; const R = w && w.room; const f = w && (w.foes || []).find((x) => x.key === key); if (!R || !f) return 0;
  const F = R.fronts[key] || { line: 50 };
  const occ = (R.occ || {})[key];
  const wsum = terms.reduce((s, t) => { let x = (PEACE_TERMS.find((y) => y.id === t) || {}).w || 0; if (t === "annex" && occ && occ.mode === "annex" && occ.control >= 50) x = 20; if (t === "crimes" && R.enemyCrimes) x -= 10; return s + x; }, 0);
  return cl(Math.round(45 + (F.line - 50) * 1.4 + (65 - foeWill(f)) * 0.9 + (R.mediated ? 10 : 0) + (R.weak ? 20 : 0) - wsum), 3, 97);
}

export function peaceTable(c, L, key, terms) {
  const w = c.war; const R = w && w.room; const f = w && liveFoes(w).find((x) => x.key === key); if (!R || !f) return false;
  const F = R.fronts[key];
  if (R.weak) terms = terms.filter((t) => !WEAK_BARRED.includes(t));
  R.proposed = R.clock || 0;
  const odds = peaceOdds(c, key, terms);
  if (!roll(odds)) {
    f.will = cl(foeWill(f) + 4);
    if (f.kind === "village") kageDecide(c, key, "rejected", "walked out of peace talks in " + lowerName(w.name));
    P(L, cap(f.name) + "'s envoys read your terms, folded them, and walked out. The war goes on.", "b");
    return false;
  }
  const W = c.world || (c.world = {});
  const named = "The Peace of " + (F.site || "the border");
  const done = [];
  terms.forEach((t) => {
    const T2 = PEACE_TERMS.find((x) => x.id === t); if (!T2) return;
    if (T2.need && !T2.need(F)) return;
    if (T2.village && f.kind !== "village") return;
    if (T2.kind) { try { settleFoe(c, L, { key: f.key, name: f.name, leader: f.leaderName }, T2.kind); } catch (e) { /* a term that cannot apply is dropped */ } }
    else if (t === "return") { if (!c.pacts) c.pacts = {}; c.pacts[f.key] = c.year + rr(10, 20); rememberVillage(c, f.key, "They gave back the ground they took", 3); }
    else if (t === "neutral" || t === "demil") { const I = c.iron || (c.iron = ironInit(c)); ironFix(I); I.treaties.push({ name: t === "neutral" ? "The " + (F.site || "Border").replace(/^the /, "") + " Neutral Zone" : named + " (the demilitarised border)", a: c.village, b: f.key, provs: ["nomil"], year: c.year, peace: 2, broken: null, by: c.name }); }
    else if (t === "trade") { c.tradeRights = c.tradeRights || {}; c.tradeRights[f.key] = { name: f.name, until: c.year + rr(12, 20), yearly: rr(25000, 70000) }; }
    else if (t === "prisoners") { c.standing = cl(c.standing + 3); rememberVillage(c, f.key, "Our prisoners came home", 2); }
    else if (t === "refugees") { (W.refugees || []).forEach((r) => { if (!r.settled && [r.from, r.to].includes(f.key) || (!r.settled && r.from === c.village)) r.settled = c.year; }); [c.village, f.key].forEach((v) => { const L2 = landAt(c, v); if (L2) L2.prosper = cl(L2.prosper + 4); }); }
    else if (t === "rebuild") { const cost = Math.min(c.ryo, 180000); c.ryo -= cost; [c.village, f.key].forEach((v) => { const L2 = landAt(c, v); if (L2) { L2.prosper = cl(L2.prosper + 8); L2.rebuild = Math.max(0, (L2.rebuild || 0) - 2); } }); c.standing = cl(c.standing + 4); rememberVillage(c, f.key, "They paid to rebuild what they burned", 6); }
    done.push(T2.n.toLowerCase());
  });
  f.peace = true;
  cmdTally(c, "peaces"); styleTally(c, R, "peace", 3);
  if (R.occ && R.occ[f.key] && terms.includes("return")) delete R.occ[f.key];
  knockFoeOut(c, L, f, true);
  const harsh = terms.some((t) => ["annex", "abdicate", "disarm"].includes(t));
  if (f.kind === "village") { kageDecide(c, f.key, "signed", "signed " + named); if (f.leaderName) remember(c, f.leaderName, harsh ? "You dictated the peace to my village" : "You made a peace my village could live with", harsh ? -6 : 4); }
  const root = chron(c, { cat: "war", big: true, line: c.name, txt: named + " ends the war between " + w.side + " and " + f.name + (done.length ? ": " + joinList(done) + "." : ".") });
  newsItem(c, named.toUpperCase() + " is signed. " + cap(f.name) + " is out of " + lowerName(w.name) + (done.length ? ", on terms of " + joinList(done.slice(0, 4)) : "") + ".", "WAR", true);
  echo(c, "peaceReview", rr(4, 12), { root, name: named, harsh, a: c.village, b: f.key });
  momentOf(c, named.toUpperCase(), "Signed. " + cap(f.name) + " is out of the war.", "gold");
  return true;
}

ECHOES.peaceReview = (c, L, e) => {
  const lawful = roll(e.harsh ? 35 : 80);
  chron(c, { cat: "courts", cause: e.root, big: !lawful, txt: "The Iron Scales reviews " + e.name + " and finds it " + (lawful ? "lawful" : "unlawful: signed at the point of a sword, and not binding on the generations after") + "." });
  if (!lawful) { rememberVillage(c, e.b, "Tetsu said the peace forced on us was unlawful", 3); newsItem(c, "Tetsu has found " + e.name + " unlawful. " + vName2(e.b) + " is already quoting the ruling.", "THE COURTS", true); }
};

export function tradeTick(c, L) {
  Object.entries(c.tradeRights || {}).forEach(([k, t]) => { if (c.year > t.until) { delete c.tradeRights[k]; return; } c.ryo += t.yearly; });
}

/* the year's accounting, for a war the War Room has been running */
export function warRoomYear(c, L) {
  const w = c.war; const R = w && w.room; if (!R) return null;
  let cas = 0, theirs = 0; const left = Math.max(0, 12 - R.month);
  for (let i = 0; i < left && c.war && liveFoes(c.war).length; i++) { const r = warMonth(c, L, true); cas += r.cas; theirs += r.theirs; }
  if (c.war && c.war.room) { if (left) warAftermath(c, L, left, cas, theirs); c.war.room.month = 0; }
  return { cas, theirs };
}

export function roomRole(c, L, act, key) {
  const w = c.war; const R = w && w.room; if (!R) return;
  const F = R.fronts[key] || Object.values(R.fronts)[0]; if (!F) return;
  R.part = R.month;
  const role = warRole(c);
  const f = liveFoes(w).find((x) => x.key === F.key);
  if (act === "line") {
    const lo = role === "genin" ? 0 : role === "chunin" ? 1 : 2, hi = role === "genin" ? 2 : role === "chunin" ? 3 : 4;
    const d = rr(lo, hi); F.line = cl(F.line + d); w.contribution = (w.contribution || 0) + 1;
    c.health = cl(c.health - rr(0, role === "genin" ? 9 : 6)); c.standing = cl(c.standing + 1);
    if (roll(role === "genin" ? 9 : 6) && typeof injure === "function") injure(c, L, "It happened at " + F.site + ", in " + lowerName(w.name) + ".");
    P(L, (role === "genin" ? "You held your place in the line at " : role === "chunin" ? "Your squad took and held a ridge at " : "Your company pushed through at ") + F.site + ". " + (d ? "The line moved " + d + "." : "The line did not move. You did not lose it either."), d ? "g" : "n");
  } else if (act === "sabotage") {
    const cv = docOf(roomFix(c, R)).covert || 1; styleTally(c, R, "covert");
    (R.foes[F.key] || []).forEach((a) => { a.supply = cl((a.supply || 70) - Math.round(20 * cv)); a.morale = cl(a.morale - Math.round(6 * cv)); });
    P(L, "Your team burned a supply depot behind their lines at " + F.site + ". Their armies will be hungry for a month.", "e");
  } else if (act === "assassinate") {
    const tg = (R.foes[F.key] || []).filter((a) => a.men > 0 && a.cmd)[0];
    styleTally(c, roomFix(c, R), "covert");
    if (tg && roll(40 * (docOf(R).covert || 1))) { const old = tg.cmd.name; if (tg.cmd.id && NAMED[tg.cmd.id]) { tg.wounded = 4; P(L, "You reached " + old + ". They lived, but they will not be commanding the " + tg.n + " for a while.", "e"); } else { tg.cmd = { name: freshName(c, null), id: null, traits: [] }; chron(c, { cat: "war", line: c.name, txt: old + ", commanding the " + tg.n + ", is assassinated at " + F.site + "." }); P(L, old + " is dead. The " + tg.n + " has a commander nobody has heard of.", "e"); } }
    else { c.health = cl(c.health - rr(10, 25)); P(L, "The assassination failed. You got out. Two of your team did not.", "b"); }
  } else if (act === "intel") {
    R.intel = cl(R.intel + Math.round(22 * (docOf(roomFix(c, R)).covert || 1))); styleTally(c, R, "covert");
    P(L, "A raid on their signals post at " + F.site + ". You know their order of battle now, or most of it.", "g");
  } else if (act === "inquiry") {
    const I = c.iron; if (I) I.legit = cl((I.legit || 50) + 3);
    chron(c, { cat: "courts", line: c.name, big: true, txt: "The Arbiter opens a war-crimes inquiry into " + lowerName(w.name) + "." });
    P(L, "You opened an inquiry into what was done in " + lowerName(w.name) + ". Both sides are furious.", "e");
  } else if (act === "mediate") {
    R.mediated = c.year;
    P(L, "You offered the court at Tetsu as a place to talk. It will make any peace easier to sign.", "g");
  }
}

export function v112Tick(c, L) { safeTick(tradeTick, c, L); }


/* ============================================================
   11.3 — THE ART OF WAR
   Deeper, not wider. Doctrines that change how a war is fought, armies
   with histories, fronts with ground and weather and roads under them,
   supply that comes from somewhere, a council that argues, a government
   that can lose patience, an enemy with plans of its own, rules you can
   break, land you have to hold after you take it, and a record of how
   you commanded that outlives you.
   ============================================================ */
export const DOCTRINES_WAR = {
  shock: { n: "Shock doctrine", d: "Faster attacks and better breakthroughs. Higher casualties, heavy supply use.", atk: 1.18, brk: 15, cas: 1.22, supply: -3 },
  fortress: { n: "Fortress doctrine", d: "Much stronger defence, better against invasion. Offensives crawl.", def: 1.45, atk: 0.85, push: 0.6 },
  shadow: { n: "Shadow doctrine", d: "ANBU and intelligence first: sabotage, assassination, knowing more. Weaker armies in the line.", atk: 0.88, def: 0.95, covert: 1.6, intel: 2 },
  beast: { n: "Beast doctrine", d: "Strategic assets hit harder and frighten more. The politics of it are far worse.", asset: 1.4, fear: 1.5, blame: 1.6 },
  people: { n: "People's defence", d: "Militia and resilience. The country takes less damage and the ranks refill. Poor at attacking.", men: 1.1, prosper: 0.5, exhaust: 0.7, atk: 0.85, def: 1.1 },
};

export const DOCTRINE_OLD = { quality: "shock", mass: "people", depth: "fortress", mobile: "shock" };

/* a doctrine gets better the longer you actually fight by it */
export function docOf(R) {
  const D = DOCTRINES_WAR[R.doctrine] || DOCTRINES_WAR[DOCTRINE_OLD[R.doctrine]];
  if (!D) return {};
  const m = Math.min(1.5, 1 + (R.docMonths || 0) / 24);
  const out = { ...D };
  ["atk", "def", "cas", "men", "asset", "fear", "blame", "covert", "push"].forEach((k) => { if (typeof D[k] === "number") out[k] = 1 + (D[k] - 1) * m; });
  ["brk", "enc", "intel", "supply"].forEach((k) => { if (typeof D[k] === "number") out[k] = D[k] * m; });
  out.mastery = m;
  return out;
}

GEN_TRAITS.Political = { d: "Will not sacrifice their clan's forces", cas: 0.7, atk: 0.9 };


/* ---- the ground under a front ---- */
export const TERRAIN = {
  Mountains: { def: 1.25, atk: 0.9, d: "Defenders have every advantage." },
  Forest: { def: 1.1, amb: true, d: "Ambushes, on both sides." },
  Plains: { atk: 1.15, def: 0.9, flank: 10, d: "Room to manoeuvre, and room to die in." },
  River: { cross: true, d: "Whoever crosses without a bridge pays for it." },
  Village: { def: 1.15, civ: true, d: "People still live here." },
  Fortress: { def: 1.5, atk: 0.8, d: "Walls older than the villages." },
};

export const SITE_TERRAIN = { "Kannabi Bridge": "River", "the Kikyo Pass": "Mountains", "the Kamizuru Flats": "Plains", "the Valley of Clouds": "Mountains", "the Tenchi Bridge": "River", "the Rain border": "Village", "the Grass corridor": "Plains", "the Salt Flats": "Plains", "Sanshu Beach": "Plains", "the Northern Hills": "Forest" };

export const terrainOf = (site) => SITE_TERRAIN[site] || Object.keys(TERRAIN)[String(site || "").split("").reduce((a, ch) => a + ch.charCodeAt(0), 0) % 6];

export const WEATHER = { Clear: { d: "Clear." }, Rain: { atk: 0.92, d: "Rain. Rivers rise, roads turn to mud." }, Snow: { atk: 0.85, supply: -3, d: "Snow. Everything is slower and everybody is cold." }, Fog: { intel: -10, amb: true, d: "Fog. Nobody sees anybody coming." }, Storm: { atk: 0.9, def: 0.95, d: "A storm. Nothing works the way it should." }, Heat: { supply: -2, d: "Heat. Water matters more than kunai." } };

export function weatherFor(month) {
  const m = (month % 12 + 12) % 12;
  const pool = m <= 1 || m === 11 ? ["Snow", "Snow", "Clear", "Fog", "Storm"] : m >= 5 && m <= 7 ? ["Heat", "Clear", "Clear", "Storm", "Rain"] : ["Clear", "Rain", "Fog", "Clear", "Rain"];
  return pick(pool);
}

export const DEPOT_NAMES = ["the Northern Depot", "the River Depot", "the Old Mill Depot", "the Pass Depot", "the Cedar Depot", "the Crossroads Depot", "the Salt Road Depot", "the Hill Fort Depot"];

export const ROAD_NAMES = ["The Northern Road", "The Salt Road", "The Old Imperial Road", "The River Road", "The Cedar Road"];

export const EOP_NAMES = ["STONE HAMMER", "IRON CLOUD", "SAND COFFIN", "BLACK MIST", "THUNDER GATE", "RED TIDE", "FALLING PEAK", "GREY WOLF", "DEEP ROOT"];


/* everything 11.3 hangs on a room, added to rooms opened before it existed too */
export function roomFix(c, R) {
  if (!R) return R;
  if (R.clock == null) R.clock = R.month || 0;
  if (!R.pol) R.pol = { council: 60, daimyo: 60, military: 60, civilian: 62, clan: 60 };
  if (!R.roe) R.roe = { prisoners: true, medical: true, civilians: true, forbidden: false, neutral: true };
  if (!R.routes) R.routes = {};
  if (!R.eplans) R.eplans = {};
  if (!R.occ) R.occ = {};
  if (!R.exThr) R.exThr = [];
  if (!R.beat) R.beat = {};
  if (!R.style) R.style = { attack: 0, defend: 0, encircle: 0, covert: 0, assets: 0, scorched: 0, peace: 0 };
  if (DOCTRINE_OLD[R.doctrine]) R.doctrine = DOCTRINE_OLD[R.doctrine];
  Object.values(R.fronts || {}).forEach((F) => {
    if (!F.terrain) F.terrain = terrainOf(F.site);
    if (!F.infra) F.infra = { road: true, bridge: F.terrain === "River" ? true : null, depot: true, medical: false };
    if (!F.weather) F.weather = weatherFor(R.clock);
    if (!R.routes[F.key]) R.routes[F.key] = { depot: pick(DEPOT_NAMES), secure: rr(55, 80), cut: 0 };
  });
  if (!R.foeDoc) R.foeDoc = {};
  Object.keys(R.foes || {}).forEach((k) => { if (!R.foeDoc[k]) R.foeDoc[k] = pick(Object.keys(DOCTRINES_WAR)); });
  if (!R.road && Object.keys(R.fronts || {}).length) { const k = pick(Object.keys(R.fronts)); R.road = { n: pick(ROAD_NAMES), front: k, owner: null }; }
  (R.armies || []).forEach((a) => { if (a.formed == null) { a.formed = c.year; a.battles = 0; a.wins = 0; a.losses = 0; a.withdrawals = 0; a.honors = []; } });
  return R;
}

export const approvalOf = (R) => Math.round((R.pol.council + R.pol.daimyo + R.pol.military + R.pol.civilian + R.pol.clan) / 5);

export const polAdd = (R, k, v) => { if (R && R.pol) R.pol[k] = cl(R.pol[k] + v); };

export function commandRec(c) {
  if (!c.command) c.command = { wars: 0, battles: 0, wins: 0, defeats: 0, peaces: 0, lost: 0, ops: 0, opsWon: 0, style: { attack: 0, defend: 0, encircle: 0, covert: 0, assets: 0, scorched: 0, peace: 0 } };
  return c.command;
}

export const cmdTally = (c, k, n) => { if (warRole(c) !== "kage") return; const C = commandRec(c); C[k] = (C[k] || 0) + (n == null ? 1 : n); };

export const styleTally = (c, R, k, n) => { if (R && R.style) R.style[k] = (R.style[k] || 0) + (n || 1); if (warRole(c) === "kage") { const C = commandRec(c); C.style[k] = (C.style[k] || 0) + (n || 1); } };

export const COMMAND_DOCTRINES = {
  attack: ["The Iron Spear", "looked for the weakest point and put everybody there", "You looked for the weakest point, and put everybody there."],
  defend: ["The Stone Wall", "held a good position and let the enemy attack it", "You held a good position, and let the enemy attack it."],
  encircle: ["The Closing Hand", "surrounded armies instead of fighting them", "You surrounded armies instead of fighting them."],
  covert: ["The Quiet Blade", "won wars with spies and small units behind the lines", "You won wars with spies and small units behind the lines."],
  assets: ["The Beast's Leash", "relied on tailed beasts and other weapons that most Kage do not use", "You relied on tailed beasts and other weapons that most Kage do not use."],
  scorched: ["The Ash Road", "burned what it could not hold", "You burned what you could not hold."],
  peace: ["The Open Hand", "ended wars by talking as often as by fighting", "You ended wars by talking as often as by fighting."],
};

export function commandDoctrine(C) {
  if (!C || !C.style) return null;
  const w = { ...C.style }; w.assets *= 4; w.scorched *= 3; w.encircle *= 3; w.covert *= 2; w.peace *= 6;
  const tot = Object.values(C.style).reduce((a, b) => a + b, 0);
  if (tot < 10) return null;
  const k = Object.entries(w).sort((a, b) => b[1] - a[1])[0][0];
  return { k, n: COMMAND_DOCTRINES[k][0], d: COMMAND_DOCTRINES[k][1], you: COMMAND_DOCTRINES[k][2] };
}


/* ---- the enemy has plans too ---- */
export function eplanMake(c, R, f) {
  const ts = (R.foes[f.key] || []).filter((a) => a.men > 0); if (!ts.length) return null;
  const clanWar = f.kind === "clan" || preVillage(c);
  const mine = R.armies.filter((a) => a.front === f.key && a.men > 0);
  const tgt = mine.length && roll(55) ? mine.slice().sort((a, b) => b.men - a.men)[0] : null;
  const P2 = { n: clanWar ? pick(CLAN_RAIDS) : "OPERATION " + pick(EOP_NAMES), key: f.key, target: tgt ? tgt.id : null, obj: tgt ? "Destroy your " + tgt.n : "Seize " + (R.fronts[f.key] || {}).site, forces: Math.round(ts.reduce((s2, a) => s2 + a.men, 0) * (0.6 + Math.random() * 0.3)), start: R.clock + rr(2, 4), run: 0, done: null, line0: null };
  R.eplans[f.key] = P2;
  return P2;
}

export function eplanSeen(R, P2) {
  if (!P2) return null;
  if (R.intel < 35) return { lvl: 0, t: "ENEMY STRATEGIC INTENT UNKNOWN" };
  if (R.intel < 55) return { lvl: 1, t: "Likely objective: " + P2.obj.replace(/^Seize /, "").replace(/^Destroy your /, "your ") + "." };
  if (R.intel < 75) return { lvl: 2, t: "The enemy is preparing " + P2.n + "." };
  return { lvl: 3, t: P2.n + ". Objective: " + P2.obj.charAt(0).toLowerCase() + P2.obj.slice(1) + ". Forces: " + (Math.round(P2.forces / 1000) * 1000).toLocaleString() + " estimated. Expected start: " + Math.max(0, P2.start - R.clock) + "–" + (Math.max(0, P2.start - R.clock) + 2) + " months." };
}


/* ---- one month of your side of the war ---- */
export function warMonth(c, L, quiet) {
  const w = c.war; const R = roomFix(c, w && w.room); if (!R) return { cas: 0, theirs: 0, events: [] };
  R.month += 1; R.clock += 1;
  if (R.doctrine) R.docMonths = (R.docMonths || 0) + 1;
  const A = R.alloc; const pr = PRIORITIES[R.priority] || {}; const dc = docOf(R);
  const Ld = landAt(c, c.village);
  const ev = [];
  let casM = 0, casT = 0;
  const refusing = R.refuse && R.clock <= R.refuse && R.pol.military < 65;
  const grow = (pr.men || 1) * (dc.men ? 1 + (dc.men - 1) / 12 : 1);
  R.armies.forEach((a) => {
    if (a.men > 0) a.men = Math.round(a.men * grow + (a.men < 3000 ? 400 : 0));
    const rt = R.routes[a.front] || { cut: 0 };
    const F0 = R.fronts[a.front] || {};
    const Wx = WEATHER[F0.weather] || {};
    a.supply = cl(a.supply + Math.round((A.food - 20) / 4) + rr(-2, 2) - (F0.line > 70 ? 3 : 0) + (dc.supply || 0) + (Wx.supply || 0) + (rt.cut ? -15 : 2) + (R.road && R.road.owner === "us" ? 4 : R.road && R.road.owner === "them" ? -3 : 0) + (F0.infra && F0.infra.depot === false ? -5 : 0));
    a.morale = cl(a.morale + trAdd(a, "morale") / 3 + (A.relief >= 15 ? 1 : 0) - (R.exhaust > 70 ? 2 : 0) + (F0.infra && F0.infra.medical ? 1 : 0));
    if (a.wounded) a.wounded -= 1;
  });
  R.research = Math.min(60, R.research + A.research / 20);
  R.intel = cl(R.intel + (A.intel - 10) / 4 - 1 + R.armies.reduce((s2, a) => s2 + trAdd(a, "intel"), 0) / 3 + (dc.intel || 0));
  let netAll = 0;
  liveFoes(w).forEach((f) => {
    if (!R.foes[f.key]) { roomAddFoe(c, R, f); roomFix(c, R); ev.push([cap(f.name) + " has entered the war. A new front is open at " + f.front + ".", "b"]); }
    const F = R.fronts[f.key];
    F.weather = weatherFor(R.clock);
    const Tn = TERRAIN[F.terrain] || {}; const Wx = WEATHER[F.weather] || {};
    let order = F.order;
    if (refusing && ["attack", "breakthrough", "encircle"].includes(order)) { order = "hold"; if (!F.refusedMsg) { F.refusedMsg = R.clock; ev.push(["The commanders at " + F.site + " have refused another offensive. They are holding, and they are not asking you.", "b"]); } }
    const O = ORDERS[order] || ORDERS.hold;
    styleTally(c, R, O.push ? (O.enc ? "encircle" : "attack") : O.scorched ? "scorched" : "defend");
    const mine = R.armies.filter((a) => a.front === f.key && a.men > 0);
    const theirs = (R.foes[f.key] || []).filter((a) => a.men > 0);
    const lead = mine.slice().sort((a, b) => b.men - a.men)[0];
    const elead = theirs.slice().sort((a, b) => b.men - a.men)[0];
    const myStr = mine.reduce((s2, a) => s2 + armyStr(a, R), 0) + 2;
    let foeStr = theirs.reduce((s2, a) => s2 + (a.men / 1000) * (a.morale / 70) * (0.55 + (a.supply || 70) / 170) * trMul(a, "atk"), 0) * (0.6 + foeWill(f) / 175) + f.pressure / 3;
    const edoc = (R.foeDoc || {})[f.key];
    if (edoc === "fortress" && O.push) foeStr *= 1.15;
    if (edoc === "shock") foeStr *= 1.06;
    const bridgeOut = F.terrain === "River" && F.infra.bridge === false;
    const atk = O.atk * (1 + (A.weapons - 20) / 100) * (pr.atk || 1) * (dc.atk || 1) * trMul(lead, "atk") * (Tn.atk || 1) * (Wx.atk || 1) * (bridgeOut ? 0.7 : 1) * (F.terrain === "River" && !bridgeOut ? 0.95 : 1);
    const def = O.def * (1 + (A.fort - 15) / 90) * (pr.def || 1) * (dc.def || 1) * trMul(lead, "def") * (Tn.def || 1) * (Wx.def || 1);
    /* their plan, when it comes */
    let foeOff = 1;
    let P2 = R.eplans[f.key];
    /* named offensives are something you watch coming month by month. the months that pass while you
       are living your life are fought, not narrated: no new operation starts in them */
    if (!P2 || P2.done) { if (!quiet && (!P2 || R.clock - (P2.doneAt || 0) >= rr(3, 6))) P2 = eplanMake(c, R, f); else if (quiet) P2 = null; }
    if (P2 && !P2.done && R.clock >= P2.start) {
      if (!P2.run) { P2.line0 = F.line; const seen = R.intel >= 55; ev.push([(seen ? "As your intelligence warned, " : "") + cap(f.name) + " has launched " + P2.n + ". Objective: " + P2.obj.charAt(0).toLowerCase() + P2.obj.slice(1) + ".", seen ? "n" : "b"]); if (!seen && !quiet) momentOf(c, P2.n, cap(f.name) + " attacks at " + F.site + ".", "blood"); }
      P2.run += 1;
      const ready = R.intel >= 55 && ["hold", "defend"].includes(order);
      foeOff = ready ? 1.1 : 1.6;
      if (P2.target) { const t = R.armies.find((a) => a.id === P2.target && a.men > 0); if (t) { const l = Math.round(t.men * (ready ? 0.05 : 0.15)); t.men -= l; casM += l; } }
      if (P2.run >= 2) {
        P2.done = F.line < (P2.line0 || 50) - 4 ? "success" : "failed"; P2.doneAt = R.clock;
        if (!quiet || P2.done === "success") chron(c, { cat: "war", big: P2.done === "success", txt: P2.n + ", " + f.name + "'s offensive at " + F.site + ", " + (P2.done === "success" ? "succeeds: the line gives " + ((P2.line0 || 50) - F.line) + "." : "fails against " + w.side + ".") });
        ev.push([P2.n + (P2.done === "success" ? " has pushed your line back at " + F.site + "." : " has broken on your defences at " + F.site + "."), P2.done === "success" ? "b" : "e"]);
      }
    } else if (roll(10)) {
      const seen = roll(R.intel);
      foeOff = seen ? 0.85 : Wx.amb || Tn.amb ? 1.45 : 1.3;
      ev.push([seen ? "Your sensors saw " + (theirs[0] ? theirs[0].n : f.army) + " massing at " + F.site + " a week early. You were waiting for them." : cap(f.army) + " attacked at " + F.site + (Wx.amb ? " out of the fog" : "") + " without warning.", seen ? "g" : "b"]);
    }
    /* a reckless enemy commander who is losing does something desperate */
    if (elead && F.line >= 65 && elead.cmd && (elead.cmd.traits || []).some((t) => t === "Reckless" || t === "Aggressive") && roll(25)) { foeOff *= 1.5; ev.push([elead.cmd.name + " has thrown everything the " + elead.n + " has left at " + F.site + ". It is a desperate counterattack and it is costing them.", "b"]); F.desperate = true; }
    const ratio = (myStr * atk) / Math.max(1, foeStr * foeOff);
    const dratio = (myStr * def) / Math.max(1, foeStr * foeOff);
    let delta; let brokeThrough = false;
    if (O.brk) {
      const ok = roll(cl(38 + (ratio - 1) * 30 + trAdd(lead, "brk") + (dc.brk || 0) + (Tn.flank || 0), 8, 88));
      delta = ok ? rr(9, 14) : -rr(1, 3);
      ev.push([ok ? "Breakthrough at " + F.site + ". " + (lead ? lead.n : "Your army") + " is through their line." : "The breakthrough at " + F.site + " stalled in the second line of trenches.", ok ? "e" : "b"]);
      if (ok) { F.bigMonth = true; brokeThrough = true; }
    } else if (O.enc) {
      if (F.line < 55) { delta = rr(-1, 2); ev.push(["There is not enough ground at " + F.site + " to encircle anybody yet. Push the line first.", "n"]); }
      else {
        const target = theirs.slice().sort((a, b) => b.men - a.men)[0];
        const ok = target && roll(cl(28 + (ratio - 1) * 25 + trAdd(lead, "enc") + (dc.enc || 0), 6, 80));
        const slippery = target && target.cmd && (target.cmd.traits || []).some((t) => ["Brilliant", "Cautious", "Strategic"].includes(t)) && roll(50);
        if (ok && slippery) {
          const lost = Math.round(target.men * 0.25); target.men -= lost; casT += lost; delta = rr(3, 5);
          ev.push([target.cmd.name + " saw the encirclement coming and pulled the " + target.n + " out of " + F.site + " before it closed. They left " + lost.toLocaleString() + " behind.", "n"]);
        } else if (ok) {
          const lost = Math.round(target.men * 0.6); target.men -= lost; casT += lost; F.encircled += 1; f.will = cl(foeWill(f) - 14); delta = rr(5, 8); F.bigMonth = true;
          ev.push([cap(target.n) + " has been encircled at " + F.site + ". " + lost.toLocaleString() + " of them will not be going home.", "e"]);
          chron(c, { cat: "war", big: true, line: c.rank >= 6 ? c.name : null, txt: "The " + target.n + " is encircled and destroyed at " + F.site + " in " + lowerName(w.name) + ": " + lost.toLocaleString() + " lost." });
          mine.forEach((a) => { a.honors.push({ n: "Encirclement at " + F.site.replace(/^the /, ""), y: c.year, r: "Victory" }); });
        } else { delta = -rr(2, 4); mine.forEach((a) => { a.org = cl(a.org - 20); }); ev.push(["The encirclement at " + F.site + " closed on nothing. Your armies are strung out and disorganised.", "b"]); }
      }
    } else if (O.push) delta = Math.max(-6, Math.min(8, Math.round((ratio - 1) * 6 + rr(-2, 2))));
    else if (O.line) delta = O.line;
    else delta = Math.max(-4, Math.min(2, Math.round((dratio - 1) * 3 + rr(-2, 1))));
    if (delta > 0 && dc.push) delta = Math.max(1, Math.round(delta * dc.push));
    if (lead && trAdd(lead, "swing") && delta < 0 && roll(35)) delta += trAdd(lead, "swing");
    if (bridgeOut && delta > 0) delta = Math.round(delta * 0.6);
    F.line = cl(F.line + delta);
    netAll += delta;
    /* the dead */
    const heavy = F.bigMonth ? 3 : 1;
    const elPol = elead && (elead.cmd && (elead.cmd.traits || []).includes("Political"));
    const cm = Math.round(foeStr * rr(15, 28) * O.cas * (pr.cas || 1) * (dc.cas || 1) * trMul(lead, "cas") * (1 - (A.medicine - 15) / 110) * (F.infra.medical ? 0.85 : 1) * (R.roe.medical ? 0.97 : 1) * heavy * foeOff);
    const ct = Math.round(myStr * rr(15, 28) * (O.push ? 1.2 : 0.8) * atk * heavy * (elPol ? 0.6 : 1) * (F.desperate ? 1.5 : 1));
    F.desperate = false;
    spreadLoss(mine, cm); spreadLoss(theirs, ct);
    casM += cm; casT += ct; F.cas = (F.cas || 0) + cm + ct;
    f.strength = Math.max(0, f.strength - ct / 900);
    f.will = cl(foeWill(f) - ct / 1600 - (F.line > 65 ? 1 : 0) + (F.line < 35 ? 1 : 0) - (R.roe.prisoners ? 0.5 : 0));
    mine.forEach((a) => { a.morale = cl(a.morale + (delta > 0 ? 2 : delta < 0 ? -2 : 0)); a.org = cl(a.org + (O.line ? 8 : O.push ? -4 : 3)); if (F.bigMonth && a.xp < 3 && roll(20)) a.xp += 1; });
    /* generals get hurt */
    mine.forEach((a) => {
      if (!a.cmd || a.wounded || !roll(1.5 * trMul(a, "wound") * (F.bigMonth ? 2 : 1))) return;
      if (!a.cmd.id && roll(30)) {
        chron(c, { cat: "deaths", txt: a.cmd.name + ", commanding the " + a.n + ", is killed at " + F.site + "." });
        ev.push([a.cmd.name + ", who commanded the " + a.n + ", is dead. Somebody else has the army by nightfall.", "b"]);
        cmdTally(c, "lost");
        a.cmd = commanderPool(c, c.village, 1).find((x) => !R.armies.some((b2) => b2.cmd && b2.cmd.name === x.name)) || { name: freshName(c, null), id: null, traits: [pick(Object.keys(GEN_TRAITS))] };
      } else {
        a.wounded = rr(2, 5);
        if (a.cmd.id) { const Lv = c.lives || (c.lives = {}); (Lv[a.cmd.id] || (Lv[a.cmd.id] = [])).push({ y: c.year, t: "was carried off the field at " + F.site + ", commanding the " + a.n }); }
        ev.push([a.cmd.name + " was wounded at " + F.site + ". The " + a.n + " fights without its commander for a while.", "b"]);
      }
    });
    /* occupation, sieges, the walls */
    const was = F.occupied; F.occupied = F.line >= 70;
    if (F.occupied && !was) {
      chron(c, { cat: "war", big: true, txt: cap(w.side) + " occupies the border country of " + (f.kind === "village" ? "the " + landOf(f.key) : f.name) + " past " + F.site + "." });
      if (!R.occ[f.key]) { R.occ[f.key] = { mode: null, control: 30, resist: 20, since: c.year, site: F.site, land: f.kind === "village" ? landOf(f.key) : f.name, name: f.name }; ev.push(["You hold ground in " + (f.kind === "village" ? "the " + landOf(f.key) : f.name) + " now. Somebody has to decide how it is governed.", "e"]); }
    }
    if (F.occupied && f.kind === "village") { const L2 = landAt(c, f.key); if (L2) { L2.prosper = cl(L2.prosper - 1); if (roll(R.roe.civilians ? 7 : 14)) { const W = c.world || {}; (W.refugees || (W.refugees = [])).push({ from: f.key, to: pick(VILLAGES.filter((v) => there(c, v.id) && v.id !== f.key && v.id !== c.village).map((v) => v.id)) || null, n: rr(1, 4), year: c.year }); } } }
    if (F.line >= 92) { f.will = cl(foeWill(f) - 8); if (!F.siege) { F.siege = c.year; chron(c, { cat: "war", big: true, txt: "The siege of " + (f.kind === "village" ? vName2(f.key) : f.name) + " begins. " + cap(w.side) + " is at their gates." }); mine.forEach((a) => a.honors.push({ n: "Siege of " + (f.kind === "village" ? vName2(f.key) : f.name), y: c.year, r: "Victory" })); } }
    if (F.line <= 8 && Ld) { Ld.prosper = cl(Ld.prosper - 2); if (!F.atWalls) { F.atWalls = c.year; c.burnt = { n: 2, by: cap(f.army) }; chron(c, { cat: "war", big: true, txt: cap(f.army) + " reaches the walls of " + (villageExists(c, c.village) ? vName2(c.village) : preVillage(c) ? "the " + myClanWord(c) + " compound" : "your home") + "." }); momentOf(c, "THEY ARE AT THE WALLS", cap(f.army) + " has broken through at " + F.site + ".", "blood"); } }
    if (O.scorched) {
      if (Ld) Ld.prosper = cl(Ld.prosper - 6);
      theirs.forEach((a) => { a.supply = cl(a.supply - 25); a.morale = cl(a.morale - 5); });
      const W = c.world || {}; (W.refugees || (W.refugees = [])).push({ from: c.village, to: null, n: rr(3, 9), year: c.year });
      if (!F.scorchedY) { F.scorchedY = c.year; R.crimes = (R.crimes || 0) + 1; chron(c, { cat: "war", big: true, line: c.rank >= 6 ? c.name : null, txt: cap(w.side) + " burns its own country behind it at " + F.site + ": bridges, granaries and villages, so the enemy finds nothing. The people who lived there find nothing either." }); VILLAGES.forEach((v) => { if (villageExists(c, v.id) && v.id !== c.village) rememberVillage(c, v.id, cap(w.side) + " burned its own country in " + c.year, -2); }); if (R.roe.civilians) { polAdd(R, "civilian", -6); polAdd(R, "council", -4); ev.push(["Scorched earth breaks your own rules of engagement. Civilian settlements were meant to be protected.", "b"]); } F.infra.bridge = F.infra.bridge === true ? false : F.infra.bridge; }
    }
    /* a battle big enough to have a name, and the armies that were in it */
    if (Math.abs(delta) >= 7 || F.bigMonth) {
      const dead = cm + ct;
      const fav = delta > 0;
      const bn = "Battle of " + F.site.replace(/^the /, "");
      chron(c, { cat: "war", big: dead >= 3000, txt: "The " + bn + ": " + (fav ? cap(w.side) + " breaks " + f.army : cap(f.army) + " breaks " + w.side) + ". " + dead.toLocaleString() + " dead." });
      const pl = placeAdd(c, { n: "The field at " + F.site.replace(/^the /, ""), kind: "battlefield", vid: f.kind === "village" && F.line > 55 ? f.key : c.village, dead: 0, first: "The fighting in " + lowerName(w.name) + " came here" });
      if (pl) pl.dead = (pl.dead || 0) + dead;
      mine.forEach((a) => {
        a.battles += 1; if (fav) a.wins += 1; else a.losses += 1; if (O.line) a.withdrawals += 1;
        a.honors.push({ n: bn, y: c.year, r: O.line ? "Withdrawal" : fav ? "Victory" : "Defeat" });
        if (a.honors.length > 14) a.honors.shift();
        if (a.cmd && a.cmd.name) remember(c, a.cmd.name, fav ? "We won at " + F.site.replace(/^the /, "") + " under your orders" : "You sent us into " + F.site.replace(/^the /, "") + " and we lost", fav ? 1 : -1);
      });
      cmdTally(c, "battles"); cmdTally(c, fav ? "wins" : "defeats");
      /* beat the same enemy commander often enough and it becomes personal */
      if (fav && elead && elead.cmd && elead.cmd.name) {
        R.beat[elead.cmd.name] = (R.beat[elead.cmd.name] || 0) + 1;
        if (R.beat[elead.cmd.name] === 3 && warRole(c) === "kage") {
          remember(c, elead.cmd.name, "You beat me three times in " + lowerName(w.name), -4);
          chron(c, { cat: "war", line: c.name, txt: elead.cmd.name + ", commanding the " + elead.n + ", now considers " + c.name + " a personal rival." });
          rumour(c, elead.cmd.name + " is said to keep a copy of " + c.name + "'s orders on their desk.", "rumoured", elead.cmd.name);
          ev.push([elead.cmd.name + " now considers you their personal rival.", "e"]);
          if (!(elead.cmd.traits || []).includes("Relentless")) elead.cmd.traits = (elead.cmd.traits || []).concat(["Relentless"]).slice(-3);
        }
      }
    }
    F.bigMonth = false;
    /* supply routes */
    const rt = R.routes[f.key];
    if (rt) {
      if (rt.cut > 0) { rt.cut -= 1; if (!rt.cut) ev.push(["The route through " + rt.depot + " is open again.", "g"]); }
      else if (roll(cl(6 + (rt.secure < 40 ? 10 : 0) + (docOf({ doctrine: (R.foeDoc || {})[f.key] }).covert ? 6 : 0) - rt.secure / 20, 2, 30))) {
        if (!roll(rt.secure)) { rt.cut = rr(2, 4); rt.secure = cl(rt.secure - 15); ev.push([cap(f.name) + " raided " + rt.depot + ". The " + (mine[0] ? mine[0].n : "army at " + F.site) + " is cut off from its supply.", "b"]); chron(c, { cat: "war", txt: cap(f.name) + " raids " + rt.depot + " behind the " + F.site.replace(/^the /, "") + " front." }); }
        else ev.push(["A raid on " + rt.depot + " was beaten off by the escort.", "g"]);
      }
      rt.secure = cl(rt.secure - 1);
    }
    if (R.road && R.road.front === f.key) {
      const was2 = R.road.owner;
      if (F.line >= 65) R.road.owner = "us"; else if (F.line <= 35) R.road.owner = "them";
      if (R.road.owner !== was2 && R.road.owner) { chron(c, { cat: "war", big: true, txt: (R.road.owner === "us" ? cap(w.side) + " captures " : cap(f.name) + " takes ") + R.road.n + ". Supply " + (R.road.owner === "us" ? "improves" : "worsens") + " on every front." }); ev.push([R.road.n + (R.road.owner === "us" ? " is yours. Every front will eat better." : " has fallen to " + f.name + ". Every front will feel it."), R.road.owner === "us" ? "e" : "b"]); }
    }
    /* incidents: your commanders, and theirs */
    if (!R.incident) mine.forEach((a) => {
      if (R.incident || !a.cmd) return;
      const odds = 1.4 * ((a.cmd.traits || []).includes("Reckless") ? 3 : (a.cmd.traits || []).includes("Aggressive") ? 1.5 : 1) * (F.bigMonth ? 2 : 1);
      if (!roll(odds)) return;
      const K = pick(["prisoners", "medical", "civilians", "neutral", "forbidden"]);
      R.incident = { kind: K, cmd: a.cmd.name, cmdId: a.cmd.id || null, army: a.id, site: F.site, key: f.key, y: c.year, rule: !!R.roe[K] };
    });
    if (roll(3)) {
      const K = pick(["prisoners", "medical", "civilians"]);
      R.enemyCrimes = (R.enemyCrimes || 0) + 1; polAdd(R, "civilian", 3); polAdd(R, "military", 2);
      const t = cap(f.army) + " " + INCIDENT_TEXT[K].them + " at " + F.site + ".";
      chron(c, { cat: "war", txt: t }); newsItem(c, t + " " + cap(w.side) + " has reported it to Tetsu.", "WAR");
    }
    /* they have had enough */
    if (foeWill(f) <= 25 && !R.offers[f.key]) { R.offers[f.key] = c.year; ev.push([cap(f.name) + " has sent an envoy under a white flag. They want to talk.", "e"]); rumour(c, cap(f.name) + " is looking for a way out of " + lowerName(w.name) + ".", "suspected"); }
  });
  /* the land you are holding */
  Object.entries(R.occ).forEach(([k, O2]) => occMonth(c, L, R, k, O2, ev));
  /* the home front */
  R.cas.mine += casM; R.cas.theirs += casT;
  R.exhaust = cl(R.exhaust + (casM / 2200 + 0.5 * (pr.exhaust || 1) - (A.relief - 10) / 25) * (dc.exhaust || 1));
  if (Ld) {
    Ld.prosper = cl(Ld.prosper - ((pr.prosper || 0) / 1.5) * (dc.prosper || 1) + (A.relief >= 18 ? 0.5 : 0));
    if (A.medicine < 10 && casM > 1500) { Ld.shortage = "medicine"; Ld.price = Math.min(260, Ld.price + 2); }
    if (pr.refugees && roll(20)) { const W = c.world || {}; (W.refugees || (W.refugees = [])).push({ from: c.village, to: pick(VILLAGES.filter((v) => there(c, v.id) && v.id !== c.village && !atWarWith(c, v.id).length).map((v) => v.id)) || null, n: rr(1, 3), year: c.year }); }
  }
  /* the politics of it */
  polAdd(R, "civilian", -casM / 1500 - (R.priority === "total" ? 1.5 : 0) + (A.relief - 10) / 10 + (dc.exhaust ? 0.5 : 0));
  polAdd(R, "military", netAll > 0 ? 2 : netAll < 0 ? -2 : 0);
  polAdd(R, "daimyo", -((pr.prosper || 0) * (dc.prosper || 1)) - (Ld && Ld.prosper < 40 ? 1 : 0) + (Object.keys(R.occ).length ? 0.5 : 0));
  polAdd(R, "council", (55 - R.exhaust) / 40);
  polAdd(R, "clan", -casM / 4000 + (netAll > 0 ? 0.5 : 0));
  Object.keys(R.pol).forEach((k) => { R.pol[k] = cl(R.pol[k] + (60 - R.pol[k]) / 40); });
  if (warRole(c) === "kage") {
    if (!R.govPeace && (R.pol.council < 35 || R.pol.daimyo < 25)) {
      R.govPeace = R.clock; liveFoes(w).forEach((f) => { R.offers[f.key] = R.offers[f.key] || c.year; });
      c.standing = cl(c.standing - 3);
      chron(c, { cat: "villages", line: c.name, big: true, txt: "In " + (villageExists(c, c.village) ? vName2(c.village) : "the village") + ", the Kage's own government asks for negotiations to end " + lowerName(w.name) + "." });
      ev.push(["Your own government wants negotiations. Council support " + Math.round(R.pol.council) + "%, the daimyo " + Math.round(R.pol.daimyo) + "%.", "b"]);
    } else if (R.govPeace && R.clock - R.govPeace >= 4 && approvalOf(R) < 30 && !R.govForced) {
      R.govForced = R.clock; R.refuse = R.clock + 6; c.standing = cl(c.standing - 10);
      chron(c, { cat: "villages", line: c.name, big: true, txt: "The council of " + (villageExists(c, c.village) ? vName2(c.village) : "the village") + " votes to stop offensives in " + lowerName(w.name) + " without the Kage's consent." });
      ev.push(["The council has voted, without you, to stop every offensive. The armies are holding and they are not asking you.", "b"]);
    }
  }
  exhaustionEvents(c, L, R, ev);
  const lines = Object.values(R.fronts).filter((F) => liveFoes(w).some((f) => f.key === F.key));
  if (lines.length) w.momentum = cl(Math.round(lines.reduce((s2, F) => s2 + F.line, 0) / lines.length));
  (R.ops || []).forEach((op) => opCheck(c, L, op, ev));
  /* the council sits every three months */
  if (warRole(c) === "kage" && R.clock % 3 === 0 && !R.council && liveFoes(w).length) R.council = councilMake(c, R);
  liveFoes(w).filter((f) => f.strength <= 0 || foeWill(f) <= 0).forEach((f) => { knockFoeOut(c, L, f, true); });
  if (!quiet) ev.slice(0, 4).forEach(([t, k]) => P(L, t, k));
  return { cas: casM, theirs: casT, events: ev };
}


/* ---- rules of engagement, and breaking them ---- */
export const ROE_RULES = [["prisoners", "Prisoners must be accepted"], ["medical", "Medical camps are protected"], ["civilians", "Civilian settlements are protected"], ["forbidden", "Forbidden jutsu are prohibited"], ["neutral", "Neutral territory is respected"]];

export const INCIDENT_TEXT = {
  prisoners: { us: "executed prisoners who had surrendered", them: "executed prisoners who had surrendered" },
  medical: { us: "shelled a medical camp", them: "burned a medical camp" },
  civilians: { us: "burned a village that was sheltering nobody", them: "burned a village full of civilians" },
  neutral: { us: "marched through neutral territory", them: "marched through neutral territory" },
  forbidden: { us: "used a forbidden technique", them: "used a forbidden technique" },
};

export function incidentDecide(c, L, how) {
  const w = c.war; const R = w && w.room; const I2 = R && R.incident; if (!I2) return;
  R.incident = null;
  const what = I2.cmd + " " + INCIDENT_TEXT[I2.kind].us + " at " + I2.site;
  const a = R.armies.find((x) => x.id === I2.army);
  if (how === "allow") {
    polAdd(R, "military", 3); polAdd(R, "civilian", I2.rule ? -5 : -2); R.crimes = (R.crimes || 0) + 1;
    const id = chron(c, { cat: "war", big: I2.rule, line: c.name, txt: cap(what) + ". " + c.name + " let it stand." });
    echo(c, "warcrimeReview", rr(3, 10), { root: id, what, who: c.name, severity: I2.rule ? 2 : 1 });
    P(L, "You let it stand. The army noticed. So will everybody else, eventually.", "b");
  } else if (how === "punish") {
    polAdd(R, "military", -5); polAdd(R, "civilian", 3); if (c.iron) c.iron.legit = cl((c.iron.legit || 50) + 2);
    remember(c, I2.cmd, "You relieved me of command over " + I2.site.replace(/^the /, ""), -6);
    if (a) a.cmd = commanderPool(c, c.village, 3).find((x) => x.name !== I2.cmd && !R.armies.some((b2) => b2.cmd && b2.cmd.name === x.name)) || { name: freshName(c, null), id: null, traits: [pick(Object.keys(GEN_TRAITS))] };
    chron(c, { cat: "war", line: c.name, txt: cap(what) + ". " + c.name + " relieves " + I2.cmd + " of command." });
    P(L, "You relieved " + I2.cmd + " of command. The army thinks you are soft. The world thinks you are serious.", "n");
  } else if (how === "deny") {
    polAdd(R, "military", 1);
    const id = chron(c, { cat: "war", line: c.name, txt: cap(w.side) + " denies reports that its forces " + INCIDENT_TEXT[I2.kind].us + " at " + I2.site + ".", reported: "the reports were enemy propaganda", truth: what + ", and " + c.name + " covered it up", revealed: false });
    echo(c, "truth", rr(5, 20), { entry: id });
    P(L, "You denied it. It is on paper now that it did not happen. Paper is not the only thing that remembers.", "n");
  } else {
    c.standing = cl(c.standing + 4); polAdd(R, "military", -3); polAdd(R, "civilian", 2); if (c.iron) c.iron.legit = cl((c.iron.legit || 50) + 3);
    remember(c, I2.cmd, "You reported me to Tetsu", -4);
    const id = chron(c, { cat: "courts", big: true, line: c.name, txt: c.name + " reports " + I2.cmd + " to the Iron Scales: " + INCIDENT_TEXT[I2.kind].us + " at " + I2.site + "." });
    echo(c, "warcrimeReview", rr(2, 6), { root: id, what, who: I2.cmd, severity: 1, reported: true });
    P(L, "You reported it to Tetsu yourself. Nobody in the army will thank you for it. Everybody outside it will remember.", "e");
  }
}

ECHOES.warcrimeReview = (c, L, e) => {
  const guilty = roll(e.reported ? 75 : 55 + (e.severity || 1) * 10);
  chron(c, { cat: "courts", cause: e.root, big: true, txt: "The Iron Scales rules on what happened: " + e.what + ". " + (guilty ? (e.reported ? e.who + " is found guilty." : "The court finds that it was a crime, and that " + e.who + " allowed it.") : "The court finds the evidence insufficient.") });
  if (guilty && !e.reported && isAncestor(c, e.who) && L) P(L, "Tetsu has ruled on something your " + relOf(c, e.who) + " allowed in a war a long time ago. The name is in the ruling.", "b");
  if (guilty && !e.reported && e.who === c.name) c.standing = cl(c.standing - 8);
};


/* ---- the council sits ---- */
export const COUNCIL_OPTS = { hold: "Hold the line", attack: "Attack", aid: "Request aid", negotiate: "Begin negotiations", mobilize: "Mobilise civilians" };

export function councilMake(c, R) {
  const w = c.war; const foes = liveFoes(w);
  const Fs = foes.map((f) => R.fronts[f.key]).filter(Boolean);
  const weak = Fs.slice().sort((a, b) => a.line - b.line)[0];
  const strong = Fs.slice().sort((a, b) => b.line - a.line)[0];
  const softest = foes.slice().sort((a, b) => ((R.foes[a.key] || []).reduce((s2, x) => s2 + x.men, 0) * foeWill(a)) - ((R.foes[b.key] || []).reduce((s2, x) => s2 + x.men, 0) * foeWill(b)))[0];
  const alive = (id) => NAMED[id] && !isDead(c, id) && namedVillage(id) === c.village && (livingAge(c, id) == null || livingAge(c, id) >= 16);
  const gen = R.armies.filter((a) => a.men > 0 && a.cmd).sort((a, b) => b.men - a.men)[0];
  const medic = ["sakura", "tsunade", "shizune"].find(alive);
  const strat = ["shikamaru", "shikaku"].find(alive);
  const dm = c.daimyo && c.daimyo[c.village];
  const elder = c.vil && c.vil.council && c.vil.council[0] ? c.vil.council[0].name : freshName(c, preVillage(c) && c.clan !== "Civilian-born" ? c.clan : null);
  const sp = [];
  if (gen) sp.push(Fs.length > 1 && weak && weak.line < 45 ? { name: gen.cmd.name, role: "Commander, " + gen.n, line: "We can hold " + strong.site + ", but not both fronts.", rec: "hold" } : { name: gen.cmd.name, role: "Commander, " + gen.n, line: (strong ? strong.site : "The front") + " is ready. Give me the order.", rec: "attack" });
  const mName = medic ? NAMED[medic].name : "Chief medic " + (R.medicName || (R.medicName = freshName(c, null)));
  sp.push(R.alloc.medicine < 15 || R.cas.mine > 12000 ? { name: mName, role: "Medical corps", line: "Medical supplies won't last another offensive.", rec: R.exhaust > 45 ? "negotiate" : "hold" } : { name: mName, role: "Medical corps", line: "The hospitals can take one more push. One.", rec: "attack" });
  const sName = strat ? NAMED[strat].name : gen && (gen.cmd.traits || []).some((t) => ["Strategic", "Intelligent"].includes(t)) ? gen.cmd.name : "Strategist " + (R.stratName || (R.stratName = freshName(c, null)));
  sp.push(R.intel >= 45 && softest ? { name: sName, role: "Strategy", line: "Their army facing " + (R.fronts[softest.key] || {}).site + " is weaker than they're letting us see.", rec: "attack" } : { name: sName, role: "Strategy", line: "We are blind out there. Hold until we can see.", rec: "hold" });
  sp.push({ name: dm ? "Daimyo " + dm.name : "The daimyo's envoy", role: preVillage(c) ? "The daimyo who pays you" : "The court", line: R.exhaust >= 40 || R.pol.daimyo < 50 ? "The war is becoming too expensive." : "The court will pay for a victory. It will not pay for a stalemate.", rec: R.exhaust >= 40 || R.pol.daimyo < 50 ? "negotiate" : "attack" });
  sp.push(foes.length > 1 && !committedAllies(w).length ? { name: elder, role: preVillage(c) ? "The clan elders" : "Village council", line: "We cannot do this alone. Ask somebody for help.", rec: "aid" } : R.pol.civilian < 45 ? { name: elder, role: preVillage(c) ? "The clan elders" : "Village council", line: "The people are tired. Give them a reason, or give them peace.", rec: R.pol.civilian < 30 ? "negotiate" : "mobilize" } : { name: elder, role: preVillage(c) ? "The clan elders" : "Village council", line: "The people will carry more if you ask them properly.", rec: "mobilize" });
  v12CouncilVoice(c, sp);
  return { clock: R.clock, sp, weak: weak ? weak.key : null, soft: softest ? softest.key : null };
}

export function councilDecide(c, L, choice) {
  const w = c.war; const R = w && w.room; const K = R && R.council; if (!K) return;
  R.council = null;
  const foes = liveFoes(w);
  if (choice === "hold") { Object.values(R.fronts).forEach((F) => { if (!["defend"].includes(F.order)) F.order = "hold"; }); polAdd(R, "military", 2); P(L, "The council agreed: hold. Every front was told to dig in.", "n"); }
  else if (choice === "attack") { const k = K.soft || K.weak; if (k && R.fronts[k]) R.fronts[k].order = "attack"; polAdd(R, "military", 5); polAdd(R, "civilian", -3); P(L, "The council agreed: attack at " + ((R.fronts[k] || {}).site || "the front") + ".", "n"); }
  else if (choice === "aid") {
    const cand = VILLAGES.filter((v) => there(c, v.id) && v.id !== c.village && !foes.some((f) => f.key === v.id) && !(w.allies || []).some((a) => a.key === v.id && a.committed) && !atWarWith(c, v.id).length);
    const pickV = pick(cand);
    if (pickV && roll(cl(30 + c.standing / 3 + attitudeOf(c, pickV.id).score * 3, 10, 85))) {
      const ae = allyEntry(c, pickV.id, true); w.allies = (w.allies || []).filter((a) => a.key !== pickV.id).concat([ae]);
      chron(c, { cat: "war", big: true, line: c.name, txt: pickV.name + " answers " + w.side + "'s request and enters " + lowerName(w.name) + "." });
      P(L, pickV.name + " said yes. They are sending people.", "e"); polAdd(R, "council", 4);
    } else { P(L, "You asked. " + (pickV ? pickV.name + " said no, politely." : "There was nobody left to ask."), "b"); polAdd(R, "council", -2); }
  } else if (choice === "negotiate") { foes.forEach((f) => { f.will = cl(foeWill(f) - 4); if (foeWill(f) < 50) R.offers[f.key] = R.offers[f.key] || c.year; }); polAdd(R, "council", 5); polAdd(R, "daimyo", 4); polAdd(R, "military", -5); R.proposed = R.clock; P(L, "Envoys went out under white flags. Talks have started, quietly.", "n"); styleTally(c, R, "peace"); }
  else if (choice === "mobilize") { R.armies.forEach((a) => { if (a.men > 0) a.men = Math.round(a.men * 1.1); }); R.exhaust = cl(R.exhaust + 6); polAdd(R, "civilian", -6); polAdd(R, "military", 3); P(L, "The civilians were called up. Bakers, teachers, the old. The armies are ten percent larger.", "n"); }
  K.sp.forEach((s2) => { const nm = s2.name.replace(/^(Daimyo |Chief medic |Strategist )/, ""); remember(c, nm, s2.rec === choice ? "You listened to me in the war council" : "You overruled me in the war council", s2.rec === choice ? 2 : -1); });
  R.councilLog = (R.councilLog || []).concat([{ y: c.year, choice, agreed: K.sp.filter((s2) => s2.rec === choice).map((s2) => s2.name) }]).slice(-8);
}


/* ---- the land you take ---- */
export const OCC_MODES = {
  military: { n: "Military administration", d: "High control, high resentment.", control: 6, resist: 3 },
  local: { n: "Local government", d: "Less control, much less resistance.", control: 3, resist: -1 },
  puppet: { n: "Puppet administration", d: "Cheap, and politically dangerous.", control: 2, resist: 1 },
  annex: { n: "Annexation", d: "Maximum control, maximum diplomatic consequences.", control: 7, resist: 4 },
  withdraw: { n: "Withdraw", d: "Give it back.", control: 0, resist: 0 },
};

export function occMonth(c, L, R, k, O2, ev) {
  if (!O2.mode || O2.mode === "withdraw") return;
  const M = OCC_MODES[O2.mode];
  O2.control = cl(O2.control + M.control / 2 + rr(-1, 1));
  O2.resist = cl(O2.resist + M.resist / 2 + rr(-1, 2) - (R.roe.civilians ? 0.5 : 0));
  if (O2.resist >= 45 && roll(O2.resist / 4)) {
    const F = R.fronts[k];
    R.armies.filter((a) => a.front === k && a.men > 0).forEach((a) => { a.supply = cl(a.supply - 8); const l = rr(80, 400); a.men = Math.max(0, a.men - l); R.cas.mine += l; });
    if (!O2.insurg || R.clock - O2.insurg >= 6) { O2.insurg = R.clock; ev.push(["Insurgency detected in " + (O2.site || (F || {}).site || O2.land) + ". Your garrisons are being hit at night.", "b"]); chron(c, { cat: "war", txt: "An insurgency begins against the occupation of " + O2.land + "." }); }
  }
}

export function occDecide(c, L, k, mode, post) {
  const list = post ? c.occupations || [] : null;
  const R = !post && c.war && c.war.room;
  const O2 = post ? list.find((x) => x.key === k) : R && R.occ[k]; if (!O2) return;
  const was = O2.mode; O2.mode = mode;
  const land = O2.land;
  if (mode === "withdraw") {
    rememberVillage(c, k, "They gave back the land they took from us", 4);
    chron(c, { cat: "war", line: c.name, big: true, txt: cap(c.war ? c.war.side : (villageExists(c, c.village) ? vName2(c.village) : "your village")) + " withdraws from " + land + " and hands it back." });
    if (R) { const F = R.fronts[k]; if (F) F.line = Math.min(F.line, 60); const f = liveFoes(c.war).find((x) => x.key === k); if (f) f.will = cl(foeWill(f) - 3); delete R.occ[k]; }
    else c.occupations = list.filter((x) => x.key !== k);
    P(L, "You gave " + land + " back. Some of your commanders will never understand it. Some of the people there will never forget it.", "n");
    return;
  }
  if (mode === "annex" && was !== "annex") { VILLAGES.forEach((v) => { if (villageExists(c, v.id) && v.id !== c.village) rememberVillage(c, v.id, "They declared " + land + " annexed", v.id === k ? -8 : -3); }); newsItem(c, cap(villageExists(c, c.village) ? vName2(c.village) : "A village") + " has declared the occupied part of " + land + " annexed. Every other village has recalled its envoy.", "WAR", true); if (R) { const f = liveFoes(c.war).find((x) => x.key === k); if (f) f.will = cl(foeWill(f) - 10); } }
  if (mode === "puppet" && was !== "puppet") { VILLAGES.forEach((v) => { if (villageExists(c, v.id) && v.id !== c.village) rememberVillage(c, v.id, "They set up a puppet government in " + land, -2); }); }
  chron(c, { cat: "war", line: c.name, txt: cap(land) + " is placed under " + OCC_MODES[mode].n.toLowerCase() + "." });
  P(L, cap(land) + " is under " + OCC_MODES[mode].n.toLowerCase() + " now. " + OCC_MODES[mode].d, "n");
}

/* the war ends; the occupation does not */
export function occupationCarry(c) {
  const R = c.war && c.war.room; if (!R || !R.occ) return;
  Object.entries(R.occ).forEach(([k, O2]) => {
    if (!O2.mode || O2.mode === "withdraw") return;
    c.occupations = (c.occupations || []).filter((x) => x.key !== k).concat([{ key: k, land: O2.land, name: O2.name, mode: O2.mode, control: O2.control, resist: O2.resist, since: O2.since, war: c.war.name, calm: 0 }]);
  });
}

export function occYearTick(c, L) {
  (c.occupations || []).slice().forEach((O2) => {
    const M = OCC_MODES[O2.mode] || OCC_MODES.military;
    O2.control = cl(O2.control + M.control + rr(-2, 2));
    O2.resist = cl(O2.resist + M.resist * 1.5 + rr(-3, 4) - (O2.control >= 80 ? 3 : 0));
    O2.calm = O2.control >= 85 && O2.resist < 30 ? (O2.calm || 0) + 1 : 0;
    if (O2.resist >= 50 && roll(O2.resist / 2)) {
      c.standing = cl(c.standing - 1);
      chron(c, { cat: "war", txt: "Insurgents attack the occupation garrison in " + O2.land + ". " + rr(12, 140) + " dead." });
      if (L && roll(40)) P(L, "More trouble in " + O2.land + ". The war there never quite ended.", "b");
    }
    if (O2.resist >= 90) {
      c.occupations = c.occupations.filter((x) => x !== O2);
      rememberVillage(c, O2.key, "We threw them out of " + O2.land, -6); c.standing = cl(c.standing - 8);
      chron(c, { cat: "war", big: true, txt: "The occupation of " + O2.land + " ends in an uprising, " + (c.year - O2.since) + " years after " + O2.war + "." });
      newsItem(c, "UPRISING IN " + O2.land.toUpperCase() + ". The occupation that began in " + O2.war + " is over, and not on anybody's terms but theirs.", "WAR", true);
      if (L) momentOf(c, "UPRISING", "The occupation of " + O2.land + " is over.", "blood");
    } else if (O2.calm >= 5) {
      c.occupations = c.occupations.filter((x) => x !== O2);
      chron(c, { cat: "war", big: true, txt: cap(O2.land) + " is pacified, " + (c.year - O2.since) + " years after " + O2.war + ". The occupation " + (O2.mode === "annex" ? "has become ordinary government." : "is wound down.") });
    }
  });
}


/* ---- exhaustion, getting personal ---- */
export function exhaustionEvents(c, L, R, ev) {
  const w = c.war; const vn = villageExists(c, c.village) ? vName2(c.village) : "the village";
  [20, 40, 60, 80, 95].forEach((t) => {
    if (R.exhaust < t || R.exThr.includes(t)) return;
    R.exThr.push(t);
    if (t === 20) { polAdd(R, "civilian", -3); newsItem(c, "EDITORIAL: What is " + lowerName(w.name) + " for? The Times asks the question the Kage's office will not answer.", "THE VILLAGES"); ev.push(["The papers have started criticising the war.", "n"]); }
    if (t === 40) { polAdd(R, "civilian", -6); chron(c, { cat: "villages", txt: "Families march against conscription in " + vn + "." }); movementStart(c, "antiwar", c.village); ev.push(["Families are marching against conscription in the streets of " + vn + ".", "b"]); }
    if (t === 60) { polAdd(R, "council", -5); R.demand = R.clock + 3; chron(c, { cat: "villages", txt: "The council of " + vn + " demands a peace proposal within three months." }); ev.push(["The council demands a peace proposal. Three months.", "b"]); }
    if (t === 80) { R.refuse = R.clock + 3; chron(c, { cat: "war", big: true, txt: "The army of " + vn + " refuses another offensive in " + lowerName(w.name) + "." }); ev.push(["The military refuses another offensive. Unless their support for you is high, every attack order will be held for three months.", "b"]); }
    if (t === 95 && warRole(c) === "kage") { R.crisis = { clock: R.clock }; chron(c, { cat: "villages", big: true, txt: "NATIONAL CRISIS in " + vn + ": the country is exhausted by " + lowerName(w.name) + "." }); }
  });
  if (R.demand && R.clock >= R.demand && !(R.proposed >= R.demand - 3)) { R.demand = null; polAdd(R, "council", -10); ev.push(["You did not put a peace proposal forward. The council has noticed.", "b"]); }
}

export function crisisDecide(c, L, how) {
  const w = c.war; const R = w && w.room; if (!R || !R.crisis) return;
  R.crisis = null;
  if (how === "continue") {
    c.standing = cl(c.standing - 15); if (c.vil && c.vil.council) c.vil.council.forEach((m) => { m.loyalty = cl(m.loyalty - 15); });
    polAdd(R, "military", 4); polAdd(R, "council", -10);
    chron(c, { cat: "villages", big: true, line: c.name, txt: c.name + " refuses to end " + lowerName(w.name) + " in the middle of a national crisis, and stakes the government on it." });
    P(L, "You told them the war goes on. The council has started counting votes. So have you.", "b");
  } else {
    R.weak = R.clock; liveFoes(w).forEach((f) => { R.offers[f.key] = c.year; f.will = cl(foeWill(f) + 10); });
    polAdd(R, "council", 8); polAdd(R, "civilian", 8);
    chron(c, { cat: "villages", big: true, line: c.name, txt: c.name + " opens talks to end " + lowerName(w.name) + " from a position of weakness." });
    P(L, "You opened talks. They know why. You cannot ask for much now, but they will listen.", "n");
  }
}


/* ---- the battlefield ---- */
export function fieldAct(c, L, key, act) {
  const w = c.war; const R = roomFix(c, w && w.room); if (!R) return;
  const F = R.fronts[key]; const f = liveFoes(w).find((x) => x.key === key); if (!F || !f) return;
  if (F.fought === R.clock) return;
  F.fought = R.clock;
  const mine = R.armies.filter((a) => a.front === key && a.men > 0);
  const lead = mine.slice().sort((a, b) => b.men - a.men)[0];
  const Tn = TERRAIN[F.terrain] || {};
  const bn = "the Battle of " + F.site.replace(/^the /, "");
  let d = 0; let cas = 0;
  if (act === "reserves") {
    const other = R.armies.filter((a) => a.front !== key && a.men > 4000).sort((a, b) => b.men - a.men)[0];
    if (other) { const moved = Math.round(other.men * 0.1); other.men -= moved; if (lead) lead.men += Math.round(moved * 0.8); d = rr(3, 6); cas = rr(800, 2000); P(L, "You committed the reserves from the " + other.n + ". " + moved.toLocaleString() + " fresh troops hit the line at " + F.site + ".", "e"); }
    else { d = rr(1, 3); cas = rr(400, 900); P(L, "There were no real reserves to commit. You sent what there was.", "n"); }
  } else if (act === "retreat") { d = -3; cas = rr(100, 300); mine.forEach((a) => { a.org = cl(a.org + 10); a.withdrawals += 1; }); P(L, "You ordered the retreat before it became a rout. The army is intact. The ground is not yours any more.", "n"); }
  else if (act === "flank") { const ok = roll(cl(45 + (Tn.flank || 0) - (F.terrain === "Mountains" ? 10 : 0) + trAdd(lead, "brk") / 2, 15, 80)); d = ok ? rr(5, 8) : -rr(2, 4); cas = rr(600, 1500); P(L, ok ? "The flank attack went in where they were thinnest, and their line folded." : "The flank attack walked into a second line nobody had seen.", ok ? "e" : "b"); }
  else if (act === "commander") { const tr = lead && lead.cmd ? lead.cmd.traits : []; const ok = roll(50 + tr.length * 8); d = ok ? rr(4, 7) : -1; cas = rr(300, 900); P(L, lead && lead.cmd ? lead.cmd.name + " took personal charge" + (tr.length ? ", " + tr[0].toLowerCase() + " as ever" : "") + ". " + (ok ? "It worked." : "It was not enough.") : "There was nobody to call.", ok ? "g" : "n"); }
  else { P(L, "You left " + bn + " to the commanders on the ground.", "n"); }
  F.line = cl(F.line + d);
  spreadLoss(mine, cas); R.cas.mine += cas;
  if (d) { const th = Math.round(cas * (d > 0 ? 1.4 : 0.6)); spreadLoss((R.foes[key] || []).filter((a) => a.men > 0), th); R.cas.theirs += th; f.strength = Math.max(0, f.strength - th / 900); }
}

/* you went in yourself */
export function battleFront(c, L, key, won) {
  const w = c.war; const R = w && w.room; if (!R) return;
  const F = R.fronts[key]; const f = liveFoes(w).find((x) => x.key === key); if (!F || !f) return;
  F.fought = R.clock;
  const bn = "Battle of " + F.site.replace(/^the /, "");
  if (won) {
    F.line = cl(F.line + 8); f.will = cl(foeWill(f) - 6); c.standing = cl(c.standing + 4); w.contribution = (w.contribution || 0) + 2;
    R.armies.filter((a) => a.front === key && a.men > 0).forEach((a) => { a.honors.push({ n: bn + " (led in person by " + c.name + ")", y: c.year, r: "Victory" }); a.morale = cl(a.morale + 10); });
    cmdTally(c, "battles"); cmdTally(c, "wins");
    chron(c, { cat: "war", big: true, line: c.name, txt: c.name + " goes into the " + bn + " in person and breaks " + f.army + "." });
    P(L, "You went in yourself, and the line went forward behind you. They will tell this one at the Academy.", "e");
  } else {
    F.line = cl(F.line - 6); c.health = cl(c.health - rr(10, 25));
    cmdTally(c, "battles"); cmdTally(c, "defeats");
    chron(c, { cat: "war", line: c.name, txt: c.name + " goes into the " + bn + " in person and is carried out of it." });
    P(L, "You went in yourself and it went wrong. The army saw you carried off the field.", "b");
  }
}

/* logistics orders */
export function routeAct(c, L, key, act) {
  const w = c.war; const R = roomFix(c, w && w.room); if (!R) return;
  const rt = R.routes[key]; const F = R.fronts[key]; if (!rt || !F) return;
  const mine = R.armies.filter((a) => a.front === key && a.men > 0);
  if (act === "protect") { rt.secure = cl(rt.secure + 25); mine.forEach((a) => { a.org = cl(a.org - 6); }); P(L, "You pulled a regiment back to guard " + rt.depot + ". The route is safer; the line is a little thinner.", "n"); }
  else if (act === "reroute") { if (c.ryo < 60000) { P(L, "A new route costs sixty thousand ryo you do not have.", "b"); return; } c.ryo -= 60000; rt.depot = pick(DEPOT_NAMES.filter((x) => x !== rt.depot)); rt.cut = Math.min(rt.cut, 1); rt.secure = 55; P(L, "Engineers cut a new road to " + rt.depot + ". Supply will be moving again within the month.", "g"); }
  else if (act === "airlift") { const cost = c.summon ? 20000 : 50000; if (c.ryo < cost) { P(L, "You cannot pay for it.", "b"); return; } c.ryo -= cost; mine.forEach((a) => { a.supply = cl(a.supply + 25); }); P(L, c.summon ? "Your summons carried supplies over the enemy's heads. They were not pleased to be used as pack animals." : "Bird-borne sealing scrolls carried a month of supplies to the front.", "g"); }
  else if (act === "raid") { const ok = roll(cl(35 + R.intel / 3 + (docOf(R).covert ? 15 : 0), 10, 85)); styleTally(c, R, "covert"); if (ok) { (R.foes[key] || []).forEach((a) => { a.supply = cl((a.supply || 70) - 30); a.morale = cl(a.morale - 5); }); mine.forEach((a) => { a.supply = cl(a.supply + 10); }); chron(c, { cat: "war", line: c.name, txt: cap(w.side) + " captures an enemy supply train behind " + F.site + "." }); P(L, "You took their supply train intact. Their army will be hungry, and yours will eat their rice.", "e"); } else { const l = rr(200, 700); spreadLoss(mine, l); R.cas.mine += l; mine.forEach((a) => { a.org = cl(a.org - 15); }); P(L, "The raid on their logistics was expected. " + l + " did not come back.", "b"); } }
  else if (act === "bridge") { if (F.infra.bridge === true) { F.infra.bridge = false; chron(c, { cat: "war", line: c.name, txt: cap(w.side) + " destroys the bridge at " + F.site + "." }); P(L, "The bridge at " + F.site + " is gone. Nobody is crossing that river quickly now, in either direction.", "n"); } else if (F.infra.bridge === false) { if (c.ryo < 50000) { P(L, "Rebuilding the bridge costs fifty thousand ryo.", "b"); return; } c.ryo -= 50000; F.infra.bridge = true; P(L, "Engineers rebuilt the bridge at " + F.site + " under fire.", "g"); } }
  else if (act === "medical") { if (c.ryo < 80000 || F.infra.medical) return; c.ryo -= 80000; F.infra.medical = true; P(L, "A medical station is up behind " + F.site + ". Fewer of the wounded will die on the way back.", "g"); }
  else if (act === "depot") { if (c.ryo < 40000) return; c.ryo -= 40000; F.infra.depot = true; P(L, "A forward depot is stocked behind " + F.site + ".", "g"); }
}

export function v113Tick(c, L) { safeTick(occYearTick, c, L); }
