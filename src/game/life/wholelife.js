/* Wounds, aging, retirement, careers, mysteries */
import "../world/organizations.js"; /* load order: keep this line first */
import { MOVES } from "../data/jutsu.js";
import { NAMED, newsItem } from "../data/shinobi.js";
import { here } from "../world/figures.js";
import { chron } from "../world/chronicle.js";
import { landPayMult } from "../world/lands.js";
import { safeTick, studyableJutsu } from "../world/organizations.js";
import { addTitle } from "../world/kagelines.js";
import "../world/incidents.js";
import { P, cl, learn, money, pick, roll } from "../core/helpers.js";
import { scarOn } from "../data/looks.js";
import { aging } from "../core/growth.js";
import { lucky, unlucky } from "../core/luck.js";
import { ask } from "../systems/registry.js";

/* ============================ A WHOLE LIFE ============================
   Wounds that stay, a body that ages, a life after the headband, work that
   is not fighting, mysteries that are not handed to you solved, and the
   named people of the world living lives of their own whether or not you
   are there to see them. */

/* ---- wounds that stay ---- */
export const INJURIES = [
  { id: "eye", n: "Lost the left eye", fx: { gen: -6, spd: -2 }, heal: "prosthetic", seen: "Strangers look at the eye first, and only then at you.", line: "You have lost your left eye. The medics could only close the wound." },
  { id: "arm", n: "Damaged sword arm", fx: { tai: -8, str: -6 }, heal: "prosthetic", seen: "You shake hands with the left one now.", line: "The tendons in your right arm were cut. You can hold a cup with that hand, but you cannot make a tight fist anymore." },
  { id: "chakra", n: "Chronic chakra damage", fx: { cha: -10, nin: -4 }, heal: "medic", seen: "By the evening you have hardly any chakra left, and so you train in the morning.", line: "Some of your chakra pathways are torn and have not grown together again. You have less chakra now." },
  { id: "scar", n: "A scar across the face", fx: { cha: 4 }, heal: null, seen: "Children stare at the scar, and ask you whether it hurt.", line: "A blade cut you across the face, a finger away from the eye. There will be a scar." },
  { id: "hearing", n: "Hearing loss", fx: { int: -3, spd: -2 }, heal: "medic", seen: "You look at people's mouths when they talk, so that you understand them.", line: "An explosion next to you has taken most of the hearing in one ear, and there is a ringing in it." },
  { id: "leg", n: "A bad leg", fx: { spd: -8 }, heal: "prosthetic", seen: "You take the stairs one at a time.", line: "Your leg was broken and has healed crooked. You can walk on it, but running hurts." },
  /* only: it does not happen by chance. This one is left by the eighth Gate (systems/toll.js) */
  { id: "gate", only: 1, n: "Burned by the eighth Gate", fx: { spd: -16, tai: -10, str: -10 }, heal: "medic", seen: "You sit down after every flight of stairs. Nobody who knows why says a word about it.", line: "Every muscle in your legs and your back is burned, and you have to learn to walk again." },
  { id: "lungs", n: "Scarred lungs", fx: { con: -6 }, heal: "medic", seen: "On cold mornings you stand still for a while, until you can breathe properly.", line: "You breathed in poisoned smoke, and it has scarred your lungs. You are out of breath after every hill now." },
];

export function injure(c, L, why) {
  if (!c.injuries) c.injuries = [];
  const have = c.injuries.map((x) => x.id);
  const I = pick(INJURIES.filter((x) => !x.only && !have.includes(x.id)));
  if (!I) return;
  Object.entries(I.fx).forEach(([k, v]) => { if (c.stats[k] != null) c.stats[k] = cl(c.stats[k] + v); });
  c.injuries.push({ id: I.id, y: c.year, treated: null }); scarOn(c, I.id);
  if (L) P(L, I.line + (why ? " " + why : ""), "b");
  chron(c, { cat: "villages", line: c.name, txt: c.name + " was badly wounded, and it has not healed completely: " + I.n.toLowerCase() + "." });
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
  if (!ok) { P(L, "You paid " + money(price) + " for three months of treatment, and it did not help. The medic apologized.", "b"); return; }
  x.treated = c.year;
  Object.entries(I.fx).forEach(([k, v]) => { if (v < 0 && c.stats[k] != null) c.stats[k] = cl(c.stats[k] - Math.round(v * (x.half ? 0.3 : 0.7))); });
  P(L, how === "prosthetic" ? "You have a prosthetic now. It is not the same as before, but after a year you hardly notice it." : "The medic treated you for a season, and it has healed almost completely.", "g");
}


/* ---- the years themselves ---- */
export function ageStage(c) { return c.age >= 65 ? "elder" : c.age >= 50 ? "veteran" : c.age >= 35 ? "seasoned" : c.age >= 18 ? "prime" : "young"; }

