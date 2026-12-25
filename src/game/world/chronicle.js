/* The Chronicle, echoes, legends, family lines */
import { lift, studentAge } from "../core/grown.js";
import "../law/scales.js"; /* load order: keep this line first */
import { ask } from "../systems/registry.js";
import { wovenFor } from "../data/looks.js";
import { tidy } from "../core/text.js";
import { CLANS, VILLAGES } from "../data/villages.js";
import { NAMED, NAMED_ID_BY_NAME, freshName, newsItem } from "../data/shinobi.js";
import { buildIronCase, ironNations, treatyHolds } from "../law/scales.js";
import { safeTick } from "./organisations.js";
import { chronSubjects } from "./consequences.js";
import { kageDecide, remember, rememberVillage } from "./memory.js";
import { commandDoctrine } from "../war/warroom.js";
import { GREAT_WARS, VILLAGE_FOUNDED, cap, villageExists } from "./kagelines.js";
import { vName2 } from "./incidents.js";
import { ORDINALS } from "./village.js";
import { P, cl, pick, power, roll, rr } from "../core/helpers.js";
import { bookName } from "../powers/arts.js";



/* ============================ THE CHRONICLE ============================
   Every system in the game already wrote history somewhere: the Times, the
   Histories, the Records, the Book of Precedent, the Record of the Arbiter.
   None of them knew about each other, and none of them outlived the character
   who read them. The Chronicle is the one history of this save. It runs
   across generations, it remembers what caused what, it knows when the paper
   got it wrong, and it lets the stories people tell drift away from what
   actually happened. */
export const CHRON_CAT = { OBITUARIES: "deaths", WAR: "war", "THE COURTS": "courts", "BINGO BOOK": "outlaws", "THE BEASTS": "beasts", "THE VILLAGES": "villages" };

export const CHRON_BROWSE = [["cat", "Category"], ["dec", "Year"], ["era", "Era"], ["w", "War"], ["v", "Village"], ["p", "Person"], ["cl", "Clan"], ["o", "Organisation"], ["court", "Court cases"]];

export const CHRON_CATS = [["all", "Everything"], ["line", "Your line"], ["war", "Wars"], ["courts", "Courts & law"], ["deaths", "Deaths"], ["outlaws", "Outlaws"], ["beasts", "Beasts"], ["villages", "Villages"], ["people", "People"], ["legend", "Legends"]];

/* some epithets are names ("the Red Fang") and some only finish one ("of the Akatsuki") */
export const calledBy = (name, ep) => (!ep ? name : /^(of|from|who) /.test(ep) ? name + " " + ep : ep);

export function chron(c, e) {
  if (!c || !e || !e.txt) return null;
  if (!c.chron) c.chron = [];
  e = { ...e, txt: tidy(e.txt) };
  const y = e.y != null ? e.y : c.year;
  const dup = c.chron.find((x) => x.txt === e.txt && x.y === y);
  if (dup) { if (e.line && !dup.line) dup.line = e.line; return dup.id; }
  c.chronNo = (c.chronNo || 0) + 1;
  c.chron.push({ id: c.chronNo, y, cat: e.cat || "villages", txt: e.txt, cause: e.cause || null, line: e.line || null,
    reported: e.reported || null, truth: e.truth || null, revealed: e.truth ? !!e.revealed : true, legend: null, record: null, kind: e.kind || null, big: !!e.big,
    subj: typeof chronSubjects === "function" ? chronSubjects(c, e.txt, y) : null });
  if (c.chron.length > 900) {
    /* forget the small things first; what the family did and what shook the world stays */
    const i = c.chron.findIndex((x) => !x.big && !x.line && !x.cause);
    c.chron.splice(i >= 0 ? i : 0, 1);
  }
  return c.chronNo;
}

export const chronById = (c, id) => (c.chron || []).find((x) => x.id === id) || null;

/* the first thing the world heard, before it knew better */
export function chronSeed(c) {
  if (c.chronSeeded) return;
  c.chronSeeded = true;
  Object.entries(VILLAGE_FOUNDED).sort((a, b) => a[1] - b[1]).forEach(([vid, y]) => {
    const v = VILLAGES.find((x) => x.id === vid);
    if (v && y <= c.year) chron(c, { y, cat: "villages", txt: v.name + " is founded" + (v.land ? " in the " + v.land : "") + ".", kind: "canon", big: true });
  });
  GREAT_WARS.forEach((g) => {
    if (g.from <= c.year) chron(c, { y: g.from, cat: "war", txt: "The " + (ORDINALS[g.no - 1] || "") + " Great Ninja War begins, over " + g.over + ".", kind: "canon", big: true });
    if (g.to && g.to < c.year) chron(c, { y: g.to, cat: "war", txt: "The " + (ORDINALS[g.no - 1] || "") + " Great Ninja War ends.", kind: "canon", big: true });
  });
}


/* ---- consequences that arrive years after the thing that caused them ---- */
export function echo(c, kind, inYears, data) { c.echoes = (c.echoes || []).concat([{ kind, due: c.year + inYears, at: c.year, ...(data || {}) }]); }

export const yrsAgo = (c, y) => { const n = c.year - y; return n === 1 ? "a year ago" : n + " years ago"; };

/* is somebody a person this life descends from */
export const isAncestor = (c, name) => !!name && ((c.lineage || []).some((h) => h.name === name) || (c.ancestors || []).some((a) => a.name === name));

export function relOf(c, name) {
  const anc = (c.ancestors || []).slice().reverse();
  const i = anc.findIndex((a) => a.name === name);
  if (i < 0) return name === c.name ? "you" : null;
  const g = anc[i].gender === "f";
  return i === 0 ? (g ? "mother" : "father") : i === 1 ? (g ? "grandmother" : "grandfather") : "great-" + "great-".repeat(Math.max(0, i - 2)) + (g ? "grandmother" : "grandfather");
}

export function echoTick(c, L) {
  const due = (c.echoes || []).filter((e) => c.year >= e.due);
  if (!due.length) return;
  c.echoes = (c.echoes || []).filter((e) => c.year < e.due);
  due.forEach((e) => { try { (ECHOES[e.kind] || (() => {}))(c, L, e); } catch (err) { /* a broken echo must never stop the year */ } });
}

