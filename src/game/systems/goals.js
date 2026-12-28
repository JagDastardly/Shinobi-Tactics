/* Clan goals (data/goals.js). What has been done belongs to the family, and goes on in the next life.
     c.goal = { id, way: which of the WAYS a clan without a goal of its own has chosen, step, put, by: { step: name }, tries, got: [skills], sum: { … }, eased, done, life } */
import { fromStore } from "../core/american.js";
import { P, cl, money, pick, roll } from "../core/helpers.js";
import { MOVES } from "../data/jutsu.js";
import { WHO } from "../data/who.js";
import { GOALS, WAYS } from "../data/goals.js";
import { note } from "../core/facts.js";
import { chron } from "../world/chronicle.js";
import { ledger, spendPoints } from "./nature.js";
import { gain } from "./strength.js";
import { hasTime, spendTime } from "../core/time.js";
import { onHeir, onYear } from "./registry.js";

export const hasClan = (c) => !!c.clan && c.clan !== "Civilian-born" && c.clan !== "Otsutsuki";
/* finished goals open something for later lives, whoever they belong to */
const OPEN = "shinobiLife.openings.v1"; let mem = {};
export function openings() { try { const v = fromStore(localStorage.getItem(OPEN) || "null"); if (v && typeof v === "object") return v; } catch (e) { /* a private window */ } return mem; }
export function openFor(id, by, y) { mem = { ...openings(), [id]: { by, y } }; try { localStorage.setItem(OPEN, JSON.stringify(mem)); } catch (e) { /* kept while the page is open */ } }

