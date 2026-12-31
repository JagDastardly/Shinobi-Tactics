/* actions/war */
import { commandOf, here } from "../world/figures.js";
import { NAMED, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { champRoster, isDead, loyalTo } from "../world/named.js";
import { AH } from "../world/calendar.js";
import { vName2 } from "../world/incidents.js";
import { occupationCarry } from "../war/warroom.js";
import { takeCaptives } from "../clans/clanwar.js";
import { GREAT_WARS, addTitle, cap, postWarSeat } from "../world/kagelines.js";
import { committedAllies, focusFoe, foeSummary, joinList, liveFoes, lowerName, shortList, sideNames } from "../war/greatwars.js";
import { buildClanMembers } from "../world/village.js";
import { P, cl, money, pick, roll, rr } from "../core/helpers.js";
import { fieldOrder, fieldStart } from "../war/field.js";
import { patrolEnc, patrolOdds, patrolPick, patrolStart } from "../adventure/patrol.js";
import { FOLK_ROLES, folkEnsure, folkReq, folkText } from "../life/folk.js";
import { push } from "../clans/realm.js";
import { ask } from "../systems/registry.js";
import { wonOver } from "../systems/ruin.js";
import { noDesk } from "../core/leads.js";
export function endWar(game, c, L) {
  const { endWar, setModal } = game;
  occupationCarry(c);
  /* a war can also end with nobody ahead */
  const w = c.war; const won = w.momentum >= 60, even = !won && w.momentum >= 42;
  const clanFoes = (w.foes || []).filter((f) => f.kind === "clan").map((f) => f.key);
  if (won && clanFoes.length) {
    /* one lost war does not end a clan. It takes three, and then a decision: systems/ruin.js */
    clanFoes.forEach((k) => { push(c, k, -14); ask("clanWonWar", c, k); });
    c.spoils = { clan: clanFoes[0], leader: (w.foes[0] || {}).leaderName || w.leaderName, war: w.name, also: clanFoes.slice(1), n: wonOver(c, clanFoes[0]) };
    P(L, w.name + " is over. You have beaten " + joinList(clanFoes.map((x) => "the " + x)) + ", and " + c.spoils.leader + " is your prisoner.", "e");
    newsItem(c, cap(w.side) + " has beaten " + joinList(clanFoes.map((x) => "the " + x + " clan")) + ". " + c.spoils.leader + " was taken alive.", "WAR", true);
    c.standing = cl(c.standing + 20 + clanFoes.length * 4); c.ryo += 60000 + w.contribution * 20000 + (clanFoes.length - 1) * 40000;
    if (w.contribution >= 6) addTitle(c, "Victor of " + w.name);
    c.war = null;
    setTimeout(() => setModal("spoils"), 150);
    return;
  }
  /* Name everybody. The old line read off only the foes still standing at the
     final tick, so a coalition that had lost two members along the way was
     reported as if it had always been three — and your own side was always
     just you, however many countries had been holding fronts beside you. */
  const allFoes = (w.foes || []).map((f) => f.name);
  const stillIn = liveFoes(w).map((f) => f.name);
  const quit = allFoes.filter((n) => !stillIn.includes(n));
  const ourSide = sideNames(c, w);
  /* A canon great war has an ending the histories already record. Your own
     front can still go badly without the paper printing that the alliance
     lost a war it is about to be written down as winning, so when the war is
     a canon one the report is about your front, not about the outcome. */
  const canonWar = !!w.story || (w.no && GREAT_WARS.some((g) => g.no === w.no && g.from <= c.year + 2));
  /* your front can be decided years before the war is */
  const goesOn = canonWar && !w.story && !w.ended && c.year < GREAT_WARS.find((g) => g.no === w.no).to, lead = c.rank >= 6 && !c.rogue;
  newsItem(c, canonWar
    ? cap(lowerName(w.name)) + " has closed on the " + lowerName(w.front).replace(/^the /, "") + " front. " + ourSide
        + (committedAllies(w).length ? (won || even ? " held the ground they were sent to hold." : " gave up the ground they were sent to hold, and the accounting is still going on.")
                                     : (won || even ? " held the ground it was sent to hold." : " gave up the ground it was sent to hold, and the accounting is still going on."))
    : cap(lowerName(w.name)) + " is over. "
      + (won ? ourSide + " held the field against " + shortList(allFoes, 3) + "."
             : even ? ourSide + " and " + shortList(stillIn.length ? stillIn : allFoes, 3) + " have stopped fighting. Neither side has gained anything."
             : cap(shortList(stillIn.length ? stillIn : allFoes, 3)) + " broke " + lowerName(ourSide) + " at " + w.front + ".")
      + (quit.length ? " " + cap(shortList(quit, 2)) + " had already signed separately." : ""), "WAR", true);
  /* a war that changes nothing is not a war. beaten villages carry it for a generation. */
  const beatenVillages = (w.foes || []).filter((f) => f.kind === "village" && !f.peace);
  if (won && beatenVillages.length) {
    c.settlement = { war: w.name, foes: beatenVillages.map((f) => ({ key: f.key, name: f.name, leader: f.leaderName })), taken: false };
    setTimeout(() => setModal("settlement"), 150);
  } else if (!won && !even && !goesOn && beatenVillages.length) {
    /* you lost. they take from you. */
    const worst = beatenVillages[0];
    c.reparations = { to: worst.key, name: worst.name, until: c.year + rr(6, 12), ...(lead ? {} : { part: 1 }) };
    /* whoever leads the village pays for it. Everybody else pays higher taxes */
    const bill = lead ? rr(120000, 400000) : Math.min(rr(12000, 36000), Math.round((c.ryo || 0) * 0.25));
    c.ryo = Math.max(0, c.ryo - bill);
    if (c.world && c.world.stability) c.world.stability[c.village] = cl((c.world.stability[c.village] || 50) - rr(10, 18));
    P(L, worst.name + " has decided on the terms. " + (lead ? "You have to pay " + money(bill) + " now, and a part of what the village earns every year until " + AH(c.reparations.until) + "." : vName2(c.village) + " has to pay every year until " + AH(c.reparations.until) + ", and has raised the taxes for it. Your part was " + money(bill) + "."), "b");
    newsItem(c, cap(w.side) + " has signed the peace with " + worst.name + ". It has to pay, may not keep soldiers at the border, and has to let foreign inspectors into the village.", "THE COURTS", true);
  }
  if (won) postWarSeat(c, L, w.name);
  if (goesOn) {
    c.standing = cl(c.standing + (won ? 18 : even ? 4 : -8)); if (won) c.ryo += 40000 + w.contribution * 15000;
    P(L, (won ? "Your side has won at " + w.front + "." : even ? "The fighting at " + w.front + " is over, and nobody has won it." : "Your side has lost the front at " + w.front + ".") + " You were sent home. " + cap(lowerName(w.name)) + " goes on without you.", won ? "g" : even ? "n" : "b");
    if (w.contribution >= (won ? 8 : 3)) addTitle(c, (won ? "Hero of " : "Veteran of ") + w.name);
  } else if (won) {
    c.standing = cl(c.standing + 25); c.ryo += 80000 + w.contribution * 25000;
    P(L, w.name + " is over, and your side has won. Many people on both sides are dead.", "g");
    if (w.contribution >= 8) { const t = "Hero of " + w.name; addTitle(c, t); c.warTitles.push(t); P(L, "People call you a hero of the war, and your standing has improved.", "e"); }
    else if (w.contribution >= 3) addTitle(c, "Veteran of " + w.name);
  } else if (even) {
    c.standing = cl(c.standing + 6); if (c.world && c.world.stability) c.world.stability[c.village] = cl((c.world.stability[c.village] || 50) - 3);
    P(L, w.name + " is over. " + (canonWar ? "Your side held the front at " + w.front + " until the end." : "Neither side has won anything by it, and both of them have lost people."), "n");
    if (w.contribution >= 3) addTitle(c, "Veteran of " + w.name);
  } else {
    /* a war of the histories is not decided at your front alone */
    c.standing = cl(c.standing - (canonWar ? 8 : 18));
    P(L, w.name + " is over" + (canonWar ? ". By then, your side had lost the front at " + w.front + "." : ", and your side has lost."), "b");
    if (w.contribution >= 5) addTitle(c, "Veteran of " + w.name);
  }
  c.war = null;
}

export function warAct(game, kind) {
  const { warAct, c, commit, spend, setModal, startBattle, endWar } = game;
  const ERA = eraOf(c); const w = c.war;
  const pool = (w && w.pool) || ERA.pool;
  if (kind === "call") {
    commit((c, L) => {
      spend(c);
      const w2 = c.war; if (!w2) return;
      const open = (w2.allies || []).filter((a) => !a.committed && !a.spent);
      if (!open.length) { P(L, "All of your allies have already answered.", "b"); return; }
      w2.called = (w2.called || 0) + 1;
      let any = false;
      open.forEach((a) => {
        a.asked = true;
        const odds = cl(34 + c.stats.int * 0.4 + c.standing * 0.3 + (w2.momentum >= 55 ? 14 : w2.momentum <= 32 ? -16 : 0) - (w2.called - 1) * 8, 5, 94);
        if (roll(odds)) {
          a.committed = true; any = true;
          w2.momentum = cl(w2.momentum + rr(6, 13));
          P(L, a.name + " has agreed to help you, and is sending its soldiers to " + pick(liveFoes(w2)).front + ".", "g");
          newsItem(c, cap(a.name) + " has entered " + w2.name + " on the side of " + w2.side + ".", "WAR", true);
        } else {
          a.spent = true;
          P(L, a.name + " has read your letter and refuses to help. The alliance still exists, but it did not help you this time.", "b");
        }
      });
      if (any) c.standing = cl(c.standing + 5);
      else { c.standing = cl(c.standing - 4); newsItem(c, cap(w2.side) + " asked its allies for help, and nobody came. " + foeSummary(w2) + " know that now.", "THE COURTS", true); }
    });
    setModal(null); return;
  }
  if (kind === "callak") {
    commit((c2, L2) => {
      spend(c2);
      const w2 = c2.war; if (!w2 || !c2.akatsuki) return;
      if (w2.akHelp) { P(L2, "The Akatsuki are fighting for you already.", "n"); return; }
      if (roll(cl(35 + c2.infamy * 0.4 + (c2.akatsuki.jobs || 0) * 4, 10, 90))) {
        w2.akHelp = true;
        w2.momentum = cl(w2.momentum + rr(18, 30));
        liveFoes(w2).forEach((f) => { f.pressure = cl(f.pressure - 4, 2, 30); f.strength -= rr(10, 20); });
        P(L2, "Two members of the Akatsuki came, and destroyed the enemy line at " + w2.front + ". They did not take any orders from you.", "e");
        newsItem(c2, "Two people in black cloaks have fought at " + w2.front + ". No village says that they belong to it, and both sides have stopped attacking there.", "WAR", true);
      } else P(L2, "You asked the Akatsuki for help, and did not get an answer.", "b");
    });
    return;
  }
  if (kind === "assassinate") {
    const f = (w.foes || [])[w.active];
    if (!f) return;
    const K = f.kind === "village" ? c.kages[f.key] : null;
    startBattle(f.leaderId || (K && K.named) || "kage", { type: "war", decap: true, foeKey: f.key, id: f.leaderId || (K && K.named) || null }, 0,
      "You went in through the roof of their command post at " + f.front + " with the mask on. " + f.leaderName + " was still reading the morning dispatches.",
      f.leaderId || (K && K.named) ? null : { name: f.leaderName, title: f.leaderTitle });
    setModal(null); return;
  }
  if (kind === "kagevkage") {
    const f = (w.foes || [])[w.active];
    if (!f) return;
    const K = f.kind === "village" ? c.kages[f.key] : null;
    startBattle(f.leaderId || (K && K.named) || "kage", { type: "war", kagevkage: true, foeKey: f.key, id: f.leaderId || (K && K.named) || null }, 0,
      "You walked out onto the field at " + f.front + " alone and both armies stopped. " + f.leaderName + " came out to meet you, because there was nothing else they could do in front of their own people.",
      f.leaderId || (K && K.named) ? null : { name: f.leaderName, title: f.leaderTitle });
    setModal(null); return;
  }
  if (kind === "switch") { commit((c, L) => { const w2 = c.war; const live = liveFoes(w2); const i = live.findIndex((f) => w2.foes.indexOf(f) === w2.active); const nx = live[(i + 1) % live.length]; focusFoe(w2, w2.foes.indexOf(nx)); P(L, "You lead the soldiers at " + nx.front + " now, against " + nx.name + ".", "n"); }); return; }
  if (kind === "front") {
    startBattle(pick(pool), { type: "war" }, 0,
      "The line at " + w.front + " breaks and you are the closest one to the gap. " + w.enemyArmy + " are already through.");
    setModal(null); return;
  }
  if (kind === "champion") {
    const foeClan = w.foeClan || (eraOf(c).hideVillages ? w.enemyClan : null);
    if (foeClan) {
      /* clan war: the champion is one of theirs by blood, or nobody. no borrowed names. */
      const namedFromClan = Object.keys(NAMED).filter((id) => loyalTo(c, id, foeClan) && here(c, id));
      if (namedFromClan.length && roll(30)) {
        const id = pick(namedFromClan);
        startBattle(id, { type: "war", champion: true, id }, 0,
          w.enemyName + " sent a champion forward at " + w.front + ". It is " + NAMED[id].name + ", one of their own blood, fighting under " + w.leaderName + ".");
        setModal(null); return;
      }
      const roster = (c.clanMembers && c.clanMembers[foeClan]) || (c.clanMembers[foeClan] = buildClanMembers(foeClan));
      const fighters = roster.filter((m) => m.alive && (m.role === "War Captain" || m.role === "Warrior"));
      const champ = fighters.length ? pick(fighters) : { name: freshName(c, foeClan), role: "Warrior", pw: rr(28, 52) };
      startBattle(pick(pool), { type: "war", champion: true, foeClan, champName: champ.name }, 0,
        w.enemyName + " sent " + champ.name + " forward at " + w.front + ", one of their " + champ.role.toLowerCase() + "s.",
        { name: champ.name, title: champ.role + " of the " + foeClan });
      setModal(null); return;
    }
    /* their roster, not an inexhaustible supply of somebody else's rogues */
    let chosen = null;
    commit((c2) => {
      const w2 = c2.war; if (!w2) return;
      const f2 = (w2.foes || [])[w2.active]; if (!f2) return;
      const r = champRoster(c2, f2, pool, (w2.champs || []).concat(f2.champs || []));
      const named = r.named;
      if (named.length && (roll(70) || !r.gen.length)) chosen = { kind: "named", id: pick(named) };
      else if (r.gen.length) chosen = { kind: "gen", g: pick(r.gen) };
    });
    if (!chosen) {
      commit((c2, L) => {
        const w2 = c2.war; if (!w2) return;
        w2.momentum = cl(w2.momentum + 4);
        P(L, "All of the commanders of " + w.enemyName + " have been beaten. The soldiers who are left at " + w.front + " have hardly any training.", "g");
      });
      setModal(null); return;
    }
    if (chosen.kind === "named") {
      startBattle(chosen.id, { type: "war", champion: true, id: chosen.id }, 0,
        w.enemyName + " sent a champion forward at " + w.front + ". It is " + NAMED[chosen.id].name + ", fighting under " + w.leaderName + ".");
    } else {
      const g = chosen.g;
      startBattle(g.tpl, { type: "war", champion: true, champU: g.u }, 0,
        w.enemyName + " sent " + g.name + " forward at " + w.front + ", their " + g.title.toLowerCase() + ", fighting under " + w.leaderName + ".",
        { name: g.name, title: g.title + " of " + w.enemyName });
    }
    setModal(null); return;
  }
  if (kind === "boss") {
    const foeClan2 = w.foeClan || (eraOf(c).hideVillages ? w.enemyClan : null);
    if (foeClan2) {
      /* in a clan war the command is the clan's own — their captains, then their head */
      const roster = (c.clanMembers && c.clanMembers[foeClan2]) || (c.clanMembers[foeClan2] = buildClanMembers(foeClan2));
      const caps = roster.filter((m) => m.alive && m.role === "War Captain");
      const cap = caps.length ? pick(caps) : { name: freshName(c, foeClan2), role: "War Captain" };
      startBattle("hunter", { type: "war", boss: true, foeClan: foeClan2, champName: cap.name }, 0,
        "You cut through to where the " + foeClan2 + " keep their command at " + w.front + ". " + cap.name + " puts himself between you and " + w.leaderName + ".",
        { name: cap.name, title: "War Captain of the " + foeClan2 });
      setModal(null); return;
    }
    /* the one that the page shows as the next. Before 23 a press on Kabuto began the fight with Kaguya */
    const id = commandOf(c).find((x) => !isDead(c, x)) || (w.leader && NAMED[w.leader] && !isDead(c, w.leader) ? w.leader : null);
    if (!id || !NAMED[id]) { startBattle("missing", { type: "war", boss: true, champName: w.leaderName }, 12, "You cut through to the enemy command at " + w.front + ". " + w.leaderName + " turns to face you.", { name: w.leaderName, title: "Commander of " + w.enemyName }); setModal(null); return; }
    startBattle(id, { type: "war", boss: true, id }, 0,
      "You cut through to the enemy command at " + w.front + ". " + NAMED[id].name + " turns to face you.");
    setModal(null); return;
  }
  commit((c, L) => {
    spend(c);
    const w2 = c.war;
    if (kind === "captives") takeCaptives(c, L);
    if (kind === "command") {
      if (roll(cl(40 + c.stats.int * 0.7, 10, 92))) { w2.momentum = cl(w2.momentum + rr(6, 12)); w2.contribution += 1; P(L, "You led a division at " + w2.front + ", and saw early enough what " + w2.leaderName + " was planning. Your line has moved forward.", "g"); }
      else { w2.momentum = cl(w2.momentum - rr(4, 10)); P(L, "You gave your orders too late, and " + w2.enemyArmy + " attacked from the side. Many people from your division are dead.", "b"); }
    }
    if (kind === "raid") {
      if (roll(cl(38 + c.stats.spd * 0.7, 10, 92))) {
        w2.momentum = cl(w2.momentum + rr(7, 14)); w2.contribution += 1; c.ryo += rr(20000, 60000);
        P(L, "You burned down the supply camp of " + w2.enemyName + " behind " + w2.front + ", and got away. " + w2.leaderName + " knows what you look like now.", "g");
      } else { const d = rr(10, 25); c.health = cl(c.health - d); P(L, "The camp was a trap, and " + w2.enemyArmy + " had surrounded it. You got away wounded. −" + d + " health.", "b"); }
    }
    if (kind === "medic") {
      w2.momentum = cl(w2.momentum + rr(4, 9)); w2.contribution += 1; c.health = cl(c.health - rr(0, 3));
      c.stats.con = cl(c.stats.con + rr(1, 3));
      P(L, "You worked in the field hospital behind " + w2.front + " for three days. Nineteen of your patients lived, and four died.", "g");
    }
    if (kind === "scout") {
      if (roll(cl(36 + c.stats.int * 0.4 + c.stats.spd * 0.4, 10, 92))) {
        w2.momentum = cl(w2.momentum + rr(4, 9)); w2.contribution += 1; w2.intel = true;
        P(L, "You got behind the lines of " + w2.enemyName + ", and found out where all of its soldiers are. It will help you in the next battle.", "g");
      } else { c.health = cl(c.health - rr(6, 16)); P(L, "You were seen at the border on the way back. You have found out nothing, and you are wounded.", "b"); }
    }
    if (w2.momentum <= 0) endWar(c, L);
  });
  setModal(null);
}

/* ---------- field command ---------- */
export function fieldUi(game, kind, arg) {
  const { fieldUi, c, setModal, commit, spend, endWar, startBattle } = game;
  if (kind === "start") {
    if (c.field && !c.field.done) { setModal("field"); return; }
    commit((c2, L) => { spend(c2); c2.field = null; fieldStart(c2, L); });
    setModal("field"); return;
  }
  if (kind === "order") { commit((c2, L) => { fieldOrder(c2, L, arg); if (c2.war && c2.war.momentum <= 0) endWar(c2, L); }); return; }
  if (kind === "duel") {
    const F = c.field; if (!F || F.done || F.dueled) return;
    const cm = F.cmdr; const named = cm.id && NAMED[cm.id] && !isDead(c, cm.id);
    startBattle(named ? cm.id : "jonin", { type: "field", id: named ? cm.id : null, ...(cm.foe ? { foe: cm.foe } : {}) }, F.mor >= F.fmor ? 1 : 0,
      "You went through your own line and out the other side looking for " + cm.name + ". They saw you coming and stepped out to meet you.",
      named ? null : { name: cm.name, title: cm.title, ...(cm.foe ? ask("foeFight", c, cm.foe) || {} : {}) });
    setModal(null); return;
  }
  if (kind === "close") { commit((c2) => { if (c2.field && c2.field.done) c2.field = null; }); setModal(null); }
}

/* ---------- border patrol ---------- */
export function patrolUi(game, kind, arg) {
  const { patrolUi, c, setModal, commit, spend, startBattle } = game;
  if (kind === "start") {
    if (c.patrol && !c.patrol.done) { setModal("patrol"); return; } if (noDesk(c)) return;
    commit((c2, L) => { spend(c2); patrolStart(c2, L); });
    setModal("patrol"); return;
  }
  if (kind === "pick") {
    const cur = patrolEnc(c); if (!cur || !cur.e) return;
    const o = cur.e.o[arg]; if (!o) return;
    if (o.fight) {
      const fo = o.fight(c, cur.it.x);
      const named = fo.id && NAMED[fo.id];
      startBattle(fo.key, { type: "patrol", oi: arg, step: c.patrol.step, id: named ? fo.id : null }, 0, cur.e.t(c, cur.it.x), named ? null : { name: fo.name, title: fo.title });
      setModal(null); return;
    }
    commit((c2, L) => { patrolPick(c2, L, arg); });
    return;
  }
  if (kind === "close") { commit((c2) => { if (c2.patrol && c2.patrol.done) c2.patrol = null; }); setModal(null); }
}

/* ---------- the village ---------- */
export function folkUi(game, kind, id, arg) {
  const { folkUi, commit, setModal, c, startBattle, spend } = game;
  if (kind === "open") { commit((c2, L) => { folkEnsure(c2, L); }); setModal(id ? "folk:" + id : "folk"); return; }
  if (kind === "visit") { commit((c2, L) => { ask("folkVisit", c2, L, id); }); return; }
  if (kind === "meet") { commit((c2) => { ask("folkMeet", c2, id); }); return; }
  if (kind === "help") {
    const f = c.folk && c.folk.list.find((x) => x.id === id); const r = folkReq(f);
    if (!f || !r || c.rogue) return;
    if (r.fight) {
      startBattle(r.fight, { type: "folk", fid: id, req: r.id }, 0, f.name + " asked you for help. " + folkText(c, f, r.d),
        { name: r.spar ? f.name : r.fname, title: r.spar ? FOLK_ROLES[f.role].s : r.ftitle });
      setModal(null); return;
    }
    commit((c2, L) => {
      const f2 = c2.folk && c2.folk.list.find((x) => x.id === id); const r2 = folkReq(f2); if (!r2) return;
      spend(c2, "people");
      ask("folkAskShown", c2, L, id, r2.stat ? !!roll(patrolOdds(c2, r2.stat, r2.dc)) : true);
    });
  }
}
