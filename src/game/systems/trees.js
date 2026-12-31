/* Learning the steps of a tree (data/trees.js). Every step costs skill points, and those come from everything that you do (systems/points.js). A step is learned at once.
   Whoever cannot pay for it yet can save for it, and learns it on the day the points are there. What helps makes a step cheaper: somebody who can show it to you, a village
   that knows a lot about it, and being very good at the skill already. Nothing about it is left to chance.
     c.tree   { have: { id: year }, on: the step that somebody saves for, or null, did: { id: year } for the yearly ones }
     costOf(c, id)    { n: points, base, why: [[-1, "reason"]] }          learnStep(c, L, id)   pay and learn
     gradeOfClan(c)   how far a clan has come: it follows the age, and the clans of the story are a step ahead */
import { P, cl, learn, money, pick, power, roll, rr } from "../core/helpers.js";
import { spendTime, hasTime, timeOf } from "../core/time.js";
import { MOVES } from "../data/jutsu.js";
import { NEEDS_EYE, OWN_TREES, TREES, STEPS, STAT_OF, before, quietly } from "../data/trees.js";
import { chron } from "../world/chronicle.js";
import { F, bond } from "./arcs.js";
import { teachable } from "./nature.js";
import { ageFor, earlyOf } from "../core/early.js";
import { pointsOf } from "./points.js";
import { ask, onHeir, onYear, provide } from "./registry.js";

