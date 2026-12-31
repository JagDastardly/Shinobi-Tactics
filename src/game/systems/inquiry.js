/* Investigations: somebody asks you to find out what has happened. data/inquiries.js holds the cases.
     c.cases = [{ id, kind, t, d, in, where, year, by, for, truth, options, ruled, ev: [{ t, s, o }], w: { [option]: { id, kind, hint, out, proof, vid, p } }, done, how, guess, late, cold, reopened }]
     s: "?" points to it    "✗" rules it out    "✓" proves it
   A clue says which explanation it is about. You can act before you have proof, and then you can be wrong. What comes of it depends on who it was:
     public     everybody knows it. With proof the guilty cannot deny it. Without proof it takes a year or more until it turns out whether you were right
     quiet      ANBU look into it. They find out whether you are right, and settle it without anybody hearing of it
     money      the guilty pay for your silence. Somebody who has done nothing tells everybody that you asked
   caseTick(c, L)              a new case, old ones that go cold or come back, and accusations that turn out right or wrong
   investigate(c, L, id)       one stretch of time spent on it
   closeCase(c, L, id, how, guess)    how: "expose", "report", "bury"
   leftOf(cs), provedOf(cs), payOf(cs, o), investigateOdds(c)    for the page (modals/inquiries.jsx) */
