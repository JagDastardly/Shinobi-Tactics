/* Memory, places, ages, why, how we know, situations */
import "./consequences.js"; /* load order: keep this line first */
import { VILLAGES } from "../data/villages.js";
import { newsItem } from "../data/shinobi.js";
import { chron, chronById, isAncestor, relOf } from "./chronicle.js";
import { atWarWith, landOf } from "./lands.js";
import { CHAIN_STAGES } from "./consequences.js";
import { open as openAffair } from "../systems/affairs.js";
import { INCIDENT_TEXT, OCC_MODES, eplanSeen } from "../war/warroom.js";
import { v12AgeLabel, v12Situation } from "./legacy.js";
import { cap, villageExists } from "./kagelines.js";
import { foeSummary, joinList, liveFoes } from "../war/greatwars.js";
import { vName2 } from "./incidents.js";
import { P, cl, pick, roll, rr } from "../core/helpers.js";


/* ============================================================
   11.1 — THE WORLD, EXPLAINED
   Nothing here adds a new simulation. It makes the one that exists
   answerable: who remembers what, why a number moved, where a thing
   happened and what that place became, what this age will be called,
   and what one life actually changed.
   ============================================================ */

/* ---- memory: people remember what you did to them ---- */
export function remember(c, name, t, w) {
  if (!c || !name || name === c.name || c.watching) return;
  if (!c.mem) c.mem = {};
  const m = c.mem[name] || (c.mem[name] = []);
  if (m.some((x) => x.t === t && x.y === c.year)) return;
  m.push({ y: c.year, t, w: w || 0, by: c.name });
  if (m.length > 8) m.shift();
  const keys = Object.keys(c.mem);
  if (keys.length > 320) delete c.mem[keys[0]];
}

/* what somebody remembers, including the things nobody had to write down */
export function memoryOf(c, name) {
  const out = ((c.mem || {})[name] || []).map((x) => ({ ...x }));
  const st = (c.formerStudents || []).concat(c.lineStudents || []).find((s) => s.name === name);
  if (st) {
    const t2 = st.teacher && st.teacher !== c.name ? st.teacher : c.name;
    out.unshift({ y: st.year || c.year, t: (t2 === c.name ? "You" : "Your " + (relOf(c, t2) || "family")) + " taught me" + (st.teach ? " " + st.teach : ""), w: 4, by: t2 });
    (st.path || []).forEach((p) => { if (/rival/.test(p.t)) out.push({ y: p.y, t: "I stopped needing your approval", w: -3, by: t2 }); });
  }
  if (c.spouse && c.spouse.name === name) out.unshift({ y: c.year, t: "You married me", w: 6, by: c.name });
  if (c.rival && c.rival.name === name) out.push({ y: c.year, t: "We have been measuring ourselves against each other for years", w: -2, by: c.name });
  return out.sort((a, b) => a.y - b.y);
}

export function grudgeOf(c, name) {
  const m = memoryOf(c, name);
  const neg = m.filter((x) => x.w < 0);
  if (!neg.length) return null;
  const sum = m.reduce((a, x) => a + x.w, 0);
  if (sum >= 0) return null;
  const worst = neg.slice().sort((a, b) => a.w - b.w)[0];
  const lvl = Math.max(1, Math.min(10, Math.round(-sum)));
  const kill = neg.some((x) => /killed|annexed|sentenced|executed/.test(x.t));
  return { name, lvl, reason: worst.t, y: worst.y, age: c.year - worst.y, forgive: kill ? "Unlikely" : lvl >= 8 ? "Difficult" : "Possible", by: worst.by, settled: m.some((x) => /made peace/.test(x.t)) };
}

export function grudgesOf(c) {
  return Object.keys(c.mem || {}).map((n) => grudgeOf(c, n)).filter(Boolean).sort((a, b) => b.lvl - a.lvl);
}

/* villages remember too, as villages */
export function rememberVillage(c, vid, t, w) {
  if (!vid || !c || c.watching) return;
  if (!c.vmem) c.vmem = {};
  const m = c.vmem[vid] || (c.vmem[vid] = []);
  m.push({ y: c.year, t, w: w || 0, by: c.name });
  if (m.length > 10) m.shift();
}

