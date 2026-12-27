/* actions/village */
import { DECREE_MOVES, move } from "../core/ethos.js";
import { lift } from "../core/grown.js";
import { VILLAGES } from "../data/villages.js";
import { NAMED, TT, eraOf, killFeat, killNamed, newsItem, rankLabel } from "../data/shinobi.js";
import { isGone, lvlOf } from "../world/calendar.js";
import { addTitle, buildLine, cap, kageOrdinal, kageWordFor } from "../world/kagelines.js";
import { beginClanWar, beginWar, joinList } from "../war/greatwars.js";
import { vName2, worldEnsure } from "../world/incidents.js";
import { COUNCIL_STANCE, DECREES, councilLoyalty, initVillage, makeCouncil } from "../world/village.js";
import { P, cl, money, pick, power, randName, roll, rr } from "../core/helpers.js";
import { isPlayerNamed } from "../world/court.js";
import { grade } from "../core/grades.js";
import { livesAs } from "../core/building.js";
import { mendBuilt } from "../data/builds.js";
import { moveHome } from "../core/home.js";
import { canFoundVillage } from "../systems/newHomes.js";

export function council(game, kind, arg) {
  const { council, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c);
    const v = c.vil;
    if (kind === "court") {
      const m = v.council[arg];
      const g = rr(6, 16);
      m.loyalty = cl(m.loyalty + g);
      c.ryo = Math.max(0, c.ryo - 20000);
      P(L, "You spent the season getting to know " + m.name + ", " + m.role + ". Loyalty " + m.loyalty + ".", "g");
    }
    if (kind === "dismiss") {
      const m = v.council[arg];
      v.council[arg] = { name: randName(roll(50) ? "m" : "f"), role: m.role, loyalty: rr(50, 80), stance: pick(COUNCIL_STANCE) };
      v.council.forEach((x, i) => { if (i !== arg) x.loyalty = cl(x.loyalty - rr(6, 15)); });
      v.morale = cl(v.morale - 4);
      P(L, "You removed " + m.name + " from the council and gave the seat to " + v.council[arg].name + ". The other members are careful about what they say now.", "b");
      newsItem(c, m.name + " has been removed from the " + v.name + " council without explanation.");
    }
    if (kind === "purge") {
      v.council = makeCouncil();
      v.council.forEach((m) => (m.loyalty = cl(m.loyalty + 15)));
      v.morale = cl(v.morale - 22); c.infamy = cl(c.infamy + 12);
      P(L, "You replaced the whole council in one night. The new members are loyal, and nobody in the village dares to talk about it.", "e");
      newsItem(c, "The entire " + v.name + " council has been replaced in a single night.");
    }
    if (kind === "decree") {
      const d = DECREES.find((x) => x.id === arg);
      if (v.decrees.includes(d.id)) return;
      if (d.cost && v.treasury < d.cost) { P(L, "The village cannot pay for it: it costs " + money(d.cost) + ".", "b"); return; }
      const ch = cl(councilLoyalty(v) * 0.9 + c.stats.int * 0.3 - (d.dark ? 22 : 0), 5, 95);
      if (roll(ch)) {
        v.decrees.push(d.id); move(c, c.village, DECREE_MOVES[d.id] || {});
        if (d.cost) v.treasury -= d.cost;
        if (d.gold) v.treasury += d.gold;
        Object.entries(d.e).forEach(([k, val]) => { v[k] = k === "shinobi" ? v[k] + val : cl(v[k] + val); });
        if (d.dark) v.council.forEach((m) => (m.loyalty = cl(m.loyalty - rr(4, 12))));
        P(L, "Decree passed: " + d.n + ". " + d.t, "e");
        newsItem(c, v.name + " has enacted " + d.n + " by order of the " + c.rankName + ".");
      } else {
        v.council.forEach((m) => (m.loyalty = cl(m.loyalty - rr(1, 5))));
        P(L, "The council voted against " + d.n + ". Not enough members are on your side.", "b");
      }
    }
  });
  setModal(null);
}

