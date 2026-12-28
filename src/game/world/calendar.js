/* The calendar: births, deaths, eras by year */
import "./named.js"; /* load order: keep this line first */
import { NAMED, newsItem } from "../data/shinobi.js";
import { mostAt, riseAt } from "../core/grown.js";
import { AGELESS, cap } from "./kagelines.js";
import { joinList } from "../war/greatwars.js";
import { vName2 } from "./incidents.js";
import { P } from "../core/helpers.js";
import { onPast } from "../core/made.js";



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

/* in a world with a past of its own the ages have other names (data/shinobi.js) */
const OWN = { sannin: "The Age of the First Villages", third: "The Third Generation", naruto: "The Age of Contracts" }; onPast((put) => TIMELINE.forEach((t) => { if (OWN[t.id]) put(t, "n", OWN[t.id]); }));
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
  sakumo: 935, sasori: 950, rasa: 940, pain: 945, konan: 945, jigen: 950,
  minato: 948, kushina: 948, kakuzu: 910,
  kisame: 968, killerb: 953, ay: 955, zabuza: 970,
  kakashiYoung: 958, obitoYoung: 958, guyYoung: 958, kakashi: 958, guy: 958, obito: 958,
  mei: 960, koji: 960, yagura: 962, darui: 962, kabuto: 973, kimimaro: 981,
  zetsu: 900, itachi: 978, chojuro: 968, kurotsuchi: 968, haku: 981, deidara: 981, hidan: 978,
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
  mito: 952, pakura: 968, rin: 971, yugito: 1000, fu: 1000, tayuya: 996, kimimaro: 996, zabuza: 996, haku: 996, kisame: 1000,
  thirdRaikage: 986, rasa: 988, yagura: 992, hiruzen: 996,
  reto: 916, shamon: 944, thirdKazekage: 968, firstRaikage: 926, ishikawa: 926, thirdMizukage: 974,
  hanzo: 995, sasori: 1000, deidara: 1000, kakuzu: 1000, hidan: 1000,
  itachi: 1000, jiraiya: 1000, chiyo: 1000, danzo: 1000, pain: 1000,
  zetsu: 1001, konan: 1001, neji: 1001, obito: 1001, madaraRe: 1001, kaguya: 1001,
  koji: 1019, jigen: 1019, isshiki: 1019, momoshiki: 1018,
};

export const DEATH_HOW = {
  hiruzen: "was killed when Orochimaru attacked Konohagakure during the Chunin Exams. Before he died, he took the use of both arms from Orochimaru",
  pain: "died after his attack on Konohagakure. He gave his life to bring back the people he had killed there",
  kawarama: "was killed in a border fight between the Senju and the Uchiha when he was eleven",
  izuna: "died of the wounds that Tobirama Senju had given him, and left his eyes to his brother Madara",
  butsuma: "was killed in a battle against the Uchiha. He had led the Senju for thirty years",
  tajima: "was killed in a battle against the Senju. His son Madara leads the Uchiha now",
  madara: "has left Konohagakure after a fight against Hashirama Senju. The village believes that he is dead",
  toka: "was killed in the First Great Ninja War, while her illusion kept the enemy from following the retreat",
  mu: "was killed in a duel with the Second Mizukage at the border. Both of them died of it",
  secondRaikage: "was killed when the Gold and Silver Brothers attacked the peace talks",
  gengetsu: "died after a duel with the Second Tsuchikage at the border",
  byakuren: "died of old age, in the village that he had founded",
  reto: "was assassinated on the way home from the first Kage Summit",
  shamon: "died of an illness that he had kept secret from the council",
  thirdKazekage: "has disappeared. Sunagakure is looking for him in every country and suspects its neighbors",
  firstRaikage: "died in office. His successors take the same name, A",
  ishikawa: "died of old age. His student Mu had taken over the office from him",
  thirdMizukage: "was killed at sea. Kirigakure does not say by whom",
  thirdRaikage: "was killed after he had held up ten thousand enemies for three days, so that his people could get away",
  rasa: "was murdered on the way to a meeting. Orochimaru took his place without anybody noticing",
  yagura: "has died, and Kirigakure gives no reason. It becomes known later that somebody had controlled him for years",
  hanzo: "was killed in Amegakure by the leader of the Akatsuki",
  sasori: "was killed in a fight against his grandmother Chiyo and Sakura Haruno",
  deidara: "was killed by his own explosion in a fight against Sasuke Uchiha",
  kakuzu: "was killed by a team from Konohagakure, which destroyed all five of his hearts",
  hidan: "was buried alive in the forest of the Nara by Shikamaru Nara",
  zetsu: "was destroyed at the end of the Fourth Great Ninja War",
  chiyo: "gave her life to bring the Kazekage Gaara back",
  danzo: "was killed in a fight against Sasuke Uchiha, on the way home from a Kage Summit",
  konan: "was killed by the masked man of the Akatsuki when she would not hand over Nagato's body",
  madaraRe: "died at the end of the Fourth Great Ninja War, after Kaguya had come back through his body",
  kaguya: "was sealed away again by Naruto Uzumaki and Sasuke Uchiha",
  koji: "was killed in a fight against Isshiki Otsutsuki",
  isshiki: "died because he had no body left that could hold him",
  jigen: "died when Isshiki Otsutsuki came out of his body",
  momoshiki: "was killed by Naruto Uzumaki, Sasuke Uchiha and Boruto Uzumaki after an attack on Konohagakure",
  minato: "was killed by the Nine-Tails, after he had sealed one half of it into his newborn son",
  kushina: "was killed by the Nine-Tails on the night her son was born",
  hashirama: "has died, and his brother Tobirama is the Second Hokage",
  tobirama: "was killed by the Gold and Silver Brothers, while his students got away. One of them, Hiruzen Sarutobi, is the Third Hokage",
  jiraiya: "was killed in Amegakure by the leader of the Akatsuki. He got a message about him out in time",
  itachi: "died in a fight against his brother Sasuke. He had been ill for years",
  neji: "was killed in the Fourth Great Ninja War when he protected Hinata Hyuga and Naruto Uzumaki",
  obito: "was killed in the Fourth Great Ninja War, after he had changed sides",
  mito: "died of old age. The Nine-Tails, which she had held for fifty years, has been sealed into Kushina Uzumaki",
  pakura: "was betrayed by her own village and killed in an ambush by Kirigakure. It was the price of a truce",
  rin: "was killed at the border, after Kirigakure had sealed the Three-Tails inside her",
  yugito: "was caught by the Akatsuki, who took the Two-Tails from her",
  fu: "was caught by the Akatsuki, who took the Seven-Tails from her",
  tayuya: "was killed in a fight against Shikamaru Nara and Temari",
  kimimaro: "died of his illness in the middle of a fight against Gaara and Rock Lee",
  zabuza: "was killed in the Land of Waves, where he had turned against the man who had hired him",
  haku: "was killed in the Land of Waves when he protected Zabuza Momochi",
  kisame: "died after he had been caught by Killer B and Might Guy. He told them nothing",
  sakumo: "has died. His village had blamed him for a mission that failed because he had saved his team instead",
};

