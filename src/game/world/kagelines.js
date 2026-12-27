/* Who dies of age, and every Kage line */
import "../clans/clanwar.js"; /* load order: keep this line first */
import { BEASTS, VILLAGES } from "../data/villages.js";
import { NAMED, NAMED_ERA, eraIndex, freshName, killNamed, newsItem } from "../data/shinobi.js";
import { isDead } from "./named.js";
import { BORN_YEAR, DEATH_HOW, DEATH_YEAR, TIMELINE, namedAge } from "./calendar.js";
import { crisisStart } from "./chronicle.js";
import { sandboxSpares } from "./legacy.js";
import { POSTWAR_KAGE } from "./news.js";
import { CANON_HOSTS, vName2 } from "./incidents.js";
import { ORDINALS } from "./village.js";
import { P, cl, pick, randName, roll, rr } from "../core/helpers.js";
import { isPlayerNamed } from "./court.js";
import { VILLAGE_FELL, VILLAGE_FOUNDED, VILLAGE_SAVED, snowStands } from "../data/founded.js";


/* ---------------- NOBODY LIVES FOREVER ----------------
   Only the people with a date in DEATH_YEAR were ever mortal. Thirty-seven of
   the eighty named — Naruto, Sasuke, Kakashi, Gaara, Tsunade, Boruto, Sarada
   and the rest of the younger generation among them — had no date at all, so
   they simply never died. Play long enough (which god mode makes easy, though
   it is not the cause) and the Village Roll fills with two-hundred-year-old
   jonin. They get a natural span now, the same as anyone else.

   The span is derived from the id rather than rolled, so it does not change
   when a save is reloaded and the same person does not die twice in two
   playthroughs at two different ages. */
export const AGELESS = ["kaguya", "isshiki", "momoshiki", "urashiki", "code", "eida", "delta", "jigen", "zetsu"];

/* the ones the histories specifically record as outliving everybody */
export const LONG_LIVED = { onoki: 40, chiyo: 34, kakuzu: 30, hiruzen: 18, danzo: 16, tsunade: 26, orochimaru: 30 };

export function lifespanOf(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973;
  return 71 + (h % 19) + (LONG_LIVED[id] || 0);
}

/* age of somebody who is still standing, or null if the calendar does not apply */
export function livingAge(c, id) {
  const b = BORN_YEAR[id];
  if (b == null || !c || !c.year) return null;
  return c.year - b;
}

export function naturalDeaths(c, L) {
  /* Everyone the calendar can place, not only whoever is on the current era's
     roster. Scanning the roster alone meant anybody off-screen kept not-ageing
     and could be seeded back in two centuries later, still breathing. */
  Object.keys(BORN_YEAR).forEach((id) => {
    if (!NAMED[id] || isDead(c, id)) return;
    if (AGELESS.includes(id) || isPlayerNamed(c, id)) return;
    if (DEATH_YEAR[id] != null) return;          /* the histories already set their date */
    const age = livingAge(c, id);
    if (age == null) return;                     /* nobody the calendar can place */
    const span = lifespanOf(id);
    if (age < span) return;
    /* past their span it is a rising chance each year rather than a cliff */
    if (!roll(cl(28 + (age - span) * 9, 28, 100))) return;
    killNamed(c, id, L, pick([
      "died of old age, having outlived most of the people they started with",
      "died at " + age + ", in their own bed, which almost nobody in this line of work manages",
      "died after a long illness",
      "was found gone one morning at " + age + ", with the tea still warm",
    ]));
  });
}

export function applyHistoricDeaths(c, L) {
  Object.keys(DEATH_YEAR).forEach((id) => {
    if (c.year < DEATH_YEAR[id]) return;
    if (!NAMED[id] || (c.dead || []).includes(id)) return;
    if (sandboxSpares(c, id)) return;
    killNamed(c, id, L, DEATH_HOW[id] || pick(["died in the year the histories give", "was buried with the honours of their rank", "died of wounds that had been catching up with them for years", "died in the field, and the report is one line long"]));
  });
}

/* everyone the histories already buried before you drew breath. no obituaries, no
   headlines — they were gone before you could have read about it. */
/* the back issues: what the paper carried in the few years before you were old enough
   to read it. built from what actually happened, dated to the year it happened. */