export function leaveAnbu(game, reason) {
  const { leaveAnbu, commit, setModal } = game;
  commit((c, L) => {
    if (!c.anbu) return;
    const code = c.anbu.code;
    addTitle(c, TT(c, "anbuName") + " (retired)");
    c.anbu = null;
    if (reason === "kage") P(L, "You left the ANBU on the day you became Kage. Your ANBU name, " + code + ", will not be used again, because nobody can give those orders and answer for them at the same time.", "e");
    else { c.standing = cl(c.standing - 3); P(L, "You left the ANBU and gave back your mask. Your ANBU name was " + code + ". Nobody will ever thank you for those years, because nobody may know about them.", "n"); }
    newsItem(c, "An operative has left " + TT(c, "anbuName") + ". No name was released and none was expected.", "THE VILLAGES");
  });
  setModal(null);
}

export function anbuPromote(game, rankKind) {
  const { anbuPromote, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c);
    if (rankKind === "captain") {
      c.anbu.captain = true; addTitle(c, TT(c, "anbuName") + " Squad Captain");
      P(L, "You are now the captain of ANBU Squad " + c.anbu.squad + ", and four people take orders from you.", "e");
      newsItem(c, "A new squad captain has been appointed inside " + TT(c, "anbuName") + ". No name was released.");
    } else {
      c.anbu.commander = true; addTitle(c, TT(c, "anbuName") + " Commander");
      c.standing = cl(c.standing + 15);
      P(L, "You are now the Commander of the " + TT(c, "anbuName") + " at " + c.age + ". No secret mission of the village begins without your order.", "e");
      newsItem(c, "The " + TT(c, "anbuName") + " Commander has been replaced. The village will not say by whom.");
    }
  });
  setModal(null);
}

export function reanimPool(game, cc) {
  const { reanimPool } = game;
  /* you cannot pull a living person out of the ground. only the dead, and only once. */
  return Object.keys(NAMED).filter((id) =>
    !cc.reanimated.includes(id) &&
    !(cc.roster || []).includes(id) &&
    !isPlayerNamed(cc, id) &&
    isGone(cc, id)
  ).sort((a, b) => lvlOf(cc, b) - lvlOf(cc, a));
}

export function reanimate(game, id) {
  const { reanimate, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c);
    c.health = cl(c.health - rr(3, 9));
    c.reanimated.push(id);
    c.infamy = cl(c.infamy + 6);
    P(L, "A coffin rose out of the ground, and " + NAMED[id].name + " stepped out of it, dead, awake and angry with you. Keeping them here costs you " + Math.max(3, Math.round(lvlOf(c, id) / 14)) + " chakra every turn you fight.", "e");
    newsItem(c, NAMED[id].name + " has been seen alive. Every village that buried them is asking how.");
  });
  setModal(null);
}

/* pick which of your earned epithets people actually use — or hand it back to the world.
   you can only choose among ones you have genuinely earned; nothing here is invented. */
export function chooseEpithet(game, name) {
  const { chooseEpithet, commit } = game;
  commit((c2, L2) => {
    if (name === null) {
      c2.epithetPicked = false;
      P(L2, "You no longer correct people. They can call you what they like.", "n");
    } else {
      c2.epithet = name;
      c2.epithetPicked = true;
      P(L2, "You answer to the name " + name + " now, and more and more people use it.", "n");
    }
  });
}