export const AGE_STAGES = {
  young: "Your body is still growing, and everything you train gets better quickly.",
  prime: "You are as fast and as strong as you will ever be.",
  seasoned: "You are still fast, and you know from experience what an opponent will do next.",
  veteran: "Your body has become slower. Your judgment has become better, and people listen when you speak.",
  elder: "Your body cannot do everything that you know anymore. You can still teach it to others.",
};

const STAT_WORD = { nin: "Ninjutsu", tai: "Taijutsu", gen: "Genjutsu", cha: "Chakra", con: "Control", spd: "Speed", str: "Strength", int: "Intellect" };
export function agingTick(c, L) {
  aging(c).forEach(([k, g]) => { if (L) P(L, pick({ tai: ["Your hands are a little slower than you are used to."], spd: ["Somebody younger was faster than you, and apologized for it."], str: ["You could not lift something that used to be easy for you."], nin: ["Big techniques make you tired now, and you are still tired the next morning."], cha: ["You ran out of chakra in a fight that would have been easy for you ten years ago."], con: ["Your hands shook while you were making seals."], gen: ["A child saw through one of your illusions."], int: ["You went upstairs and could not remember why."] }[k]) + " " + STAT_WORD[k] + " is " + g + " now.", "b"); });
  if (c.age >= 40 && c.age % 2 === 0 && c.stats.int != null) c.stats.int = cl(c.stats.int + 1);
  if (c.age >= 50 && !c.rogue) c.standing = cl(c.standing + 1);
  if (L && [35, 50, 65].includes(c.age)) P(L, AGE_STAGES[ageStage(c)], "n");
  /* people remember the scars */
  const vis = (c.injuries || []).filter((x) => ["eye", "scar", "arm", "leg"].includes(x.id));
  if (L && vis.length && roll(6)) { const I = INJURIES.find((y) => y.id === pick(vis).id); if (I) P(L, I.seen, "n"); }
  /* the wounds of a hard year do not all heal */
  if (c.health <= 35 && c.age >= 14 && unlucky(c, Math.round((40 - c.health) / 2) + 6)) injure(c, L);
}


/* ---- the life after ---- */
export const RETIREMENTS = [
  { id: "teacher", n: "Teach at the Academy", d: "You teach a class of twenty children, and you are at home in the evening.", income: 40000 },
  { id: "shop", n: "Open a shop", d: "You sell tea and tools, and you hear everything that people talk about.", income: 70000 },
  { id: "elder", n: "Become a clan elder", d: "You sit in the council of the clan and have a vote.", income: 30000, need: (c) => c.clan !== "Civilian-born" },
  { id: "advisor", n: "Advise the Kage's office", d: "You are asked before something important is decided.", income: 60000, need: (c) => c.standing >= 55 && !c.rogue },
  { id: "farm", n: "Become a farmer", d: "You grow rice outside the walls, and have nothing to do with politics.", income: 20000 },
  { id: "research", n: "Do research", d: "You write down everything that you have learned on missions, and test it.", income: 30000 },
];

export function retireLife(c, L, id) {
  const R = RETIREMENTS.find((x) => x.id === id); if (!R || c.retiredLife || c.age < 35 || c.rogue) return;
  if (R.need && !R.need(c)) return;
  c.retiredLife = { id, since: c.year, rank: c.rankName };
  chron(c, { cat: "villages", line: c.name, txt: c.name + " has given up active duty at " + c.age + ", to " + R.n.charAt(0).toLowerCase() + R.n.slice(1) + "." });
  P(L, "You have retired. You wanted to hand in your headband, and were told to keep it. " + R.d, "e");
}

export function retiredTick(c, L) {
  const r = c.retiredLife; if (!r) return;
  const R = RETIREMENTS.find((x) => x.id === r.id) || RETIREMENTS[0];
  c.ryo += R.income;
  if (!L) return;
  const studs = (c.formerStudents || []).filter((s) => !s.dead && !s.rogue);
  if (studs.length && roll(14)) { const st = pick(studs); P(L, st.name + " came to visit you, brought dried fish, and stayed until late.", "g"); if (st.rel != null) st.rel = cl(st.rel + 5); }
  if (roll(10) && !c.rogue) { c.standing = cl(c.standing + 2); P(L, "The Kage's office asked you for advice about " + pick(["a quarrel over a border", "a promotion", "the proctors for the exam", "two clans that do not talk to each other", "a missing-nin who wants to come home"]) + ", and did what you said.", "n"); }
  if (r.id === "research" && lucky(c, 20)) { const o = studyableJutsu(c); if (o && o.length) learn(c, L, pick(o), "While you were writing everything down, you understood how a technique works that you had only seen until now."); }
  if (r.id === "teacher" && roll(10)) P(L, "A girl in your class at the Academy learned in one morning what others need a month for. You have told her parents.", "g");
  /* one last crisis */
  if (c.age >= 60 && !c.lastCall && !c.dilemma && roll(9)) { c.lastCall = c.year; c.dilemma = "lastcall"; }
}


