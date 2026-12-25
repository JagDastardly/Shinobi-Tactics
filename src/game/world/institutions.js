/* Institutions, generations, knowledge, the vacuum */
import "./minds.js"; /* load order: keep this line first */
import { CLANS, GREAT_VILLAGES } from "../data/villages.js";
import { NAMED, freshName, newsItem } from "../data/shinobi.js";
import { chron, relOf } from "./chronicle.js";
import { atWarWith } from "./lands.js";
import { MOVEMENT_KINDS, chronChain, momentOf, movementStart } from "./consequences.js";
import { remember, shortTxt } from "./memory.js";
import { AG, h12, instVillages, lineNames12, liveVillages12, planHist } from "./minds.js";
import { distAdd, philOf, scarAdd, softLeader } from "./legacy.js";
import { VILLAGE_FOUNDED, addTitle, cap, villageExists } from "./kagelines.js";
import { joinList, liveFoes } from "../war/greatwars.js";
import { vName2 } from "./incidents.js";
import { P, cl, maxHP, pick, roll, rr } from "../core/helpers.js";


/* ============================ 4. INSTITUTIONS REACT ============================ */
export const INST12 = {
  academy: { n: "The Academy", phils: ["Graduate them young; the village needs soldiers", "A shinobi is made, not rushed", "Teach them to think before teaching them to kill"] },
  council: { n: "The Council", phils: ["The Kage decides; the council advises", "Nothing without a vote", "The clans hold the real power"] },
  elders: { n: "The Clan Elders", phils: ["Blood first", "The village first", "Keep the old ways, quietly"] },
  hospital: { n: "The Hospital", phils: ["Patch them up and send them back", "A medic on every squad", "Treat whoever comes through the door", "Mind as well as body"] },
  intel: { n: "Intelligence Division", phils: ["Know everything, tell nobody", "Answer to the council", "Watch our own before the enemy"] },
  police: { n: "The Police", phils: ["Order above all", "The law applies to shinobi too", "Keep the clans out of it"] },
  anbu: { n: "ANBU", phils: ["The Kage's hand, nothing more", "The village's shadow, whoever sits in the chair", "Answer to nobody"] },
  court: { n: "The Daimyo's Court", phils: ["The village serves the country", "Leave the shinobi to themselves", "Cut the military budget"] },
  guilds: { n: "The Merchant Guilds", phils: ["Trade follows the army", "Trade with everyone", "Buy the council"] },
  temple: { n: "The Temples", phils: ["Pray for the dead", "Preach against war", "Bless whoever wins"] },
  prison: { n: "The Prison", phils: ["Punish", "Hold", "Reform"] },
  archives: { n: "The Archives", phils: ["Keep everything", "Keep what the Kage approves", "Open the records"] },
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
    txt: D.n + " of " + vName2(vid) + " changes its creed: “" + D.phils[from] + "” gives way to “" + D.phils[to] + ".”" + (chain.length ? " Because: " + chain.join(" → ") + "." : "") });
  x.hist.push({ y: c.year, from, to, because: chain, by: opts.by || null, id });
  if (x.hist.length > 8) x.hist.shift();
  x.p = to; x.since = c.year;
  if (vid === c.village && !c.watching) newsItem(c, D.n + " has a new creed: “" + D.phils[to] + ".”", "THE VILLAGES");
  if (opts.by) { const A = AG(c); A.reforms.push({ y: c.year, vid, by: opts.by, k, to }); if (A.reforms.length > 40) A.reforms.shift(); }
  return true;
}

