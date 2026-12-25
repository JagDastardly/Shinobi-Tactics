/* Nara: three things that may really happen this year, with their chances. You stop one of them.
     c.keep.see     { y, l: [{ k, ch, who }], stop }       c.keep.pages  pages in the medicine book       c.keep.trap   a trap is set */
import { P, cl, money, pick, roll, rr } from "../../core/helpers.js";
import { addRespect, cellOf, strengthOf, warm } from "../cell.js";
import { note } from "../../core/facts.js";
import { loss } from "../../core/helpers.js";
import { line, lines } from "../lines.js";
import { queueScene } from "../scenes.js";
import { begin, keepMove, keeper, clanScenes } from "../keep.js";
import { F } from "./folks.js";

const mates = (c) => cellOf(c).filter((p) => !p.gone);
const kin = (c) => [].concat(c.spouse && c.spouse.alive !== false ? [c.spouse] : [], (c.kids || []).filter((k) => !k.dead && !k.relative)); const hurtHow = (c, n) => { c.health = cl(c.health - n, 5); };
/* k: [the text on the page, the lowest and highest chance, when it can be there, who it is about, what happens, what you did instead] */
export const FORE = {
  ill: [(w) => F(w) + " falls seriously ill", 25, 55, (c) => kin(c).length > 0, (c) => pick(kin(c)).name, (c, w) => { c.ryo = Math.max(0, c.ryo - 30000); return F(w) + " was seriously ill for two months this year, as you had thought. The medicine cost you " + money(30000) + "."; }, (c, w) => "You sent " + F(w) + " to the mountains before the fever came to the village. Half of your street was ill, and nobody in your house was."],
  robbed: [() => "Somebody breaks into your house", 25, 50, (c) => c.ryo > 40000, () => null, (c) => { const n = Math.min(c.ryo, rr(4, 9) * 10000); c.ryo -= n; return "Thieves broke into your house while you were away, as you had thought, and took " + money(n) + "."; }, () => "You left a lamp burning and a chair in the wrong place. The thieves came, saw both, and went to another house."],
  hurt: [(w) => F(w) + " is badly wounded on a mission", 20, 45, (c) => mates(c).length > 0, (c) => pick(mates(c)).name, (c, w) => { const p = mates(c).find((q) => q.name === w); if (p) { p.hurtY = c.year; warm(c, p, -2); } return F(w) + " was badly wounded on a mission, exactly where you had thought that it would happen."; }, (c, w) => "You told " + F(w) + " to take the other road. There had been an ambush on the first one, and " + F(w) + " bought you dinner."],
  you: [() => "You are wounded in an ambush", 25, 55, (c) => c.rank >= 2, () => null, (c) => { const n = rr(14, 26); hurtHow(c, n); return "You walked into an ambush that you had thought was possible, and were wounded. −" + n + " health."; }, () => "You sent an empty cart ahead of you. The people who were waiting in the ditch attacked it, and you attacked them."],
  fire: [() => "There is a fire in your street", 15, 35, () => true, () => null, (c) => { c.ryo = Math.max(0, c.ryo - 40000); c.standing = cl(c.standing - 1); return "There was a fire in your street, and it reached your roof. The repair cost you " + money(40000) + "."; }, () => "You had asked the street to fill the water barrels in spring. When the fire came in autumn it was put out in ten minutes."],
  deer: [() => "The deer in the family's forest fall ill", 20, 45, (c) => (c.keep.pages || 0) > 0, () => null, (c) => { c.keep.pages = Math.max(0, c.keep.pages - 1); return "The deer in the forest fell ill, and a third of them died. One remedy in your book cannot be made without them, so the book is a page shorter."; }, () => "You moved the deer to the other valley in spring. The illness came, and did not find them."],
  blame: [() => "You are blamed for a mistake that somebody else made", 25, 45, (c) => c.rank >= 2 && !c.rogue, () => null, (c) => { c.standing = cl(c.standing - 7); return "A mission went wrong because of an order that you had not given, and your name was on the report. Standing −7."; }, (c) => { c.standing = cl(c.standing + 2); return "You had asked for that order in writing. When the mission went wrong, everybody could see who had given it."; }],
  quarrel: [(w) => "You and " + F(w) + " have a serious quarrel", 25, 50, (c) => c.spouse && c.spouse.alive !== false, (c) => c.spouse.name, (c, w) => { if (c.spouse) c.spouse.rel = cl((c.spouse.rel || 50) - 12); return "You and " + F(w) + " had the quarrel that you had seen coming, and it was as bad as you had thought."; }, (c, w) => { if (c.spouse) c.spouse.rel = cl((c.spouse.rel || 50) + 5); return "You came home on the evening on which " + F(w) + " would have waited for you in vain. The quarrel did not happen."; }],
  harvest: [() => "The harvest fails, and rice becomes expensive", 20, 40, () => true, () => null, (c) => { c.ryo = Math.max(0, c.ryo - 25000); return "The harvest failed, and you paid three times as much for rice as the year before. " + money(25000) + " more."; }, (c) => { c.ryo += 20000; return "You had bought rice in summer. When the harvest failed you had enough for your family, and sold the rest for " + money(20000) + "."; }],
};
/* a list once in about five years: people you know, and a mission that they may not come back from */
export function foresee(c) { const l = Object.keys(FORE).filter((k) => FORE[k][3](c)).sort(() => Math.random() - 0.5).slice(0, 3).map((k) => ({ k, ch: rr(FORE[k][1], FORE[k][2]), who: FORE[k][4](c) })); c.keep.see = { y: c.year, l, stop: null }; }
const seeNow = (c) => (c.keep.see && c.keep.see.y === c.year ? c.keep.see : null);
export const pillPages = (c) => ((c.keep || {}).pages || 0);

