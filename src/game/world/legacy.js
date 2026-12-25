/* Reputation, historians, tales, cities, civil wars, veterans, soft power */
import "./institutions.js"; /* load order: keep this line first */
import { lvlOf } from "./calendar.js";
import { GREAT_VILLAGES, VILLAGES } from "../data/villages.js";
import { NAMED, freshName, killNamed } from "../data/shinobi.js";
import { isDead, namedVillage } from "./named.js";
import { treatyHolds } from "../law/scales.js";
import { ECHOES, calmHolds, chron, chronById, echo, isAncestor, lifeRecord, pairKey } from "./chronicle.js";
import { atWarWith, landOf } from "./lands.js";
import { orgStr, safeTick } from "./organisations.js";
import { momentOf, movementStart, rumour, subjOf } from "./consequences.js";
import { shortTxt } from "./memory.js";
import { commandDoctrine } from "../war/warroom.js";
import { AG, h12, hardQStart, instVillages, lineNames12, liveVillages12, planTick, planWhere, simMode, simMul,
  trustOf } from "./minds.js";
import { CREEDS, INST12, KNOW12, genTick, genVoice, instChange, instOf, instTick, knowOf, knowTick, postTick,
  succOpen, vacuumOpen, vacuumTick } from "./institutions.js";
import { prisonerTick } from "../clans/clanwar.js";
import { AGELESS, KAGE_LINE, VILLAGE_FOUNDED, cap, handOverSeat, kageWordFor, lifespanOf, livingAge, villageExists } from "./kagelines.js";
import { ORG_HOME } from "./news.js";
import { BATTLE_SITES, joinList, liveFoes } from "../war/greatwars.js";
import { vName2 } from "./incidents.js";
import { SURNAMES } from "../data/lore.js";
import { P, cl, clone, pick, roll, rr } from "../core/helpers.js";


/* ============================ 9. REPUTATION AGAINST THE RECORD ============================ */
export function repOf(c, name, rec, livingC) {
  const cc = livingC || null;
  const r = { name };
  const ph = cc ? philOf(cc) : null;
  const pn = cc ? philName(cc) : null;
  const dark = cc ? cc.darkDeeds || 0 : 0;
  const kills = rec ? rec.kills || 0 : 0;
  const hidden = (c.chron || []).filter((x) => x.line === name && x.truth && !x.revealed).length;
  const relief = (c.chron || []).filter((x) => x.line === name && /relief|refugee|takes a refugee|organises the refugee/.test(x.txt)).length;
  r.actual = cap((pn && pn.n !== "No philosophy" ? "a person of " + pn.n.replace(/^The /, "the ") + " (" + pn.d.charAt(0).toLowerCase() + pn.d.slice(1).replace(/\.$/, "") + ")" : "somebody who did what each day asked") + (kills ? ", who killed " + kills : "") + (relief ? ", who saved " + (relief === 1 ? "a town" : relief + " towns") : "") + (dark ? ", and did " + dark + " thing" + (dark === 1 ? "" : "s") + " nobody was told about" : "") + (hidden ? ", some of it still classified" : "") + ".");
  const tags = rec ? rec.tags || [] : [];
  const tale = (((c.ag || {}).tales) || []).find((t) => t.subj === name && t.stage >= 3);
  r.pub = tale ? "The one from " + tale.name + "." : tags.includes("criminal") ? "A butcher, and worse." : tags.includes("hero") || tags.includes("legend") ? "A hero. " + (rec.epithet ? "They called them " + rec.epithet + "." : "People still say the name.") : rec && rec.impact === "Minor" ? "Nobody much. A name on a list." : "Somebody people remember, without being sure why.";
  r.off = tags.includes("criminal") && cc && cc.rogue ? "A traitor to " + (rec.village || "the village") + "." : tags.includes("kage") ? "A wise and steady leader, according to " + (rec.village || "the village") + "." : "A loyal servant of " + (rec ? rec.village : "the village") + ".";
  const kf = rec && rec.knownFor ? rec.knownFor : null;
  r.fam = kf ? "Remembered at home for " + (/^A life as /.test(kf) ? kf.charAt(0).toLowerCase() + kf.slice(1) : kf.charAt(0).toLowerCase() + kf.slice(1)) + ", and for being there." : "Remembered at home for being there.";
  return r;
}

export function repRecord(c, nc, old) {
  const A = AG(nc);
  const rec = lifeRecord(old);
  const r = repOf(nc, old.name, rec, old);
  r.y = old.year; r.phil = philName(old);
  r.archive = { due: old.year + rr(40, 80), found: null, t: null };
  A.rep[old.name] = r;
  const keys = Object.keys(A.rep); if (keys.length > 30) delete A.rep[keys[0]];
  echo(nc, "archive12", r.archive.due - old.year, { name: old.name, dark: old.darkDeeds || 0, kills: old.kills || 0 });
}

export function repNpc(c, p) {
  const A = AG(c);
  if (A.rep[p.name] || !(p.canon || p.kind === "kage")) return;
  A.rep[p.name] = { name: p.name, npc: true, y: c.year,
    actual: cap(p.t) + ": " + (p.status === "achieved" ? "and they managed it" : "and they did not live to finish it") + "." + (p.secret ? " " + p.secret + "." : ""),
    pub: p.legacy ? "Remembered for " + p.legacy.charAt(0).toLowerCase() + p.legacy.slice(1) + "." : "Remembered, mostly, for how they died.",
    off: "A servant of " + planWhere(c, p) + " to the end.", fam: "",
    archive: p.secret ? { due: c.year + rr(30, 70), found: null, t: null } : null };
  if (p.secret) echo(c, "archive12", A.rep[p.name].archive.due - c.year, { name: p.name, secret: p.secret });
}

ECHOES.archive12 = (c, L, e) => {
  const r = AG(c).rep[e.name]; if (!r || !r.archive || r.archive.found) return;
  const place = pick(["a sealed room under the old tower", "a clan storehouse nobody had opened in decades", "a teahouse cellar in Tanzaku", "a box of letters left to a grandchild", "the ANBU archive, finally declassified"]);
  const t = e.secret ? e.secret + "." : e.dark ? e.name + " did " + e.dark + " thing" + (e.dark === 1 ? "" : "s") + " the record never mentioned, and wrote every one of them down." : e.kills >= 20 ? "Letters show " + e.name + " argued against the war they are blamed for, and fought it anyway." : "Letters show " + e.name + " was kinder than anybody gave them credit for, and more frightened.";
  r.archive.found = c.year; r.archive.t = "Found in " + place + ", " + c.year + ": " + t;
  r.pub2 = e.secret || e.dark ? "Harder to admire now." : "Better understood now.";
  chron(c, { cat: "legend", big: true, line: isAncestor(c, e.name) ? e.name : null, txt: (c.year - (r.y || c.year)) + " years after " + e.name + " died, an archive is opened in " + place + ". " + t });
  if (isAncestor(c, e.name) && !c.watching) momentOf(c, "THE ARCHIVE", "They found " + e.name + "'s papers. " + t, e.dark || e.secret ? "blood" : "gold");
};


