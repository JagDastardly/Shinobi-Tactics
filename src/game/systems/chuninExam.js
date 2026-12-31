/* The Chunin Exams since Update 22. The maker (core/examMaker.js) puts them together from what the host cares about, from the guests and from the clans of
   the host. This file knows the life: who holds them this year, who comes, who is on your team, and what comes of your answers.
     beginExam(c)     c.chunin = { v: 2, stage, host, ex, ans, mates, rivals, prep, able, … }. It is all in the save, so a page that is closed loses nothing
     prepareExam(c)   a Training action with your sensei: you learn what one of the judges likes, and all of them are easier to convince. Twice at most
     answer(c, i)     one of the answers of the part that is on      goOn(c)   to the next part, and then to the matches
     enterRing(c)     the matches are for whoever wants to fight. They are those of systems/exams.js
     judgesOf(E)      what each of them writes, and whether you are promoted
   An exam that began in an older version goes on with its paper, its forest and its scrolls (systems/exams.js) */
import { randName, roll } from "../core/helpers.js";
import { JOINT_FROM, judged, makeExam } from "../core/examMaker.js";
import { LEANS, VALUE_LEAN } from "../core/lean.js";
import { CLAN_CARES, caresOf } from "../core/ethos.js";
import { hasTime, spendTime } from "../core/time.js";
import { CLANS, VILLAGES } from "../data/villages.js";
import { atWarWith } from "../world/lands.js";
import { there } from "../world/incidents.js";
import { pactHolds } from "../war/greatwars.js";
import { bond } from "./arcs.js";
import { senseiShare } from "./geninYears.js";
import { judgedBy, openRing } from "./exams.js";
import { firstName } from "../core/text.js";
import { lived } from "./scenes.js";