keeper("plan", {
  from: 8, scene: "keep:shogi",
  n: "Your plan for the year", one: "Every year you see three things that may happen to you, with their chances, and you can prevent one of them. In a year in which you prevent nothing you can work on the family's medicine book.",
  need: (c) => (seeNow(c) && seeNow(c).stop === null ? "Choose which of the three things you prevent this year." : "The other two may still happen."),
  make: () => ({ see: null, pages: 0, trap: 0, listY: 0 }),
  late(c, L) { foresee(c); P(L, "You are a Nara, and you have begun to think further ahead than other people. On the clan page you can see three things that may happen this year, and prevent one of them.", "e"); },
  level: (c) => Math.min(5, (c.stats.int || 0) / 30 + (c.keep.pages || 0) / 6),
  show(c) { const s = seeNow(c); return [...(s ? s.l.map((x, i) => [x.ch + "%", FORE[x.k][0](x.who) + (s.stop === i ? ". Prevented" : ""), s.stop === i ? "good" : null]) : [["This year", "Nothing has been worked out yet"]]), ["Pages in the medicine book", c.keep.pages || 0], ["Trap", c.keep.trap ? "One is set, for your next fight" : "None is set"]]; },
  acts(c) {
    const s = seeNow(c); return [
      s ? { id: "stop", n: "Prevent one of the three", d: "It will not happen this year. The other two still may.", main: true, pick: s.l.map((x, i) => ({ k: "f" + i, n: FORE[x.k][0](x.who), d: x.ch + "% that it happens" })), go(c2, L, x) { const i = +String(x).slice(1), q = c2.keep.see; q.stop = i; const f = FORE[q.l[i].k]; P(L, "You have decided to prevent one thing this year: " + f[0](q.l[i].who).replace(/^(You|There|Somebody|The)\b/, (w) => w.toLowerCase()) + ". It cannot happen now. The other two still may.", "g"); } } : null,
      { id: "forest", n: "Spend the year in the family's forest", d: "Instead of preventing something. The medicine book gets one more page, and medicine made from it gives 3 more health.", cost: "own", main: true, go(c2, L) { c2.keep.pages = (c2.keep.pages || 0) + 1; c2.stats.int = cl(c2.stats.int + 1); P(L, "You went into the family's forest every week this year and wrote down how the deer are cared for, and what can be made from their antlers. The medicine book has " + c2.keep.pages + (c2.keep.pages === 1 ? " page now." : " pages now."), "g"); } },
      !c.keep.trap ? { id: "trap", n: "Set a trap", d: "In your next fight you can hold an enemy still for a turn. You can do this besides your decision above.", cost: "own", go(c2, L) { c2.keep.trap = 1; P(L, "You spent a week preparing a trap that you can use in your next fight.", "g"); } } : c.keep.pages > 0 ? { id: "brew", n: "Make medicine from the book", d: "+" + (10 + Math.min(30, c.keep.pages * 3)) + " health for you, or for somebody in the family.", no: c.keep.brewY === c.year ? "Once a year" : null, go: brew } : null,
      c.keep.trap && c.keep.pages > 0 ? null : c.keep.pages > 0 ? { id: "brew", n: "Make medicine from the book", d: "+" + (10 + Math.min(30, c.keep.pages * 3)) + " health.", no: c.keep.brewY === c.year ? "Once a year" : null, go: brew } : null,
    ].filter(Boolean).filter((a, i, l) => l.findIndex((q) => q.id === a.id) === i);
  },
  moves: (c) => (c.keep.trap ? [{ name: "Spring the Trap", pow: 20 + Math.round((c.stats.int || 0) * 0.25) }] : []),
  used(c, L, u) { if (u["Spring the Trap"]) c.keep.trap = 0; },
  year(c, L) {
    const s = c.keep.see; if (s && s.y === c.year - 1) s.l.forEach((x, i) => { const f = FORE[x.k]; if (!f) return; if (s.stop === i) { P(L, f[6](c, x.who), "g"); return; } if (f[3](c) && roll(x.ch)) P(L, f[5](c, x.who), "b"); });
    foresee(c); const m = mates(c); if (c.rank >= 3 && !c.rogue && m.length >= 2 && c.year - (c.keep.listY || 0) >= 5 && roll(45)) { c.keep.listY = c.year; const two = m.slice().sort(() => Math.random() - 0.5).slice(0, 2); queueScene(c, "keep:list", { a: two[0].name, b: two[1].name, ch: rr(24, 42) }); }
    if (roll(12)) P(L, line(c, "plan:day", {}), "n");
  },
  heir: (old) => ({ see: null, pages: old.keep.pages || 0, trap: 0, listY: 0 }),
});
function brew(c2, L) { const n = 10 + Math.min(30, (c2.keep.pages || 0) * 3); c2.keep.brewY = c2.year; c2.health = cl(c2.health + n); P(L, "You made medicine from the family's book. It tastes terrible, and it works. +" + n + " health.", "g"); }
keepMove("Spring the Trap", { kind: "nin", pow: 24, cost: 6, eff: "stun", roles: ["pin", "rattle"], aim: { r: 5, a: "one", s: 0, sight: true, on: "foe" } }, "You prepared this place a week ago. They are standing exactly where you wanted them.", { once: 1 });

