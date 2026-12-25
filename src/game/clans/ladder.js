/* Climbing your clan, sensei, students */
import { lift } from "../core/grown.js";
import "../world/histories.js"; /* load order: keep this line first */
import { MOVES } from "../data/jutsu.js";
import { NAMED_ID_BY_NAME, freshName, killFolk, newsItem } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { addTitle, cap } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { homeName, vName2 } from "../world/incidents.js";
import { canonHead, headOf, isCelestialClan } from "../world/village.js";
import { P, cl, pick, power, roll, rr } from "../core/helpers.js";


/* ============================ CLIMBING YOUR OWN CLAN ============================ */
/* born into a house that already exists: you start at the bottom of it and work up.
   the seat comes to you when the head dies or stands down, and only if the elders rate you. */
export const CLAN_LADDER = ["Untested", "Blooded", "Warrior", "War Captain", "Clan Head"];

export const clanRankIdx = (c) => Math.max(0, CLAN_LADDER.indexOf(c.clanRole || "Untested"));

export const bornClan = (c) => c.clan && c.clan !== "Civilian-born" && !c.myClan;

/* what the elders need to see before they move you up */
export const CLAN_GATES = [
  { to: "Blooded", need: 14, pw: 22, d: "Come back from a real mission with the name intact." },
  { to: "Warrior", need: 32, pw: 40, d: "Hold a line the house cares about." },
  { to: "War Captain", need: 52, pw: 58, d: "Lead people who are older than you and have them come back." },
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
      P(L, "The " + c.clan + " elders have named you " + gate.to + " of the house. " + (gate.to === "War Captain" ? "You answer to the head and to nobody else." : "It is a step and everybody watching knows it."), "e");
      if (gate.to === "War Captain") newsItem(c, c.name + " has been made a War Captain of the " + c.clan + ".", "THE VILLAGES");
    }
  }
  /* the seat falls open */
  if (!c.clanHeadIsYou && roll(7) && c.age >= 20) {
    const head = headOf(c, c.clan);
    const canon = canonHead(c, c.clan);
    if (canon) return;                                    /* a named head does not simply vanish */
    const stepped = roll(45);
    killFolk(c, head);
    const iAmReady = clanRankIdx(c) >= 3 && c.clanStanding >= 60;
    const rivals = ((c.clanMembers && c.clanMembers[c.clan]) || []).filter((m) => m.alive && m.role === "War Captain");
    const myPw = power(c) + c.clanStanding * 0.4;
    const bestRival = rivals.filter((r2) => r2.name !== head).sort((a2, b2) => (b2.pw || 0) - (a2.pw || 0))[0];
    if (iAmReady && (!bestRival || myPw >= (bestRival.pw || 0))) {
      c.clanRole = "Clan Head"; c.clanHeadIsYou = true;
      c.clanHeads[c.clan] = c.name;
      c.standing = cl(c.standing + 14);
      addTitle(c, "Head of the " + c.clan);
      P(L, head + " is " + (stepped ? "standing down" : "dead") + ", and the elders have handed you the house. You are head of the " + c.clan + ".", "e");
      newsItem(c, c.name + " has taken the " + c.clan + " after " + head + " " + (stepped ? "stood down" : "died") + ".", "THE VILLAGES", true);
    } else {
      let nh = bestRival ? bestRival.name : freshName(c, c.clan);
      if (nh === head) nh = freshName(c, c.clan);
      c.clanHeads[c.clan] = nh;
      P(L, head + " is " + (stepped ? "standing down" : "dead") + ". The house went to " + nh + (clanRankIdx(c) >= 3 ? ", who the elders trust more than they trust you. Not yet." : ". Nobody asked you. You are " + (c.clanRole || "Untested") + "."), "b");
      newsItem(c, nh + " has taken the " + c.clan + " after " + head + " " + (stepped ? "stood down" : "died") + ".", "THE VILLAGES");
    }
  }
}


