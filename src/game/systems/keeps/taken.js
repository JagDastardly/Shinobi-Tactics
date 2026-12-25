/* Senju: the people the family has taught. Each of them is family in everything except the name.
     c.keep.people   [{ n, g, y: when they came, age, tech: what you taught them, stat, knows: what they knew already, rel, helped }]
     c.keep.taught   the techniques this generation has already taught outside, each only once */
import { P, STAT_KEYS, cl, pick, roll, rr } from "../../core/helpers.js";
import { JUTSU, MOVES } from "../../data/jutsu.js";
import { WHO } from "../../data/who.js";
import { NEVER_IN_FIGHT } from "../../battle/forms.js";
import { bornName } from "../../core/helpers.js";
import { note } from "../../core/facts.js";
import { chron } from "../../world/chronicle.js";
import { gain } from "../strength.js";
import { line, lines } from "../lines.js";
import { queueScene } from "../scenes.js";
import { begin, keepMove, keeper, clanScenes } from "../keep.js";
import { F } from "./folks.js";

const he = (p) => (p.g === "f" ? "she" : "he"), him = (p) => (p.g === "f" ? "her" : "him");
/* which of the eight skills a technique belongs to */
export const skillOfTech = (n) => { const m = MOVES[n] || {}; return m.kind === "gen" ? "gen" : m.kind === "heal" ? "con" : m.kind === "buff" ? (m.eff === "evade" ? "spd" : "cha") : ["tai", "ken", "wep"].includes(m.kind) ? ((m.pow || 0) > 60 ? "str" : "tai") : /seal|barrier/i.test(n) ? "int" : "nin"; };
const NAME = Object.fromEntries(STAT_KEYS);
const teachable = (c) => (c.jutsu || []).filter((n) => MOVES[n] && ((MOVES[n].tier || 2) >= 2 || skillOfTech(n) === "int") && (MOVES[n].tier || 2) < 6 && !(WHO[n] || {}).only && !NEVER_IN_FIGHT.includes(n) && !/Mode|Cloak|Reincarnation|Transformation|Hundred Seal|Heart Theft/.test(n) && !(c.keep.taught || []).includes(n));
const living = (c) => (c.keep.people || []).filter((p) => !p.dead);
const theirs = (c) => { const all = [].concat(JUTSU.general || [], JUTSU.Fire || [], JUTSU.Water || [], JUTSU.Wind || [], JUTSU.Earth || [], JUTSU.Lightning || []).map((x) => x[0]).filter((n) => MOVES[n] && MOVES[n].pow && (MOVES[n].tier || 2) >= 3 && (MOVES[n].tier || 2) <= 4 && !(WHO[n] || {}).only && !(c.jutsu || []).includes(n)); return all.length ? pick(all) : "Leaf Whirlwind"; };
export function newPerson(c, tech) { const g = roll(50) ? "f" : "m"; return { n: bornName(g, null), g, y: c.year, age: rr(12, 24), tech, stat: skillOfTech(tech), knows: theirs(c), rel: rr(45, 65) }; }
/* everybody alive who carries the name */
const named = (c) => 1 + (c.kids || []).filter((k) => !k.dead && !k.relative).length + (c.sibling && c.sibling.alive !== false && !c.sibling.dead ? 1 : 0) + ["f", "m"].filter((k) => ((c.parents || {})[k] || {}).alive).length;

