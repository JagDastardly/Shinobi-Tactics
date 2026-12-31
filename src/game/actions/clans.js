/* actions/clans */
import { askMask } from "../systems/mask.js";
import { kinFrom } from "../data/kinLooks.js";
import { lookFor, spouseLook } from "../data/looks.js";
import { mendRel } from "../core/clanRel.js";
import { bloodParts } from "../core/made.js";
import { crestOf, crestWord } from "../data/blood.js";
import { depthOf } from "../core/relblood.js";
import { mendEye, someEye } from "../data/ownEyes.js";
import { lift } from "../core/grown.js";
import { newsItem } from "../data/shinobi.js";
import { addTitle } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { vName2 } from "../world/incidents.js";
import { buildClanMembers, isCelestialClan, liveClans } from "../world/village.js";
import { P, cl, learn, pick, power, roll, rr, money, clanName } from "../core/helpers.js";
import { bornClan } from "../clans/ladder.js";
import { KG_KINDS, kgMoves, registerClanKG } from "../clans/founding.js";
import { RAID, courtAct, declare, endWar, proposeLaw, raidBlock, repair, sue, termOpen, like, push } from "../clans/realm.js";
import { askAround, court } from "../systems/matches.js";
import { letGo, meet, meetNew, propose, start, tell } from "../systems/courting.js";
import { endLove } from "../systems/bonds.js";
import { lesson, together } from "../systems/raising.js";
import { favor } from "../systems/favors.js";
import { canPass } from "../core/affinity.js";
import { FOUND_COST, addRelease, build, buyLand, callingBlock, canFound, growBlood, setCalling } from "../systems/clan.js";
import { door } from "../core/growth.js";
import { firstName } from "../core/text.js";
import { jot } from "../systems/peers.js";
import { comer, firstFolk, leastOf, nextCaptain, sendAway, youngOnes } from "../systems/clanlife.js";
import { HUNT, SIEGE_FIGHT, giveIn, huntFightBlock, ruin, siegeBlock, startHunt, stopHunt } from "../systems/ruin.js";

export function resolveSpoils(game, kind) {
  const { resolveSpoils, commit, setModal } = game;
  commit((c, L) => {
    const sp = c.spoils; if (!sp) return;
    if (kind === "execute") {
      if (c.clanHeads && c.clanHeads[sp.clan]) c.clanHeads[sp.clan] = clanName(roll(50) ? "m" : "f", sp.clan);
      c.kills += 1; c.infamy = cl(c.infamy + 18); c.standing = cl(c.standing + 6);
      addTitle(c, "Beat the " + sp.clan); like(c, sp.clan, -45); push(c, sp.clan, -6);
      P(L, "You had " + sp.leader + " killed in front of both clans. The " + sp.clan + " have chosen a new head, who was standing in the front row.", "e");
      newsItem(c, sp.leader + ", head of the " + sp.clan + ", was executed by " + c.name + " after " + sp.war + ".", "OBITUARIES", true);
    }
    if (kind === "torture") {
      c.infamy = cl(c.infamy + 28); c.standing = cl(c.standing - 6);
      { const n = rr(120, 320) * 1000; c.ryo += n; like(c, sp.clan, -40); push(c, sp.clan, -8);
      P(L, "You had " + sp.leader + " tortured for eleven days, and learned where the " + sp.clan + " had buried their money. It was " + money(n) + ".", "b"); }
      newsItem(c, "The " + sp.clan + " have lost most of their money. " + sp.leader + " was tortured for eleven days until it was found.", "OBITUARIES", true);
    }
    if (kind === "absorb") {
      if (!c.rule.allies.includes(sp.clan)) c.rule.allies.push(sp.clan);
      c.standing = cl(c.standing + 12);
      if (c.vil) c.vil.shinobi += rr(80, 220);
      like(c, sp.clan, 45); { const r = ruin(c); r.under = (r.under || []).filter((n) => n !== sp.clan).concat([sp.clan]); }
      P(L, "You let " + sp.leader + " live, and the " + sp.clan + " serve you now. They fight for you, and pay you every year.", "g");
      newsItem(c, "The " + sp.clan + " have promised to serve the " + c.clan + ". " + c.name + " commands both.", "THE COURTS", true);
    }
    if (kind === "spare") {
      c.standing = cl(c.standing + 16); c.infamy = cl(c.infamy - 10);
      like(c, sp.clan, 30);
      P(L, "You let " + sp.leader + " and the other prisoners go home. Some of your own people say that you have wasted the war.", "g");
      newsItem(c, c.name + " has let " + sp.leader + " and the other prisoners of the " + sp.clan + " go home. Nobody else has done that in this war.", "THE COURTS", true);
    }
    c.spoils = null;
  });
  setModal(null);
}


