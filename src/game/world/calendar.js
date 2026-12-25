/* The calendar: births, deaths, eras by year */
import "./named.js"; /* load order: keep this line first */
import { NAMED, newsItem } from "../data/shinobi.js";
import { mostAt, riseAt } from "../core/grown.js";
import { AGELESS, cap } from "./kagelines.js";
import { joinList } from "../war/greatwars.js";
import { vName2 } from "./incidents.js";
import { P } from "../core/helpers.js";



/* ============================ THE CALENDAR ============================ */
/* Year 0 is the height of the clan wars. Year 40 is the founding of the hidden villages. */
/* AH = After Hagoromo. The Warring States ends and Konoha is founded in 890 AH. */
export const TIMELINE = [
  { id: "warring", from: 850, to: 889, n: "The Warring States Period" },
  { id: "founding", from: 890, to: 926, n: "The Founding Era" },
  { id: "sannin", from: 927, to: 968, n: "The Era of the Great Ninja Wars" },
  { id: "third", from: 969, to: 973, n: "The Third Great Ninja War" },
  { id: "naruto", from: 974, to: 1000, n: "The Interwar Period" },
  { id: "boruto", from: 1001, to: 1120, n: "The New Era" },
];

export const AH = (y) => y + " AH";

/* the four Great Ninja Wars happen on the calendar, nowhere else */
/* the deaths the histories record, and the year each one happens in this calendar.
   applied on schedule so nobody is walking around years after the thing that killed them. */
/* When the named were born, on this calendar rather than on anyone else's.
   Anchored to the years the game already commits to: the founding in 890, the
   Sannin named in 962, the Nine-Tails in 983, the Fourth War in 1000, and every
   date in DEATH_YEAR below. Without these the Village Roll could put an age
   against the rank-and-file and nothing against the people you have heard of,
   which made half the roll look unfinished. Anyone genuinely ageless — the
   Otsutsuki, the artificial — is deliberately absent and simply shows no age. */
export const BORN_YEAR = {
  kawarama: 851, butsuma: 830, tajima: 830,
  madara: 858, hashirama: 858, izuna: 862, tobirama: 862, toka: 860, madaraRe: 858,
  firstRaikage: 852, ishikawa: 850, reto: 848, byakuren: 856,
  mu: 870, secondRaikage: 872, shamon: 876,
  mito: 862, pakura: 930, tsume: 955, shizune: 963, kurenai: 961, anko: 963, yugao: 962,
  rin: 958, yugito: 958, mabui: 972, guren: 975,
  hinata: 983, ino: 983, tenten: 982, temari: 980, karin: 983, tayuya: 980, fu: 983,
  samui: 979, karui: 983,
  hanabi: 988, mirai: 1000, himawari: 1007, sumire: 1005, chocho: 1005,
  gengetsu: 890, thirdMizukage: 906, hiruzen: 898, onoki: 900, chiyo: 902, danzo: 900,
  hanzo: 915, thirdKazekage: 920, thirdRaikage: 918,
  jiraiya: 930, tsunade: 930, orochimaru: 930,
  sakumo: 935, sasori: 940, rasa: 940, pain: 945, konan: 945, jigen: 950,
  minato: 948, kushina: 948, kakuzu: 910,
  kisame: 953, killerb: 953, ay: 955, zabuza: 955,
  kakashiYoung: 958, obitoYoung: 958, guyYoung: 958, kakashi: 958, guy: 958, obito: 958,
  mei: 960, koji: 960, yagura: 962, darui: 962, kabuto: 962, kimimaro: 978,
  zetsu: 930, itachi: 968, chojuro: 968, kurotsuchi: 968, haku: 972, deidara: 976, hidan: 978,
  naruto: 983, sasuke: 983, sakura: 983, gaara: 983, lee: 983, shikamaru: 983, neji: 982,
  narutoAdult: 983, sasukeAdult: 983,
  kawaki: 1004, boruto: 1005, sarada: 1005, mitsuki: 1005, shikadai: 1005,
};

