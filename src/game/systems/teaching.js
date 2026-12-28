/* How you teach your children (Update 21). You choose one of eight ways and can change it. Your temperament closes some of them.
     wayNow(c)          the way you teach in, or null before you have chosen
     closedWay(c, w)    why you cannot teach like that, or ""
     needMore(c)        years more or less for each lesson (systems/raising.js asks)
   Every year the way does something of its own, and about every second year something happens to a child. You say what you would do, and the child
   decides whether to listen. What they become shows in the temperaments that are offered to them when you play on as one of them */
import { P, cl, learn, newName, roll, rr } from "../core/helpers.js";
import { TRAITS } from "../data/gifts.js";
import { JUTSU } from "../data/jutsu.js";
import { kidBirth } from "../core/affinity.js";
import { EVENTS, LATER, WAYS } from "../data/teaching.js";
import { F, bond } from "./arcs.js";
import { temperOf } from "./nature.js";
import { onHeir, onYear } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";
import { learning, teachKid, upOf } from "./raising.js";

const OLD = { hard: "hard", kind: "safe", book: "ask" };
export const wayNow = (c) => (WAYS[c.teach] ? c.teach : null);
const raisedAs = (c) => Object.keys(WAYS).find((w) => (c.traits || []).some((t) => t.id === WAYS[w].raised));
export function closedWay(c, w) { const t = temperOf(c); return raisedAs(c) === w || (c.wayOpen || {})[w] || !WAYS[w].no[t] ? "" : TRAITS[t].n + " people " + WAYS[w].no[t] + "."; }
export function setWay(c, L, w) { if (!WAYS[w] || c.teach === w || closedWay(c, w)) return false; const had = c.teach; c.teach = w; P(L, (had ? "You have changed how you teach your children. From now on it is " : "You have decided how you teach your children: ") + WAYS[w].n + ".", "e"); return true; }
export const needMore = (c) => (wayNow(c) ? WAYS[c.teach].need : 0);
/* what somebody lives through as a parent can open a way that was closed to them */
const opens = (c, L, w, why) => { if (!closedWay(c, w)) return; c.wayOpen = { ...(c.wayOpen || {}), [w]: c.year }; P(L, why + " You could teach by " + WAYS[w].n + " now, although it does not come easily to you.", "e"); };
const mine = (c) => (c.kids || []).filter((k) => learning(c, k) && !k.away);
const leanTo = (k, t, n) => { if (!TRAITS[t]) return; const l = k.grows || (k.grows = {}); l[t] = (l[t] || 0) + (n || 1); };
/* the temperaments a child is growing into, strongest first */
export const leans = (k) => Object.entries(k.grows || {}).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
export const suited = (c, k) => { const w = wayNow(c), l = leans(k)[0]; return !!w && !!l && WAYS[w].suits.includes(l); };
/* the way a child has been taught in the longest, once it is three years. Before 21 three answers decided it */
export function raisedIn(k) { const y = Object.entries((k.up || {}).yrs || {}).sort((a, b) => b[1] - a[1])[0]; if (y && y[1] >= 3) return y[0]; const o = Object.entries((k.up || {}).way || {}).sort((a, b) => b[1] - a[1])[0]; return o ? OLD[o[0]] : null; }

