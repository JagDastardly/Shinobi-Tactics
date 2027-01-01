/* Paths to the rare powers. Nothing rare is rolled for any more: you hear about it, decide, work at it for years, and face
   one last thing. A failed trial makes the next one likelier. The words are in data/paths.js, and the numbers were found by
   simulation: tools/paths.mjs plays thousands of lives and checks how many get there.
   c.trails: { leads: { id: { y, kg, head } }, on, w: { id: years of work }, tries, last, gone: buried, shut, done, notes: { id: head start } } */
import { P, cl, learn, pick, power, roll, rr } from "../core/helpers.js";
import { loseYears } from "../core/years.js";
import { capacity, destinyOf, door, grit, powersOf, refuses } from "../core/growth.js";
import { hasTime, spendTime } from "../core/time.js";

import { POWERS } from "../data/gifts.js";
import { grade } from "../core/grades.js";
import { JUTSU, MOVES, NC } from "../data/jutsu.js";
import { GATES, SAGE_TYPES, SUMMONS } from "../data/lore.js";
import { EXTRA_KG } from "../data/missions.js";
import { HINTS, PATHS, SECRETS, THEMES } from "../data/paths.js";
import { mangekyoOpen, rinneganOpen, tenseiganOpen, totaGrant } from "../powers/eyes.js";
import { chron } from "../world/chronicle.js";
import { newsItem } from "../data/shinobi.js";
import { addTitle } from "../world/kagelines.js";
import { ask, onHeir, onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";
import { causeOf, conflictNow, hasTale, tale, tell, victory } from "./sagas.js";

/* how far off each kind is. from: the youngest it can start. pw: strength asked at the trial. look: chance in a year of
   asking about it. luck: chance in a year of hearing by itself. work: years. odds: first try, and step for each failure */
export const KINDS = {
  craft: { from: 14, pw: 34, look: 0.3, luck: 0.05, work: 6, odds: 42, step: 12, goes: 4, n: "About six years" },
  hard: { from: 16, pw: 40, look: 0.3, luck: 0.05, work: 8, odds: 24, step: 6, goes: 4, n: "About eight years" },
  rare: { from: 18, pw: 52, look: 0.11, luck: 0.045, work: 13, odds: 4, step: 5, goes: 3, n: "About thirteen years" },
  legend: { from: 20, pw: 63, look: 0.08, luck: 0.035, work: 16, odds: 20, step: 5, goes: 3, n: "About sixteen years" },
  age: { from: 24, pw: 68, look: 0.12, luck: 0.014, work: 18, odds: 18, step: 5, goes: 3, n: "About eighteen years" },
};
const has5 = (c, ...n) => n.every((x) => (c.natures || []).includes(x)); const eye = (c) => c.eye || {};
const list = (pool, top) => (JUTSU[pool] || []).filter(([n, t]) => MOVES[n] && t <= top).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
const up = (c, o) => Object.entries(o).forEach(([k, n]) => { c.stats[k] = cl(c.stats[k] + n); });
const gate = (c, L, n) => { while ((c.gates || 0) < n) { const g = c.gates || 0; c.gates = g + 1; up(c, { tai: rr(3, 6), spd: rr(2, 5) }); learn(c, L, GATES[g], "You can open the " + GATES[g] + "."); } };
/* can: is it possible for this body at all. near: how much likelier it is to hear about it by chance. gift: what a finished
   step gives. grant: the power itself, false if it would not go in */
export const ROADS = {
  gates: { k: "hard", goes: 0, power: "gates", can: (c) => !c.gatesShut && (c.gates || 0) < 4 && (c.stats.tai || 0) >= 38, has: (c) => (c.gates || 0) >= 4, near: (c) => (c.specialty === "tai" ? 7 : c.stats.tai >= 55 ? 2 : 1), from: 13, ask: "tai", gift: (c, L, i) => gate(c, L, i), grant: (c, L) => { gate(c, L, 4); P(L, "You opened the fourth Gate, the Gate of Pain, and closed it again. You will be sore for a month, and nothing worse. Your teacher says that four are enough for anybody.", "e"); } },
  gates7: { k: "legend", goes: 0, stern: 9, step: 3, look: 0.06, power: "gates", can: (c) => !c.gatesShut && (c.gates || 0) >= 4 && c.gates < 7, has: (c) => (c.gates || 0) >= 7, near: (c) => (c.specialty === "tai" ? 4 : 1.5), ask: "tai", gift: (c, L, i) => { if (i === 2) gate(c, L, 5); if (i === 3) { gate(c, L, 6); loseYears(c, 1, "the Gates"); P(L, "No body is made for the sixth Gate. It has taken a year off your life, and it takes another one for every four times you open it in a fight.", "b"); } }, grant: (c, L) => { gate(c, L, 7); loseYears(c, 2, "the Gates"); addTitle(c, "Opened seven Gates"); P(L, "You opened the seventh Gate. The heat melted the snow on the whole mountain. It has taken two years off your life, and it takes another one for every two times you open it in a fight. You know now how the eighth one is opened, and that hardly anybody has ever survived it.", "e"); } },
  sage: { k: "rare", power: "sage", can: () => true, has: (c) => !!c.sage, near: (c) => (c.summon ? 5 : 0.7), ask: "con", gift: (c, L, i) => { if (i === 1 && !c.summon) { c.summon = pick(SUMMONS); learn(c, L, "Summoning: Combat Beast", "You signed with the " + c.summon + "."); } if (i === 2) up(c, { con: 3 }); }, grant: (c, L) => { if (!c.summon) c.summon = pick(SUMMONS); const t = SAGE_TYPES[c.summon] || "Sage Mode"; c.sage = true; c.sageType = t; learn(c, L, t); up(c, { cha: 10, con: 6 }); [c.spouse].concat(c.team || []).forEach((p) => { if (p && p.alive !== false) p.rel = cl((p.rel || 0) - 5); }); P(L, "You kept still, and did not turn to stone. " + t + " is yours now.", "e"); } },
  curse: { k: "hard", stern: 9, goes: 3, power: "curse", can: (c) => !c.curse && !c.unmarked, has: (c) => !!c.curse, near: (c) => (c.rank >= 2 && c.age <= 32 ? 1.6 : 0.6), from: 13, ask: "str", grant: (c, L) => { c.curse = 1; up(c, { nin: 8, spd: 6 }); c.health = cl(c.health - 15); c.standing = cl((c.standing || 0) - 6); P(L, "You woke up after nine days with a curse mark on the side of your neck. You survived it.", "e"); } },
  dark: { k: "rare", power: "palm", can: (c) => !c.palm, has: (c) => !!c.palm, ask: "con", grant: (c, L) => { c.palm = true; c.natures = (c.natures || []).concat(has5(c, "Dark Release") ? [] : ["Dark Release"]); list("Dark Release", 4).forEach((n) => learn(c, L, n)); up(c, { con: 6, cha: 4 }); addTitle(c, "A Mark on the Palm"); P(L, "There is a black diamond on your palm now, and you can use Dark Release. The merchant found the jar empty in the morning.", "e"); } },
  blood: { k: "rare", power: "blood", look: 0.0165, can: (c) => !c.kg && !c.myClan && !(c.eye && c.eye.t), has: (c) => !!c.kg, from: 12, near: () => 0, ask: "con", gift: (c, L, i) => secretStep(c, L, i), grant: (c, L) => bloodGrant(c, L) },
  beast: { k: "rare", stern: -4, power: null, can: (c) => !c.sealing && (c.year || 0) >= 850, has: (c) => !!c.sealing, near: (c) => (c.specialty === "fuin" ? 2 : 1), ask: "con", grant: (c, L, way) => ask("holdBeast", c, L, null, way === "talk" ? 0.5 : 0.4, way) },
  dust: { k: "rare", power: "tota", can: (c) => !c.tota && has5(c, "Fire", "Wind", "Earth"), has: (c) => !!c.tota, near: (c) => (c.village === "iwa" ? 2.5 : 1), ask: "nin", grant: (c, L) => totaGrant(c, L, "Dust Release") },
  blaze: { k: "craft", power: null, can: (c) => !!eye(c).mangekyo && !has5(c, "Blaze Release"), has: (c) => has5(c, "Blaze Release"), near: (c) => (has5(c, "Fire") ? 4 : 2), ask: "nin", grant: (c, L) => { c.natures = (c.natures || []).concat(["Blaze Release"]); list("Blaze Release", 4).forEach((n) => learn(c, L, n)); up(c, { nin: 5 }); P(L, "You did it. Half of the wooden post is gone, and nothing is left of it, not even dust.", "e"); } },
  mangekyo: { k: "legend", goes: 0, pw: 68, step: 0.8, power: null, stern: 38, look: 0.011, can: (c) => eye(c).t === "Sharingan" && (eye(c).lv || 0) >= 3 && !eye(c).mangekyo && !eye(c).rinnegan, has: (c) => !!eye(c).mangekyo, near: (c) => ((c.lostSomeone || 0) > 0 ? 6 : 1), head: (c) => ((c.lostSomeone || 0) > 0 ? 0.1 : 0), ask: "gen", grant: (c, L, way) => mangekyoOpen(c, L, { k: "grief", way, open: { loss: "You watched it all the way to the end.", betray: "You looked at the face, and it was the face of somebody who had already decided.", vow: "You counted what the promise had cost, all of it, out loud." }[way] }) },
  rinnegan: { k: "age", power: "eye", stern: 14, can: (c) => eye(c).t === "Sharingan" && !!eye(c).mangekyo && !eye(c).rinnegan, has: (c) => !!eye(c).rinnegan, look: 0.022, near: () => 1, ask: "nin", gift: (c, L, i) => { if (i === 2) { c.stats.cha = cl(c.stats.cha + 3); c.health = cl(c.health + 10); } if (i === 4) c.health = cl(c.health - 15); }, grant: (c, L) => rinneganOpen(c, L, "sage") },
  tenseigan: { k: "age", power: "eye", can: (c) => eye(c).t === "Byakugan" && !eye(c).tenseigan, has: (c) => !!eye(c).tenseigan, look: 0.016, near: () => 1.2, stern: 8, ask: "con", gift: (c, L, i) => { if (i === 2) { c.stats.con = cl(c.stats.con + 4); c.stats.nin = cl(c.stats.nin - 2); } }, grant: (c, L) => tenseiganOpen(c, L) },
  six: { k: "age", power: "six", can: (c) => !c.sixPaths && powersOf(c).filter(([id]) => id !== "six").length >= 2, has: (c) => !!c.sixPaths, near: (c) => 1.5 + Object.keys(c.disc || {}).length, head: (c) => Object.keys(c.disc || {}).length * 0.12, ask: "cha", grant: (c, L) => { c.sixPaths = true; addTitle(c, "Six Paths"); learn(c, L, "Six Paths Sage Mode"); learn(c, L, "Truth-Seeking Orbs"); up(c, { cha: 10, nin: 8 }); newsItem(c, "Something has happened to " + c.name + ". People who were there say that they were not standing on the ground at the time.", "BINGO BOOK", true); P(L, "He thought about your answer for a long time and accepted it. Then he was gone.", "e"); } },
  yin: { k: "craft", power: null, can: (c) => !(c.disc || {}).yin, has: (c) => !!(c.disc || {}).yin, near: (c) => (c.stats.gen >= 50 || c.clan === "Nara" ? 2 : 1), ask: "gen", grant: (c, L) => { c.disc = { ...(c.disc || {}), yin: c.age }; up(c, { gen: 5, int: 2 }); P(L, "She sat down on a chair that was only an illusion of yours, and it held her. You have learned Yin Release: illusions and shadows are easier for you, and hit harder.", "e"); } },
  yang: { k: "craft", power: null, can: (c) => !(c.disc || {}).yang, has: (c) => !!(c.disc || {}).yang, near: (c) => (c.specialty === "med" || c.clan === "Akimichi" ? 2 : 1), ask: "cha", grant: (c, L) => { c.disc = { ...(c.disc || {}), yang: c.age }; up(c, { cha: 4, str: 3 }); c.health = cl(c.health + 15); P(L, "You made a dead plum tree bear fruit in the snow. You have learned Yang Release: you heal faster, and you are harder to beat.", "e"); } },
};
const Kof = (id) => KINDS[ROADS[id].k];
const T0 = () => ({ leads: {}, on: null, w: {}, tries: {}, last: {}, gone: {}, shut: {}, done: {}, notes: {} });
export const trails = (c) => (c.trails = Object.assign(T0(), c.trails || {}));
const look = (c) => Object.assign(T0(), c.trails || {});
export const kindOf = (id) => Kof(id); export const needWork = (id) => Kof(id).work;
/* is this one still out there for this person to hear about? */
export function possible(c, id) { const t = look(c), R = ROADS[id]; return !t.leads[id] && !t.gone[id] && !t.shut[id] && !R.has(c) && c.age >= (R.from || Kof(id).from) && !!R.can(c); }
const lookOf = (id) => ROADS[id].look || Kof(id).look; /* some are harder to hear about than others of their kind */
const lucky = (c) => 0.8 + destinyOf(c) / 250;
/* a line about a path, with the people of its story (systems/sagas.js) */
export const told = (c, id, t) => (/\{/.test(t || "") && hasTale(id) ? tell(c, tale(c, id), t, id) : t);
/* what somebody asking about this sort of thing could turn up */
export const inTheme = (c, th) => Object.keys(ROADS).filter((id) => PATHS[id].theme === th && possible(c, id));
export function chanceOf(c, th) { return 1 - inTheme(c, th).reduce((a, id) => a * (1 - Math.min(0.9, lookOf(id) * lucky(c))), 1); }
export const chanceWord = (p) => (p <= 0 ? "Nobody knows anything new" : p < 0.13 ? "A long shot" : p < 0.3 ? "It could take a few years" : "Somebody will know something");

function give(c, id, extra) { const t = trails(c); t.leads[id] = { y: c.year, ...(extra || {}) }; const n = (t.notes[id] || 0) + (ROADS[id].head ? ROADS[id].head(c) : 0); if (n && !t.w[id]) t.w[id] = Math.min(0.6, n) * needWork(id); }
export function lead(c, id) { if (!possible(c, id)) return false; if (id === "blood") return secret(c); if (!queueScene(c, "road:lead", { id, ...(hasTale(id) ? { cast: causeOf(c, id).cast } : {}) })) return false; give(c, id); return true; }
/* a season of asking about it. One a year */
export function askAround(c, L, th) {
  c.yr = c.yr || {}; if (c.yr.asked) return null; if (!spendTime(c, "people")) return false; c.yr.asked = th; const ids = inTheme(c, th).sort(() => Math.random() - 0.5);
  for (const id of ids) if (Math.random() < lookOf(id) * lucky(c) && lead(c, id)) { P(L, "Somebody knew something, and it helps you.", "g"); return id; }
  P(L, pick(["You paid for drinks for a lot of people. None of them knew anything, and two of them made something up.", "You asked everywhere and wrote all of it down, but nothing in it helps you.", "You asked everywhere, and nobody knew anything."]), "n"); return null;
}

/* ---- the one you are following ---- */
export const onRoad = (c) => { const t = look(c); return t.on && ROADS[t.on] && !ROADS[t.on].has(c) ? t.on : null; };
export function follow(c, L, id) { const t = trails(c); if (!t.leads[id] || t.shut[id]) return; if (!t.w[id]) { t.w[id] = destinyOf(c) >= 70 ? 0.08 * needWork(id) + Math.random() * 0.06 * needWork(id) : Math.random() * 0.05 * needWork(id); P(L, "You have begun to work toward " + PATHS[id].n.replace(/^The /, "the ").replace(/^A /, "a ") + ". " + told(c, id, PATHS[id].follow), "g"); } else P(L, "You have gone back to an earlier path: " + PATHS[id].n.replace(/^The /, "the ").replace(/^A /, "a ") + ".", "g"); t.on = id; }
export const drop = (c) => { trails(c).on = null; };
export function bury(c, id) { const t = trails(c); t.gone[id] = 1; if (id === "blood" && t.leads[id]) t.kept = t.leads[id].kg; delete t.leads[id]; if (t.on === id) t.on = null; }
/* working at it is slow. What pushes somebody forward are the things that happen to them, and those happen more often to somebody with a great destiny (push, below) */
export const paceFor = (c) => 0.8 * (0.7 + destinyOf(c) / 170) * Math.max(0.6, Math.min(1.4, 0.6 + power(c) / 110));
/* which step the work has got to, counting from 0. Past the last one, there is only the trial */
export const stepOf = (c, id) => { const n = PATHS[id].steps.length; return Math.min(n, Math.floor(((look(c).w[id] || 0) / needWork(id)) * n + 1e-9)); };
export const ready = (c, id) => stepOf(c, id) >= PATHS[id].steps.length;
/* how far along it is when somebody finds out whether it was ever going to open for them. Early, so that it costs years and not a life */
const ASK = 0.25;
export function workOn(c, L) {
  const id = onRoad(c); if (!id || ready(c, id) || !spendTime(c, "own")) return false; const t = trails(c), before = stepOf(c, id); c.yr = c.yr || {}; const n = c.yr.path || 0; c.yr.path = n + 1; c.yr.study = (c.yr.study || 0) + 1;
  const was = (t.w[id] || 0) / needWork(id); t.w[id] = (t.w[id] || 0) + paceFor(c) * [1, 0.45, 0.2, 0.1][Math.min(3, n)]; const now = t.w[id] / needWork(id);
  if (was < ASK && now >= ASK) { const R = ROADS[id], why = R.power && !R.has(c) ? refuses(c, R.power) : null; if (why) { t.w[id] = needWork(id) * ASK; if (queueScene(c, why === "fate" ? "road:shut" : "road:full", { id })) { if (why === "fate") t.shut[id] = 1; return true; } } else if (R.power) t.past = { ...(t.past || {}), [R.power]: 1 }; }
  if (now >= 0.42 && now < 0.98) conflictNow(c, id);
  const at = stepOf(c, id); if (at > before) { for (let i = before + 1; i <= at; i++) { const S = PATHS[id].steps[i - 1]; if (S[1]) P(L, told(c, id, S[1]), "e"); if (ROADS[id].gift) ROADS[id].gift(c, L, i); } if (at >= PATHS[id].steps.length) P(L, "There is only one step left on this path. " + told(c, id, PATHS[id].trial.t) + ".", "g"); }
  else P(L, pick(["You worked on it for another season. " + (n ? "You are tired, and you have made hardly any progress." : "You have made a little progress."), "You went on with it: " + told(c, id, PATHS[id].steps[before][0].replace(/^./, (x) => x.toLowerCase())) + ".", "You made slow progress, and wrote down what you had learned this year."]), "n"); return true;
}
/* the last thing. Power is asked for first, because this is where people die of not having it */
export const needPower = (id) => ROADS[id].pw || Kof(id).pw;
export const strongEnough = (c, id) => power(c) >= needPower(id);
export const tried = (c, id) => look(c).last[id] === c.year;
/* how many times somebody may face a trial. After the last one it is over for them, and what they wrote down is worth one more
   try to whoever comes next. The Gates and the Mangekyo never run out: nobody is judging those */
export const goes = (c, id) => { const n = ROADS[id].goes === undefined ? Kof(id).goes : ROADS[id].goes; return n ? n + (look(c).notes[id] ? 1 : 0) : 0; };
export const left = (c, id) => { const n = goes(c, id); return n ? Math.max(tried(c, id) ? 0 : 1, n - (look(c).tries[id] || 0)) : Infinity; };
export const wayOf = (id, w) => PATHS[id].trial.ways.find((x) => x[0] === w);
/* how much Destiny leans on a trial, a point at a time from the middle: more for the stronger ones, and not at all for the Gates */
const LEANS = { craft: 0.06, hard: 0.16, rare: 0.22, legend: 0.24, age: 0.3 };
export const fated = (c, id) => (ROADS[id].power === "gates" ? 0 : (destinyOf(c) - 50) * LEANS[ROADS[id].k]);
export function trialOdds(c, id, w) { const W = wayOf(id, w), K = Kof(id); if (id === "mangekyo") return ask("mangekyoOdds", c, look(c).tries[id] || 0, W[4] + Math.max(-6, Math.min(8, ((c.stats[W[3]] || 0) - K.pw) * 0.2)) + fated(c, id) * 0.5, w); /* what you have lived through: systems/eyeHeart.js */ return Math.round(cl(K.odds - (ROADS[id].stern || 0) + (id === "beast" ? ask("sealHand", c) || 0 : 0) + (look(c).tries[id] || 0) * (ROADS[id].step || K.step) * (1 + 0.6 * grit(c)) + fated(c, id) + W[4] + Math.max(-8, Math.min(10, ((c.stats[W[3]] || 0) - K.pw) * 0.3)), 4, 92)); }
/* nobody faces a trial for something they could not hold: the page says so before the years of work, and before the trial */
export const noRoom = (c, id) => { const p = (ROADS[id] || {}).power; return !!(p && !ROADS[id].has(c) && refuses(c, p) === "full"); };
export function wayBlock(c, id, w) { if (noRoom(c, id)) return "You cannot carry another great power"; if (id === "mangekyo" && w === "loss" && !(c.lostSomeone > 0)) return "You have not lost anybody like that"; if (id === "mangekyo" && w === "betray" && !(c.rogue || (c.rival && (c.rival.rel || 0) < 30) || (c.team || []).concat(c.gone || []).some((p) => p && (p.rel || 0) < 20))) return "Nobody has done that to you"; return null; }
export function faceTrial(c, L, w) {
  const id = onRoad(c); if (!id || !ready(c, id) || !strongEnough(c, id) || tried(c, id) || wayBlock(c, id, w) || !spendTime(c, "own")) return false; const t = trails(c), W = wayOf(id, w), o = trialOdds(c, id, w); t.last[id] = c.year;
  if (roll(o)) { const n = PATHS[id].n; const R = ROADS[id]; if (R.power && !R.has(c) && !door(c, L, R.power)) return true; if (R.grant(c, L, w) === false) return true; if (id !== "beast") victory(c, id); /* the beast is only yours after the ritual: systems/sealing.js */ t.on = null; delete t.leads[id]; t.done[id] = c.year; if (id === "beast") { t.w.beast = 0; t.tries.beast = 0; } c.standing = cl((c.standing || 0) + 4); if (!["mangekyo", "rinnegan", "dust"].includes(id)) chron(c, { txt: c.name + ", at " + c.age + ": " + (id === "blood" ? c.kg : n.replace(/^The /, "the ")) + ".", cat: "legend", big: R.k === "age" || R.k === "legend", line: c.name }); return true; }
  t.tries[id] = (t.tries[id] || 0) + 1; const h = Math.round(W[5] * (0.6 + Math.random() * 0.5)); c.health = Math.max(4, c.health - h); P(L, told(c, id, PATHS[id].fail) + (h ? " It cost you " + h + " health." : "") + (left(c, id) < 1 ? "" : " You know more than you did, so your chances will be better next time." + (left(c, id) === 1 ? " You have one more try." : "")), "b"); if (left(c, id) < 1) { t.shut[id] = 1; t.on = null; delete t.leads[id]; queueScene(c, "road:spent", { id }) || spent(c, id); } return true;
}

/* a path walked to the end without arriving. It is not nothing */
function spent(c, id, silent) { const t = trails(c); t.on = null; delete t.leads[id]; if (!silent) t.wrote = { ...(t.wrote || {}), [id]: 1 }; c.bt = c.bt || {}; c.bt.n = (c.bt.n || 0) + 2; c.stats.int = cl(c.stats.int + 2); }

/* ---- something the family never told anybody ---- */
const HIDDEN = () => EXTRA_KG.filter((k) => k.n !== "Dust Release").concat(["Mud Release", "Magnet Release"].filter((n) => (JUTSU[n] || []).length).map((n) => ({ n, nat: n, d: n === "Mud Release" ? "Water and earth at once. The ground does what you ask." : "You can move metal without touching it.", v: n === "Mud Release" ? "iwa" : "suna", j: JUTSU[n] })));
export const kgOf = (n) => HIDDEN().find((k) => k.n === n) || null;
export function rollSecret(c) { const all = HIDDEN(), near = all.filter((k) => k.v === c.village); return pick(near.length && roll(60) ? near : all).n; }
export function secret(c) { const t = trails(c); if (t.leads.blood || t.gone.blood || !ROADS.blood.can(c) || c.age < 6) return false; const kg = t.kept0 || rollSecret(c); if (!queueScene(c, "road:secret", { id: "blood", how: pick(Object.keys(SECRETS)), kg, ...(hasTale("blood") ? { cast: causeOf(c, "blood").cast } : {}) })) return false; give(c, "blood", { kg }); return true; }
const under = { "Ice Release": "Water", "Boil Release": "Water", "Explosion Release": "Earth", "Steel Release": "Earth", "Storm Release": "Lightning", "Scorch Release": "Fire", "Crystal Release": "Earth", "Swift Release": "Wind", "Lava Release": "Fire", "Mud Release": "Earth", "Magnet Release": "Wind" };
function secretStep(c, L, i) {
  const kg = (trails(c).leads.blood || {}).kg, k = kgOf(kg); if (!k) return;
  if (i === 1) { trails(c).leads.blood.known = 1; P(L, "You found the house where your family used to live, and somebody who remembers the bloodline that they had. It is called " + kg + ". " + k.d + " Your family had it for six generations, and then it was hidden and forgotten.", "e"); }
  if (i === 2) { const n = under[kg]; if (n && !(c.natures || []).includes(n)) { c.natures = (c.natures || []).concat([n]); P(L, "The old bloodline is waking up in you. You have " + n + " Release now, although you never trained it.", "e"); } else { up(c, { con: 3, cha: 3 }); P(L, "The old bloodline is waking up in you. Your chakra has become a slightly different color.", "e"); } }
}
function bloodGrant(c, L) {
  const kg = (trails(c).leads.blood || {}).kg, k = kgOf(kg); if (!k) return false; c.kg = k.n; if (k.nat && !(c.natures || []).includes(k.nat)) c.natures = (c.natures || []).concat([k.nat]); ask("relRule", c); if (k.nat && !NC[k.nat]) NC[k.nat] = "#b47fe0"; const js = (k.j || []).slice().sort((a, b) => a[1] - b[1]); if (js[0]) learn(c, L, js[0][0]); up(c, { nin: 5, cha: 4 }); addTitle(c, k.n);
  P(L, "The bloodline of your ancestors has come back in you. You have " + k.n + ". You practiced it until it was dark.", "e"); newsItem(c, "A bloodline that was struck off the register three generations ago has been seen again. It is " + k.n + ", and the name attached to it is " + c.name + ".", "THE VILLAGES", true); return true;
}

/* some powers only open for somebody with a great destiny. It is said before the first year of work, and as a grade */
export const fateNeed = (c, id) => { const p = (ROADS[id] || {}).power, need = p ? (POWERS[p] || {}).need || 0 : 0; return need > 20 ? { need, has: destinyOf(c), ok: refuses(c, p) !== "fate" } : null; };
const say = (c, id) => { const y = Kof(id), f = fateNeed(c, id); return "It takes " + y.n.toLowerCase() + ". You can only follow one path at a time." + (f ? " It asks for Destiny " + grade(f.need) + ", and yours is " + grade(f.has) + "." : ""); };
scenes({
  "road:lead": { who: false, wide: 1, head: (c, s) => (hasTale(s.id) ? PATHS[s.id].n.toUpperCase() : "SOMETHING YOU HEARD"), t: (c, s) => (hasTale(s.id) ? causeOf(c, s.id).t : PATHS[s.id].n), line: (c, s) => (hasTale(s.id) ? causeOf(c, s.id).line : null),
    d: (c, s) => { if (!hasTale(s.id)) return PATHS[s.id].lead; const q = causeOf(c, s.id); return [q.text, q.who, "This is where the path to " + PATHS[s.id].n.replace(/^The /, "the ") + " begins. " + PATHS[s.id].d].filter(Boolean).join(" "); },
    a: (c, s) => [{ t: look(c).on ? "Follow this, and stop with “" + (PATHS[look(c).on] || {}).n + "” for now" : "Follow it", s: say(c, s.id) + " " + PATHS[s.id].price, e: (c2, L, s2) => follow(c2, L, s2.id) }, { t: "Not now", s: "It is kept under Hidden Arts.", e: (c2, L) => P(L, "You wrote the clue down. It is under Hidden Arts.", "n") }, { t: "Leave it alone", s: "You will not hear about it again in this life.", e: (c2, L, s2) => { bury(c2, s2.id); P(L, "You did not follow the clue.", "n"); } }] },
  "road:secret": { who: false, wide: 1, head: "A FAMILY SECRET", t: (c, s) => (hasTale("blood") ? causeOf(c, "blood").t : "A family secret"), line: (c, s) => (hasTale("blood") ? causeOf(c, "blood").line : null), d: (c, s) => { const q = hasTale("blood") ? causeOf(c, "blood") : null; return (q ? [q.text, q.who, "Your family had a bloodline once, and it was hidden and forgotten."].filter(Boolean).join(" ") : SECRETS[s.how][0] + " " + SECRETS[s.how][1]) + " " + (HINTS[s.kg] || ""); },
    a: (c, s) => [{ t: look(c).on ? "Follow it, and leave your other path for now" : "Follow it", s: say(c, s.id) + " It would change what you are. " + PATHS.blood.price, e: (c2, L, s2) => follow(c2, L, s2.id) }, { t: "Not now", s: "The clue is kept under Hidden Arts.", e: (c2, L) => P(L, "You put it back where it was. The clue is under Hidden Arts.", "n") }, { t: "Leave it buried", s: "It will not come up again in this life. Your children may find it.", e: (c2, L, s2) => { bury(c2, s2.id); P(L, "You left the family secret alone and did not tell anybody.", "n"); } }] },
  "road:shut": { who: false, head: "THE ROAD ENDS", t: (c, s) => PATHS[s.id].n, d: (c, s) => PATHS[s.id].shut || "You cannot get this power in this life. It is decided at birth, and nothing that you do can change it. What you have learned on the way stays with you.",
    a: (c, s) => [{ t: "Write down everything you have learned", s: "Whoever comes after you in the family starts further along.", e: (c2, L, s2) => { const t = trails(c2); t.wrote = { ...(t.wrote || {}), [s2.id]: 1 }; t.on = null; delete t.leads[s2.id]; c2.stats.int = cl(c2.stats.int + 3); P(L, "You filled two books with what you have learned, for somebody in your family who wants to go on with it.", "g"); } }, { t: "Keep what it taught you", s: "Two breakthroughs, for the years you put in.", e: (c2, L, s2) => { const t = trails(c2); t.on = null; delete t.leads[s2.id]; c2.bt = c2.bt || {}; c2.bt.n = (c2.bt.n || 0) + 2; c2.health = cl(c2.health + 6); P(L, "You went home, stronger than when you had left. Two breakthroughs.", "n"); } }] },
  "road:spent": { who: false, head: "THE LAST TIME", t: (c, s) => PATHS[s.id].n, d: (c, s) => "You have failed, and nobody will let you try again. You still know more about it than almost anybody else.",
    a: () => [{ t: "Write all of it down", s: "Whoever comes after you starts further along, and gets one more try than you did. Two breakthroughs.", e: (c2, L, s2) => { spent(c2, s2.id); P(L, "You filled three books with what you have learned. The longest one is about your mistakes. Two breakthroughs.", "g"); } }, { t: "Teach what you can to somebody young", s: "Standing goes up, and two breakthroughs. Nothing is written down.", e: (c2, L, s2) => { spent(c2, s2.id, true); c2.standing = cl((c2.standing || 0) + 8); P(L, "You taught eleven children the first exercises, in the yard behind the Academy. Two breakthroughs.", "g"); } }] },
  "road:full": { who: false, head: "NO MORE ROOM", t: (c, s) => PATHS[s.id].n, d: () => "You have reached the end of this path, but your body cannot carry any more power than it already does. As long as you keep what you have, there is no room for this.",
    a: () => [{ t: "Stop here, and keep what you have", s: "The work is kept, in case that changes.", e: (c2, L) => { trails(c2).on = null; P(L, "You stopped there, and kept the powers that you have.", "n"); } }, { t: "Write it down for whoever is next", s: "Whoever comes after you in the family starts further along.", e: (c2, L, s2) => { const t = trails(c2); t.wrote = { ...(t.wrote || {}), [s2.id]: 1 }; t.on = null; c2.stats.int = cl(c2.stats.int + 2); P(L, "You filled two books with what you have learned, for somebody in your family who wants to go on with it.", "g"); } }] },
});

/* Something happens that brings somebody closer to a power than a year of practice would. With little destiny it is one year in five, with a great one it is every second year */
provide("sagaPush", (c, id0, n) => { const t = trails(c), id = t.on && (t.on === id0 || (id0 === "gates" && t.on === "gates7")) ? t.on : id0; if (!ROADS[id] || !t.leads[id]) return; t.w[id] = Math.min(needWork(id) * 0.985, (t.w[id] || 0) + needWork(id) * n); });
provide("roadHas", (c, id) => (id === "beast" ? !!c.beast : !!(ROADS[id] && ROADS[id].has(c))));
const PUSH = ["You wanted to give up this year. Then you thought of why you had begun: “{vow}.” You trained through a whole night, and learned more in it than in the year before.", "You were in a fight that you were losing, and for one second you could do it: {pn}. You do not know how. It was enough to win.", "You dreamed of it every night for a month. When you tried it in the morning, it was much easier than before.", "{T} watched you practice, and stopped you, and changed one single thing. Since that day it has been going better.", "{L} asked you to show what you have learned. You had not noticed yourself how far you had come."];
function push(c, L) { const id = onRoad(c); if (!id || ready(c, id) || c.pushY === c.year || !hasTale(id)) return; if (Math.random() > 0.12 + destinyOf(c) / 260) return; c.pushY = c.year; const was = stepOf(c, id); ask("sagaPush", c, id, 0.05 + destinyOf(c) / 2000); P(L, told(c, id, pick(PUSH).replace("{pn}", PATHS[id].n.replace(/^The /, "the ").replace(/^A /, "a "))), "g"); if ((look(c).w[id] || 0) / needWork(id) >= 0.42) conflictNow(c, id); return was; }
/* once a year: something might reach you by itself */
onYear("paths", (c, L) => {
  if (c.watching || c.alive === false || c.canonId || c.age < 6) return; const t = trails(c); if (t.on && (ROADS[t.on] === undefined || ROADS[t.on].has(c))) t.on = null;
  /* a path somebody was already well along in an older version is not asked about again */
  Object.keys(t.w).forEach((id) => { const R = ROADS[id]; if (R && R.power && !t.shut[id] && t.w[id] >= needWork(id) * 0.5 && !(t.past || {})[R.power]) t.past = { ...(t.past || {}), [R.power]: 1 }; });
  push(c, L);
  if ((c.scenes || []).length >= 2) return;
  if (c.age >= 8 && c.age <= 40 && ROADS.blood.can(c) && !t.leads.blood && !t.gone.blood && Math.random() < 0.006 * (t.kept0 ? 6 : 1)) { if (secret(c)) return; }
  const ids = Object.keys(ROADS).filter((id) => id !== "blood" && possible(c, id)).sort(() => Math.random() - 0.5);
  for (const id of ids) if (Math.random() < Math.min(0.9, Kof(id).luck * lucky(c) * (ROADS[id].near ? ROADS[id].near(c) : 1) * (t.notes[id] ? 14 : 1) * 0.6)) { if (lead(c, id)) return; }
});
/* what is written down goes to whoever is next. Trail of Notes makes sure of it */
onHeir("paths", (old, nc) => {
  const t = look(old); delete nc.trails; const N = trails(nc), lv = (old.bequest || {}).trail || 0; Object.keys(ROADS).forEach((id) => { if (id === "blood") return; const part = Math.min(1, (t.w[id] || 0) / needWork(id)); if (part < 0.2 && !t.done[id]) return; const wrote = (t.wrote || {})[id]; const v = (wrote ? 0.12 : 0) + 0.15 * lv; if (v > 0) N.notes[id] = Math.round(Math.min(0.5, v) * 100) / 100; });
  Object.keys(t.notes || {}).forEach((id) => { if (!N.notes[id] && lv) N.notes[id] = 0.1 * lv; }); const kept = t.kept || (t.leads.blood && !old.kg && t.leads.blood.kg); if (kept && !nc.kg) N.kept0 = kept;
});
/* a character from before there were paths: what they had already tried counts */
export function oldTries(c) { if (c.trails) return; const t = trails(c), old = c.tries || {}; const put = (id, n) => { if (n > 0 && ROADS[id].can(c) && !ROADS[id].has(c)) { t.leads[id] = { y: c.year }; t.w[id] = Math.min(needWork(id) * 0.8, n * 2); t.tries[id] = Math.min(4, n); } }; put("sage", old.sage || 0); put("gates", (old.gate0 || 0) + (old.gate1 || 0) + (old.gate2 || 0) + (old.gate3 || 0)); put("gates7", (old.gate4 || 0) + (old.gate5 || 0) + (old.gate6 || 0)); put("dust", old.tota || c.totaTries || 0); if (eye(c).t === "Byakugan") put("tenseigan", old.eye || 0); else put("rinnegan", (old.eye || 0) + (c.senjuCells ? 3 : 0));
  if ((c.gates || 0) > 0 && c.gates < 4 && !t.leads.gates) { t.leads.gates = { y: c.year }; t.w.gates = Math.max(t.w.gates || 0, (c.gates / 3) * needWork("gates")); } if (c.gates >= 4 && c.gates < 7 && !t.leads.gates7) { t.leads.gates7 = { y: c.year }; t.w.gates7 = Math.max(t.w.gates7 || 0, ((c.gates - 4) / 3) * needWork("gates7")); } }
/* a death seen with these eyes: the path opens, and a good part of it is already behind you */
provide("mangekyoLoss", (c) => { const t = trails(c); if (!t.leads.mangekyo) lead(c, "mangekyo"); if (t.leads.mangekyo) t.w.mangekyo = Math.max(t.w.mangekyo || 0, 0.4 * needWork("mangekyo")); });
provide("lead", lead); provide("couldHear", (c) => { const l = Object.keys(ROADS).filter((id) => id !== "blood" && ROADS[id].k !== "age" && possible(c, id)); return l.length ? pick(l) : null; }); provide("oldTries", oldTries); provide("secret", secret);
export { THEMES, PATHS, capacity, hasTime };