export function seedBackIssues(c, span) {
  const from = (c.birthYear || 0) - (span || 6), to = c.birthYear || 0;
  const items = [];
  const push = (year, txt, cat, big) => { if (year >= from && year <= to) items.push({ year, txt, cat, big: !!big }); };

  Object.keys(DEATH_YEAR).forEach((id) => {
    if (!NAMED[id]) return;
    push(DEATH_YEAR[id], NAMED[id].name + ", " + NAMED[id].title + ", " + (DEATH_HOW[id] || pick(["died in the year the histories give", "was buried with the honours of their rank", "died of wounds that had been catching up with them for years", "died in the field, and the report is one line long"])) + ".", "OBITUARIES", NAMED[id].lvl >= 88);
  });
  VILLAGES.forEach((v) => {
    const f = VILLAGE_FOUNDED[v.id];
    push(f, v.name + " has been founded in the " + v.land + ". They are calling it a village hidden in the leaves of a new idea, and three countries are already uneasy about it.", "THE VILLAGES", true);
    const ln = c.line && c.line[v.id];
    if (!ln) return;
    const seq = (ln.past || []).concat(ln.current ? [ln.current] : []);
    seq.forEach((next, i) => {
      if (i === 0) return;
      const prev = seq[i - 1];
      /* a returning Kage keeps the number they already had — Hiruzen is the Third twice over */
      const firstHeld = next.id ? seq.findIndex((x) => x.id === next.id) : i;
      const ord = ORDINALS[(firstHeld >= 0 ? firstHeld : i)] || "Latest";
      const word = v.kage || "Kage";
      push(next.from, next.name + (next.id && firstHeld < i ? " has taken the hat again as " : " has been named ") + ord + " " + word + " of " + v.name + ", succeeding " + prev.name + ".", "THE VILLAGES", v.id === c.village);
    });
  });
  Object.keys(CANON_HOSTS).forEach((bid) => {
    const b = BEASTS.find((x) => x.id === +bid);
    (CANON_HOSTS[bid] || []).forEach((r) => {
      if (!b) return;
      push(r.from, (r.id && NAMED[r.id] ? NAMED[r.id].name : r.n) + " carries the " + b.tails + "-Tails now. " + vName2(b.v) + " confirmed the seal and nothing else.", "THE BEASTS", b.tails >= 8);
    });
  });
  GREAT_WARS.forEach((g) => {
    push(g.from, "The " + (ORDINALS[g.no - 1] || "Latest") + " Great Ninja War has begun. Every country with shinobi in it is now in it.", "WAR", true);
    push(g.to, "The " + (ORDINALS[g.no - 1] || "Latest") + " Great Ninja War is over. The villages are still counting their dead.", "WAR", true);
  });

  items.sort((a, b) => a.year - b.year);
  items.slice(-9).forEach((it) => {
    if (c.news.some((n) => n.txt === it.txt)) return;
    c.news.unshift({ age: it.year - (c.birthYear || 0), year: it.year, txt: it.txt, cat: it.cat, big: it.big });
  });
  if (c.news.length > 160) c.news.length = 160;
}

export function seedHistoricDeaths(c) {
  if (!c.dead) c.dead = [];
  Object.keys(DEATH_YEAR).forEach((id) => {
    if (DEATH_YEAR[id] > (c.birthYear || 0)) return;
    if (!NAMED[id] || c.dead.includes(id)) return;
    c.dead.push(id);
    c.roster = (c.roster || []).filter((x) => x !== id);
  });
}


/* the four great wars, with who actually fought them and what they were about.
   real fronts, not a five-way free-for-all — Konoha and Suna stood together in
   every one of the first three, the way the records actually have it. */
export const GREAT_WARS = [
  { no: 1, from: 927, to: 940, sides: [["konoha", "suna"], ["kumo", "iwa"]], over: "the borders the founding left unsettled",
    note: "Hashirama Senju was already a year in the ground when it opened. Kirigakure stays out of it, already turning inward toward what it will become. Tobirama Senju dies three years in, covering a retreat, and the map is redrawn twice before anybody signs." },
  { no: 2, from: 958, to: 968, sides: [["konoha", "suna"], ["iwa", "kumo", "kiri"]], over: "Amegakure, and everybody's right to march through it",
    note: "The war that makes three orphans in Ame into something else, and gives three Konoha genin a name." },
  { no: 3, from: 969, to: 973, sides: [["konoha", "suna"], ["iwa"]], over: "Kusagakure and the bridge at Kannabi",
    note: "Kumogakure and Kirigakure sit this one out. Fought mostly by children. Kakashi makes jonin at thirteen and loses Obito the same season." },
  { no: 4, from: 1000, to: 1001, sides: [["konoha", "suna", "kiri", "kumo", "iwa"], ["akatsuki"]], over: "the beasts, and one man's plan for the moon",
    note: "The Allied Shinobi Forces, all five villages under one command for the first and last time." },
];

