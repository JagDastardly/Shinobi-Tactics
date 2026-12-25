/* Blood feuds */
import "../world/incidents.js"; /* load order: keep this line first */
import { BEASTS, CLANS, VILLAGES } from "../data/villages.js";
import { NAMED, breakClan, clanGone, freshName, killClanFolk, killFolk, killNamed, newsItem, setClanHead } from "../data/shinobi.js";
import { ORGS, isDead } from "../world/named.js";
import { summitTick } from "../law/summit.js";
import { benchTick } from "../law/tribunal.js";
import { vaultAdmit, vaultTick, warrantAlive } from "../law/vault.js";
import { ironInit, ironPeace, ironTick, staffOf, treatyHolds } from "../law/scales.js";
import { calmHolds, legacyTick } from "../world/chronicle.js";
import { safeTick, world2Tick } from "../world/organisations.js";
import { wholeLifeTick } from "../life/wholelife.js";
import { v11Tick } from "../world/consequences.js";
import { v111Tick } from "../world/pulse.js";
import { v112Tick, v113Tick } from "../war/warroom.js";
import { v12Tick } from "../world/legacy.js";
import { GREAT_WARS, applyHistoricDeaths, cap, greatWarAt, handOverSeat, kageOrdinal, kageWordFor, naturalDeaths,
  vLabel, villageExists, warSides } from "../world/kagelines.js";
import { BATTLE_SITES, joinList } from "../war/greatwars.js";
import { beastLabel, existing, incidentTick, syncBeasts, timesTick, vName2, worldEnsure, yoursBeast } from "../world/incidents.js";
import { ORDINALS, headOf, liveClans } from "../world/village.js";
import { P, R, cl, money, pick, randName, roll, rr } from "../core/helpers.js";
import { ask } from "../systems/registry.js";


/* ============================ BLOOD FEUDS ============================ */
/* a price on a name is not a headline, it is a campaign. it runs for years and it lands. */
export function beginFeud(c, hunter, target) {
  if (!c.feuds) c.feuds = [];
  if (!hunter || !target || hunter === target) return;
  if (clanGone(c, target) || clanGone(c, hunter)) return;
  if (c.feuds.some((f) => f.target === target)) return;
  /* where the clan peace holds, nobody in the village gets to do this */
  const at = (n) => (CLANS.find((x) => x.n === n) || {}).v; if (at(hunter) && at(hunter) === at(target) && (((c.realm || {}).law || {})[at(hunter)] || {}).lv === 3) return;
  c.feuds.push({ hunter, target, stage: 0, next: c.year + rr(1, 3), dead: 0, land: pick(VILLAGES).land });
  newsItem(c, headOf(c, hunter) + " has put a price on the head of every " + target + " still breathing. Hunters are already riding.", "BINGO BOOK", true);
}

