/* A change of heart: somebody becomes another kind of person. It is large, and it hardly ever happens. Only two things can do it, and both are written down somewhere:
     mercy    somebody had them in their hands and let them live, or forgave them
     trauma   they have lost somebody, or were betrayed
   Good people can turn evil that way, and evil people good. Everybody else changes slowly, if at all: by one step, to a temperament that is not far away (changeHeart in systems/peers.js), and after that they stay as they are.
     turnHeart(c, L, p, way, cause, t)   way: "good" or "evil". t: what did it, as in "It began when ..."
     afterMercy(c, L, p, t)              somebody has been spared. Now and then it turns them
     p.side = "good" | "evil", p.heart = { y, from, to, way, cause, t }
   For you it is a scene of its own (heart:you), in which you decide what the loss makes of you.
   What they do afterward follows from p.side: an evil one hurts people who are in the way, leaves the village, and may come for you. A good one stops, comes home, and repairs what can be repaired.
   People from the story are left alone: their story is told already. */
import { P, cl, pick, roll } from "../core/helpers.js";
import { chimes, moved, shift } from "../core/mind.js";
import { newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { vName2 } from "../world/incidents.js";
import { remember } from "../world/memory.js";
import { F, M, bond, them, their, they } from "./arcs.js";
import { startNemesis } from "./bitter.js";
import { ADJ, LIFE, everyPeer, jot, leanP, living, matesOf, shake } from "./peers.js";
import { oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";
import { onYear, provide } from "./registry.js";
import { leftIn } from "../core/text.js";

const up = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1), self = (p) => (M(p) ? "herself" : "himself");
/* the other kind of person: who has lost what held them, and who has found it */
const EVIL = { loyal: "suspicious", merciful: "blunt", gentle: "jealous", patient: "reckless", curious: "greedy", charming: "greedy", stubborn: "jealous", blunt: "reckless", suspicious: "jealous", greedy: "jealous", reckless: "blunt", jealous: "suspicious" };
const GOOD = { reckless: "patient", blunt: "gentle", jealous: "merciful", greedy: "merciful", suspicious: "loyal", stubborn: "curious", loyal: "merciful", merciful: "gentle", gentle: "merciful", patient: "gentle", curious: "loyal", charming: "loyal" };
export const HARD = ["reckless", "blunt", "jealous", "greedy", "suspicious", "stubborn"];
const close = (c, p) => (p.rel || p.bond || 0) >= 45 || !!p.rv || (c.team || []).includes(p) || (c.kids || []).includes(p);
const temperIn = (p) => (p.mind && p.mind.temper) || p.adult || p.temper;

export function turnHeart(c, L, p, way, cause, t, quiet) {
  if (!living(p) || p.id || p.canon || (p.age || 20) < 14 || (p.heart && c.year - p.heart.y < 20) || p.side === way) return false;
  const from = temperIn(p), to = (way === "good" ? GOOD : EVIL)[from] || (way === "good" ? "merciful" : "suspicious"); p.temper = p.adult ? p.temper : to; if (p.adult) p.adult = to; if (p.mind && p.mind.temper) p.mind.temper = to; p.was = from; p.heartY = c.year; p.side = way; p.heart = { y: c.year, from, to, way, cause, t };
  p.turn = way === "good" ? "gentle" : "bitter"; p.turnY = c.year; if (p.aim !== undefined) p.aim = way === "good" ? "care" : pick(["best", "money"]); if (!p.g && p.gender) p.g = p.gender;
  jot(c, p, (way === "good" ? "is another person now. " + up(they(p)) + " used to be " + ADJ[from] + ", and now " + they(p) + " is " + ADJ[to] : "is not the same person anymore. " + up(they(p)) + " used to be " + ADJ[from] + ", and now " + they(p) + " is " + ADJ[to] + " and does not care who " + they(p) + " hurts") + ". It began when " + t, "heart");
  if (!quiet && close(c, p)) { chron(c, { cat: "people", line: c.name, txt: p.name + ", who used to be " + ADJ[from] + ", has changed completely. It began when " + t + "." }); if (!queueScene(c, "heart:" + way, { name: p.name })) P(L, p.name + " has changed completely. " + up(they(p)) + " used to be " + ADJ[from] + " and is " + ADJ[to] + " now. It began when " + t + ".", way === "good" ? "g" : "b"); }
  if (way === "good" && p.rv && p.rv.k === "nemesis") p.rv.over = c.year; return true;
}
/* mercy: about one in twelve of those who were spared. It weighs more with somebody who has never known it */
export const afterMercy = (c, L, p, t, more) => HARD.concat("patient", "curious").includes(temperIn(p)) && roll((HARD.includes(temperIn(p)) ? 9 : 5) + (more || 0)) && turnHeart(c, L, p, "good", "mercy", t);
provide("afterMercy", afterMercy);
/* something terrible: about one time in twenty, and one in five of those who were hard already see what they have become */
const WEIGHT = { loss: 5, betrayed: 7, sensei: 2.5 };
provide("trauma", (c, p, k, t, quiet) => { const n = WEIGHT[k]; if (!n || !roll(n)) return false; const hard = HARD.includes(temperIn(p)); if (hard && !roll(45)) return false; return turnHeart(c, (c.logNow = c.logNow || []), p, hard ? "good" : "evil", "trauma", they(p) + " " + t, quiet); });

/* what they do in the years after. These stand beside everything else that can happen to somebody (LIFE in systems/peers.js) */
LIFE.push(
  { k: "harm", w: (c, p) => (p.side === "evil" && p.st !== "out" && p.age >= 14 ? 9 : 0), do: (c, p, S) => { const q = pick(matesOf(c, p).concat(everyPeer(c)).filter((x) => x !== p && living(x) && !x.id && x.st !== "rogue")); if (!q) return null; const what = pick(["broke the hand of " + q.name + " in a training fight, on purpose", "told a lie about " + q.name + " that cost " + them(q) + " a mission and a good name", "took money from " + q.name + " and laughed when " + they(q) + " asked for it"]); q.not = p.name; shake(c, q, "betrayed", "found out what kind of person " + p.name + " is", S.quiet); return what; } },
  { k: "repair", w: (c, p) => (p.side === "good" && p.st !== "rogue" && p.age >= 14 ? 8 : 0), do: (c, p) => { const l = everyPeer(c).filter((x) => x !== p && living(x) && x.not === p.name), q = pick(l); if (q) { q.not = null; return "went to " + q.name + " and apologized for everything"; } return pick(["worked for a whole winter for a family that " + they(p) + " had wronged", "gave half of " + their(p) + " pay to the hospital, and did not tell anybody", "teaches three children nobody else wanted to teach"]); } },
  /* mercy is not only yours: somebody of a kinder sort has them in their hands and lets them go. Now and then that turns them */
  { k: "spared", w: (c, p) => (p.side === "good" || p.age < 15 || p.spared ? 0 : p.st === "rogue" || p.side === "evil" ? 9 : HARD.includes(temperIn(p)) ? 2 : 0), do: (c, p) => {
    const q = pick(everyPeer(c).filter((x) => x !== p && living(x) && !x.id && !x.st && x.age >= 15 && !HARD.includes(temperIn(x)) && x.side !== "evil")); if (!q) return null; p.spared = c.year; const out = p.st === "rogue";
    const t = out ? "was caught by " + q.name + " on the road at night, who let " + them(p) + " go" : "attacked " + q.name + " after a quarrel and lost, and " + q.name + " did not report it to anybody"; if (q.not === p.name) q.not = null;
    jot(c, q, out ? "caught " + p.name + ", and let " + them(p) + " go" : "was attacked by " + p.name + " after a quarrel, won, and did not report it", "mercy"); if (!roll(out || p.side === "evil" ? 20 : 10)) return t; jot(c, p, t, "spared"); turnHeart(c, (c.logNow = c.logNow || []), p, "good", "mercy", they(p) + " was spared by " + q.name); return null;
  } },
  { k: "home", w: (c, p) => (p.side === "good" && p.st === "rogue" ? 30 : 0), do: (c, p) => { p.st = null; p.rogue = false; return "came back to " + vName2(c.village) + " and gave " + self(p) + " up. The council let " + them(p) + " live, and " + they(p) + " guards the northern pass now"; } },
);

/* ---------- when it is somebody you know ---------- */
const reach = (c, p) => Math.round(cl(8 + (p.rel || p.bond || 40) * 0.42 + chimes(c, leanP(p)) * 5, 5, 60)), when = (c, p) => (p.heart.y === c.year ? "This year " : "Last year ");
const SHOWS = { suspicious: (p) => up(they(p)) + " has put a second lock on the door, and has had two old friends questioned by the police.", blunt: (p) => "Last week " + they(p) + " broke the arm of a man who had only asked for the way, and went on eating.", jealous: (p) => up(they(p)) + " talks about people who are happy as if they had stolen something from " + them(p) + ".", reckless: (p) => "On the last mission " + they(p) + " left two people behind who could still walk, because they were too slow.", greedy: (p) => up(they(p)) + " has sold the ring of a dead teammate, and told you what it was worth." };
const MEND = { patient: (p) => up(they(p)) + " has sold every blade except one, and sits by the river with children who want to learn how to fish.", gentle: (p) => up(they(p)) + " carries water for the old woman next door, whom " + they(p) + " used to shout at.", merciful: (p) => "Last month " + they(p) + " found the man who had robbed " + them(p) + ", and bought him a pair of shoes.", loyal: (p) => up(they(p)) + " has given the police the names of the people who used to pay " + them(p) + ".", curious: (p) => up(they(p)) + " asks people how they are, and waits for the answer." };
const who = (c, n) => [].concat(everyPeer(c), c.foes || [], c.team || [], c.kids || []).find((p) => p && p.name === n);
scenes({
  "heart:evil": {
    head: "SOMEBODY YOU KNOW", t: (c, s, p) => p.name + " is not the same anymore", ok: (c, s) => { const p = who(c, s.name); return living(p) && p.side === "evil"; },
    d: (c, s, p) => when(c, p) + p.heart.t + ". " + up(they(p)) + " used to be " + ADJ[p.heart.from] + ". " + (SHOWS[p.heart.to] || SHOWS.suspicious)(p) + " Now " + they(p) + " is standing in your kitchen and wants to know whether you are on " + their(p) + " side.",
    a: [
      { t: (c, s, p) => "Talk about who " + they(p) + " used to be", lean: { kind: 1 }, s: (c, s, p) => oddsWord(reach(c, p)), e: (c, L, s, p) => { if (tryOdds(reach(c, p))) { const h = p.heart; p.side = null; p.heart = { ...h, back: c.year }; if (p.mind && p.mind.temper) p.mind.temper = h.from; if (p.adult) p.adult = h.from; else p.temper = h.from; p.turn = "close"; bond(p, 18); remember(c, p.name, "You reminded me of who I was", 12); jot(c, p, "found back to " + self(p) + ". It was " + c.name + " who had talked to " + them(p), "heart"); P(L, "You talked until the morning, and " + F(p) + " listened to you. " + up(they(p)) + " regrets what " + they(p) + " has done, and is " + ADJ[h.from] + " again, as before. " + up(they(p)) + " is staying with you for some weeks.", "e"); } else { bond(p, -8); P(L, "“That one's dead,” said " + F(p) + ", and left. You could not change " + their(p) + " mind, and " + they(p) + " trusts you less now.", "b"); } } },
      { t: "“I'm on your side.”", lean: { trust: 1, kind: -1 }, s: (c, s, p) => up(they(p)) + " will remember it.", e: (c, L, s, p) => { bond(p, 20); p.owes = c.year; moved(c, "kind", -0.5, "You told " + F(p) + " that you were on " + their(p) + " side, whatever " + they(p) + " does"); remember(c, p.name, "You said that you were on my side", 9); P(L, F(p) + " trusts you now. " + up(they(p)) + " will help you when you need it, and expects the same from you.", "n"); } },
      { t: (c, s, p) => "Warn the others about " + them(p), lean: { trust: -1 }, can: (c) => !c.rogue, s: (c, s, p) => up(they(p)) + " will find out.", e: (c, L, s, p) => { c.standing = cl((c.standing || 0) + 4); bond(p, -30); p.watched = c.year; remember(c, p.name, "You warned everybody about me", -9); if (!p.rv || p.rv.over || p.rv.k !== "nemesis") { if (roll(50)) startNemesis(c, L, p, "You warned everybody about " + F(p) + " in " + c.year, "You told everybody what I am, as if you were better", 58, null); } P(L, "You have warned the others, and nobody goes on a mission with " + F(p) + " alone anymore. " + up(they(p)) + " knows that it was you, and is angry with you.", "n"); } },
      { t: "Say nothing, and keep your distance", lean: { wait: 1 }, e: (c, L, s, p) => { bond(p, -12); P(L, "You did not answer, and " + F(p) + " left. The two of you have seen less of each other since then.", "n"); } },
    ],
  },
  "heart:good": {
    head: "SOMEBODY YOU KNOW", t: (c, s, p) => p.name + " wants to make up for it", ok: (c, s) => { const p = who(c, s.name); return living(p) && p.side === "good"; },
    d: (c, s, p) => when(c, p) + p.heart.t + ". " + up(they(p)) + " used to be " + ADJ[p.heart.from] + ". " + (MEND[p.heart.to] || MEND.merciful)(p) + " " + (p.rv && p.rv.why ? p.rv.why + ". That is why " + they(p) + " has come to you today." : "Today " + they(p) + " has come to you, with an empty pair of hands, and does not know how to begin."),
    a: [
      { t: (c, s, p) => "Give " + them(p) + " a chance", lean: { trust: 1, kind: 1 }, e: (c, L, s, p) => { bond(p, 22); p.friend = 1; p.owes = c.year; const back = p.st === "rogue" && !c.rogue && (c.standing || 0) >= 45; if (back) { p.st = null; p.rogue = false; jot(c, p, "was allowed to come back, because " + c.name + " had vouched for " + them(p), "home"); } remember(c, p.name, "You gave me a chance when nobody else did", 12); P(L, (back ? F(p) + " is allowed to live in the village again, because you vouched for " + them(p) + ". " : p.st === "rogue" ? F(p) + " still cannot go home, but has found a friend in you. " : "You have shown everybody that you trust " + F(p) + ". ") + up(they(p)) + " will not forget it, and will help you when you need it.", "g"); } },
      { t: "“Words are easy.”", lean: { trust: -1 }, s: "You want to see it first.", e: (c, L, s, p) => { bond(p, 4); P(L, "“I know,” said " + F(p) + ". " + up(they(p)) + " wants to prove it to you, and you will see whether " + they(p) + " does.", "n"); } },
      { t: "“I'll never forgive you.”", lean: { kind: -1 }, s: (c, s, p) => up(they(p)) + " may not try again.", e: (c, L, s, p) => { bond(p, -18); if (roll(22)) { p.side = null; p.heart = { ...p.heart, back: c.year }; p.temper = p.heart.from; jot(c, p, "gave up trying to be somebody else, after a talk with " + c.name, "heart"); P(L, "“Then it doesn't matter,” said " + F(p) + ". " + up(they(p)) + " has given up trying to change, and is " + ADJ[p.heart.from] + " again.", "b"); } else P(L, F(p) + " accepted that, and left. " + up(they(p)) + " still wants to change, but stays away from you.", "n"); } },
    ],
  },
});
/* It can happen to you as to anybody else. After a loss like that you could become another person, and you decide which one */
const LOST = { spouse: 60, child: 80, squad: 16, sensei: 18, parent: 14, taught: 8 };
const DAYS = { spouse: "You still put two cups on the table in the morning.", child: "Nobody has touched anything in the room at the end of the hall.", squad: "There is one place too many when the squad sits down to eat.", sensei: "You catch yourself keeping a question for later, and then there is nobody to ask.", parent: "You know every sound in that house, and one of them is missing.", taught: "The wooden sword is still leaning next to the door." };
const others = (c) => [].concat(c.spouse || [], c.kids || [], c.team || []).filter((p) => p && living(p) && !p.dead);
scenes({
  "heart:you": {
    who: false, head: "INNER MIND", t: (c, s) => "After the death of " + s.n, d: (c, s) => up(s.n) + " died in " + s.dy + ". " + (DAYS[s.how] || DAYS.squad) + " You notice that this loss could change you completely. What you do now decides how.",
    a: [
      { t: "“Somebody will pay for this.”", s: "You become harder, and you trust people less.", e: (c, L, s) => { shift(c, { kind: -3, trust: -2, bold: 1 }, "After the death of " + s.n + " you wanted somebody to pay for it"); P(L, "You have become harder, and you trust people less than before. You train every night now.", "b"); } },
      { t: "“Nobody else should go through this.”", s: "You become kinder.", e: (c, L, s) => { shift(c, { kind: 3, trust: 1 }, "After the death of " + s.n + " you did not want anybody else to go through it"); c.standing = cl((c.standing || 0) + 3); P(L, "You have become kinder. You visit people who have lost somebody, and they are glad that you come. Your standing has improved.", "g"); } },
      { t: "Never let anybody that close again", s: "You become more guarded, and more patient.", e: (c, L, s) => { shift(c, { trust: -3, wait: 1.5 }, "After the death of " + s.n + " you did not let anybody come close anymore"); others(c).forEach((p) => bond(p, -5)); P(L, "You have become more guarded and more patient. You do not tell anybody how you are, and you are less close to your family and your squad.", "n"); } },
      { t: "Hold on to those who are left", s: "You trust them more, and take fewer risks.", can: (c) => others(c).length > 0, e: (c, L, s) => { shift(c, { trust: 3, bold: -1 }, "After the death of " + s.n + " you held on to those who were left"); others(c).forEach((p) => bond(p, 8)); P(L, "You take fewer risks now, and spend more time with your family and your squad. You are closer to all of them.", "g"); } },
      { t: "Go on as before", s: "You stay who you are.", e: (c, L, s) => { c.health = cl((c.health || 60) - 5); shift(c, {}, ""); P(L, "You went back to work after three days, and you are still the same person. It has cost you some health.", "n"); } },
    ],
  },
});
onYear("what a loss makes of you", (c) => {
  if (c.watching || c.alive === false || c.age < 8 || c.canonId === "madara" || c.year - ((c.mind || {}).shiftY || -99) < 12) return;
  const f = (c.facts || []).filter((x) => x.k === "death" && x.who && c.year - x.y <= 1).map((x) => [x, LOST[x.how] || 0]).sort((a, b) => b[1] - a[1])[0]; if (!f || !roll(f[1])) return; queueScene(c, "heart:you", { n: f[0].who, how: f[0].how, dy: f[0].y });
});
/* somebody in your squad who has lost a teammate this year. The people of your year and your children live by the same rule in systems/peers.js */
onYear("changes of heart", (c, L) => {
  if (c.watching || c.canonId === "madara") return; const l = c.logNow || []; if (l.length) { l.forEach((x) => L.push(x)); } delete c.logNow;
  const dead = (c.team || []).concat(c.gone || []).filter((t) => t && t.alive === false && (t.diedY || t.leftY) === c.year)[0]; if (!dead) return;
  (c.team || []).forEach((t) => { if (living(t) && !t.canon && !t.id && roll(4)) { const hard = HARD.includes(temperIn(t)); if (!hard || roll(35)) { if (!t.g) t.g = t.gender || "m"; turnHeart(c, L, t, hard ? "good" : "evil", "trauma", they(t) + " lost " + dead.name + ", who was in your squad"); } } });
});
/* and in the wide world, where only the papers tell of it */
provide("strayTurned", (c, s, by) => { s.side = "good"; s.rogue = false; s.st = "home"; s.heart = { y: c.year, way: "good", cause: "mercy", t: by + " had let " + (s.g === "f" ? "her" : "him") + " go" }; newsItem(c, s.name + ", who left " + vName2(s.vid) + leftIn(s) + ", has come back and asked for pardon. " + by + " had been sent after " + (s.g === "f" ? "her" : "him") + ", won the fight, and did not strike.", "BINGO BOOK", true); });

