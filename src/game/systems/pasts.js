/* What has made somebody who they are, and who knows about it (core/known.js has the rules, core/facts.js the record).
     pastsFor(c)          the pasts of this life, each with the people who know it: [{ ...past, who: [{ n, how }] }]
     knownBy(c, x)        what one person knows about you: [{ past, how, sure }]     tellAbout(c, L, name, id)  you tell them
   Once in a while somebody who is close to you and knows about something speaks of it, never twice about the same thing. c.said = { [name + past]: year } */
import { P, cl, pick, roll } from "../core/helpers.js";
import { knows, pastsOf, tell } from "../core/known.js";
import { onYear } from "./registry.js";

const F = (n) => String(n || "").split(" ")[0];
export const fameOf = (c) => Math.min(100, Math.round((c.rank || 0) * 9 + (c.wins || 0) * 0.35 + ((c.titles || []).length) * 2));
export const HOW = { there: "was there when it happened", told: "knows it from you", heard: "has heard about it", paper: "has read about it", sign: "has noticed it", guess: "has guessed it" };
/* the people a life really has around it. x comes from systems/people.js, everybody() */
const seat = (c, x) => { const p = x.p || {}, near = (typeof p.rel === "number" && p.rel >= 60) || (typeof p.bond === "number" && p.bond >= 60) || (x.fam && !x.far); return { n: x.n, near, unit: x.as.some((a) => /team|sensei|student/i.test(a)), away: !!x.vid && x.vid !== c.village, age: x.age || 35, int: p.int, job: p.job || (x.court ? "office" : undefined) }; };
export function knownBy(c, x) {
  if (!x || !x.alive || x.id || x.line || x.me) return []; const s = seat(c, x), out = []; if (!s.near && !s.unit && x.p && x.p.rel === undefined && x.p.bond === undefined && !x.fam) return out;
  pastsOf(c).forEach((q) => { let best = null; q.from.forEach((f) => { const k = knows(f, s, c.year, fameOf(c)); if (k && (!best || (k.how === "there" && best.how !== "there"))) best = k; }); if (best) out.push({ past: q, ...best }); }); return out;
}
export const pastsFor = (c, all) => pastsOf(c).map((q) => ({ ...q, who: Object.values(all || {}).map((x) => { const k = knownBy(c, x).find((z) => z.past.id === q.id); return k ? { n: x.n, how: k.how } : null; }).filter(Boolean) }));
export const canTell = (c, x) => { const p = (x || {}).p || {}, rel = p.rel === undefined ? p.bond : p.rel; if (!x || !x.alive || x.id || x.line || x.court || (x.age || 20) < 8 || !(rel >= 40 || (x.fam && !x.far)) || (c.yr || {}).told === x.n) return []; const has = knownBy(c, x).map((k) => k.past.id); return pastsOf(c).filter((q) => q.w >= 2 && !has.includes(q.id) && q.from.length && q.id !== "road"); };
export function tellAbout(c, L, x, id) {
  const q = canTell(c, x).find((z) => z.id === id); if (!q) return false; const real = (c.facts || []); q.from.forEach((f) => { const at = real.indexOf(f); tell(at >= 0 ? real[at] : f, x.n, c.year, (((x.p || {}).mind || {}).temper || "") === "charming"); }); c.yr = { ...(c.yr || {}), told: x.n };
  const p = x.p || {}, up = 3 + q.w; const real2 = [c.sensei, c.spouse, c.rival, c.crush, c.sibling].concat(c.team || [], c.kids || [], c.students || [], c.sibs || []).filter(Boolean).find((z) => z.name === x.n) || p; if (typeof real2.rel === "number") real2.rel = cl(real2.rel + up); else if (typeof real2.bond === "number") real2.bond = cl(real2.bond + up);
  P(L, "You told " + F(x.n) + " about it: " + q.t.replace(/^You were (\d+)/, "you were $1").replace(/^(The|You|Somebody)/, (m) => m.toLowerCase()) + " " + F(x.n) + " listened to all of it, and the two of you are closer now.", "g"); return true;
}
/* somebody says it. There is a line for each past, and it only ever comes from somebody who knows */
const SAY = {
  survivor: ["{n} asked whether you still remember the faces of the people who died that night. You talked about it for the first time in years.", "{n} went with you to the graves of your clan this year."], orphan: ["{n} asked what your parents were like, and you told a story about them."], mate: ["{n} lit a candle for the ones you lost, and did not ask whether you wanted company."],
  marked: ["{n} saw the cross while you were washing, and only handed you the towel.", "{n} asked what the cross means. You told the short version."], told: ["{n} has heard about somebody whom you told the office about, and wanted to know whether it is true."],
  young: ["{n} asked you when you had killed somebody for the first time, and was quiet when you said how old you had been."], hostage: ["{n} noticed that you always sit where you can see the door, and knows why."], broke: ["{n} asked you to promise something, and then reminded you of the last time."], mercy: ["{n} says that letting somebody go was the bravest thing you have done."],
  refused: ["{n} told somebody else that you once refused an order, and that it had been right."], rescue: ["{n} still talks about how you brought somebody home."], teacher: ["{n} has met somebody whom you taught, and brought greetings."], left: ["{n} asked you what it was like outside the gate, and what you had missed most."], war: ["{n} could not sleep before the anniversary of the war, and the two of you walked until the morning."], friend: null, road: null,
};
export function speak(c, L, all) {
  const l = []; Object.values(all).forEach((x) => { const p = x.p || {}, rel = p.rel === undefined ? p.bond : p.rel; if (!((rel || 0) >= 55 || (x.fam && !x.far)) || x.me || (x.age || 20) < 10) return; knownBy(c, x).forEach((k) => { if (SAY[k.past.id] && !(c.said || {})[k.past.id + "|" + x.n] && c.year - k.past.y >= 2) l.push([x, k.past]); }); }); if (!l.length) return false; const [x, q] = pick(l); c.said = { ...(c.said || {}), [q.id + "|" + x.n]: c.year }; P(L, pick(SAY[q.id]).replace(/\{n\}/g, F(x.n)), "n"); const p = [c.sensei, c.spouse].concat(c.team || []).filter(Boolean).find((z) => z.name === x.n); if (p && typeof p.rel === "number") p.rel = cl(p.rel + 2); return true;
}
let everybodyOf = null; export const setEverybody = (f) => { everybodyOf = f; };
onYear("pasts", (c, L) => { if (c.alive === false || c.age < 10 || !everybodyOf || !roll(16)) return; try { speak(c, L, everybodyOf(c)); } catch (e) { /* an old life can lack something */ } });