export function attitudeOf(c, vid) {
  const m = ((c.vmem || {})[vid] || []).filter((x) => c.year - x.y <= 60);
  const ln = c.line && c.line[vid];
  const kage = ln && ln.current ? ln.current.name : null;
  const km = kage ? memoryOf(c, kage).filter((x) => c.year - x.y <= 40) : [];
  const decay = (x) => x.w * Math.max(0.2, 1 - (c.year - x.y) / 60);
  const score = Math.round(m.reduce((a, x) => a + decay(x), 0) + km.reduce((a, x) => a + decay(x), 0) + (vid === c.village && !c.rogue ? 6 : 0) + (c.rogue && vid === c.village ? -8 : 0));
  const word = score >= 8 ? "Friendly" : score >= 3 ? "Warm" : score > -3 ? "Neutral" : score > -8 ? "Wary" : "Hostile";
  const why = m.slice(-4).reverse().map((x) => x.y + ": " + x.t + (x.by !== c.name ? " (your " + (relOf(c, x.by) || "family") + ")" : ""))
    .concat(km.slice(-3).reverse().map((x) => x.y + ": their Kage, " + kage + ", remembers: “" + x.t + ".”"));
  if (kage && km.length && ln.current.from && ln.current.from > (km[0] || {}).y) why.push(kage + " inherited the quarrel with the seat.");
  if (!why.length) why.push(vid === c.village ? "It is your own village." : "Nothing between you that anybody has written down.");
  return { score, word, why, kage };
}


/* ---- what the people in charge actually decided ---- */
export function kageDecide(c, vid, k, t) {
  if (!vid || !c || c.watching) return;
  const ln = c.line && c.line[vid];
  const name = ln && ln.current ? ln.current.name : null;
  if (!name || ln.current.player) return;
  if (!c.decisions) c.decisions = {};
  const d = c.decisions[name] || (c.decisions[name] = []);
  d.push({ y: c.year, k, t, vid });
  if (d.length > 24) d.shift();
}

export function decisionsOf(c, name) {
  const d = (c.decisions || {})[name] || [];
  return { list: d, accepted: d.filter((x) => x.k === "accepted" || x.k === "signed").length, rejected: d.filter((x) => x.k === "rejected" || x.k === "declared").length, compromised: d.filter((x) => x.k === "compromised").length };
}


/* ---- places that change ---- */
export const PLACE_STAGES = {
  settlement: [["Camp", 0], ["Settlement", 5], ["Town", 15], ["City", 40], ["Seat of power", 80]],
  battlefield: [["Battlefield", 0], ["Memorial", 10], ["Pilgrimage site", 40], ["Political symbol", 80]],
  ruin: [["Ruin", 0], ["Rebuilt district", 8]],
  grave: [["Grave", 0]],
};

export const FIELD_A = ["Valley", "Plain", "Ford", "Pass", "Ridge", "Flats", "Crossing", "Hollow"];

export const FIELD_B = ["Ash", "Crows", "Iron", "Salt", "Red Water", "Nine Graves", "Silence", "Broken Spears", "the Long Night", "White Stones"];

export function placeAdd(c, p) {
  const W = c.world || (c.world = {});
  if (!W.places) W.places = [];
  if (W.places.some((x) => x.n === p.n && x.kind === p.kind)) return W.places.find((x) => x.n === p.n && x.kind === p.kind);
  const pl = { id: (W.placeNo = (W.placeNo || 0) + 1), stage: 0, hist: [{ y: p.y != null ? p.y : c.year, t: p.first || "It begins" }], ...p };
  if (pl.y == null) pl.y = c.year;
  W.places.push(pl);
  if (W.places.length > 120) W.places.splice(W.places.findIndex((x) => x.kind !== "grave"), 1);
  return pl;
}

export const vidOfLand = (land) => (VILLAGES.find((v) => v.land === land || v.name === land) || {}).id || null;

export function battleField(c, a, b, dead, cause) {
  const n = "The " + pick(FIELD_A) + " of " + pick(FIELD_B);
  const vid = roll(50) ? a : b;
  const ev = chron(c, { cat: "war", cause: cause || null, big: dead >= 5000, txt: "Fighting between " + vName2(a) + " and " + vName2(b) + " at " + n.replace(/^The /, "the ") + " in the " + landOf(vid) + ": " + dead.toLocaleString() + " dead." });
  return placeAdd(c, { n, kind: "battlefield", vid, dead, event: ev, first: dead.toLocaleString() + " died here, " + vName2(a) + " against " + vName2(b) });
}

