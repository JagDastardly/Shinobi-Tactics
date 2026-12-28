/* A life with no clan. The neighbors (life/folk.js), a teacher and a trade become one story in five steps, beside everything else:
   a room, a teacher, a trade, three times that the street needs you, and a choice. Whoever has no clan can be taught by anybody who
   likes them, whatever family that person belongs to.
     c.street  { step: 0 to 5, y, who: the neighbor who vouched, teach: { n, g, clan, got: [techniques], y }, trade, helped: n, seen: { fire, shop, child },
                 end: "found" | "in" | "stay", clan: the clan you joined, from: the trade of the parent before you } */
import { P, cl, learn, money, pick, randName, roll } from "../core/helpers.js";
import { CLANS, clansIn } from "../data/villages.js";
import { MOVES } from "../data/jutsu.js";
import { CLAN_ARTS, WHO } from "../data/who.js";
import { folkBond, folkEnsure } from "../life/folk.js";
import { eraOf } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { GEAR_BONUS, onHeir, onYear, provide } from "./registry.js";
import { free } from "../core/leads.js";
import { queueScene, scenes } from "./scenes.js";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n || "");
export const noClan = (c) => (c.clan === "Civilian-born" || !c.clan) && !c.myClan;
/* whose story this is: somebody without a clan, or somebody who had none until the last step */
export const onStreet = (c) => !c.canonId && !c.rogue && !eraOf(c).hideVillages && (noClan(c) || !!(c.street && c.street.end));
export const street = (c) => (c.street = c.street || { step: 0, y: c.year, who: null, teach: null, trade: null, helped: 0, seen: {}, end: null });
export const TRADES = {
  smith: { n: "Tool mending", d: "You mend blades and kitchen knives in the evening.", gives: "Your own weapons and armor are always in good order: a little more defense in every fight, and " + money(6000) + " a year.", y: 6000 },
  market: { n: "A market stall", d: "Twice a week you sell what other people bring you.", gives: money(18000) + " a year.", y: 18000 },
  herbs: { n: "Herbs and bandages", d: "You sell herbs, and you know what each of them is for.", gives: "+5 health every year, and " + money(7000) + ".", y: 7000, h: 5 },
  letters: { n: "Letters", d: "You read and write letters for people who cannot.", gives: "You become a little cleverer every second year, and earn " + money(7000) + " a year. You hear about everything first.", y: 7000, i: 1 },
};
GEAR_BONUS.push((c, stat) => (stat === "def" && c.street && c.street.trade === "smith" ? 2 : 0));
export const STEPS = [
  ["A room", "You rent a room of your own, and one neighbor vouches for you.", "12 to 15"], ["A teacher", "Somebody from a clan teaches you, because they like you.", "14 to 20"], ["A trade", "You learn some work beside your missions.", "18 to 28"],
  ["The street", "Three times your street needs somebody to help.", "20 to 40"], ["The choice", "You found a clan, join one, or stay where you are.", "from 30"],
];
/* which techniques of a clan can be shown to somebody who was not born into it */
export const shows = (c, clan) => (CLAN_ARTS[clan] || []).filter((n) => MOVES[n] && !(WHO[n] || {}).only && !(c.jutsu || []).includes(n) && (MOVES[n].tier || 9) <= (c.rank >= 4 ? 5 : c.rank >= 3 ? 4 : 3)).sort((a, b) => MOVES[a].tier - MOVES[b].tier);
export function teachOne(c, L) {
  const t = street(c).teach; if (!t) return false; const n = shows(c, t.clan)[0]; if (!n || t.got.length >= 3) return false; t.got.push(n); t.y = c.year; c.oldArts = (c.oldArts || []).concat([n]);
  learn(c, L, n, F(t.n) + " " + t.clan + " taught you " + n + ". The " + t.clan + " do not usually show it to anybody outside the family."); return true;
}
const folk = (c, role) => ((folkEnsure(c) || {}).list || []).find((f) => f.role === role && f.alive !== false), sayer = (c) => { const s = c.street || {}, f = ((c.folk || {}).list || []).find((x) => x.id === s.who); return f && f.alive !== false ? f : null; };
const people = (c, n) => ((folkEnsure(c) || {}).list || []).filter((f) => f.alive !== false && f.role !== "apprentice").sort((a, b) => b.bond - a.bond).slice(0, n);
const JOB = { cook: "runs the noodle stall", teacher: "teaches at the Academy", smith: "forges blades", veteran: "fought in the last war", medic: "works at the hospital", merchant: "trades at the market", guard: "guards the gate", elder: "knows everybody on the street" };
/* clans of your village first. Where none of them would show an outsider anything, somebody from elsewhere does */
const clansFor = (c) => { const l = clansOf(c, clansIn(c.village)); return l.length ? l : clansOf(c, CLANS); };
const clansOf = (c, all) => all.filter((x) => !x.celestial && x.n !== "Civilian-born" && !(c.extinct || []).includes(x.n) && !(c.broken || []).includes(x.n) && shows(c, x.n).length).slice().sort((a, b) => ((a.n + c.birthYear).length * 7 + a.n.charCodeAt(1) * (c.birthYear % 13)) % 11 - ((b.n + c.birthYear).length * 7 + b.n.charCodeAt(1) * (c.birthYear % 13)) % 11).slice(0, 3);

