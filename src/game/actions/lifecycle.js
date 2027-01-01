/* Being born, aging a year, dying, and the next generation */
import { greatWarAt } from "../world/kagelines.js";
import { drift } from "../data/kinLooks.js";
import { handOn } from "../core/clanRel.js";
import { inTime, renew } from "../world/figures.js";
import { mendPractice, pointsAt } from "../core/practice.js";
import { heirAim, heirRank } from "../systems/nature.js";
import { lift } from "../core/grown.js";
import { usualTempers, world } from "../core/home.js";
import "../data/natures.js";
import { fallen } from "../systems/cellScenes.js";
import { cellOf } from "../systems/cell.js";
import { ask, runHeirs, runYearly } from "../systems/registry.js";
import { gradEarly, ownGradAge } from "../systems/gradlaw.js";
import { CLANS, BEASTS, VILLAGES } from "../data/villages.js";
import { MOVES } from "../data/jutsu.js";
import { ERAS, NAMED, TT, eraOf, freshName, newsItem, rankLabel } from "../data/shinobi.js";
import { lastShown, yearOver } from "../core/suggest.js";
import { isWoman, mend, personLook, lookFor } from "../data/looks.js";
import { isDead, namedVillage } from "../world/named.js";
import { rollBounties } from "../world/wanted.js";
import { AH, TIMELINE, lvlOf } from "../world/calendar.js";
import { ironRecord } from "../law/scales.js";
import { FAMILY_TAGS, chron, deed, echo, familyOf, lifeRecord } from "../world/chronicle.js";
import { milestoneTick } from "../life/destinations.js";
import { yearReview } from "../life/road.js";
import { warRoomYear } from "../war/warroom.js";
import { v12Heir } from "../world/legacy.js";
import { lucky, luckyPick, unlucky } from "../core/luck.js";
import { bodyAge, lostTo, lostYears, yearsWord } from "../core/years.js";
import { historicOf, KAGE_LINE, VILLAGE_FOUNDED, addTitle, advanceLines, buildLine, eraAtYear, eraSpan, kageOrdinal, kageWordFor, rollDaimyo, seedBackIssues, seedHistoricDeaths, villageExists } from "../world/kagelines.js";
import { beginWar, committedAllies, enemyReinforce, focusFoe, freeSites, joinList, knockFoeOut, liveFoes, reportWithdrawals, warYear } from "../war/greatwars.js";
import { vName2, worldEnsure, there } from "../world/incidents.js";
import { worldTick } from "../clans/feuds.js";
import { inStory, own as ownName } from "../core/ids.js";
import { fightsFor, folkOf } from "../core/clanfolk.js";
import { fillFolk, moreFolk, newHead } from "../systems/clanlife.js";
import { VILLAGE_EVENTS, buildClanMembers, clanHeadTick, councilLoyalty, greatWarTick, headOf, initClanHeads, initVillage, kageTitleFor, karaTick, liveClans, ownNames } from "../world/village.js";
import { P, RANKS, STAT_KEYS, assignNature, cl, clone, fullName, loss, money, newChar, pick, power, randName, roll, rr, clanName } from "../core/helpers.js";
import { CANON_KIN, CANON_STARTS, SQUADS, otsutsukiTick, relationTick } from "../life/starts.js";
import { eyeTick, wayTick } from "../powers/eyes.js";
import { madaraDie, madaraTick } from "../story/madara.js";
import { bingoTick, bountyTick, checkEpithet } from "../powers/arts.js";
import { bondTick } from "../systems/bond.js";
import { fieldEnd } from "../war/field.js";
import { folkTick } from "../life/folk.js";
import "../data/missions.js";
import { DILEMMAS } from "../life/dilemmas.js";
import { rollTick, transmigrantTick } from "../world/court.js";
import { assignSenseiSquad, clanLadderTick, studentTitleTick } from "../clans/ladder.js";
import { KG_KINDS, kgMoves, registerClanKG } from "../clans/founding.js";
import { adopt, elsewhere, movedHere, worldFor } from "../core/made.js";
import { TRAITS } from "../data/gifts.js";
import { SAVE_STEP } from "../core/migrate.js";
import { squadLine } from "../systems/oldsquad.js";
import { earlyYears } from "../systems/childhood.js";
import { temperPick } from "../systems/nature.js";
import "../core/growth.js";
import { begun } from "../systems/nature.js";
import { newYear, timeOf } from "../core/time.js";
import { RETIREMENTS } from "../life/wholelife.js";
import { kidBirth, showBirth } from "../core/affinity.js";
import { boneless, isOpen, openStart } from "../systems/openings.js";
import { RELEASE, swordOf, withSword } from "../data/kaguya.js";
import { GEAR } from "../data/accessories.js";
import { saves } from "../systems/owed.js";
import { broodOf, eyeOf, heirLook, kinAfter, settleGenes, sibAge } from "../core/kin.js";
import { tollTick } from "../world/doings.js";
import { orgsInit, safeTick } from "../world/organizations.js";
import { landsInit } from "../world/lands.js";
import { firstName } from "../core/text.js";
import { planFilm } from "../ui/villageFilm.js";

