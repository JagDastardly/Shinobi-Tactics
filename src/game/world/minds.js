/* People decide: values, goals, plans, trust */
import { storyOn } from "./figures.js";
import "../core/ethos.js";
import "../war/warroom.js"; /* load order: keep this line first */
import { GREAT_VILLAGES, VILLAGES } from "../data/villages.js";
import { NAMED, folkDead } from "../data/shinobi.js";
import { hasDefected, isDead, namedClan, namedVillage } from "./named.js";
import { BORN_YEAR } from "./calendar.js";
import { chron, relOf } from "./chronicle.js";
import { atWarWith, landOf } from "./lands.js";
import { memoryOf, remember } from "./memory.js";
import { ask, provide } from "../systems/registry.js";
import { KNOW12, instChange, knowGain, knowSteal } from "./institutions.js";
import { distAdd, repNpc, scarAdd, scarWorst, taleStart } from "./legacy.js";
import { cap, handOverSeat, kageOrdinal, kageWordFor, villageExists } from "./kagelines.js";
import { isAnnexed, vName2 } from "./incidents.js";
import { P, cl, pick, roll, rr } from "../core/helpers.js";
import { isPlayerNamed } from "./court.js";
import "../core/outlook.js";
import { PLANS, STORY_PLANS, done, toDo } from "../data/plans.js";
import { leanOf } from "../core/lean.js";
import { absent, hasDied } from "../core/records.js";
import { leaderOf } from "./friction.js";


/* ============================================================
   12.0 — THE WORLD HAS AGENCY
   People decide. Institutions react. Generations disagree.
   And sometimes the world does something you did not expect.
   Everything here runs on the systems that already exist: the
   Chronicle, memory, movements, the lines, the lands and the wars.
   ============================================================ */

/* ---- how strictly the world keeps to the record ---- */
export const SIM_MODES = [
  ["chronicle", "Chronicle", "The normal way. What happened in the series happens here too, in the same year. Everything else depends on the world and on you."],
  ["saga", "Saga", "People from the series change their plans more often. Civil wars are more common, and your village asks you to decide something difficult more often."],
  ["legend", "Legend", "People tell stories about what your family does, and those stories spread twice as fast and grow with every year."],
  ["sandbox", "Sandbox", "The world begins like the series and may then go another way. People who died in the series can live, except for the Kage, and a civil war can remove a Kage from office."],
  ["historical", "Historical", "The world stays as close to the series as possible. Old grudges do not start new wars, civil wars are rare, and people from the series seldom change their plans."],
];

export const simMode = (c) => (c && c.simMode) || "chronicle";

export const SIM_MUL = { saga: { plans: 1.8, hardq: 1.8, civil: 1.6, tales: 1.2 }, legend: { tales: 2, rep: 1.6, hardq: 1.2 }, historical: { civil: 0.5, plans: 0.7, scars: 0 }, sandbox: { civil: 1.2 } };

export const simMul = (c, k) => { const m = SIM_MUL[simMode(c)] || {}; return m[k] != null ? m[k] : 1; };


export function AG(c) {
  if (!c.ag) c.ag = {};
  const A = c.ag;
  ["plans", "inst", "know", "rep", "dist", "scars", "posts", "spare", "peace", "seat", "heads", "orgLead"].forEach((k) => { if (!A[k]) A[k] = {}; });
  ["gens", "succ", "tales", "civil", "vets", "fams", "hists", "vac", "reforms"].forEach((k) => { if (!A[k]) A[k] = []; });
  return A;
}

export const h12 = (s) => String(s || "").split("").reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);

export const liveVillages12 = (c) => VILLAGES.filter((v) => villageExists(c, v.id) && !(c.razed || []).includes(v.name) && !isAnnexed(c, v.id));

export const instVillages = (c) => liveVillages12(c).filter((v) => GREAT_VILLAGES.includes(v.id) || v.id === c.village);

export const lineNames12 = (c) => [c.name].concat((c.ancestors || []).map((a) => a.name));


/* ============================ 1–2. PEOPLE DECIDE ============================ */
export const VALUES12 = ["loyalty", "ambition", "compassion", "duty", "freedom", "tradition", "revenge", "knowledge", "power", "peace"];

