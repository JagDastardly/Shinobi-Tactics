/* actions/training */
import { dies } from "../systems/cellScenes.js";
import { cellOf } from "../systems/cell.js";
import { BAG_MAX, bag } from "../systems/craft.js";
import { BEASTS, VILLAGES } from "../data/villages.js";
import { JUTSU, MOVES, SPECIALTIES } from "../data/jutsu.js";
import { trainGain } from "../data/training.js";
import { NAMED, newsItem } from "../data/shinobi.js";
import { settleFoe } from "../world/pulse.js";
import { VILLAGE_FOUNDED, addTitle, cap } from "../world/kagelines.js";
import { joinList, lowerName } from "../war/greatwars.js";
import { revealBeast, vName2, worldEnsure } from "../world/incidents.js";
import { SUMMONS } from "../data/lore.js";
import { P, STAT_KEYS, cl, learn, money, pick, power, roll, rr, trainNature } from "../core/helpers.js";
import { FORBIDDEN } from "../battle/forms.js";
import { BEAST_ACTS, SCROLL_PRICE, scrollList, scrollTag } from "../powers/arts.js";
import { studyPace } from "../core/growth.js";
import { gainWord, ready } from "../data/training.js";
import { lucky, unlucky } from "../core/luck.js";
import { owes } from "../systems/beaten.js";
import { temperOf } from "../systems/nature.js";
import { namedVillage } from "../world/named.js";
import { namedRank, vaultAdmit } from "../law/vault.js";
import { rememberVillage } from "../world/memory.js";

/* ---------- training ---------- */
export function doTrain(game, reg) {
  const { doTrain, commit, spend, setModal } = game;
  commit((c, L) => {
    if (!spend(c, "own")) { P(L, "There was no time left to train or study this year.", "n"); return; } c.yr = c.yr || {}; c.yr.work = (c.yr.work || 0) + 1;
    if (reg.nature) { trainNature(c, L); return; }
    const breakthrough = lucky(c, 12);
    const parts = [];
    Object.entries(reg.s).forEach(([k]) => {
      const g = trainGain(c, reg, k) * (breakthrough ? 2 : 1);
      c.stats[k] = cl(c.stats[k] + g);
      parts.push(gainWord(c, k, g));
    });
    c.yr.reg = c.yr.reg || {}; c.yr.reg[reg.id] = (c.yr.reg[reg.id] || 0) + 1;
    c.health = cl(c.health - (reg.risky ? rr(1, 4) : rr(0, 1)));
    const onPath = reg.spec && reg.spec === c.specialty;
    P(L, reg.n + ": " + parts.join(", ") + (breakthrough ? ", and something gave. Twice the usual." : onPath ? " Your path, your pace." : ""), breakthrough ? "e" : "g");
    if (reg.risky && unlucky(c, 8)) { const d = rr(5, 12); c.health = cl(c.health - d); P(L, "A live blade got through your guard. -" + d + " health.", "b"); }
  });
  setModal(null);
}

