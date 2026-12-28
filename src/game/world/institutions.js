/* Institutions, generations, knowledge, the vacuum */
import { ask } from "../systems/registry.js";
import "./minds.js"; /* load order: keep this line first */
import { CLANS, GREAT_VILLAGES, VILLAGES } from "../data/villages.js";
import { NAMED, freshName, newsItem } from "../data/shinobi.js";
import { chron, relOf } from "./chronicle.js";
import { atWarWith } from "./lands.js";
import { MOVEMENT_KINDS, chronChain, momentOf, movementStart } from "./consequences.js";
import { remember, shortTxt } from "./memory.js";
import { AG, h12, instVillages, lineNames12, liveVillages12, planHist, simMode } from "./minds.js";
import { distAdd, philOf, scarAdd, softLeader } from "./legacy.js";
import { VILLAGE_FOUNDED, addTitle, cap, villageExists } from "./kagelines.js";
import { joinList, liveFoes } from "../war/greatwars.js";
import { vName2 } from "./incidents.js";
import { P, cl, pick, roll, rr } from "../core/helpers.js";
import { FIELDS } from "../data/discoveries.js";
import { blockedBy } from "../systems/discover.js";
import { frictionOf } from "./friction.js";
import { notables } from "./book.js";
import { toDo } from "../data/plans.js";
import { stand } from "../core/outlook.js";
import { firstName } from "../core/text.js";
import { absent, recordsOf } from "../core/records.js";


/* ============================ 4. INSTITUTIONS REACT ============================ */
/* how one speaks of them in a sentence, where the name on the page would look odd */
const WITH = { intel: "the intelligence division", hospital: "the hospital", police: "the police", prison: "the prison", archives: "the archives", press: "the newspapers", temple: "the temples", council: "the council" };
export const INST12 = {
  academy: { n: "The Academy", phils: ["Graduate children early, because the village needs soldiers", "Nobody graduates before they are ready", "Teach them to think before you teach them to kill"] },
  council: { n: "The Council", phils: ["The Kage decides, and the council gives advice", "Nothing happens without a vote", "The clans decide"] },
  elders: { n: "The Clan Elders", many: true, phils: ["Our own blood comes first", "The village comes first", "Keep the old customs"] },
  hospital: { n: "The Hospital", phils: ["Heal them quickly, and send them back", "Put a medic into every squad", "Treat everybody, whoever they are", "Treat the mind as well as the body"] },
  intel: { n: "Intelligence Division", phils: ["Know everything, and tell nobody", "Answer to the council", "Watch our own people before the enemy"] },
  police: { n: "The Police", many: true, phils: ["Order comes first", "The law is the same for shinobi", "Stay out of the quarrels of the clans"] },
  anbu: { n: "ANBU", phils: ["Do what the Kage orders", "Serve the village, and not the Kage", "ANBU decides for itself"] },
  court: { n: "The Daimyo's Court", phils: ["The village serves the country", "Do not interfere with the shinobi", "Spend less money on the army"] },
  guilds: { n: "The Merchant Guilds", many: true, phils: ["Earn money with the wars", "Trade with everybody", "Pay the council to decide in our favor"] },
  temple: { n: "The Temples", many: true, phils: ["Pray for the dead", "Preach against war", "Bless whoever wins"] },
  prison: { n: "The Prison", phils: ["Punish the prisoners", "Only keep them locked up", "Make better people of them"] },
  archives: { n: "The Archives", many: true, phils: ["Keep everything", "Only keep what the Kage allows", "Open the records to everybody"] },
  press: { n: "The Press", phils: ["Print what the Kage's office says", "Print what sells", "Print what is true"] },
};

export const INST_SEED = { kiri: { academy: 0, anbu: 2, press: 0 }, konoha: { academy: 1, anbu: 0, police: 2, archives: 1, elders: 2 }, kumo: { academy: 0, guilds: 0, court: 1 }, iwa: { academy: 0, elders: 0, court: 0 }, suna: { court: 2, hospital: 0, guilds: 0 } };

export function instOf(c, vid, ro) {
  if (!vid) return null;
  if (ro) { const I0 = c.ag && c.ag.inst && c.ag.inst[vid]; if (I0) return I0; }
  const A = ro ? { inst: {} } : AG(c);
  if (!A.inst[vid]) {
    const I = {};
    Object.keys(INST12).forEach((k) => {
      const s = (INST_SEED[vid] || {})[k];
      I[k] = { p: s != null ? s : h12(vid + k) % INST12[k].phils.length, since: VILLAGE_FOUNDED[vid] || 890, hist: [] };
    });
    A.inst[vid] = I;
  }
  return A.inst[vid];
}

export function instChange(c, vid, k, to, because, opts) {
  opts = opts || {};
  if (!vid || !INST12[k] || !villageExists(c, vid)) return false;
  const I = instOf(c, vid); const x = I[k];
  if (!x || x.p === to || to == null || to >= INST12[k].phils.length) return false;
  const D = INST12[k]; const from = x.p;
  const chain = [].concat(because || []).filter(Boolean);
  const id = chron(c, { cat: "villages", cause: opts.cause || null, line: opts.by === c.name ? c.name : null, big: !!opts.big || (vid === c.village && !!opts.by),
    txt: D.n + " of " + vName2(vid) + (D.many ? " have" : " has") + " a new creed: “" + D.phils[to] + "”. Before, it was “" + D.phils[from] + "”." + (chain.length ? " The reason: " + chain.join(", and ") + "." : "") });
  x.hist.push({ y: c.year, from, to, because: chain, by: opts.by || null, id });
  if (x.hist.length > 8) x.hist.shift();
  x.p = to; x.since = c.year;
  if (vid === c.village && !c.watching) newsItem(c, D.n + (D.many ? " have" : " has") + " a new creed: “" + D.phils[to] + ".”", "THE VILLAGES");
  if (opts.by) { const A = AG(c); A.reforms.push({ y: c.year, vid, by: opts.by, k, to }); if (A.reforms.length > 40) A.reforms.shift(); }
  return true;
}