export function begin(game) {
  const { begin, preview, draft, setC, setLog, setScreen, setModal, setArrival, setArrivalLeaving } = game;
  const ok = preview && preview.clanChoice === draft.clan && preview.village === draft.village && preview.era === draft.era && preview.gender === draft.gender && preview.otsuEyeChoice === draft.otsuEye;
  const ch = ok ? clone(preview) : newChar(draft.name.trim(), draft.gender, draft.village, draft.clan, draft.era, draft.otsuEye);
  /* who was rolled on the last page is somebody of this life from here on: without it, a face that nobody has chosen was drawn as in the first versions */ world(ch);
  if (draft.name.trim()) { ch.name = fullName(draft.name, ch.clan, draft.single); if (draft.canon === "own" && inStory(ch.name)) ch.name = ownName(ch.name); /* somebody who happens to be called like one of the histories is not that person */ if (!ch.name.includes(" ")) ch.family = ch.clan !== "Civilian-born" ? ch.clan : String(((ch.parents || {}).f || {}).name || "").split(" ").pop() || null; }
  if (ch.clan === "Hyuga" && draft.house) ch.houseWish = draft.house; /* learns the dances with a sword (data/kaguya.js) */ if (boneless(draft) && ch.clan === "Kaguya" && (!draft.canon || draft.canon === "own")) ch.kg = null;
  if (draft.noStory && draft.canon === "own") ch.noStory = draft.noStory === 2 ? 2 : 1; ch.combat = draft.combat || "grid"; ch.look = draft.look ? mend(draft.look) : null;
  const made = draft.canon === "own" ? worldFor(draft.world) : null, own = (CLANS.find((x) => x.n === ch.clan) || {}).made || null; if (made) { if (made.people !== true) ch.noStory = made.people === "kage" ? 2 : 1; ch.madeWorld = made; ch.extinct = made.gone.slice(); if (made.sim !== "chronicle") ch.simMode = made.sim; }
  const away = draft.canon === "own" && elsewhere(ch.village, made, ch.noStory !== 1, eraSpan(ch.era).from - 12).find((k) => k.n === ch.clan); if (away) { ch.risen = movedHere(ch.clan, ch.village); ch.cameFrom = away.from; }
  const v = VILLAGES.find((x) => x.id === ch.village);
  const era = ERAS.find((e) => e.id === ch.era);
  const span = eraSpan(ch.era);
  ch.birthYear = Math.max(TIMELINE[0].from, span.from - rr(10, 14));
  ch.eraChosen = ch.era;
  ch.era = eraAtYear(ch.birthYear);
  ch.year = ch.birthYear;
  /* if you chose a name out of the histories, you start as them */
  const CS = CANON_STARTS.find((x) => x.id === draft.canon) || null;
  if (CS && CS.era) {
    ch.canonId = CS.id;
    ch.name = CS.n;
    ch.village = CS.village;
    ch.clan = CS.clan;
    ch.gender = isWoman(CS.n) ? "f" : "m"; ch.look = personLook(CS.n, { clan: CS.clan, gender: ch.gender });
    if (CS.role === "born" && CS.born) { ch.birthYear = CS.born; ch.year = CS.born; } /* the year the histories give, so that the people of the story are the right age around them */
    ch.era = eraAtYear(ch.birthYear);
    if (CS.kg) ch.kg = CS.kg;
    const KIN = CANON_KIN[CS.id]; if (KIN && ch.parents) { ch.sibling = KIN[2] ? { name: KIN[2][0], g: KIN[2][1], alive: true, twin: false } : null; ["f", "m"].forEach((k, i) => { if (KIN[i]) ch.parents[k] = { ...(ch.parents[k] || {}), name: KIN[i][0], alive: !!KIN[i][1] }; }); }
    if (CS.polymath) ch.polymath = true;
    if (CS.copyNin) { ch.copyNin = true; ch.copied = 0; }
    if (CS.natures) { ch.natures = []; CS.natures.forEach((n) => { if (!ch.natures.includes(n)) ch.natures.push(n); }); }
    /* what the stories say they can do, by the age the stories say it: Genin at twelve, everybody else at twenty */
    ch.becomes = { to: { ...CS.stats }, by: CS.role === "kage" ? 20 : 12 };
    (CS.jutsu || []).forEach((j) => { if (!ch.jutsu.includes(j)) ch.jutsu.push(j); }); if (ch.age >= 10) { ch.jl = null; mendPractice(ch, ch.jutsu); }
    if (CS.id === "madara") {
      /* born on the year the histories have him, with the brother they have, and his whole life ahead on the calendar */
      ch.birthYear = 858; ch.year = 858; ch.era = eraAtYear(858);
      ch.sibling = { name: "Izuna Uchiha", g: "m", alive: true, canon: true };
      ch.madara = { done: {}, picks: {}, phase: "life", bond: 0, brothers: 4 };
      if (!ch.eye || ch.eye.t !== "Sharingan") ch.eye = { t: "Sharingan", lv: 0, mangekyo: false, eternal: false, rinnegan: false, blind: 0, heart: 0, edge: 0, hist: [] };
    }
    if (CS.role === "kage" && CS.seat) {
      /* work out which year that village's line hands over to you, strip your name out of
         the line so the world never runs an NPC copy, and be born the right age for it.
         this has to happen BEFORE any line is built, or the lines get built for the wrong year. */
      const vidS = CS.village;
      const canonId = { hashirama: "hashirama", tobirama: "tobirama", hiruzen: "hiruzen", minatoK: "minato", tsunadeK: "tsunade", kakashiK: "kakashi", narutoK: "narutoAdult" }[CS.id];
      let seatYear = eraSpan(CS.era).from, yr = VILLAGE_FOUNDED[vidS] || 890;
      if (canonId) {
        (KAGE_LINE[vidS] || []).some((e2) => {
          if (e2.id === canonId) { seatYear = yr; return true; }
          yr += e2.term || 20; return false;
        });
        ch.canonSeatId = canonId;
      }
      ch.birthYear = seatYear - (CS.seatAge || rr(30, 38));
      ch.year = ch.birthYear;
      ch.era = eraAtYear(ch.birthYear);
      ch.pendingSeat = { vid: vidS, atYear: seatYear };
      ch.seatYear = seatYear;
    }
  }
  seedHistoricDeaths(ch);
  ch.daimyo = rollDaimyo(ch);
  ch.clanHeads = initClanHeads(ch);
  ch.clanMembers = {};
  if (ch.clan !== "Civilian-born") {
    ch.clanMembers[ch.clan] = buildClanMembers(ch.clan);
    /* a house with no roll has no head to rename, and reaching into [0] of an
       empty roster threw during character creation */
    const roll0 = ch.clanMembers[ch.clan];
    if (roll0 && roll0.length) roll0[0].name = ch.clanHeads[ch.clan]; ownNames(ch); moreFolk(ch); fillFolk(ch);
  }
  if (own) { const K = KG_KINDS.find((k) => k.id === own.kind), pw = K.powers.find((x) => x.id === own.power) || K.powers[0]; adopt(ch, own, pw.cost, own.old > 2 ? 1 : 0); registerClanKG(ch); }
  ch.line = {};
  VILLAGES.forEach((v) => { if (villageExists(ch, v.id)) ch.line[v.id] = buildLine(ch, v.id); });
  advanceLines(ch, []);
  seedBackIssues(ch, 6);
  /* a life can start at four, by a choice under Options. The years before it are answered for, and written down */
  const four = game.startAge === "4" && !ch.canonId; if (four) { ch.birthYear -= 4; ch.age = 4; }
  const bornEra = ERAS.find((e) => e.id === ch.era);
  const L = [{ txt: bornEra.n + ", " + AH(ch.birthYear) + ". " + bornEra.d, k: "e", age: 0 }];
  if (ch.eraChosen !== ch.era) L.push({ txt: era.n + " begins in " + AH(span.from) + ", when you are " + (span.from - ch.birthYear) + ".", k: "n", age: 0 });
  L.push(
    { txt: ch.name + " was born in " + (villageExists(ch, ch.village) ? v.name + ", " + v.land : "the " + v.land) + ".", k: "e", age: 0 },
    { txt: ch.clan === "Civilian-born" ? "Your parents belong to no clan. They have a small house and a normal job." : isOpen(draft) && ch.clan === "Senju" ? "You were found after a flood when you were a few weeks old, and the Senju took you in." : "You belong to the " + ch.clan + " clan.", k: "n", age: 0 });
  if (ch.kg) L.push({ txt: "The elders whisper that the " + ch.kg + " runs in your blood.", k: "e", age: 0 });
  if (ch.beast) { const b = BEASTS.find((x) => x.id === ch.beast.id); L.push({ txt: "A tailed beast was sealed into you when you were a baby: " + b.name + ", " + b.t + ".", k: "e", age: 0 }); ch.standing = 22; }
  /* everything a canon start brings with it: the beast, the squad, the seat */
  if (CS && CS.era) {
    if (CS.beast && !ch.beast) {
      const bd = BEASTS.find((x) => x.id === CS.beast);
      if (bd) {
        ch.beast = { id: bd.id, name: bd.name, tails: bd.tails, nat: bd.nat, stage: 1, rel: CS.id === "narutoK" ? 100 : 5 };
        ch.beastsSealed = (ch.beastsSealed || []).concat([bd.name]);
        L.push({ txt: "Inside the seal on your stomach: " + bd.name + ", " + bd.t + ". Everybody in the village knows it, and nobody talks to you about it.", k: "e", age: 0 });
      }
    }
    if (CS.squad && SQUADS[CS.squad]) {
      const sq = SQUADS[CS.squad];
      ch.squad = { key: CS.squad, name: sq.n, sensei: sq.sensei };
      /* the canon cell IS your squad — no randomly generated teammates alongside it */
      ch.team = sq.mates.filter((m) => m !== CS.n).map((m) => ({ name: m, alive: true, canon: true, rel: rr(45, 70), per: "your teammate" }));
      ch.sensei = { name: sq.sensei, rel: rr(45, 65), alive: true, canon: true };
      ch.squadLocked = true;
      L.push({ txt: "You are placed on " + sq.n + " under " + sq.sensei + ", alongside " + joinList(ch.team.map((t) => t.name)) + ". " + sq.d, k: "e", age: 0 });
    }
    if (CS.seat && ch.pendingSeat) {
      const sAge = ch.pendingSeat.atYear - ch.birthYear;
      L.push({ txt: "You are " + CS.n + ". The seat is coming to you. The village turns to you in " + AH(ch.pendingSeat.atYear) + ", when you are " + sAge + "."
        + (sAge <= 23 ? " Nobody that young has held it before." : ""), k: "e", age: 0 });
    }
    L.push({ txt: CS.d, k: "n", age: 0 });
  }
  if (!(CS && CS.era)) openStart(ch, draft);
  begun(ch, draft, CS); settleGenes(ch); ch.sv = SAVE_STEP; ch.fam = {}; ch.bornAsk = 1; if (game.tourAsk !== "never" && game.ui === "life") ch.tourAsk = 1;
  renew(ch); if (four) { earlyYears(ch, L); ch.temperAsk = temperPick(null, usualTempers(ch), ch.child.l); }
  newYear(ch);
  if (ch.beast && !L.some((e) => /^A seal was inked|^Inside the seal/.test(e.txt))) { const b = BEASTS.find((x) => x.id === ch.beast.id); L.push({ txt: "A tailed beast was sealed into you when you were a baby: " + b.name + ", " + b.t + ".", k: "e", age: 0 }); ch.standing = 22; }
  ch.traits.forEach((t) => L.push({ txt: TRAITS[t.id].n + ". " + TRAITS[t.id].d, k: TRAITS[t.id].kind === "flaw" ? "b" : "g", age: 0 }));
  if (!ch.look) ch.look = lookFor(ch);
  ask("roots", ch); /* the people around you have lived before you came (systems/roots.js) */
  /* and so have the countries and the groups in them: their pages are not empty in the first year */
  { const W = worldEnsure(ch); if (!W.lands) W.lands = landsInit(ch); if (!ch.orgs) ch.orgs = orgsInit(ch); }
  setC(ch); setLog(L); setScreen("play"); setModal(null);
  const plan = game.setFilm && game.opening !== false ? planFilm(ch) : null; if (plan) { game.setFilm(plan); return; }
  if (villageExists(ch, ch.village)) {
    setArrival(ch.village);
    setTimeout(() => setArrivalLeaving(true), 4000);
    setTimeout(() => { setArrival(null); setArrivalLeaving(false); }, 4420);
  }
}


