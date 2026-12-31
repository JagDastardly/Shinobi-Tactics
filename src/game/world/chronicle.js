/* The Chronicle, echoes, legends, family lines */
import { lift, studentAge } from "../core/grown.js";
import "../law/scales.js"; /* load order: keep this line first */
import { ask } from "../systems/registry.js";
import { wovenFor } from "../data/looks.js";
import { early } from "../core/oldwords.js";
import { tidy } from "../core/text.js";
import { CLANS, VILLAGES } from "../data/villages.js";
import { eraOf, NAMED, NAMED_ID_BY_NAME, freshName, newsItem } from "../data/shinobi.js";
import { buildIronCase, ironNations, treatyHolds } from "../law/scales.js";
import { safeTick } from "./organizations.js";
import { chronSubjects } from "./consequences.js";
import { kageDecide, remember, rememberVillage } from "./memory.js";
import { commandDoctrine } from "../war/warroom.js";
import { GREAT_WARS, VILLAGE_FOUNDED, cap, villageExists } from "./kagelines.js";
import { vName2 } from "./incidents.js";
import { landOf } from "./lands.js";
import { ORDINALS } from "./village.js";
import { P, cl, pick, power, roll, rr } from "../core/helpers.js";
import { bookName } from "../powers/arts.js";
import { lordOf } from "../core/leads.js";
/* ============================ THE CHRONICLE ============================
   Every system in the game already wrote history somewhere: the Times, the
   Histories, the Records, the Book of Precedent, the Record of the Arbiter.
   None of them knew about each other, and none of them outlived the character
   who read them. The Chronicle is the one history of this save. It runs
   across generations, it remembers what caused what, it knows when the paper
   got it wrong, and it lets the stories people tell drift away from what
   actually happened. */
export const CHRON_CAT = { OBITUARIES: "deaths", WAR: "war", "THE COURTS": "courts", "BINGO BOOK": "outlaws", "THE BEASTS": "beasts", "THE VILLAGES": "villages" };

export const CHRON_BROWSE = [["cat", "Category"], ["dec", "Year"], ["era", "Era"], ["w", "War"], ["v", "Village"], ["p", "Person"], ["cl", "Clan"], ["o", "Organization"], ["court", "Court cases"]];

export const CHRON_CATS = [["all", "Everything"], ["line", "Your line"], ["war", "Wars"], ["courts", "Courts & law"], ["deaths", "Deaths"], ["outlaws", "Outlaws"], ["beasts", "Beasts"], ["villages", "Villages"], ["people", "People"], ["legend", "Legends"]];

/* some epithets are names ("the Red Fang") and some only finish one ("of the Akatsuki") */
export const calledBy = (name, ep) => (!ep ? name : /^(of|from|who) /.test(ep) ? name + " " + ep : ep);