export const warSides = (no) => (GREAT_WARS.find((g) => g.no === no) || {}).sides || null;

/* nothing is earned twice — every title goes through here */
export function addTitle(c, t) { if (!c) return; if (!c.titles) c.titles = []; if (t && !c.titles.includes(t)) c.titles.push(t); }

export const greatWarsFought = (y) => GREAT_WARS.filter((g) => y >= g.from).length;

export const greatWarAt = (y) => GREAT_WARS.find((g) => y >= g.from && y <= g.to) || null;

export const ERA_ENEMY_TITLE = {
  "Academy Rival": "Clan Rival", "Enemy Genin": "Clan Foot Soldier", "Enemy Chunin": "Clan Warrior",
  "Hunter-nin": "Clan Tracker", "S-rank Missing-nin": "Clan Renegade", "Rival Kage": "Rival Clan Head",
  "Akatsuki Operative": "Sellsword Killer", "Enemy Jinchuriki": "Beast-Touched Warrior",
  "Mist Swordsman": "Blademaster of the Mist", "Puppet Master": "Puppet Craftsman",
  "Bandit Chief": "Bandit Chief", "Hired Blade": "Hired Blade", "Rampaging Beast": "Rampaging Beast",
};

export const cap = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);


/* history happens on schedule whether you are involved or not */
export const HISTORIC = [
  { y: 890, t: "Hashirama Senju and Madara Uchiha have signed. Konohagakure stands in the Land of Fire, and the Warring States Period is over.", c: "THE VILLAGES", big: true },
  { y: 900, t: "The first Kage Summit has been held. Five leaders sat in one room to divide the tailed beasts between them. Nobody left satisfied.", c: "THE COURTS", big: true },
  { y: 926, t: "Hashirama Senju is dead. The First Hokage was the only founder to live long enough to grow old, and Tobirama Senju has taken the hat.", c: "OBITUARIES", big: true },
  { y: 927, t: "The First Great Ninja War has begun. Territorial disputes between the five new villages have finally come to open fighting.", c: "WAR", big: true },
  { y: 930, t: "Tobirama Senju is dead, three years into the war, covering his own squad's retreat from the Gold and Silver Brothers. Hiruzen Sarutobi has the hat and the war.", c: "OBITUARIES", big: true },
  { y: 940, t: "The First Great Ninja War has ended, with the Second Hokage in the ground and neither country holding what it fought for.", c: "WAR", big: true },
  { y: 958, t: "The Second Great Ninja War has begun, twenty years after the last one ended.", c: "WAR", big: true },
  { y: 962, t: "Three Konoha shinobi survived Hanzo of the Salamander at Amegakure. He has named them the Legendary Sannin.", c: "BINGO BOOK", big: true },
  { y: 968, t: "The Second Great Ninja War has ended in treaty. Almost nobody expects it to hold.", c: "WAR", big: true },
  { y: 969, t: "The Third Great Ninja War has begun. Some are calling it a continuation of the last one rather than a new war.", c: "WAR", big: true },
  { y: 973, t: "The Third Great Ninja War is over. Minato Namikaze ended a battle single-handedly and enemy shinobi now have standing orders to flee on sight.", c: "WAR", big: true },
  { y: 983, t: "The Nine-Tails has come over the wall at Konohagakure. The village is burning and the Kage's office is not answering.", c: "THE BEASTS", big: true },
  { y: 985, t: "A criminal organisation calling itself Akatsuki has been identified operating across three countries.", c: "BINGO BOOK", big: true },
  { y: 1000, t: "The Fourth Great Ninja War has begun. All five nations have signed a single alliance for the first time in history.", c: "WAR", big: true },
  { y: 1000, t: "On the second day of the Fourth Great Ninja War, Kaguya Otsutsuki has been sealed. The armies are still in the field.", c: "WAR", big: true },
  { y: 1001, t: "The five nations have made their wartime alliance permanent. Nobody alive remembers a peace like this.", c: "THE COURTS", big: true },
];

export const eraAtYear = (y) => {
  if (y <= TIMELINE[0].from) return TIMELINE[0].id;
  const hit = TIMELINE.find((t) => y >= t.from && y <= t.to);
  return hit ? hit.id : TIMELINE[TIMELINE.length - 1].id;
};

