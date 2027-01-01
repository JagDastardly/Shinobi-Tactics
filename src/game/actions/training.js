/* actions/training */
import { handOver } from "../systems/wonWars.js";
import { ask } from "../systems/registry.js";
import { lvlOf } from "../world/calendar.js";
import { lift, studentAge } from "../core/grown.js";
import { loseYears, yearsWord } from "../core/years.js";
import { dies } from "../systems/cellScenes.js";
import { cellOf } from "../systems/cell.js";
import { BAG_MAX, bag } from "../systems/craft.js";
import { BEASTS, VILLAGES } from "../data/villages.js";
import { MOVES } from "../data/jutsu.js";
import { trainGain } from "../data/training.js";
import { NAMED, newsItem } from "../data/shinobi.js";
import { settleFoe } from "../world/pulse.js";
import { VILLAGE_FOUNDED, addTitle, cap } from "../world/kagelines.js";
import { joinList, lowerName } from "../war/greatwars.js";
import { calledNow, incidentNames, revealBeast, vName2, worldEnsure } from "../world/incidents.js";
import { SUMMONS } from "../data/lore.js";
import { P, STAT_KEYS, cl, learn, money, pick, power, roll, rr, trainNature } from "../core/helpers.js";
import { FORBIDDEN } from "../battle/forms.js";
import { BEAST_ACTS, SCROLL_PRICE, scrollList, scrollTag } from "../powers/arts.js";
import { choose, studyNeed, upgrade } from "../core/practice.js";
import { aim, drill, readScroll, sellScroll, studyOn } from "../systems/practice.js";
import { gainWord, ready } from "../data/training.js";
import { lucky, unlucky } from "../core/luck.js";
import { owes } from "../systems/beaten.js";
import { isLike } from "../systems/nature.js";
import { namedVillage } from "../world/named.js";
import { namedRank, vaultAdmit } from "../law/vault.js";
import { rememberVillage } from "../world/memory.js";
import { open } from "../core/know.js";
import { noDesk } from "../core/leads.js";
/* ---------- training ---------- */
export function doTrain(game, reg) {
  const { doTrain, commit, spend, setModal } = game;
  commit((c, L) => {
    if (!spend(c, "own")) { P(L, "You had no Training actions left this year.", "n"); return; } c.yr = c.yr || {}; c.yr.work = (c.yr.work || 0) + 1;
    if (reg.nature) { trainNature(c, L); return; }
    const breakthrough = lucky(c, 12);
    const parts = [];
    Object.entries(reg.s).forEach(([k]) => {
      const g = trainGain(c, reg, k) * (breakthrough ? 2 : 1);
      c.stats[k] = cl(c.stats[k] + g);
      if (g > 0) parts.push(gainWord(c, k, g));
    });
    c.yr.reg = c.yr.reg || {}; c.yr.reg[reg.id] = (c.yr.reg[reg.id] || 0) + 1;
    c.health = cl(c.health - (reg.risky ? rr(1, 4) : rr(0, 1)));
    const onPath = reg.spec && reg.spec === c.specialty;
    if (!parts.length) { P(L, reg.n + ": you were too tired to learn anything from it. Practicing a technique would still work.", "n"); return; }
    P(L, reg.n + ": " + parts.join(", ") + (breakthrough ? ". You had a breakthrough, and it counts twice." : onPath ? " This is what you are best at, so it goes faster." : ""), breakthrough ? "e" : "g");
    if (reg.risky && unlucky(c, 8)) { const d = rr(5, 12); c.health = cl(c.health - d); P(L, "You trained with a live blade and were wounded. −" + d + " health.", "b"); }
  });
  setModal(null);
}

