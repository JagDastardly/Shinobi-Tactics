/* Questions that a village has to answer, and in which you have a voice. None of them comes out of nowhere: there is a prisoner, people stand at the gates, plans have been stolen, a war is over.
   Who speaks for what depends on who they are (their plans and temperament in world/minds.js), and some of them are people whom you know.
     when(c, vid)        what has happened, as { ... }, or null as long as nothing has
     d(c, x)             the question, told with what has happened
     o                   three answers. t: what it is, s: what somebody wants who is for it, v: the values that speak for it, tag: how it feels to different temperaments,
                         ph: what it says about you (core/outlook.js), fx: creeds that it changes, after(c, L, x, kage): what else comes of it */
import { spouseWord } from "../core/text.js";
import "./minds.js"; /* load order: keep this line first */
import { BEASTS, CLANS, tailed } from "../data/villages.js";
import { NAMED, freshName } from "../data/shinobi.js";
import { stand } from "../core/outlook.js";
import { P, cl, pick, roll } from "../core/helpers.js";
import { gradAge, setGradLaw } from "../systems/gradlaw.js";
import { storyOn } from "./figures.js";
import { likeFolk } from "./friction.js";
import { AG, LIKE, TEMPER_LINE, h12, planAlive, planHist, valuesOf } from "./minds.js";
import { CREEDS, instChange, knowGain } from "./institutions.js";
import { distAdd, scarAdd } from "./legacy.js";
import { chron } from "./chronicle.js";
import { remember } from "./memory.js";
import { moveBy } from "../core/ethos.js";
import { atWarWith, landOf } from "./lands.js";
import { vName2 } from "./incidents.js";
import { villageExists } from "./kagelines.js";
import { joinList, liveFoes } from "../war/greatwars.js";
import { lordOf } from "../core/leads.js";
const foesOf = (c, vid) => [...new Set(atWarWith(c, vid).concat(c.war && vid === c.village ? liveFoes(c.war).filter((f) => f.kind === "village").map((f) => f.key) : []))].filter((v) => villageExists(c, v));
const lastWar = (c, vid, a, b) => (AG(c).vets || []).filter((x) => x.vid === vid && c.year - x.y >= a && c.year - x.y <= b).sort((x, y) => y.y - x.y)[0] || null;
const thousand = (n) => (Math.max(1, Math.round(n)) * 1000).toLocaleString("en-US");
const child = (c, clan) => freshName(c, clan || null);

