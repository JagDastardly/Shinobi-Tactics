/* A mission that is settled by what you do: a few decisions with their chances, and an ending. The missions are in data/cases.js.
     pickJob(c, key)        what the desk hands out: a case, or one of the older stories that end in a fight, whichever you have
                            not had for longest
     openCase(c, id)        the state the window holds while you are on it
     chanceOf(c, q, i)      the chance on the button. It is the chance that is rolled
     answerCase(c, q, i)    → the next state. q.fight is set when it has come to blows, q.end when it is over
     endCase(c, L, q)       pays, writes it down, and remembers who asked for it */
import { folkPay, likeFolk } from "../world/friction.js";
import { isWoman } from "../data/looks.js";
import { scrollFrom } from "./practice.js";
import { CASES as OWN } from "../data/cases.js";
import { SIDED } from "../data/sides.js";
import { CRIMES } from "../data/crimes.js";
import { canSide, factsOfSides, isSided, sidesDone, sidesFor } from "./sides.js";
import { CRIME_STORIES, STORIES } from "../data/lore.js";
import { eraOf, freshName } from "../data/shinobi.js";
import { lines, line } from "./lines.js";
import { P, STAT_KEYS, cl, money, pick, roll, rr } from "../core/helpers.js";
import { landPayMult } from "../world/lands.js";
import { placeOf } from "../core/facts.js";
import { ask, onHeir, onYear, provide } from "./registry.js";
import { comingOf } from "./party.js";