const PRON = (k) => (k.gender === "f" ? { he: "she", him: "her", his: "her", himself: "herself" } : { he: "he", him: "him", his: "his", himself: "himself" });
export const say = (t, k) => { const q = PRON(k); return t.replace(/\{n\}/g, F(k)).replace(/\{He\}/g, q.he.replace(/^./, (x) => x.toUpperCase())).replace(/\{(\w+)\}/g, (_, w) => q[w]); };
/* chance that a child does what you say: how close you are, whether it is your usual way, and whether that way suits them */
export const listens = (c, k, w) => Math.round(Math.max(15, Math.min(95, 30 + (k.bond || 50) * 0.45 + (wayNow(c) === w ? 15 : 0) + (wayNow(c) === "safe" ? 6 : 0) + (WAYS[w].suits.includes(leans(k)[0]) ? 8 : 0))));
const GIVES = { practice: "stronger", friend: "a friend", secret: "closer to you", rival: "a rival" };
const note = (c, k, o) => listens(c, k, o.w) + "% that " + F(k) + " listens. If so: more " + TRAITS[o.l].n.toLowerCase() + (o.x ? ", " + GIVES[o.x] : "") + "." + (o.hurt ? " Could be injured." : "") + (wayNow(c) === o.w ? " This is how you usually teach." : "");
function hurtKid(c, L, k, why) { k.pw = Math.max(1, (k.pw || 0) - rr(2, 4)); const bad = roll(12) && k.gift; if (bad) k.gift.apt.spd = Math.max(-1, (k.gift.apt.spd || 0) - 1); P(L, why + (bad ? " The leg does not heal completely, and " + F(k) + " will never be as fast as before." : " It takes some months to heal."), "b"); if (bad) opens(c, L, "safe", "You keep thinking about how " + F(k) + " was injured."); }
function give(c, L, k, x) {
  if (x === "practice") teachKid(c, k, rr(2, 4)); if (x === "secret") bond(k, 8);
  if (x === "friend" && !k.pal) { const g = roll(50) ? "m" : "f"; k.pal = { name: newName(c, g), gender: g }; } if (x === "rival" && !k.foe) { const g = roll(50) ? "m" : "f"; k.foe = { name: newName(c, g), gender: g }; }
}
EVENTS.forEach((E) => scenes({ ["kidway:" + E.id]: { head: "YOUR CHILD", t: (c, s, p) => say(E.t, p), d: (c, s, p) => say(E.d, p),
  a: (c, s, p) => E.o.map((o, i) => ({ t: say(o.t, p), s: note(c, p, o), e: (c2, L, s2, q) => {
    const yes = roll(listens(c2, q, o.w)), u = upOf(q); if (o.w === wayNow(c2)) leanTo(q, o.l, 1);
    if (yes) { leanTo(q, o.l, 2); bond(q, 4); give(c2, L, q, o.x); P(L, say(o.y, q), "g"); if (LATER[E.id] && (!LATER[E.id][2] || LATER[E.id][2].includes(i))) (u.later = u.later || []).push(E.id); if (E.id === "scroll" && o.w === "safe") u.scroll = c2.year; if (o.hurt && roll(o.hurt)) hurtKid(c2, L, q, F(q) + " was injured while practicing."); }
    else { leanTo(q, E.nl, 2); bond(q, -3); if (E.nx) give(c2, L, q, E.nx); P(L, F(q) + " did not listen to you. " + say(E.no, q), "n"); if (E.nh && roll(E.nh)) hurtKid(c2, L, q, F(q) + " was injured because of it."); } } })) } }));