/* ---------- age up ---------- */
export function ageUp(game) {
  const { ageUp, c, setYearFlash, setC, commit, stageInvestiture, V, isLeader, endWar, EVENTS, die, cRef, setReview,
    ui, setDest } = game;
  if (c.madara && (c.madara.phase === "dead" || c.scene)) return;
  if (c.myClan) registerClanKG(c);
  setYearFlash((c.birthYear || 0) + c.age + 1);
  setTimeout(() => setYearFlash(null), 1230);
  setTimeout(() => setC((prev) => (prev && prev.eyeFlash ? { ...prev, eyeFlash: null } : prev)), 2600);
  let yearL = null;
  commit((c, L) => {
    yearL = L;
    c.yr = c.yr || {}; c.yr.left = c.actions; c.yr.leftOwn = timeOf(c).own; c.yr.leftPeople = timeOf(c).people; c.age += 1; newYear(c);
    /* a canon seat you were always going to inherit */
    if (c.pendingSeat && (c.birthYear || 0) + c.age === c.pendingSeat.atYear - 1 && !c.pendingSeat.warned) {
      c.pendingSeat.warned = true;
      const Vw = VILLAGES.find((x) => x.id === c.pendingSeat.vid);
      P(L, "The council has met without you all winter, and everybody wants the same person for the next Kage: you.", "n");
      newsItem(c, (Vw ? Vw.name : "The village") + " has to choose a new leader. The council has met four times, and everybody there keeps coming back to one name.", "THE VILLAGES");
    }
    if (c.pendingSeat && (c.birthYear || 0) + c.age >= c.pendingSeat.atYear && c.rank < 6) {
      const ps = c.pendingSeat; c.pendingSeat = null;
      const Vp = VILLAGES.find((x) => x.id === ps.vid);
      const lnp = c.line[ps.vid] || (c.line[ps.vid] = buildLine(c, ps.vid));
      if (lnp.current && !lnp.current.player) lnp.past.push({ ...lnp.current, to: c.year });
      lnp.current = { id: null, name: c.name, from: c.year, term: 999, player: true };
      const kt2 = kageOrdinal(lnp) + " " + kageWordFor(c, ps.vid);
      c.rank = 6; c.rankName = kt2; c.standing = 100; addTitle(c, kt2);
      initVillage(c, Vp ? Vp.name : "your village", kageWordFor(c, ps.vid));
      c.kages[ps.vid] = { named: null, name: c.name, title: kt2 };
      P(L, "You were elected. You are the " + kt2 + " of " + (Vp ? Vp.name : "the village") + " now, as history says you should be.", "e");
      stageInvestiture(c, { title: kt2, seat: Vp ? Vp.name : "the village", vid: ps.vid, how: "histories",
        line: "The council elected them, as it says in the histories." });
    }
    c.year = (c.birthYear || 0) + c.age;
    if (c.field) { if (!c.field.done && c.war && c.war.name === c.field.war) fieldEnd(c, L, "withdrew"); c.field = null; }
    if (c.patrol) { if (!c.patrol.done) P(L, "You came back from the patrol early, and somebody else took your place.", "n"); c.patrol = null; }
    if (c.hit && (c.hit.done || c.year - c.hit.year >= 2)) { if (!c.hit.done) P(L, "The trail on " + c.hit.tgt + " went cold. You will not find them anymore.", "n"); c.hit = null; }

    /* villages come into existence */
    VILLAGES.forEach((v) => {
      if ((VILLAGE_FOUNDED[v.id] || 40) === c.year) {
        const held = c.line[v.id] && c.line[v.id].current && c.line[v.id].current.player;
        if (!held) c.line[v.id] = buildLine(c, v.id);
        newsItem(c, AH(c.year) + ": " + v.name + " has been founded in the " + v.land + (/^a hidden village/.test(v.hidden) ? "" : ": " + v.hidden) + ". Its clans have signed a charter and named a " + v.kage + ".", "THE VILLAGES", v.id === c.village);
        /* the histories tell the first one better */
        if (!historicOf(c, c.year).some((h) => String(h.t || "").includes("founded " + v.name))) P(L, v.name + " has been founded in the " + v.land + ".", "e");
      }
    });
    advanceLines(c, L); renew(c, L);
    historicOf(c, c.year).forEach((h) => { newsItem(c, h.t, h.c, h.big); P(L, h.t, "e"); });

    /* the age turns over */
    const nowEra = eraAtYear(c.year);
    if (nowEra !== c.era) {
      const to = ERAS.find((e) => e.id === nowEra);
      c.era = nowEra;
      c.rankName = c.rogue ? "Missing-nin" : c.rank === 6 || c.retired || c.daimyoSeat ? c.rankName : rankLabel(c, c.rank); if (c.daimyoSeat && !c.retired && c.rank < 6) c.daimyoSeat.rn = rankLabel(c, c.rank);
      if (!(greatWarAt(c.year) && !greatWarAt(c.year - 1))) P(L, "A new time has begun: " + to.n.replace(/^The /, "the ") + ". " + (to.turn || to.d), "e");
    }
    /* feudal lords die too */
    if (roll(7)) {
      const v = pick(VILLAGES.filter((q) => !(c.daimyoSeat && c.daimyoSeat.vid === q.id))), g = roll(50) ? "m" : "f"; /* never you */
      const old = c.daimyo[v.id] ? c.daimyo[v.id].name : randName("m");
      c.daimyo[v.id] = { name: randName(g), g, since: c.year };
      newsItem(c, old + ", the daimyo of the " + v.land + ", has died. The new daimyo is " + c.daimyo[v.id].name + ".", "THE COURTS");
    }
    if (c.examCooldown > 0) c.examCooldown -= 1;
    if (c.rank === 3) c.chuninYears += 1;
    if (c.rank >= 4) c.joninYears += 1;
    /* Children aged one a year and never stopped. Nothing ever ended a child's
       life, so an heir you did not play as would still be on the roll at two
       hundred. They get a span of their own now, and the ones who outlive you
       stop gaining and start declining like anybody else. */
    c.kids.forEach((k) => {
      if (!k.dead) k.age += 1;
      if (k.pw === undefined) { k.pw = rr(4, 12); k.bond = 70; k.trained = 0; }
      if (k.span === undefined) k.span = rr(68, 92);
      if (k.dead) return;
      if (k.age >= 6 && k.age < 46) ask("teachKid", c, k, rr(1, 3));
      if (k.age > 62) k.pw = Math.max(4, k.pw - rr(0, 2));
      if (k.age === 6) P(L, k.name + " started at " + TT(c, "school") + ".", "g");
      if (k.age >= k.span && roll(cl(30 + (k.age - k.span) * 10, 30, 100))) {
        k.dead = true; k.diedAt = k.age;
        P(L, k.name + " died at " + k.age + ". You have outlived your own child.", "b");
        newsItem(c, k.name + ", " + (c.clan && c.clan !== "Civilian-born" ? "of the " + c.clan : "of " + (villageExists(c, c.village) ? vName2(c.village) : "the " + c.land)) + ", has died at " + k.age + ".", "OBITUARIES");
        loss(c, L, k.name, { g: k.gender, how: "natural" });
      }
    });

    c.sug = yearOver(c.sug, lastShown());
    { const l = lookFor(c), g = l.grows; /* years show, and nothing is done to somebody's face without a word */ if (g && g.y === c.age && c.gender !== "f") P(L, "Your beard has grown in this year. You can shave it off under Appearance.", "n"); if (g && g.g === c.age && !l.dye) P(L, "Your hair is beginning to turn gray. You can dye it under Appearance.", "n"); }
    if (c.age === 6 && c.rank === 0 && !c.rogue) { c.rank = 1; c.rankName = rankLabel(c, 1); P(L, eraOf(c).hideVillages ? "You started training in " + TT(c, "school") + " with the rest of the clan children." : "You enrolled in " + TT(c, "school") + " in " + V.name + ".", "g"); }
    if (c.age === 8 && c.natures.length === 0) { const n = L.length; assignNature(c, L); if (ask("paperDay", c)) L.length = n; /* the window says it */ }

    if (isLeader(c) && c.vil && !c.retired) {
      const v = c.vil;
      v.treasury += Math.round(v.prosperity * 1400 + v.shinobi * 60);
      v.morale = cl(v.morale + rr(-4, 4) + (v.prosperity > 65 ? 2 : 0));
      v.prosperity = cl(v.prosperity + rr(-3, 4));
      v.shinobi = Math.max(40, v.shinobi + rr(-15, 45));
      v.council.forEach((m) => (m.loyalty = cl(m.loyalty + rr(-5, 4) + (v.morale > 65 ? 2 : 0))));
      if (roll(38)) { const pool = VILLAGE_EVENTS.map((e) => { try { const x = e.c(v, c); return x ? [e, x] : null; } catch (err) { return null; } }).filter(Boolean), z = pick(pool); if (z) z[0].f(v, c, L, z[1]); }
      const cl2 = councilLoyalty(v);
      if (cl2 < 30 && roll(22)) {
        P(L, "The council met without you. " + pick(v.council).name + " is looking for enough votes to remove you.", "b");
        if (roll(40)) {
          P(L, "Your own council had enough votes and removed you from the seat.", "b");
          v.history.push({ name: c.name, title: c.rankName, from: v.reignStart, to: c.age, deed: "removed by the council" });
          c.retired = true; c.retiredFrom = c.village; c.rank = 4; c.rankName = "Deposed " + v.kageWord; c.standing = cl(c.standing - 30);
          newsItem(c, c.name + " has been removed from the seat of " + v.kageWord + " by the village council.");
        }
      }
      if (c.age >= 70 && roll(20)) P(L, "The council said politely, for the second time this year, that you are too old for the seat.", "b");
      let inc = 40000 + c.rule.built.length * 20000 + (c.rule.built.includes("anbu") ? 40000 : 0);
      c.ryo += inc;
      if (c.rule.built.includes("hospital")) c.health = cl(c.health + 4);
      if (c.rule.allies.length && c.war) c.war.momentum = cl(c.war.momentum + committedAllies(c.war).length * 3 + 1);
      if (c.rule.built.includes("walls") && c.war) c.war.momentum = cl(c.war.momentum + 3);
      if (c.rule.apprentice) { const A = c.rule.apprentice; A.age = (A.age || 14) + 1; lift(A, rr(1, 3), A.age, { by: power(c) }); }
    }
    /* a bad year heals, mostly, and less the older you are */
    if (c.health < 75) c.health = cl(c.health + Math.round((75 - c.health) * (c.age <= 45 ? 0.45 : c.age <= 60 ? 0.28 : 0.12)));
    if (c.age > 45) c.health = cl(c.health - rr(1, 3));
    else if (c.age > 30) c.health = cl(c.health - rr(0, 2));
    else c.health = cl(c.health + rr(1, 4) + (c.perks.includes("diet") ? 2 : 0));
    if (c.age >= 6 && c.age <= 20) STAT_KEYS.forEach(([k]) => { if (lucky(c, c.rule && c.rule.built.includes("academy") ? 45 : 32)) c.stats[k] = cl(c.stats[k] + 1); });

    if (c.eye && c.eye.mangekyo && !c.eye.eternal && !c.eye.rinnegan) {
      c.eye.blind += rr(2, 5);
      if (c.eye.blind > 60) { c.stats.gen = cl(c.stats.gen - 3); P(L, "Your eyes are getting worse. You can no longer see what is beside you.", "b"); }
    }
    if (c.beast && c.beast.stage <= 2 && c.age >= 10 && roll(12)) {
      c.standing = cl(c.standing - rr(4, 12)); c.health = cl(c.health - rr(4, 12));
      P(L, "You lost your temper, and the seal became weaker. People saw the red chakra.", "b");
    }
    const ERA = eraOf(c);
    worldEnsure(c);
    worldTick(c, L);
    /* the jonin roll is finite — a place on it opens when somebody leaves it */
    if (!c.joninVacancy && !c.rogue && c.rank === 3 && c.age >= 13 && roll(c.war ? 45 : 26)) {
      c.joninVacancy = true;
      P(L, pick([
        "A Jonin of " + (villageExists(c, c.village) ? vName2(c.village) : "the clan") + " has died, so there is a free place among the Jonin.",
        "One of the Jonin has retired with bad knees, so there is a free place among the Jonin.",
        "There is a free place among the Jonin this year. Nobody says why. Whoever wants it can apply to " + TT(c, "council") + ".",
      ]), "n");
    }
    ask("ruleYear", c, L);
    transmigrantTick(c, L);
    bondTick(c, L);
    relationTick(c, L);
    greatWarTick(c, L);
    karaTick(c, L);
    clanHeadTick(c, L);
    otsutsukiTick(c, L);
    ask("yearOpens", c);
    rollTick(c, L);
    eyeTick(c, L);
    wayTick(c, L);
    madaraTick(c, L);
    checkEpithet(c, L);
    bingoTick(c, L);
    bountyTick(c, L, true);
    folkTick(c, L);
    milestoneTick(c, L);
    runYearly(c, L); /* systems/index.js */ ask("yearCloses", c); /* and a storyteller, if there is one, takes what fits (systems/storyteller.js) */
    if (c.age >= ownGradAge(c) && c.rank === 1 && (c.age - ownGradAge(c)) % 5 === 0) P(L, TT(c, "grad").charAt(0).toUpperCase() + TT(c, "grad").slice(1) + " is being held this year. " + (gradEarly(c) ? gradEarly(c) + " " : "") + "You can take it now, from your home page.", "e");
    if (c.dilemma && !DILEMMAS.some((d) => d.id === c.dilemma)) c.dilemma = null; /* a save from before 23 */
    clanLadderTick(c, L);
    assignSenseiSquad(c, L);
    studentTitleTick(c, L);
    if (c.rank >= 2 || c.rogue) c.bounties = rollBounties(c);
    if (roll(6)) {
      if (!villageExists(c, c.village)) {
        const cl3 = pick(liveClans(c).filter((x) => !(x === c.clan && isLeader(c))));
        if (cl3) {
          const prev = headOf(c, cl3);
          const how = pick(["has stepped down", "was killed in battle", "has died of old wounds", "has been replaced by the elders"]);
          c.clanHeads[cl3] = clanName(roll(50) ? "m" : "f", cl3);
          if (cl3 === c.clan && isLeader(c)) c.clanHeads[cl3] = c.name;
          newsItem(c, prev + " " + how + ". " + c.clanHeads[cl3] + " now leads the " + cl3 + " clan.", /killed|died/.test(how) ? "OBITUARIES" : "THE COURTS");
        }
      }
    }
    if (c.age >= 6) safeTick(tollTick, c, L);
    /* what last war's terms are still costing, or still paying */
    if (c.tribute) {
      Object.keys(c.tribute).forEach((k) => {
        const t = c.tribute[k];
        if (c.year > t.until) { delete c.tribute[k]; P(L, "With this year's money, " + t.name + " has paid everything that the treaty asked for, and can start to rebuild.", "n"); return; }
        c.ryo += t.yearly;
        if (roll(9)) P(L, t.name + " paid too little, and too late, for the second time. Their council did not say why.", "n");
      });
    }
    if (c.reparations) {
      if (c.year > c.reparations.until) { P(L, c.reparations.part && c.rank < 6 ? "The village has paid " + c.reparations.name + " for the last time, and the taxes are back to what they were." : "You have made the last payment to " + c.reparations.name + " for the war that you lost, and owe them nothing now.", "g"); c.reparations = null; }
      else { const part = !!c.reparations.part && c.rank < 6, owed = part ? Math.min(rr(3000, 12000), Math.round((c.ryo || 0) * 0.1)) : rr(20000, 60000); c.ryo = Math.max(0, c.ryo - owed); if (roll(20)) P(L, part ? "The village is still paying " + c.reparations.name + " for the war it lost. Your part of the taxes this year was " + money(owed) + "." : "You paid this year's sum to " + c.reparations.name + " on time: " + money(owed) + ". You owe it because you lost the war.", "b"); }
    }
    /* whoever has left the village does not fight its war */
    if (c.war && c.rogue && !c.madara) c.war = null;
    /* the papers have said that it is over, so nobody fights another year of it */
    if (c.war && c.war.over) endWar(c, L);
    else if (c.war) {
      const w = c.war;
      if (!w.foes) { /* a war saved before the fronts existed */ w.foes = [{ kind: w.foeClan ? "clan" : "village", key: w.foeClan || w.vid, name: w.enemyName, army: w.enemyArmy, leaderName: w.leaderName, leaderTitle: w.leaderTitle, leaderId: w.leader, strength: 50, pressure: 12, front: w.front, out: false }]; w.allies = w.allies && w.allies.length && typeof w.allies[0] === "object" ? w.allies : []; w.active = 0; }
      w.years -= 1;
      w.elapsed = (w.elapsed || 0) + 1;
      /* the war runs itself: allies hold their own fronts, the coalition
         picks where to press, and countries join or quit on their own read
         of it. Your front is one of several, not the whole war. */
      let yr;
      if (w.room) { warRoomYear(c, L); yr = liveFoes(w).length ? warYear(c, L, true) : { net: 0, yours: 0 }; }
      else yr = warYear(c, L);
      yr = yr || { net: 0, yours: 0 };
      const swing = yr.yours;
      liveFoes(w).forEach((f) => {
        f.pressure = cl(f.pressure + rr(-2, 2), 2, 30);
        if (roll(30)) f.front = pick(freeSites(w, null));
      });
      focusFoe(w, w.active);
      /* a foe you have ground down leaves the war */
      const beaten = liveFoes(w).filter((f) => f.strength <= 0);
      beaten.forEach((f) => knockFoeOut(c, L, f, true));
      reportWithdrawals(c, beaten);
      if (!liveFoes(w).length) { endWar(c, L); }
      else {
        /* they are losing and they know who owes them a favor */
        if (w.momentum >= 66 && roll(w.momentum >= 78 ? 45 : 26)) enemyReinforce(c, L);
        const fronts = liveFoes(w);
        const withYou = committedAllies(w);
        P(L, w.name + ": " + (fronts.length > 1 ? fronts.length + " fronts are open. " : "")
          + "Your line at " + w.front + " is " + (swing >= 0 ? "holding against " + w.enemyArmy : "giving ground to " + w.enemyArmy) + ". "
          + (withYou.length ? joinList(withYou.map((a) => a.name)) + " " + (withYou.length > 1 ? "are" : "is") + " fighting there with you. " : "")
          + (w.momentum >= 62 ? "Your side is winning the war." : w.momentum >= 42 ? "Neither side is ahead." : "Your side is losing the war."), swing >= 0 ? "n" : "b");
        /* This was a flat 9% a year per ally, which over a ten-year war took
           the whole coalition apart on its own regardless of how the war was
           going. They leave when they are losing, which is when it hurts. */
        /* and nobody leaves when all the villages stand together against somebody who wants to end them all */
        if (w.no !== 4 && !w.kara) committedAllies(w).forEach((a) => {
          const shaky = w.momentum <= 38 || a.strength <= 24;
          if (roll(shaky ? 11 : 2)) {
            a.committed = false; a.spent = true; a.front = null;
            P(L, a.name + " has left the war. Too many of their people had died.", "b");
          }
        });
        if (unlucky(c, 13)) { const al = cellOf(c); if (al.length) fallen(c, L, pick(al), w.front, "war"); }
        if (w.years <= 0 || w.momentum <= 0) endWar(c, L);
      }
    } else if (ERA.hideVillages && (c.age >= 12 || c.rank >= 2) && roll(ERA.warChance / 3.5)) beginWar(c, L); /* between villages, wars come from world/friction.js */

    if (c.rogue && !(c.madara && c.madara.phase === "cave") && c.infamy >= 45 && c.age >= 14 && roll(11)) {
      const r = c.roster.filter((x) => NAMED[x] && !c.dead.includes(x) && lvlOf(c, x) <= 60 + c.infamy * 0.5 && namedVillage(x) === c.village);
      if (r.length) { c.pendingAmbush = pick(r); P(L, "Somebody well known has decided to hunt you down personally.", "b"); }
    }
    if (c.rogue && !(c.madara && c.madara.phase === "cave") && unlucky(c, 16 + c.infamy / 5 + Math.min(20, (c.bounty || 0) / 200000) + (ask("noticed", c) || 0))) {
      if (c.age >= 14 && !c.pendingAmbush && !c.hunt && c.preyY !== c.year - 1 && ask("prey", c)) { c.preyY = c.year; P(L, "Hunter-nin from your old village have found your trail.", "b"); } else      if (lucky(c, cl(50 + (power(c) - (30 + c.infamy / 2)) * 2, 10, 95))) { c.huntersBeaten = (c.huntersBeaten || 0) + 1; P(L, "Hunter-nin found your camp. You killed four of them and got away without leaving a trail.", "g"); c.kills += rr(2, 5); c.infamy = cl(c.infamy + 6); }
      else { const d = rr(12, 30); c.health = cl(c.health - d); c.huntersBeaten = (c.huntersBeaten || 0) + 1; P(L, "Hunter-nin attacked you, and you only just got away. −" + d + " health.", "b"); }
    }

    const had = []; for (let i = 0, n = c.age < 6 ? 1 : rr(1, 2); i < n; i++) { const p2 = EVENTS.filter((e) => !had.includes(e) && e.c(c)); if (p2.length) { const e = luckyPick(c, p2, (x) => x.m); had.push(e); e.f(c, L); } }
    if (c.team) c.team.forEach((t) => { if (t.alive) t.rel = cl(t.rel + rr(-3, 4)); });
    /* how the people closest to you die, and by whose hand: systems/wrongs.js */
    if (!c.cheats) c.cheats = { god: false, infActions: false, oneShot: false };
    if (c.cheats.god) c.health = 100;
    /* Two things were wrong with the single chain this replaces. A body on
       under 25 health fell through to the same line as a body of ninety, so
       an eighteen-year-old bleeding out in a ditch "died of old age". And
       because age was tested first, being old made a frail character *less*
       likely to die than a young one in the same state — 7% against 8%.
       Age and frailty are separate risks now, and whichever is worse wins. */
    /* the statue keeps Madara breathing in the cave, and the dead do not age */
    const atAge = (a) => (c.madara && c.madara.phase !== "life" ? 0 : a > 85 ? 45 : a > 70 ? 18 : a > 58 ? 7 : 0), body = bodyAge(c), early = atAge(body) > atAge(c.age);
    /* years that the high Gates or a forbidden technique have taken only make old age begin earlier (core/years.js), and nobody dies of it in the year in which they hear about it */
    const told = early && !c.wornSaid; if (told) { c.wornSaid = c.year; P(L, "You are " + c.age + ", and the medics say that your body is as old as that of somebody of " + body + ". " + wornBy(c) + " From now on any year could be your last one.", "b"); }
    const ageRisk = told ? atAge(c.age) : atAge(body);
    const frailRisk = c.health > 0 && c.health < 25 ? 8 : 0;
    let dc = 0, cause = early ? "died of old age, far too early" : "died of old age";
    if (c.cheats.god) dc = 0;
    else if (c.health <= 0) { dc = 100; cause = "succumbed to untreated wounds"; }
    else {
      dc = Math.max(ageRisk, frailRisk);
      if (frailRisk > ageRisk) cause = "died of wounds that were never given time to close";
    }
    if (unlucky(c, dc)) die(c, L, cause);
  });
  /* "nothing big has happened" is not said when something is about to happen */
  if (yearL && cRef.current) { const q = cRef.current, rv = yearReview(yearL, q), none = !rv.items.length && !rv.world.length && !(rv.because || []).length; setReview(none && ((q.scenes || []).length || q.dilemma) ? null : rv); if (ui === "life") setDest("home"); }
}