const CASES = OWN.concat(SIDED, CRIMES);
export const HARD = { D: 16, C: 28, B: 47, A: 64, S: 80 };
export const PAY = { D: [4000, 12000], C: [15000, 32000], B: [45000, 105000], A: [130000, 290000], S: [380000, 900000] };
const STAND = { D: 2, C: 4, B: 6, A: 9, S: 14 };
/* these also make sense before there were villages */
const OLD = ["olddog", "roof", "goats", "well", "ferry", "bones", "twins", "horses", "medicine", "procession", "famine", "wedding", "boy", "forestfire", "apprentices", "whirl"];
const put = (t, f) => (typeof t === "function" ? t(f) : t);
const keepOf = (c) => (c.keep || {}).k || null;
export const fits = (c, x) => !!x.rogue === !!c.rogue && (!x.host || (!!c.hostage && !!c.hostage.taken)) && (!x.keep || x.keep === keepOf(c)) && (!eraOf(c).hideVillages || OLD.includes(x.id)) && (!isSided(x) || canSide(c));
const lastDone = (c, id) => ((c.jobs || {})[id] === undefined ? -999 : c.jobs[id]);
/* work that only a clan like yours is asked to do. One or two in a year, and never the same one for eight years */
export const askedOf = (c) => (c.rogue ? [] : CASES.filter((x) => (x.host && fits(c, x) && lastDone(c, x.id) !== c.year) || (x.keep && x.keep === keepOf(c) && fits(c, x) && c.year - lastDone(c, x.id) >= 8 && (c.year + x.id.length) % 2 === 0)));
export function pickJob(c, key) {
  const l = CASES.filter((x) => x.r === key && !x.keep && !x.host && fits(c, x)).map((x) => ({ id: x.id, x })).concat((STORIES[key] || []).map((s) => ({ id: "s:" + s.t, s })));
  /* about every other mission has another side to it. Without the older ones there would be too few kinds of work */
  const two = l.filter((q) => isSided(q.x)); if (two.length && roll(56)) { const o = Math.min(...two.map((q) => lastDone(c, q.id))), f = two.filter((q) => lastDone(c, q.id) <= Math.max(o, c.year - 4)); return pick(f.length ? f : two); }
  const old = Math.min(...l.map((q) => lastDone(c, q.id))), fresh = l.filter((q) => lastDone(c, q.id) <= Math.max(old, c.year - 6)); return pick(fresh.length ? fresh : l);
}
/* the same for somebody without a village: "Low", "Mid" or "High" (data/crimes.js, and the old ones that are one fight) */
export const RISK = { Low: "C", Mid: "B", High: "A" };
export function pickCrime(c, key) { const l = CASES.filter((x) => x.rogue && x.r === RISK[key] && fits(c, x)).map((x) => ({ id: x.id, x })).concat((CRIME_STORIES[key] || []).filter((s) => !s.ok || s.ok(c)).map((s) => ({ id: "s:" + s.t, s }))), old = Math.min(...l.map((q) => lastDone(c, q.id))), fresh = l.filter((q) => lastDone(c, q.id) <= Math.max(old, c.year - 5)); return pick(fresh.length ? fresh : l); }
export const done = (c, id) => { c.jobs = { ...(c.jobs || {}), [id]: c.year }; };
const PERSON = /^an? .*(widow|potter|farmer|veteran|merchant|ferryman|monk|doctor|trader|mother|engineer|jonin|sailor|mayor|smith|elder)$/;
/* a widow has the name of a woman, and "he" and "she" in a story have to be right */
const SHE = /widow|cook|doctor|innkeeper|mother/, HE = /hunter-nin|mapmaker|smuggler|soldier|father|veteran/;
function caller(c, x) { let n = freshName(c, null); const g = SHE.test(x.by) ? "f" : HE.test(x.by) ? "m" : null; for (let i = 0; g && i < 20 && (isWoman(n) ? "f" : "m") !== g; i++) n = freshName(c, null); return n; }
export function openCase(c, id) { const x = CASES.find((q) => q.id === id); if (isSided(x)) { const S = sidesFor(c, x); return { type: "case", id, key: x.r, by: S.n, role: S.role, pl: placeOf(c), step: 0, score: 0, lines: [], sides: S, took: [] }; } const who = x.named || PERSON.test(x.by) || x.id === "orphanage" ? caller(c, x) : null; return { type: "case", id, key: x.r, by: who, role: x.by, pl: placeOf(c), step: 0, score: 0, lines: [] }; }
export const caseOf = (q) => CASES.find((x) => x.id === q.id);
export const factsOf = (c, q) => ({ c, by: q.by || q.role.replace(/^./, (s) => s.toUpperCase()), pl: q.pl, dog: ((c.keep || {}).dog || {}).n || "your dog", kid: (c.hostage || {}).n || q.kid || "the child", ...factsOfSides(c, q) });
export const briefOf = (c, q) => { const x = caseOf(q), f = factsOf(c, q); return (x.keep || typeof x.i === "function" ? "" : "") + put(x.i, f); };
export const wayText = (c, q, i) => put(caseOf(q).steps[q.step].a[i][0], factsOf(c, q));
export const withYou = (c) => { try { return comingOf(c).length; } catch (e) { return 0; } };
export function chanceOf(c, q, i) {
  const x = caseOf(q), [, k, more, , , o] = x.steps[q.step].a[i], need = HARD[x.r] + more;
  return Math.round(cl(58 + ((c.stats[k] || 0) - need) * 1.35 + Math.min(2, withYou(c)) * 3 + (o && o.keep && x.keep === keepOf(c) ? o.keep * 0.6 + Math.min(10, ((c.keep || {}).lv || 0) * 3) : 0), 8, 94));
}
export function answerCase(c, q, i, force) {
  const x = caseOf(q), a = x.steps[q.step].a[i], o = a[5] || {}, ok = force === undefined ? roll(chanceOf(c, q, i)) : force, f = factsOf(c, q);
  const n = { ...q, took: (q.took || []).concat(i), lines: q.lines.concat([{ did: put(a[0], f), t: put(a[ok ? 3 : 4], f), k: ok ? "g" : "b" }]), score: q.score + (ok ? 1 : 0), used: (q.used || []).concat(a[1]), hurt: (q.hurt || 0) + (!ok && o.hurt ? o.hurt : 0), step: q.step + 1 };
  if (!ok && o.fight) n.fight = o.fight; if (n.step >= x.steps.length) n.over = true;
  if (n.over) { const all = x.steps.length; n.end = n.score === all ? "good" : n.score === 0 ? "bad" : all === 3 && n.score === 1 ? "bad" : "mixed"; }
  return n;
}
/* somebody of yours was at the end of this one */
const freed = (c, L, q, how) => { if (!caseOf(q).host || !c.hostage) return; if (how === "bad") { c.hostage.good = Math.max(0, c.hostage.good - 8); return; } ask("hostageHome", c, L); };
export const endText = (c, q) => put(caseOf(q)[q.end], factsOf(c, q));
const client = (c, q, how) => { if (!q.by) return; c.clients = (c.clients || []).concat([{ n: q.by, role: q.role, id: q.id, y: c.year, how }]).slice(-16); };
/* what it does to the name of a missing-nin */
const named = (c, x, how) => { const n = how === "bad" ? 2 : how === "mixed" ? Math.round(x.inf / 2) : x.inf; c.infamy = cl((c.infamy || 0) + n); if (x.inf < 0 && how !== "bad") likeFolk(c, c.village, how === "good" ? 5 : 2, "you helped people nobody else helped"); };
export function endCase(c, L, q) {
  const x = caseOf(q), k = pick(q.used || ["int"]), how = q.end; const pay = Math.round(rr(PAY[x.r][0], PAY[x.r][1]) * landPayMult(c) * folkPay(c, (q.sides || {}).land || c.village) * (how === "good" ? 1 : how === "mixed" ? 0.7 : 0.25) / 100) * 100;
  c.jobNow = { t: x.t, r: x.r, pl: q.pl }; c.missions += 1; c.ryo += pay; c.stats[k] = cl(c.stats[k] + (how === "bad" ? 1 : rr(1, 3))); if (x.rogue) named(c, x, how); else c.standing = cl(c.standing + (how === "good" ? STAND[x.r] : how === "mixed" ? Math.ceil(STAND[x.r] / 2) : -2)); if (q.hurt) c.health = cl(c.health - q.hurt, 3); if (how === "good" && x.r !== "D") c.solved = (c.solved || 0) + 1;
  sidesDone(c, L, q, how, null); done(c, x.id); client(c, q, how); P(L, x.t + ". " + endText(c, q) + " +" + money(pay), how === "good" ? "e" : how === "mixed" ? "g" : "b"); if (how === "good" && !x.rogue) scrollFrom(c, L, x.r, x.t); freed(c, L, q, how);
}
/* it came to a fight, and the fight decided it */
export const fightFor = (c, q) => { const x = caseOf(q); return [q.fight, { type: x.rogue ? "crime" : "mission", key: x.rogue ? { C: "Low", B: "Mid", A: "High" }[x.r] : x.r === "D" ? "C" : x.r, story: { t: x.t, i: "", e: q.fight, pay: PAY[x.r] }, caseQ: { ...q, end: null }, aim: x.id + ":" + (q.step - 1), ...((q.sides || {}).vid ? { vid: q.sides.vid } : {}) }, 0, q.lines[q.lines.length - 1].t]; };
provide("caseFought", (c, L, b, ctx) => { const q = ctx.caseQ; if (!q) return; const x = caseOf(q); done(c, x.id); q.end = b.win ? "mixed" : "bad"; sidesDone(c, L, q, q.end, b); client(c, q, q.end); if (q.hurt) c.health = cl(c.health - q.hurt, 3); P(L, endText(c, q), b.win ? "g" : "b"); freed(c, L, q, q.end); });
export const skillName = (k) => (STAT_KEYS.find((q) => q[0] === k) || [k, k])[1];

