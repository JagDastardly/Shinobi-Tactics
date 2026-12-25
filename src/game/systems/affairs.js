/* Affairs: trouble that comes in stages over years (world/consequences.js moves it along), and what you can do about it.
   Once a year in each, and it counts. calm is how far you have talked it down: two is enough to end it, or to end it well.

   To add something to do: an entry in DO. time: which part of the year it takes. odds: shown, and rolled as shown.
   no: why not, or null. fight: the enemy it means. go(c, L, ch, won): what happens. */
import { P, cl, money, power, rr } from "../core/helpers.js";
import { hasTime, spendTime } from "../core/time.js";
import { isAncestor } from "../world/chronicle.js";
import { chainStep, momentOf } from "../world/consequences.js";
import { vName2 } from "../world/incidents.js";
import { landOf } from "../world/lands.js";
import { rankLabel } from "../data/shinobi.js";
import { cap } from "../world/kagelines.js";
import { odds, tryOdds } from "./scenes.js";

export const chainOf = (c, id) => (c.chains || []).find((x) => x.id === id);
export const yours = (c, ch) => ch.kind === "vendetta" && (ch.data.killer === c.name || isAncestor(c, ch.data.killer));
/* close enough to do something about: your doing, your village, or people you belong to */
export function near(c, ch) {
  const d = ch.data || {}; if (yours(c, ch)) return true; const v = c.rogue ? null : c.village;
  if (ch.kind === "vendetta") return !!v && [d.killerVid, d.other].includes(v); if (ch.kind === "hunger") return !!v && [d.vid, d.to].includes(v);
  return ch.kind === "schism" && !!(c.org && (c.orgs || []).some((o) => o.id === c.org.id && [d.org, d.split].includes(o.n)));
}
const BLOOD = 150000, FOOD = 60000; const first = (n) => String(n || "them").split(" ")[0]; const org = (c, n) => (c.orgs || []).find((o) => o.n === n && !o.gone);
/* what is coming if nobody does anything, for each stage */
const AHEAD = {
  vendetta: [(d) => d.rel + " is looking for people to do it with.", (d) => "They mean to hit something in the " + landOf(d.killerVid) + ".", () => "Two villages are about to start blaming each other.", () => "The border garrisons are next.", (d) => d.rel + " will come and find the family of " + d.killer + ".", (d) => "A garrison burns, and the envoys go home."],
  hunger: [() => "People will start walking.", (d) => vName2(d.to) + " is about to close the crossings.", () => "Somebody will make a movement out of it.", () => "It ends at the border, one way or the other."],
  schism: [() => "There will be blood in the street.", () => "A village is about to be dragged into it.", () => "One of them swallows the other."],
};
export const ahead = (ch) => { const f = (AHEAD[ch.kind] || [])[ch.stage]; try { return f ? f(ch.data) : ""; } catch (e) { return ""; } };
function settle(c, L, ch, txt, big) { ch.peace = true; ch.done = c.year; chainStep(c, ch, txt, { cat: "villages", big: true, line: c.name }); momentOf(c, "AN AFFAIR SETTLED", ch.name + " is over.", "good"); if (big) c.standing = cl(c.standing + big); }

