/* Skill points: what somebody has learned from what they did, to be spent in the trees (systems/trees.js).
     c.sp = { n: points to spend, xp: 0 to 99 toward the next one, got: all of them so far, y: year, in: experience in this year, seen: what was counted last }
   Nothing has to report here. gains() compares a life with what it looked like the last time, after every action and at the end of every year, so whatever counts a mission,
   a fight or an exam anywhere in the game is worth something here as well.
     GAINS      what is worth how much, also shown on the page of the trees
     paceOf(c)  how fast somebody learns from it, with the reasons
   In one year the first FULL points of experience (more between 8 and 16) count in full, then half, then a quarter: a busy year is worth more than a quiet one, but not twice as much */
import { P } from "../core/helpers.js";
import { earlyOf } from "../core/early.js";
import { levelOf } from "../core/practice.js";
import { ask, onYear, provide } from "./registry.js";
import { isLike } from "./nature.js";

export const COST = 100, FULL = 200, YOUNG = 140;
export const GAINS = {
  year: [30, "A year of your life"], own: [10, "Training or studying"], people: [5, "Time with people"], duty: [6, "Duty"],
  D: [8, "A D-rank mission"], C: [14, "A C-rank mission"], B: [22, "A B-rank mission"], A: [32, "An A-rank mission"], S: [50, "An S-rank mission"], win: [8, "A fight won"],
  report: [20, "A sensei's report"], command: [30, "A mission you led"], level: [10, "A technique's next level"], wall: [50, "A breakthrough used"], own1: [60, "A technique invented"],
  r2: [180, "Becoming a Genin"], r3: [160, "Passing the Chunin Exams"], r4: [220, "Becoming a Jonin"], r5: [220, "Becoming an elite Jonin"], r6: [300, "Leading a village"], exam: [50, "Entering the Chunin Exams"], anbu: [120, "Joining the ANBU"], slate: [25, "A harbor challenge won"],
};
/* everything that is counted, as it stands now */
const levels = (c) => Object.keys(c.jl || {}).reduce((a, n) => a + Math.max(0, levelOf(c, n) - 1), 0);
export const countOf = (c) => ({ m: c.missions || 0, w: c.wins || 0, r: c.rank || 0, own: (c.did || {}).own || 0, people: (c.did || {}).people || 0, duty: (c.did || {}).duty || 0, rep: (c.reports || []).length ? (c.reports[c.reports.length - 1] || {}).y || 0 : 0, cmd: ((c.cmd || {}).done || []).filter((d) => d.how).length, lv: levels(c), wall: (c.bt || {}).used || 0, own1: (c.own || []).filter((x) => x.done).length, ex: c.exams || 0, anbu: c.anbu ? 1 : 0, slate: (c.reg || {}).wins || 0 });
/* a life from before 22 begins with what it would have earned by then: the good years that went into a step become points, and so do the years in which nobody knew about the trees */
const late = (c) => { const T = c.tree || {}, old = (T.good || 0) + Object.values(T.half || {}).reduce((a, n) => a + n, 0), have = Object.keys(T.have || {}).length; ["good", "tries", "half", "hard"].forEach((k) => { delete T[k]; }); const age = Math.min(60, c.age || 0); return Math.min(26, Math.ceil(old * 1.7) + Math.max(0, Math.round(Math.max(0, Math.min(12, age) - 5) * 0.5 + Math.max(0, age - 12) * 0.8 - have * 3))); };
export function pointsOf(c) { if (!c.sp) { const n = (c.age || 0) > 6 ? late(c) : 0; c.sp = { n, xp: 0, got: n, y: c.year, in: 0, seen: countOf(c) }; } return c.sp; }
/* people pick up the most between 8 and 16. After that it slows down, and what they know already is what they go on with. Whoever is a genius does not slow down */
export function ageOf(c) { const a = c.age || 0, gift = (c.traits || []).some((x) => ["genius", "prodigy"].includes(x.id || x)); return a < 8 ? [100, ""] : a <= 16 ? [YOUNG, "you are between 8 and 16, when people learn the most"] : a <= 25 || gift ? [100, ""] : a <= 40 ? [80, "you are older than 25, and new things take longer"] : [65, "you are older than 40, and new things take longer"]; }
export function paceOf(c) {
  const why = [], add = (n, t) => why.push([n, t]), t = (id) => (c.traits || []).some((x) => (x.id || x) === id); if (t("prodigy")) add(30, "you are a talent that is seen once in a generation"); else if (t("genius")) add(20, "you are a genius"); if (t("quick")) add(12, "you learn quickly"); if (t("slow")) add(-15, "you learn slowly");
  if (isLike(c, "curious")) add(6, "you are curious"); if (isLike(c, "patient")) add(6, "you are patient"); const V = ask("villageFx", c) || {}, v = Math.min(12, Math.round((V.all || 0) * 0.8)); if (v) add(v, "your village knows how to teach"); const e = earlyOf(c).n; if (c.age < 13 && e >= 2) add(Math.min(25, e * 5), "people support you, and it shows early"); if ((c.health || 0) < 40) add(-15, "you are not well");
  const p = Math.max(60, Math.min(160, 100 + why.reduce((a, [n]) => a + n, 0))), [m, t2] = ageOf(c); if (t2) why.unshift([m - 100, t2]); return { p: Math.min(180, Math.round((p * m) / 100)), why };
}
/* how much one of these brings this person now, so that nobody has to work out percents */
export const worthNow = (c, k) => Math.max(1, Math.round((GAINS[k][0] * paceOf(c).p) / 100));
/* how much of it still counts: everything, half, or a quarter once a year has been very full */
export function fullness(c) { const S = pointsOf(c), n = S.y === c.year ? S.in || 0 : 0, full = c.age >= 8 && c.age <= 16 ? FULL * 1.4 : FULL; return n < full ? 1 : n < full * 1.6 ? 0.5 : 0.25; }
/* what has brought experience this year, the most first: [[key, how much]] */
export const thisYear = (c) => { const g = pointsOf(c).log; return g && g.y === c.year ? Object.entries(g.by).sort((a, b) => b[1] - a[1]) : []; };
const wrote = (c, k, n) => { const S = pointsOf(c); if (!S.log || S.log.y !== c.year) S.log = { y: c.year, by: {} }; S.log.by[k] = Math.round((S.log.by[k] || 0) + (n * paceOf(c).p) / 100); };
/* the experience of one step of life. Returns how many points came of it */
export function earn(c, L, amount) {
  if (!(amount > 0) || c.age < 4 || c.alive === false) return 0; const S = pointsOf(c); if (S.y !== c.year) { S.y = c.year; S.in = 0; } const full = c.age >= 8 && c.age <= 16 ? FULL * 1.4 : FULL; let rest = (amount * paceOf(c).p) / 100, plus = 0;
  while (rest > 0.01) { const band = S.in < full ? [full, 1] : S.in < full * 1.6 ? [full * 1.6, 0.5] : [1e9, 0.25], take = Math.min(rest, band[0] - S.in); S.in += take; plus += take * band[1]; rest -= take; }
  S.xp += plus; let n = 0; while (S.xp >= COST) { S.xp -= COST; n += 1; } S.xp = Math.round(S.xp * 10) / 10; if (n) { S.n += n; S.got += n; if (L && !ask("spentAtOnce", c, L)) P(L, "You have earned " + (n > 1 ? n + " skill points" : "a skill point") + ". You have " + S.n + " to spend, under Character, Skills, Your Trees.", "e"); } return n;
}
export function gains(c, L) {
  if (c.watching || c.alive === false) return 0; if (!c.sp) { pointsOf(c); return 0; } const S = c.sp, a = S.seen || countOf(c), b = countOf(c); let x = 0; const up = (k, g) => { const n = b[k] - (a[k] || 0); if (n > 0) { x += n * GAINS[g][0]; wrote(c, g, n * GAINS[g][0]); } };
  if (b.m > (a.m || 0)) { const r = (GAINS[(c.jobNow || {}).r] && c.jobNow.r) || "C", n = GAINS[r][0] * Math.min(3, b.m - a.m); x += n; wrote(c, r, n); } up("w", "win"); up("own", "own"); up("people", "people"); up("duty", "duty"); up("lv", "level"); up("wall", "wall"); up("own1", "own1"); up("cmd", "command"); up("ex", "exam"); up("anbu", "anbu"); up("slate", "slate"); if (b.rep > (a.rep || 0)) { x += GAINS.report[0]; wrote(c, "report", GAINS.report[0]); }
  for (let r = Math.max(2, (a.r || 0) + 1); r <= Math.min(6, b.r); r++) { x += GAINS["r" + r][0]; wrote(c, "r" + r, GAINS["r" + r][0]); } S.seen = b; return x ? earn(c, L, x) : 0;
}
/* somebody who has no limit to go past can put what they have learned into the trees instead */
export function tradeWall(c, L) { if (!c.bt || (c.bt.n || 0) < 1) return false; const S = pointsOf(c); c.bt.n -= 1; S.n += 1; S.got += 1; if (!ask("spentAtOnce", c, L)) P(L, "You turned a breakthrough into a skill point. You have " + S.n + " to spend.", "g"); return true; }
provide("points", gains);
onYear("points", (c, L) => { if (c.watching || c.alive === false || c.age < 6) return; gains(c, L); wrote(c, "year", GAINS.year[0]); earn(c, L, GAINS.year[0]); });
