/* Children, before they are yours to play. Blood gives them a start (childOf in systems/nature.js, fixed the day
   they are born). What you do with them moves it: four steps in a childhood and no more, so that nobody can be
   raised into something they are not. How you teach them leaves a mark of its own: systems/teaching.js. */
import { aheadOf, mostAt, shareAt, skillAt, talentOf } from "../core/grown.js";
import { P, cl, money, power, rr } from "../core/helpers.js";
import { grade, gradeIdx } from "../core/grades.js";
import { KEYS, aptOf, fxOf } from "../core/growth.js";
import { APT, TRAITS } from "../data/gifts.js";
import { WAYS } from "../data/teaching.js";
import { F, bond } from "./arcs.js";
import { STAT_N, childOf } from "./nature.js";
import { ask, onHeir, onYear, provide } from "./registry.js";

/* How strong somebody can be at their age, however hard they are taught: a clever child is still a child. What they were
   born with, and who is teaching them, moves it a little */
/* the whole of what a child could come to, and how much of it they can have by now. Most clan children come to about A. What moves
   it: what they were born with, a clan around them, a strong parent to learn from, and a little that nobody can account for */
export function kidPrime(c, k) { const g = k.gift || { apt: {}, traits: [] }, apt = Object.values(g.apt || {}).reduce((s, n) => s + Math.max(0, n), 0), born = (g.traits || []).some((t) => (t.id || t) === "prodigy"), clan = c.clan && c.clan !== "Civilian-born"; return Math.min(95, 43 + 15 * talentOf(k) + Math.min(13, apt * 2.6) + (born ? 12 : 0) + (clan ? 4 : 0) + Math.min(5, power(c) / 18)); }
/* what the years somebody taught them are worth on top of that: about a grade for a whole childhood of it. Half of it is gone at thirty, because
   by then the others have caught up. Never more than anybody can be at that age. tools/raising.mjs measures it */
