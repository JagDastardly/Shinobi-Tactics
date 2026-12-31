/* Field command */
import { ask } from "../systems/registry.js";
import "../powers/arts.js"; /* load order: keep this line first */
import { NAMED, freshName, killFeat, killNamed, newsItem } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { chron, echo } from "../world/chronicle.js";
import { ORDINAL_N, VSHORT, commanderPool, myClanWord, preVillage, warRole } from "./warroom.js";
import { addTitle, cap } from "../world/kagelines.js";
import { BATTLE_SITES, joinList, knockFoeOut, liveFoes, lowerName } from "./greatwars.js";
import { vName2 } from "../world/incidents.js";
import { P, R, cl, pick, power, roll, rr } from "../core/helpers.js";
import { FOLK_ROLES, folkPerk } from "../life/folk.js";
import { rosterOf } from "../core/clanfolk.js";


/* ============================ FIELD COMMAND ============================ */
/* "Command a division" used to be a single roll against intellect. Now it is a battle:
   your force against theirs over six exchanges, an order for each one, and a scout's read
   on what the other side is about to do. What you are given to command grows with what
   you are (a squad as a genin, a platoon as a chunin, a division as a jonin, the whole
   army as Kage) and the stronger you are yourself, the more leading from the front does. */
export const FIELD_ORDERS = {
  charge: { n: "Charge", d: "Everybody attacks at once. Good against a barrage and against a flanking move. Bad against a line that is waiting for you.", atk: 1.25, def: 1.15 },
  hold: { n: "Hold the line", d: "You dig in and wait. Good against a charge. Bad against a barrage and against a flanking move.", atk: 0.75, def: 0.68 },
  flank: { n: "Flank", d: "A part of your people goes around them. Good against a held line and against a barrage. Bad against a charge. Speed helps.", atk: 1.1, def: 1 },
  barrage: { n: "Ninjutsu barrage", d: "All of your seal teams attack from far away. Good against a held line. Bad against a flanking move. Ninjutsu helps, and so does more than one release.", atk: 1, def: 0.95 },
};

/* your order against what they actually did: +1 you read it, -1 they read you */
export const FIELD_ADV = {
  charge: { charge: 0, hold: -1, flank: 1, barrage: 1 },
  hold: { charge: 1, hold: 0, flank: -1, barrage: -1 },
  flank: { charge: -1, hold: 1, flank: 0, barrage: 1 },
  barrage: { charge: 0, hold: 1, flank: -1, barrage: 0 },
};

export const FIELD_COUNTER = { charge: "hold", hold: "flank", flank: "charge", barrage: "flank" };

export const FIELD_STANCE = { charge: "a charge", hold: "a held line", flank: "a flanking move", barrage: "a ninjutsu barrage" };

export const FIELD_TELL = {
  charge: ["Their soldiers in front are putting down their packs. It looks as if they want to charge.", "You can hear them shouting behind the hill. It sounds as if they want to charge."],
  hold: ["They are digging in. It looks as if they want to hold their line.", "Nobody moves over there. It looks as if they are waiting for you."],
  flank: ["Many of their people are going toward the forest. It looks as if they want to come around you.", "A group left their camp an hour ago and has not come back. It looks as if they want to come around you."],
  barrage: ["Their seal teams are lining up behind the others. It looks like a barrage.", "You can feel a lot of chakra behind their line. It looks like a barrage."],
};

export const FIELD_STYLE = {
  Aggressive: { charge: 45, flank: 25, barrage: 20, hold: 10 }, Reckless: { charge: 50, flank: 20, barrage: 20, hold: 10 },
  Relentless: { charge: 30, barrage: 35, flank: 20, hold: 15 }, Defensive: { hold: 45, barrage: 30, flank: 15, charge: 10 },
  Cautious: { hold: 40, barrage: 30, flank: 20, charge: 10 }, Strategic: { flank: 40, hold: 25, barrage: 20, charge: 15 },
  Intelligent: { flank: 30, barrage: 30, hold: 25, charge: 15 }, Improviser: { charge: 25, hold: 25, flank: 25, barrage: 25 },
  Brilliant: { flank: 30, barrage: 30, hold: 20, charge: 20 }, Beloved: { charge: 30, hold: 30, flank: 20, barrage: 20 },
};