export const eraSpan = (id) => TIMELINE.find((t) => t.id === id);


/* when each hidden village is founded */
export { VILLAGE_FOUNDED };

/* a village that history destroyed has no Kage and fights no wars, unless you live there, or somebody saved or rebuilt it */
const fell = (c, vid) => (vid === "yuki" ? !snowStands(c) : !!VILLAGE_FELL[vid] && (c.year || 0) > VILLAGE_FELL[vid] && c.village !== vid && !(c.opened || {}).Uzumaki && !((c.realm || {}).saved || []).includes(VILLAGE_SAVED[vid]));
export const villageExists = (c, vid) => (c.year || 0) >= (VILLAGE_FOUNDED[vid] || 890) && !fell(c, vid);


/* the canon succession, in order, with how long each held the seat */
export const G = (term) => ({ id: null, term });

export const KAGE_LINE = {
  /* terms are set so each seat lands in the year the histories put it:
     Hashirama through the Founding, Hiruzen through the wars, Minato until 983,
     Hiruzen again after the Nine-Tails, Tsunade for the Fourth War, then the New Era. */
  /* Hashirama 890-926 and Tobirama 926-930, which is what DEATH_YEAR already
     says. The terms used to run a year past both graves, so each brother held
     the hat for a year after the histories had buried him. */
  konoha: [{ id: "hashirama", term: 36, dies: true }, { id: "tobirama", term: 4, dies: true }, { id: "hiruzen", term: 50 }, { id: "minato", term: 4, dies: true }, { id: "hiruzen", term: 13, again: true, dies: true }, { id: "tsunade", term: 8 }, { id: "kakashi", term: 7 }, { id: "narutoAdult", term: 23 }, { id: "shikamaru", term: 30 }],
  suna: [{ id: "reto", term: 24, dies: true }, { id: "shamon", term: 28, dies: true }, { id: "thirdKazekage", term: 42, dies: true }, { id: "rasa", term: 22, dies: true }, { id: "gaara", term: 40 }],
  kumo: [{ id: "firstRaikage", term: 34, dies: true }, { id: "secondRaikage", term: 30, dies: true }, { id: "thirdRaikage", term: 31, dies: true }, { id: "ay", term: 26 }, { id: "darui", term: 30 }],
  iwa: [{ id: "ishikawa", term: 34, dies: true }, { id: "mu", term: 32, dies: true }, { id: "onoki", term: 46 }, { id: "kurotsuchi", term: 30 }],
  kiri: [{ id: "byakuren", term: 30, dies: true }, { id: "gengetsu", term: 28, dies: true }, { id: "thirdMizukage", term: 24, dies: true }, { id: "yagura", term: 18, dies: true }, { id: "mei", term: 20 }, { id: "chojuro", term: 30 }],
  ame: [{ id: "hanzo", term: 80 }, { id: "pain", term: 26 }, { id: "konan", term: 14 }, G(24)],
  taki: [G(26), G(28), G(30), G(26)], kusa: [G(27), G(29), G(31), G(25)],
  yuki: [G(24), G(27), G(22), G(28)],
  yu: [G(25), G(30), G(28), G(28)], uzu: [G(28), G(30), G(26)], oto: [{ id: "orochimaru", term: 40 }, G(24)],
};