export const taughtBy = (k) => Math.round(Math.min(12, k.trained || 0) * 1.15 * (k.age < 12 ? Math.max(0, k.age) / 12 : k.age <= 18 ? 1 : Math.max(0.5, 1 - (k.age - 18) / 24)));
export const kidTop = (c, k) => { const n = aheadOf(k), base = n && k.age < 20 ? kidPrime(c, k) * shareAt(k.age + n * Math.min(1, k.age / 12)) : kidPrime(c, k) * shareAt(k.age); return Math.min(mostAt(k.age, n), Math.round(base) + taughtBy(k)); };
/* anything that makes a child stronger goes through here */
export function teachKid(c, k, n) { const top = kidTop(c, k); k.pw = Math.max(k.pw || 0, Math.min(top, (k.pw || 0) + n)); return k.pw; }
const kT = (k) => (k.gender === "f" ? "she" : "he");
export const STEPS = 4, FROM = 5, TO = 17, TUTOR = 90000;
export const upOf = (k) => (k.up = k.up || { n: 0, prog: {}, way: {} });
export const giftOf = (c, k) => { if (!k.gift && !k.relative) k.gift = childOf(c); return k.gift; };
export const learning = (c, k) => !k.dead && !k.estranged && !k.relative && k.age >= FROM && k.age <= TO;
/* why somebody cannot be taught this year */
export const cannotTeach = (c, k) => { const u = k.up || {}; return u.hid === c.year ? "Away this year" : u.sulk === c.year ? "Refuses this year" : null; };
const need = (c, key) => { const w = key.split(":")[0], id = key.slice(w.length + 1); if (w === "step") return Math.max(1, (ask("stepYears", id) || 2) - (fxOf(c).raise > 0 ? 1 : 0) + (c.teach && WAYS[c.teach] ? Math.min(0, WAYS[c.teach].need) : 0)); const good = fxOf(c).raise > 0 ? 1 : 0; return Math.max(1, (w === "teach" ? (gradeIdx(c.stats[id] || 0) >= 5 ? 2 : 3) : 3) - good + (c.teach && WAYS[c.teach] ? WAYS[c.teach].need : 0)); };
export const progress = (c, k, key) => [upOf(k).prog[key] || 0, need(c, key)];
/* everything you could do with this one, this year */
export function lessons(c, k) {
  if (!learning(c, k)) return []; const g = giftOf(c, k), u = upOf(k), done = u.n >= STEPS, out = []; const w = F(k);
  out.push({ key: "train:all", own: 1, n: "Train together", d: (k.pw || 0) >= kidTop(c, k) + 1 ? "Nobody could be much stronger at " + k.age + ". It will still help when " + w + " is older." : "Makes " + w + " stronger this year, more than any other lesson." });
  if (!done) {
    KEYS.slice().sort((a, b) => (c.stats[b] || 0) - (c.stats[a] || 0)).slice(0, 4).filter((s) => (g.apt[s] || 0) < 2).forEach((s) => out.push({ key: "teach:" + s, n: "Teach " + w + " your " + STAT_N[s].toLowerCase(), d: "Aptitude: " + APT[g.apt[s] || 0][0] + ". When you are done it goes up by one step." }));
    g.traits.forEach((t) => { const D = TRAITS[t.id]; if (!D) return; if (D.kind === "flaw") out.push({ key: "mend:" + t.id, n: "Work on it together: " + D.n.toLowerCase(), d: t.lv > 0 ? "It will affect them less." : "It may go away completely." }); else if (t.lv < 2) out.push({ key: "bring:" + t.id, n: "Bring it on: " + D.n.toLowerCase(), d: "It will grow stronger." }); });
  }
  /* a step of a tree that you know yourself. It is not one of the four, and they can do it before they are ever on the road */
  if (k.age >= 9) (ask("stepsToTeach", c, k) || []).slice(0, 4).forEach((x) => out.push({ key: "step:" + x.id, n: "Teach " + w + " " + x.n, d: x.d }));
  return out;
}
function step(c, L, k, key) {
  const g = giftOf(c, k), u = upOf(k), i = key.indexOf(":"), w = key.slice(0, i), id = key.slice(i + 1); if (w === "step") { delete u.prog[key]; k.steps = (k.steps || []).concat([id]); P(L, F(k) + " has learned " + (ask("stepName", id) || id) + " from you.", "e"); return; } u.n += 1; delete u.prog[key]; const nm = F(k); if (c.teach === "test") k.bond = cl((k.bond || 60) + 14);
  if (w === "teach") { g.apt[id] = Math.min(2, (g.apt[id] || 0) + 1); if (!g.apt[id]) delete g.apt[id]; P(L, nm + " has made real progress this year. " + STAT_N[id] + ": " + APT[g.apt[id] || 0][0].toLowerCase() + ". You praised " + nm + " for it.", "e"); return; }
  const t = g.traits.find((x) => x.id === id); if (!t) return; const n = TRAITS[id].n;
  if (w === "bring") { t.lv = Math.min(2, t.lv + 1); P(L, n + ". In " + nm + " it has become stronger than it ever was in you.", "e"); return; }
  if (t.lv > 0) { t.lv -= 1; P(L, n + ". It affects " + nm + " less than it did a year ago.", "g"); } else { g.traits = g.traits.filter((x) => x !== t); P(L, n + ". It is gone, and " + nm + " is glad about it.", "e"); }
}
/* tutor: money in place of a year of you */
export function lesson(c, L, i, key, tutor) {
  const k = c.kids[i]; if (!k || !learning(c, k)) return false; const u = upOf(k); if (cannotTeach(c, k) && (!tutor || u.hid === c.year)) return false; if (!tutor && u.last === c.year || tutor && u.paid === c.year || tutor && c.ryo < TUTOR) return false;
  const all = key === "train:all", was = k.pw || 0; if (tutor && all || !lessons(c, k).some((x) => x.key === key)) return false;
  if (tutor) { c.ryo -= TUTOR; u.paid = c.year; } else { u.last = c.year; k.trained = (k.trained || 0) + 1; if (c.teach !== "test") k.bond = cl((k.bond || 60) + rr(3, 7)); teachKid(c, k, rr(3, 6) + (all ? 2 + Math.round(power(c) / 30) : 0)); }
  const up = tutor ? "" : k.pw > was ? " " + F(k) + " got stronger this year" + (gradeIdx(k.pw) > gradeIdx(was) ? ", and is " + grade(k.pw) + " now." : ".") : " " + F(k) + " is as strong as " + kT(k) + " can be at " + k.age + ", and will profit from it later.";
  if (all) { P(L, "You trained together with " + F(k) + " the whole year." + up, "g"); return true; }
  if (key.startsWith("teach:")) { const id = key.slice(6); u.did = { ...(u.did || {}), [id]: ((u.did || {})[id] || 0) + 1 }; }
  u.prog[key] = (u.prog[key] || 0) + 1; const [n, of] = progress(c, k, key);
  if (n >= of) step(c, L, k, key); else P(L, tutor ? money(TUTOR) + " for a private teacher. " + F(k) + " goes there twice a week." : key.startsWith("mend") ? "You and " + F(k) + " have been working on it all year, and there is some progress." + up : "You practiced every morning with " + F(k) + "." + up, "g");
  return true;
}
export function together(c, L, i) { const k = c.kids[i]; if (!k || k.dead) return; bond(k, rr(9, 15)); k.close = (k.close || 0) + 1; c.health = cl(c.health + 3); P(L, ["You and " + F(k) + " walked up the hill above the village and stayed until it was dark. You did not train, and it was a good day.", F(k) + " beat you at cards all evening.", "You repaired the garden gate together with " + F(k) + "."][(k.close + c.year) % 3], "g"); }

onYear("raising", (c, L) => {
  if (c.watching) return; 
  (c.kids || []).forEach((k) => {
    if (k.dead) return; { const top = kidTop(c, k); if ((k.pw || 0) > top + 4) k.pw = top; if ((k.trained || 0) > Math.max(0, k.age - 4)) k.trained = Math.max(0, k.age - 4); } if (k.relative) return;
    const g = giftOf(c, k); if (k.age === 5 && !k.told) { k.told = 1; const t = g.traits.map((q) => TRAITS[q.id].n); if (t.length) P(L, F(k) + " is five now, and people have noticed a talent: " + t.join(", ").toLowerCase() + ".", "n"); }
  });
});
/* what goes with them when you play on. The rest of a child's gifts pass in systems/nature.js */
onHeir("raising", (old, nc) => {
  const k = (old.kids || []).find((q) => q.name === nc.name); if (!k || k.relative) return;
  if ((k.bond || 0) >= 80 && !k.estranged) { nc.bt.n += 1; nc.health = cl(nc.health + 5); }
  if (k.gift && k.gift.half) nc.kin = { ...(nc.kin || {}), half: k.gift.half }; void aptOf;
  /* they are best at what they were taught */
  Object.entries((k.up || {}).did || {}).forEach(([id, n]) => { if (typeof nc.stats[id] === "number") nc.stats[id] = Math.max(nc.stats[id], Math.min(skillAt(nc.age, aheadOf(nc)), nc.stats[id] + Math.min(9, n * 2))); });
});
provide("teachKid", teachKid);