/* ---------- the jobs that come with the rank ---------- */
export function doDuty(game, d) {
  const { doDuty, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c);
    /* whether it goes well is the stats the job actually leans on, plus how
       much the village already trusts you with it. A bad draw is always on
       the table, but it stops being the likely one once you are good. */
    const keys = Object.keys(d.s);
    const skill = keys.reduce((a, k) => a + c.stats[k], 0) / keys.length;
    const well = roll(cl(38 + skill * 0.42 + c.standing * 0.12, 15, 88));
    const pool = well ? d.out.filter((o) => o.k !== "b") : d.out;
    const o = pick(pool.length ? pool : d.out);

    const parts = [];
    keys.forEach((k) => {
      const g = Math.max(1, Math.round(d.s[k] * 1.6 * (1 - c.stats[k] / 150)));
      c.stats[k] = cl(c.stats[k] + g);
      parts.push(gainWord(c, k, g));
    });

    const pay = rr(d.pay[0], d.pay[1]);
    c.ryo += pay;
    const st = o.k === "b" ? -Math.round(d.stand / 2) : o.k === "g" ? d.stand : Math.round(d.stand * 0.6);
    c.standing = cl(c.standing + st);
    if (d.dark) c.infamy = cl(c.infamy + rr(1, 3));

    let tail = "";
    if (o.hurt) { const h = rr(6, 18); c.health = cl(c.health - h); tail += " −" + h + " health."; }
    if (o.intel) {
      /* knowing where the enemy actually is only has somewhere to go if
         there is a war on; otherwise it is filed, and filed is standing */
      if (c.war && !c.war.intel) { c.war.intel = true; tail += " The front has their order of battle because of you."; }
      else { c.standing = cl(c.standing + 2); tail += " It went up the chain and somebody remembered the name on it."; }
    }
    if (o.war && c.war) {
      c.war.momentum = cl(c.war.momentum + rr(3, 8));
      c.war.contribution += 1;
      tail += " The line moved. Momentum " + c.war.momentum + "%.";
    }
    if (o.scout) {
      /* you saw something in one of them. If you already hold a cell it goes
         into them now; if you do not, it waits for the cell you are given. */
      const live = (c.students || []).filter((x) => x.alive);
      if (live.length) { const st2 = pick(live); st2.pw = Math.min(99, st2.pw + rr(6, 12)); tail += " You started working on " + st2.name + " privately."; }
      else { c.scouted = (c.scouted || 0) + 1; tail += " You wrote the name down for when you are given a cell."; }
    }

    if (!c.dutyLog) c.dutyLog = {};
    c.dutyLog[d.id] = (c.dutyLog[d.id] || 0) + 1;
    const served = Object.values(c.dutyLog).reduce((a, b) => a + b, 0);
    if (served === 8) { addTitle(c, "Carried the Rank"); P(L, "Eight rotations now, on top of the missions. The tower has stopped asking whether you will take them.", "e"); }

    c.health = cl(c.health - rr(0, 2));
    P(L, d.n + ": " + parts.join(", ") + ", +" + pay.toLocaleString() + " ryo" + (st ? ", " + (st > 0 ? "+" : "") + st + " standing" : "") + ".", "n");
    P(L, o.t + tail, o.k);
    if (o.k === "g" && d.stand >= 5 && roll(30)) newsItem(c, c.name + " is being spoken about well in the tower: " + d.n.toLowerCase() + " went the way it should have.", "THE VILLAGES");
  });
  setModal(null);
}

