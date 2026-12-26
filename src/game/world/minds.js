/* People decide: values, goals, plans, trust */
import { moveBy } from "../core/ethos.js";
import "../war/warroom.js"; /* load order: keep this line first */
import { GREAT_VILLAGES, VILLAGES } from "../data/villages.js";
import { NAMED, folkDead } from "../data/shinobi.js";
import { isDead, namedClan, namedVillage } from "./named.js";
import { BORN_YEAR } from "./calendar.js";
import { chron, relOf } from "./chronicle.js";
import { atWarWith, landOf } from "./lands.js";
import { memoryOf, remember } from "./memory.js";
import { CREEDS, KNOW12, instChange, knowGain, knowSteal } from "./institutions.js";
import { distAdd, repNpc, scarAdd, scarWorst, taleStart } from "./legacy.js";
import { cap, handOverSeat, kageOrdinal, kageWordFor, villageExists } from "./kagelines.js";
import { joinList } from "../war/greatwars.js";
import { isAnnexed, vName2 } from "./incidents.js";
import { P, cl, pick, roll, rr } from "../core/helpers.js";
import { isPlayerNamed } from "./court.js";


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
  cautious: "and does not move until they are sure", aggressive: "and would rather act than wait", opportunistic: "and goes where the wind is going",
  idealistic: "and will not bend on principle", suspicious: "and assumes everybody is lying", patient: "and can wait longer than anybody", impulsive: "and decides before the question is finished",
};

export const TEMPERS12 = Object.keys(TEMPER_LINE);

/* what somebody is trying to do with their life, and what it changes if they manage it */
export const GOALS12 = {
  academy: { n: "Reform the Academy", v: ["compassion", "duty"], inst: ["academy", 2] },
  hospital: { n: "Put a medic on every squad", v: ["compassion", "duty"], inst: ["hospital", 1], know: "medical" },
  mind: { n: "Open a clinic for the children the wars left behind", v: ["compassion"], inst: ["hospital", 3] },
  intel: { n: "Build an intelligence service that answers to the council", v: ["duty", "knowledge"], inst: ["intel", 1], know: "intel" },
  shadow: { n: "Put the shadows above the Kage's office", v: ["power", "duty"], inst: ["anbu", 2] },
  institutions: { n: "Build the institutions a village runs on", v: ["duty", "tradition"], inst: ["police", 0] },
  peace: { n: "End the fighting for good", v: ["peace"], scar: -15 },
  feud: { n: "Make peace with {foe}", v: ["peace", "compassion"], scar: -25 },
  seat: { n: "Become {kage}", v: ["ambition", "power"], seat: true },
  clan: { n: "Restore the {clan} name", v: ["tradition", "loyalty"], inst: ["elders", 0] },
  revenge: { n: "Avenge {who}", v: ["revenge"] },
  research: { n: "Finish the research nobody else will fund", v: ["knowledge"], know: "any" },
  forbidden: { n: "Learn every jutsu in the world", v: ["knowledge", "power"], know: "sealing" },
  trade: { n: "Build a trading house", v: ["ambition"], dist: "commercial" },
  law: { n: "Put the Kage under the law", v: ["freedom", "duty"], inst: ["council", 1] },
  student: { n: "Train a student who surpasses them", v: ["loyalty", "duty"] },
  surpass: { n: "Surpass their teacher", v: ["ambition"] },
  book: { n: "Write the book that ends war", v: ["peace", "knowledge"], tale: true },
  protect: { n: "Keep the people in their charge alive", v: ["loyalty", "compassion"] },
  quiet: { n: "Keep the peace they inherited", v: ["peace", "tradition"], inst: ["council", 0] },
  shadowprotect: { n: "Protect the village from the shadows", v: ["loyalty", "peace"] },
  jinchuriki: { n: "Make the village trust its jinchuriki", v: ["compassion", "duty"] },
  beat: { n: "Beat {rival}, officially", v: ["ambition"] },
  leave: { n: "Leave the service and live quietly", v: ["freedom", "peace"] },
  memorial: { n: "Build a memorial for the ones who did not come back", v: ["compassion", "tradition"], dist: "memorial" },
  forcepeace: { n: "Make the world feel pain, so that it stops", v: ["peace", "power"] },
  atone: { n: "Atone, from a distance", v: ["loyalty", "peace"] },
};