/* the why-chain: every change that led here, oldest first */
export function instWhy(c, vid, k) {
  const x = (instOf(c, vid, true) || {})[k]; if (!x) return [];
  if (!x.hist.length) return ["It has believed this since " + (x.since || "the founding") + ". It has not changed since then."];
  const last = x.hist[x.hist.length - 1];
  const up = last.id ? chronChain(c, last.id).up.map((e) => e.y + ": " + shortTxt(e.txt, 90)) : [];
  return up.slice(-3).concat(last.because.map((b) => last.y + ": " + cap(b))).concat(x.hist.length > 1 ? ["Before that it believed “" + INST12[k].phils[last.from] + ",” from " + (x.hist[x.hist.length - 2] ? x.hist[x.hist.length - 2].y : x.since) + "."] : []);
}

export function instTick(c, L) {
  const A = AG(c); const W = c.world || {};
  instVillages(c).forEach((v) => {
    const vid = v.id; const I = instOf(c, vid);
    const war = atWarWith(c, vid).length || (c.war && vid === c.village);
    A.peace[vid] = war ? 0 : (A.peace[vid] || 0) + 1;
    const pz = A.peace[vid]; const Ld = (W.lands || {})[vid] || {};
    const nudge = (k, to, because, p) => { if (I[k].p !== to && c.year - (I[k].since || 0) >= 6 && roll(p)) instChange(c, vid, k, to, because); };
    if (war) { nudge("academy", 0, ["there is a war, and there are not enough shinobi"], 5); nudge("hospital", 0, ["there is a war, and there are not enough beds"], 5); nudge("press", 0, ["there is a war, and the Kage's office reads every page before it is printed"], 4); nudge("guilds", 0, ["there is a war, and the army pays best"], 4); }
    if (pz >= 15) { nudge("academy", pz >= 30 ? 2 : 1, ["there has been no war for " + pz + " years, and parents do not want their children to graduate so young anymore"], 4); nudge("hospital", 3, ["there has been no war for " + pz + " years, and the doctors have time for nightmares and grief"], 3); nudge("prison", 2, ["there has been no war for " + pz + " years, and there are no prisoners of war anymore"], 3); nudge("guilds", 1, ["there has been no war for " + pz + " years, and the roads are safe"], 3); }
    if ((W.disasters || []).some((d) => d.vid === vid && d.y === c.year)) nudge("temple", 0, ["many people died in the " + ((W.disasters || []).find((d) => d.vid === vid && d.y === c.year) || { n: "disaster" }).n.toLowerCase() + " this year"], 30);
    if (Ld.prosper != null && Ld.prosper < 30) nudge("court", 2, ["the country is poor, and the daimyo has to save money"], 5);
    const outNow = (c.secrets || []).filter((s) => s.vid === vid && (s.fate === "published" || s.fate === "leaked") && !s.v12seen);
    outNow.forEach((s) => { s.v12seen = c.year; });
    if (outNow.length) nudge("press", 2, ["a newspaper printed that " + outNow[0].truth + ", and nobody was punished for it"], 60);
    /* movements that won this year */
    (W.movements || []).filter((m) => m.vid === vid && m.outcome === "won" && m.done === c.year).forEach((m) => {
      const map = { academy: ["academy", 2], reform: ["archives", 2], civil: ["council", 1], antiwar: ["temple", 1], open: ["guilds", 1], closed: ["police", 0], veterans: ["hospital", 1] };
      const to = map[m.kind];
      if (to) instChange(c, vid, to[0], to[1], [m.n + " had asked for it"], { cause: m.root });
      if (m.kind === "gen") genUndo(c, L, m);
      if (m.kind === "veterans") distAdd(c, vid, "memorial", m.n + " had asked for it", m.root);
    });
  });
}

/* the Kage can change a creed; a jonin can only ask */
export function instReform(c, L, vid, k, to) {
  const I = instOf(c, vid); if (!I || !I[k]) return;
  const post = postHeldBy(c, vid, k) === c.name;
  const kage = c.rank >= 6 && !c.rogue && vid === c.village;
  if (kage || post) {
    const ok = kage ? true : roll(70);
    if (!ok) { P(L, "You gave the order. The people of " + INST12[k].n.toLowerCase() + " did not follow it. You can try again next year.", "n"); return; }
    instChange(c, vid, k, to, [c.name + ", who leads " + (kage ? "the village" : "it") + ", gave the order"], { by: c.name, big: true });
    P(L, INST12[k].n + (INST12[k].many ? " have" : " has") + " a new creed: “" + INST12[k].phils[to] + ".”", "g");
    stand(c, { tradition: -6 }, INST12[k].n + " of " + vName2(vid) + ": you gave it a new creed");
    return;
  }
  const odds = cl(18 + (c.standing || 0) / 4 + (c.rank >= 5 ? 10 : 0), 8, 60);
  if (roll(odds)) { instChange(c, vid, k, to, [c.name + " asked the Kage's office for it"], { by: c.name }); P(L, "The Kage's office agreed to your petition. " + INST12[k].n + (INST12[k].many ? " have" : " has") + " a new creed: “" + INST12[k].phils[to] + ".”", "e"); }
  else { remember(c, "the Kage's office", "You petitioned us about " + INST12[k].n.toLowerCase(), -1); P(L, "You handed in your petition. It was accepted, and nothing came of it.", "n"); }
  chron(c, { cat: "villages", line: c.name, txt: c.name + " asks the Kage's office for a new creed for " + INST12[k].n.toLowerCase() + ": “" + INST12[k].phils[to] + ".”" });
}