export const ECHOES = {
  /* a Kage killed: the seat, the border, the memory, the argument */
  kageTension: (c, L, e) => {
    if (!e.killerVid || !villageExists(c, e.vid) || !villageExists(c, e.killerVid) || e.killerVid === e.vid) return;
    const id = chron(c, { cat: "war", cause: e.root, txt: "Ten years after the killing of " + e.name + ", the border between " + vName2(e.vid) + " and " + vName2(e.killerVid) + " is still patrolled twice as heavily as any other.", big: false });
    newsItem(c, "Border posts between " + vName2(e.vid) + " and " + vName2(e.killerVid) + " have been doubled again. Nobody on either side needs to be told why; it has been ten years since " + e.name + ".", "WAR");
    const W = c.world;
    if (W && W.wars && roll(30) && !W.wars.some((w) => w.years > 0 && [w.a, w.b].includes(e.vid) && [w.a, w.b].includes(e.killerVid)) && !treatyHolds(c, L, e.vid, e.killerVid)) {
      W.wars.push({ a: e.vid, b: e.killerVid, years: rr(2, 4), great: false, no: 0 });
      chron(c, { cat: "war", cause: id, txt: vName2(e.vid) + " goes to war with " + vName2(e.killerVid) + ", a decade late, over the death of " + e.name + ".", big: true });
      kageDecide(c, e.vid, "declared", "declared war on " + vName2(e.killerVid) + " over the death of " + e.name);
      newsItem(c, vName2(e.vid) + " has declared on " + vName2(e.killerVid) + ". The declaration names " + e.name + ", killed ten years ago.", "WAR", true);
    }
  },
  kageMemory: (c, L, e) => {
    chron(c, { cat: "villages", cause: e.root, txt: "Twenty years on, " + vName2(e.vid) + " still lowers its flags on the day " + e.name + " was killed." });
    if (e.killer && isAncestor(c, e.killer) && L) P(L, "It is twenty years since your " + relOf(c, e.killer) + " killed " + e.name + ". An old man in " + vName2(e.vid) + " recognised your face in the market and did not say anything.", "n");
    else if (e.killer === c.name && L) P(L, "It is twenty years since you killed " + e.name + ". Somebody left flowers at the place it happened. They left them facing your village.", "n");
  },
  kageHistorians: (c, L, e) => {
    const id = chron(c, { cat: "villages", cause: e.root, kind: "historians", big: true,
      txt: "Historians still disagree over whether the killing of " + e.name + " prevented a war or started three." });
    newsItem(c, "Fifty years after the death of " + e.name + ", a history published in " + pick(ironNationsOr(c)) + " argues that the killing prevented a war. A reply published the following week argues it started three.", "THE COURTS");
    if (e.killer && isAncestor(c, e.killer) && L) P(L, "A historian wrote to ask what your family remembers of " + e.killer + ". You were not sure what to tell them.", "n");
    return id;
  },
  /* a lie the paper printed, and the day it stopped being one */
  truth: (c, L, e) => {
    const x = chronById(c, e.entry); if (!x || x.revealed) return;
    x.revealed = c.year;
    chron(c, { cat: x.cat, cause: x.id, line: x.line, big: true, txt: "The truth comes out: " + x.truth + ". The world had been told " + (x.reported || "something else") + " for " + (c.year - x.y) + " years." });
    newsItem(c, "NEW EVIDENCE: " + cap(x.truth) + ", " + (c.year - x.y) + " years ago. The account the villages accepted at the time was wrong.", "THE COURTS", true);
    if (x.line === c.name && L) { P(L, "It came out. " + cap(x.truth) + ", and everybody knows now. " + (c.rogue ? "The Bingo Book was updated by the afternoon." : "The Kage's office asked you to come in and explain."), "b"); if (c.rogue) c.infamy = cl(c.infamy + 10); else c.standing = cl(c.standing - 10); }
    else if (x.line && isAncestor(c, x.line) && L) { P(L, "It came out: " + x.truth + ". That was your " + relOf(c, x.line) + ". People look at you differently this week, and you understand why.", "b"); c.standing = cl(c.standing - 4); }
  },
  /* the legend outgrows the person */
  legend: (c, L, e) => {
    const a = (c.ancestors || []).find((x) => x.name === e.name); if (!a) return;
    const x = chronById(c, e.entry); if (!x) return;
    x.legend = legendOf(a); x.record = recordLine(a);
    a.legend = x.legend;
    chron(c, { cat: "legend", cause: x.id, line: a.name, big: true, txt: "The legend of " + calledBy(a.name, a.epithet) + " is being told in " + (a.village || "the villages") + ": " + x.legend });
    deed(c, L, "legendgrew", a.name);
    if (L) P(L, "Children in " + (a.village || "the village") + " are telling a story about your " + (relOf(c, a.name) || "ancestor") + ". It is mostly not true. " + x.legend, "n");
  },
  /* a treaty, a generation later */
  treaty: (c, L, e) => {
    const I = c.iron; const t = I && (I.treaties || []).find((x) => x.name === e.name && !x.broken);
    if (!t || !villageExists(c, t.a) || !villageExists(c, t.b)) return;
    const who = roll(50) ? t.a : t.b;
    const id = chron(c, { cat: "courts", cause: e.root, big: true, txt: vName2(who) + " challenges " + t.name + ", " + (c.year - t.year === 1 ? "a year" : (c.year - t.year) + " years") + " after it was signed at Tetsu." });
    kageDecide(c, who, "rejected", "challenged " + t.name);
    rememberVillage(c, who, "We challenged " + t.name, -1);
    newsItem(c, vName2(who) + " is challenging " + t.name + ", signed " + yrsAgo(c, t.year) + " at Tetsu. Its envoy says the treaty was written for a world that no longer exists.", "THE COURTS", true);
    if (e.author && e.author !== c.name && isAncestor(c, e.author) && !c.dilemma && c.age >= 14) {
      c.dilemma = "treatychallenge"; c.dilemmaCtx = { name: t.name, who, author: e.author, root: id };
    } else if (e.author === c.name && !c.dilemma) {
      c.dilemma = "treatychallenge"; c.dilemmaCtx = { name: t.name, who, author: c.name, root: id };
    } else if (roll(40)) {
      t.broken = c.year;
      chron(c, { cat: "courts", cause: id, big: true, txt: "THE TREATY COLLAPSES. " + t.name + " is abandoned by " + vName2(who) + "." });
      newsItem(c, "THE TREATY COLLAPSES. " + t.name + ", signed " + yrsAgo(c, t.year) + ", has been abandoned by " + vName2(who) + ".", "THE COURTS", true);
    }
  },
  warEnded: (c, L, e) => {
    chron(c, { cat: "war", cause: e.root, txt: "A monument goes up on the line where " + vName2(e.a) + " and " + vName2(e.b) + " stood down " + (c.year - e.at) + " years ago." + (e.by ? " The inscription names the Arbiter, " + e.by + "." : "") });
    if (e.by && isAncestor(c, e.by) && L) P(L, "There is a monument now where " + vName2(e.a) + " and " + vName2(e.b) + " stopped fighting. Your " + relOf(c, e.by) + "'s name is on it. Somebody has already chipped a letter off.", "g");
  },
  accord: (c, L, e) => {
    const ok = roll(60);
    chron(c, { cat: "courts", cause: e.root, big: !ok, txt: ok ? e.name + " turns thirty. It has been kept, mostly, which is more than most laws manage." : e.name + " turns thirty, and " + pick(ironNationsOr(c)) + " is accused of breaking it." });
  },
  annexed: (c, L, e) => {
    chron(c, { cat: "villages", cause: e.root, big: true, txt: "Twenty years after " + e.name + " was annexed, an independence movement is meeting openly in its old academy." });
    newsItem(c, "Twenty years after " + e.name + " was annexed, its former shinobi are meeting openly again. Nobody has decided yet whether to stop them.", "THE VILLAGES");
  },
  razed: (c, L, e) => {
    chron(c, { cat: "villages", cause: e.root, txt: "The survivors of " + e.name + ", burned " + (c.year - e.at) + " years ago, have founded a settlement of their own in the hills. They do not use the old name." });
    newsItem(c, "Refugees from the burning of " + e.name + " have established a new settlement. Its council has sent no envoys to anybody.", "THE VILLAGES");
  },
  missionWar: (c, L, e) => {
    if (!villageExists(c, e.a) || !villageExists(c, e.b)) return;
    const W = c.world; if (!W || !W.wars) return;
    if (W.wars.some((w) => w.years > 0 && [w.a, w.b].includes(e.a) && [w.a, w.b].includes(e.b))) return;
    if (!roll(60) || treatyHolds(c, L, e.a, e.b)) { chron(c, { cat: "war", cause: e.root, txt: "Talks between " + vName2(e.a) + " and " + vName2(e.b) + " never resumed after the envoy's death, but nobody declared anything either." }); return; }
    const involved = e.a === c.village || e.b === c.village;
    if (involved) { chron(c, { cat: "war", cause: e.root, big: true, line: e.by || null, txt: "Tensions between " + vName2(e.a) + " and " + vName2(e.b) + " sharpen after the envoy's death, and both sides mobilise." }); return; }
    W.wars.push({ a: e.a, b: e.b, years: rr(2, 4), great: false, no: 0 });
    chron(c, { cat: "war", cause: e.root, big: true, line: e.by || null, txt: vName2(e.a) + " and " + vName2(e.b) + " go to war six months after the envoy's death." });
    newsItem(c, vName2(e.a) + " and " + vName2(e.b) + " are at war. The declaration names the envoy killed on the road last year.", "WAR", true);
  },
  studentTech: (c, L, e) => {
    const st = (c.formerStudents || []).concat(c.lineStudents || []).find((s) => s.name === e.student);
    if (!st || st.dead) return;
    st.passed = true;
    chron(c, { cat: "villages", cause: e.root, line: e.teacher, txt: e.student + " teaches " + e.tech + " to a cell of their own. " + e.teacher + " taught it to them." });
    if (e.teacher === c.name && L) P(L, e.student + " has taught " + e.tech + " to their own students. It is the version you taught them, with the thing you always got wrong fixed.", "g");
    else if (isAncestor(c, e.teacher) && L) P(L, e.student + ", who learned " + e.tech + " from your " + relOf(c, e.teacher) + ", is teaching it to a new cell. The line runs through people who are not your blood too.", "g");
    deed(c, L, "longshadow", e.teacher);
  },
};