export const treeOf = (c) => c.tree || (c.tree = { have: {}, on: null, did: {} });
export const has = (c, id) => !!(c.tree && c.tree.have[id] !== undefined);
export const known = (c) => Object.keys((c.tree || {}).have || {});
/* the trees that somebody can learn from: their clan's, and the eight skills */
export const treesFor = (c) => Object.values(TREES).filter((t) => (t.k === "release" ? (c.natures || []).includes(t.n) : !t.clan) || t.n === c.clan || known(c).some((id) => STEPS[id].tree === t.n));
const GRADES = ["D", "C", "B", "A", "S"], AGE = [[1001, 4], [974, 3], [927, 2], [890, 1]];
export const gradeOfClan = (c) => { const y = AGE.find(([a]) => c.year >= a), n = Math.min(4, (y ? y[1] : 0) + 1); return GRADES[n]; };
const at = (g) => GRADES.indexOf(g), PRICE = { D: 3, C: 5, B: 8 }, LEAST = { D: 1, C: 3, B: 5 };
/* rank, or age for people who never take an exam */
const RANK = { D: [2, "Genin"], C: [3, "Chunin"], B: [4, "Jonin"] };
const styleDone = (c, t) => ["A", "B", "C", "L"].some((s) => has(c, t + ":" + s + "1") && has(c, t + ":" + s + "2"));
/* a mastery takes years with a style, however many points somebody has. Seven for most people, four for a genius, two for a talent of a generation. Returns how many are left */
export function yearsLeft(c, t) { const H = treeOf(c).have, l = ["A", "B", "C", "L"].filter((s) => has(c, t + ":" + s + "1") && has(c, t + ":" + s + "2")).map((s) => Math.max(H[t + ":" + s + "1"] || 0, H[t + ":" + s + "2"] || 0)), g = (c.traits || []).map((x) => x.id || x), need = g.includes("prodigy") ? 2 : g.includes("genius") ? 4 : 7; return l.length ? Math.max(0, Math.min(...l) + need - c.year) : need; }
/* why a step cannot be practiced now, or null */
export function lockOf(c, id) {
  const s = STEPS[id], T = TREES[s.tree], r = RANK[s.g]; if (has(c, id)) return null; if (T.clan && T.n !== c.clan) return "Only for the " + T.n;
  const b = before(id); if (b === null) { if (!styleDone(c, s.tree)) return "Finish one style first"; } else { const m = b.find((x) => !has(c, x)); if (m) return "First: " + STEPS[m].n; }
  if (T.k === "release" && !(c.natures || []).includes(T.n)) return "Needs " + T.n + " Release"; if (s.tree === "Summoner" && !c.summon) return "Needs a contract with an animal";
  if (NEEDS_EYE[id] && !(c.eye && ["Sharingan", "Rinnegan"].includes(c.eye.t))) return "Needs a Sharingan";
  if (c.rank < r[0] && c.age < ageFor(c, s.g)) return "Needs " + r[1] + ", or " + ageFor(c, s.g) + " years of age"; if (T.clan && at(gradeOfClan(c)) < at(s.g)) return "Your clan has not come this far yet";
  if (b === null) { const n = yearsLeft(c, s.tree); if (n) return "Go on with your style for " + n + (n === 1 ? " more year" : " more years"); }
  if (s.p[0] === "L" && !heard(c, s.tree)) return "Hardly anybody knows about this. Ask your relatives"; return null;
}
/* a lost style: somebody in the family has to talk about it. It becomes likelier with every year that you are close to them */
export const heard = (c, t) => !!(c.tree && c.tree.rumor && c.tree.rumor[t]);
/* what a step costs, and what makes it cheaper */
export function costOf(c, id) {
  const s = STEPS[id], k = STAT_OF[s.tree], why = [], base = PRICE[s.g], V = ask("villageFx", c) || {}, who = teacher(c, id);
  if (who) why.push([-1, who + " can show you"]); if (((V.all || 0) + (V[s.tree] || 0)) >= 8) why.push([-1, "people in your village know a lot about it"]); if ((c.stats[k] || 0) >= 55) why.push([-1, "you are very good at " + WORD[k]]);
  /* whoever begins everything pays for it. The tree of the clan is never one too many */
  if (s.p === "0" && !TREES[s.tree].clan) { const begun = new Set(known(c).map((x) => STEPS[x].tree).filter((t) => !TREES[t].clan)).size, more = Math.floor(begun / 3); if (more) why.push([more, "you have begun " + begun + " other trees already"]); }
  /* what somebody began when they were young is what they go on with: a style that is finished makes the rest of its tree cheaper from 18 on, and a new beginning costs more after 25 */
  if (s.p !== "0" && c.age >= 18 && styleDone(c, s.tree)) why.push([-1, "you have finished a style of it"]); if (s.p === "0" && c.age > 25 && !TREES[s.tree].clan) why.push([1, "you begin it late"]);
  return { n: Math.max(LEAST[s.g], base + why.reduce((a, [n]) => a + n, 0)), base, why };
}
export const pointsLeft = (c) => (c.sp || {}).n || 0;
export const canPay = (c, id) => !has(c, id) && !lockOf(c, id) && pointsLeft(c) >= costOf(c, id).n;
/* every step that could be learned right now */
export const readyNow = (c) => treesFor(c).flatMap((t) => t.steps).filter((s) => canPay(c, s.id));
const WORD = { nin: "ninjutsu", tai: "taijutsu", gen: "genjutsu", cha: "holding much chakra", con: "chakra control", spd: "being fast", str: "being strong", int: "thinking things through" };
const live = (p) => p && p.alive !== false && !p.dead;
function teacher(c, id) { const s = STEPS[id], t = TREES[s.tree]; if ((c.taughtSteps || []).includes(id)) return "a parent"; if (t.clan) return c.age < 40 && c.clan === t.n ? "a relative" : null; return live(c.sensei) && c.rank < 4 ? F(c.sensei) : null; }
export function choose(c, L, id) { const T = treeOf(c); if (id && (lockOf(c, id) || has(c, id))) return false; if (T.on === id) return false; if (id && canPay(c, id)) return learnStep(c, L, id); T.on = id; if (id) P(L, "You are saving skill points for " + STEPS[id].n + ". You will learn it as soon as you have " + costOf(c, id).n + ".", "n"); return true; }
export function learnStep(c, L, id) { if (!canPay(c, id)) return false; pointsOf(c).n -= costOf(c, id).n; gain(c, L, id); return true; }
/* points have come in: whoever saves for something gets it now. True if that said everything there is to say */
provide("spentAtOnce", (c, L) => { const on = (c.tree || {}).on; return !!on && canPay(c, on) && learnStep(c, L, on); });
/* the steps that suit somebody best, for the top of the page: what they can pay for first, then what is closest. The clan, the best skills and the profession count most */
export function bestFor(c, n) {
  const top = Object.keys(c.stats).sort((a, b) => c.stats[b] - c.stats[a]).slice(0, 3), left = pointsLeft(c);
  return treesFor(c).flatMap((t) => t.steps.map((s) => [t, s])).filter(([, s]) => !has(c, s.id) && !lockOf(c, s.id)).map(([t, s]) => { const p = costOf(c, s.id).n; return { s, p, w: (t.clan ? 9 : 0) + Math.max(0, 6 - top.indexOf(STAT_OF[t.n]) * 2) * (top.includes(STAT_OF[t.n]) ? 1 : 0) + (t.k === "release" ? 3 : 0) + (t.k === "skill" ? 2 : 0) + t.steps.filter((q) => has(c, q.id)).length * 1.6 + (p <= left ? 3 : 0) - p * 0.5 + (s.p === "M" ? 7 : 0) }; }).sort((a, b) => b.w - a.w || (a.s.id < b.s.id ? -1 : 1)).reduce((l, x) => (l.length < (n || 3) && !l.some((q) => q.s.tree === x.s.tree) ? l.concat([x]) : l), []);
}
/* you have it now. Whatever is done in a fight becomes a technique that you can bring along */
export function gain(c, L, id, quiet) { const T = treeOf(c), s = STEPS[id]; if (T.have[id] !== undefined) return; T.have[id] = c.year; if (T.on === id) T.on = null; if (s.how && !quietly(s) && !c.jutsu.includes(s.n)) c.jutsu.push(s.n); if (!quiet) { P(L, "You have learned " + s.n + ". " + s.d, "e"); if (s.p === "M" || s.p === "N") chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " masters " + s.n + (TREES[s.tree].clan ? ", the strongest technique of the " + s.tree : "") + "." }); } }