export function feudTick(c, L) {
  if (!c.feuds || !c.feuds.length) return;
  const mine = (f) => f.target === c.clan;
  const keep = [];
  c.feuds.forEach((f) => {
    if ((c.extinct || []).includes(f.target) || (c.extinct || []).includes(f.hunter)) return;
    if ((c.broken || []).includes(f.hunter) && f.stage > 0) {
      newsItem(c, "The price on the " + f.target + " has gone unpaid. The " + f.hunter + " are in no state to collect it.", "BINGO BOOK");
      return;
    }
    if (c.year < f.next) { keep.push(f); return; }
    f.next = c.year + rr(1, 3);
    f.stage += 1;
    const H = headOf(c, f.hunter);
    const land = f.land || (f.land = pick(VILLAGES).land);

    if (f.stage === 1) {
      const dead = killClanFolk(c, f.target, rr(2, 4));
      f.dead += dead.length;
      newsItem(c, H + "'s hunters took the outlying houses of the " + f.target + " in the " + land + ". " + dead.slice(0, 2).join(" and ") + " are among the dead. " + dead.length + " bodies were counted and the count is not finished.", "OBITUARIES", true);
      if (mine(f) && L) P(L, "Bounty hunters wearing " + f.hunter + " colours hit our outlying houses. " + dead.length + " of our own are dead, including " + dead[0] + ".", "b");
      keep.push(f); return;
    }
    if (f.stage === 2) {
      const dead = killClanFolk(c, f.target, rr(3, 6));
      f.dead += dead.length;
      newsItem(c, "The " + f.target + " compound in the " + land + " was fired in the night and the fields with it. " + H + "'s people cut down " + dead.length + " more coming out of the smoke, " + dead[0] + " among them.", "OBITUARIES", true);
      if (mine(f) && L) {
        c.burnt = { n: 2, by: "The " + f.hunter }; P(L, "They scorched our compound. We lost " + dead.length + " getting the children out. " + dead[0] + " did not get out.", "b");
        c.standing = cl(c.standing - 4);
      }
      keep.push(f); return;
    }

    /* the reckoning */
    const targetHead = headOf(c, f.target);
    const odds = R(100);
    if (odds < 34) {
      if (killFolk(c, targetHead)) {
        const nh = setClanHead(c, f.target);
        newsItem(c, H + " collected on the price himself. " + targetHead + ", head of the " + f.target + ", was killed on the road out of the " + land + " and " + nh + " leads what is left of them.", "OBITUARIES", true);
        if (mine(f) && L) P(L, targetHead + " is dead. " + nh + " has the clan now, and there is not much clan left to have.", "b");
      }
    } else if (odds < 58) {
      const dead = killClanFolk(c, f.target, rr(4, 8));
      f.dead += dead.length;
      newsItem(c, "The price on the " + f.target + " has been paid out " + rr(6, 14) + " times over. " + H + "'s hunters killed every fighter they could find wearing the name: " + f.dead + " of them across " + rr(3, 6) + " years, and are still being paid.", "OBITUARIES", true);
      if (mine(f) && L) P(L, "There is almost nobody left to send. " + f.dead + " of ours have gone into the ground since the price was set.", "b");
    } else if (odds < 76) {
      killFolk(c, targetHead);
      if (mine(f)) { /* your own clan does not end like this: it is a war that you lost. systems/ruin.js */
        const dead = killClanFolk(c, f.target, 4); newsItem(c, H + " and the " + f.hunter + " burned the holdings of the " + f.target + " outside the walls, and killed " + targetHead + ".", "OBITUARIES", true); c.standing = cl(c.standing - 6);
        if (L) { P(L, "The " + f.hunter + " burned everything the " + c.clan + " own outside the walls. " + targetHead + (dead.length ? " and " + dead.length + " others are" : " is") + " dead. It counts as a war that the clan has lost.", "b"); ask("clanLostWar", c, L, f.hunter); }
      } else breakClan(c, f.target, H + " burned the last " + f.target + " holdings to the ground and killed " + targetHead + " in the ruin of them. The " + f.target + " clan is broken and the survivors have scattered.");
    } else if (odds < 90) {
      const avenger = targetHead;
      if (killFolk(c, H)) {
        const nh = setClanHead(c, f.hunter);
        newsItem(c, "The hunt on the " + f.target + " has ended badly for the people who called it. " + avenger + " walked into " + H + "'s own hall and killed him there. " + nh + " has taken the " + f.hunter + " and cancelled the price.", "OBITUARIES", true);
        if (mine(f) && L) P(L, avenger + " ended it the direct way. The price on our name is cancelled and the " + f.hunter + " are choosing a new head.", "g");
      }
    } else {
      newsItem(c, "The price on the " + f.target + " has been withdrawn. " + targetHead + " and " + H + " met at a shrine in the " + land + " with " + rr(2, 5) + " swords between them and came out with an understanding nobody has written down.", "THE COURTS");
      if (mine(f) && L) P(L, "The price on our name has been withdrawn. We paid for that.", "n");
    }
  });
  c.feuds = keep;
}