/* ============================ 5. GENERATIONS DISAGREE ============================ */
export const CREEDS = {
  never: { n: "The Ash Generation", d: "that war is the fault of everybody who allows it", inst: { academy: 2, temple: 1, court: 2 }, vals: ["peace", "compassion"], vs: "strength" },
  strength: { n: "The Iron Generation", d: "that a village which is weak will be attacked", inst: { academy: 0, anbu: 0, intel: 0 }, vals: ["power", "duty"], vs: "never" },
  open: { n: "The Open Road Generation", d: "that people from other villages do not have to be enemies", inst: { guilds: 1, press: 2, archives: 2 }, vals: ["freedom", "peace"], vs: "ownfirst" },
  ownfirst: { n: "The Lean Years Generation", d: "that a village should feed its own people before it helps others", inst: { guilds: 0, police: 0 }, vals: ["tradition", "duty"], vs: "open" },
  truth: { n: "The Archive Generation", d: "that the village has lied to their parents", inst: { archives: 2, press: 2, intel: 1 }, vals: ["knowledge", "freedom"], vs: "blood" },
  blood: { n: "The Old Names", d: "that the clans built the village and should lead it", inst: { elders: 0, council: 2 }, vals: ["tradition", "loyalty"], vs: "truth" },
  undo: { n: "The Grandchildren", d: "that much of what their grandparents decided was wrong", inst: {}, vals: ["freedom", "ambition"], vs: null },
};

MOVEMENT_KINDS.gen = { n: ["The Grandchildren's Petition", "The Young Council", "The Second Vote"], goal: "Take back a decision of the last generation", win: "The council of {V} has taken back the old decision", lose: "The council of {V} keeps the old decision" };

MOVEMENT_KINDS.veterans = { n: ["The Old Soldiers' League", "The Returned", "The Scarred Hands"], goal: "Get a pension and a memorial for the veterans", win: "The veterans of {V} get a pension and a memorial", lose: "The veterans of {V} have been given nothing" };