export const TEMPER_LINE = {
  cautious: "and wants to be sure first", aggressive: "and would rather act than wait", opportunistic: "and likes to be on the winning side",
  idealistic: "and does not give up a principle", suspicious: "and does not trust the others", patient: "and is in no hurry", impulsive: "and decides quickly",
};

export const TEMPERS12 = Object.keys(TEMPER_LINE);

/* what can come between somebody and a plan */
const COUNCIL = ["academy", "hospital", "mind", "intel", "shadow", "institutions", "law", "memorial", "clan"];
export const DERAILS = [
  { k: "vote", of: COUNCIL, t: "asked the council for it, and the council said no", d: -25 },
  { k: "disgraced", of: COUNCIL, t: "has lost the trust of the council because of money that is missing", d: -40, only: "folk" },
  { k: "money", of: ["academy", "hospital", "mind", "memorial", "trade", "research"], t: "has run out of money for it", d: -20 },
  { k: "fights", of: ["beat", "surpass"], t: "has lost two fights in a row, and is training from the beginning again", d: -22 },
  { k: "trail", of: ["revenge"], t: "has lost the trail", d: -22 },
  { k: "talks", of: ["peace", "feud", "quiet"], t: "invited both sides to talk, and nobody came", d: -22 },
  { k: "fire", of: ["research", "forbidden", "book"], t: "has lost the notes of two years in a fire", d: -22 },
  { k: "pupil", of: ["student"], t: "has lost the best student to another teacher", d: -22 },
  { k: "called", of: ["leave"], t: "was called back into service", d: -20 },
  { k: "dead", of: ["protect", "shadowprotect"], t: "could not bring everybody home from a mission", d: -25 },
  { k: "rival", of: ["seat", "trade", "research", "book"], t: "was too late, because {rival} had it first", d: -22 },
  /* these two are only told of somebody when they are true of them */
  { k: "crippled", t: "was badly injured on a mission and has not recovered", d: -30, stop: true, true: (p, c) => !p || p.st === "down" || c.year - (p.hurtY || 0) <= 1 },
  { k: "married", t: "has married and wants a quieter life", d: -20, stop: true, only: "folk", true: (p) => !p || !!p.wed },
  { k: "mind", t: "has seen too much of this war", d: 0, change: true },
  { k: "defect", t: "has left the village for good", d: 0, stop: true, only: "sandbox" },
];

/* the character of somebody, in the words of this file: what a plan and a vote are made of. People have a temperament (data/gifts.js), and that decides both */
export const LIKE = { loyal: "idealistic", stubborn: "aggressive", curious: "impulsive", merciful: "idealistic", jealous: "suspicious", reckless: "impulsive", patient: "patient", charming: "opportunistic", blunt: "aggressive", greedy: "opportunistic", gentle: "cautious", suspicious: "suspicious" };
const HOLDS = { kind: [["power", "revenge"], ["compassion", "peace"]], trust: [["power", "tradition"], ["loyalty", "peace"]], bold: [["tradition", "peace"], ["ambition", "freedom"]], wonder: [["tradition", "duty"], ["knowledge", "freedom"]], wait: [["freedom", "ambition"], ["duty", "tradition"]], thrift: [["compassion", "loyalty"], ["ambition", "duty"]] };
export function valuesOf(p, name) { if (!p || !p.temper) return null; const l = leanOf({ temper: p.temper }), ks = Object.keys(l).sort((a, b) => Math.abs(l[b]) - Math.abs(l[a])), out = []; ks.forEach((k) => { const two = HOLDS[k][l[k] < 0 ? 0 : 1]; [two[h12(name + k) % 2], two[1 - (h12(name + k) % 2)]].forEach((v) => { if (out.length < 2 && !out.includes(v)) out.push(v); }); }); return out.length > 1 ? out : null; }

export function canonPlanAlive(c, P0) {
  if (P0.ids.some((id) => isDead(c, id))) return false;
  const b = BORN_YEAR[P0.ids[0]];
  return b == null || c.year - b >= 14;
}

