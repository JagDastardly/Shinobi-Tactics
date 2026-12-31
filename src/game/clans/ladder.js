/* Climbing your clan, sensei, students */
import "../world/histories.js"; /* load order: keep this line first */
import "../data/jutsu.js";
import { folkDead, freshName, killFolk, newsItem } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { addTitle } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { vName2 } from "../world/incidents.js";
import { canonHead, headOf, isCelestialClan } from "../world/village.js";
import { P, cl, power, roll, rr } from "../core/helpers.js";
import { fightsFor, folkOf, rosterOf } from "../core/clanfolk.js";
import { ask, provide } from "../systems/registry.js";

/* ============================ CLIMBING YOUR OWN CLAN ============================ */
/* born into a house that already exists: you start at the bottom of it and work up.
   the seat comes to you when the head dies or stands down, and only if the elders rate you. */
export const CLAN_LADDER = ["Untested", "Blooded", "Warrior", "War Captain", "Clan Head"];

export const clanRankIdx = (c) => Math.max(0, CLAN_LADDER.indexOf(c.clanRole || "Untested"));

export const bornClan = (c) => c.clan && c.clan !== "Civilian-born" && !c.myClan;

/* what the elders need to see before they move you up */
export const CLAN_GATES = [
  { to: "Blooded", need: 14, pw: 22, d: "Come back from a real mission without having shamed the clan." },
  { to: "Warrior", need: 32, pw: 40, d: "Hold a line the house cares about." },
  { to: "War Captain", need: 52, pw: 58, d: "Lead people who are older than you, and bring them back." },
];

export function clanLadderTick(c, L) {
  if (!bornClan(c)) return;
  /* there is no ladder to climb when there is no house to climb it in */
  if (isCelestialClan(c)) return;
  if (c.age < 8) return;   /* the house does not rank children */
  if (c.clanRole === undefined) c.clanRole = c.age >= 12 ? "Untested" : "Untested";
  if (c.clanStanding === undefined) c.clanStanding = 5;
  const idx = clanRankIdx(c);
  /* the elders notice what you do without being asked */
  if (c.rank >= 3 && roll(30)) c.clanStanding = cl(c.clanStanding + rr(1, 3) + (c.rank >= 5 ? 1 : 0));
  if (c.rank >= 4 && roll(18)) { c.clanStanding = cl(c.clanStanding + rr(2, 4)); }
  /* promotion when you have cleared the gate */
  if (idx < 3) {
    const gate = CLAN_GATES[idx];
    if (gate && c.clanStanding >= gate.need && power(c) >= gate.pw && roll(45)) {
      c.clanRole = gate.to;
      c.standing = cl(c.standing + 3);
      P(L, "The " + c.clan + " elders have named you " + gate.to + ". " + ({ Blooded: "It is the second rank in the clan, for people who have been in a real fight.", Warrior: "It is the third rank in the clan. Only the War Captains and the head stand above you.", "War Captain": "Only the head of the clan stands above you." }[gate.to] || "It is a higher rank in the clan than before."), "e");
      if (gate.to === "War Captain") newsItem(c, c.name + " has been made a War Captain of the " + c.clan + ".", "THE VILLAGES");
    }
  }
  if (!c.clanHeadIsYou && roll(7) && c.age >= 20) seatOpens(c, L);
}
/* the seat of the clan falls open. dead: somebody whose death the year has already told (systems/clanlife.js) */
export function seatOpens(c, L, dead) {
  if (c.myClan) { const nh = folkOf(c).filter((m) => fightsFor(m) && m.age >= 24).sort((a, b) => (b.pw || 0) - (a.pw || 0))[0], n = nh ? nh.name : freshName(c, c.clan); if (!c.myClan.regent) return; c.myClan.regent = n; c.clanHeads[c.clan] = n; ask("clanHead", c, n, dead); P(L, "The head of your clan has died, and " + n + " leads it until you are thirty.", "b"); return; }
  if (c.clanHeadIsYou) return; const head = dead || headOf(c, c.clan), stepped = !dead && roll(45); if (canonHead(c, c.clan)) return; /* a named head does not simply vanish */
  const roll0 = rosterOf(c), was = roll0.find((m) => m.name === head); if (stepped) { if (was) was.retired = c.year; } else { killFolk(c, head); if (was) { was.alive = false; was.diedY = c.year; was.how = was.how || "died as the head of the clan"; } }
  const iAmReady = clanRankIdx(c) >= 3 && c.clanStanding >= 60;
  const rivals = roll0.filter((m) => m.alive && !m.retired && m.role === "War Captain" && !folkDead(c, m.name));
  const myPw = power(c) + c.clanStanding * 0.4;
  const bestRival = rivals.filter((r2) => r2.name !== head).sort((a2, b2) => (b2.pw || 0) - (a2.pw || 0))[0];
  /* whoever rules a country or judges between all of them is not asked (systems/offices.js) */ const best = iAmReady && (!bestRival || myPw >= (bestRival.pw || 0)), no = best ? (ask("mayTake", c, "clan") || {}).no : "";
  if (best && !no) {
    c.clanRole = "Clan Head"; c.clanHeadIsYou = true;
    c.clanHeads[c.clan] = c.name; ask("clanHead", c, c.name, head);
    c.standing = cl(c.standing + 14);
    addTitle(c, "Head of the " + c.clan);
    P(L, head + (stepped ? " has stepped down" : " is dead") + ", and the elders have chosen you. You are the head of the " + c.clan + ".", "e");
    newsItem(c, c.name + " leads the " + c.clan + " now, after " + head + (stepped ? " has stepped down." : " has died."), "THE VILLAGES", true);
  } else {
    let nh = bestRival ? bestRival.name : freshName(c, c.clan);
    if (nh === head) nh = freshName(c, c.clan);
    c.clanHeads[c.clan] = nh; ask("clanHead", c, nh, head);
    P(L, head + (stepped ? " has stepped down" : " is dead") + ". The new head of the clan is " + nh + (no ? ". They would have chosen you, but nobody can lead a clan and be " + (c.daimyoSeat ? "a daimyo" : "the Arbiter") + " as well." : clanRankIdx(c) >= 3 ? ". The elders trust " + nh.split(" ")[0] + " more than you." : "."), "b");
    newsItem(c, nh + " leads the " + c.clan + " now, after " + head + (stepped ? " has stepped down." : " has died."), "THE VILLAGES");
  }
}
provide("seatOpens", seatOpens);

