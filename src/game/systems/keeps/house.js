/* The two houses of the Hyuga. The main house gives orders; the branch house carries a seal and carries them out.
     c.keep.h        main | branch        c.keep.sealed   the seal is on your brow (or, in the main house, nothing)
     c.keep.grudge   0 to 100: how much the branch house holds against the main house, seen from wherever you stand
     c.keep.order    { y, k, by } what the main house has asked of you this year (branch)      done, refused   how many
     c.keep.free     the seal has been ended for this family (systems/goals.js) */
import { P, bornName, cl, pick, roll } from "../../core/helpers.js";
import { note } from "../../core/facts.js";
import { gain } from "../strength.js";
import { line, lines } from "../lines.js";
import { provide } from "../registry.js";
import { begin, keepIs, keepMove, keeper, clanScenes } from "../keep.js";
import { firstName } from "../../core/text.js";

const F = (n) => firstName(n || "");
export const houseOf = (c) => (keepIs(c, "house") ? c.keep.h : null);
const word = (n) => (n >= 80 ? "The branch house hates the main house" : n >= 60 ? "The branch house could turn against the main house" : n >= 40 ? "The branch house obeys, and resents it" : n >= 20 ? "The branch house puts up with it" : "Both houses live together as one family");
const ORDERS = {
  work: { n: "Take over a duty", ask: "to do a duty for somebody in the main house", d: "You have one action more this year.", g: 12 },
  guard: { n: "Guard your family", ask: "to guard a child of the main house", d: "Your children are much harder to kidnap this year.", g: 8 },
  quiet: { n: "Keep quiet about something", ask: "to keep quiet about something that you have seen", d: "Your bad name goes down, and your standing goes up by 3.", g: 10 },
};
const orderNow = (c) => (c.keep.order && c.keep.order.y === c.year ? c.keep.order : null);
const kids = (c) => (c.kids || []).filter((k) => !k.dead && k.age < 16);

