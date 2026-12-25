/* Wounds, ageing, retirement, careers, mysteries */
import "../world/organisations.js"; /* load order: keep this line first */
import { VILLAGES } from "../data/villages.js";
import { MOVES } from "../data/jutsu.js";
import { NAMED, freshName, newsItem } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { buildIronCase, ironNations } from "../law/scales.js";
import { chron, pairKey } from "../world/chronicle.js";
import { atWarWith, landOf, landPayMult } from "../world/lands.js";
import { safeTick, studyableJutsu } from "../world/organisations.js";
import { caseBoard } from "../world/consequences.js";
import { CLUE_SRC } from "../world/memory.js";
import { AGELESS, addTitle, cap, livingAge, villageExists } from "../world/kagelines.js";
import { vName2, there } from "../world/incidents.js";
import { P, R, cl, learn, money, pick, roll, rr } from "../core/helpers.js";
import { scarOn } from "../data/looks.js";
import { bookName } from "../powers/arts.js";
import { isPlayerNamed } from "../world/court.js";
import { ageing } from "../core/growth.js";
import { lucky, unlucky } from "../core/luck.js";

/* ============================ A WHOLE LIFE ============================
   Wounds that stay, a body that ages, a life after the headband, work that
   is not fighting, mysteries that are not handed to you solved, and the
   named people of the world living lives of their own whether or not you
   are there to see them. */

/* ---- wounds that stay ---- */
export const INJURIES = [
  { id: "eye", n: "Lost the left eye", fx: { gen: -6, spd: -2 }, heal: "prosthetic", seen: "People recognise you by the eye before they recognise your face.", line: "Your left eye was destroyed. The medics saved the socket and nothing else." },
  { id: "arm", n: "Damaged sword arm", fx: { tai: -8, str: -6 }, heal: "prosthetic", seen: "You shake hands with your left now. People have stopped noticing, mostly.", line: "Your right arm will not close into a fist the way it used to. The medics say it never will." },
  { id: "chakra", n: "Chronic chakra damage", fx: { cha: -10, nin: -4 }, heal: "medic", seen: "Your chakra runs thin by the evening now. You plan around it.", line: "Something in your chakra network tore and did not grow back. There is less of you to draw on." },
  { id: "scar", n: "A scar across the face", fx: { cha: 4 }, heal: null, seen: "Children stare at the scar. Old soldiers nod at it.", line: "The blade went across your face. You kept the eye. You will keep the scar too." },
  { id: "hearing", n: "Hearing loss", fx: { int: -3, spd: -2 }, heal: "medic", seen: "You watch people's mouths when they talk now. It has made you a better judge of liars.", line: "The explosion took most of the hearing in one ear. The ringing has not stopped." },
  { id: "leg", n: "A bad leg", fx: { spd: -8 }, heal: "prosthetic", seen: "You favour the leg on stairs. Nobody who has seen you fight mentions it.", line: "The leg healed crooked. You can walk on it. Running is a negotiation." },
  { id: "lungs", n: "Scarred lungs", fx: { con: -6 }, heal: "medic", seen: "The cold mornings are harder than they were. You breathe through it.", line: "Whatever you breathed in that day scarred your lungs. You are short of breath on the hills now." },
];

export function injure(c, L, why) {
  if (!c.injuries) c.injuries = [];
  const have = c.injuries.map((x) => x.id);
  const I = pick(INJURIES.filter((x) => !have.includes(x.id)));
  if (!I) return;
  Object.entries(I.fx).forEach(([k, v]) => { if (c.stats[k] != null) c.stats[k] = cl(c.stats[k] + v); });
  c.injuries.push({ id: I.id, y: c.year, treated: null }); scarOn(c, I.id);
  if (L) P(L, I.line + (why ? " " + why : ""), "b");
  chron(c, { cat: "villages", line: c.name, txt: c.name + ": " + I.n.toLowerCase() + ", " + c.year + "." });
}