/* ---------- the squads a Kage was given, when they were still teaching ---------- */
export const SENSEI_SQUADS = {
  hiruzen: { n: "Team Hiruzen", mates: ["Jiraiya", "Tsunade", "Orochimaru"], d: "Three genin nobody has heard of. One of them will not stop talking.", earns: { title: "The Sannin", at: 962, by: "Hanzo of the Salamander", where: "Amegakure" } },
  minato: { n: "Team Minato", mates: ["Kakashi Hatake", "Obito Uchiha", "Rin Nohara"], d: "A war team. Two of the three do not come home." },
  kakashi: { n: "Team Seven", mates: ["Naruto Uzumaki", "Sakura Haruno", "Sasuke Uchiha"], d: "A dead-last, a civilian girl with perfect control, and the last Uchiha." },
  kakashiK: { n: "Team Seven", mates: ["Naruto Uzumaki", "Sakura Haruno", "Sasuke Uchiha"], d: "A dead-last, a civilian girl with perfect control, and the last Uchiha." },
  kakashiY: { n: "Team Seven", mates: ["Naruto Uzumaki", "Sakura Haruno", "Sasuke Uchiha"], d: "A dead-last, a civilian girl with perfect control, and the last Uchiha." },
  tobirama: { n: "The Tobirama Cell", mates: ["Hiruzen Sarutobi", "Danzo Shimura", "Homura Mitokado", "Koharu Utatane"], d: "The four you train to run the village after you, and one of them will." },
  jiraiya: { n: "The Ame Orphans", mates: ["Nagato", "Konan", "Yahiko"], d: "Three children in a country that has nothing. You teach them and you leave." },
  tsunadeK: { n: "Tsunade's Students", mates: ["Shizune", "Sakura Haruno"], d: "Medics. You teach them the thing that saves people rather than the thing that kills them." },
  narutoK: { n: "Team Konohamaru", mates: ["Boruto Uzumaki", "Sarada Uchiha", "Mitsuki"], d: "Your own son among them, and he resents the hat more than he resents you." },
  hashirama: { n: "The First Cell", mates: ["Tobirama Senju", "Toka Senju"], d: "Your own blood, learning to hold a village that did not exist last year." },
};

/* a canon teacher is handed their students the year they make jonin */
/* ---------- what becomes of the people you taught ---------- */
export const STUDENT_RANKS = ["Genin", "Chunin", "Jonin", "Elite"];

/* the ones the histories already have plans for */
export const STUDENT_FATES = {
  "Jiraiya": "left to write, and to train other people's students",
  "Tsunade": "walked out of the village and took the hat back twenty years later",
  "Orochimaru": "defected. You are asked about it for the rest of your life",
  "Kakashi Hatake": "went into the black operations and came out of them Hokage",
  "Obito Uchiha": "was buried under a rockslide at Kannabi, or that is the official version",
  "Rin Nohara": "died on a mission neither survivor will describe",
  "Naruto Uzumaki": "became the Seventh, which he had been announcing since he was nine",
  "Sasuke Uchiha": "left, came back, and does not live in the village he protects",
  "Sakura Haruno": "runs the hospital and can put a fist through a wall",
  "Shikamaru Nara": "became Jonin Commander and complains about it constantly",
  "Nagato": "took the rain country apart and rebuilt it around himself",
  "Konan": "held Amegakure together with paper and stubbornness",
  "Yahiko": "died young, and everything that came after came from that",
  "Hinata Hyuga": "married into the loudest family in the village",
  "Rock Lee": "opened the gates in front of a Kage and lived",
};

export const GENERIC_FATES = [
  { t: "took a cell of their own and teaches your formations badly", w: 20, standing: 4, min: 2 },
  { t: "went into the black operations and stopped being listed anywhere", w: 14, infamy: 3, min: 1 },
  { t: "made jonin and now outranks half the people who taught them", w: 16, standing: 6, min: 2 },
  { t: "runs the Academy intake and says you are the reason", w: 10, standing: 5, min: 1 },
  { t: "took a desk after an injury that should have killed them", w: 10, min: 0 },
  { t: "married out of the village and sends letters at New Year", w: 8, min: 0 },
  { t: "never made chunin, and works the gate now", w: 12, min: 0, max: 0 },
  { t: "left the shinobi register entirely and opened a shop", w: 8, min: 0, max: 1 },
  { t: "was killed on a mission you were not on", w: 10, standing: -3, died: true, min: 0 },
  { t: "defected. Nobody has asked you about it out loud", w: 6, infamy: 6, rogue: true, min: 1 },
  { t: "disappeared on an S-rank and was never formally declared dead", w: 6, died: true, min: 2 },
];