export function chron(c, e) {
  if (!c || !e || !e.txt) return null;
  if (!c.chron) c.chron = [];
  e = { ...e, txt: early(c, tidy(e.txt)) };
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
    if (v && y <= c.year) chron(c, { y, cat: "villages", txt: v.name + " was founded" + (v.land ? " in the " + v.land : "") + ".", kind: "canon", big: true });
  });
  GREAT_WARS.forEach((g) => {
    if (g.from <= c.year) chron(c, { y: g.from, cat: "war", txt: "The " + (ORDINALS[g.no - 1] || "") + " Great Ninja War began, over " + g.over + ".", kind: "canon", big: true });
    if (g.to && g.to < c.year) chron(c, { y: g.to, cat: "war", txt: "The " + (ORDINALS[g.no - 1] || "") + " Great Ninja War ended.", kind: "canon", big: true });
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
    if (ask("press", c, e.vid, e.killerVid, 12, "the killing of " + e.name + " ten years ago", {}) === undefined) return; const F = ask("tension", c, e.vid, e.killerVid) || 0;
    chron(c, { cat: "war", cause: e.root, txt: "Ten years after the killing of " + e.name + ", " + vName2(e.vid) + " has held a funeral march along the border of the " + landOf(e.killerVid) + ". " + (F >= 60 ? "Soldiers of both sides stood facing each other all day." : "Nothing happened."), big: false });
  },
  kageMemory: (c, L, e) => {
    chron(c, { cat: "villages", cause: e.root, txt: "Twenty years after " + e.name + " was killed, " + vName2(e.vid) + " still lowers its flags on that day." });
    if (e.killer && isAncestor(c, e.killer) && L) P(L, "It has been twenty years since your " + relOf(c, e.killer) + " killed " + e.name + ". On a mission near " + vName2(e.vid) + " an old man stopped you and said that you have the same eyes.", "n");
    else if (e.killer === c.name && L) P(L, "It has been twenty years since you killed " + e.name + ". In " + vName2(e.vid) + " they still lower the flags on that day.", "n");
  },
  kageHistorians: (c, L, e) => {
    const id = chron(c, { cat: "villages", cause: e.root, kind: "historians", big: true,
      txt: "A historian has published a book about the killing of " + e.name + ", fifty years ago, and says that it kept " + vName2(e.vid) + " out of a war." });
    if (e.killer && isAncestor(c, e.killer) && L) P(L, "The historian who is writing about the killing of " + e.name + " asked you what your family says about " + e.killer + ". You told what your grandmother had told you.", "n");
    return id;
  },
  /* a lie the paper printed, and the day it stopped being one */
  truth: (c, L, e) => {
    const x = chronById(c, e.entry); if (!x || x.revealed) return;
    x.revealed = c.year;
    chron(c, { cat: x.cat, cause: x.id, line: x.line, big: true, txt: "It has come out that " + x.truth + ". " + (c.year - x.y === 1 ? "For a year" : "For " + (c.year - x.y) + " years") + " everybody had been told: " + (x.reported || "something else") + "." });
    newsItem(c, "There is new evidence from the year " + x.y + ": " + x.truth + ". Until now people had believed something else.", "THE COURTS");
    if (x.line === c.name && L) { P(L, "Everybody knows now that " + x.truth + ". " + (c.rogue ? "It has been added to your page in the Bingo Book." : "You had to explain yourself to the Kage's office."), "b"); if (c.rogue) c.infamy = cl(c.infamy + 10); else c.standing = cl(c.standing - 10); }
    else if (x.line && isAncestor(c, x.line) && L) { P(L, "It has come out that " + x.truth + ". That was your " + relOf(c, x.line) + ", and some people do not greet you anymore because of it.", "b"); c.standing = cl(c.standing - 4); }
  },
  /* the legend outgrows the person */
  legend: (c, L, e) => {
    const a = (c.ancestors || []).find((x) => x.name === e.name); if (!a) return;
    const x = chronById(c, e.entry); if (!x) return;
    x.legend = legendOf(a); x.record = recordLine(a);
    a.legend = x.legend;
    chron(c, { cat: "legend", cause: x.id, line: a.name, big: true, txt: "People in " + (a.village || "the villages") + " tell a story about " + calledBy(a.name, a.epithet) + ". " + x.legend });
    deed(c, L, "legendgrew", a.name);
    if (L) P(L, "Children in " + (a.village || "the village") + " tell each other a story about your " + (relOf(c, a.name) || "ancestor") + ". " + x.legend + " You know that it was different.", "n");
  },
  /* a treaty, a generation later */
  treaty: (c, L, e) => {
    const I = c.iron; const t = I && (I.treaties || []).find((x) => x.name === e.name && !x.broken);
    if (!t || !villageExists(c, t.a) || !villageExists(c, t.b)) return;
    const who = roll(50) ? t.a : t.b;
    const id = chron(c, { cat: "courts", cause: e.root, big: true, txt: vName2(who) + " wants to end " + t.name + ", " + (c.year - t.year === 1 ? "a year" : (c.year - t.year) + " years") + " after it was signed at Tetsu." });
    kageDecide(c, who, "rejected", "challenged " + t.name);
    rememberVillage(c, who, "We challenged " + t.name, -1);
    newsItem(c, vName2(who) + " wants to end " + t.name + ", which was signed " + yrsAgo(c, t.year) + " at Tetsu. Its envoy says that the prices and borders in it are out of date.", "THE COURTS", true);
    if (e.author && e.author !== c.name && isAncestor(c, e.author) && !c.dilemma && c.age >= 14) {
      c.dilemma = "treatychallenge"; c.dilemmaCtx = { name: t.name, who, author: e.author, root: id };
    } else if (e.author === c.name && !c.dilemma) {
      c.dilemma = "treatychallenge"; c.dilemmaCtx = { name: t.name, who, author: c.name, root: id };
    } else if (roll(40)) {
      t.broken = c.year;
      chron(c, { cat: "courts", cause: id, big: true, txt: vName2(who) + " has left " + t.name + ". The treaty is over." });
      newsItem(c, vName2(who) + " has left " + t.name + ", which was signed " + yrsAgo(c, t.year) + ". The treaty is over.", "THE COURTS");
    }
  },
  warEnded: (c, L, e) => {
    chron(c, { cat: "war", cause: e.root, txt: vName2(e.a) + " and " + vName2(e.b) + " have put up a monument in the place where their armies laid down their weapons " + (c.year - e.at) + " years ago." + (e.by ? " The name of the Arbiter is on it: " + e.by + "." : "") });
    if (e.by && isAncestor(c, e.by) && L) P(L, "There is a monument now where " + vName2(e.a) + " and " + vName2(e.b) + " stopped fighting, and the name of your " + relOf(c, e.by) + " is on it. You went there and cleaned the bird droppings off.", "g");
  },
  accord: (c, L, e) => {
    const ok = roll(60);
    chron(c, { cat: "courts", cause: e.root, big: !ok, txt: ok ? e.name + " is thirty years old, and both sides have kept to it." : pick(ironNationsOr(c)) + " is accused of breaking " + e.name + ", which is thirty years old." });
  },
  annexed: (c, L, e) => {
    chron(c, { cat: "villages", cause: e.root, big: true, txt: "Twenty years after " + e.name + " was annexed, its former shinobi meet in the old academy again. They want their village back." });
    newsItem(c, "Former shinobi of " + e.name + " meet in their old academy again, twenty years after the village was annexed. They want it back.", "THE VILLAGES");
  },
  razed: (c, L, e) => {
    chron(c, { cat: "villages", cause: e.root, txt: "People who survived the burning of " + e.name + " " + (c.year - e.at) + " years ago have founded a settlement in the hills. They have given it a new name." });
    newsItem(c, "People from " + e.name + ", which was burned " + (c.year - e.at) + " years ago, have built themselves a new settlement in the hills.", "THE VILLAGES");
  },
  missionWar: (c, L, e) => {
    if (!villageExists(c, e.a) || !villageExists(c, e.b)) return;
    const W = c.world; if (!W || !W.wars) return;
    if (W.wars.some((w) => w.years > 0 && [w.a, w.b].includes(e.a) && [w.a, w.b].includes(e.b))) return;
    if (treatyHolds(c, L, e.a, e.b)) { chron(c, { cat: "war", cause: e.root, txt: vName2(e.a) + " and " + vName2(e.b) + " have not talked to each other since the envoy was killed, but the treaty between them holds." }); return; }
    ask("press", c, e.a, e.b, 26, "the envoy who was killed on the road", { grave: 1, by: e.by || null }); chron(c, { cat: "war", cause: e.root, line: e.by || null, txt: vName2(e.a) + " has closed its embassy in " + vName2(e.b) + " because of the envoy who was killed." });
  },
  studentTech: (c, L, e) => {
    const st = (c.formerStudents || []).concat(c.lineStudents || []).find((s) => s.name === e.student);
    if (!st || st.dead) return;
    st.passed = true;
    chron(c, { cat: "villages", cause: e.root, line: e.teacher, txt: e.student + " teaches " + e.tech + " to a new squad. " + e.student + " had learned it from " + e.teacher + "." });
    if (e.teacher === c.name && L) P(L, e.student + " teaches " + e.tech + " to a new squad now, exactly as you did it, except for one seal.", "g");
    else if (isAncestor(c, e.teacher) && L) P(L, e.student + ", who learned " + e.tech + " from your " + relOf(c, e.teacher) + ", teaches it to a new squad now.", "g");
    deed(c, L, "longshadow", e.teacher);
  },
};