/* the why-chain: every change that led here, oldest first */
export function instWhy(c, vid, k) {
  const x = (instOf(c, vid, true) || {})[k]; if (!x) return [];
  if (!x.hist.length) return ["It has believed this since " + (x.since || "the founding") + ". Nobody has had a reason to change it."];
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
    if (war) { nudge("academy", 0, ["The war", "the front needed people faster than the Academy made them"], 5); nudge("hospital", 0, ["The war", "every bed was needed for the next wound"], 5); nudge("press", 0, ["The war", "the Kage's office started reading the paper before it printed"], 4); nudge("guilds", 0, ["The war", "the army was the only customer paying"], 4); }
    if (pz >= 15) { nudge("academy", pz >= 30 ? 2 : 1, [pz + " years without a war", "parents stopped accepting it"], 4); nudge("hospital", 3, [pz + " years of peace", "the wounds nobody could see started showing"], 3); nudge("prison", 2, [pz + " years of peace", "the cells emptied of prisoners of war"], 3); nudge("guilds", 1, [pz + " years of open roads", "the markets filled"], 3); }
    if ((W.disasters || []).some((d) => d.vid === vid && d.y === c.year)) nudge("temple", 0, ["The " + ((W.disasters || []).find((d) => d.vid === vid && d.y === c.year) || { n: "disaster" }).n.toLowerCase(), "the dead needed somebody to pray for them"], 30);
    if (Ld.prosper != null && Ld.prosper < 30) nudge("court", 2, ["The treasury ran dry", "the daimyo looked for something to cut"], 5);
    const outNow = (c.secrets || []).filter((s) => s.vid === vid && (s.fate === "published" || s.fate === "leaked") && !s.v12seen);
    outNow.forEach((s) => { s.v12seen = c.year; });
    if (outNow.length) nudge("press", 2, ["A secret came out: " + outNow[0].truth, "the paper learned it could print the truth and survive"], 60);
    /* movements that won this year */
    (W.movements || []).filter((m) => m.vid === vid && m.outcome === "won" && m.done === c.year).forEach((m) => {
      const map = { academy: ["academy", 2], reform: ["archives", 2], civil: ["council", 1], antiwar: ["temple", 1], open: ["guilds", 1], closed: ["police", 0], veterans: ["hospital", 1] };
      const to = map[m.kind];
      if (to) instChange(c, vid, to[0], to[1], [m.n + " won", "the Kage's office gave it what it wanted"], { cause: m.root });
      if (m.kind === "gen") genUndo(c, L, m);
      if (m.kind === "veterans") distAdd(c, vid, "memorial", m.n + " won its stone", m.root);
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
    if (!ok) { P(L, "You gave the order. The staff of " + INST12[k].n.toLowerCase() + " found reasons not to follow it. Next year, maybe.", "n"); return; }
    instChange(c, vid, k, to, [(kage ? "The Kage, " : "The head of it, ") + c.name + ", ordered it"], { by: c.name, big: true });
    P(L, INST12[k].n + " believes something new now: “" + INST12[k].phils[to] + ".”", "g");
    const ph = c.phil || (c.phil = {}); ph.tradition = cl((ph.tradition || 0) - 6, -100, 100);
    return;
  }
  const odds = cl(18 + (c.standing || 0) / 4 + (c.rank >= 5 ? 10 : 0), 8, 60);
  if (roll(odds)) { instChange(c, vid, k, to, [c.name + " petitioned the Kage's office", "the Kage's office was, for once, listening"], { by: c.name }); P(L, "Your petition went through. " + INST12[k].n + " believes something new.", "e"); }
  else { remember(c, "the Kage's office", "You petitioned us about " + INST12[k].n.toLowerCase(), -1); P(L, "You handed in your petition. It was accepted, put in a file, and nothing else came of it.", "n"); }
  chron(c, { cat: "villages", line: c.name, txt: c.name + " petitions the Kage's office to change " + INST12[k].n.toLowerCase() + ": “" + INST12[k].phils[to] + ".”" });
}


/* ============================ 5. GENERATIONS DISAGREE ============================ */
export const CREEDS = {
  never: { n: "The Ash Generation", d: "war is the failure of everybody who allowed it", inst: { academy: 2, temple: 1, court: 2 }, vals: ["peace", "compassion"], vs: "strength" },
  strength: { n: "The Iron Generation", d: "the last war was lost because the village was soft", inst: { academy: 0, anbu: 0, intel: 0 }, vals: ["power", "duty"], vs: "never" },
  open: { n: "The Open Road Generation", d: "the other villages are people, and so is everybody on the roads", inst: { guilds: 1, press: 2, archives: 2 }, vals: ["freedom", "peace"], vs: "ownfirst" },
  ownfirst: { n: "The Lean Years Generation", d: "a village that cannot feed itself has no business feeding anybody else", inst: { guilds: 0, police: 0 }, vals: ["tradition", "duty"], vs: "open" },
  truth: { n: "The Archive Generation", d: "the archives lied to their parents and will not lie to them", inst: { archives: 2, press: 2, intel: 1 }, vals: ["knowledge", "freedom"], vs: "blood" },
  blood: { n: "The Old Names", d: "the clans made the village and should run it", inst: { elders: 0, council: 2 }, vals: ["tradition", "loyalty"], vs: "truth" },
  undo: { n: "The Grandchildren", d: "whatever their grandparents built was built wrong", inst: {}, vals: ["freedom", "ambition"], vs: null },
};

MOVEMENT_KINDS.gen = { n: ["The Grandchildren's Petition", "Tear It Down", "The Second Look"], goal: "Undo what the last generation built", win: "The last generation's reform is undone", lose: "The young are told to wait their turn" };

MOVEMENT_KINDS.veterans = { n: ["The Old Soldiers' League", "The Returned", "The Scarred Hands"], goal: "A pension and a memorial for the veterans", win: "The veterans get their pensions and their stone", lose: "The veterans are told to wait" };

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
      const leader = kids.length && roll(35) ? pick(kids).name : freshName(c, null);
      const g = { id: (A.genNo = (A.genNo || 0) + 1), vid, creed, n: C.n, born: [from - 12, to - 12], y: last ? c.year : c.year - rr(4, 22), leader, str: last ? rr(15, 30) : rr(35, 60), done: null, fam: kids.some((k) => k.name === leader) };
      A.gens.push(g);
      const home = vid === c.village;
      if (last) g.root = chron(c, { cat: "villages", big: home && !!last, txt: "A new generation comes of age in " + v.name + ". They call themselves " + g.n + ", and they believe " + C.d + "." + (g.fam ? " Their loudest voice is " + leader + ", " + (relOf(c, leader) || "your child") + "." : "") });
      if (home && last && CREEDS[last.creed] && CREEDS[last.creed].vs === creed && !c.watching) newsItem(c, "The generations are arguing in " + v.name + ": " + last.n + " against " + g.n + ".", "THE VILLAGES");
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
        if (t) instChange(c, vid, t[0], t[1], [g.n + " came into its own", "they believe " + C.d], { cause: g.root });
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
            chron(c, { cat: "villages", cause: g.root, big: byLine, line: byLine ? c.name : null, txt: g.leader + (g.fam ? ", " + (relOf(c, g.leader) || "your child") + "," : "") + " leads " + m.n + " against " + INST12[rf.k].n.toLowerCase() + "'s creed: “" + INST12[rf.k].phils[rf.to] + "”, which " + (rel || "the Kage's office") + " put there in " + rf.y + "." });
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
  if (back != null) instChange(c, rf.vid, rf.k, back, [m.n + " won", "a generation that grew up under it wanted it gone"], { cause: m.root, big: true });
}