export const FIELD_STYLE_WORD = { Aggressive: "likes to charge", Reckless: "attacks early, with everybody", Relentless: "does not like to wait", Defensive: "likes to hold the line", Cautious: "does not take risks", Strategic: "likes to go around people", Intelligent: "watches what you do, and learns from it", Improviser: "does something different every time", Brilliant: "is good at everything", Beloved: "is loved by the soldiers" };

export const FIELD_SCALE = { genin: 0.35, chunin: 0.6, anbu: 0.8, jonin: 1, arbiter: 0.9, kage: 1.6, band: 0.5, captain: 0.9, clan: 1.4 };

export function fieldForce(c) {
  const role = warRole(c);
  if (preVillage(c)) {
    if (role === "kage") return { scale: "clan", size: "whole clan under arms", word: "War Host", men: rr(260, 480), q: 1.12 };
    if (c.clanRole === "War Captain" || c.rank >= 5) return { scale: "captain", size: "war band", word: "War Band", men: rr(70, 140), q: 1.06 };
    if (c.rank >= 3 || c.clanRole === "Warrior") return { scale: "band", size: "raiding band", word: "Raiding Band", men: rr(18, 34), q: 1 };
    return { scale: "genin", size: "handful of cousins", word: "Raiding Party", men: rr(6, 10), q: 0.9 };
  }
  const T2 = {
    genin: { size: "squad", word: "Squad", men: [8, 14], q: 0.9 },
    chunin: { size: "platoon", word: "Platoon", men: [40, 90], q: 1 },
    jonin: { size: "division", word: "Division", men: [700, 1500], q: 1.08 },
    anbu: { size: "black-ops strike unit", word: "Strike Unit", men: [24, 48], q: 1.45 },
    arbiter: { size: "samurai column", word: "Column", men: [300, 700], q: 1.1 },
    kage: { size: "army", word: "Army", men: [7000, 14000], q: 1.12 },
  }[role] || { size: "squad", word: "Squad", men: [8, 14], q: 0.9 };
  return { scale: T2.word === "Squad" && role !== "genin" ? "genin" : role, size: T2.size, word: T2.word, men: rr(T2.men[0], T2.men[1]), q: T2.q };
}

export function fieldUnitName(c, F) {
  if (preVillage(c)) return "the " + myClanWord(c) + " " + F.word.toLowerCase();
  if (F.scale === "anbu") return "ANBU " + F.word + (c.anbu && c.anbu.code ? " " + c.anbu.code : "");
  const short = c.founded ? c.founded.name : VSHORT[c.village] || vName2(c.village);
  return ORDINAL_N[R(4)] + " " + short + " " + F.word;
}

/* the people you would trust with a wing */
export function fieldLieutenants(c) {
  const out = [];
  (c.team || []).forEach((t) => { if (t.alive) out.push(t.name); });
  if (c.sibling && c.sibling.alive) out.push(c.sibling.name);
  (c.students || []).forEach((s) => { if (s.alive) out.push(s.name); });
  ((c.folk && c.folk.list) || []).concat((c.folk || {}).past || []).forEach((f) => { if (f.role === "apprentice" && f.alive !== false && f.how !== "away" && f.rank >= 1 && f.bond >= FOLK_ROLES.apprentice.perk) out.unshift(f.name); });
  while (out.length < 2) out.push(freshName(c, preVillage(c) && c.clan !== "Civilian-born" ? c.clan : null));
  return out.filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
}

/* who is giving the orders on the other side */
export function fieldCommander(c, w, f) {
  const own = f.kind === "village" ? ask("leads", c, f.key) : null; if (own) return { ...own, title: "commands " + f.name + ", and " + own.title };
  const R2 = w.room;
  if (R2 && R2.foes && (R2.foes[f.key] || []).length) {
    const a = R2.foes[f.key].find((x) => x.men > 0) || R2.foes[f.key][0];
    if (a && a.cmd && a.cmd.name && !(a.cmd.id && isDead(c, a.cmd.id))) return { name: a.cmd.name, id: a.cmd.id && NAMED[a.cmd.id] ? a.cmd.id : null, title: "commanding the " + a.n, trait: (a.cmd.traits || [])[0] || "Aggressive" };
  }
  if (f.kind === "village") {
    const kn = c.kages[f.key] ? c.kages[f.key].named : null;
    const pool = commanderPool(c, f.key, 4).filter((x) => x.id !== kn && x.id !== f.leaderId && x.name !== f.leaderName);
    const g = pool.length ? pick(pool.slice(0, 3)) : null;
    if (g) return { name: g.name, id: g.id && NAMED[g.id] ? g.id : null, title: "field commander of " + f.name, trait: (g.traits || [])[0] || "Aggressive" };
  }
  if (f.kind === "clan") {
    const roster = rosterOf(c, f.key);
    const caps = roster.filter((m) => m.alive && m.role === "War Captain");
    const m = caps.length ? pick(caps) : { name: freshName(c, f.key) };
    return { name: m.name, id: null, title: "War Captain of the " + f.key, trait: pick(["Aggressive", "Reckless", "Defensive", "Cautious"]) };
  }
  const named = (w.champs || []).filter((x) => NAMED[x] && !isDead(c, x) && x !== f.leaderId);
  if (named.length && roll(55)) { const id = pick(named); return { name: NAMED[id].name, id, title: NAMED[id].title, trait: "Relentless" }; }
  return { name: freshName(c, null), id: null, title: "field commander of " + f.name, trait: pick(Object.keys(FIELD_STYLE)) };
}