export const ironNationsOr = (c) => { const n = typeof ironNations === "function" ? ironNations(c) : []; return (n.length ? n : ["konoha"]).map(vName2); };

export function legendOf(a) {
  const nm = calledBy(a.name, a.epithet);
  if (a.tags.includes("arbiter")) return "They say that " + nm + " was the judge of the five nations for forty years, and that all the judgments were fair.";
  if (a.tags.includes("kage")) return "They say that " + nm + " was asked three times to become Kage, and only said yes in order to stop a war.";
  if (a.tags.includes("akatsuki") || a.tags.includes("criminal")) return "They say that " + nm + " comes for children who stay out after dark.";
  if ((a.kills || 0) >= 10) return "They say that " + nm + " beat " + Math.max(100, Math.round(a.kills * rr(12, 28) / 10) * 10) + " shinobi without any help.";
  return "They say that " + nm + " never lost a fight.";
}

export function recordLine(a) {
  if (a.tags.includes("arbiter")) return (a.rulings || 0) + " judgments at Tetsu. Some of them were changed later.";
  if (a.tags.includes("kage")) return "Was asked once, and said yes.";
  if (a.tags.includes("akatsuki") || a.tags.includes("criminal")) return (a.kills || 0) + " people killed. None of them was a child.";
  if ((a.kills || 0) >= 10) return (a.kills || 0) + " people killed.";
  return "Lost several fights, and says so in letters.";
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
  kage: { n: "A Kage's family", d: "Officials are friendlier to you than to others, and some of them want something for it." },
  hero: { n: "A war hero's family", d: "People expect great things from you." },
  legend: { n: "A legend's family", d: "Everybody asks whether the stories are true." },
  criminal: { n: "A criminal's family", d: "Officials recognize the name and search your bags." },
  akatsuki: { n: "An Akatsuki family", d: "Hunter-nin still have your family on a list." },
  arbiter: { n: "The Arbiter's family", d: "In the Land of Iron people know your family name." },
  judge: { n: "A judge's family", d: "Some of the people who were sentenced then are free again." },
  clanhead: { n: "The head's line", d: "The elders of the clan greet you before the others." },
};

