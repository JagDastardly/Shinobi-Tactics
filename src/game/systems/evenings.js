/* Time for people that reaches more than one of them. Players of 21 had to choose every year whom they would neglect.
     evening(c, L)     once a year: everybody who is close to you, at one table. One People action
     guests(c)         who would come: { p, n, kind }
   People actions that are left when the year ends are not lost: they go to whoever is closest, a little less than if you had chosen (onYear) */
import { sibsOf } from "../core/kin.js";
import { P, cl, pick, rr } from "../core/helpers.js";
import { placeIn } from "../core/made.js";
import { ask, onYear } from "./registry.js";
import { notHere } from "../core/records.js";
import { firstName } from "../core/text.js";

const F = (p) => firstName(p.name || ""), here = (c, p) => p && p.name && p.alive !== false && !p.dead && !p.gone && !p.jail && !p.away && !p.estranged && (!c.rogue || !!p.rogue || ((c.cmd || {}).team || []).includes(p)) && !notHere(c, p.name); /* somebody who has left sees only whoever left as well */
export function guests(c) {
  const out = [], add = (p, kind) => { if (here(c, p) && !out.some((x) => x.n === p.name)) out.push({ p, n: p.name, kind }); };
  add(c.spouse, "home"); (c.kids || []).forEach((k) => add(k, k.age < 16 ? "child" : "home")); sibsOf(c, 5).forEach((s) => add(s, "home")); add((c.child || {}).friend, "friend"); add(c.crush, "friend"); (c.team || []).forEach((t) => add(t, "team")); add(c.sensei, "sensei"); if (c.rival && (c.rival.rel || 0) >= 35) add(c.rival, "rival"); ((c.cmd || {}).team || []).forEach((s) => add(s, "student")); (c.students || []).forEach((s) => add(s, "student")); return out.slice(0, 14);
}
const raise = (p, n) => { const k = typeof p.rel === "number" ? "rel" : typeof p.bond === "number" ? "bond" : null; if (k) p[k] = cl(p[k] + n); return !!k; };
export const eveningBlock = (c) => (c.age < 6 ? "You are too young to invite anybody" : c.evening === c.year ? "Once a year" : guests(c).length < 2 ? "It needs at least two people who are close to you" : null);
/* where people sit down together, by village: the place, and what is on the table */
const TABLE = {
  konoha: ["at the long table behind the noodle shop", "noodles with roast pork"], suna: ["on the roof, after the heat was gone", "flat bread and salted lizard"], kiri: ["in the back room of the fish smoker", "smoked eel and rice"], iwa: ["around the stone oven", "barley stew"], kumo: ["on the terrace above the clouds", "grilled beef"],
  ame: ["under the canvas in the yard, while it rained", "dumplings in broth"], taki: ["on the flat stones next to the river", "trout from the fire"], kusa: ["in the tall grass behind the houses", "rice cakes in leaves"], yu: ["with your feet in the warm water", "eggs from the hot spring"], oto: ["at the edge of the fields", "roast sweet potatoes"], yuki: ["around the stove, with the shutters closed", "soup with smoked meat"], uzu: ["on the beach, next to the boats", "shellfish and red rice"],
};
export const tableOf = (c) => TABLE[c.village] || TABLE[(placeIn(c, c.village) || {}).ways] || TABLE[(placeIn(c, c.village) || {}).like] || ["at one table", "whatever everybody had brought"];
const HAPPENED = [
  (a, b) => a + " and " + b + " found out that they had once been on the same bridge in the same storm, and talked about it until the lamp went out.", (a, b) => a + " told a story about you that you had hoped nobody knew. " + b + " asked for all the details.",
  (a, b) => a + " had too much to carry on the way home, and " + b + " went along to help. They live in opposite directions.", (a, b) => a + " cooked, and burned half of it. " + b + " ate the burned half and said that it was better.", (a, b) => b + " had not wanted to come. In the end " + b + " was the last one to leave, together with " + a + ".",
  (a, b) => a + " brought a game with stones that nobody knew, and " + b + " won it without having understood the rules.", (a, b) => "It began to rain, and nobody went home. " + a + " sang, and " + b + " knew the second voice.", (a, b) => a + " asked what everybody would do with a year without missions. " + b + " needed a long time to answer, and wanted to sleep.",
  (a, b) => b + " told how you had been when the two of you first met. " + a + " did not believe a word of it.", (a, b) => a + " and " + b + " did the dishes and talked quietly. When you came in, they were talking about the weather.", (a, b) => "There was one dumpling left. " + a + " and " + b + " both insisted that the other one should have it, until it was cold.", (a, b) => a + " had news about somebody you had all lost sight of. " + b + " raised a cup, and the others did as well.",
  (a, b) => a + " and " + b + " argued about the right way to sharpen a knife, and nobody could say afterward who had won.", (a, b) => a + " fell asleep at the table. " + b + " put a coat over the shoulders and told everybody to speak more quietly.",
];
export function evening(c, L) {
  if (eveningBlock(c)) return false; const l = guests(c); c.evening = c.year; l.forEach((x) => raise(x.p, x.kind === "child" ? rr(4, 7) : x.kind === "rival" ? rr(2, 4) : rr(3, 6))); const t = tableOf(c), big = l.filter((x) => (x.p.age || 20) >= 10), few = big.length > 1 ? big : l, a = pick(few), b = pick(few.filter((x) => x !== a)), kid = l.find((x) => (x.p.age || 20) < 10), old = c.eveningSaid || [], said = pick(HAPPENED.map((_, i) => i).filter((i) => !old.includes(i)));
  c.health = cl((c.health || 0) + 3);
  P(L, "You invited everybody who is close to you, and " + (l.length > 2 ? "all " + l.length + " of them" : "both of them") + " came. You sat " + t[0] + " and ate " + t[1] + ". " + (big.length > 1 ? HAPPENED[said](F(a.p), F(b.p)) : "") + (kid && (kid.p.age || 0) >= 3 ? " " + F(kid.p) + pick([" was allowed to stay up, and fell asleep under the table.", " wanted to hear the same story three times.", " counted the bowls and announced the result."]) : ""), "g"); c.eveningSaid = old.concat([said]).slice(-8); /* and somebody mentions the old days (systems/tales.js) */ ask("nightOut", c, L, l.map((x) => x.n)); return true;
}
/* what the time went into that nobody had planned. {w}: one to four people. The first three also fit somebody who has no home */
const SPENT = [
  "The time that was left this year went to {w}.", "You had planned nothing for the rest of the year, and spent it with {w}.", "You saw {w} more often this year than you had planned.",
  "You and {w} went fishing whenever there was time, and caught almost nothing.", "You and {w} walked up to the shrine once a month, and always argued about who had been faster.", "You and {w} cooked together whenever it rained, and it rained a lot this year.",
  "You and {w} learned a new card game this year. You still do not agree about the rules.", "You and {w} planted a plum tree behind the house. It has four leaves so far.", "You and {w} went to the market every week, and came home with things that nobody needed.",
  "You and {w} swam in the river until the leaves began to fall.", "You and {w} got up early one morning to see the sunrise from the wall. It was cloudy.", "You and {w} read the same book this year, and you were the only one who liked the ending.",
  "You and {w} repaired the fence of a neighbor, and were paid with a basket of pears.", "You and {w} built a boat out of old planks. It floats, but only with nobody in it.", "You and {w} looked after a neighbor's cat for a month. It had kittens.",
], CLOSER = ["You know each other a little better.", "You get along a little better now.", "It has brought you a little closer."];
onYear("evenings", (c, L) => {
  const n = Math.min(4, (c.yr || {}).leftPeople || 0); if (!n || c.alive === false || c.age < 6) return; const l = guests(c).filter((x) => typeof x.p.rel === "number" || typeof x.p.bond === "number").sort((a, b) => (b.p.rel || b.p.bond || 0) - (a.p.rel || a.p.bond || 0)).slice(0, n); if (!l.length) return; l.forEach((x) => raise(x.p, 3));
  const who = l.length < 2 ? F(l[0].p) : l.slice(0, -1).map((x) => F(x.p)).join(", ") + " and " + F(l[l.length - 1].p); const old = c.idleSaid || [], can = SPENT.map((_, i) => i).filter((i) => !old.includes(i) && (i < 3 || !c.rogue)), i = can.length ? pick(can) : 0; c.idleSaid = old.concat([i]).slice(c.rogue ? -2 : -11);
  P(L, (l.length > 1 ? SPENT[i].replace("You and {w}", "You, {w}") : SPENT[i]).replace("{w}", who) + " " + CLOSER[(c.year + i) % 3], "n");
});
