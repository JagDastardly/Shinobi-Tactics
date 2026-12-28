/* actions/people */
import { bond } from "../systems/arcs.js";
import { ask } from "../systems/registry.js";
import { meetPeers } from "../systems/peers.js";
import { drill, evening1, field, pass, takePupils } from "../systems/pupils.js";
import { evening } from "../systems/evenings.js";
import { line } from "../systems/lines.js";
import { cannotTeach, teachKid, upOf } from "../systems/raising.js";
import { automatic, first, lesson, setKit, toggle, usualKit } from "../systems/party.js";
import { INFLUENCE, influence, makePair, willing, wrong } from "../systems/cell.js";
import { hasTime } from "../core/time.js";
import { kidTime } from "../systems/childhood.js";
import "../systems/gradlaw.js";
import { settle } from "../systems/matches.js";
import { childOf, teachable } from "../systems/nature.js";
import { clanAt, like, mineOf } from "../clans/realm.js";
import { clanRelOf, setClanRel } from "../world/chronicle.js";
import { homeAct, kidBlock, kidMend, spouseSetup } from "../systems/family.js";
import "../data/jutsu.js";
import { TT, eraOf, newsItem } from "../data/shinobi.js";
import { joinList } from "../war/greatwars.js";
import "../world/incidents.js";
import { liveClans } from "../world/village.js";
import { P, STAT_KEYS, cl, familyName, givenName, learn, pick, power, randName, roll, rr, takenGiven, clanName } from "../core/helpers.js";
import { fameTier, folkVillageName } from "../life/folk.js";
import { grade } from "../core/grades.js";
import { loadOf } from "../combat/loadout.js";
import { withSquad } from "../systems/practice.js";
import { show } from "../systems/shown.js";
import { lucky } from "../core/luck.js";
import { likeness, settleGenes, sibAge, sibsOf } from "../core/kin.js";
import { firstName } from "../core/text.js";

/* the squad that can really turn out: alive, on their feet, and not posted somewhere else */
export const fitMates = (c) => (c.team || []).filter((t) => t.alive !== false && !t.dead && willing(c, t).k !== "no");
/* why the others cannot: one short line for the button */
export const whyNot = (c) => (c.team || []).filter((t) => t.alive !== false && !t.dead).map((t) => firstName(t.name) + ": " + willing(c, t).why.toLowerCase()).join(". ") + ".";
/* your students, and what you do with them: systems/pupils.js */
export function studentAct(game, kind, name) {
  const { commit, spend, setModal } = game;
  commit((c, L) => {
    if (kind === "take" ? c.students || !hasTime(c, "people") : !(c.students || c.formerStudents) || !hasTime(c, "people")) return;
    if (kind === "take") { if (takePupils(c, L)) spend(c, "people"); return; }
    if (kind === "drill") { spend(c, "people"); drill(c, L); } else if (kind === "field") { spend(c, "people"); field(c, L); } else if (kind === "pass") { if (pass(c, L, name)) spend(c, "people"); } else if (kind === "talk") { if (evening1(c, L, name)) spend(c, "people"); }
  });
  if (kind === "take") setModal(null);
}