/* ============================ 10. HISTORIANS ============================ */
export const HIST_BIAS = {
  court: { n: "the tower's historian", read: () => "repeats the official account almost word for word. The drafts went through the Kage's office first." },
  hawk: { n: "a hawk", read: () => "argues it was necessary, and that anybody who says otherwise was not there." },
  dove: { n: "a dove", read: () => "argues it was a failure of nerve on every side, and names the people who could have stopped it." },
  clan: { n: "a clan historian", read: () => "reads it as a quarrel between the great houses, and everything else as weather." },
  people: { n: "a people's historian", read: () => "tells it from the markets up: what bread cost that year, and who paid for it." },
  revision: { n: "a revisionist", read: () => "argues the accepted account is a lie, and points at the files that are still sealed." },
  great: { n: "a great-man historian", read: (s) => "makes it the story of one person" + (s ? ": " + s : "") + ". Everybody else is scenery." },
};

export const HIST_ACCESS = ["the sealed archives", "interviews with the survivors", "the newspapers of the time", "the enemy's own records", "family letters"];

export const HIST_PRESS = [null, null, "the Kage's office reads every draft", "a clan paid for the research", "the daimyo's court funds the chair", "a publisher who wants it to sell"];

export function histMake(c, vid) {
  return { name: freshName(c, null), vid: vid || pick(liveVillages12(c).map((v) => v.id)) || c.village, bias: pick(Object.keys(HIST_BIAS)), access: pick(HIST_ACCESS), press: pick(HIST_PRESS), y: c.year };
}

export function histTick(c) {
  const A = AG(c);
  while (A.hists.length < 4) A.hists.push(histMake(c, A.hists.length === 0 ? c.village : null));
  const old = A.hists.find((h) => c.year - h.y >= 35);
  if (old && roll(20)) {
    A.hists = A.hists.filter((h) => h !== old);
    const nh = histMake(c);
    /* who controls the archives decides who can write */
    const arch = instOf(c, c.village).archives.p;
    if (arch === 1 && roll(50)) { nh.bias = "court"; nh.press = "the Kage's office reads every draft"; }
    if (arch === 2) nh.access = "the sealed archives";
    A.hists.push(nh);
    chron(c, { cat: "legend", txt: "A new history of the age is published by " + nh.name + " of " + vName2(nh.vid) + ", " + HIST_BIAS[nh.bias].n + ", working from " + nh.access + "." });
  }
  /* an open archive is how the truth gets out */
  if (instOf(c, c.village).archives.p === 2 && roll(4)) {
    const x = (c.chron || []).filter((e) => e.truth && !e.revealed && c.year - e.y >= 10).slice(-12);
    const e = pick(x);
    const h = A.hists.find((y) => y.access === "the sealed archives") || A.hists[0];
    if (e && h) { e.revealed = c.year; chron(c, { cat: "legend", cause: e.id, big: true, txt: "Working in the newly opened archives, the historian " + h.name + " proves it: " + e.truth + "." }); }
  }
}

export function histReadings(c, x) {
  const A = { hists: ((c.ag || {}).hists) || [] };
  if (!x || !(x.big || x.views) || !["war", "deaths", "villages", "courts", "legend"].includes(x.cat)) return [];
  const hs = A.hists.filter((h) => h.y <= Math.max(x.y, c.year));
  if (hs.length < 2) return [];
  const sj = subjOf(c, x); const subj = sj.p[0] || x.line || null;
  const out = []; const used = {};
  for (let i = 0; i < 3; i++) {
    const h = hs[(x.id * 7 + i * 3) % hs.length]; if (!h || used[h.name]) continue; used[h.name] = 1;
    const B = HIST_BIAS[h.bias];
    let t = B.read(subj);
    let miss = null;
    if (x.truth && !x.revealed) miss = h.access === "the sealed archives" && h.bias === "revision" ? null : "Missing: the file that would settle it is still classified.";
    if (x.truth && !x.revealed && h.access === "the sealed archives" && h.bias === "revision") t = "has seen the sealed file, and says so: " + x.truth + ".";
    if (!miss && h.access !== "the sealed archives") miss = "Did not see the sealed archives.";
    out.push({ who: h.name, bias: B.n, access: h.access, press: h.press, t, miss });
  }
  return out;
}


/* ============================ 11. HOW A RUMOUR BECOMES A LEGEND ============================ */
export const TALE_A = ["Red", "White", "Black", "Long", "Silent", "Burning", "Hollow", "Last", "Iron", "Weeping"];

export const TALE_B = ["Night", "Bridge", "Winter", "Hour", "Rain", "Harvest", "Crossing", "Morning", "Road", "Lantern"];

export const TALE_FEAT = ["in a single night", "without a weapon", "with their eyes closed", "while bleeding from three wounds", "before the sun came up", "alone, and laughing"];

export function taleStart(c, srcId, subj, vid, kind) {
  const A = AG(c); const x = chronById(c, srcId); if (!x || !subj) return null;
  if (A.tales.some((t) => t.src === srcId || (t.subj === subj && c.year - t.y < 8))) return null;
  const place = (BATTLE_SITES.find((s) => x.txt.includes(s.replace(/^the /, ""))) || ((c.world || {}).places || []).map((p) => p.n).find((n) => x.txt.includes(n)) || "the " + landOf(vid || c.village).replace(/^the /, ""));
  const kill = /kill|killed|dies|died|massacre|burn|falls|broke/.test(x.txt);
  const nm = "The " + TALE_A[h12(subj + srcId) % TALE_A.length] + " " + TALE_B[h12(place + srcId) % TALE_B.length];
  const t = { id: (A.taleNo = (A.taleNo || 0) + 1), src: srcId, y: c.year, subj, place, vid: vid || c.village, kind: kind || (kill ? "kill" : "deed"), stage: 0, name: nm, lines: [{ y: c.year, t: "What happened: " + shortTxt(x.txt, 140), s: "The record" }] };
  A.tales.push(t);
  if (A.tales.length > 24) A.tales.shift();
  return t;
}

export function taleTick(c, L) {
  const A = AG(c);
  /* the year's biggest things start being retold */
  const since = A.chronSeen || 0;
  const fresh = (c.chron || []).filter((x) => x.id > since && x.big && ["war", "deaths", "villages", "outlaws"].includes(x.cat) && x.kind !== "canon");
  A.chronSeen = c.chronNo || since;
  const lineN = lineNames12(c);
  const pickFrom = fresh.filter((x) => lineN.includes(x.line)).concat(fresh.filter((x) => !lineN.includes(x.line)));
  let n = simMode(c) === "legend" ? 2 : 1;
  pickFrom.forEach((x) => {
    if (n <= 0) return;
    const mine = lineN.includes(x.line);
    if (!roll((mine ? 55 : 11) * simMul(c, "tales"))) return;
    const sj = subjOf(c, x); const subj = mine ? x.line : sj.p[0];
    if (!subj) return;
    if (taleStart(c, x.id, subj, sj.v[0] || c.village)) n -= 1;
  });
  const speed = simMode(c) === "legend" ? 0.5 : 1;
  const due = [1, 3, 5, 30].map((d) => Math.max(1, Math.round(d * speed)));
  A.tales.forEach((t) => {
    if (t.stage >= 4 || c.year - t.y < due[t.stage]) return;
    t.stage += 1;
    const vn = vName2(t.vid);
    const txt = t.stage === 1 ? (t.kind === "kill" ? "In the teahouses it is already bigger: " + t.subj + " killed a dozen at " + t.place + ", not the handful the report admits." : "In the teahouses it is already bigger: " + t.subj + " did it alone, people say, and there were more of them than anybody wrote down.")
      : t.stage === 2 ? "By now it is a hundred, and " + t.subj + " did it " + TALE_FEAT[h12(t.name) % TALE_FEAT.length] + "."
      : t.stage === 3 ? "People call it " + t.name + " now. Nobody agrees what happened at " + t.place + ", and everybody claims somebody who was there."
      : t.kind === "kill" ? "Children in " + vn + " are told that " + t.name + " comes back for anybody who stays out after dark. Most of them do not know " + t.subj + " was a person." : "Every child in " + vn + " knows " + t.name + ". Most of them think " + t.subj + " was eight feet tall.";
    t.lines.push({ y: c.year, t: txt, s: ["", "Teahouse talk", "The bathhouses", "Popular tradition", "Children's stories"][t.stage] });
    rumour(c, txt, "rumoured", t.subj);
    if (t.stage >= 3) chron(c, { cat: "legend", cause: t.src, big: t.stage === 3 && lineN.includes(t.subj), line: lineN.includes(t.subj) ? t.subj : null, txt });
  });
}


