/* actions/rogue */
import { ask } from "../systems/registry.js";
import { VILLAGES } from "../data/villages.js";
import { NAMED, freshName, newsItem, rankLabel } from "../data/shinobi.js";
import { DESTRUCTIVE, TERROR } from "../world/named.js";
import { chron } from "../world/chronicle.js";
import { akaName, AKA_FACTIONS, akaLeader } from "../world/organizations.js";
import { pardonOdds, roadBest, roadHome } from "../life/road.js";
import { JUTSU_ORIGIN, addTitle, cap, villageExists } from "../world/kagelines.js";
import { vName2, worldEnsure, there } from "../world/incidents.js";
import { ORDINALS } from "../world/village.js";
import { P, cl, learn, money, pick, power, roll, rr } from "../core/helpers.js";
import { AKATSUKI_JOBS, ringsFree } from "../powers/arts.js";
import { hasPlate } from "../core/cut.js";
import { isEarly } from "../core/oldwords.js";
import { firstName } from "../core/text.js";

/* ---------- the organization ---------- */
/* the organization from the inside */
export function akaPol(game, kind) {
  const { akaPol, c, setModal, startBattle, commit, spend } = game;
  const ak0 = c.akatsuki; if (!ak0) return;
  if (kind === "fight" || kind === "strike") {
    const O = ak0.order; if (!O) return;
    const foe = kind === "strike" ? O.by : O.sent;
    if (!foe || !NAMED[foe]) return;
    setModal(null);
    setTimeout(() => startBattle(foe, { type: "akaorder", mode: kind, foe }, 0, kind === "strike"
      ? "You did not wait for whoever they would send. You walked into the cave yourself, and " + akaName(c, foe) + " was expecting you."
      : akaName(c, foe) + " found you at dusk, exactly where you had decided to be found."), 120);
    return;
  }
  commit((c2, L) => {
    const ak = c2.akatsuki; if (!ak) return;
    const ld = akaLeader(c2);
    if (kind === "accept" && ak.offer) {
      ak.faction = ak.offer.fac; ak.trust[ak.offer.from] = cl((ak.trust[ak.offer.from] || 50) + 15);
      if (ld.id && ak.faction !== "leader" && ak.trust[ld.id] != null) ak.trust[ld.id] = cl(ak.trust[ld.id] - 5);
      P(L, "You support " + AKA_FACTIONS[ak.faction].n + " in the Akatsuki now, and " + akaName(c2, ak.offer.from) + " trusts you more.", "n");
      chron(c2, { cat: "outlaws", line: c2.name, txt: c2.name + " joins " + AKA_FACTIONS[ak.faction].n + " inside the Akatsuki." });
      ak.offer = null;
    } else if (kind === "refuse" && ak.offer) {
      ak.trust[ak.offer.from] = cl((ak.trust[ak.offer.from] || 50) - 8);
      P(L, "You refused to help " + akaName(c2, ak.offer.from) + ", who said that it was all right. It was not, and you are trusted less now.", "n");
      ak.offer = null;
    } else if (kind === "plead" && ak.order) {
      spend(c2);
      if (roll(cl(30 + c2.stats.int * 0.5, 15, 80))) {
        ak.order = null; if (ld.id) ak.trust[ld.id] = cl((ak.trust[ld.id] || 20) + 25);
        P(L, "You explained yourself to " + ld.name + ", who believed you and withdrew the order to kill you.", "g");
      } else P(L, ld.name + " listened to you, but did not believe you. The order to kill you still stands.", "b");
    } else if (kind === "run" && ak.order) {
      spend(c2);
      ask("akaLeft", c2, "ran"); c2.infamy = cl(c2.infamy + 6);
      chron(c2, { cat: "outlaws", line: c2.name, big: true, txt: c2.name + " takes off the ring " + ak.ring + " and runs from the Akatsuki with an elimination order on their head." });
      P(L, "You took off the ring and ran. The Akatsuki are looking for you now, and want you dead.", "b");
    } else if (kind.startsWith("aim:") && ak.leads) {
      const aim = kind.slice(4);
      ak.aim = aim;
      if (aim === "disband") {
        c2.exAkatsuki = { ring: ak.ring, left: c2.year }; c2.akatsuki = null;
        chron(c2, { cat: "outlaws", line: c2.name, big: true, txt: "THE AKATSUKI IS DISBANDED by its own leader, " + c2.name + ". The rings are melted down in the cave." });
        newsItem(c2, "The leader of the Akatsuki has disbanded the group. The villages do not know yet whether they can believe it.", "BINGO BOOK", true);
        P(L, "You have disbanded the Akatsuki, and melted the rings down. The members who are still alive go their own ways now.", "e");
      } else P(L, aim === "sell" ? "The Akatsuki fights for any village that pays for it now, and does not hide it anymore." : aim === "war" ? "The Akatsuki is at war with the villages now, and does not hide it anymore." : "The Akatsuki hunts the nine tailed beasts again.", "e");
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
       absolutely nothing, which is why the organization felt empty. ---- */
    if (kind === "bounty") {
      const ak = c.akatsuki; if (!ak) return;
      const take = rr(180000, 460000) + (ak.jobs || 0) * 12000;
      c.ryo += take; c.infamy = cl(c.infamy + rr(4, 8));
      ak.jobs = (ak.jobs || 0) + 1;
      ak.funds = (ak.funds || 0) + Math.round(take * 0.4);
      const hunted = rr(2, 5); c.kills += hunted;
      P(L, "You hunted people with a bounty for a season, and killed " + hunted + " of them. +" + money(take) + ".", "g");
      if (roll(22)) {
        const q = ask("outlaw", c);
        if (q) { ask("castDead", c, q.name, "was killed for the bounty by " + c.name); P(L, "One of them was " + q.name + ", whom you had known. You noticed it too late.", "b"); c.darkDeeds = (c.darkDeeds || 0) + 1; }
      }
      if (roll(18)) newsItem(c, "Several wanted people were killed in three countries, and one person collected all of the bounties. Nobody knows the name.", "BINGO BOOK");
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
      if (!held) { P(L, "You held a seal on the empty statue for three days. There was no beast in it, and nobody wanted to tell you what it is for.", "n"); return; }
      P(L, "You held the seal for three days while a beast was pulled into the statue. " + held + " of the nine are in it now.", "e");
      if (held >= 7 && roll(40)) P(L, "Many of your group have been killed by now, and somebody counted who is left.", "b");
      if (roll(26)) {
        const mv = pick(["Sealing: Nine Phantom Dragons", "Chakra Drain Seal", "Shared Vision Link"]);
        if (!c.jutsu.includes(mv)) ask("show", c, L, mv, "watching", "You watched the same sequence for three days.");
      }
      return;
    }
    if (kind === "recruit") {
      const ak = c.akatsuki; if (!ak) return;
      const free = ringsFree(c);
      const odds = cl(36 + c.infamy * 0.4 + (ak.jobs || 0) * 3, 12, 88);
      ak.jobs = (ak.jobs || 0) + 1;
      c.ryo += rr(60000, 160000);
      if (!roll(odds)) { P(L, "You asked somebody to join the Akatsuki, and got a no. The person was killed for it, so that nobody hears about it.", "b"); return; }
      const q = ask("outlaw", c, { lvl: 40 }), n = q ? q.name : freshName(c, null); if (q) q.p.org = "akatsuki";
      ak.recruits = (ak.recruits || []).concat([n]);
      c.infamy = cl(c.infamy + 8);
      P(L, n + " has joined the Akatsuki because of you, and you are responsible for " + firstName(n) + " from now on.", "g");
      newsItem(c, "The Akatsuki have a new member, who has been seen together with " + (ak.partner || "the others") + ".", "BINGO BOOK");
      if (free.length && roll(35)) P(L, "There was a free ring, because somebody had died.", "n");
      return;
    }
    if (kind === "cell") {
      const ak = c.akatsuki; if (!ak) return;
      ak.jobs = (ak.jobs || 0) + 1;
      const vs = VILLAGES.filter((v) => there(c, v.id) && v.id !== c.village && !(ak.cells || []).includes(v.id));
      if (!vs.length) { P(L, "All of the smugglers in the world work for the Akatsuki already.", "n"); return; }
      const v = pick(vs);
      const odds = cl(40 + c.stats.int * 0.35 + c.infamy * 0.3, 15, 90);
      if (!roll(odds)) {
        c.health = cl(c.health - rr(4, 14));
        P(L, "The smugglers in the " + v.land + " work for somebody else, and attacked you.", "b");
        return;
      }
      ak.cells = (ak.cells || []).concat([v.id]);
      const take = rr(250000, 620000);
      c.ryo += take; c.infamy = cl(c.infamy + 12);
      ak.funds = (ak.funds || 0) + Math.round(take * 0.5);
      if (c.world && c.world.stability) c.world.stability[v.id] = cl((c.world.stability[v.id] || 50) - rr(5, 12));
      P(L, "The smugglers, dealers and hired fighters in the " + v.land + " work for the Akatsuki now, and most of them do not know it. +" + money(take), "e");
      newsItem(c, "Criminals are much better organized in the " + v.land + " than before. " + vName2(v.id) + " says that this is not true.", "THE COURTS", true);
      if ((ak.cells || []).length >= 3) addTitle(c, "Holds the Underworld");
      return;
    }
    if (kind === "join") { ask("akaCall", c); return; }
    if (!c.akatsuki) return;
    const ak = c.akatsuki;
    if (kind === "leave") {
      const odds = cl(power(c) * 0.6 - 20, 8, 80);
      if (roll(odds)) {
        ask("akaLeft", c);
        c.infamy = cl(c.infamy + 15);
        addTitle(c, "Walked out of the organization");
        P(L, "You left the ring on the table and got away. The Akatsuki will look for you, but nobody has found you so far.", "e");
        newsItem(c, "Somebody has left the Akatsuki, and the group is looking for the deserter.", "BINGO BOOK", true);
      } else {
        c.health = cl(c.health - rr(20, 45));
        P(L, "You said that you wanted to leave, and were beaten for it. You are still a member of the Akatsuki, and your health has suffered.", "b");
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
      P(L, "You held the seal for three days together with the others, until the beast had been pulled into the statue. " + ak.sealed + " of them are in it now.", "n");
      if (ak.sealed >= 3) { c.stats.cha = cl(c.stats.cha + 4); }
    } else if (job.id === "recruit") {
      const q = ask("outlaw", c, { lvl: 40 }), nm = q ? q.name : freshName(c, null); if (q) q.p.org = "akatsuki";
      ak.brought = (ak.brought || []).concat([nm]);
      P(L, nm + " has joined the Akatsuki because of you.", "g");
    } else if (job.id === "cell") {
      ak.cells = (ak.cells || 0) + 1;
      c.ryo += rr(40000, 90000);
      P(L, "All of the smugglers in one more country work for the Akatsuki now, and most of them believe that it is an ordinary merchant.", "e");
    } else {
      P(L, "You hunted people with a bounty for a season, together with " + ak.partner + ". +" + money(pay) + ".", "g");
    }
  });
  setModal(null);
}


/* ---------- terror, bounties, razing ---------- */
export function terrorStrike(game, vid, tid) {
  const { terrorStrike, commit, startBattle, setModal } = game;
  const tg = TERROR.find((x) => x.id === tid);
  /* whoever attacks their own village leaves it. The headband comes first, and the attack when it is on again */
  const now = () => commit((c, L) => {
    if (vid === c.village && !c.rogue && !c.founded) {
      c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0; c.infamy = cl(c.infamy + 35); c.bingo = "B"; c.team = null; c.sensei = null;
      P(L, "You have attacked your own village. You are a missing-nin now, and nobody there is going to forget it.", "e");
    }
  }), then = () => { startBattle(tg.def, { type: "terror", vid, tid }, 0, tg.n + " in " + VILLAGES.find((v) => v.id === vid).name + ". " + tg.d); setModal(null); };
  if (game.c && vid === game.c.village) game.askLeave(now, then); else { now(); then(); }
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
    P(L, "You burned down " + v.name + " with " + nat + ". Nobody lives there anymore. +" + money(loot), "e");
    P(L, "All of the other villages have joined together against you.", "b"); ask("villageGone", c, L, vid, "you");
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
        P(L, "Nobody has ever done this before you. It will always be known under your name.", "e");
        addTitle(c, "Creator of " + l.j);
        newsItem(c, c.name + " has shown a technique that nobody has ever used before: " + l.j + ".", "THE COURTS", true);
      } else {
        const n = (c.world.known[l.j] = (c.world.known[l.j] || 1) + 1);
        const who = c.world.firstUser[l.j] ? c.world.firstUser[l.j].name : org.by;
        learn(c, L, l.j, "After years of it, you have " + l.j + ".");
        P(L, who + " was the first one who could do this. You are the " + (ORDINALS[n - 1] || n + "th").toLowerCase() + ".", "n");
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
  const now = () => commit((c, L) => {
    const v = VILLAGES.find((x) => x.id === vid);
    if (vid === c.village && !c.rogue && !c.founded) { c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0; c.infamy = cl(c.infamy + 40); c.bingo = "S"; c.team = null; c.sensei = null; P(L, "You have attacked your own village. No village will take you in anymore.", "e"); }
    c.raid = { vid, stage: 0 };
    P(L, "You have set out to attack " + v.name + ".", "e");
  }), then = () => setModal("raid");
  if (game.c && vid === game.c.village) game.askLeave(now, then); else { now(); then(); }
}

export function defect(game) {
  const { defect, commit, spend, setModal } = game;
  game.askLeave(() => { commit((c, L) => {
    spend(c); c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0;
    c.infamy = cl(c.infamy + rr(20, 35)); c.bingo = "C"; addTitle(c, "Missing-nin");
    P(L, (hasPlate(c) ? "You scratched through the sign on your headband, and left the village at night." : isEarly(c) ? "You left your clan at night, and told nobody." : "You left the village at night, and told nobody.") + " You are a missing-nin now.", "e");
    if (c.team) { const a = c.team.filter((t) => t.alive); if (a.length) P(L, a[0].name + " followed you to stop you. You won, left " + firstName(a[0].name) + " alive, and went on.", "b"); }
    c.team = null; c.sensei = null;
  }); setModal(null); });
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
    const from = c.village; c.village = vid; c.land = v.land; c.movedY = c.year;
    c.standing = 25; c.team = null; c.sensei = null; c.rule.allies = [];
    if (c.rank > 3) { c.rank = 3; c.rankName = rankLabel(c, 3); }
    P(L, "You left " + oldHome + ", and live in " + (villageExists(c, vid) ? v.name : "the " + v.land) + " now. " + (villageExists(c, vid) ? "You wear its headband, and people do not trust you yet." : "People do not trust you yet."), "e");
    newsItem(c, c.name + " has settled in " + (villageExists(c, vid) ? v.name : "the " + v.land) + " after leaving " + oldHome + ".", "THE COURTS"); ask("movedAway", c, L, from, vid);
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
      c.rogue = false; c.infamy = cl(c.infamy - 40); c.bingo = null; c.bounty = 0; c.price = null; c.rank = 2; c.rankName = rankLabel(c, 2); c.standing = 20; c.pardonedY = c.year;
      const why = best.f >= 1 ? { pardon: "The favors had been counted, every one of them.", debt: "The whole debt had been paid.", cause: "Many of them had seen that you fought at their side." }[best.k] + " " : "";
      P(L, why + "The village has taken you back on probation, because somebody in the Kage's office vouched for you. People do not trust you yet.", "e");
      const txt = c.name + " came home to " + vName2(c.village) + ".";
      chron(c, { cat: "villages", big: true, line: c.name, cause: root || null, txt });
      newsItem(c, c.name + " has been taken back by " + vName2(c.village) + " on probation. " + (best.f >= 1 ? cap(why.trim()) : "Somebody in the Kage's office vouched for them."), "THE VILLAGES", true);
      c.road = null;
    } else P(L, "Your envoy has come back. " + vName2(roadHome(c)) + " does not want you back yet, " + ((c.infamy || 0) >= 60 ? "because too many people there are afraid of you." : best.f <= 0 ? "because you have done nothing for the village since you left." : "and says that you should go on with what you have begun."), "b");
  });
  setModal(null);
}