export function planText(c, g, ctx) {
  const G2 = PLANS[g] || PLANS.quiet;
  return G2.n.replace("{foe}", ctx.foe ? vName2(ctx.foe) : "the old enemy").replace("{kage}", ctx.kage || "Kage").replace("{clan}", ctx.clan || "family").replace("{who}", ctx.who || "the ones they lost").replace("{rival}", ctx.rival || "their rival");
}

/* how far the story lets a plan of one of its people go */
const told = (P) => (P ? { is: 23, by: P.by || 0, open: !!P.open, lby: P.lby || 0, lopen: !!P.lopen, lg: P.lg || null, res: P.res || null, lres: P.lres || null, then: P.then || "", lthen: P.lthen || "" } : {});
export function planMake(c, key, o) {
  const A = AG(c);
  if (A.plans[key]) return A.plans[key];
  const p = { key, name: o.name, ids: o.ids || null, vid: o.vid, g: o.g, t: o.t, long: o.long || "", fear: o.fear || "", trusts: o.trusts || [], rival: o.rival || null,
    secret: o.secret || null, legacy: o.legacy || "", seatVid: o.seatVid || null, foe: o.foe || null, v: o.v || valuesOf(o.by, o.name) || [pick(VALUES12), pick(VALUES12)], tm: o.tm || LIKE[o.by && o.by.temper] || pick(TEMPERS12), prog: o.prog != null ? o.prog : rr(5, 30),
    status: "active", since: c.year, hist: [], ties: {}, canon: !!o.canon, story: o.story || null, kind: o.kind || "folk", after: o.after || null, inst: o.inst || null, know: o.know || null, traj: [], ...told(o.more) };
  if (p.v[0] === p.v[1]) p.v[1] = pick(VALUES12.filter((x) => x !== p.v[0]));
  A.plans[key] = p;
  return p;
}

export function planSeed(c) {
  const A = AG(c);
  if (storyOn(c)) STORY_PLANS.forEach((P0) => {
    const key = P0.ids[0];
    /* a life from before 23 has them in other words, and some of them have come true that never could */
    const was = A.plans[key]; if (was && was.is !== 23) { Object.assign(was, told(P0), { t: was.longDone ? P0.long : P0.t, long: was.longDone ? "" : P0.long, fear: P0.fear, secret: P0.secret || null, legacy: P0.legacy, v: P0.v }); if (was.status === "achieved" && P0.open) { was.status = "active"; was.prog = 70; } delete was.achieved; }
    if (was || !canonPlanAlive(c, P0)) return;
    const id = P0.ids.find((x) => NAMED[x] && !isDead(c, x)) || P0.ids[0];
    if (!NAMED[id] || isPlayerNamed(c, id)) return;
    const vid = namedVillage(id) || "konoha";
    if (!villageExists(c, vid) && vid !== "konoha") return;
    /* what was done before this life began is not done again: whoever is born after the war does not hear that Minato has ended it */
    const past = P0.by && c.year > P0.by && !P0.open, P = !past ? P0 : P0.long && !(P0.lby && c.year > P0.lby) ? { ...P0, t: P0.long, long: "", g: P0.lg || THEN_G[P0.long] || P0.g, by: P0.lby || 0, open: !!P0.lopen, res: P0.lres || null, then: P0.lthen || "", lres: null, lthen: "" } : null; if (!P) return;
    planMake(c, key, { name: NAMED[id].name, ids: P0.ids, vid, seatVid: P0.seatVid, g: P.g, t: P.t, long: P.long, fear: P0.fear, trusts: P0.trusts, rival: P0.rival, secret: P0.secret || null, legacy: P0.legacy, v: P0.v, tm: P0.tm, canon: true, kind: "canon", after: P0.after, inst: P0.inst, more: P });
  });
  /* the ones sitting in the seats */
  liveVillages12(c).forEach((v) => {
    const ln = c.line && c.line[v.id]; const cur = ln && ln.current;
    if (!cur || cur.player || !cur.name) return;
    if (Object.values(A.plans).some((p) => p.name === cur.name && p.status === "active")) return;
    const sc = scarWorst(c, v.id);
    const g = pick(["academy", "hospital", "law", "memorial", "trade", "quiet", "institutions"].concat(sc ? ["feud", "feud"] : []));
    planMake(c, "k:" + v.id + ":" + cur.name, { by: leaderOf(c, v.id), story: cur.id || null, name: cur.name, vid: v.id, g, t: planText(c, g, { foe: sc }), kind: "kage", fear: pick(["Dying in office", "Losing the council", "Another war", "Being forgotten", "The daimyo"]),
      long: pick(["Train a successor", "Write down what a leader has to know", "Open a school in every town"]), legacy: "", foe: sc });
  });
  /* the students you raised, and the rival you made */
  (c.formerStudents || []).filter((st) => !st.dead && st.name).slice(-4).forEach((st) => {
    const key = "s:" + st.name; if (A.plans[key]) return;
    const g = pick(["surpass", "student", "leave", "research", "memorial", "seat", "hospital"]);
    planMake(c, key, { name: st.name, vid: c.village, g, t: planText(c, g, { kage: kageWordFor(c, c.village), rival: c.name }), kind: "student", trusts: [c.name], rival: g === "surpass" ? c.name : null, by: st,
      fear: pick(["Disappointing " + c.name, "Dying young", "Being ordinary", "Becoming like " + c.name]), long: "Train somebody who becomes better than the teacher" });
  });
  if (c.rival && c.rival.name && !A.plans["r:" + c.rival.name]) planMake(c, "r:" + c.rival.name, { name: c.rival.name, vid: c.village, g: "beat", t: planText(c, "beat", { rival: c.name }), kind: "rival", rival: c.name, fear: "Losing to you in front of everybody", by: c.rival });
  /* keep it to a cast you can follow */
  const act = Object.values(A.plans).filter((p) => p.status === "active");
  if (act.length > 28) act.filter((p) => !p.canon).slice(0, act.length - 28).forEach((p) => { delete A.plans[p.key]; });
  const all = Object.keys(A.plans);
  if (all.length > 60) all.filter((k) => A.plans[k].status !== "active").slice(0, all.length - 60).forEach((k) => { delete A.plans[k]; });
}

