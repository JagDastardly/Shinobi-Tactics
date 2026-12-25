/* actions/clans */
import { lift } from "../core/grown.js";
import { TT, freshName, newsItem } from "../data/shinobi.js";
import { addTitle } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { vName2 } from "../world/incidents.js";
import { buildClanMembers, isCelestialClan, liveClans } from "../world/village.js";
import { ANBU_MASKS } from "../data/changelog.js";
import { WANDERING } from "../data/lore.js";
import { P, cl, givenName, learn, pick, power, roll, rr, money } from "../core/helpers.js";
import { bornClan } from "../clans/ladder.js";
import { KG_KINDS, kgMoves, registerClanKG } from "../clans/founding.js";
import { RAID, courtAct, declare, endWar, proposeLaw, raidBlock, repair, sue, termOpen, like, push } from "../clans/realm.js";
import { askAround, court } from "../systems/matches.js";
import { lesson, together } from "../systems/raising.js";
import { favour } from "../systems/favours.js";
import { FOUND_COST, addRelease, build, buyLand, callingBlock, canFound, growBlood } from "../systems/clan.js";
import { door } from "../core/growth.js";
import { HUNT, SIEGE_FIGHT, giveIn, huntFightBlock, ruin, siegeBlock, startHunt, stopHunt } from "../systems/ruin.js";

export function resolveSpoils(game, kind) {
  const { resolveSpoils, commit, setModal } = game;
  commit((c, L) => {
    const sp = c.spoils; if (!sp) return;
    if (kind === "execute") {
      if (c.clanHeads && c.clanHeads[sp.clan]) c.clanHeads[sp.clan] = givenName(roll(50) ? "m" : "f") + " " + sp.clan;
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
export function joinAnbu(game) {
  const { joinAnbu, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c);
    const prodigy = c.age < 14;
    const ch = cl(32 + (power(c) - 38) * 2 + c.standing * 0.25 - (prodigy ? 10 : 0), 5, 92);
    if (roll(ch)) {
      const mask = pick(ANBU_MASKS.filter((m) => true));
      const alias = givenName(c.gender);
      c.anbu = { code: mask, alias, missions: 0, captain: false, commander: false, squad: rr(2, 9), joined: c.age };
      addTitle(c, TT(c, "anbuName") + ": " + mask);
      P(L, "A porcelain " + mask.toLowerCase() + " mask was left on your pillow with no note, and a single name written under it that is not yours: " + alias + ". You are " + mask + " of Squad " + c.anbu.squad + " now, and the name your parents gave you does not get used on duty.", "e");
      if (prodigy) { P(L, "You are " + c.age + ". Nobody that young has been taken in living memory, and the older operatives have noticed.", "e"); newsItem(c, "An operative younger than any on record has been sworn into " + TT(c, "anbuName") + "."); }
    } else P(L, TT(c, "anbuName") + " watched you for a year and passed. No explanation given.", "b");
  });
  setModal(null);
}

/* ---------- found your own clan ---------- */
/* d: { name, blood, kind, power, good: [stat, stat], crest, colour, iris } */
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
      name: clanName, founded: c.year, land: c.founded ? c.founded.land : c.land, good, crest: d.crest || "moon",
      kg: { name: abil, kind: kind.id, power: power.id, colour: d.colour || kind.colour, stage: 0, cost: power.cost, ways: [], iris: d.iris || "petal", nats: (d.nats || []).filter((n) => (c.natures || []).includes(n)).slice(0, 1), look: d.look || null },
      members: buildClanMembers(clanName).map((m, i) => (i === 0 ? { ...m, name: c.name, role: "Clan Head" } : m)),
      heirs: 0,
    };
    c.ryo -= FOUND_COST;
    registerClanKG(c);
    c.clan = clanName; c.kg = abil; c.family = clanName;
    if (!c.clanMembers) c.clanMembers = {};
    c.clanMembers[clanName] = c.myClan.members;
    if (!c.clanHeads) c.clanHeads = {};
    c.clanHeads[clanName] = c.name;
    const first = kgMoves(c.myClan.kg)[0];
    learn(c, L, first.name, "The bloodline answered. You can do " + first.name + " and nobody else alive can.");
    addTitle(c, "Founder of the " + clanName);
    c.standing = cl(c.standing + 12);
    P(L, "You founded the " + clanName + ". What runs in you now: " + abil + ": " + power.n + ", and it is yours to pass on. Your children will have what you had to build.", "e");
    newsItem(c, "A bloodline nobody has recorded before has appeared in " + (c.founded ? c.founded.name : vName2(c.village)) + ". " + c.name + " is calling it " + abil + ", and calling the house the " + clanName + ".", "THE VILLAGES", true);
  });
  setModal("myclan");
}
/* one thing done to the land, the blood or the name */
export function landAct(game, kind, arg) { game.commit((c, L) => { if (kind === "buy") buyLand(c, L); if (kind === "build") build(c, L, arg); if (kind === "grow") growBlood(c, L, arg); if (kind === "repair") repair(c, L, arg); if (kind === "release") addRelease(c, L, arg); }); }
/* between clans: systems in clans/realm.js. Each of these takes some of your year, if it happens at all */
export function clanDo(game, kind, a, b) { game.commit((c, L) => { const did = kind === "court" ? courtAct(c, L, a, b) : kind === "declare" ? declare(c, L, a) : kind === "sue" ? sue(c, L) : kind === "terms" ? termOpen(c, a) && endWar(c, L, "won", a) : kind === "law" ? proposeLaw(c, L, a) : kind === "hunt" ? startHunt(c, L, a) : false; if (kind === "unhunt") stopHunt(c, L); if (kind === "yield") giveIn(c, L); if (did) game.spend(c, "duty"); }); }
export function clanRaid(game) { const { c, startBattle, setModal } = game; if (!c.clanWar || c.actions < 1 || raidBlock(c)) return; setModal(null); startBattle(...RAID(c)); }
export function ruinFight(game, kind) { const { c, startBattle, setModal } = game; if (c.actions < 1 || (kind === "end" ? huntFightBlock(c) : siegeBlock(c))) return; setModal(null); startBattle(...(kind === "end" ? HUNT(c) : SIEGE_FIGHT(c))); }
export function familyDo(game, kind, a, b) { game.commit((c, L) => { if (kind === "ask") { askAround(c); return; } if (kind === "tutor") { lesson(c, L, a, b, true); return; } if (kind === "favour") { const n = c.actions; if (n > 0) { game.spend(c, "people"); if (!favour(c, L, a)) c.actions = n; } return; } const did = kind === "court" ? court(c, L, a) : kind === "lesson" ? lesson(c, L, a, b, false) : kind === "together" ? (together(c, L, a), true) : false; if (did) game.spend(c, "people"); }); }

