/* Blood feuds */
import { frictionTick } from "../world/friction.js";
import { orgNow } from "../world/figures.js";
import "../world/incidents.js"; /* load order: keep this line first */
import { CLANS, VILLAGES } from "../data/villages.js";
import { NAMED, breakClan, clanGone, killClanFolk, killFolk, killNamed, newsItem, setClanHead } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { summitTick } from "../law/summit.js";
import { benchTick } from "../law/tribunal.js";
import { vaultAdmit, vaultTick, warrantAlive } from "../law/vault.js";
import { ironInit, ironPeace, ironTick, staffOf, treatyHolds } from "../law/scales.js";
import { calmHolds, clanRelOf, legacyTick, setClanRel } from "../world/chronicle.js";
import { doingsTick, seatsTick } from "../world/doings.js";
import { hostsTick } from "../world/hosts.js";
import { papersTick } from "../world/papers.js";
import { safeTick, world2Tick } from "../world/organizations.js";
import { wholeLifeTick } from "../life/wholelife.js";
import { v11Tick } from "../world/consequences.js";
import { v111Tick } from "../world/pulse.js";
import { v112Tick, v113Tick } from "../war/warroom.js";
import { v12Tick } from "../world/legacy.js";
import { applyHistoricDeaths, cap, handOverSeat, naturalDeaths, vLabel } from "../world/kagelines.js";
import { BATTLE_SITES } from "../war/greatwars.js";
import { existing, incidentTick, syncBeasts, vName2, worldEnsure } from "../world/incidents.js";
import { ORDINALS, headOf, liveClans } from "../world/village.js";
import { P, R, cl, pick, roll, rr } from "../core/helpers.js";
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
  const r = clanRelOf(c, hunter, target); newsItem(c, headOf(c, hunter) + " pays for every dead " + target + " from now on." + (r && r.why ? " It is about " + r.why + "." : ""), "BINGO BOOK", true); if (!r || !["feud"].includes(r.kind)) setClanRel(c, hunter, target, "feud", r && r.why ? r.why : "the price that " + headOf(c, hunter) + " has put on them");
}

export function feudTick(c, L) {
  if (!c.feuds || !c.feuds.length) return;
  const mine = (f) => f.target === c.clan;
  const keep = [];
  c.feuds.forEach((f) => {
    if ((c.extinct || []).includes(f.target) || (c.extinct || []).includes(f.hunter)) return;
    if ((c.broken || []).includes(f.hunter) && f.stage > 0) {
      newsItem(c, "Nobody pays for dead " + f.target + " anymore. The " + f.hunter + " do not exist as a clan now.", "BINGO BOOK");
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
      newsItem(c, H + "'s hunters attacked the farms of the " + f.target + " in the " + land + ". " + dead.slice(0, 2).join(" and ") + (dead.length > 2 ? " are among the " + dead.length + " dead." : " are dead."), "OBITUARIES", true);
      if (mine(f) && L) P(L, "Hunters of the " + f.hunter + " attacked your farms. " + dead.length + " people from your clan are dead, among them " + dead[0] + ".", "b");
      keep.push(f); return;
    }
    if (f.stage === 2) {
      const dead = killClanFolk(c, f.target, rr(3, 6));
      f.dead += dead.length;
      newsItem(c, "The compound of the " + f.target + " in the " + land + " was set on fire at night, and the fields as well. The people of " + H + " killed " + dead.length + " who tried to get out, among them " + dead[0] + ".", "OBITUARIES", true);
      if (mine(f) && L) {
        c.burned = { n: 2, by: "The " + f.hunter }; P(L, "They set your compound on fire. " + dead.length + " people from your clan died while they got the children out. " + dead[0] + " was one of them.", "b");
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
        newsItem(c, H + " came for the reward in person. " + targetHead + ", head of the " + f.target + ", was killed on the road out of the " + land + ". " + nh + " leads the clan now.", "OBITUARIES", true);
        if (mine(f) && L) P(L, targetHead + " is dead. " + nh + " leads the clan now. There are not many of you left.", "b");
      }
    } else if (odds < 58) {
      const dead = killClanFolk(c, f.target, rr(4, 8));
      f.dead += dead.length;
      newsItem(c, "The reward for killing one of the " + f.target + " has been paid " + rr(6, 14) + " times by now. The hunters of " + H + " have killed " + f.dead + " people in " + rr(3, 6) + " years.", "OBITUARIES", true);
      if (mine(f) && L) P(L, "Your clan has almost nobody left who can fight. " + f.dead + " of you have been killed since they put a price on your name.", "b");
    } else if (odds < 76) {
      killFolk(c, targetHead);
      if (mine(f)) { /* your own clan does not end like this: it is a war that you lost. systems/ruin.js */
        const dead = killClanFolk(c, f.target, 4); newsItem(c, H + " and the " + f.hunter + " burned everything that the " + f.target + " own outside the walls, and killed " + targetHead + ".", "OBITUARIES", true); c.standing = cl(c.standing - 6);
        if (L) { P(L, "The " + f.hunter + " burned everything the " + c.clan + " own outside the walls. " + targetHead + (dead.length ? " and " + dead.length + " others are" : " is") + " dead. It counts as a war that the clan has lost.", "b"); ask("clanLostWar", c, L, f.hunter); }
      } else if (breakClan(c, f.target, H + " burned the last houses of the " + f.target + ", and killed " + targetHead + ". The " + f.target + " do not exist as a clan anymore. Those who are alive have fled in all directions.")) ask("clanFate", c, L, f.target, "flee");
    } else if (odds < 90) {
      const avenger = targetHead;
      if (killFolk(c, H)) {
        const nh = setClanHead(c, f.hunter);
        newsItem(c, "The hunt for the " + f.target + " is over. " + avenger + " went to the house of " + H + ", who had ordered it, and killed him there. " + nh + " leads the " + f.hunter + " now, and nobody pays for it anymore.", "OBITUARIES", true);
        if (mine(f) && L) P(L, avenger + " has ended it, and there is no price on your name anymore. The " + f.hunter + " have to choose a new head.", "g");
      }
    } else {
      newsItem(c, "There is no price on the " + f.target + " anymore. " + targetHead + " and " + H + " met at a shrine in the " + land + ", each with " + rr(2, 5) + " guards, and agreed on it.", "THE COURTS");
      if (mine(f) && L) P(L, "There is no price on your name anymore. Your clan has paid for that.", "n");
    }
  });
  c.feuds = keep;
}

