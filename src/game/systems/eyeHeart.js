/* What a life does to a Sharingan. Two things are kept in c.eye:
     heart   from −100 (Resolve) to 100 (Hatred). It decides which power a Mangekyo tends to have, and how fast it takes your sight
     pain    0 to 100: how much the eyes have had to see since they were complete. The Mangekyo opens because of it
   Both move with what you do and what happens to you, and never by pressing a button: who died, whom you killed and spared, who betrayed you, which promises you kept.
   Everything that has moved them is written down (c.eye.felt), so that the page can say why.
     eyeFelt(was, c, L)    asked after everything that is done (src/ShinobiLife.jsx, commit), and compares the life before and after
     chanceNow(c)          how likely it is that the eyes change the next time something terrible happens. Every time they do not, it is likelier the next time (c.eye.near)
     askEyes(c, L, x)      whether they change now */
import { cl, P, roll } from "../core/helpers.js";
import { firstName } from "../core/text.js";
import { mangekyoOpen } from "../powers/eyes.js";
import { everyPeer } from "./peers.js";
import { onYear, provide } from "./registry.js";

/* the Mangekyo is a legend: most people with three tomoe never see it, and whoever wants it has a way to look for it (systems/paths.js). tools/paths.mjs measures both */
const RARE = 0.2, SLOW = 0.03, ENOUGH = 14;
const has = (c) => !!c && !!c.eye && c.eye.t === "Sharingan" && !c.canonId, full = (c) => has(c) && (c.eye.lv || 0) >= 3 && !c.eye.mangekyo && !c.eye.rinnegan;
/* facts that a life writes down (core/facts.js), and what they do: [heart, pain, words] */
const FACTS = { spared: [-6, 0, "You spared {who}"], rescue: [-7, 2, "You saved somebody"], saved: [-6, 2, "You saved somebody"], savedvillage: [-14, 4, "You saved your village"], kept: [-7, 3, "You kept a promise"], broke: [7, 5, "You broke a promise"], wronged: [7, 6, "You were betrayed"], foe: [4, 0, "You have an enemy who will not let go"], taught: [-3, 0, "You taught somebody"], wed: [-8, 0, "You got married"], gaveback: [-4, 0, "You gave something back that was not yours"], hostage: [6, 6, "Somebody of yours was taken"], held: [4, 4, "You were locked up"] };
export function feel(c, h, p, t) {
  const e = c.eye; if (!has(c) || (!h && !p)) return 0; e.heart = cl((e.heart || 0) + Math.round(h), -100, 100); const real = full(c) ? p : p * 0.35; e.pain = Math.max(0, Math.min(100, (e.pain || 0) + real)); (e.felt = e.felt || []).push({ y: c.year, t, h: Math.round(h), p: Math.round(real) }); if (e.felt.length > 14) e.felt.splice(0, e.felt.length - 14); return real;
}
export const chanceNow = (c) => { const e = c.eye || {}; return full(c) ? Math.round(cl((e.pain || 0) * RARE * (0.75 + Math.abs(e.heart || 0) / 170) + (e.near || 0), 0, 90)) : 0; };
export const wayNow = (c) => { const h = (c.eye || {}).heart || 0; return h >= 25 ? "betray" : h <= -25 ? "vow" : "loss"; };
const WORD = [[70, "They could change at any moment"], [45, "The next terrible thing that happens will probably change them"], [22, "They have begun to hurt, and the three tomoe move by themselves"], [6, "Something in them has begun to move"], [0, "They are quiet"]];
export const painWord = (c) => WORD.find(([n]) => chanceNow(c) >= n)[1];
export function askEyes(c, L, x) {
  if (!full(c) || c.eyeAwake || c.age < 10 || c.alive === false) return false; const e = c.eye, o = Math.min(92, chanceNow(c) + ((x.p || 0) >= 60 ? 45 : (x.p || 0) >= 30 ? 4 : 0)); /* nothing opens them like somebody you loved, by your own hand */ if (o <= 0) return false;
  if (roll(o)) { e.near = 0; return mangekyoOpen(c, L, { k: x.k || "grief", who: x.who, how: x.how, way: wayNow(c), open: x.open }); }
  e.near = Math.min(45, (e.near || 0) + 5 + (x.p || 0) * 0.15); return false;
}
const all = (c) => [].concat(everyPeer(c), c.team || [], c.gone || [], c.formerStudents || [], c.students || [], c.spouse || [], c.sensei || [], c.sibling || [], c.sibs || []).filter((p) => p && p.name), rel = (p) => (p.rel !== undefined ? p.rel : p.bond || 0);
export function eyeFelt(was, c, L) {
  if (!was || !has(c) || !was.eye || was.name !== c.name || c.watching || c.alive === false || c.age < 6) return; const e = c.eye, got = []; let open = null, k = "grief", who = null;
  const put = (h, p, t, o) => { const r = feel(c, h, p, t); if (r) { got.push(r); if (o && (!open || p >= 30)) open = o; } };
  const lost = (c.lostSomeone || 0) - (was.lostSomeone || 0), mild = lost === 1 && e.mild === c.lostSomeone; if (mild) put(1, 9, "Somebody close to you died, as old people do", null); else if (lost > 0) put(e.heart <= -25 ? 3 : 9, 30 + (lost - 1) * 12, lost > 1 ? "You lost " + lost + " people who were close to you" : "You lost somebody who was close to you", "Somebody you loved is dead, and you cannot bear it.");
  /* somebody close to you is dead or has left, and it was you, or it was their own choice */
  if (was.eye.t === "Sharingan") { const before = {}; all(was).forEach((p) => { if (p.alive !== false && !p.dead && !p.rogue && rel(p) >= 55) before[p.name] = rel(p); }); const seen = {}; all(c).forEach((p) => { if (!before[p.name] || seen[p.name]) return; seen[p.name] = 1; const f = firstName(p.name), end = String((((p.log || []).slice(-1)[0]) || {}).t || p.how || "");
    if ((p.alive === false || p.dead) && end.includes("by " + c.name)) { put(18, 60, "You killed " + f + ", who was close to you", "You have killed " + p.name + " with your own hands."); who = p.name; } else if (p.rogue && !c.rogue) { put(12, 18, f + " betrayed the village, and you", p.name + " has betrayed you."); } }); }
  const dk = Math.max(0, (c.kills || 0) - (was.kills || 0)), mourning = c.grief && c.year - c.grief.y <= 4; if (dk) { const room = Math.max(0, 18 - (e.killY === c.year ? e.killN || 0 : 0)), h = Math.min(room, Math.min(9, dk * 2)); e.killN = (e.killY === c.year ? e.killN || 0 : 0) + h; e.killY = c.year; if (h) put(h, mourning ? 6 : full(c) ? 2 : 0, dk === 1 ? "You killed somebody" + (mourning ? " while you were in mourning" : "") : "You killed " + dk + " people", null); }
  const n0 = (was.nindo || {}).t || {}, n1 = (c.nindo || {}).t || {}; if (n1.done && !n0.done) { if (/kill/.test(n1.done)) put(20, 24, "You took revenge for " + (n1.who || "somebody you loved"), "You have had your revenge, and it changed nothing."); else put(-24, 10, "You forgave the one you had sworn to kill", null); }
  if ((c.mercy || 0) > (was.mercy || 0)) put(-5, 0, "You let somebody live", null); if (c.rogue && !was.rogue) put(14, 10, "You left your village", null); if (!c.rogue && was.rogue) put(-14, 4, "You came home", null); if ((c.kids || []).length > (was.kids || []).length) put(-8, 0, "You have a child", null);
  if ((was.health || 100) >= 35 && (c.health || 100) <= 9) put(2, 7, "You nearly died", "You had nearly died, and your eyes had seen all of it.");
  const old = (was.facts || []).length ? (was.facts || []).map((f) => f.k + f.y + (f.who || "")) : []; (c.facts || []).slice(-8).forEach((f) => { const F = FACTS[f.k]; if (!F || f.y !== c.year || old.includes(f.k + f.y + (f.who || "")) || (f.k === "spared" && (c.mercy || 0) > (was.mercy || 0))) return; put(F[0], F[1], F[2].replace("{who}", f.who ? firstName(f.who) : "somebody"), null); });
  const p = got.reduce((a, n) => a + n, 0); if (p < 5) return; if (!full(c)) return; ask2(c, p); if (p < ENOUGH || mild) return; if (!askEyes(c, L, { p, k, who, open }) && lost <= 0) P(L, "Your eyes hurt, and the three tomoe turned by themselves for a moment. " + painWord(c) + ".", "b");
}
/* what somebody has already borne is work done on the path as well (systems/paths.js) */
const ask2 = (c, p) => { const t = c.trails; if (t && t.leads && t.leads.mangekyo) { const need = 16; t.w.mangekyo = Math.min(need, (t.w.mangekyo || 0) + (p / 100) * need * 0.7); } };
provide("eyeFelt", eyeFelt);
/* the trial of the path: what you have lived through counts, and every failed try counts for more than the one before */
provide("mangekyoOdds", (c, tries, plus, w) => { const e = c.eye || {}, h = e.heart || 0, fit = (w === "betray" && h >= 25) || (w === "vow" && h <= -25) || (w === "loss" && Math.abs(h) < 40) ? 8 : 0; return Math.round(cl(6 + (e.pain || 0) * 0.45 + Math.abs(h) * 0.16 + tries * 6 + tries * tries * 0.8 + plus + fit, 5, 92)); });
onYear("what the eyes have seen", (c, L) => {
  if (!has(c) || c.watching || c.alive === false) return; const e = c.eye; if (e.pain === undefined) e.pain = full(c) ? Math.min(60, (c.lostSomeone || 0) * 14) : 0; if (e.mangekyo) return; const floor = Math.min(55, (c.lostSomeone || 0) * 9); if (e.pain > floor) e.pain = Math.max(floor, e.pain - 2);
  /* a grudge or a grief that somebody carries for years does its work as well */
  if (full(c) && e.pain >= 25 && !c.eyeAwake && roll(chanceNow(c) * SLOW)) { mangekyoOpen(c, L, { k: "grief", way: wayNow(c) }); } else if (full(c) && e.pain >= 25) e.near = Math.min(45, (e.near || 0) + 0.4);
});