/* ---- work that is not fighting ---- */
export const CAREERS = [
  { id: "teacher", n: "Academy teacher", d: "You teach twenty children to read, to write and to throw a kunai.", need: (c) => c.rank >= 3 && !c.rogue, needTxt: "Chunin, with a village" },
  { id: "medic", n: "Medic-nin", d: "You work at the hospital between your missions. Treatment costs you half as much.", need: (c) => (c.jutsu || []).some((j) => MOVES[j] && MOVES[j].kind === "heal") || c.stats.con >= 60, needTxt: "A healing technique, or Control at A" },
  { id: "smith", n: "Weaponsmith", d: "You forge blades and sell them to other shinobi.", need: (c) => c.stats.str >= 45, needTxt: "Strength at B" },
  { id: "research", n: "Researcher", d: "You find out how techniques work. Now and then you learn one that way.", need: (c) => c.stats.int >= 60, needTxt: "Intellect at A" },
  { id: "interrogator", n: "Interrogator", d: "You question prisoners for the village. Not all of it is something you can tell at home.", need: (c) => c.stats.int >= 45 && !c.rogue && c.rank >= 3, needTxt: "Intellect at B, Chunin, with a village" },
  { id: "intel", n: "Intelligence officer", d: "You read reports and letters from other villages, and find out what was meant to stay secret.", need: (c) => c.stats.int >= 45 && c.rank >= 4 && !c.rogue, needTxt: "Intellect at B, Jonin, with a village" },
  { id: "diplomat", n: "Diplomat", d: "You talk to other villages, so that nobody has to fight.", need: (c) => c.stats.int >= 45 && c.standing >= 55 && !c.rogue, needTxt: "Intellect at B, standing 55, with a village" },
  { id: "archivist", n: "Archivist", d: "You look after the old records of the village, and correct what is wrong in them.", need: (c) => c.stats.int >= 45 && !c.rogue, needTxt: "Intellect at B, with a village" },
  { id: "admin", n: "Mission administrator", d: "You decide who goes on which mission.", need: (c) => c.rank >= 3 && !c.rogue, needTxt: "Chunin, with a village" },
  { id: "journalist", n: "Journalist for the Shinobi Times", d: "You write about what has happened. Sometimes you find out what was supposed to stay secret.", need: (c) => c.stats.int >= 30, needTxt: "Intellect at C" },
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
  /* a technique that has been written down step by step can be done afterward */
  if (k.id === "research" && lucky(c, 25)) { const o = studyableJutsu(c); if (o && o.length) learn(c, L, pick(o), "You wrote down every step of a technique, and then you could do it yourself."); }
  /* what happened at work, and to whom: systems/jobs.js */
  P(L, Cd.n + ": " + (ask("jobYear", c, L, k) || "You worked all year.") + " +" + money(pay) + ".", "n");
  if (lv > lv0) { P(L, "You are a " + CAREER_LEVELS[lv] + " " + Cd.n.toLowerCase() + " now.", "e"); if (lv === 2) addTitle(c, "Master " + Cd.n); }
}


/* ---- the named people of the world, living ---- */
export const CANON_SPOUSES = { naruto: "Hinata Hyuga", hinata: "Naruto Uzumaki", sasuke: "Sakura Haruno", sakura: "Sasuke Uchiha", shikamaru: "Temari", temari: "Shikamaru Nara", minato: "Kushina Uzumaki", hashirama: "Mito Uzumaki", mito: "Hashirama Senju", ino: "Sai", choji: "Karui" };

/* what the stories tell of them: whom they married, and when. Everything else about them is in the chronicle, because it has happened */
const WED = { hashirama: 891, minato: 978, naruto: 1002, shikamaru: 1003, sasuke: 1003, ino: 1003, choji: 1003 }, PAIR = { hashirama: "mito", naruto: "hinata", shikamaru: "temari", sasuke: "sakura" };
export function namedLivesTick(c) {
  if (!c.lives) c.lives = {}; const put = (id, t) => { const l = c.lives[id] || (c.lives[id] = []); if (!l.some((x) => x.k === "wed")) l.push({ y: c.year, k: "wed", t: "married " + t }); };
  Object.entries(WED).forEach(([id, y]) => { if (c.year !== y || !here(c, id) || (c.spouse && [NAMED[id].name, CANON_SPOUSES[id]].includes(c.spouse.name))) return; const o = PAIR[id]; if (o && !here(c, o)) return; put(id, CANON_SPOUSES[id]); if (o) put(o, NAMED[id].name); newsItem(c, NAMED[id].name + " and " + CANON_SPOUSES[id] + " have married.", "THE VILLAGES"); });
}

export function wholeLifeTick(c, L) {
  [agingTick, retiredTick, namedLivesTick].forEach((fn) => safeTick(fn, c, L));
}