keeper("house", {
  from: 4, scene: "keep:seal",
  n: (c) => (c.keep ? (c.keep.h === "main" ? "The main house" : "The branch house") : "The two houses"),
  one: (c) => (houseOf(c) === "branch" ? "You belong to the branch house. The main house gives you one order a year, and you carry it out, do it badly or refuse." : "You belong to the main house. Once a year you may give a cousin from the branch house an order, and they remember every one."),
  need: (c) => (houseOf(c) === "branch" ? (orderNow(c) ? "The main house has given you an order. If you do not answer it, your standing in the clan goes down." : c.age < 10 || c.rank < 1 ? "Orders begin when you are ten." : "There is no order from the main house right now. The next one comes when the year begins.") : "You may give one order this year, or none."),
  make: (c) => { const h = (c.houseWish || (roll(50) ? "main" : "branch")); return { h, sealed: h === "branch", grudge: 45, order: null, done: 0, refused: 0 }; },
  late(c, L) { P(L, c.keep.h === "branch" ? "You belong to the branch house of the Hyuga. The seal on your brow was put there when you were four. The clan page shows what that means." : "You belong to the main house of the Hyuga. The branch house carries out your orders. The clan page shows what that means.", "e"); },
  level: (c) => (c.keep.h === "main" ? (100 - c.keep.grudge) / 20 : Math.min(5, ((c.keep.done || 0) + (c.keep.refused || 0)) / 2)),
  show: (c) => [["Your house", c.keep.h === "main" ? "Main house" : "Branch house. You " + (c.keep.sealed ? "have the seal on your brow" : "do not have the seal")], ["Anger between the houses", "bar:" + c.keep.grudge, word(c.keep.grudge)], c.keep.h === "branch" ? ["Orders", c.keep.done + " carried out, " + c.keep.refused + " refused"] : null, ["Your eyes", c.keep.sealed ? "Cannot be stolen. The seal destroys them when you die" : "Can be stolen, because you have no seal"]].filter(Boolean),
  acts(c) {
    const k = c.keep, eat = { id: "table", n: k.h === "main" ? "Invite the branch house to your table" : "Speak to the main house for your cousins", d: k.h === "main" ? "Anger between the houses goes down by 14. The elders do not like it, and your standing in the clan goes down by 2." : "Anger between the houses goes down by 14. The elders do not like it, and your standing in the clan goes down by 2.", cost: "people", no: k.ate === c.year ? "Once a year" : null, go(c2, L) { const q = c2.keep; q.ate = c2.year; q.grudge = cl(q.grudge - 14); c2.clanStanding = cl((c2.clanStanding || 0) - 2); gain(c2, L, "people", 2); P(L, q.h === "main" ? "You invited the branch house to eat with your family. It was quiet at first, and by the end the children were playing together. The elders have told you that it is not done." : "You told the main house what your cousins would never say themselves. One of the elders listened to all of it.", "g"); } };
    if (k.h === "main") return [k.grudge >= 95 ? null : { id: "order", n: "Give a cousin an order", d: "They have to obey, because of the seal, and they will be angry about it.", cost: "duty", main: true, pick: Object.entries(ORDERS).filter(([q]) => q !== "guard" || kids(c).length).map(([q, O]) => ({ k: q, n: O.n, d: O.d + " Anger goes up by " + O.g + "." })), go(c2, L, x) {
      const q = c2.keep, who = bornName(roll(50) ? "f" : "m", "Hyuga"); q.grudge = cl(q.grudge + ORDERS[x].g); q.last = { y: c2.year, who, k: x };
      if (x === "work") { c2.time = { ...(c2.time || {}), any: ((c2.time || {}).any || 0) + 2 }; c2.actions += 2; } if (x === "quiet") { c2.infamy = cl((c2.infamy || 0) - 10); c2.standing = cl(c2.standing + 3); } if (x === "guard") q.guarded = c2.year;
      P(L, "You ordered " + who + " from the branch house " + { work: "to take over some of your duties. You have more time this year, and " + F(who) + " has less", guard: "to guard " + F((kids(c2)[0] || {}).name) + " for a year. " + F(who) + " has two children of their own, who will not see much of them", quiet: "never to talk about something that you had done. " + F(who) + " bowed and said that nothing had happened" }[x] + ".", "n"); } }, eat];
    const o = k.order && k.order.y === c.year ? k.order : null; if (!o) return [eat];
    const said = "The order is " + ORDERS[o.k].ask + "."; const end = (c2) => { c2.keep.order = null; };
    return [
      { id: "obey", n: "Carry out the order", d: said + " It comes from " + o.by + ".", cost: "duty", main: true, go(c2, L) { const q = c2.keep; q.done += 1; q.grudge = cl(q.grudge + 4); c2.clanStanding = cl((c2.clanStanding || 0) + 5); end(c2); P(L, "You did what " + o.by + " had ordered you " + ORDERS[o.k].ask.replace(/^to /, "to ") + ". The elders noticed that you did it without a word.", "g"); } },
      { id: "badly", n: "Do it badly", d: "60% that nobody can prove it was on purpose. If they can, you lose 8 health and standing in the clan.", main: true, go(c2, L) { const q = c2.keep; end(c2); if (roll(60)) { q.refused += 1; q.grudge = cl(q.grudge - 3); P(L, "You carried out the order of " + o.by + " so badly that somebody else had to finish it. Nobody can prove that you meant to.", "g"); } else { c2.clanStanding = cl((c2.clanStanding || 0) - 6); c2.health = cl(c2.health - 8); P(L, o.by + " saw that you had done it badly on purpose, and used the seal for as long as it takes to say your name. −8 health.", "b"); } } },
      { id: "refuse", n: "Refuse", d: "They use the seal on you: −16 health, and your standing in the clan goes down by 8. It counts as an order refused.", main: true, go(c2, L) { const q = c2.keep; q.refused += 1; q.grudge = cl(q.grudge + 8); c2.health = cl(c2.health - 16, 4); c2.clanStanding = cl((c2.clanStanding || 0) - 8); end(c2); note(c2, "refused", { what: "an order of the main house" }); P(L, "You told " + o.by + " no, in front of the others. The seal was used on you until you could not stand. −16 health. Two of your cousins carried you home, and neither of them had ever seen anybody refuse.", "e"); } },
      c.age >= 16 ? eat : null,
    ].slice(0, 4);
  },
  moves: (c) => (c.keep.h === "main" ? (c.keep.grudge < 75 ? [{ name: "A Cousin Steps In" }] : []) : [{ name: "Stand in Front" }]),
  year(c, L) {
    const k = c.keep; if (c.age >= 10 && c.rank >= 1 && k.h === "branch" && !c.rogue) { if (k.order && k.order.y < c.year) { k.order = null; k.grudge = cl(k.grudge + 2); c.clanStanding = cl((c.clanStanding || 0) - 3); k.mute = (k.mute || 0) + 1; if (k.mute <= 2 || k.mute % 6 === 0) P(L, k.mute > 2 ? "You have not answered an order of the main house for " + k.mute + " years. The elders have it in writing, and your standing in the clan goes down every time." : "You did not answer the main house's last order at all, and the elders have written it down.", "n"); } const by = (c.clanHeads && c.clanHeads.Hyuga && !c.clanHeadIsYou && roll(50)) ? c.clanHeads.Hyuga : (k.elder = k.elder || bornName(roll(50) ? "f" : "m", "Hyuga")); k.order = { y: c.year, k: pick(["work", "guard", "quiet"]), by }; }
    k.grudge = cl(k.grudge + (k.grudge > 45 ? -2 : k.grudge < 30 ? 1 : 0));
    if (k.h === "main" && k.grudge >= 75 && roll((k.grudge - 65) * 1.2)) { const g = Math.min(c.ryo, 90000); c.ryo -= g; c.clanStanding = cl((c.clanStanding || 0) - 6); k.grudge = cl(k.grudge - 18); P(L, "Somebody from the branch house left the back gate open one night, and thieves took " + (g ? "¥" + g.toLocaleString("en-US") : "what they could carry") + " from your house. The guard on the gate was the cousin you had ordered around last year. Nobody could prove anything.", "b"); }
    else if (k.h === "main" && k.grudge >= 60 && !k.warned) { k.warned = c.year; P(L, "An old servant told you that the branch house has begun to meet without the main house. If you go on like this, somebody will do something.", "b"); }
    else if (roll(14)) P(L, line(c, "house:day", {}), "n");
  },
  heir: (old, nc) => ({ h: old.keep.h, sealed: old.keep.h === "branch" && !old.keep.free, free: old.keep.free || false, grudge: Math.round(45 + (old.keep.grudge - 45) * 0.6), order: null, done: 0, refused: 0, elder: null, before: nc.name && old.name }),
});
provide("eyesSafe", (c) => houseOf(c) === "branch" && !!c.keep.sealed);
keepMove("A Cousin Steps In", { kind: "buff", eff: "evade" }, "Somebody from the branch house takes the next blow in your place. They do not get to choose.", { once: 1 });
keepMove("Stand in Front", { kind: "buff", eff: "def" }, "What you were trained for since you were four: to stand between the enemy and somebody else, and not to move.", { cd: 3 });