/* ---------- the jobs that come with the rank ---------- */
export function doDuty(game, d) {
  const { c, commit, spend, setModal } = game; if (noDesk(c)) return;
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
      if (c.war && !c.war.intel) { c.war.intel = true; tail += " Because of you, the army knows where the enemy stands."; }
      else { c.standing = cl(c.standing + 2); tail += " The Kage's office has read your report."; }
    }
    if (o.war && c.war) {
      c.war.momentum = cl(c.war.momentum + rr(3, 8));
      c.war.contribution += 1;
      tail += " Your side has gained ground. Momentum " + c.war.momentum + "%.";
    }
    if (d.id === "teach") ask("school", c, c.village, 2.4, "You taught there", 1);
    if (o.scout) {
      /* you saw something in one of them. If you already hold a cell it goes
         into them now; if you do not, it waits for the cell you are given. */
      const live = (c.students || []).filter((x) => x.alive);
      if (live.length) { const st2 = pick(live); lift(st2, rr(6, 12), studentAge(c, st2), { by: power(c) }); tail += " You gave " + st2.name + " extra lessons."; }
      else { c.scouted = (c.scouted || 0) + 1; tail += " You wrote down the name, for the day you lead a squad."; }
    }

    if (!c.dutyLog) c.dutyLog = {};
    c.dutyLog[d.id] = (c.dutyLog[d.id] || 0) + 1;
    const served = Object.values(c.dutyLog).reduce((a, b) => a + b, 0);
    if (served === 8) { addTitle(c, "The Reliable"); P(L, "You have now taken eight extra duties on top of your missions, and the Kage's office counts on you.", "e"); }

    c.health = cl(c.health - rr(0, 2));
    P(L, d.n + ": " + parts.join(", ") + ", +" + pay.toLocaleString() + " ryo" + (st ? ", " + (st > 0 ? "+" : "") + st + " standing" : "") + ".", "n");
    P(L, o.t + tail, o.k);
    if (o.k === "g" && d.stand >= 5 && roll(30)) newsItem(c, "The Kage's office has praised " + c.name + " for this duty: " + d.n.toLowerCase() + ".", "THE VILLAGES");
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
      if (it.id === "bribe") { c.standing = cl(c.standing + 18); P(L, "You paid the right people in the right offices. +18 standing.", "g"); }
      if (it.id === "guard") { c.guardBattles += 3; P(L, "You hired a samurai. He fights beside you in three battles.", "g"); }
      if (it.id === "contract") { c.summon = pick(SUMMONS); learn(c, L, "Summoning: Combat Beast", "You bought a contract with the " + c.summon + "."); }
      if (it.id === "retreat") {
        if (!spend(c, "own")) { c.ryo += it.cost; P(L, "You had no Training actions left this year.", "n"); return; }
        const best = STAT_KEYS.map(([k]) => k).sort((a, b) => c.stats[b] - c.stats[a]).slice(0, 2);
        best.forEach((k) => { const g = Math.max(3, Math.round(11 * (1 - c.stats[k] / 150))); c.stats[k] = cl(c.stats[k] + g); P(L, "You spent the retreat training, and it improved your " + STAT_KEYS.find((x) => x[0] === k)[1] + ".", "e"); });
        c.health = cl(c.health + 8);
      }
      if (it.id === "tutor") {
        if (!spend(c, "own")) { c.ryo += it.cost; P(L, "You had no Training actions left this year.", "n"); return; }
        ["nin", "tai", "con", "int"].forEach((k) => { const g = Math.max(2, Math.round(7 * (1 - c.stats[k] / 145))); c.stats[k] = cl(c.stats[k] + g); });
        P(L, "A retired Jonin trained you for a full year, and all of your stats have improved.", "e");
      }
      if (it.id === "scroll") {
        const opts = availableJutsu(c);
        if (!opts.length) { P(L, "The broker has nothing to sell that you cannot already do.", "n"); c.ryo += it.cost; }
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

export function availableJutsu(game, c) { return open(c, { ready: true }).map((x) => x[0]); }

/* what you work on. Choosing costs nothing, because a little of it happens every year by itself. A Training action goes much further */
export function studyPick(game, name, only) {
  const { commit, spend, setModal } = game; if (!MOVES[name]) return;
  if (only) { commit((c) => aim(c, name)); return; }
  commit((c, L) => {
    if (!spend(c, "own")) { P(L, "You had no Training actions left this year.", "n"); return; } c.yr = c.yr || {}; c.yr.study = (c.yr.study || 0) + 1; const tier = MOVES[name].tier || 2;
    if (studyOn(c, L, name, 1)) return; P(L, "You worked on " + name + ", and are " + Math.min(99, Math.round((c.study.put / studyNeed(name)) * 100)) + "% of the way there.", "n");
    if (tier >= 4 && unlucky(c, 18)) { const d = rr(3, 9); c.health = cl(c.health - d); P(L, "The technique went wrong while you were practicing. −" + d + " health.", "b"); }
  });
  setModal("study");
}
/* one Training action on a technique that you know, the one that is practiced every year, an upgrade, and scrolls (systems/practice.js) */
export function artDo(game, kind, a, b) {
  const { commit, spend } = game;
  commit((c, L) => {
    if (kind === "drill") { if (!spend(c, "own")) { P(L, "You had no Training actions left this year.", "n"); return; } c.yr = c.yr || {}; c.yr.work = (c.yr.work || 0) + 1; drill(c, L, a); }
    if (kind === "focus") c.focus = c.focus === a ? null : a;
    if (kind === "up" && choose(c, a, b)) P(L, "You changed " + a + ": " + upgrade(b, a).n + ". " + upgrade(b, a).d, "e");
    if (kind === "read") readScroll(c, L, a); if (kind === "sell") sellScroll(c, L, a);
  });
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
      P(L, names + " will pay you for ten years.", "g");
      newsItem(c, names + " has to pay for the war damage of " + cap(c.founded ? c.founded.name : vName2(c.village)) + ". Missions cost more in both countries now.", "THE MARKETS", true);
    } else if (kind === "disarm") {
      c.standing = cl(c.standing + 12);
      P(L, names + " had to give up its army. The walls are being torn down, half of the ANBU have been dismissed, and there will be no attack from there for a long time.", "e");
      newsItem(c, names + " had to give up its army in the peace after " + lowerName(st.war) + ". Its border is guarded by soldiers from another village now.", "THE COURTS", true);
    } else if (kind === "puppet") {
      c.standing = cl(c.standing + 4); c.infamy = cl(c.infamy + 18);
      P(L, "You chose who leads them. " + names + " has a new Kage, and you chose them.", "e");
      newsItem(c, "The winners of the war have chosen a new Kage for " + names + " after " + lowerName(st.war) + ". Nobody there was asked.", "THE COURTS", true);
    } else if (kind === "land") {
      c.standing = cl(c.standing + 6); c.infamy = cl(c.infamy + 14);
      const mine2 = c.founded ? c.founded.name : vName2(c.village);
      const annexedV = VILLAGES.find((v) => v.id === st.foes[0].key) || {};
      P(L, names + " belongs to " + mine2 + " now. It has no Kage anymore, and its shinobi take orders from you. +" + money(c.annexIncome || 0) + " a year in taxes, as long as you lead " + mine2 + ".", "e");
      newsItem(c, cap(names) + " belongs to " + mine2 + " now, after " + Math.max(1, c.year - (VILLAGE_FOUNDED[st.foes[0].key] || 890)) + " years as a village of its own. There will be no Kage there anymore.", "THE COURTS", true);
      if (c.news[0]) c.news[0].kage = true;
      newsItem(c, "The other villages have called their envoys home. Never before has one village taken another one.", "THE COURTS", true);
      newsItem(c, "The former shinobi of " + names + " have to sign up with " + mine2 + ". Some of them have disappeared.", "THE VILLAGES", true);
      newsItem(c, "Houses in the " + (annexedV.land || "annexed country") + " cost almost nothing now, because so many people have left.", "THE MARKETS");
    } else if (kind === "hostage") {
      c.standing = cl(c.standing + 3); c.infamy = cl(c.infamy + 10);
      P(L, "The children of their leaders live in your village now, as hostages. Officially, they are guests.", "n");
      newsItem(c, names + " had to send the children of its leading families away as hostages, in the peace after " + lowerName(st.war) + ". Officially, they are students.", "THE COURTS", true);
    } else if (kind === "scrolls") {
      c.standing = cl(c.standing + 5); c.infamy = cl(c.infamy + 6);
      const learned = [];
      for (let i2 = 0; i2 < 2; i2++) {
        const pool2 = Object.keys(MOVES).filter((m) => MOVES[m].tier >= 3 && MOVES[m].tier <= 5 && !c.jutsu.includes(m));
        if (pool2.length) { const g = pick(pool2); c.jutsu.push(g); learned.push(g); }
      }
      P(L, "Their archive is open to you. " + (learned.length ? "You took " + joinList(learned) + " out of it." : "You took what was worth taking.") + " They do not know how much you have copied.", "e");
      newsItem(c, names + " had to open its archive of techniques in the peace after " + lowerName(st.war) + ". Several of its Jonin left the room before it was opened.", "THE COURTS", true);
    } else if (kind === "conscript") {
      c.standing = cl(c.standing + 4); c.infamy = cl(c.infamy + 12);
      P(L, names + " has to send you soldiers in the next war. It is in the treaty.", "e");
      newsItem(c, names + " has to fight for " + cap(c.founded ? c.founded.name : vName2(c.village)) + " in its next war.", "WAR", true);
    } else if (kind === "beast") {
      c.standing = cl(c.standing - 4); c.infamy = cl(c.infamy + 20);
      const given = handOver(c, st.foes[0].key); P(L, given ? (given.h.name || "Their jinchuriki") + " carries " + given.b.name + ", and has to live in " + (c.founded ? c.founded.name : vName2(c.village)) + " now. Nobody asked them." : names + " does not have a jinchuriki anymore. They have paid you with gold instead.", "b"); if (!given) c.ryo += 250000;
      if (given) newsItem(c, "A jinchuriki had to go to " + cap(c.founded ? c.founded.name : vName2(c.village)) + " in the peace after " + lowerName(st.war) + ". Three other villages have protested.", "THE BEASTS", true);
    } else if (kind === "trial") {
      c.standing = cl(c.standing + 14); c.infamy = cl(c.infamy + 8);
      P(L, "Their commanders will be put on trial, and you have chosen the judges.", "e");
      newsItem(c, "Officers of " + names + " will be put on trial, in the peace after " + lowerName(st.war) + ". It is the first time that this has happened.", "THE COURTS", true);
    } else {
      c.standing = cl(c.standing + 18);
      P(L, "You asked for little. " + names + " signed. Half of your council thinks that you gave too much away.", "g");
      newsItem(c, "There is peace after " + lowerName(st.war) + ". " + names + " keeps its walls and its Kage.", "THE COURTS", true);
    }
    addTitle(c, "Dictated the peace");
    c.settlement = null;
  });
  setModal(null);
}