const DO = {
  vendetta: {
    talk: { n: (d) => "Send for " + first(d.rel), d: () => "Sit across a table and hear all of it.", time: "people", odds: (c, ch) => odds(c, "int", yours(c, ch) ? 42 : 52, (ch.calm || 0) * 10),
      go: (c, L, ch, w) => { const d = ch.data; if (!w) { P(L, d.rel + " came to the table, and left again after a few minutes.", "b"); return; } ch.calm = (ch.calm || 0) + 1; if (ch.calm >= 2) { P(L, d.rel + " has agreed to a peace and given up the weapon that was meant for you. " + ch.name + " is over.", "e"); settle(c, L, ch, ch.name + " ends at a table. " + d.rel + " and " + c.name + " agree that " + d.victim + " will be the last.", 6); } else P(L, d.rel + " talked with you about " + d.victim + " for three hours. Nothing has been agreed yet, but there will be another meeting.", "g"); } },
    pay: { n: () => "Offer a blood price", d: () => money(BLOOD) + ", and only if they take it.", time: "people", no: (c, ch) => (!yours(c, ch) ? "It is not your debt" : c.ryo < BLOOD ? "You have " + money(c.ryo) : null), odds: (c, ch) => Math.min(90, 60 + (ch.calm || 0) * 15),
      go: (c, L, ch, w) => { const d = ch.data; if (!w) { P(L, d.rel + " sent all of the money back.", "b"); return; } c.ryo -= BLOOD; P(L, d.rel + " took " + money(BLOOD) + " for " + d.victim + ". " + ch.name + " is over.", "e"); settle(c, L, ch, ch.name + " ends with a blood price. " + c.name + " pays " + money(BLOOD) + " for the death of " + d.victim + "."); } },
    guard: { n: () => "Guard the roads", d: (d, c) => "It holds everything up by a year, and costs " + (d.org || "them") + " people.", time: "duty", no: (c) => (c.rank < 2 ? "Requires " + rankLabel(c, 2) : null),
      go: (c, L, ch) => { const d = ch.data, o = org(c, d.org); if (o) o.str = cl(o.str - 6); ch.next = Math.max(ch.next, c.year) + 1; c.standing = cl(c.standing + 3); P(L, "You spent the season guarding the roads of the " + landOf(c.village) + ". They came twice, saw you, and left again.", "g"); } },
    hunt: { n: (d) => "Go after " + first(d.rel), d: (d) => "A fight. It ends if they do, and people will know how it ended.", time: "duty", fight: (c) => (power(c) >= 62 ? "missing" : power(c) >= 42 ? "hunter" : "chunin"), no: (c) => (c.rank < 2 ? "You are too young for this" : null),
      go: (c, L, ch, w) => { const d = ch.data; if (w) { c.kills = (c.kills || 0) + 1; ch.done = c.year; chainStep(c, ch, c.name + " kills " + d.rel + ". " + ch.name + " is over, and " + d.victim + " has company.", { cat: "outlaws", big: true, line: c.name }); c.standing = cl(c.standing + (yours(c, ch) ? -4 : 6)); P(L, d.rel + " is dead. " + ch.name + " is over." + (yours(c, ch) ? " Nobody at home asked you about it." : ""), yours(c, ch) ? "n" : "g"); } else { ch.calm = 0; const n = rr(8, 20); c.health = cl(c.health - n); P(L, d.rel + " was better guarded than you had been told, and you lost. −" + n + " health.", "b"); } } },
  },
  hunger: {
    feed: { n: () => "Send food", d: () => money(FOOD) + " of rice, and carts to carry it.", time: "people", no: (c) => (c.ryo < FOOD ? "You have " + money(c.ryo) : null),
      go: (c, L, ch) => { c.ryo -= FOOD; ch.calm = (ch.calm || 0) + 1; c.standing = cl(c.standing + 3); P(L, "You sent forty carts of rice to the camps, and everybody there knows that they came from you.", "g"); chainStep(c, ch, c.name + " feeds the camps on the " + landOf(ch.data.vid) + " border for a season.", { line: c.name }); } },
    guide: { n: () => "Walk people over at night", d: () => "Quietly, a family at a time.", time: "duty", no: (c, ch) => (!near(c, ch) ? "It is not your border" : null), odds: (c) => odds(c, "spd", 40, 0),
      go: (c, L, ch, w) => { if (w) { ch.calm = (ch.calm || 0) + 1; P(L, "You brought a hundred and twelve people over the pass in nine nights, and nobody saw you.", "g"); } else { c.standing = cl(c.standing - 6); P(L, "A patrol found you on the third night with eleven people. The Kage's office has asked you what you were doing there.", "b"); } } },
    speak: { n: () => "Speak for opening the crossings", d: () => "To the council, in daylight.", time: "duty", no: (c, ch) => (!near(c, ch) ? "Nobody there has to listen to you" : c.rank < 3 ? "They hear " + rankLabel(c, 3) + " and above" : null), odds: (c) => odds(c, "int", 45, (c.standing - 50) * 0.3),
      go: (c, L, ch, w) => { if (w) { ch.calm = (ch.calm || 0) + 1; c.standing = cl(c.standing + 4); P(L, "You convinced the council. One of the three crossings will be open in the summer.", "g"); } else P(L, "You did not convince the council. The crossings stay closed.", "b"); } },
  },
  schism: {
    one: { n: (d) => "Stand with " + d.org, d: () => "Your name, and your nights. It makes them stronger.", time: "duty", no: (c, ch) => (ch.side && ch.side !== ch.data.org ? "You chose the others" : !org(c, ch.data.org) ? "They are gone" : null), go: (c, L, ch) => side(c, L, ch, ch.data.org) },
    two: { n: (d) => "Stand with " + d.split, d: () => "Your name, and your nights. It makes them stronger.", time: "duty", no: (c, ch) => (ch.side && ch.side !== ch.data.split ? "You chose the others" : !org(c, ch.data.split) ? "They are gone" : null), go: (c, L, ch) => side(c, L, ch, ch.data.split) },
    truce: { n: () => "Get them round one table", d: () => "Twice would do it, if you have not taken a side.", time: "people", no: (c, ch) => (ch.side ? "You have taken a side" : c.rank < 3 ? "They hear " + rankLabel(c, 3) + " and above" : null), odds: (c, ch) => odds(c, "int", 48, (ch.calm || 0) * 10),
      go: (c, L, ch, w) => { const d = ch.data; if (!w) { P(L, "Only one of the two sides came. They waited for an hour and left.", "b"); return; } ch.calm = (ch.calm || 0) + 1; if (ch.calm >= 2) { P(L, d.org + " and " + d.split + " have signed an agreement. " + ch.name + " is over.", "e"); settle(c, L, ch, ch.name + " ends in a truce that " + c.name + " wrote. " + d.org + " and " + d.split + " both keep their names.", 6); } else P(L, "Both sides sat in one room and shouted at each other, but nobody left. Nobody else has got them that far.", "g"); } },
  },
};
function side(c, L, ch, n) { const o = org(c, n); if (o) o.str = cl(o.str + 9); ch.side = n; P(L, "You supported " + n + " this year, and everybody could see it.", "n"); chainStep(c, ch, c.name + " takes the side of " + n + ".", { cat: "outlaws", line: c.name }); }