/* ============================ 12–13. PEOPLE WHO ARE NOT SHINOBI, AND THE CITY THEY BUILD ============================ */
export const TRADES12 = ["bakers", "smiths", "tea-sellers", "carpenters", "scroll-copyists", "apothecaries", "weavers", "rice merchants", "innkeepers", "ferrymen"];

export function famTick(c, L) {
  const A = AG(c); const W = c.world || {}; const vid = c.village;
  if (!villageExists(c, vid) || c.rogue) return;
  const Ld = (W.lands || {})[vid] || {};
  const mine = A.fams.filter((f) => f.vid === vid && !f.gone);
  while (mine.length < 5) {
    const sur = pick(SURNAMES.filter((s) => !A.fams.some((f) => f.sur === s))) || pick(SURNAMES);
    const f = { sur, name: "the " + sur + " family", trade: pick(TRADES12), vid, fortune: rr(25, 60), since: c.year - rr(20, 80), hist: [], gone: null, kids: 0 };
    A.fams.push(f); mine.push(f);
  }
  const war = atWarWith(c, vid).length || !!c.war;
  const ev = (f, t, d, dist) => { f.fortune = cl(f.fortune + d); f.hist.push({ y: c.year, t }); if (f.hist.length > 8) f.hist.shift(); if (dist) distAdd(c, vid, dist, "the " + f.sur + " family " + t.replace(/\.$/, "")); };
  mine.forEach((f) => {
    if (!roll(28)) return;
    const opts = [];
    if (war) opts.push(() => ev(f, pick(["lost a son at the front", "saw their eldest drafted", "made arrowheads instead of " + f.trade.replace(/s$/, "") + " work for a year"]), -8));
    if (Ld.shortage) opts.push(() => ev(f, "closed the shop for want of " + Ld.shortage, -10));
    if ((Ld.prosper || 50) >= 58 && f.fortune < 88) opts.push(() => { const n2 = f.hist.filter((h) => /shop|stall|next door/.test(h.t)).length; ev(f, ["opened a second shop", "took over the shop next door", "opened a stall in the market square", "opened a shop in another town"][Math.min(3, n2)], 12, f.fortune >= 78 ? "commercial" : null); });
    if (f.fortune >= 60) opts.push(() => ev(f, pick(["lost a fortune on a debt that went bad", "was cheated by a partner from out of town", "watched a fire take the storehouse", "paid for a son's gambling"]), -rr(14, 26)));
    opts.push(() => { f.kids += 1; ev(f, roll(20) ? "sent the first shinobi the family ever had to the Academy" : "had a child", 2); });
    const other = pick(mine.filter((x) => x !== f));
    if (other && roll(40) && !f.hist.some((h) => h.t === "married into " + other.name && c.year - h.y < 20)) opts.push(() => { ev(f, "married into " + other.name, 5); other.hist.push({ y: c.year, t: "married into " + f.name }); });
    if ((W.disasters || []).some((d) => d.vid === vid && d.y === c.year)) opts.push(() => ev(f, "lost the house in the " + ((W.disasters || []).find((d) => d.vid === vid && d.y === c.year) || { n: "disaster" }).n.toLowerCase(), -18));
    if (instOf(c, vid).council.p === 1 && f.fortune >= 60 && roll(30)) opts.push(() => ev(f, "put a member on the civilian council", 6, "gov"));
    const e = pick(opts); if (e) e();
    if (f.fortune <= 6) { f.gone = c.year; f.hist.push({ y: c.year, t: "sold everything and left for " + landOf(pick(liveVillages12(c).filter((v) => v.id !== vid).map((v) => v.id)) || "konoha") }); }
  });
  /* the roads bring new families */
  const inn = (W.refugees || []).filter((r) => r.to === vid && c.year - r.year <= 1);
  if (inn.length && roll(40)) {
    const sur = pick(SURNAMES.filter((s) => !A.fams.some((f) => f.sur === s))) || pick(SURNAMES);
    const f = { sur, name: "the " + sur + " family", trade: pick(TRADES12), vid, fortune: rr(4, 14), since: c.year, hist: [{ y: c.year, t: "arrived from the " + landOf(inn[0].from).replace(/^the /, "") + " with nothing" }], gone: null, kids: 0, refugee: inn[0].from };
    A.fams.push(f);
    distAdd(c, vid, "refugee", "families like the " + sur + ", from the " + landOf(inn[0].from).replace(/^the /, ""));
  }
  if (A.fams.length > 16) A.fams = A.fams.filter((f) => !f.gone || c.year - f.gone < 20).slice(-16);
}

export const DIST12 = {
  old: { n: "The Old Quarter" }, clan: { n: "The Clan District" }, memorial: { n: "The War Memorial" }, commercial: { n: "The Market Quarter" },
  refugee: { n: "The Refugee Quarter" }, gov: { n: "The Government District" }, burned: { n: "The Burned Quarter" }, rebuilt: { n: "The New Quarter" }, temple: { n: "Temple Row" }, academy: { n: "Academy Hill" },
};

export function distOf(c, vid, ro) {
  if (ro) { const D0 = c.ag && c.ag.dist && c.ag.dist[vid]; if (D0) return D0; }
  const A = ro ? { dist: {} } : AG(c);
  if (!A.dist[vid]) {
    const f = VILLAGE_FOUNDED[vid] || 890;
    A.dist[vid] = [{ k: "old", n: DIST12.old.n, y: f, why: "Where " + vName2(vid) + " was first built" }, { k: "academy", n: DIST12.academy.n, y: f + 2, why: "The first school" }];
    if (GREAT_VILLAGES.includes(vid)) A.dist[vid].push({ k: "clan", n: DIST12.clan.n, y: f, why: "The clans that founded it kept their own walls" });
  }
  return A.dist[vid];
}

export function distAdd(c, vid, k, why, cause) {
  if (!vid || !DIST12[k] || !villageExists(c, vid)) return null;
  const L2 = distOf(c, vid);
  const ex = L2.find((d) => d.k === k);
  if (ex) { if (ex.lastY !== c.year && ex.last !== cap(why) && ex.why !== cap(why)) { ex.grew = (ex.grew || 0) + 1; ex.last = cap(why); ex.lastY = c.year; } return ex; }
  const from = String(why).match(/Land of ([A-Z][a-z]+)/);
  const d = { k, n: k === "refugee" ? (from ? "The " + from[1] + " Quarter" : DIST12.refugee.n) : DIST12[k].n, y: c.year, why: cap(why) };
  L2.push(d);
  chron(c, { cat: "villages", cause: cause || null, big: vid === c.village, txt: vName2(vid) + " has a new district: " + d.n + ". " + d.why + "." });
  return d;
}

