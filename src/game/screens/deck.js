/* Every window that does something. need: the kind of time it is no use without. The window still opens to read */
import { early } from "../core/oldwords.js";
import { prisoners } from "../systems/second.js";
import { orgNow } from "../world/figures.js";
import { canFound, growBlock } from "../systems/clan.js";
import { T } from "../core/theme.js";
import { BEASTS, tailed } from "../data/villages.js";
import { eraOf } from "../data/shinobi.js";
import { AH } from "../world/calendar.js";
import { summitLive } from "../law/summit.js";
import { BENCH_SEATS } from "../law/tribunal.js";
import { villageExists } from "../world/kagelines.js";
import { foeSummary, liveFoes } from "../war/greatwars.js";
import { isCelestialClan } from "../world/village.js";
import { wayReady } from "../powers/eyes.js";
import { madaraNext } from "../story/madara.js";
import { akaIsThere, canJoinAkatsuki } from "../powers/arts.js";
import { beastStageName } from "../systems/bond.js";
import { bornClan } from "../clans/ladder.js";
import { kgStageName } from "../clans/founding.js";
import { hasTime } from "../core/time.js";
import { noDesk } from "../core/leads.js";
import { mood } from "../systems/ruling.js";
import { firstName } from "../core/text.js";

export function deckActions(game) {
  const { setModal, c, studyJutsu, itemCount, hasPowers, canAcademy, canExam, isLeader, summitAct, benchAct } = game;
  return [
    { id: "train", need: "own", grp: "do", icon: "train", label: "Train", sub: hasTime(c, "own") ? "Pick a regimen" : "None left this year", onClick: () => setModal("train"), disabled: c.age < 4 },
    { id: "mission", need: "duty", grp: "do", icon: "mission", label: c.rogue ? "Contracts" : "Missions", sub: noDesk(c) || (c.rogue ? "Bounties and jobs" : "D through S rank"), onClick: () => setModal("mission"), disabled: c.rank < 2 || !!noDesk(c) },
    { id: "jutsu", need: "own", grp: "do", icon: "jutsu", label: "Study Techniques", sub: c.study ? "Working on " + c.study.name : "Choose what to learn", onClick: studyJutsu, disabled: c.rank < 1, badge: c.study ? "\u2026" : null },
    (c.rank >= 4 || c.students) && { id: "students", grp: "do", icon: "people", tone: T.gold, label: c.students ? "Your Students" : "Take Students", sub: c.students ? c.students.filter((x) => x.alive !== false).map((x) => firstName(x.name)).join(", ") : "Three Genin to teach", onClick: () => setModal("students"), disabled: false },
    { id: "proving", grp: "do", icon: "train", label: "Practice Battles", sub: "Practice, trials, the stair", onClick: () => setModal("proving"), badge: null },
    { id: "armory", grp: "do", icon: "shop", label: "Armory", sub: "Gear, bag, workbench", onClick: () => setModal("armory"), badge: null },
    { id: "shop", grp: "do", icon: "shop", label: "Shop", sub: "Gear, pills, tutors", onClick: () => setModal("shop"), badge: itemCount || null },
    { id: "powers", grp: "do", icon: "powers", label: "Hidden Arts", sub: "Bloodline, beasts, transformations", tone: T.epic, onClick: () => setModal("powers"), disabled: !hasPowers },
    { id: "path", grp: "do", icon: "path", label: "Career", sub: "Rank, exams, duties, profession", onClick: () => setModal("path"), badge: canAcademy || canExam || (wayReady(c) && !c.way.finished) ? "!" : null },
    (c.rank >= 2 || c.rogue) && { id: "allegiance", grp: "do", icon: "path", label: "Allegiance", sub: "Move, defect, be pardoned, found a village", onClick: () => setModal("allegiance") },
    (c.rank >= 2 || c.rogue) && { id: "hostile", grp: "do", icon: "war", tone: T.blood, label: "Hostile Operations", sub: "Strikes, invasions, coups", onClick: () => setModal("hostile") },
    isLeader(c) && { id: "rule", grp: "do", icon: "rule", tone: T.gold, label: eraOf(c).hideVillages ? "Rule the Clan" : "Rule the Village", sub: c.rankName, onClick: () => setModal("rule") },
    c.war && { id: "war", grp: "do", icon: "war", tone: T.blood, label: "The War", sub: (liveFoes(c.war).length > 1 ? liveFoes(c.war).length + " fronts \u00b7 vs " : "vs ") + (foeSummary(c.war, 2) || c.war.enemyName), onClick: () => setModal("war"), disabled: c.rank < 2, badge: c.war.momentum + "%" },
    /* every person who signed your death warrant, in one building, for one year */
    ((c.summit || (c.summitOpen && !c.summitOpen.raided))) && c.rogue && c.age >= 14 && { id: "summitraid", grp: "do", icon: "war", tone: T.blood,
      label: "The Kage Summit",
      sub: c.summit ? (summitLive(c.summit).length + " seats still standing at " + c.summit.site)
        : "All five Kage meet at " + c.summitOpen.site + ". Every one of them wants you caught",
      onClick: () => summitAct("open"), disabled: c.actions < 1,
      badge: c.summit ? c.summit.kills.length || "!" : "!" },
    c.age >= 6 && { id: "peers", grp: "know", icon: "people", label: early(c, "Classmates"), sub: "The other squads, rivals and nemeses", onClick: () => setModal("peers") },
    c.age >= 5 && { id: "mind", grp: "know", icon: "powers", label: "Inner Mind", sub: "Who you are, and what you want to change", onClick: () => setModal("mind") },
    !eraOf(c).hideVillages && { id: "friction", grp: "know", icon: "war", label: "Villages and Lands", sub: "Which villages are angry, and why", onClick: () => setModal("friction") },
    { id: "bingo", grp: "know", icon: "bingo", label: "Bingo Book", sub: "Named shinobi of the age", tone: T.blood, onClick: () => setModal("bingo"), disabled: c.rank < 2 },
    eraOf(c).hideVillages && { id: "clans", grp: "know", icon: "clans", label: "Clan Members", sub: "Rosters and heads", onClick: () => setModal("clans") },
    { id: "realm", grp: "know", icon: "clans", tone: c.clanWar ? T.blood : T.gold, label: "Clan Relations", sub: c.clanWar ? "At war with the " + c.clanWar.foe : "Who is rising, who is going, and what they think of you", onClick: () => setModal("realm"), badge: c.clanWar ? "WAR" : null },
    { id: "myclan", grp: "know", icon: "clans", tone: c.myClan ? c.myClan.kg.color : bornClan(c) ? T.epic : T.gold,
      label: c.myClan ? "The " + c.myClan.name : isCelestialClan(c) ? "The Celestial Line" : bornClan(c) ? "The " + c.clan : c.house ? "Your Land" : "Land of Your Own",
      sub: c.myClan ? c.myClan.kg.name + " \u00b7 " + kgStageName(c.myClan.kg)
        : isCelestialClan(c) ? "Not from here \u00b7 there is no roll of your blood"
        : bornClan(c) ? (c.age < 8 ? "The clan decides about your place in it when you are eight."
            : c.clanHeadIsYou ? "Head of the house" : (c.clanRole || "Untested") + " \u00b7 standing " + (c.clanStanding || 0))
        : c.house ? "Three works, and you can found a clan on it" : "No clan behind you. Everything starts with somewhere to stand",
      onClick: () => setModal("myclan"),
      badge: c.myClan && !growBlock(c) ? "\u2191" : c.clanHeadIsYou ? "HEAD" : !c.myClan && canFound(c) ? "!" : null },
    c.beast && { id: "beast", grp: "do", icon: "powers", tone: T.epic,
      label: c.beast.named ? (BEASTS.find((x) => x.id === c.beast.id) || {}).name : "The " + tailed((BEASTS.find((x) => x.id === c.beast.id) || {}).tails),
      sub: beastStageName(c) + " \u00b7 bond " + (c.beast.rel || 0),
      onClick: () => setModal("beast"),
      badge: (c.beast.rel || 0) <= 15 ? "!" : null },
    c.madara && c.canonId === "madara" && c.madara.phase !== "over" && { id: "madara", grp: "do", icon: "powers", tone: T.blood,
      label: "The Moon's Eye Plan", sub: (madaraNext(c) ? madaraNext(c).n + (madaraNext(c).y > c.year && c.madara.phase !== "dead" ? " \u00b7 " + AH(madaraNext(c).y) : "") : "Done"),
      onClick: () => setModal("madara"), badge: madaraNext(c) && madaraNext(c).fight && madaraNext(c).y <= c.year ? "!" : null },
    (c.akatsuki || (c.rogue && akaIsThere(c))) && { id: "akatsuki", grp: "do", icon: "bingo", tone: T.blood,
      label: c.akatsuki ? "The Ring " + c.akatsuki.ring : "The Akatsuki",
      sub: c.akatsuki ? "Partnered with " + c.akatsuki.partner : canJoinAkatsuki(c) ? "They want you, and have a free ring" : "Ten missing-nin, and what they look for",
      onClick: () => setModal("akatsuki"),
      badge: c.akatsuki ? c.akatsuki.ring : canJoinAkatsuki(c) ? "!" : null },
    /* the hall behind the mission desk, where what happens to people is decided */
    (c.rank >= 3 || (c.bench && (c.bench.seat || (c.bench.prison || []).length))) && !eraOf(c).hideVillages && villageExists(c, c.village) && {
      id: "bench", grp: "do", icon: "rule", tone: T.gold,
      label: c.bench && c.bench.seat ? (BENCH_SEATS.find((x) => x.id === c.bench.seat) || {}).n : "The Tribunal",
      sub: c.bench && c.bench.seat
        ? ((c.bench.docket || []).filter((x) => !x.done).length || "no") + " case" + ((c.bench.docket || []).filter((x) => !x.done).length === 1 ? "" : "s") + " open"
        : "The court for shinobi who have broken the law. You can become a judge.",
      onClick: () => benchAct("open"),
      badge: c.bench && c.bench.incoming ? "!" : (c.bench && c.bench.seat && (c.bench.docket || []).filter((x) => !x.done).length) || null },
    (c.rank >= 3 || c.daimyoSeat) && { id: "court", grp: "do", icon: "rule", tone: T.gold, label: c.daimyoSeat ? "The " + c.daimyoSeat.land : "The Court", sub: c.daimyoSeat ? "You rule the country. " + mood(c.daimyoSeat.unrest) + "." : "Talk to the people around the daimyo, and ask for help.", onClick: () => setModal("court"), badge: c.daimyoSeat ? "DAIMYO" : null },
    { id: "villageroll", grp: "know", icon: "path", label: "The Village Roll", sub: "Who holds which rank, and who is strongest", onClick: () => setModal("villageroll") },
    { id: "records", grp: "know", icon: "records", label: "Kage and Ages", sub: "Kage lines, eras, the world", onClick: () => setModal("records") },
    !c.rogue && c.age >= 10 && prisoners(c).length > 0 && { id: "prison", grp: "do", icon: "rule", label: "The Prison", sub: "People you know, and who could get a second chance", onClick: () => setModal("prison") },
    { id: "bounty", need: "duty", grp: "do", icon: "bounty", label: "Bounty Board", sub: ((orgNow(c) || {}).n ? orgNow(c).n + " and " : "") + "missing-nin", onClick: () => setModal("bounty"), disabled: c.rank < 2 || !!noDesk(c) },
  ].filter(Boolean);
}