/* ---------- anbu ---------- */
/* the question comes as a decision (systems/mask.js) */
export function joinAnbu(game) { game.commit((c) => { askMask(c); }); game.setModal(null); }

/* ---------- found your own clan ---------- */
/* d: { name, blood, kind, power, good: [stat, stat], crest, color, iris } */
export function foundClan(game, d) {
  const { commit, spend, setModal } = game;
  commit((c, L) => {
    if (!canFound(c) || !door(c, L, "blood")) return;
    spend(c);
    const kind = KG_KINDS.find((k) => k.id === d.kind) || KG_KINDS[0];
    const power = kind.powers.find((x) => x.id === d.power) || kind.powers[0];
    const tidy = (t) => (t || "").trim().replace(/[^A-Za-z'\- ]/g, "").trim();
    const clanName = tidy(d.name) || "Kagemori";
    const abil = tidy(d.blood) || (clanName + " " + pick(kind.verbs));
    const good = (d.good || []).filter((k, i, a) => k && a.indexOf(k) === i).slice(0, 2); if (good.length < 2) [kind.stat, "con", "cha"].forEach((k) => { if (good.length < 2 && !good.includes(k)) good.push(k); });
    c.myClan = {
      name: clanName, founded: c.year, land: c.founded ? c.founded.land : c.land, good, crest: crestWord(crestOf(d.crest)), kin: kinFrom(lookFor(c), c.spouse ? spouseLook(c) : null),
      kg: { name: abil, kind: kind.id, power: power.id, color: d.color || kind.color, stage: 0, cost: power.cost, ways: [], ...bloodParts({ v: 2, ...d, cost: d.cost || power.cost }, kind.id), iris: d.iris || "petal", ...(kind.dojutsu ? { eye: mendEye(d.eye || { ...someEye() }) } : {}), ...foundRel(c, d, kind.id), look: d.look || null },
      members: buildClanMembers(clanName).slice(1),
      heirs: 0,
    };
    c.ryo -= FOUND_COST;
    registerClanKG(c);
    if (c.myClan.kg.rel) c.blood = { ...(c.blood || {}), [c.myClan.kg.rel]: depthOf(c, c.myClan.kg.rel) }; c.clan = clanName; c.kg = abil; c.family = clanName;
    if (!c.clanMembers) c.clanMembers = {};
    c.clanMembers[clanName] = c.myClan.members; firstFolk(c);
    if (!c.clanHeads) c.clanHeads = {};
    c.clanHeads[clanName] = c.name;
    const first = kgMoves(c.myClan.kg)[0];
    learn(c, L, first.name, "This is the first technique of your family. Nobody else can do it.");
    addTitle(c, "Founder of the " + clanName);
    c.standing = cl(c.standing + 12);
    P(L, "You founded the " + clanName + ". Its bloodline is called " + abil + ", and " + power.n + ". " + (c.myClan.kg.rel ? "Your children will be born with " + c.myClan.kg.rel + " as well." : "Your children will be born with it."), "e");
    newsItem(c, "A new bloodline has appeared in " + (c.founded ? c.founded.name : vName2(c.village)) + ". " + c.name + " calls it " + abil + ", and the new clan the " + clanName + ".", "THE VILLAGES", true);
  });
  setModal("myclan");
}
/* what a founder can give to a family: what they have themselves, two releases at most, and a kekkei genkai if they have one */
function foundRel(c, d, kind) { const rel = canPass(c).includes(d.rel) ? d.rel : null, r = mendRel({ nats: (d.nats || []).filter((n) => (c.natures || []).includes(n)), rel }, 0, kind); return { ...r, hold: Object.fromEntries(r.nats.map((n) => [n, 0])) }; }
/* one thing done to the land, the blood or the name */
export function landAct(game, kind, arg) { game.commit((c, L) => { if (kind === "buy") buyLand(c, L); if (kind === "build") build(c, L, arg); if (kind === "grow") growBlood(c, L, arg); if (kind === "calling") setCalling(c, L, arg); if (kind === "repair") repair(c, L, arg); if (kind === "release") addRelease(c, L, arg); }); }
/* between clans: systems in clans/realm.js. Each of these takes some of your year, if it happens at all */
export function clanDo(game, kind, a, b) { game.commit((c, L) => { const did = kind === "court" ? courtAct(c, L, a, b) : kind === "declare" ? declare(c, L, a) : kind === "sue" ? sue(c, L) : kind === "terms" ? termOpen(c, a) && endWar(c, L, "won", a) : kind === "law" ? proposeLaw(c, L, a) : kind === "hunt" ? startHunt(c, L, a) : false; if (kind === "unhunt") stopHunt(c, L); if (kind === "yield") giveIn(c, L); if (did) game.spend(c, "duty"); }); }
export function clanRaid(game) { const { c, startBattle, setModal } = game; if (!c.clanWar || c.actions < 1 || raidBlock(c)) return; setModal(null); startBattle(...RAID(c)); }
export function ruinFight(game, kind) { const { c, startBattle, setModal } = game; if (c.actions < 1 || (kind === "end" ? huntFightBlock(c) : siegeBlock(c))) return; setModal(null); startBattle(...(kind === "end" ? HUNT(c) : SIEGE_FIGHT(c))); }
export function familyDo(game, kind, a, b) { game.commit((c, L) => { if (kind === "ask") { askAround(c); return; } /* courting: systems/courting.js. What costs time takes it there */ if (WOO[kind]) { WOO[kind](c, L, a); return; } if (kind === "tutor") { lesson(c, L, a, b, true); return; } if (kind === "favor") { const n = c.actions; if (n > 0) { game.spend(c, "people"); if (!favor(c, L, a)) c.actions = n; } return; } const did = kind === "court" ? court(c, L, a) : kind === "lesson" ? lesson(c, L, a, b, false) : kind === "together" ? (together(c, L, a), true) : false; if (did) game.spend(c, "people"); }); }

const WOO = { woo: (c, L, n) => start(c, L, n), day: (c) => meet(c), place: (c, L, k) => meetNew(c, k), tell: (c) => tell(c), propose: (c) => propose(c), letgo: (c, L) => (c.crush ? endLove(c, L) : letGo(c, L)), who: (c, L, g) => { c.wooG = g || null; } };

/* serving the house you were born into */
export function bornClanAct(game, kind) {
  const { bornClanAct, commit, spend, startBattle, setModal } = game;
  commit((c, L) => {
    spend(c);
    if (!bornClan(c) || isCelestialClan(c)) return;
    if (c.age < 6) { P(L, "You are " + c.age + ". The elders do not listen to anybody who is so young.", "n"); return; }
    if (c.clanStanding === undefined) c.clanStanding = 5;
    if (!c.clanRole) c.clanRole = "Untested";
    const roster = (c.clanMembers && c.clanMembers[c.clan]) || [];
    if (kind === "serve") {
      const g = rr(4, 9) + Math.round(c.stats.int / 25);
      c.clanStanding = cl(c.clanStanding + g);
      P(L, pick([
        "You did the work for the clan that nobody else wanted: escorts, patrols and funerals. The elders have noticed it.",
        "You did the work that the older ones had refused, and did not complain about it. The elders have asked for you by name since then.",
        "You went to every meeting of the clan, and listened. What you did say was right, and the elders have noticed it.",
      ]) + " Standing in the " + c.clan + " is " + c.clanStanding + ".", "g");
    } else if (kind === "prove") {
      const odds = cl(30 + (power(c) - 45) * 1.3 + c.clanStanding * 0.3, 6, 92);
      if (roll(odds)) {
        const g = rr(9, 16);
        c.clanStanding = cl(c.clanStanding + g); c.standing = cl(c.standing + 2);
        P(L, "You did a mission for the clan, and it went well. +" + g + " standing in the clan.", "e");
      } else {
        c.clanStanding = cl(c.clanStanding - rr(3, 7)); c.health = cl(c.health - rr(6, 15));
        P(L, "You did a mission for the clan, and it went wrong. The elders are not happy with you.", "b");
      }
    } else if (kind === "elders") {
      const odds = cl(24 + c.stats.int * 0.5 + c.clanStanding * 0.25, 5, 88);
      if (roll(odds)) {
        c.clanStanding = cl(c.clanStanding + rr(6, 12)); c.stats.int = cl(c.stats.int + 1);
        P(L, "You asked the elders for something, and they agreed.", "g");
      } else P(L, "You asked the elders for something, and they refused, because you are too young.", "b");
    } else if (kind === "challenge") {
      const caps = roster.filter((m) => m.alive && m.role === "War Captain");
      const target = caps.sort((a2, b2) => (b2.pw || 0) - (a2.pw || 0))[0];
      if (!target) { P(L, "There is no captain to challenge.", "n"); return; }
      startBattle("hunter", { type: "clanchallenge", name: target.name }, 0,
        "You challenged " + target.name + " to a fight in front of the whole clan.",
        { name: target.name, title: "War Captain of the " + c.clan });
    }
  });
  if (kind !== "challenge") setModal(null);
}

export function clanAct(game, kind, arg) {
  const { clanAct, commit, spend, CLAN_DOCTRINES } = game;
  commit((c, L) => {
    spend(c);
    const mc = c.myClan; if (!mc) return;
    if (!mc.members) mc.members = [];
    const live = mc.members.filter((m) => m.alive);
    if (kind === "recruit") {
      const cost = 40000 + live.length * 6000;
      if (c.ryo < cost) { P(L, "You cannot pay for the intake this year.", "b"); return; }
      c.ryo -= cost;
      const n = rr(2, 4), who = Array.from({ length: n }, () => comer(c));
      P(L, ["", "", "Two", "Three", "Four"][n] + " people joined the clan this year, and carry its name now: " + joinList(who.map((m) => firstName(m.name) + ", " + m.from)) + ".", "g");
    } else if (kind === "train") {
      const raised = youngOnes(c);
      if (!raised.length) { P(L, "Nobody in the clan is young enough to be trained by you at the moment.", "n"); return; }
      raised.forEach((m) => {
        lift(m, rr(6, 14), m.age || 26, { clan: 1, by: power(c) }); m.rel = cl((m.rel || 36) + 5);
        if (!(m.log || []).some((x) => x.k === "taught" && x.y >= c.year - 3)) jot(c, m, "was trained by " + c.name, "taught");
      });
      c.clanMembers[mc.name] = mc.members;
      c.stats.int = cl(c.stats.int + 1);
      P(L, "You trained the young ones of the clan yourself this year. " + joinList(raised.map((m) => firstName(m.name))) + (raised.length > 1 ? " have" : " has") + " become better.", "g");
    } else if (kind === "captain") {
      const best = nextCaptain(c);
      if (!best) { P(L, "None of your Warriors has enough experience for that yet.", "b"); return; }
      best.role = "War Captain"; best.rel = cl((best.rel || 40) + 12); jot(c, best, "was made a War Captain of the clan by " + c.name, "rank");
      c.standing = cl(c.standing + 2);
      P(L, best.name + " is a War Captain of the " + mc.name + " now, and had wanted it for years.", "g");
    } else if (kind === "doctrine") {
      const d = CLAN_DOCTRINES.find((x) => x.id === arg) || CLAN_DOCTRINES[0];
      if (callingBlock(c)) return; mc.doctrine = d.id; mc.called = c.name + c.birthYear;
      P(L, "The " + mc.name + " is " + d.n.toLowerCase() + " from today. " + d.d, "e");
      newsItem(c, "The " + mc.name + " is now " + d.n.toLowerCase() + ".", "THE COURTS");
    } else if (kind === "marry") {
      const others = liveClans(c).filter((x) => x !== mc.name && x !== c.clan);
      if (!others.length) { P(L, "There is no clan left into which somebody could marry.", "n"); return; }
      const other = pick(others);
      if (roll(cl(40 + c.standing * 0.4, 10, 92))) {
        mc.ties = (mc.ties || []).concat([other]);
        if (!c.rule.allies.includes(other)) c.rule.allies.push(other);
        c.standing = cl(c.standing + 6); c.ryo += rr(40000, 120000);
        P(L, "Somebody from the " + mc.name + " is going to marry somebody from the " + other + ". The heads of both clans have agreed to it.", "g");
        newsItem(c, "The " + mc.name + " and the " + other + " are allies now, because of a wedding.", "NOTICES", true);
      } else P(L, "The " + other + " refused the wedding, and told everybody about it.", "b");
    } else if (kind === "exile") {
      const weak = leastOf(c);
      if (!weak) { P(L, "There is nobody you want to send away.", "n"); return; }
      sendAway(c, weak);
      c.infamy = cl(c.infamy + 4); c.standing = cl(c.standing - 3);
      P(L, weak.name + " has been thrown out of the " + mc.name + ". " + (weak.g === "f" ? "She" : "He") + " has left the village, and may join your enemies. Your standing has suffered.", "b");
      newsItem(c, "The " + mc.name + " has thrown somebody out of the clan. The clan does not say why.", "NOTICES");
    }
  });
}

