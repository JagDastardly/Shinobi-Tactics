/* actions/village */
import { lift } from "../core/grown.js";
import { VILLAGES } from "../data/villages.js";
import { NAMED, TT, eraOf, killFeat, killNamed, newsItem, rankLabel } from "../data/shinobi.js";
import { isGone, lvlOf } from "../world/calendar.js";
import { addTitle, buildLine, cap, kageOrdinal, kageWordFor } from "../world/kagelines.js";
import { beginClanWar, beginWar, joinList } from "../war/greatwars.js";
import { vName2, worldEnsure } from "../world/incidents.js";
import { COUNCIL_STANCE, DECREES, councilLoyalty, initVillage, makeCouncil } from "../world/village.js";
import { P, assignNature, cl, money, pick, power, randName, roll, rr } from "../core/helpers.js";
import { isPlayerNamed } from "../world/court.js";
import { grade } from "../core/grades.js";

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
      P(L, "You spent the season on " + m.name + ", " + m.role + ". Loyalty " + m.loyalty + ".", "g");
    }
    if (kind === "dismiss") {
      const m = v.council[arg];
      v.council[arg] = { name: randName(roll(50) ? "m" : "f"), role: m.role, loyalty: rr(50, 80), stance: pick(COUNCIL_STANCE) };
      v.council.forEach((x, i) => { if (i !== arg) x.loyalty = cl(x.loyalty - rr(6, 15)); });
      v.morale = cl(v.morale - 4);
      P(L, "You removed " + m.name + " from the council and put " + v.council[arg].name + " in the seat. The others watched carefully.", "b");
      newsItem(c, m.name + " has been removed from the " + v.name + " council without explanation.");
    }
    if (kind === "purge") {
      v.council = makeCouncil();
      v.council.forEach((m) => (m.loyalty = cl(m.loyalty + 15)));
      v.morale = cl(v.morale - 22); c.infamy = cl(c.infamy + 12);
      P(L, "You replaced the entire council in one night. The new one is loyal. The village is very quiet about it.", "e");
      newsItem(c, "The entire " + v.name + " council has been replaced in a single night.");
    }
    if (kind === "decree") {
      const d = DECREES.find((x) => x.id === arg);
      if (v.decrees.includes(d.id)) return;
      if (d.cost && v.treasury < d.cost) { P(L, "The treasury cannot carry it. " + money(d.cost) + " needed.", "b"); return; }
      const ch = cl(councilLoyalty(v) * 0.9 + c.stats.int * 0.3 - (d.dark ? 22 : 0), 5, 95);
      if (roll(ch)) {
        v.decrees.push(d.id);
        if (d.cost) v.treasury -= d.cost;
        if (d.gold) v.treasury += d.gold;
        Object.entries(d.e).forEach(([k, val]) => { v[k] = k === "shinobi" ? v[k] + val : cl(v[k] + val); });
        if (d.dark) v.council.forEach((m) => (m.loyalty = cl(m.loyalty - rr(4, 12))));
        P(L, "Decree passed: " + d.n + ". " + d.t, "e");
        newsItem(c, v.name + " has enacted " + d.n + " by order of the " + c.rankName + ".");
      } else {
        v.council.forEach((m) => (m.loyalty = cl(m.loyalty - rr(1, 5))));
        P(L, "The council voted down " + d.n + ". You do not have the room.", "b");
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
    if (reason === "kage") P(L, "You handed the mask back the day you took the hat. " + code + " is retired. The tower cannot run the black operations and be answerable for them at the same time.", "e");
    else { c.standing = cl(c.standing - 3); P(L, "You handed " + code + " back. The mask goes in a drawer with the others and nobody thanks you for the years.", "n"); }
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
      P(L, "You were given Squad " + c.anbu.squad + " to run. Four masks answer to yours now.", "e");
      newsItem(c, "A new squad captain has been appointed inside " + TT(c, "anbuName") + ". No name was released.");
    } else {
      c.anbu.commander = true; addTitle(c, TT(c, "anbuName") + " Commander");
      c.standing = cl(c.standing + 15);
      P(L, "You were made Commander of " + TT(c, "anbuName") + " at " + c.age + ". Every black operation in the village crosses your desk before it happens.", "e");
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
    P(L, "A coffin came up out of the ground and " + NAMED[id].name + " walked out of it. They are not pleased about it. Holding them will cost you " + Math.max(3, Math.round(lvlOf(c, id) / 14)) + " chakra every turn you fight.", "e");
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
      P(L2, "You stop correcting people. Let them call you what they like.", "n");
    } else {
      c2.epithet = name;
      c2.epithetPicked = true;
      P(L2, "You started answering to " + name + ". It sticks faster once you stop flinching at it.", "n");
    }
  });
}