export function distTick(c) {
  const W = c.world || {};
  liveVillages12(c).forEach((v) => {
    const Ds = distOf(c, v.id); const Ld = (W.lands || {})[v.id] || {};
    if (Ld.burned && !Ds.some((d) => d.k === "burned" || d.k === "rebuilt")) distAdd(c, v.id, "burned", "What was left after " + v.name + " burned in " + Ld.burned);
    const b = Ds.find((d) => d.k === "burned");
    if (b && !Ld.rebuild && c.year - b.y >= 10) { b.k = "rebuilt"; b.n = DIST12.rebuilt.n; b.why = "Built on the ashes of the Burned Quarter, from " + c.year; }
    const hs = Ld.hist || [];
    if (hs.length >= 5 && hs.slice(-5).every((x) => x >= 68)) distAdd(c, v.id, "commercial", "Five good years in a row");
    const inn = (W.refugees || []).filter((r) => r.to === v.id && !r.settled).reduce((a, r) => a + r.n, 0);
    if (inn >= 12) distAdd(c, v.id, "refugee", "Camps from the " + landOf(((W.refugees || []).find((r) => r.to === v.id) || {}).from || v.id).replace(/^the /, "") + " that became streets");
    if (GREAT_VILLAGES.includes(v.id) && instOf(c, v.id).temple.p === 1) distAdd(c, v.id, "temple", "The temples preached against the war, and people came");
    if (GREAT_VILLAGES.includes(v.id) && instOf(c, v.id).council.p === 1 && c.year - (instOf(c, v.id).council.since || 0) >= 5) distAdd(c, v.id, "gov", "A council that votes needs somewhere to vote");
  });
}


/* ============================ 14. CIVIL WARS ============================ */
export const CIVIL_KINDS = {
  council: { n: (c, vid) => "The Council against the " + kageWordFor(c, vid), a: "the council", b: "the tower", aWin: [["council", 1]], bWin: [["council", 0]] },
  anbu: { n: () => "The Masks' Revolt", a: "ANBU", b: "the civilian government", aWin: [["anbu", 2], ["intel", 0]], bWin: [["anbu", 0], ["police", 1]] },
  clans: { n: () => "The Clan Coalition", a: "a coalition of the clans", b: "the tower", aWin: [["elders", 0], ["council", 2]], bWin: [["elders", 1]] },
  young: { n: (c, vid) => { const g = genVoice(c, vid)[0]; return g ? "The Rising of " + g.n.replace(/^The /, "the ") : "The Young Rising"; }, a: "the young", b: "the old guard", aWin: [["academy", 2], ["press", 2]], bWin: [["police", 0]] },
};

export function civilTension(c, vid, ro) {
  const W = c.world || {}; const I = instOf(c, vid, ro); const A = ro ? { vac: ((c.ag || {}).vac) || [], vets: ((c.ag || {}).vets) || [] } : AG(c);
  const why = [];
  const st = ((W.stability || {})[vid]) || 50;
  let t = (100 - st) / 2; if (st < 45) why.push("Stability is " + st);
  if (I.anbu.p === 2) { t += 14; why.push("ANBU answers to nobody"); }
  if (I.council.p === 1 && I.anbu.p !== 1) { t += 8; why.push("The council wants a vote the tower will not give"); }
  if (I.elders.p === 0) { t += 8; why.push("The elders put blood first"); }
  const gs = genVoice(c, vid);
  if (gs.length >= 2 && CREEDS[gs[0].creed].vs === gs[1].creed) { t += 12; why.push(gs[0].n + " and " + gs[1].n + " cannot stand each other"); }
  if (A.vac.some((v) => v.vid === vid && !v.closed && v.role === "kage")) { t += 15; why.push("Nobody is sure who is in charge"); }
  const vet = A.vets.find((x) => x.vid === vid && x.alive && x.bitter >= 60);
  if (vet) { t += 6; why.push("The veterans of " + vet.war + " are angry"); }
  return { t: Math.round(t), why };
}

export function civilTick(c, L) {
  const A = AG(c); const W = c.world || {};
  instVillages(c).forEach((v) => {
    const vid = v.id;
    if (A.civil.some((x) => x.vid === vid && !x.done)) return;
    if (A.civil.filter((x) => !x.done).length >= 2) return;
    const T0 = civilTension(c, vid);
    if (T0.t < 50 || !roll(2.5 * simMul(c, "civil"))) return;
    const I = instOf(c, vid);
    const k = I.anbu.p === 2 ? "anbu" : I.elders.p === 0 && roll(60) ? "clans" : genVoice(c, vid).length >= 2 && roll(50) ? "young" : "council";
    const K = CIVIL_KINDS[k];
    const cw = { id: (A.civNo = (A.civNo || 0) + 1), vid, k, n: K.n(c, vid), a: K.a, b: K.b, str: 50, y: c.year, done: null, win: null, you: 0, why: T0.why };
    cw.root = chron(c, { cat: "war", big: true, txt: "Civil war in " + v.name + ": " + cw.n + ". " + cap(cw.a) + " against " + cw.b + ". Because: " + T0.why.slice(0, 3).join(" → ") + "." });
    A.civil.push(cw);
    if (W.stability) W.stability[vid] = cl((W.stability[vid] || 50) - 10);
    if (vid === c.village && !c.rogue && !c.dilemma && !c.watching) { c.dilemma = "civilwar"; c.dilemmaCtx = { id: cw.id }; }
  });
  A.civil.forEach((cw) => {
    if (cw.done) return;
    cw.str = cl(cw.str + rr(-12, 12) + cw.you * 2);
    const Ld = ((W.lands || {})[cw.vid]) || null; if (Ld) Ld.prosper = cl(Ld.prosper - 2);
    const over = cw.str >= 80 || cw.str <= 20 || c.year - cw.y >= 4;
    if (!over) return;
    cw.done = c.year;
    cw.win = cw.str >= 55 ? "a" : cw.str <= 45 ? "b" : "draw";
    civilEnd(c, L, cw);
  });
  if (A.civil.length > 12) A.civil = A.civil.filter((x) => !x.done || c.year - x.done < 40).slice(-12);
}

export function civilEnd(c, L, cw) {
  const K = CIVIL_KINDS[cw.k]; const vn = vName2(cw.vid);
  const W = c.world || {};
  if (cw.win === "draw") {
    chron(c, { cat: "war", cause: cw.root, big: true, txt: cw.n + " ends in " + vn + " with a settlement neither side wanted: a charter, a truce, and a council with more seats than chairs." });
    instChange(c, cw.vid, "council", 1, [cw.n, "the settlement gave everybody a vote"], { cause: cw.root });
    if (W.stability) W.stability[cw.vid] = cl((W.stability[cw.vid] || 50) + 6);
  } else {
    const w = cw.win === "a" ? cw.a : cw.b;
    const id = chron(c, { cat: "war", cause: cw.root, big: true, txt: cw.n + " is over in " + vn + ". " + cap(w) + " won." });
    (cw.win === "a" ? K.aWin : K.bWin).forEach(([k2, to]) => instChange(c, cw.vid, k2, to, [cw.n, cap(w) + " won"], { cause: id }));
    if (W.stability) W.stability[cw.vid] = cl((W.stability[cw.vid] || 50) + (cw.win === "b" ? 8 : 2));
    /* in a sandbox, a tower that loses can lose its Kage */
    if (cw.win === "a" && cw.b === "the tower" && simMode(c) === "sandbox") {
      const ln = c.line && c.line[cw.vid];
      if (ln && ln.current && !ln.current.player) { const was = ln.current.name; const nw = handOverSeat(c, cw.vid, { why: "deposed in " + cw.n, quiet: true }); if (nw) chron(c, { cat: "villages", cause: id, big: true, txt: was + " is deposed. " + nw.name + " takes the seat of " + vn + "." }); }
    }
  }
  if (cw.vid === c.village && !c.watching) momentOf(c, cw.n.toUpperCase(), cw.win === "draw" ? "Nobody won. Everybody signed." : cap(cw.win === "a" ? cw.a : cw.b) + " won.", cw.win === "draw" ? "gold" : "blood");
}