/* ---- once a year: the next step, when there is room for it ---- */
onYear("a life with no clan", (c, L) => {
  if (c.alive === false || !onStreet(c)) return; if (c.age < 12 && !c.street) return; const s = street(c), T = TRADES[s.trade];
  if (T) { c.ryo += T.y; if (T.h) c.health = cl(c.health + T.h); if (T.i && c.age % 2 === 0) c.stats.int = cl(c.stats.int + 1); }
  if (s.teach && !s.end && c.year - s.teach.y >= 5 && roll(45)) teachOne(c, L);
  if (c.rank < 2 || s.y === c.year || (free(c) && s.step < 3)) return; const go = (k, d) => { if (queueScene(c, "street:" + k, d || {})) s.y = c.year; };
  if (s.step === 0 && (c.spouse || c.age >= 30)) s.step = 1; if (s.step === 0 && c.age >= 12 && people(c, 1).length) return go("room"); if (s.step === 1 && c.age >= 14 && c.year - s.y >= 2 && clansFor(c).length) return go("teacher"); if (s.step === 1 && c.age >= 21) s.step = 2;
  if (s.step === 2 && c.age >= 18 && c.year - s.y >= 2) return go("trade");
  if (s.step === 3 && c.age >= 20 && c.year - s.y >= 2) { const l = ["fire", "shop", "child"].filter((k) => !s.seen[k]); if (l.length && roll(40)) return go(pick(l)); if (!l.length) s.step = 4; }
  if (s.step === 4 && c.age >= 30 && !s.end && c.year - s.y >= 1) return go("choice");
});