/* how sure your scouts are */
export function fieldSure(c) {
  return Math.round(cl(42 + c.stats.int * 0.35 + (c.war && c.war.intel ? 18 : 0) + (c.eye ? 12 : 0) + (folkPerk(c, "veteran") ? 10 : 0)
    + Math.min(10, ((c.fieldRec && c.fieldRec.won) || 0) * 2), 35, 95));
}

export function fieldNext(c) {
  const F = c.field;
  const wts = { ...(FIELD_STYLE[F.trait] || FIELD_STYLE.Improviser) };
  if (F.lastOrd && FIELD_COUNTER[F.lastOrd]) wts[FIELD_COUNTER[F.lastOrd]] += F.prevOrd === F.lastOrd ? 35 : 12;
  const tot = Object.values(wts).reduce((a, b) => a + b, 0);
  let r2 = Math.random() * tot; let st = "charge";
  for (const k of Object.keys(wts)) { r2 -= wts[k]; if (r2 <= 0) { st = k; break; } }
  F.next = st;
  F.sure = fieldSure(c);
  F.shown = roll(F.sure) ? st : pick(Object.keys(FIELD_TELL).filter((k) => k !== st));
  F.tell = pick(FIELD_TELL[F.shown]);
}

export function fieldStart(c, L) {
  const w = c.war; if (!w) return false;
  const cur = (w.foes || [])[w.active];
  const f = cur && !cur.out ? cur : liveFoes(w)[0];
  if (!f) return false;
  const F0 = fieldForce(c);
  const fs = cl(f.strength || 50, 25, 100);
  const fmen = Math.max(4, Math.round(F0.men * rr(85, 135) / 100 * (0.7 + fs / 160)));
  const cmd = fieldCommander(c, w, f);
  const site = f.front || w.front || pick(BATTLE_SITES);
  c.field = {
    foeKey: f.key, foeName: f.name, site, unit: fieldUnitName(c, F0), size: F0.size, scale: F0.scale,
    men: F0.men, men0: F0.men, fmen, fmen0: fmen, mor: rr(68, 80) + (w.intel ? 8 : 0), fmor: rr(65, 80),
    q: F0.q, fq: 0.95 + fs / 400 + (w.great ? 0.08 : 0), cmdr: cmd, trait: cmd.trait,
    round: 0, max: 6, lt: fieldLieutenants(c), log: [], dueled: 0, fronted: 0, kills: 0, lostT: 0, lostO: 0,
    done: null, lastOrd: null, prevOrd: null, war: w.name, year: c.year,
  };
  c.field.log.unshift({ t: "You have the " + c.field.unit + " at " + site + ": " + F0.men.toLocaleString() + " of yours against " + fmen.toLocaleString() + " of " + f.name + "'s under " + cmd.name + ", who " + (FIELD_STYLE_WORD[cmd.trait] || "is well known") + ". " + joinList(c.field.lt) + " lead the sides.", k: "n" });
  fieldNext(c);
  P(L, "You took command of the " + c.field.unit + " at " + site + ".", "n");
  return true;
}