export function planAlive(c, p) {
  if (p.ids) return !p.ids.some((id) => isDead(c, id));
  if (folkDead(c, p.name) || hasDied(c, p.name)) return false;
  if (p.kind === "student") { const st = (c.formerStudents || []).concat(c.lineStudents || []).find((s2) => s2.name === p.name); return !(st && st.dead); }
  if (p.kind === "kage") { const ln = c.line && c.line[p.vid]; return !(ln && (ln.past || []).some((x) => x.name === p.name && /died|killed|dies/.test(x.left || ""))); }
  return true;
}

/* whoever is in prison or gone cannot work on anything this year */
const keptAway = (c, p) => /* and nobody can beat you in front of others while you are not there */ (p.rival === c.name && (!!c.rogue || !!c.jail)) || (!p.ids && ["held", "caught", "away"].includes(absent(c, p.name)));
/* what the second plan of a leader or a former student is about, so that it has a result of its own */
const THEN_G = { "Train a successor": "student", "Write down what a leader has to know": "research", "Open a school in every town": "academy", "Train somebody who becomes better than the teacher": "student" };
export function planHist(p, y, t) { p.hist.push({ y, t }); if (p.hist.length > 10) p.hist.shift(); }

export function planAchieve(c, L, p) {
  const G2 = PLANS[p.g] || {};
  p.status = "achieved"; p.done = c.year;
  planHist(p, c.year, p.name + " has " + done(p.t) + ".");
  const home = p.vid === c.village;
  const cause = chron(c, { cat: "villages", big: p.canon || home, txt: p.name + " has " + done(p.t) + (p.canon || c.year - p.since < 3 ? "." : (G2.on && !p.longDone ? ", for " : ", after ") + (c.year - p.since) + " years.") });
  const ins = p.inst || G2.inst;
  if (ins) instChange(c, p.vid, ins[0], ins[1], [p.name + " worked on it for " + (c.year - p.since > 1 ? c.year - p.since + " years" : "a year")], { cause });
  if (ins && ins[0] === "academy") ask("school", c, p.vid, 8, p.name + " reformed it");
  const kf = p.know || G2.know;
  if (kf) knowGain(c, p.vid, kf === "any" ? pick(Object.keys(KNOW12)) : kf, p.name, cause);
  if (G2.dist) distAdd(c, p.vid, G2.dist, p.name + " built it", cause);
  if (G2.scar && p.foe) scarAdd(c, p.vid, p.foe, G2.scar, p.name + " made peace");
  if (G2.tale) taleStart(c, cause, p.name, p.vid, "book");
  if (G2.seat) {
    /* a seat is not something a plan takes. the line gives it, or in a sandbox, the council can be talked round */
    if (!p.canon && simMode(c) === "sandbox") { const ln = c.line && c.line[p.vid]; if (ln && ln.current && !ln.current.player) { handOverSeat(c, p.vid, { why: "stood down in favor of " + p.name, quiet: true }); ln.current.name = p.name; ln.current.id = null; c.kages[p.vid] = { named: null, name: p.name, title: kageOrdinal(ln) + " " + kageWordFor(c, p.vid) }; } }
  }
  /* what they want now */
  if (p.long && !p.longDone) {
    p.longDone = true;
    const np = { ...p, status: "active", t: p.long, g: p.lg || THEN_G[p.long] || p.g, by: p.lby || 0, open: !!p.lopen, res: p.lres || null, then: p.lthen || "", prog: rr(5, 20), since: c.year, hist: p.hist.slice(), long: "", achieved: (p.achieved || []).concat([p.t]) };
    np.hist.push({ y: c.year, t: "The next plan is to " + toDo(p.long) + "." });
    AG(c).plans[p.key] = np;
  }
  const more = ask("planDone", c, L, p); ask("planEnded", c, p, true); if (more) chron(c, { cat: "villages", cause, txt: more });
  /* a new Kage from the series is announced by the histories */
  if ((home || (p.you && p.you.help) || p.rival === c.name) && !c.watching && !(p.canon && p.g === "seat")) P(L, (p.kind === "kage" ? "The " + kageWordFor(c, p.vid) + ", " + p.name + "," : p.name) + " has " + done(p.t).split(c.name).join("you") + "." + (p.you && p.you.help ? " You had helped with it." : "") + (more ? " " + more : ""), "g");
}
provide("planLives", planAlive);
const openNow = (c, p) => !!p.canon && simMode(c) !== "sandbox" && (p.open || c.year < (p.by || 0)); provide("planOpen", openNow);
/* they have beaten you in front of people, and that was the plan */
provide("planWon", (c, L, n) => { const p = Object.values((c.ag || {}).plans || {}).find((q) => q.name === n && q.status === "active" && q.rival === c.name && ["beat", "surpass"].includes(q.g)); if (p) planAchieve(c, L, p); });