export function genTick(c, L) {
  const A = AG(c); const W = c.world || {};
  instVillages(c).forEach((v) => {
    const vid = v.id;
    const mine = A.gens.filter((g) => g.vid === vid);
    const last = mine[mine.length - 1];
    if (!last || c.year - last.y >= 14) {
      /* what the youth of this generation looked like */
      const from = c.year - 20, to = c.year - 6;
      const warEvents = (c.chron || []).filter((x) => x.y >= from && x.y <= to && x.cat === "war" && x.txt.includes(v.name)).length + (A.warYears && A.warYears[vid] ? A.warYears[vid].filter((y) => y >= from && y <= to).length : 0);
      const lost = (A.warLost || []).filter((x) => x.vid === vid && x.y >= from && x.y <= to).length;
      const dz = (W.disasters || []).filter((d) => d.vid === vid && d.y >= from && d.y <= to).length;
      const secrets = (c.secrets || []).filter((s) => s.vid === vid && (s.fate === "published" || s.fate === "leaked")).length;
      const reforms = A.reforms.filter((r) => r.vid === vid && r.y >= c.year - 30).length;
      let creed = lost ? (roll(60) ? "strength" : "never") : warEvents >= 3 ? (roll(65) ? "never" : "strength") : dz >= 2 ? "ownfirst" : secrets ? "truth" : ((W.lands || {})[vid] || {}).prosper >= 60 ? "open" : pick(["blood", "open", "truth", "ownfirst"]);
      if (last && reforms >= 2 && roll(35)) creed = "undo";
      if (!last) creed = pick(["blood", "open", "strength", "ownfirst"]);
      /* a generation defines itself against the one before it, not as a copy of it */
      if (last && creed === last.creed) creed = CREEDS[last.creed].vs && roll(60) ? CREEDS[last.creed].vs : pick(Object.keys(CREEDS).filter((k) => k !== last.creed && k !== "undo"));
      /* the most influential village's culture travels */
      const inf = softLeader(c, "cultural");
      if (inf && inf !== vid && roll(15) && creed !== "undo") creed = "open";
      const C = CREEDS[creed];
      const kids = vid === c.village ? (c.kids || []).filter((k) => !k.dead && k.age >= 18 && k.age <= 40) : [];
      const known = vid === c.village && !c.rogue ? ask("castFor", c, { num: [3, 4], age: 20 }) : null, leader = kids.length && roll(35) ? pick(kids).name : known && roll(60) ? known.name : freshName(c, null);
      const g = { id: (A.genNo = (A.genNo || 0) + 1), vid, creed, n: C.n, born: [from - 12, to - 12], y: last ? c.year : c.year - rr(4, 22), leader, str: last ? rr(15, 30) : rr(35, 60), done: null, fam: kids.some((k) => k.name === leader) };
      A.gens.push(g);
      const home = vid === c.village;
      if (last) g.root = chron(c, { cat: "villages", big: home && !!last, txt: "A new generation has grown up in " + v.name + ". People call it " + g.n + ", because it believes " + C.d + "." + (g.fam ? " It listens to " + leader + ", " + (relOf(c, leader) || "your child") + "." : "") });
      if (home && last && CREEDS[last.creed] && CREEDS[last.creed].vs === creed && !c.watching) newsItem(c, "Parents and children argue in many houses of " + v.name + ". The older ones believe " + CREEDS[last.creed].d + ", and the younger ones " + C.d + ".", "THE VILLAGES");
    }
    /* influence rises, peaks and fades with age */
    mine.forEach((g) => {
      if (g.done) return;
      const age = c.year - g.y;
      g.str = cl(age < 10 ? g.str + rr(2, 5) : age < 30 ? g.str + rr(-2, 3) : g.str - rr(2, 5));
      if (age > 55 || g.str <= 0) { g.done = c.year; return; }
      if (g.str >= 55 && roll(4)) {
        const C = CREEDS[g.creed];
        const targets = Object.entries(C.inst || {}).filter(([k, to]) => (instOf(c, vid)[k] || {}).p !== to);
        const t = pick(targets);
        if (t) instChange(c, vid, t[0], t[1], [g.n + " has become influential, and it believes " + C.d], { cause: g.root });
      }
      if (g.creed === "undo" && g.str >= 40 && roll(12) && !g.moved) {
        g.moved = true;
        const m = movementStart(c, "gen", vid, g.root);
        if (m) {
          m.leader = g.leader; m.gen = g.id;
          const rf = A.reforms.filter((r) => r.vid === vid && r.k).slice(-1)[0];
          if (rf) {
            m.undo = rf;
            const byLine = rf.by && lineNames12(c).includes(rf.by);
            const rel = byLine ? (rf.by === c.name ? "you" : "your " + (relOf(c, rf.by) || "ancestor")) : rf.by;
            chron(c, { cat: "villages", cause: g.root, big: byLine, line: byLine ? c.name : null, txt: g.leader + (g.fam ? ", " + (relOf(c, g.leader) || "your child") + "," : "") + " leads " + m.n + ", which wants to get rid of a creed of " + INST12[rf.k].n.toLowerCase() + ": “" + INST12[rf.k].phils[rf.to] + "”. It goes back to " + (rel || "the Kage's office") + ", in " + rf.y + "." });
          }
        }
      }
    });
  });
  if (A.gens.length > 40) A.gens = A.gens.filter((g) => !g.done || c.year - g.done < 30).slice(-40);
}

export function genUndo(c, L, m) {
  const rf = m.undo; if (!rf || !rf.k) return;
  const x = (instOf(c, rf.vid) || {})[rf.k]; if (!x || x.p !== rf.to) return;
  const back = (x.hist.slice().reverse().find((h) => h.to === rf.to) || {}).from;
  if (back != null) instChange(c, rf.vid, rf.k, back, [m.n + " had asked for it"], { cause: m.root, big: true });
}

export const genVoice = (c, vid) => (((c.ag || {}).gens) || []).filter((g) => g.vid === vid && !g.done).sort((a, b) => b.str - a.str);


/* ============================ 6. KNOWLEDGE MOVES ============================ */
/* What a village knows is what it has found out (systems/discover.js, data/discoveries.js). Four of the eight fields are worth stealing, selling and taking along when somebody leaves,
   and one of them decides how well an army is equipped. Nothing is counted a second time here: this only moves answers from one village to another. f: which field it is */
export const KNOW12 = { medical: { n: "Medicine", f: 0 }, sealing: { n: "Sealing", f: 1 }, weapons: { n: "Weapons", f: 2 }, intel: { n: "Intelligence", f: 3 } };
const foundBy = (c, vid) => ((c.disc || {}).V || {})[vid] || null;
/* how far a village is in each of them, from 0 to 5, and the newest answer */
export function knowOf(c, vid) {
  const S = foundBy(c, vid), K = { last: {} };
  Object.keys(KNOW12).forEach((k) => { const f = KNOW12[k].f, q = S ? S.q[f] : 0, a = q ? FIELDS[f].q[q - 1].a.find((x) => S.got[x.n]) : null; K[k] = q; K.last[k] = a ? a.n : null; });
  return K;
}
/* years of work by one person, or a decision of the leader, bring the next answer much closer. Whoever it was is remembered for it */
export function knowGain(c, vid, f, who, cause) {
  const S = foundBy(c, vid); if (!S || !KNOW12[f] || !villageExists(c, vid)) return null; const i = KNOW12[f].f; if (S.q[i] >= 5) return null;
  S.p[i] += 0.55; c.disc.hand = { ...(c.disc.hand || {}), [vid + ":" + i]: { who, y: c.year, cause: cause || null } }; return i;
}
/* an answer that one village has and the other does not: stolen, sold, or taken along by somebody who has left. The two cannot both have what does not go together */
export function knowSteal(c, from, to, how, who, L) {
  const A1 = foundBy(c, from), B = foundBy(c, to); if (!A1 || !B) return null;
  const x = pick(Object.keys(KNOW12).map((k) => { const f = KNOW12[k].f, q = B.q[f]; if (q >= 5 || q >= A1.q[f]) return null; const a = FIELDS[f].q[q].a.find((y) => A1.got[y.n]); return a && !blockedBy(B, a.n) ? { k, f, a } : null; }).filter(Boolean)); if (!x) return null;
  B.got[x.a.n] = { y: c.year, how, from, ...(who ? { who } : {}) }; B.q[x.f] += 1; B.p[x.f] = 0; const n = x.a.n, a = vName2(from), b = vName2(to);
  const txt = how === "stolen" ? (who ? who + " has stolen the plans for something that only " + a + " had, and has sold them to " + b + ": " + n + "." : b + " has stolen the plans for something that only " + a + " had: " + n + ".") : how === "traded" ? a + " has sold what it knows to " + b + ": " + n + "." : (who || "A researcher") + " has left " + a + " for " + b + ", and took the plans for " + n + " along.";
  if (from === c.village || to === c.village || who || roll(40)) chron(c, { cat: how === "traded" ? "villages" : "outlaws", big: from === c.village && how !== "traded", txt });
  if (L && !c.watching && to === c.village) P(L, txt + " " + x.a.d, "n"); if (how === "stolen") scarAdd(c, from, to, 20, b + " stole the plans for " + n + " from " + a); return n;
}