export function rule(game, kind, arg) {
  const { rule, c, startBattle, setModal, shadowKillOdds, commit, spend, setC, buildList } = game;
  if (kind === "coup") { const K = c.kages[c.village]; startBattle(K.named || "kage", { type: "coup", seize: true }, 0, "You walked into the tower and told " + K.name + " why you were there.", K.named ? null : { name: K.name, title: K.title }); setModal(null); return; }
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
        if (K.named) { killNamed(c2, K.named, L2, "was found dead in the tower with no sign anyone had been there", null); killFeat(c2, L2, K.named); }
        else newsItem(c2, K.name + ", " + title2 + " of " + vName2(c2.village) + ", was found dead in the tower overnight. No sign of forced entry, and nobody has a name to put to it.", "OBITUARIES", true);
        c2.kages[c2.village] = { named: null, name: randName(roll(50) ? "m" : "f"), title: title2 };
        P(L2, "You were gone before anyone found the body. The mask means nobody will ever connect it to you.", "e");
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
  if (kind === "declareClan") { commit((c, L) => { spend(c); beginClanWar(c, L, arg); if (c.war && !c.war.declared) { c.war.momentum = cl(c.war.momentum + 8); c.war.declared = true; } const n = Array.isArray(arg) ? arg.length : 1; c.standing = cl(c.standing - 4 * n); if (n > 1) P(L, "You declared on " + n + " clans in one sitting. Your own captains asked you to say it again slowly.", "b"); }); setModal(null); return; }
  if (kind === "declare") { commit((c, L) => { spend(c); beginWar(c, L, arg); if (c.war && !c.war.declared) { c.war.momentum = cl(c.war.momentum + 8); c.war.declared = true; } const n = Array.isArray(arg) ? arg.length : 1; c.standing = cl(c.standing - 6 * n); P(L, n > 1 ? "You declared on " + n + " at once. Your own people are not behind it and neither is the daimyo." : "You declared it yourself. Your own people are not all behind it.", "b"); }); setModal(null); return; }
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
          P(L, "The masons started at the far end with " + all[0] + " and worked along the cliff. " + joinList(all.concat([c.name])) + ", every face that has held this seat, yours last and largest.", "e");
          newsItem(c, "The monument above " + (c.founded ? c.founded.name : vName2(c.village)) + " is finished. " + all.length + " faces before " + c.name + "'s, cut in order, and room left for whoever comes next.", "THE VILLAGES", true);
        } else {
          P(L, "Yours is the first face on the cliff. There is a great deal of blank rock to the right of it and everybody has noticed.", "e");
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
      if (!invited.length) { P(L, "You called a summit and invited nobody to it.", "b"); return; }
      worldEnsure(c);
      if (!c.pacts) c.pacts = {};
      const nameOf = (k) => clanMode ? "the " + k + " clan" : ((VILLAGES.find((v) => v.id === k) || {}).name || k);
      const host = c.founded ? c.founded.name : clanMode ? "the " + c.clan + " clan" : (VILLAGES.find((v) => v.id === c.village) || {}).name;
      const base = 30 + c.stats.int * 0.45 + c.standing * 0.3 + (c.rule.built.includes("archive") ? 6 : 0);
      const cost = { alliance: 0, pact: 0, hunt: 40000, trade: 0, beast: 0 }[agenda] || 0;
      if (cost && c.ryo < cost) { P(L, "You cannot fund the summit you just called.", "b"); return; }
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
          P(L, joinList(signed.map(nameOf)) + " signed. They are sworn to you now, which means they can be called when it matters and not before.", "e");
          newsItem(c, "A summit at " + host + " has ended with " + joinList(signed.map(nameOf)) + " sworn to " + host + ". Between them they can field more than anyone else in the world.", "THE COURTS", true);
        }
      } else if (agenda === "pact") {
        signed.forEach((k) => { c.pacts[k] = yr + rr(8, 16); });
        if (signed.length) {
          c.standing = cl(c.standing + 6);
          P(L, joinList(signed.map(nameOf)) + " signed non-aggression. They cannot march on you while the ink holds, and you cannot march on them without tearing it up.", "g");
          newsItem(c, joinList(signed.map(nameOf)) + " and " + host + " have signed non-aggression at a summit. The borders are quiet for the first time in years.", "THE COURTS", true);
        }
      } else if (agenda === "hunt") {
        if (signed.length >= 2) {
          c.orgSuppressed = yr + rr(6, 12);
          c.standing = cl(c.standing + 10);
          P(L, "A joint hunt is agreed. " + joinList(signed.map(nameOf)) + " will put their own hunter-nin under one command. The organisations are about to have a much worse decade.", "e");
          newsItem(c, "A joint hunt has been agreed at " + host + ". " + joinList(signed.map(nameOf)) + " will share bingo book intelligence and hunt under one command for the first time in history.", "THE COURTS", true);
        } else P(L, "Not enough of them would commit hunter-nin. A joint hunt with one signature is a press release.", "b");
      } else if (agenda === "trade") {
        const gain = signed.length * rr(60000, 140000);
        c.ryo += gain;
        signed.forEach((k) => { if (c.world.stability[k] !== undefined) c.world.stability[k] = cl(c.world.stability[k] + 5); });
        if (signed.length) {
          c.standing = cl(c.standing + 3);
          P(L, "Trade terms agreed with " + joinList(signed.map(nameOf)) + ". The roads open and the treasury feels it immediately. +" + money(gain), "g");
          newsItem(c, "Trade terms agreed at " + host + " with " + joinList(signed.map(nameOf)) + ". Mission rates across three countries moved the same week.", "THE MARKETS", true);
        }
      } else if (agenda === "beast") {
        if (signed.length >= 2) {
          c.standing = cl(c.standing + 8);
          signed.forEach((k) => { if (c.world.stability[k] !== undefined) c.world.stability[k] = cl(c.world.stability[k] + 8); });
          P(L, "A beast accord. Nobody moves a jinchuriki across a border without telling the others first. They signed it.", "e");
          newsItem(c, "A tailed beast accord has been signed at " + host + ". " + joinList(signed.map(nameOf)) + " have agreed to declare every host and every transfer.", "THE COURTS", true);
        } else P(L, "Nobody wanted to be the first to say out loud what they are holding.", "b");
      }
      if (refused.length) {
        c.standing = cl(c.standing - refused.length * 2);
        P(L, joinList(refused.map(nameOf)) + " refused and left early. A summit you called and lost is worse than one you never called.", "b");
        newsItem(c, "The summit at " + host + " broke up with " + joinList(refused.map(nameOf)) + " walking out. Nobody is calling it a success.", "THE COURTS", refused.length >= 2);
        /* a failed summit is how wars start */
        if (refused.length >= 2 && !c.war && roll(30)) {
          const angry = refused.filter((k) => !clanMode ? VILLAGES.some((v) => v.id === k) : true);
          if (angry.length) { P(L, "Two of them left the table and went straight to each other's envoys. You will hear about this within the year.", "b"); c.summitGrudge = angry.slice(0, 2); }
        }
      }
      addTitle(c, "Held a summit");
      return;
    }
    if (kind === "apprentice") {
      if (c.rule.apprentice) { const A = c.rule.apprentice, n = A.last === c.year ? 0 : 1; A.last = c.year; lift(A, n ? rr(4, 9) : 0, A.age || 14, { by: power(c) }); P(L, c.rule.apprentice.name + " is coming along. Power " + grade(c.rule.apprentice.pw) + ".", "g"); }
      else { c.rule.apprentice = { name: randName(roll(50) ? "m" : "f"), age: 13, pw: rr(18, 26) }; P(L, "You took " + c.rule.apprentice.name + " as your personal student.", "e"); }
    }
    if (kind === "successor") {
      const n2 = c.rule.apprentice ? c.rule.apprentice.name : c.kids.length ? c.kids[0].name : randName(roll(50) ? "m" : "f");
      c.rule.successor = n2; addTitle(c, "Named a successor");
      P(L, "You named " + n2 + " to follow you. Whatever happens now, the seat is filled.", "e");
    }
    if (kind === "assign") {
      const g = rr(60000, 160000); c.ryo += g; c.standing = cl(c.standing + 4);
      P(L, "You put your best squads on high-paying contracts. The treasury and your cut both grew. +" + money(g), "g");
    }
    if (kind === "pardon") { c.standing = cl(c.standing + 5); P(L, "You pardoned a missing-nin and put them to work. Some of the elders will not forgive it.", "g"); }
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
          cap(TT(c, "council")) + " told you what they tell everyone: the roll is at strength. Fifty jonin, all of them breathing, none of them going anywhere this year.",
          "Denied, and not on merit. Nobody has died or stood down this year and the roll does not grow to fit talent.",
          "You were told you are ready and told there is nowhere to put you. Both things were said in the same sentence.",
        ]), "b");
        return;
      }
      if (power(c) < 52) { P(L, "You put your name in against people who have been jonin-grade for a decade. You are not there yet and the file says so.", "b"); return; }
      if (roll(joninOdds(c))) {
        c.joninVacancy = false; c.rank = 4; c.rankName = rankLabel(c, 4); P(L, TT(c, "joninPass"), "e");
        newsItem(c, c.name + " has been raised to Jonin in " + vName2(c.village) + ".", "THE VILLAGES", true);
        if (c.natures.length < 3) assignNature(c, L); } else P(L, pick([
      "Your " + TT(c, "jonin") + " was denied. There are barely twenty of them in the whole village and the list is not being lengthened this year.",
      cap(TT(c, "council")) + " read your file and passed. Two others were passed with you and one of them has ten years on you.",
      "Denied. They did not say you were not good enough. They said the seat above you is not empty.",
    ]), "b"); }
    if (target === 5) {
    if (roll(cl(20 + (power(c) - 68) * 2.5 + c.standing * 0.25, 3, 88))) {
      c.rank = 5; c.rankName = rankLabel(c, 5); addTitle(c, c.rankName);
      P(L, eraOf(c).hideVillages ? "The clan head put the war bands under you. Every captain reports to you before they move." : "You were made " + c.rankName + ". Every jonin in the village takes their orders through you, and the tower expects you at the table.", "e");
      newsItem(c, c.name + " has been appointed " + c.rankName + (eraOf(c).hideVillages ? " of the " + c.clan : " of " + vName2(c.village)) + ".", "THE VILLAGES");
    } else P(L, "The tower passed you over for " + rankLabel(c, 5) + " this year.", "b");
  }
    if (target === 6) {
      /* stepping down (or being deposed) only closes the door on the seat you left —
         a different village has never heard that story and will judge you on your own
         record there, same as anybody else who walks in with a strong file. */
      if (c.retired && c.retiredFrom === c.village) {
        P(L, "You stepped down here. This village does not hand the seat back to the person who put it down. You would have to take it, and everyone would know you took it.", "b");
        return;
      }
      const seatHeld = !eraOf(c).hideVillages && c.line && c.line[c.village] && c.line[c.village].current && !c.line[c.village].current.player;
      if (seatHeld && c.standing < 92) {
        P(L, ((c.kages[c.village] && c.kages[c.village].name) || "The sitting Kage") + " holds the seat and is not being asked to leave it. You would need the village behind you completely.", "b");
        return;
      }
      if (roll(cl(12 + (power(c) - 78) * 2.2 + (c.standing - 60) * 0.7, 2, 85))) {
        /* a second seat, wherever it is, is a fresh reign — not an extension of the one
           you already stepped down from, and not still carrying that village's treasury
           and council into a tower it has never set foot in */
        c.retired = false; c.retiredFrom = null; c.vil = null;
        if (eraOf(c).hideVillages) {
          const kt = eraOf(c).kage || "Clan Head";
          c.rank = 6; c.rankName = kt; addTitle(c, kt); c.standing = 100;
          if (c.clan !== "Civilian-born") c.clanHeads[c.clan] = c.name;
          initVillage(c, "the " + c.clan + " clan", kt);
          P(L, "The elders chose you. You are " + kt + " of the " + c.clan + " now.", "e");
          newsItem(c, c.name + " has been named " + kt + " of the " + c.clan + " clan.", "THE COURTS", true);
        } else {
          const kt = eraOf(c).kage || V.kage;
          const ln = c.line[c.village] || (c.line[c.village] = buildLine(c, c.village));
          const before = ln.current && ln.current.name;
          const beforeId = ln.current && ln.current.id;
          ln.past.push({ ...ln.current, to: c.year - 1 });
          ln.current = { id: null, name: c.name, from: c.year, term: 999, player: true };
          c.rank = 6; c.rankName = kageOrdinal(ln) + " " + kageWordFor(c, c.village); c.standing = 100;
          if (c.anbu) { const cd = c.anbu.code; addTitle(c, TT(c, "anbuName") + " (retired)"); c.anbu = null; P(L, "You handed the mask back the same week. " + cd + " is retired. The seat and the mask cannot be worn by the same person.", "n"); }
          addTitle(c, c.rankName);
          initVillage(c, V.name, kageWordFor(c, c.village)); c.vil.gen = ln.past.length + 1;
          c.kages[c.village] = { named: null, name: c.name, title: c.rankName };
          P(L, "They voted. Daimyo " + (c.daimyo[c.village] ? c.daimyo[c.village].name : "of the " + V.land) + " signed it. You are " + c.rankName + " of " + V.name + ".", "e");
          stageInvestiture(c, { title: c.rankName, seat: V.name, how: "elected", line: "The daimyo signed it the same afternoon." });
          if (before && before !== c.name) {
            newsItem(c, before + " has stepped down after " + Math.max(1, c.year - (ln.past[ln.past.length - 1].from || c.year)) + " years and handed the seat to " + c.name + ", " + c.rankName + " of " + V.name + ".", "THE VILLAGES", true);
            if (beforeId && NAMED[beforeId]) P(L, before + " handed you the hat and went back to the field. They are still alive and still stronger than most of the village.", "n");
          } else newsItem(c, c.name + " has been named " + c.rankName + " of " + V.name + ".", "THE VILLAGES", true);
        }
      } else P(L, "They chose someone else. You smiled through it.", "b");
    }
  });
  setModal(null);
}

