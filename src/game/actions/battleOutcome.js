/* What a finished fight changes */
import { hidden } from "../data/looks.js";
import { QUESTS } from "../tactics/field.js";
import { spoils } from "../systems/spoils.js";
import { provingDone, stairFoe, stairLevel } from "../systems/proving.js";
import { chuninFought } from "../systems/exams.js";
import { BEASTS, VILLAGES } from "../data/villages.js";
import { MOVES } from "../data/jutsu.js";
import { NAMED, TT, eraOf, freshName, killFeat, killNamed, newsItem, setClanHead } from "../data/shinobi.js";
import { TERROR, canBurnVillage, champsLeft, hasDestructive, isDead, namedVillage, news } from "../world/named.js";
import { namedAge, summitReport } from "../world/calendar.js";
import { summitLive } from "../law/summit.js";
import { isAkatsukiId, namedRank, vaultAdmit, vaultResolve } from "../law/vault.js";
import { ironNations } from "../law/scales.js";
import { chron, missionStake } from "../world/chronicle.js";
import { landPayMult } from "../world/lands.js";
import { akaLeader, clearName } from "../world/organisations.js";
import { injure } from "../life/wholelife.js";
import { battleFront } from "../war/warroom.js";
import { beatenOffer } from "../clans/clanwar.js";
import { addTitle, buildLine, cap, handOverSeat, kageOrdinal, kageWordFor, namedName } from "../world/kagelines.js";
import { focusFoe, joinList, knockFoeOut, liveFoes, lowerName } from "../war/greatwars.js";
import { claimBeast, homeName, revealBeast, vName2 } from "../world/incidents.js";
import { initVillage } from "../world/village.js";
import { ANBU_OPS } from "../data/changelog.js";
import { P, STAT_KEYS, cl, learn, money, pick, power, randName, roll, rr } from "../core/helpers.js";
import { copyable, eyeBattle, vNameOf, wayFinish, wayTick } from "../powers/eyes.js";
import { madaraBeat, madaraTick } from "../story/madara.js";
import { fieldDuelResult } from "../war/field.js";
import { patrolPick } from "../adventure/patrol.js";
import { folkDone, folkReq } from "../life/folk.js";
import { hitFinish, stageLvl } from "../adventure/strikes.js";
import { CANON_MISSIONS } from "../data/missions.js";
import { door } from "../core/growth.js";
import { raidDone } from "../clans/realm.js";
import { battleNote } from "../systems/nature.js";
import { lucky, unlucky } from "../core/luck.js";
import { act as doAffair } from "../systems/affairs.js";
import { holds } from "../systems/nindo.js";
import { deadly } from "./battle.js";
import { feudFought } from "../systems/feud.js";
import { fallen, dies, ownBeaten } from "../systems/cellScenes.js";
import { fought, warm, wrong } from "../systems/cell.js";
import { circle } from "../systems/party.js";
import { beaten } from "../systems/beaten.js";