export function placesTick(c, L) {
  const W = c.world || {}; if (!W.lands) return;
  if (!W.places) W.places = [];
  (W.settlements || []).forEach((s2) => { if (!W.places.some((p) => p.n === s2.name)) placeAdd(c, { n: s2.name, kind: "settlement", vid: vidOfLand(s2.land) || s2.from, y: s2.founded, from: s2.from, first: "Founded by people who fled the " + landOf(s2.from) }); });
  /* a war nobody writes a battle for is still a war somebody died in */
  (W.wars || []).forEach((w) => { if (w.years > 0 && !w.field && villageExists(c, w.a) && villageExists(c, w.b) && roll(45)) { const pl = battleField(c, w.a, w.b, rr(600, 14000)); w.field = pl ? pl.id : true; } });
  (W.disasters || []).forEach((d) => { if (!d.place && ["quake", "fire", "eruption", "beast"].includes(d.id)) { const pl = placeAdd(c, { n: "The " + pick(["old market", "east quarter", "lower town", "river district", "temple street"]) + " of the " + landOf(d.vid), kind: "ruin", vid: d.vid, y: d.y, event: d.root, first: d.n + " left it in ruins" }); d.place = pl ? pl.id : true; } });
  (c.ancestors || []).forEach((a) => { const vid = vidOfLand(a.village) || c.village; if (!W.places.some((p) => p.kind === "grave" && p.who === a.name)) placeAdd(c, { n: "The grave of " + a.name, kind: "grave", vid, y: a.died, who: a.name, first: a.name + " was buried here" }); });
  W.places.forEach((p) => {
    const st = PLACE_STAGES[p.kind] || [];
    const age = c.year - p.y;
    const Ld = W.lands[p.vid];
    let next = p.stage + 1;
    if (next >= st.length || age < st[next][1]) return;
    if (p.kind === "settlement" && next >= 3 && Ld && Ld.prosper < (next === 4 ? 55 : 45)) return;
    if (p.kind === "ruin" && Ld && Ld.prosper < 40) return;
    p.stage = next;
    const nm = st[next][0];
    const line = p.kind === "battlefield"
      ? (next === 1 ? "A memorial now stands at " + p.n.replace(/^The /, "the ") + ", where " + (p.dead || 0).toLocaleString() + " died in " + p.y + "." : next === 2 ? "Pilgrims walk to " + p.n.replace(/^The /, "the ") + " every year on the day it happened." : "Every speech about war in the " + landOf(p.vid) + " mentions " + p.n.replace(/^The /, "the ") + " now. Both sides claim it.")
      : p.kind === "settlement" ? p.n + " in the " + landOf(p.vid) + " is a " + nm.toLowerCase() + " now" + (next >= 3 ? ", and the people who founded it as refugees are its old families." : ".")
      : p.n + " has been rebuilt.";
    p.hist.push({ y: c.year, t: line });
    chron(c, { cat: p.kind === "battlefield" ? "war" : "villages", cause: p.event || null, big: next >= 3, txt: line });
  });
}

export function placeVisit(c, L, id) {
  const W = c.world || {}; const p = (W.places || []).find((x) => x.id === id); if (!p) return;
  if (p.kind === "grave") { c.stats.con = cl(c.stats.con + 1); P(L, "You stood at " + (relOf(c, p.who) ? "your " + relOf(c, p.who) + "'s" : p.who + "'s") + " grave for a while. You told them about the year. They would have had opinions.", "n"); }
  else if (p.kind === "battlefield") { c.stats.con = cl(c.stats.con + 1); P(L, "You walked " + p.n.replace(/^The /, "the ") + ". " + (p.dead || 0).toLocaleString() + " people. " + (p.stage >= 1 ? "The memorial lists the ones they could name." : "The ground still gives things back after rain."), "n"); }
  else if (p.kind === "settlement") { c.standing = cl(c.standing + 1); P(L, "You spent a day in " + p.n + ". The children there play a game about the crossing that their grandparents made. They do not know it is about their grandparents.", "g"); }
  else P(L, "You walked what is left of " + p.n.replace(/^The /, "the ") + ". Somebody has planted a tree where the fire stopped.", "n");
  p.visits = (p.visits || 0) + 1;
}


