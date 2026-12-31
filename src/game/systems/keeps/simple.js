/* The simple ones, for a clan of your own and for the clans that do not have a system of their own yet:
     book    a family book about a craft, a cure or a kind of seal     c.keep.sub, c.keep.pages
     duty    a post that belongs to the family: a border, a gate, a lord  c.keep.sub, c.keep.t (how much people rely on you), c.keep.case
     table   the feast of the Akimichi, without the reserves            (keeps/reserves.js)
     trade   what somebody without a clan lives on, when they found one (systems/street.js)  c.keep.sub, c.keep.n */
import { P, cl, money, roll, rr } from "../../core/helpers.js";
import { gain } from "../strength.js";
import { line, lines } from "../lines.js";
import { keepMove, keeper } from "../keep.js";
import { feastAct } from "./reserves.js";
import { F } from "./folks.js";

/* ---------- a book ---------- */
export const BOOKS = {
  cure: { n: "The family's book of cures", what: "a cure", d: "Making medicine. Every page adds 2 health.", use: "Make medicine" },
  craft: { n: "The family's book of craft", what: "a tool or a weapon", d: "Making things to sell. Every page adds " + money(6000) + " a year.", use: "Make something from the book and sell it" },
  seal: { n: "The family's book of seals", what: "a seal", d: "Drawing seals for important people, which raises your standing.", use: "Draw a seal for somebody important" },
};
const BOOK_OF = { Kazekari: "craft", Suisho: "craft", Tsuchigumo: "seal", Kurogane: "craft", Gansaku: "craft" };
const book = (c) => BOOKS[(c.keep || {}).sub] || BOOKS[(c.myClan || {}).sub] || BOOKS.craft;
keeper("book", {
  from: 9, n: (c) => book(c).n, one: (c) => "Every year somebody in the family can add a page about " + book(c).what + ". Once a year you can use the book, and it gets better with every page.",
  need: () => "Add a page to the book this year. You can use the book in the same year.",
  make: (c) => ({ sub: (c.myClan || {}).sub || BOOK_OF[c.clan] || "craft", pages: 1 }), late(c, L) { P(L, "Your family has a book that nobody outside has read. You are old enough to write in it, and you will find it on the clan page.", "e"); },
  level: (c) => (c.keep.pages || 0) / 4,
  show: (c) => [["Pages", c.keep.pages], ["What it is good for", book(c).d], c.keep.pages < 20 ? ["With " + [4, 8, 12, 16, 20].find((n) => n > c.keep.pages) + " pages", "What you can use from it in a fight gets stronger"] : null].filter(Boolean),
  acts: (c) => [
    { id: "page", n: "Add a page to the book", d: "What you find out this year, written down for whoever comes after you.", cost: "own", main: true, go(c2, L) { c2.keep.pages += 1; c2.stats.int = cl(c2.stats.int + 1); gain(c2, L, "arts", 3); P(L, "You spent the year working on " + book(c2).what + " and wrote a page about it. The book has " + c2.keep.pages + " pages now.", "g"); } },
    { id: "use", n: book(c).use, d: c.keep.sub === "cure" ? "+" + (8 + Math.min(32, c.keep.pages * 2)) + " health." : c.keep.sub === "seal" ? "Standing +" + (1 + Math.min(5, Math.floor(c.keep.pages / 4))) + " and " + money(20000) + "." : money(20000 + Math.min(20, c.keep.pages) * 6000) + ".", no: c.keep.useY === c.year ? "Once a year" : null, go(c2, L) { const k = c2.keep; k.useY = c2.year; if (k.sub === "cure") { const n = 8 + Math.min(32, k.pages * 2); c2.health = cl(c2.health + n); P(L, "You made medicine from the family's book, and it helped. +" + n + " health.", "g"); } else if (k.sub === "seal") { const n = 1 + Math.min(5, Math.floor(k.pages / 4)); c2.standing = cl(c2.standing + n); c2.ryo += 20000; P(L, "Somebody from the Kage's office asked your family for a seal that nobody else can draw. You drew it from the book, and they paid " + money(20000) + ".", "g"); } else { const n = 20000 + Math.min(20, k.pages) * 6000; c2.ryo += n; P(L, "You made something from the family's book and sold it for " + money(n) + ". The buyer asked who had taught you.", "g"); } } },
  ],
  moves: (c) => [{ name: { cure: "From the Book: Cure", craft: "From the Book: Craft", seal: "From the Book: Seal" }[c.keep.sub] || "From the Book: Craft", ...(c.keep.sub === "cure" ? { pow: 30 + Math.min(20, c.keep.pages) } : c.keep.sub === "craft" ? { pow: 34 + Math.min(20, c.keep.pages) * 2 } : {}) }],
  year(c, L) { if (roll(13)) P(L, line(c, "book:day", {}), "n"); },
  heir: (old) => ({ sub: old.keep.sub, pages: old.keep.pages || 1 }),
});
keepMove("From the Book: Cure", { kind: "heal", pow: 32, cost: 8 }, "Something from the family's book that closes a wound while you are still standing.", { once: 1 });
keepMove("From the Book: Craft", { kind: "wep", pow: 40, cost: 4, roles: ["pin", "bleed"], aim: { r: 4, a: "one", s: 0, sight: true, on: "foe" } }, "Something that your family builds and nobody else can repair.", { once: 1 });
keepMove("From the Book: Seal", { kind: "buff", eff: "def", cost: 6 }, "A seal from the family's book, already drawn on the inside of your sleeve.", { once: 2 });
lines("book:day", [
  ["blot", null, () => "You found a page in the family's book that nobody had been able to read for eighty years. It is a shopping list."],
  ["offer", ({ c }) => c.keep.pages >= 5, () => "Somebody from another village offered your family a lot of money for a look at the book. He was given tea and brought back to the gate."],
  ["child", ({ c }) => (c.kids || []).some((k) => !k.dead && k.age >= 6 && k.age < 14), ({ c }) => F((c.kids.find((k) => !k.dead && k.age >= 6 && k.age < 14) || {}).name) + " has read the family's book in secret, and corrected a number in it. The number had been wrong."],
], ["Nobody added anything important to the family's book this year."]);