export const CANON_PLANS = [
  { ids: ["hashirama"], g: "peace", t: "Make the clans keep the peace they signed", long: "A village for every land, and no more children in the field", fear: "Madara, and what Madara is right about", trusts: ["Tobirama Senju"], rival: "Madara Uchiha", secret: "He knows Madara is alive, and has told nobody", legacy: "The idea of the village itself", v: ["peace", "compassion"], tm: "idealistic" },
  { ids: ["madara"], g: "clan", t: "Keep the Uchiha safe, inside the village or outside it", long: "A dream in which nobody has to lose anything", fear: "The Uchiha dying out one quarrel at a time", trusts: ["Izuna Uchiha"], rival: "Hashirama Senju", secret: "He has read the Uchiha tablet, and believes it", legacy: "Everything that came after", v: ["power", "revenge"], tm: "aggressive" },
  { ids: ["tobirama"], g: "institutions", t: "Build an Academy, a police and an ANBU", long: "A village that does not need a god to survive", fear: "The Uchiha, and his brother's trust in them", trusts: ["Hashirama Senju", "Hiruzen Sarutobi"], rival: "Izuna Uchiha", secret: "He wrote the Edo Tensei and did not burn it", legacy: "Every institution Konoha still runs on", v: ["duty", "tradition"], tm: "cautious" },
  { ids: ["hiruzen"], g: "quiet", t: "Keep the peace he inherited", long: "Hand the village to somebody better than him", fear: "Another war on his watch", trusts: ["Jiraiya", "Minato Namikaze"], rival: "Danzo Shimura", secret: "He knew what Orochimaru was doing under the village, and waited", legacy: "The Will of Fire, written down", v: ["peace", "tradition"], tm: "cautious" },
  { ids: ["danzo"], g: "shadow", t: "Put Root above the Hokage", long: "A village that never has to rely on luck", fear: "The village going soft", trusts: [], rival: "Hiruzen Sarutobi", secret: "Root reports to him, and not to the Hokage", legacy: "Root, and everything Root did", v: ["power", "duty"], tm: "suspicious" },
  { ids: ["jiraiya"], g: "book", t: "Find the child of the prophecy", long: "Write the book that ends war", fear: "Being wrong about the prophecy again", trusts: ["Minato Namikaze", "Tsunade", "Naruto Uzumaki"], rival: "Orochimaru", secret: "He runs the best spy network in the world out of bathhouses", legacy: "The Tale of the Utterly Gutsy Shinobi", v: ["freedom", "knowledge"], tm: "opportunistic", inst: ["intel", 0] },
  { ids: ["tsunade"], g: "hospital", t: "Put a medic on every squad", long: "Nobody bleeding out because the medic arrived late", fear: "Blood, and the people she has lost to it", trusts: ["Jiraiya", "Shizune"], rival: "Orochimaru", secret: "Her debts in Tanzaku would buy a small country", legacy: "The medical corps", v: ["compassion", "duty"], tm: "impulsive" },
  { ids: ["orochimaru"], g: "forbidden", t: "Learn every jutsu in the world", long: "Live long enough to learn them all", fear: "Dying before he has finished", trusts: ["Kabuto Yakushi"], rival: "Jiraiya", secret: "He experimented on children under the village, and the Third knew", legacy: "A body of research nobody dares burn", v: ["knowledge", "power"], tm: "patient" },
  { ids: ["minato"], g: "peace", t: "End the war", long: "Become Hokage, and deserve it", fear: "His family paying for his name", trusts: ["Kushina Uzumaki", "Jiraiya", "Kakashi Hatake"], rival: null, secret: "His Flying Thunder God marks are still hidden all over the village", legacy: "A son who would finish what he started", v: ["peace", "loyalty"], tm: "patient" },
  { ids: ["kakashiYoung", "kakashi"], g: "protect", t: "Keep his students alive", long: "Leave the village better than the war left it", fear: "Losing another team", trusts: ["Might Guy", "Minato Namikaze"], rival: "Might Guy", secret: "He is at the memorial stone every morning, and lies about why he is late", legacy: "A generation that did not have to be what he was", v: ["loyalty", "compassion"], tm: "patient", inst: ["academy", 2] },
  { ids: ["guyYoung", "guy"], g: "beat", t: "Beat Kakashi, officially", long: "Prove that hard work beats genius", fear: "Not being able to protect his students", trusts: ["Kakashi Hatake", "Rock Lee"], rival: "Kakashi Hatake", secret: "He knows exactly what the Eighth Gate costs", legacy: "The Eight Gates, taught openly", v: ["duty", "loyalty"], tm: "impulsive" },
  { ids: ["itachi"], g: "shadowprotect", t: "Keep the Uchiha from starting a war", long: "Protect the village from the shadows", fear: "His brother learning the truth", trusts: ["Hiruzen Sarutobi"], rival: "Danzo Shimura", secret: "Everything he did, he did on orders", legacy: "A brother who knows", v: ["peace", "loyalty"], tm: "patient" },
  { ids: ["naruto", "narutoAdult"], g: "seat", t: "Become Hokage", long: "A world where nobody is alone the way he was", fear: "Being alone", trusts: ["Jiraiya", "Sasuke Uchiha", "Sakura Haruno"], rival: "Sasuke Uchiha", secret: "The Nine-Tails talks to him, and he talks back", legacy: "A village that trusts its jinchuriki", v: ["loyalty", "compassion"], tm: "impulsive", seatVid: "konoha" },
  { ids: ["sasuke", "sasukeAdult"], g: "revenge", t: "Avenge the Uchiha", long: "Restore the clan", fear: "Being weak", trusts: ["Itachi Uchiha"], rival: "Naruto Uzumaki", secret: "He knows what the village ordered", legacy: "A clan of two, then three", v: ["revenge", "power"], tm: "suspicious", after: [1001, "atone", "Atone, from a distance", ["loyalty", "peace"]] },
  { ids: ["sakura"], g: "mind", t: "Stop being the one who gets protected", long: "A children's mental health clinic in Konoha", fear: "Being left behind", trusts: ["Tsunade", "Naruto Uzumaki"], rival: "Ino Yamanaka", secret: "She still writes letters she does not send", legacy: "The clinic", v: ["compassion", "duty"], tm: "impulsive" },
  { ids: ["shikamaru"], g: "intel", t: "Get through all of it with as little effort as possible", long: "Be the Hokage's adviser, and never the Hokage", fear: "Losing another teacher", trusts: ["Naruto Uzumaki", "Temari"], rival: null, secret: "He has a plan for every one of his friends turning traitor", legacy: "An intelligence service that answers to the council", v: ["loyalty", "peace"], tm: "cautious" },
  { ids: ["gaara"], g: "jinchuriki", t: "Make Suna trust its jinchuriki", long: "Deserve the hat", fear: "Becoming what he was", trusts: ["Naruto Uzumaki", "Temari"], rival: null, secret: "He still does not sleep", legacy: "A Suna that raised him twice", v: ["compassion", "duty"], tm: "patient" },
  { ids: ["pain"], g: "forcepeace", t: "Make the world feel pain", long: "Peace through a weapon everybody fears", fear: "Yahiko's dream dying with him", trusts: ["Konan"], rival: "Jiraiya", secret: "Pain is six corpses and a dying man in a paper tower", legacy: "Rain", v: ["peace", "power"], tm: "suspicious" },
  { ids: ["ay"], g: "protect", t: "Keep Killer B out of enemy hands", long: "A Kumo nobody dares take anything from", fear: "Losing his brother", trusts: ["Killer B", "Darui"], rival: "Minato Namikaze", secret: "He wanted the Byakugan, and would again", legacy: "A summit table he broke with one hand", v: ["loyalty", "power"], tm: "aggressive" },
  { ids: ["onoki"], g: "quiet", t: "Keep Iwa out of other people's wars", long: "Outlive everybody who ever beat him", fear: "Being remembered as a coward", trusts: ["Kurotsuchi"], rival: "Madara Uchiha", secret: "He hired Akatsuki, more than once", legacy: "The Dust Release, and Kurotsuchi", v: ["tradition", "power"], tm: "opportunistic" },
  { ids: ["mei"], g: "academy", t: "End the Bloody Mist", long: "A Kirigakure that does not kill its graduates", fear: "Dying unmarried, she says, and nobody laughs", trusts: ["Chojuro"], rival: null, secret: "She had the Fourth's council purged, quietly", legacy: "A graduation exam that does not end in a fight to the death", v: ["peace", "freedom"], tm: "opportunistic" },
];