/* ---------- shop ---------- */
export function buy(game, it) {
  const { buy, commit, spend, availableJutsu } = game;
  commit((c, L) => {
    if (c.ryo < it.cost) return;
    c.ryo -= it.cost;
    if (it.kind === "gear") { const was = c.gear[it.slot]; if (was && bag(c).length >= BAG_MAX) { c.ryo += it.cost; P(L, "Your bag is full. Sell or break something down first.", "n"); return; } if (was) bag(c).push(was); c.gear[it.slot] = { ...it, q: it.q || "plain" }; P(L, "Bought the " + it.n + "." + (was ? " The " + was.n + " went into your bag." : ""), "g"); }
    else if (it.kind === "perk") { if (!c.perks.includes(it.perk)) c.perks.push(it.perk); P(L, "Bought the " + it.n + ".", "g"); }
    else if (it.kind === "item") { c.items[it.id] = (c.items[it.id] || 0) + it.ct; P(L, "Stocked up: " + it.n + ".", "g"); }
    else {
      if (it.id === "medic") { c.health = 100; P(L, "A week in the hospital. Back to full health.", "g"); }
      if (it.id === "bribe") { c.standing = cl(c.standing + 18); P(L, "The right envelopes reached the right desks. +18 standing.", "g"); }
      if (it.id === "guard") { c.guardBattles += 3; P(L, "You hired a sword. He fights beside you for three battles.", "g"); }
      if (it.id === "contract") { c.summon = pick(SUMMONS); learn(c, L, "Summoning: Combat Beast", "You bought a contract with the " + c.summon + "."); }
      if (it.id === "retreat") {
        if (!spend(c, "own")) { c.ryo += it.cost; P(L, "There was no time left to train or study this year.", "n"); return; }
        const best = STAT_KEYS.map(([k]) => k).sort((a, b) => c.stats[b] - c.stats[a]).slice(0, 2);
        best.forEach((k) => { const g = Math.max(3, Math.round(11 * (1 - c.stats[k] / 150))); c.stats[k] = cl(c.stats[k] + g); P(L, "The retreat sharpened your " + STAT_KEYS.find((x) => x[0] === k)[1] + ".", "e"); });
        c.health = cl(c.health + 8);
      }
      if (it.id === "tutor") {
        if (!spend(c, "own")) { c.ryo += it.cost; P(L, "There was no time left to train or study this year.", "n"); return; }
        ["nin", "tai", "con", "int"].forEach((k) => { const g = Math.max(2, Math.round(7 * (1 - c.stats[k] / 145))); c.stats[k] = cl(c.stats[k] + g); });
        P(L, "A retired jonin drilled you for a full year. Everything sharpened.", "e");
      }
      if (it.id === "scroll") {
        const opts = availableJutsu(c);
        if (!opts.length) { P(L, "The broker has nothing you can't already do.", "n"); c.ryo += it.cost; }
        else learn(c, L, pick(opts), null);
      }
    }
  });
}

/* buy the scroll you chose, or a random one from the section you are looking at */
export function buyScroll(game, name) {
  const { buyScroll, commit, scrollTab } = game;
  commit((c2, L) => {
    if (!name) {
      const opts = scrollList(c2, scrollTab);
      if (!opts.length || c2.ryo < 30000) return;
      c2.ryo -= 30000;
      const n = pick(opts);
      learn(c2, L, n, "The broker picked for you: " + n + " (" + scrollTag(MOVES[n]) + ").");
      return;
    }
    const m = MOVES[name];
    if (!m || c2.jutsu.includes(name)) return;
    const price = SCROLL_PRICE[m.tier || 1] || 30000;
    if (c2.ryo < price) return;
    c2.ryo -= price;
    learn(c2, L, name, "You bought the scroll for " + name + " and had it down by the end of the week.");
  });
}

export function availableJutsu(game, c) {
  const { availableJutsu } = game;
  const tierMax = c.rank >= 4 ? 4 : c.rank >= 3 ? 3 : c.rank >= 2 ? 2 : 1;
  const pools = ["general", ...c.natures];
  if (c.rogue || c.akatsuki) pools.push("rogue");   /* nobody teaches these inside a village */
  if (c.specialty) pools.push(SPECIALTIES.find((s) => s.id === c.specialty).pool);
  if (c.eye) pools.push(c.eye.t);
  if (c.kg && JUTSU[c.kg]) pools.push(c.kg);
  const out = [];
  pools.forEach((p) => (JUTSU[p] || []).forEach(([n, t]) => { const mv = MOVES[n]; if (t <= tierMax && (!mv || mv.tier < 6) && !c.jutsu.includes(n) && ready(c, n)) out.push(n); }));
  return out;
}