export const genVoice = (c, vid) => (((c.ag || {}).gens) || []).filter((g) => g.vid === vid && !g.done).sort((a, b) => b.str - a.str);


/* ============================ 6. KNOWLEDGE MOVES ============================ */
export const KNOW12 = {
  medical: { n: "Medicine", steps: ["Field triage", "The Mystical Palm schools", "An antidote for every known toxin", "Chakra-scalpel surgery", "Blood banks and chakra transfusion", "Cellular regeneration", "Limbs grown from cells", "The Hundred Healings, taught in every hospital"] },
  sealing: { n: "Sealing", steps: ["Storage scrolls", "Barrier teams", "Five-point seals", "Tailed-beast suppression seals", "Space-time marking", "Reverse summoning circles", "Soul-binding seals", "Seals that outlive the sealer"] },
  weapons: { n: "Weapons", steps: ["Mass-forged kunai", "Explosive tag lattices", "Chakra-conducting blades", "Poison-delivery puppets", "Chakra cannons", "Armoured chakra cloaks", "Scientific ninja tools", "Chakra-disruption fields"] },
  intel: { n: "Intelligence", steps: ["Courier networks", "Coded scrolls", "Sensor relay towers", "Mind-reading interrogation", "Sleeper agents", "A dead drop in every capital", "Paper-and-chakra sensor kites", "A file on everybody"] },
};

