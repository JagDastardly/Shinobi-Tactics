/* Who of the people of the series exists in a year, at what age, and who has heard of them. There is one rule for everybody and no list for an age:
     here(c, id)       in the world this year: born, not dead, and the right one of two entries for the same person
     knownNow(c, id)   and other villages know about them, so they can be in the Bingo Book, be met or be fought
     renew(c, L)       fills c.roster with everybody who is known now. Once a year, and whenever a life begins
     storyOn(c)        whether this world has all the people of the series. c.noStory: 1 nobody of them, 2 only the Kage of the five great villages (Options, and the first page of a new life)
     lives(c, id)      whether this person is part of this world at all, in whatever year
     bossesNow(c)      who commands the great war of an age, if they are there yet
     commandOf(c)      the same for the war you are in, and nobody if it is against a village
   Years of birth and death: calendar.js */
import { NAMED, eraOf, newsItem } from "../data/shinobi.js";
import { BORN_YEAR, DEATH_YEAR, isGone, lvlOf } from "./calendar.js";
import { isPlayerNamed } from "./court.js";
import { AGELESS, KAGE_LINE, lifespanOf, namedTitle, calledIn } from "./kagelines.js";
import { VILLAGE_FOUNDED } from "../data/founded.js";
import { DEFECTED, ORGS, hasDefected, isDead, isHeld } from "./named.js";

/* people who are only in this world for a while: sealed, asleep, brought back, or from somewhere else */
export const WINDOW = { kaguya: [1000, 1000], madaraRe: [1000, 1000], momoshiki: [1017, 1017], urashiki: [1017, 1018], isshiki: [1018, 1018], delta: [1018, 9999], code: [1018, 9999], eida: [1021, 9999] };
/* the same person at two ages, as the histories keep them: the earlier entry, the later one, and the year in which the later one begins */
const TWO = [["kakashiYoung", "kakashi", 975], ["guyYoung", "guy", 975], ["obitoYoung", "obito", 972], ["naruto", "narutoAdult", 1002], ["sasuke", "sasukeAdult", 1002]];
const UNTIL = Object.fromEntries(TWO.map(([a, , y]) => [a, y])), FROM = Object.fromEntries(TWO.map(([, b, y]) => [b, y]));
/* people who hide from the world. You hear of them only once you have met them, hold a high office, read the files of the ANBU, or belong to them */
export const HIDDEN = { pain: 999, konan: 999, zetsu: 1000, obito: 1000, madaraRe: 1000, kabuto: 998, jigen: 1017, koji: 1017, kawaki: 1018 };
const KNOWN_AT = 12;