export function rule(game, kind, arg) {
  const { rule, c, startBattle, setModal, shadowKillOdds, commit, spend, setC, buildList } = game;
  if (kind === "coup") { const K = c.kages[c.village]; startBattle(K.named || "kage", { type: "coup", seize: true }, 0, "You walked into the Kage's office and told " + K.name + " why you were there.", K.named ? null : { name: K.name, title: K.title }); setModal(null); return; }
  if (kind === "kill") { const K = c.kages[c.village]; startBattle(K.named || "kage", { type: "coup", seize: false }, 0, K.name + " realised what you were the moment you came through the door.", K.named ? null : { name: K.name, title: K.title }); setModal(null); return; }
  if (kind === "shadow") {
    const K = c.kages[c.village];
    if (!K || !c.anbu) return;
    if (roll(shadowKillOdds(c))) {
      commit((c2, L2) => {
        spend(c2);
        c2.kills += 1; c2.darkDeeds = (c2.darkDeeds || 0) + 2; c2.infamy = cl(c2.infamy + 15);
        addTitle(c2, "The Knife Nobody Named");
        const title2 = K.title;
        if (K.named) { killNamed(c2, K.named, L2, "was found dead in the Kage's office with no sign anyone had been there", null); killFeat(c2, L2, K.named); }
        else newsItem(c2, K.name + ", " + title2 + " of " + vName2(c2.village) + ", was found dead in the Kage's office overnight. No sign of forced entry, and nobody has a name to put to it.", "OBITUARIES", true);
        c2.kages[c2.village] = { named: null, name: randName(roll(50) ? "m" : "f"), title: title2 };
        P(L2, "You left before anybody found the body. Nobody will ever know that it was you.", "e");
      });
      setTimeout(() => setC((prev) => (prev && prev.killFlash ? { ...prev, killFlash: null } : prev)), 3400);
      setModal(null);
      return;
    }
    startBattle(K.named || "kage", { type: "coup", seize: false }, -1,
      K.name + " woke half a second before the blade landed, and you lost the one advantage you had.",
      K.named ? null : { name: K.name, title: K.title });
    setModal(null);
    return;
  }
  if (kind === "declareClan") { commit((c, L) => { spend(c); beginClanWar(c, L, arg); if (c.war && !c.war.declared) { c.war.momentum = cl(c.war.momentum + 8); c.war.declared = true; } const n = Array.isArray(arg) ? arg.length : 1; c.standing = cl(c.standing - 4 * n); if (n > 1) P(L, "You declared war on " + n + " clans at once. Your own captains asked you whether you were serious.", "b"); }); setModal(null); return; }
  if (kind === "declare") { commit((c, L) => { spend(c); beginWar(c, L, arg); if (c.war && !c.war.declared) { c.war.momentum = cl(c.war.momentum + 8); c.war.declared = true; } const n = Array.isArray(arg) ? arg.length : 1; c.standing = cl(c.standing - 6 * n); P(L, n > 1 ? "You declared war on " + n + " at once. Your own people do not want it, and neither does the daimyo." : "You declared war. Not all of your own people agree with it.", "b"); }); setModal(null); return; }
  commit((c, L) => {
    spend(c);
    if (kind === "build") {
      const b = buildList(c).find((x) => x.id === arg);
      if (c.ryo < b.cost || c.rule.built.includes(b.id)) return;
      c.ryo -= b.cost; c.rule.built.push(b.id);
      if (b.id === "face") {
        c.standing = cl(c.standing + 15);
        const ln5 = c.line && c.line[c.village];
        const before = ln5 ? (ln5.past || []).map((x) => x.name).filter(Boolean) : [];
        const mine2 = (c.vil && c.vil.history ? c.vil.history.map((h) => h.name) : []).filter((n2) => !before.includes(n2));
        const all = before.concat(mine2);
        if (all.length) {
          P(L, "The stonemasons have carved the faces of everybody who has ever held this seat into the cliff, beginning with " + all[0] + ". They are " + joinList(all.concat([c.name])) + ". Yours is the last, and the largest.", "e");
          newsItem(c, "The monument above " + (c.founded ? c.founded.name : vName2(c.village)) + " is finished. " + all.length + " faces before " + c.name + "'s, cut in order, and room left for whoever comes next.", "THE VILLAGES", true);
        } else {
          P(L, "Your face is carved into the cliff. It is the first one, and there is a lot of room next to it.", "e");
          newsItem(c, c.name + "'s face has been cut into the cliff above " + (c.founded ? c.founded.name : vName2(c.village)) + ". It is the first.", "THE VILLAGES", true);
        }
      } else P(L, b.n + ": done. " + b.e, "e");
    }
    if (kind === "exams") {
      const g = rr(80000, 200000); c.ryo += g; c.standing = cl(c.standing + 10);
      P(L, eraOf(c).hideVillages ? "You mustered the clan and took the season\u2019s contract. +" + money(g) : "You hosted " + TT(c, "exam") + ". Every village sent genin and every daimyo sent money. +" + money(g), "g");
    }
    if (kind === "summit") {
      /* the old summit picked a random neighbour and rolled a die. this one is a room with an agenda. */
      const clanMode = eraOf(c).hideVillages;
      const agenda = (arg && arg.agenda) || "alliance";
      const invited = (arg && arg.invited) || [];
      if (!invited.length) { P(L, "You called a summit, but you did not invite anybody.", "b"); return; }
      worldEnsure(c);
      if (!c.pacts) c.pacts = {};
      const nameOf = (k) => clanMode ? "the " + k + " clan" : ((VILLAGES.find((v) => v.id === k) || {}).name || k);
      const host = c.founded ? c.founded.name : clanMode ? "the " + c.clan + " clan" : (VILLAGES.find((v) => v.id === c.village) || {}).name;
      const base = 30 + c.stats.int * 0.45 + c.standing * 0.3 + (c.rule.built.includes("archive") ? 6 : 0);
      const cost = { alliance: 0, pact: 0, hunt: 40000, trade: 0, beast: 0 }[agenda] || 0;
      if (cost && c.ryo < cost) { P(L, "You called a summit, but you do not have the money for it.", "b"); return; }
      c.ryo -= cost;
      const signed = [], refused = [];
      invited.forEach((k) => {
        const already = c.rule.allies.includes(k);
        const atWar = c.war && (c.war.foes || []).some((f) => f.key === k);
        let odds = base + (already ? 22 : 0) - (atWar ? 45 : 0);
        if (agenda === "pact") odds += 16;
        if (agenda === "trade") odds += 10;
        if (agenda === "hunt") odds += c.infamy > 60 ? -12 : 6;
        if (agenda === "beast") odds -= 10;
        if (roll(cl(odds, 4, 95))) signed.push(k); else refused.push(k);
      });
      const yr = c.year;
      if (agenda === "alliance") {
        signed.forEach((k) => { if (!c.rule.allies.includes(k)) c.rule.allies.push(k); });
        if (signed.length) {
          c.standing = cl(c.standing + 4 + signed.length * 3);
          P(L, joinList(signed.map(nameOf)) + " signed an alliance with you. They will fight for you when you call them.", "e");
          newsItem(c, "A summit at " + host + " has ended with " + joinList(signed.map(nameOf)) + " sworn to " + host + ". Between them they can field more than anyone else in the world.", "THE COURTS", true);
        }
      } else if (agenda === "pact") {
        signed.forEach((k) => { c.pacts[k] = yr + rr(8, 16); });
        if (signed.length) {
          c.standing = cl(c.standing + 6);
          P(L, joinList(signed.map(nameOf)) + " signed a promise of peace. They will not attack you, and you cannot attack them without breaking it.", "g");
          newsItem(c, joinList(signed.map(nameOf)) + " and " + host + " have signed non-aggression at a summit. The borders are quiet for the first time in years.", "THE COURTS", true);
        }
      } else if (agenda === "hunt") {
        if (signed.length >= 2) {
          c.orgSuppressed = yr + rr(6, 12);
          c.standing = cl(c.standing + 10);
          P(L, "You have agreed to hunt the criminal organizations together. " + joinList(signed.map(nameOf)) + " will send their hunter-nin, and all of them will be under one command.", "e");
          newsItem(c, "A joint hunt has been agreed at " + host + ". " + joinList(signed.map(nameOf)) + " will share bingo book intelligence and hunt under one command for the first time in history.", "THE COURTS", true);
        } else P(L, "Too few of the others wanted to send hunter-nin, so there will be no joint hunt.", "b");
      } else if (agenda === "trade") {
        const gain = signed.length * rr(60000, 140000);
        c.ryo += gain;
        signed.forEach((k) => { if (c.world.stability[k] !== undefined) c.world.stability[k] = cl(c.world.stability[k] + 5); });
        if (signed.length) {
          c.standing = cl(c.standing + 3);
          P(L, "Trade terms agreed with " + joinList(signed.map(nameOf)) + ". More goods are coming in, and the village is earning more. +" + money(gain), "g");
          newsItem(c, "Trade terms agreed at " + host + " with " + joinList(signed.map(nameOf)) + ". Mission rates across three countries moved the same week.", "THE MARKETS", true);
        }
      } else if (agenda === "beast") {
        if (signed.length >= 2) {
          c.standing = cl(c.standing + 8);
          signed.forEach((k) => { if (c.world.stability[k] !== undefined) c.world.stability[k] = cl(c.world.stability[k] + 8); });
          P(L, "You have all agreed that nobody moves a jinchuriki across a border without telling the others first.", "e");
          newsItem(c, "A tailed beast accord has been signed at " + host + ". " + joinList(signed.map(nameOf)) + " have agreed to declare every host and every transfer.", "THE COURTS", true);
        } else P(L, "Nobody wanted to admit which tailed beasts they have, so there is no agreement.", "b");
      }
      if (refused.length) {
        c.standing = cl(c.standing - refused.length * 2);
        P(L, joinList(refused.map(nameOf)) + " refused and left early. Everybody knows that your summit failed.", "b");
        newsItem(c, "The summit at " + host + " broke up with " + joinList(refused.map(nameOf)) + " walking out. Nobody is calling it a success.", "THE COURTS", refused.length >= 2);
        /* a failed summit is how wars start */
        if (refused.length >= 2 && !c.war && roll(30)) {
          const angry = refused.filter((k) => !clanMode ? VILLAGES.some((v) => v.id === k) : true);
          if (angry.length) { P(L, "Two of the others left the table and are making a deal without you. You will hear about it within the year.", "b"); c.summitGrudge = angry.slice(0, 2); }
        }
      }
      addTitle(c, "Held a summit");
      return;
    }
    if (kind === "apprentice") {
      if (c.rule.apprentice) { const A = c.rule.apprentice, n = A.last === c.year ? 0 : 1; A.last = c.year; lift(A, n ? rr(4, 9) : 0, A.age || 14, { by: power(c) }); P(L, c.rule.apprentice.name + " has improved this year. Power " + grade(c.rule.apprentice.pw) + ".", "g"); }
      else { c.rule.apprentice = { name: randName(roll(50) ? "m" : "f"), age: 13, pw: rr(18, 26) }; P(L, "You have taken " + c.rule.apprentice.name + " on as your personal student.", "e"); }
    }
    if (kind === "successor") {
      const n2 = c.rule.apprentice ? c.rule.apprentice.name : c.kids.length ? c.kids[0].name : randName(roll(50) ? "m" : "f");
      c.rule.successor = n2; addTitle(c, "Named a successor");
      P(L, "You have named " + n2 + " as your successor.", "e");
    }
    if (kind === "assign") {
      const g = rr(60000, 160000); c.ryo += g; c.standing = cl(c.standing + 4);
      P(L, "You gave your best squads the missions that pay the most. The village and you both earned money. +" + money(g), "g");
    }
    if (kind === "pardon") { c.standing = cl(c.standing + 5); P(L, "You pardoned a missing-nin and gave them work. Some of the elders are angry with you about it.", "g"); }
  });
  setModal(null);
}