export function treatInjury(c, L, id, how) {
  const x = (c.injuries || []).find((y) => y.id === id && !y.treated); const I = INJURIES.find((y) => y.id === id);
  if (!x || !I) return;
  const cost = how === "prosthetic" ? 280000 : 180000;
  const discount = c.career && c.career.id === "medic" ? 0.5 : 1;
  const price = Math.round(cost * discount);
  if (c.ryo < price) { P(L, "The treatment would cost " + money(price) + ", and you do not have enough money.", "n"); return; }
  c.ryo -= price;
  const ok = roll(how === "prosthetic" ? 85 : 60);
  if (!ok) { P(L, "You paid " + money(price) + " for three months of treatment, and it did not help. The medic apologised.", "b"); return; }
  x.treated = c.year;
  Object.entries(I.fx).forEach(([k, v]) => { if (v < 0 && c.stats[k] != null) c.stats[k] = cl(c.stats[k] - Math.round(v * 0.7)); });
  P(L, how === "prosthetic" ? "You have a prosthetic now. It is not the same as before, but after a year you hardly notice it." : "The medic treated you for a season, and it has healed almost completely.", "g");
}


/* ---- the years themselves ---- */
export function ageStage(c) { return c.age >= 65 ? "elder" : c.age >= 50 ? "veteran" : c.age >= 35 ? "seasoned" : c.age >= 18 ? "prime" : "young"; }

export const AGE_STAGES = {
  young: "Growing into it. Everything is still getting better.",
  prime: "At your physical peak. It will not last, and you are not thinking about that yet.",
  seasoned: "Still fast, and now also careful. The best years for most shinobi who live through the prime ones.",
  veteran: "Slower in the body, quicker in the head. People listen when you speak, and younger jonin correct you and are wrong half the time.",
  elder: "Your body has stopped keeping up with what you know. What you know has never been worth more.",
};

const STAT_WORD = { nin: "Ninjutsu", tai: "Taijutsu", gen: "Genjutsu", cha: "Chakra", con: "Control", spd: "Speed", str: "Strength", int: "Intellect" };
export function agingTick(c, L) {
  ageing(c).forEach(([k, g]) => { if (L) P(L, pick({ tai: ["Your hands are a little slower than you are used to."], spd: ["Somebody younger was faster than you, and apologised for it."], str: ["You could not lift something that used to be easy for you."], nin: ["Big techniques make you tired now, and you are still tired the next morning."], cha: ["You ran out of chakra this year, for the first time in your life."], con: ["Your hands shook while you were making seals."], gen: ["A child saw through one of your illusions."], int: ["You went upstairs and could not remember why."] }[k]) + " " + STAT_WORD[k] + " is " + g + " now.", "b"); });
  if (c.age >= 40 && c.age % 2 === 0 && c.stats.int != null) c.stats.int = cl(c.stats.int + 1);
  if (c.age >= 50 && !c.rogue) c.standing = cl(c.standing + 1);
  if (L && [35, 50, 65].includes(c.age)) P(L, AGE_STAGES[ageStage(c)], "n");
  /* people remember the scars */
  const vis = (c.injuries || []).filter((x) => ["eye", "scar", "arm", "leg"].includes(x.id));
  if (L && vis.length && roll(6)) { const I = INJURIES.find((y) => y.id === pick(vis).id); if (I) P(L, I.seen, "n"); }
  /* the wounds of a hard year do not all heal */
  if (c.health <= 35 && c.age >= 14 && unlucky(c, Math.round((40 - c.health) / 2) + 6)) injure(c, L, "It happened this year, and the year did not give it back.");
}


/* ---- the life after ---- */
export const RETIREMENTS = [
  { id: "teacher", n: "Teach at the Academy", d: "You teach a class of twenty, and your own family can come by after lessons.", income: 40000 },
  { id: "shop", n: "Open a shop", d: "You sell tea and tools, and you hear what people talk about.", income: 70000 },
  { id: "elder", n: "Sit as a clan elder", d: "You sit in the clan's council and have a vote.", income: 30000, need: (c) => c.clan !== "Civilian-born" },
  { id: "advisor", n: "Advise the Kage's office", d: "You are asked when something important is decided.", income: 60000, need: (c) => c.standing >= 55 && !c.rogue },
  { id: "farm", n: "Farm", d: "You grow rice outside the walls and keep away from politics.", income: 20000 },
  { id: "research", n: "Research", d: "You write down everything that you learned on missions.", income: 30000 },
];

export function retireLife(c, L, id) {
  const R = RETIREMENTS.find((x) => x.id === id); if (!R || c.retiredLife || c.age < 35 || c.rogue) return;
  if (R.need && !R.need(c)) return;
  c.retiredLife = { id, since: c.year, rank: c.rankName };
  chron(c, { cat: "villages", line: c.name, txt: c.name + " retires from active duty to " + R.n.toLowerCase().replace(/^./, (x) => x) + "." });
  P(L, "You retired and gave your headband back, and the Kage's office told you to keep it. " + R.d, "e");
}

