/* Akimichi: reserves, feasts and the three pills. The feast is also what the clans that keep a table do.
     c.keep.r       0 to 100, the reserves (Akimichi only)       c.keep.fed    names of people whose quarrel with you a feast has ended
     c.keep.pills   { y, green, yellow, red } used this year      c.keep.weak   the year in which you grew too often */
import { P, cl, pick, roll } from "../../core/helpers.js";
import { note } from "../../core/facts.js";
import { addRespect, mend, warm } from "../cell.js";
import { gain } from "../strength.js";
import { line, lines } from "../lines.js";
import { ask } from "../registry.js";
import { begin, keepMove, keeper, clanScenes } from "../keep.js";
import { F, folks, personBy } from "./folks.js";

const list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
export const FEAST = 15000;
/* the red pill, in a hundred. Pages of a Nara medicine book in the family, and the goal of the clan, make it smaller */
export const redRisk = (c) => (c.keep.safe ? 0 : Math.round(cl(30 - Math.min(15, (c.keep.notes || 0) * 3) - (c.health > 70 ? 4 : 0), 8, 34)));
const NEWS = [(p) => F(p) + " told you that somebody at the mission desk sells the good missions.", (p) => "You heard from " + F(p) + " that a clan in the next country is buying up iron.", (p) => F(p) + " knows who is going to be promoted this year, and told everybody.", (p) => "You heard from " + F(p) + " that two members of the council have not spoken to each other since spring.", (p) => F(p) + " said that the guards on the east wall are changed at midnight now, and that everybody knows it."];
export function feast(c, L, names) {
  const k = c.keep, l = (Array.isArray(names) ? names : [names]).slice(0, 4), healed = []; k.fed = k.fed || [];
  l.forEach((n) => { const p = personBy(c, n); if (!p) return; const sore = (p.rel !== undefined ? p.rel : p.bond || 50) < 45 || ((p.f || {}).s || 0) > 20; if (sore && !k.fed.includes(n)) { k.fed.push(n); warm(c, p, 22); if (p.f) mend(p, 0.7); healed.push(F(n)); } else warm(c, p, 6); if (p.bond !== undefined && p.rel === undefined && p.role) p.bond = cl(p.bond + 6); note(c, "fed", { who: n }); });
  if (k.r !== undefined) k.r = cl(k.r + 30); c.health = cl(c.health + 6); gain(c, L, "name", 2);
  const out = folks(c).filter((x) => x.rel >= 55 && !l.includes(x.k)).slice(0, 6); out.forEach((x) => warm(c, x.p, -2)); const teller = pick(l);
  P(L, "You held a feast for " + list(l.map(F)) + ". " + (healed.length ? list(healed) + " had been angry with you, and " + (healed.length > 1 ? "are" : "is") + " not any more. " : "") + pick(NEWS)(teller), "e");
  if (out.length && roll(60)) P(L, F(pick(out).n) + " has heard about the feast, and asked you whether the invitation had been lost.", "n");
}
export const feastAct = (c, d) => { const l = folks(c, { more: true, adults: true }).slice(0, 9); return { id: "feast", n: "Hold a feast", d, cost: "people", pay: FEAST, main: true, multi: 4, no: c.age < 10 ? "From ten years old" : l.length < 1 ? "You do not know anybody well enough yet" : null, pick: l.map((x) => ({ k: x.k, n: x.n, d: x.rel < 45 && !(c.keep.fed || []).includes(x.k) ? x.d + ". You could make peace" : x.d })), go: feast }; };
const pills = (c) => (c.keep.pills && c.keep.pills.y === c.year ? c.keep.pills : { y: c.year });