/* ---------- path / powers / people ---------- */
export function promote(game, target) {
  const { promote, commit, spend, joninOdds, V, stageInvestiture, setModal } = game;
  commit((c, L) => {
    spend(c);
    if (target === 4) {
      /* there are about twenty jonin in a village. you do not get promoted into a full roll —
         somebody has to die, retire, or be sent somewhere they do not come back from. */
      if (!c.joninVacancy) {
        P(L, pick([
          cap(TT(c, "council")) + " turned you down: there are already fifty jonin, and none of them is leaving this year.",
          "You were turned down, but not because of what you can do. No jonin has died or retired this year, so there is no free place.",
          "You were told that you are good enough, and that there is no free place for you.",
        ]), "b");
        return;
      }
      if (power(c) < 52) { P(L, "You applied, but the others have been doing this for ten years, and you are not as good as they are yet.", "b"); return; }
      if (roll(joninOdds(c))) {
        c.joninVacancy = false; c.rank = 4; c.rankName = rankLabel(c, 4); P(L, TT(c, "joninPass"), "e");
        newsItem(c, c.name + " has been raised to Jonin in " + vName2(c.village) + ".", "THE VILLAGES", true); } else P(L, pick([
      "Your " + TT(c, "jonin") + " was turned down. There are barely twenty of them in the whole village, and there will not be another one this year.",
      cap(TT(c, "council")) + " read your file and turned you down. Two others were turned down as well, and one of them has ten more years of experience than you.",
      "You were turned down. They did not say that you are not good enough. They said that no post is free.",
    ]), "b"); }
    if (target === 5) {
    if (roll(cl(20 + (power(c) - 68) * 2.5 + c.standing * 0.25, 3, 88))) {
      c.rank = 5; c.rankName = rankLabel(c, 5); addTitle(c, c.rankName);
      P(L, eraOf(c).hideVillages ? "You command the war bands of the clan now. No captain does anything without telling you." : "You were made " + c.rankName + ". Every jonin in the village takes orders from you now, and you have a place at the Kage's table.", "e");
      newsItem(c, c.name + " has been appointed " + c.rankName + (eraOf(c).hideVillages ? " of the " + c.clan : " of " + vName2(c.village)) + ".", "THE VILLAGES");
    } else P(L, "The Kage's office chose somebody else for " + rankLabel(c, 5) + " this year.", "b");
  }
    if (target === 6) {
      /* stepping down (or being deposed) only closes the door on the seat you left —
         a different village has never heard that story and will judge you on your own
         record there, same as anybody else who walks in with a strong file. */
      if (c.retired && c.retiredFrom === c.village) {
        P(L, "You gave up this seat of your own free will, and the village does not give it back to anybody who did that. You could only take it by force.", "b");
        return;
      }
      const seatHeld = !eraOf(c).hideVillages && c.line && c.line[c.village] && c.line[c.village].current && !c.line[c.village].current.player;
      if (seatHeld && c.standing < 92) {
        P(L, ((c.kages[c.village] && c.kages[c.village].name) || "The present Kage") + " holds the seat, and nobody wants to replace them. You would need the whole village behind you.", "b");
        return;
      }
      if (roll(cl(12 + (power(c) - 78) * 2.2 + (c.standing - 60) * 0.7, 2, 85))) {
        /* a second seat, wherever it is, is a fresh reign — not an extension of the one
           you already stepped down from, and not still carrying that village's treasury
           and council into an office it has never set foot in */
        c.retired = false; c.retiredFrom = null; c.vil = null;
        if (eraOf(c).hideVillages) {
          const kt = eraOf(c).kage || "Clan Head";
          c.rank = 6; c.rankName = kt; addTitle(c, kt); c.standing = 100;
          if (c.clan !== "Civilian-born") c.clanHeads[c.clan] = c.name;
          initVillage(c, "the " + c.clan + " clan", kt);
          P(L, "The elders have chosen you. You are the " + kt + " of the " + c.clan + " now.", "e");
          newsItem(c, c.name + " has been named " + kt + " of the " + c.clan + " clan.", "THE COURTS", true);
        } else {
          const kt = eraOf(c).kage || V.kage;
          const ln = c.line[c.village] || (c.line[c.village] = buildLine(c, c.village));
          const before = ln.current && ln.current.name;
          const beforeId = ln.current && ln.current.id;
          ln.past.push({ ...ln.current, to: c.year - 1 });
          ln.current = { id: null, name: c.name, from: c.year, term: 999, player: true };
          c.rank = 6; c.rankName = kageOrdinal(ln) + " " + kageWordFor(c, c.village); c.standing = 100;
          if (c.anbu) { const cd = c.anbu.code; addTitle(c, TT(c, "anbuName") + " (retired)"); c.anbu = null; P(L, "You left the ANBU in the same week. Your ANBU name, " + cd + ", will not be used again. Nobody can hold the seat and wear the mask.", "n"); }
          addTitle(c, c.rankName);
          initVillage(c, V.name, kageWordFor(c, c.village)); c.vil.gen = ln.past.length + 1;
          c.kages[c.village] = { named: null, name: c.name, title: c.rankName };
          P(L, "The jonin voted for you, and Daimyo " + (c.daimyo[c.village] ? c.daimyo[c.village].name : "of the " + V.land) + " has confirmed it. You are the " + c.rankName + " of " + V.name + ".", "e");
          stageInvestiture(c, { title: c.rankName, seat: V.name, how: "elected", line: "The daimyo has agreed to it." });
          if (before && before !== c.name) {
            newsItem(c, before + " has stepped down after " + Math.max(1, c.year - (ln.past[ln.past.length - 1].from || c.year)) + " years and handed the seat to " + c.name + ", " + c.rankName + " of " + V.name + ".", "THE VILLAGES", true);
            if (beforeId && NAMED[beforeId]) P(L, before + " gave the seat to you and has gone back to the field. They are still alive, and still stronger than almost everybody in the village.", "n");
          } else newsItem(c, c.name + " has been named " + c.rankName + " of " + V.name + ".", "THE VILLAGES", true);
        }
      } else P(L, "The council chose somebody else for the post, and you congratulated them.", "b");
    }
  });
  setModal(null);
}