export const HARD_QS = {
  execution: { t: "The daimyo wants an execution", short: "the prisoner", inst: "prison",
    when: (c, vid) => { if (lordOf(c, vid)) return null; const p = (c.prisoners || []).find((x) => !x.done && x.vid && x.vid !== vid); if (p) return { n: p.name, v2: p.vid, i: (c.prisoners || []).indexOf(p), mine: p.by === c.name }; const f = foesOf(c, vid)[0]; return f ? { n: freshName(c), v2: f } : null; },
    d: (c, x) => "The daimyo of the " + landOf(x.vid) + " demands that " + x.n + ", a captured Jonin of " + vName2(x.v2) + ", is executed in public. " + vName2(x.v2) + " is supposed to hear of it." + (x.mine ? " It was you who took " + x.n + " alive." : ""),
    o: [
      { t: "Execute the prisoner in public", s: "wants the execution", v: { duty: 2, tradition: 1, revenge: 3, power: 2 }, tag: "hard", ph: { mercy: -12, order: 8 }, fx: [["prison", 0], ["court", 0]], after: (c, L, x) => { fate(c, x, "executed"); scarAdd(c, x.vid, x.v2, 14, "the execution of " + x.n); } },
      { t: "Refuse, and tell the daimyo why", s: "wants to refuse", v: { compassion: 3, peace: 2, freedom: 1 }, tag: "right", ph: { mercy: 12, order: -4 }, fx: [["prison", 2], ["court", 2]], after: (c, L, x) => { scarAdd(c, x.vid, x.v2, -6, x.n + " was not executed"); } },
      { t: "Send the prisoner to the Iron Vault, and tell nobody", s: "wants the prisoner to disappear into the Iron Vault", v: { loyalty: 2, duty: 1, knowledge: 1 }, tag: "quiet", ph: { mercy: 4, open: -6 }, fx: [["prison", 1]], after: (c, L, x) => { fate(c, x, "sent to the Iron Vault"); } },
    ] },
  jinchuriki: { t: "Who carries the beast?", short: "the new seal",
    when: (c, vid) => { if (AG(c).sealAsk && c.year < AG(c).sealAsk) return null; const H = (c.world || {}).hosts || {}, b = BEASTS.find((q) => { const h = H[q.id]; return h && h.alive && h.name && !h.you && !h.canon && !h.loose && h.village === vid; }); return b ? { b: b.id, tails: b.tails, n: H[b.id].name } : null; },
    d: (c, x) => x.n + " has carried the " + tailed(x.tails) + " for a long time, and the seal is getting weak. Somebody else has to take the beast before it breaks. A new seal holds best in somebody who is still very young.",
    o: [
      { t: "An orphan. Nobody will object", s: "wants an orphan to carry it", v: { duty: 2, power: 2, tradition: 1 }, tag: "hard", ph: { mercy: -10, order: 6 }, fx: [["elders", 1]], after: (c, L, x) => host(c, L, x, child(c), "an orphan") },
      { t: "A child from the leader's own family", s: "wants a child from the leader's family to carry it", v: { loyalty: 3, duty: 2, tradition: 1 }, tag: "right", ph: { mercy: 2, tradition: 8 }, fx: [["elders", 1]], after: (c, L, x) => { const k = ((c.kages || {})[x.vid] || {}).name || c.name; host(c, L, x, child(c, k.split(" ").slice(-1)[0]), "from the family of " + k); } },
      { t: "Nobody. Repair the old seal", s: "does not want it sealed into a child", v: { compassion: 3, freedom: 2, peace: 1 }, tag: "right", ph: { mercy: 12, tradition: -8 }, after: (c, L, x) => { AG(c).sealAsk = c.year + 12; knowGain(c, x.vid, "sealing", "Everybody who worked on the seal of the " + tailed(x.tails) + ""); } },
    ] },
  refugees: { t: "People at the gates", short: "the refugees", inst: "police",
    when: (c, vid) => { const r = ((c.world || {}).refugees || []).filter((q) => q.to === vid && !q.settled && c.year - q.year <= 2 && q.n >= 2).sort((a, b) => b.n - a.n)[0]; return r ? { from: r.from, n: r.n, foe: foesOf(c, vid).includes(r.from), at: atWarWith(c, r.from).length > 0 || r.from === ((c.war || {}).foes || []).map((f) => f.key)[0] } : null; },
    d: (c, x) => thousand(x.n) + " people from the " + landOf(x.from) + " have fled to " + vName2(x.vid) + (x.at ? " because of the war" : "") + ", and are waiting outside the gates. " + (x.foe ? "Their country is your enemy. " : "") + "The guards want to know what to do.",
    o: [
      { t: "Open the gates", s: "wants the gates open", v: { compassion: 3, peace: 2, freedom: 1 }, tag: "right", ph: { mercy: 10, open: 12 }, fx: [["guilds", 1], ["temple", 1]], dist: "refugee", after: (c, L, x) => settle(c, x, "in") },
      { t: "Keep them out", s: "wants the gates shut", v: { duty: 2, tradition: 2, power: 1 }, tag: "hard", ph: { mercy: -8, open: -12 }, fx: [["police", 0]], after: (c, L, x) => { settle(c, x, "out"); likeFolk(c, x.from, -8, vName2(x.vid) + " kept its gates shut"); } },
      { t: "Build them a camp outside, with food and medics", s: "wants to help them outside the walls", v: { compassion: 2, duty: 2 }, tag: "quiet", ph: { mercy: 4, order: 4 }, fx: [["hospital", 2]], after: (c, L, x) => likeFolk(c, x.from, 5, vName2(x.vid) + " fed the people outside its gates") },
    ] },
  surveillance: { t: "Who reads the letters?", short: "the letters", inst: "intel",
    when: (c, vid) => { const V = (c.disc || {}).V || {}, r = Object.entries(V).filter(([v]) => v !== vid).flatMap(([v, S]) => Object.entries(S.got).filter(([, g]) => g.from === vid && g.how === "stolen" && c.year - g.y <= 4).map(([n, g]) => ({ what: n, v2: v, y: g.y })))[0]; if (r) return r; const a = Object.entries(c.agendas || {}).find(([id, q]) => q.k === "sell" && q.known && NAMED[id]); return a ? { who: NAMED[a[0]].name } : null; },
    d: (c, x) => (x.what ? "In " + x.y + " " + vName2(x.v2) + " stole the plans for " + x.what + ", and somebody inside " + vName2(x.vid) + " must have helped." : x.who + " is suspected of selling secrets.") + " Intelligence asks for the right to open every letter in the village, without asking anybody.",
    o: [
      { t: "Let them open every letter", s: "wants to give them the right", v: { power: 2, duty: 2, knowledge: 1 }, tag: "hard", ph: { order: 12, open: -8 }, fx: [["intel", 2], ["press", 0]], know: "intel" },
      { t: "Refuse", s: "is against it", v: { freedom: 3, compassion: 1, peace: 1 }, tag: "right", ph: { order: -10, open: 6 }, fx: [["intel", 1], ["press", 2]] },
      { t: "Only letters that cross the border", s: "wants to read only what crosses the border", v: { tradition: 2, loyalty: 1, duty: 1 }, tag: "quiet", ph: { open: -6, order: 4 }, fx: [["intel", 0]] },
    ] },
  forbidden: { t: "The laboratory", short: "the research",
    when: (c, vid) => { const S = ((c.disc || {}).V || {})[vid]; if (!S || S.q[0] + S.q[1] < 5) return null; const who = Object.entries(c.agendas || {}).find(([id, q]) => q.k === "forbidden" && NAMED[id] && !NAMED[id].rogue && (c.roster || []).includes(id)); return { who: who ? NAMED[who[0]].name : freshName(c), what: S.q[0] >= S.q[1] ? "med" : "seal" }; },
    d: (c, x) => (x.what === "med" ? x.who + " has found out how cells of a dead shinobi can be put into somebody who is alive, so that they get the same chakra. It was tried on eleven volunteers. Two of them are stronger than before, and nine are dead." : x.who + " has found a seal that forces somebody to tell the truth. It was tried on prisoners, and most of them have not spoken a word since.") + " Now the council of " + vName2(x.vid) + " knows about it, and has to decide what happens to the work.",
    o: [
      { t: "Let it go on in secret", s: "wants the work to go on", v: { knowledge: 3, power: 2 }, tag: "quiet", ph: { mercy: -6, open: -6 }, after: (c, L, x) => knowGain(c, x.vid, x.what === "med" ? "medical" : "sealing", x.who) },
      { t: "Burn everything", s: "wants to burn everything", v: { tradition: 2, peace: 2, compassion: 1 }, tag: "hard", ph: { tradition: 10, mercy: 4 }, fx: [["archives", 1]] },
      { t: "Stop the tests, and give the notes to the hospital", s: "wants to use what is known, without any more tests", v: { knowledge: 2, freedom: 3, compassion: 1 }, tag: "right", ph: { open: 12, tradition: -10 }, fx: [["archives", 2]], after: (c, L, x) => { AG(c); c.disc.V[x.vid].p[x.what === "med" ? 0 : 1] += 0.25; } },
    ] },
  amnesty: { t: "Those who did not come back", short: "the deserters", inst: "prison",
    when: (c, vid) => { const w = lastWar(c, vid, 1, 6); return w ? { war: w.war, y: w.y, n: 40 + (h12(w.war) % 26) * 10 } : null; },
    d: (c, x) => "During " + lower(x.war) + ", " + x.n + " shinobi of " + vName2(x.vid) + " left the front without permission. The war has been over since " + x.y + ", and many of them live here again under other names. The council wants to know what should happen to them.",
    o: [
      { t: "Pardon all of them", s: "wants to pardon them", v: { compassion: 3, peace: 2 }, tag: "right", ph: { mercy: 12, order: -6 }, fx: [["prison", 2]] },
      { t: "Put them on trial", s: "wants a trial", v: { duty: 3, tradition: 2, revenge: 1 }, tag: "hard", ph: { mercy: -10, order: 10 }, fx: [["prison", 0], ["police", 0]] },
      { t: "Let them serve two years at the border", s: "wants them to serve at the border", v: { duty: 2, loyalty: 2 }, tag: "quiet", ph: { order: 4, force: 4 } },
    ] },
  children: { t: "The graduation age", short: "the graduation age", inst: "academy",
    when: (c, vid) => { const a = gradAge(c, vid); return a && a > 7 && foesOf(c, vid).length ? { age: a, low: Math.max(6, a - 2) } : null; },
    d: (c, x) => "Too many Genin have died in this war. The council asks whether the Academy of " + vName2(x.vid) + " should let its students graduate at " + x.low + ". At the moment they have to be " + x.age + ".",
    o: [
      { t: (x) => "Lower it to " + (x ? x.low : "less"), s: "wants the age lowered", v: { duty: 3, power: 2 }, tag: "hard", ph: { mercy: -10, force: 8 }, fx: [["academy", 0]], after: (c, L, x) => setGradLaw(c, L, x.vid, x.low, "The council", "there is a war on") },
      { t: "Keep it as it is", s: "does not want to change it", v: { tradition: 3, loyalty: 1 }, tag: "quiet", ph: { tradition: 8 } },
      { t: "Raise it by a year, war or not", s: "wants the age raised", v: { compassion: 3, peace: 2 }, tag: "right", ph: { mercy: 12, force: -8 }, fx: [["academy", 2]], after: (c, L, x) => setGradLaw(c, L, x.vid, x.age + 1, "The council", "children do not belong in a war") },
    ] },
  clans: { t: "Behind the walls of the clans", short: "the clan compounds", inst: "elders",
    when: (c, vid) => { const l = CLANS.filter((q) => q.v === vid && !q.celestial && !(c.extinct || []).includes(q.n) && !(c.broken || []).includes(q.n)); if (l.length < 2) return null; if (vid === "konoha" && storyOn(c) && c.year >= 985 && c.year <= 990) return { uchiha: true }; const h = (AG(c).vac || []).filter((q) => q.role === "clan" && q.vid === vid && c.year - q.y <= 4).slice(-1)[0]; if (h) return { why: "after " + h.who }; const w = lastWar(c, vid, 0, 5); return w ? { why: "since " + lower(w.war) } : null; },
    d: (c, x) => (x.uchiha ? "Since the attack of the Nine-Tails people say that only a Sharingan could have controlled the beast. A petition with thousands of names wants the walls around the compounds of the clans to come down. " : "A petition with thousands of names wants the clans of " + vName2(x.vid) + " to open their compounds to everybody. People have talked about it " + (x.why || "for years") + ". ") + "The elders of the clans refuse, and ANBU would rather have " + (x.uchiha ? "the Uchiha" : "them") + " watched.",
    o: [
      { t: "Open the compounds", s: "wants the compounds opened", v: { freedom: 3, peace: 2 }, tag: "right", ph: { tradition: -12, open: 8 }, fx: [["elders", 1]], dist: "gov" },
      { t: "Leave the clans alone", s: "wants the clans left alone", v: { tradition: 3, loyalty: 2 }, tag: "quiet", ph: { tradition: 10 }, fx: [["elders", 0]] },
      { t: "Have them watched", s: "wants the clans watched", v: { power: 2, duty: 2 }, tag: "hard", ph: { order: 10, open: -10 }, fx: [["police", 0], ["intel", 2]] },
    ] },
};
const lower = (s) => String(s || "the war").replace(/^The /, "the ");
/* a prisoner of yours is gone, one way or the other */
function fate(c, x, how) { const p = x.i === undefined ? null : (c.prisoners || [])[x.i]; if (!p || p.name !== x.n || p.done) return; p.done = c.year; p.fate = how; if (p.id) c.held = (c.held || []).filter((q) => q !== p.id); }
function host(c, L, x, name, what) { const H = (c.world || {}).hosts; if (!H || !H[x.b]) return; H[x.b] = { name, village: x.vid, alive: true, loose: false, since: c.year, canon: false }; chron(c, { cat: "beasts", big: true, txt: name + ", " + what + ", carries the " + tailed(x.tails) + " for " + vName2(x.vid) + " now. Before that it was " + x.n + "." }); }
function settle(c, x, way) { const r = ((c.world || {}).refugees || []).find((q) => q.to === x.vid && q.from === x.from && !q.settled); if (!r) return; if (way === "in") { r.settled = c.year; const l = ((c.world || {}).lands || {})[x.vid]; if (l) l.pop = (l.pop || 0) + r.n; likeFolk(c, x.from, 10, vName2(x.vid) + " took people in"); } else { const near = Object.keys((c.world || {}).lands || {}).filter((v) => v !== x.vid && v !== x.from && villageExists(c, v)); if (near.length) r.to = pick(near); } }
export const answerOf = (o, x) => (typeof o.t === "function" ? o.t(x) : o.t);