/* the teammates who were there for it */
const hereWith = (c, b) => { const n = b.units ? b.units.filter((u) => u.team === "p" && !u.hero).map((u) => u.name) : b.ally ? [b.ally.n] : []; return circle(c).map((m) => m.p).filter((p) => n.includes(p.name)); };
export function finishBattle(game) {
  const { finishBattle, bt, commit, spend, availableJutsu, die, endWar, setModal, startBattle, removeFromRoll,
    ATROCITIES, V, stageInvestiture, killedBy, finishExam, setQuest, setC, setBt } = game;
  const b = bt; const ctx = b.ctx;
  if (ctx.type === "proving") {
    commit((c, L) => { provingDone(c, L, b); });
    const up = ctx.kind === "stair" && b.win ? ctx.n + 1 : null;
    setBt(null);
    if (up) setTimeout(() => startBattle(stairFoe(up), { type: "proving", kind: "stair", n: up, lvl: stairLevel(up), rules: { solo: true } }, 0, "Step " + up + ".", null, b.p), 40);
    else setTimeout(() => setModal("proving"), 60);
    return;
  }
  commit((c, L) => {
    const kills0 = c.kills || 0; battleNote(c, b); fought(c, L, b, ctx); if (b.shielded) { const q = circle(c).map((m) => m.p).find((x) => x.name === b.shielded); if (q) fallen(c, L, q, ctx.story ? ctx.story.t : "a fight that was yours", "lost"); }
    if (c.guardBattles > 0) c.guardBattles -= 1;
    /* on the board there is more than one way for it to end */
    const alive1 = b.win && b.mode === "grid" && b.e && b.e.bound, away = b.win && b.how && b.e && b.e.left;
    if (b.caught && b.win && ["mission", "crime", "bounty"].includes(ctx.type)) { const pay = b.caught * rr(9000, 22000); c.ryo += pay; P(L, (b.caught === 1 ? "One of them was" : b.caught + " of them were") + " handed over alive. The bounty office pays for that. +" + money(pay), "g"); }
    if (b.leftBehind && b.leftBehind.length) { b.leftBehind.forEach((n) => { const t = circle(c).map((m) => m.p).find((x) => x.name === n); if (t) { warm(c, t, -rr(12, 20)); wrong(c, t, "left"); if (roll(22)) dies(c, L, t, "where you left them", "left"); else t.hurtY = c.year; } }); P(L, "You left " + joinList(b.leftBehind) + " on the ground. " + (b.leftBehind.some((n) => (c.team || []).some((x) => x.name === n && x.alive === false)) ? "Not everybody got home." : "They got themselves home."), "b"); }
    if (b.brought) { const t = (c.team || []).find((x) => x.name === b.brought); if (t) t.rel = cl((t.rel || 50) + rr(8, 14)); P(L, "You carried " + b.brought + " the whole way back.", "g"); }
    if (ctx.type === "mission" || ctx.type === "crime") {
      spend(c);
      if (b.win) {
        const pay = Math.round(rr(ctx.story.pay[0], ctx.story.pay[1]) * (ctx.type === "mission" ? landPayMult(c) : 1));
        c.ryo += pay; c.wins += 1; if (!alive1 && !away) c.kills += 1;
        const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + rr(2, 4));
        c.health = cl(c.health - rr(3, 12));
        if (ctx.type === "mission") { const here = hereWith(c, b), hurt = here.filter((p) => b.units && b.units.some((u) => u.name === p.name && u.down)); if (here.length && ctx.story && roll(hurt.length ? 34 : ["A", "S"].includes(ctx.key) ? 6 : 0)) fallen(c, L, pick(hurt.length ? hurt : here), ctx.story.t, "job"); c.missions += 1; if (ctx.key === "S") c.sMissions += 1; c.standing = cl(c.standing + (ctx.key === "S" ? 16 : ctx.key === "A" ? 11 : ctx.key === "B" ? 7 : 4)); if (ctx.story && ctx.story.stake) missionStake(c, L, ctx.story, true); }
        else {
          const inf = ctx.key === "High" ? 22 : ctx.key === "Mid" ? 12 : 5; c.infamy = cl(c.infamy + (hidden(c.look) ? Math.ceil(inf * 0.6) : inf)); if (hidden(c.look)) P(L, "Nobody there could describe your face. Only the mask.", "n");
          /* the work gets into the paper whether you want it there or not */
          if (roll(55)) newsItem(c, pick([
            "A " + String(ctx.key).toLowerCase() + "-risk contract in the " + ((VILLAGES.find((v) => v.id === c.village) || {}).land || "border country") + " ended with no witnesses.",
            "Somebody has been taking work no village would sign off on. The description matches a name in the book" + (c.epithet ? ": they are saying " + c.epithet + "." : "."),
            (c.epithet ? cap(c.epithet) : "A missing-nin") + " has been placed at the scene. The bounty has not been raised yet.",
          ]), "BINGO BOOK");
        }
        P(L, ctx.story.t + (away ? ": done. " + QUESTS[b.how].done + ", and " + b.e.name + " can explain that to somebody. +" : alive1 ? ": done. " + b.e.name + " walked back in front of you with their hands tied. +" : b.quest && b.quest.k === "protect" ? ": done. " + b.quest.name + " is alive, and " + b.e.name + " is down. +" : ": done. " + b.e.name + " is down and the field is quiet. +") + money(pay) + (ctx.key === "S" ? " The tower will remember this one." : ""), "g");
        if (ctx.beastId) {
          const bd = BEASTS.find((x) => x.id === ctx.beastId);
          c.beastsSealed.push(bd.name); c.infamy = cl(c.infamy + 10);
          claimBeast(c, bd.id); revealBeast(c, bd.id);
          if (!c.beast && door(c, L, "beast")) { c.beast = { id: bd.id, name: bd.name, tails: bd.tails, nat: bd.nat, stage: 1, rel: 5 }; learn(c, L, "Version One Cloak"); P(L, "You beat " + bd.name + " down and sealed it into yourself. It is furious.", "e"); }
          else { c.stats.cha = cl(c.stats.cha + rr(5, 10)); P(L, "You sealed " + bd.name + " into a vessel of your own making.", "e"); }
          if (c.beastsSealed.length >= 5 && !c.sixPaths && door(c, L, "six", c.refused && c.refused.six)) { c.sixPaths = true; addTitle(c, "Six Paths"); learn(c, L, "Six Paths Sage Mode"); P(L, "Holding that many beasts changed what you are. Markings spread across your body.", "e"); }
        }
        if (lucky(c, 28)) { const o = availableJutsu(c); if (o.length) learn(c, L, pick(o), "You copied something off " + b.e.name + " mid-fight: " + o[0] + "."); }
      } else if (b.fled) { c.standing = cl(c.standing - 5); c.health = cl(c.health - rr(3, 8)); P(L, ctx.story.t + ": abandoned. You got out alive.", "b"); }
      else {
        const d = rr(18, 40); c.health = cl(c.health - d); c.standing = cl(c.standing - 8);
        P(L, ctx.beastId
          ? ctx.story.t + ": failed. " + b.e.name + " broke the array, put you through a ridgeline and went on its way. It is still loose. −" + d + " health."
          : ctx.story.t + ": failed. " + (b.how === "lost" ? b.quest.name + " did not make it, and you were standing right there." : b.e.name + pick([" left you on the ground and walked away.", " got the better of you, and did not stay to finish it.", " broke your guard twice and was gone before help came.", " was stronger. You crawled as far as the road."])) + " −" + d + " health. The report will not be kind.", "b");
        if (unlucky(c, 24)) { const al = hereWith(c, b); if (al.length) fallen(c, L, pick(al), ctx.story.t, "lost"); }
        if (ctx.type === "mission" && ctx.story && ctx.story.stake) missionStake(c, L, ctx.story, false);
        if (d >= 32 && unlucky(c, 22)) injure(c, L, "It happened on " + ctx.story.t + ".");
        if (c.health <= 0) die(c, L, "was killed in the field");
      }
    }
    if (ctx.type === "war" && c.war && ctx.headDuel) {
      spend(c); c.war.intel = false;
      if (b.win) {
        c.war.momentum = cl(c.war.momentum + 35); c.war.contribution += 5;
        c.wins += 1; c.health = cl(c.health - rr(8, 20));
        const fh = (c.war.foes || []).find((f2) => f2.key === c.war.foeClan);
        P(L, "You put " + c.war.leaderName + " on the ground in front of both war bands. Their line broke where they stood. Momentum " + c.war.momentum + "%.", "e");
        beatenOffer(c, L, { kind: "head", name: c.war.leaderName, id: fh && fh.leaderId && NAMED[fh.leaderId] ? fh.leaderId : null, clan: c.war.foeClan, title: "head of the " + c.war.foeClan, war: c.war.name });
      } else {
        P(L, c.war.leaderName + " did not stop when you went down. You had called them out in front of everybody.", "b");
        die(c, L, "was killed in single combat by " + c.war.leaderName);
      }
    } else if (ctx.type === "war" && (ctx.decap || ctx.kagevkage) && c.war) {
      spend(c);
      const w3 = c.war;
      const f3 = (w3.foes || []).find((x) => x.key === ctx.foeKey) || w3.foes[w3.active];
      if (b.win) {
        c.kills += 1; c.wins += 1;
        addTitle(c, (ctx.decap ? "Killed " : "Beat ") + b.e.name);
        if (ctx.id) { killNamed(c, ctx.id, L, ctx.decap ? "was found dead at their own command post during " + w3.name : "was killed in single combat by " + c.name + " in front of both armies"); killFeat(c, L, ctx.id); }
        if (f3) {
          f3.strength -= ctx.kagevkage ? 55 : 40;
          f3.pressure = cl(f3.pressure - 6, 2, 30);
          /* their command is gone — somebody else picks it up, and worse than the last one */
          if (f3.kind === "village") {
            const ln6 = c.line && c.line[f3.key];
            if (ln6 && ln6.current && !ln6.current.player) {
              ln6.past.push({ ...ln6.current, to: c.year });
              const nx2 = (ln6.queue || []).shift() || { id: null, term: rr(10, 22) };
              ln6.current = { id: nx2.id && !isDead(c, nx2.id) ? nx2.id : null, name: nx2.id && NAMED[nx2.id] && !isDead(c, nx2.id) ? NAMED[nx2.id].name : freshName(c, null), from: c.year, term: nx2.term || rr(10, 22), player: false };
              c.kages[f3.key] = { named: ln6.current.id, name: ln6.current.name, title: kageOrdinal(ln6) + " " + kageWordFor(c, f3.key) };
              f3.leaderName = ln6.current.name; f3.leaderId = ln6.current.id; focusFoe(w3, w3.active);
            }
            if (c.world && c.world.stability) c.world.stability[f3.key] = cl((c.world.stability[f3.key] || 50) - rr(12, 22));
          } else setClanHead(c, f3.key);
        }
        if (ctx.decap) {
          c.infamy = cl(c.infamy + 14); c.standing = cl(c.standing + 6);
          w3.momentum = cl(w3.momentum + 22); w3.contribution += 4;
          P(L, b.e.name + " never reached the field. Their army found out at dawn and the line came apart on its own. Momentum " + w3.momentum + "%.", "e");
          newsItem(c, b.e.name + " was killed inside their own command post during " + lowerName(w3.name) + ". Nobody saw anyone come or go.", "OBITUARIES", true);
        } else {
          c.standing = cl(c.standing + 18); c.infamy = cl(c.infamy + 6);
          w3.momentum = cl(w3.momentum + 30); w3.contribution += 5;
          P(L, "You beat " + b.e.name + " in front of both armies. Some of their line had already started to pull back. Momentum " + w3.momentum + "%.", "e");
          newsItem(c, c.name + " met " + b.e.name + " in single combat at " + (f3 ? f3.front : w3.front) + " and won. Both armies watched it happen.", "WAR", true);
        }
        if (f3 && f3.strength <= 0 && liveFoes(w3).length > 1) knockFoeOut(c, L, f3);
        else if (f3 && f3.strength <= 0) { w3.momentum = cl(w3.momentum + 20); }
      } else {
        const d2 = rr(30, 55); c.health = cl(c.health - d2);
        w3.momentum = cl(w3.momentum - (ctx.kagevkage ? 25 : 15));
        if (ctx.decap) { c.standing = cl(c.standing - 8); P(L, "They were waiting for you. You got out through the same roof with " + d2 + " less health and they know your village sent you.", "b"); newsItem(c, "An assassination attempt on " + b.e.name + " failed during " + lowerName(w3.name) + ". They have no body, so they are blaming you.", "WAR", true); }
        else { c.standing = cl(c.standing - 14); P(L, "You lost in front of both armies. Your own side watched their " + (c.rankName || "commander") + " go down. -" + d2 + " health.", "b"); newsItem(c, c.name + " was beaten in single combat by " + b.e.name + " in front of both armies at " + (f3 ? f3.front : w3.front) + ".", "WAR", true); }
        if (c.health <= 0) die(c, L, ctx.decap ? "was killed trying to reach " + b.e.name + " in their own command post" : "was killed in single combat by " + b.e.name);
        else if (w3.momentum <= 0) endWar(c, L);
      }
    } else if (ctx.type === "war" && c.war) {
      spend(c); c.war.intel = false;
      if (b.win) {
        const gain = ctx.boss ? 30 : ctx.champion ? 16 : 9;
        c.war.momentum = cl(c.war.momentum + gain); c.war.contribution += ctx.boss ? 4 : ctx.champion ? 3 : 1;
        /* the front you fought on is the one that gives */
        const tgt = (c.war.foes || [])[c.war.active];
        if (tgt && !tgt.out) {
          tgt.strength -= (ctx.boss ? 34 : ctx.champion ? 20 : 11) + Math.round(power(c) / 12);
          tgt.pressure = cl(tgt.pressure - (ctx.champion || ctx.boss ? 4 : 2), 2, 30);
          if (tgt.strength <= 0 && liveFoes(c.war).length > 1) knockFoeOut(c, L, tgt);
        }
        c.kills += 1; c.wins += 1; c.ryo += rr(25000, 90000);
        const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + rr(2, 5));
        c.health = cl(c.health - rr(3, 10));
        P(L, b.e.name + " falls on the front line. Momentum " + c.war.momentum + "%.", "g");
        if (ctx.boss) {
          c.defeated.push(b.e.name);
          const bossId = ctx.id || eraOf(c).bosses[c.war.stage];
          killNamed(c, bossId, L, "was cut down by " + c.name + " in " + c.war.name);
          killFeat(c, L, bossId);
          const sig = NAMED[eraOf(c).bosses[c.war.stage]] ? NAMED[eraOf(c).bosses[c.war.stage]].sig : null;
          if (sig) learn(c, L, sig, "You took " + sig + " off them mid-fight.");
          c.war.stage += 1;
          if (c.war.stage >= eraOf(c).bosses.length) { c.war.momentum = 100; c.war.contribution += 10; addTitle(c, "Ended " + c.war.name); P(L, "There is nothing left standing on their side. The war is over because you ended it.", "e"); endWar(c, L); }
          else P(L, "Their command falls back. One more stands between you and the end of this.", "e");
        }
        if (ctx.champion) {
          c.defeated.push(b.e.name); addTitle(c, "Beat " + b.e.name);
          c.kills -= 1;
          beatenOffer(c, L, { kind: "champion", name: b.e.name, id: ctx.id && NAMED[ctx.id] ? ctx.id : null, clan: ctx.foeClan || (tgt && tgt.kind === "clan" ? tgt.key : null), vid: tgt && tgt.kind === "village" ? tgt.key : null, title: "champion of " + (tgt ? tgt.name : "the enemy"), war: c.war.name });
          /* that is one fewer champion they have, which is the whole point of answering one */
          if (ctx.champU && tgt && tgt.champRoster) tgt.champRoster.gen = tgt.champRoster.gen.filter((x) => x.u !== ctx.champU);
          const f4 = tgt && tgt.champRoster ? champsLeft(c, tgt) : -1;
          if (f4 === 0) P(L, "That was the last name " + (tgt ? tgt.name : "they") + " had. There is nobody else for them to send.", "e");
        }
      } else {
        c.war.momentum = cl(c.war.momentum - (ctx.boss ? 20 : 10));
        const d = rr(18, 40); c.health = cl(c.health - d);
        P(L, "You were carried off the field. The line fell back. -" + d + " health.", "b");
        if (c.health <= 0) die(c, L, "was killed in " + c.war.name);
        else if (c.war.momentum <= 0) endWar(c, L);
      }
    }
    if (ctx.type === "incident") {
      spend(c);
      const b2 = c.broadcast;
      if (b.win) {
        c.wins += 1; c.standing = cl(c.standing + 14);
        c.ryo += rr(120000, 420000);
        addTitle(c, "Answered " + (b2 ? b2.targetName : "the attack"));
        P(L, "You put " + b.e.name + " down where the correspondents could see it. It was broadcast live.", "e");
        newsItem(c, c.name + " intercepted " + b.e.name + " leaving " + (b2 ? b2.targetName : "the attack") + " and put them on the ground. It was broadcast live.", "WAR", true);
        beaten(c, L, { id: ctx.id, how: "was killed by " + c.name + " leaving " + (b2 ? b2.targetName : "an attack") + ", on a day the whole country was watching" });
        if (c.world && c.world.stability && b2) c.world.stability[b2.vid] = cl((c.world.stability[b2.vid] || 50) + 8);
      } else {
        const d = rr(25, 50); c.health = cl(c.health - d); c.standing = cl(c.standing - 5);
        P(L, b.e.name + " left you on " + (b2 ? b2.site : "the road") + " and walked on. It was broadcast live. -" + d + " health.", "b");
        newsItem(c, c.name + " tried to intercept " + b.e.name + " and was left in the road. " + (b2 ? b2.org : "They") + " did not stop moving.", "WAR", true);
        if (c.health <= 0) die(c, L, "was killed by " + b.e.name + " on the day of " + (b2 ? b2.targetName : "the attack"));
      }
      if (c.broadcast) c.broadcast = null;
    }
    /* Madara's fights: the Valley, the Five Kage, Hashirama again, the Eighth Gate */
    if (ctx.type === "madara") {
      spend(c);
      const mb = madaraBeat(ctx.beat);
      if (mb && c.madara && !c.madara.done[mb.id]) {
        c.madara.done[mb.id] = c.year; c.madara.picks[mb.id] = b.win ? "won" : "lost";
        if (b.win) c.wins += 1;
        if (mb.after) mb.after(c, L, b.win);
      }
      if (c.health <= 0 && c.madara && c.madara.phase !== "edo") c.health = 8;
      madaraTick(c, L);
    }
    /* the top of a Way: one fight nobody can do for you */
    if (ctx.type === "waytop" || ctx.type === "waykage") {
      spend(c);
      const nm = NAMED[ctx.id] ? NAMED[ctx.id].name : b.e.name;
      if (b.win) {
        c.wins += 1;
        if (ctx.type === "waytop") {
          if (!c.way) c.way = { id: "strongest", since: c.year, done: {} };
          c.way.top = { id: ctx.id, name: nm, y: c.year };
          c.defeated = (c.defeated || []).concat([nm]).filter((x, i, a) => a.indexOf(x) === i);
          if (c.rogue) c.infamy = cl(c.infamy + 20); else c.standing = cl(c.standing + 20);
          wayFinish(c, L, "strongest", nm);
        } else {
          c.kills += 1;
          killNamed(c, ctx.id, L, "was killed in their own office by " + c.name);
          killFeat(c, L, ctx.id);
          if (!c.way) c.way = { id: "rogue", since: c.year, done: {} };
          c.way.kage = { id: ctx.id, name: nm, vid: ctx.vid, y: c.year };
          c.infamy = cl(c.infamy + 30); c.bingo = "S";
          wayFinish(c, L, "rogue", nm);
        }
      } else {
        const d = rr(22, 46); c.health = cl(c.health - d);
        P(L, ctx.type === "waytop" ? nm + " did not need to finish it. They let you walk away. \u2212" + d + " health." : "You got as far as the office. " + nm + " was waiting. \u2212" + d + " health.", "b");
        if (c.health <= 0) die(c, L, ctx.type === "waytop" ? "was killed challenging " + nm : "was killed trying to take " + nm + "'s head");
      }
    }
    /* sworn never to take a life: whoever went down gets up again, later, somewhere else */
    if (holds(c, "life") && c.kills > kills0 && !deadly(ctx)) c.kills = kills0;
    if (b.yielded) { const lost = Math.min(120000, Math.round((c.ryo || 0) * 0.25)); c.ryo -= lost; if (c.rogue) c.infamy = cl(c.infamy - 4); else c.standing = cl(c.standing - 6); c.yields = (c.yields || 0) + 1; P(L, "You surrendered to " + b.e.name + ". " + (lost ? money(lost) + " went with them, and " : "") + "your name went round the district by the evening.", "b"); }
    /* the Sharingan is fed in fights: the near-deaths, the first kill, the ones you lose and live */
    eyeBattle(c, L, b, kills0);
    wayTick(c, L);
    madaraTick(c, L);
    /* the Copy Ninja takes techniques off whoever shows him one */
    if (c.copyNin && b.win && b.e && b.e.moves) {
      const seen = b.e.moves.map((m) => m[0]).filter((n2) => copyable(n2) && !c.jutsu.includes(n2) && (MOVES[n2].tier || 2) <= (c.eye && c.eye.mangekyo ? 6 : 5));
      if (seen.length && lucky(c, c.eye && c.eye.mangekyo ? 70 : 52)) {
        const got = pick(seen);
        c.copied = (c.copied || 0) + 1;
        learn(c, L, got, "You watched them do it once. " + got + " is yours. That is " + c.copied + " copied and counting.");
        if (c.copied === 25 || c.copied === 100 || c.copied === 500 || c.copied === 1000) {
          addTitle(c, "Copy Ninja of " + c.copied);
          newsItem(c, c.name + " is credited with " + c.copied + " copied techniques. The Bingo Book entry now reads: do not let him see it twice.", "BINGO BOOK", true);
        }
      }
    }
    if (ctx.type === "canon") {
      spend(c);
      const m = CANON_MISSIONS.find((x) => x.id === ctx.id);
      if (!m) return;
      if (b.win) {
        c.kills += 1; c.wins += 1; c.health = cl(c.health - rr(4, 14));
        const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + rr(2, 5));
        if (ctx.named) {
          killNamed(c, ctx.named, L, "was killed by " + c.name + " during " + m.t);
          killFeat(c, L, ctx.named);
          if (NAMED[ctx.named] && NAMED[ctx.named].sig) learn(c, L, NAMED[ctx.named].sig, "You took " + NAMED[ctx.named].sig + " off them.");
          c.defeated.push(NAMED[ctx.named].name);
        }
        const run = c.canonRun || { stage: 0 };
        const next = (ctx.stage || 0) + 1;
        if (next >= m.beats.length) {
          const pay = rr(m.pay[0], m.pay[1]);
          c.ryo += pay; c.missions += 1;
          if (m.rank === "S") c.sMissions += 1;
          c.standing = cl(c.standing + (m.rank === "S" ? 22 : m.rank === "A" ? 15 : 9));
          c.doneMissions = (c.doneMissions || []).concat([m.id]);
          addTitle(c, m.t);
          c.canonRun = null;
          P(L, m.close, "e");
          P(L, m.t + ": complete. +" + money(pay), "g");
          newsItem(c, cap(m.t) + " has ended. " + c.name + " was on it.", "WAR", m.rank === "S");
        } else {
          c.canonRun = { id: m.id, stage: next };
          P(L, "That is one of them. There is more of this mission left.", "g");
          setTimeout(() => setModal("canonmission"), 120);
        }
      } else {
        const d = rr(20, 45); c.health = cl(c.health - d); c.standing = cl(c.standing - 6);
        c.canonRun = null;
        P(L, m.t + ", you were pulled out of it. " + b.e.name + " is still standing and the mission is still open. -" + d + " health.", "b");
        if (unlucky(c, 24)) { const al = hereWith(c, b); if (al.length) fallen(c, L, pick(al), m.t, "lost"); }
        if (c.health <= 0) die(c, L, "was killed during " + m.t);
      }
    }
    if (ctx.type === "descent") {
      spend(c);
      const v = VILLAGES.find((x) => x.id === ctx.vid) || {};
      const stage = ctx.stage || 0;
      if (!b.win) {
        const d2 = rr(25, 55); c.health = cl(c.health - d2);
        c.descent = null;
        P(L, "They put enough people in front of you to stop you. -" + d2 + " health.", "b");
        newsItem(c, cap(v.name) + " has held. The thing that came down is gone and the casualty lists are being read out in three countries.", "WAR", true);
        if (c.health <= 0) die(c, L, "was brought down over " + v.name);
      } else {
        const STAGES = [
          { n: "the gate", next: "jonin", line: "The gate detail is finished. The jonin are coming across the rooftops now, in threes." },
          { n: "the jonin", next: "kage", line: "Forty of them and you are still standing where you landed. The Kage is already on the tower." },
          { n: "the Kage", next: null, line: "The hat is on the ground. The rest of the village is still behind it." },
        ];
        const st = STAGES[stage] || STAGES[2];
        c.kills += rr(6, 30);
        c.infamy = cl(c.infamy + 22);
        c.bingo = "S";
        if (st.next) {
          c.descent = { vid: ctx.vid, stage: stage + 1, name: v.name };
          P(L, st.line, "e");
          setTimeout(() => startBattle(st.next === "kage" ? "kage" : "hunter",
            { type: "descent", vid: ctx.vid, stage: stage + 1 }, 0,
            st.next === "kage" ? (c.kages[ctx.vid] && c.kages[ctx.vid].name ? c.kages[ctx.vid].name + " came down off the tower to meet you." : "The Kage came down off the tower to meet you.")
              : "The rooftops are full of them."), 140);
        } else {
          c.descent = null;
          addTitle(c, "Came down on " + v.name);
          if (!c.razed.includes(v.name)) c.razed.push(v.name);
          c.ryo += rr(400000, 1200000);
          P(L, st.line + " " + v.name + " is finished as a village. It took an afternoon.", "e");
          newsItem(c, cap(v.name) + " HAS FALLEN TO ONE PERSON. It has never happened before. The remaining Kage are meeting inside the week.", "WAR", true);
          if (c.news[0]) c.news[0].kage = true;
          newsItem(c, "Every village has recalled its people. Whatever came down on " + v.name + " is described the same way by every witness, and none of them think it was a shinobi.", "THE COURTS", true);
        }
      }
    }
    if (ctx.type === "warpath") {
      spend(c);
      const v = VILLAGES.find((x) => x.id === ctx.vid) || {};
      const stage = ctx.stage || 0;
      const queue = ctx.queue || [];
      if (!b.win) {
        const d2 = rr(30, 60); c.health = cl(c.health - d2);
        c.warpath = null;
        P(L, v.name + " held. The remaining Kage have not offered to surrender. -" + d2 + " health.", "b");
        newsItem(c, v.name + " has held against the declaration. The war goes on elsewhere.", "WAR", true);
        if (c.health <= 0) die(c, L, "was brought down over " + v.name + " during the war on the five nations");
      } else {
        const STAGES = [
          { n: "the gate", next: "jonin", line: "The gate at " + v.name + " is finished. The jonin are coming now." },
          { n: "the jonin", next: "kage", line: v.name + "'s jonin corps is spent. Only the Kage is left." },
          { n: "the Kage", next: null, line: "The hat is on the ground." },
        ];
        const st = STAGES[stage] || STAGES[2];
        c.kills += rr(8, 34);
        c.infamy = cl(c.infamy + 26);
        c.bingo = "S";
        if (st.next) {
          c.warpath = { vid: ctx.vid, stage: stage + 1, name: v.name, queue };
          P(L, st.line, "e");
          setTimeout(() => startBattle(st.next === "kage" ? "kage" : "hunter",
            { type: "warpath", vid: ctx.vid, stage: stage + 1, queue }, 0,
            st.next === "kage" ? (c.kages[ctx.vid] && c.kages[ctx.vid].name ? c.kages[ctx.vid].name + " came off the tower to meet you." : "The Kage came down to meet you.")
              : "The rooftops are full of them."), 140);
        } else {
          const kn = c.kages[ctx.vid] ? c.kages[ctx.vid].named : null;
          if (kn && NAMED[kn]) { if (NAMED[kn].sig) learn(c, L, NAMED[kn].sig); killNamed(c, kn, L, "was killed by " + c.name + " when " + v.name + " fell in the war on the five nations"); killFeat(c, L, kn); }
          if (!c.razed.includes(v.name)) c.razed.push(v.name);
          if (!c.destroyed.includes(v.name)) c.destroyed.push(v.name);
          c.ryo += rr(500000, 1500000);
          addTitle(c, "Ended " + v.name);
          P(L, st.line + " " + v.name + " is finished. " + (queue.length ? "There are " + queue.length + " left." : "There is nothing left standing that still calls itself a hidden village."), "e");
          newsItem(c, cap(v.name) + " HAS FALLEN IN THE WAR ON THE FIVE NATIONS. " + (queue.length ? "The remaining Kage are calling for a summit that may not happen in time." : "Every hidden village that has ever stood is gone. There is no precedent for what happens now."), "WAR", true);
          if (queue.length) {
            const nextVid = queue[0];
            const nv = VILLAGES.find((x) => x.id === nextVid) || {};
            c.warpath = { vid: nextVid, stage: 0, name: nv.name, queue: queue.slice(1) };
            setTimeout(() => startBattle("chunin", { type: "warpath", vid: nextVid, stage: 0, queue: queue.slice(1) }, 1,
              "The gate detail at " + nv.name + "."), 160);
          } else {
            c.warpath = null;
            addTitle(c, "Ended the Age of Shinobi");
            c.wonWarpath = true;
            newsItem(c, "THE FIVE GREAT NATIONS ARE GONE. There is no council left to convene, no Kage left to summon it, and no army left to send.", "THE COURTS", true);
          }
        }
      }
    }
    if (ctx.type === "bookhunt") {
      spend(c);
      const e = (c.booked || []).find((x) => x.name === ctx.name);
      if (e) {
        if (b.win) {
          c.wins += 1; c.ryo += e.bounty || 0; if (ownBeaten(c, e.name, ctx.mode !== "capture")) P(L, "You used to know how " + e.name.split(" ")[0] + " took tea.", "n");
          if (ctx.mode === "capture") {
            e.captured = true;
            vaultAdmit(c, L, { name: e.name, named: e.named, from: e.from, rank: e.rank, pw: e.pw, age: e.age, crime: e.warrant === "protect" ? "protective detention" : e.why, kage: e.kage, ring: e.warrant === "protect" ? 0 : undefined });
            if (e.warrant === "seize") { c.ryo += Math.round((e.bounty || 0) / 2); P(L, "Their weapons, scrolls and holdings were seized with them, as the warrant said.", "n"); }
            if (e.warrant === "interrogate") { c.stats.int = cl(c.stats.int + 3); P(L, "They were questioned in the Vault the same night, as the warrant said, and gave up more than they meant to.", "n"); }
            if (e.kage && e.from) handOverSeat(c, e.from, { why: "taken alive on a Bingo Book listing" });
            addTitle(c, "Took " + e.name + " alive");
            P(L, "You brought " + e.name + " in alive, bound and sealed, and handed them to the Warden at the top of the stair. The bounty pays double for alive. +" + money((e.bounty || 0) * 2), "e");
            c.ryo += e.bounty || 0;
          } else {
            e.dead = true; c.kills += 1;
            if (e.named && NAMED[e.named] && !isDead(c, e.named)) { killNamed(c, e.named, L, "was hunted down on a Bingo Book listing by " + c.name); killFeat(c, L, e.named); }
            else if (e.kage && e.from) handOverSeat(c, e.from, { why: "killed on a Bingo Book listing" });
            P(L, e.name + " is dead, and their page is closed. +" + money(e.bounty || 0), "e");
            newsItem(c, e.name + (e.from ? " of " + vName2(e.from) : "") + ", listed " + e.tier + "-rank in the Bingo Book, has been killed by " + c.name + ".", "OBITUARIES", true);
          }
          c.standing = cl(c.standing + (e.kage ? 20 : 6));
        } else {
          const d = rr(20, 44); c.health = cl(c.health - d);
          e.bounty = Math.round((e.bounty || 0) * 1.2);
          c.huntedBy = (c.huntedBy || []).filter((x) => x !== e.name).concat([e.name]).slice(-12);
          P(L, e.name + " got away from you, and the bounty on them went up for it. \u2212" + d + " health.", "b");
          if (c.health <= 0) die(c, L, "was killed by " + e.name + ", whose page they were carrying");
        }
      }
    }
    if (ctx.type === "vaultalert") {
      spend(c);
      if (b.win) { addTitle(c, "Held the Iron Vault by hand"); vaultResolve(c, L, "won"); }
      else { const d = rr(18, 40); c.health = cl(c.health - d); vaultResolve(c, L, "lost"); if (c.health <= 0) die(c, L, "was killed at the bottom of the Iron Vault's stair"); }
    }
    if (ctx.type === "akaorder") {
      spend(c);
      const ak = c.akatsuki;
      if (ak) {
        if (b.win) {
          if (ctx.mode === "strike") {
            killNamed(c, ctx.foe, L, "was killed in the cave by a member of their own organisation"); killFeat(c, L, ctx.foe);
            ak.order = null; ak.leads = true; ak.aim = "beasts";
            addTitle(c, "Leader of the Akatsuki");
            chron(c, { cat: "outlaws", line: c.name, big: true, txt: c.name + " kills the leader of the Akatsuki in the cave and takes the organisation." });
            newsItem(c, "The Akatsuki has a new leader. Nobody outside the organisation knows the face.", "BINGO BOOK", true);
            P(L, "The leader is dead and the rings are looking at you. You lead the Akatsuki now.", "e");
          } else {
            ak.order = null; const ld = akaLeader(c); if (ld.id) ak.trust[ld.id] = cl((ak.trust[ld.id] || 20) + 10);
            P(L, NAMED[ctx.foe] ? NAMED[ctx.foe].name + " went back to the cave and told the leader you were more trouble than you were worth. The order was withdrawn." : "The order was withdrawn.", "e");
          }
        } else {
          const d = rr(25, 45); c.health = cl(c.health - d);
          c.exAkatsuki = { ring: ak.ring, left: c.year }; c.akatsuki = null;
          P(L, "You lost, and they took the ring off your hand while you were on the ground. You are out of the Akatsuki, and alive. \u2212" + d + " health.", "b");
          if (c.health <= 0) die(c, L, "was killed by the Akatsuki");
        }
      }
    }
    if (ctx.type === "warfront") {
      battleFront(c, L, ctx.key, !!b.win);
      const R9 = c.war && c.war.room; const f9 = c.war && (c.war.foes || []).find((x9) => x9.key === ctx.key);
      const a9 = R9 && ((R9.foes || {})[ctx.key] || []).filter((y) => y.men > 0 && y.cmd).sort((p9, q9) => q9.men - p9.men)[0];
      if (b.win && a9) beatenOffer(c, L, { kind: "commander", name: a9.cmd.name, id: a9.cmd.id && NAMED[a9.cmd.id] ? a9.cmd.id : null, foeKey: ctx.key, clan: f9 && f9.kind === "clan" ? f9.key : null, vid: f9 && f9.kind === "village" ? f9.key : null, title: "commander of the " + a9.n, war: c.war.name });
    }
    if (ctx.type === "clearname") {
      spend(c);
      if (b.win && c.wrongful) { c.kills += 0; clearName(c, L, "won"); }
      else if (!b.win) { c.health = cl(c.health - rr(12, 28)); P(L, "The one who framed you was better at this than you expected. You are still in the book.", "b"); }
    }
    if (ctx.type === "warden") {
      spend(c);
      const V = c.vault;
      if (b.win) {
        addTitle(c, "Beat the Warden of the Iron Vault");
        STAT_KEYS.forEach(([k]) => (c.stats[k] = cl(c.stats[k] + 2)));
        if (V) V.warden.sparred = (V.warden.sparred || 0) + 1;
        P(L, "You put the Warden down on the stone of the practice ring. He got up, put his gloves back on, and said it had been a long time since anybody had done that. Then he went back down to the Deep.", "e");
      } else {
        c.health = cl(c.health - rr(12, 30));
        P(L, "The Warden stopped a hand's width short of finishing it, every time, for as long as you kept getting up. He told you where your guard was open, and went back down.", "b");
      }
    }
    if (ctx.type === "iron") {
      spend(c);
      const I = c.iron;
      if (I && I.defiance && I.defiance.nation === ctx.nation) {
        if (b.win) {
          I.defiance = null; I.renown = (I.renown || 0) + 3;
          I.trust[ctx.nation] = cl((I.trust[ctx.nation] || 0) + 3);
          ironNations(c).forEach((v) => { if (v !== ctx.nation) I.trust[v] = cl((I.trust[v] || 0) + 2); });
          addTitle(c, "Enforced the Scales by hand");
          P(L, "You walked into " + vName2(ctx.nation) + " past the one they sent, and read the ruling aloud at their gate. They complied before you had finished reading it.", "e");
          newsItem(c, "The Arbiter of the Iron Scales enforced a ruling against " + vName2(ctx.nation) + " in person, at its own gate. " + vName2(ctx.nation) + " has complied.", "THE COURTS", true);
        } else {
          const d = rr(20, 42); c.health = cl(c.health - d);
          ironNations(c).forEach((v) => (I.trust[v] = cl((I.trust[v] || 0) - 5)));
          P(L, "You lost at their border, and they let you walk home with the ruling still in your coat. \u2212" + d + " health.", "b");
          if (c.health <= 0) die(c, L, "was killed enforcing a ruling of the Iron Scales");
        }
      }
    }
    if (ctx.type === "trial") {
      /* the old way: they answered the charge with their hands, and whatever
         happened in that hall is the finding. You do not get to revise it. */
      spend(c);
      const bn = c.bench;
      if (bn) {
        const cs2 = (bn.docket || []).find((x) => x.no === ctx.no);
        bn.duel = null;
        if (cs2) { cs2.done = true; cs2.sentence = "combat"; }
        bn.heard = (bn.heard || 0) + 1;
        if (b.win) {
          bn.convicted = (bn.convicted || 0) + 1;
          if (cs2) removeFromRoll(c, cs2, L, "death");
          bn.executed = (bn.executed || 0) + 1;
          bn.fear = cl((bn.fear || 0) + rr(8, 16));
          bn.fair = cl((bn.fair == null ? 50 : bn.fair) + (cs2 && cs2.truth ? rr(0, 4) : -rr(4, 10)));
          bn.precedents = (bn.precedents || []).concat([{ y: c.year, txt: ctx.name + " answered the charge by the old way, and did not answer it." }]).slice(-40);
          P(L, ctx.name + " went down in a hall you had cleared yourself, and by the old way that is the finding.", "b");
          newsItem(c, "A charge in " + homeName(c) + " was answered by trial by combat. " + ctx.name + " is dead and " + c.name + " is the one who is not.", "THE COURTS", true);
          if (cs2 && !cs2.truth) P(L, "They did not do it. There is no procedure for that.", "b");
        } else {
          bn.acquitted = (bn.acquitted || 0) + 1;
          bn.fair = cl((bn.fair == null ? 50 : bn.fair) + rr(1, 5));
          c.standing = cl(c.standing - rr(6, 14));
          const d = rr(20, 44); c.health = cl(c.health - d);
          bn.precedents = (bn.precedents || []).concat([{ y: c.year, txt: ctx.name + " answered the charge by the old way, and answered it." }]).slice(-40);
          P(L, "You lost, in front of a hall you had cleared for the purpose. The charge is answered and " + ctx.name + " walks out of it cleared. -" + d + " health.", "b");
          newsItem(c, ctx.name + " has been cleared by trial by combat in " + homeName(c) + ", having beaten the bench that listed them. The old way is being discussed again in four other villages.", "THE COURTS", true);
          if (c.health <= 0) die(c, L, "was killed in a trial by combat they had ordered themselves");
        }
      }
    }
    if (ctx.type === "bench") {
      spend(c);
      const bn = c.bench;
      if (bn) {
        const nm = ctx.name;
        if (b.win) {
          c.kills += 1; c.wins += 1; c.standing = cl(c.standing + rr(4, 10));
          bn.loose = (bn.loose || []).filter((x) => x.name !== nm);
          bn.exiledList = (bn.exiledList || []).filter((x) => x.name !== nm);
          bn.incoming = null;
          P(L, nm + " came for the bench and the bench held. Whatever they thought was owed them is settled now, and they are dead.", "e");
          newsItem(c, nm + ", struck from " + homeName(c) + "'s roll by its own court, was killed inside its borders by " + c.name + ".", "OBITUARIES");
        } else {
          const d = rr(22, 48); c.health = cl(c.health - d);
          bn.incoming = null;
          c.standing = cl(c.standing - rr(3, 8));
          P(L, nm + " left you alive on purpose. \u2212" + d + " health.", "b");
          if (c.health <= 0) die(c, L, "was killed by " + nm + ", who had been sentenced in their own court");
        }
      }
    }
    if (ctx.type === "akhunt") {
      spend(c);
      if (b.win) {
        const bd = BEASTS.find((x) => x.id === ctx.beast);
        c.kills += 1; c.infamy = cl(c.infamy + 22); c.ryo += rr(300000, 700000);
        if (c.akatsuki && !(bd && (c.akatsuki.taken || []).some((t) => t.startsWith(bd.tails + "-")))) c.akatsuki.taken = (c.akatsuki.taken || []).concat([bd ? bd.tails + "-Tails (" + bd.name + ", " + vNameOf(ctx.vid || bd.v) + ")" : "a beast"]);
        if (bd && c.world) {
          c.world.akTaken = (c.world.akTaken || []).concat([bd.id]).filter((x, i, a) => a.indexOf(x) === i);
          if (c.world.akTaken.length >= 9) {
            addTitle(c, "Completed the collection");
            P(L, "That was the ninth. The statue has its eyes open, and the people you work for have stopped answering your questions.", "e");
            newsItem(c, "All nine tailed beasts are unaccounted for. Every village has confirmed it separately.", "THE BEASTS", true);
          } else {
            newsItem(c, "That is " + c.world.akTaken.length + " of the nine gone.", "THE BEASTS", c.world.akTaken.length >= 6);
          }
        }
        addTitle(c, "Took the " + (bd ? bd.tails + "-Tails" : "beast"));
        if (c.world && c.world.hosts && bd) { const h = c.world.hosts[bd.id]; if (h && !h.you) { h.alive = false; } }
        P(L, "The host is dead and the thing that was inside them is in a sealed jar on a cart. Your partner has not said anything for two days.", "e");
        newsItem(c, "A jinchuriki has been taken. The " + (bd ? bd.tails + "-Tails" : "beast") + " is gone and the village it belonged to is not saying which one it was.", "THE BEASTS", true);
      } else {
        const d = rr(25, 50); c.health = cl(c.health - d);
        P(L, "The host was worse than the file said. Your partner pulled you out. -" + d + " health.", "b");
        if (c.health <= 0) die(c, L, "was killed trying to take a jinchuriki");
      }
    }
    if (ctx.type === "atrocity") {
      spend(c);
      const a = ATROCITIES.find((x) => x.id === ctx.id);
      if (b.win) {
        const pay = rr(a.pay[0], a.pay[1]);
        if (pay) c.ryo += pay;
        c.infamy = cl(c.infamy + a.inf);
        c.bingo = c.infamy > 80 ? "S" : c.infamy > 55 ? "A" : c.infamy > 30 ? "B" : "C";
        c.kills += rr(1, 6);
        c.darkDeeds = (c.darkDeeds || 0) + (a.dark ? 2 : 1);
        if (a.id === "orphan") { c.cell = (c.cell || 0) + rr(2, 5); P(L, "You took " + rr(4, 9) + " of them. In ten years nobody will be able to trace what they become back to you.", "e"); }
        if (a.id === "hostage") { c.leverage = true; P(L, "You have somebody's family in a place nobody knows. Every conversation with that village goes differently now.", "e"); }
        if (a.id === "frame") { const other = pick(VILLAGES.filter((v) => v.id !== c.village)); if (c.world && c.world.stability) c.world.stability[other.id] = cl((c.world.stability[other.id] || 50) - rr(10, 20)); P(L, "You did it in " + other.name + "'s colours. Two countries are now blaming each other and neither is looking for you.", "e"); }
        P(L, a.n + ": done." + (pay ? " +" + money(pay) : "") + " Infamy " + c.infamy + ".", a.dark ? "b" : "g");
        newsItem(c, pick([
          "Something was done in the " + (VILLAGES.find((v) => v.id === c.village) || { land: "border country" }).land + " this week that the villages are not describing in detail.",
          "A missing-nin is being blamed for " + a.n.toLowerCase() + ". The bounty has been raised and the description is vague.",
        ]), "BINGO BOOK", a.dark);
        if (a.dark) { c.health = cl(c.health - rr(2, 6)); P(L, "You did not sleep for a while afterwards.", "b"); }
      } else {
        const d = rr(18, 42); c.health = cl(c.health - d); c.infamy = cl(c.infamy + 6);
        P(L, "It went wrong and somebody got a good look at you. -" + d + " health, and the description is accurate.", "b");
        if (c.health <= 0) die(c, L, "was killed doing something the histories will not name");
      }
    }
    if (ctx.type === "clanwar") { spend(c); raidDone(c, L, b); }
    if (ctx.type === "clanchallenge") {
      spend(c);
      if (b.win) {
        c.clanRole = "War Captain"; c.clanStanding = cl(c.clanStanding + rr(12, 20));
        c.standing = cl(c.standing + 4);
        P(L, "You put " + b.e.name + " on the floor of your own clan hall. You are a War Captain of the " + c.clan + " from today, and the elders had no say in it.", "e");
        newsItem(c, c.name + " has taken a captaincy of the " + c.clan + " the direct way, in front of the whole house.", "THE VILLAGES");
      } else {
        c.clanStanding = cl(c.clanStanding - rr(8, 16)); c.health = cl(c.health - rr(10, 22));
        P(L, b.e.name + " put you down in front of everyone who shares your name. The whole house saw it.", "b");
      }
    }
    if (ctx.type === "anbu") {
      spend(c);
      const op = ANBU_OPS.find((x) => x.id === ctx.op);
      if (b.win) {
        const pay = rr(op.pay[0], op.pay[1]);
        c.ryo += pay; c.anbu.missions += op.ms; c.kills += rr(1, 3); c.wins += 1; c.missions += 1;
        c.standing = cl(c.standing + op.rep); c.health = cl(c.health - rr(4, 14));
        const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + rr(2, 4));
        P(L, op.n + ": complete. No mission number was ever assigned to it and no record of it exists. +" + money(pay), "g");
        if (op.dark) { P(L, "You did not sleep well afterwards.", "b"); c.health = cl(c.health - rr(2, 6)); }
      } else {
        const d = rr(20, 45); c.health = cl(c.health - d); c.standing = cl(c.standing - 5);
        P(L, op.n + ": failed. You got out under your own power and the village denies you were ever there. -" + d + " health.", "b");
        if (c.health <= 0) die(c, L, "was killed on an operation that officially never happened");
      }
    }
    if (ctx.type === "terror") {
      spend(c);
      const tg = TERROR.find((x) => x.id === ctx.tid); const v = VILLAGES.find((x) => x.id === ctx.vid);
      if (b.win) {
        c.vdamage[ctx.vid] = cl((c.vdamage[ctx.vid] || 0) + tg.dmg);
        c.infamy = cl(c.infamy + tg.inf); c.bingo = c.infamy > 80 ? "S" : c.infamy > 55 ? "A" : c.infamy > 30 ? "B" : "C";
        c.kills += rr(1, 4); c.wins += 1; c.health = cl(c.health - rr(4, 14));
        const pay = rr(tg.pay[0], tg.pay[1]); if (pay) c.ryo += pay;
        if (!c.titles.includes(tg.t + " of " + v.name)) addTitle(c, tg.t + " of " + v.name);
        P(L, tg.n + ": done. " + v.name + " is standing but it is not the same village this morning." + (pay ? " +" + money(pay) : ""), "e");
        P(L, v.name + " damage is now " + c.vdamage[ctx.vid] + "%. They have fewer defenders now.", "b");
      } else {
        const d = rr(20, 42); c.health = cl(c.health - d); c.infamy = cl(c.infamy + 8);
        P(L, "The strike on " + v.name + " failed. They knew you were coming. -" + d + " health.", "b");
        if (c.health <= 0) die(c, L, "was killed raiding " + v.name);
      }
    }
    if (ctx.type === "bounty") {
      spend(c);
      const bt2 = c.bounties[ctx.i];
      if (b.win) {
        const live = alive1 ? Math.round(bt2.pay * 0.25) : 0; c.ryo += bt2.pay + live; if (!alive1) c.kills += 1; c.wins += 1; c.health = cl(c.health - rr(4, 14));
        if (c.rogue) c.infamy = cl(c.infamy + 8); else c.standing = cl(c.standing + 6);
        const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + rr(1, 4));
        c.bounties = c.bounties.filter((x, i2) => i2 !== ctx.i);
        P(L, bt2.name + " collected. " + bt2.rank + "-rank, formerly of " + bt2.from + ". +" + money(bt2.pay) + (live ? ", and " + money(live) + " more for alive" : ""), "g");
      } else {
        const d = rr(15, 35); c.health = cl(c.health - d);
        P(L, bt2.name + " got away, and you were hurt. -" + d + " health.", "b");
        if (c.health <= 0) die(c, L, "was killed collecting a bounty");
      }
    }
    if (ctx.type === "feud") { spend(c); feudFought(c, L, ctx, b); if (c.health <= 0) die(c, L, "was killed in a feud with " + ctx.fam); }
    if (ctx.type === "affair") { spend(c); doAffair(c, L, ctx.id, ctx.act, !!b.win); if (c.health <= 0) die(c, L, "was killed settling an old account"); }
    if (ctx.type === "remnant") {
      spend(c);
      if (b.win) {
        c.hunted[ctx.clan] = (c.hunted[ctx.clan] || 0) + 1;
        c.kills += rr(2, 6); c.wins += 1; c.infamy = cl(c.infamy + 10);
        c.ryo += rr(20000, 70000); c.health = cl(c.health - rr(3, 12));
        if (c.hunted[ctx.clan] >= 3) {
          if (!c.extinct.includes(ctx.clan)) c.extinct.push(ctx.clan);
          c.broken = c.broken.filter((x) => x !== ctx.clan);
          addTitle(c, "Ended the " + ctx.clan);
          P(L, "There is no one left with the name. The " + ctx.clan + " are finished, and you finished them.", "e");
          newsItem(c, "The " + ctx.clan + " clan is extinct. " + c.name + " hunted the last of them down over " + rr(2, 6) + " years.", "OBITUARIES", true);
        } else {
          P(L, "You cut down another handful of the " + ctx.clan + ". " + (3 - c.hunted[ctx.clan]) + " more nests to find.", "g");
        }
      } else {
        const d = rr(15, 35); c.health = cl(c.health - d);
        P(L, "The " + ctx.clan + " remnant fought like people with nothing left. -" + d + " health.", "b");
        if (c.health <= 0) die(c, L, "was killed hunting the last of the " + ctx.clan);
      }
    }
    if (ctx.type === "coup") {
      spend(c);
      const K = c.kages[c.village]; const kt = eraOf(c).kage || V.kage;
      if (b.win) {
        c.kills += 1; c.wins += 1; c.health = cl(c.health - rr(10, 25));
        if (K.named) { killNamed(c, K.named, L, "was assassinated in their own tower by " + c.name, ctx.seize ? c.village : null); killFeat(c, L, K.named); }
        else { c.defeated.push(K.name); news(c, K.name + ", " + K.title + " of " + V.name + ", was assassinated in the tower."); }
        addTitle(c, "Killed " + K.name);
        if (ctx.seize) {
          c.rank = 6; c.rankName = kt; addTitle(c, kt); c.standing = 55;
          const ln2 = c.line[c.village] || (c.line[c.village] = buildLine(c, c.village));
          ln2.past.push({ ...ln2.current, to: c.year - 1 });
          ln2.current = { id: null, name: c.name, from: c.year, term: 999, player: true };
          c.rankName = kageOrdinal(ln2) + " " + kageWordFor(c, c.village);
          initVillage(c, V.name, kageWordFor(c, c.village)); c.vil.gen = ln2.past.length + 1;
          c.vil.council.forEach((m) => (m.loyalty = cl(m.loyalty - rr(15, 35))));
          c.kages[c.village] = { named: null, name: c.name, title: kt };
          P(L, K.name + " is dead and you walked out wearing the hat. Half the village calls it a succession, and half calls it murder.", "e");
          stageInvestiture(c, { title: c.rankName, seat: V.name, how: "seized", line: "Half the village is calling it a succession." });
          if (c.anbu) { const cd3 = c.anbu.code; addTitle(c, TT(c, "anbuName") + " (retired)"); c.anbu = null; P(L, "You retired " + cd3 + " the same night. Whoever holds the seat cannot also wear the mask.", "n"); }
        } else {
          c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0; c.infamy = 100; c.bingo = "S";
          c.team = null; c.sensei = null; addTitle(c, "Kage Killer");
          c.kages[c.village] = { named: null, name: randName(roll(50) ? "m" : "f"), title: kt };
          const loot = rr(150000, 600000); c.ryo += loot;
          P(L, "You killed " + K.name + " and left through a window. There is no village in the world that will take you now. +" + money(loot), "e");
          if (!c.canRaze.includes(c.village)) c.canRaze.push(c.village);
          if (canBurnVillage(c)) P(L, "The village is leaderless and the wind is up. With " + (hasDestructive(c) ? "your nature" : "Fury") + " you could finish it tonight. It is under Hostile Operations, in Explore.", "b");
        }
        if (K.named && NAMED[K.named]) { if (NAMED[K.named].sig) learn(c, L, NAMED[K.named].sig); }
        else newsItem(c, K.name + ", " + K.title + ", " + (ctx.seize ? "died and was succeeded the same night" : "was assassinated in the tower") + ".");
      } else {
        const d = rr(30, 55); c.health = cl(c.health - d);
        c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0; c.infamy = cl(c.infamy + 60); c.bingo = "A";
        c.team = null; c.sensei = null;
        P(L, K.name + " put you through a wall and you ran. Everyone knows what you tried. -" + d + " health.", "b");
        if (c.health <= 0) die(c, L, "was killed trying to assassinate " + K.name);
      }
    }
    if (ctx.type === "summit") {
      const s2 = c.summit;
      if (!s2) { /* nothing to resolve into */ }
      else {
        const list = ctx.tgt.kind === "kage" ? s2.kages : s2.guards;
        const t = list[ctx.tgt.i];
        if (b.win && t && !t.dead) {
          t.dead = true;
          s2.kills.push({ kind: t.kind, name: t.name, title: t.title, vid: t.vid });
          s2.alert += t.kind === "kage" ? 3 : 1;
          c.kills += 1; c.wins += 1;
          c.infamy = cl(c.infamy + (t.kind === "kage" ? 26 : 9));
          c.bingo = "S";
          c.health = cl(c.health - rr(6, 20));
          if (t.id) {
            killNamed(c, t.id, L, "was killed inside the hall at " + s2.site + ", at a summit they had called themselves");
            killFeat(c, L, t.id);
            if (NAMED[t.id] && NAMED[t.id].sig) learn(c, L, NAMED[t.id].sig);
          } else if (t.kind === "kage") {
            /* an unnamed seat still dies, and the village still has to fill it */
            const ln = c.line && c.line[t.vid];
            if (ln && ln.current) {
              handOverSeat(c, t.vid, { why: "killed at the summit" });
            }
          }
          if (t.kind === "kage") addTitle(c, "Killed a Kage at the summit");
          /* the crew take some of the heat, and some of them do not come back */
          const live = (s2.crew || []).filter((x) => x.alive);
          if (live.length && roll(28)) {
            const d = pick(live); d.alive = false;
            P(L, d.name + " went down covering the door. Nobody is going back for them.", "b");
          } else if (live.length) {
            s2.alert = Math.max(0, s2.alert - 1);
            P(L, "Your people are holding the corridor. It buys you the next one.", "g");
          }
          P(L, t.name + " is dead on the floor of the council chamber. " + (summitLive(s2).length
            ? summitLive(s2).length + " seats still standing and all of them know where you are now."
            : "Every seat at that table is empty."), "e");
          if (!summitLive(s2).length) {
            summitReport(c, L, false);
            c.summit = null;
            if (c.summitOpen) c.summitOpen.raided = true;
            addTitle(c, "Emptied the Summit");
            c.infamy = 100;
          }
        } else if (!b.win) {
          const d = rr(22, 45); c.health = cl(c.health - d);
          P(L, "It went wrong in the hall. You are out of the building and bleeding, and they have seen your face. \u2212" + d + " health.", "b");
          summitReport(c, L, true);
          c.summit = null;
          if (c.summitOpen) c.summitOpen.raided = true;
          if (c.health <= 0) die(c, L, "was killed inside the hall at a Kage Summit");
        }
      }
    }
    if (ctx.type === "raid") {
      spend(c);
      if (b.win && ctx.id) { killNamed(c, ctx.id, L, "was killed by " + c.name + " defending the village"); killFeat(c, L, ctx.id); }
      const v = VILLAGES.find((x) => x.id === ctx.vid);
      if (b.win) {
        c.kills += rr(3, 9); c.wins += 1; c.health = cl(c.health - rr(6, 18));
        c.infamy = cl(c.infamy + 20); c.bingo = "S";
        if (c.raid) c.raid.stage += 1;
        if (c.raid && c.raid.stage >= 3) {
          const loot = rr(900000, 2600000); c.ryo += loot;
          c.destroyed.push(v.name); addTitle(c, "Destroyer of " + v.name);
          c.infamy = 100; c.standing = 0;
          P(L, v.name + " has fallen. The Kage is dead, the tower is burning, and the other four villages now have a shared enemy. +" + money(loot), "e");
          const kn = c.kages[ctx.vid] ? c.kages[ctx.vid].named : null;
          if (kn && NAMED[kn]) { if (!c.defeated.includes(NAMED[kn].name)) c.defeated.push(NAMED[kn].name); if (NAMED[kn].sig) learn(c, L, NAMED[kn].sig); killNamed(c, kn, L, "was killed by " + c.name + " defending " + v.name); killFeat(c, L, kn); }
          else c.defeated.push(c.kages[ctx.vid].name);
          if (!c.canRaze.includes(ctx.vid)) c.canRaze.push(ctx.vid);
          if (canBurnVillage(c)) P(L, "Nothing is defending it now. With " + (hasDestructive(c) ? "your nature" : "Fury") + " you could burn what is left.", "b");
          c.raid = null;
        } else P(L, b.e.name + " falls. You are further into " + v.name + " than anyone has ever got.", "g");
      } else {
        const d = rr(30, 55); c.health = cl(c.health - d); c.raid = null;
        P(L, "The assault on " + v.name + " broke on their defences. You were dragged out by whoever was left. -" + d + " health.", "b");
        if (c.health <= 0) die(c, L, "was killed assaulting " + v.name);
      }
    }
    if (ctx.type === "named") {
      spend(c);
      const nm = NAMED[ctx.id];
      if (b.win) {
        if (c.captureThem) {
          c.captureThem = false; c.wins += 1;
          c.defeated.push(nm.name);
          const vid = namedVillage(ctx.id);
          const seat = vid && c.kages && c.kages[vid] && c.kages[vid].named === ctx.id;
          vaultAdmit(c, L, { name: nm.name, named: ctx.id, from: vid, rank: namedRank(c, ctx.id), pw: nm.lvl, age: namedAge(c, ctx.id), crime: isAkatsukiId(ctx.id) ? "membership of the Akatsuki" : "listed in the Bingo Book", kage: !!seat });
          if (seat) handOverSeat(c, vid, { why: "taken alive and sent to the Iron Vault" });
          (c.booked || []).forEach((x) => { if (x.name === nm.name) x.captured = true; });
          const pay = rr(300000, 1100000); c.ryo += pay;
          if (c.rogue) c.infamy = cl(c.infamy + 14); else c.standing = cl(c.standing + 18);
          addTitle(c, "Took " + nm.name + " alive");
          c.health = cl(c.health - rr(6, 20));
          P(L, "You did not kill " + nm.name + ". That was much harder. They were sealed where they fell and carried to the Iron road. +" + money(pay), "e");
          return;
        }
        if (c.spareThem) {
          c.spareThem = false; c.wins += 1;
          c.defeated.push(nm.name);
          if (c.rogue) c.infamy = cl(c.infamy + 8); else c.standing = cl(c.standing + 8);
          const k2 = pick(STAT_KEYS)[0]; c.stats[k2] = cl(c.stats[k2] + rr(2, 5));
          c.health = cl(c.health - rr(4, 14));
          if (nm.sig && lucky(c, 45)) learn(c, L, nm.sig, "You watched them use " + nm.sig + " enough times. It is yours now.");
          P(L, "You had " + namedName(c, ctx.id) + " and you let them up. Neither of you said anything.", "e");
          newsItem(c, killedBy(c) + " fought " + namedName(c, ctx.id) + " to a standstill and walked away without finishing it. The bounty offices are asking why.", "BINGO BOOK", true);
          return;
        }
        killNamed(c, ctx.id, L, ctx.ambush ? "was killed trying to collect a bounty" : "was killed in a duel with " + killedBy(c));
        killFeat(c, L, ctx.id);
        c.kills += 1; c.wins += 1;
        const pay = rr(200000, 900000); c.ryo += pay;
        addTitle(c, "Beat " + nm.name);
        if (c.rogue) { c.infamy = cl(c.infamy + 20); c.bingo = "S"; } else c.standing = cl(c.standing + 15);
        const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + rr(3, 6));
        c.health = cl(c.health - rr(5, 18));
        P(L, nm.name + " is down. The Bingo Book will need a new page. +" + money(pay), "e");
        if (nm.sig) learn(c, L, nm.sig, "You watched " + nm.name + " use " + nm.sig + " one time too many. It is yours now.");
      } else {
        const d = rr(25, 50); c.health = cl(c.health - d);
        P(L, nm.name + " left you alive. That was the insult." + " -" + d + " health.", "b");
        if (c.health <= 0) die(c, L, "was killed by " + nm.name);
      }
    }
    if (ctx.type === "field") {
      if (c.field && !c.field.done) {
        const site = c.field.site;
        fieldDuelResult(c, L, b.win, ctx.id, b.e.name, "was killed by " + c.name + " in the middle of the battle at " + site);
        if (!b.win && !b.fled) { const d = rr(10, 24); c.health = cl(c.health - d); P(L, "-" + d + " health.", "b"); if (c.health <= 0) die(c, L, "was killed in single combat with " + b.e.name + " at " + site); }
        if (c.war && c.war.momentum <= 0) endWar(c, L);
      }
    }
    if (ctx.type === "patrol") {
      const p = c.patrol;
      if (p && !p.done && p.step === ctx.step) {
        if (b.win) { c.wins += 1; if (ctx.id && NAMED[ctx.id]) beaten(c, L, { id: ctx.id, how: "was killed by " + c.name + " crossing " + p.where }); }
        else if (!b.fled) { const d = rr(10, 24); c.health = cl(c.health - d); P(L, "-" + d + " health.", "b"); }
        patrolPick(c, L, ctx.oi, b.win);
        if (c.health <= 0) die(c, L, "was killed on patrol along " + p.where);
      }
    }
    if (ctx.type === "folk") {
      spend(c);
      const f = c.folk && c.folk.list.find((x) => x.id === ctx.fid);
      const r = folkReq(f);
      if (f && r && r.id === ctx.req) {
        if (b.win) c.wins += 1;
        else if (!b.fled && !r.spar) { const d = rr(8, 20); c.health = cl(c.health - d); P(L, "-" + d + " health.", "b"); }
        folkDone(c, L, ctx.fid, b.win);
        if (c.health <= 0) die(c, L, "was killed helping " + f.name);
      }
    }
    if (ctx.type === "hit") {
      spend(c);
      const H = c.hit;
      if (H && !H.done && H.i === ctx.i) {
        if (b.win) {
          const s2 = H.stages[H.i];
          c.wins += 1;
          H.beat = (H.beat || []).concat([b.e.name]);
          if (s2 && s2.id && NAMED[s2.id]) { killNamed(c, s2.id, L, "was killed by " + killedBy(c)); killFeat(c, L, s2.id); }
          else c.kills += 1;
          c.health = cl(c.health - rr(3, 10));
          H.i += 1;
          if (H.i >= H.stages.length) hitFinish(c, L, killedBy(c));
          else P(L, b.e.name + " is down. " + H.stages[H.i].n + " is next.", "g");
        } else {
          H.done = "lost";
          if (b.fled) P(L, "You broke off and got clear. " + H.tgt + " knows your face now.", "b");
          else { const d = rr(22, 42); c.health = cl(c.health - d); P(L, b.e.name + " stopped you. You got away. -" + d + " health.", "b"); }
          c.infamy = cl(c.infamy + 4);
          newsItem(c, H.tgt + (H.kind === "group" ? " fought off " : " survived an attempt by ") + killedBy(c) + "." + ((H.beat || []).length ? " " + joinList(H.beat) + " did not." : ""), "BINGO BOOK", H.stages.some((x) => stageLvl(x) >= 85));
          if (c.health <= 0) die(c, L, "was killed going after " + H.tgt);
        }
      }
    }
    if (c.alive !== false) spoils(c, L, b);
    if (ctx.type === "chunin") chuninFought(c, b.win);
    if (ctx.type === "exam") {
      const q = ctx.quest;
      const passes = q.passes + (b.win ? 1 : 0);
      P(L, b.win ? "You won your match." : "You lost your match.", b.win ? "g" : "b");
      if (q.step + 1 >= q.steps.length) finishExam(c, L, q.kind, passes, q.steps.length);
      else setTimeout(() => setQuest({ ...q, step: q.step + 1, passes }), 60);
    }
  });
  setTimeout(() => setC((prev) => (prev && prev.killFlash ? { ...prev, killFlash: null } : prev)), 3400);
  setBt(null);
  if (ctx.type === "hit" || ctx.type === "field" || ctx.type === "patrol" || ctx.type === "folk") setTimeout(() => setModal(ctx.type), 60);
}