export function goalOf(c) { if (!hasClan(c)) return null; const G = c.goal || {}; const own = !c.myClan && GOALS[c.clan]; const D = own || WAYS[G.way]; return D ? { D, G, id: own ? c.clan : "way:" + G.way } : { D: null, G, id: null }; }
export const ready = (c) => { if (!c.goal) c.goal = { step: 0, put: 0, by: {}, got: [], sum: {} }; return c.goal; };
export function chooseWay(c, L, k) { if (!WAYS[k] || (c.goal || {}).way) return false; const G = ready(c); G.way = k; G.step = 0; P(L, "You have decided what the " + c.clan + " should be known for. The goal of the clan: " + WAYS[k].n.charAt(0).toLowerCase() + WAYS[k].n.slice(1) + ".", "e"); return true; }
export const stepOf = (c) => { const g = goalOf(c); return g && g.D && !g.G.done ? g.D.steps[g.G.step || 0] || null : null; };
/* [how far, how much] of the step you are on */
export function farOf(c) { const g = goalOf(c), s = stepOf(c); if (!s) return null; if (s.when) { const [a, b] = s.when(c, g.G); return [Math.min(a, b), b]; } return [g.G.put || 0, (s.work || s.odds).need]; }
export const chanceNow = (c) => { const g = goalOf(c), s = stepOf(c); return s && s.odds ? Math.round(s.odds.ch(c, g.G)) : null; };
export function stepBlock(c) {
  const g = goalOf(c), s = stepOf(c); if (!s || s.when) return null; const W = s.work || s.odds; if (c.age < 14) return "From fourteen years old"; if (c.rogue) return "You have left the clan behind"; if (s.life && g.G.life === c.name + c.birthYear) return "Somebody else in the family has to do this one"; const no = s.no && s.no(c); if (no) return no;
  if (g.G.y === c.year) return "Once a year"; if (W.pay && c.ryo < W.pay) return "You need " + money(W.pay); if (W.health && c.health < W.health + 15) return "You are not healthy enough"; if (W.cost && !hasTime(c, W.cost)) return { own: "No Training actions left", people: "No time for people left", duty: "No Duty actions left" }[W.cost]; return null;
}
function finish(c, L) {
  const g = goalOf(c), G = g.G, D = g.D, s = D.steps[G.step || 0]; G.by = { ...(G.by || {}), [G.step || 0]: c.name }; if (s.life) G.life = c.name + c.birthYear; G.step = (G.step || 0) + 1; G.put = 0; G.tries = 0; c.goalSteps = (c.goalSteps || 0) + 1; c.clanStanding = cl((c.clanStanding || 0) + 8); gain(c, L, "name", 6);
  note(c, "goal", { what: s.t }); P(L, "Your clan has finished a step of its goal: " + s.t.charAt(0).toLowerCase() + s.t.slice(1) + ". " + (G.step < D.steps.length ? "The next one is: " + D.steps[G.step].t.charAt(0).toLowerCase() + D.steps[G.step].t.slice(1) + "." : ""), "e");
  if (G.step >= D.steps.length) { G.done = c.year; if (D.gift) D.gift(c, L); openFor(g.id, c.name, c.year); if (D.title) c.titles = (c.titles || []).concat(D.title.replace(/^of/, "Of")); const all = [...new Set(Object.values(G.by))]; const t = D.end(c); P(L, t + (all.length > 1 ? " It took " + all.length + " of you: " + all.join(", ") + "." : ""), "e"); chron(c, { cat: "people", big: true, line: c.name, txt: "The " + c.clan + " have reached their goal: " + D.n.charAt(0).toLowerCase() + D.n.slice(1) + ". " + t }); }
}
export function workGoal(c, L) {
  if (stepBlock(c)) return false; const s = stepOf(c); if (!s || s.when) return false; const G = ready(c), W = s.work || s.odds; if (W.cost && !(c.cheats && c.cheats.infActions)) spendTime(c, W.cost); if (W.pay) c.ryo -= W.pay; if (W.health) c.health = cl(c.health - W.health, 5); G.y = c.year;
  if (s.work) { G.put = (G.put || 0) + 1; P(L, W.say(c), "g"); } else { const ok = roll(chanceNow(c)); G.tries = (G.tries || 0) + 1; if (ok) G.put = (G.put || 0) + 1; P(L, ok ? W.win(c, G.put) : W.lose(c), ok ? "e" : "n"); }
  if ((G.put || 0) >= W.need) finish(c, L); return true;
}
/* one legacy point counts as one year of it, once a year */
export const pointBlock = (c) => { const s = stepOf(c), G = c.goal || {}; return !s || s.when ? "This step cannot be paid for" : s.life ? "This one has to be earned" : G.py === c.year ? "Once a year" : ledger().n < 1 ? "You have no legacy points" : null; };
export function pointGoal(c, L) { if (pointBlock(c)) return false; const G = ready(c), s = stepOf(c); if (!spendPoints(1, "goal:" + c.name + c.birthYear + c.year)) return false; G.py = c.year; G.put = (G.put || 0) + 1; P(L, "What your family has done in earlier lives helped the clan with its goal this year.", "g"); if (G.put >= (s.work || s.odds).need) finish(c, L); return true; }
export function lookGoal(c, L) { if (!hasClan(c) || c.alive === false || c.age < 10) return; const G = ready(c); ((c.keep || {}).people || []).forEach((p) => { if (p.stat && !(G.got || []).includes(p.stat)) G.got = (G.got || []).concat(p.stat); }); for (let i = 0; i < 5; i++) { const s = stepOf(c); if (!s || !s.when) return; const [a, b] = s.when(c, G); if (a < b) return; finish(c, L); } }
onYear("the clan's goal", (c, L) => { if (!c.watching) lookGoal(c, L); });
/* what a goal that the clan has chosen itself gives every heir, once it has been reached */
const GIFTS = {
  fighters(nc) { nc.stats.str = cl(nc.stats.str + 4); if (!nc.jutsu.includes("Leaf Whirlwind")) nc.jutsu.push("Leaf Whirlwind"); },
  teachers(nc) { ["int", "con"].forEach((k) => { nc.stats[k] = cl(nc.stats[k] + 4); }); },
  helpers(nc) { nc.standing = cl((nc.standing || 0) + 10); },
  makers(nc, old) { const l = (old.jutsu || []).filter((n) => MOVES[n] && MOVES[n].tier <= 3 && MOVES[n].pow > 0 && !(WHO[n] || {}).only && !nc.jutsu.includes(n)); if (l.length) nc.jutsu.push(pick(l)); },
};
onHeir("the clan's goal", (old, nc) => {
  if (!hasClan(old) || nc.clan !== old.clan) { nc.goal = null; return; } const G = JSON.parse(JSON.stringify(old.goal || { step: 0, put: 0, by: {}, got: [], sum: {} })), s = (G.sum = G.sum || {});
  s.wins = (s.wins || 0) + (old.wins || 0); s.solved = (s.solved || 0) + (old.solved || 0); s.taught = (s.taught || 0) + (old.formerStudents || []).length + (old.kids || []).filter((k) => (k.trained || 0) >= 3).length; G.eased = (G.eased || 0) + ((old.keep || {}).eased || 0); G.y = null; G.py = null; nc.goal = G; nc.goalSteps = 0;
  if (G.done && G.way && GIFTS[G.way]) GIFTS[G.way](nc, old);
  if (G.done && nc.keep) { if (nc.clan === "Inuzuka") nc.keep.talks = G.done; if (nc.clan === "Akimichi") nc.keep.safe = G.done; if (nc.clan === "Hyuga") { nc.keep.free = G.done; nc.keep.sealed = false; } }
});
