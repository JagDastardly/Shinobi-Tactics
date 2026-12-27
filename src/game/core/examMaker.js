/* Puts a Chunin Exam together from the deck in data/examParts.js. Ground for 22: nothing in the game calls it yet.
     makeExam({ year, host, guests, seed, used })   host and guests: { v, n, cares: [3 values], where, bond, clans }
                clans: { n, cares } of the village, the strongest first. One of them guards a post in the second part
                bond of a guest: from -100 (enemy) to 100 (ally). A close ally holds a part of its own, others bring a rule or a judge
     judged(exam, answers, home)                    what the judges write, and whether your own village promotes you
   Before the joint exams began, every village tested its own Genin alone: then there are no guests, and all of it is the host's.
   The maker does not know any village by name. It only looks at what each of them cares about today */
import { EYES, IDEAS, PARTS, RULES } from "../data/examParts.js";
import { clanTest } from "../data/examClans.js";
import { VALUE_LEAN, fit } from "./lean.js";

export const JOINT_FROM = 974; /* after the third war */
const dice = (seed) => { let h = 2166136261; const s = String(seed); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const known = (v) => !!RULES[v];
export function makeExam({ year, host, guests, seed, used }) {
  const R = dice(seed === undefined ? year + host.v : seed), joint = year >= JOINT_FROM, come = joint ? (guests || []).filter((g) => g.v !== host.v && (g.bond || 0) > -60) : [], H = host.cares.filter(known), old = used || [];
  const partFor = (value, stage) => { const l = PARTS.filter((p) => p.value === value && p.stage === stage), fresh = l.filter((p) => !old.includes(p.id)), m = fresh.length ? fresh : l; return m[Math.floor(R() * m.length)] || null; };
  const ally = come.slice().sort((a, b) => (b.bond || 0) - (a.bond || 0)).find((g) => (g.bond || 0) >= 50) || null;
  /* what the host cares about most comes last, in front of everybody. An ally holds the second part, and brings the value that the host lacks */
  const mine = [H[1] || H[0], H[2] || H[0], H[0]], theirs = ally && (ally.cares.filter(known).find((v) => !H.includes(v)) || ally.cares.filter(known)[0]);
  const parts = [1, 2, 3].map((stage, i) => { const by = stage === 2 && theirs ? ally : host, value = by === ally ? theirs : mine[i], p = partFor(value, stage); return p && { ...p, by: by.v, from: by.n, t: p.t.replace(/\{where\}/g, host.where || "the country around the village") }; }).filter(Boolean);
  /* the second part is held by one village, and one of its three strongest clans has a post there */
  { const P = parts.find((p) => p.stage === 2), V = P && (P.by === host.v ? host : ally), l = ((V && V.clans) || []).slice(0, 3), fresh = l.filter((k) => !old.includes("clan:" + k.n)), m = fresh.length ? fresh : l, k = m[Math.floor(R() * m.length)], T = k && clanTest(k.n, EYES[(k.cares || []).find(known)]); if (T) { P.clan = T; P.a = P.a.concat([T.a]); } }
  const taken = new Set(parts.map((p) => p.value)), rules = [], judges = [{ kind: "examiner", by: host.v, from: host.n, ...EYES[H[0]] }];
  come.filter((g) => g !== ally).forEach((g) => {
    const own = g.cares.filter(known), v = own.find((x) => !taken.has(x)) || own[0]; if (!v) return; taken.add(v);
    if (rules.length < 2 && (g.bond || 0) > -20) rules.push({ by: g.v, from: g.n, ...RULES[v] }); else if (judges.length < 3) judges.push({ kind: "guest", by: g.v, from: g.n, ...EYES[v] });
  });
  if (ally) judges.push({ kind: "ally", by: ally.v, from: ally.n, ...EYES[theirs] }); judges.push({ kind: "client", by: null, from: "the clients", ...EYES.Trade });
  return { year, host: host.v, joint, idea: IDEAS[H[0]], parts, rules, judges: judges.slice(0, 4), guests: come.map((g) => g.v) };
}
/* what a judge likes: the leanings of the value, and a little more of what the rules of the guests ask for */
export const taste = (exam, j) => { const o = { ...VALUE_LEAN[j.value] }; exam.rules.forEach((r) => { o[r.more] = (o[r.more] || 0) + 0.5; }); return o; };
export function judged(exam, answers, home) {
  const did = exam.parts.map((p, i) => (p.a[answers[i]] || {}).ask || {}), sum = (T) => did.reduce((a, d) => a + fit(T, d), 0);
  const L = exam.judges.concat(home && !exam.judges.some((j) => j.by === home.v) ? [{ kind: "home", by: home.v, from: home.n, ...EYES[home.cares.find(known)] }] : []).map((j) => { const T = taste(exam, j), n = sum(T), most = exam.parts.reduce((a, p) => a + Math.max(...p.a.map((x) => fit(T, x.ask))), 0), least = exam.parts.reduce((a, p) => a + Math.min(...p.a.map((x) => fit(T, x.ask))), 0), share = most === least ? 1 : (n - least) / (most - least); return { ...j, share, yes: share >= 0.6, t: share >= 0.6 ? j.good : j.bad }; });
  const yes = L.filter((x) => x.yes).length; return { reports: L, yes, up: yes >= Math.ceil(L.length * 0.6) };
}
