/* actions/people */
import { evening } from "../systems/evenings.js";
import { lift, studentAge } from "../core/grown.js";
import { line } from "../systems/lines.js";
import { cannotTeach, teachKid, upOf } from "../systems/raising.js";
import { automatic, first, lesson, setKit, toggle, usualKit } from "../systems/party.js";
import { INFLUENCE, influence, makePair, willing, wrong } from "../systems/cell.js";
import { hasTime } from "../core/time.js";
import { kidTime } from "../systems/childhood.js";
import { ageWord, gradAge } from "../systems/gradlaw.js";
import { settle } from "../systems/matches.js";
import { childOf, teachable } from "../systems/nature.js";
import { clanAt, like, mineOf } from "../clans/realm.js";
import { clanRelOf, setClanRel } from "../world/chronicle.js";
import { homeAct, kidBlock, kidMend, spouseSetup } from "../systems/family.js";
import { MOVES } from "../data/jutsu.js";
import { NAMED_ID_BY_NAME, TT, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { joinList } from "../war/greatwars.js";
import { vName2 } from "../world/incidents.js";
import { liveClans } from "../world/village.js";
import { P, STAT_KEYS, cl, familyName, givenName, learn, pick, power, randName, roll, rr, takenGiven } from "../core/helpers.js";
import { fameTier, folkVillageName } from "../life/folk.js";
import { grade } from "../core/grades.js";
import { loadOf } from "../combat/loadout.js";
import { withSquad } from "../systems/practice.js";
import { show } from "../systems/shown.js";
import { lucky, unlucky } from "../core/luck.js";
import { WHO } from "../data/who.js";
import { likeness, settleGenes } from "../core/kin.js";

/* the squad that can really turn out: alive, on their feet, and not posted somewhere else */
export const fitMates = (c) => (c.team || []).filter((t) => t.alive !== false && !t.dead && willing(c, t).k !== "no");
/* why the others cannot: one short line for the button */
export const whyNot = (c) => (c.team || []).filter((t) => t.alive !== false && !t.dead).map((t) => t.name.split(" ")[0] + ": " + willing(c, t).why.toLowerCase()).join(". ") + ".";
/* a cell of your own, and what you do with them */
export function studentAct(game, kind) {
  const { studentAct, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c, "people");
    if (kind === "take") {
      if (c.students) return;
      const n = rr(3, 3);
      /* every name you wrote down proctoring or teaching is a child you
         asked for by name, so the cell you are handed is not a random three */
      const picked = Math.min(n, c.scouted || 0);
      c.students = Array.from({ length: n }).map((_, i) => ({ name: freshName(c, null), alive: true, age: 12, pw: rr(12, 20) + (i < picked ? rr(3, 6) : 0) }));
      if (picked) c.scouted = 0;
      c.studentSquad = "Team " + c.name.split(" ")[0];
      P(L, "The Academy has given you three of theirs. " + joinList(c.students.map((x) => x.name)) + ". They are " + ageWord(gradAge(c)) + " and they think they are ready." + (picked ? " " + picked + " of them you asked for by name." : ""), "e");
      newsItem(c, c.name + " has been given a genin cell: " + joinList(c.students.map((x) => x.name)) + ".", "THE VILLAGES");
      return;
    }
    if (!c.students) return;
    const live = c.students.filter((x) => x.alive);
    if (!live.length) { P(L, "There is nobody left to teach.", "b"); return; }
    if (kind === "drill") {
      { const n = (c.yr = c.yr || {}).drilled || 0; c.yr.drilled = n + 1; live.forEach((st) => { lift(st, Math.max(1, Math.round((rr(3, 7) + Math.round(c.stats.int / 30)) * [1, 0.4, 0.15][Math.min(2, n)])), studentAge(c, st), { by: power(c) }); }); }
      c.stats.int = cl(c.stats.int + 1);
      P(L, "A year of drills and formations. " + joinList(live.map((x) => x.name)) + (live.length === 1 ? " is" : " are") + " sharper for it.", "g");
    } else if (kind === "field") {
      const odds = cl(46 + c.stats.int * 0.3 + live.reduce((a2, b2) => a2 + b2.pw, 0) / live.length * 0.4, 12, 94);
      if (roll(odds)) {
        live.forEach((st) => { lift(st, rr(6, 12), studentAge(c, st), { by: power(c) }); });
        c.ryo += rr(30000, 90000); c.standing = cl(c.standing + 3);
        P(L, "You took " + joinList(live.map((x) => x.name)) + " out on a real job and brought " + (live.length === 1 ? "them back unhurt." : live.length === 2 ? "both of them back unhurt." : "all of them back unhurt."), "e");
      } else {
        const hurt = pick(live);
        /* a tracked historical figure does not get to die on a made-up C-rank —
           their real death year, if they have one, is handled elsewhere */
        if (live.length > 1 && unlucky(c, 28) && !NAMED_ID_BY_NAME[hurt.name]) {
          hurt.alive = false; c.standing = cl(c.standing - 8);
          P(L, hurt.name + " was killed on a mission you chose for them.", "b");
          newsItem(c, hurt.name + " of " + (c.founded ? c.founded.name : vName2(c.village)) + " has been killed on a C-rank that turned. They were " + c.name + "'s student.", "OBITUARIES", true);
        } else {
          c.health = cl(c.health - rr(4, 10));
          P(L, "It went wrong and you got them out yourself. " + hurt.name + " will not talk about it.", "b");
        }
      }
    } else if (kind === "pass") {
      const best = live.sort((a2, b2) => b2.pw - a2.pw)[0];
      lift(best, rr(10, 18), studentAge(c, best), { by: power(c) });
      /* you cannot hand somebody a technique that runs on what is sealed inside you,
         or on eyes they were not born with, or on blood that is not theirs */
      const teachable = c.jutsu.filter((j2) => {
        const m = MOVES[j2];
        if (!m) return false;
        const n2 = j2.toLowerCase();
        if (/tailed beast|bijuu|cloak|version one|version two|baryon|kurama|chakra mode|rasenshuriken/.test(n2)) return false;
        if (c.beast && (m.nature === "Beast" || /beast/.test(n2))) return false;
        if (c.kg && m.nature === c.kg) return false;
        if (c.myClan && c.myClan.kg && m.nature === c.myClan.kg.name) return false;
        if (c.eye && /susanoo|amaterasu|tsukuyomi|kamui|kotoamatsukami|sharingan|rinnegan|byakugan/.test(n2)) return false;
        if ((m.tier || 2) >= 5 || (WHO[j2] && WHO[j2].only)) return false;
        return true;
      });
      const j = teachable.length ? pick(teachable) : null;
      if (!j) { P(L, "You went to teach " + best.name + " something of yours and worked out halfway through that none of it is teachable. It runs on your blood, or your eyes, or the thing sealed in your stomach.", "n"); return; }
      if (!best.jutsu) best.jutsu = [];
      best.jutsu.push(j);
      P(L, "You taught " + best.name + " " + j + " yourself.", "e");
    }
  });
  setModal(null);
}