/* everything you can do about one teammate: systems/cell.js says what it does */
export function squadDo(game, kind, name, arg) {
  const { commit, spend } = game;
  commit((c, L) => {
    if (kind === "made") { const p = (c.team || []).find((x) => x.name === name); if (!p || p.madeY === c.year) return; p.madeY = c.year; wrong(c, p, "made"); P(L, firstName(p.name) + " will come on Thursday, but is not looking forward to it.", "n"); return; }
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
const learns = (c, who) => { const y = (c.yr = c.yr || {}), l = y.learned || (y.learned = []); if (l.length > 1 || l.includes(who)) return false; l.push(who); return true; };
export function socialize(game, kind, idx) {
  const { socialize, commit, spend, availableJutsu, setModal } = game;
  commit((c, L) => {
    if (/^squad/.test(kind) && !fitMates(c).length) { P(L, "Nobody on your squad can come this year.", "n"); return; }
    spend(c, "people");
    if (kind === "evening") { evening(c, L); return; }
    if (kind === "peers") { meetPeers(c, L); return; }
    if (kind === "kid:time") { kidTime(c, L, idx); return; }
    if (kind === "spar") { const t = c.team[idx]; t.rel = cl(t.rel + rr(4, 12)); if (learns(c, "mate" + idx)) { const k = pick(["tai", "spd", "nin"]); c.stats[k] = cl(c.stats[k] + rr(1, 3)); P(L, "You sparred with " + t.name + ", and it was a draw. Both of you have become better.", "g"); } else P(L, "You sparred with " + t.name + " again, and sat on the training ground until it was dark. You know their moves by now, but it was a good day.", "g"); }
    if (kind === "squadtrain") {
      const alive = fitMates(c);
      if (!alive.length) { P(L, "There is nobody left to train with.", "b"); return; }
      alive.forEach((t) => { t.rel = cl(t.rel + rr(3, 8)); });
      withSquad(c, L, loadOf(c), alive, show, teachable);
      if (!learns(c, "squad")) { P(L, "You trained with " + joinList(alive.map((t) => t.name)) + " again and went to eat together afterward. Nobody learned anything new this time, but you get on better.", "g"); return; }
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
        P(L, "You went on a mission with " + joinList(alive.map((t) => t.name)) + ". Everything went as planned, and you were home a day early.", "e");
      } else {
        c.health = cl(c.health - rr(6, 16));
        const hurt = pick(alive);
        hurt.rel = cl(hurt.rel - rr(3, 9));
        P(L, "The mission went wrong, and " + hurt.name + " says that it was because of your orders.", "b");
      }
    }
    if (kind === "confide") {
      const t = c.team[idx];
      t.rel = cl(t.rel + rr(10, 20));
      c.health = cl(c.health + 4);
      P(L, "You told " + t.name + " something that nobody else knows. The two of you trust each other more now.", "g");
    }
    if (kind === "sensei") { c.sensei.rel = cl(c.sensei.rel + rr(4, 10)); const o = availableJutsu(c); if (lucky(c, 45) && o.length) { learn(c, L, pick(o), c.sensei.name + " taught you something personally."); return; } P(L, c.sensei.name + " invited you to ramen, and told you about a siege from the time when " + (c.sensei.gender === "f" || c.sensei.g === "f" ? "she" : "he") + " was as old as you are.", "g"); }
    if (kind === "seek") {
      const g = roll(96) ? (c.gender === "f" ? "m" : "f") : c.gender;
      const nm = roll(35) && eraOf(c).hideVillages && liveClans(c).length ? clanName(g, pick(liveClans(c))) : randName(g);
      c.crush = { name: nm, gender: g, rel: rr(30, 55) };
      P(L, "You and " + nm + " are seeing each other now.", "g");
    }
    if (kind === "date") { c.crush.rel = cl(c.crush.rel + rr(8, 20)); P(L, line(c, "date", { n: firstName(c.crush.name) }), "g"); }
    if (kind === "marry") {
      if (c.age < 18) return;
      settle(c.crush); c.spouse = { name: c.crush.name, rel: c.crush.rel, clan: c.crush.clan, gift: c.crush.gift, ...(c.crush.gender ? { gender: c.crush.gender } : {}), ...(c.crush.b ? { b: c.crush.b, age: c.year - c.crush.b } : {}), ...(c.crush.temper ? { temper: c.crush.temper } : {}), ...(c.crush.look ? { look: c.crush.look } : {}) }; const wed = c.spouse.clan; if (mineOf(c) && wed && wed !== "Civilian-born" && wed !== c.clan && clanAt(c, wed)) { like(c, wed, 25); if (!["feud"].includes((clanRelOf(c, c.clan, wed) || {}).kind)) setClanRel(c, c.clan, wed, "marriage", "the wedding of " + c.name + " and " + c.crush.name); } c.crush = null; ask("married", c, c.spouse); spouseSetup(c); settleGenes(c); P(L, "You married " + c.spouse.name + ". Your whole squad came to the wedding.", "e");
      const ft = fameTier(c); const wv = folkVillageName(c);
      newsItem(c, ft >= 3 ? c.name + " and " + c.spouse.name + " were married in " + wv + ". Half of the village came, and the other half watched from the roofs." : ft >= 2 ? c.name + " and " + c.spouse.name + " were married in " + wv + ". They had wanted a small wedding, with thirty guests." : c.name + " and " + c.spouse.name + " were married in " + wv + ".", "THE VILLAGES", ft >= 3);
      if (c.folk && !c.rogue) { c.folk.list.forEach((f) => { f.bond = cl(f.bond + 3); }); P(L, "Everybody from your street came to the wedding, and the cook made the food.", "n"); }
    }
    if (kind === "kid") {
      if (kidBlock(c)) return;
      const g = roll(50) ? "m" : "f";
      const kid = { name: givenName(g, takenGiven(c)) + " " + familyName(c), gender: g, age: 0, pw: rr(4, 12), bond: 70, trained: 0 };
      kid.gift = childOf(c);
      c.kids.push(kid); settleGenes(c);
      P(L, line(c, "born", { n: firstName(kid.name), k: kid }) + (likeness(c, kid) ? " " + likeness(c, kid) : ""), "e");
      newsItem(c, "A child was born to " + c.name + (c.spouse ? " and " + c.spouse.name : "") + ".", "THE VILLAGES");
    }
    if (kind === "raise") {
      const kid = c.kids[idx];
      /* a year has one good year of teaching in it. After that it is only time together */
      const u = upOf(kid), no = cannotTeach(c, kid), again = u.last === c.year; if (no) { P(L, firstName(kid.name) + (u.hid === c.year ? " is hidden with relatives this year." : " refuses to learn from you this year."), "n"); return; } kid.bond = cl(kid.bond + rr(3, 9)); if (again) { P(L, line(c, "again", { n: firstName(kid.name), k: kid }), "g"); return; }
      u.last = c.year; kid.trained = (kid.trained || 0) + 1; teachKid(c, kid, rr(3, 6) + Math.round(power(c) / 30));
      P(L, line(c, "teach", { n: firstName(kid.name), k: kid, g: grade(kid.pw) }), "g");
    }
    if (kind === "rival") { c.rival.rel = cl(c.rival.rel + rr(5, 15)); if (learns(c, "rival")) { { const k = pick(["tai", "nin", "spd"]); c.stats[k] = cl(c.stats[k] + rr(1, 3)); } P(L, "You and " + c.rival.name + " fought to a draw again. Both of you improved.", "g"); } else P(L, "You and " + c.rival.name + " fought once more this year. It was a draw, and neither of you was surprised.", "g"); }
    if (kind === "home") homeAct(c, L, idx);
    if (kind === "mend") kidMend(c, L, idx);
    const sib = kind === "sibling" ? sibsOf(c).find((s) => s.name === idx) || c.sibling : null; if (kind === "sibling" && !sib) return; if (sib) bond(sib, rr(3, 8));
    if (sib && sibAge(c, sib) < 6) { P(L, "You spent the day with " + firstName(sib.name) + ", who is " + (sibAge(c, sib) < 1 ? "not a year" : sibAge(c, sib)) + " old. " + (sib.g === "f" ? "She" : "He") + " did not want you to go home.", "g"); return; }
    if (sib && !learns(c, "sib")) { P(L, "You spent another day with " + firstName(sib.name) + ". Most of it went on talking and not on training.", "g"); return; }
    if (kind === "sibling") { const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + rr(1, 3)); P(L, line(c, "sib", { b: firstName(sib.name), w: sib.g === "f" ? "sister" : "brother", k: STAT_KEYS.find((q) => q[0] === k)[1] }), "g"); }
  });
  if (!["mate", "study"].includes(game.modal)) setModal(null);
}
