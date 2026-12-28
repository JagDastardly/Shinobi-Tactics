/* Who knows what has happened to you, how they know it, and what it makes of you. Everything starts with an entry in c.facts
   (core/facts.js). Nothing is rolled and almost nothing is saved: the same person always gives the same answer, because it follows
   from who they are, how large the thing was, how long ago it was and how well known you are.
     reach(f, year, fame)       how far the news has come: a number from 0 to 6, see CIRCLE. Small things are forgotten again
     knows(f, p, year, fame)    null, or { how, sure } for one person. p: { n, near, age, int, job, away }
                                how: there · told · heard · paper · sign · guess      sure: the truth, or only what people say
     tell(f, name, year, talks) you tell somebody. Whoever talks a lot passes it on
     pastsOf(c)                 the pasts of a life, the heaviest first: { id, n, t, w, y, a, lean, from: [facts] }
   An entry may carry more than it has today, and none of it has to be there:
     by: [names] who saw it · told: { name: year } · shut: 1 nobody may talk about it · tale: "what people say instead" · sign: "what gives it away" */
import { firstName } from "./text.js";
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
export const CIRCLE = ["you", "whoever was there", "the people close to you", "your street and your unit", "the village", "other villages", "the history books"];
/* w: how large it is, from 1 to 5. at: how far it is known on the day itself */
export const SIZE = {
  job: [1, 1], jobs: [1, 1], hurt: [1, 1], fed: [1, 1], dog: [1, 2], learned: [1, 1], paper: [1, 1], old: [1, 2], loss: [2, 2], refused: [2, 1], kept: [2, 1], taught: [2, 1], broke: [2, 1], spared: [3, 1], told: [3, 2], marked: [3, 2], kill: [2, 1], grad: [2, 3], born: [2, 3], wed: [3, 3], left: [2, 3], gaveback: [2, 1], goal: [3, 3], keep: [2, 2], held: [2, 1], warn: [2, 1], watched: [3, 2],
  rank: [3, 4], death: [3, 3], hostage: [3, 2], rescue: [3, 2], back: [2, 3], siege: [4, 4], ended: [4, 4], night: [5, 4], fell: [5, 4], war: [4, 4],
};
export const sizeOf = (f) => Math.min(5, (SIZE[f.k] || [1, 1])[0] + (f.k === "rank" && f.r >= 6 ? 1 : 0) + (f.first ? 1 : 0) + (f.big || 0));
/* the years that news needs from one circle to the next, and the years until a street, a village and other villages have forgotten it */
const WAY = [0, 0, 1, 1, 2, 5, 14], KEEPS = [0, 3, 9, 26, 60, 9999];
export const farthest = (f, fame) => { const w = sizeOf(f); return Math.min(6, w + 1 + (fame >= 60 && w >= 2 ? 1 : 0) + (fame >= 85 && w >= 2 ? 1 : 0)); };
export function reach(f, year, fame) {
  const gone = Math.max(0, year - f.y), start = f.shut ? 1 : (SIZE[f.k] || [1, 1])[1], most = f.shut ? Math.max(1, f.out || 0) : Math.max(start, f.out || 0, Math.min(farthest(f, fame || 0), start + 6)); let at = Math.max(start, f.out || 0), t = gone;
  while (at < most && t >= WAY[at + 1]) { t -= WAY[at + 1]; at += 1; }
  /* only the people who were there, the people close to you and the books do not forget */
  return at > 2 && at < 6 && gone > KEEPS[sizeOf(f)] ? 2 : at;
}
const circleOf = (p) => (p.near ? 2 : p.away ? 5 : p.unit ? 3 : 4);
export function knows(f, p, year, fame) {
  if ((f.by || []).includes(p.n) || (Array.isArray(f.who) ? f.who : [f.who]).includes(p.n)) return { how: "there", sure: true };
  if (f.told && f.told[p.n]) return { how: "told", sure: true };
  const at = reach(f, year, fame), seat = circleOf(p), id = p.n + f.k + f.y + (f.who || ""), wit = p.int === undefined ? 40 : p.int, truth = !f.tale, then = p.age === undefined ? 30 : p.age - (year - f.y);
  /* whoever was a small child then has to be told by somebody, and that happens less often for a small thing */
  if (at >= seat && hash(id) < (then >= 8 ? 0.55 : 0.18) + sizeOf(f) * 0.09) return { how: "heard", sure: truth };
  if (!f.shut && ["rank", "job", "kill", "war", "siege", "night"].includes(f.k) && ["archive", "anbu", "office", "police"].includes(p.job)) return { how: "paper", sure: truth };
  if (f.sign && wit >= 45 && hash(id + "sign") < wit / 140) return { how: "sign", sure: true };
  if (at >= seat - 1 && at > 1 && wit >= 65 && hash(id + "guess") < (wit - 50) / 110) return { how: "guess", sure: wit >= 85 };
  return null;
}
export function tell(f, name, year, talks) { f.told = { ...(f.told || {}), [name]: year }; const n = Object.keys(f.told).length; if (talks || n >= 5) f.out = Math.min(farthest(f, 0), Math.max(f.out || 0, talks ? 3 : 2) + (talks && n >= 5 ? 1 : 0)); return f; }