/* everything you can do about one teammate: systems/cell.js says what it does */
export function squadDo(game, kind, name, arg) {
  const { commit, spend } = game;
  commit((c, L) => {
    if (kind === "made") { const p = (c.team || []).find((x) => x.name === name); if (!p || p.madeY === c.year) return; p.madeY = c.year; wrong(c, p, "made"); P(L, p.name.split(" ")[0] + " will be there on Thursday. Nobody said that it would be pleasant.", "n"); return; }
    if (kind === "pair") { if (makePair(c, L, name, arg)) spend(c, "own"); return; }
    const A = INFLUENCE[kind]; if (!A || (A.time && !hasTime(c, A.time))) return; if (influence(c, L, name, kind) && A.time) spend(c, A.time);
  });
}

/* who goes with you, and what they bring: systems/party.js. arg and to: technique names */
export function partyDo(game, kind, name, arg, to) {
  const { commit, spend } = game;
  commit((c, L) => {
    if (kind === "toggle") toggle(c, name); else if (kind === "first") first(c, name); else if (kind === "auto") automatic(c); else if (kind === "swap") setKit(c, name, arg, to); else if (kind === "usual") usualKit(c, name);
    else if (kind === "lesson" && lesson(c, L, name, arg)) spend(c, "own");
  });
}

/* Time with people makes you better at things too, twice a year at most and once with the same people. After that you go for them, and the
   bond is what you get. Without this, one more People action would be one more year of training */