/* you choose what you are working on, and it takes as long as it takes */
export function studyPick(game, name) {
  const { studyPick, commit, spend, setModal } = game;
  commit((c, L) => {
    if (!spend(c, "own")) { P(L, "There was no time left to train or study this year.", "n"); return; }
    const mv = MOVES[name];
    if (!mv) return;
    const tier = mv.tier || 2;
    if (!c.study || c.study.name !== name) c.study = { name, put: 0, since: c.year };
    /* your predecessor's notes are worth more than any tutor in the village */
    const inArchive = !!(c.legacy && (c.legacy.jutsu || []).includes(name));
    const effort = Math.round((6 + c.stats.int * 0.16 + c.stats.con * 0.20
      + (c.specialty && mv.kind === c.specialty ? 5 : 0)
      + (c.natures.includes(mv.nature) ? 5 : 0)) * (inArchive ? 1.9 : 1) * studyPace(c)); c.yr = c.yr || {}; c.yr.study = (c.yr.study || 0) + 1;
    c.study.put += effort;
    const need = 18 + tier * 16;
    if (c.study.put >= need) {
      const nm = c.study.name;
      c.study = null;
      learn(c, L, nm, inArchive
        ? "You had " + c.legacy.from + "'s own notes on it, in their own hand, and it came in half the time. " + nm + " is yours."
        : "It took " + Math.max(1, c.year - (c.study ? c.study.since : c.year)) + " and it is yours: " + nm + ".");
      c.stats.int = cl(c.stats.int + 1);
    } else {
      const pct = Math.round((c.study.put / need) * 100);
      P(L, pick([
        "A year on " + name + ". You can do the seals in your sleep and the technique still will not come.",
        "You are closer to " + name + " than you were. Not close enough to use it in front of anyone.",
        name + " is starting to answer. " + pct + "% of the way there.",
      ]) + (inArchive ? " " + c.legacy.from + " left notes on this one, and they are the only reason it is going this fast." : ""), "n");
      if (tier >= 4 && unlucky(c, 18)) { const d = rr(3, 9); c.health = cl(c.health - d); P(L, "It went wrong in the practice field. -" + d + " health.", "b"); }
    }
  });
  setModal(null);
}