export function familyOf(c) {
  const out = {};
  (c.ancestors || []).slice().reverse().slice(0, 3).forEach((a, i) => {
    (a.tags || []).forEach((t) => { if (!out[t]) out[t] = { tag: t, who: a.name, rel: relOf(c, a.name), strength: 3 - i, epithet: a.epithet }; });
  });
  return Object.values(out);
}

export const LEGACY_LINES = {
  kage: (f) => ["Your " + f.rel + " once helped somebody in the Kage's office, and this year that person helped you.", (c) => { c.standing = cl(c.standing + 3); c.ryo += 20000; }],
  hero: (f) => ["People expect great things from you because of your " + f.rel + ". A Jonin told you so in front of your whole squad.", (c) => { c.standing = cl(c.standing + 2); }],
  legend: (f) => ["A child at the Academy asked whether you were really related to " + calledBy(f.who, f.epithet) + ". You said yes, and had to answer questions for a week.", (c) => { c.stats.con = cl(c.stats.con + 2); }],
  criminal: (f) => ["A village official recognized your family name at the gate and searched your pack twice. Your " + f.rel + " has been dead for years, and is still in the Bingo Book.", (c) => { c.standing = cl(c.standing - 2); }],
  akatsuki: (f) => ["A hunter-nin followed you for three days, because somebody in your family was in the Akatsuki. Then he told you so, and went home.", (c) => { c.infamy = cl((c.infamy || 0) + 2); }],
  arbiter: (f) => ["The current Arbiter recognized your surname when you passed through the Land of Iron, and asked after your " + f.rel + " for an hour.", (c) => { c.standing = cl(c.standing + 3); if (!c.ironToken && c.iron && !c.iron.seated && c.age >= 25 && roll(30)) { c.ironToken = c.year; } }],
  judge: (f) => ["Somebody your " + f.rel + " once sent to prison is free again, and has asked in the village where you live.", (c) => { c.stats.int = cl(c.stats.int + 1); }],
  clanhead: (f) => ["At the meeting of the clan you were given a seat at the front, because your " + f.rel + " once led it.", (c) => { c.standing = cl(c.standing + 2); }],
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
  ["Senju", "Uchiha", "rivalry", 850, "a war that is older than both of their leaders"],
  ["Nara", "Akimichi", "friendship", 890, "the Ino-Shika-Cho formation"],
  ["Nara", "Yamanaka", "friendship", 890, "the Ino-Shika-Cho formation"],
  ["Hyuga", "Uchiha", "rivalry", 895, "the question whose eyes see more"],
  ["Senju", "Uzumaki", "marriage", 895, "the marriage of Mito Uzumaki and Hashirama Senju"],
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
  const old = eraOf(c).hideVillages, why = {
    rivalry: pick(old ? ["a well that both of them use", "a mission both of them had been hired for", "a bridge that one of them burned down", "a pass through the mountains"] : ["a final of the Chunin Exams that both sides say they have won", "a promotion that only one of them got", "a seat on the council", "a wedding one of them did not come to"]),
    feud: pick(old ? ["a child who was killed on the road", "a stolen scroll", "a marriage that was promised and never happened", "prisoners who did not come home"] : ["a death on a mission that each blames the other for", "a stolen scroll", "an insult at a funeral"]),
    friendship: pick(["two heirs who saved each other in the same war", "a debt that was paid back before anybody asked for it", "a squad whose members still meet every week"]),
    alliance: pick(["an enemy they share", old ? "a winter that neither of them would have survived alone" : "a vote in the council that both of them needed", "land that neither of them could defend alone"]),
    marriage: pick(["a match that both heads had arranged", "a match that nobody had arranged", "two heirs who ran away together and were forgiven"]),
  }[shift];
  setClanRel(c, a, b, shift, why);
  if ([a, b].includes(c.clan) && L) P(L, "The " + (a === c.clan ? b : a) + " and your clan are " + REL_WORDS[shift] + " now: " + why + ".", shift === "feud" ? "b" : "n");
}


