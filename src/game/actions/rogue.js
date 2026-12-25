/* actions/rogue */
import { ask } from "../systems/registry.js";
import { VILLAGES } from "../data/villages.js";
import { NAMED, freshName, newsItem, rankLabel } from "../data/shinobi.js";
import { DESTRUCTIVE, TERROR, isDead } from "../world/named.js";
import { chron } from "../world/chronicle.js";
import { AKA_FACTIONS, akaLeader } from "../world/organisations.js";
import { pardonOdds, roadBest } from "../life/road.js";
import { JUTSU_ORIGIN, addTitle, cap, villageExists } from "../world/kagelines.js";
import { vName2, worldEnsure, there } from "../world/incidents.js";
import { ORDINALS } from "../world/village.js";
import { P, cl, learn, money, pick, power, roll, rr } from "../core/helpers.js";
import { AKATSUKI_JOBS, AKATSUKI_RINGS } from "../powers/arts.js";

export function atrocity(game, id) {
  const { atrocity, ATROCITIES, startBattle, c, setModal } = game;
  const a = ATROCITIES.find((x) => x.id === id);
  if (!a) return;
  startBattle(pick(["hunter", "chunin", "missing"]), { type: "atrocity", id }, 0,
    a.n + ". " + a.d,
    /* freshName(null) threw on c.usedNames, which meant every one of these
       rows silently did nothing at all when pressed */
    { name: freshName(c, null) || "The one who saw you", title: "somebody who was there" });
  setModal(null);
}


/* ---------- the organisation ---------- */
/* the organisation from the inside */
export function akaPol(game, kind) {
  const { akaPol, c, setModal, startBattle, commit, spend } = game;
  const ak0 = c.akatsuki; if (!ak0) return;
  if (kind === "fight" || kind === "strike") {
    const O = ak0.order; if (!O) return;
    const foe = kind === "strike" ? O.by : O.sent;
    if (!foe || !NAMED[foe]) return;
    setModal(null);
    setTimeout(() => startBattle(foe, { type: "akaorder", mode: kind, foe }, 0, kind === "strike"
      ? "You did not wait for whoever they would send. You walked into the cave yourself, and " + NAMED[foe].name + " was expecting you."
      : NAMED[foe].name + " found you at dusk, exactly where you had decided to be found."), 120);
    return;
  }
  commit((c2, L) => {
    const ak = c2.akatsuki; if (!ak) return;
    const ld = akaLeader(c2);
    if (kind === "accept" && ak.offer) {
      ak.faction = ak.offer.fac; ak.trust[ak.offer.from] = cl((ak.trust[ak.offer.from] || 50) + 15);
      if (ld.id && ak.faction !== "leader" && ak.trust[ld.id] != null) ak.trust[ld.id] = cl(ak.trust[ld.id] - 5);
      P(L, "You are one of " + AKA_FACTIONS[ak.faction].n + " now. " + NAMED[ak.offer.from].name + " nodded once and never mentioned it again.", "n");
      chron(c2, { cat: "outlaws", line: c2.name, txt: c2.name + " joins " + AKA_FACTIONS[ak.faction].n + " inside the Akatsuki." });
      ak.offer = null;
    } else if (kind === "refuse" && ak.offer) {
      ak.trust[ak.offer.from] = cl((ak.trust[ak.offer.from] || 50) - 8);
      P(L, "You turned " + NAMED[ak.offer.from].name + " down. They said they understood. They did not.", "n");
      ak.offer = null;
    } else if (kind === "plead" && ak.order) {
      spend(c2);
      if (roll(cl(30 + c2.stats.int * 0.5, 15, 80))) {
        ak.order = null; if (ld.id) ak.trust[ld.id] = cl((ak.trust[ld.id] || 20) + 25);
        P(L, "You went to " + ld.name + " and said the things that needed saying. The order was withdrawn. Nobody pretends it was never given.", "g");
      } else P(L, ld.name + " heard you out without a word, and the order stands.", "b");
    } else if (kind === "run" && ak.order) {
      spend(c2);
      c2.exAkatsuki = { ring: ak.ring, left: c2.year }; c2.akatsuki = null; c2.infamy = cl(c2.infamy + 6);
      chron(c2, { cat: "outlaws", line: c2.name, big: true, txt: c2.name + " takes off the ring " + ak.ring + " and runs from the Akatsuki with an elimination order on their head." });
      P(L, "You took the ring off and ran. Somewhere behind you, somebody is being told where you were last seen.", "b");
    } else if (kind.startsWith("aim:") && ak.leads) {
      const aim = kind.slice(4);
      ak.aim = aim;
      if (aim === "disband") {
        c2.exAkatsuki = { ring: ak.ring, left: c2.year }; c2.akatsuki = null;
        chron(c2, { cat: "outlaws", line: c2.name, big: true, txt: "THE AKATSUKI IS DISBANDED by its own leader, " + c2.name + ". The rings are melted down in the cave." });
        newsItem(c2, "THE AKATSUKI IS FINISHED. Its leader has disbanded it. The five villages do not know whether to believe it.", "BINGO BOOK", true);
        P(L, "You melted the rings down yourself. Some of them are still out there, without rings, and without anybody telling them what to do.", "e");
      } else P(L, aim === "sell" ? "The Akatsuki sells its services to the villages now, openly. They hate that they need it." : aim === "war" ? "The Akatsuki goes to war with the villages directly. No more pretending to be a business." : "The Akatsuki goes back to the nine beasts. ", "e");
    }
  });
}