/* serving the house you were born into */
export function bornClanAct(game, kind) {
  const { bornClanAct, commit, spend, startBattle, setModal } = game;
  commit((c, L) => {
    spend(c);
    if (!bornClan(c) || isCelestialClan(c)) return;
    if (c.age < 6) { P(L, "You are " + c.age + ". The elders are not taking cases from you.", "n"); return; }
    if (c.clanStanding === undefined) c.clanStanding = 5;
    if (!c.clanRole) c.clanRole = "Untested";
    const roster = (c.clanMembers && c.clanMembers[c.clan]) || [];
    if (kind === "serve") {
      const g = rr(4, 9) + Math.round(c.stats.int / 25);
      c.clanStanding = cl(c.clanStanding + g);
      P(L, pick([
        "You spent the year on work the house needed and nobody wanted: escorts, patrols, the funerals. The elders noticed who kept turning up.",
        "You took the jobs the older ones refused and did them without complaining about it once. The elders asked for you by name afterwards.",
        "You sat through every council meeting you were allowed into and said almost nothing. What you did say was right.",
      ]) + " Standing in the " + c.clan + " is " + c.clanStanding + ".", "g");
    } else if (kind === "prove") {
      const odds = cl(30 + (power(c) - 45) * 1.3 + c.clanStanding * 0.3, 6, 92);
      if (roll(odds)) {
        const g = rr(9, 16);
        c.clanStanding = cl(c.clanStanding + g); c.standing = cl(c.standing + 2);
        P(L, "You took a contract in the clan's name and came back with it done. They are talking about you in the hall. +" + g + " standing in the house.", "e");
      } else {
        c.clanStanding = cl(c.clanStanding - rr(3, 7)); c.health = cl(c.health - rr(6, 15));
        P(L, "You went out in the clan's name and came back short. The elders were not pleased.", "b");
      }
    } else if (kind === "elders") {
      const odds = cl(24 + c.stats.int * 0.5 + c.clanStanding * 0.25, 5, 88);
      if (roll(odds)) {
        c.clanStanding = cl(c.clanStanding + rr(6, 12)); c.stats.int = cl(c.stats.int + 1);
        P(L, "You put a case to the elders and they took it. One of them asked afterwards who taught you to argue like that.", "g");
      } else P(L, "The elders heard you out and did the opposite. You are young and they have said so.", "b");
    } else if (kind === "challenge") {
      const caps = roster.filter((m) => m.alive && m.role === "War Captain");
      const target = caps.sort((a2, b2) => (b2.pw || 0) - (a2.pw || 0))[0];
      if (!target) { P(L, "There is no captain to challenge.", "n"); return; }
      startBattle("hunter", { type: "clanchallenge", name: target.name }, 0,
        "You called " + target.name + " out in front of the house. They did not look surprised.",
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
      const n = rr(2, 4);
      for (let i = 0; i < n; i++) mc.members.push({ name: freshName(c, mc.name), role: "Untested", alive: true, pw: rr(14, 30) });
      c.clanMembers[mc.name] = mc.members;
      P(L, n + " came in this year: orphans, second sons, people with nowhere else. They carry the " + mc.name + " name now.", "g");
    } else if (kind === "train") {
      const raised = live.filter((m) => m.role === "Untested" || m.role === "Blooded").slice(0, 4);
      if (!raised.length) { P(L, "There is nobody left to bring on.", "n"); return; }
      raised.forEach((m) => {
        lift(m, rr(6, 14), m.age || 26, { clan: 1, by: power(c) });
        if (m.role === "Untested" && m.pw > 34) m.role = "Blooded";
        else if (m.role === "Blooded" && m.pw > 52) m.role = "Warrior";
      });
      c.clanMembers[mc.name] = mc.members;
      c.stats.int = cl(c.stats.int + 1);
      P(L, "You took the young ones yourself this year. " + joinList(raised.slice(0, 3).map((m) => m.name)) + (raised.length > 3 ? " and others" : "") + " are further along than they were.", "g");
    } else if (kind === "captain") {
      const best = live.filter((m) => m.role === "Warrior").sort((a2, b2) => (b2.pw || 0) - (a2.pw || 0))[0];
      if (!best) { P(L, "You have no warriors seasoned enough to raise.", "b"); return; }
      best.role = "War Captain";
      c.clanMembers[mc.name] = mc.members;
      c.standing = cl(c.standing + 2);
      P(L, best.name + " is a War Captain of the " + mc.name + " from today. They have wanted it for years and never asked.", "g");
    } else if (kind === "doctrine") {
      const d = CLAN_DOCTRINES.find((x) => x.id === arg) || CLAN_DOCTRINES[0];
      if (callingBlock(c)) return; mc.doctrine = d.id; mc.called = c.name + c.birthYear;
      P(L, "The " + mc.name + " is " + d.n.toLowerCase() + " from today. " + d.d, "e");
      newsItem(c, "The " + mc.name + " has declared itself " + d.n.toLowerCase() + ". Every house in the country has an opinion about it.", "THE COURTS");
    } else if (kind === "marry") {
      const others = liveClans(c).filter((x) => x !== mc.name && x !== c.clan);
      if (!others.length) { P(L, "There is nobody left worth marrying into.", "n"); return; }
      const other = pick(others);
      if (roll(cl(40 + c.standing * 0.4, 10, 92))) {
        mc.ties = (mc.ties || []).concat([other]);
        if (!c.rule.allies.includes(other)) c.rule.allies.push(other);
        c.standing = cl(c.standing + 6); c.ryo += rr(40000, 120000);
        P(L, "A marriage has been arranged between the " + mc.name + " and the " + other + ". Neither of them had to like it and both of them signed.", "g");
        newsItem(c, "The " + mc.name + " and the " + other + " have tied their houses together by marriage. They are allied.", "NOTICES", true);
      } else P(L, "The " + other + " declined the match politely and made sure the refusal was public.", "b");
    } else if (kind === "exile") {
      const weak = live.filter((m) => m.role === "Untested").sort((a2, b2) => (a2.pw || 0) - (b2.pw || 0))[0];
      if (!weak) { P(L, "There is nobody you are willing to put out.", "n"); return; }
      mc.members = mc.members.filter((m) => m !== weak);
      c.clanMembers[mc.name] = mc.members;
      c.infamy = cl(c.infamy + 4); c.standing = cl(c.standing - 3);
      P(L, weak.name + " has been put out of the " + mc.name + ". They took the name off and walked, and somebody will find them useful.", "b");
      newsItem(c, "The " + mc.name + " has struck a name off its roll. Nobody in the house will say which offence it was.", "NOTICES");
    }
  });
}

export function recruitClan(game) {
  const { recruitClan, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c);
    const avail = WANDERING.filter((x) => !c.coalition.includes(x));
    if (!avail.length) { P(L, "Every clan you know of has already answered."); return; }
    const clan = pick(avail);
    if (roll(cl(35 + power(c) * 0.5 + c.stats.int * 0.3 - c.coalition.length * 6 + (c.ryo > 300000 ? 12 : 0), 5, 92))) { c.coalition.push(clan); c.ryo = Math.max(0, c.ryo - 40000); P(L, "The " + clan + " clan agreed to stand with you. " + c.coalition.length + " of 3.", "e"); }
    else P(L, "The " + clan + " clan heard you out and refused. Old grudges run deep.", "b");
  });
  setModal(null);
}