/* ---- the Deeds of the Age: they belong to the family, and stay with it ---- */
export const DEEDS = [
  { id: "impossiblepeace", n: "The Impossible Peace", d: "End a war as the Arbiter, without anybody losing land." },
  { id: "emptythrone", n: "The Empty Throne", d: "Become Kage without ever fighting for the seat." },
  { id: "longshadow", n: "The Long Shadow", d: "Teach somebody a technique that they pass on after you." },
  { id: "unbroken", n: "The Unbroken Line", d: "Carry one bloodline through five generations." },
  { id: "scalesremember", n: "The Scales Remember", d: "Make a judgment that is still quoted fifty years later." },
  { id: "noneleft", n: "No One Left Behind", d: "Come through a war with every one of your students alive." },
  { id: "kingmaker", n: "The Kingmaker", d: "Support the one who wins a struggle for the seat of a Kage." },
  { id: "surpassed", n: "Surpassed", d: "Have a student become stronger than you." },
  { id: "bloodremembers", n: "Blood Remembers", d: "Belong to a clan whose rivalry has lasted a hundred years." },
  { id: "handstayed", n: "The Hand That Stayed Clean", d: "Be the Arbiter for twenty years without taking a bribe." },
  { id: "twobooks", n: "A Name In Two Books", d: "Be in the Bingo Book, and make a judgment that later courts quote." },
  { id: "legendgrew", n: "The Legend Outgrew Them", d: "People tell a story about somebody in your family, and it is not quite true." },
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
  chron(c, { cat: "legend", line: who || c.name, big: true, txt: (who || c.name) + " has done a Deed of the Age: " + D2.n + "." });
  if (L) P(L, "A Deed of the Age: " + D2.n + ". " + D2.d + (wovenFor(id) ? " Your family can now wear the " + wovenFor(id) + " pattern on a coat." : ""), "e");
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
    if (st.pupil || st.dead || st.rogue || /killed|never formally declared|went back to the life the histories/.test(st.fate || "") || NAMED_ID_BY_NAME[st.name]) return;
    const teacher = st.teacher || teacher0 || c.name;
    const mine = teacher === c.name;
    if (st.rel == null) st.rel = mine ? rr(55, 85) : rr(40, 70);
    if (!st.path) st.path = [];
    lift(st, roll(60) ? 1 : 0, studentAge(c, st), { by: power(c) });
    /* what you did that they noticed */
    if (mine && c.rogue && !st.hurtRogue) { st.hurtRogue = true; st.rel = cl(st.rel - 40); st.why = "You left the village, and " + st.name + " had to write your page in the Bingo Book."; }
    if (mine && !st.surpassed && st.pw > power(c) && c.age >= 30) {
      st.surpassed = c.year; st.path.push({ y: c.year, t: "became stronger than " + teacher });
      if (L && !spoke) { P(L, st.name + " beat you in a training fight for the first time, helped you up, and apologized.", "g"); spoke = true; }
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
      if (st.rank === "Elder of the council") chron(c, { cat: "villages", line: teacher, txt: st.name + ", a student of " + teacher + ", has been elected to the council." });
    } else if (ev === "tech") {
      st.passedPlanned = true;
      st.path.push({ y: c.year, t: "developed a new technique from " + st.teach });
      const id = chron(c, { cat: "villages", line: teacher, txt: st.name + " has developed a new technique from " + st.teach + ", which " + teacher + " had taught." });
      if (L) P(L, cap(who) + " has developed a new technique from " + st.teach + ", and has sent you the scroll. In the margin is a question for you.", "g");
      echo(c, "studentTech", rr(4, 12), { student: st.name, tech: st.teach, teacher, root: id });
    } else if (ev === "marry") {
      st.married = true;
      const clan = pick(RIVAL_CLANS());
      const r = clanRelOf(c, clan, c.clan);
      const hated = mine && r && (r.kind === "rivalry" || r.kind === "feud");
      st.path.push({ y: c.year, t: "married into the " + clan + " clan" });
      if (hated) { st.rel = cl(st.rel - 15); st.why = st.name + " married into the " + clan + " clan, and you did not come to the wedding."; }
      if (L) P(L, cap(who) + " has married into the " + clan + " clan." + (hated ? " Your clan and the " + clan + " are " + REL_WORDS[r.kind] + ". You had been invited, and did not go." : ""), hated ? "b" : "n");
    } else if (ev === "rogue") {
      const why = pick(["after a quarrel with the council about a mission where two people were killed", "because the village would not send anybody to look for a missing friend", "with a sealed scroll from the archive", "after refusing an order to burn down a farm"]); st.rogue = c.year; st.path.push({ y: c.year, t: "left the village " + why });
      bookName(c, { name: st.name, rank: "Missing-nin", tier: st.pw >= 70 ? "A" : "B", why: "left the village " + why, by: vName2(c.village), from: c.village, pw: st.pw });
      chron(c, { cat: "outlaws", line: teacher, big: st.pw >= 75, txt: st.name + ", once a student of " + teacher + ", has left " + vName2(c.village) + " " + why + "." });
      if (L) P(L, cap(who) + " has left the village " + why + ". Hunter-nin asked you for everything you know about how " + st.name + " fights.", "b");
      if (mine) c.standing = cl(c.standing - 4);
    } else if (ev === "die") {
      st.dead = c.year; st.path.push({ y: c.year, t: "was killed on a mission" });
      chron(c, { cat: "deaths", line: teacher, txt: st.name + ", once a student of " + teacher + ", has been killed on a mission." });
      if (L) P(L, cap(who) + " has been killed on a mission. " + (mine ? "The family asked you to say a few words at the funeral." : "The family sent you a letter, because of your " + (relOf(c, teacher) || "family") + "."), "b");
    } else if (ev === "accuse") {
      st.rel = cl(st.rel - 20); st.path.push({ y: c.year, t: "accused " + teacher + " before the tribunal" });
      c.infamy = cl((c.infamy || 0) + 6);
      chron(c, { cat: "courts", line: c.name, big: true, txt: st.name + " has accused " + c.name + " before the tribunal of " + vName2(c.village) + ". " + c.name + " had been the teacher of " + st.name + "." });
      if (L) P(L, "Your former student " + st.name + " has accused you before the tribunal of " + vName2(c.village) + ", and told them where you used to hide.", "b");
    } else if (ev === "arbiter") {
      c.iron.npcArbiter = { name: st.name, since: c.year };
      st.path.push({ y: c.year, t: "was named Arbiter of the Iron Scales" });
      chron(c, { cat: "courts", line: teacher, big: true, txt: st.name + ", once a student of " + teacher + ", has been elected Arbiter of the Iron Scales." });
      newsItem(c, st.name + " has been elected Arbiter of the Iron Scales. The new Arbiter once learned from " + teacher + ".", "THE COURTS", true);
      if (L && mine) P(L, st.name + " is the Arbiter of the Iron Scales now, and has written to you: “You told us to listen to the quiet one first. I do that here every day.”", "e");
    }
  }));
}


