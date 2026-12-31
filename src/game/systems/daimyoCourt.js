/* The daimyo's court: who is there, what they think of you, a season with them, and what you can ask for (data/court.js, modals/court.jsx).
     c.court = { favor, post, years, married, folk: { t: { name, g, temper, trust, talked } }, dm, asked, last, had: [{ y, id }] }
   favor is how the daimyo thinks of you, and trust is how each of the others does. What pleases one of them can annoy another, and both are always
   shown. The daimyo has a temperament of their own, which decides what suits them. When a new daimyo comes, part of the favor is lost, and the others stay */
import { P, cl, money, pick, randName, roll, rr } from "../core/helpers.js";
import { fit, leanOf } from "../core/lean.js";
import { ASK, COURTIERS, DAYS_AT } from "../data/court.js";
import { TRAITS } from "../data/gifts.js";
import { VILLAGES } from "../data/villages.js";
import { newsItem } from "../data/shinobi.js";
import { COURT_POSTS } from "../world/court.js";
import { attitudeOf, rememberVillage } from "../world/memory.js";
import { vName2 } from "../world/incidents.js";
import { onYear } from "./registry.js";
import { queueScene, sceneSource } from "./scenes.js";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n || ""), hash = (s) => [...String(s)].reduce((a, q) => (a * 31 + q.charCodeAt(0)) >>> 0, 7);
export const rulerOf = (c) => (c.daimyo && c.daimyo[c.village] ? c.daimyo[c.village].name : null);
const TEMPERS = Object.keys(TRAITS).filter((k) => TRAITS[k].temper);
export const temperOfRuler = (n) => TEMPERS[hash(n) % TEMPERS.length];
export const postOf = (c) => (c.court && c.court.post ? COURT_POSTS.find((p) => p.id === c.court.post) || null : null);
/* the people of the court are made up the first time you come, and stay. Whoever looks at a life only (a card, a test) must not call this */
export function ensureCourt(c, L) {
  const ct = c.court = c.court || { favor: 0, post: null, years: 0 }; ct.folk = ct.folk && ct.at === c.village ? ct.folk : {}; ct.at = c.village;
  Object.entries(COURTIERS).forEach(([k, r]) => { if (ct.folk[k]) return; const g = roll(50) ? "f" : "m"; ct.folk[k] = { name: randName(g), g, gender: g, temper: pick(r.tempers), trust: Math.min(60, 30 + Math.round((ct.favor || 0) * 0.25)), age: r.young ? rr(16, 24) : rr(38, 60) }; });
  const now = rulerOf(c); if (ct.dm && now && ct.dm !== now) { if (now !== c.name) { const b = ct.favor || 0; ct.favor = Math.round(b * 0.6); if (L && b >= 10) P(L, now + " rules the country now instead of " + ct.dm + ", and does not know you as well.", "n"); } } if (now) ct.dm = now; return ct;
}
const words = (c, t) => { const f = c.court.folk; return t.replace(/\{([tchmp])\}/g, (m, k) => F(f[k].name)).replace(/\{d\}/g, F(rulerOf(c)) || "the daimyo").replace(/^the daimyo/, "The daimyo"); };
const feel = (c, k, n) => { const f = c.court.folk[k]; if (f) f.trust = cl((f.trust || 0) + n); };
/* what came of it for you, in one sentence that names everybody */
const after = (c, g, x) => { const f = c.court.folk; return (g && x ? F(f[g].name) + " thinks better of you for it, and " + F(f[x].name) + " does not." : g ? F(f[g].name) + " thinks better of you for it." : x ? F(f[x].name) + " did not like it." : ""); };
export const trustWord = (n) => (n >= 75 ? "Speaks for you" : n >= 55 ? "Trusts you" : n >= 35 ? "Knows you" : n >= 18 ? "Is careful with you" : "Is against you");
export const favorWord = (n) => (n >= 75 ? "The daimyo asks for you by name" : n >= 55 ? "The daimyo relies on you" : n >= 35 ? "The daimyo knows you well" : n >= 15 ? "The daimyo remembers you" : "The daimyo hardly knows you");
/* ---- a season ---- */
export const seasonDone = (c) => !!(c.court && c.court.last === c.year);
export function dayAt(c, r) { const ct = c.court, post = ct.post || "guest", had = ct.had || [], all = DAYS_AT.filter((d) => d.post === post), left = all.filter((d) => !had.some((h) => h.id === d.id)), l = left.length ? left : all.filter((d) => !had.some((h) => h.id === d.id && h.y > c.year - 6)); return l.length ? l[Math.floor((r === undefined ? Math.random() : r) * l.length)] : null; }
function gain(c, base) { const ct = c.court, soft = ct.favor > 70 ? 0.6 : 1, n = Math.max(1, Math.round(base * soft)); ct.favor = cl((ct.favor || 0) + n); }
export function season(c, L) {
  const ct = ensureCourt(c, L), first = !seasonDone(c); const pay = rr(20000, 45000) + (ct.post ? 25000 : 0); c.ryo += pay;
  if (!first) { gain(c, 2 + Math.round((c.stats.int || 0) / 40)); P(L, "You stayed at court for another season. " + favorWord(ct.favor) + ", and you were paid " + money(pay) + ".", "n"); return; }
  ct.last = c.year; ct.years = (ct.years || 0) + 1; const d = dayAt(c); if (d && queueScene(c, "ct:" + d.id, {})) { P(L, "You spent a season at court, and were paid " + money(pay) + ".", "n"); return; }
  gain(c, 6 + Math.round((c.stats.int || 0) / 25) + (ct.post ? 4 : 0)); P(L, "You spent a season at court" + (ct.post ? " as " + postOf(c).n : "") + ". " + favorWord(ct.favor) + ", and you were paid " + money(pay) + ".", "g");
}
sceneSource((key) => {
  if (!String(key).startsWith("ct:")) return null; const d = DAYS_AT.find((x) => "ct:" + x.id === key); if (!d) return null;
  return { who: false, ok: (c) => !!(c.court && c.court.folk && c.court.folk.t && !c.rogue && !c.daimyoSeat), head: "THE DAIMYO'S COURT", t: (c) => words(c, d.t), d: (c) => words(c, d.d), scene: d.pic, a: d.a.map((a) => ({ felt: [a.glad && "ct:" + a.glad + " glad", a.cross && "ct:" + a.cross + " angry"].filter(Boolean).join(",") || undefined, t: (c) => words(c, a.t), e: (c, L) => {
    const ct = c.court, like = fit(leanOf({ temper: temperOfRuler(rulerOf(c) || "x") }), a.ask), was = ct.favor || 0; ct.had = (ct.had || []).concat([{ y: c.year, id: d.id }]).slice(-20);
    gain(c, Math.max(1, Math.min(14, 5 + like * 1.5 + (ct.post ? 3 : 0) + (c.stats.int || 0) / 30))); if (a.glad) feel(c, a.glad, 9); if (a.cross) feel(c, a.cross, -6);
    P(L, words(c, a.r), "n"); const t = after(c, a.glad, a.cross); if (t) P(L, t, "n"); P(L, (like >= 2 ? "It was also what " + F(rulerOf(c) || "the daimyo") + " likes, and you are much better known at court now." : like <= -2 ? F(rulerOf(c) || "The daimyo") + " would have done it another way, and you are only a little better known at court." : "You are better known at court now. " + favorWord(ct.favor) + ".") + (was < 55 && ct.favor >= 55 ? " The court would consider you for the seat of the daimyo." : ""), "g"); } })) };
});
/* ---- talking ---- */
export function talk(c, L, k) {
  const ct = ensureCourt(c, L), p = ct.folk[k], r = COURTIERS[k]; if (!p || p.talked === c.year) return false; p.talked = c.year; const charm = (c.traits || []).some((t) => t.id === "charming") ? 4 : 0, n = 7 + rr(0, 4) + charm + (p.trust < 30 ? 2 : 0); feel(c, k, n);
  const likes = Object.values(ASK).filter((a) => a.glad === k).map((a) => a.n.toLowerCase().replace(/^a commission of your own/, "a commission for you")), not = Object.values(ASK).filter((a) => a.cross === k).map((a) => a.n.toLowerCase().replace(/^a commission of your own/, "a commission for you")), l = (q) => (q.length < 2 ? q[0] : q.slice(0, -1).join(", ") + " and " + q[q.length - 1]); p.known = true;
  P(L, "You spent an evening with " + p.name + ", " + (r.n === "Heir" ? "the heir" : "the " + r.n.toLowerCase()) + ". " + (likes.length ? F(p.name) + " would support " + l(likes) + (not.length ? ", and would speak against " + l(not) : "") : F(p.name) + " would speak against " + l(not)) + ".", "g"); return true;
}
/* ---- asking ---- */
export function askBlock(c, k) {
  const a = ASK[k], ct = c.court || {}; if (c.rogue) return "The court does not receive missing-nin"; if (ct.asked === c.year) return "The daimyo has heard you once this year"; if ((ct.favor || 0) < a.cost) return "You are not well enough known at court yet"; if (k === "pardon" && (c.infamy || 0) < 10) return "There is nothing to forgive"; if (k === "letter" && !coldest(c)) return "Every country thinks well of your village"; return "";
}
export function askChance(c, k) { const a = ASK[k], ct = c.court || {}, f = ct.folk || {}, g = (f[a.glad] || {}).trust || 30, x = (f[a.cross] || {}).trust || 30; return cl(Math.round(28 + g * 0.42 + x * 0.16 + (ct.favor || 0) * 0.15 + fit(leanOf({ temper: temperOfRuler(rulerOf(c) || "x") }), a.ask) * 5), 10, 95); }
export const chanceWord = (n) => (n >= 78 ? "Very likely" : n >= 60 ? "Likely" : n >= 42 ? "Uncertain" : "Unlikely");
function coldest(c) { const l = VILLAGES.filter((v) => v.id !== c.village && !(c.destroyed || []).includes(v.name) && c.kages && c.kages[v.id]).map((v) => [v.id, attitudeOf(c, v.id).score]).sort((a, b) => a[1] - b[1]); return l.length && l[0][1] < 8 ? l[0][0] : null; }
const calm = (c, n) => { if (c.world && c.world.stability) c.world.stability[c.village] = cl((c.world.stability[c.village] || 50) + n); };
const DO = {
  budget: (c) => { if (c.vil) { c.vil.treasury = (c.vil.treasury || 0) + 500000; c.vil.prosperity = cl((c.vil.prosperity || 50) + 6); } calm(c, 6); c.standing = cl(c.standing + 8); return vName2(c.village) + " got more money this year, and everybody in the village knows that you asked for it."; },
  grain: (c) => { if (c.vil) c.vil.morale = cl((c.vil.morale || 50) + 9); calm(c, 7); c.standing = cl(c.standing + 6); return "The storehouses were opened, and the poor families of " + vName2(c.village) + " had enough to eat this winter."; },
  samurai: (c) => { if (c.vil) c.vil.defense = cl((c.vil.defense || 50) + 9); calm(c, 5); c.standing = cl(c.standing + 4); return "Samurai guard the roads to " + vName2(c.village) + " now, and the merchants travel without an escort."; },
  letter: (c) => { const v = coldest(c); if (!v) return ""; rememberVillage(c, v, "a friendly letter of the daimyo that you had asked for", 4); return "The letter went to the country of " + vName2(v) + ", and that village thinks better of yours."; },
  pardon: (c) => { c.infamy = cl(c.infamy - 20); return "The daimyo forgave you in front of the whole court. People are less afraid of you."; },
  gift: (c) => { const n = 90000 + 30000 * (c.rank || 1); c.ryo += n; return "The task took you one week, and you were paid " + money(n) + " from the treasury."; },
};
export function petition(c, L, k) {
  const ct = ensureCourt(c, L); if (askBlock(c, k)) return null; const a = ASK[k], n = rulerOf(c) || "The daimyo", f = ct.folk, ok = roll(askChance(c, k)); ct.asked = c.year;
  if (!ok) { ct.favor = cl(ct.favor - 3); const why = f[a.cross].trust < f[a.glad].trust ? f[a.cross].name + " spoke against it" : f[a.glad].name + " did not support it strongly enough"; P(L, "You asked " + n + " for " + a.n.toLowerCase().replace(" of your own", "").replace("your village", vName2(c.village)) + ", and were refused, because " + why + ".", "b"); return false; }
  ct.favor = cl(ct.favor - a.cost); feel(c, a.glad, 7); feel(c, a.cross, -7); P(L, n + " agreed to your request. " + DO[k](c), "g"); P(L, F(f[a.glad].name) + " had supported it, and " + F(f[a.cross].name) + " had spoken against it. You have used some of your favor.", "n"); if (!a.own) newsItem(c, n + " has agreed to a request by " + c.name + ": " + a.n.toLowerCase().replace("your village", vName2(c.village)) + ".", "THE COURTS"); return true;
}
export function leavePost(c, L) { const p = postOf(c); if (!p) return; c.court.post = null; P(L, "You gave up your post at court as " + p.n + ".", "n"); }
/* a post has to be filled: after two years without a season you are reminded, and after three it goes to somebody else */
onYear("daimyoCourt", (c, L) => {
  const ct = c.court; if (!ct || !ct.folk || c.daimyoSeat) return; ensureCourt(c, L); if (!ct.post) return; if (c.rogue) { ct.post = null; return; } if (!ct.last) { ct.last = c.year; return; } const n = c.year - ct.last;
  if (n === 2) P(L, "The court writes to you. You are " + postOf(c).n + ", and have not been there for two years.", "n"); else if (n >= 3) { const p = postOf(c); ct.post = null; ct.favor = cl(ct.favor - 10); P(L, "You had not been at court for three years, so " + (rulerOf(c) || "the daimyo") + " has made somebody else " + p.n + ".", "b"); }
});
/* why nobody at court would choose you yet, or nothing */
export function claimBlock(c) { const ct = c.court || {}; return (ct.favor || 0) < 55 ? "The daimyo has to rely on you first" : (ct.years || 0) < 3 && !ct.married ? "You have to spend a season at court in three different years, or belong to the family" : ""; }
export const familyOfRuler = (c) => !!(c.court || {}).married;