/* ---------- the great shinobi wars ---------- */
export function settle(game, kind) {
  const { settle, commit, setModal } = game;
  commit((c, L) => {
    const st = c.settlement;
    if (!st || st.taken) return;
    st.taken = true;
    worldEnsure(c);
    if (!c.pacts) c.pacts = {};
    const names = joinList(st.foes.map((f) => f.name));
    st.foes.forEach((f) => settleFoe(c, L, f, kind));
    if (kind === "reparations") {
      c.standing = cl(c.standing + 8); c.infamy = cl(c.infamy + 6);
      P(L, names + " will pay, this year and every year for a decade. Their genin are taking D-ranks to cover it.", "g");
      newsItem(c, names + " has agreed to pay reparations to " + cap(c.founded ? c.founded.name : vName2(c.village)) + ". Mission rates rose in both countries the same week.", "THE MARKETS", true);
    } else if (kind === "disarm") {
      c.standing = cl(c.standing + 12);
      P(L, names + " has been made to stand down. Their walls come down, their ANBU roll is halved and they cannot march on anyone for a generation.", "e");
      newsItem(c, names + " has been demilitarised under the terms ending " + lowerName(st.war) + ". Their defences are gone and the border is being watched by somebody else's people.", "THE COURTS", true);
    } else if (kind === "puppet") {
      c.standing = cl(c.standing + 4); c.infamy = cl(c.infamy + 18);
      P(L, "You chose who sits in their tower. " + names + " has a new Kage, and you chose them.", "e");
      newsItem(c, "A new Kage has been installed in " + names + " under the terms ending " + lowerName(st.war) + ". The country was not asked.", "THE COURTS", true);
    } else if (kind === "land") {
      c.standing = cl(c.standing + 6); c.infamy = cl(c.infamy + 14);
      const mine2 = c.founded ? c.founded.name : vName2(c.village);
      const annexedV = VILLAGES.find((v) => v.id === st.foes[0].key) || {};
      P(L, names + " is not a country any more. The seat is empty, the roll has been folded into yours, and everything that was theirs answers to " + mine2 + " from this morning. +" + money(c.annexIncome || 0) + " a year.", "e");
      newsItem(c, cap(names) + " HAS BEEN ANNEXED. The seat is dissolved, the roll folded into " + mine2 + ", and a village that existed for " + Math.max(1, c.year - (VILLAGE_FOUNDED[st.foes[0].key] || 890)) + " years is now an administrative district.", "THE COURTS", true);
      if (c.news[0]) c.news[0].kage = true;
      newsItem(c, "Every other village has recalled its envoys. None of the five had ever annexed another.", "THE COURTS", true);
      newsItem(c, "The former shinobi of " + names + " are being registered under " + mine2 + "'s roll. Some of them have not turned up to register.", "THE VILLAGES", true);
      newsItem(c, "Land prices in the " + (annexedV.land || "annexed country") + " have collapsed. Anybody who could leave already has.", "THE MARKETS");
    } else if (kind === "hostage") {
      c.standing = cl(c.standing + 3); c.infamy = cl(c.infamy + 10);
      P(L, "Their heirs are living in your village now. Officially, they are guests.", "n");
      newsItem(c, names + " has handed over children of its ruling houses as guarantee under the terms ending " + lowerName(st.war) + ". They are being called students.", "THE COURTS", true);
    } else if (kind === "scrolls") {
      c.standing = cl(c.standing + 5); c.infamy = cl(c.infamy + 6);
      const learned = [];
      for (let i2 = 0; i2 < 2; i2++) {
        const pool2 = Object.keys(MOVES).filter((m) => MOVES[m].tier >= 3 && MOVES[m].tier <= 5 && !c.jutsu.includes(m));
        if (pool2.length) { const g = pick(pool2); c.jutsu.push(g); learned.push(g); }
      }
      P(L, "Their archive is open to you. " + (learned.length ? "You took " + joinList(learned) + " out of it." : "You took what was worth taking.") + " They do not know how much else you copied.", "e");
      newsItem(c, names + " has surrendered technique archives under the terms ending " + lowerName(st.war) + ". Several of their jonin refused to be in the room.", "THE COURTS", true);
    } else if (kind === "conscript") {
      c.standing = cl(c.standing + 4); c.infamy = cl(c.infamy + 12);
      P(L, names + " will field shinobi under your command in the next war whether they agree with it or not. It is in the treaty.", "e");
      newsItem(c, names + " is bound to fight under " + cap(c.founded ? c.founded.name : vName2(c.village)) + "'s banner in any war it enters.", "WAR", true);
    } else if (kind === "beast") {
      c.standing = cl(c.standing - 4); c.infamy = cl(c.infamy + 20);
      P(L, "They handed over their jinchuriki. The terms list a person between the reparations and the border.", "b");
      newsItem(c, "A jinchuriki has been transferred to " + cap(c.founded ? c.founded.name : vName2(c.village)) + " under the terms ending " + lowerName(st.war) + ". Three other villages have protested.", "THE BEASTS", true);
    } else if (kind === "trial") {
      c.standing = cl(c.standing + 14); c.infamy = cl(c.infamy + 8);
      P(L, "Their commanders will answer for what was done at the front. You chose the judges.", "e");
      newsItem(c, "Officers of " + names + " will stand trial under the terms ending " + lowerName(st.war) + ". It has never been done before.", "THE COURTS", true);
    } else {
      c.standing = cl(c.standing + 18);
      P(L, "You wrote terms they could live with. " + names + " signed. Half your council thinks you gave too much back.", "g");
      newsItem(c, "Terms have been signed ending " + lowerName(st.war) + ". " + names + " keeps its walls and its Kage.", "THE COURTS", true);
    }
    addTitle(c, "Dictated the peace");
    c.settlement = null;
  });
  setModal(null);
}

