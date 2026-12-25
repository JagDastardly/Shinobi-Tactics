/* Children, before they are yours to play. Blood gives them a start (childOf in systems/nature.js, fixed the day
   they are born). What you do with them moves it: four steps in a childhood and no more, so that nobody can be
   raised into something they are not. How you raise them leaves a mark of its own. */
import { aheadOf, mostAt, shareAt, talentOf } from "../core/grown.js";
import { P, cl, money, power, rr } from "../core/helpers.js";
import { gradeIdx } from "../core/grades.js";
import { KEYS, aptOf, fxOf } from "../core/growth.js";
import { APT, TRAITS } from "../data/gifts.js";
import { F, bond } from "./arcs.js";
import { STAT_N, childOf } from "./nature.js";
import { onHeir, onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

/* How strong somebody can be at their age, however hard they are taught: a clever child is still a child. What they were
   born with, and who is teaching them, moves it a little */
/* the whole of what a child could come to, and how much of it they can have by now. Most clan children come to about A. What moves
   it: what they were born with, a clan around them, a strong parent to learn from, and a little that nobody can account for */
export function kidPrime(c, k) { const g = k.gift || { apt: {}, traits: [] }, apt = Object.values(g.apt || {}).reduce((s, n) => s + Math.max(0, n), 0), born = (g.traits || []).some((t) => (t.id || t) === "prodigy"), clan = c.clan && c.clan !== "Civilian-born"; return Math.min(95, 43 + 15 * talentOf(k) + Math.min(13, apt * 2.6) + (born ? 12 : 0) + (clan ? 4 : 0) + Math.min(5, power(c) / 18)); }
export const kidTop = (c, k) => { const n = aheadOf(k); return n && k.age < 20 ? Math.min(mostAt(k.age, n), Math.round(kidPrime(c, k) * shareAt(k.age + n * Math.min(1, k.age / 12)))) : Math.round(kidPrime(c, k) * shareAt(k.age)); };
/* anything that makes a child stronger goes through here */
export function teachKid(c, k, n) { const top = kidTop(c, k); k.pw = Math.max(k.pw || 0, Math.min(top, (k.pw || 0) + n)); return k.pw; }
export const STEPS = 4, FROM = 5, TO = 17, TUTOR = 90000;
export const upOf = (k) => (k.up = k.up || { n: 0, prog: {}, way: {} });
export const giftOf = (c, k) => { if (!k.gift && !k.relative) k.gift = childOf(c); return k.gift; };
export const learning = (c, k) => !k.dead && !k.estranged && !k.relative && k.age >= FROM && k.age <= TO;
const need = (c, key) => { const [w, id] = key.split(":"); const good = fxOf(c).raise > 0 ? 1 : 0; return Math.max(1, (w === "teach" ? (gradeIdx(c.stats[id] || 0) >= 5 ? 2 : 3) : 3) - good); };
export const progress = (c, k, key) => [upOf(k).prog[key] || 0, need(c, key)];
/* everything you could do with this one, this year */
export function lessons(c, k) {
  if (!learning(c, k)) return []; const g = giftOf(c, k), u = upOf(k), done = u.n >= STEPS, out = []; const w = F(k);
  if (!done) {
    KEYS.slice().sort((a, b) => (c.stats[b] || 0) - (c.stats[a] || 0)).slice(0, 4).filter((s) => (g.apt[s] || 0) < 2).forEach((s) => out.push({ key: "teach:" + s, n: "Teach " + w + " your " + STAT_N[s].toLowerCase(), d: "Aptitude: " + APT[g.apt[s] || 0][0] + ". A step up when it takes." }));
    g.traits.forEach((t) => { const D = TRAITS[t.id]; if (!D) return; if (D.kind === "flaw") out.push({ key: "mend:" + t.id, n: "Work on it together: " + D.n.toLowerCase(), d: t.lv > 0 ? "It will have less of a hold." : "It may go for good." }); else if (t.lv < 2) out.push({ key: "bring:" + t.id, n: "Bring it on: " + D.n.toLowerCase(), d: "It will grow stronger." }); });
  }
  return out;
}
function step(c, L, k, key) {
  const g = giftOf(c, k), u = upOf(k), [w, id] = key.split(":"); u.n += 1; delete u.prog[key]; const nm = F(k);
  if (w === "teach") { g.apt[id] = Math.min(2, (g.apt[id] || 0) + 1); if (!g.apt[id]) delete g.apt[id]; P(L, nm + " has it now. " + STAT_N[id] + ": " + APT[g.apt[id] || 0][0].toLowerCase() + ". You did not say anything, and " + nm + " saw your face.", "e"); return; }
  const t = g.traits.find((x) => x.id === id); if (!t) return; const n = TRAITS[id].n;
  if (w === "bring") { t.lv = Math.min(2, t.lv + 1); P(L, n + ". In " + nm + " it has gone past what you were born with, and it is still going.", "e"); return; }
  if (t.lv > 0) { t.lv -= 1; P(L, n + ". It has less of a hold on " + nm + " than it did. Neither of you has said so out loud.", "g"); } else { g.traits = g.traits.filter((x) => x !== t); P(L, n + ": not any more. " + nm + " noticed about a month after you did.", "e"); }
}
/* tutor: money in place of a year of you */
export function lesson(c, L, i, key, tutor) {
  const k = c.kids[i]; if (!k || !learning(c, k)) return false; const u = upOf(k); if (!tutor && u.last === c.year || tutor && u.paid === c.year || tutor && c.ryo < TUTOR) return false;
  const was = [k.gift && JSON.stringify(k.gift)]; void was; if (!lessons(c, k).some((x) => x.key === key)) return false;
  if (tutor) { c.ryo -= TUTOR; u.paid = c.year; } else { u.last = c.year; k.trained = (k.trained || 0) + 1; k.bond = cl((k.bond || 60) + rr(3, 7)); teachKid(c, k, rr(3, 6)); }
  u.prog[key] = (u.prog[key] || 0) + 1; const [n, of] = progress(c, k, key);
  if (n >= of) step(c, L, k, key); else P(L, tutor ? money(TUTOR) + " for somebody who knows how to teach it. " + F(k) + " says they smell of ink." : key.startsWith("mend") ? "You and " + F(k) + " worked at it all year, mostly by not calling it that." : "A year of early mornings with " + F(k) + ". It is starting to go in.", "g");
  return true;
}
export function together(c, L, i) { const k = c.kids[i]; if (!k || k.dead) return; bond(k, rr(9, 15)); k.close = (k.close || 0) + 1; c.health = cl(c.health + 3); P(L, ["You and " + F(k) + " went up the hill to look at the village, and stayed until the lamps were lit. Nothing was taught.", F(k) + " beat you at cards, fairly, and then unfairly.", "You mended the gate with " + F(k) + ". It still sticks. You both like it better now."][(k.close + c.year) % 3], "g"); }

/* ---- the three questions ---- */
const way = (k, w) => { const u = upOf(k); u.way[w] = (u.way[w] || 0) + 1; };
const kT = (k) => (k.gender === "f" ? "she" : "he"), kM = (k) => (k.gender === "f" ? "her" : "him"), kR = (k) => (k.gender === "f" ? "her" : "his");
scenes({
  "kid:fell": { head: "YOUR CHILD", t: (c, s, p) => F(p) + " fell off the roof", d: (c, s, p) => "It was the low roof. " + F(p) + " is " + p.age + ", and was practising landing. Nothing is broken. " + F(p) + " is lying in the bean plants, looking at you, waiting to find out from your face whether this is a disaster.",
    a: (c, s, p) => [{ t: "“Again. Bend your knees.”", s: "Raised hard", e: (c2, L, s2, q) => { way(q, "hard"); bond(q, 2); teachKid(c2, q, 3); P(L, F(q) + " went back up. It took eleven tries. " + F(q) + " counted them out loud.", "g"); } }, { t: "Sit down in the beans too", s: "Raised gently", e: (c2, L, s2, q) => { way(q, "kind"); bond(q, 12); P(L, "You both looked at the sky for a while. “It is quite a high roof,” " + F(q) + " said. You agreed that it was.", "e"); } }, { t: "Draw " + kM(p) + " a picture of why it hurt", s: "Raised by books", e: (c2, L, s2, q) => { way(q, "book"); bond(q, 6); P(L, "It had arrows on it. " + F(q) + " has it pinned over the bed and has started correcting it.", "g"); } }] },
  "kid:marks": { head: "YOUR CHILD", t: "A note from the Academy", d: (c, s, p) => F(p) + " is " + p.age + ". The note is folded very small. “Hit another pupil,” it says, and then, in different ink, “who had it coming.” " + F(p) + " has not said which of those " + kT(p) + " would like to talk about.",
    a: [{ t: "“Did you win?”", s: "Raised hard", e: (c, L, s, p) => { way(p, "hard"); bond(p, 6); P(L, F(p) + " had. You explained that this was a serious matter, and then you showed " + kM(p) + " where the thumb goes.", "g"); } }, { t: "Ask what the other child had said", s: "Raised gently", e: (c, L, s, p) => { way(p, "kind"); bond(p, 11); P(L, "It was about you. " + F(p) + " had not wanted to tell you that. You walked home the long way.", "e"); } }, { t: "“What would have worked better?”", s: "Raised by books", e: (c, L, s, p) => { way(p, "book"); bond(p, 4); P(L, F(p) + " came back the next evening with a list. Two of them were very good, and one of them was illegal.", "g"); } }] },
  "kid:quit": { head: "YOUR CHILD", t: (c, s, p) => F(p) + " is thinking of stopping", d: (c, s, p) => F(p) + " is " + p.age + ", and is not the best in the class, and has found out that this is allowed. “If I stopped,” " + kT(p) + " says, looking at " + kR(p) + " hands, “would you mind?”",
    a: [{ t: "“Yes. I would.”", s: "Raised hard", e: (c, L, s, p) => { way(p, "hard"); bond(p, -4); teachKid(c, p, 6); P(L, F(p) + " nodded. " + F(p) + " was up before you the next morning, and has been every morning since.", "n"); } }, { t: "“No. Never.”", s: "Raised gently", e: (c, L, s, p) => { way(p, "kind"); bond(p, 14); P(L, F(p) + " did not stop. It is a different thing, carrying something you are allowed to put down.", "e"); } }, { t: "“Let us work out what you are the best at.”", s: "Raised by books", e: (c, L, s, p) => { way(p, "book"); bond(p, 7); P(L, "It took two months and a great deal of paper. It is not what either of you had guessed.", "g"); } }] },
});
const WAY = { hard: "raisedhard", kind: "raisedkind", book: "raisedbook" };
export const wayOf = (k) => { const w = (k.up || {}).way || {}; const top = Object.entries(w).sort((a, b) => b[1] - a[1])[0]; return top ? WAY[top[0]] : null; };
onYear("raising", (c, L) => {
  if (c.watching) return; 
  (c.kids || []).forEach((k) => {
    if (k.dead) return; { const top = kidTop(c, k); if ((k.pw || 0) > top + 4) k.pw = top; if ((k.trained || 0) > Math.max(0, k.age - 4)) k.trained = Math.max(0, k.age - 4); } if (k.relative) return; const u = upOf(k); u.seen = u.seen || [];
    const g = giftOf(c, k); if (k.age === 5 && !k.told) { k.told = 1; const t = g.traits.map((q) => TRAITS[q.id].n); if (t.length) P(L, F(k) + " is five, and it is getting obvious: " + t.join(", ").toLowerCase() + ".", "n"); }
    [["kid:fell", 7, 9], ["kid:marks", 10, 12], ["kid:quit", 13, 15]].forEach(([id, a, b]) => { if (k.age >= a && k.age <= b && !u.seen.includes(id) && queueScene(c, id, { name: k.name })) u.seen.push(id); });
  });
});
/* what goes with them when you play on. The rest of a child's gifts pass in systems/nature.js */
onHeir("raising", (old, nc) => {
  const k = (old.kids || []).find((q) => q.name === nc.name); if (!k || k.relative) return;
  const w = wayOf(k); if (w && !nc.traits.some((t) => t.id === w)) nc.traits.push({ id: w, lv: Object.values(k.up.way).some((n) => n >= 3) ? 1 : 0, xp: 0, y: 0, from: "raising" });
  if ((k.bond || 0) >= 80 && !k.estranged) { nc.bt.n += 1; nc.health = cl(nc.health + 5); }
  if (k.gift && k.gift.half) nc.kin = { ...(nc.kin || {}), half: k.gift.half }; void aptOf;
});
provide("teachKid", teachKid);