export function civilSide(c, L, id, side) {
  const cw = AG(c).civil.find((x) => x.id === id && !x.done); if (!cw) return;
  const kage = c.rank >= 6 && !c.rogue && cw.vid === c.village && cw.b === "the tower";
  const loud = kage ? 30 : c.rank >= 5 ? 16 : c.rank >= 4 ? 10 : 6;
  const ph = c.phil || (c.phil = {});
  if (side === "a") { cw.str = cl(cw.str + loud); cw.you += 1; ph.order = cl((ph.order || 0) - 8, -100, 100); }
  else if (side === "b") { cw.str = cl(cw.str - loud); cw.you -= 1; ph.order = cl((ph.order || 0) + 8, -100, 100); }
  else if (side === "crush") { cw.str = cl(cw.str - 40); ph.mercy = cl((ph.mercy || 0) - 14, -100, 100); ph.force = cl((ph.force || 0) + 10, -100, 100); if (c.world && c.world.stability) c.world.stability[cw.vid] = cl((c.world.stability[cw.vid] || 50) - 6); }
  else if (side === "concede") { cw.str = 100; ph.tradition = cl((ph.tradition || 0) - 10, -100, 100); }
  else { cw.str = Math.round((cw.str + 50) / 2); ph.force = cl((ph.force || 0) - 8, -100, 100); }
  const t = side === "a" ? "stands with " + cw.a : side === "b" ? "stands with " + cw.b : side === "crush" ? "orders " + cw.a + " crushed" : side === "concede" ? "concedes to " + cw.a : "tries to broker a settlement";
  chron(c, { cat: "war", cause: cw.root, line: c.name, big: kage, txt: c.name + " " + t + " in " + cw.n + "." });
  if (side === "concede" || side === "crush") { cw.done = c.year; cw.win = side === "concede" ? "a" : cw.str <= 30 ? "b" : "draw"; civilEnd(c, L, cw); }
  P(L, "You " + t.replace(/^stands/, "stood").replace(/^orders/, "ordered").replace(/^concedes/, "conceded").replace(/^tries/, "tried") + ".", "n");
}


/* ============================ 15–16. VETERANS, AND SCARS ============================ */
export function vetsAdd(c, vid, war, won) {
  if (!vid || !villageExists(c, vid)) return;
  const A = AG(c);
  if (A.vets.some((x) => x.vid === vid && x.war === war)) return;
  const v = { id: (A.vetNo = (A.vetNo || 0) + 1), vid, war, y: c.year, n: rr(2, 9), won: !!won, bitter: won ? rr(10, 35) : rr(50, 85), voice: freshName(c, null), alive: true, last: rr(45, 60) };
  A.vets.push(v);
  if (A.vets.length > 24) A.vets = A.vets.filter((x) => x.alive).slice(-24);
  if (!won) { A.warLost = (A.warLost || []).concat([{ vid, y: c.year }]).slice(-20); }
  A.warYears = A.warYears || {}; A.warYears[vid] = (A.warYears[vid] || []).concat([c.year]).slice(-12);
  if (vid === c.village || GREAT_VILLAGES.includes(vid)) distAdd(c, vid, "memorial", "For the dead of " + war);
}

export function vetTick(c, L) {
  const A = AG(c);
  A.vets.forEach((v) => {
    if (!v.alive) return;
    const age = c.year - v.y;
    if (age >= 30) v.n = Math.max(0, v.n - 0.2);
    v.bitter = cl(v.bitter + (v.won ? -1 : rr(-2, 1)));
    if (age >= v.last) {
      v.alive = false;
      chron(c, { cat: "deaths", big: v.vid === c.village, txt: "The last veteran of " + v.war + " dies in " + vName2(v.vid) + ", " + age + " years after it ended." + (v.won ? "" : " They never stopped saying it could have been won.") });
      return;
    }
    if (v.bitter >= 55 && age >= 3 && roll(5)) { const m = movementStart(c, "veterans", v.vid); if (m) m.leader = v.voice; }
  });
}

export function scarAdd(c, a, b, n, why) {
  if (!a || !b || a === b) return;
  const A = AG(c); const k = pairKey(a, b);
  const s = A.scars[k] || (A.scars[k] = { n: 0, since: c.year, why: [], gen: 0, last: c.year });
  s.n = cl(Math.round(s.n + n)); if (n > 0) s.last = c.year;
  s.why = s.why.concat([{ y: c.year, t: why, d: n }]).slice(-6);
  if (s.n <= 0) delete A.scars[k];
}

export const scarOf = (c, a, b) => (AG(c).scars[pairKey(a, b)] || null);

export function scarWorst(c, vid) {
  const A = AG(c); let best = null, bn = 0;
  Object.entries(A.scars).forEach(([k, s]) => { const [x, y] = k.split("|"); if ((x === vid || y === vid) && s.n > bn) { bn = s.n; best = x === vid ? y : x; } });
  return bn >= 15 ? best : null;
}