export function knowTick(c, L) {
  const vs = liveVillages12(c).filter((v) => foundBy(c, v.id));
  /* it does not stay where it was made. Spies go to enemies, traders to friends, and people leave a village that is falling apart */
  vs.forEach((a) => vs.forEach((b) => {
    if (a.id === b.id || !Object.values(KNOW12).some((k) => foundBy(c, a.id).q[k.f] > foundBy(c, b.id).q[k.f])) return;
    const enemies = atWarWith(c, a.id).includes(b.id), Ib = GREAT_VILLAGES.includes(b.id) ? instOf(c, b.id) : null, Ka = knowOf(c, a.id), Kb = knowOf(c, b.id), angry = (frictionOf(c, a.id, b.id) || {}).n || 0;
    if (Kb.intel >= Ka.intel - 1 && roll(0.9 + (enemies ? 2.4 : 0) + angry / 45 + (Ib && Ib.intel.p === 0 ? 0.3 : 0))) knowSteal(c, a.id, b.id, "stolen", null, L);
    else if (!enemies && angry < 25 && roll(0.9 + (Ib && Ib.guilds.p === 1 ? 0.5 : 0) + (softLeader(c, "informational") === a.id ? 0.3 : 0))) knowSteal(c, a.id, b.id, "traded", null, L);
    else if ((((c.world || {}).stability || {})[a.id] || 50) < 38 && roll(0.6)) knowSteal(c, a.id, b.id, "defection", freshName(c), L);
  }));
  /* and it comes back at you in somebody else's army */
  if (c.war && !c.rogue && foundBy(c, c.village)) {
    const A = AG(c), Kh = knowOf(c, c.village);
    liveFoes(c.war).filter((f) => f.kind === "village" && villageExists(c, f.key) && foundBy(c, f.key)).forEach((f) => {
      const diff = knowOf(c, f.key).weapons - Kh.weapons, tag = c.war.name + ":" + f.key, F = foundBy(c, f.key), mine = Object.keys(F.got).find((n) => F.got[n].from === c.village && F.got[n].how !== "traded" && FIELDS[2].q.some((q) => q.a.some((x) => x.n === n)));
      if (diff) c.war.momentum = cl(c.war.momentum - Math.max(-2, Math.min(2, diff)));
      if (mine && !(A.seenTech || []).includes(tag)) { A.seenTech = (A.seenTech || []).concat([tag]).slice(-20); const t = f.name + " is using something against " + vName2(c.village) + " that was made in " + vName2(c.village) + ": " + mine + ". It was " + (F.got[mine].how === "stolen" ? "stolen" : "taken along by somebody who left") + " in " + F.got[mine].y + "."; chron(c, { cat: "war", big: true, txt: t }); if (!c.watching) P(L, t, "b"); }
    });
  }
}


/* ============================ 7–8. THE VACUUM, AND WHO FILLS IT ============================ */
export const VAC_FX = {
  kage: ["The council cannot agree on who speaks for the village", "ANBU carries out orders that nobody has signed", "The daimyo's court has sent somebody who is supposed to help", "A neighboring village sends patrols across the border", "Two clans have stopped paying their share", "The Academy is closed, because nobody pays the teachers"],
  clan: ["Two cousins both say that they lead the clan", "The elders of the clan do not meet anymore", "A branch of the family does not answer letters anymore", "Nobody knows who may sign for the clan's money", "The clan does not take any missions until it has decided", "Two weddings have been called off, because nobody can agree to them", "The other clans ask each of the cousins for something different, and get it"],
  org: ["The deputies have divided the money among themselves", "Half of the members are waiting to see who wins", "The members argue about what the group is for", "Three of the best members have left and work alone", "Somebody has taken the list with the names of all members", "Two people give orders, and one says the opposite of the other", "The clients do not pay until it is clear who leads", "The members in other countries have stopped sending reports"],
  teacher: ["The students have gone to other teachers", "Somebody has taken the notes and will not give them back", "The last student wants to finish what the teacher had begun"],
};