/* how old they are in the year you are standing in, or null if they are
   somebody the calendar does not apply to */
export function namedAge(c, id) {
  const b = BORN_YEAR[id];
  if (b == null || !c || !c.year) return null;
  const end = DEATH_YEAR[id] != null && c.year > DEATH_YEAR[id] ? DEATH_YEAR[id] : c.year;
  const a = end - b;
  return a >= 0 && a < 130 ? a : null;
}

/* How strong somebody famous is this year. NAMED has them at their best, and nobody is at their best at nine: the ones people
   write books about get there sooner than others do, at about twenty. Everything that shows, ranks or fights a name goes through
   here, never through NAMED[id].lvl. Somebody the calendar knows nothing about is as strong as it says */
export function lvlOf(c, id) {
  const N = NAMED[id]; if (!N) return 0; const l = N.lvl || 0, b = BORN_YEAR[id]; if (b == null || AGELESS.includes(id) || !c || !c.year) return l;
  const a = Math.max(0, (DEATH_YEAR[id] != null ? Math.min(c.year, DEATH_YEAR[id]) : c.year) - b); return a >= 21 ? l : Math.round(Math.min(l * riseAt(a), mostAt(a, l >= 94 ? 2 : 0)));
}

export const DEATH_YEAR = {
  kawarama: 862, izuna: 880, butsuma: 886, tajima: 886,
  hashirama: 926, madara: 927, toka: 930,
  tobirama: 930, mu: 940, secondRaikage: 940, gengetsu: 958,
  sakumo: 975, minato: 983, kushina: 983, byakuren: 924,
  mito: 952, pakura: 968, rin: 971, yugito: 1000, fu: 1000, tayuya: 999,
  thirdRaikage: 986, rasa: 988, yagura: 992, hiruzen: 996,
  reto: 916, shamon: 944, thirdKazekage: 968, firstRaikage: 926, ishikawa: 926, thirdMizukage: 974,
  hanzo: 995, sasori: 1000, deidara: 1000, kakuzu: 1000, hidan: 1000,
  itachi: 1000, jiraiya: 1000, chiyo: 1000, danzo: 1000, pain: 1000,
  zetsu: 1001, konan: 1001, neji: 1001, obito: 1001, madaraRe: 1001, kaguya: 1001,
  koji: 1006, delta: 1006, isshiki: 1005,
};