/* before there were villages. Clans fight those with whom they have a quarrel, for as long as the quarrel lasts, and people die in it. A clan disappears because it has become weak (clans/realm.js), and never by chance */
export function clanWarTick(c, L) {
  if (!c.broken) c.broken = [];
  if (!c.extinct) c.extinct = [];
  const live = liveClans(c).filter((x) => x !== "Civilian-born"); if (live.length < 2) return;
  const bad = (c.clanRel || []).filter((r) => ["feud", "rivalry"].includes(r.kind) && live.includes(r.a) && live.includes(r.b)), good = (c.clanRel || []).filter((r) => ["alliance", "marriage"].includes(r.kind) && live.includes(r.a) && live.includes(r.b));
  const r = bad.length && roll(80) ? pick(bad) : null, a = r ? (roll(50) ? r.a : r.b) : pick(live), b = r ? (a === r.a ? r.b : r.a) : pick(live.filter((x) => x !== a && !good.some((g) => [g.a, g.b].includes(a) && [g.a, g.b].includes(x)))); if (!b) return;
  const home = (CLANS.find((x) => x.n === a) || {}).v, land = (VILLAGES.find((v) => v.id === home) || pick(VILLAGES)).land, why = r ? " It is about " + r.why + "." : "";
  const n = R(5);
  if (n < 2) { const da = a === c.clan ? [] : killClanFolk(c, a, rr(1, 3)), db = b === c.clan ? [] : killClanFolk(c, b, rr(1, 3)), dead = da.concat(db); newsItem(c, "The " + a + " and the " + b + " have fought in the " + land + "." + why + (dead.length ? " Among the dead " + (dead.length === 1 ? "is " : "are ") + dead.slice(0, 2).join(" and ") + "." : ""), "WAR"); if (!r && dead.length) setClanRel(c, a, b, "rivalry", "the fight of " + c.year + " in the " + land); }
  else if (n === 2) newsItem(c, "The daimyo of the " + land + " has hired the " + a + " under " + headOf(c, a) + ". His neighbor has hired the " + b + ".", "THE COURTS");
  else if (n === 3 && r) { if (roll(45)) { r.kind = "rivalry"; newsItem(c, headOf(c, a) + " and " + headOf(c, b) + " have agreed that the " + a + " and the " + b + " do not fight until the snow has melted.", "THE COURTS"); } else beginFeud(c, a, b); }
  else if (r) newsItem(c, "The " + a + " have lost so many people that they send children of " + rr(6, 9) + " into battle. The " + b + " do the same.", "THE VILLAGES");
  else beginFeud(c, a, b);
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
      P(L, "Your hunter-nin have brought " + e.name + " back alive, as you had ordered" + (e.warrant === "seize" ? ", with everything they owned" : "") + ". They are in the Iron Vault now.", "g");
    } else if (found) {
      h.done = true; e.dead = true;
      if (e.named && NAMED[e.named] && !isDead(c, e.named)) killNamed(c, e.named, L, "was hunted down by hunter-nin on an order from the Bingo Book");
      else if (e.kage && e.from) handOverSeat(c, e.from, { why: "killed by hunter-nin" });
      P(L, "Your hunter-nin have found " + e.name + ", and there was a fight. They brought back proof of the death.", "g");
      newsItem(c, e.name + (e.from ? " of " + vName2(e.from) : "") + ", listed " + e.tier + "-rank in the Bingo Book, has been killed by hunter-nin.", "OBITUARIES", true);
    } else if (roll(6)) {
      h.done = true;
      P(L, "You have not heard anything from the squad that went after " + e.name + " for a year. It is counted as lost.", "b");
    }
  });
  /* an international fugitive is hunted by all five, whether anybody sent a squad or not */
  (c.booked || []).forEach((e) => {
    if (e.warrant !== "fugitive" || e.dead || e.captured || e.pardoned || e.withdrawn || !roll(cl(20 - Math.round((e.pw || 60) / 10), 4, 16))) return;
    const hunter = pick(existing(c).map((x) => x.id)) || null;
    if (roll(50)) {
      e.captured = true;
      vaultAdmit(c, L, { name: e.name, named: e.named, from: e.from, rank: e.rank, pw: e.pw, age: e.age, crime: e.why, kage: e.kage });
      newsItem(c, (hunter ? vName2(hunter) + "'s" : "A") + " hunter-nin have caught " + e.name + ", who was wanted in every country, and handed the prisoner over to the Iron Vault.", "BINGO BOOK", true);
    } else {
      e.dead = true;
      if (e.named && NAMED[e.named] && !isDead(c, e.named)) killNamed(c, e.named, L, "was killed as an international fugitive under a warrant of the Iron Scales");
      newsItem(c, e.name + ", who was wanted in every country, has been killed by " + (hunter ? vName2(hunter) + "'s" : "somebody's") + " hunter-nin.", "OBITUARIES", true);
    }
  });
  feudTick(c, L);
  incidentTick(c, L);
  safeTick(papersTick, c, L);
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
        ? cap(vLabel(c, winner, "land")) + " has won the battle at " + pick(BATTLE_SITES) + ", and stands inside the border of " + vLabel(c, loser, "land") + ". " + cap(vLabel(c, loser, "land")) + " is asking for peace."
        : cap(vLabel(c, winner, "land")) + " has won the battle at " + pick(BATTLE_SITES) + ". " + cap(vLabel(c, loser, "land")) + " has pulled back.", "WAR", war.great);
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
        newsItem(c, cap(vLabel(c, loser, "land")) + " has accepted the conditions of " + vLabel(c, winner, "land") + " at " + pick(BATTLE_SITES) + ". "
          + (war.great && war.no ? "The " + (ORDINALS[war.no - 1] || "latest") + " Great Ninja War is over." : "It has to pay, and the border has been moved."), "WAR", war.great);
      } else {
        w.stability[war.a] = cl(w.stability[war.a] + 5); w.stability[war.b] = cl(w.stability[war.b] + 5);
        newsItem(c, cap(vLabel(c, war.a, "land")) + " and " + vLabel(c, war.b, "land") + " have made peace at " + pick(BATTLE_SITES) + ". The border is where it was before the war."
          + (war.great && war.no ? " The " + (ORDINALS[war.no - 1] || "latest") + " Great Ninja War is over." : ""), "WAR", war.great);
      }
    }
  });
  w.wars = w.wars.filter((x) => x.years > 0);

  /* --- new wars --- */
  frictionTick(c, L, (cc, LL, a, b) => calmHolds(cc, a, b) || treatyHolds(cc, LL, a, b) || roll(ironPeace(cc) * 2));

  /* --- the tailed beasts, what villages do, and who leads them (world/doings.js) --- */
  syncBeasts(c);
  safeTick(hostsTick, c, L); safeTick(doingsTick, c, L); safeTick(seatsTick, c, L);

  /* --- the Akatsuki, or whoever else is about --- */
  if (roll(12)) {
    const org = orgNow(c);
    if (org) {
      const live = org.ids.filter((id) => !c.dead.includes(id));
      if (live.length) newsItem(c, "Two people in " + (org.n === "Akatsuki" ? "black cloaks with a red dawn on them" : org.n + " uniforms") + " were seen in the " + pick(others).land + ". " + NAMED[pick(live)].name + " is said to be one of them.", "BINGO BOOK");
    }
  }
}
