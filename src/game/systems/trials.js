/* The day on which somebody becomes a shinobi, and before there were villages the day on which somebody becomes a fighter, or a warrior. The parts are in data/trials.js.
     beginTrial(c, kind)      yard (the graduation exam), first (the first battle) or head (the judgment of the head of the clan).
                              c.trial = { kind, y, seed, parts, ans, stage, who, foe, … }. It is all in the save, so a page that is closed loses nothing
     introOf(c), partNow(c)   what somebody has to know before, and the part that is on, with everybody's name in it. Its answers know how likely they are
     choose(c, L, i)          one of the answers. "fight" is fought first (fightFor) and comes back through trialFought(c, L, won)
     onward(c)                to the next part, and then to the end
     endOf(c)                 what somebody says about the day, and whether it was enough. For the head of a clan it is what kind of person you were that counts, as in the Chunin Exams (core/lean.js)
     closeTrial(game, c, L)   what comes of it (actions/exams.js)
   Whoever has a part in it is somebody of this life: your teacher, somebody of your class, the one who has raised you, the people of your clan. Nobody has to fight */
import { P, cl, clanName, randName, roll, rr } from "../core/helpers.js";
import { fit, VALUE_LEAN } from "../core/lean.js";
import { CLAN_CARES, caresOf } from "../core/ethos.js";
import { rosterOf } from "../core/clanfolk.js";
import { andList, firstName } from "../core/text.js";
import { tie, webPerson } from "../core/web.js";
import { TRIALS, TRIAL_EYES } from "../data/trials.js";
import { eraOf } from "../data/shinobi.js";
import { CLANS } from "../data/villages.js";
import { isWoman } from "../data/looks.js";
import { headOf } from "../world/village.js";
import { bond } from "./arcs.js";
import { everyPeer } from "./peers.js";
import { person, taken } from "./roots.js";
import { ask } from "./registry.js";
import { lived } from "./scenes.js";

const hash = (t) => [...String(t)].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 99991, 7), dice = (seed) => { let s = seed || 1; return () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; };
const alive = (p) => !!p && p.alive !== false && !p.dead && p.st !== "dead", g = (n, was) => was || (isWoman(n) ? "f" : "m"), wild = (c) => !c.clan || c.clan === "Civilian-born";
export const trialFor = (c, kind) => (eraOf(c).hideVillages ? (kind === "academy" ? "first" : "head") : kind === "academy" ? "yard" : null);