/* ---------- the squads a Kage was given, when they were still teaching ---------- */
export const SENSEI_SQUADS = {
  hiruzen: { n: "Team Hiruzen", mates: ["Jiraiya", "Tsunade", "Orochimaru"], d: "Three Genin nobody has heard of yet. One of them never stops talking.", earns: { title: "The Sannin", at: 962, by: "Hanzo of the Salamander", where: "Amegakure" } },
  minato: { n: "Team Minato", mates: ["Kakashi Hatake", "Obito Uchiha", "Rin Nohara"], d: "They are trained for the war. Only one of the three will be known as a hero." },
  kakashi: { n: "Team Seven", mates: ["Naruto Uzumaki", "Sakura Haruno", "Sasuke Uchiha"], d: "The worst student of the year, a girl who is very good at controlling her chakra, and the last Uchiha." },
  kakashiK: { n: "Team Seven", mates: ["Naruto Uzumaki", "Sakura Haruno", "Sasuke Uchiha"], d: "The worst student of the year, a girl who is very good at controlling her chakra, and the last Uchiha." },
  kakashiY: { n: "Team Seven", mates: ["Naruto Uzumaki", "Sakura Haruno", "Sasuke Uchiha"], d: "The worst student of the year, a girl who is very good at controlling her chakra, and the last Uchiha." },
  tobirama: { n: "The Tobirama Cell", mates: ["Hiruzen Sarutobi", "Danzo Shimura", "Homura Mitokado", "Koharu Utatane"], d: "You train the people who will lead the village after you." },
  jiraiya: { n: "The Ame Orphans", mates: ["Nagato", "Konan", "Yahiko"], d: "Three orphans in a country that has been destroyed by the war. You teach them, and then you leave." },
  tsunadeK: { n: "Tsunade's Students", mates: ["Shizune", "Sakura Haruno"], d: "You teach them how to heal." },
  narutoK: { n: "Team Konohamaru", mates: ["Boruto Uzumaki", "Sarada Uchiha", "Mitsuki"], d: "Your own son is one of them, and is angry with you because you have so little time for him." },
  hashirama: { n: "The First Cell", mates: ["Tobirama Senju", "Toka Senju"], d: "You teach your own family how to run a village." },
};

/* a canon teacher is handed their students the year they make jonin */
/* a title a cell earns in the field, years after you were handed them */
export function studentTitleTick(c, L) {
  if (!c.students || !c.studentEarn || c.studentTitled) return;
  const e2 = c.studentEarn;
  if (c.year < e2.at) return;
  /* the man who gives them the name has to be alive to give it */
  if (e2.by && /Hanzo/.test(e2.by) && isDead(c, "hanzo")) {
    c.studentTitled = true;
    P(L, "Your three students have come back from Amegakure. Hanzo was already dead, so nobody has given them a name.", "n");
    return;
  }
  const live = c.students.filter((x) => x.alive);
  if (live.length < 3) { c.studentTitled = true; return; }
  c.studentTitled = true;
  c.studentSquad = e2.title;
  c.standing = cl(c.standing + 10);
  addTitle(c, "Taught " + e2.title);
  P(L, "Your three students have survived a fight against " + e2.by + " at " + e2.where + ". He let them live because they had fought so well, and gave them a name: they are " + e2.title + " now.", "e");
  newsItem(c, "Three " + (c.founded ? c.founded.name : vName2(c.village)) + " shinobi have survived a fight against " + e2.by + " at " + e2.where + ". He has given them a name: " + e2.title + ". Their teacher was " + c.name + ".", "BINGO BOOK", true);
}

export function assignSenseiSquad(c, L) {
  /* canonSquadDone: the canon cell is a one-time assignment. Without this, the moment
     it dissolves (c.students goes back to null) this fires again on the very next tick
     and hands you the exact same four names as a brand new cell — which is how a squad
     ends up listed as both "already taught" and "your students" at once. */
  if (!c.canonId || c.noStory || c.students || c.canonSquadDone) return;
  const sq = SENSEI_SQUADS[c.canonId];
  if (!sq || c.rank < 4) return;
  c.students = sq.mates.map((m) => ({ name: m, alive: true, pw: rr(24, 44) }));
  c.studentSquad = sq.n;
  c.canonSquadDone = true;
  if (sq.earns) c.studentEarn = sq.earns;
  P(L, "The Kage's office has given you three students. " + sq.n + ": " + joinList(sq.mates) + ". " + sq.d, "e");
  newsItem(c, c.name + " is the teacher of " + sq.n + " now: " + joinList(sq.mates) + ".", "THE VILLAGES");
}