/* everything that could be done about one, ready to show */
export function doable(c, ch) {
  const D = DO[ch.kind] || {}; const all = ch.done ? "It is over" : ch.acted === c.year ? "You have done what you can this year" : null;
  return Object.keys(D).map((id) => { const x = D[id]; const o = x.odds ? x.odds(c, ch) : null; return { id, n: x.n(ch.data, c), d: x.d(ch.data, c), odds: o, fight: x.fight ? x.fight(c) : null, time: x.time, no: all || (x.no && x.no(c, ch)) || (!hasTime(c, x.time) ? "No time left for it this year" : null) }; })
    /* what can never be done from where you stand is not shown at all */
    .filter((x) => near(c, ch) || id0(ch, x.id));
}
const id0 = (ch, id) => ch.kind === "hunger" && id === "feed";
export const open = (c, ch) => doable(c, ch).some((x) => !x.no);
export function act(c, L, chId, id, won) {
  const ch = chainOf(c, chId), x = ch && (DO[ch.kind] || {})[id]; if (!x || ch.done || ch.acted === c.year && won === undefined) return false; if (won === undefined && x.no && x.no(c, ch)) return false;
  if (won === undefined) spendTime(c, x.time); ch.acted = c.year; const from = (L || []).length; x.go(c, L, ch, won !== undefined ? won : x.odds ? tryOdds(x.odds(c, ch)) : true); const said = (L || []).slice(from).pop(); ch.said = said ? { y: c.year, t: said.t || said.txt || "", k: said.k } : null; return true;
}
export const fightOf = (c, chId, id) => { const ch = chainOf(c, chId), x = doable(c, ch).find((q) => q.id === id); return x && x.fight && !x.no ? { key: x.fight, name: ch.data.rel, title: cap(ch.data.relWord || "kin") + " of " + ch.data.victim, text: "You found " + ch.data.rel + " before they found you." } : null; };