keeper("taken", {
  from: 10, scene: "keep:walls",
  n: "The people you have taught", one: "Senju means a thousand skills, and the clan keeps them by teaching them to others. Once a year you may teach somebody from outside, and that person becomes family.",
  need: () => "Teach somebody from outside the clan this year.",
  make: () => ({ people: [], taught: [] }),
  late(c, L) { c.keep.people = [newPerson(c, teachable(c)[0] || "Clone Jutsu")]; const p = c.keep.people[0]; P(L, p.n + ", whom your parents once taught, still eats at your table every week. The Senju teach people from outside the clan, and you are old enough to choose somebody yourself. You will find it on the clan page.", "e"); },
  level: (c) => living(c).length * 0.8,
  show: (c) => [["People you have taught", living(c).length || "Nobody yet"], ...living(c).slice(-6).reverse().map((p) => [p.n, "Learned " + p.tech + ", knows " + p.knows]), ["Senju who are still alive in your family", named(c)]],
  acts(c) {
    const all = teachable(c).sort((a, b) => (MOVES[b].tier || 2) - (MOVES[a].tier || 2)), l = all.filter((n, i) => all.findIndex((q) => skillOfTech(q) === skillOfTech(n)) === i), rest = living(c).filter((p) => !p.helped || c.year - p.helped >= 3);
    return [
      { id: "teach", n: "Teach somebody from outside the clan", d: "They come to your table, help you when you ask, and can teach your children. Each technique can be taught outside once in a lifetime.", cost: "people", main: true, no: c.age < 14 ? "From fourteen years old" : !l.length ? "You have already taught everything that you can teach" : null, pick: l.map((n) => ({ k: n, n, d: NAME[skillOfTech(n)] })), go(c2, L, x) {
        const k = c2.keep, p = newPerson(c2, x); k.taught = (k.taught || []).concat(x); k.people = (k.people || []).concat([p]).slice(-24); if (c2.goal) c2.goal.people = (c2.goal.people || 0) + 1; c2.standing = cl(c2.standing + 3); gain(c2, L, "people", 4); note(c2, "taught", { who: p.n, what: x });
        P(L, "You taught " + x + " to " + p.n + ", who is " + p.age + " and does not belong to any clan. " + F(p.n) + " eats at your table now, and has shown you " + p.knows + " in return.", "e");
        const kin = (c2.kids || []).filter((q) => !q.dead).length; if (living(c2).length > 4 + kin * 2 && roll(45)) { c2.clanStanding = cl((c2.clanStanding || 0) - 4); P(L, "The oldest of the Senju have complained that you teach more strangers than you have children. They fear that nobody will carry the name.", "n"); } } },
      { id: "help", n: "Ask somebody you have taught for help", d: "They take some work off you. You have one action more this year. Each of them can be asked once in three years.", no: c.keep.helpY === c.year ? "Once a year" : !living(c).length ? "You have not taught anybody yet" : !rest.length ? "All of them have helped you not long ago" : null, pick: rest.slice(-6).map((p) => ({ k: p.n, n: p.n, d: "Learned " + p.tech + " from you in " + p.y })), go(c2, L, x) { const p = living(c2).find((q) => q.n === x); c2.keep.helpY = c2.year; p.helped = c2.year; p.rel = cl(p.rel + 3); c2.time = { ...(c2.time || {}), any: ((c2.time || {}).any || 0) + 1 }; c2.actions += 1; P(L, p.n + " came as soon as you asked, and did a week of your work without telling anybody at the mission desk whose it was.", "g"); } },
    ];
  },
  moves(c) { const p = living(c).slice().sort((a, b) => ((MOVES[b.knows] || {}).pow || 0) - ((MOVES[a.knows] || {}).pow || 0))[0], m = p && MOVES[p.knows]; return m ? [{ name: "A Friend's Technique", kind: m.kind, pow: m.pow, nature: m.nature, cost: m.cost, eff: m.eff, roles: m.roles, aim: m.aim, copy: p.knows, by: p.n }] : []; },
  year(c, L) {
    const k = c.keep; living(c).forEach((p) => { p.age += 1; if (p.age > 24 && roll(c.war ? 4 : p.age > 65 ? 12 : 1)) { p.dead = c.year; note(c, "death", { who: p.n, how: "taught" }); P(L, p.n + ", to whom you had taught " + p.tech + ", " + (p.age > 65 ? "has died at " + p.age + ". The whole family went to the funeral." : "was killed on a mission. The headband was sent to your house, because that is the address " + he(p) + " had given."), "b"); } });
    const l = living(c); if (l.length && roll(18)) P(L, line(c, "taken:day", { p: pick(l) }), "g");
    if (named(c) < 3 && c.age >= 32 && !k.few) { k.few = c.year; queueScene(c, "keep:few", {}); }
  },
  heir: (old) => ({ people: (old.keep.people || []).filter((p) => !p.dead).map((p) => ({ ...p, rel: cl(p.rel + 5), helped: null })), taught: [], few: null, name: old.keep.name || null }),
});
keepMove("A Friend's Technique", { kind: "nin", pow: 40, cost: 16 }, "Something that somebody you taught has shown you in return. You use it the way they do.", { once: 1 });