onYear("trees", (c, L) => {
  if (c.watching || c.alive === false) return; if (!c.treeAsk && c.age >= 6 && (c.rank >= 2 || c.age >= ageFor(c, "D")) && pointsLeft(c) >= 1) { c.treeAsk = 1; const e = earlyOf(c), young = c.age < 12 && c.rank < 2; P(L, (young ? "You are only " + c.age + ", and ready to learn what others begin with at twelve, because " + e.why.slice(0, 2).join(" and ") + ". " : "You are ready to choose what you want to become. ") + "You have " + pointsLeft(c) + " skill point" + (pointsLeft(c) === 1 ? "" : "s") + ". Spend them under Character, Skills, Your Trees.", "e"); }
  const T = c.tree; if (!T) return; if (T.on && lockOf(c, T.on)) T.on = null; if (T.on && canPay(c, T.on)) learnStep(c, L, T.on);
  Object.values(TREES).filter((t) => t.clan && t.n === c.clan && has(c, t.n + ":0") && !heard(c, t.n) && c.age >= 20).forEach((t) => { if (roll(c.rank >= 4 ? 7 : 3.5)) { T.rumor = { ...(T.rumor || {}), [t.n]: c.year }; P(L, (RUMOR[t.n] || (OWN_TREES[t.n] || {}).rumor || "An old relative has told you about something that the family used to do.") + " You can look for it in the tree of your clan.", "e"); } });
});
const RUMOR = {
  Nara: "An old aunt has told you about an uncle the family never mentions. He had used the shadow to kill, and wrote down how.", Hozuki: "A fisherman has told you that the Second Mizukage had a technique with hot water, which he never explained to anybody.", Kazekari: "In the back of the workshop you have found a puppet that nobody remembers building. It has turned its head since yesterday.",
  Uchiha: "Your grandmother has shown you the way to a shrine under the old quarter. In it is a stone that only a Sharingan can read, and it describes tools that the clan once had.", Hyuga: "In a drawer of the clan you have found a letter from relatives who left this world long ago. They describe how they lift stones.", Senju: "In the garden of an old Senju house you have found a walking stick that has grown roots. It had belonged to somebody with Wood Release.", Uzumaki: "You have found a scroll from Uzushiogakure. It describes a man who always knew when his children were in danger.",
  Akimichi: "An uncle has told you about an old cook who needed no pills to burn the fat of his body. He still cooks in a small town.", Yamanaka: "A patient at the hospital hears voices that are not her own. She is a Yamanaka, and your family had not told you about her.", Inuzuka: "Wolves live in the part of the forest that no dog of your family wants to enter. Your great-aunt has told you that she once lived with them.", Aburame: "At a family dinner you noticed that two cousins kept their gloves on. They carry insects that are too small to see.",
  Sarutobi: "The monkeys have told you about their king. He only talks to people who have fought one of his sons.", Hatake: "In your parents' house you have found a box with the broken blade of your grandfather. Your family has told you how he used it.", Sabaku: "An aunt has told you that the oldest sand in the vault moves when a child of the family is in danger.", Yuki: "A relative has told you about a cave in the north. A figure of ice stands in it, and moves when it snows.",
  Hoshigaki: "An old sailor has told you about a sword that eats chakra, and chooses who may carry it.", Kaguya: "You have heard about a healer in the mountains who sets broken bones without splints. She belongs to your clan.", Terumi: "A nurse of your clan has shown you her arms. She once let her own chakra boil, and has healed from it.", Yotsuki: "Your uncle has told you about black lightning. One Raikage could use it, and he taught it to only one person.",
  Kurogane: "A relative of yours has kept a lighthouse for thirty years. You have heard that it is never windy where he stands.", Kamizuru: "Bees of your clan have been seen in a garden of the Aburame, and nobody had chased them away.", Gansaku: "In the attic you have found sketches by a relative who was banned because he turned explosions into art.", Akabane: "Your mother has told you about a cousin who takes heat away instead of making it. The army never found a use for her.",
  Kanagi: "A merchant has told you about a blacksmith abroad who holds glowing iron with his bare hands. He has your family's name.", Kazama: "Your grandfather has told you about a runner of the family who stopped one day, and never delivered his letter.", Suisho: "A child of your family has told you about colors in a crystal. Nobody else can see them.", Doroki: "Fishermen have told you that the river changed its way once, in a single night. Somebody from your clan had been standing next to it.",
  Tsuchigumo: "The oldest woman of your clan has not left her bed for years, and still knew where you had been this morning. She says that she can teach you how.",
};