export const DERAILS = [
  { k: "vote", t: "lost the vote in the council", d: -25 },
  { k: "crippled", t: "was badly hurt on a mission and has not been the same", d: -30, stop: true },
  { k: "disgraced", t: "was disgraced by a scandal nobody saw coming", d: -40 },
  { k: "married", t: "married, and started wanting a quieter life", d: -20, stop: true, only: "folk" },
  { k: "rival", t: "was outmanoeuvred by {rival}", d: -22 },
  { k: "mind", t: "changed their mind after what the war did", d: 0, change: true },
  { k: "defect", t: "left the village for good", d: 0, stop: true, only: "sandbox" },
];

export function canonPlanAlive(c, P0) {
  if (P0.ids.some((id) => isDead(c, id))) return false;
  const b = BORN_YEAR[P0.ids[0]];
  return b == null || c.year - b >= 14;
}

export function planText(c, g, ctx) {
  const G2 = GOALS12[g] || GOALS12.quiet;
  return G2.n.replace("{foe}", ctx.foe ? vName2(ctx.foe) : "the old enemy").replace("{kage}", ctx.kage || "Kage").replace("{clan}", ctx.clan || "family").replace("{who}", ctx.who || "the ones they lost").replace("{rival}", ctx.rival || "their rival");
}

export function planMake(c, key, o) {
  const A = AG(c);
  if (A.plans[key]) return A.plans[key];
  const p = { key, name: o.name, ids: o.ids || null, vid: o.vid, g: o.g, t: o.t, long: o.long || "", fear: o.fear || "", trusts: o.trusts || [], rival: o.rival || null,
    secret: o.secret || null, legacy: o.legacy || "", seatVid: o.seatVid || null, foe: o.foe || null, v: o.v || [pick(VALUES12), pick(VALUES12)], tm: o.tm || pick(TEMPERS12), prog: o.prog != null ? o.prog : rr(5, 30),
    status: "active", since: c.year, hist: [], ties: {}, canon: !!o.canon, kind: o.kind || "folk", after: o.after || null, inst: o.inst || null, know: o.know || null, traj: [] };
  if (p.v[0] === p.v[1]) p.v[1] = pick(VALUES12.filter((x) => x !== p.v[0]));
  A.plans[key] = p;
  return p;
}