/* ---------- who is there ---------- */
const parent = (c) => { const Q = c.parents || {}, l = [["m", "mother"], ["f", "father"]].filter(([k]) => alive(Q[k]) && Q[k].name); if (!l.length) return null; const [k, w] = l[hash(c.name) % l.length]; return { name: Q[k].name, g: k === "m" ? "f" : "m", age: Q[k].age || c.age + 27, call: "your " + w, as: "parent" }; };
const folkOf = (c, not, ...r) => { const l = ((c.folk || {}).list || []), f = r.map((k) => l.find((x) => x.role === k && alive(x) && !not.includes(x.name) && (x.age || 0) < 70)).find(Boolean); return f ? { name: f.name, g: g(f.name, f.g), age: f.age, as: "folk", role: f.role } : null; };
/* somebody nobody has met yet. Whoever comes again next year is the same person (c.trialFolk) */
const someone = (c, o, k) => { const kept = k && (c.trialFolk || {})[k]; if (kept) return { ...kept, age: c.year - kept.b }; const s = o.g || (roll(50) ? "m" : "f"), no = taken(c); Object.values((c.trial || {}).who || {}).forEach((q) => no.add(firstName(q.name))); let name = ""; for (let i = 0; !name || (i < 24 && no.has(firstName(name))); i++) name = o.clan ? clanName(s, o.clan) : randName(s); const p = { name, g: s, age: o.age, b: c.year - o.age, new: 1 }; if (k) c.trialFolk = { ...(c.trialFolk || {}), [k]: p }; return p; };
const mates = (c, not) => everyPeer(c).filter((p) => alive(p) && !p.id && p.name !== c.name && !not.includes(p.name) && !p.st && Math.abs((p.b || c.birthYear) - c.birthYear) <= 2 && (p.vid || c.village) === c.village);
const ofPeer = (c, p) => ({ name: p.name, g: g(p.name, p.g || p.gender), age: c.year - (p.b || c.birthYear), as: "peer", rel: p.rel === undefined ? 40 : p.rel });
/* whoever leads the band into the field: somebody of the clan who has done it for a long time */
function captain(c, not) { const l = rosterOf(c).filter((m) => alive(m) && m.name !== c.name && !not.includes(m.name) && (m.age || 0) >= 27 && (m.age || 0) <= 62 && m.shin !== 0).sort((a, b) => (b.role === "War Captain") - (a.role === "War Captain") || (b.pw || 0) - (a.pw || 0))[0]; return l ? { name: l.name, g: g(l.name, l.g || l.gender), age: l.age, as: "clan" } : folkOf(c, not, "guard", "veteran") || someone(c, { age: 41, clan: wild(c) ? null : c.clan }, "V"); }
/* whom the clan is at war with, or has a quarrel with. Without either it is somebody whom another lord has hired */
function foeOf(c) {
  const w = ((c.war || {}).foes || []).find((f) => f.kind === "clan" && !f.out), rel = (...k) => (c.clanRel || []).filter((q) => [q.a, q.b].includes(c.clan) && k.includes(q.kind)).map((q) => (q.a === c.clan ? q.b : q.a)), gone = (c.extinct || []).concat(c.broken || []), kin = rel("alliance", "friendship", "marriage"), ok = (n) => CLANS.find((k) => k.n === n && !k.celestial && !gone.includes(n));
  const k = (w && ok(w.key)) || rel("war", "feud", "rivalry").map(ok).filter(Boolean)[0] || ((l) => l[hash(c.name + c.year) % l.length])(CLANS.filter((x) => x.n !== c.clan && x.n !== "Civilian-born" && !x.celestial && !gone.includes(x.n) && !kin.includes(x.n) && !x.made)); return { n: k.n, v: k.v };
}
const caresHere = (c) => { const l = CLAN_CARES[c.clan] || caresOf(c, c.village) || []; return l.length > 1 ? l : l.concat(["Duty", "Community"]).slice(0, 2); };