export function buildLine(c, vid) {
  const start = VILLAGE_FOUNDED[vid] || 890;
  const queue = (KAGE_LINE[vid] || [G(18), G(20), G(22)]).map((e) => ({ ...e }));
  const ln = { past: [], current: null, queue, seated: [] };
  let year = start;
  const now = c.year || start;
  /* run the succession forward from the founding to today, so a line you meet in 990
     has had every Kage it should have had, not its first one still sitting there */
  let guard = 0;
  while (guard++ < 60) {
    let nx = null, caretaker = false;
    while (ln.queue.length) {
      const head = ln.queue[0];
      if (!head.id) { nx = ln.queue.shift(); break; }
      if (c.canonSeatId && head.id === c.canonSeatId) { ln.queue.shift(); caretaker = true; break; }
      /* judged against the year the walk has reached, not against today. Hashirama being
         dead in 915 does not mean he never held the seat in 890. */
      const diedAt = DEATH_YEAR[head.id];
      const goneBefore = (diedAt !== undefined && diedAt <= year) || (!NAMED[head.id]);
      if (goneBefore) { ln.queue.shift(); caretaker = true; break; }
      if (!head.again && ln.seated.includes(head.id)) { ln.queue.shift(); continue; }
      /* judged at the year the walk has reached: nobody holds a hat before fifteen */
      if (BORN_YEAR[head.id] != null && year - BORN_YEAR[head.id] < 15) { caretaker = true; break; }
      nx = ln.queue.shift(); break;
    }
    if (!nx) nx = G(caretaker ? (heirWait(ln, year) || rr(6, 14)) : rr(14, 26));
    const useName = nx.id && NAMED[nx.id];
    let term = nx.term || rr(14, 26);
    if (useName && DEATH_YEAR[nx.id] !== undefined && !nx.again) {
      const untilDeath = DEATH_YEAR[nx.id] - year;
      if (untilDeath > 0 && untilDeath < term) term = untilDeath;   /* the seat ends when they do */
    }
    const seat = {
      id: useName ? nx.id : null,
      name: useName ? NAMED[nx.id].name : randName(Math.random() < 0.5 ? "m" : "f"),
      from: year, term, player: false, caretaker: !useName && caretaker, diesInOffice: !!nx.dies,
    };
    if (seat.id) ln.seated.push(seat.id);
    /* a Kage who died in office holds it until the year they die; one who stood down does not */
    if (nx.dies && seat.id && DEATH_YEAR[seat.id] !== undefined) seat.term = Math.max(1, DEATH_YEAR[seat.id] - year + 1);
    if (year + seat.term > now || !ln.queue.length) { ln.current = seat; break; }
    ln.past.push({ ...seat, to: year + seat.term - 1 });
    year += seat.term;
  }
  if (!ln.current) ln.current = { id: null, name: randName(Math.random() < 0.5 ? "m" : "f"), from: year, term: rr(14, 26), player: false };
  return ln;
}

/* a returning Kage keeps the number they already had — Hiruzen is the Third twice over */
/* somebody holding a seat until its heir is of age, or its era arrives, is
   acting, not numbered — so a stand-in never pushes Gaara to "Sixth". */
export const kageOrdinal = (line, who) => {
  const seat = who || (line && line.current);
  if (seat && seat.caretaker) return "Acting";
  const numbered = ((line && line.past) || []).filter((p2) => !p2.caretaker);
  if (seat && seat.id && line && line.past) {
    const first = numbered.findIndex((p2) => p2.id === seat.id);
    if (first >= 0) return ORDINALS[first] || "Latest";
  }
  /* count distinct holders, so a returning Kage does not push everyone after them up a number */
  const seen = [];
  numbered.forEach((p2) => { const key = p2.id || p2.name; if (key && !seen.includes(key)) seen.push(key); });
  return ORDINALS[seen.length] || "Latest";
};

/* years until the heir at the head of the line is old enough to take the seat */
export function heirWait(ln, year) {
  const h = ((ln && ln.queue) || [])[0];
  if (!h || !h.id || BORN_YEAR[h.id] == null) return null;
  const age = year - BORN_YEAR[h.id];
  return age < 15 ? Math.max(1, 15 - age) : null;
}


/* who is canonically slated for which seat, so nobody wears a hat they have not been given */
export const KAGE_OFFICE = {};

Object.entries(KAGE_LINE).forEach(([vid, q]) => q.forEach((e, i) => { if (e.id) KAGE_OFFICE[e.id] = { vid, idx: i }; }));

/* 0 = has not taken the seat yet, 1 = sitting, 2 = already served */
export function officeState(c, id) {
  const o = KAGE_OFFICE[id];
  if (!o) return null;
  const ln = c.line && c.line[o.vid];
  if (!ln) return 0;
  if (ln.current && ln.current.id === id) return 1;
  if ((ln.past || []).some((p) => p.id === id)) return 2;
  return 0;
}

/* some people are not known by their own name until the histories catch up with them */
export const NAME_BY_YEAR = {
  obito: [{ n: "Tobi", to: 1000 }, { n: "Obito Uchiha" }],
  madaraRe: [{ n: "The Man Behind It", to: 1000 }, { n: "Madara Uchiha" }],
  pain: [{ n: "Pain", to: 1000 }, { n: "Nagato" }],
};

export function namedName(c, id) {
  const rows = NAME_BY_YEAR[id];
  if (!rows) return NAMED[id] ? NAMED[id].name : "";
  const yr = (c && c.year) || 0;
  for (const r of rows) { if (r.to === undefined || yr < r.to) return r.n; }
  return NAMED[id] ? NAMED[id].name : rows[rows.length - 1].n;
}