export function planTick(c, L) {
  const A = AG(c); planSeed(c);
  const W = c.world || {};
  Object.values(A.plans).forEach((p) => {
    if (p.status !== "active") return;
    if (!planAlive(c, p)) {
      p.status = "failed"; p.done = c.year;
      planHist(p, c.year, p.name + " died before it was done.");
      if (p.canon || p.vid === c.village) chron(c, { cat: "deaths", txt: p.name + " had wanted to " + toDo(p.t) + (["beat", "surpass"].includes(p.g) ? ", and never did." : ". That is up to others now.") });
      repNpc(c, p);
      return;
    }
    if (keptAway(c, p)) return;
    /* what a Kage wants to do ends when somebody else sits in the seat */
    if (p.kind === "kage") { const now = c.line && c.line[p.vid] && c.line[p.vid].current; if (now && now.name !== p.name) { p.status = "failed"; p.done = c.year; planHist(p, c.year, p.name + " no longer leads " + vName2(p.vid) + "."); return; } }
    /* a canon turn the histories already took */
    if (p.after && c.year >= p.after[0] && p.g !== p.after[1]) {
      planHist(p, c.year, "The old plan is over. The new one is to " + toDo(p.after[2]) + ".");
      chron(c, { cat: "villages", txt: p.name + " does not want to " + toDo(p.t) + " anymore. The new plan is to " + toDo(p.after[2]) + "." });
      p.g = p.after[1]; p.t = p.after[2]; p.v = p.after[3]; p.prog = 10; p.since = c.year;
      return;
    }
    const G2 = PLANS[p.g] || {};
    const war = atWarWith(c, p.vid).length || (c.war && p.vid === c.village);
    const st = ((W.stability || {})[p.vid]) || 50;
    let d = rr(1, 5) + ((G2.v || []).some((x) => p.v.includes(x)) ? 2 : 0);
    if (p.tm === "impulsive") d += rr(-3, 6);
    if (p.tm === "patient" || p.tm === "cautious") d += 1;
    if (p.tm === "aggressive" && war) d += 2;
    if (war && ["peace", "feud", "quiet", "academy", "mind", "leave"].includes(p.g)) d -= 3;
    if (war && ["shadow", "revenge", "forbidden"].includes(p.g)) d += 2;
    if (st < 40) d -= 2;
    const ment = memoryOf(c, p.name).filter((x) => c.year - x.y <= 3 && /helped|stood with me/.test(x.t)).length;
    d += ment * 2;
    p.prog = cl(p.prog + d);
    if ((G2.seat && !(simMode(c) === "sandbox" && !p.canon))) {
      /* a seat comes when the line says so */
      const ln = c.line && c.line[p.seatVid || p.vid];
      const holds = ln && ln.current && (p.ids ? p.ids.includes(ln.current.id) : ln.current.name === p.name);
      if (holds) p.prog = 100; else p.prog = Math.min(p.prog, 95);
    }
    if (openNow(c, p)) p.prog = Math.min(p.prog, 90);
    /* and in the year of the story it is done: what the Uchiha planned was over in one night in 991, whatever the dice say */
    if (p.canon && simMode(c) !== "sandbox" && !p.open && p.by && c.year >= p.by) { p.prog = 100; if (p.status === "active") planAchieve(c, L, p); return; }
    p.traj = (p.traj || []).concat([p.prog]).slice(-6);
    /* derailment: history remembers the plans that did not work */
    /* what people of the story want comes from the story, unless the dates are open */ const dChance = (p.canon || (p.story && NAMED[p.story])) && simMode(c) !== "sandbox" ? 0 : 3 * simMul(c, "plans");
    if (roll(dChance) && p.prog < 95) {
      const rec = ask("recordOf", c, p.name) || null, opts = DERAILS.filter((x) => (!x.of || x.of.includes(p.g)) && (!x.true || x.true(rec, c)) && (!x.only || (x.only === "folk" && !p.canon) || (x.only === "sandbox" && simMode(c) === "sandbox" && !p.canon)) && (x.k !== "rival" || p.rival) && (x.k !== "mind" || war || (W.wars || []).length));
      const x = pick(opts);
      if (x) {
        const why = x.t.replace("{rival}", p.rival || "a rival");
        planHist(p, c.year, cap(why) + ".");
        if (x.change && !(p.canon && simMode(c) !== "sandbox")) {
          const ng = pick(["peace", "memorial", "leave", "revenge", "law"].filter((g) => g !== p.g && (g !== "law" || villageExists(c, p.vid))));
          planHist(p, c.year, "The new plan is to " + toDo(planText(c, ng, { who: "the dead of this war" })) + ".");
          if (p.canon || p.vid === c.village) chron(c, { cat: "villages", txt: p.name + " " + why + ", and does not want to " + toDo(p.t) + " anymore. The new plan is to " + toDo(planText(c, ng, { who: "the dead of this war" })) + "." });
          p.g = ng; p.t = planText(c, ng, { who: "the dead of this war" }); p.prog = rr(5, 15); p.since = c.year;
        } else if (x.stop && !(p.canon && simMode(c) !== "sandbox")) {
          p.status = "abandoned"; p.done = c.year; ask("planEnded", c, p, false);
          if (x.k === "defect") { const to = pick(liveVillages12(c).filter((v) => v.id !== p.vid)); if (to) { knowSteal(c, p.vid, to.id, "defection", p.name); planHist(p, c.year, "Went to " + to.name + "."); } }
          chron(c, { cat: "villages", big: p.vid === c.village, txt: p.name + " " + why + ", and has given up the plan to " + toDo(p.t) + "." });
        } else {
          p.prog = cl(p.prog + x.d);
          if (p.canon || p.vid === c.village) chron(c, { cat: "villages", txt: p.name + " wants to " + toDo(p.t) + ", but " + why + ". It will take years longer now." });
        }
      }
    }
    if (p.status === "active" && p.prog >= 100) { if (p.rival === c.name && ["beat", "surpass"].includes(p.g) && ask("contestFor", c, p.name)) p.prog = 72; else planAchieve(c, L, p); }
  });
}

