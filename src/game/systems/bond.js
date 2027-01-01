/* You and the tailed beast inside you, from year to year (data/beastBond.js).
     stepOf(c)           0 to 4
     bondTick(c, L)      once a year: what the two of you have reached, and what happens if you have not
     bondAct(c, L, id)   one of BEAST_ACTS. Training pays for it
     give(c, L, n)       everything that belongs to a step, for whoever comes to it in another way */
import { BEASTS, tailed } from "../data/villages.js";
import { BEAST_ACTS, BEAST_BOND, bondStep } from "../data/beastBond.js";
import { NC } from "../data/jutsu.js";
import { newsItem } from "../data/shinobi.js";
import { P, cl, learn, pick, roll, rr } from "../core/helpers.js";
import { spendTime } from "../core/time.js";
import { homeName, revealBeast } from "../world/incidents.js";
import { addTitle, cap } from "../world/kagelines.js";
import { watch } from "./jinchuriki.js";

const beast = (id) => BEASTS.find((b) => b.id === id) || BEASTS[8];
export const stepOf = (c) => (c.beast ? Math.max(0, Math.min(4, c.beast.stage || 0)) : 0);
export const beastStageName = (c) => (c.beast ? BEAST_BOND[stepOf(c)].n : "");
export function give(c, L, n) {
  const S = BEAST_BOND[n], b = beast(c.beast.id); S.j.forEach((j) => learn(c, L, j)); if (!S.own) return;
  b.j.forEach((j) => learn(c, L, j)); if (NC[b.nat] && !(c.natures || []).includes(b.nat)) { c.natures = (c.natures || []).concat([b.nat]); P(L, "You can use " + b.nat + " now, because of " + b.name + ".", "e"); }
}
export function bondTick(c, L) {
  const b = c.beast; if (!b) return; if (b.rel === undefined) b.rel = 5; if (b.stage === undefined) b.stage = 0; const bd = beast(b.id), want = bondStep(b.rel);
  if (want > b.stage) {
    for (let n = b.stage + 1; n <= want; n++) { b.stage = n; const S = BEAST_BOND[n]; P(L, "The beast trusts you more than before. " + S.n + ": " + S.d, "e"); give(c, L, n);
      if (n === 2) { b.named = true; revealBeast(c, bd.id); P(L, "It told you its name. It is " + bd.name + ".", "e"); newsItem(c, c.name + " talks to the " + tailed(bd.tails) + ", and calls it by its own name.", "THE BEASTS", true); }
      if (n === 3) watch(c, { form: "tbm", id: bd.id, who: "me", top: "The " + tailed(bd.tails), t: "As One", l: ["You have gone far away from everybody, because neither of you knew what would happen.", "“Ready?” asks " + bd.name + ". You can use Tailed Beast Mode now."], go: "Go On" });
      if (n === 4) { addTitle(c, "Perfect Jinchuriki"); newsItem(c, c.name + " and the tailed beast fight as one. That has hardly ever happened before.", "THE BEASTS", true); } }
  } else if (want < b.stage && b.rel < 20) { b.stage = want; P(L, "The beast does not trust you anymore, and does not talk to you.", "b"); }
  /* a bad relationship is dangerous to everybody near you */
  if (b.rel <= 15 && c.age >= 8 && roll(9)) { const tails = Math.min(bd.tails, 1 + Math.floor((20 - b.rel) / 6)); c.health = cl(c.health - rr(8, 20)); c.standing = cl(c.standing - rr(5, 14)); c.kills += rr(0, 3);
    P(L, "You lost control in the middle of the village, with " + (tails === 1 ? "one tail" : tails + " tails") + " of chakra, and you do not remember any of it. Nobody knows yet how many people are dead.", "b"); newsItem(c, "A tailed beast has broken out of " + c.name + " in " + homeName(c) + " and " + rr(2, 14) + " people are dead.", "THE BEASTS", true); }
}
const SAID = {
  meditate: (n) => pick(["You sat in front of the seal every night for a season and said nothing. " + cap(n) + " called you a coward, but did not stop watching you.", "You went in every night for a year. Around the eighth month " + n + " started to answer.", "You sat down where it could reach you, and did not move. After a while it stopped trying to hurt you."]),
  argue: (n) => pick(["You argued about the villages for hours. " + cap(n) + " has seen every village lie to a child about what was sealed inside it.", "It asked you what you would call it if somebody locked you up inside a person. You did not have an answer."]),
  share: () => "You told it something that you have never told anybody. It did not laugh.",
};
export function bondAct(c, L, id) {
  const b = c.beast, A = BEAST_ACTS.find((a) => a.id === id); if (!b || !A || c.age < 8) return false; const bd = beast(b.id), n = b.named ? bd.name : "it"; if ((A.needs || 0) > stepOf(c) || (A.once && b.named)) { P(L, "It will not give you that yet.", "b"); return false; }
  if (!spendTime(c, "own")) { P(L, "You had no Training actions left this year.", "n"); return false; }
  b.rel = cl((b.rel || 0) + rr(A.rel[0], A.rel[1])); if (A.power) { const k = pick(["cha", "nin", "con"]); c.stats[k] = cl(c.stats[k] + rr(2, 5)); } if (A.int) c.stats.int = cl(c.stats.int + 1);
  if (id === "pull") { c.health = Math.max(4, cl(c.health - rr(4, 12))); P(L, "You took the chakra that you needed, and it could not stop you. The seal held.", "b"); }
  else if (id === "name") { b.named = true; revealBeast(c, bd.id); P(L, "It told you. " + bd.name + ". It watched your face while you repeated it.", "e"); }
  else if (id === "sync") { c.health = Math.max(4, cl(c.health - rr(6, 16))); P(L, "You practiced together for months, in a canyon where you could not hurt anybody, until it worked.", "e"); }
  else P(L, SAID[id](n), id === "share" ? "e" : "g");
  return true;
}