/* ---- when a seat changes hands badly ---- */
export const CRISIS_BACKERS = { council: "the council", daimyo: "the daimyo", clans: "most of the clans", people: "the people in the streets" };

export function crisisStart(c, vid, why) {
  if (!vid || !villageExists(c, vid) || lordOf(c, vid)) return; /* whoever rules the country is asked for the signature instead (systems/officeDays.js) */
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
  k.root = chron(c, { cat: "villages", big: true, txt: k.holder + " has the seat of " + vName2(vid) + ", but three others want it: " + k.cands.slice(1).map((x) => x.n + ", who has the support of " + CRISIS_BACKERS[x.k]).join("; ") + "." });
  newsItem(c, k.holder + " has the seat of " + vName2(vid) + ", but the daimyo, the clans and the people in the streets each want somebody else.", "THE VILLAGES");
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
    if (ln.current.name !== k.holder) { chron(c, { cat: "villages", cause: k.root, txt: "The struggle for the seat of " + vName2(k.vid) + " is over, because there is a new leader already." }); return; }
    if (ln.current.id) k.named = true;
    if (ln.current.caretaker) { chron(c, { cat: "villages", cause: k.root, txt: "The struggle for the seat of " + vName2(k.vid) + " is over. Somebody leads the village until the heir is old enough." }); return; }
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
      txt = "The struggle for the seat of " + vName2(k.vid) + " has led to fighting in the streets. " + ln.current.name + " is still in office, and eleven houses have burned down.";
      win = "strife";
    } else if (win === "council") {
      const contested = roll(35);
      if (contested && W.stability) W.stability[k.vid] = cl((W.stability[k.vid] || 50) - 6);
      txt = contested ? ln.current.name + " has kept the seat of " + vName2(k.vid) + ", but almost half of the Jonin had voted against it." : ln.current.name + " has kept the seat of " + vName2(k.vid) + ". The three others have given up.";
    } else {
      const old = ln.current.name;
      ln.current = { ...ln.current, name: cand.n, id: null };
      if (c.kages && c.kages[k.vid]) c.kages[k.vid] = { ...c.kages[k.vid], named: null, name: cand.n };
      txt = win === "daimyo" ? "The daimyo has put " + cand.n + " in charge of " + vName2(k.vid) + ". " + old + " has been given a post on the coast."
        : win === "clans" ? "The clans have made " + cand.n + " the leader of " + vName2(k.vid) + ". " + old + " gave up the seat, because nobody wanted to fight in the streets."
        : "Thousands of people went with " + cand.n + " to the Kage's office of " + vName2(k.vid) + ", and the guards let them in. " + old + " has given up the seat.";
    }
    const id = chron(c, { cat: "villages", cause: k.root, big: true, txt });
    newsItem(c, txt, "THE VILLAGES", true);
    if (k.backed) {
      const won = k.backed === win || (k.backed === "council" && win === "strife");
      c.standing = cl(c.standing + (won ? 8 : -6));
      if (L) P(L, won ? "The one you supported leads the village now, and has thanked you for it." : "The one you supported has lost. People who were on the other side do not greet you anymore.", won ? "g" : "b");
      if (won) deed(c, L, "kingmaker", c.name);
    }
    /* the court at Tetsu is asked who to write to */
    if (c.iron && c.iron.seated && win !== "council" && typeof buildIronCase === "function") {
      const cs = buildIronCase(c, { kind: "nokage", b: k.vid });
      if (cs) { c.iron.docket = (c.iron.docket || []).concat([cs]); if (L) P(L, "Four nations have asked the court whether they should accept the new leader of " + vName2(k.vid) + ". You will have to decide it.", "n"); }
    } else if (win !== "council" && roll(40)) {
      chron(c, { cat: "courts", cause: id, txt: "The Iron Scales have accepted " + (cand ? cand.n : ln.current.name) + " as the leader of " + vName2(k.vid) + "." });
    }
  });
  c.crises = (c.crises || []).filter((k) => !k.done || c.year - k.done < 30);
}