/* what somebody is for, and why */
export function voiceStance(c, voice, q, all) {
  const Q = HARD_QS[q];
  const sc = Q.o.map((o, i) => {
    let s = voice.v.reduce((a, k) => a + ((o.v[k] || 0) * 2), 0); const tm = voice.tm;
    if (tm === "cautious" && o.tag === "quiet") s += 2; if (tm === "aggressive" && o.tag === "hard") s += 3; if (tm === "suspicious" && (o.tag === "quiet" || o.tag === "hard")) s += 2;
    if (tm === "idealistic" && o.tag === "right") s += 3; if (tm === "patient" && o.tag === "quiet") s += 1; if (tm === "impulsive") s += (h12(voice.name + q + i) % 5) - 2;
    return s;
  });
  if (voice.tm === "opportunistic" && all && all.length) { const cnt = [0, 0, 0]; all.forEach((x) => { if (x.opt != null) cnt[x.opt] += 1; }); cnt.forEach((n, i) => { sc[i] += n * 2; }); }
  const best = sc.indexOf(Math.max.apply(null, sc)), hit = voice.v.filter((k) => (Q.o[best].v[k] || 0) > 0);
  return { opt: best, why: "cares about " + joinList(hit.length ? hit : voice.v) + ", " + (TEMPER_LINE[voice.tm] || "") };
}
/* people whom you know and who have a say: the teacher, the squad, others of your year */
const yours = (c) => [[c.sensei, "your teacher"], [c.spouse, "your " + spouseWord(c)]].concat((c.team || []).map((t) => [t, "from your squad"]), ((c.peers || {}).p || []).map((t) => [t, "from your year"])).filter(([p]) => p && p.name && p.alive !== false && !p.rogue && !p.dead && p.temper && (p.rank === undefined || p.rank >= 3 || p === c.sensei) && (p.age === undefined || p.age >= 17));