export function foundVillage(game) {
  const { commit, spend, stageInvestiture, setModal, vName, setVName, pw } = game;
  if (!vName.trim()) return;
  commit((c, L) => {
    if (!canFoundVillage(c, pw)) return; spend(c);
    const raw = vName.trim().replace(/gakure$/i, "").replace(/kage$/i, "").replace(/[^A-Za-z'\- ]/g, "").trim();
    const base = raw ? raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase() : "Kage";
    const nm = base + "gakure";
    const kageWord = base + "kage";
    const land = (/^Land/.test(c.camp.land) ? "the " : "") + c.camp.land, life = c.camp.like || (livesAs(c, c.camp.spot)[0] || {}).v || null, spot = c.camp.spot || null, built = mendBuilt(c.camp.built);
    const title = "First " + kageWord;
    c.founded = { name: nm, land, title, kageWord, y: c.year, clans: c.coalition.slice(), ...(life ? { like: life } : {}), ...(spot ? { spot } : {}), ...(built ? { built } : {}) }; c.camp = null; if (life) moveHome(c, life); c.rank = 6; c.rankName = title; c.standing = 100; c.rogue = false; c.bingo = null;
    stageInvestiture(c, { title, seat: nm, how: "founded", line: "The village was founded this year." });
    if (c.anbu) { const cd2 = c.anbu.code; addTitle(c, TT(c, "anbuName") + " (retired)"); c.anbu = null; P(L, "You left the ANBU before the village was founded. Your ANBU name was " + cd2 + ". The founder of a village cannot be in the ANBU.", "n"); }
    initVillage(c, nm, kageWord);
    addTitle(c, title, "Village Founder");
    P(L, "You have founded a village in " + land + ", together with the " + c.coalition.join(", the ") + ". The first children have begun at its Academy.", "e");
    P(L, nm + " has been founded. The clans who followed you signed the charter and made you " + title + ".", "e");
  });
  setModal(null); setVName("");
}