export function planSeed(c) {
  const A = AG(c);
  CANON_PLANS.forEach((P0) => {
    const key = P0.ids[0];
    if (A.plans[key] || !canonPlanAlive(c, P0)) return;
    const id = P0.ids.find((x) => NAMED[x] && !isDead(c, x)) || P0.ids[0];
    if (!NAMED[id] || isPlayerNamed(c, id)) return;
    const vid = namedVillage(id) || "konoha";
    if (!villageExists(c, vid) && vid !== "konoha") return;
    planMake(c, key, { name: NAMED[id].name, ids: P0.ids, vid, seatVid: P0.seatVid, g: P0.g, t: P0.t, long: P0.long, fear: P0.fear, trusts: P0.trusts, rival: P0.rival, secret: P0.secret, legacy: P0.legacy, v: P0.v, tm: P0.tm, canon: true, kind: "canon", after: P0.after, inst: P0.inst });
  });
  /* the ones sitting in the seats */
  liveVillages12(c).forEach((v) => {
    const ln = c.line && c.line[v.id]; const cur = ln && ln.current;
    if (!cur || cur.player || !cur.name) return;
    if (Object.values(A.plans).some((p) => p.name === cur.name && p.status === "active")) return;
    const sc = scarWorst(c, v.id);
    const g = pick(["academy", "hospital", "law", "memorial", "trade", "quiet", "institutions"].concat(sc ? ["feud", "feud"] : []));
    planMake(c, "k:" + v.id + ":" + cur.name, { name: cur.name, vid: v.id, g, t: planText(c, g, { foe: sc }), kind: "kage", fear: pick(["Dying in the chair", "The council", "Another war", "Being forgotten", "The daimyo"]),
      long: pick(["Leave the seat to somebody better", "Be remembered for something other than a war", "Outlast every councillor who voted against them"]), legacy: "", foe: sc });
  });
  /* the students you raised, and the rival you made */
  (c.formerStudents || []).filter((st) => !st.dead && st.name).slice(-4).forEach((st) => {
    const key = "s:" + st.name; if (A.plans[key]) return;
    const g = pick(["surpass", "student", "leave", "research", "memorial", "seat", "hospital"]);
    planMake(c, key, { name: st.name, vid: c.village, g, t: planText(c, g, { kage: kageWordFor(c, c.village), rival: c.name }), kind: "student", trusts: [c.name], rival: g === "surpass" ? c.name : null,
      fear: pick(["Disappointing their teacher", "Dying young", "Being ordinary", "Becoming their teacher"]), long: "Be somebody's teacher" });
  });
  if (c.rival && c.rival.name && !A.plans["r:" + c.rival.name]) planMake(c, "r:" + c.rival.name, { name: c.rival.name, vid: c.village, g: "beat", t: planText(c, "beat", { rival: c.name }), kind: "rival", rival: c.name, fear: "Losing to you in front of everybody" });
  /* keep it to a cast you can follow */
  const act = Object.values(A.plans).filter((p) => p.status === "active");
  if (act.length > 28) act.filter((p) => !p.canon).slice(0, act.length - 28).forEach((p) => { delete A.plans[p.key]; });
  const all = Object.keys(A.plans);
  if (all.length > 60) all.filter((k) => A.plans[k].status !== "active").slice(0, all.length - 60).forEach((k) => { delete A.plans[k]; });
}

export function planAlive(c, p) {
  if (p.ids) return !p.ids.some((id) => isDead(c, id));
  if (folkDead(c, p.name)) return false;
  if (p.kind === "student") { const st = (c.formerStudents || []).concat(c.lineStudents || []).find((s2) => s2.name === p.name); return !(st && st.dead); }
  if (p.kind === "kage") { const ln = c.line && c.line[p.vid]; return !(ln && (ln.past || []).some((x) => x.name === p.name && /died|killed|dies/.test(x.left || ""))); }
  return true;
}

export function planHist(p, y, t) { p.hist.push({ y, t }); if (p.hist.length > 10) p.hist.shift(); }

export function planAchieve(c, L, p) {
  const G2 = GOALS12[p.g] || {};
  p.status = "achieved"; p.done = c.year;
  planHist(p, c.year, "Achieved it: \u201c" + p.t + ".\u201d");
  const home = p.vid === c.village;
  const cause = chron(c, { cat: "villages", big: p.canon || home, txt: p.name + " achieves what they set out to do: \u201c" + p.t + ".\u201d" });
  const ins = p.inst || G2.inst;
  if (ins) instChange(c, p.vid, ins[0], ins[1], [p.name + " spent " + Math.max(1, c.year - p.since) + " years on it", "\u201c" + p.t + "\u201d"], { cause });
  const kf = p.know || G2.know;
  if (kf) knowGain(c, p.vid, kf === "any" ? pick(Object.keys(KNOW12)) : kf, "research led by " + p.name, cause);
  if (G2.dist) distAdd(c, p.vid, G2.dist, p.name + " built it", cause);
  if (G2.scar && p.foe) scarAdd(c, p.vid, p.foe, G2.scar, p.name + " made peace");
  if (G2.tale) taleStart(c, cause, p.name, p.vid, "book");
  if (G2.seat) {
    /* a seat is not something a plan takes. the line gives it, or in a sandbox, the council can be talked round */
    if (!p.canon && simMode(c) === "sandbox") { const ln = c.line && c.line[p.vid]; if (ln && ln.current && !ln.current.player) { handOverSeat(c, p.vid, { why: "stood down in favour of " + p.name, quiet: true }); ln.current.name = p.name; ln.current.id = null; c.kages[p.vid] = { named: null, name: p.name, title: kageOrdinal(ln) + " " + kageWordFor(c, p.vid) }; } }
  }
  /* what they want now */
  if (p.long && !p.longDone) {
    p.longDone = true;
    const np = { ...p, status: "active", t: p.long, g: p.g, prog: rr(5, 20), since: c.year, hist: p.hist.slice(), long: "", achieved: (p.achieved || []).concat([p.t]) };
    np.hist.push({ y: c.year, t: "Now: " + p.long.toLowerCase() + "." });
    AG(c).plans[p.key] = np;
  }
  if (home && !c.watching) P(L, p.name + " has reached what they were working toward: \u201c" + p.t + ".\u201d", "g");
}