/* "Jomo Yotsuki of the Yotsuki" says the name of the family twice */
const plainly = (who) => String(who || "somebody").replace(/^(\S+ (\S+)) of the \2$/, "$1"), inside = (who) => plainly(who).replace(/^The /, "the ");
export function vacuumOpen(c, vid, role, who0, why) {
  const who = plainly(who0);
  const A = AG(c);
  const fx = VAC_FX[role] || VAC_FX.kage;
  const n = 2;
  const list = []; const pool = fx.slice();
  for (let i = 0; i < n && pool.length; i++) list.push(pool.splice(h12(who + i + c.year) % pool.length, 1)[0]);
  const vc = { id: (A.vacNo = (A.vacNo || 0) + 1), vid, role, who, y: c.year, why: why || null, fx: list, closed: null, steadied: 0 };
  A.vac.push(vc); if (A.vac.length > 16) A.vac.shift();
  if (role === "kage" && c.world && c.world.stability && vid) c.world.stability[vid] = cl((c.world.stability[vid] || 50) - rr(3, 8));
  if (role === "kage" && vid && GREAT_VILLAGES.includes(vid) && roll(35)) { const I = instOf(c, vid); if (I.anbu.p !== 2) instChange(c, vid, "anbu", 2, [plainly(who) + " is dead, and nobody gives orders to ANBU"]); }
  vc.root = chron(c, { cat: "villages", big: vid === c.village && role === "kage", txt: (VILLAGES.some((v) => v.id === vid) && villageExists(c, vid) ? vName2(vid) + " has lost " + inside(who) : plainly(who) + " is gone") + ". Now " + list.map((x) => (/^[A-Z]{2}/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1))).join(", and ") + "." });
  return vc;
}

export function vacuumTick(c, L) {
  const A = AG(c);
  /* who died in office */
  liveVillages12(c).forEach((v) => {
    const ln = c.line && c.line[v.id]; const cur = ln && ln.current;
    const was = A.seat[v.id];
    if (cur && was && was !== cur.name) {
      const past = (ln.past || []).slice().reverse().find((x) => x.name === was);
      if (past && /died|killed|dies|deposed|taken|hunted/.test(past.left || "")) vacuumOpen(c, v.id, "kage", was, past.left);
    }
    A.seat[v.id] = cur ? cur.name : null;
  });
  Object.entries(c.clanHeads || {}).forEach(([clan, h]) => {
    const was = A.heads[clan];
    if (was && was !== h && roll(60)) {
      const cv = (CLANS.find((x) => x.n === clan) || {}).v || null;
      const vc = vacuumOpen(c, cv && villageExists(c, cv) ? cv : null, "clan", was + " of the " + clan, null);
      if (roll(25)) chron(c, { cat: "villages", cause: vc.root, txt: "The " + clan + " are divided. " + h + " leads them now, and " + freshName(c, clan) + " has left with a third of the family." });
    }
    A.heads[clan] = h;
  });
  (c.orgs || []).forEach((o) => {
    const was = A.orgLead[o.id];
    if (was && o.leader && was !== o.leader && !o.gone) { vacuumOpen(c, null, "org", was + " of " + o.n); o.str = cl(o.str - 3); }
    A.orgLead[o.id] = o.leader || null;
  });
  /* a teacher's death changes their students' plans */
  const deadNow = (c.dead || []).slice(A.deadSeen || 0);
  A.deadSeen = (c.dead || []).length;
  deadNow.forEach((id) => {
    const nm = NAMED[id] && NAMED[id].name; if (!nm) return;
    Object.values(A.plans).forEach((p) => {
      if (p.status !== "active" || !p.trusts.includes(nm)) return;
      planHist(p, c.year, nm + "'s death changed them.");
      if (roll(40) && !(p.canon && simMode(c) !== "sandbox")) { /* people of the story go on with what the story has for them */
        const ng = p.v.includes("revenge") || p.tm === "aggressive" ? "revenge" : "memorial";
        const nt = ng === "revenge" ? "Avenge " + nm : "Finish what " + nm + " started";
        chron(c, { cat: "villages", txt: p.name + " does not want to " + toDo(p.t) + " anymore, because of the death of " + nm + ". The new plan is to " + toDo(nt) + "." });
        p.g = ng; p.t = nt; p.prog = rr(10, 25); p.since = c.year;
      } else p.prog = cl(p.prog + 10);
    });
  });
  A.vac.forEach((vc) => { if (!vc.closed && c.year - vc.y >= 2 + (vc.steadied ? -1 : 0)) { vc.closed = c.year; if (vc.vid === c.village) chron(c, { cat: "villages", cause: vc.root, txt: (vc.vid && villageExists(c, vc.vid) ? vName2(vc.vid) + " works as it should again" : "It has become quiet again") + ", " + (c.year - vc.y === 1 ? "a year" : (c.year - vc.y) + " years") + " after it lost " + inside(vc.who) + "." }); } });
}

export function vacuumSteady(c, L, id) {
  const vc = AG(c).vac.find((x) => x.id === id && !x.closed); if (!vc) return;
  vc.steadied += 1;
  if (c.world && c.world.stability && vc.vid) c.world.stability[vc.vid] = cl((c.world.stability[vc.vid] || 50) + (c.rank >= 5 ? 6 : 3));
  c.standing = cl((c.standing || 0) + 2);
  chron(c, { cat: "villages", cause: vc.root, line: c.name, txt: c.name + " does the work of a leader for a season, after " + vc.who + "." });
  P(L, "You did the work of the leader for a season, and the village has noticed it.", "g");
}