const wornBy = (c) => { const l = lostTo(c), n = l.map(([of]) => of), all = n.length > 1 ? n.slice(0, -1).join(", ") + " and " + n[n.length - 1] : n[0]; return all.charAt(0).toUpperCase() + all.slice(1) + (n.length > 1 || /s$/.test(n[0]) ? " have" : " has") + " taken " + yearsWord(lostYears(c)) + " from you."; };
export function die(game, c, L, cause) {
  const { die, setScreen } = game;
  if (c.canonId === "madara" && c.madara) {
    /* a body made of ash and paper does not stay down; the first death is not the last */
    if (c.madara.phase === "edo") { c.health = 100; P(L, "Your body broke into ash and paper and then put itself together again. It is not a living body anymore.", "e"); return; }
    if (madaraDie(c, L, cause)) return;
    setTimeout(() => setScreen("dead"), 500);
    return;
  }
  if (saves(c, L, cause)) return; /* somebody who owed you something (systems/owed.js) */
  c.alive = false; c.cause = cause; /* what is sealed inside somebody does not die with them (systems/jinchuriki.js) */ try { ask("hostEnds", c, L, cause); } catch (e) { console.error("the beast of somebody who has died", e); } P(L, c.name + " " + cause + (/,/.test(cause) ? "," : "") + " at " + c.age + ".", "b"); setTimeout(() => setScreen("dead"), 500);
}