export const DEATH_HOW = {
  kawarama: "was killed in a border skirmish at eleven, which is what started his brother thinking",
  izuna: "died of wounds taken against the Senju, and gave his eyes to his brother before he went",
  butsuma: "was killed leading the Senju line, having buried three of his own sons first",
  tajima: "was killed across the field from Butsuma Senju, both of them at the same hour",
  madara: "walked out of the village he founded and was written down as dead, which suited everybody",
  toka: "died in the First Great War, holding a genjutsu on a hundred men until the retreat was finished",
  mu: "was killed at the Kannabi front, and his own people could not find the body",
  secondRaikage: "was killed with the Gold and Silver Brothers at his side, which the record does not fully explain",
  gengetsu: "died of the wounds he took holding the Mist border, laughing, which everybody found unsettling",
  byakuren: "died old, in the village he had made out of a country that kept drowning",
  reto: "was assassinated on the road back from the first summit of the five",
  shamon: "died of the illness he had been hiding through two years of council meetings",
  thirdKazekage: "vanished. Sasori of the Red Sand is not named in the report and is the answer",
  firstRaikage: "died in office, having given every Raikage after him the same name",
  ishikawa: "died old, having taught the man who replaced him",
  thirdMizukage: "was killed in the water off Sanshu Beach and the Mist never released the details",
  thirdRaikage: "held ten thousand shinobi for three days and died on the third",
  rasa: "was killed on the road to a summit, and it was three years before anybody proved by whom",
  yagura: "died in the water, and Kirigakure has never explained what had been living behind his eyes",
  hanzo: "died in Amegakure, having outlived his own legend by twenty years",
  sasori: "let a grandmother he had loved put a blade through the one part of him that was still flesh",
  deidara: "took himself and half a valley apart, on his own terms, calling it art",
  kakuzu: "died with the last of five hearts stopped, still arguing about the bounty",
  hidan: "was cut apart and buried in the Nara forest, alive",
  zetsu: "was sealed away inside the one it had served since before there were villages to serve",
  chiyo: "gave her life to bring back a boy from Sunagakure, and did not make a speech about it",
  danzo: "died by his own hand rather than be taken, still certain he had been right",
  konan: "died defending the country she had spent her life holding together with paper",
  madaraRe: "was ended in the field, having got everything he planned for and none of what he wanted",
  kaguya: "was sealed again, by the descendants of the sons who did it the first time",
  koji: "burned out doing the one decent thing he had left",
  delta: "was destroyed rather than captured, which was always the arrangement",
  isshiki: "ran out of the time he had been counting down for a thousand years",
  minato: "died sealing the Nine-Tails into their own newborn son",
  kushina: "died the same night, holding the beast still long enough for the seal to take",
  hashirama: "died of old age in the village he had built, the only one of the founders who lived long enough to grow old",
  tobirama: "died covering the retreat of their own squad against the Gold and Silver Brothers",
  jiraiya: "was killed in Amegakure, and got a message out first",
  itachi: "died on their own terms, at the end of a fight they arranged",
  neji: "died in the open, in front of the people they were shielding",
  obito: "died giving away what was left of their chakra",
  mito: "died of old age, having carried the Nine-Tails for fifty years and handed it on herself",
  pakura: "was handed to the enemy by her own country as the price of a truce, and told nothing about it",
  rin: "died on her own terms rather than let what had been sealed into her reach the village",
  yugito: "was taken by the Akatsuki and did not give them the Two-Tails quietly",
  fu: "was taken for the Seven-Tails, a long way from anybody who would have come for her",
  tayuya: "was crushed under a forest she had pulled down herself, and went on playing",
  sakumo: "took their own life after the village turned on them",
};

/* has this person died, either at your hands or on the historical schedule */
export const isGone = (c, id) => (c.dead || []).includes(id) || (DEATH_YEAR[id] !== undefined && c.year >= DEATH_YEAR[id]);

/* what the world reads afterwards */
export function summitReport(c, L, routed) {
  const s2 = c.summit;
  if (!s2 || !s2.kills.length) {
    if (s2 && s2.started) P(L, "You broke contact and went out through the roof with nothing to show for it.", "n");
    return;
  }
  const kageDead = s2.kills.filter((k) => k.kind === "kage");
  const guardDead = s2.kills.filter((k) => k.kind === "guard");
  const bits = [];
  if (kageDead.length) bits.push(joinList(kageDead.map((k) => k.name + " of " + vName2(k.vid))));
  if (guardDead.length) bits.push(guardDead.length + " of their guard");
  P(L, "You went out through the same hole you came in by. Behind you: " + joinList(bits) + ".", "e");
  const head = kageDead.length >= 3
    ? "THE SUMMIT AT " + s2.site.toUpperCase() + " IS A GRAVE"
    : kageDead.length
    ? cap(joinList(kageDead.map((k) => k.title + " " + k.name))) + " killed at the summit"
    : "Blood at the summit";
  newsItem(c, head + ". " + (kageDead.length
      ? joinList(kageDead.map((k) => k.name + ", " + k.title + " of " + vName2(k.vid))) + " "
        + (kageDead.length > 1 ? "are" : "is") + " dead, killed inside the hall at " + s2.site + " by " + c.name + "."
      : "The guard of five villages took losses inside the hall at " + s2.site + ".")
    + (guardDead.length ? " " + guardDead.length + " of the bodyguard died with them." : "")
    + (routed ? " The killer was driven off before it was finished." : " The killer walked out.")
    + " Every village that had a seat at that table is now at war with one person.", "WAR", true);
  if (kageDead.length) {
    newsItem(c, "The surviving seats have suspended the summit and gone home under escort. No date has been set for another.", "THE COURTS", true);
  }
}