export function beginTrial(c, kind) {
  const E = { v: 1, kind, y: c.year, seed: hash(c.name + c.year + kind) % 9973, ans: [], stage: "part", who: {}, i: 0, again: kind === "yard" ? c.gradFails || 0 : 0 }, W = E.who, R = dice(E.seed), not = () => Object.values(W).map((p) => p.name).concat(c.name), used = c.trialUsed || [], own = wild(c) ? null : c.clan; c.trial = E;
  if (kind === "yard") { W.T = folkOf(c, [], "teacher") || someone(c, { age: 41 }, "T"); const l = mates(c, not()), near = l.filter((p) => p.rv || (p.rel || 0) >= 50), from = near.length && R() < 0.6 ? near : l, p = from[Math.floor(R() * from.length)]; W.R = p ? ofPeer(c, p) : { ...someone(c, { age: c.age }), rel: 40 }; }
  else {
    const F = foeOf(c); E.foe = F.n; E.foeV = F.v;
    if (kind === "first") { W.M = parent(c) || folkOf(c, [], "elder", "cook", "smith") || someone(c, { age: 58, clan: own }, "M"); W.V = captain(c, not()); const p = mates(c, not()).sort((a, b) => (b.rel || 0) - (a.rel || 0))[0]; W.F = p ? ofPeer(c, p) : someone(c, { age: c.age, clan: own }); W.O = someone(c, { clan: F.n, age: c.age }); W.P = someone(c, { clan: F.n, age: c.age }); }
    else {
      const kin = rosterOf(c), hn = own ? headOf(c, own) : null, m = hn && kin.find((q) => q.name === hn); W.H = hn && hn !== c.name ? { name: hn, g: g(hn, m && (m.g || m.gender)), age: (m || {}).age || 46, as: "clan" } : someone(c, { age: 47, clan: own }, "H"); W.V = captain(c, not());
      const o = kin.filter((q) => alive(q) && (q.age || 0) >= 55 && !not().includes(q.name)).sort((a, b) => b.age - a.age)[0]; W.E = o ? { name: o.name, g: g(o.name, o.g || o.gender), age: o.age, as: "clan" } : ((f) => (f ? { name: f.name, g: g(f.name, f.g), age: f.age, as: "folk", role: f.role } : someone(c, { age: 69, clan: own }, "E")))(((c.folk || {}).list || []).find((x) => ["elder", "veteran"].includes(x.role) && alive(x) && !not().includes(x.name)));
      W.L = someone(c, { age: 39 }, "L"); W.O = someone(c, { clan: F.n, age: rr(22, 34) }); const k = kin.find((q) => alive(q) && (q.age || 0) >= 9 && q.age <= 12 && !not().includes(q.name)); W.K = k ? { name: k.name, g: g(k.name, k.g || k.gender), age: 11, as: "clan" } : someone(c, { age: 11, clan: own });
      const cares = caresHere(c).slice(0, 2), goes = (v) => cares.reduce((a, q) => a + fit(VALUE_LEAN[v], VALUE_LEAN[q]), 0) >= 0, one = (l, not2) => l.find((v) => !cares.includes(v) && v !== not2 && goes(v)) || l.find((v) => !cares.includes(v) && v !== not2), third = one(["Trade", "Duty", "Craft", "Order"]), last = one(["Community", "Strength", "Endurance", "Compassion", "Duty"], third); E.cares = cares; /* the lord's man and the captain do not want the opposite of what the clan wants, or nobody could ever please three of them */ E.judges = [["H", cares[0]], ["E", cares[1]], ["L", third], ["V", last]];
    }
  }
  /* parts that you have not seen before, and in front of a clan those that it cares about */
  const of = (no, v) => { const l0 = TRIALS[kind].parts.filter((p) => p.no === no && (!p.at || p.at.includes(c.village) !== p.but)), home = l0.filter((p) => p.at && !p.but && !used.includes(p.id)), l = home.length && R() < 0.5 ? home : l0, /* what only this country has comes every second time */ about = v ? l.filter((p) => p.v.includes(v)) : l, a = about.length ? about : l, fresh = a.filter((p) => !used.includes(p.id)), m = fresh.length ? fresh : a; return m[Math.floor(R() * m.length)].id; }, want = kind === "head" ? [E.cares[1], null, E.cares[0], null] : [null, null, null];
  E.parts = want.map((v, i) => of(i + 1, v)); return E;
}