/* ---------- what you do in a year ---------- */
const st = (c, k, n) => { c.stats[k] = cl(c.stats[k] + n); }, like = (c, n) => { c.standing = cl(c.standing + n); }, pay = (c, n) => { c.ryo = Math.max(0, (c.ryo || 0) + n); };
const near = (c) => [].concat(c.spouse || [], c.team || [], (c.kids || []).filter((k) => k.age >= 6), c.sensei || []).filter(live);
/* techniques that could still cost less, the most expensive one first */
const thrifty = (c) => c.jutsu.filter((n) => MOVES[n] && (MOVES[n].cost || 0) >= 12 && !((c.thrift || {})[n] >= 2)).sort((a, b) => MOVES[b].cost - MOVES[a].cost);
export const YEARLY = {
  "Nara:1": (c, L) => { const h = near(c).find((p) => p.hurtY && c.year - p.hurtY <= 1); if (h && c.health > 60) { h.hurtY = null; bond(h, 10); P(L, "You made medicine for " + F(h) + ", who had been injured. " + F(h) + " is well again.", "g"); } else { c.health = cl(c.health + 25); P(L, "You made medicine from the antlers of the deer, and took it yourself. You feel much better.", "g"); } },
  "Nara:L2": (c, L) => { const ok = roll(45 + (c.clanStanding || 50) * 0.4); if (ok) { c.clanStanding = cl((c.clanStanding || 50) + 12); P(L, "The clan has forgiven your uncle. He has come home, and sits with the deer every evening.", "e"); } else P(L, "The clan does not want to hear about your uncle. You have found out where he lives, and write to him.", "n"); return ok; },
  "Hozuki:1": (c, L) => { if (c.jail) { c.jail = null; P(L, "You left the prison as water, through a drain in the floor.", "e"); return true; } const n = rr(12, 34) * 1000; pay(c, n); P(L, "You turned to water, ran under the door of a guarded house, and brought back a sealed letter. Somebody paid " + money(n) + " for it.", "g"); return true; },
  "Hozuki:2": (c, L) => { const l = ["Crescent Moon Dance", "Chakra Flow Blade", "Silent Killing"].filter((n) => MOVES[n] && !c.jutsu.includes(n)); st(c, "tai", 2); if (l.length) learn(c, L, l[0], "You trained with one of the Seven Swordsmen, and learned " + l[0] + "."); else { st(c, "str", 1); P(L, "You trained with one of the Seven Swordsmen, with a blade that was heavier than you.", "g"); } return true; },
  "Hozuki:L2": (c, L) => { if (roll(50)) { st(c, "int", 2); P(L, "The copy of you in the well has heard two generals talking. You have learned a lot about how they plan.", "g"); } else { like(c, 5); P(L, "The copy of you in the well has heard about a theft that was going to happen. You warned the village in time.", "g"); } return true; },
  "Kazekari:1": (c, L) => { c.puppets = Math.min(6, (c.puppets || 0) + 1); P(L, c.puppets >= 6 ? "You worked on your puppets. They cannot be made any better." : "You worked on your puppets for a season. They are stronger now, and this was improvement number " + c.puppets + " of 6.", "g"); return true; },
  "Kazekari:2": (c, L) => { const n = rr(10, 26) * 1000; pay(c, n); c.items = c.items || {}; if (ITEM) { c.items[ITEM] = (c.items[ITEM] || 0) + 2; } P(L, "You made antidotes and poisons. You keep two for your next fights, and the puppet corps paid " + money(n) + " for the rest.", "g"); return true; },
  "Kazekari:L2": (c, L) => { const w = pick(["a carpenter who had died in the last war", "a girl of nine who had been ill for years", "the man who had founded the workshop"]); c.health = cl(c.health + 8); like(c, 4); P(L, "In your Free Puppet lives the mind of " + w + ". You took it to visit the family, and it stayed with you afterward.", "e"); return true; },
  "Ninjutsu:C1": (c, L) => { const n = rr(8, 20) * 1000; pay(c, n); like(c, 3); P(L, pick(["You watered the fields with your chakra in a dry month", "You heated the forge for the smith for a week", "You dug the foundation for a school in one morning"]) + ", and were paid " + money(n) + ".", "g"); return true; },
  "Ninjutsu:C2": (c, L) => { const l = thrifty(c); if (!l.length) { P(L, "There is nothing left to improve in your techniques.", "n"); return false; } const n = l[0]; c.thrift = { ...(c.thrift || {}), [n]: ((c.thrift || {})[n] || 0) + 1 }; P(L, "You changed " + n + ". It costs less chakra now.", "e"); return true; },
  "Taijutsu:C1": (c, L) => { const ok = roll(cl(12 + c.stats.tai * 0.6 + c.stats.str * 0.25, 15, 90)); if (ok) { const n = rr(18, 48) * 1000; pay(c, n); like(c, 4); P(L, "You won a contest of strength in another village, and " + money(n) + " with it.", "e"); } else { st(c, "tai", 1); c.health = cl(c.health - 4); P(L, "You lost a contest of strength in another village in the last round. The winner showed you how it was done.", "n"); } return true; },
  "Genjutsu:C2": (c, L) => { const l = near(c); if (!l.length) { P(L, "There is nobody close to you that you could show it to.", "n"); return false; } const p = pick(l); bond(p, 12); P(L, "You showed " + F(p) + " one of your memories. " + F(p) + " was silent for a while, and then told you one in return.", "g"); return true; },
  "Chakra:C1": (c, L) => { timeOf(c).own += 1; c.actions += 1; P(L, "You need less rest than others, and have one more action for yourself this year.", "g"); return true; },
  "Control:C1": (c, L) => { const n = rr(14, 34) * 1000; pay(c, n); st(c, "con", 1); P(L, "You repaired damaged seals and the inside of two puppets, for " + money(n) + ".", "g"); return true; },
  "Speed:C1": (c, L) => { timeOf(c).any = (timeOf(c).any || 0) + 1; c.actions += 1; P(L, "You were home from your last mission a week before everybody else. You have one more action this year.", "g"); return true; },
  "Speed:C2": (c, L) => { const n = rr(20, 44) * 1000; pay(c, n); P(L, pick(["You carried letters for another village", "You taught running in another village", "You guarded a warehouse in another village at night"]) + " next to your own work, for " + money(n) + ".", "g"); return true; },
  "Strength:C1": (c, L) => { like(c, 4); st(c, "str", 1); P(L, pick(["You helped to build a dam", "You carried beams for a new hospital", "You helped to put up a wall in the east of the village"]) + ". It was finished a season early.", "g"); return true; },
  "Intellect:C1": (c, L) => { like(c, 4); st(c, "int", 1); P(L, pick(["In a report about the border you found a bridge that has not existed for ten years.", "You found out that a witness could not have seen what he had described.", "In the accounts of a merchant, one month had two different totals, and you noticed it."]) + " The village was grateful.", "g"); return true; },
  "Intellect:C2": (c, L) => { like(c, 6); st(c, "int", 1); P(L, pick(["You led the people who made a new map of the country", "You led the people who found out why the well in the north was poisoned", "You led the people who wrote down how to set a broken bone"]) + ". Your name is on the first page.", "g"); return true; },
  "Intellect:M": (c, L) => { const T = treeOf(c); T.goal = c.year + 10; P(L, "You have set yourself a great goal, and written it on a piece of paper that only you can read. It will take ten years.", "e"); return true; },
};
const ITEM = "antidote";
/* what the clans do in a year is written next to the step, as in "money 10 30,like 2": what it changes, and by how much */
const SAY = { nin: "ninjutsu", tai: "taijutsu", gen: "genjutsu", cha: "chakra", con: "chakra control", spd: "speed", str: "strength", int: "intellect" };
const plainly = (s) => (c, L) => {
  const p = near(c).length ? pick(near(c)) : null; if (s.said.every((t) => t.includes("{n}")) && !p) { P(L, "There is nobody close to you that you could do this with.", "n"); return false; }
  const after = []; let t = pick(s.said.filter((x) => p || !x.includes("{n}"))); if (p) t = t.split("{n}").join(F(p));
  s.year.split(",").forEach((q) => { const [k, a, z] = q.split(" "), n = +a;
    if (k === "money") { const v = rr(n, +z) * 1000; pay(c, v); after.push("You earned " + money(v) + "."); } else if (k === "like") { like(c, n); after.push("The village thinks better of you."); } else if (k === "clan") { c.clanStanding = cl((c.clanStanding === undefined ? 5 : c.clanStanding) + n); after.push("Your clan listens to you a little more."); }
    else if (k === "bond") { const b = p || null; if (b) { bond(b, n); after.push("You and " + F(b) + " are closer now."); } } else if (k === "guard") { c.guarded = c.year; } else if (k === "heal") { c.health = cl(c.health + n); after.push("You feel much better."); }
    else if (k === "copy") { const l = teachable(c, 3); if (l.length) { const m = pick(l); learn(c, L, m, t + " You learned " + m + "."); t = ""; } else after.push("There was no technique that you did not know."); } else if (SAY[k]) { st(c, k, n); after.push("+" + n + " " + SAY[k] + "."); } });
  if (t || after.length) P(L, (t + " " + after.join(" ")).trim(), "g"); return true; };