export function planTick(c, L) {
  const A = AG(c); planSeed(c);
  const W = c.world || {};
  Object.values(A.plans).forEach((p) => {
    if (p.status !== "active") return;
    if (!planAlive(c, p)) {
      p.status = "failed"; p.done = c.year;
      planHist(p, c.year, "Died with it unfinished: \u201c" + p.t + ".\u201d");
      if (p.canon || p.vid === c.village) chron(c, { cat: "deaths", txt: p.name + " dies with it unfinished: \u201c" + p.t + ".\u201d" });
      repNpc(c, p);
      return;
    }
    /* a canon turn the histories already took */
    if (p.after && c.year >= p.after[0] && p.g !== p.after[1]) {
      planHist(p, c.year, "Changed their mind about everything. Now: " + p.after[2].toLowerCase() + ".");
      chron(c, { cat: "villages", txt: p.name + " gives up on \u201c" + p.t + ".\u201d What they want now: " + p.after[2].toLowerCase() + "." });
      p.g = p.after[1]; p.t = p.after[2]; p.v = p.after[3]; p.prog = 10; p.since = c.year;
      return;
    }
    const G2 = GOALS12[p.g] || {};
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
    p.traj = (p.traj || []).concat([p.prog]).slice(-6);
    /* derailment: history remembers the plans that did not work */
    const dChance = 3 * simMul(c, "plans") * (p.canon && simMode(c) === "historical" ? 0.3 : 1);
    if (roll(dChance) && p.prog < 95) {
      const opts = DERAILS.filter((x) => (!x.only || (x.only === "folk" && !p.canon) || (x.only === "sandbox" && simMode(c) === "sandbox" && !p.canon)) && (x.k !== "rival" || p.rival) && (x.k !== "mind" || war || (W.wars || []).length));
      const x = pick(opts);
      if (x) {
        const why = x.t.replace("{rival}", p.rival || "a rival");
        planHist(p, c.year, cap(why) + ".");
        if (x.change) {
          const ng = pick(["peace", "memorial", "leave", "revenge", "law"].filter((g) => g !== p.g));
          planHist(p, c.year, "Now: " + planText(c, ng, { who: "the ones the war took" }).toLowerCase() + ".");
          if (p.canon || p.vid === c.village) chron(c, { cat: "villages", txt: p.name + " " + why + ", and gives up on \u201c" + p.t + ".\u201d " + cap(planText(c, ng, { who: "the ones the war took" })) + " instead." });
          p.g = ng; p.t = planText(c, ng, { who: "the ones the war took" }); p.prog = rr(5, 15); p.since = c.year;
        } else if (x.stop && !(p.canon && simMode(c) !== "sandbox")) {
          p.status = "abandoned"; p.done = c.year;
          if (x.k === "defect") { const to = pick(liveVillages12(c).filter((v) => v.id !== p.vid)); if (to) { knowSteal(c, p.vid, to.id, "defection", p.name); planHist(p, c.year, "Went to " + to.name + "."); } }
          chron(c, { cat: "villages", big: p.vid === c.village, txt: p.name + " " + why + ". \u201c" + p.t + "\u201d will not happen now, not by them." });
        } else {
          p.prog = cl(p.prog + x.d);
          if (p.canon || p.vid === c.village) chron(c, { cat: "villages", txt: p.name + " " + why + ". It set the plan back by years: \u201c" + p.t + ".\u201d" });
        }
      }
    }
    if (p.status === "active" && p.prog >= 100) planAchieve(c, L, p);
  });
}

/* where somebody's plan belongs: their village, or before the villages, their clan */
export const planWhere = (c, p) => (villageExists(c, p.vid) ? vName2(p.vid) : p.ids && namedClan(p.ids[0]) ? "the " + namedClan(p.ids[0]) : "the " + landOf(p.vid).replace(/^the /, ""));

export function planTraj(p) {
  const t = p.traj || []; if (t.length < 3) return "steady";
  const d = t[t.length - 1] - t[0];
  return p.status !== "active" ? p.status : d >= 10 ? "rising" : d <= -5 ? "falling" : "steady";
}