export function retiredTick(c, L) {
  const r = c.retiredLife; if (!r) return;
  const R = RETIREMENTS.find((x) => x.id === r.id) || RETIREMENTS[0];
  c.ryo += R.income;
  if (!L) return;
  const studs = (c.formerStudents || []).filter((s) => !s.dead && !s.rogue);
  if (studs.length && roll(14)) { const st = pick(studs); P(L, st.name + " visited you this year and stayed for dinner, only because they wanted to see you.", "g"); if (st.rel != null) st.rel = cl(st.rel + 5); }
  if (roll(10) && !c.rogue) { c.standing = cl(c.standing + 2); P(L, "The village asked your advice on " + pick(["a border dispute", "a promotion", "the exam proctors", "a clan quarrel", "a missing-nin they are not sure about"]) + ", and followed about half of it.", "n"); }
  if (r.id === "research" && lucky(c, 20)) { const o = studyableJutsu(c); if (o && o.length) learn(c, L, pick(o), "Writing it all down properly, you finally understood a technique you had only ever watched."); }
  if (r.id === "teacher" && roll(10)) P(L, "One of the children in your class at the Academy is extremely talented. You have only seen that once before, thirty years ago.", "g");
  /* one last crisis */
  if (c.age >= 60 && !c.lastCall && !c.dilemma && roll(9)) { c.lastCall = c.year; c.dilemma = "lastcall"; }
}


/* ---- work that is not fighting ---- */
export const CAREERS = [
  { id: "teacher", n: "Academy teacher", d: "Twenty children a year, and one of them will matter.", need: (c) => c.rank >= 3 && !c.rogue, needTxt: "Chunin, with a village" },
  { id: "medic", n: "Medic-nin", d: "Hospital shifts between missions. Treatment costs you half.", need: (c) => (c.jutsu || []).some((j) => MOVES[j] && MOVES[j].kind === "heal") || c.stats.con >= 60, needTxt: "A healing technique, or Control at A" },
  { id: "smith", n: "Weaponsmith", d: "Steel that holds, sold to people who will need it to.", need: (c) => c.stats.str >= 45, needTxt: "Strength at B" },
  { id: "research", n: "Researcher", d: "Techniques, taken apart and written up.", need: (c) => c.stats.int >= 60, needTxt: "Intellect at A" },
  { id: "interrogator", n: "Interrogator", d: "Torture and Interrogation. The ones who break, and the ones who make them.", need: (c) => c.stats.int >= 45 && !c.rogue && c.rank >= 3, needTxt: "Intellect at B, Chunin, with a village" },
  { id: "intel", n: "Intelligence officer", d: "What other villages do not want known, and what your own village does not want said.", need: (c) => c.stats.int >= 45 && c.rank >= 4 && !c.rogue, needTxt: "Intellect at B, Jonin, with a village" },
  { id: "diplomat", n: "Diplomat", d: "The talks that happen so the fighting does not.", need: (c) => c.stats.int >= 45 && c.standing >= 55 && !c.rogue, needTxt: "Intellect at B, standing 55, with a village" },
  { id: "archivist", n: "Archivist", d: "The records nobody reads until everybody needs them.", need: (c) => c.stats.int >= 45 && !c.rogue, needTxt: "Intellect at B, with a village" },
  { id: "admin", n: "Mission administrator", d: "The desk that decides who goes where. Everybody is nice to you.", need: (c) => c.rank >= 3 && !c.rogue, needTxt: "Chunin, with a village" },
  { id: "journalist", n: "Journalist for the Shinobi Times", d: "What happened, printed, whether anybody likes it or not.", need: (c) => c.stats.int >= 30, needTxt: "Intellect at C" },
];

export const CAREER_LEVELS = ["Apprentice", "Journeyman", "Master"];

export function careerLevel(k) { return (k.xp || 0) >= 10 ? 2 : (k.xp || 0) >= 4 ? 1 : 0; }