/* ---------- a post ---------- */
export const POSTS = { border: { n: "The family's post at the border", where: "at the border", who: "the border villages" }, gate: { n: "The family's post at the gate", where: "at the gate", who: "the people who come and go" }, lord: { n: "The family's post with the daimyo", where: "at the daimyo's court", who: "the court" } };
const POST_OF = { Sabaku: "gate", Terumi: "border", Yotsuki: "border", Kanagi: "gate", Kazama: "lord" };
const post = (c) => POSTS[(c.keep || {}).sub] || POSTS[(c.myClan || {}).sub] || POSTS.border;
/* [what has happened, by the rules, what came of it, with some kindness, what came of it] */
const MATTERS = {
  border: [["Smugglers have brought medicine across the border without paying for it.", "Take it away from them", "You took the medicine and sent it to the village's hospital. The smugglers have found another road.", "Let them through this once", "You let them through. The fever in the next valley ended in a week, and nobody there has forgotten who was at the post."], ["Two families have moved the border stone back and forth for a year.", "Put it where the map says", "You put the stone where the map says. One of the two families does not greet you anymore.", "Let them carry it together", "You made both families carry the stone together. On the way they agreed on a place for it, and the quarrel is over."], ["A deserter from another country is asking to be let in, and he has a child with him.", "Send him back", "You sent him back, as the treaty says. The child waved.", "Report the child, and forget the man", "Your report mentions one child without parents. The man works at a sawmill now."]],
  gate: [["A merchant has forged a pass, badly, because the real one takes four months.", "Arrest him", "You arrested him. The office has thanked you, and the real pass came the week after.", "Correct his spelling", "You showed him the mistakes and told him to come back tomorrow. He brings the guards a basket of oranges every New Year."], ["Somebody has paid one of your guards to look away.", "Dismiss the guard", "You dismissed the guard. Everybody else at the gate has become very careful.", "Let him pay it back in night shifts", "He worked a hundred nights for it, and told you who had paid him."], ["An old woman wants to leave the village after sunset, which is not allowed, to visit a grave.", "Tell her to come back in the morning", "She came back in the morning and did not say a word.", "Go with her", "You went with her and carried the lamp. She told you more about the first Kage than there is in the books."]],
  lord: [["The daimyo's nephew has lost a horse that belongs to the daimyo in a bet.", "Tell the daimyo", "You told the daimyo. The nephew has been sent to the coast, and thinks about you there.", "Win the horse back", "You won the horse back at cards, and the nephew owes you more than a horse."], ["Two lords want to sit on the right side of the daimyo.", "Follow the old seating plan", "You followed the plan from the last reign. Half of the court thinks that you have no manners.", "Turn the table around", "You had the table turned around during the night, so that both of them were on the right. The daimyo laughed until he had to leave the room."], ["Taxes have been collected twice in the same village.", "Write a report", "You wrote a report. It was read after nine months.", "Ride there and give the money back", "You rode there and gave the money back out of the daimyo's own purse. He was told a week later, and asked why nobody had done it sooner."]],
};
const matter = (c) => { const l = MATTERS[(c.keep || {}).sub] || MATTERS.border; return l[(c.keep.case || 0) % l.length]; };
keeper("duty", {
  from: 12, n: (c) => post(c).n, one: (c) => "Your family holds a post " + post(c).where + ". Once a year you decide something there: by the rules, or with some kindness.",
  need: () => "Decide this year's matter at your post.",
  make: (c) => ({ sub: (c.myClan || {}).sub || POST_OF[c.clan] || "border", t: 50, case: rr(0, 2), n: 0 }), late(c, L) { P(L, "Your family has held a post " + post(c).where + " for generations, and you are old enough to decide things there. You will find it on the clan page.", "e"); },
  level: (c) => Math.min(5, (c.keep.n || 0) / 3), show: (c) => [["How much people rely on you", "bar:" + c.keep.t], ["Decisions", c.keep.n || 0]],
  acts(c) { const m = matter(c); return [
    { id: "case", n: "Decide this year's matter", d: m[0], cost: "duty", main: true, pick: [{ k: "rule", n: m[1], d: "Your standing in the village goes up" }, { k: "kind", n: m[3], d: "People rely on you more, and may help you later" }], no: c.daimyoSeat && c.keep.sub === "lord" ? "You rule the country yourself, and somebody else from your family has the post now" : undefined, go(c2, L, x) { const q = matter(c2), k = c2.keep; k.n = (k.n || 0) + 1; if (x === "rule") { c2.standing = cl(c2.standing + 5); k.t = cl(k.t - 4); P(L, q[0] + " " + q[2], "n"); } else { k.t = cl(k.t + 10); c2.standing = cl(c2.standing + 1); gain(c2, L, "name", 3); P(L, q[0] + " " + q[4], "g"); } } },
    { id: "favor", n: "Ask for something in return", d: "Once in three years. " + post(c).who.replace(/^./, (x) => x.toUpperCase()) + " send what they can: " + money(30000 + c.keep.t * 900) + ".", no: c.keep.t < 40 ? "They do not rely on you enough" : c.keep.favY && c.year - c.keep.favY < 3 ? "Again in " + (3 - (c.year - c.keep.favY)) + " years" : null, go(c2, L) { const n = 30000 + c2.keep.t * 900; c2.keep.favY = c2.year; c2.keep.t = cl(c2.keep.t - 8); c2.ryo += n; P(L, "You let " + post(c2).who + " know that your family could use some help this year. They sent " + money(n) + ".", "g"); } },
  ]; },
  moves: () => [{ name: "Call the Guard" }],
  year(c) { c.keep.case = (c.keep.case || 0) + 1; if (c.keep.used !== c.year - 1) c.keep.t = cl(c.keep.t - 2); }, heir: (old) => ({ sub: old.keep.sub, t: Math.round(50 + (old.keep.t - 50) * 0.7), n: old.keep.n || 0, case: rr(0, 2) }),
});
keepMove("Call the Guard", { kind: "buff", eff: "def", cost: 4 }, "Two people from your family's post were never far away. They step in front of you.", { once: 1 });

