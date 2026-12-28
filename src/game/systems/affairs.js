/* Affairs: trouble that comes in stages over years (world/consequences.js moves it along), and what you can do about it.
   Once a year in each, and it counts. calm is how far you have talked it down: two is enough to end it, or to end it well.

   To add something to do: an entry in DO. time: which part of the year it takes. odds: shown, and rolled as shown.
   no: why not, or null. fight: the enemy it means. go(c, L, ch, won): what happens. */
import { P, cl, money, power, rr } from "../core/helpers.js";
import { moved } from "../core/mind.js";
import { hasTime, spendTime } from "../core/time.js";
import { isAncestor } from "../world/chronicle.js";
import { chainStep, momentOf } from "../world/consequences.js";
import { vName2 } from "../world/incidents.js";
import { landOf } from "../world/lands.js";
import { rankLabel } from "../data/shinobi.js";
import { cap } from "../world/kagelines.js";
import { ask } from "./registry.js";
import { odds, tryOdds } from "./scenes.js";
import { firstName } from "../core/text.js";

export const chainOf = (c, id) => (c.chains || []).find((x) => x.id === id);
export const yours = (c, ch) => ch.kind === "vendetta" && (ch.data.killer === c.name || isAncestor(c, ch.data.killer));
/* close enough to do something about: your doing, your village, or people you belong to */
export function near(c, ch) {
  const d = ch.data || {}; if (yours(c, ch)) return true; const v = c.rogue ? null : c.village;
  if (ch.kind === "vendetta") return !!v && [d.killerVid, d.other].includes(v); if (ch.kind === "hunger") return !!v && [d.vid, d.to].includes(v);
  return ch.kind === "schism" && !!(c.org && (c.orgs || []).some((o) => o.id === c.org.id && [d.org, d.split].includes(o.n)));
}
const BLOOD = 150000, FOOD = 60000; const first = (n) => firstName(n || "them"); const org = (c, n) => (c.orgs || []).find((o) => o.n === n && !o.gone);
/* what is coming if nobody does anything, for each stage */
const AHEAD = {
  vendetta: [(d) => d.rel + " is looking for people who help with the revenge.", (d) => "They are planning an attack in the " + landOf(d.killerVid) + ".", (d) => vName2(d.killerVid) + " and another village will blame each other for the attack.", () => "More soldiers will be sent to the border.", (d) => d.rel + " will attack the family of " + d.killer + ".", (d) => "A garrison will burn, and the villages will call their envoys home."],
  hunger: [() => "People will leave, because there is nothing to eat.", (d) => vName2(d.to) + " will close its border.", () => "Somebody will ask publicly for the border to be opened.", () => "Either they are given land for a town of their own, or soldiers will drive them away and people will be killed."],
  schism: [() => "The people of both sides will fight in the street.", () => "Both sides will pay a village for shinobi, and there will be deaths.", () => "One of the two will be destroyed."],
};
export const ahead = (ch) => { const f = (AHEAD[ch.kind] || [])[ch.stage]; try { return f ? f(ch.data) : ""; } catch (e) { return ""; } };
/* what you did is written down, but it is not the cause of whatever goes wrong afterward. If it ends well, it is */
function helped(c, ch, txt) { ch.help = chainStep(c, ch, txt, { line: c.name, aside: true }) || ch.help; }
function settle(c, L, ch, txt, big) { ch.peace = true; ch.done = c.year; chainStep(c, ch, txt, { cat: "villages", big: true, line: c.name }); momentOf(c, ch.name + " is over", "You have put an end to it.", "good"); if (big) c.standing = cl(c.standing + big); }

