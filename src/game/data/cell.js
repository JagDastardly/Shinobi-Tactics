/* The words and weights of a squad. The rules are systems/cell.js and the moments are systems/cellScenes.js.
   A feeling makes things possible. It never causes anything by itself. */

/* why somebody might hold something against you: [what it was, said to you, how much it weighs] */
export const CAUSES = {
  left: ["You left them behind", 43], passed: ["You were promoted, and they were not", 16], pushed: ["You pushed them when they did not want it", 18], word: ["You broke your word to them", 34],
  alone: ["You have had no time for them", 12], made: ["You made them come when they had said no", 22], lead: ["Somebody died, and you were in charge", 24], clan: ["What happened to somebody in their clan", 34],
  credit: ["You took credit for what they did", 29], side: ["You took somebody else's side", 22], told: ["You reported them", 36], lied: ["You lied to them", 26], beat: ["You led them into a fight you lost", 11], mission: ["You chose the mission over them", 43],
};
/* how each temperament takes things. sore: how much it hurts. fade: how fast it goes. gain: how quickly they warm to you.
   warn: how likely they are to tell you */
/* most people have two sides: m.temper is what others notice first, m.also is the second one, or null. like(m, [...]) asks for either */
export const like = (m, l) => l.includes(m.temper) || (!!m.also && l.includes(m.also));
/* how quickly somebody feels hurt, forgives, comes round to you and warns you. The first temperament counts twice */
export const natureOf = (m) => { const a = NATURE[m.temper], b = m.also && NATURE[m.also]; return b ? Object.fromEntries(Object.keys(a).map((k) => [k, (a[k] * 2 + b[k]) / 3])) : a; };
export const NATURE = {
  loyal: { sore: 0.65, fade: 1.3, gain: 1.15, warn: 0.6 }, stubborn: { sore: 1.05, fade: 0.6, gain: 0.95, warn: 0.6 }, curious: { sore: 0.9, fade: 1.3, gain: 1, warn: 0.7 }, merciful: { sore: 0.7, fade: 1.5, gain: 1.05, warn: 0.6 },
  jealous: { sore: 1.4, fade: 0.8, gain: 0.95, warn: 0.3 }, reckless: { sore: 1, fade: 1.3, gain: 1.05, warn: 0.8 }, patient: { sore: 0.8, fade: 0.9, gain: 0.95, warn: 0.3 }, charming: { sore: 0.9, fade: 1.2, gain: 1.15, warn: 0.4 },
  blunt: { sore: 0.9, fade: 1.4, gain: 0.95, warn: 1 }, greedy: { sore: 1.15, fade: 1, gain: 0.95, warn: 0.5 }, gentle: { sore: 0.8, fade: 1.2, gain: 1.1, warn: 0.5 }, suspicious: { sore: 1.3, fade: 0.8, gain: 0.8, warn: 0.3 },
};
/* the older one-word descriptions, and the temperaments they turned out to mean */
export const PER_IS = { "hot-headed": "reckless", quiet: "patient", arrogant: "jealous", loyal: "loyal", "lazy but brilliant": "blunt", obsessive: "stubborn", cheerful: "charming", cold: "suspicious", reckless: "reckless", calculating: "greedy" };
export const IS_PER = { loyal: "loyal", stubborn: "stubborn", curious: "curious", merciful: "soft-hearted", jealous: "competitive", reckless: "hot-headed", patient: "quiet", charming: "cheerful", blunt: "blunt", greedy: "calculating", gentle: "gentle", suspicious: "wary" };
export const ROLES = { blade: ["Close fighter", "Hits hard up close, and can stand in the way for you."], medic: ["Medic", "Heals in a fight, and gets people home."], caster: ["Ninjutsu", "Strikes from a distance with their own nature."], scout: ["Scout", "Fast. Breaks up what the other side is preparing."] };

/* what a squad may have to live with. w: how often. Nothing at all is the likeliest thing, on purpose.
   need(c, a, b): whether this squad could have it. a is who it is about, b the other one */
export const TENSIONS = {
  none: { w: 46 },
  feud: { w: 9, two: true, n: "Two people who do not get on" },
  passed: { w: 8, n: "Somebody left at the bottom of a list", need: (c, a) => (a.rank || 2) < 4 },
  credit: { w: 8, n: "Whose work it was" },
  hurt: { w: 8, n: "An injury nobody mentioned" },
  letter: { w: 7, n: "Reports to the Kage's office" },
  money: { w: 7, n: "Money out of the squad's box" },
  sweet: { w: 7, two: true, n: "Two people who get on very well" },
  froze: { w: 8, n: "A bad moment on a bridge" },
  house: { w: 9, n: "A clan that wants somebody home", need: (c, a) => a.mind.clan !== "Civilian-born" },
  belief: { w: 8, two: true, n: "What each of them swore", need: (c, a, b) => !!b && a.mind.way !== b.mind.way },
};

/* where people go when the squad is over: [id, what it is, what they are, needs(p, m)] */
export const POSTS = [
  ["border", "the border garrison", () => true], ["hospital", "the hospital", (p, m) => m.role === "medic"], ["school", "the Academy", (p, m) => like(m, ["gentle", "patient", "charming", "loyal"])], ["anbu", "a unit nobody will name", (p, m) => like(m, ["suspicious", "patient", "stubborn"]) && (p.rank || 2) >= 3],
  ["messages", "the messenger corps", (p, m) => m.role === "scout"], ["clan", "their clan's guard", (p, m) => m.clan !== "Civilian-born"], ["tower", "the Kage's office, as one of the staff", (p, m) => like(m, ["blunt", "greedy", "charming", "curious"]) && (p.rank || 2) >= 3], ["squad", "another squad", () => true],
];
/* why it ends */
export const ENDINGS = {
  kage: "You lead the village now, and whoever does that cannot lead a squad as well.",
  promo: "Too many of you have been promoted, and nobody is left to do the D-ranks.", sensei: "Your sensei has asked to be relieved. Four years is a long time to stand at the back and count heads.",
  posts: "The Kage's office has work for each of you, and none of it is in the same place.", war: "There is a war. The Kage's office is breaking up squads to fill gaps in the line.", loss: "There is an empty place in it, and none of you wants it filled.", years: "It has been years, and the four of you have stopped needing each other to tell you what to do.",
};