/* ---------- the words ---------- */
const PRO = (p) => { const f = p.g === "f"; return { he: f ? "she" : "he", him: f ? "her" : "him", his: f ? "her" : "his", himself: f ? "herself" : "himself" }; }, big = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const up = (t) => t.replace(/(^|[.!?]”? |^“|[.!?] “)([a-z])/g, (m, a, b) => a + b.toUpperCase());
/* last: in the last part of the first battle it is somebody else who runs toward you, not the one from the river */
export function say(c, t, last) {
  const E = c.trial, W = { ...E.who, ...(last && E.who.P ? { O: E.who.P } : {}) }; return up(String(t || "").replace(/\{(\w+)(?:\.(\w+))?\}/g, (m, k, q) => {
    if (k === "clan") return wild(c) ? "band" : "clan"; if (k === "foe") return E.foe || ""; const p = W[k.toUpperCase()]; if (!p) return m; if (q) { const r = PRO(p)[q.toLowerCase()]; return q[0] !== q[0].toLowerCase() ? big(r) : r; } return p.call ? p.call : k === k.toUpperCase() ? p.name : firstName(p.name);
  }));
}
const find = (id) => TRIALS[id.split(":")[0]].parts.find((p) => p.id === id), atEnd = (E) => E.i === E.parts.length - 1;
export const NAMES = { yard: ["In Class", "Outside", "In the Yard"], first: ["Before", "On the Way", "The Battle"], head: ["The Night Before", "On the Way", "The Battle", "The Duel"] };
export const titleOf = (E) => ({ yard: "The Graduation Exam", first: "Your First Battle", head: "The Judgment" }[E.kind]);
export const introOf = (c) => say(c, { yard: "The exam has three parts, and you need two of them. {T} keeps the list." + (c.trial.again > 1 ? " You have taken it before, and know what is coming." : ""), first: "The {clan} fights the {foe} today, and one fighter is missing. {V} leads you, and decides in the evening whether you are one of them from now on.", head: "The {clan} fights the {foe} tomorrow. Afterward four people say what they think of you, and three of them have to be for you." }[c.trial.kind]);
/* the third time you take an exam, you know what is coming. And whoever knows more goes into the last part with an advantage */
export function chanceOf(c, a) { const E = c.trial, more = Math.max(0, (E.again || 0) - 1) * 20 + (atEnd(E) && E.know ? 10 : 0); if (a.rel) return Math.round(cl(34 + ((E.who[a.rel] || {}).rel || 40) * 0.5 + more, 12, 92)); return a.stat ? Math.round(cl(45 + ((c.stats[a.stat] || 0) - a.dc) * 2.4 + more, 10, 95)) : null; }
export function partNow(c) { const E = c.trial, p = E && find(E.parts[E.i]); if (!p) return null; const l = atEnd(E); return { ...p, n: say(c, p.n, l), t: say(c, p.t, l), a: p.a.map((a) => ({ ...a, t: say(c, a.t, l), odds: chanceOf(c, a) })) }; }
/* the parts that are behind you: what they were, what you did, and how it went */
export const pastOf = (c) => c.trial.ans.map((a, i) => { const E = c.trial, p = find(E.parts[i]), l = i === E.parts.length - 1; return { n: say(c, p.n, l), did: say(c, (p.a[a.i] || {}).t, l), ok: a.ok, t: a.t }; });