export function planAct(c, L, key, dir) {
  const p = AG(c).plans[key]; if (!p || p.status !== "active") return;
  const loud = c.rank >= 6 ? 22 : c.rank >= 4 ? 14 : 8;
  p.prog = cl(p.prog + dir * loud);
  if (dir > 0) {
    remember(c, p.name, "You helped me when I needed it: \u201c" + p.t + "\u201d", 3);
    planHist(p, c.year, c.name + " helped.");
    P(L, "You put your weight behind " + p.name + ": \u201c" + p.t + ".\u201d", "g");
  } else {
    const seen = roll(p.tm === "suspicious" ? 85 : 50);
    if (seen) remember(c, p.name, "You worked against me: \u201c" + p.t + "\u201d", -4);
    planHist(p, c.year, seen ? "Somebody worked against it. They know it was " + c.name + "." : "Somebody worked against it. They do not know who.");
    P(L, "You made " + p.name + "'s year harder than it had to be." + (seen ? " They know it was you." : " They do not know it was you."), "n");
  }
  chron(c, { cat: "villages", line: c.name, txt: c.name + (dir > 0 ? " helps " : " quietly works against ") + p.name + ": \u201c" + p.t + ".\u201d" });
  if (p.status === "active" && p.prog >= 100 && !(GOALS12[p.g] || {}).seat) planAchieve(c, L, p);
}


/* ---- a decision engine you can read ---- */
export const HARD_QS = {
  execution: { t: "The daimyo wants a head", short: "the execution", inst: "prison",
    d: (vid) => "The Daimyo of the " + landOf(vid) + " has demanded the public execution of a captured enemy jonin, as a message. The Kage's office has not answered yet. Everybody who matters has already said what they think, in rooms you were not in.",
    o: [
      { t: "Execute them, publicly", s: "wants the execution", v: { duty: 2, tradition: 1, revenge: 3, power: 2 }, tag: "hard", ph: { mercy: -12, order: 8 }, fx: [["prison", 0], ["court", 0]], scar: 8 },
      { t: "Refuse the daimyo, and say why", s: "refuses outright", v: { compassion: 3, peace: 2, freedom: 1 }, tag: "right", ph: { mercy: 12, order: -4 }, fx: [["prison", 2], ["court", 2]] },
      { t: "Spare them quietly, and send them to the Vault", s: "wants it done quietly", v: { loyalty: 2, duty: 1, knowledge: 1 }, tag: "quiet", ph: { mercy: 4, open: -6 }, fx: [["prison", 1]] },
    ] },
  jinchuriki: { t: "A child for the beast", short: "the sealing",
    d: (vid) => "The seal holding " + vName2(vid) + "'s beast is failing, and the host is old. It has to go into somebody. The Kage's office is asking who, and the answer everybody is avoiding is: a child.",
    o: [
      { t: "An orphan. Nobody will object", s: "says an orphan", v: { duty: 2, power: 2, tradition: 1 }, tag: "hard", ph: { mercy: -10, order: 6 }, fx: [["elders", 1]] },
      { t: "A child of the Kage's own family", s: "says it has to be one of ours", v: { loyalty: 3, duty: 2, tradition: 1 }, tag: "right", ph: { mercy: 2, tradition: 8 }, fx: [["elders", 1]] },
      { t: "Nobody. Find another way", s: "refuses to seal it into anyone", v: { compassion: 3, freedom: 2, peace: 1 }, tag: "right", ph: { mercy: 12, tradition: -8 }, fx: [["hospital", 3]] },
    ] },
  refugees: { t: "At the gates", short: "the refugees", inst: "police",
    d: (vid) => "Families from the roads are at the gates of " + vName2(vid) + ": some of them from the country you were at war with. The guard wants an order.",
    o: [
      { t: "Open the gates", s: "wants the gates open", v: { compassion: 3, peace: 2, freedom: 1 }, tag: "right", ph: { mercy: 10, open: 12 }, fx: [["guilds", 1], ["temple", 1]], dist: "refugee" },
      { t: "Keep them out", s: "wants the gates shut", v: { duty: 2, tradition: 2, power: 1 }, tag: "hard", ph: { mercy: -8, open: -12 }, fx: [["police", 0]] },
      { t: "Take the children, and only the children", s: "says take the children", v: { compassion: 2, duty: 2 }, tag: "quiet", ph: { mercy: 4, order: 4 }, fx: [["academy", 1]] },
    ] },
  surveillance: { t: "Reading the mail", short: "the mail", inst: "intel",
    d: (vid) => "Intelligence wants the right to open letters inside " + vName2(vid) + ": shinobi and civilian, without a warrant. They say there is a leak. There probably is.",
    o: [
      { t: "Give it to them", s: "says give them the power", v: { power: 2, duty: 2, knowledge: 1 }, tag: "hard", ph: { order: 12, open: -8 }, fx: [["intel", 2], ["press", 0]], know: "intel" },
      { t: "Refuse it", s: "says no", v: { freedom: 3, compassion: 1, peace: 1 }, tag: "right", ph: { order: -10, open: 6 }, fx: [["intel", 1], ["press", 2]] },
      { t: "Foreigners only", s: "says foreigners only", v: { tradition: 2, loyalty: 1, duty: 1 }, tag: "quiet", ph: { open: -6, order: 4 }, fx: [["intel", 0]] },
    ] },
  forbidden: { t: "The forbidden research", short: "the research",
    d: (vid) => "A sealed laboratory under " + vName2(vid) + " has been working on something the scroll calls unnatural. It works. The question is whether to let it keep working.",
    o: [
      { t: "Keep it going, in secret", s: "wants it kept going", v: { knowledge: 3, power: 2 }, tag: "quiet", ph: { mercy: -6, open: -6 }, know: "sealing" },
      { t: "Burn it", s: "wants it burned", v: { tradition: 2, peace: 2, compassion: 1 }, tag: "hard", ph: { tradition: 10, mercy: 4 }, fx: [["archives", 1]] },
      { t: "Publish it", s: "wants it published", v: { knowledge: 2, freedom: 3 }, tag: "right", ph: { open: 12, tradition: -10 }, fx: [["archives", 2]], know: "medical" },
    ] },
  amnesty: { t: "The deserters", short: "the deserters", inst: "prison",
    d: (vid) => "Three hundred shinobi walked away from the last war. Some of them are home now, working in shops. The council wants to know what the village does about them.",
    o: [
      { t: "Pardon them all", s: "wants them pardoned", v: { compassion: 3, peace: 2 }, tag: "right", ph: { mercy: 12, order: -6 }, fx: [["prison", 2]] },
      { t: "Try them for desertion", s: "wants them tried", v: { duty: 3, tradition: 2, revenge: 1 }, tag: "hard", ph: { mercy: -10, order: 10 }, fx: [["prison", 0], ["police", 0]] },
      { t: "Send them to the border to earn it back", s: "wants them sent to the border", v: { duty: 2, loyalty: 2 }, tag: "quiet", ph: { order: 4, force: 4 } },
    ] },
  children: { t: "The graduation age", short: "the graduation age", inst: "academy",
    d: (vid) => "The front is short of people. The Academy of " + vName2(vid) + " has been asked whether it can graduate its students early. The youngest of them are nine.",
    o: [
      { t: "Lower it. The village needs them", s: "wants the age lowered", v: { duty: 3, power: 2 }, tag: "hard", ph: { mercy: -10, force: 8 }, fx: [["academy", 0]] },
      { t: "Keep it where it is", s: "says leave it alone", v: { tradition: 3, loyalty: 1 }, tag: "quiet", ph: { tradition: 8 } },
      { t: "Raise it, war or not", s: "wants it raised", v: { compassion: 3, peace: 2 }, tag: "right", ph: { mercy: 12, force: -8 }, fx: [["academy", 2]] },
    ] },
  clans: { t: "The clan compounds", short: "the compounds", inst: "elders",
    d: (vid) => "The clans of " + vName2(vid) + " still live behind their own walls. A petition wants the compounds opened; the elders want them left alone; ANBU wants them watched.",
    o: [
      { t: "Open the compounds", s: "wants them opened", v: { freedom: 3, peace: 2 }, tag: "right", ph: { tradition: -12, open: 8 }, fx: [["elders", 1]], dist: "gov" },
      { t: "Leave them alone", s: "wants them left alone", v: { tradition: 3, loyalty: 2 }, tag: "quiet", ph: { tradition: 10 }, fx: [["elders", 0]] },
      { t: "Have them watched", s: "wants them watched", v: { power: 2, duty: 2 }, tag: "hard", ph: { order: 10, open: -10 }, fx: [["police", 0], ["intel", 2]] },
    ] },
};