/* what each answer to a broadcast is worth trying, out of 100. The window shows these and the roll uses them */
export function broadcastOdds(c, b) {
  const top = Math.max(...b.ids.map((id) => NAMED[id].lvl)), S = c.stats, owed = b.ids.some((id) => owes(c, id));
  return { send: cl(38 + S.int * 0.5 + c.standing * 0.2, 10, 88), sendtake: cl(12 + S.int * 0.4 + c.standing * 0.15, 5, 60), track: cl(30 + S.spd * 0.22 + S.int * 0.3 + S.con * 0.15 - top * 0.25, 8, 85), talk: cl((owed ? 60 : c.rogue ? 34 : 14) + (c.akaContact ? 12 : 0) + S.gen * 0.12 + S.int * 0.15, 5, 90) };
}
export const canTalkToThem = (c, b) => !!(c.rogue || c.akaContact || c.exAkatsuki || b.ids.some((id) => owes(c, id)) || ["charming", "gentle"].includes(temperOf(c)));
export function answerBroadcast(game, kind) {
  const { answerBroadcast, c, startBattle, setModal, commit, spend } = game;
  const b = c.broadcast;
  if (!b) return;
  if (kind === "go") {
    const id = b.ids.map((x) => x).sort((x, y) => NAMED[y].lvl - NAMED[x].lvl)[0];
    startBattle(id, { type: "incident", id, all: b.ids }, 0,
      "You caught them on " + b.site + " with the smoke still up behind them. " + NAMED[id].name + " turned around first.");
    setModal(null); return;
  }
  commit((c, L) => {
    spend(c);
    const b2 = c.broadcast; if (!b2) return;
    b2.answered = true;
    const who = b2.ids.map((id) => NAMED[id].name);
    const calm = (n) => { if (c.world && c.world.stability) c.world.stability[b2.vid] = cl((c.world.stability[b2.vid] || 50) + n); };
    const odds = broadcastOdds(c, b2);
    if (kind === "send" || kind === "sendtake") {
      const take = kind === "sendtake", id = b2.ids[b2.ids.length - 1];
      if (roll(take ? odds.sendtake : odds.send)) {
        c.standing = cl(c.standing + (take ? 13 : 9)); calm(5);
        if (take) { c.broadcast = null; vaultAdmit(c, L, { name: NAMED[id].name, named: id, from: namedVillage(id), rank: namedRank(c, id), pw: NAMED[id].lvl, crime: "membership of " + b2.org }); c.orgSuppressed = Math.max(c.orgSuppressed || 0, c.year + rr(2, 4)); P(L, "They came back on the third day carrying a box made for one person, and " + NAMED[id].name + " was in it. The box is on its way to Tetsu.", "e"); newsItem(c, "A squad sent by " + c.name + " has taken " + NAMED[id].name + " alive.", "WAR", true); }
        else { P(L, "Your squad reached " + b2.site + " in time to stop the second half of it. " + joinList(who) + " looked at the numbers and left.", "g"); newsItem(c, cap(c.founded ? c.founded.name : vName2(c.village)) + " put a team on the ground at " + b2.targetName + " within the day. " + joinList(who) + " broke off and withdrew.", "WAR", true); }
      } else {
        c.standing = cl(c.standing - 6);
        const lost = take ? rr(3, 6) : rr(1, 3);
        P(L, "You sent them and " + lost + " did not come back. " + joinList(who) + " were gone before the squad reached the treeline.", "b");
        newsItem(c, "A squad sent after " + joinList(who) + " was cut apart short of " + b2.targetName + ". " + lost + " dead, no contact made.", "OBITUARIES", true);
        { const al = cellOf(c); if (al.length && unlucky(c, take ? 40 : 22)) { const d = pick(al); P(L, d.name + " was one of them.", "b"); dies(c, L, d, "on the road you sent them down", "mission"); } }
      }
    } else if (kind === "track") {
      if (roll(odds.track)) { c.orgSuppressed = Math.max(c.orgSuppressed || 0, c.year + rr(4, 8)); c.standing = cl(c.standing + 8); const g = rr(60000, 220000); c.ryo += g; P(L, "You stayed half a day behind them for eleven days, and then you knew where they slept. You gave the tower a map. " + b2.org + " will be moving house for years. +" + money(g), "e"); newsItem(c, "Four safe houses belonging to " + b2.org + " have been found and burned. The tower will not say who found them.", "WAR", true); }
      else { const d = rr(4, 12); c.health = Math.max(1, cl(c.health - d)); P(L, "You lost them at a river, and found out why you had lost them when the bank went off. −" + d + " health.", "b"); }
    } else if (kind === "help") {
      c.standing = cl(c.standing + 6); c.mercy = (c.mercy || 0) + 1; calm(b2.stab); c.health = Math.max(1, cl(c.health - 3));
      P(L, "You went to " + b2.targetName + " instead, and carried stretchers and then water, and slept on a floor. " + rr(4, 19) + " of the people you carried are alive.", "g"); if (b2.vid !== c.village) rememberVillage(c, b2.vid, c.name + " came, and stayed until the last one was out", 6);
    } else if (kind === "talk") {
      if (roll(odds.talk)) { c.orgSuppressed = Math.max(c.orgSuppressed || 0, c.year + rr(2, 4)); c.akaContact = c.year; c.infamy = cl(c.infamy + 4); P(L, "You sat down in the middle of the road and waited. " + who[0] + " sat down as well. By the time the tea was cold they had agreed to be somewhere else for a while, and had asked you two questions about yourself.", "e"); }
      else { const d = rr(8, 20); c.health = Math.max(1, cl(c.health - d)); P(L, who[0] + " listened very politely to the first half of it. −" + d + " health.", "b"); }
    } else {
      if (b2.mine) { c.standing = cl(c.standing + 4); P(L, "You stayed on the street and answered questions until dark. The district stayed calm.", "n"); }
      else P(L, "You did nothing. It was not your country.", "n");
      newsItem(c, cap(b2.vName) + " has buried its dead from " + b2.targetName + ". " + b2.org + " have not been seen since and nobody went after them.", "OBITUARIES");
    }
    c.broadcast = null;
  });
  setModal(null);
}