export function scarTick(c, L) {
  const A = AG(c); const W = c.world || {};
  /* wars that ended since last year */
  const now = (W.wars || []).filter((w) => w.years > 0).map((w) => ({ k: pairKey(w.a, w.b), a: w.a, b: w.b, line: w.line == null ? 50 : w.line, great: !!w.great }));
  (A.warsLast || []).forEach((w) => {
    if (now.some((x) => x.k === w.k)) return;
    const aw = w.line > 55, bw = w.line < 45;
    const nm = "the " + vName2(w.a).replace(/gakure$/, "") + "–" + vName2(w.b).replace(/gakure$/, "") + " War of " + c.year;
    vetsAdd(c, w.a, nm, aw); vetsAdd(c, w.b, nm, bw);
    scarAdd(c, w.a, w.b, w.great ? 30 : 18, nm);
  });
  A.warsLast = now;
  /* your own wars */
  if (c.war) A.myWar = { name: c.war.name, vid: c.village, foes: liveFoes(c.war).filter((f) => f.kind === "village").map((f) => f.key).concat(A.myWar && A.myWar.name === c.war.name ? A.myWar.foes : []).filter((x, i, arr) => arr.indexOf(x) === i), m: c.war.momentum };
  else if (A.myWar) {
    const mw = A.myWar; A.myWar = null;
    const won = mw.m >= 60;
    vetsAdd(c, mw.vid, mw.name, won);
    mw.foes.forEach((f) => { vetsAdd(c, f, mw.name, !won); scarAdd(c, mw.vid, f, 25, mw.name); });
  }
  (c.razed || []).forEach((nm) => { const v = VILLAGES.find((x) => x.name === nm); if (v && !(A.razedSeen || []).includes(nm)) { A.razedSeen = (A.razedSeen || []).concat([nm]); liveVillages12(c).filter((x) => atWarWith(c, v.id).includes(x.id) || (c.war && x.id === c.village)).forEach((x) => scarAdd(c, v.id, x.id, 50, "the burning of " + nm)); } });
  /* a generation later, it is remembered less, and differently */
  Object.entries(A.scars).forEach(([k, s]) => {
    s.n = Math.max(0, Math.round((s.n - 0.4) * 10) / 10);
    if (c.year - s.last >= 25 * (s.gen + 1)) {
      s.gen += 1;
      const was = s.n; s.n = Math.round(s.n * 0.65);
      const [a, b] = k.split("|");
      if (was >= 25 && villageExists(c, a) && villageExists(c, b)) chron(c, { cat: "villages", txt: "A generation on, " + vName2(a) + " and " + vName2(b) + " remember " + (s.why[0] ? s.why[0].t : "the old war") + " less than their parents did. " + (s.gen >= 2 ? "Their grandchildren mostly know it from songs." : "Mostly less.") });
    }
    if (s.n < 1) delete A.scars[k];
  });
  /* old scars can start new wars */
  if (simMul(c, "scars") && (W.wars || []).length < 2 && roll(35)) {
    const worst = Object.entries(A.scars).filter(([k, s]) => s.n >= 45).sort((x, y) => y[1].n - x[1].n)[0];
    if (worst) {
      const [a, b] = worst[0].split("|");
      const ok = villageExists(c, a) && villageExists(c, b) && ![a, b].includes(c.village) && !(W.wars || []).some((w) => pairKey(w.a, w.b) === worst[0]) && !calmHolds(c, a, b) && !treatyHolds(c, L, a, b);
      if (ok && roll(worst[1].n / 12)) {
        W.wars.push({ a, b, years: rr(1, 3), great: false, no: 0 });
        chron(c, { cat: "war", big: true, txt: vName2(a) + " and " + vName2(b) + " go to war again. Nobody on either side can remember a time they were not waiting to. Because: " + worst[1].why.slice(-2).map((w) => w.t).join(" → ") + "." });
      }
    }
  }
  /* a marriage across the scar */
  if (!c.dilemma && !c.watching && !c.rogue && roll(4)) {
    const f = scarWorst(c, c.village);
    const kid = (c.kids || []).find((k) => !k.dead && k.age >= 18 && k.age <= 34 && !k.wed);
    if (f && kid && villageExists(c, f)) { c.dilemma = "scarmatch"; c.dilemmaCtx = { foe: f, kid: kid.name }; }
  }
}


/* ============================ 17. SOFT POWER ============================ */
export const SOFT_KINDS = [["military", "Military"], ["economic", "Economic"], ["diplomatic", "Diplomatic"], ["cultural", "Cultural"], ["religious", "Religious"], ["informational", "Informational"], ["scientific", "Scientific"], ["legal", "Legal"]];

export function softPower(c, vid, ro) {
  const W = c.world || {}; const A = ro ? { tales: ((c.ag || {}).tales) || [] } : AG(c); const Ld = (W.lands || {})[vid] || {};
  const st = ((W.stability || {})[vid]) || 50;
  const I = GREAT_VILLAGES.includes(vid) || vid === c.village ? instOf(c, vid, ro) : null;
  const K = knowOf(c, vid, ro);
  const Ir = c.iron || {};
  const strong = (c.roster || []).filter((id) => NAMED[id] && namedVillage(id) === vid && !isDead(c, id) && lvlOf(c, id) >= 85).length;
  const tales = A.tales.filter((t) => t.vid === vid && t.stage >= 3).length;
  const ds = distOf(c, vid, ro);
  const trust = Ir.trust && Ir.trust[vid] != null ? Ir.trust[vid] : 50;
  const treaties = (Ir.treaties || []).filter((t) => !t.broken && (t.a === vid || t.b === vid || (t.parties || []).includes(vid))).length;
  const wars = atWarWith(c, vid).length + (c.war && vid === c.village ? 1 : 0);
  const why = {};
  const v = {
    military: cl(Math.round(st * 0.4 + Math.min(30, strong * 5) + K.weapons * 3 + (vid === c.village ? (c.standing || 0) * 0.05 : 0))),
    economic: cl(Math.round((Ld.prosper || 50) * 0.62 + Math.min(18, (Ld.pop || 80) / 25) + (ds.some((d) => d.k === "commercial") ? 8 : 0) + (I && I.guilds.p === 1 ? 6 : 0))),
    diplomatic: cl(Math.round(25 + trust * 0.4 + treaties * 8 - wars * 12 + (I && I.court.p === 1 ? 4 : 0))),
    cultural: cl(Math.round(15 + Math.min(24, tales * 6) + Math.min(21, ds.length * 3) + Math.min(15, strong * 2) + (I && I.press.p === 2 ? 6 : 0))),
    religious: cl(Math.round(14 + (I ? [10, 26, 6][I.temple.p] : 8) + (ORG_HOME.monks === vid ? orgStr(c, "monks") / 2 : 0) + (ds.some((d) => d.k === "temple") ? 12 : 0))),
    informational: cl(Math.round(10 + K.intel * 8 + (I && I.press.p === 2 ? 12 : 0) + (I && I.intel.p === 0 ? 8 : 0))),
    scientific: cl(Math.round(Object.keys(KNOW12).reduce((a, f) => a + K[f], 0) * 3.2)),
    legal: cl(Math.round(10 + trust * 0.35 + (Ir.precedents || []).filter((p) => (p.parties || []).includes(vid) || p.vid === vid).length * 4 + (I && I.police.p === 1 ? 10 : 0) + (I && I.prison.p === 2 ? 6 : 0))),
  };
  why.military = [strong + " of the strongest names alive", "Stability " + st, KNOW12.weapons.n + " " + K.weapons + "/8"];
  why.economic = ["Prosperity " + (Ld.prosper || "?"), ds.some((d) => d.k === "commercial") ? "A market quarter" : "No market quarter yet", I ? "The guilds: “" + INST12.guilds.phils[I.guilds.p] + "”" : ""].filter(Boolean);
  why.diplomatic = ["Trust at Tetsu " + trust, treaties + " standing treaties", wars ? wars + " war" + (wars === 1 ? "" : "s") + " now" : "At peace"];
  why.cultural = [tales + " legends told elsewhere", ds.length + " districts", I ? "The press: “" + INST12.press.phils[I.press.p] + "”" : ""].filter(Boolean);
  why.religious = [I ? "The temples: “" + INST12.temple.phils[I.temple.p] + "”" : "Small temples", ORG_HOME.monks === vid ? "Home of the monks" : ""].filter(Boolean);
  why.informational = [KNOW12.intel.n + " " + K.intel + "/8", I ? "Intelligence: “" + INST12.intel.phils[I.intel.p] + "”" : ""].filter(Boolean);
  why.scientific = Object.keys(KNOW12).map((f) => KNOW12[f].n + " " + K[f] + "/8");
  why.legal = ["Trust at Tetsu " + trust, I ? "The police: “" + INST12.police.phils[I.police.p] + "”" : ""].filter(Boolean);
  const total = Math.round(Object.values(v).reduce((a, x) => a + x, 0) / 8);
  const top = Object.entries(v).sort((a, b) => b[1] - a[1])[0][0];
  return { v, total, top, why };
}