const DO = {
  vendetta: {
    talk: { n: (d) => "Send for " + first(d.rel), d: (d) => "Listen to what " + first(d.rel) + " has to say about " + first(d.victim) + ", and offer peace. It takes two such talks.", time: "people", odds: (c, ch) => odds(c, "int", yours(c, ch) ? 42 : 52, (ch.calm || 0) * 10),
      go: (c, L, ch, w) => { const d = ch.data; if (!w) { P(L, d.rel + " came, and left again after a few minutes. Nothing has changed.", "b"); return; } ch.calm = (ch.calm || 0) + 1; if (ch.calm >= 2) { P(L, d.rel + " has agreed to a peace and given up the weapon that was meant for you. " + ch.name + " is over.", "e"); settle(c, L, ch, ch.name + " is over. " + d.rel + " and " + c.name + " have made peace, and nobody else will be killed because of " + d.victim + ".", 6); } else P(L, d.rel + " talked with you about " + d.victim + " for three hours. Nothing has been agreed yet, but there will be another meeting.", "g"); } },
    pay: { n: (d) => "Pay for the death of " + first(d.victim), d: () => "You offer " + money(BLOOD) + ". If they do not accept it, you keep the money.", time: "people", no: (c, ch) => (!yours(c, ch) ? "It is not your debt" : c.ryo < BLOOD ? "You have " + money(c.ryo) : null), odds: (c, ch) => Math.min(90, 60 + (ch.calm || 0) * 15),
      go: (c, L, ch, w) => { const d = ch.data; if (!w) { P(L, d.rel + " sent all of the money back.", "b"); return; } c.ryo -= BLOOD; P(L, d.rel + " took " + money(BLOOD) + " for " + d.victim + ". " + ch.name + " is over.", "e"); settle(c, L, ch, ch.name + " is over. " + c.name + " has paid " + money(BLOOD) + " to the family for the death of " + d.victim + "."); } },
    guard: { n: () => "Guard the roads", d: (d) => "Nothing more happens for a year, and " + (d.org || "the other side") + " loses people.", time: "duty", no: (c) => (c.rank < 2 ? "Requires " + rankLabel(c, 2) : null),
      go: (c, L, ch) => { const d = ch.data, o = org(c, d.org); if (o) o.str = cl(o.str - 6); ch.next = Math.max(ch.next, c.year) + 1; c.standing = cl(c.standing + 3); P(L, "You spent the season guarding the roads of the " + landOf(c.village) + ". They came twice, saw you, and left again.", "g"); } },
    hunt: { n: (d) => "Go after " + first(d.rel), d: (d) => "A fight. If you win, " + first(d.rel) + " is dead and the vendetta is over. Everybody will know that it was you.", time: "duty", fight: (c) => (power(c) >= 62 ? "missing" : power(c) >= 42 ? "hunter" : "chunin"), no: (c) => (c.rank < 2 ? "You are too young for this" : null),
      go: (c, L, ch, w) => { const d = ch.data; if (w) { c.kills = (c.kills || 0) + 1; ch.done = c.year; chainStep(c, ch, c.name + " kills " + d.rel + ". " + ch.name + " is over.", { cat: "outlaws", big: true, line: c.name }); c.standing = cl(c.standing + (yours(c, ch) ? -4 : 6)); P(L, d.rel + " is dead. " + ch.name + " is over." + (yours(c, ch) ? " Nobody at home asked you about it." : ""), yours(c, ch) ? "n" : "g"); } else { ch.calm = 0; const n = rr(8, 20); c.health = cl(c.health - n); P(L, d.rel + " was better guarded than you had been told, and you lost. −" + n + " health.", "b"); } } },
  },
  hunger: {
    feed: { n: () => "Send food", d: () => money(FOOD) + " of rice, and carts to carry it.", time: "people", no: (c) => (c.age < 8 ? "Nobody lets a child of " + c.age + " decide that" : c.ryo < FOOD ? "It costs " + money(FOOD) + ", and you have " + money(c.ryo) : null),
      go: (c, L, ch) => { c.ryo -= FOOD; ch.calm = (ch.calm || 0) + 1; c.standing = cl(c.standing + 3); P(L, "You sent forty carts of rice to the camps. Fewer people are hungry there this winter, and it is more likely now that this ends without violence.", "g"); helped(c, ch, c.name + " feeds the camps on the border of the " + landOf(ch.data.vid) + " for a season."); } },
    camp: { n: () => "Work in the camps", d: () => "You go there for some weeks, dig wells and keep the peace. It helps, but less than food.", time: "duty", no: (c) => (c.rank < 2 ? "Requires " + rankLabel(c, 2) : c.rogue ? "The guards at the border are looking for you" : null),
      go: (c, L, ch) => { ch.calm = (ch.calm || 0) + 0.5; c.standing = cl(c.standing + 2); moved(c, "kind", 0.5, "You worked in the camps at the border of the " + landOf(ch.data.vid)); P(L, "You worked in the camps for six weeks, and there has been no fight there since then. It is a little more likely now that this ends without violence.", "g"); helped(c, ch, c.name + " works in the camps on the border of the " + landOf(ch.data.vid) + "."); } },
    write: { n: (d) => "Write to " + vName2(d.to), d: (d) => "You ask them to open one crossing. As the leader of a village you can offer something for it.", time: "duty", no: (c, ch) => (c.rank < 6 && !c.founded ? "Only the leader of a village can do that" : ch.data.to === c.village ? "It is your own border. Ask the council" : null), odds: (c, ch) => odds(c, "int", 48, 12 - (ask("tension", c, c.village, ch.data.to) || 0) * 0.5),
      go: (c, L, ch, w) => { const v = vName2(ch.data.to); if (w) { ch.calm = (ch.calm || 0) + 1; ask("press", c, c.village, ch.data.to, -6, "you agreed on a crossing for people who had fled"); P(L, v + " has opened one crossing, because you promised to send doctors for it. It is more likely now that this ends without violence.", "g"); helped(c, ch, v + " opens a crossing at the border after a letter from " + c.name + "."); } else { ask("press", c, c.village, ch.data.to, 5, "you told them what to do at their own border"); P(L, v + " answered that this is its own border, and none of your business. The crossings stay closed, and the two villages get on a little worse.", "b"); } } },
    guide: { n: () => "Bring people across the border", d: () => "At night, one family at a time. It is not allowed.", time: "duty", no: (c, ch) => (!near(c, ch) ? "It is not your border" : null), odds: (c) => odds(c, "spd", 40, 0),
      go: (c, L, ch, w) => { if (w) { ch.calm = (ch.calm || 0) + 1; P(L, "You brought a hundred and twelve people over the pass in nine nights, and nobody saw you. It is more likely now that this ends without violence.", "g"); helped(c, ch, "More than a hundred people cross the pass into the " + landOf(ch.data.to) + " in nine nights. Nobody knows who led them."); } else { c.standing = cl(c.standing - 6); P(L, "A patrol found you on the third night with eleven people. The Kage's office has asked you what you were doing there.", "b"); } } },
    speak: { n: () => "Ask the council to open the border", d: () => "If they agree, one crossing will be open in the summer.", time: "duty", no: (c, ch) => (!near(c, ch) ? "Nobody there has to listen to you" : c.rank < 3 ? "They hear " + rankLabel(c, 3) + " and above" : null), odds: (c) => odds(c, "int", 45, (c.standing - 50) * 0.3),
      go: (c, L, ch, w) => { if (w) { ch.calm = (ch.calm || 0) + 1; c.standing = cl(c.standing + 4); P(L, "You convinced the council. One of the three crossings will be open in the summer, and it is more likely now that this ends without violence.", "g"); helped(c, ch, "One crossing at the border of the " + landOf(ch.data.to) + " opens for the summer, because " + c.name + " had asked for it."); } else P(L, "You did not convince the council. The crossings stay closed.", "b"); } },
  },
  schism: {
    one: { n: (d) => "Support " + d.org, d: (d) => "You work for them this year. They become stronger, and " + d.split + " will not forget it.", time: "duty", no: (c, ch) => (ch.side && ch.side !== ch.data.org ? "You chose the others" : !org(c, ch.data.org) ? "They are gone" : null), go: (c, L, ch) => side(c, L, ch, ch.data.org) },
    two: { n: (d) => "Support " + d.split, d: (d) => "You work for them this year. They become stronger, and " + d.org + " will not forget it.", time: "duty", no: (c, ch) => (ch.side && ch.side !== ch.data.split ? "You chose the others" : !org(c, ch.data.split) ? "They are gone" : null), go: (c, L, ch) => side(c, L, ch, ch.data.split) },
    truce: { n: () => "Invite both sides to a talk", d: () => "It takes two talks to reach an agreement, and you must not have supported either side.", time: "people", no: (c, ch) => (ch.side ? "You have taken a side" : c.rank < 3 ? "They hear " + rankLabel(c, 3) + " and above" : null), odds: (c, ch) => odds(c, "int", 48, (ch.calm || 0) * 10),
      go: (c, L, ch, w) => { const d = ch.data; if (!w) { P(L, "Only one of the two sides came. They waited for an hour and left.", "b"); return; } ch.calm = (ch.calm || 0) + 1; if (ch.calm >= 2) { P(L, d.org + " and " + d.split + " have signed an agreement. " + ch.name + " is over.", "e"); settle(c, L, ch, ch.name + " is over. " + c.name + " has written an agreement, and both " + d.org + " and " + d.split + " go on.", 6); } else P(L, "Both sides sat in one room and shouted at each other, but nobody left. Nothing is agreed yet, and one more talk may be enough.", "g"); } },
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
const id0 = (ch, id) => ch.kind === "hunger" && ["feed", "camp", "write"].includes(id);
export const open = (c, ch) => doable(c, ch).some((x) => !x.no);
export function act(c, L, chId, id, won) {
  const ch = chainOf(c, chId), x = ch && (DO[ch.kind] || {})[id]; if (!x || ch.done || ch.acted === c.year && won === undefined) return false; if (won === undefined && x.no && x.no(c, ch)) return false;
  if (won === undefined) spendTime(c, x.time); ch.acted = c.year; const from = (L || []).length; x.go(c, L, ch, won !== undefined ? won : x.odds ? tryOdds(x.odds(c, ch)) : true); const said = (L || []).slice(from).pop(); ch.said = said ? { y: c.year, t: said.t || said.txt || "", k: said.k } : null; return true;
}
export const fightOf = (c, chId, id) => { const ch = chainOf(c, chId), x = doable(c, ch).find((q) => q.id === id); return x && x.fight && !x.no ? { key: x.fight, name: ch.data.rel, title: cap(ch.data.relWord || "kin") + " of " + ch.data.victim, text: "You found " + ch.data.rel + " before they found you." } : null; };
