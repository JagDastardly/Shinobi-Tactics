/* How somebody comes to the Akatsuki, and what follows when they leave (Update 23).
   Before, a missing-nin who was known well enough was a member one day without being asked, in any age, with the ring of somebody who was still wearing it and a partner who had not been born yet.
     callThem(c)         one of them comes to you. Whoever has nobody at their side in this year (partnerFor)
     "aka:ask"           what you say to them
     joinThem, leftThem  the ring, and the partner who is sent after you
   Who belongs to them in a year is akaCrew in world/figures.js, and which ring is free is ringsFree in powers/arts.js. */
import { P, cl, pick, power, roll, rr } from "../core/helpers.js";
import { firstName } from "../core/text.js";
import { isWoman } from "../data/looks.js";
import { NAMED, freshName, newsItem } from "../data/shinobi.js";
import { roadBlocked, roadHome, roadOf, ROAD_FAVORS } from "../life/road.js";
import { AKATSUKI_RINGS, akaIsThere, canJoinAkatsuki, ringsFree } from "../powers/arts.js";
import { akaCrew } from "../world/figures.js";
import { vName2 } from "../world/incidents.js";
import { addTitle } from "../world/kagelines.js";
import { hates } from "./ops.js";
import { ask, onYear, provide } from "./registry.js";
import { oddsWord, scenes, tryOdds } from "./scenes.js";

/* they always work in twos. Whoever has lost the other one, or does not have one yet, is looking for somebody */
const PAIRS = (y) => [["itachi", "kisame"], ["kakuzu", "hidan"], ["sasori", y < 991 ? "orochimaru" : "deidara"]];
/* one thing that is known about each of them, so that you know whom you would have beside you */
const KNOWN = {
  kakuzu: "People say that he has killed every partner he has had so far.", kisame: "He has been in the Bingo Book since he left Kirigakure, and he is in a good mood the whole evening.", itachi: "He hardly says anything, and watches your hands.",
  sasori: "He does not like to wait, and says so twice.", deidara: "He has a small bird of clay in his hand, and asks what you know about art.", hidan: "He talks about his god for longer than about the money.", orochimaru: "He asks more about your techniques than about you.",
};
export function partnerFor(c) {
  const crew = akaCrew(c), alone = PAIRS(c.year).flatMap(([a, b]) => (crew.includes(a) !== crew.includes(b) ? [crew.includes(a) ? a : b] : []));
  if (alone.length) { const id = pick(alone); return { id, n: NAMED[id].name, g: "m" }; }
  const q = ask("outlaw", c, { lvl: 45 }), n = q ? q.name : freshName(c, null); return { id: null, n, g: isWoman(n) ? "f" : "m" };
}
/* now: the window opens at once, before anything else that is waiting */
export function callThem(c) { if (!canJoinAkatsuki(c)) return false; c.scenes = [{ ...partnerFor(c), k: "aka:ask", y: c.year }].concat((c.scenes || []).filter((x) => x.k !== "aka:ask").slice(0, 1)); return true; }

export function joinThem(c, L, s) {
  const free = ringsFree(c), r = pick(free.length ? free : AKATSUKI_RINGS), p = s || partnerFor(c);
  c.akatsuki = { wear: 1, ring: r.ring, ringName: r.n, since: c.year, partner: p.n, partnerId: p.id || null, jobs: 0, sealed: 0, ...(akaCrew(c).length ? {} : { head: freshName(c, null) }) };
  c.infamy = cl((c.infamy || 0) + 15); c.bingo = c.infamy > 80 ? "S" : "A"; addTitle(c, "Wore the ring " + r.ring);
  P(L, "You belong to the Akatsuki now. You wear the ring " + r.ring + ", and " + p.n + " is your partner. What they want you to do is on The Road, in their hideout.", "e");
  newsItem(c, "The Akatsuki have a new member. No village knows yet who it is.", "BINGO BOOK", true);
}
/* whoever takes the ring off is looked for. The partner comes, a year or two later */
export function leftThem(c, how) { const ak = c.akatsuki; if (!ak) return; c.exAkatsuki = { ring: ak.ring, left: c.year, partner: ak.partner, partnerId: ak.partnerId || null, how: how || "left" }; c.akatsuki = null; }
function theyCome(c, L) {
  const X = c.exAkatsuki, id = X.partnerId; X.came = c.year;
  if (id) { if (!akaCrew(c).includes(id)) return; c.pendingAmbush = id; P(L, NAMED[id].name + " has been sent to kill you, because you left the Akatsuki.", "b"); return; }
  if (!X.partner) return; const F = firstName(X.partner); hates(c, L, { n: X.partner, g: isWoman(X.partner) ? "f" : "m", vid: null }, F + " was your partner in the Akatsuki, and you left", "They asked me where you were, and I had no answer"); P(L, X.partner + ", who was your partner in the Akatsuki, is looking for you.", "b");
}
onYear("akatsuki", (c, L) => {
  if (c.alive === false || c.jail) return;
  if (canJoinAkatsuki(c) && (c.akaAsk || 0) <= c.year && !(c.scenes || []).length && roll(30)) callThem(c);
  if (c.exAkatsuki && !c.exAkatsuki.came && c.exAkatsuki.partner && c.rogue && akaIsThere(c) && c.year > c.exAkatsuki.left && roll(45)) theyCome(c, L);
});
provide("akaCall", callThem); provide("akaJoin", joinThem); provide("akaLeft", leftThem);