export function studentProgressTick(c, L) {
  if (!c.students || !c.students.length) return;
  c.studentYears = (c.studentYears || 0) + 1;
  const live = c.students.filter((x) => x.alive);
  live.forEach((st) => {
    if (!st.rank) st.rank = "Genin";
    if (typeof st.age !== "number") st.age = 11 + c.studentYears; st.age += 1; lift(st, rr(1, 4), st.age, { by: power(c) });
    const ri = STUDENT_RANKS.indexOf(st.rank);
    /* they sit their own exams while they are yours */
    if (ri === 0 && st.pw >= 30 && roll(34)) {
      st.rank = "Chunin";
      P(L, st.name + " passed the exams. They came and found you before they told their own family.", "g");
    } else if (ri === 1 && st.pw >= 50 && roll(16)) {
      st.rank = "Jonin";
      c.standing = cl(c.standing + 4);
      P(L, st.name + " has been made jonin. You were on the panel and you did not vote, which everybody understood.", "e");
      newsItem(c, st.name + " of " + homeName(c) + " has been raised to jonin. They were taught by " + c.name + ".", "THE VILLAGES");
    }
  });
  /* a cell does not stay a cell. after some years they are their own shinobi. */
  const grown = live.filter((x) => STUDENT_RANKS.indexOf(x.rank || "Genin") >= 1);
  if (c.studentYears >= rr(5, 9) && grown.length >= Math.max(1, Math.ceil(live.length / 2))) {
    if (!c.formerStudents) c.formerStudents = [];
    c.students.forEach((st) => {
      const canon = STUDENT_FATES[st.name];
      /* a name that belongs to a tracked historical figure already has a real death year
         and a real history running elsewhere in the game — the made-up fate roll below is
         for invented students only, and must never be allowed to contradict it */
      const isNamed = !!NAMED_ID_BY_NAME[st.name];
      let fate = canon, extra = {};
      if (!canon && isNamed) {
        fate = "went back to the life the histories already have written down for them";
      } else if (!canon) {
        /* what became of them has to fit how far they actually got */
        const ri2 = STUDENT_RANKS.indexOf(st.rank || "Genin");
        const fits = GENERIC_FATES.filter((f) => ri2 >= (f.min || 0) && (f.max === undefined || ri2 <= f.max));
        const pool = (fits.length ? fits : GENERIC_FATES).flatMap((f) => Array(f.w).fill(f));
        const f = pick(pool); fate = f.t; extra = f;
        if (f.t.includes("made jonin")) st.rank = "Jonin";
      }
      if (!st.alive && !isNamed) fate = "was killed while they were still yours, and you signed the letter";
      const teachable = (c.jutsu || []).filter((j) => !MOVES[j] || (MOVES[j].tier || 2) < 6);
      c.formerStudents.push({ name: st.name, rank: st.rank || "Genin", pw: st.pw, fate, year: c.year, squad: c.studentSquad,
        teacher: c.name, teach: teachable.length ? pick(teachable) : null, dead: !st.alive || !!extra.died || null, rogue: extra.rogue ? c.year : null });
      if (extra.standing) c.standing = cl(c.standing + extra.standing);
      if (extra.infamy) c.infamy = cl(c.infamy + extra.infamy);
    });
    const names = c.students.filter((x) => x.alive).map((x) => x.name);
    P(L, "Your cell has been dissolved. " + (names.length ? joinList(names) + " are their own shinobi now" : "There is nobody left of it") + ", and the Kage's office has taken them off your roll after " + c.studentYears + " years.", "e");
    if (names.length) newsItem(c, cap(c.studentSquad || "A cell") + " has been dissolved. " + joinList(names) + " are being assigned separately.", "THE VILLAGES");
    c.students = null; c.studentYears = 0; c.studentSquad = null; c.studentEarn = null; c.studentTitled = false;
  }
}


/* a title a cell earns in the field, years after you were handed them */
export function studentTitleTick(c, L) {
  if (!c.students || !c.studentEarn || c.studentTitled) return;
  const e2 = c.studentEarn;
  if (c.year < e2.at) return;
  /* the man who gives them the name has to be alive to give it */
  if (e2.by && /Hanzo/.test(e2.by) && isDead(c, "hanzo")) {
    c.studentTitled = true;
    P(L, "Your three came back from Amegakure alive. Hanzo was already dead and nobody was left to give them a name, so they never got one.", "n");
    return;
  }
  const live = c.students.filter((x) => x.alive);
  if (live.length < 3) { c.studentTitled = true; return; }
  c.studentTitled = true;
  c.studentSquad = e2.title;
  c.standing = cl(c.standing + 10);
  addTitle(c, "Taught " + e2.title);
  P(L, "Your three survived " + e2.by + " at " + e2.where + ". He let them go and gave them a name on the way out. They are " + e2.title + " now, and everyone is going to know it.", "e");
  newsItem(c, "Three " + (c.founded ? c.founded.name : vName2(c.village)) + " shinobi survived " + e2.by + " at " + e2.where + ". He has named them " + e2.title + ". They were taught by " + c.name + ".", "BINGO BOOK", true);
}

export function assignSenseiSquad(c, L) {
  /* canonSquadDone: the canon cell is a one-time assignment. Without this, the moment
     it dissolves (c.students goes back to null) this fires again on the very next tick
     and hands you the exact same four names as a brand new cell — which is how a squad
     ends up listed as both "already taught" and "your students" at once. */
  if (!c.canonId || c.students || c.canonSquadDone) return;
  const sq = SENSEI_SQUADS[c.canonId];
  if (!sq || c.rank < 4) return;
  c.students = sq.mates.map((m) => ({ name: m, alive: true, pw: rr(24, 44) }));
  c.studentSquad = sq.n;
  c.canonSquadDone = true;
  if (sq.earns) c.studentEarn = sq.earns;
  P(L, "The Kage's office has given you a cell of your own. " + sq.n + ": " + joinList(sq.mates) + ". " + sq.d, "e");
  newsItem(c, c.name + " has been assigned " + sq.n + " as their first command: " + joinList(sq.mates) + ".", "THE VILLAGES");
}