export function hardQStart(c) {
  const A = AG(c), vid = c.village, open = Object.keys(HARD_QS).filter((k) => !(A.askedQ || []).slice(-4).includes(k)).map((k) => [k, HARD_QS[k].when(c, vid)]).filter((x) => x[1]); if (!open.length) return false;
  const pool = Object.values(A.plans).filter((p) => p.status === "active" && p.vid === vid && planAlive(c, p) && p.name !== c.name);
  const voices = pool.sort((a, b) => (b.canon ? 1 : 0) - (a.canon ? 1 : 0) || h12(a.name + c.year) % 7 - h12(b.name + c.year) % 7).slice(0, 2).map((p) => ({ name: p.name, v: p.v, tm: p.tm, key: p.key, kind: "plan" }));
  const mine = yours(c).filter(([p]) => !voices.some((v) => v.name === p.name)), m = pick(mine); if (m) voices.push({ name: m[0].name, role: m[1], v: valuesOf(m[0], m[0].name) || ["duty", "loyalty"], tm: LIKE[m[0].temper] || "patient", kind: "yours" });
  const vet = A.vets.find((x) => x.vid === vid && x.alive); if (vet && roll(60)) voices.push({ name: vet.voice, role: "for the veterans of " + lower(vet.war), v: vet.won ? ["duty", "tradition"] : ["peace", "revenge"], tm: vet.won ? "aggressive" : "suspicious", kind: "vets" });
  const gen = A.gens.filter((g) => g.vid === vid && !g.done).sort((a, b) => b.y - a.y)[0]; if (gen && roll(50)) voices.push({ name: gen.leader, role: "for " + gen.n, v: (CREEDS[gen.creed] || {}).vals || ["freedom", "peace"], tm: "idealistic", kind: "gen" });
  if (voices.length < 2) return false;
  const [q, x] = pick(open); A.askedQ = (A.askedQ || []).concat([q]).slice(-6);
  voices.forEach((vc, i) => { const s = voiceStance(c, vc, q, voices.slice(0, i)); vc.opt = s.opt; vc.why = s.why; });
  c.dilemma = "hardq"; c.dilemmaCtx = { ...x, q, vid, voices, is: 23 };
  return true;
}
export function hardQDecide(c, L, i) {
  const x = c.dilemmaCtx || {}, Q = HARD_QS[x.q]; if (!Q) return;
  const A = AG(c), o = Q.o[i], kage = c.rank >= 6 && !c.rogue, votes = [0, 0, 0], t = (k) => answerOf(Q.o[k], x), low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  /* you are one voice among several, and a loud one if you lead the village */
  (x.voices || []).forEach((vc) => { votes[vc.opt] += 1; }); votes[i] += kage ? 99 : c.rank >= 5 ? 2.5 : c.rank >= 4 ? 1.5 : 1;
  const out = votes.indexOf(Math.max.apply(null, votes)), known = yours(c);
  (x.voices || []).forEach((vc) => {
    const agree = vc.opt === i; remember(c, vc.name, agree ? "You were of the same opinion as me about " + Q.short : "You were against me in the matter of " + Q.short, agree ? 3 : -3);
    const f = vc.kind === "yours" && known.find(([p]) => p.name === vc.name); if (f && f[0].rel !== undefined) f[0].rel = cl(f[0].rel + (agree ? 4 : -3));
    const p = vc.key && A.plans[vc.key]; if (p) { p.prog = cl(p.prog + (vc.opt === out ? 6 : -5)); planHist(p, c.year, "The council decided about " + Q.short + (vc.opt === out ? " as " : " against ") + (vc.opt === out ? p.name + " had wanted." : p.name + ".")); }
    (x.voices || []).forEach((wc) => { if (!p || wc.name === vc.name) return; const d = wc.opt === vc.opt ? 1 : -1, t2 = p.ties[wc.name] || (p.ties[wc.name] = { v: 0, why: [] }); t2.v += d; t2.why = t2.why.concat([c.year + ": " + (d > 0 ? "agreed about " : "disagreed about ") + Q.short]).slice(-4); });
  });
  stand(c, o.ph, Q.t.replace(/[?]$/, "") + ": “" + t(i).replace(/[.]/g, ",") + "”");
  const O = Q.o[out], who = (x.voices || []).filter((vc) => vc.opt === out).map((vc) => vc.name); moveBy(c, x.vid, O.ph);
  const root = chron(c, { cat: "villages", line: c.name, big: kage, txt: vName2(x.vid) + " has decided about " + Q.short + ": “" + t(out) + ".” " + (out === i ? (kage ? c.name + " decided it as the leader of the village." : c.name + " had spoken for it.") : c.name + " had spoken against it.") + (who.length ? " " + joinList(who) + " wanted the same." : "") });
  (O.fx || []).forEach(([k, to]) => instChange(c, x.vid, k, to, ["the council decided about " + Q.short + ": “" + t(out) + "”"], { cause: root, by: out === i ? c.name : null }));
  if (O.know) knowGain(c, x.vid, O.know, kage && out === i ? c.name : "The council", root); if (O.dist) distAdd(c, x.vid, O.dist, "The decision about " + Q.short, root);
  P(L, out === i ? (kage ? "You have decided: “" : "The council has decided as you wanted: “") + t(out) + ".”" : "You spoke for “" + low(t(i)) + "”. The council decided differently: “" + t(out) + ".”", out === i ? "g" : "n");
  if (O.after) O.after(c, L, x, kage);
}