const w = (s) => (s.g === "f" ? ["She", "she", "her", "her"] : ["He", "he", "him", "his"]);
scenes({
  "aka:ask": {
    who: false, head: "THE AKATSUKI", faces: (c, s) => [{ n: s.n, id: s.id, g: s.g, rogue: 1 }], ok: (c, s) => canJoinAkatsuki(c) && (!s.id || akaCrew(c).includes(s.id)),
    t: "Somebody is sitting at your fire",
    d: (c, s) => { const [He, he, him] = w(s); return "When you come back to your camp, " + s.n + " is sitting at the fire, with a black cloak beside " + him + ". " + He + " says that the Akatsuki have read about you in the Bingo Book. They have ten rings, and nobody wears one of them at the moment. If you take it, you work for them, and " + he + " is your partner." + (KNOWN[s.id] ? " " + KNOWN[s.id] : ""); },
    a: (c, s) => {
      const [He, he] = w(s), go = Math.round(cl(34 + (power(c) - 50) * 1.1, 12, 90)), spy = Math.round(cl(42 + ((c.stats.int || 0) + (c.stats.gen || 0) - 90) * 0.5, 10, 88)), later = (c2, n) => { c2.akaAsk = c2.year + n; }, home = !c.founded && !roadBlocked(c);
      return [
        { t: "Put on the ring", s: "You get work, money and a partner. You cannot go home as long as you belong to them.", lean: { bold: 0.6, kind: -0.6 }, e: (c2, L) => joinThem(c2, L, s) },
        { t: "Ask for a year", s: He + " would come back once.", lean: { wait: 0.8 }, e: (c2, L) => { later(c2, 1); P(L, "You asked for a year to think about it. " + s.n + " said that the ring will still be there, and left before sunrise.", "n"); } },
        { t: "Say no", s: oddsWord(go) + " that " + he + " lets you go", lean: { trust: -0.4 }, e: (c2, L) => { later(c2, 5); if (tryOdds(go)) P(L, "You said no. " + s.n + " looked at you for a while, and then left. The Akatsuki will not ask you again for some years.", "n"); else { const d = rr(16, 30); c2.health = cl(c2.health - d, 4); P(L, "You said no, and " + s.n + " attacked you. You got away with a deep wound. −" + d + " health.", "b"); } } },
        home && { t: "Listen, and tell " + vName2(roadHome(c)), s: "Every village pays for news about them. It would count as two favors on your way home. " + oddsWord(spy), lean: { trust: 0.4, wait: 0.4 }, e: (c2, L) => { later(c2, 5); if (tryOdds(spy)) { const R = roadOf(c2); R.favors = Math.min(ROAD_FAVORS, (R.favors || 0) + 2); P(L, "You asked " + s.n + " questions for a whole evening, and said that you would think about it. The next day you sent " + vName2(roadHome(c2)) + " everything you had heard. It counts as two favors: " + R.favors + " of " + ROAD_FAVORS + ".", "g"); } else { const d = rr(16, 30); c2.health = cl(c2.health - d, 4); P(L, s.n + " noticed that you asked too many questions, and attacked you. You got away with a deep wound. −" + d + " health.", "b"); } } },
      ].filter(Boolean);
    },
  },
});
