/* The rival: a second life running next to yours. Three meetings, years apart, and an ending. */
import { P, cl, roll } from "../core/helpers.js";
import { newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { remember } from "../world/memory.js";
import { vName2 } from "../world/incidents.js";
import { F, bond, them } from "./arcs.js";
import { odds, oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";
import { free } from "../core/leads.js";
import { everyPeer } from "./peers.js";
import { onYear } from "./registry.js";

scenes({
  "rival:first": {
    kage: false, head: "YOUR RIVAL", t: (c, s, p) => F(p) + " got the mission you wanted",
    d: (c, s, p) => "You and your rival had both asked for the same mission. " + F(p) + " got it, not you. " + F(p) + " has come to your house to tell you so in person.",
    a: [
      { t: "Wish {him} luck, and mean it", e: (c, L, s, p) => { bond(p, 12); remember(c, p.name, "You wished me luck and meant it", 4); P(L, "Your rival had expected an argument. " + F(p) + " did not know what to say and went home in a good mood.", "g"); } },
      { t: "Bet that you will outrank {him} by thirty", e: (c, L, s, p) => { bond(p, 6); p.bet = c.year; c.stats.tai = cl(c.stats.tai + 2); P(L, "“It's a bet,” " + F(p) + " said at once. Both of you have been training at night since then, to win it.", "e"); } },
      { felt: "me guarded,p sad", t: "Say what other people say behind {his} back", e: (c, L, s, p) => { bond(p, -16); remember(c, p.name, "You told me what people say about me", -7); P(L, F(p) + " had not known that people talk like that, and was badly hurt by it.", "b"); } },
    ],
  },
  "rival:field": {
    kage: false, head: "YOUR RIVAL", t: "Your rival is wounded behind enemy lines",
    d: (c, s, p) => "You and your rival were on two different missions on the same road. Now you are hiding in the same ditch. " + F(p) + " is here too, and nine enemies are searching the road above you. " + F(p) + "'s leg is broken. “Save yourself,” " + F(p) + " says.",
    a: [
      { t: "Carry {him}", s: (c) => oddsWord(odds(c, "str", 38, 14)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "str", 38, 14)); bond(p, w ? 30 : 20); if (!w) c.health = cl(c.health - 16); remember(c, p.name, "You carried me out", 10, 1); chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " carries " + p.name + " back to the village over eighteen kilometers." }); P(L, w ? "You carried your rival home for eighteen kilometers. " + F(p) + " complained the whole way, and thanked you at the gate. " + F(p) + " has not forgotten it." : "The enemies found you at a river crossing. You fought your way through and did not leave " + F(p) + " behind, but you were both wounded.", w ? "e" : "n"); } },
      { felt: { b: "p away" }, t: "Draw {him} off", s: (c) => oddsWord(odds(c, "spd", 42, 10)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "spd", 42, 10)); bond(p, 18); if (!w) c.health = cl(c.health - 20); P(L, w ? "You ran in the other direction and made a lot of noise, and the enemies followed you. " + F(p) + " used the time to crawl to a farm, where they hid " + them(p) + " in the hay, and is angry that you took the risk." : "You ran in the other direction and made a lot of noise, but one of the enemies caught up with you and wounded you. " + F(p) + " got away safely.", w ? "g" : "b"); } },
      { felt: "p away", t: "Leave {him} there and send help", e: (c, L, s, p) => { const l = roll(75); bond(p, -20); remember(c, p.name, "You left me in the ditch", -8); if (!l) { p.alive = false; const nm = p.name; c.rival = null; c.lostSomeone = (c.lostSomeone || 0) + 1; chron(c, { cat: "deaths", line: c.name, txt: nm + " bleeds to death in a ditch at the border before the help that " + c.name + " had sent could get there." }); P(L, "You sent help, but it came too late. Your rival had bled to death. You still think that you could not have done anything else.", "b"); } else P(L, "The help that you had sent came in time. " + F(p) + " is alive, but knows that you left without saying anything.", "b"); } },
    ],
  },
  "rival:late": {
    head: "YOUR RIVAL", t: (c, s, p) => (p.rel >= 45 ? "Your old rival comes to visit" : "The last competition"),
    d: (c, s, p) => (p.rel >= 45 ? F(p) + ((c.age || 0) >= 58 ? " is gray-haired now, and often sits" : " often sits") + " on the step in front of your house these days. Today " + F(p) + " has brought a bottle and a list. " + F(p) + "'s list says who won each time the two of you competed. “Do you want to know who's ahead?” " + F(p) + " asks."
      : F(p) + " has been competing with you for thirty years. Now one important post is free, and your rival wants it. The council will ask you for your opinion."),
    a: (c, s, p) => (p.rel >= 45 ? [
      { t: "“Yes.”", e: (c2, L, s2, q) => { q.over = true; bond(q, 14); c2.health = cl(c2.health + 8); chron(c2, { cat: "people", line: c2.name, big: true, txt: c2.name + " and " + q.name + " compare all of their contests and find that they are even." }); P(L, "You had each won the same number of times. Later you noticed that three of the wins on your side had really been won by " + F(q) + ".", "e"); } },
      { t: "“You won.”", e: (c2, L, s2, q) => { q.over = true; bond(q, 18); remember(c2, q.name, "You said that I had won more of our contests than you", 9); P(L, F(q) + " did not open the list after that, and you had a drink together.", "e"); } },
    ] : [
      { t: "Speak for {him}", e: (c2, L, s2, q) => { q.over = true; bond(q, 40); remember(c2, q.name, "You asked the Kage to give me a post when nobody else wanted me", 10); newsItem(c2, q.name + " has been given a post at the Kage's office, on the word of " + c2.name + ".", "THE VILLAGES"); chron(c2, { cat: "people", line: c2.name, big: true, txt: c2.name + " ends a lifelong rivalry by recommending " + q.name + " for a post." }); P(L, F(q) + " got the post and came to thank you. You have been friends since then, and " + F(q) + " still cannot quite believe it.", "e"); } },
      { t: "Say what you know", s: "Standing +10. It will be over.", e: (c2, L, s2, q) => { q.over = true; q.rel = 0; c2.standing = cl(c2.standing + 10); c2.infamy = cl(c2.infamy + 6); remember(c2, q.name, "You told the council everything bad that you knew about me", -10); P(L, "You told the council everything bad that you knew about your rival, and all of it was true. " + F(q) + " did not get the post, and left " + vName2(c2.village) + " soon afterward.", "b"); } },
      { t: "Stay out of it", e: (c2, L, s2, q) => { q.over = true; const w = roll(50); bond(q, w ? 10 : -5); P(L, w ? F(q) + " got the post without your help, and is civil to you now." : "The post was given to somebody neither of you knew. You looked at " + F(q) + " across the room, and both of you had to laugh.", "n"); } },
    ]),
  },
});