export function crisisBack(c, L, who) {
  const k = (c.crises || []).find((x) => !x.done && x.vid === ((c.dilemmaCtx || {}).vid));
  if (!k) return;
  k.backed = who;
  const cand = k.cands.find((x) => x.k === who);
  k.cands.forEach((x) => remember(c, x.n, x.k === who ? "You supported me when I wanted the seat of " + vName2(k.vid) : "You were against me when I wanted the seat of " + vName2(k.vid), x.k === who ? 5 : -3));
  chron(c, { cat: "villages", cause: k.root, line: c.name, txt: c.name + " supports " + (cand ? cand.n : "one of them") + " in the struggle for the seat of " + vName2(k.vid) + "." });
  P(L, "You said in public that you want " + (cand ? cand.n : "a new leader") + " to lead the village. It will be decided within a year.", "n");
}

export function treatyDefend(c, L, keep, standing) {
  const x = c.dilemmaCtx || {}; const I = c.iron;
  const t = I && (I.treaties || []).find((y) => y.name === x.name && !y.broken);
  if (!t) return;
  c.standing = cl(c.standing + standing);
  if (roll(keep)) {
    chron(c, { cat: "courts", cause: x.root, line: c.name, big: true, txt: t.name + " stays in force. " + c.name + (standing >= 6 ? " had spoken for it at Tetsu." : " had written to the court.") });
    P(L, t.name + " stays in force. " + (standing >= 6 ? "The court wanted to hear what you had to say about it, and agreed with you." : "The court has read what you wrote."), "g");
  } else {
    t.broken = c.year;
    chron(c, { cat: "courts", cause: x.root, big: true, txt: vName2(x.who || t.a) + " has left " + t.name + ". The treaty is over." });
    newsItem(c, vName2(x.who || t.a) + " has left " + t.name + ", which was signed " + yrsAgo(c, t.year) + ". The treaty is over.", "THE COURTS");
    P(L, vName2(x.who || t.a) + " has left " + t.name + ", and the treaty is over.", "b");
  }
}


/* ---- what a mission changes, when it is the kind of mission that can ---- */
export const pairKey = (a, b) => [a, b].sort().join("|");

