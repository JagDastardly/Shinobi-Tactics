/* actions/war */
import { NAMED, NAMED_ERA, eraIndex, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { champRoster, isDead, loyalTo, namedClan } from "../world/named.js";
import { AH } from "../world/calendar.js";
import { occupationCarry } from "../war/warroom.js";
import { takeCaptives } from "../clans/clanwar.js";
import { GREAT_WARS, addTitle, cap, postWarSeat } from "../world/kagelines.js";
import { committedAllies, focusFoe, foeSummary, joinList, liveFoes, lowerName, shortList, sideNames } from "../war/greatwars.js";
import { buildClanMembers } from "../world/village.js";
import { P, cl, money, pick, roll, rr } from "../core/helpers.js";
import { fieldOrder, fieldStart } from "../war/field.js";
import { patrolEnc, patrolOdds, patrolPick, patrolStart } from "../adventure/patrol.js";
import { FOLK_ROLES, folkDone, folkEnsure, folkReq, folkVisit, folkText, meetAnswer } from "../life/folk.js";
import { push } from "../clans/realm.js";
import { ask } from "../systems/registry.js";
import { wonOver } from "../systems/ruin.js";

export function endWar(game, c, L) {
  const { endWar, setModal } = game;
  occupationCarry(c);
  const w = c.war; const won = w.momentum >= 60;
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
  const canonWar = w.no && GREAT_WARS.some((g) => g.no === w.no && g.from <= c.year + 2);
  newsItem(c, canonWar
    ? cap(lowerName(w.name)) + " has closed on the " + lowerName(w.front).replace(/^the /, "") + " front. " + ourSide
        + (committedAllies(w).length ? (won ? " held the ground they were sent to hold." : " gave up the ground they were sent to hold, and the accounting is still going on.")
                                     : (won ? " held the ground it was sent to hold." : " gave up the ground it was sent to hold, and the accounting is still going on."))
    : cap(lowerName(w.name)) + " is over. "
      + (won ? ourSide + " held the field against " + shortList(allFoes, 3) + "."
             : cap(shortList(stillIn.length ? stillIn : allFoes, 3)) + " broke " + lowerName(ourSide) + " at " + w.front + ".")
      + (quit.length ? " " + cap(shortList(quit, 2)) + " had already signed separately." : ""), "WAR", true);
  /* a war that changes nothing is not a war. beaten villages carry it for a generation. */
  const beatenVillages = (w.foes || []).filter((f) => f.kind === "village" && !f.peace);
  if (won && beatenVillages.length) {
    c.settlement = { war: w.name, foes: beatenVillages.map((f) => ({ key: f.key, name: f.name, leader: f.leaderName })), taken: false };
    setTimeout(() => setModal("settlement"), 150);
  } else if (!won && beatenVillages.length) {
    /* you lost. they take from you. */
    const worst = beatenVillages[0];
    c.reparations = { to: worst.key, name: worst.name, until: c.year + rr(6, 12) };
    const bill = rr(120000, 400000);
    c.ryo = Math.max(0, c.ryo - bill);
    if (c.world && c.world.stability) c.world.stability[c.village] = cl((c.world.stability[c.village] || 50) - rr(10, 18));
    P(L, "The terms were written by " + worst.name + ". You are paying " + money(bill) + " now and a share of the mission take every year until " + AH(c.reparations.until) + ".", "b");
    newsItem(c, cap(w.side) + " has signed terms with " + worst.name + ", reparations, a demilitarised border, and their inspectors inside your gates.", "THE COURTS", true);
  }
  if (won) postWarSeat(c, L, w.name);
  if (won) {
    c.standing = cl(c.standing + 25); c.ryo += 80000 + w.contribution * 25000;
    P(L, w.name + " is over. Your side held. The villages count their dead and call it a victory.", "g");
    if (w.contribution >= 8) { const t = "Hero of " + w.name; addTitle(c, t); c.warTitles.push(t); P(L, "They are calling you a hero of the war. You asked them to stop.", "e"); }
    else if (w.contribution >= 3) addTitle(c, "Veteran of " + w.name);
  } else {
    c.standing = cl(c.standing - 18);
    P(L, w.name + " is over. Your side lost ground, lost people, and signed anyway.", "b");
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
      if (!open.length) { P(L, "There is nobody left sworn to you who has not already answered.", "b"); return; }
      w2.called = (w2.called || 0) + 1;
      let any = false;
      open.forEach((a) => {
        a.asked = true;
        const odds = cl(34 + c.stats.int * 0.4 + c.standing * 0.3 + (w2.momentum >= 55 ? 14 : w2.momentum <= 32 ? -16 : 0) - (w2.called - 1) * 8, 5, 94);
        if (roll(odds)) {
          a.committed = true; any = true;
          w2.momentum = cl(w2.momentum + rr(6, 13));
          P(L, a.name + " has answered. They are marching for " + pick(liveFoes(w2)).front + " and they are not asking for terms.", "g");
          newsItem(c, cap(a.name) + " has entered " + w2.name + " on the side of " + w2.side + ".", "WAR", true);
        } else {
          a.spent = true;
          P(L, a.name + " read your letter out to their council and sent it back. The alliance holds on paper and nowhere else.", "b");
        }
      });
      if (any) c.standing = cl(c.standing + 5);
      else { c.standing = cl(c.standing - 4); newsItem(c, cap(w2.side) + " called on its allies and was answered by nobody. " + foeSummary(w2) + " have taken note.", "THE COURTS", true); }
    });
    setModal(null); return;
  }
  if (kind === "callak") {
    commit((c2, L2) => {
      spend(c2);
      const w2 = c2.war; if (!w2 || !c2.akatsuki) return;
      if (w2.akHelp) { P(L2, "They are already in it.", "n"); return; }
      if (roll(cl(35 + c2.infamy * 0.4 + (c2.akatsuki.jobs || 0) * 4, 10, 90))) {
        w2.akHelp = true;
        w2.momentum = cl(w2.momentum + rr(18, 30));
        liveFoes(w2).forEach((f) => { f.pressure = cl(f.pressure - 4, 2, 30); f.strength -= rr(10, 20); });
        P(L2, "Two of them came. They did not take orders and the enemy line is gone.", "e");
        newsItem(c2, "Figures in black cloaks have been seen on the " + w2.front + " front. No village has claimed them and both sides have stopped advancing.", "WAR", true);
      } else P(L2, "You sent word and got nothing back. The organisation does not exist to win your wars.", "b");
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
  if (kind === "switch") { commit((c, L) => { const w2 = c.war; const live = liveFoes(w2); const i = live.findIndex((f) => w2.foes.indexOf(f) === w2.active); const nx = live[(i + 1) % live.length]; focusFoe(w2, w2.foes.indexOf(nx)); P(L, "You have moved your command to the " + nx.front + " front against " + nx.name + ".", "n"); }); return; }
  if (kind === "front") {
    startBattle(pick(pool), { type: "war" }, 0,
      "The line at " + w.front + " breaks and you are the closest one to the gap. " + w.enemyArmy + " are already through.");
    setModal(null); return;
  }
  if (kind === "champion") {
    const foeClan = w.foeClan || (eraOf(c).hideVillages ? w.enemyClan : null);
    if (foeClan) {
      /* clan war: the champion is one of theirs by blood, or nobody. no borrowed names. */
      const namedFromClan = Object.keys(NAMED).filter((id) => loyalTo(c, id, foeClan) && (NAMED_ERA[id] === undefined || NAMED_ERA[id] <= eraIndex(c)));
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
        P(L, w.enemyName + " has nobody left to put in front of you. Every name they had is buried and the line at " + w.front + " is being held by people who were never meant to hold it.", "g");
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
    const id = (ERA.bosses || []).filter((x) => !isDead(c, x) && loyalTo(c, x, null, w.vid))[0]
      || (ERA.bosses || []).find((x) => !isDead(c, x) && !namedClan(x))
      || w.leader;
    if (!id || !NAMED[id]) return;
    startBattle(id, { type: "war", boss: true, id }, 0,
      "You cut through to the enemy command at " + w.front + ". " + NAMED[id].name + " turns to face you.");
    setModal(null); return;
  }
  commit((c, L) => {
    spend(c);
    const w2 = c.war;
    if (kind === "captives") takeCaptives(c, L);
    if (kind === "command") {
      if (roll(cl(40 + c.stats.int * 0.7, 10, 92))) { w2.momentum = cl(w2.momentum + rr(6, 12)); w2.contribution += 1; P(L, "You took a division at " + w2.front + " and read " + w2.leaderName + "'s formation before it closed. The line advances.", "g"); }
      else { w2.momentum = cl(w2.momentum - rr(4, 10)); P(L, "Your orders were a beat too slow and " + w2.enemyArmy + " turned the flank. The division paid for it.", "b"); }
    }
    if (kind === "raid") {
      if (roll(cl(38 + c.stats.spd * 0.7, 10, 92))) {
        w2.momentum = cl(w2.momentum + rr(7, 14)); w2.contribution += 1; c.ryo += rr(20000, 60000);
        P(L, "You burned " + w2.enemyName + "'s supply camp behind " + w2.front + " and were gone before the alarm. " + w2.leaderName + " will hear your description by morning.", "g");
      } else { const d = rr(10, 25); c.health = cl(c.health - d); P(L, "The camp was bait. " + w2.enemyArmy + " had it ringed. You got out with less than you went in with. -" + d + " health.", "b"); }
    }
    if (kind === "medic") {
      w2.momentum = cl(w2.momentum + rr(4, 9)); w2.contribution += 1; c.health = cl(c.health - rr(0, 3));
      c.stats.con = cl(c.stats.con + rr(1, 3));
      P(L, "Three days in the field hospital behind " + w2.front + ". You lost four and kept nineteen.", "g");
    }
    if (kind === "scout") {
      if (roll(cl(36 + c.stats.int * 0.4 + c.stats.spd * 0.4, 10, 92))) {
        w2.momentum = cl(w2.momentum + rr(4, 9)); w2.contribution += 1; w2.intel = true;
        P(L, "You got inside " + w2.enemyName + "'s lines and came back with their order of battle. The next engagement will be on your terms.", "g");
      } else { c.health = cl(c.health - rr(6, 16)); P(L, "You were seen on your way back across the border. You learned nothing over there, and you were wounded.", "b"); }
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
    startBattle(named ? cm.id : "jonin", { type: "field", id: named ? cm.id : null }, F.mor >= F.fmor ? 1 : 0,
      "You went through your own line and out the other side looking for " + cm.name + ". They saw you coming and stepped out to meet you.",
      named ? null : { name: cm.name, title: cm.title });
    setModal(null); return;
  }
  if (kind === "close") { commit((c2) => { if (c2.field && c2.field.done) c2.field = null; }); setModal(null); }
}

/* ---------- border patrol ---------- */
export function patrolUi(game, kind, arg) {
  const { patrolUi, c, setModal, commit, spend, startBattle } = game;
  if (kind === "start") {
    if (c.patrol && !c.patrol.done) { setModal("patrol"); return; }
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
  if (kind === "open") { commit((c2, L) => { folkEnsure(c2, L); }); setModal("folk"); return; }
  if (kind === "visit") { commit((c2, L) => { folkVisit(c2, L, id); }); return; }
  if (kind === "meet") { commit((c2, L) => { meetAnswer(c2, L, id, arg); }); return; }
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
      folkDone(c2, L, id, r2.stat ? roll(patrolOdds(c2, r2.stat, r2.dc)) : true);
    });
  }
}