const workOf = (id) => { if (!YEARLY[id] && STEPS[id] && STEPS[id].year) YEARLY[id] = plainly(STEPS[id]); const s = STEPS[id]; return s && s.year ? plainly(s) : YEARLY[id]; };
Object.values(STEPS).forEach((s) => { if (s.year) YEARLY[s.id] = plainly(s); });
const ONCE = ["Nara:L2", "Kazekari:L2", "Intellect:M"], EVERY = { "Chakra:C1": 3, "Speed:C1": 2 };
/* why it cannot be done now, or null */
export function notYet(c, id) { const y = treeOf(c).did[id]; if (ONCE.includes(id) && y) return "Done"; const e = EVERY[id] || 1; if (y !== undefined && c.year - y < e) return e > 1 ? "Again in " + (e - (c.year - y)) + (e - (c.year - y) === 1 ? " year" : " years") : "Next year"; return lacks(c, id) || (FREE.includes(id) || hasTime(c, "people") ? null : "No action left"); }
/* what is missing for it. Nobody pays an action to be told that afterward */
const lacks = (c, id) => { const s = STEPS[id]; if (id === "Ninjutsu:C2") return thrifty(c).length ? null : "Nothing left to improve"; return (id === "Genjutsu:C2" || (s && s.year && s.said.every((t) => t.includes("{n}")))) && !near(c).length ? "Nobody close to you" : null; };
const FREE = ["Chakra:C1", "Speed:C1", "Intellect:M"];
export function doStep(c, L, id) { if (!has(c, id) || !workOf(id) || notYet(c, id)) return false; if (!FREE.includes(id)) spendTime(c, "people"); treeOf(c).did[id] = c.year; workOf(id)(c, L); return true; }
onYear("a great goal", (c, L) => { const T = c.tree; if (!T || !T.goal || c.year < T.goal) return; T.goal = null; c.standing = cl(c.standing + 20); c.stats.int = cl(c.stats.int + 2); P(L, "Ten years ago you wrote a goal on a piece of paper. This year you reached it, and the whole village is talking about it.", "e"); });