/* ---------- the people you did it for ---------- */
const nm = (f) => f.x.q.n, was = (f) => f.x.q.role.replace(/^(an?|the) /, "");
lines("client", [
  ["gift", null, (f) => nm(f) + ", the " + was(f) + " from " + (f.c.year - f.x.q.y) + " years ago, sent you a parcel of food at New Year."],
  ["street", null, (f) => nm(f) + ", the " + was(f) + " you once worked for, recognized you in the street and introduced you to the whole family."],
  ["job", null, (f) => "The mission desk told you that " + nm(f) + ", the " + was(f) + ", had asked for you by name again. Somebody else was free, and you were not."],
  ["child", null, (f) => nm(f) + ", the " + was(f) + " you helped, has named a child after you."],
  ["death", null, (f) => nm(f) + ", the " + was(f) + " you helped, has died. The family wrote to you because your name was in a letter."],
  ["money", null, (f) => nm(f) + ", the " + was(f) + ", has done well since you met, and paid the rest of what the mission was really worth."],
  ["word", null, (f) => nm(f) + ", the " + was(f) + " you helped, spoke for you at the market when somebody said something untrue about you."],
], [(f) => nm(f) + ", the " + was(f) + " you once helped, sent you a letter."]);
onYear("clients", (c, L) => { if (c.watching || c.rogue) return; const l = (c.clients || []).filter((q) => q.how === "good" && !q.back && c.year - q.y >= 2); if (!l.length || !roll(16)) return; const q = pick(l); q.back = c.year; const t = line(c, "client", { q }); if (/paid the rest/.test(t)) c.ryo += 12000; if (/spoke for you/.test(t)) c.standing = cl(c.standing + 3); P(L, t, "g"); });
onHeir("jobs", (old, nc) => { nc.jobs = { ...(old.jobs || {}) }; nc.said = { ...(old.said || {}) }; });