export const ironNationsOr = (c) => { const n = typeof ironNations === "function" ? ironNations(c) : []; return (n.length ? n : ["konoha"]).map(vName2); };

export function legendOf(a) {
  const nm = calledBy(a.name, a.epithet);
  if (a.tags.includes("arbiter")) return "They say " + nm + " sat in judgment of the five nations for forty years and was never once wrong.";
  if (a.tags.includes("kage")) return "They say " + nm + " was offered the hat three times and refused it twice, and only took it the third time to stop a war.";
  if (a.tags.includes("akatsuki") || a.tags.includes("criminal")) return "Mothers in " + (a.village || "the village") + " still tell children that " + nm + " will take them if they stay out after dark.";
  if ((a.kills || 0) >= 10) return "According to popular tradition, " + nm + " single-handedly defeated " + Math.max(100, Math.round(a.kills * rr(12, 28) / 10) * 10) + " shinobi.";
  return "They say " + nm + " never lost a fight, and never once raised their voice.";
}

export function recordLine(a) {
  if (a.tags.includes("arbiter")) return (a.rulings || 0) + " rulings at Tetsu. Not all of them held.";
  if (a.tags.includes("kage")) return "Took the seat once. Did not refuse it.";
  if (a.tags.includes("akatsuki") || a.tags.includes("criminal")) return (a.kills || 0) + " confirmed kills, none of them children.";
  if ((a.kills || 0) >= 10) return (a.kills || 0) + " confirmed kills.";
  return "Lost more fights than the song admits, and shouted at most of them.";
}


/* ---- a life, written down ---- */
export function lifeRecord(c) {
  const I = c.iron || {};
  const tags = [];
  const kage = c.rank >= 6 || !!c.vil || (c.titles || []).some((t) => /kage$/i.test(t));
  if (kage) tags.push("kage");
  if (c.akatsuki) tags.push("akatsuki");
  if (c.rogue || (c.infamy || 0) >= 60) tags.push("criminal");
  if (!c.rogue && ((c.warsIn || 0) >= 2 || (c.kills || 0) >= 30) && (c.standing || 0) >= 60) tags.push("hero");
  const wasArbiter = I.arbiterName === c.name || (!I.arbiterName && I.since && I.since >= (c.birthYear || 0));
  if (wasArbiter && (I.heard || 0) >= 3) tags.push("arbiter");
  if (c.bench && (c.bench.heard || 0) >= 6) tags.push("judge");
  if (power(c) >= 85 || (c.legendaryKills || []).length >= 2) tags.push("legend");
  if (c.myClan && c.myClan.headIsYou) tags.push("clanhead");
  const mine = (I.precedents || []).filter((p) => p.by === c.name && p.landmark);
  const treaties = (I.treaties || []).filter((t) => t.by === c.name || (!t.by && wasArbiter && t.year >= I.since));
  let score = (kage ? 4 : 0) + ((c.kills || 0) >= 30 ? 2 : 0) + (c.legendaryKills || []).length * 2 + (wasArbiter && (I.heard || 0) >= 5 ? 3 : 0) + Math.min(6, mine.length * 2) + Math.min(4, treaties.length * 2)
    + (c.founded ? 5 : 0) + (c.akatsuki ? 3 : 0) + (c.bingo === "S" ? 3 : 0) + Math.floor((c.titles || []).length / 5);
  const impact = score >= 12 ? "Legendary" : score >= 7 ? "Major" : score >= 3 ? "Notable" : "Minor";
  const lk = (c.legendaryKills || []).slice(-1)[0];
  const knownFor = c.founded ? "Founding " + c.founded.name
    : mine.length ? mine[0].name
    : treaties.length ? treaties[0].name
    : lk && NAMED[lk] ? "Killing " + NAMED[lk].name
    : c.epithet ? "Being called " + c.epithet
    : (c.titles || []).length ? (c.titles || [])[(c.titles || []).length - 1]
    : "A life as " + (/^[aeiou]/i.test(c.rankName || "") ? "an " : "a ") + (c.rankName || "shinobi");
  return {
    name: c.name, gender: c.gender, born: c.birthYear, died: c.year, age: c.age,
    village: c.founded ? c.founded.name : villageExists(c, c.village) ? vName2(c.village) : "the " + (c.land || "clan lands"),
    clan: c.clan, rank: c.rankName, wars: c.warsIn || 0,
    students: (c.formerStudents || []).length + ((c.students || []).length),
    children: (c.kids || []).length, rulings: (wasArbiter ? I.heard || 0 : 0) + ((c.bench && c.bench.heard) || 0),
    knownFor, cause: c.cause || "is still alive", impact, tags, kills: c.kills || 0, epithet: c.epithet || null, wins: c.wins || 0,
    spouse: c.spouse ? c.spouse.name : null,
    command: c.command && c.command.wars ? { wars: c.command.wars, battles: c.command.battles, wins: c.command.wins, doctrine: (commandDoctrine(c.command) || {}).n || null, dd: (commandDoctrine(c.command) || {}).d || null } : null,
  };
}