/* the posts that are not the seat */
export const POSTS12 = [["academy", "Headmaster of the Academy"], ["hospital", "Director of the Hospital"], ["intel", "Head of Intelligence"], ["anbu", "Commander of ANBU"]];

export function postsOf(c, vid) {
  const A = AG(c);
  if (!A.posts[vid]) {
    const I = instOf(c, vid); const o = {};
    POSTS12.forEach(([k]) => { const q = vid === c.village && !c.rogue ? ask("castFor", c, { num: [4, 5], age: 34 }) : null; o[k] = { name: q ? q.name : freshName(c, null), age: q && q.age ? q.age : rr(38, 58), since: c.year - rr(1, 12), p: I[k].p }; });
    A.posts[vid] = o;
  }
  /* nobody has two of them. Before 23 the successor of one could be the holder of another */
  const o = A.posts[vid], seen = []; Object.values(o).forEach((q) => { if (q && !q.you && seen.includes(q.name)) q.name = freshName(c, null); if (q) seen.push(q.name); });
  return o;
}

export const postHeldBy = (c, vid, k) => { const Pp = (AG(c).posts || {})[vid]; return Pp && Pp[k] ? Pp[k].name : null; };

/* who could have it: people from your year who have come far, and people from the village whom others have heard of. A stranger only if there is nobody else */
function fitting(c, vid, used) {
  const l = (vid === c.village && !c.rogue ? ((c.peers || {}).p || []).filter((p) => p.alive !== false && !p.rogue && !p.st && !p.id && (p.rank || 0) >= 4 && (p.age || 0) >= 27) : []).concat(notables(c, vid).filter((p) => c.year - p.b >= 27)).filter((p) => !used.includes(p.name)), p = pick(l);
  used.push(p ? p.name : null); return p ? { name: p.name, temper: p.temper || null, yours: !p.did, age: p.age || (p.b ? c.year - p.b : null) } : { name: freshName(c, null) };
}
export function succOpen(c, vid, k, why) {
  const A = AG(c); const I = instOf(c, vid); const D = INST12[k];
  if (A.succ.some((s) => !s.done && s.vid === vid && s.k === k)) return;
  const others = D.phils.map((_, i) => i).filter((i) => i !== I[k].p);
  const gen = genVoice(c, vid)[0];
  const reformTo = gen && CREEDS[gen.creed].inst[k] != null && CREEDS[gen.creed].inst[k] !== I[k].p ? CREEDS[gen.creed].inst[k] : pick(others);
  const used = POSTS12.map(([q]) => postHeldBy(c, vid, q)).filter(Boolean).concat(A.succ.filter((s) => !s.done && s.vid === vid).flatMap((s) => s.cands.map((x) => x.name))), cands = [
    { ...fitting(c, vid, used), faction: "the old guard", p: I[k].p, str: rr(35, 55) },
    { ...fitting(c, vid, used), faction: gen && reformTo === CREEDS[gen.creed].inst[k] ? gen.n : pick(["the reformers", "the young instructors", "the council's people"]), p: reformTo, str: rr(28, 50) },
  ];
  const vet = A.vets.find((x) => x.vid === vid && x.alive);
  if (vet && roll(50)) cands.push({ ...fitting(c, vid, used), faction: "the veterans of " + vet.war.replace(/^The /, "the "), p: { academy: 0, hospital: 1, intel: 0, anbu: 0 }[k], str: rr(20, 40) + Math.round(vet.n * 2) });
  if (vid === c.village) {
    const kid = (c.kids || []).find((x) => !x.dead && x.age >= 28);
    const st = (c.formerStudents || []).find((x) => !x.dead && x.alive !== false && !x.rogue && (x.rank >= 4 || /Jonin|Elite/.test(x.rank || "")));
    const fam = kid && roll(45) ? { name: kid.name, faction: "your family", fam: true } : st && roll(45) ? { name: st.name, faction: "your student's friends", fam: true } : null;
    if (fam) cands.push({ ...fam, p: (philOf(c).mercy || 0) > 10 ? Math.min(D.phils.length - 1, 2) : 0, str: rr(25, 45) + Math.round((c.standing || 0) / 6) });
  }
  const s = { id: (A.succNo = (A.succNo || 0) + 1), vid, k, post: (POSTS12.find((x) => x[0] === k) || [k, D.n])[1], why, cands, due: c.year + 1, backed: null, stood: false, done: null, y: c.year };
  s.root = chron(c, { cat: "villages", big: vid === c.village, txt: vName2(vid) + " needs a new " + s.post + ", because " + why + ". " + joinList(cands.map((x) => x.name + (x.yours ? " from your year" : "") + " (for " + x.faction + ")")) + " want to do it." });
  A.succ.push(s);
  if (A.succ.length > 24) A.succ = A.succ.filter((x) => !x.done || c.year - x.done < 25).slice(-24);
}