/* the same where only the Kage come from the story: nobody else can be named */
const ALONE = { minato: "was killed by the Nine-Tails when he sealed it", hiruzen: "was killed when Konohagakure was attacked during the Chunin Exams", rasa: "was murdered on the way to a meeting" };
export const howDied = (c, id) => (c && c.noStory && ALONE[id]) || DEATH_HOW[id];

/* has this person died, either at your hands or on the historical schedule */
export const isGone = (c, id) => (c.dead || []).includes(id) || (DEATH_YEAR[id] !== undefined && c.year >= DEATH_YEAR[id]);

/* what the world reads afterward */
export function summitReport(c, L, routed) {
  const s2 = c.summit;
  if (!s2 || !s2.kills.length) {
    if (s2 && s2.started) P(L, "You broke off the attack and got away through the roof. Nobody was killed.", "n");
    return;
  }
  const kageDead = s2.kills.filter((k) => k.kind === "kage");
  const guardDead = s2.kills.filter((k) => k.kind === "guard");
  const bits = [];
  if (kageDead.length) bits.push(joinList(kageDead.map((k) => k.name + " of " + vName2(k.vid))));
  if (guardDead.length) bits.push(guardDead.length + (guardDead.length > 1 ? " guards" : " guard"));
  P(L, "You attacked the summit, and got away. You killed " + joinList(bits) + ".", "e");
  const head = kageDead.length >= 3
    ? "Almost all of the Kage have been killed at the summit at " + s2.site
    : kageDead.length
    ? cap(joinList(kageDead.map((k) => k.title + " " + k.name))) + " killed at the summit"
    : "The summit was attacked";
  newsItem(c, head + ". " + (kageDead.length
      ? joinList(kageDead.map((k) => k.name + ", " + k.title + " of " + vName2(k.vid))) + " "
        + (kageDead.length > 1 ? "are" : "is") + " dead, killed inside the hall at " + s2.site + " by " + c.name + "."
      : "Guards of the five villages were killed at the summit at " + s2.site + ".")
    + (guardDead.length ? " " + guardDead.length + (guardDead.length > 1 ? " guards" : " guard") + " died with them." : "")
    + (routed ? " The killer was driven away." : " The killer got away.")
    + " All of the villages that were there are at war with one person now.", "WAR", true);
  if (kageDead.length) {
    newsItem(c, "The others have broken off the summit and gone home with their guards. Nobody knows when there will be another one.", "THE COURTS", true);
  }
}