/* ---- ages the world names for itself ---- */
export function ageLabel(c) {
  const W = c.world || {};
  const since = (y) => (c.chron || []).filter((x) => x.y >= c.year - y);
  const wars = (W.wars || []).filter((w) => w.years > 0);
  const atWar = wars.length + (c.war ? 1 : 0);
  const belligerents = {}; wars.forEach((w) => { belligerents[w.a] = 1; belligerents[w.b] = 1; });
  if (c.war) { belligerents[c.village] = 1; liveFoes(c.war).forEach((f) => { belligerents[f.key] = 1; }); }
  const nb = Object.keys(belligerents).length;
  if (c.war && c.war.great) return null;
  if (nb >= 4) return "The Years of the " + (["", "", "", "", "Four", "Five", "Six", "Seven"][nb] || "Many") + "-Way War";
  const dz = (W.disasters || []).filter((d) => c.year - d.y <= 12).length;
  if (dz >= 5) return (W.disasters || []).filter((d) => c.year - d.y <= 12 && ["famine", "crop"].includes(d.id)).length >= 2 ? "The Hungry Years" : "The Ashen Age";
  const org = (c.orgs || []).filter((o) => !o.gone && o.str >= 80 && o.members >= 500).sort((a, b) => b.str - a.str)[0];
  if (org) return "The Age of " + org.n.replace(/^The /, "the ");
  const I = c.iron || {};
  const tr = (I.treaties || []).filter((t) => c.year - t.year <= 20 && !t.broken).length;
  if (tr >= 3 && !atWar) return "The Age of the Iron Accord";
  const v12a = typeof v12AgeLabel === "function" ? v12AgeLabel(c) : null;
  if (v12a) return v12a;
  const crises = since(15).filter((x) => /CRISIS|crisis|succession/.test(x.txt)).length;
  if (crises >= 5) return "The Age of Fractured Peace";
  const peace = ((c.warLog || "").match(/0+$/) || [""])[0].length;
  if (peace >= 20) return "The Long Quiet";
  const mv = (W.movements || []).filter((m) => m.outcome === "won" && c.year - m.done <= 15).length;
  if (mv >= 3) return "The Years of the Petitions";
  return null;
}

export function ageNameTick(c, L) {
  const W = c.world || {}; if (!W.lands) return;
  c.warLog = ((c.warLog || "") + ((W.wars || []).some((w) => w.years > 0) || c.war ? "1" : "0")).slice(-400);
  const lab = ageLabel(c);
  if (!c.ages) c.ages = [];
  const cur = c.ages[c.ages.length - 1];
  if (!lab) { c.agePend = null; return; }
  const kindOf = (n) => (/-Way War/.test(n) ? "war" : /Ashen|Hungry/.test(n) ? "hunger" : n);
  if (cur && !cur.to && kindOf(cur.n) === kindOf(lab)) return;
  if (!c.agePend || kindOf(c.agePend.n) !== kindOf(lab)) { c.agePend = { n: lab, since: c.year }; return; }
  if (c.year - c.agePend.since < 2) return;
  if (cur && !cur.to) cur.to = c.year;
  c.ages.push({ n: lab, from: c.agePend.since, to: null });
  c.agePend = null;
  chron(c, { cat: "legend", big: true, txt: "Historians begin calling these years " + lab + "." });
  newsItem(c, "The histories have a name for these years now: " + lab + ".", "HISTORY");
}

export const currentAgeName = (c) => { const a = (c.ages || [])[(c.ages || []).length - 1]; return a && !a.to ? a.n : null; };


/* ---- the story of this save ---- */
export function saveStory(c) {
  const anc = c.ancestors || [];
  const start = anc.length ? Math.min.apply(null, anc.map((a) => (a.born != null ? a.born : c.birthYear))) : c.birthYear;
  const ch = (c.chron || []).filter((x) => x.y >= start && x.kind !== "canon");
  const wars = ch.filter((x) => x.cat === "war" && /goes to war|go to war|Great Ninja War begins|declared on|declares war/.test(x.txt)).length;
  const log = c.warLog || "";
  const runs = (d) => (log.match(new RegExp(d + "+", "g")) || []).reduce((m, s) => Math.max(m, s.length), 0);
  const arbiters = anc.filter((a) => (a.tags || []).includes("arbiter")).length + (c.iron && c.iron.seated ? 1 : 0);
  const destroyed = (c.razed || []).length + ((c.world && c.world.annexed) || []).length;
  /* what shaped it: the roots with the longest shadows */
  const roots = {};
  ch.forEach((x) => { let r = x; const seen = {}; while (r && r.cause && !seen[r.cause]) { seen[r.cause] = 1; const p = chronById(c, r.cause); if (!p) break; r = p; } if (r && r.id !== x.id) roots[r.id] = (roots[r.id] || 0) + 1; });
  const shaped = Object.entries(roots).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => chronById(c, +id)).filter(Boolean);
  const named = (c.chains || []).filter((x) => x.done && !x.fizzled).map((x) => x.name);
  const ageN = currentAgeName(c) || ((c.ages || []).slice(-1)[0] || {}).n;
  const bigOrg = (c.orgs || []).filter((o) => !o.gone).sort((a, b) => b.str - a.str)[0];
  const title = ageN || (named[0] ? named[0].replace(/^The /, "The Age of the ").replace(/ (Affair|Crisis|Schism)$/, "") : bigOrg ? "The Age of " + bigOrg.n.replace(/^The /, "the ") : "An Age Without a Name");
  const phrases = shaped.map((x) => shortTxt(x.txt, 70).replace(/\.$/, "")).concat(named.slice(0, 2));
  const first = anc[0] ? anc[0].name : c.name;
  return {
    title, years: Math.max(0, c.year - start), gens: anc.length + 1, wars, arbiters, destroyed,
    big: ch.filter((x) => x.big).length, peace: runs("0"), war: runs("1"), chains: named.length,
    ages: (c.ages || []).map((a) => a.n + " (" + a.from + (a.to ? "–" + a.to : "–") + ")"),
    line: phrases.length ? "This world was shaped by " + joinList(phrases.slice(0, 3).map((p) => "\u201c" + p + "\u201d")) + ", and by the descendants of " + first + ", who began it all." : "This world was shaped by a great many small things, and by the descendants of " + first + ", who began it all.",
  };
}

