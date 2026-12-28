/* The words of the age before the hidden villages. Nobody was a Genin then, there was no Academy, and no Kage had an office. Every line of the log, the papers and the chronicle passes through here before it is written down, and what people have lived through does as well (systems/beginnings.js, core/web.js).
     isEarly(c)          this life is in that age, and its village does not exist yet
     early(c, t)         the line in the words of its time
     earlyAt(vid, y, t)  the same for something that happened in the year y, at a place that became the village vid */
import { VILLAGES } from "../data/villages.js";
import { VILLAGE_FOUNDED } from "../data/founded.js";

export const isEarly = (c) => !!c && c.era === "warring" && !c.founded && c.year < (VILLAGE_FOUNDED[c.village] || 890);
const SAY = [
  [/The Uchiha run the police of the village, and you are old enough to settle cases for them\. How far the village trusts the clan is on the clan page\./g, "The Uchiha settle the quarrels of the people on their land, and you are old enough to help with it. How far others trust the clan is on the clan page."],
  [/The Uchiha run the village police\. Every year you settle one case, fairly or in favor of the clan\. If the village stops trusting the Uchiha, it will one day turn on them\./g, "The Uchiha settle the quarrels of the people on their land. Every year you decide one of them, fairly or in favor of the clan. If people stop trusting the Uchiha, they will one day turn on them."],
  [/\bthe village archive\b/g, "the archive of the clan"], [/\bThe village's trust\b/g, "The trust of others"], [/\bPolice cases\b/g, "Quarrels"], [/\bthis year's police case\b/g, "this year's quarrel"],
  [/One of the Jonin has retired with bad knees, so there is a free place among the Jonin\./g, "One of the Clan Elite has bad knees and does not fight anymore, so there is a free place among them."],
  [/A Jonin of the clan has died, so there is a free place among the Jonin\./g, "One of the Clan Elite has been killed, so there is a free place among them."],
  [/whoever becomes Kage makes the other one the commander of ANBU/g, "whoever leads the clan one day makes the other one the captain of the guards"],
  [/A client wrote to the mission desk to thank you, and the letter was added to your file/g, "A merchant wrote to the clan to thank you, and the letter hung in the hall for a month"],
  [/graduated from the Academy/g, "fought in their first battle"], [/\bstarted at the Academy\b/g, "began to train with the clan"], [/\bStarted at the Academy\b/g, "Began to train with the clan"], [/\bat the Academy\b/g, "in the training yard"], [/\b[Tt]he Academy\b/g, "the training yard"],
  [/\bmade Chunin\b/g, "became a Warrior"], [/\bmade Jonin\b/g, "became one of the Clan Elite"], [/\bwas made a (Chunin|Jonin)\b/g, (m, r) => (r === "Chunin" ? "became a Warrior" : "became one of the Clan Elite")], [/\ba drunken Jonin\b/g, "a drunken guard"], [/\bby a Jonin\b/g, "by a warrior"], [/\bThe Jonin of another squad\b/g, "The captain of another squad"], [/\bJonin of another squad\b/g, "Captain of another squad"], [/\bYour classmate\b/g, "Grew up with you"], [/\bClassmates\b/g, "Your Generation"], [/\bA CLASSMATE\b/g, "SOMEBODY YOU GREW UP WITH"],
  [/\bThe Kage's office has\b/g, "The clan elders have"], [/\bthe Kage's office has\b/g, "the clan elders have"], [/\b([Tt])he Kage's office\b/g, "$1he clan elders"], [/\b([Tt])he mission desk has\b/g, "$1he elders have"], [/\b([Tt])he mission desk\b/g, "$1he elders"], [/\bANBU have\b/g, "The scouts of the clan have"], [/\bANBU\b/g, "the scouts of the clan"],
  [/\b([Aa]) Genin\b/g, "$1 Foot Soldier"], [/\bGenin\b/g, "Foot Soldiers"], [/\b([Aa]) Chunin\b/g, "$1 Warrior"], [/\bChunin\b/g, "Warriors"], [/\b[Aa] Jonin\b/g, "one of the Clan Elite"], [/\bJonin\b/g, "Clan Elite"], [/\bAcademy teacher\b/g, "Teacher of the clan's children"], [/\bheadbands?\b/g, "clan badge"], [/\b([Tt])he hospital had\b/g, "$1he healers of the clan had"], [/\b([Tt])he hospital\b/g, "$1he healers' tent"], [/\b([Tt])he Kage\b/g, "$1he head of the clan"],
];
/* a village that nobody has founded yet is still the land it will stand in */
const NAMES = VILLAGES.map((v) => [v.id, new RegExp("\\b" + v.name + "\\b", "g"), "the " + v.land]);
const put = (y, t) => { let s = String(t); SAY.forEach(([a, b]) => { s = s.replace(a, b); }); NAMES.forEach(([id, a, b]) => { if (y < (VILLAGE_FOUNDED[id] || 890)) s = s.replace(a, b); }); return s.replace(/^t(?=he )/, "T"); };
export const early = (c, t) => (typeof t === "string" && isEarly(c) ? put(c.year, t) : t);
export const earlyAt = (vid, y, t) => (typeof t === "string" && y !== null && y !== undefined && y < (VILLAGE_FOUNDED[vid] || 0) ? put(y, t) : t);