/* ---- what a family name carries ---- */
export const FAMILY_TAGS = {
  kage: { n: "A Kage's family", d: "Doors open. So do expectations." },
  hero: { n: "A war hero's family", d: "People expect great things from you." },
  legend: { n: "A legend's family", d: "Everybody asks whether the stories are true." },
  criminal: { n: "A criminal's family", d: "Officials recognise the name, and not kindly." },
  akatsuki: { n: "An Akatsuki family", d: "The Bingo Book never quite forgets the association." },
  arbiter: { n: "The Arbiter's family", d: "The Land of Iron remembers your surname." },
  judge: { n: "A judge's family", d: "Some of the people they sentenced are out now." },
  clanhead: { n: "The head's line", d: "The elders still seat you near the top of the table." },
};

export function familyOf(c) {
  const out = {};
  (c.ancestors || []).slice().reverse().slice(0, 3).forEach((a, i) => {
    (a.tags || []).forEach((t) => { if (!out[t]) out[t] = { tag: t, who: a.name, rel: relOf(c, a.name), strength: 3 - i, epithet: a.epithet }; });
  });
  return Object.values(out);
}

export const LEGACY_LINES = {
  kage: (f) => ["Your " + f.rel + "'s old political connections opened a door for you this year that would have stayed shut for anybody else.", (c) => { c.standing = cl(c.standing + 3); c.ryo += 20000; }],
  hero: (f) => ["People expect great things from you because of your " + f.rel + ". A jonin said so out loud today, in front of your whole squad.", (c) => { c.standing = cl(c.standing + 2); c.stats.cha = cl(c.stats.cha + 1); }],
  legend: (f) => ["A child at the Academy asked whether you were really related to " + calledBy(f.who, f.epithet) + ". You said yes, and then had to live up to it all week.", (c) => { c.stats.con = cl(c.stats.con + 2); }],
  criminal: (f) => ["A village official recognised your family name at the gate and searched your pack twice. Your " + f.rel + " has been gone a long time. The name has not.", (c) => { c.standing = cl(c.standing - 2); }],
  akatsuki: (f) => ["The Bingo Book still associates your family with the organisation. A hunter-nin followed you for three days before deciding you were not worth it.", (c) => { c.infamy = cl((c.infamy || 0) + 2); }],
  arbiter: (f) => ["The current Arbiter recognised your surname when you passed through the Land of Iron, and asked after your " + f.rel + " as if they had only just left.", (c) => { c.standing = cl(c.standing + 3); if (!c.ironToken && c.iron && !c.iron.seated && c.age >= 25 && roll(30)) { c.ironToken = c.year; } }],
  judge: (f) => ["Somebody your " + f.rel + " sentenced has been released, and has been asking around town about you.", (c) => { c.stats.int = cl(c.stats.int + 1); }],
  clanhead: (f) => ["The elders still seat your family nearest the head of the table, because your " + f.rel + " once sat at the head of it.", (c) => { c.standing = cl(c.standing + 2); }],
};

export function legacyEvents(c, L) {
  if (c.age < 10 || !(c.ancestors || []).length || !roll(11)) return;
  const fam = familyOf(c).filter((f) => LEGACY_LINES[f.tag]);
  if (!fam.length) return;
  const f = pick(fam);
  const [txt, fx] = LEGACY_LINES[f.tag](f);
  fx(c);
  P(L, txt, f.tag === "criminal" || f.tag === "akatsuki" ? "b" : "n");
}


/* ---- families that remember each other ---- */
export const CANON_RELS = [
  ["Senju", "Uchiha", "rivalry", 850, "the Warring States, and everything after"],
  ["Nara", "Akimichi", "friendship", 890, "the Ino-Shika-Cho formation"],
  ["Nara", "Yamanaka", "friendship", 890, "the Ino-Shika-Cho formation"],
  ["Hyuga", "Uchiha", "rivalry", 895, "two sets of eyes in one village"],
  ["Senju", "Uzumaki", "marriage", 895, "Mito Uzumaki's marriage to Hashirama"],
];

export const REL_WORDS = { rivalry: "rivals", feud: "in blood feud", alliance: "allied", friendship: "friends", marriage: "joined by marriage" };

export const relKey = (a, b) => [a, b].sort().join("|");

export function clanRelOf(c, a, b) { return (c.clanRel || []).find((r) => relKey(r.a, r.b) === relKey(a, b)) || null; }

export function setClanRel(c, a, b, kind, why) {
  if (!a || !b || a === b || a === "Civilian-born" || b === "Civilian-born") return;
  if (!c.clanRel) c.clanRel = [];
  const r = clanRelOf(c, a, b);
  if (r) { if (r.kind === kind) return; r.was = (r.was || []).concat([{ kind: r.kind, since: r.since, until: c.year }]); r.kind = kind; r.since = c.year; r.why = why; }
  else c.clanRel.push({ a, b, kind, since: c.year, why });
  chron(c, { cat: "villages", txt: "The " + a + " and the " + b + " are " + REL_WORDS[kind] + ": " + why + ".", line: [a, b].includes(c.clan) ? c.name : null });
}

export const RIVAL_CLANS = () => CLANS.filter((x) => !x.celestial && x.n !== "Civilian-born").map((x) => x.n);

export function rivalryTick(c, L) {
  if (!c.clanRel) {
    c.clanRel = [];
    CANON_RELS.forEach(([a, b, k, y, why]) => { if (y <= c.year) c.clanRel.push({ a, b, kind: k, since: y, why }); });
  }
  if (!roll(6)) return;
  const pool = RIVAL_CLANS().filter((n) => !(c.extinct || []).includes(n));
  const a = pick(pool), b = pick(pool.filter((x) => x !== a));
  if (!a || !b) return;
  const r = clanRelOf(c, a, b);
  const shift = !r ? pick(["rivalry", "rivalry", "friendship", "alliance", "marriage"])
    : r.kind === "rivalry" ? pick(["feud", "friendship", "alliance"]) : r.kind === "feud" ? pick(["rivalry", "alliance"]) : pick(["rivalry", "marriage", "friendship"]);
  const why = {
    rivalry: pick(["a chunin exam final that neither side accepts the result of", "a promotion only one of them got", "a jonin council seat", "a wedding one of them did not attend"]),
    feud: pick(["a death on a joint mission that each blames on the other", "a stolen scroll", "an insult at a funeral"]),
    friendship: pick(["two heirs who came home from the same war", "a debt repaid with interest", "a cell that stayed together after it was dissolved"]),
    alliance: pick(["a shared enemy", "a council vote they both needed", "land that neither could hold alone"]),
    marriage: pick(["a match arranged by both heads", "a match neither head arranged", "two heirs who eloped and were forgiven"]),
  }[shift];
  setClanRel(c, a, b, shift, why);
  if ([a, b].includes(c.clan) && L) P(L, "The " + (a === c.clan ? b : a) + " and your clan are " + REL_WORDS[shift] + " now: " + why + ".", shift === "feud" ? "b" : "n");
}