const learns = (c, who) => { const y = (c.yr = c.yr || {}), l = y.learnt || (y.learnt = []); if (l.length > 1 || l.includes(who)) return false; l.push(who); return true; };
export function socialize(game, kind, idx) {
  const { socialize, commit, spend, availableJutsu, setModal } = game;
  commit((c, L) => {
    if (/^squad/.test(kind) && !fitMates(c).length) { P(L, "Nobody on your squad can come this year.", "n"); return; }
    spend(c, "people");
    if (kind === "evening") { evening(c, L); return; }
    if (kind === "kid:time") { kidTime(c, L, idx); return; }
    if (kind === "spar") { const t = c.team[idx]; t.rel = cl(t.rel + rr(4, 12)); if (learns(c, "mate" + idx)) { const k = pick(["tai", "spd", "nin"]); c.stats[k] = cl(c.stats[k] + rr(1, 3)); P(L, "You sparred " + t.name + " to a standstill. Both of you got better.", "g"); } else P(L, "You sparred with " + t.name + " again, and sat on the training ground until it was dark. You know their moves by now, but it was a good day.", "g"); }
    if (kind === "squadtrain") {
      const alive = fitMates(c);
      if (!alive.length) { P(L, "There is nobody left to train with.", "b"); return; }
      alive.forEach((t) => { t.rel = cl(t.rel + rr(3, 8)); });
      withSquad(c, L, loadOf(c), alive, show, teachable);
      if (!learns(c, "squad")) { P(L, "You trained with " + joinList(alive.map((t) => t.name)) + " again and went to eat together afterwards. Nobody learned anything new this time, but you get on better.", "g"); return; }
      ["tai", "spd", "nin", "con"].forEach((k) => { c.stats[k] = cl(c.stats[k] + rr(1, 3)); });
      P(L, pick([
        "A month of formation drills with " + joinList(alive.map((t) => t.name)) + " until nobody had to call out the positions.",
        "Your " + TT(c, "sensei") + " drilled you as a unit until dark, every day for a month. Everyone got better.",
        "You drilled one formation until it worked at night, in water, and with somebody down.",
      ]), "g");
    }
    if (kind === "squadmission") {
      const alive = fitMates(c);
      if (!alive.length) { P(L, "You have no squad to take out.", "b"); return; }
      const bond = Math.round(alive.reduce((a2, t) => a2 + (t.rel || 40), 0) / alive.length);
      if (roll(cl(40 + bond * 0.4 + c.stats.int * 0.2, 12, 94))) {
        c.ryo += rr(25000, 80000); c.missions += 1; c.standing = cl(c.standing + 5);
        alive.forEach((t) => { t.rel = cl(t.rel + rr(5, 12)); });
        if (learns(c, "job")) { const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + rr(2, 5)); }
        P(L, "You took a job with " + joinList(alive.map((t) => t.name)) + ". Everybody was where they said they would be, and you were home a day early.", "e");
      } else {
        c.health = cl(c.health - rr(6, 16));
        const hurt = pick(alive);
        hurt.rel = cl(hurt.rel - rr(3, 9));
        P(L, "The job went wrong, and " + hurt.name + " questioned your orders.", "b");
      }
    }
    if (kind === "confide") {
      const t = c.team[idx];
      t.rel = cl(t.rel + rr(10, 20));
      c.health = cl(c.health + 4);
      P(L, "You told " + t.name + " something you had not told anybody. They listened, and did not repeat it.", "g");
    }
    if (kind === "sensei") { c.sensei.rel = cl(c.sensei.rel + rr(4, 10)); const o = availableJutsu(c); if (lucky(c, 45) && o.length) { learn(c, L, pick(o), c.sensei.name + " taught you something personally."); return; } P(L, c.sensei.name + " bought you ramen and told you about a siege they had been in at your age.", "g"); }
    if (kind === "seek") {
      const g = roll(50) ? "m" : "f";
      const nm = roll(35) && eraOf(c).hideVillages && liveClans(c).length ? givenName(g) + " " + pick(liveClans(c)) : randName(g);
      c.crush = { name: nm, rel: rr(30, 55) };
      P(L, "You started spending time with " + nm + ". It is going somewhere.", "g");
    }
    if (kind === "date") { c.crush.rel = cl(c.crush.rel + rr(8, 20)); P(L, line(c, "date", { n: c.crush.name.split(" ")[0] }), "g"); }
    if (kind === "marry") {
      settle(c.crush); c.spouse = { name: c.crush.name, rel: c.crush.rel, clan: c.crush.clan, gift: c.crush.gift }; const wed = c.spouse.clan; if (mineOf(c) && wed && wed !== "Civilian-born" && wed !== c.clan && clanAt(c, wed)) { like(c, wed, 25); if (!["feud"].includes((clanRelOf(c, c.clan, wed) || {}).kind)) setClanRel(c, c.clan, wed, "marriage", "the wedding of " + c.name + " and " + c.crush.name); } c.crush = null; spouseSetup(c); settleGenes(c); P(L, "You married " + c.spouse.name + ". The whole squad showed up.", "e");
      const ft = fameTier(c); const wv = folkVillageName(c);
      newsItem(c, ft >= 3 ? "THE WEDDING OF THE YEAR. " + c.name + " married " + c.spouse.name + " in " + wv + ". Half the village turned out and the other half watched from the roofs."
        : ft >= 2 ? c.name + " married " + c.spouse.name + " this year. The ceremony in " + wv + " was small, by request. Thirty people turned up."
        : c.name + " and " + c.spouse.name + " were married in " + wv + ".", "THE VILLAGES", ft >= 3);
      if (c.folk && !c.rogue) { c.folk.list.forEach((f) => { f.bond = cl(f.bond + 3); }); P(L, "Everybody from your street came to the wedding, and the cook made the food.", "n"); }
    }
    if (kind === "kid") {
      if (kidBlock(c)) return;
      const g = roll(50) ? "m" : "f";
      const kid = { name: givenName(g, takenGiven(c)) + " " + familyName(c), gender: g, age: 0, pw: rr(4, 12), bond: 70, trained: 0 };
      kid.gift = childOf(c);
      c.kids.push(kid); settleGenes(c);
      P(L, line(c, "born", { n: kid.name.split(" ")[0], k: kid }) + (likeness(c, kid) ? " " + likeness(c, kid) : ""), "e");
      newsItem(c, "A child was born to " + c.name + (c.spouse ? " and " + c.spouse.name : "") + ".", "THE VILLAGES");
    }
    if (kind === "raise") {
      const kid = c.kids[idx];
      /* a year has one good year of teaching in it. After that it is only time together */
      const u = upOf(kid), no = cannotTeach(c, kid), again = u.last === c.year; if (no) { P(L, kid.name.split(" ")[0] + (u.hid === c.year ? " is hidden with relatives this year." : " refuses to learn from you this year."), "n"); return; } kid.bond = cl(kid.bond + rr(3, 9)); if (again) { P(L, line(c, "again", { n: kid.name.split(" ")[0], k: kid }), "g"); return; }
      u.last = c.year; kid.trained = (kid.trained || 0) + 1; teachKid(c, kid, rr(3, 6) + Math.round(power(c) / 30));
      P(L, line(c, "teach", { n: kid.name.split(" ")[0], k: kid, g: grade(kid.pw) }), "g");
    }
    if (kind === "rival") { c.rival.rel = cl(c.rival.rel + rr(5, 15)); if (learns(c, "rival")) { { const k = pick(["tai", "nin", "spd"]); c.stats[k] = cl(c.stats[k] + rr(1, 3)); } P(L, "You and " + c.rival.name + " fought to a draw again. Both of you improved.", "g"); } else P(L, "You and " + c.rival.name + " fought once more this year. It was a draw, and neither of you was surprised.", "g"); }
    if (kind === "home") homeAct(c, L, idx);
    if (kind === "mend") kidMend(c, L, idx);
    if (kind === "sibling" && !learns(c, "sib")) { P(L, "You spent another day with " + c.sibling.name.split(" ")[0] + ". Most of it went on talking and not on training.", "g"); return; }
    if (kind === "sibling") { const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + rr(1, 3)); P(L, line(c, "sib", { b: c.sibling.name.split(" ")[0], w: c.sibling.g === "f" ? "sister" : "brother", k: STAT_KEYS.find((q) => q[0] === k)[1] }), "g"); }
  });
  if (!["mate", "study"].includes(game.modal)) setModal(null);
}