const V = (id) => VILLAGES.find((v) => v.id === id), hash = (a, b) => { let h = 7; for (const x of a + "|" + b) h = Math.imul(h ^ x.charCodeAt(0), 16777619) >>> 0; return h; };
const clansOf = (c, id) => CLANS.filter((k) => k.v === id && !k.celestial && k.n !== "Civilian-born").map((k) => ({ n: k.n, cares: CLAN_CARES[k.n] || [], s: ((c.realm || {}).k || {})[k.n] ? c.realm.k[k.n].p || 0 : hash(k.n, id) % 50 })).sort((a, b) => b.s - a.s);
const side = (c, id) => { const v = V(id); return { v: id, n: v.name, cares: caresOf(c, id), where: "the " + v.land, clans: clansOf(c, id) }; };
/* how two villages get along: at war, allied, or somewhere between, and that stays the same for some years */
export function bondOf(c, a, b) { const mine = a === c.village ? b : b === c.village ? a : null; if (atWarWith(c, a).includes(b)) return -80; if (mine && c.war && (c.war.foes || []).some((f) => f.key === mine && !f.out)) return -80; if (mine && (pactHolds(c, mine) || pactHolds(c, V(mine).name))) return 70; return (hash([a, b].sort().join(), Math.floor(c.year / 6)) % 100) - 35; }
export function beginExam(c) { c.exams = (c.exams || 0) + 1;
  const open = VILLAGES.filter((v) => there(c, v.id)).map((v) => v.id), joint = c.year >= JOINT_FROM, away = open.filter((v) => v !== c.village && bondOf(c, c.village, v) > -60);
  const host = !joint || !away.length || roll(45) ? c.village : away[Math.floor(Math.random() * away.length)], guests = open.filter((v) => v !== host).map((v) => ({ ...side(c, v), bond: bondOf(c, host, v) })).sort((a, b) => (a.v === c.village ? -1 : b.v === c.village ? 1 : hash(a.v, c.year) - hash(b.v, c.year))).slice(0, 5);
  const ex = makeExam({ year: c.year, host: side(c, host), guests, seed: c.year + host + c.name, used: c.examUsed || [] });
  const mates = (c.team || []).filter((t) => t.alive !== false).slice(0, 2).map((t) => ({ name: t.name, ours: true })); while (mates.length < 2) { const g = roll(50) ? "m" : "f"; mates.push({ name: randName(g), g, ours: true, lent: true }); }
  const [a, b] = mates.map((m) => firstName(m.name)), fill = (o) => (typeof o === "string" ? (c.sensei && c.sensei.alive !== false ? o : o.replace(/your (own )?sensei/g, "your team")).replace(/\{a\}/g, a).replace(/\{b\}/g, b) : Array.isArray(o) ? o.map(fill) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, x]) => [k, k === "ask" ? x : fill(x)])) : o);
  const st = c.stats, one = (n) => Math.max(0, Math.min(1, (n - 22) / 40)), rivals = ex.guests.filter((v) => v !== c.village), rv = rivals[0] || (host !== c.village ? host : c.village), names = [0, 1].map((i) => { const g = i ? "m" : "f"; return { name: randName(g), g }; });
  c.chunin = { v: 2, stage: "brief", host, y: c.year, seed: hash(c.year + host, c.name) % 9973, ex: fill(ex), ans: [], mates, rivals: { v: rv, names }, prep: 0, know: [], able: Math.round((100 * (one(st.int) + one((st.spd + st.con) / 2) + one(Math.max(st.nin, st.tai, st.gen)))) / 3) / 100, home: host === c.village ? null : { v: c.village, n: V(c.village).name, cares: caresOf(c, c.village) }, teach: c.sensei && c.sensei.alive ? senseiShare(c) : null, by: (c.sensei || {}).name || null, notes: (c.reports || []).slice(-6).map((r) => r.t), score: 0, wins: 0, kind: 0, line: [] };
}
export const canPrepare = (c) => { const E = c.chunin; return !!E && E.v === 2 && E.stage === "brief" && E.prep < 2 && E.know.length < E.ex.judges.length && hasTime(c, "own"); };
/* in words, what somebody who looks at this likes */
export const likes = (value) => Object.entries(VALUE_LEAN[value] || {}).map(([k, n]) => LEANS[k][n > 0 ? 2 : 1]);
export function prepareExam(c) { if (!canPrepare(c)) return false; const E = c.chunin, i = E.ex.judges.findIndex((_, k) => !E.know.includes(k)); spendTime(c, "own"); E.prep += 1; E.know.push(i); const j = E.ex.judges[i]; E.last = [{ k: "g", txt: (c.sensei && c.sensei.alive ? c.sensei.name : "A Chunin from your village") + " has seen the reports from last year. The judge from " + j.from + " liked Genin who were " + likes(j.value).join(", or ") + ". You practiced for a week." }]; return true; }
export const partNow = (E) => E.ex.parts[E.ans.length] || null;
export function answer(c, i) {
  const E = c.chunin, p = partNow(E), a = p && p.a[i]; if (!a || E.stage !== "part") return false; E.ans.push(i); E.stage = "told"; const k = (a.ask.kind || 0) + (a.ask.trust || 0);
  E.kind += Math.max(-2, Math.min(2, a.ask.kind || 0)); E.mates.forEach((m) => { const t = (c.team || []).find((q) => q.name === m.name); if (t && k) bond(t, k * 2); }); E.last = [{ txt: a.r, k: "n" }]; lived(c, { lean: Object.fromEntries(Object.entries(a.ask).map(([x, n]) => [x, n / 2])) }, p.n, a.t); return true; /* what you do in front of the judges is also what you become */
}
export function goOn(c) { const E = c.chunin; E.last = []; if (E.stage === "brief") { E.stage = "part"; c.examUsed = (c.examUsed || []).concat(E.ex.parts.map((p) => p.id), E.ex.parts.filter((p) => p.clan).map((p) => "clan:" + p.clan.clan)).slice(-12); } else if (E.stage === "told") E.stage = partNow(E) ? "part" : "offer"; else if (E.stage === "offer") E.stage = "result"; }
export function enterRing(c) { const E = c.chunin; if (E.stage !== "offer") return; E.last = []; openRing(c, E); }
/* The same judges for every answer. Whoever is well prepared, able, and wins in front of everybody is easier to believe */
export function judgesOf(E) {
  const r = judged(E.ex, E.ans, E.home), bar = 0.62 - 0.14 * (E.able || 0) - 0.06 * (E.prep || 0) - 0.09 * Math.min(3, E.wins || 0), reports = r.reports.concat(E.teach === null || E.teach === undefined ? [] : [{ kind: "sensei", from: E.by, looks: "what you have done in all these years", share: E.teach + 0.05, good: E.notes[0] && E.notes[E.notes.length - 1] !== E.notes[0] ? E.notes[0] + " " + E.notes[E.notes.length - 1] : E.notes[0], bad: "Not yet. We have work to do." }]).map((j) => { const yes = j.share >= bar; return { ...j, yes, t: yes ? j.good : j.bad }; }), yes = reports.filter((j) => j.yes).length, need = Math.ceil(reports.length * 0.6);
  return { reports, yes, need, up: yes >= need };
}
judgedBy(judgesOf);