export function fieldLine(F, ord, st) {
  const a = pick(F.lt);
  const W = {
    "charge:barrage": "Your people reached them before their seals were ready, and there was no barrage.",
    "charge:flank": "Their people were still in the forest when you charged, and you broke through the gap.",
    "hold:charge": "They charged your line, and it held. " + a + " led the middle and did not give way.",
    "flank:hold": a + " went around them through the forest, and attacked them from behind.",
    "flank:barrage": "Their seal teams were not moving. " + a + " reached them before they could attack a second time.",
    "barrage:hold": "They had dug in, and your seal teams broke their line from far away.",
    "charge:hold": "They had been waiting for your charge, and you lost many people.",
    "hold:flank": "They went around your line. " + a + " noticed it in time, and it did not become worse.",
    "hold:barrage": "They attacked your line from far away, and you could do nothing about it.",
    "flank:charge": "Half of your people were in the forest when they charged the middle.",
    "barrage:flank": "They came from the side while your seal teams were still making their seals.",
  };
  return W[ord + ":" + st] || (st === ord ? pick(["Both sides had the same idea, and neither of them won.", "They did the same as you, and neither side won."]) : pick(["Neither side had guessed what the other one would do.", "It cost both sides people, and nobody won anything."]));
}

export function fieldOrder(c, L, ord) {
  const F = c.field; if (!F || F.done) return;
  if (ord === "fallback") { fieldEnd(c, L, "withdrew"); return; }
  const st = F.next;
  F.round += 1;
  const pwr = power(c);
  const adv = ord === "front" ? 0 : FIELD_ADV[ord][st];
  const O = FIELD_ORDERS[ord] || { atk: 1, def: 0.9 };
  let atk = O.atk; let def = O.def;
  if (ord === "flank") atk *= 1 + c.stats.spd / 300;
  if (ord === "barrage") atk *= 1 + c.stats.nin / 220 + Math.min(0.3, (c.natures || []).length * 0.06);
  if (ord === "front") { atk *= 1 + Math.max(0, pwr - 30) / 70; def *= 0.9; }
  const ourQ = F.q * (1 + c.stats.int / 260) * (0.5 + F.mor / 200);
  const theirQ = F.fq * (0.5 + F.fmor / 200);
  const sr = Math.sqrt(Math.max(0.05, (F.men * ourQ) / Math.max(1, F.fmen * theirQ)));
  const sw = () => 0.8 + Math.random() * 0.4;
  let tf = 0.075 * sr * (adv > 0 ? 1.75 : adv < 0 ? 0.6 : 1) * atk * sw();
  let of = (0.075 / sr) * (adv > 0 ? 0.55 : adv < 0 ? 1.7 : 1) * def * sw();
  /* one person who can flatten a hillside matters more the smaller the field is */
  if (ord === "front") tf += (Math.max(0, pwr - 40) / 100) * (F.men0 < 200 ? 0.14 : F.men0 < 2000 ? 0.08 : 0.05);
  tf = Math.min(0.6, tf); of = Math.min(0.6, of);
  const tl = Math.min(F.fmen, Math.max(adv >= 0 ? 1 : 0, Math.round(F.fmen * tf)));
  const ol = Math.min(F.men, Math.max(adv <= 0 ? 1 : 0, Math.round(F.men * of)));
  F.fmen -= tl; F.men -= ol; F.lostT += tl; F.lostO += ol;
  F.fmor = cl(F.fmor - Math.round(tf * 150) - (adv > 0 ? 8 : 0) - (ord === "front" ? 6 : 0));
  F.mor = cl(F.mor - Math.round(of * 150) - (adv < 0 ? 8 : 0) + Math.min(6, Math.round(pwr / 22)));
  let line; let head;
  if (ord === "front") {
    const hurt = rr(3, 9) + Math.round(F.fq * 4);
    c.health = Math.max(5, cl(c.health - hurt));
    F.fronted += 1;
    F.kills += Math.max(1, Math.round(tl * (F.men0 < 200 ? 0.5 : 0.06)));
    head = "You led from the front into " + FIELD_STANCE[st];
    line = pwr >= 85 ? "You held them up where you were standing. Your people saw it and attacked."
      : pwr >= 60 ? "The line moved with you. -" + hurt + " health."
      : "You fought in the first line. It helped, and you were wounded. -" + hurt + " health.";
  } else { head = FIELD_ORDERS[ord].n + " into " + FIELD_STANCE[st]; line = fieldLine(F, ord, st); }
  F.log.unshift({ t: "Round " + F.round + ": " + head + ". " + line + " (" + tl.toLocaleString() + " of theirs down, " + ol.toLocaleString() + " of yours.)", k: adv > 0 || (ord === "front" && tl > ol) ? "g" : adv < 0 ? "b" : "n" });
  F.prevOrd = F.lastOrd; F.lastOrd = ord;
  if (F.fmor <= 0 || F.fmen <= F.fmen0 * 0.28) { fieldEnd(c, L, "rout"); return; }
  if (F.mor <= 0 || F.men <= F.men0 * 0.28) { fieldEnd(c, L, "routed"); return; }
  if (F.round >= F.max) {
    const us = (F.men / F.men0) * (F.mor + 10); const them = (F.fmen / F.fmen0) * (F.fmor + 10);
    fieldEnd(c, L, us >= them * 1.08 ? "won" : them >= us * 1.08 ? "lost" : "draw"); return;
  }
  fieldNext(c);
}

