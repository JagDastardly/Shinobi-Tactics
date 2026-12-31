/* The V13 interface: Home, Explore, Character, World, Chronicle */
import { thingsIn } from "../systems/room.js";
import { Bill } from "../ui/bill.jsx";
import { NextLife } from "../next/life.jsx";
import { schoolOf, wordOf } from "../systems/school.js";
import { onSlate } from "../systems/register.js";
import { offerOf, targetById } from "../systems/contract.js";
import React from "react";
import { CRIME_LINE, RISK } from "../data/lore.js";
import { wantedFor } from "../systems/cases.js";
import { describe } from "../data/looks.js";
import { lookOfLife } from "../ui/figures.js";
import { Face, Figure } from "../ui/look.jsx";
import { prisoners } from "../systems/second.js";
import { PlacePicture, TownPicture, homeSky } from "../ui/places.jsx";
import { builtOf } from "../core/building.js";

import { chuninAge, gradEarly, gradLine, ownGradAge } from "../systems/gradlaw.js";

import { T, THEME, inkOf, readable } from "../core/theme.js";
import { CharacterPage } from "./character.jsx";

import { DUTIES, SHOP, regimensFor, gainWord, trainGain } from "../data/training.js";
const MEDIC = SHOP.find((x) => x.id === "medic");
import { TT, eraOf, eraSays, rankLabel, rankShown } from "../data/shinobi.js";
import { orgNow } from "../world/figures.js";
import { AH } from "../world/calendar.js";
import { IRON } from "../law/scales.js";
import { chronById, relOf } from "../world/chronicle.js";

import { SEV_COL, saveStory, shortTxt, situationOf } from "../world/memory.js";
import { becauseOf, destsOf, echoesPending, healthWord, lifeChapter, lifeStage, repWord, warLeadOf, whyTxt } from "../life/destinations.js";
import { ROAD_ACTS, ROAD_CAUSE, ROAD_FAVORS, advanceNotes, pardonOdds, pardonWord, roadBest, roadBlocked,
  roadClosed, roadHome, roadHomeAtWar, roadOwed, roadPaths, roadRest, roadSeenWord, roadTown } from "../life/road.js";
import { worldStateOf } from "../world/pulse.js";
import { myClanWord, preVillage } from "../war/warroom.js";
import { cap, villageExists } from "../world/kagelines.js";
import { CAT_COL } from "../world/news.js";
import { foeSummary, liveFoes, lowerName } from "../war/greatwars.js";
import { vName2 } from "../world/incidents.js";
import { CHANGELOG } from "../data/changelog.js";

import { STAT_KEYS, money, ownLog } from "../core/helpers.js";

import { WAYS, natureLine, wayReady } from "../powers/eyes.js";
import { madaraNext } from "../story/madara.js";
import { canJoinAkatsuki } from "../powers/arts.js";
import { patrolOdds } from "../adventure/patrol.js";
import { folkCalled, folkReq, folkText, folkVillageName } from "../life/folk.js";
import { CANON_MISSIONS, RANK_MIN, missionOpen } from "../data/missions.js";
import { bornClan } from "../clans/ladder.js";
import { EraArt, Icon, ON, VillageArt, glass } from "../ui/art.jsx";
import { carvedOf } from "../ui/mountain.js";
import { grade } from "../core/grades.js";