export function careerWork(c, L) {
  const k = c.career; if (!k) return;
  const Cd = CAREERS.find((x) => x.id === k.id); if (!Cd) return;
  const lv0 = careerLevel(k);
  k.xp = (k.xp || 0) + 1;
  const lv = careerLevel(k);
  const pay = Math.round((25000 + lv * 25000) * landPayMult(c));
  c.ryo += pay;
  const W = c.world || {};
  const out = {
    teacher: () => { c.standing = cl(c.standing + 2); c.stats.cha = cl(c.stats.cha + 1); return "A year of twenty children who all want to be Kage. You told them the truth about it, gently."; },
    medic: () => { c.stats.con = cl(c.stats.con + 2); c.health = cl(c.health + 10); if (W.lands && W.lands[c.village] && atWarWith(c, c.village).length) W.lands[c.village].pop += 1; return "Hospital shifts. " + rr(40, 180) + " people walked out who would have been carried."; },
    smith: () => { c.stats.str = cl(c.stats.str + 2); c.ryo += 40000; return "You made blades all year. A jonin came back to tell you one of them had held when it mattered."; },
    research: () => { c.stats.int = cl(c.stats.int + 2); if (lucky(c, 25)) { const o = studyableJutsu(c); if (o && o.length) learn(c, L, pick(o), "You took a technique apart on paper and put it back together in your hands."); } return "A year of research. Three papers, one of which somebody has actually read."; },
    interrogator: () => { c.stats.int = cl(c.stats.int + 2); c.darkDeeds = (c.darkDeeds || 0) + (roll(25) ? 1 : 0); if (c.bench) c.bench.fair = cl((c.bench.fair || 50) + 1); return "A year in the rooms under the Kage's office. You learned what people will say, and when."; },
    intel: () => { c.stats.int = cl(c.stats.int + 2); const hid = (c.chron || []).filter((x) => x.truth && !x.revealed && x.line !== c.name); if (hid.length && roll(35)) { const x = pick(hid); return "You found something in a dead drop: " + x.truth + ". The world was told " + (x.reported || "otherwise") + ". You have not decided who to tell."; } return "A year of other people's letters. Nothing you can talk about."; },
    diplomat: () => { c.stats.cha = cl(c.stats.cha + 2); const to = pick(((typeof ironNations === "function" ? ironNations(c) : []) || []).filter((v) => v !== c.village)); if (to && villageExists(c, c.village)) { W.calm = W.calm || {}; W.calm[pairKey(c.village, to)] = c.year + 5; return "A year of talks with " + vName2(to) + ". Nothing was signed. Nobody fought, either."; } return "A year of talks. Nothing was signed."; },
    archivist: () => { c.stats.int = cl(c.stats.int + 1); const lg = (c.chron || []).filter((x) => x.legend && !x.corrected); if (lg.length && roll(40)) { const x = pick(lg); x.corrected = c.year; return "You found the original record behind a legend: " + x.record + " The story still says otherwise, and always will."; } return "A year among the records. You found a treaty everybody had forgotten, and filed it where they will find it."; },
    admin: () => { c.standing = cl(c.standing + 2); c.ryo += 20000; return "A year at the mission desk. Everybody was very nice to you, and you know exactly why."; },
    journalist: () => { c.stats.int = cl(c.stats.int + 1); const hid = (c.chron || []).filter((x) => x.truth && !x.revealed && x.line !== c.name); if (hid.length && roll(25)) { const x = pick(hid); x.revealed = c.year; newsItem(c, "THE SHINOBI TIMES CAN REVEAL: " + cap(x.truth) + ". The account accepted at the time was false. (Reported by " + c.name + ".)", "THE COURTS", true); return "You printed it: " + x.truth + ". It is the biggest story you will ever write, and several people would like a word with you."; } newsItem(c, pick(["A long piece on the " + landOf(c.village) + "'s refugee camps, by " + c.name + ", has been read aloud in three council meetings.", c.name + " writes for the Times this month on the price of rice, and why it will not come down.", "An interview with a retired jonin, by " + c.name + ", has upset exactly the people it was meant to upset."]), "THE VILLAGES"); return "A year of deadlines. Your name was in the paper twelve times, and none of them for fighting."; },
  }[k.id] || (() => "A year of work.");
  P(L, Cd.n + ": " + out() + " +" + money(pay) + ".", "n");
  if (lv > lv0) { P(L, "You are a " + CAREER_LEVELS[lv] + " " + Cd.n.toLowerCase() + " now.", "e"); if (lv === 2) addTitle(c, "Master " + Cd.n); }
}