export const FIELD_OUT = { rout: "THEIR LINE BROKE", won: "YOU WON THE BATTLE", draw: "NOBODY HAS WON", lost: "YOU WERE BEATEN", routed: "YOUR LINE BROKE", withdrew: "YOU RETREATED" };

export function fieldEnd(c, L, how) {
  const F = c.field; if (!F || F.done) return;
  F.done = how;
  const w = c.war;
  const big = FIELD_SCALE[F.scale] || 1;
  const win = how === "rout" || how === "won";
  const sc = (a, b) => Math.max(1, Math.round(rr(a, b) * big));
  const dm = how === "rout" ? sc(9, 15) : how === "won" ? sc(5, 10) : how === "draw" ? 1 : how === "withdrew" ? -sc(1, 3) : how === "lost" ? -sc(4, 8) : -sc(8, 13);
  F.dm = dm;
  let f = null;
  if (w && w.name === F.war) {
    w.momentum = cl(w.momentum + dm);
    if (win) w.contribution += how === "rout" ? 2 + (big >= 1 ? 1 : 0) : 1;
    f = (w.foes || []).find((x) => x.key === F.foeKey);
    if (f && !f.out && win) { f.strength -= Math.round((how === "rout" ? 10 : 5) * big) + Math.round((F.lostT / Math.max(1, F.fmen0)) * 8); f.pressure = cl(f.pressure - 2, 2, 30); }
    const R2 = w.room;
    if (R2) {
      /* the War Room hears about it: the front line moves and the casualty count includes yours */
      const fr = R2.fronts && R2.fronts[F.foeKey];
      if (fr) fr.line = cl(fr.line + Math.round(dm * 0.8), 0, 100);
      if (R2.cas) { R2.cas.mine += F.lostO; R2.cas.theirs += F.lostT; }
      if (big >= 1) {
        const mine = (R2.armies || []).find((a) => a.front === F.foeKey && a.men > 0); if (mine) mine.men = Math.max(0, mine.men - F.lostO);
        const theirs = ((R2.foes || {})[F.foeKey] || []).find((a) => a.men > 0); if (theirs) theirs.men = Math.max(0, theirs.men - F.lostT);
      }
    }
  }
  const rec = c.fieldRec || (c.fieldRec = { won: 0, lost: 0, drawn: 0, routs: 0, theirs: 0, ours: 0, biggest: 0 });
  if (win) rec.won += 1; else if (how === "lost" || how === "routed") rec.lost += 1; else rec.drawn += 1;
  if (how === "rout") rec.routs += 1;
  rec.theirs += F.lostT; rec.ours += F.lostO; rec.biggest = Math.max(rec.biggest, F.men0);
  c.kills += F.kills;
  c.stats.int = cl(c.stats.int + rr(1, 3));
  if (win) { c.wins += 1; c.standing = cl(c.standing + Math.round(4 * big) + 1); }
  if (how === "routed") c.standing = cl(c.standing - 4);
  const tally = F.lostT.toLocaleString() + " of theirs down for " + F.lostO.toLocaleString() + " of yours";
  const line = {
    rout: "Their line broke, and they ran. " + F.cmdr.name + " could not stop them. " + tally + ".",
    won: "They gave the field up before dark. " + tally + ".",
    draw: "Nobody had won when it became dark, and both sides went back. " + tally + ".",
    lost: F.cmdr.name + " held out, and you had to go back with what was left of the " + F.unit + ". " + tally + ".",
    routed: "Your line broke, and you got as many people out as you could. " + tally + ".",
    withdrew: "You went back with the " + F.unit + " before you lost more people. " + tally + ".",
  }[how];
  P(L, line + (w ? " Momentum " + w.momentum + "%." : ""), win ? "g" : how === "draw" || how === "withdrew" ? "n" : "b");
  F.log.unshift({ t: line, k: win ? "e" : how === "draw" || how === "withdrew" ? "n" : "b" });
  /* what the people who served under you start calling you */
  if (win && rec.won === 1) addTitle(c, "Field Commander");
  if (how === "rout" && F.men0 >= 5000) addTitle(c, "Breaker of Armies");
  if (rec.won === 5) addTitle(c, "Never Gave Ground");
  if (rec.won === 10) addTitle(c, "The General");
  if (how === "rout" && F.fronted >= 3 && power(c) >= 85) addTitle(c, "An Army of One");
  /* and the paper */
  const wn = F.war ? lowerName(F.war) : "the war";
  const solo = how === "rout" && F.fronted >= 3 && power(c) >= 85;
  const bigNews = (win && (big >= 1 || F.men0 >= 500)) || (how === "routed" && big >= 1) || solo;
  const nm = c.name + (c.epithet ? " " + c.epithet : "");
  const pool = {
    rout: [
      "Victory at " + F.site + ". The " + F.unit + " under " + nm + " has beaten " + F.cmdr.name + " after " + F.round + " exchanges. " + cap(tally) + ".",
      cap(F.foeName) + " has lost the battle at " + F.site + " against the " + F.unit + ". People who were there say that " + c.name + " fought in the first line.",
    ],
    won: [
      "The " + F.unit + " under " + nm + " held " + F.site + " against " + F.cmdr.name + " in " + wn + ". " + cap(tally) + ".",
      c.name + " won the battle at " + F.site + ". " + cap(F.foeName) + " had to go back before it became dark.",
    ],
    draw: ["Nobody has won the battle at " + F.site + ". The " + F.unit + " and " + F.cmdr.name + " both went back when it became dark."],
    lost: ["The " + F.unit + " was driven off " + F.site + " by " + F.cmdr.name + ". " + cap(wn) + " goes on."],
    routed: ["Defeat at " + F.site + ". The " + F.unit + " was beaten by " + F.cmdr.name + ". " + c.name + " was one of the last people to leave."],
    withdrew: ["The " + F.unit + " under " + c.name + " has left " + F.site + " in order to lose fewer people. Not everybody in the Kage's office agrees with it."],
  }[how];
  if (solo) pool.unshift("People who were at " + F.site + " say " + c.name + " broke through the line of " + F.foeName + " alone. Both armies say the same.");
  if (F.cmdrDown) pool.unshift(c.name + " beat " + F.cmdr.name + " in the middle of the battle at " + F.site + ". " + cap(F.foeName) + " lost the battle soon after that.");
  const ntxt = pick(pool.slice(0, F.cmdrDown || solo ? 1 : pool.length));
  /* a battle won big enough for the front page is one the ground remembers, ten years on */
  if (win && (big >= 1 || F.men0 >= 500) && !c.watching) {
    const root = chron(c, { cat: "war", big: true, line: c.name, txt: ntxt });
    echo(c, "battlefield", 10, { root, name: c.name, site: F.site, unit: F.unit, cmdr: F.cmdr.name, lost: F.lostO });
  }
  if (how !== "withdrew" || roll(40)) newsItem(c, ntxt, "WAR", bigNews);
  if (f && f.strength <= 0 && w && liveFoes(w).length > 1) knockFoeOut(c, L, f);
}

/* the commander duel resolves here, after the fight on the battle screen */
export function fieldDuelResult(c, L, win, id, nameBeaten, killedHow) {
  const F = c.field; if (!F || F.done) return;
  F.dueled = win ? 1 : -1;
  if (win) {
    F.fmor = cl(F.fmor - rr(35, 50)); F.mor = cl(F.mor + 12); F.cmdrDown = true; c.wins += 1;
    if (id && NAMED[id]) { killNamed(c, id, L, killedHow); killFeat(c, L, id); } else c.kills += 1;
    F.log.unshift({ t: "You looked for " + nameBeaten + " in the middle of the battle, and won the duel. The other side saw it.", k: "e" });
    P(L, "You beat " + nameBeaten + " in front of both lines.", "e");
    if (F.fmor <= 0) fieldEnd(c, L, "rout");
  } else {
    F.mor = cl(F.mor - rr(30, 40));
    F.log.unshift({ t: nameBeaten + " beat you in front of your own people. " + pick(F.lt) + " got you out.", k: "b" });
    if (F.mor <= 0) fieldEnd(c, L, "routed");
  }
}