/* ---- the Deeds of the Age: they belong to the family, and stay with it ---- */
export const DEEDS = [
  { id: "impossiblepeace", n: "The Impossible Peace", d: "End a war from the court at Tetsu without anybody annexing anything." },
  { id: "emptythrone", n: "The Empty Throne", d: "Become Kage without ever fighting for the seat." },
  { id: "longshadow", n: "The Long Shadow", d: "A technique you taught outlives you, through a student or a descendant." },
  { id: "unbroken", n: "The Unbroken Line", d: "Carry one bloodline through five generations." },
  { id: "scalesremember", n: "The Scales Remember", d: "Have a precedent cited fifty years after it was set." },
  { id: "noneleft", n: "No One Left Behind", d: "Come through a war with every one of your students alive." },
  { id: "kingmaker", n: "The Kingmaker", d: "Back the winning claimant in a succession crisis." },
  { id: "surpassed", n: "Surpassed", d: "Have a student become stronger than you." },
  { id: "bloodremembers", n: "Blood Remembers", d: "Belong to a clan whose rivalry has lasted a hundred years." },
  { id: "handstayed", n: "The Hand That Stayed Clean", d: "Sit twenty years as Arbiter without keeping a single envelope." },
  { id: "twobooks", n: "A Name In Two Books", d: "Be listed in the Bingo Book and author a precedent in the Book of the Scales." },
  { id: "legendgrew", n: "The Legend Outgrew Them", d: "Have the story told about someone in your line drift from what they actually did." },
  { id: "peacemaker", n: "Treaty-Writer", d: "Draw up three treaties at Tetsu that are signed." },
  { id: "wardensequal", n: "The Warden's Equal", d: "Beat the Warden of the Iron Vault." },
  /* from ordinary lives. ok(c) is looked at once a year and when a life ends; at(c) is how far along somebody is */
  { id: "fromnothing", n: "From Nothing", d: "Become a Jonin with no clan behind you.", ok: (c) => c.rank >= 4 && c.clan === "Civilian-born" && !c.canonId },
  { id: "slowclimb", n: "The Slow Climb", d: "Become a Jonin after thirty-five.", ok: (c) => c.rank === 4 && !c.retired && (c.joninYears || 0) >= 1 && c.age - c.joninYears >= 35 },
  { id: "everynature", n: "Every Release", d: "Have all five chakra releases.", ok: (c) => five(c) >= 5, at: (c) => five(c) + " of 5" },
  { id: "oddsagainst", n: "Against the Odds", d: "Beat ten opponents as strong as you or stronger.", ok: (c) => (c.upsets || 0) >= 10, at: (c) => Math.min(10, c.upsets || 0) + " of 10" },
  { id: "nextflame", n: "The Next Flame", d: "Raise a child who grows stronger than you.", ok: (c) => (c.kids || []).some((k) => !k.relative && (k.trained || 0) >= 2 && (k.pw || 0) > power(c)) },
  { id: "lights", n: "Lights in Every Window", d: "Stay married for thirty years.", ok: (c) => !!(c.spouse && c.spouse.since && c.year - c.spouse.since >= 30), at: (c) => (c.spouse && c.spouse.since ? Math.min(30, c.year - c.spouse.since) + " of 30 years" : null) },
  { id: "mended", n: "Mended", d: "Win back a child who had stopped coming by.", ok: (c) => (c.mended || 0) > 0 },
  { id: "oldenemies", n: "Old Enemies", d: "Turn a rival into a close friend.", ok: (c) => !!(c.rival && c.rival.alive !== false && c.rival.rel >= 78) },
  { id: "broughthome", n: "Brought Them Home", d: "Complete fifty missions without losing a teammate.", ok: (c) => (c.missions || 0) >= 50 && !(c.lostMates || 0), at: (c) => (c.lostMates ? "Not in this life" : Math.min(50, c.missions || 0) + " of 50") },
  { id: "firstname", n: "First of the Name", d: "Found your own clan.", ok: (c) => !!(c.myClan && !c.myClan.heirs) },
  { id: "onthemap", n: "A Village on the Map", d: "Found your own village.", ok: (c) => !!c.founded },
  { id: "wayhome", n: "The Long Way Home", d: "Leave your village, earn a pardon, and come back.", ok: (c) => !!c.pardonedY },
  { id: "remade", n: "Remade", d: "Overcome three flaws in one life.", ok: (c) => (c.overcame || 0) >= 3, at: (c) => Math.min(3, c.overcame || 0) + " of 3" },
  { id: "keeper", n: "Keeper of Promises", d: "Do what a parent asked of you.", ok: (c) => !!(c.oath && c.oath.kept) },
  { id: "topstair", n: "Top of the Stair", d: "Reach step 15 of the Stair.", ok: (c) => ((c.prove || {}).best || 0) >= 15, at: (c) => ((c.prove || {}).best || 0) + " of 15" },
  { id: "quiet", n: "The Quiet Life", d: "Reach seventy without taking a life.", ok: (c) => c.age >= 70 && c.rank >= 2 && !(c.kills || 0), at: (c) => (c.kills ? "Not in this life" : c.age + " of 70") },
  /* hidden: until somebody in the family has done it there is only the name, and a line that may help */
  { id: "twobands", n: "Two Headbands", hint: "A shinobi can serve more than one village in a lifetime.", d: "Become a Jonin in two different villages.", ok: (c) => (c.joninIn || []).length >= 2 },
  { id: "hatontable", n: "The Hat on the Table", hint: "Not every Kage leaves the seat by dying.", d: "Step down as Kage by choice.", ok: (c) => !!c.leftHat },
  { id: "beastname", n: "A Name for the Beast", hint: "What is sealed inside a person may be willing to talk.", d: "Reach the deepest bond there is with a tailed beast.", ok: (c) => !!(c.beast && c.beast.stage >= 5) },
  { id: "lastlesson", n: "The Last Lesson", hint: "One day you may have to fight someone you once trained.", d: "Defeat somebody who once fought beside you or learned from you.", ok: (c) => !!c.beatOwn },
  { id: "settled", n: "Nothing Left to Settle", hint: "Vengeance does not have to end with a death.", d: "Swear vengeance, find them, and forgive them.", ok: (c) => !!c.forgave },
  { id: "nottoday", n: "Not Today", hint: "Some fights are won when they should have been lost.", d: "Win four fights at the edge of death in one life.", ok: (c) => (c.brinks || 0) >= 4 },
];
const five = (c) => (c.natures || []).filter((n) => ["Fire", "Wind", "Lightning", "Earth", "Water"].includes(n)).length;

export function deed(c, L, id, who) {
  if (!c.deeds) c.deeds = {};
  if (c.deeds[id]) return;
  const D2 = DEEDS.find((x) => x.id === id); if (!D2) return;
  c.deeds[id] = { y: c.year, who: who || c.name };
  chron(c, { cat: "legend", line: who || c.name, big: true, txt: "A deed of the age: " + D2.n + ". " + D2.d + " (" + (who || c.name) + ")" });
  if (L) P(L, "A DEED OF THE AGE: " + D2.n + ": " + D2.d + (wovenFor(id) ? " Your family can now wear the " + wovenFor(id) + " pattern on a coat." : ""), "e");
}

export function deedsTick(c, L) {
  c.lostMates = Math.max(c.lostMates || 0, (c.team || []).filter((t) => t && t.alive === false).length);
  if (c.rank >= 4 && !c.rogue && !c.founded) { c.joninIn = c.joninIn || []; if (!c.joninIn.includes(c.village)) c.joninIn.push(c.village); }
  DEEDS.forEach((d) => { if (!d.ok || (c.deeds || {})[d.id]) return; let y = false; try { y = d.ok(c); } catch (e) { y = false; } if (y) deed(c, L, d.id, c.name); });
  const I = c.iron || {};
  if ((c.lineage || []).length >= 4) deed(c, L, "unbroken", c.name);
  if (I.seated && (I.years || 0) >= 20 && !(I.bribes > 0)) deed(c, L, "handstayed", c.name);
  if (c.bingo && (I.precedents || []).some((p) => p.by === c.name)) deed(c, L, "twobooks", c.name);
  if ((I.treaties || []).length >= 3) deed(c, L, "peacemaker", c.name);
  const old = (c.clanRel || []).find((r) => [r.a, r.b].includes(c.clan) && (r.kind === "rivalry" || r.kind === "feud") && c.year - r.since >= 100);
  if (old) deed(c, L, "bloodremembers", c.name);
  if ((c.titles || []).includes("Beat the Warden of the Iron Vault")) deed(c, L, "wardensequal", c.name);
  if ((I.precedents || []).some((p) => !p.overturned && c.year - p.year >= 50 && (p.cites || 0) > 0)) deed(c, L, "scalesremember", ((I.precedents || []).find((p) => !p.overturned && c.year - p.year >= 50) || {}).by);
}