const survive = (c, n) => { const p = mates(c).find((q) => q.name === n); return p ? strengthOf(c, p) : 40; };
clanScenes("plan", {
  "keep:shogi": { who: false, head: "AT HOME", t: "Your grandfather sets up the board", d: "He plays shogi with every child of the family when they turn eight, and he does not let them win. While he is setting up the pieces he asks you what is going to happen in the village this year.",
    a: [
      { t: "Say what you think, one thing after another", s: "Intellect goes up.", e: (c, L) => { begin(c, L); c.stats.int = cl(c.stats.int + 4); foresee(c); P(L, "You told your grandfather three things that could happen this year, and why. He did not play that evening. He wrote all three of them down, and said that you should do this every year from now on.", "e"); } },
      { t: "Ask him what he thinks", s: "He is right more often than anybody else.", e: (c, L) => { begin(c, L); foresee(c); c.keep.pages = 1; P(L, "Your grandfather told you what he thinks, and it took until midnight. Then he gave you the family's medicine book, and showed you the page that he had written himself.", "e"); } },
      { t: "Say that you do not want to think about it", s: "Health goes up.", e: (c, L) => { begin(c, L); foresee(c); c.health = cl(c.health + 12); P(L, "You said that you would rather sleep. Your grandfather laughed, because he had said the same thing at eight. You fell asleep next to the board, and worked it out in your sleep.", "g"); } },
    ] },
  "keep:list": { who: false, head: "FROM THE KAGE'S OFFICE", t: "Who is going to be sent", d: (c, s) => "The Kage's office asks a Nara when nobody else wants to decide it. Somebody has to hold a bridge at the border until the others are across. Whoever goes has a " + s.ch + "% chance of dying there. There are two names on the list, and you know both of them: " + s.a + " and " + s.b + ". The office will do what you write down.",
    a: (c, s) => { const who = (n) => ({ t: "Write down " + F(n), s: s.ch + "% that " + F(n) + " does not come back", e: (c2, L) => { const p = mates(c2).find((q) => q.name === n); if (p && roll(s.ch)) { p.alive = false; p.dead = true; p.diedY = c2.year; P(L, "You wrote down " + n + ". " + F(n) + " held the bridge until the others were across, and was killed there. Nobody but you and the Kage knows who chose the name.", "b"); loss(c2, L, n, { g: p.gender, how: "killed" }); } else { if (p) addRespect(p, 6); P(L, "You wrote down " + n + ". " + F(n) + " held the bridge and came home with a broken arm, and does not know that it was you.", "n"); } c2.standing = cl(c2.standing + 6); } });
      const me = Math.max(5, s.ch - Math.round(((c.stats.int || 0) + (c.stats.spd || 0)) / 8)); return [who(s.a), who(s.b),
        { t: "Write down your own name", s: me + "% that you are badly wounded. Nobody else has to go.", e: (c2, L) => { if (roll(me)) { c2.health = cl(c2.health - 55, 4); P(L, "You held the bridge yourself. The others got across, and it took two of them to carry you home. −55 health.", "b"); } else { c2.health = cl(c2.health - 10, 5); c2.missions += 1; P(L, "You held the bridge yourself, with four traps and a lot of string. The others got across, and you walked home behind them.", "e"); } mates(c2).forEach((p) => addRespect(p, 8)); c2.standing = cl(c2.standing + 10); } },
        { t: "Refuse to write a name", s: "Standing −9. The office will choose, and it does not know them as you do.", e: (c2, L) => { c2.standing = cl(c2.standing - 9); const n = survive(c2, s.a) < survive(c2, s.b) ? s.a : s.b, p = mates(c2).find((q) => q.name === n); note(c2, "refused", { what: "to choose who is sent" }); if (p && roll(s.ch + 6)) { p.alive = false; p.dead = true; p.diedY = c2.year; P(L, "You refused to write a name. The office sent " + n + ", who was the weaker of the two, and " + F(n) + " was killed at the bridge.", "b"); loss(c2, L, n, { g: p.gender, how: "killed" }); } else P(L, "You refused to write a name. The office sent " + n + ", who came back. You have been told that you will be asked again.", "n"); } },
      ]; } },
});
lines("plan:day", [
  ["shogi", null, () => "You lost a game of shogi to somebody who had only learned the rules that morning, because you had been thinking about what to buy for dinner."],
  ["cloud", null, () => "You lay on the roof for a whole afternoon and watched the clouds. Two people came to ask whether you were ill."],
  ["school", ({ c }) => c.age < 13, () => "Your teacher wrote to your parents that you sleep during lessons and then answer every question correctly."],
  ["council", ({ c }) => c.rank >= 4, () => "The council asked for your opinion, did the opposite, and asked again three months later."],
], ["You worked out what was going to happen this year, and most of it did."]);