const captain = () => bornName(roll(50) ? "f" : "m", pick(["Uchiha", "Hyuga", "Sarutobi", "Nara", "Inuzuka"]));
clanScenes("taken", {
  "keep:walls": { who: false, head: "ON THE WALL", t: "A season under another clan's captain", d: (c, s) => { s.cap = s.cap || captain(); return "Every child of the Senju spends one season on the village wall under a captain from another clan, so that they learn to take orders from people who are not family. Your captain is " + s.cap + ", who does not like the Senju."; },
    a: (c, s) => [
      { t: "Do what you are told, and do it well", s: "Standing goes up.", e: (c2, L) => { begin(c2, L); c2.standing = cl(c2.standing + 5); P(L, "You did everything that " + (s.cap || "your captain") + " told you for a whole season. In the report it says that you are the first Senju who has not explained how it was done in the old days.", "g"); } },
      { t: "Ask your captain to teach you something", s: "Speed and Control go up a little.", e: (c2, L) => { begin(c2, L); c2.stats.spd = cl(c2.stats.spd + 2); c2.stats.con = cl(c2.stats.con + 2); P(L, "You asked " + (s.cap || "your captain") + " to teach you something. It took a month until you got an answer, and then you practiced together every evening until the end of the season.", "g"); } },
      { t: "Share your food with the others", s: "You find the first person who becomes family.", e: (c2, L) => { begin(c2, L); const p = newPerson(c2, "Clone Jutsu"); c2.keep.people = [p]; P(L, "You shared your food with the others on the wall. One of them, " + p.n + ", had nothing with " + him(p) + ". " + F(p.n) + " has been coming to your table ever since, and your mother has begun to cook for one more.", "e"); } },
    ] },
  "keep:few": { who: false, head: "THE NAME", t: "There are hardly any Senju left", d: (c) => "There are " + (named(c) === 1 ? "no other Senju in your family. You are the last one" : "only " + named(c) + " people in your family who still carry the name") + ". The people you have taught are many more than that. Your family has to decide what is going to be handed on.",
    a: [
      { t: "Keep the name, whatever it takes", s: "The elders will help you to find people who want to marry into the clan.", e: (c, L) => { c.keep.name = "kept"; c.clanStanding = cl((c.clanStanding || 0) + 10); gain(c, L, "blood", 4); P(L, "You decided to keep the name. The elders have written to every family that has a drop of Senju blood in it, and three of them have answered.", "g"); } },
      { t: "Let the name go, and keep the teaching", s: "The people you have taught become your family, and hand it on.", e: (c, L) => { c.keep.name = "gone"; c.standing = cl(c.standing + 8); gain(c, L, "people", 10); living(c).forEach((p) => { p.rel = cl(p.rel + 15); }); chron(c, { cat: "people", big: true, line: c.name, txt: c.name + " lets the name of the Senju go. What they taught is carried on by the people who learned it." }); P(L, "You decided that the name may end, as long as somebody goes on teaching. Everybody you had taught came to the house that evening, and there were not enough bowls.", "e"); } },
    ] },
});
const N = (f) => f.x.p.n;
lines("taken:day", [
  ["child", ({ c }) => (c.kids || []).some((k) => !k.dead && k.age >= 5 && k.age < 14), (f) => N(f) + " has been teaching your child on the days when you are away."],
  ["promoted", ({ x }) => x.p.age >= 18 && !x.p.up, (f) => { f.x.p.up = 1; return N(f) + " has been promoted this year, and came to show you the vest before going home."; }],
  ["teaches", ({ x }) => x.p.age >= 25, (f) => N(f) + " has begun to teach " + f.x.p.tech + " to a student of " + (f.x.p.g === "f" ? "her" : "his") + " own."],
  ["market", null, (f) => "Somebody at the market took " + N(f) + " for your " + (f.x.p.g === "f" ? "daughter" : "son") + ", and neither of you corrected it."],
  ["letter", null, (f) => N(f) + " wrote to you from a long mission, to say that " + f.x.p.tech + " had saved three people."],
  ["roof", null, (f) => "The roof was leaking, and " + N(f) + " repaired it before you had noticed."],
], [(f) => N(f) + " came to eat with your family every week this year."]);