export function shortTxt(t, n) { const s0 = String(t || ""); const i = s0.indexOf(". "); const s = i > 0 ? s0.slice(0, i + 1) : s0; return s.length > (n || 80) ? s.slice(0, (n || 80) - 1).replace(/\s+\S*$/, "") + "…" : s; }


/* ---- why? ---- */
export function whyPrice(c, vid) {
  const W = c.world || {}; const Ld = (W.lands || {})[vid]; if (!Ld) return [];
  const out = [];
  const foes = atWarWith(c, vid).concat(c.war && vid === c.village ? liveFoes(c.war).map((f) => f.key) : []);
  if (foes.length) out.push("War with " + joinList([...new Set(foes)].map(vName2)) + ": supply routes cut, smiths making arrowheads instead of hinges.");
  if (Ld.shortage) out.push("There is no " + Ld.shortage + " to be had.");
  (W.disasters || []).filter((d) => d.vid === vid && c.year - d.y <= 3).forEach((d) => out.push(d.n + " in " + d.y + "."));
  const hosting = (W.refugees || []).filter((r) => r.to === vid && !r.settled).reduce((a, r) => a + r.n, 0);
  if (hosting) out.push((hosting * 1000).toLocaleString() + " refugees to feed.");
  const guild = (c.orgs || []).find((o) => o.id === "guild" && !o.gone && o.stance === "gouge");
  if (guild && foes.length) out.push(guild.n + " is charging what the war will bear.");
  if (Ld.rebuild) out.push("Still rebuilding, " + Ld.rebuild + " years to go.");
  if (!out.length) out.push(Ld.price < 98 ? "Peace, a good harvest and open roads." : "Nothing unusual. This is what things cost.");
  return out;
}

export function whyProsper(c, vid) {
  const W = c.world || {}; const Ld = (W.lands || {})[vid]; if (!Ld) return [];
  const h = Ld.hist || [];
  const d = h.length >= 6 ? h[h.length - 1] - h[h.length - 6] : 0;
  const out = [d > 2 ? "Up " + d + " over five years." : d < -2 ? "Down " + -d + " over five years." : "Flat over five years."];
  return out.concat(whyPrice(c, vid).filter((x) => !/This is what things cost|Peace, a good harvest/.test(x)));
}

export function whyMovement(c, m) {
  const W = c.world || {}; const out = [];
  if (m.kind === "antiwar") out.push(atWarWith(c, m.vid).length ? "The war is still going. Every funeral is a recruiting drive." : "The war is over, and a movement against it has less to say.");
  if (m.kind === "open" || m.kind === "closed") out.push((W.refugees || []).some((r) => r.to === m.vid && !r.settled) ? "There are still camps at the border." : "The camps are gone.");
  if (m.kind === "civil") out.push("Prosperity in the " + landOf(m.vid) + " is " + (((W.lands || {})[m.vid] || {}).prosper || 50) + ".");
  if (m.kind === "reform") out.push("Somebody published what the council had hidden.");
  if (m.you) out.push("You spoke " + (m.you > 0 ? "for" : "against") + " it " + Math.abs(m.you) + " time" + (Math.abs(m.you) === 1 ? "" : "s") + ".");
  if (m.root) { const x = chronById(c, m.root); if (x && x.cause) { const p = chronById(c, x.cause); if (p) out.push("It began because: " + shortTxt(p.txt, 90)); } }
  return out;
}