export const KNOW_SEED = { konoha: [2, 2, 1, 2], suna: [1, 1, 2, 1], kiri: [1, 1, 2, 1], kumo: [1, 1, 2, 1], iwa: [1, 1, 2, 1], uzu: [1, 3, 1, 1], ame: [1, 1, 1, 2] };

export function knowOf(c, vid, ro) {
  if (ro) { const K0 = c.ag && c.ag.know && c.ag.know[vid]; if (K0) return K0; }
  const A = ro ? { know: {} } : AG(c);
  if (!A.know[vid]) {
    const s = KNOW_SEED[vid] || [0, 1, 1, 0];
    const age = Math.max(0, Math.min(3, Math.floor(((c.year || 900) - 900) / 40)));
    const K = { orig: {}, log: [] };
    Object.keys(KNOW12).forEach((f, i) => { K[f] = Math.min(8, s[i] + age); for (let l = 1; l <= K[f]; l++) K.orig[f + ":" + l] = { vid, y: null }; });
    A.know[vid] = K;
  }
  return A.know[vid];
}

export function knowLog(K, e) { K.log.push(e); if (K.log.length > 14) K.log.shift(); }

export function knowGain(c, vid, f, why, cause) {
  if (!vid || !KNOW12[f] || !villageExists(c, vid)) return;
  const K = knowOf(c, vid); if (K[f] >= 8) return;
  K[f] += 1;
  const step = KNOW12[f].steps[K[f] - 1];
  if (!K.orig[f + ":" + K[f]]) K.orig[f + ":" + K[f]] = { vid, y: c.year };
  knowLog(K, { y: c.year, f, t: step, how: "developed", why });
  const loud = vid === c.village || cause || (GREAT_VILLAGES.includes(vid) && K[f] >= 4);
  const id = !loud ? null : chron(c, { cat: "villages", cause: cause || null, big: vid === c.village && K[f] >= 5, txt: vName2(vid) + " develops " + step.charAt(0).toLowerCase() + step.slice(1) + " (" + KNOW12[f].n.toLowerCase() + ")" + (why ? ", out of " + why : "") + "." });
  return id;
}

