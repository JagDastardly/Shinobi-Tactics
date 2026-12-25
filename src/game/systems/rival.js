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
    head: "YOUR RIVAL", t: (c, s, p) => F(p) + " got the mission you wanted",
    d: (c, s, p) => "You and your rival had both asked for the same mission. " + F(p) + " got it, not you. " + F(p) + " has come to your house to tell you so in person.",
    a: [
      { t: "Wish them luck, and mean it", e: (c, L, s, p) => { bond(p, 12); remember(c, p.name, "You wished me luck and meant it", 4); P(L, "Your rival had expected an argument. " + F(p) + " did not know what to say and went home in a good mood.", "g"); } },
      { t: "Bet that you will outrank them by thirty", e: (c, L, s, p) => { bond(p, 6); p.bet = c.rank; c.stats.tai = cl(c.stats.tai + 2); P(L, "“It is a bet,” " + F(p) + " said at once. Both of you have been training at night since then, to win it.", "e"); } },
      { t: "Say what other people say behind their back", e: (c, L, s, p) => { bond(p, -16); remember(c, p.name, "You told me what people say about me", -7); P(L, F(p) + " had not known that people talk like that, and was badly hurt by it.", "b"); } },
    ],
  },
  "rival:field": {
    head: "YOUR RIVAL", t: "Your rival is wounded behind enemy lines",
    d: (c, s, p) => "You and your rival were on two different missions on the same road. Now you are hiding in the same ditch. " + F(p) + " is here too, and nine enemies are searching the road above you. " + F(p) + "'s leg is broken. “Save yourself,” " + F(p) + " says.",
    a: [
      { t: "Carry them", s: (c) => oddsWord(odds(c, "str", 38, 14)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "str", 38, 14)); bond(p, w ? 30 : 20); if (!w) c.health = cl(c.health - 16); remember(c, p.name, "You carried me out", 10); chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " carries " + p.name + " back to the village over eighteen kilometers." }); P(L, w ? "You carried your rival home for eighteen kilometers. " + F(p) + " complained the whole way, and thanked you at the gate. " + F(p) + " has not forgotten it." : "The enemies found you at a river crossing. You fought your way through and did not leave " + F(p) + " behind, but you were both wounded.", w ? "e" : "n"); } },
      { t: "Draw them off", s: (c) => oddsWord(odds(c, "spd", 42, 10)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "spd", 42, 10)); bond(p, 18); if (!w) c.health = cl(c.health - 20); P(L, w ? "You ran in the other direction and made a lot of noise, and the enemies followed you. " + F(p) + " used the time to get to safety on a crutch and is angry that you took the risk." : "You ran in the other direction and made a lot of noise, but one of the enemies caught up with you and wounded you. " + F(p) + " got away safely.", w ? "g" : "b"); } },
      { t: "Leave them there and send help", e: (c, L, s, p) => { const l = roll(75); bond(p, -20); remember(c, p.name, "You left me in the ditch", -8); if (!l) { p.alive = false; const nm = p.name; c.rival = null; c.lostSomeone = (c.lostSomeone || 0) + 1; chron(c, { cat: "deaths", line: c.name, txt: nm + " bleeds to death in a ditch at the border before the help that " + c.name + " had sent could get there." }); P(L, "You sent help, but it came too late. Your rival had bled to death. You still think that you could not have done anything else.", "b"); } else P(L, "The help that you had sent came in time. " + F(p) + " is alive, but knows that you left without saying anything.", "b"); } },
    ],
  },
  "rival:late": {
    head: "YOUR RIVAL", t: (c, s, p) => (p.rel >= 45 ? "Your old rival comes to visit" : "The last competition"),
    d: (c, s, p) => (p.rel >= 45 ? F(p) + " is grey-haired now and often sits on the step in front of your house. Today " + F(p) + " has brought a bottle and a list. " + F(p) + "'s list says who won each time the two of you competed. “Do you want to know who is ahead?” " + F(p) + " asks."
      : F(p) + " has been competing with you for thirty years. Now one important post is free, and your rival wants it. The council will ask you for your opinion."),
    a: (c, s, p) => (p.rel >= 45 ? [
      { t: "“Yes.”", e: (c2, L, s2, q) => { q.over = true; bond(q, 14); c2.health = cl(c2.health + 8); chron(c2, { cat: "people", line: c2.name, big: true, txt: c2.name + " and " + q.name + " compare all of their contests and find that they are even." }); P(L, "You had each won the same number of times. Later you noticed that three of the wins on your side had really been won by " + F(q) + ".", "e"); } },
      { t: "“You won.”", e: (c2, L, s2, q) => { q.over = true; bond(q, 18); remember(c2, q.name, "You said that I won", 9); P(L, F(q) + " did not open the list after that, and you had a drink together.", "e"); } },
    ] : [
      { t: "Speak for them", e: (c2, L, s2, q) => { q.over = true; bond(q, 40); remember(c2, q.name, "You spoke for me at the end", 10); newsItem(c2, q.name + " has been given a post at the Kage's office, on the word of " + c2.name + ".", "THE VILLAGES"); chron(c2, { cat: "people", line: c2.name, big: true, txt: c2.name + " ends a lifelong rivalry by recommending " + q.name + " for a post." }); P(L, F(q) + " got the post and came to thank you. You have been friends since then, and " + F(q) + " still cannot quite believe it.", "e"); } },
      { t: "Say what you know", s: "Standing +10. It will be over.", e: (c2, L, s2, q) => { q.over = true; q.rel = 0; c2.standing = cl(c2.standing + 10); c2.infamy = cl(c2.infamy + 6); remember(c2, q.name, "You finished me", -10); P(L, "You told the council everything bad that you knew about your rival, and all of it was true. " + F(q) + " did not get the post, and left " + vName2(c2.village) + " soon afterwards.", "b"); } },
      { t: "Stay out of it", e: (c2, L, s2, q) => { q.over = true; const w = roll(50); bond(q, w ? 10 : -5); P(L, w ? F(q) + " got the post without your help, and is civil to you now." : "The post was given to somebody whom neither of you knew. You looked at " + F(q) + " across the room, and both of you had to laugh.", "n"); } },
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