/* what you can actually do with the thing inside you */
/* the techniques the seat comes with */
export function kageJutsu(game, name) {
  const { kageJutsu, commit, spend, isLeader, setModal } = game;
  commit((c2, L2) => {
    if (!spend(c2, "own")) { P(L2, "There was no time left to train or study this year.", "n"); return; }
    if (!isLeader(c2)) return;
    const m = MOVES[name]; if (!m) return;
    if (c2.jutsu.includes(name)) return;
    const odds = cl(30 + (power(c2) - 70) * 1.4 + c2.stats.int * 0.25 - (m.tier - 5) * 18, 6, 88);
    if (roll(odds)) {
      learn(c2, L2, name, "The archive under the tower opened for you. " + name + " is yours. About nine people alive know it.");
      if (m.tier >= 6) {
        addTitle(c2, "Keeper of " + name);
        newsItem(c2, c2.name + " has been seen using something the tower does not admit exists. Two other villages have asked about it and had no answer.", "THE VILLAGES", true);
      }
    } else {
      c2.health = cl(c2.health - rr(6, 16));
      P(L2, "You could not hold it. The scroll went back in the archive and the elders did not comment.", "b");
    }
  });
  setModal(null);
}

/* the forbidden scroll. everything on it costs something you do not get back. */
export function learnForbidden(game, name) {
  const { learnForbidden, commit, spend, setModal } = game;
  commit((c2, L2) => {
    if (!spend(c2, "own")) { P(L2, "There was no time left to train or study this year.", "n"); return; }
    const f = FORBIDDEN.find((x) => x.n === name); if (!f) return;
    if (c2.jutsu.includes(name)) return;
    if (f.req && !f.req(c2)) { P(L2, "You are not ready for this one. Not yet.", "b"); return; }
    const odds = f.rare
      ? cl(9 + (power(c2) - 88) * 0.6 + c2.stats.int * 0.15 - (c2.forbidden || []).length * 2, 2, 35)
      : cl(24 + (power(c2) - 72) * 1.5 + c2.stats.int * 0.3 - (c2.forbidden || []).length * 6, 5, 82);
    if (roll(odds)) {
      learn(c2, L2, name, "You learned something that is on a list with a line through it. " + name + ".");
      c2.forbidden = (c2.forbidden || []).concat([name]);
      c2.infamy = cl(c2.infamy + (f.cost === "dark" ? 14 : 6));
      if (f.cost === "life") { c2.lifespan = (c2.lifespan || 0) - rr(3, 8); P(L2, "Learning it alone has taken years off you.", "b"); }
      if (f.cost === "self") { c2.stats.cha = cl(c2.stats.cha - rr(3, 8)); P(L2, "You have not been well since.", "b"); }
      if (f.cost === "health") { c2.health = cl(c2.health - rr(8, 18)); }
      if (f.cost === "eye" && c2.eye) { c2.eye.blind = cl((c2.eye.blind || 0) + 20); }
      if ((c2.forbidden || []).length >= 4) {
        addTitle(c2, "Student of the Forbidden");
        newsItem(c2, c2.name + " is being investigated for what they are known to have read. The archive has been re-sealed and two people have been removed.", "THE VILLAGES", true);
      }
    } else if (f.rare) {
      c2.health = cl(c2.health - rr(25, 45));
      P(L2, "The scroll fought you for it and won. It burned both your hands before it closed.", "b");
    } else {
      c2.health = cl(c2.health - rr(12, 28));
      P(L2, "You attempted it and it very nearly took you apart. The scroll is back in its box.", "b");
    }
  });
  setModal(null);
}