export function succBack(c, L, id, idx) {
  const s = AG(c).succ.find((x) => x.id === id && !x.done); if (!s) return;
  if (idx === "self") {
    if (s.stood) return;
    s.stood = true;
    s.cands.push({ name: c.name, faction: "yourself", p: instOf(c, s.vid)[s.k].p, str: rr(25, 40) + Math.round((c.standing || 0) / 3) + (c.rank >= 5 ? 10 : 0), you: true });
    s.backed = s.cands.length - 1;
    P(L, "You have said that you want to be the " + s.post + ".", "g");
    chron(c, { cat: "villages", cause: s.root, line: c.name, txt: c.name + " wants to be the " + s.post + " of " + vName2(s.vid) + "." });
    return;
  }
  const cd = s.cands[idx]; if (!cd) return;
  s.backed = idx;
  cd.str += 12 + Math.round((c.standing || 0) / 5) + (c.rank >= 6 ? 25 : c.rank >= 5 ? 10 : 0);
  P(L, "You have said in public that " + cd.name + " should be the " + s.post + ".", "n");
  chron(c, { cat: "villages", cause: s.root, line: c.name, txt: c.name + " wants " + cd.name + " to be the " + s.post + " of " + vName2(s.vid) + "." });
}

export function succResolve(c, L, s) {
  /* a year is long enough to die, to leave the village, to be taken prisoner or to get another post */
  const b0 = s.backed != null ? s.cands[s.backed] : null, other = POSTS12.filter(([q]) => q !== s.k).map(([q]) => postHeldBy(c, s.vid, q)), here = s.cands.filter((x) => x.you || (!absent(c, x.name) && !other.includes(x.name))); if (here.length < s.cands.length) { s.cands = here.length ? here : [{ ...fitting(c, s.vid, s.cands.map((x) => x.name)), faction: "the council", p: s.cands[0].p, str: 40 }]; s.backed = here.includes(b0) ? here.indexOf(b0) : null; }
  const tot = s.cands.reduce((a, x) => a + Math.max(1, x.str), 0);
  let r = Math.random() * tot; let win = s.cands[0];
  for (const x of s.cands) { r -= Math.max(1, x.str); if (r <= 0) { win = x; break; } }
  s.done = c.year; s.winner = win.name;
  const P0 = postsOf(c, s.vid);
  P0[s.k] = { name: win.name, age: win.you ? c.age : win.age || rr(40, 55), since: c.year, p: win.p, you: !!win.you };
  const lost = s.cands.filter((x) => x !== win), of = ((c.peers || {}).p || []).find((p) => win.yours && p.name === win.name); if (of) { of.post = s.post; (of.log = of.log || []).push({ y: c.year, t: "became the " + s.post, k: "rank" }); }
  const home = s.vid === c.village;
  const id = chron(c, { cat: "villages", cause: s.root, big: home, line: win.you || win.fam ? c.name : null, txt: win.name + " is the new " + s.post + " of " + vName2(s.vid) + ". " + cap(win.faction) + " had wanted " + firstName(win.name) + "." + (lost.length ? " " + joinList(lost.map((x) => x.name)) + " had wanted the post as well." : "") });
  instChange(c, s.vid, s.k, win.p, [win.name + " has the post now"], { cause: id, by: win.you ? c.name : null });
  const b = s.backed != null ? s.cands[s.backed] : null;
  if (b && !b.you) {
    if (b === win) remember(c, win.name, "You backed me for " + s.post, 4);
    else { remember(c, b.name, "You supported me when I wanted to be " + s.post, 1); remember(c, win.name, "You backed somebody else for " + s.post, -2); }
  }
  if (win.you) { momentOf(c, s.post, "It is you now. You can give " + INST12[s.k].n.toLowerCase() + " a new creed.", "gold"); addTitle(c, s.post + " of " + vName2(s.vid)); }
  if (home && !c.watching) P(L, (win.you ? "You are" : win.name + " is") + " the new " + s.post + (win.you ? "." : b === win ? ". You had supported " + firstName(win.name) + ", who will remember it." : b ? ". You had supported " + b.name + ", who did not get it." : "."), win.you || b === win ? "e" : b ? "b" : "n");
  /* the losing faction does not always go quietly */
  if (lost.length && roll(20)) { const lf = pick(lost); chron(c, { cat: "villages", cause: id, txt: lf.name + " and " + lf.faction + " do not accept this, and have stopped working with " + (WITH[s.k] || INST12[s.k].n.replace(/^The /, "the ")) + "." }); if (c.world && c.world.stability) c.world.stability[s.vid] = cl((c.world.stability[s.vid] || 50) - 3); }
}

export function postTick(c, L) {
  const A = AG(c);
  const vid = c.village;
  if (villageExists(c, vid) && !c.rogue) {
    const Pp = postsOf(c, vid);
    const war = atWarWith(c, vid).length || !!c.war;
    POSTS12.forEach(([k, n]) => {
      const x = Pp[k]; if (!x || x.vacant) return;
      if (x.you) { if (x.name !== c.name) x.you = false; else return; }
      x.age += 1;
      /* whoever you know has a life of their own, and that decides. Everybody else can die here */
      const known = recordsOf(c, x.name).length > 0, out = known && absent(c, x.name);
      const why = out ? x.name + { dead: " is dead", rogue: " has left the village", caught: " was taken prisoner", held: " is in prison", away: " is no longer in the village" }[out] : x.age >= 64 + (h12(x.name) % 8) ? x.name + " retired at " + x.age : !known && roll(war && k === "anbu" ? 5 : 1.2) ? x.name + " died" + (war ? " during the war" : "") : null;
      if (why) { x.vacant = true; succOpen(c, vid, k, why); }
    });
  }
  A.succ.forEach((s) => { if (!s.done && c.year >= s.due) { succResolve(c, L, s); const Pp = A.posts[s.vid]; if (Pp && Pp[s.k]) Pp[s.k].vacant = false; } });
}