/* ---------- what an answer changes ---------- */
const rec = (c, p) => (p ? ask("recordOf", c, p.name) || webPerson(c, p.name) : null), who = (p) => (p.call ? big(p.call) : firstName(p.name));
const hurt = (c, n) => { const was = c.health; c.health = Math.max(12, cl(c.health - Math.round(n))); return was - c.health > 0 ? ["−" + (was - c.health) + " health.", "b"] : null; };
/* returns a line for everything that is different now */
function change(c, l) {
  const E = c.trial, W = E.who, out = []; l.forEach(([k, n]) => {
    if (k === "hp") { out.push(hurt(c, -n * (E.iron ? 0.5 : 1))); return; } if (k === "st") { c.standing = cl((c.standing || 0) + n); out.push(["People speak well of you. Your standing is better now.", "g"]); return; }
    if (k === "know") { if (!E.know) { E.know = 1; out.push(["What you know now helps you in the last part.", "g"]); } return; } if (k === "sword") { E.sword = 1; out.push(["If you have to fight at the end, you have the better blade.", "g"]); return; } if (k === "iron") { E.iron = 1; return; }
    if (k === "save") { const o = W.O; if (!o || webPerson(c, o.name)) return; const p = person(c, { n: o.name, g: o.g, b: c.year - (o.age || c.age), vid: E.foeV, clan: E.foe, keep: 1 }, new Set()); p.rel = 46; tie(c, o.name, c.name, "debt", E.parts[E.i] === "first:river" ? "You warned " + PRO(o).him + " at a river in " + c.year : "You gave " + PRO(o).him + " water in " + c.year + ", with an arrow in " + PRO(o).his + " leg"); out.push([firstName(o.name) + " will remember you.", "g"]); return; }
    const w = W[k]; if (!w) return; let had = false; if (w.as === "parent") { const q = Object.values(c.parents || {}).find((z) => z && z.name === w.name); if (q) { q.rel = cl((q.rel === undefined ? 60 : q.rel) + n); had = true; } } else { const p = rec(c, w); if (p) { bond(p, n); had = true; } } if (had) out.push([who(w) + (n > 0 ? " likes you better than before." : " likes you a little less than before."), n > 0 ? "g" : "b"]);
  }); return out.filter(Boolean);
}
const done = (c, L, a, name) => { const E = c.trial; E.ans.push(a); E.stage = "told"; P(L, name + ": " + [a.t].concat(a.notes.map(([t]) => t)).join(" "), a.ok ? "n" : "b"); };
export function choose(c, L, i) {
  const E = c.trial, p = E && E.stage === "part" ? find(E.parts[E.i]) : null, a = p && p.a[i]; if (!a || a.fight) return false; const l = atEnd(E), o = chanceOf(c, a), ok = o === null ? true : roll(o), name = say(c, p.n, l);
  if (a.ask) lived(c, { lean: Object.fromEntries(Object.entries(a.ask).map(([k, n]) => [k, n / 2])) }, name, say(c, a.t, l));
  done(c, L, { i, ok, t: say(c, ok ? a.good : a.bad, l), notes: change(c, ok ? a.fx : a.fx.filter(([k, n]) => k === "hp" || n < 0)), ...(a.safe ? { safe: 1 } : {}) }, name); return true;
}
/* the fight of the last part: against whom, how good they are, and with what advantage you go into it */
export function fightFor(c) {
  const E = c.trial, W = E.who, o = { yard: W.R, first: W.P, head: W.O }[E.kind], f = (t) => say(c, t, true);
  return { key: E.kind === "head" ? "chunin" : "classmate", adv: E.know || E.sword ? 1 : 0, k: E.kind === "yard" ? "R" : E.kind === "first" ? "P" : "O", who: o.name, title: E.kind === "yard" ? "Classmate" : E.kind === "first" ? "Young fighter" : "Warrior", iron: E.iron ? 1 : 0,
    line: f({ yard: "The practice fight. It ends when {T} says so.", first: "The horn blows, and both sides run.", head: "It is quiet on both sides while the two of you walk toward each other." }[E.kind]), desc: f({ yard: "You have trained against each other many times.", first: "{O.He} is as old as you, and this is {O.his} first battle as well.", head: "{O.He} has done this many times, and nobody has beaten {O.him} so far." }[E.kind]) };
}
export function trialFought(c, L, won) {
  const E = c.trial; if (!E || E.stage !== "part") return; const p = find(E.parts[E.i]), at = p.a.findIndex((a) => a.fight), t = say(c, { yard: won ? "You won. {T} raised your arm, and {R} shook your hand and asked how you had done the last one." : "{R} won. {T} ended it in time, and said that you had stood longer than most.", first: won ? "You beat {O}. The {foe} carried {O.him} away, and you were still standing when it was over." : "{O} beat you. {V} pulled you out from under {O.him} and carried you to the back.", head: won ? "You beat {O} in front of both sides. The {foe} came out to carry {O.him} away, and nobody else asked for a fight that day." : "{O} beat you in front of both sides, and stepped back when you could not get up. {V} came out to carry you away." }[E.kind], true), notes = [];
  if (E.kind === "yard") notes.push(...change(c, [["R", won ? 1 : 2]])); else if (won) notes.push(...change(c, [["st", 3]])); else notes.push(hurt(c, rr(10, 20) * (E.iron ? 0.5 : 1)));
  done(c, L, { i: at, ok: !!won, t, fought: 1, notes: notes.filter(Boolean) }, say(c, p.n, true));
}
export function onward(c) { const E = c.trial; if (!E || E.stage !== "told") return; if (atEnd(E)) { E.stage = "end"; return; } E.i += 1; E.stage = "part"; }