export function akatsukiAct(game, kind) {
  const { akatsukiAct, setModal, commit, spend } = game;
  if (kind === "hunt") { setModal("akhunt"); return; }
  commit((c, L) => {
    spend(c);
    if (c.akatsuki) c.akatsuki.jobsThisYear = (c.akatsuki.jobsThisYear || 0) + 1;
    /* ---- the four jobs the panel offered and the handler never implemented.
       Every one of these rows was rendered, enabled, pressable and did
       absolutely nothing, which is why the organisation felt empty. ---- */
    if (kind === "bounty") {
      const ak = c.akatsuki; if (!ak) return;
      const take = rr(180000, 460000) + (ak.jobs || 0) * 12000;
      c.ryo += take; c.infamy = cl(c.infamy + rr(4, 8));
      ak.jobs = (ak.jobs || 0) + 1;
      ak.funds = (ak.funds || 0) + Math.round(take * 0.4);
      const hunted = rr(2, 5); c.kills += hunted;
      P(L, "A season on the bounty stations. " + hunted + " heads, " + money(take) + ", and the treasurer counted it twice in front of you.", "g");
      if (roll(22)) {
        const who = freshName(c, null);
        P(L, "One of them was somebody you knew. " + who + " did not recognise you until it was already done.", "b");
        c.darkDeeds = (c.darkDeeds || 0) + 1;
      }
      if (roll(18)) newsItem(c, "Bounty stations in three countries have paid out on the same night to the same collector. Nobody at the counter will describe them.", "BINGO BOOK");
      return;
    }
    if (kind === "seal") {
      const ak = c.akatsuki; if (!ak) return;
      ak.jobs = (ak.jobs || 0) + 1;
      const held = (c.world && c.world.akTaken ? c.world.akTaken.length : 0);
      c.stats.cha = cl(c.stats.cha + rr(2, 5));
      c.stats.con = cl(c.stats.con + rr(1, 4));
      c.health = cl(c.health - rr(2, 7));
      c.infamy = cl(c.infamy + 4);
      if (!held) { P(L, "Three days of holding a seal on an empty statue. Nobody says what it is for and you have stopped asking.", "n"); return; }
      P(L, "Three days on the statue's finger while it took its time. " + held + " of the nine are in it now, and the room was quieter afterwards than it was before.", "e");
      if (held >= 7 && roll(40)) P(L, "After the fight somebody counted how many of your group are left.", "b");
      if (roll(26)) {
        const mv = pick(["Sealing: Nine Phantom Dragons", "Chakra Drain Seal", "Shared Vision Link"]);
        if (!c.jutsu.includes(mv)) ask("show", c, L, mv, "watching", "You watched the same sequence for three days.");
      }
      return;
    }
    if (kind === "recruit") {
      const ak = c.akatsuki; if (!ak) return;
      const free = AKATSUKI_RINGS.filter((r) => r.who && isDead(c, r.who));
      const odds = cl(36 + c.infamy * 0.4 + (ak.jobs || 0) * 3, 12, 88);
      ak.jobs = (ak.jobs || 0) + 1;
      c.ryo += rr(60000, 160000);
      if (!roll(odds)) { P(L, "You found somebody and they turned it down, which they are allowed to do exactly once.", "b"); return; }
      const n = freshName(c, null);
      ak.recruits = (ak.recruits || []).concat([n]);
      c.infamy = cl(c.infamy + 8);
      P(L, n + " is wearing a ring now. They are yours to vouch for, which means what they do next is partly on you.", "g");
      newsItem(c, "A new cloak has been seen working with " + (ak.partner || "the organisation") + ". The Bingo Book has opened a page and left it mostly blank.", "BINGO BOOK");
      if (free.length && roll(35)) P(L, "There was an empty ring waiting. Nobody explained what happened to the last finger in it.", "n");
      return;
    }
    if (kind === "cell") {
      const ak = c.akatsuki; if (!ak) return;
      ak.jobs = (ak.jobs || 0) + 1;
      const vs = VILLAGES.filter((v) => there(c, v.id) && v.id !== c.village && !(ak.cells || []).includes(v.id));
      if (!vs.length) { P(L, "There is no underworld left in this world that does not already answer to the organisation.", "n"); return; }
      const v = pick(vs);
      const odds = cl(40 + c.stats.int * 0.35 + c.infamy * 0.3, 15, 90);
      if (!roll(odds)) {
        c.health = cl(c.health - rr(4, 14));
        P(L, "The smugglers in the " + v.land + " had already been bought by somebody else, and they wanted you to know it.", "b");
        return;
      }
      ak.cells = (ak.cells || []).concat([v.id]);
      const take = rr(250000, 620000);
      c.ryo += take; c.infamy = cl(c.infamy + 12);
      ak.funds = (ak.funds || 0) + Math.round(take * 0.5);
      if (c.world && c.world.stability) c.world.stability[v.id] = cl((c.world.stability[v.id] || 50) - rr(5, 12));
      P(L, "Every smuggler, fence and hired blade in the " + v.land + " now works for the organisation, and most of them think they work for themselves. +" + money(take), "e");
      newsItem(c, "The " + v.land + " has lost control of its own underworld. " + vName2(v.id) + " is denying there is anything to lose control of.", "THE COURTS", true);
      if ((ak.cells || []).length >= 3) addTitle(c, "Holds the Underworld");
      return;
    }
    if (kind === "join") {
      const free = AKATSUKI_RINGS.filter((r) => !r.who || isDead(c, r.who) || !NAMED[r.who]);
      const ring = free.length ? pick(free) : pick(AKATSUKI_RINGS);
      const partnerPool = AKATSUKI_RINGS.map((r) => r.who).filter((w) => w && NAMED[w] && !isDead(c, w));
      const partner = partnerPool.length ? pick(partnerPool) : null;
      c.akatsuki = { ring: ring.ring, ringName: ring.n, since: c.year, partner: partner ? NAMED[partner].name : freshName(c, null), partnerId: partner, jobs: 0, sealed: 0 };
      c.infamy = cl(c.infamy + 25);
      c.bingo = c.infamy > 80 ? "S" : "A";
      addTitle(c, "Wore the ring " + ring.ring);
      P(L, "They put a ring on your finger: " + ring.ring + ", the " + ring.n + ", and told you almost nothing else. Your partner is " + c.akatsuki.partner + " and you did not get a say in that either.", "e");
      newsItem(c, "The Akatsuki have been seen with a member no village has on file. The ring is " + ring.ring + " and nobody knows the face.", "BINGO BOOK", true);
      return;
    }
    if (!c.akatsuki) return;
    const ak = c.akatsuki;
    if (kind === "leave") {
      const odds = cl(power(c) * 0.6 - 20, 8, 80);
      if (roll(odds)) {
        c.exAkatsuki = { ...ak, left: c.year };
        c.akatsuki = null;
        c.infamy = cl(c.infamy + 15);
        addTitle(c, "Walked out of the organisation");
        P(L, "You took the ring off and left it on the table. Nobody has come for you yet.", "e");
        newsItem(c, "A ring has gone quiet. The organisation is not commenting and somebody is being hunted by people who do not file paperwork.", "BINGO BOOK", true);
      } else {
        c.health = cl(c.health - rr(20, 45));
        P(L, "You said you were leaving and your partner was standing behind you when you said it. You are still in.", "b");
      }
      return;
    }
    const job = AKATSUKI_JOBS.find((j) => j.id === kind);
    if (!job) return;
    ak.jobs = (ak.jobs || 0) + 1;
    const pay = job.pay[1] ? rr(job.pay[0], job.pay[1]) : 0;
    if (pay) c.ryo += pay;
    c.infamy = cl(c.infamy + job.inf);
    c.bingo = c.infamy > 80 ? "S" : c.infamy > 55 ? "A" : "B";
    if (job.seal) {
      ak.sealed = (ak.sealed || 0) + 1;
      P(L, "Three days in a cave holding a seal with nine other people standing on the fingers of a statue, most of them not really there. " + ak.sealed + " done.", "n");
      if (ak.sealed >= 3) { c.stats.cha = cl(c.stats.cha + 4); }
    } else if (job.id === "recruit") {
      const nm = freshName(c, null);
      ak.brought = (ak.brought || []).concat([nm]);
      P(L, "You brought " + nm + " in. The ring fits them.", "g");
    } else if (job.id === "cell") {
      ak.cells = (ak.cells || 0) + 1;
      c.ryo += rr(40000, 90000);
      P(L, "Every smuggler in one country now works for the organisation. Most of them think they work for a merchant house.", "e");
    } else {
      P(L, "You worked the bounty stations for a season with " + ak.partner + ". +" + money(pay) + " and neither of you spoke unless it was necessary.", "g");
    }
  });
  setModal(null);
}