export function whyFeud(c, v) {
  const out = [cap(v.fam) + " swore it in " + v.since + " over " + v.why + "."];
  if (v.by !== c.name) out.push("It was your " + (relOf(c, v.by) || "family") + " they swore it against. You inherited it.");
  if (v.strikes) out.push("They have struck " + v.strikes + " time" + (v.strikes === 1 ? "" : "s") + ".");
  out.push(v.heat >= 60 ? "It is as hot as the day it started." : v.heat >= 35 ? "It has cooled, but not enough to stop." : "It is going out on its own.");
  if (v.divided) out.push("A marriage split them in " + v.divided + ". Half of them have let it go.");
  return out;
}


/* ---- how do we know? ---- */
export const CLUE_SRC = ["Witness", "Physical evidence", "Physical evidence", "Sensor reading", "Physical evidence", "Witness"];

export const REOPEN_SRC = ["Deathbed letter", "Physical evidence", "Witness", "Archive record", "ANBU report"];

export function srcOf(c, x) {
  if (!x) return "Unknown";
  if (x.src) return x.src;
  if (x.kind === "canon") return "Histories";
  if (x.line === c.name) return "Personal observation";
  if (x.line && isAncestor(c, x.line)) return "Family papers";
  return { courts: "Court record, Tetsu", deaths: "Obituary, the Shinobi Times", outlaws: "The Bingo Book", war: "War dispatch", legend: "Popular tradition", beasts: "Sensor-nin report", villages: "The Shinobi Times" }[x.cat] || "The Shinobi Times";
}


/* ---- because of you ---- */
export function legacyStats(c, name, cc) {
  const src = cc || c;
  const all = src.chron || [];
  const byId = {}; all.forEach((x) => { byId[x.id] = x; });
  const kids = {}; all.forEach((x) => { if (x.cause) (kids[x.cause] || (kids[x.cause] = [])).push(x); });
  const down = (ids) => { const out = {}; const q = ids.slice(); while (q.length) { const id = q.shift(); (kids[id] || []).forEach((k) => { if (!out[k.id]) { out[k.id] = k; q.push(k.id); } }); } return out; };
  const directL = all.filter((x) => x.line === name);
  const d1 = down(directL.map((x) => x.id));
  const indirect = Object.values(d1).filter((x) => x.line !== name);
  const anc = (c.ancestors || []).map((a) => a.name).filter((n) => n !== name);
  const famL = all.filter((x) => anc.includes(x.line));
  const famD = down(famL.map((x) => x.id));
  const studs = (c.formerStudents || []).concat(c.lineStudents || []).map((s) => s.name);
  const studL = all.filter((x) => { const s = x.subj || {}; return (s.p || []).some((p) => studs.includes(p)); });
  let best = null;
  directL.forEach((r) => { const d = down([r.id]); Object.values(d).forEach((x) => { const span = x.y - r.y; if (span > 0 && (!best || span > best.span)) best = { span, root: r, end: x }; }); });
  return {
    direct: directL.length, indirect: indirect.length, family: famL.length + Object.keys(famD).length, students: studL.length,
    longest: best ? best.span : 0,
    line: best ? "“" + shortTxt(best.root.txt, 90).replace(/\.$/, "") + "” eventually led to “" + shortTxt(best.end.txt, 90).replace(/\.$/, "") + "”, " + best.span + " year" + (best.span === 1 ? "" : "s") + " later." : null,
  };
}