const step = (c, n) => { const s = street(c); s.step = Math.max(s.step, n); s.y = c.year; };
const helper = (c) => people(c, 9).filter((f) => f.bond >= 40).length;
const fireOdds = (c) => Math.round(cl(35 + (c.stats.spd || 0) * 0.35 + helper(c) * 6, 20, 95)), childOdds = (c) => Math.round(cl(35 + (c.stats.int || 0) * 0.4 + helper(c) * 5, 20, 95));
const did = (c, k, ok) => { const s = street(c); s.seen[k] = ok ? 2 : 1; if (ok) s.helped += 1; s.y = c.year; if (Object.keys(s.seen).length >= 3) s.step = 4; };
scenes({
  "street:room": { who: false, kage: false, ok: (c) => !c.spouse && c.age < 30, head: "YOUR STREET", t: "A room of your own", d: () => "You earn your own money now, and there is a room free above the lamp shop. The landlady wants somebody from the street to vouch for you, because you have no clan that would pay if you do not. Who do you ask?",
    a: (c) => people(c, 3).map((f) => ({ t: f.name, s: JOB[f.role] ? up(JOB[f.role]) + ". They will look out for you from now on" : "They will look out for you from now on", e: (x, L) => { const s = street(x); s.who = f.id; s.room = x.year; folkBond(x, f.role, 22); step(x, 1); x.ryo = Math.max(0, x.ryo - 1500); P(L, F(f.name) + ", who " + JOB[f.role] + ", vouched for you, and you moved into the room above the lamp shop. The first rent was " + money(1500) + ".", "g"); } })) },
  "street:teacher": { who: false, kage: false, head: "AFTER TRAINING", t: "Somebody has been watching you train", d: (c) => "You train alone, because you have nobody at home who could show you anything. Three people have noticed. Each of them belongs to a clan, and each has offered to teach you something that their family normally keeps to itself. You can only learn from one of them.",
    a: (c) => clansFor(c).map((x) => { const g = (x.n.length + c.birthYear) % 2 ? "f" : "m", n = shows(c, x.n)[0]; return { t: "Learn from the " + x.n, s: "First: " + n, e: (q, L) => { const s = street(q); s.teach = { n: F(randName(g)) + " " + x.n, g, clan: x.n, got: [], y: q.year }; step(q, 2); P(L, s.teach.n + " has begun to teach you in the evenings. " + (g === "f" ? "Her" : "His") + " family does not know about it yet.", "g"); teachOne(q, L); } }; }) },
  "street:trade": { who: false, kage: false, head: "YOUR STREET", t: "Work beside the missions", d: (c) => "Missions do not come every week, and the rent does. " + (sayer(c) ? F(sayer(c).name) + " says that everybody on the street can do a second thing, and asks what yours is going to be." : "Everybody on the street can do a second thing. What is yours going to be?") + (street(c).from ? " Your parent's tools are still there." : ""),
    a: (c) => Object.entries(TRADES).map(([k, T]) => ({ t: T.n + (street(c).from === k ? " (like your parent)" : ""), s: T.gives, e: (x, L) => { const s = street(x), like = s.from === k; s.trade = k; step(x, 3); P(L, T.d + (like ? " You learned it as a child, and customers of your parent have come back to you." : " It took you a few months until anybody paid for it."), "g"); if (like) { x.ryo += 15000; x.standing = cl(x.standing + 3); } } })) },
  "street:fire": { who: false, head: "AT NIGHT", t: "The lamp shop is on fire", d: () => "The lamp shop below your room is burning, and there is oil in the cellar. The landlady is outside. Her father is not.",
    a: (c) => [{ t: "Go in and get him", s: fireOdds(c) + "% that you both come out unhurt. The people you know on the street make it likelier", e: (x, L) => { const o = fireOdds(x); if (roll(o)) { x.standing = cl(x.standing + 4); did(x, "fire", 1); P(L, "You carried the landlady's father out through the back. Half of the street stood there with buckets, and by morning only the shop was gone. They built it up again together, and you did not pay rent that year.", "g"); } else { x.health = cl(x.health - 24, 5); did(x, "fire", 1); P(L, "You got the landlady's father out, but the stairs came down behind you. You have burns on both arms: −24 health. The whole street came to visit you in the hospital.", "n"); } } },
      { t: "Get the oil out of the cellar", s: "The house next door is safe. Somebody else has to go in for him", e: (x, L) => { did(x, "fire", 1); x.health = cl(x.health - 8, 5); P(L, "You carried eleven barrels of oil out of the cellar while the gate guard went in for the old man. He got him out. The fire did not reach the other houses.", "g"); } },
      { t: "Wait for the fire watch", s: "It takes them a quarter of an hour", e: (x, L) => { did(x, "fire", 0); P(L, "You waited for the fire watch. The landlady's father died that night, and nobody on the street has said anything to you about it.", "b"); } }] },
  "street:shop": { who: false, head: "YOUR STREET", t: "The noodle stall has to close", d: (c) => (folk(c, "cook") ? folk(c, "cook").name + ", who runs the noodle stall," : "The woman who runs the noodle stall") + " owes a money lender from the harbor quarter three years of interest. He wants the stall by the end of the month.",
    a: (c) => [{ t: "Pay the debt", s: "It costs " + money(60000), can: c.ryo >= 60000, e: (x, L) => { x.ryo -= 60000; folkBond(x, "cook", 30); did(x, "shop", 1); P(L, "You paid the " + money(60000) + ". You have not been allowed to pay for noodles since.", "g"); } },
      { t: "Collect for it on the whole street", s: "It costs you " + money(10000) + ", and most of a season", can: c.ryo >= 10000, e: (x, L) => { x.ryo -= 10000; people(x, 9).forEach((f) => folkBond(x, f.role, 8)); did(x, "shop", 1); P(L, "You went from door to door for weeks. Forty-one households gave something, some of them a single coin, and it was enough.", "g"); } },
      { t: "Have a word with the money lender", s: "He will leave them alone. Infamy +5", e: (x, L) => { x.infamy = cl((x.infamy || 0) + 5); folkBond(x, "cook", 15); did(x, "shop", 1); P(L, "You visited the money lender in the evening, wearing your headband. He tore up the paper himself. People have begun to say that one should not owe you anything.", "n"); } },
      { t: "Stay out of it", s: "The stall closes", e: (x, L) => { did(x, "shop", 0); folkBond(x, "cook", -20); P(L, "The noodle stall closed at the end of the month. There is a shop for umbrellas there now.", "b"); } }] },
  "street:child": { who: false, head: "YOUR STREET", t: "A boy who does not go home", d: () => "A boy of about nine has been sleeping behind the bathhouse for a week. He says that he is waiting for his father, who went on a mission in spring. You know the list of that mission. Nobody on it came back.",
    a: (c) => [{ t: "Tell him, and find him a home", s: childOdds(c) + "% that somebody on the street takes him in. If not, you do", e: (x, L) => { const o = childOdds(x), f = pick(people(x, 4)); if (roll(o) && f) { did(x, "child", 1); folkBond(x, f.role, 10); P(L, "You told the boy, and stayed with him for the rest of the day. " + F(f.name) + " had a bed free. He helps there after school now, and he waves when you come home from a mission.", "g"); } else { did(x, "child", 1); x.ryo = Math.max(0, x.ryo - 12000); P(L, "You told the boy, and nobody had a bed free. He lived with you for a year, until an aunt came from the coast to fetch him. He writes to you.", "g"); } } },
      { t: "Bring him to the orphanage", s: "They have room, and forty other children", e: (x, L) => { did(x, "child", 1); P(L, "You brought him to the orphanage and told them his father's name, so that it would be written down somewhere. You visited him twice.", "n"); } },
      { t: "Say nothing", s: "Somebody else will tell him", e: (x, L) => { did(x, "child", 0); P(L, "You did not tell him. One morning he was gone from behind the bathhouse, and nobody knows where he went.", "b"); } }] },
  "street:choice": { who: false, head: "YOUR STREET", t: "Where you belong", d: (c) => { const s = street(c); return "You came to this street with one bag. " + (s.helped >= 2 ? "Now people leave their keys with you when they travel. " : "Most people here know your name. ") + (s.teach ? s.teach.n + " has asked whether you would like to belong to the " + s.teach.clan + ", as somebody who was not born there. " : "") + "The landlady wants to know whether you are staying."; },
    a: (c) => { const s = street(c); return [{ t: "Start a family name of your own", s: "Being known on the street counts as being known when you found a clan. Look under Character, Clan", e: (x, L) => { end(x, "found"); x.street.vouch = 1; P(L, "You have decided to found a clan, with the people of the street as its first friends. " + (x.house ? "You already have the land for it." : "The first thing you need is land.") + " The Clan page says what else is missing.", "e"); } },
      { t: s.teach ? "Join the " + s.teach.clan : "Join a clan", s: s.teach ? "You live by the clan's rules from now on, and your children are born into it. You do not get the bloodline" : "Nobody has asked you", can: !!s.teach && !(c.broken || []).includes(s.teach.clan) && !(c.extinct || []).includes(s.teach.clan), e: (x, L) => join(x, L) },
      { t: "Stay on the street", s: "+6 standing now, and +10 with every neighbor. Your children can take over your trade", e: (x, L) => { end(x, "stay"); x.standing = cl(x.standing + 6); people(x, 9).forEach((f) => folkBond(x, f.role, 10)); P(L, "You stayed. You bought the room above the lamp shop, and the one next to it, and had the wall between them taken out.", "e"); chron(x, { cat: "people", line: x.name, txt: x.name + " has turned down a clan, and stays on the street above the lamp shop." }); } }]; } },
});
function up(t) { return t[0].toUpperCase() + t.slice(1); }
function end(c, how) { const s = street(c); s.end = how; s.step = 5; s.y = c.year; s.ended = c.year; }
export function join(c, L) {
  const s = street(c), n = (s.teach || {}).clan; if (!n || !CLANS.some((x) => x.n === n)) { P(L, "Nobody has asked you to join a clan. You stayed where you are.", "n"); end(c, "stay"); return false; } end(c, "in"); s.clan = n; c.clan = n; c.keep = null; c.goal = null; c.clanRole = "Untested"; c.clanStanding = 30;
  P(L, "The " + n + " gave you a place at the table, between " + s.teach.n + " and an uncle who does not approve. You keep your own name. Your children will have theirs.", "e"); chron(c, { cat: "people", line: c.name, txt: c.name + ", who was born without a clan, has been taken in by the " + n + "." }); return true;
}
/* a child of the street starts in the same rooms */
onHeir("the street", (old, nc) => { const s = old.street; if (!s || !noClan(nc)) return; nc.street = { step: 0, y: nc.year, who: null, teach: null, trade: null, helped: 0, seen: {}, end: null, from: s.trade || s.from || null }; });
/* the lines for the end of a life */
provide("streetLine", (c) => streetLine(c));
export function streetLine(c) { const s = c.street; if (!s || !s.trade) return null; return s.end === "in" ? "A place among the " + s.clan + " for your children, although you were not born one of them." : s.helped >= 3 ? "The street above the lamp shop. You helped three times when it needed somebody, and people there still tell it." : s.helped >= 1 ? "The street above the lamp shop, where people remember " + ["", "the time", "the two times"][s.helped] + " you helped." : null; }