/* ---------- terror, bounties, razing ---------- */
export function terrorStrike(game, vid, tid) {
  const { terrorStrike, commit, startBattle, setModal } = game;
  const tg = TERROR.find((x) => x.id === tid);
  commit((c, L) => {
    if (vid === c.village && !c.rogue && !c.founded) {
      c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0; c.infamy = cl(c.infamy + 35); c.bingo = "B"; c.team = null; c.sensei = null;
      P(L, "You moved against your own village. You cannot go back.", "e");
    }
  });
  startBattle(tg.def, { type: "terror", vid, tid }, 0, tg.n + " in " + VILLAGES.find((v) => v.id === vid).name + ". " + tg.d);
  setModal(null);
}

export function razeVillage(game, vid) {
  const { razeVillage, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c);
    const v = VILLAGES.find((x) => x.id === vid);
    const nat = c.natures.find((n) => DESTRUCTIVE.includes(n)) || "Fire";
    const loot = rr(200000, 700000);
    c.ryo += loot; c.razed.push(v.name);
    if (!c.destroyed.includes(v.name)) c.destroyed.push(v.name);
    c.canRaze = c.canRaze.filter((x) => x !== vid);
    c.vdamage[vid] = 100; c.infamy = 100; c.bingo = "S";
    if (!c.rogue) { c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0; c.team = null; c.sensei = null; }
    addTitle(c, "Burned " + v.name + " to ash");
    c.kills += rr(40, 200);
    P(L, "You walked the ring road with " + nat + " and did not stop. " + v.name + " burned for three days. There is nothing to rebuild and nobody left who wants to. +" + money(loot), "e");
    P(L, "Every village that still stands now has one shared enemy, and it is you.", "b");
  });
  setModal(null);
}