/* ---- the students who went on without you ---- */
export function studentLifeTick(c, L) {
  const lists = [[c.formerStudents || [], c.name], [c.lineStudents || [], null]];
  let spoke = false;
  lists.forEach(([list, teacher0]) => list.forEach((st) => {
    if (st.dead || st.rogue || /killed|never formally declared|went back to the life the histories/.test(st.fate || "") || NAMED_ID_BY_NAME[st.name]) return;
    const teacher = st.teacher || teacher0 || c.name;
    const mine = teacher === c.name;
    if (st.rel == null) st.rel = mine ? rr(55, 85) : rr(40, 70);
    if (!st.path) st.path = [];
    lift(st, roll(60) ? 1 : 0, studentAge(c, st), { by: power(c) });
    /* what you did that they noticed */
    if (mine && c.rogue && !st.hurtRogue) { st.hurtRogue = true; st.rel = cl(st.rel - 40); st.why = "You left the village. They were the one sent to write your name in the book."; }
    if (mine && !st.surpassed && st.pw > power(c) && c.age >= 30) {
      st.surpassed = c.year; st.path.push({ y: c.year, t: "surpassed their teacher" });
      if (L && !spoke) { P(L, st.name + " is stronger than you now. They came to tell you in person, which they did not have to do.", "g"); spoke = true; }
      deed(c, L, "surpassed", c.name);
    }
    if (spoke || !roll(9)) return;
    const ri = ["Genin", "Chunin", "Jonin", "Jonin Commander", "Elder of the council"].indexOf(st.rank || "Chunin");
    const opts = [];
    if (ri < 4 && st.pw >= [0, 30, 50, 64][Math.max(0, ri)]) opts.push("promote");
    if (st.teach && !st.passedPlanned) opts.push("tech");
    if (!st.married) opts.push("marry");
    if (roll(15)) opts.push("rogue");
    if (roll(10)) opts.push("die");
    if (mine && c.rogue && ri >= 2) opts.push("accuse");
    if (ri >= 2 && st.pw >= 72 && c.iron && !c.iron.seated && !(c.iron.npcArbiter) && roll(20)) opts.push("arbiter");
    if (!opts.length) return;
    const ev = pick(opts);
    const who = mine ? "your former student " + st.name : st.name + ", once " + teacher + "'s student";
    if (ev === "promote") {
      st.rank = ["Genin", "Chunin", "Jonin", "Jonin Commander", "Elder of the council"][ri + 1];
      st.path.push({ y: c.year, t: "became " + st.rank });
      if (L) P(L, cap(who) + " has been made " + st.rank + ".", "g");
      if (st.rank === "Elder of the council") chron(c, { cat: "villages", line: teacher, txt: st.name + ", a student of " + teacher + ", takes a seat on the council." });
    } else if (ev === "tech") {
      st.passedPlanned = true;
      st.path.push({ y: c.year, t: "developed a technique out of " + st.teach });
      const id = chron(c, { cat: "villages", line: teacher, txt: st.name + " develops a technique of their own out of " + st.teach + ", which " + teacher + " taught them." });
      if (L) P(L, cap(who) + " has developed a technique based on " + st.teach + ". They sent you the scroll. There is a note in the margin.", "g");
      echo(c, "studentTech", rr(4, 12), { student: st.name, tech: st.teach, teacher, root: id });
    } else if (ev === "marry") {
      st.married = true;
      const clan = pick(RIVAL_CLANS());
      const r = clanRelOf(c, clan, c.clan);
      const hated = mine && r && (r.kind === "rivalry" || r.kind === "feud");
      st.path.push({ y: c.year, t: "married into the " + clan });
      if (hated) { st.rel = cl(st.rel - 15); st.why = "They married into the " + clan + ", and you did not come to the wedding."; }
      if (L) P(L, cap(who) + " has married into the " + clan + "." + (hated ? " Your clan and the " + clan + " are " + REL_WORDS[r.kind] + ". You were invited anyway." : ""), hated ? "b" : "n");
    } else if (ev === "rogue") {
      st.rogue = c.year; st.path.push({ y: c.year, t: "defected" });
      bookName(c, { name: st.name, rank: "Missing-nin", tier: st.pw >= 70 ? "A" : "B", why: "desertion", by: vName2(c.village), from: c.village, pw: st.pw });
      chron(c, { cat: "outlaws", line: teacher, big: st.pw >= 75, txt: st.name + ", taught by " + teacher + ", deserts " + vName2(c.village) + "." });
      if (L) P(L, cap(who) + " has deserted. Their name is in the Bingo Book this morning, and yours is in the report as the one who trained them.", "b");
      if (mine) c.standing = cl(c.standing - 4);
    } else if (ev === "die") {
      st.dead = c.year; st.path.push({ y: c.year, t: "was killed on a mission" });
      chron(c, { cat: "deaths", line: teacher, txt: st.name + ", a student of " + teacher + ", is killed on a mission." });
      if (L) P(L, cap(who) + " was killed on a mission this year. " + (mine ? "You were not there. You keep doing the arithmetic on whether that mattered." : "The family sent word, because they thought you would want to know."), "b");
    } else if (ev === "accuse") {
      st.rel = cl(st.rel - 20); st.path.push({ y: c.year, t: "put their teacher's name before the tribunal" });
      c.infamy = cl((c.infamy || 0) + 6);
      chron(c, { cat: "courts", line: c.name, big: true, txt: st.name + " puts their own teacher, " + c.name + ", before " + vName2(c.village) + "'s tribunal in absentia." });
      if (L) P(L, "Your former student " + st.name + " stood up in front of the tribunal and read out your name. Every word of the charge was true.", "b");
    } else if (ev === "arbiter") {
      c.iron.npcArbiter = { name: st.name, since: c.year };
      st.path.push({ y: c.year, t: "was named Arbiter of the Iron Scales" });
      chron(c, { cat: "courts", line: teacher, big: true, txt: st.name + ", a student of " + teacher + ", is named Arbiter of the Iron Scales." });
      newsItem(c, "The Land of Iron has named " + st.name + " Arbiter of the Iron Scales. They were trained by " + teacher + ".", "THE COURTS", true);
      if (L && mine) P(L, st.name + " is the Arbiter of the Iron Scales. They wrote to say that the first thing they thought of in the sixth chair was something you told them at twelve.", "e");
    }
  }));
}


/* ---- when a seat changes hands badly ---- */
export const CRISIS_BACKERS = { council: "the jonin council", daimyo: "the daimyo", clans: "a coalition of the clans", people: "the people in the street" };