export const PRE_OFFICE = {
  tobirama: "The Second Son of the Senju", hiruzen: "The Professor", minato: "The Yellow Flash",
  tsunade: "The Slug Princess", kakashi: "The Copy Ninja", narutoAdult: "Hero of the Fourth War",
  shikamaru: "The Leaf's Strategist", mu: "The Non-Person", onoki: "The Fence-Sitter",
  gengetsu: "The Laughing Mist", rasa: "The Gold Dust", gaara: "The Sand's Jinchuriki",
  ay: "The Lightning Fist", secondRaikage: "Kumo's founder-son", thirdRaikage: "Unkillable",
  hashirama: "The God of Shinobi", hanzo: "Hanzo of the Salamander", pain: "Leader of Akatsuki",
  orochimaru: "The Snake Sannin",
};

/* titles that somebody only earns later. Until that year they are called by what they are now */
const NOT_YET = { sakura: [998, "Genin of Team Seven"], shizune: [997, "Tsunade's student"], itachi: [991, "Prodigy of the Uchiha"], sasuke: [991, "Second son of the Uchiha head"], temari: [994, "The Kazekage's daughter"], hinata: [995, "Daughter of the Hyuga head"] };
/* the title a name should carry in this timeline, at this moment */
export function namedTitle(c, id) {
  const n = NAMED[id];
  if (!n) return ""; const early = NOT_YET[id]; if (early && c && c.year && c.year < early[0]) return early[1];
  const st = officeState(c, id);
  if (st === 0) {
    const o = KAGE_OFFICE[id];
    if (PRE_OFFICE[id]) return PRE_OFFICE[id];
    const v = VILLAGES.find((x) => x.id === o.vid);
    return v ? (villageExists(c, o.vid) ? "Elite of " + v.name : "of the " + v.land) : n.title;
  }
  if (st === 2) return isDead(c, id) ? n.title : "Former " + n.title;
  return n.title;
}

export function kageWordFor(c, vid) { return c.founded && vid === c.village ? c.vil.kageWord : (VILLAGES.find((v) => v.id === vid) || {}).kage || "Kage"; }


/* ---- a seat changing hands outside its normal term ----
   Abdication after a war, a court, a resignation. Three places used to do this
   by writing c.kages directly, and advanceLines rebuilds c.kages from the line
   every single year — so the handover was undone twelve months later, the old
   Kage came back into the hat, the Records still said "present", and whoever
   had been put in the seat was wearing the previous holder's number. The line
   is the record; this changes the line and derives the seat from it. */
export function nextFromQueue(c, ln, exclude) {
  while (ln.queue && ln.queue.length) {
    const h = ln.queue[0];
    if (!h.id) return ln.queue.shift();                                             /* an ordinary name's turn: a real Kage, just not a famous one */
    if (h.id === exclude || isDead(c, h.id) || !NAMED[h.id] || (!h.again && (ln.seated || []).includes(h.id))) { ln.queue.shift(); continue; }
    if (NAMED_ERA[h.id] !== undefined && NAMED_ERA[h.id] > eraIndex(c)) return null;  /* not their age yet: somebody holds it until then */
    { const ha = namedAge(c, h.id); if (ha != null && ha < 15) return null; }
    return ln.queue.shift();
  }
  return null;
}

/* the seat changes after a won war, when the histories say it does */
export function postWarSeat(c, L, warName) {
  const pk = (POSTWAR_KAGE[c.era] || {})[c.village];
  const pln = c.line && c.line[c.village];
  /* Every war in this era is called the Fourth Great Ninja War, so winning one
     in 980 used to hand the hat to Kakashi as Fourth Hokage and delete Minato
     and Tsunade from history. The post-war successor only takes the seat when
     they are genuinely next: everybody ahead of them has served or died. */
  if (pk && NAMED[pk] && !isDead(c, pk) && c.rank < 6 && pln && pln.current && !pln.current.player && pln.current.id !== pk
      && peekNextSeat(c, pln, pln.current.id) === pk) {
    const served = c.year - (pln.current.from || c.year);
    if (served < 2) {
      /* a Kage who took the hat this year does not hand it back this year. The
         one the histories name next is put at the head of the line and the
         current holder finishes a short term first. */
      pln.queue = [{ id: pk }].concat((pln.queue || []).filter((q) => q.id !== pk));
      pln.current.term = Math.min(pln.current.term || 99, served + rr(2, 4));
      P(L, pln.current.name + " came into the seat in the last year of a war. They will see the village through the peace, and everybody already knows who comes after.", "n");
    } else {
      const oldName = pln.current.name, oldTitle = (c.kages[c.village] || {}).title || kageWordFor(c, c.village);
      const nw = handOverSeat(c, c.village, { nextId: pk, why: "stood down after " + warName });
      if (nw) {
        P(L, oldName + " stepped down after the war. " + nw.name + " has taken the hat as " + nw.title + ".", "e");
        newsItem(c, oldName + " has stepped down as " + oldTitle + " after " + warName + ". " + nw.name + " succeeds them as " + nw.title + ".", "THE VILLAGES", true);
      }
    }
  }
}


