/* What whoever leads the village has to decide. Everything here has already happened before somebody asks: the topic that the five Kage really have, two clans that really do not get on, a border that is really dangerous, and somebody you know who is on the list for it.
     kage:summit   the five Kage have met           ask("kageSummit", c, { at, about }), from law/summit.js
     kage:clans    two clans want you to decide     ask("kageClans", c, r), from world/village.js
     kage:list     somebody you know asks for something that only you can give. Comes by itself, every seven years at most
   Scenes that do not fit a Kage are marked with kage: false (core/leads.js), so whoever takes the office does not only lose a part of life but gets another one for it */
import { P, cl, money, pick, roll } from "../core/helpers.js";
import { leads } from "../core/leads.js";
import { firstName } from "../core/text.js";
import { GREAT_VILLAGES } from "../data/villages.js";
import { eraOf } from "../data/shinobi.js";
import { like } from "../clans/realm.js";
import { setClanRel } from "../world/chronicle.js";
import { leaderOf, pairsOf, press } from "../world/friction.js";
import { there, vName2 } from "../world/incidents.js";
import { landOf } from "../world/lands.js";
import { remember } from "../world/memory.js";
import { bond, them, they } from "./arcs.js";
import { everyPeer, living } from "./peers.js";
import { onYear, provide } from "./registry.js";
import { odds, oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";

const F = (n) => firstName(n || ""), hold = (c) => leads(c) && !!c.vil && !eraOf(c).hideVillages;
const others = (c) => GREAT_VILLAGES.filter((v) => v !== c.village && there(c, v)), worst = (c) => pairsOf(c, c.village).filter((q) => others(c).includes(q.v.id))[0] || null;
const stand = (c, n) => { c.standing = cl((c.standing || 0) + n); }, spend = (c, n) => { c.vil.treasury = Math.max(0, (c.vil.treasury || 0) - n); };
const PRICE = 150000;
/* the border that somebody would be sent to, and somebody else who would have to go */
const edge = (c) => pairsOf(c, c.village).find((q) => q.F.n >= 40) || null;
const able = (c, p) => living(p) && !p.id && !p.st && !p.rogue && !p.pupil && (p.rank || 0) >= 2 && (p.rank || 0) <= 4 && (p.age || 0) < 58;

provide("kageSummit", (c, x) => hold(c) && queueScene(c, "kage:summit", x));
/* true means that the year needs no line of its own about it. The same two do not come every spring */
provide("kageClans", (c, r) => { if (!hold(c)) return false; if (c.year - (c.clansAsk || -9) < 6) return true; if (!queueScene(c, "kage:clans", { a: r.a, b: r.b, why: r.why })) return false; c.clansAsk = c.year; return true; });

scenes({
  "kage:summit": {
    who: false, ok: hold, head: "THE FIVE KAGE", t: "Everybody at the table is looking at you",
    d: (c, s) => "You are " + s.at + " with the Kage of the other great villages. It is about " + s.about + ". Everybody has said what they came to say, and nobody has offered anything yet.",
    a: (c) => {
      const w = worst(c), o = odds(c, "int", 46, 6), o2 = odds(c, "int", 44, w ? Math.round((50 - w.F.n) / 3) : 0); return [
        { t: "Offer that your village pays for it", s: money(PRICE) + " from the treasury. The other villages will like yours more.", lean: { kind: 0.5, trust: 0.5 }, can: (c.vil.treasury || 0) >= PRICE, e: (c2, L) => { spend(c2, PRICE); others(c2).forEach((v) => press(c2, c2.village, v, -7, vName2(c2.village) + " paid for what the five Kage had agreed on", { keep: 1 })); P(L, "Your village has paid for it, and the other four agreed within an hour. All of them get on a little better with your village now.", "g"); } },
        { t: "Let the others talk, and speak last", s: oddsWord(o), lean: { wait: 1 }, e: (c2, L) => { if (tryOdds(o)) { stand(c2, 6); P(L, "You waited until everybody had said no to everybody else, and then suggested something that all of them could accept. The five have agreed, and your standing has improved.", "e"); } else { c2.vil.shinobi = Math.max(40, (c2.vil.shinobi || 0) - 30); P(L, "You waited too long, and the others decided without you. Thirty shinobi from your village have to help with it for a year.", "b"); } } },
        ...(w ? [{ t: "Talk to " + (leaderOf(c, w.v.id) || { n: "the Kage of " + w.v.name }).n + " alone", s: oddsWord(o2) + ". " + w.v.name + " is the village that yours gets on with worst.", lean: { trust: 1 }, e: (c2, L) => { const n = (leaderOf(c2, w.v.id) || { n: "The Kage of " + w.v.name }).n; if (tryOdds(o2)) { press(c2, c2.village, w.v.id, -18, "the two Kage sat in a kitchen until two in the morning and talked", { grave: 1, keep: 1 }); P(L, n + " and you sat in the kitchen until two in the morning and talked. " + w.v.name + " is much less angry with your village now.", "e"); } else { press(c2, c2.village, w.v.id, 4, "the two Kage could not agree on anything at the summit"); P(L, n + " and you talked for an hour, and could not agree on anything. " + w.v.name + " is a little angrier with your village than before.", "b"); } } }] : []),
        { t: "Say that your village has problems of its own", s: "It costs nothing. The others will remember it.", lean: { kind: -1 }, e: (c2, L) => { others(c2).forEach((v) => press(c2, c2.village, v, 3, vName2(c2.village) + " did not want to help at the summit")); P(L, "You went home a day early. It has cost your village nothing, and the other four like it a little less now.", "n"); } },
      ]; },
  },
  "kage:clans": {
    who: false, ok: hold, head: "IN YOUR OFFICE", t: (c, s) => "The " + s.a + " and the " + s.b + " want you to decide",
    d: (c, s) => "The heads of both clans are sitting in front of your desk, and do not look at each other. It is about " + String(s.why || "something that nobody remembers").replace(/[.]$/, "") + ". Whatever you say, one of them will tell it differently at home.",
    a: (c, s) => {
      const o = odds(c, "int", 48, 4), side = (x, y) => ({ t: "Decide for the " + x, s: "They will like you more, and the " + y + " less.", e: (c2, L) => { like(c2, x, 14); like(c2, y, -14); P(L, "You decided for the " + x + ", and they thanked you. The " + y + " have not greeted you since.", "n"); } }); return [
        side(s.a, s.b), side(s.b, s.a),
        { t: "Let both of them pay for a new bathhouse", s: "Both will be angry with you. Everybody else will like it.", lean: { bold: 0.6 }, e: (c2, L) => { like(c2, s.a, -6); like(c2, s.b, -6); c2.vil.morale = cl((c2.vil.morale || 50) + 8); P(L, "Both clans had to pay for a new bathhouse. They are angry with you, and the rest of the village is happier than before.", "g"); } },
        { t: "Talk to them, one after the other", s: oddsWord(o), lean: { wait: 1, kind: 0.5 }, e: (c2, L) => { if (tryOdds(o)) { setClanRel(c2, s.a, s.b, "friendship", "eleven evenings in the office of " + c2.name); like(c2, s.a, 6); like(c2, s.b, 6); stand(c2, 4); P(L, "It took you eleven evenings. The " + s.a + " and the " + s.b + " have made peace, and your standing has improved.", "e"); } else P(L, "You talked to both of them for weeks, and neither of them gave in. The quarrel goes on.", "b"); } },
      ]; },
  },
  "kage:list": {
    who: true, ok: hold, head: "IN YOUR OFFICE", t: (c, s, p) => F(p.name) + " asks you to cross out a name",
    d: (c, s, p) => "It is the list for the border with the " + landOf(s.vid) + ", and the name is " + (p.gender === "f" || p.g === "f" ? "hers" : p.gender === "m" || p.g === "m" ? "his" : "theirs") + ". " + (p.wed ? F(p.wed) + " wanted " + them(p) + " to talk to you. " : "") + "“You only have to pick up the pen,” " + they(p) + " says. If you do, " + s.o + " has to go instead.",
    a: (c, s) => [
      { t: "Cross it out", s: F(s.o) + " will hear why. Standing −5.", lean: { kind: 0.5, trust: -0.5 }, e: (c2, L, q, p) => { const o = everyPeer(c2).find((x) => x.name === s.o); bond(p, 14); remember(c2, p.name, "You took my name off the list for the border", 7); if (o) { bond(o, -14); remember(c2, o.name, "You sent me to the border so that somebody else could stay at home", -7); } stand(c2, -5); P(L, F(p.name) + " stays at home this year. " + s.o + " went to the border instead, and knows why. Your standing has suffered.", "n"); } },
      { t: "“You're going, like everybody else.”", s: "{He} may be angry with you. Standing +4.", lean: { bold: 0.5 }, e: (c2, L, q, p) => { bond(p, -10); stand(c2, 4); P(L, F(p.name) + " went to the border, and is angry with you. The others on the list have heard about it, and your standing has improved.", "n"); } },
      { t: "Go to the border with {him} for a week", s: "−6 health. Standing +4.", lean: { trust: 0.6, bold: 0.4 }, e: (c2, L, q, p) => { c2.health = cl(c2.health - 6, 5); bond(p, 9); stand(c2, 4); remember(c2, p.name, "You stood on the wall at the border with me, although you did not have to", 8); P(L, "You stood on the wall with " + F(p.name) + " for a week, and it rained the whole time. Nobody on the list has complained since then, and your standing has improved.", "g"); } },
    ],
  },
});

onYear("what a Kage is asked for", (c) => {
  if (c.watching || c.alive === false || !hold(c) || (c.scenes || []).length || c.year - (c.listAsk || -9) < 7 || !roll(24)) return; const e = edge(c); if (!e) return;
  const l = everyPeer(c).filter((p) => able(c, p)), a = pick(l.filter((p) => (p.rel || 0) >= 45)), b = pick(l.filter((p) => p !== a)); if (!a || !b || !a.name || !b.name) return;
  if (queueScene(c, "kage:list", { name: a.name, vid: e.v.id, o: b.name })) c.listAsk = c.year;
});