export function clanWarTick(c, L) {
  if (!c.broken) c.broken = [];
  if (!c.extinct) c.extinct = [];
  const live = liveClans(c).filter((x) => x !== "Civilian-born");
  if (live.length < 2) return;
  const a = pick(live), b = pick(live.filter((x) => x !== a));
  const land = pick(VILLAGES).land;
  switch (R(6)) {
    case 0: newsItem(c, "The " + a + " and the " + b + " met in the " + land + ". Both sides are claiming it and neither is giving numbers.", "WAR"); break;
    case 1: newsItem(c, "The Daimyo of the " + land + " has hired " + headOf(c, a) + " and the " + a + " clan against his own vassals. They took the contract by nightfall.", "THE COURTS"); break;
    case 2: {
      if (a === c.clan) { beginFeud(c, a, b); break; } const fallenHead = headOf(c, a);
      if (!killFolk(c, fallenHead)) break;
      breakClan(c, a, fallenHead + " is dead and the " + a + " clan is broken. What is left of them has scattered into the " + land + " and is being hunted.");
      break;
    }
    case 3: newsItem(c, headOf(c, a) + " and " + headOf(c, b) + " have agreed a truce over the winter. Nobody expects it to survive the thaw.", "THE COURTS"); break;
    case 4: newsItem(c, "A child of the " + a + " clan has been sent to the field at " + rr(5, 8) + ". Both sides are doing it now.", "THE VILLAGES"); break;
    default: beginFeud(c, a, b); break;
  }
}