export function knowSteal(c, from, to, how, who) {
  const Kf = knowOf(c, from), Kt = knowOf(c, to);
  const fs = Object.keys(KNOW12).filter((f) => Kf[f] > Kt[f]);
  const f = pick(fs); if (!f) return null;
  Kt[f] += 1;
  const step = KNOW12[f].steps[Kt[f] - 1];
  const o = Kf.orig[f + ":" + Kt[f]] || { vid: from, y: null };
  Kt.orig[f + ":" + Kt[f]] = { vid: o.vid, y: o.y, via: how, from, at: c.year };
  knowLog(Kt, { y: c.year, f, t: step, how, from, who: who || null });
  const txt = how === "stolen" ? vName2(to) + "'s intelligence lifts " + step.charAt(0).toLowerCase() + step.slice(1) + " out of " + vName2(from) + "'s archive."
    : how === "traded" ? vName2(from) + " sells " + step.charAt(0).toLowerCase() + step.slice(1) + " to " + vName2(to) + " through the merchant guilds."
    : (who || "A " + KNOW12[f].n.toLowerCase() + " researcher") + " defects from " + vName2(from) + " to " + vName2(to) + ", carrying " + step.charAt(0).toLowerCase() + step.slice(1) + ".";
  if (from === c.village || to === c.village || how === "defection" || roll(30)) chron(c, { cat: how === "traded" ? "villages" : "outlaws", big: from === c.village && how !== "traded", txt });
  if (how === "stolen") scarAdd(c, from, to, 4, "the theft of " + step.toLowerCase());
  return f;
}

export function knowTick(c, L) {
  const W = c.world || {}; const vs = liveVillages12(c);
  vs.forEach((v) => {
    const K = knowOf(c, v.id); const Ld = (W.lands || {})[v.id] || {};
    const I = GREAT_VILLAGES.includes(v.id) || v.id === c.village ? instOf(c, v.id) : null;
    const war = atWarWith(c, v.id).length || (c.war && v.id === c.village);
    Object.keys(KNOW12).forEach((f) => {
      let p = 1.2 + (Ld.prosper || 50) / 40;
      if (f === "weapons" && war) p += 3;
      if (f === "medical" && I && [1, 3].includes(I.hospital.p)) p += 1.5;
      if (f === "intel" && I && I.intel.p === 0) p += 1.2;
      if (f === "sealing" && v.id === "uzu") p += 2;
      if (roll(p * (K[f] >= 6 ? 0.4 : 1))) knowGain(c, v.id, f, f === "weapons" && war ? "the war" : null);
    });
  });
  /* it does not stay where it was made */
  vs.forEach((a) => vs.forEach((b) => {
    if (a.id === b.id) return;
    const Ka = knowOf(c, a.id), Kb = knowOf(c, b.id);
    const ahead = Object.keys(KNOW12).some((f) => Ka[f] > Kb[f]);
    if (!ahead) return;
    const enemies = atWarWith(c, a.id).includes(b.id);
    const Ib = GREAT_VILLAGES.includes(b.id) ? instOf(c, b.id) : null;
    if (Kb.intel >= Ka.intel - 1 && roll(0.7 + (enemies ? 1.2 : 0) + (Ib && Ib.intel.p === 0 ? 0.4 : 0))) knowSteal(c, a.id, b.id, "stolen");
    else if (!enemies && roll(0.5 + (Ib && Ib.guilds.p === 1 ? 0.6 : 0) + (softLeader(c, "informational") === a.id ? 0.4 : 0))) knowSteal(c, a.id, b.id, "traded");
    else if ((((c.world || {}).stability || {})[a.id] || 50) < 38 && roll(0.8)) knowSteal(c, a.id, b.id, "defection");
  }));
  /* and it comes back at you in somebody else's army */
  if (c.war && !c.rogue) {
    const A = AG(c); const Kh = knowOf(c, c.village);
    liveFoes(c.war).filter((f) => f.kind === "village" && villageExists(c, f.key)).forEach((f) => {
      const Kf = knowOf(c, f.key);
      const diff = Kf.weapons - Kh.weapons;
      if (diff) c.war.momentum = cl(c.war.momentum - Math.max(-2, Math.min(2, diff)));
      const mine = Object.entries(Kf.orig).find(([k, o]) => k.startsWith("weapons:") && o.vid === c.village && o.from && +k.split(":")[1] <= Kf.weapons);
      const tag = c.war.name + ":" + f.key;
      if (mine && !(A.seenTech || []).includes(tag)) {
        A.seenTech = (A.seenTech || []).concat([tag]).slice(-20);
        const step = KNOW12.weapons.steps[+mine[0].split(":")[1] - 1];
        const t = step + ", developed in " + vName2(c.village) + (mine[1].y ? " in " + mine[1].y : "") + " and " + (mine[1].via === "stolen" ? "stolen" : mine[1].via === "traded" ? "sold" : "carried off by a defector") + " in " + mine[1].at + ", turns up in " + f.name + "'s army.";
        chron(c, { cat: "war", big: true, txt: t });
        if (!c.watching) P(L, t, "b");
      }
    });
  }
  /* medicine at home, for you */
  if (!c.rogue && c.health != null && typeof maxHP === "function") {
    const med = knowOf(c, c.village).medical || 0;
    if (med >= 3 && c.health < maxHP(c)) c.health = Math.min(maxHP(c), c.health + med * 2);
  }
}