keeper("reserves", {
  from: 5, scene: "keep:kitchen",
  n: "Your reserves", one: "Eating with other people builds up your reserves. In a fight you use them to grow, and afterwards you are weaker until you have eaten properly again.",
  need: (c) => (c.keep.r < 40 ? "Your reserves are low. Hold a feast." : "Hold a feast, and decide who is invited."),
  make: () => ({ r: 45, fed: [], notes: 0 }), late(c, L) { P(L, "You are an Akimichi, and you have learned to eat for the bad days. Your reserves are on the clan page. You use them to grow in a fight.", "e"); },
  level: (c) => (c.keep.r || 0) / 20,
  show: (c) => [["Reserves", "bar:" + Math.round(c.keep.r), c.keep.r >= 75 ? "Enough for everything" : c.keep.r >= 45 ? "Enough to grow in a fight, and for a pill" : c.keep.r >= 25 ? "Enough to grow in one fight" : "Too low to grow in a fight"], ["The red pill", c.keep.safe ? "Nobody in your family dies of it any more" : redRisk(c) + "% that it kills you"], ["Quarrels ended by a feast", (c.keep.fed || []).length]],
  acts: (c) => [feastAct(c, "Up to four guests. Your reserves go up by 30, and a feast can end a quarrel, once for each person. People you leave out hear about it."),
    { id: "eat", n: "Eat properly for a season", d: "Your reserves go up by 20.", cost: "own", no: c.keep.r >= 100 ? "Your reserves are full" : null, go(c2, L) { c2.keep.r = cl(c2.keep.r + 20); c2.stats.str = cl(c2.stats.str + 1); P(L, "You spent a season training, sleeping and eating five meals a day, as your family has always done before a war. Your reserves are fuller.", "g"); } }],
  moves(c) { const r = c.keep.r || 0, p = pills(c); if (c.age < 10) return []; return [r >= 25 ? { name: "Expansion" } : null, r >= 15 && !p.green ? { name: "Green Pill" } : null, c.age >= 13 && !p.yellow ? { name: "Yellow Pill" } : null, c.age >= 15 && !p.red ? { name: "Red Pill", risk: redRisk(c) } : null]; },
  used(c, L, u) {
    const k = c.keep, p = pills(c); if (u.Expansion) { k.r = cl(k.r - 25); c.health = cl(c.health - 6, 4); P(L, "You used up a lot of your reserves in the fight, and you will be weaker until you have eaten properly.", "n"); }
    if (u["Green Pill"]) { k.r = cl(k.r - 15); p.green = 1; k.pills = p; } if (u["Yellow Pill"]) { c.health = cl(c.health - 16, 4); p.yellow = 1; k.pills = p; P(L, "The yellow pill has burned through part of your body. −16 health.", "b"); }
    if (u["Red Pill"]) { p.red = 1; k.pills = p; const o = redRisk(c); k.r = 0; if (o && roll(o)) { P(L, "The red pill took everything that you had. The medics could not stop it.", "b"); ask("dieOf", c, L, "died of the red pill after a fight"); } else { c.health = cl(c.health - (k.safe ? 16 : 38), 4); k.notes = (k.notes || 0) + 1; P(L, "You survived the red pill. You weigh half as much as you did in the morning, and it will take you a long time to recover. −" + (k.safe ? 16 : 38) + " health.", "b"); } }
  },
  year(c, L) { const home = c.spouse && c.spouse.alive !== false ? 8 : 4; c.keep.r = cl(c.keep.r + home - (c.war ? 5 : 0)); if (c.keep.r < 15) { c.health = cl(c.health - 3, 5); P(L, "You have not eaten properly this year, and it shows. Your reserves are almost used up.", "b"); } else if (roll(14)) P(L, line(c, "food:day", {}), "g"); },
  heir: (old) => ({ r: 50, fed: [], notes: old.keep.notes || 0, safe: old.keep.safe || false, friends: (old.keep.fed || []).slice(-6) }),
});
keepMove("Expansion", { kind: "buff", eff: "grow", cost: 6 }, "You use your reserves and grow to three times your size. Everything you hit moves.", { once: 1 });
keepMove("Green Pill", { kind: "buff", eff: "ckback" }, "The first of the three pills. It turns what you have eaten into chakra.", { once: 1 });
keepMove("Yellow Pill", { kind: "buff", eff: "sage" }, "The second pill. It is stronger, and afterwards you are hurt by it.", { once: 1 });
keepMove("Red Pill", { kind: "buff", eff: "red" }, "The third pill. It makes you a hundred times as strong for a few minutes, and it can kill you when they are over.", { once: 1 });

clanScenes("reserves", { "keep:kitchen": { who: false, head: "IN THE KITCHEN", t: "Your grandmother lets you help", d: "In your family every child cooks for the whole house once, at five. There are nineteen people at the table, and they have all promised to eat whatever you make.",
  a: [
    { t: "Make what you like best", s: "Health goes up.", e: (c, L) => { begin(c, L); c.health = cl(c.health + 10); P(L, "You made pancakes for nineteen people, and it took until ten in the evening. Nobody left the table before you had sat down as well.", "e"); } },
    { t: "Ask each of them what they like", s: "Everybody in the family will remember it.", e: (c, L) => { begin(c, L, { r: 55 }); c.clanStanding = cl((c.clanStanding || 0) + 5); P(L, "You went around the table and asked everybody what they like. Your grandfather likes burnt rice, and nobody had known that in forty years of marriage.", "e"); } },
    { t: "Follow your grandmother's recipe exactly", s: "Control goes up a little.", e: (c, L) => { begin(c, L); c.stats.con = cl(c.stats.con + 3); P(L, "You weighed everything twice. Your grandmother tasted it and said that it is exactly as her own mother used to make it, and then she needed a moment.", "e"); } },
  ] } });
lines("food:day", [
  ["thin", ({ c }) => (c.keep.r || 0) < 35, () => "Your uncle looked at you across the table and put his own fish into your bowl."],
  ["shop", null, () => "The noodle shop on the corner has named a bowl after your family. It is meant for four people."],
  ["mission", ({ c }) => (c.missions || 0) > 10, () => "Your squad was cut off by snow for six days on a mission, and nobody was hungry, because you had carried food for nine."],
  ["fed", ({ c }) => (c.keep.fed || []).length > 0, ({ c }) => F(c.keep.fed[c.keep.fed.length - 1]) + " sent you a sack of rice this year, without a letter."],
], ["Nineteen people had supper at your family's table on most evenings this year."]);