/* ---- mysteries nobody has solved for you ---- */
export const MYSTERIES = [
  { id: "vanish", t: "Three shinobi disappeared from the same village", truths: ["missing-nin", "kidnapping", "secret experiment", "Akatsuki recruitment", "rogue clan", "government cover-up"] },
  { id: "well", t: "A well in a border town was poisoned", truths: ["enemy saboteurs", "a clan settling a feud", "a merchant ruining a rival", "an accident being covered up"] },
  { id: "scroll", t: "A scroll vanished from the archive", truths: ["a missing-nin", "a council member", "the Akatsuki", "the archivist themselves"] },
  { id: "double", t: "A Kage was seen in two places on the same night", truths: ["a transformation technique", "a twin nobody knew about", "a shadow clone and a lie", "a genjutsu on the witnesses"] },
  { id: "patrol", t: "A patrol came back with one more person than it left with", truths: ["a spy", "a reanimated body", "a Zetsu clone", "a runaway child who followed them home"] },
  { id: "fire", t: "The records office burned", truths: ["an accident", "someone erasing a debt", "someone erasing a crime", "a council member erasing a vote"] },
];

export const CLUE_LINES = ["A witness who saw more than they said the first time.", "A ledger with a page cut out, and the page underneath still pressed with the writing.", "A footprint that belongs to nobody on the roster.", "A seal residue a sensor ninja can read.", "A receipt from somewhere nobody involved should have been.", "A lie that the second witness told the same way as the first, word for word."];

export function mysteryTick(c, L) {
  if (!c.cases) c.cases = [];
  const open = c.cases.filter((x) => !x.done && !x.cold);
  const inclined = c.career && ["interrogator", "intel", "journalist"].includes(c.career.id);
  if (open.length >= 2 || c.age < 16 || !roll(inclined ? 14 : c.anbu ? 9 : 5)) return;
  const M = pick(MYSTERIES.filter((m) => !open.some((x) => x.kind === m.id)));
  if (!M) return;
  const where = pick(VILLAGES.filter((v) => there(c, v.id))) || VILLAGES[0];
  const truth = pick(M.truths);
  const cs = { id: (c.caseNo = (c.caseNo || 0) + 1), kind: M.id, t: M.t, where: where.id, truth, options: M.truths.slice(), ruled: [], clues: [], year: c.year, done: null, by: c.name };
  caseBoard(cs);
  c.cases.push(cs);
  if (L) P(L, "You have been given a case to solve: " + M.t.toLowerCase() + ", in " + where.name + ". Nobody else wants it.", "n");
}

export function investigate(c, L, id) {
  const cs = (c.cases || []).find((x) => x.id === id && !x.done); if (!cs) return;
  caseBoard(cs);
  const ok = roll(cl(35 + c.stats.int * 0.5 + (c.career && ["interrogator", "intel"].includes(c.career.id) ? 15 : 0), 20, 92));
  if (!ok) { P(L, "You worked on the case for a season and found nothing new. Somebody is hiding their tracks well.", "n"); return; }
  const wrong = cs.options.filter((o) => o !== cs.truth && !cs.ruled.includes(o));
  const ci = R(CLUE_LINES.length);
  cs.clues.push(CLUE_LINES[ci]);
  const cl2 = cs.clues[cs.clues.length - 1];
  const src = CLUE_SRC[ci] || "Personal observation";
  /* not every lead is solid: some point somewhere and prove nothing yet */
  if (wrong.length > 1 && roll(25)) { const hint = pick(cs.options.filter((o) => !cs.ruled.includes(o))); cs.ev.push({ t: cl2 + " It seems to point at " + hint + ".", s: "?", o: hint, src }); P(L, "You have found a lead: " + cl2 + " It seems to point at " + hint + ", but it does not prove anything yet.", "n"); return; }
  if (wrong.length) { const w = pick(wrong); cs.ruled.push(w); cs.ev.push({ t: cl2 + " It rules out " + w + ".", s: "✗", o: w, src }); P(L, "You have found a clue: " + cl2 + " It rules out " + w + ".", "g"); }
  else { cs.ev.push({ t: cl2 + " Only " + cs.truth + " is left standing.", s: "✓", o: cs.truth, src }); P(L, "You have found a clue: " + cl2 + " Now there is only one explanation left.", "g"); }
}