/* ============================ 7–8. THE VACUUM, AND WHO FILLS IT ============================ */
export const VAC_FX = {
  kage: ["The council splits over who speaks for the village in the meantime", "ANBU acts on orders nobody remembers signing", "The daimyo's court sends a man to “help”", "A neighbour tests the border to see who answers", "Two clans quietly stop paying their dues", "The Academy closes for a month and nobody says why"],
  clan: ["Two cousins both claim the head's seat", "The clan's elders stop meeting", "A branch of the house stops answering letters"],
  org: ["The lieutenants divide the treasury before anybody can stop them", "Half the members wait to see who wins", "The doctrine is argued over, line by line"],
  teacher: ["Their students scatter", "Somebody takes their notes and will not give them back", "Their last student swears to finish what they started"],
};

export function vacuumOpen(c, vid, role, who, why) {
  const A = AG(c);
  const fx = VAC_FX[role] || VAC_FX.kage;
  const n = role === "kage" ? 3 : 2;
  const list = []; const pool = fx.slice();
  for (let i = 0; i < n && pool.length; i++) list.push(pool.splice(h12(who + i + c.year) % pool.length, 1)[0]);
  const vc = { id: (A.vacNo = (A.vacNo || 0) + 1), vid, role, who, y: c.year, why: why || null, fx: list, closed: null, steadied: 0 };
  A.vac.push(vc); if (A.vac.length > 16) A.vac.shift();
  if (role === "kage" && c.world && c.world.stability && vid) c.world.stability[vid] = cl((c.world.stability[vid] || 50) - rr(3, 8));
  if (role === "kage" && vid && GREAT_VILLAGES.includes(vid) && roll(35)) { const I = instOf(c, vid); if (I.anbu.p !== 2) instChange(c, vid, "anbu", 2, [who + " died", "for a season, ANBU answered to nobody, and found it liked that"]); }
  vc.root = chron(c, { cat: "villages", big: vid === c.village && role === "kage", txt: "The vacuum " + who + " left" + (vid && villageExists(c, vid) ? " in " + vName2(vid) : "") + ": " + list.map((x) => x.charAt(0).toLowerCase() + x.slice(1)).join("; ") + "." });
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
      if (roll(25)) chron(c, { cat: "villages", cause: vc.root, txt: "The " + clan + " splits over it. " + h + " holds the house; " + freshName(c, clan) + " takes a third of it and goes." });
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
      if (roll(40)) {
        const ng = p.v.includes("revenge") || p.tm === "aggressive" ? "revenge" : "memorial";
        const nt = ng === "revenge" ? "Avenge " + nm : "Finish what " + nm + " started";
        chron(c, { cat: "villages", txt: p.name + " sets aside \u201c" + p.t + "\u201d after " + nm + "'s death. What they want now: " + nt.toLowerCase() + "." });
        p.g = ng; p.t = nt; p.prog = rr(10, 25); p.since = c.year;
      } else p.prog = cl(p.prog + 10);
    });
  });
  A.vac.forEach((vc) => { if (!vc.closed && c.year - vc.y >= 2 + (vc.steadied ? -1 : 0)) { vc.closed = c.year; if (vc.vid === c.village || vc.role === "kage") chron(c, { cat: "villages", cause: vc.root, txt: "The vacuum " + vc.who + " left closes, " + (c.year - vc.y) + " years on. What came in to fill it is still there." }); } });
}