import { early, isEarly } from "../core/oldwords.js";
import { INQUIRIES, REOPENED } from "../data/inquiries.js";
import { P, cl, money, pick, randName, roll, rr } from "../core/helpers.js";
import { moved } from "../core/mind.js";
import { stand } from "../core/outlook.js";
import { newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { hasDefected } from "../world/named.js";
import { here } from "../world/figures.js";
import { frictionOf, likeFolk, pairsOf, press } from "../world/friction.js";
import { vName2, there } from "../world/incidents.js";
import { cap, kageWordFor } from "../world/kagelines.js";
import { landOf } from "../world/lands.js";
import { remember } from "../world/memory.js";
import { VILLAGES } from "../data/villages.js";
import { startNemesis } from "./bitter.js";
import { onYear, provide } from "./registry.js";
import { leads } from "../core/leads.js";

const OPEN_YEARS = 6, MOST = 2, PAID = { village: 160000, council: 140000, clan: 120000, rogue: 50000, person: 60000, gang: 70000, oro: 90000, dead: 0, zetsu: 0, none: 0 };
const JOB = { interrogator: "The police of the village has", intel: "Your office has", journalist: "The editor of the Times has" };
const find = (c, id) => (c.cases || []).find((x) => x.id === id && !x.done);
export const leftOf = (cs) => cs.options.filter((o) => !cs.ruled.includes(o));
export const provedOf = (cs) => { const e = (cs.ev || []).find((x) => x.s === "✓"); return e ? e.o : null; };
const inside = (cs) => cs.in || cs.t.toLowerCase();
/* a case from before this update has no words of its own for its explanations */
const wordsOf = (cs, o) => (cs.w || {})[o] || { id: "old", kind: /council|cover-up/.test(o) ? "council" : /missing-nin|rogue|kidnap/.test(o) ? "gang" : /saboteur|spy/.test(o) ? "gang" : /accident|child/.test(o) ? "none" : "person", hint: "Two witnesses have named " + o + ".", out: "You have checked where everybody was at the time. It cannot have been " + o + ".", proof: "The last witness has told you everything: " + o + "." };

/* ---------- a new case ---------- */
function place(c) { const l = VILLAGES.filter((v) => there(c, v.id) && !(c.razed || []).includes(v.name)); if (!c.rogue && c.village && roll(76)) return c.village; const friends = l.filter((v) => v.id !== c.village && (c.rogue || frictionOf(c, c.village, v.id).n < 40)); return friends.length ? pick(friends).id : c.village; }
const STRAY = (c) => (c.strays || []).filter((p) => p.alive !== false && p.rogue && !p.st);
export function makeCase(c, key, vid) {
  const D = INQUIRIES[key], worst = pairsOf(c, vid)[0], foe = worst ? worst.v.id : null, F = worst ? worst.F.n : 0, strays = STRAY(c), own = strays.filter((p) => p.vid === vid), s = pick(own.length ? own : strays) || null, feud = pick((c.clanRel || []).filter((r) => ["feud", "rivalry"].includes(r.kind))) || null;
  const can = { village: foe ? 1 + F / 22 : 0, rogue: s ? 2.2 : 0, council: 1.3, clan: feud ? 2.4 : 0, person: 1.7, gang: 1.7, none: 1.5, oro: here(c, "orochimaru") && hasDefected(c, "orochimaru") ? 2 : 0, dead: here(c, "kabuto") || here(c, "orochimaru") || (vid === "konoha" && c.year < 912) ? 1 : 0, zetsu: c.year === 1000 && here(c, "zetsu") ? 6 : 0 };
  const g = roll(60) ? "m" : "f", say = (t) => t.replace(/\{(\w+)\}/g, (m, k) => ({ v: vName2(vid), land: landOf(vid), foe: foe ? vName2(foe) : "", foeland: foe ? landOf(foe) : "", stray: s ? s.name : "", clan: feud ? feud.a : "", clan2: feud ? feud.b : "", kage: kageWordFor(c, vid) }[k] || ""));
  if (/\{foe\}/.test(D.d) && (!foe || F < 12)) return null; const l = D.who.filter((x) => can[x.kind] > 0); if (l.length < 3) return null;
  let n = Math.random() * l.reduce((a, x) => a + can[x.kind], 0); const hit = l.find((x) => (n -= can[x.kind]) < 0) || l[0], w = {}, name = (x) => cap(say(x.n));
  l.forEach((x) => { w[name(x)] = { id: x.id, kind: x.kind, hint: say(x.hint), out: say(x.out), proof: say(x.proof), vid: x.kind === "village" ? foe : null, p: x.kind === "rogue" ? s.name : x.kind === "person" ? randName(g) : null, g: x.kind === "person" ? g : null, clan: x.kind === "clan" ? feud.a : null }; });
  return { kind: key, t: early(c, D.t), d: early(c, say(D.d)), in: early(c, say(D.in)), where: vid, truth: name(hit), options: l.map(name).sort(), ruled: [], ev: [], w, year: c.year, by: c.name, done: null };
}
function begin(c, L) {
  if (!c.cases) c.cases = []; const open = c.cases.filter((x) => !x.done && !x.cold), job = c.career && JOB[c.career.id]; if (open.length >= MOST || c.age < 16 || (c.rank || 0) < 3 || !roll(job ? 16 : c.anbu ? 11 : 6)) return;
  const vid = place(c), had = new Set(c.cases.slice(-6).map((x) => x.kind)), keys = Object.keys(INQUIRIES).filter((k) => !had.has(k) && !(k === "double" && leads(c)) && (!isEarly(c) || ["well", "bridge", "ransom", "vanish"].includes(k))).sort(() => Math.random() - 0.5); let cs = null; keys.some((k) => (cs = makeCase(c, k, vid))); if (!cs) return;
  cs.id = c.caseNo = (c.caseNo || 0) + 1; cs.for = c.rogue ? "A merchant from " + vName2(vid) + " pays you" : leads(c) ? (vid === c.village ? "It happened in your country, and you want" : vName2(vid) + " has asked your village for help, and you have decided to go yourself,") : job && vid === c.village ? job + " asked you" : c.anbu && vid === c.village ? "ANBU have asked you" : vid === c.village ? "The Kage's office has asked you" : vName2(vid) + " has asked for somebody from outside, and you have been sent"; c.cases.push(cs); if (c.cases.length > 24) { const i = c.cases.findIndex((x) => x.done && !x.late); if (i >= 0) c.cases.splice(i, 1); }
  P(L, cs.d + " " + cs.for + " to find out who did it. The case is under Investigations.", "n");
}

/* ---------- working on it ---------- */
export const investigateOdds = (c) => cl(38 + c.stats.int * 0.5 + (c.career && JOB[c.career.id] ? 14 : 0), 22, 93), payOf = (cs, o) => PAID[wordsOf(cs, o).kind] || 0;
export function investigate(c, L, id) {
  const cs = find(c, id); if (!cs) return; if (!cs.ev) cs.ev = []; const left = leftOf(cs), wrong = left.filter((o) => o !== cs.truth);
  if (provedOf(cs)) { P(L, "You already have proof in the case of " + inside(cs) + ".", "n"); return; }
  if (!roll(investigateOdds(c))) { P(L, "You worked on the case of " + inside(cs) + " and talked to eleven people. None of them could tell you anything new.", "n"); return; }
  if (!wrong.length) { const p = wordsOf(cs, cs.truth).proof; cs.ev.push({ t: p, s: "✓", o: cs.truth, y: c.year }); moved(c, "wonder", 0.4, "You found the proof in the case of " + inside(cs)); P(L, "You have the proof in the case of " + inside(cs) + ". " + p, "e"); return; }
  const fresh = left.filter((o) => !cs.ev.some((e) => e.s === "?" && e.o === o));
  if (fresh.length && left.length > 2 && roll(30)) { const o = roll(55) && fresh.includes(cs.truth) ? cs.truth : pick(fresh), h = wordsOf(cs, o).hint; cs.ev.push({ t: h, s: "?", o, y: c.year }); P(L, "A clue in the case of " + inside(cs) + ": " + h + " That points to " + low(o) + ", but it proves nothing.", "n"); return; }
  const o = pick(wrong), x = wordsOf(cs, o).out; cs.ruled.push(o); cs.ev.push({ t: x, s: "✗", o, y: c.year }); P(L, "A clue in the case of " + inside(cs) + ": " + x + " That rules out " + low(o) + ".", "g");
}
/* a name of an explanation in the middle of a sentence. Names of people and places keep their capital letter */
export const low = (o) => (/^(The|A|An|Somebody|Soldiers|Saboteurs|People|Robbers|Books|Waste|Her|She) /.test(o) ? o.charAt(0).toLowerCase() + o.slice(1) : o);

/* ---------- what comes of it ---------- */
const mine = (c, vid) => vid === c.village && !c.rogue;
function person(c, w) { return (c.strays || []).concat(c.foes || [], (c.peers || {}).p || []).find((p) => p && p.name === w.p) || null; }
/* somebody who holds it against you: a known person, or one who has just become known */
function hate(c, L, w, why, say, odds) { if (!w.p || !roll(odds)) return; let p = person(c, w); if (p && p.alive === false) return; if (!p) { p = { name: w.p, g: w.g || "m", temper: pick(["stubborn", "suspicious", "jealous", "blunt"]), age: rr(24, 46), y0: c.year, lvl: rr(38, 62), rel: 8, alive: true, log: [], met: [], vid: null }; } if (!p.log) p.log = []; if (p.rel === undefined) p.rel = 8; if (!p.temper) p.temper = "stubborn"; if (!p.age) p.age = p.b ? c.year - p.b : 30; if (!(c.foes || []).includes(p) && !((c.peers || {}).p || []).includes(p)) c.foes = (c.foes || []).concat([p]); if (startNemesis(c, L, p, why, say, rr(48, 66), null)) { remember(c, p.name, say, -10); return p; } return null; }
function guilty(c, L, cs, o, sure) {
  const w = wordsOf(cs, o), at = vName2(cs.where), by = { by: c.name };
  if (w.kind === "village") { press(c, cs.where, w.vid, sure ? 13 : 9, "the case of " + inside(cs) + ", which " + at + " blames on " + vName2(w.vid), by); return vName2(w.vid) + (sure ? " cannot deny it, and has called its envoy home." : " says that it is a lie, and has called its envoy home."); }
  if (w.kind === "rogue") { const p = person(c, w); if (p) { p.lvl = Math.min(99, (p.lvl || 50) + 1); p.why = "was named by " + c.name + " in the case of " + inside(cs) + " in " + c.year; } hate(c, L, w, "You told everybody in " + c.year + " that " + w.p + " was behind " + inside(cs), "You told everybody what I did", 45); return "The price on the head of " + w.p + " has gone up."; }
  if (w.kind === "council") { likeFolk(c, cs.where, sure ? 9 : 5, "what you brought to light about the council"); if (mine(c, cs.where)) c.standing = cl((c.standing || 0) - (sure ? 7 : 11)); stand(c, { open: 1.2 }, "You told everybody what the council had done"); return sure ? "One councilor has had to give up the seat. The others do not greet you anymore, but people on the street do." : "The council says that you have insulted it, and wants to see proof."; }
  if (w.kind === "clan") { const r = (c.clanRel || []).find((x) => [x.a, x.b].includes(w.clan)); if (r) r.kind = "feud"; return "The " + w.clan + " clan " + (sure ? "has to pay for the damage" : "says that it is a lie") + ", and its feud has become worse."; }
  if (w.kind === "person") { if (!sure) return w.p + " has been arrested, and says that it is a lie."; hate(c, L, w, "You proved in " + c.year + " that " + w.p + " was behind " + inside(cs), "I was in prison because of you", 12); return w.p + " has been arrested and has admitted it."; }
  if (w.kind === "gang") return "The police of " + at + (sure ? " has arrested six people." : " is looking for them.");
  if (w.kind === "oro") { remember(c, "Orochimaru", "You found one of my hiding places", -6); return "ANBU have burned the place down. Orochimaru had left it an hour earlier."; }
  if (w.kind === "none") return sure ? "The people who had been under suspicion have been let go." : "Not everybody believes that nobody is to blame.";
  return "ANBU have taken it over, and nobody may talk about it.";
}
export function closeCase(c, L, id, how, guess) {
  const cs = find(c, id); if (!cs || !guess && how !== "leave") return; const right = guess === cs.truth, sure = provedOf(cs) === guess, w = wordsOf(cs, guess), at = vName2(cs.where), end = () => { cs.done = c.year; cs.how = how; cs.guess = guess; };
  if (how === "expose") {
    end(); const what = guilty(c, L, cs, guess, sure); if (sure) { c.standing = cl((c.standing || 0) + (w.kind === "council" ? 0 : 8)); moved(c, "trust", 0.4, "You told everybody the truth about " + inside(cs)); chron(c, { cat: "courts", line: c.name, big: true, txt: c.name + " has solved the case of " + inside(cs) + " in " + at + ". " + w.proof }); P(L, "You told everybody what you had found out about " + inside(cs) + ". " + what, "e"); }
    else { cs.late = c.year + rr(1, 3); c.standing = cl((c.standing || 0) + 2); moved(c, "bold", 0.4, "You accused somebody without any proof"); chron(c, { cat: "courts", line: c.name, txt: c.name + " says in public who is behind the case of " + inside(cs) + " in " + at + ": " + low(guess) + ". There is no proof yet." }); P(L, "You said in public that " + low(guess) + " was behind it, although you have no proof. " + what, "n"); }
    newsItem(c, cap(inside(cs)) + ": " + c.name + (sure ? " has proof. " + w.proof : " blames " + low(guess) + ", but has not shown any proof."), "THE COURTS", sure && c.rank >= 4); return;
  }
  if (how === "report") {
    if (!right) { cs.ruled.push(guess); cs.ev.push({ t: "ANBU have looked into it for you. " + w.out, s: "✗", o: guess, y: c.year }); c.standing = cl((c.standing || 0) - 1); P(L, "You told ANBU about your suspicion. They looked into it: " + w.out + " The case stays open.", "n"); return; }
    end(); c.standing = cl((c.standing || 0) + 4); moved(c, "wait", 0.4, "You left the case of " + inside(cs) + " to ANBU"); let what = "They have settled it, and nobody will hear of it.";
    if (w.kind === "village") { press(c, cs.where, w.vid, -7, "a case that was settled in secret", {}); what = vName2(w.vid) + " has paid for the damage in secret, so that nobody hears of it."; } else if (w.kind === "rogue") { const p = person(c, w); if (p && roll(45)) { p.st = "held"; what = w.p + " has been caught, and is in the Iron Vault."; } else what = w.p + " got away in time."; } else if (w.kind === "council") { c.ryo = (c.ryo || 0) + 40000; what = "A councilor has given up the seat “for his health”, and you have been paid " + money(40000) + " more than usual."; } else if (w.kind === "none") what = "The people who had been under suspicion have been let go."; else if (w.kind === "person") what = w.p + " has been arrested.";
    chron(c, { cat: "courts", line: c.name, txt: "The case of " + inside(cs) + " in " + at + " has been closed. The public was not told why.", truth: "it was " + low(cs.truth), reported: "a closed case", revealed: false }); P(L, "You told ANBU what you know about " + inside(cs) + ", and you were right. " + what, "g"); return;
  }
  if (how === "bury") {
    const pay = PAID[w.kind] || 0; if (!right || !pay) { c.standing = cl((c.standing || 0) - 7); c.infamy = cl((c.infamy || 0) + 3); moved(c, "thrift", 0.3, "You asked for money to keep quiet"); P(L, "You asked for money and promised to keep quiet about " + inside(cs) + ". You were asking the wrong people, and now everybody hears that you can be paid.", "b"); return; }
    end(); c.ryo = (c.ryo || 0) + pay; c.darkDeeds = (c.darkDeeds || 0) + 1; moved(c, "kind", -0.5, "You took money and kept quiet about " + inside(cs)); chron(c, { cat: "courts", line: c.name, txt: "The case of " + inside(cs) + " in " + at + " was never solved.", truth: "it was " + low(cs.truth) + ", and " + c.name + " was paid to keep quiet", reported: "a case that nobody could solve", revealed: false }); P(L, "You were paid " + money(pay) + " and wrote into the file that nothing could be found out about " + inside(cs) + ".", "b"); return;
  }
  end(); cs.done = null; cs.cold = c.year; P(L, "You gave the case of " + inside(cs) + " back. The file has been put away.", "n");
}

/* ---------- the years after ---------- */
/* an accusation without proof: sooner or later it turns out who it was */
function later(c, L, cs) {
  cs.late = null; const w = wordsOf(cs, cs.guess), t = wordsOf(cs, cs.truth), at = vName2(cs.where);
  if (cs.guess === cs.truth) { c.standing = cl((c.standing || 0) + 5); chron(c, { cat: "courts", line: c.name, txt: "There is proof now in the case of " + inside(cs) + " in " + at + ", and " + c.name + " was right. " + t.proof }); P(L, "You were right about " + inside(cs) + ", and now there is proof. " + t.proof, "e"); if (w.kind === "person") guilty(c, L, cs, cs.guess, true); return; }
  c.standing = cl((c.standing || 0) - 8); chron(c, { cat: "courts", line: c.name, txt: c.name + " had blamed the wrong people in the case of " + inside(cs) + " in " + at + ". " + t.proof });
  let what = ""; if (w.kind === "village") { press(c, cs.where, w.vid, 5, "an accusation by " + c.name + " that was not true", { by: c.name }); what = vName2(w.vid) + " demands an apology."; } else if (w.kind === "person") { const n = Math.max(1, c.year - cs.done); what = w.p + " was innocent, and was in prison for " + (n === 1 ? "a year" : n + " years") + " because of you."; hate(c, L, w, "You accused " + w.p + " in " + cs.done + ", and " + w.p + " had done nothing", "I was in prison for something that I had not done, because of you", 55); moved(c, "wait", 0.8, "Somebody innocent was in prison because you had been in a hurry"); } else if (w.kind === "council") { if (mine(c, cs.where)) c.standing = cl(c.standing - 4); what = "The council has had it read out in public."; } else if (w.kind === "clan") what = "The " + w.clan + " clan wants an apology."; else if (w.kind === "none") what = "People ask why you had said that nobody was to blame.";
  P(L, "You were wrong about " + inside(cs) + ". " + t.proof + (what ? " " + what : ""), "b");
}
export function caseTick(c, L) {
  if (c.watching) return; const l = c.cases || [];
  /* whoever leads the village now is not the one the case is about: that was the Kage before you */
  if (leads(c)) l.forEach((cs, i) => { if (cs.kind !== "double" || cs.past || cs.where !== c.village) return; const K = kageWordFor(c, cs.where); l[i] = { ...JSON.parse(JSON.stringify(cs).replace(new RegExp("\\b(the|The) " + K + "\\b", "g"), "$1 former " + K)), past: 1 }; });
  l.forEach((cs) => {
    if (cs.late && c.year >= cs.late) { later(c, L, cs); return; }
    if (!cs.done && !cs.cold && c.year - (cs.reopened || cs.year) >= OPEN_YEARS) { cs.cold = c.year; P(L, "Nobody expects an answer in the case of " + inside(cs) + " anymore. The file has been put away.", "n"); return; }
    if (cs.done || !cs.cold || c.year - cs.cold < 12 || !roll(5)) return;
    const why = pick(REOPENED), wrong = leftOf(cs).filter((o) => o !== cs.truth); cs.reopened = c.year; cs.cold = null; if (!cs.ev) cs.ev = []; let x = ""; if (wrong.length) { const o = pick(wrong); cs.ruled.push(o); x = wordsOf(cs, o).out; cs.ev.push({ t: x, s: "✗", o, y: c.year }); x = " " + x; }
    chron(c, { cat: "courts", line: c.name, txt: "The case of " + inside(cs) + " in " + vName2(cs.where) + ", from " + cs.year + ", has been opened again. " + why }); P(L, "The case of " + inside(cs) + " from " + cs.year + " is open again. " + why + x + (cs.by && cs.by !== c.name ? " It was " + cs.by + " who worked on it first." : ""), "e");
  });
  begin(c, L);
}
onYear("investigations", caseTick);
provide("openCases", (c) => (c.cases || []).filter((x) => !x.done && !x.cold).length);