/* ---------- a table ---------- */
keeper("table", {
  from: 8, n: "The family's table", one: "Once a year you may invite up to four people to your family's table. A feast can end a quarrel, once for each person, and you hear a piece of news.",
  need: () => "Decide who is invited this year.", make: () => ({ fed: [] }), late(c, L) { P(L, "Your family has always kept a table where anybody may sit. You are old enough to send the invitations, and you will find them on the clan page.", "e"); },
  level: (c) => Math.min(5, (c.keep.n || 0) / 2), show: (c) => [["Feasts", c.keep.n || 0], ["Quarrels ended at your table", (c.keep.fed || []).length]],
  acts: (c) => { const a = feastAct(c, "Up to four guests. It can end a quarrel, once for each person. People you leave out hear about it."), go = a.go; return [{ ...a, go(c2, L, x) { c2.keep.n = (c2.keep.n || 0) + 1; go(c2, L, x); } }]; },
  moves: (c) => ((c.keep.n || 0) >= 1 ? [{ name: "Somebody From Your Table", pow: 34 + Math.min(10, c.keep.n) * 3 }] : []), heir: (old) => ({ fed: [], n: Math.floor((old.keep.n || 0) / 2) }),
});
keepMove("Somebody From Your Table", { kind: "tai", pow: 40, cost: 0, roles: ["rattle"], aim: { r: 4, a: "one", s: 0, sight: true, on: "foe" } }, "Somebody who has eaten at your table happens to be here, and does not walk past.", { once: 1 });

