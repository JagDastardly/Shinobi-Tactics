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
import { UNDERWORLD } from "../data/underworld.js";
import { ERRANDS } from "../data/errands.js";
import { canSide, factsOfSides, isSided, sidesDone, sidesFor } from "./sides.js";
import { CRIME_STORIES, STORIES } from "../data/lore.js";
import { eraOf, freshName } from "../data/shinobi.js";
import { lines, line } from "./lines.js";
import { P, STAT_KEYS, cl, money, pick, roll, rr } from "../core/helpers.js";
import { landPayMult } from "../world/lands.js";
import { placeOf } from "../core/facts.js";
import { ask, onHeir, onYear, provide } from "./registry.js";
import { comingOf } from "./party.js";
import { DEPTH, TURNS } from "../data/turns.js";
import { likeOf } from "../core/where.js";
import { firstName } from "../core/text.js";

const CASES = OWN.concat(SIDED, CRIMES, UNDERWORLD, ERRANDS);
export const HARD = { D: 16, C: 28, B: 47, A: 64, S: 80 };
export const PAY = { D: [4000, 12000], C: [15000, 32000], B: [45000, 105000], A: [130000, 290000], S: [380000, 900000] };
/* The missions of data/lore.js end in a fight, whatever you do. They have a way there now, like all the others, and a last decision that says how the fight begins */
const TOLD = Object.entries(STORIES).flatMap(([r, l]) => l.filter((s) => s.c).map((s) => ({ id: "s:" + s.t, r, t: s.t, by: "the mission desk", story: s, i: s.i, steps: [{ q: s.c.q, a: s.c.a.map((o) => [o.t, o.stat, Math.round((o.dc - HARD[r]) * 0.6), o.g, o.b]) }], good: "", mixed: "", bad: "" })));
/* whoever stands in the way of work of this rank */
const AGAINST = { D: "thug", C: "chunin", B: "jonin", A: "hunter", S: "missing" };
const STAND = { D: 2, C: 4, B: 6, A: 9, S: 14 };
/* these also make sense before there were villages */
const OLD = ["olddog", "roof", "goats", "well", "ferry", "bones", "twins", "horses", "medicine", "procession", "famine", "wedding", "boy", "forestfire", "apprentices", "whirl"];
/* words of a turn: {by}, {pl}, {mate} */
export const fill = (t, f) => String(t || "").replace(/\{(by|pl|mate)\}/g, (m, k) => f[k] || "somebody");
const find = (id) => CASES.find((x) => x.id === id) || TOLD.find((x) => x.id === id);
const put = (t, f) => (typeof t === "function" ? t(f) : t);
const keepOf = (c) => (c.keep || {}).k || null;
export const fits = (c, x) => !!x.rogue === !!c.rogue && (!x.host || (!!c.hostage && !!c.hostage.taken)) && (!x.keep || x.keep === keepOf(c)) && (!eraOf(c).hideVillages || OLD.includes(x.id)) && (!isSided(x) || canSide(c));
const lastDone = (c, id) => ((c.jobs || {})[id] === undefined ? -999 : c.jobs[id]);
/* work that only a clan like yours is asked to do. One or two in a year, and never the same one for eight years */
export const askedOf = (c) => (c.rogue ? [] : CASES.filter((x) => (x.host && fits(c, x) && lastDone(c, x.id) !== c.year) || (x.keep && x.keep === keepOf(c) && fits(c, x) && c.year - lastDone(c, x.id) >= 8 && (c.year + x.id.length) % 2 === 0)));
export function pickJob(c, key) {
  const l = CASES.filter((x) => x.r === key && !x.keep && !x.host && fits(c, x)).map((x) => ({ id: x.id, x })).concat(TOLD.filter((x) => x.r === key).map((x) => ({ id: x.id, x })));
  /* about every other mission has another side to it. Without the older ones there would be too few kinds of work */
  const two = l.filter((q) => isSided(q.x)); if (two.length && roll(56)) { const o = Math.min(...two.map((q) => lastDone(c, q.id))), f = two.filter((q) => lastDone(c, q.id) <= Math.max(o, c.year - 4)); return pick(f.length ? f : two); }
  const old = Math.min(...l.map((q) => lastDone(c, q.id))), fresh = l.filter((q) => lastDone(c, q.id) <= Math.max(old, c.year - 6)); return pick(fresh.length ? fresh : l);
}
/* the same for somebody without a village: "Low", "Mid" or "High" (data/crimes.js, and the old ones that are one fight) */
export const RISK = { Low: "C", Mid: "B", High: "A", Extreme: "S" };
/* nobody helps a missing-nin, everybody knows the face, and the hunters are never far. So it is harder than the same work for a village, and pays more */
export const HARDER = 7, EXTRA = 1.35;
/* the work that everybody will hear about is only offered to somebody whose name is known already */
export const wantedFor = (c, key) => key !== "Extreme" || (c.infamy || 0) >= 55;
export function pickCrime(c, key) { const l = CASES.filter((x) => x.rogue && x.r === RISK[key] && fits(c, x)).map((x) => ({ id: x.id, x })).concat((CRIME_STORIES[key] || []).filter((s) => s.ok && s.ok(c)).map((s) => ({ id: "s:" + s.t, s }))), old = Math.min(...l.map((q) => lastDone(c, q.id))), fresh = l.filter((q) => lastDone(c, q.id) <= Math.max(old, c.year - 5)); return pick(fresh.length ? fresh : l); }
export const done = (c, id) => { c.jobs = { ...(c.jobs || {}), [id]: c.year }; };
const PERSON = /^an? .*(widow|potter|farmer|veteran|merchant|ferryman|monk|doctor|trader|mother|engineer|jonin|sailor|mayor|smith|elder)$/;
/* a widow has the name of a woman, and "he" and "she" in a story have to be right */
const SHE = /widow|cook|doctor|innkeeper|mother/, HE = /hunter-nin|mapmaker|smuggler|soldier|father|veteran/;
function caller(c, x) { let n = freshName(c, null); const g = SHE.test(x.by) ? "f" : HE.test(x.by) ? "m" : null; for (let i = 0; g && i < 20 && (isWoman(n) ? "f" : "m") !== g; i++) n = freshName(c, null); return n; }
/* What happens on the way (data/turns.js) is put between the steps that the mission has of its own: the road first, and something that goes wrong before the last step. Not the same one twice in four years */
function planFor(c, x, q) {
  const own = x.steps.map((s, i) => i), more = (DEPTH[x.r] || 2) + (x.rogue ? 1 : 0) - own.length; if (more <= 0 || x.host || x.keep) return undefined; const like = likeOf(c, q.vid || c.village), f = factsOf(c, q), seen = c.turnsSeen || {};
  const plan = own.slice(), of = (at) => { const l = TURNS.filter((t) => t.at === at && !plan.includes(t.k) && (!t.land || t.land === like) && (!t.r || t.r.includes(x.r)) && (!t.rogue || c.rogue) && !(t.home && c.rogue) && (!t.need || t.need(f)) && !(c.year - (seen[t.k] === undefined ? -99 : seen[t.k]) < 4)), own2 = l.filter((t) => t.land || t.rogue); return own2.length && roll(55) ? pick(own2) : pick(l); };
  const put1 = (t, i) => { if (!t || plan.includes(t.k)) return; plan.splice(i, 0, t.k); c.turnsSeen = { ...(c.turnsSeen || {}), [t.k]: c.year }; }; const first = own.length > 1 || roll(50) ? "road" : "turn"; put1(of(first), first === "road" ? 0 : plan.length - 1); if (more > 1) put1(of(first === "road" ? "turn" : "road"), first === "road" ? plan.length - 1 : 0); if (more > 2) put1(of("turn"), plan.length - 1); return plan;
}
/* the step somebody is at, whether it belongs to the mission or to the way there */
export const planOf = (q) => q.plan || caseOf(q).steps.map((s, i) => i);
export const stepAt = (q, i) => { const k = planOf(q)[i === undefined ? q.step : i]; return typeof k === "string" ? TURNS.find((t) => t.k === k) : caseOf(q).steps[k]; };
export const turnAt = (q, i) => { const k = planOf(q)[i === undefined ? q.step : i]; return typeof k === "string" ? TURNS.find((t) => t.k === k) : null; };
/* the picture belongs to the step of the mission, wherever it stands now */
export const ownStep = (q) => { const l = planOf(q); let n = 0; for (let i = 0; i <= Math.min(q.step, l.length - 1); i++) if (typeof l[i] === "number") n = l[i]; return q.over ? caseOf(q).steps.length : n; };
export function openCase(c, id) { const q = open0(c, id), p = planFor(c, caseOf(q), q); return p ? { ...q, plan: p } : q; }
function open0(c, id) { const x = find(id); if (isSided(x)) { const S = sidesFor(c, x); return { type: "case", id, key: x.r, by: S.n, role: S.role, pl: placeOf(c), step: 0, score: 0, lines: [], sides: S, took: [] }; } const who = x.named || PERSON.test(x.by) || x.id === "orphanage" ? caller(c, x) : null; return { type: "case", id, key: x.r, by: who, role: x.by, pl: placeOf(c), step: 0, score: 0, lines: [] }; }
export const caseOf = (q) => find(q.id);
export const factsOf = (c, q) => ({ c, mate: withYou(c) ? firstName((comingOf(c)[0] || {}).name || "") : null, rogue: !!c.rogue, by: q.by || q.role.replace(/^./, (s) => s.toUpperCase()), pl: q.pl, dog: ((c.keep || {}).dog || {}).n || "your dog", kid: (c.hostage || {}).n || q.kid || "the child", ...factsOfSides(c, q) });
export const briefOf = (c, q) => { const x = caseOf(q), f = factsOf(c, q); return (x.keep || typeof x.i === "function" ? "" : "") + put(x.i, f); };
export const wayText = (c, q, i) => fill(put(stepAt(q).a[i][0], factsOf(c, q)), factsOf(c, q));
export const withYou = (c) => { try { return comingOf(c).length; } catch (e) { return 0; } };
export function chanceOf(c, q, i) {
  const x = caseOf(q), [, k, more, , , o] = stepAt(q).a[i]; /* nothing can go wrong with it */ if (!k) return 100; const need = HARD[x.r] + more + (x.rogue ? HARDER : 0);
  return Math.round(cl(58 + ((c.stats[k] || 0) - need) * 1.35 + Math.min(2, withYou(c)) * 3 + (o && o.keep && x.keep === keepOf(c) ? o.keep * 0.6 + Math.min(10, ((c.keep || {}).lv || 0) * 3) : 0), 8, 94));
}
export function answerCase(c, q, i, force) {
  const x = caseOf(q), a = stepAt(q).a[i], o = a[5] || {}, ok = force === undefined ? roll(chanceOf(c, q, i)) : force, f = factsOf(c, q);
  const n = { ...q, took: (q.took || []).concat(i), lines: q.lines.concat([{ did: fill(put(a[0], f), f), t: fill(put(a[ok ? 3 : 4], f), f), k: ok ? "g" : "b" }]), score: q.score + (ok ? 1 : 0), used: (q.used || []).concat(a[1] || []), less: (q.less || 0) + (o.less || 0), louds: (q.louds || []).concat(o.loud === undefined ? [] : o.loud), karma: (q.karma || 0) + (o.karma || 0), inf: (q.inf || 0) + (o.inf || 0), hurt: (q.hurt || 0) + (!ok && o.hurt ? o.hurt : 0), step: q.step + 1 };
  if (o.so) n.so = fill(put(o.so[ok ? 0 : 1], f), f);
  if (!ok && o.fight) n.fight = o.fight === 1 ? AGAINST[x.r] : o.fight; const all = planOf(q).length; if (n.step >= all) n.over = true; if (n.over && x.story && !n.fight) { n.fight = x.story.e; n.last = 1; n.adv = ok ? 1 : n.score ? 0 : -1; }
  /* it went well if the last step worked and at most one other did not. It went badly if hardly anything worked */
  if (n.over) n.end = all < 3 ? (n.score === all ? "good" : n.score === 0 ? "bad" : "mixed") : ok && n.score >= all - 1 ? "good" : n.score <= Math.floor(all / 3) ? "bad" : "mixed";
  return n;
}
/* somebody of yours was at the end of this one */
const freed = (c, L, q, how) => { if (!caseOf(q).host || !c.hostage) return; if (how === "bad") { c.hostage.good = Math.max(0, c.hostage.good - 8); return; } ask("hostageHome", c, L); };
/* o.so is [when it worked, when it did not]: what became of the people in it, because of what you chose there. It stands behind the last sentence */
export const endText = (c, q) => put(caseOf(q)[q.end], factsOf(c, q)) + (q.so ? " " + q.so : "");
const client = (c, q, how) => { if (!q.by) return; c.clients = (c.clients || []).concat([{ n: q.by, role: q.role, id: q.id, y: c.year, how }]).slice(-16); };
/* what it does to the name of a missing-nin */
const named = (c, x, how) => { const n = how === "bad" ? 2 : how === "mixed" ? Math.round(x.inf / 2) : x.inf; c.infamy = cl((c.infamy || 0) + n); if (x.inf < 0 && how !== "bad") likeFolk(c, c.village, how === "good" ? 5 : 2, "you helped people nobody else helped"); };
export function endCase(c, L, q) {
  const x = caseOf(q), k = pick((q.used || []).length ? q.used : ["int"]), how = q.end; const pay = Math.round(rr(PAY[x.r][0], PAY[x.r][1]) * landPayMult(c) * folkPay(c, (q.sides || {}).land || c.village) * (x.rogue ? EXTRA : 1) * (how === "good" ? 1 : how === "mixed" ? 0.7 : 0.25) * (1 - Math.min(0.5, q.less || 0)) / 100) * 100;
  c.jobNow = { t: x.t, r: x.r, pl: q.pl }; c.missions += 1; c.ryo += pay; c.stats[k] = cl(c.stats[k] + (how === "bad" ? 1 : rr(1, 3))); if (q.karma) c.karma = (c.karma || 0) + q.karma; if (x.rogue) { if (how !== "bad") { c.crimes = c.crimes || {}; c.crimes[x.r] = (c.crimes[x.r] || 0) + 1; } named(c, x, how); c.infamy = cl((c.infamy || 0) + (q.inf || 0)); } else c.standing = cl(c.standing + (how === "good" ? STAND[x.r] : how === "mixed" ? Math.ceil(STAND[x.r] / 2) : -2)); if (q.hurt) c.health = cl(c.health - q.hurt, 3); if (how === "good" && x.r !== "D") c.solved = (c.solved || 0) + 1;
  sidesDone(c, L, q, how, null); done(c, x.id); client(c, q, how); P(L, x.t + ". " + endText(c, q) + " +" + money(pay), how === "good" ? "e" : how === "mixed" ? "g" : "b"); if (how === "good" && !x.rogue) { scrollFrom(c, L, x.r, x.t); if (q.by && roll(7)) ask("roomGift", c, L, (q.sides || {}).land || c.village, q.by); } freed(c, L, q, how);
}
/* it came to a fight, and the fight decided it */
export const fightFor = (c, q) => { const x = caseOf(q); if (x.story && q.last) return [x.story.e, { type: "mission", key: x.r, story: x.story }, q.adv || 0, q.lines[q.lines.length - 1].t]; return [q.fight, { type: x.rogue ? "crime" : "mission", key: x.rogue ? { C: "Low", B: "Mid", A: "High", S: "Extreme" }[x.r] : x.r === "D" ? "C" : x.r, story: { t: x.t, i: "", e: q.fight, pay: PAY[x.r] }, caseQ: { ...q, end: null }, aim: x.id + ":" + (q.step - 1), ...((q.sides || {}).vid ? { vid: q.sides.vid } : {}) }, 0, q.lines[q.lines.length - 1].t]; };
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