/* a technique that a child of 16 could have worked out alone: an easy one of a release they were born with, or one that needs no release */
const simple = (c, k) => [].concat(JUTSU.general, ...kidBirth(c, k).nats.map((n) => JUTSU[n] || [])).filter(([n, lv]) => (lv === 2 || lv === 3) && n !== "Shadow Clone Jutsu" && !(c.jutsu || []).includes(n)).map((x) => x[0]);
const sum = (c) => Object.values(c.stats).reduce((a, b) => a + b, 0);
onYear("teaching", (c, L) => {
  if (c.watching) return; const now = sum(c), trained = c.statSum !== undefined && now > c.statSum + 0.9; c.statSum = now;
  const l = mine(c), w = wayNow(c), taught = l.filter((k) => upOf(k).last === c.year - 1); if (!l.length) return;
  if (!w && !c.teachAsked) { c.teachAsked = 1; P(L, F(l[0]) + " is old enough to learn from you. You can choose how you teach your children on the Family page.", "e"); }
  if (w) l.forEach((k) => { const u = upOf(k); u.yrs = u.yrs || {}; u.yrs[w] = (u.yrs[w] || 0) + 1; });
  if (w === "try") l.forEach((k) => { if (roll(10)) hurtKid(c, L, k, F(k) + " tried something that was too difficult, and was injured."); });
  if (w === "hard") l.forEach((k) => { if (!taught.includes(k)) teachKid(c, k, rr(2, 3)); if (k.age === 14 && !upOf(k).sulked) { upOf(k).sulked = 1; if (roll(34)) { upOf(k).sulk = c.year; bond(k, -8); P(L, F(k) + " is 14 and has had enough of the fixed plan. " + F(k) + " refuses to learn from you this year.", "b"); opens(c, L, "ask", "You have understood that orders do not work with " + F(k) + "."); } } });
  if (w === "ask") l.forEach((k) => { if (k.age === 16 && !k.own && roll(50)) { const s = simple(c, k); if (s.length) { k.own = s[rr(0, s.length - 1)]; P(L, F(k) + " has worked out a technique without any help: " + k.own + ".", "e"); } } });
  if (w === "safe") l.forEach((k) => bond(k, 2));
  if (w === "show") { const t = temperOf(c); l.forEach((k) => { if (trained) teachKid(c, k, 2); if (t && roll(40)) leanTo(k, t, 1); }); }
  if (w === "bond" && l.length > 1 && taught.length) l.filter((k) => !taught.includes(k)).forEach((k) => { teachKid(c, k, 3); k.trained = (k.trained || 0) + 0.5; bond(k, 3); });
  if (w === "race" && l.length > 1) { const best = l.slice().sort((a, b) => (b.pw || 0) - (a.pw || 0))[0]; if (taught.length) teachKid(c, best, rr(4, 6)); l.filter((k) => k !== best).forEach((k) => { bond(k, -4); leanTo(k, "jealous", 1); }); }
  /* about every second year something happens to one of them */
  const free = l.filter((k) => !(upOf(k).at > c.year - 2)); if (free.length && roll(60)) { const k = free[rr(0, free.length - 1)], u = upOf(k), seen = u.saw || (u.saw = []), can = EVENTS.filter((E) => k.age >= E.a[0] && k.age <= E.a[1] && !seen.includes(E.id) && (!E.at || E.at.includes(c.village))); if (can.length) { const E = can[rr(0, can.length - 1)]; if (queueScene(c, "kidway:" + E.id, { name: k.name })) { seen.push(E.id); u.at = c.year; } } }
});
/* what was locked away until they are grown up */
onYear("a scroll that was promised", (c, L) => { (c.kids || []).forEach((k) => { const u = k.up || {}; if (!u.scroll || k.dead || k.estranged || k.age < 18) return; const a = k.age - (c.year - u.scroll); u.scroll = null; teachKid(c, k, rr(4, 7)); bond(k, 8); P(L, say("{n} is grown up now, and you gave {him} the scroll that you had locked away when {he} was " + a + ". {He} had asked about it every year. It took {him} one winter to learn what is written in it, and {he} has become much stronger.", k), "e"); }); });
/* years later, when they are grown up */
onYear("what they did as children", (c, L) => { (c.kids || []).forEach((k) => { const l = (k.up || {}).later; if (!l || !l.length || k.dead || k.age < 26 || !roll(9)) return; const id = l.shift(), [t, n] = LATER[id]; c.standing = cl(c.standing + n); P(L, say(t, k), "e"); }); });

onHeir("teaching", (old, nc) => {
  const k = (old.kids || []).find((q) => q.name === nc.name); if (!k || k.relative) return; const w = raisedIn(k), l = leans(k).slice(0, 2);
  if (w && !nc.traits.some((t) => t.id === WAYS[w].raised)) nc.traits.push({ id: WAYS[w].raised, lv: ((k.up.yrs || {})[w] || 0) >= 7 || Object.values(k.up.way || {}).some((n) => n >= 3) ? 1 : 0, xp: 0, y: 0, from: "raising" });
  /* what they have become is among the choices, first for the temperament everybody notices, then for the second side */
  if (l.length && nc.temperAsk) nc.temperAsk = [l[0]].concat(nc.temperAsk.filter((t) => t !== l[0])).slice(0, 3); if (l.length) nc.tends = l;
  if (k.own && !nc.jutsu.includes(k.own)) learn(nc, [], k.own);
  if (nc.child) { const p = (x, rel, per) => ({ name: x.name, gender: x.gender, rel, alive: true, per, since: nc.year, childhood: true }); if (k.pal && !nc.child.friend) nc.child.friend = p(k.pal, 74, "loyal"); if (k.foe && !nc.child.foe) nc.child.foe = p(k.foe, 24, "arrogant"); }
});