export function softLeader(c, kind) {
  const vs = liveVillages12(c); if (!vs.length) return null;
  const A = AG(c);
  if (A.softCache && A.softCache.y === c.year && A.softCache[kind] !== undefined) return A.softCache[kind];
  const best = vs.map((v) => [v.id, softPower(c, v.id).v[kind]]).sort((a, b) => b[1] - a[1])[0];
  if (!A.softCache || A.softCache.y !== c.year) A.softCache = { y: c.year };
  A.softCache[kind] = best ? best[0] : null;
  return A.softCache[kind];
}

export function softTick(c) {
  const A = AG(c);
  if (c.year % 8 !== 0) return;
  const vs = liveVillages12(c); if (vs.length < 2) return;
  const rows = vs.map((v) => ({ vid: v.id, s: softPower(c, v.id) })).sort((a, b) => b.s.total - a.s.total);
  const t = rows[0];
  if (A.softTop !== t.vid) {
    A.softTop = t.vid;
    const k = (SOFT_KINDS.find((x) => x[0] === t.s.top) || ["", "its"])[1].toLowerCase();
    chron(c, { cat: "villages", txt: vName2(t.vid) + " is the most influential place in the world now, and not only because of its army: its " + k + " reach is felt in every country." });
  }
}


/* ============================ 18. WHAT YOU BELIEVED ============================ */
export const PHIL_AX = [["mercy", "Mercy", "Severity"], ["order", "Order", "Freedom"], ["tradition", "Tradition", "Change"], ["open", "Openness", "Suspicion"], ["force", "Force", "Diplomacy"]];

export function philOf(c) {
  const p = { mercy: 0, order: 0, tradition: 0, open: 0, force: 0 };
  Object.entries(c.phil || {}).forEach(([k, v]) => { if (p[k] != null) p[k] += v; });
  const mine = (c.chron || []).filter((x) => x.line === c.name);
  const w = c.wins || 0, k = c.kills || 0; p.force += (w + k >= 6 ? Math.max(-14, Math.min(24, (k / Math.max(1, w) - 0.6) * 45)) : 0) + (c.command ? (c.command.wars || 0) * 6 : 0);
  p.mercy -= (c.darkDeeds || 0) * 7;
  p.mercy += mine.filter((x) => /relief|refugee|makes peace|pardon/.test(x.txt)).length * 5;
  p.open += (((c.iron || {}).treaties) || []).filter((t) => t.by === c.name).length * 7 + mine.filter((x) => /speaks for/.test(x.txt)).length * 2;
  p.force -= (((c.iron || {}).treaties) || []).filter((t) => t.by === c.name).length * 5;
  if (c.rogue) { p.order -= 30; p.tradition -= 15; }
  if (c.rank >= 6 && !c.rogue) p.order += 10;
  Object.keys(p).forEach((k) => { p[k] = cl(Math.round(p[k]), -100, 100); });
  return p;
}

export const PHIL_NAMES = {
  "mercy+|order+": ["The Gentle Law", "Mercy, inside the rules."], "mercy+|open+": ["The Open Door", "Mercy before order, and the outside world as a friend."],
  "mercy+|force-": ["The Long Patience", "Talk first, forgive often, fight last."], "mercy-|order+": ["The Iron Hand", "Order first, and no mercy for the people who break it."],
  "mercy-|force+": ["The Red Harvest", "Strike first, and do not count the cost."], "order+|tradition+": ["The Old Way", "Keep the rules the founders wrote, and keep them hard."],
  "order-|tradition-": ["The Burning Broom", "Sweep it all away and see what grows."], "open+|tradition-": ["The New Dawn", "The old walls come down, and the roads open."],
  "open-|force+": ["The Closed Fist", "Trust nobody outside the walls, and hit them before they hit you."], "open-|order+": ["The Watchful Wall", "Guard the village, watch everybody, sleep lightly."],
  "force-|open+": ["The Long Table", "Every war can be ended by the people willing to sit down."], "force+|tradition+": ["The Ancestors' Sword", "Fight the way the founders fought, for what they fought for."],
  "mercy+|tradition-": ["The Kind Revolution", "Change everything, and hurt as few people as possible doing it."], "mercy+|order-": ["The Free Road", "Let people be, and be kind to the ones who fall."],
  "order+|force+": ["The Iron Spear", "Discipline, and the will to use it."], "order-|force+": ["The Wild Blade", "No rules, and no hesitation."],
};

export function philName(c) {
  const p = philOf(c);
  const ax = Object.entries(p).filter(([, v]) => Math.abs(v) >= 15).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  if (!ax.length) return { n: "No philosophy", d: "They did what each day asked, and history could not find a pattern in it.", p };
  const sg = (x) => x[0] + (x[1] > 0 ? "+" : "-");
  for (let i = 0; i < ax.length; i++) for (let j = i + 1; j < ax.length; j++) {
    const k1 = sg(ax[i]) + "|" + sg(ax[j]), k2 = sg(ax[j]) + "|" + sg(ax[i]);
    const hit = PHIL_NAMES[k1] || PHIL_NAMES[k2];
    if (hit) return { n: hit[0], d: hit[1], p };
  }
  const a = ax[0]; const A0 = PHIL_AX.find((x) => x[0] === a[0]);
  const word = a[1] > 0 ? A0[1] : A0[2];
  return { n: word + " before anything else", d: "Asked to choose, they usually chose " + word.toLowerCase() + ".", p };
}


/* ============================ 19. AGES YOU CAUSED ============================ */
export function v12AgeLabel(c) {
  const A = c.ag; if (!A) return null;
  const civ = (A.civil || []).filter((x) => c.year - x.y <= 15).length;
  if (civ >= 2) return "The Years of Fracture";
  const lineN = lineNames12(c);
  const rf = (A.reforms || []).filter((r) => r.vid === c.village && lineN.includes(r.by) && c.year - r.y <= 15).length;
  if (rf >= 3) return "The Age of Reform";
  const C = c.command;
  if (C && (C.wars || 0) >= 2 && !c.rogue && ((c.warLog || "").slice(-10).includes("1"))) { const d = commandDoctrine(C); if (d) return "The Age of " + d.n.replace(/^The /, "the "); }
  const peace = ((c.warLog || "").match(/0+$/) || [""])[0].length;
  if (peace >= 20 && (c.rank >= 6 || (((c.iron || {}).treaties) || []).some((t) => lineN.includes(t.by)))) return "The Long Peace";
  if (c.rank >= 6 && !c.rogue && c.age >= 40) { const pn = philName(c); if (pn.n !== "No philosophy" && (A.reforms || []).some((r) => r.by === c.name)) return "The Years of " + pn.n.replace(/^The /, "the "); }
  return null;
}