/* ---------- the sealing day ---------- */
const dad = (c) => (c.parents && c.parents.f && c.parents.f.alive !== false ? "your father" : "your uncle");
const wish = (c) => c.houseWish || (c.houseWish = roll(50) ? "main" : "branch");
clanScenes("house", { "keep:seal": { who: false, head: "THE HYUGA COMPOUND", t: (c) => (wish(c) === "branch" ? "The day of the seal" : "Your cousins are being sealed"),
  d: (c) => "The heir of the main house has turned three today. By tradition every child of the branch house is given a seal on the brow on this day. It destroys their eyes when they die, so that nobody can steal them, and the main house can use it to hurt them. " + (wish(c) === "branch" ? "You belong to the branch house, and " + dad(c) + " has brought you here by the hand." : "You belong to the main house, so nobody is going to do it to you. Four of your cousins are standing in a row, and the youngest is holding your sleeve."),
  a: (c) => (wish(c) === "branch" ? [
    { t: "Hold " + dad(c) + "'s hand", s: "He will not forget it.", e: (c2, L) => { begin(c2, L); c2.health = cl(c2.health - 6); if (c2.parents && c2.parents.f) c2.parents.f.rel = cl((c2.parents.f.rel || 60) + 15); P(L, "You held " + dad(c2) + "'s hand while they put the seal on your brow. It hurt, and you did not let go. On the way home he carried you, and he was crying.", "b"); } },
    { t: "Do not make a sound", s: "Control goes up a little.", e: (c2, L) => { begin(c2, L); c2.health = cl(c2.health - 6); c2.stats.con = cl(c2.stats.con + 3); P(L, "They put the seal on your brow, and you did not make a sound. One of the elders said that you will be useful.", "b"); } },
    { t: "Ask why the other child does not get one", s: "Everybody will hear it.", e: (c2, L) => { begin(c2, L, { grudge: 55 }); c2.health = cl(c2.health - 6); c2.stats.int = cl(c2.stats.int + 3); c2.clanStanding = cl((c2.clanStanding || 0) - 3); P(L, "You asked in front of everybody why the heir does not get a seal. Nobody answered you. Then they put it on your brow, and your cousins have looked at you differently since then.", "b"); } },
  ] : [
    { t: "Ask them to stop", s: "They will not stop. Your cousins will remember that you asked.", e: (c2, L) => { begin(c2, L, { grudge: 25 }); c2.clanStanding = cl((c2.clanStanding || 0) - 5); P(L, "You asked the elders to stop. They sent you out of the hall and went on with it. Your cousins had heard you, and they have not forgotten it.", "g"); } },
    { t: "Hold your youngest cousin's hand", s: "It is all that you can do.", e: (c2, L) => { begin(c2, L, { grudge: 35 }); P(L, "You held your youngest cousin's hand until it was over. Nobody had told you that you could, and nobody sent you away.", "g"); } },
    { t: "Watch, as you were told to", s: "The elders will be pleased with you.", e: (c2, L) => { begin(c2, L, { grudge: 50 }); c2.clanStanding = cl((c2.clanStanding || 0) + 5); P(L, "You watched until the last of them had been sealed. The elders said that you had behaved very well. Your youngest cousin did not look at you when it was over.", "n"); } },
  ]) } });
lines("house:day", [
  ["brow", ({ c }) => c.keep.sealed, () => "A merchant asked you what the bandage on your brow is for. You said that you had hit your head."],
  ["heir", ({ c }) => c.keep.h === "main", () => "A cousin from the branch house, who is older than your father, bowed to you in the street. Your squad saw it, and asked you about it afterward."],
  ["train", ({ c }) => c.keep.h === "branch", () => "The main house has techniques that it does not teach to the branch house. You watched them train from the roof, and learned part of one."],
  ["child", ({ c }) => kids(c).length > 0 && c.keep.h === "branch" && c.keep.sealed, ({ c }) => F(kids(c)[0].name) + " asked you when it stops hurting. You said that it had stopped years ago, and that was not true."],
  ["quiet", ({ c }) => c.keep.grudge < 25, () => "The two houses ate together at New Year. That has never happened before in your lifetime."],
  ["wall", ({ c }) => c.keep.grudge > 60, () => "Somebody has scratched a bird in a cage into the wall of the main house. It was painted over the same day."],
], ["The elders of the Hyuga met this year, and nothing was changed."]);