onYear("the rival", (c) => {
  const p = c.rival; if (!p || p.over || c.watching || c.rogue) return;
  if (p.alive === undefined) p.alive = true;
  p.seen = p.seen || []; if (p.last && c.year - p.last < 5) return;
  /* a bet about thirty is for people who are not there yet, and whoever gives out the missions does not ask for one */ const top = free(c);
  const k = c.rank >= 2 && c.age < 27 && !top && !p.seen.includes("rival:first") ? "rival:first" : c.rank >= 3 && c.age >= 17 && !top && !p.seen.includes("rival:field") ? "rival:field" : c.age >= 42 && !p.seen.includes("rival:late") && (!top || p.rel >= 45) ? "rival:late" : null;
  if (k && roll(45) && queueScene(c, k, { name: p.name })) { p.seen.push(k); p.last = c.year; }
});
/* the bet about who has the higher rank at thirty (rival:first). It is settled once */
onYear("a bet with a rival", (c, L) => {
  if (c.watching || c.alive === false || (c.age || 0) < 30) return; [c.rival].concat(everyPeer(c)).filter((p, i, a) => p && p.bet !== undefined && !p.betDone && a.indexOf(p) === i).slice(0, 1).forEach((p) => {
    p.betDone = c.year; const n = F(p), w = (p.g || p.gender) === "f" ? { he: "she", his: "her" } : { he: "he", his: "his" }, mine = c.rogue ? 0 : c.rank || 0, theirs = p.st === "rogue" || p.rogue || p.st === "out" ? 0 : p.rank || 0;
    if (p.alive === false || p.dead) { P(L, "You are " + c.age + " now. When you were young you had bet with " + p.name + " who would have the higher rank at thirty. " + n + " did not live to see it.", "b"); return; }
    if (mine > theirs) { bond(p, 8); c.standing = Math.min(100, (c.standing || 0) + 3); remember(c, p.name, "You won our bet, and did not laugh at me", 4); P(L, "You are " + c.age + " now, and have a higher rank than " + p.name + ". You had bet on it when you were young, so you have won. " + n + " paid for a dinner for your whole squad, and says that it was only luck.", "g"); }
    else if (mine < theirs) { bond(p, 5); remember(c, p.name, "I won our bet", 3); P(L, "You are " + c.age + " now, and " + p.name + " has a higher rank than you. You had bet on it when you were young, so you have lost. You paid for a dinner for " + w.his + " whole squad, and " + w.he + " has told the whole street why.", "n"); }
    else { bond(p, 6); P(L, "You are " + c.age + " now. When you were young you had bet with " + p.name + " who would have the higher rank at thirty, and you have the same one. You paid for one dinner each.", "n"); }
  });
});