/* ---------- legendary pursuit ---------- */
export function pursue(game, l) {
  const { pursue, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c);
    const cur = c.mastery[l.j] || 0;
    const avg = (c.stats[l.st[0]] + c.stats[l.st[1]]) / 2;
    const gain = Math.max(4, Math.round(rr(8, 15) * (1 + (avg - 70) / 110)));
    const now = cur + gain;
    if (now >= 100) {
      c.mastery[l.j] = 100;
      worldEnsure(c);
      if (!c.world.firstUser) { c.world.firstUser = {}; c.world.known = {}; }
      const org = JUTSU_ORIGIN[l.j];
      const beatenToIt = org && c.year >= org.year;
      if (!beatenToIt && !c.world.firstUser[l.j]) {
        c.world.firstUser[l.j] = { name: c.name, year: c.year };
        c.world.known[l.j] = 1;
        learn(c, L, l.j, "After years of it, you have " + l.j + ".");
        P(L, "Nobody has ever done this before. You are the first, and it will be your name attached to it for as long as anyone teaches it.", "e");
        addTitle(c, "Creator of " + l.j);
        newsItem(c, c.name + " has performed a technique nobody has seen before. They are calling it " + l.j + ".", "THE COURTS", true);
      } else {
        const n = (c.world.known[l.j] = (c.world.known[l.j] || 1) + 1);
        const who = c.world.firstUser[l.j] ? c.world.firstUser[l.j].name : org.by;
        learn(c, L, l.j, "After years of it, you have " + l.j + ".");
        P(L, who + " was the first to do this. You are the " + (ORDINALS[n - 1] || n + "th").toLowerCase() + " known user.", "n");
        addTitle(c, (ORDINALS[n - 1] || "Latest") + " user of " + l.j);
      }
    } else {
      c.mastery[l.j] = now;
      c.health = cl(c.health - rr(1, 5));
      P(L, l.j + ": another year of it. Mastery " + now + "%.", "g");
    }
  });
  setModal(null);
}