/* ---------- a trade ---------- */
keeper("trade", {
  from: 8, n: (c) => "The family's trade: " + ((c.keep || {}).sub || "a shop"), one: "Your family lives from a trade as well as from missions. Work in it once a year, and it helps you on missions and feeds the street.",
  need: () => "Work in the family's trade this year.", make: (c) => ({ sub: (c.myClan || {}).trade || "a shop", n: 1 }), late(c, L) { P(L, "Your family has a trade, and you have learned it as a child. You will find it on the clan page.", "e"); },
  level: (c) => Math.min(5, (c.keep.n || 0) / 3), show: (c) => [["Years in the trade", c.keep.n || 0], ["It earns", money(15000 + Math.min(15, c.keep.n || 0) * 3000) + " in a year when you work there"]],
  acts: () => [{ id: "work", n: "Work in the family's trade", d: "It earns money, and people in your street are glad about it.", cost: "own", main: true, go(c2, L) { const k = c2.keep, m = 15000 + Math.min(15, k.n || 0) * 3000; k.n = (k.n || 0) + 1; c2.ryo += m; c2.standing = cl(c2.standing + 1); gain(c2, L, "wealth", 3); ((c2.folk || {}).list || []).slice(0, 4).forEach((f) => { f.bond = cl((f.bond || 30) + 3); }); P(L, "You worked in the family's trade for a season, and it earned " + money(m) + ".", "g"); } }],
  moves: () => [{ name: "A Tool of the Trade" }], heir: (old) => ({ sub: old.keep.sub, n: old.keep.n || 1 }),
});
keepMove("A Tool of the Trade", { kind: "wep", pow: 42, cost: 0, roles: ["crack", "rattle"], aim: { r: 2, a: "one", s: 0, sight: true, on: "foe" } }, "It was not made for fighting. Nobody ever expects it.", { once: 1 });