export function stepDown(game, mode) {
  const { stepDown, heirName, c, commit, nextGeneration, setModal } = game;
  const nm = heirName(c);
  commit((c, L) => {
    const v = c.vil; c.leftHat = c.year;
    v.history.push({ name: c.name, title: c.rankName, from: v.reignStart, to: c.age, deed: c.titles.length + " titles, " + c.kills + " kills" });
    P(L, "You stepped down as " + c.rankName + " at " + c.age + " and named " + nm + " to be your successor.", "e");
    newsItem(c, c.name + " has stepped down. " + nm + " takes the seat as " + kageTitleFor(v, v.gen + 1) + ".");
    const ln3 = c.line[c.village];
    if (ln3 && ln3.current.player) {
      ln3.past.push({ ...ln3.current, to: c.age + (c.birthYear || 0) });
      const nx = ln3.queue.shift() || { id: null, term: rr(14, 26) };
      ln3.current = { id: nx.id && !isDead(c, nx.id) ? nx.id : null, name: nx.id && NAMED[nx.id] && !isDead(c, nx.id) ? NAMED[nx.id].name : nm, from: c.year, term: nx.term || rr(14, 26), player: false };
      c.kages[c.village] = { named: ln3.current.id, name: ln3.current.name, title: kageOrdinal(ln3) + " " + kageWordFor(c, c.village) };
    }
    c.retired = true; c.retiredFrom = c.village; c.rank = 5; c.rankName = "Elder of " + v.name;
    addTitle(c, kageTitleFor(v) + " (retired)");
    if (!c.founded) c.kages[c.village] = { named: null, name: nm, title: v.kageWord };
    c.rule.successor = nm;
  });
  if (mode === "succeed") setTimeout(() => nextGeneration(nm), 120);
  setModal(null);
}

