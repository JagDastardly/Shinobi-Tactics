/* The rival: a second life running next to yours. Three meetings, years apart, and an ending. */
import { P, cl, roll } from "../core/helpers.js";
import { newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { remember } from "../world/memory.js";
import { vName2 } from "../world/incidents.js";
import { F, bond } from "./arcs.js";
import { odds, oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";
import { onYear } from "./registry.js";

scenes({
  "rival:first": {
    head: "YOUR RIVAL", t: (c, s, p) => F(p) + " got there first",
    d: (c, s, p) => "You had both asked for the same mission. " + F(p) + " has it. " + F(p) + " has also found a reason to come and tell you so in person, and is standing in your doorway trying to look as if it were a coincidence.",
    a: [
      { t: "Wish them luck, and mean it", e: (c, L, s, p) => { bond(p, 12); remember(c, p.name, "You wished me luck and meant it", 4); P(L, "It threw " + F(p) + " completely. You could see it all the way down the street.", "g"); } },
      { t: "Bet that you will outrank them by thirty", e: (c, L, s, p) => { bond(p, 6); p.bet = c.rank; c.stats.tai = cl(c.stats.tai + 2); P(L, "“Done,” " + F(p) + " said, much too quickly. You shook on it. You have both been training at night since.", "e"); } },
      { t: "Say what everybody says about them", e: (c, L, s, p) => { bond(p, -16); remember(c, p.name, "You told me what people say about me", -7); P(L, F(p) + " had not known. It showed for about a second.", "b"); } },
    ],
  },
  "rival:field": {
    head: "YOUR RIVAL", t: "The same ditch",
    d: (c, s, p) => "Two missions, one road, bad maps. You are lying in the same ditch as " + F(p) + " with nine people walking about above you who would like to find either of you. " + F(p) + "'s leg is not pointing the right way. “Do not,” " + F(p) + " says, “be noble about this.”",
    a: [
      { t: "Carry them", s: (c) => oddsWord(odds(c, "str", 38, 14)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "str", 38, 14)); bond(p, w ? 30 : 20); if (!w) c.health = cl(c.health - 16); remember(c, p.name, "You carried me out", 10); chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " carries " + p.name + " eleven miles." }); P(L, w ? "Eleven miles. " + F(p) + " complained about your technique for all of them. At the gate " + F(p) + " would not let go of your collar." : "They saw you at the ford. You did not put " + F(p) + " down. You both have the scars to show for it.", w ? "e" : "n"); } },
      { t: "Draw them off", s: (c) => oddsWord(odds(c, "spd", 42, 10)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "spd", 42, 10)); bond(p, 18); if (!w) c.health = cl(c.health - 20); P(L, w ? "You ran the wrong way, loudly. When you got back there was a crutch cut from a branch, and " + F(p) + " halfway home on it, furious." : "You ran the wrong way, loudly, and one of them was faster than you. " + F(p) + " heard it, from the ditch.", w ? "g" : "b"); } },
      { t: "Leave them, and send somebody", e: (c, L, s, p) => { const l = roll(75); bond(p, -20); remember(c, p.name, "You left me in the ditch", -8); if (!l) { p.alive = false; const nm = p.name; c.rival = null; c.lostSomeone = (c.lostSomeone || 0) + 1; chron(c, { cat: "deaths", line: c.name, txt: nm + " dies in a ditch on a border road, waiting for the people " + c.name + " sent." }); P(L, "They got there in the morning. It was the sensible thing to do. You have gone through it many times and it was the sensible thing to do.", "b"); } else P(L, "They got there in time. " + F(p) + " sent you a note of thanks, on tower paper, with nothing in it that you could point to.", "b"); } },
    ],
  },
  "rival:late": {
    head: "YOUR RIVAL", t: (c, s, p) => (p.rel >= 45 ? "An old enemy, with a bottle" : "The last word"),
    d: (c, s, p) => (p.rel >= 45 ? F(p) + " has gone grey first, and is annoyed about it. There is a step outside your house that " + F(p) + " now regards as " + F(p) + "'s. “I kept a list,” " + F(p) + " says. “Of who won. Do you want to know?”"
      : F(p) + " has spent thirty years being the other name in the sentence. Now there is one post left that is worth having, and you both know who the council will ask about whom."),
    a: (c, s, p) => (p.rel >= 45 ? [
      { t: "“Go on, then.”", e: (c2, L, s2, q) => { q.over = true; bond(q, 14); c2.health = cl(c2.health + 8); chron(c2, { cat: "people", line: c2.name, big: true, txt: c2.name + " and " + q.name + " count it up, on a step, after a lifetime of it. It comes out even." }); P(L, "It was even. It was suspiciously even. You looked at the list later, and there were three of yours on it that you knew " + F(q) + " had won.", "e"); } },
      { t: "“You did.”", e: (c2, L, s2, q) => { q.over = true; bond(q, 18); remember(c2, q.name, "You said that I won", 9); P(L, F(q) + " put the list away without opening it, and filled your cup.", "e"); } },
    ] : [
      { t: "Speak for them", e: (c2, L, s2, q) => { q.over = true; bond(q, 40); remember(c2, q.name, "You spoke for me at the end", 10); newsItem(c2, q.name + " has been given a post at the tower, on the word of " + c2.name + ".", "THE VILLAGES"); chron(c2, { cat: "people", line: c2.name, big: true, txt: c2.name + " ends a lifelong rivalry with one sentence, in " + q.name + "'s favour." }); P(L, F(q) + " came to ask you why. You said that it was true. It is possible that nobody had ever done anything worse to " + F(q) + ", or better.", "e"); } },
      { t: "Say what you know", s: "Standing +10. It will be over.", e: (c2, L, s2, q) => { q.over = true; q.rel = 0; c2.standing = cl(c2.standing + 10); c2.infamy = cl(c2.infamy + 6); remember(c2, q.name, "You finished me", -10); P(L, "It was quick, and none of it was a lie. " + F(q) + " left " + vName2(c2.village) + " before the thaw. It is surprising how quiet it is.", "b"); } },
      { t: "Stay out of it", e: (c2, L, s2, q) => { q.over = true; const w = roll(50); bond(q, w ? 10 : -5); P(L, w ? F(q) + " got it without you, and nodded to you in the corridor, as one might to a wall that has held." : "They gave it to somebody neither of you had heard of. You caught " + F(q) + "'s eye across the room, and both of you, against your will, started to laugh.", "n"); } },
    ]),
  },
});

onYear("the rival", (c) => {
  const p = c.rival; if (!p || p.over || c.watching || c.rogue) return;
  if (p.alive === undefined) p.alive = true;
  p.seen = p.seen || []; if (p.last && c.year - p.last < 5) return;
  const k = c.rank >= 2 && !p.seen.includes("rival:first") ? "rival:first" : c.rank >= 3 && c.age >= 17 && !p.seen.includes("rival:field") ? "rival:field" : c.age >= 42 && !p.seen.includes("rival:late") ? "rival:late" : null;
  if (k && roll(45) && queueScene(c, k, { name: p.name })) { p.seen.push(k); p.last = c.year; }
});
