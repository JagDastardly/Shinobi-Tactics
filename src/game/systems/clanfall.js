/* The night a clan falls, when it is your clan. History says that it happens (DOOM in data/realm.js); this says what happens
   to the people in your house. You are warned years before, you choose what to do about it, and the report names whoever
   lived and whoever did not. c.clanNight: { plan, y, lived: [], lost: [], n } */
import { sibsOf } from "../core/kin.js";
import { note } from "../core/facts.js";
import { P, cl, loss, power, roll } from "../core/helpers.js";
import { chron } from "../world/chronicle.js";
import { provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n), list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
/* everybody who sleeps in your house and could be found there */
export function household(c) {
  const out = [], add = (p, rel, g) => { if (p && p.name && p.alive !== false && !p.dead && !p.away && !p.hostage && !p.estranged) out.push({ p, rel, g: p.gender || p.g || g }); };
  if (c.parents) { add(c.parents.f, "your father", "m"); add(c.parents.m, "your mother", "f"); } sibsOf(c).forEach((s) => add(s, (s.g || s.gender) === "f" ? "your sister" : "your brother")); add(c.spouse, c.gender === "f" ? "your husband" : "your wife", c.gender === "f" ? "m" : "f"); (c.kids || []).filter((k) => !k.relative && k.age < 26).forEach((k) => add(k, "your " + (k.gender === "f" ? "daughter" : "son"))); return out;
}
/* parents and spouses are not given an age. Everybody else is, and a newborn is 0 */
export const ageOf = (x) => (typeof x.p.age === "number" ? x.p.age : 40);
/* the chance that they are found, in a hundred. The button shows it */
export const found = (c, plan) => Math.round(cl({ out: 10, watch: 42 - power(c) * 0.25, talk: 45, none: 45 }[plan || "none"], 8, 60));
const words = (n) => n + "% that your family is found. If they are, at least one of them dies.";
const settle = (c, plan) => { c.clanNight = { ...(c.clanNight || {}), plan, risk: found(c, plan) }; };
scenes({
  "clan:warned": { who: false, head: "THE CLAN", t: (c, s) => "Something is coming for the " + (s.n || c.clan), d: (c) => { const h = household(c).map((x) => F(x.p.name)); return "The village and the clan have stopped talking to each other. People think that somebody is going to attack the clan. It may happen in a year, or in five. " + (h.length ? list(h) + (h.length > 1 ? " are" : " is") + " asleep in the next room." : "Everybody in your family is out."); },
    a: (c) => [
      { t: "Move your family out of the compound", s: words(found(c, "out")) + " The clan will think less of you.", e: (c2, L) => { settle(c2, "out"); c2.clanStanding = cl((c2.clanStanding || 0) - 8); P(L, "You moved your family into two rooms over a rice shop on the other side of the river. You told the clan that the old house was damp.", "g"); } },
      { t: "Stay, and keep watch at night", s: words(found(c, "watch")) + " The stronger you are, the safer they are.", e: (c2, L) => { settle(c2, "watch"); P(L, "You sleep in front of the door now, so that nobody can come in without waking you.", "n"); } },
      { t: "Stay, and speak for the clan at the Kage's office", s: words(found(c, "talk")) + " It may stop the whole thing.", e: (c2, L, s) => { settle(c2, "talk"); c2.clanNight.n = s.n; const k = ((c2.realm || {}).k || {})[s.n]; if (k) { k.off = (k.off || 0) + 9; k.p = cl(k.p + 5); } c2.standing = cl((c2.standing || 0) + 2); P(L, "You spoke for the clan at the Kage's office for an hour. They wrote down what you said, and promised nothing.", "n"); } },
    ] },
});
/* returns what to print for this person, or null when it is not their clan or their story is already written */
provide("clanWarned", (c, n) => { if (c.canonId || c.age < 14 || !household(c).length) return false; note(c, "warn"); return queueScene(c, "clan:warned", { n }); });
provide("clanNight", (c, L, n, D) => {
  if (c.canonId) return null; const home = household(c), N = c.clanNight || {}, young = c.age < 14, now = found(c, N.plan || (young ? "talk" : "none")), risk = N.risk === undefined ? now : Math.min(now, N.risk) /* what was said on the button, or better if you have grown since */, hit = home.length > 0 && roll(risk); const lost = [];
  /* the button says that somebody dies if they are found. When every roll misses, it is the oldest of them */
  if (hit) { home.forEach((x) => { if (roll(ageOf(x) < 12 ? 25 : 55)) lost.push(x); }); if (!lost.length) lost.push(home.slice().sort((a, b) => ageOf(b) - ageOf(a))[0]); }
  const lived = home.filter((x) => !lost.includes(x)); lost.forEach((x) => { const p = x.p; p.alive = false; p.dead = true; p.diedAt = p.age; p.diedY = c.year; if (p === c.spouse) { c.widowed = { name: p.name, y: c.year }; c.spouse = null; } });
  c.clanNight = { ...N, n, y: c.year, lived: lived.map((x) => x.p.name), lost: lost.map((x) => x.p.name) };
  const house = !home.length ? "" : !lost.length ? " One house was passed over. " + list(lived.map((x) => x.p.name)) + (lived.length > 1 ? " are" : " is") + " alive." : " " + list(lost.map((x) => x.p.name)) + (lost.length > 1 ? " were" : " was") + " among the dead." + (lived.length ? " " + list(lived.map((x) => x.p.name)) + (lived.length > 1 ? " live." : " lives.") : "");
  const news = (D.most || D.t) + house; chron(c, { cat: "villages", big: true, line: c.name, txt: news });
  P(L, (D.intro ? D.intro : N.plan === "watch" ? "You were awake in the hall when the attack began. " : N.plan === "out" ? "You were in the rooms over the rice shop, and heard the attack from across the river. " : "You were on a mission, three days away from home. ") + (D.most || D.t), "b");
  if (home.length && !lost.length) P(L, (D.safe ? D.safe[N.plan === "out" ? "out" : "watch"] : N.plan === "out" ? "Your family was in the two rooms over the rice shop. " : N.plan === "watch" ? "Somebody had been standing in your hall, but had not opened the door. " : "The attackers went into every house in the street except yours. ") + "Your family is alive: " + list(lived.map((x) => x.rel + ", " + F(x.p.name))) + "." + (N.plan === "out" || D.safe ? "" : " You do not know why they were spared."), "e");
  if (lost.length) { P(L, "They came to your house too. You have lost " + list(lost.map((x) => x.rel + ", " + F(x.p.name))) + "." + (lived.length ? " " + list(lived.map((x) => F(x.p.name))) + " hid, and " + (lived.length > 1 ? "were" : "was") + " not found." : ""), "b"); const near = lost[0]; loss(c, L, near.p.name, { g: near.g, how: "killed" }); c.lostSomeone = (c.lostSomeone || 0) + lost.length - 1; }
  if (!home.length) P(L, "Nobody of your own family was in your house.", "b");
  return news;
});
/* how many of the clan there still are, in words, once it has fallen and you have not */
export const leftWord = (c) => { const n = household(c).filter((x) => !x.rel.includes("wife") && !x.rel.includes("husband")).length; return n > 1 ? "only your family left" : n ? "two of you left" : "only you left"; };
provide("clanLeft", leftWord); provide("clanHouse", (c) => household(c).map((x) => x.p).filter((p) => String(p.name).endsWith(" " + c.clan)));