import { readyWalls } from "../modals/self.jsx";
import { GradeStat } from "../ui/grade.jsx";
import { boardLine } from "../data/lore.js";
import { dangerLine, fairJob } from "../actions/battle.js";
import { hasTime } from "../core/time.js";
import { TimeBar } from "../ui/timebar.jsx";
import { Suggested } from "../ui/suggested.jsx";
import { firstName } from "../core/text.js";
import { noDesk } from "../core/leads.js";
import { townOf } from "../systems/townSigns.js";
const an = (w) => (/^[AEIOU]/.test(w) ? "an " : "a ") + w;
/* what a line in the log is about, for whoever reads it later */
const Of = ({ e }) => (e.of ? <span style={{ color: T.dim }}>{e.of}. You chose “{String(e.did || "").replace(/^“|”$|[.]$/g, "").replace(/[.]$/, "")}”. </span> : null);
export function lifeScreen(game) {
  const { ui, c, acts, isLeader, V, setDest, setStrikeSel, setModal, owner, ownerTap, accent, ripple,
    canAcademy, openExam, canExam, openWarRoom, fieldUi, goTo, folkUi, patrolUi, openIron, ageUp, log, review,
    doTrain, startCanonMission, startMission, doDuty, canAnbu, joinAnbu, pw, huntBounty, setLandsTab, setHub,
    setEventId, inl, setInl, Headband, dest, bt, setReview, skin, openPlace, setOpenPlace, seenPlace, setSeenPlace, startCrime, roadDo,
    seekPardon, hasPowers, socialize, setChronTab, itemCount, recent, feed, buy, canJonin, joninOdds, canElite, canKage } = game;
  return (ui === "life" && (() => {
    const stage = lifeStage(c);
    const chap = lifeChapter(c);
    const A = (id) => acts.find((a) => a.id === id) || null;
    const actOf = (id, label, k) => { const a = A(id); return a ? { l: label || a.label, on: a.onClick, dis: !!a.disabled, need: a.need, k: k || id } : null; };
    const leader = isLeader(c);
    const pre = preVillage(c);
    const hasVillage = villageExists(c, c.village);
    const placeName = c.founded ? c.founded.name : c.rogue ? "no village" : hasVillage ? V.name : pre ? "the " + myClanWord(c) + " lands" : "the " + c.land;
    const goDest = (d) => { setDest(d); try { window.scrollTo({ top: 0 }); } catch (e) { /* nothing to scroll */ } };
    const openStrike = () => { setStrikeSel(null); setModal("strike"); };
    /* what is waiting on you before what is happening to the world */
    const asks = [c.nindoAsk && !c.nindo && c.rank >= 2 ? { k: "way", chip: "You have not chosen a Nindo", status: "Your Ninja Way, once in a lifetime", go: { modal: "nindo" } } : null, canAnbu && !c.anbuNo ? { k: "anbuask", chip: TT(c, "anbuName") + " wants an answer", status: "Do you want to join them?", go: { on: joinAnbu } } : null].filter(Boolean).map((x) => ({ sev: "yellow", title: x.chip, lines: [], ...x }));
    const situ = situationOf(c).concat(asks);
    const SC = SEV_COL(T);
    const folkAsks = c.folk && !c.rogue ? c.folk.list.filter((f) => f.alive !== false && folkReq(f)).sort((a, b) => (b.reqY || 0) - (a.reqY || 0) || b.bond - a.bond) : [];
    const HERO_TXT = "#f4f2ea";
    const kick = (t, col) => <div className="v13-kick" style={{ color: col || accent }}>{t}</div>;
    const Btn13 = ({ b, primary, tone }) => {
      if (!b) return null;
      const col = tone || accent;
      return (
        <button onClick={(e) => { if (!b.dis) { ripple(e); b.on(); } }} disabled={!!b.dis} data-hint={b.dis ? b.l + "|" + (b.why || (c.actions < 1 ? "You have no actions left this year." : "Not possible at the moment.")) : undefined} aria-label={b.dis ? b.l + ". " + (b.why || (c.actions < 1 ? "No actions left this year" : "Not possible at the moment")) : undefined}
          data-name={b.l} className={"v13-btn" + (primary ? " is-primary" : "")}
          style={primary
            ? { background: b.dis ? T.panel2 : "linear-gradient(140deg," + col + "," + col + "cc)", color: b.dis ? T.dim : ON(), border: "1px solid " + (b.dis ? T.line : col), boxShadow: b.dis ? "none" : "0 8px 24px " + col + "40" }
            : { background: "rgba(255,255,255,.03)", color: b.dis ? T.dim : T.text, border: "1px solid " + (b.dis ? T.line : col + "66") }}>
          {b.l}
        </button>
      );
    };

    /* ---------- the one thing that matters most right now ---------- */
    const chapter = (() => {
      const mk = (o) => ({ tone: accent, alt: [], ...o, go: o.go || { l: hasTime(c, "own") ? "Train" : "No Training actions left this year", on: () => setModal("train"), dis: !hasTime(c, "own") || c.age < 4, k: "train" } });
      if (c.broadcast && !c.broadcast.answered && (c.rank >= 2 || c.rogue)) return mk({ kick: "HAPPENING NOW", tone: T.blood, title: c.broadcast.org + " at " + c.broadcast.targetName, text: "It is happening now, and the whole world has heard of it. You can go there and fight.", go: { l: "See it", on: () => setModal("broadcast") } });
      if (c.field && !c.field.done) return mk({ kick: "IN THE FIELD", tone: T.gold, title: "The battle at " + c.field.site, text: "Round " + (c.field.round + 1) + " of " + c.field.max + ". The " + c.field.unit + " is waiting for your orders against " + c.field.cmdr.name + ".", go: { l: "Back to the battle", on: () => setModal("field") } });
      if (c.patrol && !c.patrol.done) return mk({ kick: "ON PATROL", title: "Stop " + (c.patrol.step + 1) + " of " + c.patrol.list.length + " along " + c.patrol.where, text: "Your patrol is not over yet.", go: { l: "Back to the patrol", on: () => setModal("patrol") } });
      if (c.hit && !c.hit.done && c.hit.stages[c.hit.i]) return mk({ kick: "YOUR TARGET", tone: T.blood, title: c.hit.label, text: "Fight " + (c.hit.i + 1) + " of " + c.hit.stages.length + ": " + c.hit.stages[c.hit.i].n + " is next.", go: { l: "Go", on: () => setModal("hit") } });
      if (c.raid) return mk({ kick: "THE ASSAULT", tone: T.blood, title: "The assault on " + vName2(c.raid.vid), text: "Stage " + (c.raid.stage + 1) + " of 3. They know that you are inside the walls.", go: { l: "Push forward", on: () => setModal("raid") } });
      if (c.canonRun) return mk({ kick: "A MISSION BY NAME", title: (CANON_MISSIONS.find((m) => m.id === c.canonRun.id) || {}).t || "Your mission", text: "The Kage's office chose you for this mission, and it is not finished yet.", go: { l: "Continue", on: () => setModal("canonmission") } });
      if (canAcademy) return mk({ kick: pre ? "YOUR FIRST BATTLE" : "GRADUATION", title: pre ? "The war band needs one more fighter" : "The graduation exam", text: pre ? "You are big enough to carry a sword now, and the clan wants to see how you do. You decide three times what you do, and you do not have to fight." : "You are old enough. There are three parts, and you need two of them. If you pass, you get a headband, a squad and a sensei.", go: { l: pre ? "Go to the line" : "Take the exam", on: () => openExam("academy") }, alt: [{ l: "Train first", on: () => setModal("train"), dis: c.actions < 1, k: "train" }] });
      if (canExam) return mk({ kick: pre ? "THE CLAN HEAD'S JUDGMENT" : "THE CHUNIN EXAMS", title: pre ? "Prove yourself in front of the war band" : "The Chunin Exams are open", text: pre ? "You go into the field with the war band, and the clan head watches you. Afterward four people say what they think of you." : "There are three parts, and the judges write down what they think of you. Whoever wants to can fight in the matches as well." + (c.exams > 0 ? " You have tried it " + (["", "once", "twice"][c.exams] || c.exams + " times") + " before." : ""), go: { l: "Enter", on: () => openExam("chunin") }, alt: [{ l: "Train first", on: () => setModal("train"), dis: c.actions < 1, k: "train" }] });
      const mN = c.madara && c.canonId === "madara" && c.madara.phase !== "over" ? madaraNext(c) : null;
      if (mN && mN.fight && mN.y <= c.year) return mk({ kick: "THE MOON'S EYE PLAN", tone: T.blood, title: mN.n, text: "The next chapter of Madara's life is here.", go: { l: "Open it", on: () => setModal("madara") } });
      if (c.war) {
        const w = c.war;
        return mk({ kick: "AT WAR", tone: T.blood, title: w.name, from: "war",
          text: (liveFoes(w).length > 1 ? liveFoes(w).length + " fronts against " : "Against ") + (foeSummary(w, 2) || w.enemyName) + ". The front at " + w.front + " stands at " + w.momentum + "%.",
          go: c.daimyoSeat ? { l: "Go to your hall", on: () => setModal("court"), k: "court" } : leader ? { l: "The War Room", on: () => openWarRoom() } : { l: "Take command in the field", on: () => fieldUi("start"), dis: c.actions < 1 || c.rank < 2 },
          alt: [{ l: "Your part in the war", on: () => setModal("war"), dis: c.rank < 2 }] });
      }
      const red = situ.find((a) => a.sev === "red");
      if (red && c.age >= 8) return mk({ kick: "NEEDS YOU", tone: T.blood, title: red.chip, text: red.lines.join(" ") + " " + red.status + ".", go: { l: red.act || "Deal with it", on: () => goTo(red.go) }, from: red.k });
      if (wayReady(c) && c.way && !c.way.finished) return mk({ kick: "YOUR AMBITION", tone: T.gold, title: (WAYS[c.way.id] || {}).n || "Your way", text: "Only the last step is left.", go: { l: "Take it", on: () => setModal("nindo") } });
      if (canJoinAkatsuki(c)) return mk({ kick: "THE AKATSUKI", tone: T.blood, title: "The Akatsuki want to talk to you", text: "They are looking for somebody as strong as you, and one of their rings is free.", go: { l: "Read about them", on: () => setModal("akatsuki"), k: "akatsuki" } });
      /* nothing urgent: the chapter for where you are in life */
      const N = (i) => rankLabel(c, i), years = (n) => n + (n === 1 ? " year" : " years"), kageWord = eraOf(c).kage || (V && V.kage) || "Kage";
      const D = {
        child: { kick: "GROWING UP", title: "Growing up in " + placeName, text: c.age < 4 ? (c.age < 1 ? "You live one life, one year at a time. What you want from it is up to you: a high rank, a clan, a family, or a quiet life. When it is over, your children can go on. " : "") + "You are too small to do much yet. One thing happens every year, and what you do then shows what kind of person you are. From the age of four on, you have time of your own." : "You have a little time of your own now: some for play, some for people. The Academy starts at six.", go: c.age < 4 ? { l: "Advance to " + AH(c.year + 1), on: () => ageUp(), k: "advance" } : { l: hasTime(c, "own") ? "Play" : "Your family", on: () => (hasTime(c, "own") ? setModal("train") : setModal("char:bonds")), dis: c.actions < 1, k: "train" } },
        academy: { kick: pre ? "THE TRAINING YARD" : "THE ACADEMY", title: pre ? "The training yard" : "Become " + an(N(2)), text: pre ? "The elders teach you how to fight, and how to stay alive." + (gradEarly(c) ? " " + gradEarly(c) : "") : (c.age < ownGradAge(c) ? "The graduation exam is in " + years(ownGradAge(c) - c.age) + ", unless the law changes: " : "You can take the graduation exam again next year: ") + "three parts, and you need two of them. Every training makes one of them easier." + (gradEarly(c) ? " " + gradEarly(c) : ""), go: { l: "Train", on: () => setModal("train"), dis: c.actions < 1, k: "train" } },
        genin: pre ? { kick: "A MISSION IS WAITING", title: "The war band rides out", text: "Raids, escorts, and the fights the clan is paid for.", go: actOf("mission", "Take a mission") }
          : { kick: "YOUR RANK", title: "Become " + an(N(3)), text: (c.age < chuninAge(c) ? "You can enter " + TT(c, "exam") + " when you are " + chuninAge(c) + ", in " + years(chuninAge(c) - c.age) + "." : "You have entered " + TT(c, "exam") + " this year. You can try again next year.") + " Until then, missions with your squad make you stronger and better known.", go: actOf("mission", "Take a mission") },
        chunin: pre ? { kick: N(3).toUpperCase(), title: "You lead others now", text: "You lead raids now, and guard the borders of the clan's land.", go: actOf("mission", "Take a mission"), alt: [{ l: "Border patrol", on: () => patrolUi("start"), dis: c.actions < 1, k: "border" }] }
          : { kick: "YOUR RANK", title: "Become " + an(N(4)), text: !canJonin ? "You have to be " + an(N(3)) + " for one more year before you can ask. Missions and the border make you stronger until then." : c.joninVacancy ? "One place is free. If you ask for it now, it works in about " + Math.round(joninOdds(c)) + " of 100 cases. Power, standing and techniques make it more likely." : "There are already fifty of them, and that is the limit. You hear about it here when a place is free.", go: canJonin && c.joninVacancy ? { l: "Ask for the place", on: () => setModal("path"), k: "rank" } : actOf("mission", "Take a mission"), alt: [{ l: "Border patrol", on: () => patrolUi("start"), dis: c.actions < 1, k: "border" }] },
        jonin: pre ? { kick: "CLAN ELITE", title: "A captain's year", text: "You can take the hardest missions, teach three students of your own, and do duties for the clan.", go: actOf("mission", "Take a mission") }
          : c.rank === 4 ? { kick: "YOUR RANK", title: "Become " + an(N(5)), text: "Every other " + N(4) + " takes orders from you then, and you have a say in the village. " + (canElite ? "You can ask for it now." : "You have to be " + an(N(4)) + " for " + (2 - (c.joninYears || 0) > 1 ? "two more years." : "one more year.")), go: canElite ? { l: "Ask for it", on: () => setModal("path"), k: "rank" } : actOf("mission", "Take a mission") }
          : { kick: "YOUR RANK", title: "Stand for " + kageWord, text: canKage ? "The village votes about it, and you can stand now." : "You need " + [c.age < 22 ? "to be 22" : null, c.standing < 65 ? "a standing of 65. Yours is " + Math.round(c.standing) : null].filter(Boolean).join(", and ") + ". Missions and duties for the village raise it.", go: canKage ? { l: "Stand for it", on: () => setModal("path"), k: "rank" } : actOf("mission", "Take a mission") },
        anbu: { kick: "SECRET ORDERS", title: TT(c, "anbuName"), text: "There is a new secret mission for you. Nobody outside the ANBU may know about it.", go: { l: "Open the file", on: () => setModal("anbu"), dis: c.actions < 1, k: "anbu" } },
        kage: { kick: pre ? "CLAN HEAD" : "KAGE", title: pre ? "The clan is yours" : "The village is yours", text: "You make the laws, talk to the council, spend the money, and decide about war and peace.", go: actOf("rule", null, "rule") },
        daimyo: c.daimyoSeat && { kick: "THE DAIMYO", title: "You rule the " + c.daimyoSeat.land, text: "You decide about taxes, soldiers and laws, about the money for the villages, and about who may lead them.", go: actOf("court", "Go to the hall", "court") },
        arbiter: { kick: "THE IRON SCALES", title: "The court at Tetsu", text: "There are cases between the villages that you have to decide. If you do not come, the envoys decide them.", go: { l: "Go to Tetsu", on: () => openIron(), k: "iron" } },
        rogue: { kick: "HUNTED", title: "Life without a village", text: "You have no village" + (c.bounty ? ", and there is a bounty of " + money(c.bounty) + " on you" : "") + ". You live from contracts that nobody may know about.", go: actOf("mission", "Find a contract"), alt: [{ l: "Strike at someone", on: openStrike, dis: c.actions < 1, k: "strike" }] },
        akatsuki: { kick: "THE ORGANIZATION", from: "aka", title: c.akatsuki ? "Ring " + c.akatsuki.ring + " of the Akatsuki" : "The Organization", text: c.akatsuki ? "Your partner is " + c.akatsuki.partner + ". The organization always has work." : "", go: actOf("akatsuki", "The organization"), alt: [{ l: "Strike at someone", on: openStrike, dis: c.actions < 1, k: "strike" }] },
        retired: { kick: "A QUIETER LIFE", title: "After the work", text: "You have no duties anymore. You have more time for the people around you, and for what you want to leave behind.", go: { l: "Your people", on: () => setModal("people"), k: "people" } },
      }[stage];
      return mk(D);
    })();

    if (c.actions < 1 && chapter.go && (chapter.go.dis || chapter.go.need) && c.age >= 4) {
      chapter.alt = [];
      chapter.kick = "THE YEAR IS SPENT";
      chapter.text = (chapter.text ? chapter.text + " " : "") + "You have no actions left this year.";
      chapter.go = { l: "Advance to " + AH(c.year + 1), on: () => ageUp(), k: "advance" };
    }
    /* what the card above already offers is not suggested again */
    const taken = [chapter.go && chapter.go.k].concat((chapter.alt || []).map((x) => x.k)).filter(Boolean);
    const pend = situ.filter((a) => a.k !== chapter.from && !a.fyi).slice(0, 4);
    const recentImp = ownLog(log).filter((e) => e.k === "e" || e.k === "b" || e.k === "g" || e.me).slice(-4).reverse();
    const rv = review && review.age === c.age ? review : null;
    const notes = advanceNotes(c);
    const chips = [
      [healthWord(c.health), c.health >= 55 ? T.good : c.health >= 30 ? T.gold : T.bad],
      /* a small child has no standing of its own yet */
      c.age >= 6 || c.rogue ? [(c.rogue ? "" : "Standing: ") + repWord(c), c.rogue ? T.blood : T.gold] : null,
      c.war ? ["At war", T.blood] : null,
      (c.rogue || c.akatsuki) && c.bounty ? ["Bounty " + money(c.bounty), T.gold] : null,
      c.akatsuki ? ["Akatsuki", T.blood] : null, c.daimyoSeat ? ["Daimyo", T.gold] : null,
    ].filter(Boolean), away = !!noDesk(c); /* nobody sends whoever rules the country */

    /* ---------- Explore: places, each with only its own actions ---------- */
    const exploreTitle = c.rogue ? "On the road" : c.founded ? c.founded.name : hasVillage ? V.name : pre ? "The " + myClanWord(c) + " lands" : "The " + c.land;
    const exploreSub = c.rogue ? "No village takes you in now. These are the places that still will." : hasVillage ? V.hidden + ", " + V.land + "." : pre ? "No hidden villages yet. There are only clans." : "";
    /* the mission on the desk that has a name of its own, for the suggestions */
    const deskJob = () => { if (c.rogue || away || c.rank < 2) return null; const m = CANON_MISSIONS.find((x) => missionOpen(c, x) && c.rank >= (RANK_MIN[x.rank] || 2)); if (m) return { k: "cm-" + m.id, t: m.t, s: "It is an " + m.rank + "-rank mission, and they want you for it." }; const o = offerOf(c); return o ? { k: "contract", t: "The Journey of " + targetById(o.id).n, s: "You would lead three Genin for four days. The client is waiting for an answer this year." } : null; };
    const P2 = (o) => o;
    const inCells = c.rogue ? [] : prisoners(c);
    const places = [
      P2({ k: "train", n: pre ? "Training Yard" : "Training", icon: "train", show: c.age >= 4, d: c.age < 6 ? "The yard, the wall, and whoever is out there today." : c.study ? "You are working on " + c.study.name + "." : "Train a regimen, or work on a technique.", openL: "Pick a regimen",
        rows: () => {
          const avail = regimensFor(c).filter((r) => (!r.team || (c.team && c.team.some((t) => t.alive))));
          return avail.filter((r) => r.spec && r.spec === c.specialty).concat(avail.filter((r) => !r.spec)).map((r) => ({
            k: r.id, l: r.n, s: r.nature ? natureLine(c) : r.d, tone: r.spec ? accent : null, dis: !hasTime(c, "own"),
            r: hasTime(c, "own") ? Object.keys(r.s).map((k) => gainWord(c, k, trainGain(c, r, k))).join(" ") : "No Training actions left", cost: "own", on: () => doTrain(r) }));
        },
        acts: [actOf("jutsu", "Study a technique"), { l: "All training", on: () => setModal("train") }] }),
      P2({ k: "academy", n: pre ? "The Clan Yard" : "The Academy", icon: "path", show: !c.rogue && c.rank <= 1, d: canAcademy ? (pre ? "The war band is waiting for you." : "Graduation is open to you this year.") : "Classes, and the exam that ends them. " + gradLine(c), acts: [canAcademy ? { l: pre ? "Your first battle" : "Take the graduation exam", on: () => openExam("academy") } : { l: "Career", on: () => setModal("path") }] }),
      P2({ k: "school", n: "The Academy", icon: "path", show: !c.rogue && !pre && c.rank >= 2, d: "Its condition: " + wordOf(schoolOf(c)).toLowerCase() + ". You can help there, and get to know the children.", acts: [{ l: "Look in", on: () => setModal("school") }] }),
      P2({ k: "desk", n: pre ? "The War Band" : "The Mission Desk", icon: "mission", show: !c.rogue && c.rank >= 2 && !away, d: canExam ? (pre ? "The clan head decides this year whether you are " + an(rankLabel(c, 3)) + "." : "The Chunin Exams are open this year.") : c.rank >= 4 ? "A-ranks, S-ranks, and the jobs that come with the rank." : "D through S rank, and the duties of your rank.", openL: "See the board",
        rows: () => {
          const hv = eraOf(c).hideVillages;
          const named = CANON_MISSIONS.filter((m) => missionOpen(c, m)).map((m) => {
            const need = RANK_MIN[m.rank] || 2; const locked = c.rank < need;
            return { k: "cm-" + m.id, l: m.rank + "-rank · " + m.t, s: locked ? "Needs " + rankLabel(c, need) : "Assigned to you by name. " + m.beats.length + " stages.", cost: "duty", r: locked ? "Locked" : "Begin", on: () => startCanonMission(m.id), dis: locked || c.actions < 1, tone: T.gold };
          });
          const o = offerOf(c); if (o) named.push({ k: "contract", l: "A-rank · The Journey of " + targetById(o.id).n, s: "You lead three Genin for four days. " + (o.sides.length > 1 ? "You can be the defenders or the attackers." : o.sides[0] === "guard" ? "You are the defenders." : "You are the attackers."), cost: "duty", r: "Read it", on: () => setModal("contract"), tone: T.gold });
          const board = ["D", "C", "B", "A", "S"].map((k) => {
            const req = k === "S" || k === "A" ? 4 : k === "B" ? 3 : 2; const locked = c.rank < req;
            return { k: "m" + k, l: hv ? k + "-rank contract" : k + "-rank mission", s: locked ? "Requires " + rankLabel(c, req) : boardLine(k) + dangerLine(c, k), cost: "duty", r: locked ? "Locked" : "Take it", on: () => startMission(k), dis: locked || c.actions < 1 };
          });
          const duties = DUTIES.filter((d) => d.id !== "border" && c.rank >= d.min && c.rank <= d.max && (!d.vill || !hv)).map((d) => {
            const done = (c.dutyLog || {})[d.id] || 0;
            return { k: "d-" + d.id, l: d.n, s: "Duty of the rank. " + d.d + (done ? " Served " + done + "×." : ""), cost: "duty", r: money(d.pay[0]) + "+", on: () => doDuty(d), dis: c.actions < 1, tone: d.dark ? T.blood : null };
          });
          return named.concat(board, duties);
        },
        acts: [canExam ? { l: pre ? "The clan head's judgment" : "Enter the Chunin Exams", on: () => openExam("chunin") } : null] }),
      P2({ k: "border", n: "The Border", icon: "war", show: !c.rogue && c.rank >= 2 && !away, d: c.patrol && !c.patrol.done ? "Your patrol is still out." : "Smugglers, scouts, missing-nin, beasts" + (c.war ? " and enemy patrols" : "") + ". A patrol takes one Duty action.", acts: [{ l: c.patrol && !c.patrol.done ? "Back to the patrol" : "Walk the patrol", on: () => patrolUi("start"), dis: c.actions < 1 && !(c.patrol && !c.patrol.done) }] }),
      P2({ k: "streets", n: c.rogue ? "Your Old Streets" : "The Streets", icon: "people", show: c.age >= 6, d: c.rogue ? "After dark, if nobody recognizes you." : folkAsks.length ? folkAsks.length + " of the people you know could use your help." : "The cook, the teacher, the smith, the old soldier and the rest.", openL: c.folk ? "See who needs help" : null,
        rows: c.folk ? () => {
          const out = [];
          c.folk.list.filter((f) => f.alive !== false).slice().sort((a, b) => (folkReq(b) && !c.rogue ? 1 : 0) - (folkReq(a) && !c.rogue ? 1 : 0)).forEach((f) => {
            const r = c.rogue ? null : folkReq(f); const seen = f.seen === c.year;
            out.push({ k: "v-" + f.id, l: f.name, s: folkCalled(c, f) + " · " + bondWord(f.bond), r: seen ? "Seen this year" : c.rogue ? "After dark" : "Stop by", on: () => folkUi("visit", f.id), dis: seen });
            if (r) out.push({ k: "h-" + f.id, l: "Help " + firstName(f.name) + ": " + folkText(c, f, r.n).replace(/^./, (x) => x.toLowerCase()), s: folkText(c, f, r.d) + (r.stat ? " About " + Math.round(patrolOdds(c, r.stat, r.dc)) + "%." : r.fight ? " A fight." : ""), cost: "people", r: "Help", on: () => folkUi("help", f.id), dis: c.actions < 1, tone: r.min >= 3 ? T.gold : accent });
          });
          return out;
        } : null,
        acts: [{ l: c.rogue ? "Visit after dark" : "Take a walk", on: () => folkUi("open") }] }),
      P2({ k: "market", n: c.rogue ? "The Black Market" : "The Market", icon: "shop", show: true, d: "Equipment, medicine, tutors and technique scrolls.", acts: [{ l: "Shop", on: () => setModal("shop") }, { l: "Armory", on: () => setModal("armory") }, { l: "Scroll Shop", on: () => setModal("scrolls") }] }),
      P2({ k: "hospital", n: "The Hospital", icon: "hospital", show: !c.rogue && c.age >= 4 && (c.health < 85 || (c.injuries || []).some((x) => !x.treated)), d: "Your health is " + Math.round(c.health) + " of 100" + ((c.injuries || []).some((x) => !x.treated) ? ", and you have an injury that has not healed" : "") + ".", acts: [c.health < 100 ? { l: "Stay for a Week, " + money(MEDIC.cost), on: () => buy(MEDIC), dis: c.ryo < MEDIC.cost, why: "You do not have that much." } : null, (c.injuries || []).length ? { l: "Your injuries", on: () => setModal("body") } : null] }),
      P2({ k: "proving", n: "Practice Battles", icon: "train", show: c.age >= 6, d: "Practice for free, take a trial, or start up the stair. " + (c.prove && c.prove.best ? "Your best is step " + c.prove.best + "." : ""), acts: [{ l: "Practice or take a trial", on: () => setModal("proving") }, { l: "Battle Techniques", on: () => setModal("loadout") }] }),
      P2({ k: "tower", n: leader ? (pre ? "The Clan Hall" : "The Kage's Office") : pre ? "The Clan Elders" : "The Kage's Office", icon: "rule", show: !c.rogue && !away && (leader || c.rank >= 2), d: leader ? "The seat, the council and the treasury." : "Promotion, the ANBU, and the rank above yours.", acts: leader ? [actOf("rule")] : [{ l: "Rank and promotion", on: () => setModal("path") }] }),
      P2({ k: "anbu", n: TT(c, "anbuName"), icon: "bingo", show: !!c.anbu || canAnbu, d: c.anbu ? "You are " + c.anbu.code + ". Your file is on the desk." : "They have asked whether you want to join them.", acts: [c.anbu ? { l: "Open the file", on: () => setModal("anbu") } : { l: "Answer them", on: () => joinAnbu() }] }),
      P2({ k: "clan", n: A("myclan") ? A("myclan").label : "Your Clan", icon: "clans", show: !!A("myclan") && (c.myClan || bornClan(c) || c.rank >= 2 || c.house), d: A("myclan") ? A("myclan").sub : "", acts: [actOf("myclan", c.myClan || bornClan(c) ? "Clan and compound" : c.house ? "Your land" : "Buy land")] }),
      P2({ k: "realm", n: "Clan Relations", icon: "clans", show: c.age >= 6, d: A("realm") ? A("realm").sub + "." : "", acts: [actOf("realm", "How the clans stand")] }),
      P2({ k: "students", n: "Your Students", icon: "people", show: !!A("students"), d: A("students") ? A("students").sub : "", acts: [actOf("students", c.students ? "Open" : "Take Students")] }),
      P2({ k: "tribunal", n: "The Tribunal", icon: "rule", show: !!A("bench"), d: A("bench") ? A("bench").sub : "", acts: [actOf("bench", "Cases to hear")] }),
      P2({ k: "prison", n: "The Prison", icon: "rule", show: !c.rogue && c.age >= 10 && inCells.length > 0, d: inCells.length ? (inCells.length === 1 ? inCells[0].n + " is there" : inCells[0].n + " and " + (inCells.length === 2 ? "one other person" : inCells.length - 1 + " others") + " are there") + ". You can visit them." : "", acts: [{ l: "Go there", on: () => setModal("prison") }] }),
      P2({ k: "register", n: "The Register", icon: "path", show: onSlate(c), d: onSlate(c) ? "You are in place " + c.reg.place + " of 36 on the slate at the harbor." : "", acts: [{ l: "Read the slate", on: () => setModal("register") }] }),
      P2({ k: "court", n: c.daimyoSeat ? "The " + c.daimyoSeat.land : "The Daimyo's Court", icon: "rule", show: !!A("court"), d: A("court") ? A("court").sub : "", acts: [actOf("court", c.daimyoSeat ? "Go to the hall" : "Visit the court")] }),
      P2({ k: "bounty", n: c.rogue ? "The Bounty Stations" : "The Bounty Station", icon: "bounty", show: !!A("bounty") && !away && (c.rank >= 2 || c.rogue), d: "Rewards for people who are wanted" + (orgNow(c) ? ", and for " + lowerName(orgNow(c).n) : "") + ".", openL: (c.bounties || []).length ? "Open bounties (" + c.bounties.length + ")" : null,
        rows: (c.bounties || []).length ? () => c.bounties.map((b, i) => ({ k: "b-" + i, l: b.name + " · " + b.rank + "-rank", s: (b.why || "Once of " + b.from + ".") + (b.who ? " You know each other." : "") + " Strength " + grade(b.lvl) + (b.lvl > pw + 15 ? ", much stronger than you." : "."), r: money(b.pay), on: () => huntBounty(i), tone: b.lvl > pw + 15 ? T.blood : null })) : null,
        acts: [actOf("bounty", "Open the Board")] }),
      P2({ k: "underworld", n: "The Underworld", icon: "mission", show: c.rogue && !away, d: "Contracts that no village would allow.", acts: [actOf("mission", "Contracts")] }),
      P2({ k: "hideout", n: c.akatsuki ? "The Akatsuki Hideout" : "Your Hideout", icon: "war", show: c.rogue || !!c.akatsuki, d: c.akatsuki ? "Your partner " + c.akatsuki.partner + " is waiting." : "A place where you can plan, and where nobody can forbid you anything.", acts: [{ l: "Strike at someone", on: openStrike, dis: c.actions < 1 }, A("akatsuki") ? actOf("akatsuki", c.akatsuki ? "The Ring" : "The Organization") : null] }),
      P2({ k: "summit", n: "The Kage Summit", icon: "war", show: !!A("summitraid"), d: A("summitraid") ? A("summitraid").sub : "", acts: [actOf("summitraid", "Attack the summit")] }),
      P2({ k: "hostile", n: "Hostile Operations", icon: "war", show: c.rank >= 2 || c.rogue, d: "Attacks on people and villages. All of them have consequences.", acts: [{ l: "Choose a target", on: () => setModal("hostile") }] }),
      P2({ k: "beyond", n: "Beyond the Walls", icon: "globe", show: true, d: "Other lands, other villages, and the map of all of it.", acts: [c.rank >= 2 || c.rogue ? { l: "Allegiance", on: () => setModal("allegiance") } : null, { l: "The lands", on: () => { setLandsTab("lands"); setModal("lands"); } }, { l: "World map", on: () => setModal("map") }] }),
    ];
    const ORDER = {
      rogue: ["hideout", "underworld", "bounty", "market", "train", "clan", "realm", "streets", "summit", "beyond", "hostile"],
      akatsuki: ["hideout", "underworld", "bounty", "market", "train", "clan", "realm", "streets", "summit", "beyond", "hostile"],
      child: ["train", "academy", "streets", "market", "hospital", "clan", "realm", "beyond"],
      academy: ["academy", "train", "streets", "market", "hospital", "clan", "realm", "beyond"],
      daimyo: ["court", "streets", "train", "market", "hospital", "clan", "realm", "school", "students", "tribunal", "prison", "beyond", "hostile"],
      kage: ["tower", "desk", "streets", "border", "train", "market", "hospital", "clan", "realm", "court", "tribunal", "students", "school", "bounty", "prison", "beyond", "hostile"],
    }[stage] || ["desk", "register", "train", "border", "streets", "market", "hospital", "tower", "students", "school", "anbu", "clan", "realm", "tribunal", "court", "bounty", "prison", "beyond", "hostile"];
    const shown = places.filter((p) => p.show && !(c.age < 6 && c.rank < 1 && !["train", "streets", "beyond"].includes(p.k))).sort((a, b) => (ORDER.indexOf(a.k) + 1 || 99) - (ORDER.indexOf(b.k) + 1 || 99)), town = c.rogue ? shown : townOf(c, shown); /* the whole village, with what is not open yet */

    /* ---------- shared pieces ---------- */
    const Door13 = ({ n, d, on, tone, badge, dis, icon }) => (
      <button data-door={icon} onClick={(e) => { if (!dis) { ripple(e); on(); } }} disabled={!!dis} data-locked={dis ? 1 : undefined} className="v13-door"
        style={{ ...glass(tone), opacity: dis ? .75 : 1 }}>
        <span className="v13-door-ic" style={{ background: (tone || accent) + "1f", borderColor: (tone || accent) + "55" }}><Icon name={icon || "records"} size={16} color={tone || accent} /></span>
        <span className="v13-door-tx">
          <span className="v13-door-n" style={{ color: T.text }}>{n}{badge != null && badge !== 0 && badge !== "" ? <span className="v13-badge" style={{ background: (tone || accent) + "26", color: tone || accent }}>{badge}</span> : null}</span>
          {dis || d ? <span className="v13-door-d" style={{ color: T.soft }}>{typeof dis === "string" ? dis : d}</span> : null}
        </span>
        <Icon name="chev" size={15} color={T.dim} />
      </button>
    );
    const Sect = ({ t, col, children, extra }) => (
      <section className="v13-sect">
        <div className="v13-sect-h"><span style={{ color: readable(col || T.dim) }}>{t}</span><span className="v13-rule" style={{ background: T.line }} />{extra}</div>
        {children}
      </section>
    );
    const hubOpen = (k) => { setHub(k); setModal("hub"); };
    const statBar = (k, l) => <GradeStat key={k} c={c} k={k} l={l} />;
    const readyN = c.age >= 6 ? readyWalls(c) : 0;
    const ws = worldStateOf(c);
    const warLead = warLeadOf(c);
    const openCases = (c.cases || []).filter((x) => !x.done && !x.cold).length;
    const justice = (c.rank >= 3 && !c.rogue) || (c.iron && (c.iron.seated || c.iron.crisis)) || (c.bench && c.bench.seat) || !!A("bench");
    /* what the world did because of you, and what is still on its way */
    const bec = becauseOf(c, c.year - 12);
    const pendingEch = echoesPending(c);
    const whose = (b) => (b.mine ? "Your doing" : relOf(c, b.root.line) ? "Your " + relOf(c, b.root.line) + "'s doing" : "Your family's doing");
    const stillComing = pendingEch ? (pendingEch === 1 ? "One thing" : pendingEch + " things") + ((c.ancestors || []).length ? " you and your family set going " : " you set going ") + (pendingEch === 1 ? "is" : "are") + " still working " + (pendingEch === 1 ? "its" : "their") + " way through the world." : "";
    const openEvent = (id) => { setEventId(id); setModal("event"); };
    /* doing something without leaving the page: the row, and what happened, right under it */
    const did = (k) => (inl && inl.k === k ? log.slice(inl.n).filter((e) => e && e.txt).slice(-3) : []);
    const IRow = ({ r, at }) => (
      <button onClick={(e) => { if (!r.dis) { ripple(e); setInl({ k: at, n: log.length }); r.on(); } }} disabled={!!r.dis} data-irow={r.k} data-name={r.l} className="v13-irow"
        style={{ borderColor: (r.tone || T.line) + (r.tone ? "66" : ""), opacity: r.dis ? .5 : 1 }}>
        <span className="v13-irow-tx">
          <span className="v13-irow-l" style={{ color: T.text }}>{r.l}</span>
          {r.s ? <span className="v13-irow-s" style={{ color: T.dim }}>{r.s}</span> : null}
        </span>
        {r.cost && !r.dis ? <span className="v13-cost" style={{ color: T.dim, borderColor: T.line }}>1 action</span> : null}
        {r.r ? <span className="v13-irow-r" style={{ color: r.dis ? T.dim : r.tone || accent }}>{r.r}</span> : null}
      </button>
    );
    const Did = ({ k }) => {
      const d = did(k);
      if (!d.length) return null;
      return (
        <div className="v13-did" role="status" style={{ borderColor: accent + "55", background: accent + "0d" }}>
          <div className="v13-kick" style={{ color: accent }}>JUST NOW</div>
          {d.map((e, i) => <p key={i} className="v13-did-l" style={{ color: e.k === "b" ? T.bad : e.k === "e" ? T.text : T.soft }}><Of e={e} />{e.txt}</p>)}
        </div>
      );
    };
    const bondWord = (b) => (b >= 80 ? "like family" : b >= 60 ? "close" : b >= 35 ? "friendly" : b >= 15 ? "knows you" : "barely knows you");
    const statShort = (k) => ((STAT_KEYS.find((x) => x[0] === k) || [k, k])[1]).slice(0, 3);

    const sugO = { exam: canExam && !pre && !taken.includes("exam") && chapter.kick !== "THE CHUNIN EXAMS" ? "Chunin Exams" : null, leader, pre, students: A("students") && !A("students").disabled ? (c.students ? 2 : 1) : 0, folk: folkAsks.length ? { id: folkAsks[0].id, n: firstName(folkAsks[0].name), t: folkText(c, folkAsks[0], folkReq(folkAsks[0]).n), d: folkText(c, folkAsks[0], folkReq(folkAsks[0]).d) } : null, job: deskJob(), level: c.rank >= 2 && !c.rogue ? fairJob(c) : null, home: V && V.name };
    const main = (
        <main className="v13-main">
          {["home", "explore", "character", "world"].includes(dest) && c.alive !== false && !bt && <TimeBar c={c} onPick={(k) => setModal("time:" + k)} onTrees={() => setModal("trees")} />}
          {/* ================= HOME ================= */}
          {dest === "home" && (
            <div className="v13-home sl-in">
              <section className="v13-hero" aria-label="Your shinobi">
                <div className="v13-hero-img">{c.rogue || c.missing ? <PlacePicture place="room" sky={homeSky(c)} /> : <TownPicture room built={{ ...builtOf(c), things: thingsIn(c) }} faces={c.village === "konoha" && !c.founded ? carvedOf(c) : undefined} />}</div>
                <div className="v13-hero-veil" /><Figure className="v13-hero-you" look={lookOfLife(c)} w={200} h={300} left />
                <div className="v13-hero-in">
                  <div className="v13-kick" style={{ color: "#f0c27a" }}>YEAR {c.year} AH {"·"} AGE {c.age} {"·"} {chap.n.toUpperCase()}</div>
                  <h1 className="v13-hero-name" style={{ color: HERO_TXT }}>{c.name}{c.epithet ? <span className="v13-hero-ep">{c.epithet}</span> : null}</h1>
                  <div className="v13-hero-sub" style={{ color: "#d9d4c4" }}>{rankShown(c)} {"·"} {placeName}{c.clan && c.clan !== "Civilian-born" ? " · " + c.clan : ""}</div>
                  <div className="v13-chips">
                    {chips.map(([t, col]) => <span key={t} className="v13-chip" style={{ color: THEME.light ? "#ece3cb" : col, borderColor: col + "88", background: "rgba(6,7,11,.55)" }}>{t}</span>)}
                  </div>
                </div>
              </section>

              <div className="v13-cols">
                <div className="v13-col">
                  {readyN > 0 && <button className="self-link" data-do="self" onClick={() => setModal("self")} style={{ border: "1px solid " + T.gold, background: T.gold + "1f", color: T.text }}><span><b>{(c.bt || {}).n === 1 ? "A breakthrough to spend" : ((c.bt || {}).n || 0) + " breakthroughs to spend"}</b><span style={{ color: T.soft }}>{readyN === 1 ? "One of your skills" : readyN + " of your skills"} cannot get better by training alone. A breakthrough raises the limit of one skill.</span></span><b style={{ color: T.gold }}>Choose</b></button>}
                  {rv && (
                    <section className="v13-review" style={{ ...glass(T.gold) }}>
                      <div className="flex items-start justify-between gap-2">
                        {kick("NEW IN " + rv.year + " AH", T.gold)}
                        <button onClick={() => setReview(null)} aria-label="Dismiss the year in review" style={{ color: T.dim, fontSize: 16, lineHeight: 1 }} className="px-1">{"×"}</button>
                      </div>
                      {!rv.items.length && !rv.world.length && !(rv.because || []).length && <p className="v13-p" style={{ color: T.soft }}>A quiet year. You are {rv.age}, and nothing big has happened to you.</p>}
                      {rv.items.map((x, i) => <p key={i} className="v13-rv" style={{ color: x.k === "b" ? T.bad : x.k === "e" ? T.text : T.soft, borderColor: x.k === "b" ? T.bad : x.k === "e" ? T.gold : T.line }}>{x.t}</p>)}
                      {(rv.because || []).length > 0 && (
                        <div className="v13-rv-because">
                          <div className="v13-kick" style={{ color: T.gold }}>CONSEQUENCES</div>
                          {rv.because.map((b) => (
                            <button key={b.id} onClick={() => openEvent(b.id)} className="v13-because" style={{ borderColor: T.gold + "55" }}>
                              <span className="v13-because-t" style={{ color: T.text }}>{b.t}</span>
                              <span className="v13-because-w" style={{ color: T.dim }}><b style={{ color: T.gold }}>{b.mine ? "Your doing" : relOf(c, b.who) ? "Your " + relOf(c, b.who) + "'s doing" : "Your family's doing"}</b> {"·"} {whyTxt(b.why)}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {rv.world.length > 0 && <div className="v13-rv-w" style={{ color: T.dim }}>In the world: {rv.world.join(" ")}</div>}
                      {rv.more > 0 && <button onClick={() => goDest("chronicle")} className="v13-link" style={{ color: accent }}>{rv.items.length ? "Everything else that happened" : "The small things that happened"} ({rv.more})</button>}
                    </section>
                  )}
                  {pend.length > 0 && <section className="v13-need-phone"><Sect t="NEEDS ATTENTION">{pend.slice(0, 2).map((a) => <button key={a.k} onClick={() => (a.go.on ? a.go.on() : a.go.place ? goDest("explore") : goTo(a.go))} className="v13-pend" style={{ borderColor: SC[a.sev] + "55", background: SC[a.sev] + "0f" }}><span className="v13-dot" style={{ background: SC[a.sev] }} /><span className="v13-pend-tx"><span style={{ color: T.text }}>{a.chip || cap(a.title.toLowerCase())}</span><span style={{ color: T.dim }}>{a.status}</span></span></button>)}</Sect></section>}
                  <section className="v13-chapter" style={{ ...glass(chapter.tone), border: "1px solid " + chapter.tone + "55" }}>
                    {kick("NEXT GOAL · " + chapter.kick, chapter.tone)}
                    <h2 className="v13-ch-t" style={{ color: T.text }}>{cap(chapter.title)}</h2>
                    {chapter.text ? <p className="v13-ch-p" style={{ color: T.soft }}>{chapter.text}</p> : null}
                    <div className="v13-ch-acts">
                      <Btn13 b={chapter.go} primary tone={chapter.tone} />
                      {(chapter.alt || []).map((b, i) => <Btn13 key={i} b={b} tone={chapter.tone} />)}
                    </div>
                  </section>
                  <Suggested game={game} skip={taken} o={sugO} />
                  <section className="v13-advance" style={{ ...glass(accent) }}>
                    <button onClick={(e) => { ripple(e); ageUp(); }} disabled={!!bt} className="v13-adv-big"
                      data-spent={c.actions < 1 ? 1 : 0} style={c.actions < 1 ? { background: "linear-gradient(140deg," + accent + " 0%," + skin.key2 + " 100%)", color: ON(), border: "1px solid " + accent, boxShadow: "0 10px 30px " + skin.glow } : { background: "transparent", color: T.text, border: "1px solid " + accent + "88" }}>
                      <span className="v13-adv-big-l">Advance to {AH(c.year + 1)}</span>
                      <span className="v13-adv-big-s">You will be {c.age + 1}{c.age < 4 ? "" : c.actions > 0 ? ". Actions left this year: " + c.actions : ". No actions left this year"}</span>
                    </button>
                    <div className="v13-notes" style={{ color: T.dim }}>When the year turns: {notes.join(", ")}.</div>
                  </section>
                </div>

                <aside className="v13-col v13-col-b v13-panel" style={{ ...glass() }}>
                  <Sect t="NEEDS ATTENTION" extra={situ.length > pend.length + (chapter.from && situ.some((a) => a.k === chapter.from) ? 1 : 0) ? <button onClick={() => setModal("board")} className="v13-link" style={{ color: accent }}>All {situ.length}</button> : null}>
                    {!pend.length && <p className="v13-p" style={{ color: T.dim }}>{situ.length ? "Nothing else needs you right now." : "Nothing needs you right now."}</p>}
                    {pend.map((a) => (
                      <button key={a.k} data-pend={a.k} onClick={() => (a.go.on ? a.go.on() : a.go.place ? goDest("explore") : goTo(a.go))} className="v13-pend" style={{ borderColor: SC[a.sev] + "55", background: SC[a.sev] + "0f" }}>
                        <span className="v13-dot" style={{ background: SC[a.sev] }} />
                        <span className="v13-pend-tx">
                          <span style={{ color: T.text }}>{a.chip || cap(a.title.toLowerCase())}</span>
                          <span style={{ color: T.dim }}>{a.status}</span>
                        </span>
                      </button>
                    ))}
                  </Sect>
                  {(bec.length > 0 || pendingEch > 0) && (
                    <Sect t="CONSEQUENCES" col={T.gold} extra={bec.length ? <button onClick={() => goDest("chronicle")} className="v13-link" style={{ color: accent }}>All of it</button> : null}>
                      {bec.slice(0, 3).map((b) => (
                        <button key={b.x.id} onClick={() => openEvent(b.x.id)} className="v13-because" style={{ borderColor: T.gold + "55" }}>
                          <span className="v13-because-t" style={{ color: T.text }}><span style={{ color: T.dim }}>{b.x.y} AH. </span>{shortTxt(b.x.txt, 150)}</span>
                          <span className="v13-because-w" style={{ color: T.dim }}><b style={{ color: T.gold }}>{whose(b)}</b> {"·"} {whyTxt(b.root.txt)}</span>
                        </button>
                      ))}
                      {stillComing && <p className="v13-p" style={{ color: T.dim, fontSize: 12.5 }}>{stillComing}</p>}
                    </Sect>
                  )}
                  <Sect t="RECENTLY" extra={<button onClick={() => goDest("chronicle")} className="v13-link" style={{ color: accent }}>Your story</button>}>
                    {!recentImp.length && <p className="v13-p" style={{ color: T.dim }}>Your story has not started yet.</p>}
                    {recentImp.map((e, i) => (
                      <p key={i} className="v13-recent" style={{ color: e.k === "b" ? T.bad : e.k === "e" ? T.text : T.soft, borderColor: e.k === "b" ? T.bad + "88" : e.k === "e" ? accent : T.line }}>
                        <span style={{ color: T.dim }}>Age {e.age}. </span><Of e={e} />{e.txt}
                      </p>
                    ))}
                  </Sect>
                  {c.news && c.news.length > 0 && (
                    <Sect t="THE TIMES" extra={<button onClick={() => setModal("news")} className="v13-link" style={{ color: accent }}>Read it</button>}>
                      {(() => { const yr = (n) => (typeof n.year === "number" ? n.year : (c.birthYear || c.year) + (n.age || 0)), ld = c.news.find((n) => n.big && c.year - yr(n) <= 1) || c.news[0]; /* an old headline says how old it is */ return <p className="v13-headline" style={{ color: T.text }}><span style={{ color: (CAT_COL[ld.cat] ? inkOf(CAT_COL[ld.cat]) : accent) }}>{ld.cat}{yr(ld) < c.year ? ", " + yr(ld) : ""} {"·"} </span>{ld.txt}</p>; })()}
                    </Sect>
                  )}
                </aside>
              </div>
            </div>
          )}

          {/* ================= EXPLORE ================= */}
          {dest === "explore" && !c.rogue && (
            <div className="sl-in">
              <section className="v13-banner">
                <div className="v13-banner-art">{!c.rogue ? <VillageArt vid={c.village} c={c} height="100%" /> : <EraArt era={c.era} height="100%" />}</div>
                <div className="v13-banner-veil" />
                <div className="v13-banner-in">
                  <div className="v13-kick" style={{ color: "#f0c27a" }}>EXPLORE</div>
                  <h1 className="v13-banner-t" style={{ color: HERO_TXT }}>{exploreTitle}</h1>
                  {exploreSub ? <div className="v13-hero-sub" style={{ color: "#d9d4c4" }}>{exploreSub}</div> : null}
                </div>
              </section>
              {(() => {
                /* the three that fit this year are open. Everything else is one line each, by what it is for, and opens where it stands */
                const lead = shown.slice(0, 3), rest = shown.slice(3); const GROUPS = [["In the village", ["academy", "school", "register", "streets", "market", "hospital", "tower", "court", "tribunal", "students", "anbu"]], ["Your clan", ["clan", "realm"]], ["Fighting", ["train", "desk", "border", "proving", "bounty", "summit", "hostile"]], ["Further away", ["beyond"]]];
                const card = (p) => {
                  const btns = (p.acts || []).filter(Boolean);
                  const can = !!(p.rows && p.openL);
                  const open = can && openPlace === p.k;
                  const rows = open ? p.rows().filter(Boolean) : [];
                  return (
                    <article key={p.k} className={"v13-place" + (open ? " is-open" : "")} style={{ ...glass(open ? accent : undefined) }} data-place={p.k}>
                      <div className="v13-place-h">
                        <span className="v13-door-ic" style={{ background: accent + "1f", borderColor: accent + "55" }}><Icon name={p.icon} size={16} color={accent} /></span>
                        <h3 className="v13-place-n" style={{ color: T.text }}>{p.n}</h3>
                        {open && <button onClick={() => setOpenPlace(null)} className="v13-link" style={{ color: T.dim, marginLeft: "auto" }} aria-label={"Close " + p.n}>Close</button>}
                      </div>
                      {p.d ? <p className="v13-place-d" style={{ color: T.soft }}>{p.d}</p> : null}
                      {open && <Did k={p.k} />}
                      {open && (
                        <div className="v13-irows">
                          {!rows.length && <p className="v13-p" style={{ color: T.dim }}>Nothing here for you this year.</p>}
                          {rows.map((r) => <IRow key={r.k} r={r} at={p.k} />)}
                        </div>
                      )}
                      <div className="v13-place-acts">
                        {can && !open && <Btn13 b={{ l: p.openL, on: () => { setOpenPlace(p.k); setInl(null); } }} primary />}
                        {btns.map((b, i) => <Btn13 key={i} b={b} primary={!can && i === 0} />)}
                      </div>
                    </article>
                  );
                };
                return <>
                  <h2 className="v13-grp" style={{ color: T.gold }}>This year</h2><div className="v13-places">{lead.map(card)}</div>
                  {GROUPS.map(([t, ks]) => { const l = rest.filter((p) => ks.includes(p.k)); return l.length ? <section key={t}><h2 className="v13-grp" style={{ color: T.soft }}>{t}</h2><div className="v13-lines">{l.map((p) => (seenPlace === p.k ? card(p) : <button key={p.k} data-place-line={p.k} className="v13-line" onClick={(e) => { ripple(e); setSeenPlace(p.k); setOpenPlace(null); }} style={{ background: T.panel, border: "1px solid " + T.line }}><Icon name={p.icon} size={17} color={accent} /><span><b style={{ color: T.text }}>{p.n}</b><i style={{ color: T.dim }}>{p.d}</i></span><Icon name="chev" size={14} color={T.dim} /></button>))}</div></section> : null; })}
                </>;
              })()}
              <p className="v13-foot" style={{ color: T.dim }}>Anything you cannot find here is under More, where you can search for it by name.</p>
            </div>
          )}

          {/* ================= THE ROAD (a missing-nin's Explore) ================= */}
          {dest === "explore" && c.rogue && (() => {
            const R = c.road || {};
            const HV = vName2(roadHome(c));
            const blocked = roadBlocked(c);
            const paths = roadPaths(c); const best = roadBest(c); const odds = pardonOdds(c);
            const closed = roadClosed(c);
            const leftE = c.v13m && c.v13m.leftRoot ? chronById(c, c.v13m.leftRoot) : null;
            const gone = leftE ? c.year - leftE.y : null;
            /* the poster grows with you: a scrawl, then a printed likeness, then the seal */
            const ptier = c.bingo === "S" || (c.infamy || 0) >= 70 ? 2 : c.bingo || (c.infamy || 0) >= 30 ? 1 : 0;
            const inf = c.infamy || 0;
            const notor = inf < 20 ? "Most people do not remember your face." : inf < 45 ? "There are pictures of you in a few towns near the border." : inf < 70 ? "Every border post has a description of you." : "People in several countries are afraid of you.";
            const status = (gone != null ? (gone <= 0 ? "Gone from " + HV + " since this year. " : "Gone from " + HV + " " + gone + " year" + (gone === 1 ? "" : "s") + ". ") : "") + notor;
            const heard = (c.news || []).find((n) => n.txt.includes(c.name));
            const tag = best.f >= 1 ? ["You can go home.", "Your village would take you back."] : best.f >= 0.34 ? ["You are on the way back.", "Go on with what you have begun."] : ["You cannot go home yet.", "The ways back are listed below."];
            const P_ = (k) => places.find((p) => p.k === k) || {};
            const no = c.actions < 1;
            const mark = (name) => <Face name={name} size={54} ring={accent} />;
            /* ---------- the places a missing-nin can still go, each with one true thing about it ---------- */
            const trainRows = P_("train").rows ? P_("train").rows() : [];
            const cards = [
              { k: "hideout", n: c.akatsuki ? "The Akatsuki Hideout" : "Your Hideout", art: "hideout", icon: "home",
                fact: c.akatsuki ? c.akatsuki.partner + " is waiting" : c.hit && !c.hit.done ? "Your target: " + c.hit.label : "Actions left this year: " + c.actions,
                rows: () => trainRows, note: "Train while you lie low.", acts: (P_("hideout").acts || []).filter(Boolean) },
              { k: "market", n: "The Black Market", art: "market", icon: "shop", fact: "Your purse: " + money(c.ryo),
                acts: (P_("market").acts || []).filter(Boolean), note: "Gear, pills, tutors and scrolls. Nobody asks who you are." },
              { k: "towns", n: "Border Towns", art: "border", icon: "bounty",
                fact: (c.bounties || []).length ? c.bounties.length + " bount" + (c.bounties.length === 1 ? "y" : "ies") + " posted in " + roadTown(c) : "Working out of " + roadTown(c),
                rows: P_("bounty").rows || null, note: "You work out of " + roadTown(c) + " now.", acts: [A("bounty") ? { l: "The whole board", on: A("bounty").onClick, dis: A("bounty").disabled } : null].filter(Boolean) },
              { k: "underworld", n: "The Underworld", art: "underworld", icon: "mission", fact: "Robberies, prisons and stolen secrets",
                rows: () => ["Low", "Mid", "High", "Extreme"].filter((k) => wantedFor(c, k)).map((k) => ({ k: "c" + k, l: RISK[k], s: CRIME_LINE[k], r: "Go", on: () => startCrime(k), dis: no, tone: ["High", "Extreme"].includes(k) ? T.blood : null })),
                note: "Nobody comes to help you if something goes wrong.", acts: [{ l: "Everything on offer", on: () => setModal("mission"), dis: no }] },
              { k: "village", n: "Old Village (Night)", art: "village", icon: "people",
                fact: ((n) => (!c.folk ? "You know nobody there" : !n ? "Nobody there asks about you" : n === 1 ? "One person there still asks about you" : n + " people there still ask about you"))(c.folk ? c.folk.list.filter((f) => f.alive !== false && f.bond >= 35).length : 0),
                rows: P_("streets").rows || null, note: "You can only visit " + HV + " at night, and only for a short time.", acts: [{ l: "Go after dark", on: () => folkUi("open") }] },
              { k: "clan", n: A("myclan") && c.clan !== "Civilian-born" ? "The " + c.clan : "Land of Your Own", art: "land", icon: "clans", fact: c.clanWar ? "At war with the " + c.clanWar.foe : c.house && Object.keys(c.house.hurt || {}).length ? "Part of it is still a ruin" : c.house ? "You have a house of your own" : "You do not own any land yet", note: "You can buy land and build on it, also as a missing-nin.",
                acts: [{ l: c.house && bornClan(c) ? "The compound" : "Go there", on: () => setModal(c.house && bornClan(c) ? "compound" : "myclan") }, { l: "Clan Relations", on: () => setModal("realm") }] },
              A("summitraid") ? { k: "summit", n: "The Kage Summit", art: "border", icon: "war", fact: A("summitraid").sub, acts: [actOf("summitraid", "Attack the summit")] } : null,
              closed.length ? { k: "closed", n: closed[closed.length - 1].replace(/^the /, "The "), art: "closed", icon: "rule", fact: "People there have recognized you, and you cannot go back.", locked: true } : null,
            ].filter(Boolean);
            const open = cards.find((x) => x.k === openPlace && !x.locked);
            const openRows = open && open.rows ? open.rows().filter(Boolean) : [];
            /* ---------- the people who still think about you ---------- */
            const team = (c.team || []).filter((t) => t.alive);
            const tRel = team.length ? Math.round(team.reduce((a, t) => a + (t.rel || 0), 0) / team.length) : 0;
            const ap = c.folk && c.folk.list.find((f) => f.role === "apprentice" && f.alive !== false);
            const famWho = c.spouse ? { n: c.spouse.name, rel: c.gender === "f" ? "husband" : "wife", g: c.gender === "f" ? "m" : "f" }
              : c.parents && c.parents.m && c.parents.m.alive ? { n: c.parents.m.name, rel: "mother", g: "f" }
              : c.parents && c.parents.f && c.parents.f.alive ? { n: c.parents.f.name, rel: "father", g: "m" }
              : c.sibling && c.sibling.alive ? { n: c.sibling.name, rel: "sibling", g: c.sibling.gender } : null;
            const fam = R.fam != null ? R.fam : 55;
            const street = c.folk ? c.folk.list.filter((f) => f.alive !== false && f.role !== "apprentice") : [];
            const sBond = street.length ? Math.round(street.reduce((a, f) => a + f.bond, 0) / street.length) : 0;
            const sent = (who) => (R.word || {})[who] === c.year;
            const left = [
              team.length ? { k: "squad", t: "Your squad", who: team.map((t) => firstName(t.name)).join(" and "), name: team[0].name,
                line: tRel >= 60 ? "They do not know where you are, and would take you back." : tRel >= 35 ? "They do not talk about you, but they have not forgotten you." : "They are angry with you, because you left them.",
                act: { l: sent("squad") ? "Word sent this year" : "Send word", on: () => roadDo("word", "squad"), dis: sent("squad") } } : null,
              c.sensei && c.sensei.alive ? { k: "sensei", t: "Your sensei", who: c.sensei.name, name: c.sensei.name,
                line: c.sensei.rel >= 60 ? "Disappointed that you left, but still proud of you." : c.sensei.rel >= 35 ? "Disappointed that you left, and not sure what to think of you." : "Your sensei does not defend you in front of the council anymore.",
                act: { l: sent("sensei") ? "Seen this year" : "Visit (" + roadSeenWord(c) + ")", on: () => roadDo("sensei"), dis: sent("sensei") || no } } : null,
              famWho ? { k: "family", t: "Your family", who: "Your " + famWho.rel + ", " + famWho.n, name: famWho.n,
                line: fam >= 60 ? "They hope that you will come back, and still talk about you." : fam >= 35 ? "They miss you, but they do not talk about it." : "They do not expect you to come back anymore.",
                act: { l: sent("family") ? "Word sent this year" : "Send word", on: () => roadDo("word", "family"), dis: sent("family") } } : null,
              ap ? { k: "apprentice", t: "Your apprentice", who: ap.name, name: ap.name,
                line: ap.bond >= 50 ? "They ask about you every week. “When are they coming back?”" : ap.bond >= 25 ? "They have a new teacher now, but still use what you have taught them." : "They do not talk about you anymore.",
                act: { l: sent("apprentice") ? "Word sent this year" : "Send word", on: () => roadDo("word", "apprentice"), dis: sent("apprentice") } } : null,
              street.length ? { k: "street", t: "Your street", who: street.length + " people in " + HV, name: street[0].name,
                line: sBond >= 40 ? "They still like you, and tell stories about you." : "People tell different stories about you. Some say that you were wronged, and others that you are a criminal.",
                act: { l: "See them after dark", on: () => { setOpenPlace("village"); setInl(null); try { const el = document.querySelector('.rd-card[data-place="village"]'); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { /* only a convenience */ } } } } : null,
            ].filter(Boolean);
            const rest = roadRest(c), part = Math.max(25000, Math.round(roadOwed(c) / 5 / 1000) * 1000), chunk = Math.max(0, Math.min(c.ryo, rest, rest - part < 5000 ? rest : part)), pays = chunk > 0 && chunk >= Math.min(1000, rest);
            const pathUi = {
              pardon: { val: (R.favors || 0) + " / " + ROAD_FAVORS + " favors", sub: "You help " + HV + " in secret, once a year. It does not always work.", b: { l: R.favorYear === c.year ? "Done this year" : "Help them in secret", on: () => roadDo("favor"), dis: no || !ROAD_ACTS.favor.can(c) } },
              debt: { val: money(Math.min(R.paid || 0, roadOwed(c))) + " / " + money(roadOwed(c)), sub: "What you pay to " + HV + " is taken off your bounty. Only new crimes raise it again.", b: { l: pays ? "Pay " + money(chunk) : "Nothing to pay with", on: () => roadDo("pay", chunk), dis: !pays || !ROAD_ACTS.pay.can(c) } },
              cause: { val: R.cause ? R.cause + " / " + ROAD_CAUSE + " battles" : "Not started", sub: roadHomeAtWar(c) ? HV + " is at war. You can fight for them, although nobody has asked you to." : "Possible if " + HV + " goes to war.", b: { l: R.causeYear === c.year ? "Fought this year" : "Fight for them", on: () => roadDo("cause"), dis: no || !ROAD_ACTS.cause.can(c) } },
            };
            return (
              <div className="sl-in rd">
                {/* ---------- the poster, and what is said about you ---------- */}
                <div className="rd-head">
                  <section className={"rd-poster rd-t" + ptier} aria-label="Your wanted poster">
                    <div className="rd-pic">
                      {ptier >= 1 ? <div className="rd-photo"><Figure look={lookOfLife(c)} w={126} h={118} crop="bust" label={"The likeness of " + c.name} /></div> : <div className="rd-likeness rd-nolike">NO LIKENESS<br />ON FILE</div>}
                    </div>
                    <div className="rd-ptx">
                      <div className="rd-wanted">WANTED</div>
                      <div className="rd-pname">{c.name}{c.epithet ? <span className="rd-pep"> {c.epithet}</span> : null}</div>
                      <div className="rd-prank">Missing-nin {"·"} {c.bingo ? "Rank " + c.bingo : "Unranked"}</div>
                      <div className="rd-pbounty">{c.bounty ? <>Bounty <b>{money(c.bounty)}</b></> : "No bounty on you yet"}</div>
                      <p className="rd-pline">{status}</p>
                      {ptier >= 1 && <p className="rd-pline rd-desc">{describe(lookOfLife(c))}</p>}
                    </div>
                    {ptier >= 2 && <div className="rd-seal" aria-hidden="true">追放</div>}
                    <div className="rd-band" aria-hidden="true"><Headband size={54} slashed /></div>
                  </section>
                  <aside className="rd-side">
                    <p className="rd-tag" style={{ color: T.soft }}>{tag[0]}<br /><span style={{ color: accent }}>{tag[1]}</span></p>
                    {heard && (
                      <div className="rd-heard" style={{ borderColor: T.line }}>
                        {kick("LAST HEARD · " + heard.year + " AH", T.dim)}
                        <p style={{ color: T.soft }}>{shortTxt(heard.txt, 150)}</p>
                      </div>
                    )}
                  </aside>
                </div>

                <div className="rd-bill"><Bill c={c} /></div>
                {/* ---------- the road ---------- */}
                <Sect t="THE ROAD" col={accent} extra={<span className="rd-sub" style={{ color: T.dim }}>Places where you can still go.</span>}>
                  <div className="rd-cards">
                    {cards.map((x) => {
                      const on = open && open.k === x.k;
                      return (
                        <button key={x.k} data-place={x.k} className={"rd-card" + (on ? " is-on" : "") + (x.locked ? " is-locked" : "")} disabled={!!x.locked}
                          onClick={() => { if (!x.locked) { setOpenPlace(on ? null : x.k); setInl(null); } }} aria-expanded={x.locked ? undefined : !!on}
                          style={{ borderColor: on ? accent : x.locked ? T.line : "rgba(255,255,255,.09)", boxShadow: on ? "0 0 0 1px " + accent + ", 0 10px 26px " + accent + "33" : "none" }}>
                          <span className="rd-art" style={x.art ? undefined : { background: "linear-gradient(140deg," + T.panel2 + "," + accent + "33)" }}>{x.art && <PlacePicture place={x.art} />}</span>
                          <span className="rd-card-b">
                            <span className="rd-card-n" style={{ color: x.locked ? T.dim : T.text }}><Icon name={x.icon} size={14} color={x.locked ? T.dim : accent} />{x.n}</span>
                            <span className="rd-card-f" style={{ color: x.locked ? T.blood : T.soft }}>{x.locked ? "Closed · " : ""}{x.fact}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {open && (
                    <section className="rd-panel" style={{ ...glass(accent), border: "1px solid " + accent + "55" }} data-panel={open.k}>
                      <div className="rd-panel-h">
                        <h3 style={{ color: T.text }}>{open.n}</h3>
                        <span style={{ color: T.dim }}>{open.note}</span>
                        <button onClick={() => setOpenPlace(null)} className="v13-link" style={{ color: T.dim, marginLeft: "auto" }} aria-label={"Close " + open.n}>Close</button>
                      </div>
                      <Did k={open.k} />
                      {openRows.length > 0 && <div className="v13-irows">{openRows.map((r) => <IRow key={r.k} r={r} at={open.k} />)}</div>}
                      {(open.acts || []).length > 0 && <div className="v13-place-acts">{open.acts.filter(Boolean).map((b, i) => <Btn13 key={i} b={b} primary={!openRows.length && i === 0} />)}</div>}
                    </section>
                  )}
                </Sect>

                {/* ---------- what you left behind ---------- */}
                {left.length > 0 && (
                  <Sect t="FORMER VILLAGE" col={T.soft} extra={<button onClick={() => setModal("people")} className="v13-link" style={{ color: accent }}>Everyone</button>}>
                    <Did k="left" />
                    <div className="rd-people">
                      {left.map((p) => (
                        <article key={p.k} className="rd-person" style={{ ...glass() }} data-who={p.k}>
                          <div className="rd-person-top">
                            {mark(p.name)}
                            <div className="rd-person-tx">
                              <div className="rd-person-t" style={{ color: T.text }}>{p.t}</div>
                              <div className="rd-person-w" style={{ color: T.dim }}>{p.who}</div>
                              <p className="rd-person-l" style={{ color: T.soft }}>{p.line}</p>
                            </div>
                          </div>
                          <button onClick={(e) => { if (!p.act.dis) { ripple(e); setInl({ k: "left", n: log.length }); p.act.on(); } }} disabled={!!p.act.dis} className="rd-person-a"
                            style={{ color: p.act.dis ? T.dim : accent, borderColor: T.line }}>{p.act.l}</button>
                        </article>
                      ))}
                    </div>
                  </Sect>
                )}

                {/* ---------- the way back ---------- */}
                <section className="rd-way" style={{ ...glass(T.gold), border: "1px solid " + T.gold + "44" }} aria-label="The way back">
                  <div className="rd-way-l">
                    {kick("RETURN HOME", T.gold)}
                    <h2 style={{ color: T.text }}>You are not at home anymore.</h2>
                    <p style={{ color: T.soft }}>{blocked || "There are three ways, and " + HV + " takes you back as soon as you have finished one of them."}</p>
                  </div>
                  <div className="rd-paths">
                    {paths.map((p) => {
                      const u = pathUi[p.k];
                      return (
                        <div key={p.k} className="rd-path" data-path={p.k} style={{ borderColor: p.f >= 1 ? T.gold : T.line }}>
                          <div className="rd-path-n" style={{ color: T.text }}>{p.n}</div>
                          <div className="rd-path-v" style={{ color: p.f >= 1 ? T.gold : T.soft }}>{u.val}</div>
                          <div className="rd-bar"><span style={{ width: Math.round(p.f * 100) + "%", background: "linear-gradient(90deg," + T.gold + "aa," + T.gold + ")" }} /></div>
                          <div className="rd-path-s" style={{ color: T.dim }}>{u.sub}</div>
                          {!blocked && p.f < 1 && <button onClick={(e) => { if (!u.b.dis) { ripple(e); setInl({ k: "way", n: log.length }); u.b.on(); } }} disabled={!!u.b.dis} className="rd-path-b" style={{ color: u.b.dis ? T.dim : T.gold, borderColor: u.b.dis ? T.line : T.gold + "77" }}>{u.b.l}</button>}
                        </div>
                      );
                    })}
                  </div>
                  <div className="rd-return" style={{ borderColor: best.f >= 1 && !blocked ? T.gold : T.line }}>
                    {blocked ? <p style={{ color: T.soft }}>{blocked}</p> : (
                      <>
                        <p style={{ color: T.text }}>{best.f >= 1 ? "They are ready to take you back." : best.f > 0 ? "You are furthest with " + best.what + ": " + Math.round(best.f * 100) + "%." : "You have not begun with any of them yet."}</p>
                        <p style={{ color: T.dim }}>{best.f >= 1 ? "Send word and walk in through the front gate." : "You can send somebody to ask earlier. " + pardonWord(odds) + " It becomes likelier with less infamy, and with every step on one of the three ways."}</p>
                        <Btn13 b={{ l: best.f >= 1 ? "Go home to " + HV : "Send an envoy home", on: () => seekPardon(), dis: no }} primary={best.f >= 1} tone={T.gold} />
                      </>
                    )}
                  </div>
                  <Did k="way" />
                </section>
              </div>
            );
          })()}

          {/* ================= CHARACTER ================= */}
          {dest === "character" && <CharacterPage game={game} placeName={placeName} />}

          {/* ================= WORLD ================= */}
          {dest === "world" && (
            <div className="sl-in">
              <section className="v13-card v13-world-h" style={{ ...glass(accent) }}>
                {kick("THE WORLD · " + c.year + " AH" + (ws.age ? " · " + ws.age.toUpperCase() : ""))}
                <h1 className="v13-ch-t" style={{ color: T.text }}>{ws.tags.slice(0, 3).map((t) => cap(t.toLowerCase())).join(" · ")}</h1>
                <p className="v13-p" style={{ color: T.soft }}>{eraOf(c).n}. {eraSays(c)}</p>
              </section>
              {c.war && (
                <Sect t="YOUR WAR" col={T.blood}>
                  <Door13 n={c.war.name} d={(liveFoes(c.war).length > 1 ? liveFoes(c.war).length + " fronts · " : "") + "against " + (foeSummary(c.war, 2) || c.war.enemyName) + " · momentum " + c.war.momentum + "%."} on={() => (warLead || c.rank < 2 ? openWarRoom() : setModal("war"))} tone={T.blood} icon="war" />
                </Sect>
              )}
              <Sect t="CURRENT EVENTS">
                <Door13 n="The Shinobi Times" d={c.news.length ? c.news[0].txt : "Nothing has been printed yet."} on={() => setModal("news")} icon="times" badge={c.news.length || null} />
                <Door13 n="Ongoing Matters" d={situ.length ? "Wars, feuds, cases and crises that are not over yet." : "Nothing is going on right now."} on={() => setModal("board")} icon="live" badge={situ.length || null} />
                <Door13 n="The World Map" d="Villages, wars, refugees and wanted people on one map." on={() => setModal("map")} icon="globe" />
              </Sect>
              <Sect t="POLITICS AND SOCIETY">
                <Door13 n="Politics" d="Who leads each village, what it wants, and which villages are angry." on={() => hubOpen("politics")} icon="rule" />
                <Door13 n="Society" d="What the villages believe, who has influence there, and where people are unhappy." on={() => hubOpen("society")} icon="clans" />
                <Door13 n="Life in the Villages" d="What each village cares about, how children grow up there, what people wear and eat, and its festival." on={() => setModal("culture")} icon="people" />
                <Door13 n="What the Villages Have Learned" d="What each village has found out about medicine, sealing, weapons and five other subjects. Your village can work on the next question." on={() => setModal("discover")} icon="people" />
                <Door13 n="Lands and Organizations" d="Every country with its people and prices, and every group with its members and goals." on={() => { setLandsTab("lands"); setModal("lands"); }} icon="path" />
                <Door13 n="The World Today" d="Disasters, refugees and crises of this year." on={() => hubOpen("world")} icon="globe" />
              </Sect>
              <Sect t={c.rogue || c.akatsuki ? "THE HUNTED AND THE HUNTERS" : "WHO IS STRONG"}>
                <Door13 n="The Bingo Book" d="Everybody who is wanted, and what is known about them." on={() => setModal("bingo")} icon="bingo" tone={T.blood} dis={c.rank < 2 && !c.rogue ? "You can read it as soon as you are a Genin." : null} />
                <Door13 n="The Village Roll" d="The shinobi of your village, with their rank and strength." on={() => setModal("villageroll")} icon="path" />
                {c.akatsuki && <Door13 n={"The Ring " + c.akatsuki.ring} d={"Your place in the Akatsuki, and your partner " + c.akatsuki.partner + "."} on={() => setModal("akatsuki")} icon="bingo" tone={T.blood} />}
                {c.beast && <Door13 n="The Tailed Beasts" d="Who carries which beast, and which of them are free." on={() => hubOpen("power")} icon="powers" tone={T.epic} />}
              </Sect>
              {justice && (
                <Sect t="JUSTICE" col={IRON}>
                  <Door13 n="The Law" d={(c.iron && c.iron.seated ? "Your court at Tetsu" : "The court at Tetsu") + ", the prison" + (A("bench") ? ", the rules and the Tribunal of your village." : " and the rules.")} on={() => hubOpen("law")} icon="rule" tone={IRON} badge={c.iron && c.iron.seated ? (c.iron.docket || []).filter((x) => !x.done).length || null : null} />
                </Sect>
              )}
            </div>
          )}

          {/* ================= CHRONICLE ================= */}
          {dest === "chronicle" && (
            <div className="sl-in v13-cols">
              <div className="v13-col">
                <Sect t="YOUR STORY SO FAR" extra={<button onClick={() => setModal("history")} className="v13-link" style={{ color: accent }}>Personal History</button>}>
                  <div className="v13-feed sl-scroll" style={{ ...glass(skin.key) }}>
                    <div style={{ position: "absolute", left: 15, top: 12, bottom: 12, width: 1, background: "linear-gradient(180deg,transparent," + T.line + " 12%," + T.line + " 88%,transparent)" }} />
                    <div style={{ position: "relative" }}>{recent.length ? feed(recent) : <p className="v13-p" style={{ color: T.dim }}>Nothing has happened yet.</p>}</div>
                  </div>
                </Sect>
                {(() => {
                  const g = {};
                  becauseOf(c, 0).forEach((b) => { (g[b.root.id] = g[b.root.id] || { b, list: [] }).list.push(b.x); });
                  const motion = Object.values(g).sort((a, b2) => b2.b.root.y - a.b.root.y || b2.b.root.id - a.b.root.id).slice(0, 6);
                  return (
                    <Sect t="CONSEQUENCES" col={T.gold}>
                      {!motion.length && <p className="v13-p" style={{ color: T.dim }}>Nothing that you have done has led to something bigger yet.</p>}
                      {motion.map(({ b, list }) => (
                        <div key={b.root.id} className="v13-motion" style={{ ...glass(T.gold) }}>
                          <button onClick={() => openEvent(b.root.id)} className="v13-motion-root" style={{ color: T.text }}>
                            <span className="v13-kick" style={{ color: T.gold }}>{b.root.y} AH {"·"} {whose(b).toUpperCase()}</span>
                            {b.root.txt}
                          </button>
                          {list.slice().reverse().slice(0, 3).map((x) => (
                            <button key={x.id} onClick={() => openEvent(x.id)} className="v13-motion-x" style={{ color: T.soft, borderColor: T.gold + "66" }}><span style={{ color: T.dim }}>{x.y} AH. </span>{x.txt}</button>
                          ))}
                          {list.length > 3 && <div style={{ color: T.dim, fontSize: 12, paddingLeft: 12 }}>and {list.length - 3} more</div>}
                        </div>
                      ))}
                      {stillComing && <p className="v13-p" style={{ color: T.dim, fontSize: 12.5 }}>{stillComing}</p>}
                    </Sect>
                  );
                })()}
              </div>
              <aside className="v13-col v13-col-b v13-panel" style={{ ...glass() }}>
                <Sect t="HISTORY">
                  <Door13 n="The Shinobi Chronicle" d={(c.chron || []).length + " entries, sorted by year, war, village, person and clan."} on={() => { setChronTab("chron"); setModal("chronicle"); }} icon="records" tone={T.gold} />
                  <Door13 n="World Timeline" d={saveStory(c).title + "."} on={() => setModal("story")} icon="scroll" />
                  <Door13 n="Lineage" d="Your family across the generations." on={() => { setChronTab("line"); setModal("chronicle"); }} icon="people" />
                  <Door13 n="Histories" d="The ages, the wars, the villages and the clans." on={() => setModal("histories")} icon="records" />
                  <Door13 n="Kage Lines" d="Every Kage of every village." on={() => setModal("records")} icon="rule" />
                  <Door13 n="Rumors and Cases" d={openCases ? openCases + " open case" + (openCases === 1 ? "" : "s") + "." : "What people say, and what you know."} on={() => hubOpen("records")} icon="bingo" badge={openCases || null} />
                  <Door13 n="Old Newspapers" d={c.news.length + (c.news.length === 1 ? " article." : " articles.")} on={() => setModal("news")} icon="times" />
                  <Door13 n={"What changed in " + CHANGELOG[0].v} d={CHANGELOG[0].n + "."} on={() => setModal("changelog")} icon="scroll" />
                </Sect>
              </aside>
            </div>
          )}
        </main>
    );
    if (game.next) return <NextLife game={game} main={main} d={{ stage, chap, chapter, situ, pend, rv, notes, recentImp, shown, town, placeName, exploreTitle, exploreSub, taken, sugO, goDest, openEvent, SC, bec, whose, whyTxt, stillComing, ws, says: eraSays(c), warLead, justice, openCases, hubOpen, did, setInl, Of, readyN, leader, pre }} />;

    return (
      <div className="v13" style={{ position: "relative", zIndex: 1, "--v13-base": THEME.light ? "rgba(236,229,210,.86)" : "rgba(7,9,13,.78)" }}>
        {/* ---------- the top bar: who, when, where to go ---------- */}
        <header className="v13-top" style={{ background: THEME.light ? "linear-gradient(180deg," + T.ink + "f2," + T.panel + "e6)" : "linear-gradient(180deg, rgba(10,12,17,.95), rgba(7,8,12,.86))", borderBottom: "1px solid " + (THEME.light ? T.line : "rgba(255,255,255,.07)") }}>
          <div className="v13-top-in">
            <div onClick={() => { if (!ownerTap() && dest !== "home") goDest("home"); }} style={{ cursor: "pointer", position: "relative", flexShrink: 0 }} aria-label="Headband">
              <Headband size={34} slashed={c.rogue} />
            </div>
            <div className="v13-id">
              <div className="v13-id-n" style={{ color: T.text }}>{c.name}</div>
              <div className="v13-id-s" style={{ color: T.dim }}><span style={{ color: accent }}>{rankShown(c)}</span> {"·"} {placeName}</div>
            </div>
            <nav className="v13-tabs" aria-label="Destinations">
              {destsOf(c).map(([k, n, ic]) => (
                <button key={k} data-dest={k} onClick={() => goDest(k)} aria-label={n} aria-current={dest === k ? "page" : undefined} className={"v13-tab" + (dest === k ? " is-on" : "")}
                  style={{ color: dest === k ? T.text : T.dim, borderColor: dest === k ? accent : "transparent" }}>
                  <Icon name={ic} size={15} color={dest === k ? accent : T.dim} /><span>{n}</span>
                </button>
              ))}
            </nav>
            <div className="v13-when" style={{ color: T.text }}><b>{c.year}</b><span style={{ color: accent }}>AH {"·"} {c.age}</span></div>
            <button onClick={(e) => { ripple(e); ageUp(); }} disabled={!!bt} className="v13-adv" data-hint={"Advance to " + AH(c.year + 1) + (c.actions > 0 ? "|You still have " + c.actions + (c.actions === 1 ? " action" : " actions") + " this year. What you have not used is gone when the year turns." : "|You have used all of this year.")}
              style={{ background: c.actions > 0 ? "rgba(255,255,255,.04)" : "linear-gradient(140deg," + accent + "," + accent + "cc)", color: c.actions > 0 ? T.text : ON(), border: "1px solid " + (c.actions > 0 ? T.line : accent), boxShadow: c.actions > 0 ? "none" : "0 0 18px " + accent + "55" }}>
              <Icon name="age" size={14} color={c.actions > 0 ? accent : ON()} />
              <span className="v13-adv-l">Advance year</span>
              {c.actions > 0 ? <span className="v13-adv-n" style={{ background: accent, color: ON() }}>{c.actions} left</span> : null}
            </button>
            <button onClick={() => setModal("more")} aria-label="More" className="v13-more" style={{ color: T.soft, border: "1px solid " + T.line }}>
              <Icon name="menu" size={17} color={T.soft} /><span className="v13-more-l">More</span>
            </button>
            {owner && <button onClick={() => setModal("owner")} aria-label="Owner panel" className="v13-more" style={{ color: T.epic, border: "1px solid " + T.epic + "88" }}>{"◆"}</button>}
          </div>
        </header>

        {main}

        {/* ---------- phones: the five destinations within thumb reach ---------- */}
        <nav className="v13-bottom" aria-label="Destinations" style={{ background: THEME.light ? T.ink + "f2" : "rgba(7,8,12,.94)", borderTop: "1px solid " + (THEME.light ? T.line : "rgba(255,255,255,.08)") }}>
          {destsOf(c).map(([k, n, ic]) => (
            <button key={k} data-dest={k} onClick={() => goDest(k)} aria-label={n} aria-current={dest === k ? "page" : undefined} className={"v13-bt" + (dest === k ? " is-on" : "")} style={{ color: dest === k ? accent : T.dim }}>
              <Icon name={ic} size={19} color={dest === k ? accent : T.dim} /><span>{n}</span>
            </button>
          ))}
        </nav>
      </div>
    );
  })());
}