export function voiceStance(c, voice, q, all) {
  const Q = HARD_QS[q];
  const sc = Q.o.map((o, i) => {
    let s = voice.v.reduce((a, k) => a + ((o.v[k] || 0) * 2), 0);
    const tm = voice.tm;
    if (tm === "cautious" && o.tag === "quiet") s += 2;
    if (tm === "aggressive" && o.tag === "hard") s += 3;
    if (tm === "suspicious" && (o.tag === "quiet" || o.tag === "hard")) s += 2;
    if (tm === "idealistic" && o.tag === "right") s += 3;
    if (tm === "patient" && o.tag === "quiet") s += 1;
    if (tm === "impulsive") s += (h12(voice.name + q + i) % 5) - 2;
    return s;
  });
  if (voice.tm === "opportunistic" && all && all.length) { const cnt = [0, 0, 0]; all.forEach((x) => { if (x.opt != null) cnt[x.opt] += 1; }); cnt.forEach((n, i) => { sc[i] += n * 2; }); }
  const best = sc.indexOf(Math.max.apply(null, sc));
  const hit = voice.v.filter((k) => (Q.o[best].v[k] || 0) > 0);
  const why = (hit.length ? "values " + joinList(hit) : "values " + joinList(voice.v)) + ", " + (TEMPER_LINE[voice.tm] || "");
  return { opt: best, why };
}