/* live: { ret } if the family is handed over while the old character is still alive (systems/elders.js) */
export function nextGeneration(game, forcedName, kidIdx, live) {
  const { nextGeneration, setWatchOut, setC, heirName, setLog, setScreen } = game;
  setWatchOut(null);
  /* a name, not a person object — guard it, because rendering an object as text kills the app */
  if (forcedName && typeof forcedName === "object") {
    if (kidIdx == null) kidIdx = 0;
    forcedName = forcedName.name || null;
  }
  setC((prev) => {
    const old = prev;
    const v = old.vil ? clone(old.vil) : null;
    if (v) { v.gen += 1; v.reignStart = 0; }
    const kid = kidIdx != null ? old.kids[kidIdx] : old.kids.find((k) => k.name === forcedName);
    const nm = forcedName || (kid ? kid.name : heirName(old));
    const gender = kid ? kid.gender : roll(50) ? "m" : "f";
    const nc = newChar(nm, gender, old.village, kid || !old.clan ? old.clan : old.clan, old.era);
    nc.cult = old.cult ? { ...old.cult } : null; nc.art = old.art || 1; nc.hist = old.hist; nc.noSnow = old.noSnow; nc.snowEnd = old.snowEnd; nc.homeland = old.homeland || old.village; world(nc); /* a family that began before the cultures keeps the faces it has */
    nc.combat = old.combat; nc.sv = SAVE_STEP; nc.bornAsk = 1; nc.fam = { ...(old.fam || {}) }; nc.look = heirLook(old, kid, nm, gender);
    nc.age = kid && kid.age > 12 ? kid.age : rr(13, 17);
    /* the world does not restart because you did. the heir is born into the year you died in. */
    nc.year = old.year;
    nc.birthYear = old.year - nc.age;
    nc.era = eraAtYear(nc.year);
    nc.rankName = (ERAS.find((e) => e.id === nc.era) || {}).ranks ? (ERAS.find((e) => e.id === nc.era).ranks)[3] : RANKS[3];
    nc.roster = clone(old.roster);
    nc.clanHeads = clone(old.clanHeads);
    nc.broken = clone(old.broken); nc.extinct = clone(old.extinct);
    nc.line = clone(old.line);
    nc.daimyo = clone(old.daimyo);
    nc.feuds = clone(old.feuds || []);
    nc.deadFolk = clone(old.deadFolk || []);
    nc.ids = clone(old.ids || null); if (!nc.ids) delete nc.ids; if (old.usedNames) nc.usedNames = clone(old.usedNames);
    nc.pacts = clone(old.pacts || {});
    nc.tribute = clone(old.tribute || {});
    nc.vdamage = clone(old.vdamage || {});
    nc.greatWars = old.greatWars || 0;
    nc.clanMembers = clone(old.clanMembers || {});
    /* ---- THE WORLD REMEMBERS ----
       The court, the prison, the book of wanted names and the Chronicle are
       the world's, not the dead character's. They used to be dropped here,
       which meant a treaty your parent wrote could never outlive them. */
    const rec = lifeRecord(old);
    nc.ancestors = (old.ancestors || []).concat(live ? [] : [rec]);
    nc.chron = clone(old.chron || []); nc.chronNo = old.chronNo || 0; nc.chronSeeded = !!old.chronSeeded;
    nc.echoes = clone(old.echoes || []); nc.deeds = clone(old.deeds || {}); nc.clanRel = old.clanRel ? clone(old.clanRel) : null;
    nc.crises = clone(old.crises || []); nc._razedSeen = clone(old._razedSeen || []); nc._annexSeen = clone(old._annexSeen || []);
    nc.lineStudents = (old.lineStudents || []).concat((old.formerStudents || []).map((s2) => ({ ...clone(s2), teacher: s2.teacher || old.name })));
    if (old.iron) {
      const oi = clone(old.iron);
      if (oi.seated) {
        const r = ironRecord(old);
        Object.assign(oi, { seated: false, record: { name: old.name, since: oi.since, until: old.year, why: "death", rows: r.rows, lines: r.lines, landmarks: r.landmarks },
          ended: null, endedWhy: "death", docket: [], defiance: null, scandal: null, staffEvent: null, treatyOffer: null, staff: {}, cands: {} });
        chron(nc, { y: old.year, cat: "courts", line: old.name, big: true, txt: "The Arbiter of the Iron Scales, " + old.name + ", dies in the sixth chair. " + r.lines[0] });
      }
      nc.iron = oi;
    }
    if (old.vault) { nc.vault = clone(old.vault); nc.vault.alert = null; }
    nc.booked = clone(old.booked || []); nc.bookHunts = clone(old.bookHunts || []);
    nc.lives = clone(old.lives || {});
    /* V11: the family's feuds, the world's secrets, what people are whispering,
       every chain still unwinding, and every case nobody closed */
    nc.occupations = clone(old.occupations || []);
    if (rec.command && rec.command.doctrine) chron(nc, { y: old.year, cat: "legend", line: old.name, big: true, txt: "Historians describe the way " + old.name + " made war as " + rec.command.doctrine + ": a doctrine that " + rec.command.dd + ". " + rec.command.wars + " war" + (rec.command.wars === 1 ? "" : "s") + " commanded, " + rec.command.wins + " victories in " + rec.command.battles + " battles." });
    nc.mem = clone(old.mem || {}); nc.vmem = clone(old.vmem || {}); nc.decisions = clone(old.decisions || {}); nc.ages = clone(old.ages || []); nc.warLog = old.warLog || ""; nc.collided = clone(old.collided || {});
    nc.vendettas = clone(old.vendettas || []); nc.agendas = clone(old.agendas || {}); nc.secrets = clone(old.secrets || []); nc.secretNo = old.secretNo || 0;
    nc.rumors = clone(old.rumors || []); nc.chains = clone(old.chains || []); nc.chainNo = old.chainNo || 0;
    nc.cases = clone((old.cases || []).map((x) => (x.done || x.cold ? x : { ...x, cold: old.year }))); nc.caseNo = old.caseNo || 0;
    if (old.orgs) { nc.orgs = clone(old.orgs); nc.orgs.forEach((o) => { if (o.leader === old.name && !o.own) { o.leader = freshName(nc, null); chron(nc, { y: old.year, cat: "villages", txt: o.n + " chooses " + o.leader + " to succeed " + old.name + "." }); } }); }
    const deathId = live ? chron(nc, { y: old.year, cat: "people", line: old.name, big: true, txt: old.name + " hands the family over to " + nm + ", and " + (RETIREMENTS.find((r) => r.id === live.ret) || RETIREMENTS[4]).n.toLowerCase().replace(/^teach/, "will teach").replace(/^open/, "will open").replace(/^sit/, "will sit").replace(/^advise/, "will advise").replace(/^farm/, "will farm").replace(/^research/, "will do research") + "." }) : chron(nc, { y: old.year, cat: "deaths", line: old.name, big: true, kind: "life",
      txt: old.name + ", " + (old.rankName || "shinobi") + " of " + rec.village + ", " + (old.cause || "died") + (/,/.test(old.cause || "") ? "," : "") + " at " + old.age + ". Known for: " + rec.knownFor + "." });
    if (rec.impact !== "Minor") echo(nc, "legend", rr(35, 60), { name: old.name, entry: deathId });
    /* a bloodline you founded is the whole point of founding one — it goes to your heir */
    if (old.polymath) nc.polymath = true;
    if (old.myClan) {
      nc.myClan = clone(old.myClan);
      nc.myClan.heirs = (nc.myClan.heirs || 0) + 1; handOn(nc.myClan.kg, nc.inborn || (kid && kid.nats) || nc.natures); if (nc.myClan.kin && nc.look) { const [kin, news] = drift(nc.myClan.kin, nc.look); nc.myClan.kin = kin; if (news) nc.myClan.kinNews = (nc.myClan.kinNews || []).concat([{ y: nc.year, who: nm, t: news }]).slice(-6); }
      nc.clan = nc.myClan.name;
      nc.kg = nc.myClan.kg.name;
      registerClanKG(nc);
      const mv = kgMoves(nc.myClan.kg)[0];
      if (!nc.jutsu.includes(mv.name)) nc.jutsu.push(mv.name);
      /* the house does not hand itself to a teenager either */
      fillFolk(nc); const elder = folkOf(nc).filter((m) => fightsFor(m) && m.age >= 24).sort((a2, b2) => (b2.pw || 0) - (a2.pw || 0))[0];
      if (nc.age >= 30) {
        if (nc.clanHeads) nc.clanHeads[nc.myClan.name] = nm;
        nc.myClan.headIsYou = true; newHead(nc, nm, old.name);
      } else {
        const hn = elder ? elder.name : freshName(nc, nc.myClan.name);
        if (nc.clanHeads) nc.clanHeads[nc.myClan.name] = hn;
        nc.myClan.headIsYou = false;
        nc.myClan.regent = hn; newHead(nc, hn, old.name);
        newsItem(nc, hn + " leads the " + nc.myClan.name + " until " + nm + " is thirty.", "THE VILLAGES");
      }
    }
    /* ---- THE ARCHIVE ----
       The heir used to inherit the era, the Bingo Book, the kage line, the
       running war, the clan, the treasury — and not one technique. Which
       meant a life spent learning jutsu bought exactly nothing the moment it
       ended, and the only rational way to play was to stop studying. Now
       everything you learned is written down. Your heir starts having been
       taught the ones a house actually teaches a child, and can study the
       rest off your notes at roughly half the effort. Forbidden techniques
       are in the archive too, because you wrote them down, but nobody hands
       those to a sixteen-year-old — they have to be worked for. */
    const worth = (n) => (MOVES[n] ? MOVES[n].tier || 2 : 2);
    const teachable = (old.jutsu || []).filter((n) => !MOVES[n] || (MOVES[n].tier || 2) < 6);
    nc.legacy = {
      from: old.name,
      jutsu: clone(old.jutsu || []),
      titles: clone(old.titles || []),
      kills: old.kills || 0,
      natures: clone(old.natures || []),
    };
    /* the four they were taught at the knee: the best of what is teachable */
    const handed = teachable.slice().sort((a2, b2) => worth(b2) - worth(a2)).slice(0, 4);
    handed.forEach((n) => { if (!nc.jutsu.includes(n)) nc.jutsu.push(n); });
    nc.legacy.handed = handed; nc.jl = {}; handed.forEach((n) => { nc.jl[n] = { p: pointsAt(n, 2), u: [] }; }); /* taught at home, so more than a beginning */
    /* a technique that has now crossed two deaths */
    if (old.legacy && old.legacy.from && handed.some((n) => (old.legacy.jutsu || []).includes(n))) deed(nc, null, "longshadow", old.legacy.from);
    nc.war = old.war ? clone(old.war) : null;
    if (nc.war) nc.war.contribution = 0;
    nc.rank = heirRank(nc.age, heirAim(old, nc, kid)); nc.rankName = rankLabel(nc, nc.rank);
    const raised = kid && kid.trained ? Math.min(8, kid.trained) : 0;
    STAT_KEYS.forEach(([k]) => { nc.stats[k] = cl(Math.round(nc.stats[k] + old.stats[k] * 0.22) + rr(4, 12) + raised); });
    if (kid && old.kg && roll(60)) { nc.kg = old.kg; if (old.eye) nc.eye = { ...clone(old.eye), mangekyo: false, eternal: false, rinnegan: false, blind: 0, lv: 0, power: null, powerName: null, blindDone: false, heart: 0, edge: 0, hist: [], lastAt: null, mkAt: null }; }
    /* what the child was born with was decided on the day of the birth, and a bloodline can come from the other side as well */
    if (kid && kid.genes) { nc.genes = clone(kid.genes); if (kid.kg !== undefined && !old.myClan && old.clan !== "Otsutsuki") { if (nc.kg !== kid.kg) { nc.kg = kid.kg; nc.eye = eyeOf(kid.kg); } nc.carries = kid.carries || null; } }
    /* an heir of the Kaguya without the release has a sword of bone from the day they are a shinobi */ if (nc.clan === "Kaguya" && nc.look && nc.kg !== RELEASE) nc.look = nc.age >= 12 ? withSword(nc.look, swordOf(nc.name), (id) => !!(GEAR[id] || {}).arm) : { ...nc.look, bone: "none" };
    /* the first release they had, and whatever runs in the blood of a clan of your own */
    { const b = kidBirth(old, kid || { name: nm, relative: 1 }); nc.inborn = b.nats.slice(); nc.yy = b.lean; if (kid && kid.blood) nc.blood = { ...kid.blood }; if (kid && kid.cameOf) nc.cameOf = kid.cameOf.slice(); nc.natures = []; if (nc.age >= 8) showBirth(nc); }
    /* THE SEAT IS NOT INHERITED. a village names the strongest hand available, not the dead Kage's teenager. */
    nc.founded = old.founded ? clone(old.founded) : null;
    nc.vil = null;
    nc.succession = null;
    if (v) {
      const ln = nc.line && nc.line[old.village];
      const heirLooksReady = nc.age >= 25 && old.rule && old.rule.successor === nm;
      /* who the village actually turns to */
      const canonNext = ln && (ln.queue || []).find((q) => q.id && NAMED[q.id] && !nc.dead.includes(q.id) && inTime(nc, q.id));
      const namedSucc = canonNext ? NAMED[canonNext.id].name : freshName(nc, null);
      if (ln && ln.current && ln.current.player) {
        ln.past.push({ ...ln.current, to: nc.year });
        if (canonNext) ln.queue = (ln.queue || []).filter((q) => q !== canonNext);
        ln.current = { id: canonNext ? canonNext.id : null, name: namedSucc, from: nc.year, term: rr(10, 22), player: false };
        nc.kages[old.village] = { named: ln.current.id, name: namedSucc, title: kageOrdinal(ln) + " " + (v.kageWord || "Kage") };
      }
      nc.succession = { seat: v.name || (nc.founded ? nc.founded.name : ""), holder: namedSucc, vid: old.village, since: nc.year, yours: false };
      nc.rank = heirRank(nc.age, heirAim(old, nc, kid)); nc.rankName = rankLabel(nc, nc.rank);
      nc.standing = cl(52 + (old.rule && old.rule.successor === nm ? 14 : 0));
      newsItem(nc, namedSucc + " has been named " + (nc.kages[old.village] ? nc.kages[old.village].title : "Kage") + " of " + (v.name || "the village") + ". The council did not consider " + nm + ", who is " + nc.age + ".", "THE VILLAGES", true);
    } else {
      nc.rank = heirRank(nc.age, heirAim(old, nc, kid)); nc.rankName = rankLabel(nc, nc.rank); nc.standing = 45;
    }
    /* the name arrives before you do */
    const fam = familyOf(nc);
    fam.forEach((f) => {
      if (f.strength < 2) return;
      if (f.tag === "kage") nc.standing = cl(nc.standing + 6);
      else if (f.tag === "hero") nc.standing = cl(nc.standing + 5);
      else if (f.tag === "legend") nc.standing = cl(nc.standing + 4);
      else if (f.tag === "arbiter" || f.tag === "judge") nc.standing = cl(nc.standing + 4);
      else if (f.tag === "clanhead") nc.standing = cl(nc.standing + 3);
      else if (f.tag === "criminal") { nc.standing = cl(nc.standing - 6); nc.infamy = cl((nc.infamy || 0) + 8); }
      else if (f.tag === "akatsuki") nc.infamy = cl((nc.infamy || 0) + 10);
    });
    nc.famNote = fam.length ? "People know the name: " + fam.map((f) => (FAMILY_TAGS[f.tag] || { n: f.tag }).n.toLowerCase() + " (your " + f.rel + ", " + f.who + ")").join("; ") + "." : null;
    nc.ryo = Math.round(old.ryo * 0.35) + 50000;
    settleGenes(old); { /* whoever is still alive stays alive: a husband or a wife does not die with you */
      const s = old.spouse || (old.mate0 && old.widowed && old.widowed.name === old.mate0.name ? { ...old.mate0, alive: false, diedY: old.widowed.y } : old.mate0 || null), at = (p) => p.b || (typeof p.age === "number" ? old.year - p.age : (old.birthYear || old.year - old.age) + 1), me = { name: old.name, alive: false, gender: old.gender, look: lookFor(old), genes: old.genes, age: old.age, b: old.birthYear || old.year - old.age, diedY: old.year, how: old.cause || undefined };
      const it = s ? { name: s.name, alive: s.alive !== false && !s.dead, gender: s.gender || (old.gender === "m" ? "f" : "m"), look: s.look, genes: s.genes, b: at(s), age: old.year - at(s), ...(s.diedY ? { diedY: s.diedY } : {}), ...(typeof s.rel === "number" ? { rel: s.rel } : {}) } : { name: randName(old.gender === "m" ? "f" : "m"), alive: false }; nc.parents = old.gender === "m" ? { f: me, m: it } : { f: it, m: me }; }
    if (kid && !kid.relative) broodOf(old, kid, nc);
    if (kid && kid.relative) { nc.parents = { f: { name: randName("m"), alive: roll(60) }, m: { name: randName("f"), alive: roll(60) } }; const q = old.sibling; if (q && q.name) { const a = sibAge(old, q); nc.parents[(q.g || q.gender) === "f" ? "m" : "f"] = { name: q.name, alive: q.alive !== false && !q.dead, gender: q.g || q.gender, look: q.look, genes: q.genes, ...(typeof a === "number" ? { age: a, b: old.year - a } : {}), ...(q.diedY ? { diedY: q.diedY, how: q.how } : {}) }; } nc.famNote = (nc.famNote ? nc.famNote + " " : "") + "You are " + old.name + "'s " + kid.relative + ", and the family is yours to carry now."; }
    kinAfter(old, kid, nc); /* grandparents, aunts and uncles are the people of the life before */
    nc.lineage = (old.lineage || []).concat([{ name: old.name, title: old.rankName, died: old.age, ...(live ? { living: 1 } : {}), kills: old.kills, titles: old.titles.length }]);
    nc.kages = clone(old.kages);

    nc.dead = clone(old.dead); if (old.deadY) nc.deadY = { ...old.deadY };
    nc.roster = clone(old.roster); nc.destroyed = clone(old.destroyed); nc.razed = clone(old.razed); seedHistoricDeaths(nc); renew(nc);
    nc.news = clone(old.news); nc.world = clone(old.world); nc.bounties = []; nc.wantedL = clone(old.wantedL || []);
    try { v12Heir(old, nc); } catch (e) { /* the world keeps its agency even if this part of the record is lost */ nc.ag = nc.ag || clone(old.ag || {}); nc.simMode = old.simMode || "chronicle"; }
    nc.rule = { built: v ? clone(old.rule.built) : [], allies: v ? clone(old.rule.allies) : [], apprentice: null, successor: null };
    nc.pending = "specialty";
    if (!nc.succession) newsItem(nc, live ? old.name + " has handed the family over to " + nm + "." : nm + " of the " + nc.clan + " has taken up their parent\u2019s headband.", "THE VILLAGES");
    setLog((p) => [...p,
      { txt: "\u2014\u2014\u2014\u2014\u2014\u2014\u2014\u2014", k: "n", age: nc.age },
      { txt: nc.succession
          ? "Somebody else has been chosen for the seat: " + nc.succession.holder + ", within a week. You are " + nc.age + " and you are " + nc.rankName + ", and everybody on the council knew your parent."
          : live ? old.name + " has handed the family over to you. You are " + nm + ", you are " + nc.age + ", and " + firstName(old.name) + " will be at every family dinner."
          : "The line continues. " + nm + " picks up the headband their parent left behind, aged " + nc.age + ".", k: "e", age: nc.age },
      { txt: nc.lineage.map((h) => h.name + " (" + h.title + (h.living ? "" : ", died at " + h.died) + ")").join(" \u2192 ") + " \u2192 you.", k: "n", age: nc.age }]
      .concat(nc.famNote ? [{ txt: nc.famNote, k: "n", age: nc.age }] : []));
    runHeirs(old, nc); /* heirlooms, the letter, the promise, the law, the squad they had */
    { const t = squadLine(nc); if (t) setLog((p) => p.concat([{ txt: t, k: "n", age: nc.age }])); }
    if (live) ask("handOver", old, nc, live.ret, kid);
    setScreen("play");
    return nc;
  });
}