/* what each answer to a broadcast is worth trying, out of 100. The window shows these and the roll uses them */
export function broadcastOdds(c, b) {
  const top = Math.max(...b.ids.map((id) => lvlOf(c, id))), S = c.stats, owed = b.ids.some((id) => owes(c, id));
  return { send: cl(38 + S.int * 0.5 + c.standing * 0.2, 10, 88), sendtake: cl(12 + S.int * 0.4 + c.standing * 0.15, 5, 60), track: cl(30 + S.spd * 0.22 + S.int * 0.3 + S.con * 0.15 - top * 0.25, 8, 85), talk: cl((owed ? 60 : c.rogue ? 34 : 14) + (c.akaContact ? 12 : 0) + S.gen * 0.12 + S.int * 0.15, 5, 90) };
}
export const canTalkToThem = (c, b) => !!(c.rogue || c.akaContact || c.exAkatsuki || b.ids.some((id) => owes(c, id)) || ["charming", "gentle"].some((t) => isLike(c, t)));
export function answerBroadcast(game, kind) {
  const { answerBroadcast, c, startBattle, setModal, commit, spend } = game;
  const b = c.broadcast;
  if (!b) return;
  if (kind === "go") {
    const id = b.ids.map((x) => x).sort((x, y) => lvlOf(c, y) - lvlOf(c, x))[0];
    startBattle(id, { type: "incident", id, all: b.ids }, 0,
      "You caught up with them on " + b.site + ". Behind them you could still see the smoke. " + NAMED[id].name + " turned around first.");
    setModal(null); return;
  }
  commit((c, L) => {
    spend(c);
    const b2 = c.broadcast; if (!b2) return;
    b2.answered = true;
    const who = b2.ids.map((id) => calledNow(c, id)), press = incidentNames(c, b2);
    const calm = (n) => { if (c.world && c.world.stability) c.world.stability[b2.vid] = cl((c.world.stability[b2.vid] || 50) + n); };
    const odds = broadcastOdds(c, b2);
    if (kind === "send" || kind === "sendtake") {
      const take = kind === "sendtake", id = b2.ids[b2.ids.length - 1];
      if (roll(take ? odds.sendtake : odds.send)) {
        c.standing = cl(c.standing + (take ? 13 : 9)); calm(5);
        if (take) { c.broadcast = null; vaultAdmit(c, L, { name: NAMED[id].name, named: id, from: namedVillage(id), rank: namedRank(c, id), pw: lvlOf(c, id), crime: "membership of " + b2.org }); c.orgSuppressed = Math.max(c.orgSuppressed || 0, c.year + rr(2, 4)); P(L, "They came back on the third day with " + NAMED[id].name + ", tied up and sealed. " + NAMED[id].name + " is on the way to the Iron Vault.", "e"); newsItem(c, "A squad sent by " + c.name + " has taken " + NAMED[id].name + " alive.", "WAR", true); }
        else { P(L, "Your squad reached " + b2.site + " in time to stop most of it. " + joinList(who) + " saw how many there were, and left.", "g"); newsItem(c, cap(c.founded ? c.founded.name : vName2(c.village)) + " sent a squad to " + b2.targetName + " on the same day. " + joinList(who) + " had to stop the attack and leave.", "WAR", true); }
      } else {
        c.standing = cl(c.standing - 6);
        const lost = take ? rr(3, 6) : rr(1, 3);
        P(L, "Your squad was ambushed on the way to " + b2.targetName + ", and " + lost + (lost === 1 ? " of them was" : " of them were") + " killed. When the others arrived, " + joinList(who) + " had already left. Nobody was caught.", "b");
        newsItem(c, "A squad sent after " + press + " was ambushed before it reached " + b2.targetName + ". " + lost + (lost === 1 ? " person was killed." : " people were killed."), "OBITUARIES", true);
        { const al = cellOf(c); if (al.length && unlucky(c, take ? 40 : 22)) { const d = pick(al); P(L, d.name + " was one of them.", "b"); dies(c, L, d, "on a mission you had chosen them for", "mission"); } }
      }
    } else if (kind === "track") {
      if (roll(odds.track)) { c.orgSuppressed = Math.max(c.orgSuppressed || 0, c.year + rr(4, 8)); c.standing = cl(c.standing + 8); const g = rr(60000, 220000); c.ryo += g; P(L, "You followed them for eleven days until you knew where they sleep, and gave the Kage's office a map. " + b2.org + " will have to find new hiding places. +" + money(g), "e"); newsItem(c, "Four safe houses belonging to " + b2.org + " have been found and burned down. The Kage's office does not say who found them.", "WAR", true); }
      else { const d = rr(4, 12); c.health = Math.max(1, cl(c.health - d)); P(L, "You followed them to a river and walked into a trap that they had left there. −" + d + " health.", "b"); }
    } else if (kind === "help") {
      c.standing = cl(c.standing + 6); c.mercy = (c.mercy || 0) + 1; calm(b2.stab); c.health = Math.max(1, cl(c.health - 3));
      P(L, "You went to " + b2.targetName + " and helped the wounded, day and night. " + rr(4, 19) + " people are alive because of you.", "g"); if (b2.vid !== c.village) rememberVillage(c, b2.vid, c.name + " helped our wounded until the last one was in bed", 6);
    } else if (kind === "talk") {
      if (roll(odds.talk)) { c.orgSuppressed = Math.max(c.orgSuppressed || 0, c.year + rr(2, 4)); c.akaContact = c.year; c.infamy = cl(c.infamy + 4); P(L, "You sat down in the middle of the road and waited. " + who[0] + " sat down as well. You talked for a long time, and in the end they agreed to leave the country alone for a while.", "e"); }
      else { const d = rr(8, 20); c.health = Math.max(1, cl(c.health - d)); P(L, who[0] + " listened politely to the first half of what you had to say, and then attacked you. −" + d + " health.", "b"); }
    } else {
      if (b2.mine) { c.standing = cl(c.standing + 4); P(L, "You stayed on the street and answered questions until it was dark. The district stayed calm.", "n"); }
      else P(L, "You did nothing, because it was not your country.", "n");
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
    if (!spend(c2, "own")) { P(L2, "You had no Training actions left this year.", "n"); return; }
    if (!isLeader(c2)) return;
    const m = MOVES[name]; if (!m) return;
    if (c2.jutsu.includes(name)) return;
    const odds = cl(30 + (power(c2) - 70) * 1.4 + c2.stats.int * 0.25 - (m.tier - 5) * 18, 6, 88);
    if (roll(odds)) {
      learn(c2, L2, name, "You were let into the archive under the Kage's office. " + name + " is yours now. Only nine living people know it.");
      if (m.tier >= 6) {
        addTitle(c2, "Keeper of " + name);
        newsItem(c2, c2.name + " has used a technique that is supposed to be sealed away. Two villages have asked about it, and were given no answer.", "THE VILLAGES", true);
      }
    } else {
      c2.health = cl(c2.health - rr(6, 16));
      P(L2, "You could not control it. The scroll went back to the archive.", "b");
    }
  });
  setModal(null);
}

/* the forbidden scroll. everything on it costs something you do not get back. */
export function learnForbidden(game, name) {
  const { learnForbidden, commit, spend, setModal } = game;
  commit((c2, L2) => {
    if (!spend(c2, "own")) { P(L2, "You had no Training actions left this year.", "n"); return; }
    const f = FORBIDDEN.find((x) => x.n === name); if (!f) return;
    if (c2.jutsu.includes(name)) return;
    if (f.req && !f.req(c2)) { P(L2, "You are not strong enough for this one yet.", "b"); return; }
    const odds = f.rare
      ? cl(9 + (power(c2) - 88) * 0.6 + c2.stats.int * 0.15 - (c2.forbidden || []).length * 2, 2, 35)
      : cl(24 + (power(c2) - 72) * 1.5 + c2.stats.int * 0.3 - (c2.forbidden || []).length * 6, 5, 82);
    if (roll(odds)) {
      learn(c2, L2, name, "You have learned a technique that is forbidden. " + name + ".");
      c2.forbidden = (c2.forbidden || []).concat([name]);
      c2.infamy = cl(c2.infamy + (f.cost === "dark" ? 14 : 6));
      if (f.cost === "life") { const n = rr(2, 4); loseYears(c2, n, name); P(L2, "You learned it without a teacher, and it has taken " + yearsWord(n) + " off your life. Old age begins that much earlier for you.", "b"); }
      if (f.cost === "self") { c2.stats.cha = cl(c2.stats.cha - rr(3, 8)); P(L2, "It has damaged your body, and you have not been well since.", "b"); }
      if (f.cost === "health") { c2.health = cl(c2.health - rr(8, 18)); }
      if (f.cost === "eye" && c2.eye) { c2.eye.blind = cl((c2.eye.blind || 0) + 20); }
      if ((c2.forbidden || []).length >= 4) {
        addTitle(c2, "Student of the Forbidden");
        newsItem(c2, c2.name + " has read forbidden scrolls. The archive has a new seal, and two of the guards have lost their posts.", "THE VILLAGES", true);
      }
    } else if (f.rare) {
      c2.health = cl(c2.health - rr(25, 45));
      P(L2, "The scroll was stronger than you. It burned both of your hands before you could close it.", "b");
    } else {
      c2.health = cl(c2.health - rr(12, 28));
      P(L2, "You tried it, and it almost killed you. The scroll is back in its box.", "b");
    }
  });
  setModal(null);
}

export function beastAct(game, id) {
  const { beastAct, commit, spend, setModal } = game;
  commit((c2, L2) => {
    if (!spend(c2, "own")) { P(L2, "You had no Training actions left this year.", "n"); return; }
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
      "You sat in front of the seal every night for a season and said nothing. " + cap(nm) + " called you a coward, but did not stop watching you.",
      "You went in every night for a year. Around the eighth month " + nm + " started answering.",
      "You sat down where it could reach you, and did not move. After a while it stopped trying to hurt you.",
    ]), "g");
    else if (id === "pull") { c2.health = cl(c2.health - rr(4, 12)); P(L2, "You took the chakra that you needed, and it could not stop you. The seal held. Bond " + b.rel + ".", "b"); }
    else if (id === "argue") P(L2, pick([
      "You argued about the villages for hours. " + cap(nm) + " has seen every village lie to a child about the thing that was sealed inside them.",
      "It asked you what you would call it if somebody locked you up inside a person. You did not have an answer.",
    ]), "g");
    else if (id === "name") { if (bd) { b.named = true; revealBeast(c2, bd.id); P(L2, "It told you. " + bd.name + ". It watched your face while you repeated it.", "e"); } }
    else if (id === "share") P(L2, "You told it something that you have never told anybody. It did not laugh.", "e");
    else if (id === "sync") { c2.health = cl(c2.health - rr(6, 16)); P(L2, "You practiced together in a canyon where you could not hurt anybody, for months, until it worked. Bond " + b.rel + ".", "e"); }
  });
  setModal(null);
}