export function worldTick(c, L) {
  worldEnsure(c);
  const w = c.world;
  const others = existing(c);
  applyHistoricDeaths(c, L);
  naturalDeaths(c, L);
  summitTick(c, L);
  benchTick(c, L);
  if (!c.iron) c.iron = ironInit(c);
  ironTick(c, L);
  vaultTick(c, L);
  legacyTick(c, L);
  world2Tick(c, L);
  wholeLifeTick(c, L);
  safeTick(v11Tick, c, L);
  safeTick(v111Tick, c, L);
  safeTick(v112Tick, c, L);
  safeTick(v113Tick, c, L);
  safeTick(v12Tick, c, L);
  /* hunter-nin sent after names in the book */
  (c.bookHunts || []).forEach((h) => {
    if (h.done) return;
    h.years += 1;
    const e = (c.booked || []).find((x) => x.name === h.name);
    if (!e || e.dead || e.captured || e.pardoned || e.withdrawn) { h.done = true; return; }
    const marshal = staffOf(c, "marshal") ? 12 : 0;
    const found = roll(cl(30 + h.years * 10 + marshal - (e.pw || 60) / 4, 5, 85));
    if (found && warrantAlive(e)) {
      /* the warrant said alive, so they came back with somebody breathing */
      h.done = true; e.captured = true;
      vaultAdmit(c, L, { name: e.name, named: e.named, from: e.from, rank: e.rank, pw: e.pw, age: e.age, crime: e.warrant === "protect" ? "protective detention" : e.why, kage: e.kage, ring: e.warrant === "protect" ? 0 : undefined });
      if (e.kage && e.from) handOverSeat(c, e.from, { why: "taken alive on a warrant of the Iron Scales" });
      if (e.warrant === "seize") c.ryo += Math.round((e.bounty || 0) / 2);
      P(L, "The hunter-nin brought " + e.name + " back alive, as the warrant required" + (e.warrant === "seize" ? ", along with everything they owned" : "") + ". They went down the stair into the Iron Vault.", "g");
    } else if (found) {
      h.done = true; e.dead = true;
      if (e.named && NAMED[e.named] && !isDead(c, e.named)) killNamed(c, e.named, L, "was hunted down by hunter-nin on an order from the Bingo Book");
      else if (e.kage && e.from) handOverSeat(c, e.from, { why: "killed by hunter-nin" });
      P(L, "The hunter-nin found " + e.name + ". What came back was a confirmation and a sealed jar, not a body.", "g");
      newsItem(c, e.name + (e.from ? " of " + vName2(e.from) : "") + ", listed " + e.tier + "-rank in the Bingo Book, has been killed by hunter-nin.", "OBITUARIES", true);
    } else if (roll(6)) {
      h.done = true;
      P(L, "The squad that went after " + e.name + " has not reported in a year. The department has stopped calling them overdue.", "b");
    }
  });
  /* an international fugitive is hunted by all five, whether anybody sent a squad or not */
  (c.booked || []).forEach((e) => {
    if (e.warrant !== "fugitive" || e.dead || e.captured || e.pardoned || e.withdrawn || !roll(cl(20 - Math.round((e.pw || 60) / 10), 4, 16))) return;
    const hunter = pick(existing(c).map((x) => x.id)) || null;
    if (roll(50)) {
      e.captured = true;
      vaultAdmit(c, L, { name: e.name, named: e.named, from: e.from, rank: e.rank, pw: e.pw, age: e.age, crime: e.why, kage: e.kage });
      newsItem(c, (hunter ? vName2(hunter) + "'s" : "A") + " hunter-nin took " + e.name + ", international fugitive, alive, and handed them to the Iron Vault.", "BINGO BOOK", true);
    } else {
      e.dead = true;
      if (e.named && NAMED[e.named] && !isDead(c, e.named)) killNamed(c, e.named, L, "was killed as an international fugitive under a warrant of the Iron Scales");
      newsItem(c, e.name + ", listed as an international fugitive by the Iron Scales, has been killed by " + (hunter ? vName2(hunter) + "'s" : "somebody's") + " hunter-nin.", "OBITUARIES", true);
    }
  });
  feudTick(c, L);
  incidentTick(c, L);
  timesTick(c);
  if (!others.length) { clanWarTick(c, L); return; }
  /* the clans keep their grudges after the villages go up, they just get quieter about it */
  if (c.year < 940 && roll(10)) {
    const live = liveClans(c).filter((x) => x !== "Civilian-born");
    if (live.length >= 2) { const a = pick(live); beginFeud(c, a, pick(live.filter((x) => x !== a))); }
  }

  /* --- running wars between other nations ---
     These used to be a coin flip reported every single year, so the paper was
     mostly "somebody broke the line somewhere" with no thread and no result.
     Each war now holds a line between the two of them that their own strength
     pushes on, and the side that ends up holding it wins something. */
  w.wars.forEach((war) => {
    war.years -= 1;
    if (war.line == null) war.line = 50;
    const push = (k) => (w.stability[k] || 50) / 10 + rr(-4, 5);
    const swing = Math.round(push(war.a) - push(war.b));
    war.line = cl(war.line + swing);
    /* report it when the line actually moves somewhere, not every year */
    if (Math.abs(swing) >= 4 && roll(64)) {
      const winner = swing > 0 ? war.a : war.b;
      const loser = winner === war.a ? war.b : war.a;
      w.stability[loser] = cl(w.stability[loser] - rr(2, 6));
      const decisive = war.line >= 74 || war.line <= 26;
      newsItem(c, decisive
        ? cap(vLabel(c, winner, "land")) + " has taken " + pick(BATTLE_SITES) + " and is inside " + vLabel(c, loser, "land") + "'s border. " + cap(vLabel(c, loser, "land")) + " is asking for terms it will not like."
        : cap(vLabel(c, winner, "land")) + " broke the line at " + pick(BATTLE_SITES) + ". " + cap(vLabel(c, loser, "land")) + " has pulled back and is not saying how many it cost.", "WAR", war.great);
    }
    /* a war can end because one of them is finished, not only because time ran out */
    const collapsed = war.line >= 88 || war.line <= 12;
    if (war.years <= 0 || collapsed) {
      war.years = 0;
      const winner = war.line > 55 ? war.a : war.line < 45 ? war.b : null;
      if (winner) {
        const loser = winner === war.a ? war.b : war.a;
        w.stability[winner] = cl(w.stability[winner] + rr(4, 10));
        w.stability[loser] = cl(w.stability[loser] - rr(6, 14));
        newsItem(c, cap(vLabel(c, loser, "land")) + " has signed " + vLabel(c, winner, "land") + "'s terms at " + pick(BATTLE_SITES) + ". "
          + (war.great && war.no ? "The " + (ORDINALS[war.no - 1] || "latest") + " Great Ninja War is over." : "Reparations and a redrawn border."), "WAR", war.great);
      } else {
        w.stability[war.a] = cl(w.stability[war.a] + 5); w.stability[war.b] = cl(w.stability[war.b] + 5);
        newsItem(c, cap(vLabel(c, war.a, "land")) + " and " + vLabel(c, war.b, "land") + " have signed at " + pick(BATTLE_SITES) + " with the border where it started and nothing to show for any of it. "
          + (war.great && war.no ? "The " + (ORDINALS[war.no - 1] || "latest") + " Great Ninja War is over." : "The border is quiet again."), "WAR", war.great);
      }
    }
  });
  w.wars = w.wars.filter((x) => x.years > 0);

  /* --- new wars --- */
  if (w.wars.length < 2 && others.length >= 2 && roll(Math.max(3, 14 - ironPeace(c)))) {
    const a = pick(others), b = pick(others.filter((x) => x.id !== a.id));
    if (!a || !b) return;
    /* a treaty drawn at Tetsu can stand in the way */
    const held = calmHolds(c, a.id, b.id) || treatyHolds(c, L, a.id, b.id);
    /* the great wars are declared by the calendar, not by a die roll — a border war
       between two villages is a border war */
    const great = false;
    if (great && !greatWarAt(c.year)) return;
    const war = { a: a.id, b: b.id, years: rr(2, 5), great, no: great ? (greatWarAt(c.year) || { no: 0 }).no : 0 };
    if (!held) w.wars.push(war);
    if (great) {
    const gw = greatWarAt(c.year) || { no: 1 };
    const sides = warSides(gw.no);
    const nameOf = (k) => k === "akatsuki" ? "the Akatsuki" : ((VILLAGES.find((v) => v.id === k) || {}).name || k);
    const gdef = GREAT_WARS.find((g) => g.no === gw.no) || {};
    newsItem(c, "The " + (ORDINALS[gw.no - 1] || "latest") + " Great Ninja War has been declared"
      + (gdef.all ? ": " + joinList(gdef.all.map(nameOf)) + ", every one of them against every other, over " + gdef.over + ". There are no alliances in this one that anybody expects to hold."
        : sides ? ": " + joinList(sides[0].map(nameOf)) + " against " + joinList(sides[1].map(nameOf)) + ", over " + gdef.over + "."
        : ". The smaller countries are already being walked through."), "WAR", true);
    const nt = (GREAT_WARS.find((g) => g.no === gw.no) || {}).note;
    if (nt) newsItem(c, nt, "WAR");
  }
    else if (!held) newsItem(c, cap(vLabel(c, a.id, "land")) + " has declared on " + vLabel(c, b.id, "land") + " over the " + pick(["border seals", "trade road", "mining rights", "assassination of an envoy", "seizure of a caravan"]) + ".", "WAR");
  }

  /* --- the tailed beasts, only once they have been divided up --- */
  syncBeasts(c);
  if (c.year >= 900 && roll(9)) {
    const alive = Object.entries(w.hosts).filter(([id, h]) => h.alive && !h.you && !yoursBeast(c, id));
    if (alive.length) {
      const [bid, h] = pick(alive);
      if (!villageExists(c, h.village)) return;
      const b = BEASTS.find((x) => x.id === +bid);
      h.alive = false; h.loose = true; const deadHost = h.name; h.name = null; w.loose.push(+bid);
      newsItem(c, deadHost + ", jinchuriki of the " + b.tails + "-Tails, is dead. " + beastLabel(c, b) + " tore out of the seal at " + vName2(h.village) + " and has not been seen since.", "THE BEASTS", true);
      w.stability[h.village] = cl(w.stability[h.village] - rr(8, 18));
    }
  }
  if (c.year >= 900 && w.loose.length && roll(22)) {
    w.loose = w.loose.filter((x) => !yoursBeast(c, x));
    const bid = pick(w.loose);
    if (bid === undefined) return;
    const b = BEASTS.find((x) => x.id === bid);
    if (roll(55)) {
      const v = pick(others);
      w.loose = w.loose.filter((x) => x !== bid);
      w.hosts[bid] = { name: randName(roll(50) ? "m" : "f"), village: v.id, alive: true, loose: false, everTaken: true };
      newsItem(c, "The " + b.tails + "-Tails has been sealed again. " + v.name + " will not confirm the host's name, which tells you it is a child.", "THE BEASTS", true);
    } else {
      const v = pick(others);
      w.stability[v.id] = cl(w.stability[v.id] - rr(5, 14));
      newsItem(c, beastLabel(c, b) + " came through a border town in the " + v.land + ". There is no border town.", "THE BEASTS", true);
    }
  }

  /* --- the villages --- */
  if (roll(45)) {
    const v = pick(others);
    const st = w.stability[v.id];
    const roll2 = R(9);
    if (roll2 === 0) newsItem(c, v.name + " has finished its Chunin Exams. " + rr(4, 19) + " promoted, " + rr(0, 3) + " did not come out of the second stage.", "THE VILLAGES");
    else if (roll2 === 1) { const o = pick(others.filter((x) => x.id !== v.id)); if (o) newsItem(c, v.name + " and " + o.name + " have signed a trade pact. Both are calling it defensive.", "THE COURTS"); }
    else if (roll2 === 2) { w.stability[v.id] = cl(st - rr(4, 12)); newsItem(c, "Famine in the " + v.land + ". " + v.name + " has opened its granaries and is asking the daimyo for more.", "THE VILLAGES"); }
    else if (roll2 === 3) newsItem(c, "The daimyo of the " + v.land + " has raised the levy on " + v.name + " again. The Kage attended the audience and said nothing publicly.", "THE COURTS");
    else if (roll2 === 4) { w.stability[v.id] = cl(st + rr(3, 9)); newsItem(c, v.name + " has expanded its Academy. Intake is up by " + rr(30, 120) + " children this year.", "THE VILLAGES"); }
    else if (roll2 === 5) { const cl2 = pick(CLANS.filter((x) => x.n !== "Civilian-born")); newsItem(c, "The " + cl2.n + " clan of " + v.name + " has refused a summons from its own council. Nobody has moved on it yet.", "THE VILLAGES"); }
    else if (roll2 === 6) newsItem(c, "A prodigy has graduated the " + v.name + " Academy at " + rr(6, 9) + ". The last one that young became a Kage.", "THE VILLAGES");
    else if (roll2 === 7) { w.stability[v.id] = cl(st - rr(6, 14)); newsItem(c, "A bloodline purge in the " + v.land + ". " + v.name + " denies it is policy and has not stopped it.", "THE VILLAGES", true); }
    else { const o = pick(others.filter((x) => x.id !== v.id)); if (o) newsItem(c, v.name + " has expelled " + o.name + "'s envoy over a listening seal found in the guest quarters.", "THE COURTS"); }
  }

  /* --- kage successions elsewhere --- */
  if (roll(11)) {
    /* an annexed village has no seat, so nobody can die in it, stand down from it or take it */
    const v = pick(others.filter((x) => x.id !== c.village && villageExists(c, x.id) && c.kages[x.id]
      && !c.kages[x.id].named && !c.kages[x.id].annexed
      && !(c.annexed || []).includes(x.id)
      && !(c.line && c.line[x.id] && c.line[x.id].annexedYear)));
    if (v) {
      const old = c.kages[v.id].name;
      if (!old) return;
      const ln = c.line && c.line[v.id];
      /* the seat changing hands has to change the line as well, or the record goes on
         listing a dead Kage as sitting */
      if (!ln || !ln.current || ln.current.player) return;
      const how = pick(["died in office", "was killed on a mission they should not have taken", "stepped down citing their health", "was removed by their own council", "died of old age"]);
      const successor = freshName(c, null);
      ln.past.push({ ...ln.current, to: c.year });
      ln.current = { id: null, name: successor, from: c.year, term: rr(12, 26), player: false };
      c.kages[v.id] = { named: null, name: successor, title: kageOrdinal(ln) + " " + kageWordFor(c, v.id) };
      newsItem(c, old + ", " + (ln.past[ln.past.length - 1].title || c.kages[v.id].title) + " of " + v.name + ", " + how + ". " + successor + " has taken the hat.", "OBITUARIES", true);
    }
  }

  /* --- the bingo book --- */
  if (roll(20)) {
    const v = pick(others);
    const n = randName(roll(50) ? "m" : "f");
    const r = pick(["B", "A", "S"]);
    newsItem(c, n + " has defected from " + v.name + " and been entered into the Bingo Book at " + r + "-rank. The bounty stands at " + money(rr(80000, 900000)) + ".", "BINGO BOOK");
  }
  if (roll(12)) {
    const org = ORGS[c.era];
    if (org) {
      const live = org.ids.filter((id) => !c.dead.includes(id));
      if (live.length) newsItem(c, "Two figures in " + (org.n === "Akatsuki" ? "red-cloud cloaks" : org.n + " colours") + " were seen crossing the " + pick(others).land + ". " + NAMED[pick(live)].name + " is thought to be one of them.", "BINGO BOOK");
    }
  }
}