export function startRaid(game, vid) {
  const { startRaid, commit, setModal } = game;
  commit((c, L) => {
    const v = VILLAGES.find((x) => x.id === vid);
    if (vid === c.village && !c.rogue && !c.founded) { c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0; c.infamy = cl(c.infamy + 40); c.bingo = "S"; c.team = null; c.sensei = null; P(L, "You turned on your own village. No village will take you in.", "e"); }
    c.raid = { vid, stage: 0 };
    P(L, "You are marching on " + v.name + ".", "e");
  });
  setModal("raid");
}

export function defect(game) {
  const { defect, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c); c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0;
    c.infamy = cl(c.infamy + rr(20, 35)); c.bingo = "C"; addTitle(c, "Missing-nin");
    P(L, "You dragged a kunai across your forehead protector and walked out of the gate at night.", "e");
    if (c.team) { const a = c.team.filter((t) => t.alive); if (a.length) P(L, a[0].name + " chased you to the valley. You left them face-down and kept walking.", "b"); }
    c.team = null; c.sensei = null;
  });
  setModal(null);
}

export function emigrate(game, vid) {
  const { emigrate, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c);
    const v = VILLAGES.find((x) => x.id === vid);
    const cost = 60000;
    if (c.ryo < cost) return;
    c.ryo -= cost;
    const oldHome = villageExists(c, c.village) ? VILLAGES.find((x) => x.id === c.village).name : "the " + c.land;
    c.village = vid; c.land = v.land; c.movedY = c.year;
    c.standing = 25; c.team = null; c.sensei = null; c.rule.allies = [];
    if (c.rank > 3) { c.rank = 3; c.rankName = rankLabel(c, 3); }
    P(L, "You left " + oldHome + " and took the road to " + (villageExists(c, vid) ? v.name : "the " + v.land) + ". They took your headband at the border and gave you one of theirs, eventually.", "e");
    newsItem(c, c.name + " has settled in " + (villageExists(c, vid) ? v.name : "the " + v.land) + " after leaving " + oldHome + ".", "THE COURTS");
  });
  setModal(null);
}

export function seekPardon(game) {
  const { seekPardon, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c);
    const best = roadBest(c);
    if (roll(pardonOdds(c))) {
      const root = c.v13m && c.v13m.leftRoot;
      c.rogue = false; c.infamy = cl(c.infamy - 40); c.bingo = null; c.bounty = 0; c.bountyLog = null; c.rank = 2; c.rankName = rankLabel(c, 2); c.standing = 20; c.pardonedY = c.year;
      const why = best.f >= 1 ? { pardon: "The favours had been counted, every one of them.", debt: "The debt had been paid to the last ryo.", cause: "Too many of them had seen who fought on their flank." }[best.k] + " " : "";
      P(L, why + "Someone in the Kage's office vouched for you. Probation, a new headband, a lot of eyes on your back.", "e");
      const txt = c.name + " came home to " + vName2(c.village) + ".";
      chron(c, { cat: "villages", big: true, line: c.name, cause: root || null, txt });
      newsItem(c, c.name + " has been taken back by " + vName2(c.village) + " on probation. " + (best.f >= 1 ? cap(why.trim()) : "Somebody in the Kage's office vouched for them."), "THE VILLAGES", true);
      c.road = null;
    } else P(L, "Your envoy came back in pieces. The village said no.", "b");
  });
  setModal(null);
}