/* who the line would seat next, without seating them */
export function peekNextSeat(c, ln, exclude) {
  for (const h of (ln && ln.queue) || []) {
    if (!h.id) return null;
    if (h.id === exclude || isDead(c, h.id) || !NAMED[h.id] || (!h.again && ((ln.seated || []).includes(h.id)))) continue;
    if (NAMED_ERA[h.id] !== undefined && NAMED_ERA[h.id] > eraIndex(c)) return null;
    { const ha = namedAge(c, h.id); if (ha != null && ha < 15) return null; }
    return h.id;
  }
  return null;
}

export function handOverSeat(c, vid, opts) {
  opts = opts || {};
  const ln = c.line && c.line[vid];
  if (!ln || !ln.current || ln.current.player) return null;
  const cur = ln.current;
  if (!ln.past) ln.past = [];
  if (!ln.seated) ln.seated = [];
  ln.past.push({ ...cur, to: c.year, left: opts.why || null });
  if (cur.id && !ln.seated.includes(cur.id)) ln.seated.push(cur.id);
  let nx = null;
  if (opts.nextId && NAMED[opts.nextId] && !isDead(c, opts.nextId) && opts.nextId !== cur.id) {
    ln.queue = (ln.queue || []).filter((q) => q.id !== opts.nextId);
    nx = { id: opts.nextId };
  } else {
    nx = nextFromQueue(c, ln, cur.id);
  }
  const named = nx && nx.id && NAMED[nx.id] ? nx.id : null;
  const acting = !nx;   /* nobody eligible yet: somebody holds it until the heir can */
  ln.current = {
    id: named, name: named ? NAMED[named].name : freshName(c, null),
    from: c.year, term: acting ? (heirWait(ln, c.year) || rr(6, 14)) : (nx.term || rr(12, 24)), player: false,
    caretaker: acting, diesInOffice: !!(nx && nx.dies),
  };
  if (named) ln.seated.push(named);
  c.kages[vid] = { named, name: ln.current.name, title: kageOrdinal(ln) + " " + kageWordFor(c, vid) };
  const out = c.kages[vid];
  if (!opts.quiet) crisisStart(c, vid, opts.why);
  return out;
}