export function calmHolds(c, a, b) {
  const W = c.world; const until = W && W.calm && W.calm[pairKey(a, b)];
  if (!until || c.year > until || !roll(70)) return false;
  newsItem(c, vName2(a) + " and " + vName2(b) + " are still talking to each other, and have called back the soldiers from the border.", "WAR");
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
      chron(c, { cat: "courts", line: c.name, txt: c.name + " has brought an envoy from " + vName2(mine) + " to " + vName2(to) + ". The two villages are talking to each other." });
      P(L, "You brought the envoy to " + vName2(to) + ". As long as they are talking to each other, there will be no war between your villages.", "g");
    } else {
      const id = chron(c, { cat: "war", line: c.name, big: true, txt: "An envoy from " + vName2(mine) + " has been killed on the road to " + vName2(to) + ". " + c.name + " was the escort.", truth: "the squad of " + c.name + " had walked into an ambush of robbers with the envoy", reported: "the envoy was murdered by " + vName2(to) + "'s shinobi" });
      echo(c, "missionWar", 1, { a: mine, b: to, root: id, by: c.name });
      echo(c, "truth", rr(10, 30), { entry: id });
      P(L, "The envoy is dead. " + vName2(mine) + " blames " + vName2(to) + ". You know that it was robbers, and that you had chosen the road.", "b");
    }
  } else if (story.stake === "courier") {
    const war = (W.wars || []).find((w) => w.years > 0 && w.a !== c.village && w.b !== c.village);
    if (!war) { P(L, "When you arrived, the war was already over, and nobody needed the letter anymore.", "n"); return; }
    if (win) { war.years = Math.min(war.years, 1); chron(c, { cat: "war", line: c.name, big: true, txt: c.name + " brought an offer of peace to both armies. " + vName2(war.a) + " and " + vName2(war.b) + " have agreed to stop fighting within a year." }); P(L, "You carried the offer through both lines, and both commanders have signed it. The war between " + vName2(war.a) + " and " + vName2(war.b) + " will be over within a year.", "e"); }
    else { war.years += 2; chron(c, { cat: "war", line: c.name, txt: "An offer of peace between " + vName2(war.a) + " and " + vName2(war.b) + " was lost on the way. The war goes on." }); P(L, "You lost the letter with the offer of peace. The war between " + vName2(war.a) + " and " + vName2(war.b) + " goes on.", "b"); }
  } else if (story.stake === "convoy") {
    const vid = villageExists(c, c.village) ? c.village : null; if (!vid) return;
    W.stability = W.stability || {};
    if (win) { W.stability[vid] = cl((W.stability[vid] || 50) + 6); chron(c, { cat: "villages", line: c.name, txt: c.name + " has brought grain to the villages of the " + (VILLAGES.find((v) => v.id === vid) || {}).land + " that had nothing to eat." }); P(L, "You brought the grain to four towns, and they have enough to eat for the winter.", "g"); }
    else {
      W.stability[vid] = cl((W.stability[vid] || 50) - 8);
      const n = rr(6, 22) * 1000;
      const id = chron(c, { cat: "villages", big: true, txt: "A convoy with grain for the " + (VILLAGES.find((v) => v.id === vid) || {}).land + " was lost on the road. " + n.toLocaleString("en-US") + " people have left, because they had nothing to eat." });
      newsItem(c, "A convoy with grain for the " + (VILLAGES.find((v) => v.id === vid) || {}).land + " was lost on the road. " + n.toLocaleString("en-US") + " people have left the country, because they had nothing to eat.", "THE VILLAGES");
      echo(c, "razed", rr(8, 15), { name: "the famine towns of the " + (VILLAGES.find((v) => v.id === vid) || {}).land, root: id });
      P(L, "You lost the convoy. In four towns people have nothing to eat, and many of them have left the country.", "b");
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
  (c.razed || []).forEach((nm) => { if (!seenRazed.includes(nm)) { const id = chron(c, { cat: "villages", big: true, txt: nm + " has been burned to the ground." }); echo(c, "razed", rr(12, 18), { name: nm, root: id }); } });
  c._razedSeen = (c.razed || []).slice();
  VILLAGES.forEach((v) => {
    const ln = c.line && c.line[v.id];
    if (ln && ln.annexedYear && !(c._annexSeen || []).includes(v.id)) {
      c._annexSeen = (c._annexSeen || []).concat([v.id]);
      const id = chron(c, { cat: "villages", big: true, txt: v.name + " has been annexed, and has no Kage anymore." });
      echo(c, "annexed", 20, { name: v.name, root: id });
    }
  });
  if (c.spouse && c._spouseSeen !== c.spouse.name) {
    c._spouseSeen = c.spouse.name;
    const sur = (c.spouse.name || "").split(" ").slice(-1)[0];
    if (RIVAL_CLANS().includes(sur) && sur !== c.clan) setClanRel(c, c.clan, sur, "marriage", c.name + " married " + c.spouse.name);
    chron(c, { cat: "villages", line: c.name, txt: c.name + " and " + c.spouse.name + " have married." });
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