export function vacuumSteady(c, L, id) {
  const vc = AG(c).vac.find((x) => x.id === id && !x.closed); if (!vc) return;
  vc.steadied += 1;
  if (c.world && c.world.stability && vc.vid) c.world.stability[vc.vid] = cl((c.world.stability[vc.vid] || 50) + (c.rank >= 5 ? 6 : 3));
  c.standing = cl((c.standing || 0) + 2);
  chron(c, { cat: "villages", cause: vc.root, line: c.name, txt: c.name + " spends a season holding things together after " + vc.who + "." });
  P(L, "You held things together for a season. The village noticed who was in the room.", "g");
}

/* the posts that are not the seat */
export const POSTS12 = [["academy", "Headmaster of the Academy"], ["hospital", "Director of the Hospital"], ["intel", "Head of Intelligence"], ["anbu", "Commander of ANBU"]];

export function postsOf(c, vid) {
  const A = AG(c);
  if (!A.posts[vid]) {
    const I = instOf(c, vid); const o = {};
    POSTS12.forEach(([k]) => { o[k] = { name: freshName(c, null), age: rr(38, 58), since: c.year - rr(1, 12), p: I[k].p }; });
    A.posts[vid] = o;
  }
  return A.posts[vid];
}

export const postHeldBy = (c, vid, k) => { const Pp = (AG(c).posts || {})[vid]; return Pp && Pp[k] ? Pp[k].name : null; };

export function succOpen(c, vid, k, why) {
  const A = AG(c); const I = instOf(c, vid); const D = INST12[k];
  if (A.succ.some((s) => !s.done && s.vid === vid && s.k === k)) return;
  const others = D.phils.map((_, i) => i).filter((i) => i !== I[k].p);
  const gen = genVoice(c, vid)[0];
  const reformTo = gen && CREEDS[gen.creed].inst[k] != null && CREEDS[gen.creed].inst[k] !== I[k].p ? CREEDS[gen.creed].inst[k] : pick(others);
  const cands = [
    { name: freshName(c, null), faction: "the old guard", p: I[k].p, str: rr(35, 55) },
    { name: freshName(c, null), faction: gen && reformTo === CREEDS[gen.creed].inst[k] ? gen.n : pick(["the reformers", "the young instructors", "the council's people"]), p: reformTo, str: rr(28, 50) },
  ];
  const vet = A.vets.find((x) => x.vid === vid && x.alive);
  if (vet && roll(50)) cands.push({ name: freshName(c, null), faction: "the veterans of " + vet.war, p: { academy: 0, hospital: 1, intel: 0, anbu: 0 }[k], str: rr(20, 40) + Math.round(vet.n * 2) });
  if (vid === c.village) {
    const kid = (c.kids || []).find((x) => !x.dead && x.age >= 28);
    const st = (c.formerStudents || []).find((x) => !x.dead && /Jonin|Elite/.test(x.rank || ""));
    const fam = kid && roll(45) ? { name: kid.name, faction: "your family", fam: true } : st && roll(45) ? { name: st.name, faction: "your student's friends", fam: true } : null;
    if (fam) cands.push({ ...fam, p: (philOf(c).mercy || 0) > 10 ? Math.min(D.phils.length - 1, 2) : 0, str: rr(25, 45) + Math.round((c.standing || 0) / 6) });
  }
  const s = { id: (A.succNo = (A.succNo || 0) + 1), vid, k, post: (POSTS12.find((x) => x[0] === k) || [k, D.n])[1], why, cands, due: c.year + 1, backed: null, stood: false, done: null, y: c.year };
  s.root = chron(c, { cat: "villages", big: vid === c.village, txt: "The " + s.post.replace(/^(Headmaster|Director|Head|Commander) of /, "$1 of ") + " of " + vName2(vid) + " is open: " + why + ". " + joinList(cands.map((x) => x.name + " (" + x.faction + ")")) + " want it." });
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
    P(L, "You put your own name forward for " + s.post.toLowerCase() + ".", "g");
    chron(c, { cat: "villages", cause: s.root, line: c.name, txt: c.name + " stands for " + s.post + " of " + vName2(s.vid) + "." });
    return;
  }
  const cd = s.cands[idx]; if (!cd) return;
  s.backed = idx;
  cd.str += 12 + Math.round((c.standing || 0) / 5) + (c.rank >= 6 ? 25 : c.rank >= 5 ? 10 : 0);
  P(L, "You came out for " + cd.name + " (" + cd.faction + ").", "n");
  chron(c, { cat: "villages", cause: s.root, line: c.name, txt: c.name + " backs " + cd.name + " for " + s.post + " of " + vName2(s.vid) + "." });
}