export function advanceLines(c, L) {
  VILLAGES.forEach((v) => {
    if (!villageExists(c, v.id)) return;
    if (!c.line[v.id]) c.line[v.id] = buildLine(c, v.id);
    const ln = c.line[v.id];
    if (!ln.seated) ln.seated = (ln.past || []).map((p2) => p2.id).filter(Boolean);
    /* while the seat is yours, nobody in the histories is sitting in it */
    if (ln.current && ln.current.player) { c.kages[v.id] = { named: null, name: c.name, title: kageOrdinal(ln) + " " + kageWordFor(c, v.id) }; return; }
    if (ln.annexedYear) { c.kages[v.id] = { named: null, name: null, title: "No seat", annexed: true, annexedYear: ln.annexedYear }; return; }
    const cur = ln.current;
    /* a named Kage holds the seat until the histories are finished with them — the next
       one does not take the hat while its owner is still alive and in it */
    const stillTheirs = cur.diesInOffice && cur.id && DEATH_YEAR[cur.id] !== undefined && c.year <= DEATH_YEAR[cur.id];
    if (!cur.player && c.year - cur.from >= cur.term && !stillTheirs) {
      ln.past.push({ ...cur, to: c.year - 1 });
      if (cur.id && !ln.seated.includes(cur.id)) ln.seated.push(cur.id);

      /* find who is actually next. a canon name that is dead is gone for good; one whose
         time has not come yet keeps its place and a caretaker holds the seat until then. */
      let nx = null, caretaker = false;
      while (ln.queue.length) {
        const head = ln.queue[0];
        if (!head.id) { nx = ln.queue.shift(); break; }
        if (c.canonSeatId && head.id === c.canonSeatId) { ln.queue.shift(); caretaker = true; break; }   /* that seat is yours to take */
        if (isDead(c, head.id) || !NAMED[head.id]) {
          /* they died before they could hold it — the village fills the seat with somebody
             ordinary for a short while, and the next name in the histories takes it after */
          ln.queue.shift();
          caretaker = true;
          break;
        }
        if (!head.again && ln.seated.includes(head.id)) { ln.queue.shift(); continue; } /* nobody holds it twice unless the histories say so */
        if (NAMED_ERA[head.id] !== undefined && NAMED_ERA[head.id] > eraIndex(c)) { caretaker = true; break; } /* not their age yet */
        { const ha = namedAge(c, head.id); if (ha != null && ha < 15) { caretaker = true; break; } } /* Gaara was Kazekage at fifteen, not at seven */
        nx = ln.queue.shift(); break;
      }
      if (!nx) nx = G(caretaker ? (heirWait(ln, c.year) || rr(6, 14)) : rr(14, 26));

      const useName = nx.id && NAMED[nx.id] && !isDead(c, nx.id);
      ln.current = {
        id: useName ? nx.id : null,
        name: useName ? NAMED[nx.id].name : freshName(c, null),
        from: c.year, term: nx.term || rr(14, 26), player: false,
        caretaker: !useName && caretaker, diesInOffice: !!nx.dies,
      };
      if (ln.current.id) ln.seated.push(ln.current.id);
      const word = kageWordFor(c, v.id);
      const ord = kageOrdinal(ln);
      newsItem(c, ln.current.name + " has been named " + ord + " " + word + " of " + v.name + ", succeeding " + cur.name + "."
        + (ln.current.caretaker ? " The council settled on a name nobody expected and nobody objects to." : ""), "THE VILLAGES", v.id === c.village);
      if (v.id === c.village) P(L, ln.current.name + " is the new " + ord + " " + word + (ln.current.caretaker ? ", which surprised everyone including them." : "") + ".", "e");
    }
    c.kages[v.id] = { named: ln.current.id, name: ln.current.name, title: kageOrdinal(ln) + " " + kageWordFor(c, v.id) };
  });
}



/* the feudal lords, who outlive most Kage */
export function rollDaimyo(c) {
  const d = {};
  VILLAGES.forEach((v) => (d[v.id] = { name: randName(Math.random() < 0.5 ? "m" : "f"), since: c.year || 0 }));
  return d;
}


/* what to call a place, depending on the moment */
export function vLabel(c, vid, mode) {
  const v = VILLAGES.find((x) => x.id === vid);
  if (!v) return "somewhere";
  if (mode === "land") return "the " + v.land;
  if (!villageExists(c, vid)) return "the " + v.land;
  if (mode === "hidden") return v.hidden;
  return v.name;
}


/* who created each legendary technique in the real history, and in what year */
export const JUTSU_ORIGIN = {
  "Flying Thunder God": { by: "Tobirama Senju", year: 915 },
  "Edo Tensei": { by: "Tobirama Senju", year: 920 },
  "Reaper Death Seal": { by: "the Uzumaki", year: 900 },
  "Wood Style: True Thousand Hands": { by: "Hashirama Senju", year: 880 },
  "Perfect Susanoo": { by: "Madara Uchiha", year: 878 },
  "Chibaku Tensei": { by: "Hagoromo Otsutsuki", year: 0 },
  "Truth-Seeking Orbs": { by: "Hagoromo Otsutsuki", year: 0 },
  "All-Killing Ash Bones": { by: "Kaguya Otsutsuki", year: 0 },
  "Six Paths Sage Mode": { by: "Hagoromo Otsutsuki", year: 0 },
  "Rasenshuriken": { by: "Naruto Uzumaki", year: 1008 },
  "Lightning Style: Kirin": { by: "Sasuke Uchiha", year: 999 },
  "Night Guy": { by: "Might Guy", year: 1000 },
  "Baryon Mode": { by: "Naruto Uzumaki", year: 1015 },
  "Fire Style: Majestic Destroyer Flame": { by: "the Uchiha", year: 870 },
  "Tailed Beast Bomb Barrage": { by: "the jinchuriki of Kumogakure", year: 960 },
};