/* ---------- how it ends ---------- */
/* how much of what somebody likes to see they have to have seen. A won duel, and what you have found out before, make it easier */
const BAR = 0.5;
export function endOf(c) {
  const E = c.trial, n = E.ans.filter((a) => a.ok).length, W = E.who, f = (t) => say(c, t, true), last = E.ans[E.ans.length - 1] || {};
  if (E.kind === "yard") return { up: n >= 2, n, head: n >= 2 ? "You Have Passed" : "Not This Year", t: f(["“None,” says {T}, and closes the list. “Eat something. We'll talk about next year after that.”", "“One of three,” says {T}. “Come back next year. You're closer than you think.”", "“Two of three,” says {T}. “That's enough. You know yourself which one is missing.”", "“Three of three,” says {T}. “I don't get to write that often.”"][n]) };
  if (E.kind === "first") return { up: n >= 2, n, head: n >= 2 ? "You Came Back" : "Not This Year", t: f(n >= 2 ? (last.safe ? "“You did what I told you,” says {V}. “That's harder than it looks.”" : last.fought ? (last.ok ? "“I saw it,” says {V}. “Go and wash your face.”" : "“You couldn't walk anymore, and you still had your weapon in your hand,” says {V}. “That's enough for me.”") : last.ok ? "“You brought {f} back,” says {V}. “I'll take you along again.”" : "“You went back for {f},” says {V}. “I'll take you along again, once you can walk.”") : "“You're alive,” says {V}. “We'll try it again next year.”") };
  /* the head of the clan, the oldest one, the lord's man and the captain, each with something of their own that they look at */
  const parts = E.parts.map(find), did = E.ans.map((a, i) => (parts[i].a[a.i] || {}).ask || {}), sum = (T) => did.reduce((a, d) => a + fit(T, d), 0), edge = (T, m) => parts.reduce((a, p) => a + m(...p.a.map((x) => fit(T, x.ask || {}))), 0), won = !!last.ok && !last.safe, st = c.stats, one = (q) => Math.max(0, Math.min(1, ((q || 0) - 24) / 40)), able = (one(st.int) + one(((st.spd || 0) + (st.con || 0)) / 2) + one(Math.max(st.nin || 0, st.tai || 0, st.gen || 0))) / 3, bar = BAR - 0.14 * able - (won ? 0.16 : 0) - (E.know ? 0.04 : 0);
  const reports = E.judges.map(([k, v]) => { const T = VALUE_LEAN[v], lo = edge(T, Math.min), hi = edge(T, Math.max), share = hi === lo ? 1 : (sum(T) - lo) / (hi - lo), yes = share >= bar, Y = TRIAL_EYES[v]; return { k, n: W[k].name, value: v, looks: Y.looks, share, yes, t: yes ? Y.good : Y.bad }; }), yes = reports.filter((r) => r.yes).length, need = 3;
  return { up: yes >= need, reports, yes, need, won, head: yes >= need ? "You Are One of Them" : "Not This Year", t: f(yes >= need ? "{H} calls your name in front of everybody, and says that you are a Warrior from now on." : "{H} looks at you for a while, and shakes {H.his} head. “Next year,” {H.he} says.") };
}
/* what the four of them look at, before it begins */
export const judgesNow = (c) => ((c.trial || {}).judges || []).map(([k, v]) => ({ k, n: c.trial.who[k].name, role: { H: wild(c) ? "your leader" : "the clan head", E: "the oldest one", L: "for the lord who pays", V: "your captain" }[k], looks: TRIAL_EYES[v].looks }));
export function closeTrial(game, c, L) {
  const E = c.trial, r = endOf(c), W = E.who; c.trialUsed = (c.trialUsed || []).concat(E.parts).slice(-14); c.trial = null; if (r.up) c.trialFolk = null;
  game.finishExam(c, L, E.kind === "head" ? "chunin" : "academy", E.kind === "head" ? (r.up ? 3 : 0) : r.n, 3, { kind: E.kind, V: (W.V || {}).name, H: (W.H || {}).name, against: r.reports ? andList(r.reports.filter((q) => !q.yes).map((q) => q.n)) : "" }); return r.up;
}