export function succResolve(c, L, s) {
  const tot = s.cands.reduce((a, x) => a + Math.max(1, x.str), 0);
  let r = Math.random() * tot; let win = s.cands[0];
  for (const x of s.cands) { r -= Math.max(1, x.str); if (r <= 0) { win = x; break; } }
  s.done = c.year; s.winner = win.name;
  const P0 = postsOf(c, s.vid);
  P0[s.k] = { name: win.name, age: win.you ? c.age : rr(40, 55), since: c.year, p: win.p, you: !!win.you };
  const lost = s.cands.filter((x) => x !== win);
  const home = s.vid === c.village;
  const id = chron(c, { cat: "villages", cause: s.root, big: home, line: win.you || win.fam ? c.name : null, txt: win.name + " (" + win.faction + ") becomes " + s.post + " of " + vName2(s.vid) + ", over " + joinList(lost.map((x) => x.name)) + "." });
  instChange(c, s.vid, s.k, win.p, [s.why, win.name + " won the post, for " + win.faction], { cause: id, by: win.you ? c.name : null });
  const b = s.backed != null ? s.cands[s.backed] : null;
  if (b && !b.you) {
    if (b === win) remember(c, win.name, "You backed me for " + s.post, 4);
    else { remember(c, b.name, "You backed me, and it was not enough", 1); remember(c, win.name, "You backed somebody else for " + s.post, -2); }
  }
  if (win.you) { momentOf(c, s.post.toUpperCase(), "The post is yours. " + INST12[s.k].n + " will listen to you now.", "gold"); addTitle(c, s.post + " of " + vName2(s.vid)); }
  if (home && !c.watching) P(L, (win.you ? "You are" : win.name + " is") + " the new " + s.post + ".", win.you || b === win ? "g" : "n");
  /* the losing faction does not always go quietly */
  if (lost.length && roll(20)) { const lf = pick(lost); chron(c, { cat: "villages", cause: id, txt: lf.name + "'s people, " + lf.faction + ", refuse to accept it and stop cooperating with " + INST12[s.k].n.toLowerCase() + "." }); if (c.world && c.world.stability) c.world.stability[s.vid] = cl((c.world.stability[s.vid] || 50) - 3); }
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
      const why = x.age >= 64 + (h12(x.name) % 8) ? x.name + " retired at " + x.age : roll(war && k === "anbu" ? 5 : 1.2) ? x.name + " died" + (war ? " during the war" : "") : null;
      if (why) { x.vacant = true; succOpen(c, vid, k, why); }
    });
  }
  A.succ.forEach((s) => { if (!s.done && c.year >= s.due) { succResolve(c, L, s); const Pp = A.posts[s.vid]; if (Pp && Pp[s.k]) Pp[s.k].vacant = false; } });
}