export function beastAct(game, id) {
  const { beastAct, commit, spend, setModal } = game;
  commit((c2, L2) => {
    if (!spend(c2, "own")) { P(L2, "There was no time left to train or study this year.", "n"); return; }
    const b = c2.beast; if (!b) return;
    const act = BEAST_ACTS.find((a) => a.id === id); if (!act) return;
    const bd = BEASTS.find((x) => x.id === b.id);
    const nm = b.named && bd ? bd.name : "it";
    if (act.needs !== undefined && (b.stage || 0) < act.needs) { P(L2, "It will not give you that yet.", "b"); return; }
    const delta = rr(act.rel[0], act.rel[1]);
    b.rel = cl((b.rel || 5) + delta);
    if (act.power) { const k = pick(["cha", "nin", "con"]); c2.stats[k] = cl(c2.stats[k] + rr(2, 5)); }
    if (act.int) c2.stats.int = cl(c2.stats.int + 1);
    if (id === "meditate") P(L2, pick([
      "You sat in front of the bars for a season and said nothing. " + cap(nm) + " called you nine kinds of coward and did not stop watching you.",
      "You went in every night for a year. Around the eighth month " + nm + " started answering.",
      "You sat where it could reach you and did not move. After a while it stopped trying.",
    ]), "g");
    else if (id === "pull") { c2.health = cl(c2.health - rr(4, 12)); P(L2, "You took what you needed and it let you, the way a trapped animal lets you. The seal held. Bond " + b.rel + ".", "b"); }
    else if (id === "argue") P(L2, pick([
      "You argued about the villages for hours. " + cap(nm) + " has watched every one of them lie to a child with a seal on their stomach and it listed them by name.",
      "It asked you what you would call being kept in people for so long. You did not have an answer it accepted.",
    ]), "g");
    else if (id === "name") { if (bd) { b.named = true; revealBeast(c2, bd.id); P(L2, "It told you. " + bd.name + ", and it watched your face while you said it back.", "e"); } }
    else if (id === "share") P(L2, "You told it something you have never told a person. It did not laugh.", "e");
    else if (id === "sync") { c2.health = cl(c2.health - rr(6, 16)); P(L2, "Months of failing at it in a canyon nobody goes to, until the day the two of you moved as one thing. Bond " + b.rel + ".", "e"); }
  });
  setModal(null);
}