/* ---------- what goes with you ---------- */
export const stepMoves = (c, m) => { const n = (c.thrift || {})[m.name]; return n ? { ...m, cost: Math.round((m.cost || 0) * (1 - 0.15 * n)) } : m; };
export const puppetLevel = (c) => Math.round(5 + power(c) * 0.27 + (c.puppets || 0) * 2.5);
/* a child begins with what you taught them, and learns faster what you can do yourself */
onHeir("trees", (old, nc) => { const k = (old.kids || []).find((q) => q.name === nc.name); const l = (k && k.steps) || []; l.forEach((id) => { if (STEPS[id] && (!TREES[STEPS[id].tree].clan || STEPS[id].tree === nc.clan)) gain(nc, [], id, true); }); nc.taughtSteps = known(old); nc.puppets = old.puppets || 0; if (old.tree && old.tree.rumor) treeOf(nc).rumor = { ...old.tree.rumor }; });
/* what a parent can pass on to a child: a step that they know themselves, whose step before the child knows already */
provide("stepsToTeach", (c, k) => known(c).filter((id) => STEPS[id].g !== "B" && !(k.steps || []).includes(id) && (before(id) || []).every((x) => (k.steps || []).includes(x))).map((id) => STEPS[id]));
provide("stepName", (id) => (STEPS[id] || {}).n); provide("stepYears", (id) => (STEPS[id].g === "D" ? 2 : 3));
provide("stepsKnown", known); provide("puppetLevel", (c) => puppetLevel(c)); provide("thrift", stepMoves);