export function hardQStart(c) {
  const A = AG(c); const vid = c.village;
  const pool = Object.values(A.plans).filter((p) => p.status === "active" && p.vid === vid && planAlive(c, p) && p.name !== c.name);
  if (pool.length < 2) return false;
  const voices = pool.sort((a, b) => (b.canon ? 1 : 0) - (a.canon ? 1 : 0) || h12(a.name + c.year) % 7 - h12(b.name + c.year) % 7).slice(0, 3).map((p) => ({ name: p.name, v: p.v, tm: p.tm, key: p.key, kind: "plan" }));
  const vet = A.vets.find((x) => x.vid === vid && x.alive);
  if (vet && roll(60)) voices.push({ name: vet.voice, role: "for the veterans of " + vet.war, v: vet.won ? ["duty", "tradition"] : ["peace", "revenge"], tm: vet.won ? "aggressive" : "suspicious", kind: "vets" });
  const gen = A.gens.filter((g) => g.vid === vid && !g.done).sort((a, b) => b.y - a.y)[0];
  if (gen && roll(50)) voices.push({ name: gen.leader, role: "for " + gen.n, v: (CREEDS[gen.creed] || {}).vals || ["freedom", "peace"], tm: "idealistic", kind: "gen" });
  const keys = Object.keys(HARD_QS).filter((k) => !(A.askedQ || []).includes(k));
  const q = pick(keys.length ? keys : Object.keys(HARD_QS));
  A.askedQ = (A.askedQ || []).concat([q]).slice(-5);
  voices.forEach((vc, i) => { const s = voiceStance(c, vc, q, voices.slice(0, i)); vc.opt = s.opt; vc.why = s.why; });
  c.dilemma = "hardq"; c.dilemmaCtx = { q, vid, voices };
  return true;
}

export function hardQDecide(c, L, i) {
  const x = c.dilemmaCtx || {}; const Q = HARD_QS[x.q]; if (!Q) return;
  const A = AG(c); const o = Q.o[i];
  const kage = c.rank >= 6 && !c.rogue;
  /* the tower goes with the room, and you are one voice in the room: a loud one if you sit in the chair */
  const votes = [0, 0, 0];
  (x.voices || []).forEach((vc) => { votes[vc.opt] += 1; });
  votes[i] += kage ? 99 : c.rank >= 5 ? 2.5 : c.rank >= 4 ? 1.5 : 1;
  const out = votes.indexOf(Math.max.apply(null, votes));
  (x.voices || []).forEach((vc) => {
    const agree = vc.opt === i;
    remember(c, vc.name, agree ? "You stood with me on " + Q.short : "You stood against me on " + Q.short, agree ? 3 : -3);
    const p = vc.key && A.plans[vc.key];
    if (p) { p.prog = cl(p.prog + (vc.opt === out ? 6 : -5)); planHist(p, c.year, (vc.opt === out ? "Won the argument over " : "Lost the argument over ") + Q.short + "."); }
    (x.voices || []).forEach((wc) => { if (!p || wc.name === vc.name) return; const d = wc.opt === vc.opt ? 1 : -1; const t2 = p.ties[wc.name] || (p.ties[wc.name] = { v: 0, why: [] }); t2.v += d; t2.why = t2.why.concat([c.year + ": " + (d > 0 ? "stood together on " : "fell out over ") + Q.short]).slice(-4); });
  });
  const ph = c.phil || (c.phil = {});
  Object.entries(o.ph || {}).forEach(([k, v]) => { ph[k] = cl((ph[k] || 0) + v, -100, 100); });
  const O = Q.o[out]; moveBy(c, x.vid, O.ph);
  const who = (x.voices || []).filter((vc) => vc.opt === out).map((vc) => vc.name);
  const root = chron(c, { cat: "villages", line: c.name, big: kage, txt: vName2(x.vid) + " decides " + Q.short + ": " + O.t.charAt(0).toLowerCase() + O.t.slice(1) + ". " + (out === i ? (kage ? "The Kage, " + c.name + ", decided it." : c.name + "'s voice tipped it.") : c.name + " argued the other way and lost.") + (who.length ? " " + joinList(who) + " argued for it." : "") });
  (O.fx || []).forEach(([k, to]) => instChange(c, x.vid, k, to, [Q.t, "the Kage's office chose: " + O.t.toLowerCase()], { cause: root, by: out === i ? c.name : null }));
  if (O.know) knowGain(c, x.vid, O.know, "the Kage's decision on " + Q.short, root);
  if (O.dist) distAdd(c, x.vid, O.dist, "the decision on " + Q.short, root);
  if (O.scar) { const f = scarWorst(c, x.vid); if (f) scarAdd(c, x.vid, f, O.scar, "the execution of one of theirs"); }
  P(L, out === i ? "The Kage's office went your way: " + O.t.toLowerCase() + "." : "You argued for “" + o.t.toLowerCase() + ".” The room went the other way: " + O.t.toLowerCase() + ".", out === i ? "g" : "n");
}


/* ---- trust, and the reasons for it ---- */
export function trustOf(c, name) {
  const m = memoryOf(c, name);
  const v = cl(Math.round(50 + m.reduce((a, x) => a + x.w * Math.max(0.35, 1 - (c.year - x.y) / 60) * 4, 0)));
  return { v, word: v >= 80 ? "Trusts you completely" : v >= 62 ? "Trusts you" : v >= 45 ? "Unsure of you" : v >= 28 ? "Distrusts you" : "Would not turn their back on you", why: m.slice().reverse().slice(0, 5).map((x) => (x.w > 0 ? "+" : "") + Math.round(x.w * 4) + " · " + x.y + ": " + x.t + (x.by && x.by !== c.name ? " (your " + (relOf(c, x.by) || "family") + ")" : "")) };
}