/* ---- the command centre ---- */
export function situationOf(c) {
  const W = c.world || {}; const out = [];
  const add = (o) => out.push(o);
  if (c.war) {
    const w = c.war; const R = w.room;
    add({ k: "war", sev: "red", chip: w.name, title: "WAR: " + w.name.toUpperCase(), lines: [liveFoes(w).length + " front" + (liveFoes(w).length === 1 ? "" : "s") + " open against " + foeSummary(w, 2) + ".", "The war overall is at " + w.momentum + "%."], status: R ? "Month " + (R.month || 0) + " of 12" + (R.exhaust >= 60 ? " · exhaustion " + Math.round(R.exhaust) + "%" : "") : "The War Room is open", go: { modal: "warroom" } });
    if (R && R.council) add({ k: "council", sev: "red", chip: "War council is sitting", title: "WAR COUNCIL", lines: ["Your advisers are waiting for a decision."], status: "The council is sitting", go: { modal: "warroom" } });
    if (R && R.incident) add({ k: "incident", sev: "red", chip: "Incident at " + R.incident.site, title: "INCIDENT: " + R.incident.site.toUpperCase(), lines: [R.incident.cmd + " " + INCIDENT_TEXT[R.incident.kind].us + "."], status: "Your decision", go: { modal: "warroom" } });
    if (R && R.crisis) add({ k: "ncrisis", sev: "red", chip: "National crisis", title: "NATIONAL CRISIS", lines: ["The country is exhausted by the war."], status: "Continue, or negotiate from weakness", go: { modal: "warroom" } });
    if (R && R.eplans) Object.values(R.eplans).forEach((P2) => { const sn = eplanSeen(R, P2); if (P2 && !P2.done && sn && sn.lvl >= 2) add({ k: "eplan" + P2.key, sev: "orange", chip: "Enemy: " + P2.n.replace("OPERATION ", "Operation ").toLowerCase().replace(/(^|\s)\S/g, (m) => m.toUpperCase()), title: "ENEMY " + P2.n, lines: [sn.t], status: P2.run ? "Under way" : "Expected soon", go: { modal: "warroom", tab: "intel" } }); });
    if (R && R.occ) Object.entries(R.occ).forEach(([k, O2]) => { if (!O2.mode) add({ k: "occ" + k, sev: "yellow", chip: "Occupation: decide", title: "OCCUPATION: " + O2.land.toUpperCase(), lines: ["You hold ground there. Somebody has to decide how it is governed."], status: "Undecided", go: { modal: "warroom", tab: "occupation" } }); });
    if (R) Object.keys(R.offers || {}).forEach((k) => { const f = liveFoes(w).find((x) => x.key === k); if (f) add({ k: "offer" + k, sev: "yellow", chip: "Peace offer: " + f.name, title: "PEACE OFFER: " + f.name.toUpperCase(), lines: [cap(f.name) + " has asked for talks."], status: "The peace table is open", go: { modal: "warroom", tab: "peace" } }); });
  }
  (c.occupations || []).forEach((O2) => { if (O2.resist >= 50) add({ k: "pocc" + O2.key, sev: O2.resist >= 75 ? "red" : "orange", chip: "Insurgency in " + O2.land, title: "OCCUPATION: " + O2.land.toUpperCase(), lines: ["Since " + O2.war + ". Resistance " + O2.resist + ", control " + O2.control + "."], status: OCC_MODES[O2.mode].n, act: c.rank >= 6 ? "Decide how it is held" : "Look into it", go: { hub: "politics" } }); });
  (c.crises || []).filter((k) => !k.done).forEach((k) => add({ k: "cr" + k.vid, sev: k.vid === c.village ? "red" : "orange", chip: "Succession crisis in " + vName2(k.vid), title: "SUCCESSION CRISIS: " + vName2(k.vid).toUpperCase(), lines: [k.cands.length + " claimants for the seat.", k.student ? k.student + ", your line's student, is one of the names." : k.backed ? "You have declared." : "You have not declared."], status: "Settles within the year", act: k.vid === c.village && !k.backed && !c.rogue && c.age >= 16 ? "Take a side" : "Look into it", go: { seat: k.vid } }));
  (W.wars || []).filter((w) => w.years > 0 && !(c.war && [w.a, w.b].includes(c.village))).slice(0, 3).forEach((w) => add({ k: "w" + w.a + w.b, sev: "orange", chip: "War: " + vName2(w.a) + " and " + vName2(w.b), title: vName2(w.a).replace(/gakure$/, "").toUpperCase() + "–" + vName2(w.b).replace(/gakure$/, "").toUpperCase() + " WAR", lines: ["Somebody else's war. Prices are moving because of it anyway."], status: w.years + " year" + (w.years === 1 ? "" : "s") + " left, by the look of it", go: { modal: "map" } }));
  (c.chains || []).filter((ch) => !ch.done).forEach((ch) => { const last = chronById(c, ch.last); const mine = ch.data && (ch.data.killer === c.name || isAncestor(c, ch.data.killer)); add({ k: "ch" + ch.id, sev: mine ? "red" : "purple", chip: ch.name, title: ch.name.toUpperCase(), lines: [last ? shortTxt(last.txt, 110) : "It has only just begun.", mine ? "It runs back to your family." : ""].filter(Boolean), status: "Part " + (ch.stage + 1) + " of " + (CHAIN_STAGES[ch.kind] || []).length, act: openAffair(c, ch) ? "Deal with it" : "Look into it", go: { affair: ch.id } }); });
  (c.vendettas || []).filter((v) => !v.ended).forEach((v) => add({ k: "vd" + v.fam, sev: v.heat >= 50 ? "orange" : "yellow", chip: "Feud: " + v.fam, title: "FAMILY FEUD: " + v.fam.replace(/^the /, "").toUpperCase(), lines: [v.by === c.name ? "You started it." : "Your " + (relOf(c, v.by) || "family") + " started it. You are involved anyway."], status: "Blood price unpaid · heat " + v.heat, go: { hub: "life" }, why: whyFeud(c, v) }));
  const I = c.iron;
  if (I && I.crisis) add({ k: "ironcr", sev: I.seated ? "red" : "orange", act: I.seated ? "Decide" : "Look into it", chip: I.crisis.n, title: "IRON SCALES: " + I.crisis.n.toUpperCase(), lines: ["The court itself is being tested."], status: I.seated ? "Your decision" : "Tetsu decides", go: { hub: "law" } });
  if (I && I.seated) {
    const dk = (I.docket || []).filter((x) => !x.done).length; const pet = (I.petitions || []).filter((p) => !p.done).length;
    if (dk || pet) add({ k: "docket", sev: "yellow", chip: "Tetsu: " + (dk + pet) + " waiting", title: "IRON SCALES: THE DOCKET", lines: [dk + " case" + (dk === 1 ? "" : "s") + " waiting." + (pet ? " " + pet + " petition" + (pet === 1 ? "" : "s") + " to answer." : "")], status: "Hearing available", go: { iron: true } });
  }
  if (c.akatsuki) add({ k: "aka", sev: "purple", chip: "Akatsuki", title: "AKATSUKI: INSIDE THE ORGANISATION", lines: ["Four factions, and each wants you."], status: "Ring " + c.akatsuki.ring, go: { modal: "akatsuki" } });
  (c.cases || []).filter((x) => !x.done && !x.cold).forEach((cs) => add({ k: "case" + cs.id, sev: "blue", chip: (cs.reopened ? "Cold case #" : "Case #") + cs.id, title: (cs.reopened ? "COLD CASE REOPENED" : "INVESTIGATION") + ": #" + cs.id, lines: [cs.t + ", " + vName2(cs.where) + "."], status: cs.reopened && c.year - cs.reopened <= 1 ? "New evidence has surfaced" : cs.options.filter((o) => !cs.ruled.includes(o)).length + " explanations left", go: { life: "cases" } }));
  (W.disasters || []).filter((d) => d.vid === c.village && c.year - d.y <= 2).forEach((d) => add({ k: "dz" + d.y + d.id, sev: "red", chip: d.n + " at home", title: d.n.toUpperCase() + ": AT HOME", lines: ["The " + landOf(d.vid) + ", " + d.y + "."], status: d.relief ? "Relief sent " + d.relief + "×" : "Nobody has come yet", go: { hub: "world" } }));
  (W.movements || []).filter((m) => !m.done && m.str >= 70).slice(0, 2).forEach((m) => add({ k: "mv" + m.id, sev: "yellow", chip: m.n + " is close", title: m.n.toUpperCase(), lines: [m.goal + ", in " + vName2(m.vid) + "."], status: "Support " + m.str + ", close", go: { hub: "politics" }, why: whyMovement(c, m) }));
  (c.secrets || []).filter((s) => s.found && !s.fate).forEach((s) => add({ k: "sc" + s.id, sev: "purple", chip: "A secret to decide", title: "A SECRET YOU HOLD", lines: ["The official story: " + s.cover + "."], status: "Publish, keep or burn", go: { hub: "records" } }));
  grudgesOf(c).filter((g) => g.lvl >= 7 && !g.settled).slice(0, 2).forEach((g) => add({ k: "gr" + g.name, sev: "orange", chip: "Grudge: " + g.name, title: "GRUDGE: " + g.name.toUpperCase(), lines: ["“" + g.reason + ".”"], status: g.lvl + "/10 · " + g.age + " years · forgiveness " + g.forgive.toLowerCase(), go: { hub: "people" } }));
  v12Situation(c).forEach(add);
  const order = { red: 0, orange: 1, purple: 2, yellow: 3, blue: 4 };
  return out.sort((a, b) => order[a.sev] - order[b.sev]);
}

export const SEV_COL = (T2) => ({ red: T2.blood, orange: "#e08a3c", yellow: T2.gold, purple: "#a77fe0", blue: "#4a8fd6" });