/* what your parent held, and who holds it now */
/* the moment itself — staged once, however you came by the seat */
export function stageInvestiture(game, c, opts) {
  const { stageInvestiture } = game;
  if (!["seized", "founded"].includes(opts.how) && /kage/i.test(opts.title || "")) deed(c, null, "emptythrone", c.name);
  c.investiture = {
    title: opts.title, seat: opts.seat, year: c.year, how: opts.how || "named",
    village: opts.vid || c.village, age: c.age,
  };
  newsItem(c, c.name + " has taken the hat as " + opts.title + " of " + opts.seat + ". " + (opts.line || ""), "THE VILLAGES", true);
  if (c.news[0]) c.news[0].kage = true;
}

export function reclaimSeat(game) {
  const { reclaimSeat, commit, spend, stageInvestiture, setModal } = game;
  commit((c, L) => {
    spend(c);
    const su = c.succession; if (!su) return;
    const odds = cl((power(c) - 55) * 1.5 + c.standing * 0.4 + (c.rank - 3) * 12 + (c.age - 20) * 0.8, 3, 92);
    if (roll(odds)) {
      const ln = c.line && c.line[su.vid];
      if (ln && ln.current && !ln.current.player) { ln.past.push({ ...ln.current, to: c.year }); ln.current = { id: null, name: c.name, from: c.year, term: 999, player: true }; }
      const V2 = VILLAGES.find((x) => x.id === su.vid);
      const kt = ln ? kageOrdinal(ln) + " " + kageWordFor(c, su.vid) : "Kage";
      c.rank = 6; c.rankName = kt; c.standing = 100; addTitle(c, kt);
      initVillage(c, V2 ? V2.name : su.seat, kageWordFor(c, su.vid));
      c.kages[su.vid] = { named: null, name: c.name, title: kt };
      P(L, "You were elected for what you have done yourself, not for what your parent did. You are " + kt + " of " + (V2 ? V2.name : su.seat) + ".", "e");
      stageInvestiture(c, { title: kt, seat: V2 ? V2.name : su.seat, vid: su.vid, how: "earned",
        line: "It is the seat their parent held, taken " + (c.year - su.since) + " years after " + su.holder + " was handed it." });
      c.succession = null;
    } else {
      c.standing = cl(c.standing - 5);
      P(L, "The council listened to you and decided to keep " + su.holder + ". They told you why, and it was a fair decision.", "b");
    }
  });
  setModal(null);
}