export function ageWhy(c, n) {
  const A = AG(c); const lineN = lineNames12(c);
  if (/Fracture/.test(n)) return { t: "Two civil wars in fifteen years: " + joinList(A.civil.slice(-2).map((x) => x.n + " in " + vName2(x.vid))) + ".", by: null };
  if (/Reform/.test(n)) return { t: "Institution after institution changed its creed, and your family wrote most of the orders.", by: c.name };
  if (/Age of the/.test(n) && c.command) return { t: c.name + " commanded " + c.command.wars + " wars and fought them all the same way.", by: c.name };
  if (/Long Peace/.test(n)) return { t: "Twenty years without a war, held together by " + c.name + (c.rank >= 6 ? " from the Kage's chair" : " and the treaties the family signed") + ".", by: c.name };
  if (/Years of the/.test(n)) return { t: c.name + " ruled long enough, and consistently enough, that the age took its name from what they believed.", by: c.name };
  if (/-Way War/.test(n)) return { t: "Too many countries at war with each other at once.", by: null };
  if (/Hungry|Ashen/.test(n)) return { t: "Disaster after disaster in a dozen years.", by: null };
  if (/Iron Accord/.test(n)) return { t: "Three or more treaties signed at Tetsu, and nobody at war.", by: (((c.iron || {}).treaties) || []).some((t) => lineN.includes(t.by)) ? c.name : null };
  if (/Long Quiet/.test(n)) return { t: "Twenty years without a war.", by: null };
  if (/Petitions/.test(n)) return { t: "Movement after movement won what it asked for.", by: null };
  if (/Fractured Peace/.test(n)) return { t: "Crisis after crisis over the seats.", by: null };
  return { t: "The strongest organisation in the world was big enough to name the age after.", by: null };
}

export function ageTick12(c) {
  (c.ages || []).forEach((a) => { if (!a.why) { const w = ageWhy(c, a.n); a.why = w.t; a.by = w.by; } });
}


/* ============================ 20. SANDBOX: THE DATES ARE NOT PROMISES ============================ */
export const KAGE_IDS12 = () => { const s = {}; Object.values(KAGE_LINE).forEach((ln) => (ln || []).forEach((e) => { if (e && e.id) s[e.id] = 1; })); return s; };

export function sandboxSpares(c, id) {
  if (simMode(c) !== "sandbox") return false;
  if (KAGE_IDS12()[id] || AGELESS.includes(id)) return false;
  const A = AG(c);
  if (A.spare[id] == null) A.spare[id] = roll(50) ? 1 : 0;
  if (A.spare[id] && !A.spareSaid) A.spareSaid = {};
  if (A.spare[id] && !A.spareSaid[id] && NAMED[id]) { A.spareSaid[id] = c.year; chron(c, { cat: "villages", big: lvlOf(c, id) >= 85, txt: NAMED[id].name + " should have died this year, by every history ever written. They did not." }); }
  return !!A.spare[id];
}

export function sandboxAge(c, L) {
  if (simMode(c) !== "sandbox") return;
  const A = AG(c);
  Object.keys(A.spare).forEach((id) => {
    if (!A.spare[id] || !NAMED[id] || isDead(c, id)) return;
    const age = livingAge(c, id); if (age == null) return;
    if (age >= lifespanOf(id) && roll(25)) killNamed(c, id, L, "died at " + age + ", years after the histories said they would, of nothing but time");
  });
}


/* ---- the ongoing board, and the tick ---- */
export function v12Situation(c) {
  const A = c.ag; if (!A) return [];
  const out = [];
  (A.civil || []).filter((x) => !x.done).forEach((cw) => out.push({ k: "civ" + cw.id, sev: cw.vid === c.village ? "red" : "orange", chip: "Civil war in " + vName2(cw.vid), title: "CIVIL WAR: " + cw.n.toUpperCase(), lines: [cap(cw.a) + " against " + cw.b + ".", cw.why && cw.why.length ? "Because: " + cw.why.slice(0, 2).join(" → ") + "." : ""].filter(Boolean), status: "Since " + cw.y + " · " + cap(cw.a) + " " + cw.str + "%", go: { hub: "society" } }));
  (A.succ || []).filter((s) => !s.done && s.vid === c.village).forEach((s) => out.push({ k: "suc" + s.id, sev: "yellow", chip: "Open post: " + s.post, title: "OPEN POST: " + s.post.toUpperCase(), lines: [s.cands.length + " candidates: " + joinList(s.cands.map((x) => x.name)) + ".", cap(s.why) + "."], status: s.backed != null ? "You have declared" : "You have not declared", go: { hub: "society" } }));
  (A.vac || []).filter((v) => !v.closed && v.vid === c.village && v.role === "kage").forEach((v) => out.push({ k: "vac" + v.id, sev: "orange", chip: "The vacuum after " + v.who, title: "THE VACUUM: " + v.who.toUpperCase(), lines: v.fx.slice(0, 2).map((x) => x + "."), status: "Since " + v.y, go: { hub: "society" } }));
  return out;
}

export function v12Tick(c, L) {
  if (!c.world || !c.world.lands) return;
  AG(c);
  [histTick, instTick, genTick, planTick, knowTick, vacuumTick, postTick, scarTick, vetTick, civilTick, famTick, distTick, taleTick, softTick, sandboxAge, ageTick12, prisonerTick].forEach((fn) => safeTick(fn, c, L));
  /* the hard questions */
  if (!c.dilemma && !c.watching && !c.rogue && c.age >= 18 && c.rank >= 3 && villageExists(c, c.village) && roll(5 * simMul(c, "hardq"))) hardQStart(c);
}

/* the dead player's posts are somebody else's problem now */
export function v12Heir(old, nc) {
  nc.ag = clone(old.ag || {});
  nc.simMode = old.simMode || "chronicle";
  nc.prisoners = clone(old.prisoners || []); nc.held = clone(old.held || []);
  const A = AG(nc);
  try { repRecord(old, nc, old); } catch (e) { /* the record survives without a reputation */ }
  const roles = [];
  const kage = old.rank >= 6 && !old.rogue;
  if (kage) roles.push("kage");
  Object.entries(A.posts || {}).forEach(([vid, Pp]) => Object.entries(Pp).forEach(([k, x]) => { if (x && x.name === old.name) { x.vacant = true; x.you = false; roles.push(k); succOpen(nc, vid, k, old.name + " died in the post"); } }));
  if ((old.formerStudents || []).length || (old.students || []).length) roles.push("teacher");
  if (roles.length) {
    const role = roles.includes("kage") ? "kage" : roles.includes("teacher") ? "teacher" : "org";
    vacuumOpen(nc, old.village, role, old.name, "died");
  }
  const pn = philName(old);
  if (pn.n !== "No philosophy") chron(nc, { y: old.year, cat: "legend", line: old.name, big: true, txt: "Historians name what " + old.name + " believed " + pn.n + ": " + pn.d.charAt(0).toLowerCase() + pn.d.slice(1) });
}

/* the veterans get a chair in the war council */
export function v12CouncilVoice(c, sp) {
  const A = c.ag; if (!A) return;
  const v = (A.vets || []).filter((x) => x.vid === c.village && x.alive).sort((a, b) => b.y - a.y)[0];
  if (!v) return;
  sp.push(v.won ? { name: v.voice, role: "Veterans of " + v.war, line: "We won the last one by not stopping when the council wanted to. Do not stop.", rec: "attack" }
    : { name: v.voice, role: "Veterans of " + v.war, line: "We lost the last one believing the council. Talk to them while you still can.", rec: "negotiate" });
}

/* what the file on somebody says about their life's plan */
export function dossierV12(c, id, out) {
  const n = NAMED[id]; if (!n || !c.ag) return;
  const p = Object.values(c.ag.plans || {}).find((x) => x.name === n.name);
  if (p) out.plan = p;
  out.trust = trustOf(c, n.name);
}