export function foundVillage(game) {
  const { foundVillage, vName, commit, spend, vLand, stageInvestiture, setModal, setVName, setVLand } = game;
  if (!vName.trim()) return;
  commit((c, L) => {
    spend(c);
    const raw = vName.trim().replace(/gakure$/i, "").replace(/kage$/i, "").replace(/[^A-Za-z'\- ]/g, "").trim();
    const base = raw ? raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase() : "Kage";
    const nm = base + "gakure";
    const kageWord = base + "kage";
    const land = vLand.trim() ? (/^land/i.test(vLand.trim()) ? vLand.trim() : "Land of " + vLand.trim()) : "an unclaimed valley";
    const title = "First " + kageWord;
    c.founded = { name: nm, land, title, kageWord }; c.rank = 6; c.rankName = title; c.standing = 100; c.rogue = false; c.bingo = null;
    stageInvestiture(c, { title, seat: nm, how: "founded", line: "There was nothing there last year." });
    if (c.anbu) { const cd2 = c.anbu.code; addTitle(c, TT(c, "anbuName") + " (retired)"); c.anbu = null; P(L, "You retired " + cd2 + " before the charter was signed. A village founder does not also answer to a mask.", "n"); }
    initVillage(c, nm, kageWord);
    addTitle(c, title, "Village Founder"); c.ryo = Math.max(0, c.ryo - 200000);
    P(L, "You broke ground in " + land + ". Walls, an academy, a mission desk, a stone face with your name under it.", "e");
    P(L, nm + " exists. The clans who followed you signed the charter and named you " + title + ".", "e");
  });
  setModal(null); setVName(""); setVLand("");
}