export function crisisStart(c, vid, why) {
  if (!vid || !villageExists(c, vid)) return;
  const ln = c.line && c.line[vid]; if (!ln || !ln.current || ln.current.player || ln.annexedYear) return;
  if ((c.crises || []).some((k) => k.vid === vid && !k.done)) return;
  const named = !!ln.current.id;
  /* an Acting Kage is holding the seat for an heir the histories already named;
     that is not a vacancy anybody gets to contest */
  if (ln.current.caretaker) return;
  if (!roll(named ? 18 : 40)) return;
  const clan = pick(CLANS.filter((x) => x.v === vid && !x.celestial).map((x) => x.n)) || null;
  const k = { vid, year: c.year, why: why || "died", named, holder: ln.current.name, done: false, backed: null,
    cands: [{ k: "council", n: ln.current.name }, { k: "daimyo", n: freshName(c, null) }, { k: "clans", n: clan ? freshName(c, clan) : freshName(c, null) }, { k: "people", n: ask("risenMate", c, vid) || freshName(c, null) }] };
  c.crises = (c.crises || []).concat([k]);
  k.root = chron(c, { cat: "villages", big: true, txt: "A succession crisis in " + vName2(vid) + ": " + k.cands.map((x) => x.n + " (" + CRISIS_BACKERS[x.k] + ")").join(", ") + " all claim the seat." });
  newsItem(c, "SUCCESSION CRISIS IN " + vName2(vid).toUpperCase() + ". " + k.holder + " holds the seat, but the daimyo, the clans and the crowd each have a candidate of their own.", "THE VILLAGES", true);
  if (vid === c.village && !c.rogue && c.rank >= 3 && !c.dilemma) { c.dilemma = "crisis"; c.dilemmaCtx = { vid }; }
}

export function crisisTick(c, L) {
  (c.crises || []).forEach((k) => {
    if (k.done || c.year <= k.year) return;
    k.done = c.year;
    const ln = c.line && c.line[k.vid];
    if (!ln || !ln.current || ln.current.player || !villageExists(c, k.vid)) return;
    /* the seat may have changed hands again while they argued; a crisis over somebody
       no longer in the chair is over, and a canon holder is never dice-rolled out */
    if (ln.current.name !== k.holder) { chron(c, { cat: "villages", cause: k.root, txt: "The succession crisis in " + vName2(k.vid) + " ends without a winner. The seat changed hands again before anybody could settle it." }); return; }
    if (ln.current.id) k.named = true;
    if (ln.current.caretaker) { chron(c, { cat: "villages", cause: k.root, txt: "The succession crisis in " + vName2(k.vid) + " ends when the seat passes to an Acting Kage who holds it for the heir." }); return; }
    const W = c.world || {};
    const weights = { council: k.named ? 85 : 55, daimyo: 15, clans: 15, people: 15 };
    if (k.backed && weights[k.backed] != null) weights[k.backed] += 10 + Math.round((c.standing || 0) / 4);
    const bag = Object.entries(weights).flatMap(([id, w]) => Array(Math.max(1, Math.round(w))).fill(id));
    let win = pick(bag);
    /* the histories are the histories: a canon heir is not overthrown by a dice roll */
    if (k.named && win !== "council") win = roll(50) ? "council" : "strife";
    const cand = k.cands.find((x) => x.k === win);
    let txt;
    if (win === "strife" || roll(8)) {
      if (W.stability) W.stability[k.vid] = cl((W.stability[k.vid] || 50) - 18);
      txt = "The crisis in " + vName2(k.vid) + " turns to fighting in the streets. " + ln.current.name + " keeps the Kage's office, and the village loses a year.";
      win = "strife";
    } else if (win === "council") {
      const contested = roll(35);
      if (contested && W.stability) W.stability[k.vid] = cl((W.stability[k.vid] || 50) - 6);
      txt = contested ? ln.current.name + " keeps the seat of " + vName2(k.vid) + " after a year of challenges from every side." : ln.current.name + " is confirmed in the seat of " + vName2(k.vid) + ". The other claimants withdraw.";
    } else {
      const old = ln.current.name;
      ln.current = { ...ln.current, name: cand.n, id: null };
      if (c.kages && c.kages[k.vid]) c.kages[k.vid] = { ...c.kages[k.vid], named: null, name: cand.n };
      txt = win === "daimyo" ? "The daimyo's candidate, " + cand.n + ", is put in charge of " + vName2(k.vid) + ". " + old + " is sent to the coast."
        : win === "clans" ? "A coalition of the clans puts " + cand.n + " in the seat of " + vName2(k.vid) + ". " + old + " steps down rather than fight them all."
        : "The crowd carries " + cand.n + " to the Kage's office of " + vName2(k.vid) + " on its shoulders. " + old + " watches from a window and does not come down.";
    }
    const id = chron(c, { cat: "villages", cause: k.root, big: true, txt });
    newsItem(c, txt, "THE VILLAGES", true);
    if (k.backed) {
      const won = k.backed === win || (k.backed === "council" && win === "strife");
      c.standing = cl(c.standing + (won ? 8 : -6));
      if (L) P(L, won ? "The one you backed holds the seat. People who remember which side you stood on have started nodding to you in the street." : "The one you backed lost. People who remember which side you stood on have started finding other streets.", won ? "g" : "b");
      if (won) deed(c, L, "kingmaker", c.name);
    }
    /* the court at Tetsu is asked who to write to */
    if (c.iron && c.iron.seated && win !== "council" && typeof buildIronCase === "function") {
      const cs = buildIronCase(c, { kind: "nokage", b: k.vid });
      if (cs) { c.iron.docket = (c.iron.docket || []).concat([cs]); if (L) P(L, "The succession in " + vName2(k.vid) + " has come up the Iron road. The other four nations want the Scales to say who they should be writing to.", "n"); }
    } else if (win !== "council" && roll(40)) {
      chron(c, { cat: "courts", cause: id, txt: "The Iron Scales recognise " + (cand ? cand.n : ln.current.name) + " as Kage of " + vName2(k.vid) + "." });
    }
  });
  c.crises = (c.crises || []).filter((k) => !k.done || c.year - k.done < 30);
}


export function crisisBack(c, L, who) {
  const k = (c.crises || []).find((x) => !x.done && x.vid === ((c.dilemmaCtx || {}).vid));
  if (!k) return;
  k.backed = who;
  const cand = k.cands.find((x) => x.k === who);
  k.cands.forEach((x) => remember(c, x.n, x.k === who ? "You backed my claim to the seat of " + vName2(k.vid) : "You opposed my claim to the seat of " + vName2(k.vid), x.k === who ? 5 : -3));
  chron(c, { cat: "villages", cause: k.root, line: c.name, txt: c.name + " declares for " + (cand ? cand.n : "a claimant") + " in the succession crisis in " + vName2(k.vid) + "." });
  P(L, "You said in public that you are for " + (cand ? cand.n : "them") + ". It will be settled within the year.", "n");
}