/* ---- pasts: what several entries together say about somebody ---- */
const F = (n) => firstName(n || ""), list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
/* some things stand only in c.marks (systems/lookback.js), the other record of the same life. In 22 they become one */
const ALIAS = { wander: "left", found: "village", vow2: "broke" };
const PASTS = [
  (c, X) => { const n = c.clanNight; if (!n || !n.y) return null; const a = n.y - (c.birthYear || 0); return { id: "survivor", n: "Survivor of the " + n.n, w: 5, y: n.y, a, lean: { trust: -1, wait: 1 }, t: "The " + n.n + " were killed in one night when you were " + a + ((n.lost || []).length ? ", and " + list(n.lost.map(F)) + " with them" : "") + ".", from: X("fell") }; },
  (c, X) => { const l = X("death").filter((f) => f.how === "parent" && f.a < 16); return l.length ? { id: "orphan", n: l.length > 1 ? "Orphan" : "Lost " + (/father/.test(l[0].who) ? "Your Father" : "Your Mother") + " Early", w: l.length > 1 ? 4 : 3, y: l[0].y, a: l[0].a, lean: { trust: -1 }, t: "You were " + l[l.length - 1].a + " when " + list(l.map((f) => f.who)) + " died.", from: l } : null; },
  (c, X) => { const l = X("death").filter((f) => f.how === "squad"); return l.length ? { id: "mate", n: l.length > 1 ? "Lost Teammates" : "Lost a Teammate", w: 3, y: l[0].y, a: l[0].a, lean: { kind: 1, bold: -1 }, t: list(l.slice(0, 3).map((f) => F(f.who))) + " died in your squad.", from: l } : null; },
  (c, X) => { const f = X("kill").find((q) => q.first); return f && f.a < 16 ? { id: "young", n: "Killed Young", w: 3, y: f.y, a: f.a, lean: { bold: 1, trust: -1 }, t: "You were " + f.a + " when you killed somebody for the first time.", from: [f] } : null; },
  (c, X) => { const l = X("hostage"); return l.length ? { id: "hostage", n: "Was a Hostage", w: 3, y: l[0].y, a: l[0].a, lean: { trust: -1, wait: 1 }, t: "Somebody held you or one of your family as a hostage.", from: l } : null; },
  (c, X) => { const l = X("broke"); return l.length ? { id: "broke", n: "Broke Your Word", w: 2 + (l.length > 2 ? 1 : 0), y: l[0].y, a: l[0].a, lean: { trust: -1 }, t: "You broke " + (l.length > 1 ? l.length + " promises" : "a promise") + ".", from: l } : null; },
  (c, X) => { const l = X("marked"); return l.length ? { id: "marked", n: l.length > 1 ? "Marked " + l.length + " Times in Kirigakure" : "Marked in Kirigakure", w: 3, y: l[0].y, a: l[0].a, lean: { trust: -1, wait: 1 }, t: "You lost a fight at the harbor when you were " + l[0].a + ", and have carried a cross " + ({ arm: "on your forearm", neck: "on your neck", face: "on your cheek" }[l[0].at] || "on your skin") + " since.", from: l } : null; },
  (c, X) => { const l = X("told"); return l.length ? { id: "told", n: "Told the Office", w: 3, y: l[0].y, a: l[0].a, lean: { trust: -1, kind: -1 }, t: "You told the office about " + list(l.slice(0, 3).map((f) => F(f.who))) + ".", from: l } : null; },
  (c, X) => { const l = X("spared"); return l.length ? { id: "mercy", n: "Let an Enemy Go", w: 3, y: l[0].y, a: l[0].a, lean: { kind: 1 }, t: "You had " + (l[0].who ? F(l[0].who) : "somebody") + " beaten, and let them go.", from: l } : null; },
  (c, X) => { const l = X("refused"); return l.length ? { id: "refused", n: "Refused an Order", w: 3, y: l[0].y, a: l[0].a, lean: { bold: 1 }, t: "You were given an order, and did not carry it out.", from: l } : null; },
  (c, X) => { const l = X("rescue"); return l.length ? { id: "rescue", n: "Brought Somebody Home", w: 3, y: l[0].y, a: l[0].a, lean: { kind: 1, bold: 1 }, t: "You went out and brought " + (l[0].who ? F(l[0].who) : "somebody") + " back.", from: l } : null; },
  (c, X) => { const l = X("taught"); return l.length > 2 ? { id: "teacher", n: "Teacher", w: 2, y: l[0].y, a: l[0].a, lean: { wait: 1, kind: 1 }, t: "You have taught " + l.length + " people something of your own.", from: l } : null; },
  (c, X) => { const by = {}; const n = (l) => l.reduce((a, f) => a + (f.n || 1), 0); X("jobs").concat(X("job")).forEach((f) => { if (f.pl) (by[f.pl] = by[f.pl] || []).push(f); }); const [pl, l] = Object.entries(by).sort((a, b) => n(b[1]) - n(a[1]))[0] || []; return pl && n(l) >= 12 ? { id: "road", n: "Knows " + pl.charAt(0).toUpperCase() + pl.slice(1), w: 2, y: l[0].y, a: l[0].a, lean: { wonder: 1 }, t: "You have been sent to " + pl + " " + n(l) + " times.", from: l } : null; },
  (c, X) => { const l = X("wander").filter((m) => m.w); return l.length ? { id: "left", n: "Left the Village", w: 5, y: l[0].y, a: l[0].a, lean: { bold: 1, trust: -1 }, t: "You walked out of the gate of " + (l[0].n || "your village") + " at " + l[0].a + ".", from: l } : null; },
  (c, X) => { const l = X("friend"); return l.length ? { id: "friend", n: "Old Friend of " + F(l[0].n), w: 2, y: l[0].y, a: l[0].a, lean: { trust: 1 }, t: "You have known " + F(l[0].n) + " since you were " + l[0].a + ".", from: l } : null; },
  (c, X) => { const l = X("war").concat(X("siege")); return l.length ? { id: "war", n: "Veteran", w: 4, y: l[0].y, a: l[0].a, lean: { bold: 1, kind: -1 }, t: "You were " + l[0].a + " when you lived through your first war.", from: l } : null; },
];
export function pastsOf(c) { const M = c.marks || [], X = (k) => (c.facts || []).filter((f) => f.k === k).concat(["war", "wander", "vow2", "moved", "found", "friend"].includes(k) ? M.filter((m) => m.k === (ALIAS[k] || k)).map((m) => ({ ...m, who: m.n })) : []); return PASTS.map((p) => p(c, X)).filter(Boolean).sort((a, b) => b.w - a.w || a.y - b.y); }