export const storyOn = (c) => !(c && c.noStory);
const kept = (c, id) => (c.storyKept || []).includes(id), FIVE = ["konoha", "suna", "kiri", "kumo", "iwa"];
let kages = null; const isKage = (id) => { if (!kages) { kages = new Set(FIVE.flatMap((v) => KAGE_LINE[v].map((e) => e.id)).filter(Boolean)); TWO.forEach(([a, b]) => { if (kages.has(b)) kages.add(a); }); } return kages.has(id); };
/* the earlier of two entries for one person. Whatever happens after that year happens to the later one */
export const isEarlier = (id) => !!UNTIL[id];
export const lives = (c, id) => storyOn(c) || kept(c, id) || (c.noStory === 2 && isKage(id));
/* the year fits, whatever has happened in this life */
export function inTime(c, id) {
  const y = c.year, b = BORN_YEAR[id], w = WINDOW[id], d = DEATH_YEAR[id]; if (!NAMED[id] || !y) return false; if (w) return y >= w[0] && y <= w[1]; if (UNTIL[id] && y >= UNTIL[id]) return false; if (FROM[id] && y < FROM[id]) return false;
  if (b === undefined) return false; return y >= b && (AGELESS.includes(id) || d !== undefined || y - b <= lifespanOf(id) + 6);
}
export const here = (c, id) => lives(c, id) && inTime(c, id) && !isDead(c, id) && !(isGone(c, id) && c.simMode !== "sandbox");
export const heardOf = (c, id) => !HIDDEN[id] || c.year >= HIDDEN[id] || !!(c.met || {})[id] || c.rank >= 6 || !!c.anbu || !!c.akatsuki;
export const knownNow = (c, id) => here(c, id) && heardOf(c, id) && (WINDOW[id] !== undefined || c.year - BORN_YEAR[id] >= KNOWN_AT);
/* anybody who has lived by now, whom the world has heard of: for the family and people pages and the histories */
export function inRecord(c, id) { if (!NAMED[id] || !lives(c, id) || !heardOf(c, id)) return false; if ((c.dead || []).includes(id)) return true; const y = c.year, w = WINDOW[id]; if (w) return y >= w[0]; if ((UNTIL[id] && y >= UNTIL[id]) || (FROM[id] && y < FROM[id])) return false; return BORN_YEAR[id] <= y && (inTime(c, id) || isGone(c, id)); }
/* the years in which there is such a group. In a world without the people of the story it is led by others */
export const akaIsThere = (c) => c.year >= ORGS[0].from && c.year <= ORGS[0].to;
/* everybody who belongs to the Akatsuki in this year, whether the world has heard of them or not. Orochimaru left in 991 */
export const akaCrew = (c) => { const o = ORGS[0]; return c.year >= o.from && c.year <= o.to ? o.ids.filter((id) => here(c, id) && !isHeld(c, id) && !isPlayerNamed(c, id) && (id !== "orochimaru" || c.year < 991) && !(DEFECTED[id] && !hasDefected(c, id))) : []; };
/* the group that is hunted in these years, with everybody in it whom the bounty office knows by name */
export function orgNow(c) { const o = ORGS.find((x) => c.year >= x.from && c.year <= x.to); return o ? { n: o.n, ids: o.ids.filter((id) => knownNow(c, id) && !isHeld(c, id) && (id !== "orochimaru" || c.year < 991) && !(hasDefected(c, id) === false && DEFECTED[id])) } : null; }
export const bossesNow = (c) => (storyOn(c) ? (eraOf(c).bosses || []).filter((id) => inTime(c, id)) : []);
/* the same for the war you are in, in the order in which you meet them. Only a war against a group has them: a village or a clan is led by its own people */
export const commandOf = (c) => ((c.war && c.war.foes) || []).some((f) => f.kind === "org" && !f.out) ? bossesNow(c) : [];
export function renew(c, L) {
  const was = c.roster || [], now = Object.keys(NAMED).filter((id) => knownNow(c, id) && !isHeld(c, id) && !isPlayerNamed(c, id)); c.roster = now;
  /* somebody whose name reaches other villages for the first time. Two a year at most, the strongest first */
  if (L && was.length) now.filter((id) => !was.includes(id) && !FROM[id] && lvlOf(c, id) >= 60).sort((a, b) => lvlOf(c, b) - lvlOf(c, a)).slice(0, 2).forEach((id) => newsItem(c, calledIn(c, id) + " is in the Bingo Book now.", "BINGO BOOK")); return now;
}
/* the setting is changed while a life goes on: 0 everybody, 2 only the Kage, 1 nobody. Whoever you have met, or whoever holds an office, stays until they die */
export function setStory(c, mode) {
  const m = mode === true ? 0 : mode === false ? 1 : mode, seat = Object.values(c.kages || {}).map((k) => k && k.named).filter(Boolean), near = Object.keys(c.met || {}).filter((id) => NAMED[id]);
  if (m) { c.storyKept = [...new Set(seat.concat(near))]; c.noStory = m; } else { delete c.noStory; delete c.storyKept; }
  Object.entries(c.line || {}).forEach(([v, ln]) => { if (!ln || !ln.queue) return; if (m === 1 || (m === 2 && !FIVE.includes(v))) ln.queue = ln.queue.map((q) => (q.id ? { term: q.term } : q)); else if (KAGE_LINE[v] && !ln.queue.some((q) => q.id)) nextOf(c, v, ln); });
  renew(c);
}
/* the people of the story take their seats again from their year on, and whoever sits there now does so until then */
function nextOf(c, v, ln) {
  let y = VILLAGE_FOUNDED[v] || 890; const l = KAGE_LINE[v].map((e) => { const from = y; y += e.term; return { ...e, from }; }).filter((e) => e.from > c.year && !(c.dead || []).includes(e.id)); if (!l.length) return;
  ln.queue = l.map(({ from, ...e }) => e); if (ln.current && !ln.current.player) ln.current.term = Math.max(1, l[0].from - ln.current.from);
}