export function treatyDefend(c, L, keep, standing) {
  const x = c.dilemmaCtx || {}; const I = c.iron;
  const t = I && (I.treaties || []).find((y) => y.name === x.name && !y.broken);
  if (!t) return;
  c.standing = cl(c.standing + standing);
  if (roll(keep)) {
    chron(c, { cat: "courts", cause: x.root, line: c.name, big: true, txt: t.name + " survives the challenge. " + c.name + (standing >= 6 ? " argued for it in person at Tetsu." : " wrote in its defence.") });
    P(L, t.name + " stands. " + (x.author === c.name ? "It is still yours." : "Your " + (relOf(c, x.author) || "family") + " would have been pleased, and would not have said so."), "g");
  } else {
    t.broken = c.year;
    chron(c, { cat: "courts", cause: x.root, big: true, txt: "THE TREATY COLLAPSES. " + t.name + " is abandoned by " + vName2(x.who || t.a) + "." });
    newsItem(c, "THE TREATY COLLAPSES. " + t.name + ", signed " + yrsAgo(c, t.year) + ", has been abandoned by " + vName2(x.who || t.a) + ".", "THE COURTS", true);
    P(L, t.name + " is gone. " + vName2(x.who || t.a) + " walked away from it, and nobody could stop them.", "b");
  }
}


/* ---- what a mission changes, when it is the kind of mission that can ---- */
export const pairKey = (a, b) => [a, b].sort().join("|");

export function calmHolds(c, a, b) {
  const W = c.world; const until = W && W.calm && W.calm[pairKey(a, b)];
  if (!until || c.year > until || !roll(70)) return false;
  newsItem(c, "Talks between " + vName2(a) + " and " + vName2(b) + " are still going. Both armies were on the border this spring, and both went home.", "WAR");
  return true;
}

export function missionStake(c, L, story, win) {
  const others = ((typeof ironNations === "function" ? ironNations(c) : []) || []).filter((v) => v !== c.village);
  const W = c.world || (c.world = {});
  if (story.stake === "envoy") {
    const to = pick(others); if (!to) return;
    const mine = villageExists(c, c.village) ? c.village : null;
    if (!mine) return;
    if (win) {
      W.calm = W.calm || {}; W.calm[pairKey(mine, to)] = c.year + 8;
      chron(c, { cat: "courts", line: c.name, txt: "The envoy from " + vName2(mine) + " reaches " + vName2(to) + " alive, escorted by " + c.name + ". Negotiations continue." });
      P(L, "The envoy reached " + vName2(to) + ". Talks go on, and there will be no war between the two of you while they do.", "g");
    } else {
      const id = chron(c, { cat: "war", line: c.name, big: true, txt: "The envoy from " + vName2(mine) + " is killed on the road to " + vName2(to) + ". " + c.name + " was the escort.", truth: c.name + " lost the envoy in an ambush their own squad walked into", reported: "the envoy was murdered by " + vName2(to) + "'s shinobi" });
      echo(c, "missionWar", 1, { a: mine, b: to, root: id, by: c.name });
      echo(c, "truth", rr(10, 30), { entry: id });
      P(L, "The envoy is dead. " + vName2(mine) + " is already saying " + vName2(to) + " did it. You know that is not quite what happened.", "b");
    }
  } else if (story.stake === "courier") {
    const war = (W.wars || []).find((w) => w.years > 0 && w.a !== c.village && w.b !== c.village);
    if (!war) { P(L, "By the time you arrived, there was no war left to carry a ceasefire to. The letter went into the archive.", "n"); return; }
    if (win) { war.years = Math.min(war.years, 1); chron(c, { cat: "war", line: c.name, big: true, txt: "A ceasefire proposal carried by " + c.name + " reaches both armies. " + vName2(war.a) + " and " + vName2(war.b) + " agree to stand down within the year." }); P(L, "Both commanders read it. Both signed. The war between " + vName2(war.a) + " and " + vName2(war.b) + " has a year left in it at most.", "e"); }
    else { war.years += 2; chron(c, { cat: "war", line: c.name, txt: "The ceasefire proposal between " + vName2(war.a) + " and " + vName2(war.b) + " never arrives. The war goes on." }); P(L, "The proposal never arrived. The war between " + vName2(war.a) + " and " + vName2(war.b) + " goes on, and nobody will ever know how close it came.", "b"); }
  } else if (story.stake === "convoy") {
    const vid = villageExists(c, c.village) ? c.village : null; if (!vid) return;
    W.stability = W.stability || {};
    if (win) { W.stability[vid] = cl((W.stability[vid] || 50) + 6); chron(c, { cat: "villages", line: c.name, txt: "Relief grain reaches the villages of the " + (VILLAGES.find((v) => v.id === vid) || {}).land + ", escorted by " + c.name + ". The famine eases." }); P(L, "The grain got through. Four towns ate this winter that were not going to.", "g"); }
    else {
      W.stability[vid] = cl((W.stability[vid] || 50) - 8);
      const n = rr(6, 22) * 1000;
      const id = chron(c, { cat: "villages", big: true, txt: "Famine in the " + (VILLAGES.find((v) => v.id === vid) || {}).land + " after the relief convoy is lost. " + n.toLocaleString() + " civilians leave for the neighbouring lands." });
      newsItem(c, "The relief convoy to the " + (VILLAGES.find((v) => v.id === vid) || {}).land + " was lost on the road. " + n.toLocaleString() + " civilians have left for the neighbouring lands.", "THE VILLAGES", true);
      echo(c, "razed", rr(8, 15), { name: "the famine towns of the " + (VILLAGES.find((v) => v.id === vid) || {}).land, root: id });
      P(L, "The convoy was lost. By spring the roads out of the country were full.", "b");
    }
  }
}


/* ---- the one yearly pass that makes all of it talk to each other ---- */
export function legacyTick(c, L) { safeTick(legacyTickInner, c, L); }

export function legacyTickInner(c, L) {
  chronSeed(c);
  rivalryTick(c, L);
  /* notice what changed in the world this year that nobody filed */
  const seenRazed = c._razedSeen || [];
  (c.razed || []).forEach((nm) => { if (!seenRazed.includes(nm)) { const id = chron(c, { cat: "villages", big: true, txt: nm + " is burned to the ground." }); echo(c, "razed", rr(12, 18), { name: nm, root: id }); } });
  c._razedSeen = (c.razed || []).slice();
  VILLAGES.forEach((v) => {
    const ln = c.line && c.line[v.id];
    if (ln && ln.annexedYear && !(c._annexSeen || []).includes(v.id)) {
      c._annexSeen = (c._annexSeen || []).concat([v.id]);
      const id = chron(c, { cat: "villages", big: true, txt: v.name + " is annexed and its seat dissolved." });
      echo(c, "annexed", 20, { name: v.name, root: id });
    }
  });
  if (c.spouse && c._spouseSeen !== c.spouse.name) {
    c._spouseSeen = c.spouse.name;
    const sur = (c.spouse.name || "").split(" ").slice(-1)[0];
    if (RIVAL_CLANS().includes(sur) && sur !== c.clan) setClanRel(c, c.clan, sur, "marriage", c.name + " married " + c.spouse.name);
    chron(c, { cat: "villages", line: c.name, txt: c.name + " marries " + c.spouse.name + "." });
  }
  if (c.war && !c.war.counted) { c.war.counted = true; c.warsIn = (c.warsIn || 0) + 1; c._warStudents = (c.students || []).filter((x) => x.alive).length; }
  if (!c.war && c._warStudents != null) {
    if (c._warStudents > 0 && (c.students || []).filter((x) => x.alive).length >= c._warStudents) deed(c, L, "noneleft", c.name);
    c._warStudents = null;
  }
  echoTick(c, L);
  crisisTick(c, L);
  studentLifeTick(c, L);
  legacyEvents(c, L);
  deedsTick(c, L);
}