export function closeCase(c, L, id, how, guess) {
  const cs = (c.cases || []).find((x) => x.id === id && !x.done); if (!cs) return;
  cs.done = c.year; cs.how = how; cs.guess = guess;
  const right = guess === cs.truth;
  const where = vName2(cs.where);
  if (how === "expose") {
    if (right) {
      c.standing = cl(c.standing + (cs.truth === "government cover-up" || /council/.test(cs.truth) ? -6 : 8));
      chron(c, { cat: "courts", line: c.name, big: true, txt: c.name + " exposes the truth of " + cs.t.toLowerCase() + " in " + where + ": " + cs.truth + "." });
      newsItem(c, cs.t + " in " + where + ": " + c.name + " has made public that it was " + cs.truth + ".", "THE COURTS", true);
      if (/missing-nin|kidnapping|rogue/.test(cs.truth)) bookName(c, { name: freshName(c, null), rank: "Missing-nin", tier: "B", why: cs.t.toLowerCase(), by: c.name, pw: rr(50, 72) });
      if (/experiment/.test(cs.truth) && c.iron && c.iron.seated && typeof buildIronCase === "function") { const k = buildIronCase(c, { kind: "lab" }); if (k) c.iron.docket.push(k); }
      P(L, "You told everybody what really happened: " + cs.truth + ". " + (/cover-up|council/.test(cs.truth) ? "The Kage's office is angry with you because of it." : "You were right, and people believe you."), "e");
    } else {
      c.standing = cl(c.standing - 10);
      chron(c, { cat: "courts", line: c.name, txt: c.name + " publicly blames " + guess + " for " + cs.t.toLowerCase() + " in " + where + ". It was " + cs.truth + "." , truth: "it was " + cs.truth, reported: "it was " + guess, revealed: false });
      P(L, "You said in public that it was " + guess + ", and you were wrong. It will come out sooner or later.", "b");
    }
  } else if (how === "report") {
    c.standing = cl(c.standing + (right ? 4 : -2));
    P(L, right ? "You told the ANBU in secret. They thanked you, and you may never talk about it." : "You told the ANBU in secret. They looked into it and think that you are wrong.", right ? "g" : "n");
  } else {
    c.ryo += 90000; c.darkDeeds = (c.darkDeeds || 0) + 1;
    chron(c, { cat: "courts", line: c.name, txt: cs.t + " in " + where + " is never solved.", truth: "it was " + cs.truth + ", and " + c.name + " buried it for money", reported: "an unsolved case", revealed: false });
    P(L, "You closed the case without telling anybody what you know. Somebody paid you for that.", "b");
  }
}


/* ---- the named people of the world, living ---- */
export const CANON_SPOUSES = { naruto: "Hinata Hyuga", hinata: "Naruto Uzumaki", sasuke: "Sakura Haruno", sakura: "Sasuke Uchiha", shikamaru: "Temari", temari: "Shikamaru Nara", minato: "Kushina Uzumaki", hashirama: "Mito Uzumaki", mito: "Hashirama Senju", ino: "Sai", choji: "Karui" };

export const LIFE_EVENTS = [
  (n) => "took a squad of genin, and lost none of them",
  (n) => "was wounded on the border and walked home on it",
  (n) => "argued in council against " + pick(["a border war", "a new tax on missions", "the Root budget", "sending children to the front"]) + ", and lost the vote",
  (n) => "trained alone in the mountains for most of a year",
  (n) => "turned down a promotion",
  (n) => "fell out with an old teammate over something neither will talk about",
  (n) => "saved a village nobody had heard of and never mentioned it",
  (n) => "was offered a place in " + pick(["the Red Rope Company", "the Paper Lantern Network", "the Fire Temple", "the Bounty Stations"]) + " and said no",
  (n) => "wrote a technique down properly for the first time",
  (n) => "spent a season in hospital and came out quieter",
  (n) => "took in a war orphan",
  (n) => "said something at a funeral that people still repeat",
];

export function namedLivesTick(c) {
  if (!c.lives) c.lives = {};
  const pool = (c.roster || []).filter((id) => NAMED[id] && !isDead(c, id) && !isPlayerNamed(c, id) && !AGELESS.includes(id));
  pool.forEach((id) => {
    const age = livingAge(c, id);
    /* nobody has a life story before they are old enough to be in one */
    if (age != null && age < 13) return;
    const L2 = c.lives[id] || (c.lives[id] = []);
    if (L2.length >= 14) L2.shift();
    if (age != null && CANON_SPOUSES[id] && age >= 24 && !L2.some((x) => x.k === "wed") && roll(8)) { L2.push({ y: c.year, k: "wed", t: "married " + CANON_SPOUSES[id] }); return; }
    if (!roll(6)) return;
    L2.push({ y: c.year, t: pick(LIFE_EVENTS)(NAMED[id].name) });
  });
}

export function wholeLifeTick(c, L) {
  [agingTick, retiredTick, mysteryTick, namedLivesTick].forEach((fn) => safeTick(fn, c, L));
}