/* where somebody's plan belongs: their village, or before the villages, their clan */
const homeOfPlan = (p) => (p.canon && p.ids && namedVillage(p.ids[0])) || p.vid;
export const planWhere = (c, p) => (p.ids && hasDefected(c, p.ids[0]) ? (p.ids[0] === "orochimaru" && villageExists(c, "oto") ? vName2("oto") : "no village") : whereOf(c, { ...p, vid: homeOfPlan(p) }));
const whereOf = (c, p) => (villageExists(c, p.vid) ? vName2(p.vid) : p.ids && namedClan(p.ids[0]) ? "the " + namedClan(p.ids[0]) : "the " + landOf(p.vid).replace(/^the /, ""));

export function planTraj(p) {
  const t = p.traj || []; if (t.length < 3) return "steady";
  const d = t[t.length - 1] - t[0];
  return p.status !== "active" ? p.status : d >= 10 ? "rising" : d <= -5 ? "falling" : "steady";
}

export function planAct(c, L, key, dir) {
  const p = AG(c).plans[key]; if (!p || p.status !== "active") return;
  const loud = c.rank >= 6 ? 22 : c.rank >= 4 ? 14 : 8, Y = (p.you = p.you || {}); Y[dir > 0 ? "help" : "against"] = (Y[dir > 0 ? "help" : "against"] || 0) + 1;
  p.prog = cl(p.prog + dir * loud);
  if (dir > 0) {
    const long = openNow(c, p), debt = long && Y.help % 2 === 0, step = ask("planStep", c, p); if (long) p.prog = Math.min(p.prog, 90);
    remember(c, p.name, "You helped me when I wanted to " + toDo(p.t), debt ? 5 : 3, debt ? 1 : 0);
    planHist(p, c.year, c.name + " helped.");
    P(L, "You helped " + p.name + ", who wants to " + toDo(p.t) + "." + (step ? " " + step : "") + (debt ? " " + p.name + " owes you something now." : ""), "g");
  } else {
    const seen = roll(p.tm === "suspicious" ? 85 : 50);
    if (seen) { Y.seen = c.year; remember(c, p.name, "You worked against me when I wanted to " + toDo(p.t), -4); }
    planHist(p, c.year, c.name + " worked against it" + (seen ? ", and " + p.name + " knows it." : ", and " + p.name + " does not know who it was."));
    P(L, "You worked against " + p.name + ", who wants to " + toDo(p.t) + "." + (seen ? " " + p.name + " has found out that it was you." : " Nobody has found out that it was you."), "n");
  }
  chron(c, { cat: "villages", line: c.name, txt: c.name + (dir > 0 ? " helps " : " works in secret against ") + p.name + ", who wants to " + toDo(p.t) + "." });
  if (p.status === "active" && p.prog >= 100 && !(PLANS[p.g] || {}).seat && !openNow(c, p)) { if (p.rival === c.name && ["beat", "surpass"].includes(p.g) && ask("contestFor", c, p.name)) p.prog = 72; else planAchieve(c, L, p); }
}


/* ---- trust, and the reasons for it ---- */
export function trustOf(c, name) {
  const m = memoryOf(c, name);
  /* whoever lives beside you has one number for that, and it is the same everywhere. For the others it follows from what you have done */
  const rel = ask("relTo", c, name), v = typeof rel === "number" ? Math.round(cl(rel)) : cl(Math.round(50 + m.reduce((a, x) => a + x.w * Math.max(0.35, 1 - (c.year - x.y) / 60) * 4, 0)));
  return { v, word: v >= 80 ? "Trusts you completely" : v >= 62 ? "Trusts you" : v >= 45 ? "Unsure of you" : v >= 28 ? "Distrusts you" : "Does not trust you at all", why: m.slice().reverse().slice(0, 5).map((x) => (x.w > 0 ? "+" : "") + Math.round(x.w * 4) + " · " + x.y + ": " + x.t + (x.by && x.by !== c.name ? " (your " + (relOf(c, x.by) || "family") + ")" : "")) };
}
