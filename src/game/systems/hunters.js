/* The hunter-nin: who comes after a missing-nin and why, and what it takes to become one of them.
     sentBy(c)            which village sends somebody: usually the one that you have left. Others come the more often, the more harm you have done there
     hunterFor(c)         { p, vid, why, kind, lvl, masked }: a person with a reason. The same one comes back as long as they live
     reasonFor(c, p, vid) { k, ...facts } from data/hunterWays.js, WHY. It always comes from something that has happened
     bestHere(c)          whether nobody in the village is stronger than you. As long as that is true, the bars for the highest posts are lower
     postBar(c, k)        what a post asks for: { ok, need, why }.   k: "anbu", "hunter" or "head" (Jonin Commander)
     askHunt / joinHunt   the corps of your own village: c.hunter = { y, vid, kind, n, mk?, gear, kinds }
     wayOf(c, vid)        how the hunters of a village work, also of one that a player has made
   What they wear: data/hunters.js. How they work: data/hunterWays.js. In a fight: combat/hunterTricks.js. The pictures: ui/hunterShots.js. Your own mask: modals/hunter.jsx */
import { HUNTERS, hunterLook } from "../data/hunters.js";
import { WAYS, WHY } from "../data/hunterWays.js";
import { P, cl, pick, power, randName, roll, rr } from "../core/helpers.js";
import { firstName } from "../core/text.js";
import { note, placeOf } from "../core/facts.js";
import { exists } from "../core/where.js";
import { costWord, hasTime, spendTime } from "../core/time.js";
import { tierOf } from "../core/grades.js";
import { free } from "../core/leads.js";
import { TEMPERS } from "../data/gifts.js";
import { VILLAGES } from "../data/villages.js";
import { customTables, onVillage, tables } from "../core/made.js";
import { eraOf, newsItem } from "../data/shinobi.js";
import { folkOf, mineIn, frictionOf } from "../world/friction.js";
import { hasDefected, livingRoster, namedVillage } from "../world/named.js";
import { lvlOf } from "../world/calendar.js";
import { NAMED } from "../data/shinobi.js";
import { addTitle } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { ask, onYear, provide } from "./registry.js";
import { everyPeer, jot, living } from "./peers.js";
import { queueScene, scenes } from "./scenes.js";

/* A village that somebody has made has hunters as well. They work like those of the village it was modeled on, or in the way that the player has chosen for it (v.hunt, core/made.js) */
tables(HUNTERS, WAYS); customTables(WAYS);
onVillage((v, put) => { const h = v.hunt || {}, w = WAYS[h.way]; if (w && h.way !== v.like) { put(WAYS, v.id, w); put(HUNTERS, v.id, { ...HUNTERS[h.way], n: h.n || HUNTERS[h.way].n }); } if (h.n) { put(WAYS, v.id, { ...WAYS[v.id], n: h.n }); put(HUNTERS, v.id, { ...HUNTERS[v.id], n: h.n }); } const H = HUNTERS[v.id]; if (H) put(HUNTERS, v.id, { ...H, mask: { ...H.mask, ...(h.mk || { m: v.color || H.mask.m }) } }); });
export const wayOf = (c, vid) => WAYS[vid] || WAYS.konoha;
export const inGarb = (L, vid, kind, mk) => { const l = hunterLook(L, vid, kind); return mk ? { ...l, mask: "hunt-own", mk } : l; };
export const KINDLIST = ["tracker", "blade", "keeper"];

/* ---------- who comes after you ---------- */
const HARM = (c, vid) => { const F = frictionOf(c, c.homeland || c.village, vid).log.filter((x) => x.by === c.name && x.n > 0 && c.year - x.y <= 14), L = folkOf(c, vid), bad = L.n < -14 ? L.log.filter((x) => x.n < 0).pop() : null; return { n: F.reduce((a, x) => a + x.n, 0) * 2.2 + Math.max(0, -L.n) * 0.7, what: (F.slice(-1)[0] || {}).t || (bad && (bad.t || bad.why)) || null }; };
export function sentBy(c) {
  const home = c.village, l = [[home, 62 + (c.hunter0 || c.anbu0 ? 14 : 0), null]];
  VILLAGES.forEach((v) => { if (v.id === home || !WAYS[v.id] && !v.made || !exists(c, v.id)) return; const H = HARM(c, v.id); if (H.n >= 12) l.push([v.id, Math.min(70, H.n), H.what]); });
  let t = Math.random() * l.reduce((a, q) => a + q[1], 0); return l.find((q) => (t -= q[1]) <= 0) || l[0];
}
const clean = (t) => String(t || "").replace(/[.]$/, "").replace(/\bc\.name\b/g, "you"), F = firstName;
export function reasonFor(c, p, vid, what) {
  const own = vid === c.village, facts = c.facts || []; if (p.rv && p.rv.k === "nemesis" && !p.rv.over) return { k: "nemesis" }; if (p.rv && p.rv.k === "rival" && !p.rv.over) return { k: "rival" };
  if (own && p.pupil) return { k: "taught" }; if (own && (p.rel || 0) >= 48 && p.b) return { k: "left" };
  /* somebody whom you have killed, and who had a name */ const kill = facts.filter((f) => f.k === "kill" && f.who && c.year - f.y <= 20 && f.who !== p.name && (!f.vid || f.vid === vid)).pop(); if (kill && (!p.b || roll(60)) && !everyPeer(c).some((q) => q.name === kill.who && q.vid && q.vid !== vid)) return { k: "killed", v: kill.who, y: kill.y, pl: kill.pl || null };
  const w = c.warLog || "", i = w.lastIndexOf("1"), y = i < 0 ? 0 : c.year - (w.length - 1 - i); if (y && c.year - y <= 16 && y - (c.birthYear || c.year - c.age) >= 14 && !own && (p.age || 30) - (c.year - y) >= 13 && roll(what ? 40 : 80)) return { k: "war", y, pl: placeOf({ village: vid }) };
  if (!own && what) return { k: "harm", what: clean(what) }; return { k: "duty" };
}
const HOSTILE = (c, p, vid) => p && living(p) && (p.vid || c.village) === vid && !p.rogue && !p.st;
export function hunterFor(c, h) {
  const [vid, , what] = h ? [h.vid || c.village] : sentBy(c), pw = power(c), masked = pw >= 52, lvl = (n) => Math.round(masked ? cl(Math.max(60, n), 60, 99) : cl(n, 24, 58)), all = everyPeer(c).concat(c.foes || []), old = all.filter((p) => p.hunter && p.hunter.vid === vid && living(p) && !p.st), known = all.filter((p) => HOSTILE(c, p, vid) && !p.id && (p.rank === undefined || p.rank >= 3) && (p.age || 30) >= 17 && (p.pw || p.lvl || 45) >= (masked ? 48 : 20));
  let p = h || (old.length && roll(70) ? old[old.length - 1] : known.length && roll(vid === c.village ? 62 : 45) ? pick(known) : null), fresh = false;
  if (!p) { /* somebody whom you do not know yet. From now on you do */ const n = ((c.notable || {})[vid] || []).filter((q) => q && q.name && q.alive !== false); if (n.length && roll(50)) p = pick(n); else { const g = roll(55) ? "m" : "f"; let nm = randName(g); for (let i = 0; i < 8 && all.some((q) => q.name === nm); i++) nm = randName(g); p = { name: nm, g, vid, rogue: false, clan: null, temper: pick(TEMPERS), age: rr(22, 41), y0: c.year, rel: 14, alive: true, log: [], met: [], fights: {} }; fresh = true; } }
  if (!p.hunter) { const r = reasonFor(c, p, vid, what), kind = pick(KINDLIST); p.hunter = { vid, y: c.year, why: r, kind, n: 0 }; if (p.log) { const W = WHY[r.k]; jot(c, p, W.log.replace(/\{me\}/g, c.name).replace(/\{v\}/g, r.v || "").replace(/\{V\}/g, vName2(vid)), "rank"); } } else p.hunter.n = (p.hunter.n || 0) + 1;
  p.lvl = lvl(p.hunter.n ? Math.max(p.lvl || 0, pw * (0.94 + Math.random() * 0.1)) : Math.max(p.pw || 0, p.lvl || 0, pw * (0.84 + Math.random() * 0.16))); if (p.pw) p.pw = Math.max(p.pw, p.lvl);
  if (fresh) { c.foes = (c.foes || []).concat([p]); if (c.foes.length > 24) { const i = c.foes.findIndex((q) => (!living(q) || !q.rv || q.rv.over) && !q.owes && !q.hunter); if (i >= 0) c.foes.splice(i, 1); } }
  return { p, vid, why: p.hunter.why, kind: p.hunter.kind, lvl: p.lvl, masked, again: p.hunter.n || 0 };
}
/* the words of a reason, with everything that belongs in them */
export function whyText(c, H, t) { const h = H.e.h || {}, r = h.why || { k: "duty" }, g = H.e.g === "f", vf = r.v && /[aeiou]$/.test(F(r.v)), M = { n: F(H.e.n), me: c.name, V: vName2(H.e.vid), v: r.v ? F(r.v) : "", y: r.y || "", pl: r.pl || placeOf({ village: H.e.vid || c.village }), Pl: (r.pl || placeOf({ village: H.e.vid || c.village })).replace(/^./, (x) => x.toUpperCase()), what: r.what || "", What: r.what ? r.what.charAt(0).toUpperCase() + r.what.slice(1) : "", "v.their": "a", "n.they": g ? "she" : "he", "n.them": g ? "her" : "him", "n.their": g ? "her" : "his" }; void vf; return String(t || "").replace(/\{([\w.]+)\}/g, (m, k) => (M[k] !== undefined ? M[k] : m)); }

/* ---------- the highest posts ---------- */
const strongest = (c) => { const vid = c.village, l = everyPeer(c).filter((p) => living(p) && !p.rogue && !p.st && (p.vid || vid) === vid && (p.rank || 0) >= 3).map((p) => [p.name, p.pw || 0]).concat(((c.notable || {})[vid] || []).filter((p) => p && p.alive !== false).map((p) => [p.name, p.lvl || 0]), livingRoster(c).filter((id) => namedVillage(id) === vid && !hasDefected(c, id) && id !== ((c.kages || {})[vid] || {}).id).map((id) => [NAMED[id].name, lvlOf(c, id)])); return l.sort((a, b) => b[1] - a[1])[0] || null; };
/* The Kage does not count: that seat is not one of these posts */
export function bestHere(c) { const k = ((c.kages || {})[c.village] || {}).name, s = strongest(c); return !s || s[0] === k || power(c) >= s[1]; }
export const BARS = { anbu: [60, "A"], hunter: [60, "A"], head: [75, "S"] };
/* below this nobody gets a post like that, however weak all the others are */ const FLOOR = { anbu: 42, hunter: 42, head: 56 };
export function postBar(c, k) { const [n, g] = BARS[k], pw = power(c); if (pw >= n) return { ok: true, need: g, why: "" }; if (pw >= FLOOR[k] && bestHere(c)) return { ok: true, need: g, low: 1, why: "Usually it takes somebody of " + g + " rank. Nobody in the village is stronger than you at the moment, so they are asking you." }; const s = strongest(c); return { ok: false, need: g, why: "It takes somebody of " + g + " rank, and you are at " + tierOf(pw) + "." + (s && pw >= FLOOR[k] ? " If you were the strongest shinobi of the village, they would ask you all the same. At the moment that is " + s[0] + "." : "") }; }
/* how likely it is that they make you the head of all Jonin. Before there are villages it is the captain of a clan, and there is no bar for that */
export const headOdds = (c) => { const old = eraOf(c).hideVillages, b = postBar(c, "head"); if (!old && !b.ok) return 0; return Math.round(cl((b.low && !old ? 42 : 20 + (power(c) - 68) * 2.5) + (c.standing || 0) * 0.25, 3, 88)); };
/* whoever had it before goes back to the others, and does not forget it */
provide("headChanged", (c) => { const p = (headOf(c) || {}).p; if (!p) return; p.rank = 4; if (p.rel !== undefined) p.rel = cl(p.rel - 6); jot(c, p, "gave the command of the Jonin to " + c.name, "rank"); });
/* who has the post while you do not. There is always somebody */
export function headOf(c) { const vid = c.village, p = everyPeer(c).find((q) => q.rank === 5 && living(q) && (q.vid || vid) === vid && !q.rogue); if (p) return { n: p.name, p }; const s = strongest(c), k = ((c.kages || {})[vid] || {}).name; return s && s[0] !== k && s[0] !== c.name ? { n: s[0] } : null; }

/* ---------- becoming one of them ---------- */
export const canHunter = (c) => !free(c) && !(ask("mayTake", c, "hunter") || {}).no && !c.hunter && !c.anbu && !c.rogue && !c.founded && !eraOf(c).hideVillages && c.rank >= 4 && c.age >= 15 && c.hunterTry !== c.year && (c.rank || 0) < 6 && postBar(c, "hunter").ok;
/* how many missing-nin you have brought back: hunts, the board and the book */
export const broughtOf = (c) => c.brought || 0;
export const hunterOdds = (c) => Math.round(cl(34 + (power(c) - 58) * 1.6 + broughtOf(c) * 9 + (c.standing || 0) * 0.2, 12, 95));
/* what the corps gives you, the longer you belong to it: [how many you have brought back, what it opens] */
export const GEAR = [[0, "mask", "The mask of the village, and the clothes of one kind"], [2, "kinds", "The clothes of the other two kinds"], [4, "gear", "Pieces that only hunters wear"], [7, "own", "A mask that you have carved yourself. It stays in your family"]];
export const opened = (c, k) => { const H = c.hunter || c.hunter0; if (!H) return false; const g = GEAR.find((q) => q[1] === k); return !!g && (H.n || 0) >= g[0]; };
export function joinHunt(c, L) {
  if (!canHunter(c)) return false; if (!(c.cheats && c.cheats.infActions)) spendTime(c, "duty"); const W = wayOf(c, c.village);
  if (!roll(hunterOdds(c))) { c.hunterTry = c.year; P(L, "They looked at your work for a week, and then said no. It helps to bring back missing-nin, and to have a better standing.", "b"); return true; }
  const kind = (c.stats.tai || 0) + (c.stats.str || 0) > (c.stats.int || 0) + (c.stats.con || 0) ? "blade" : "tracker"; c.hunter = { y: c.year, a: c.age, vid: c.village, kind, n: 0, wear: 1 }; note(c, "joined", { what: "hunter" }); addTitle(c, "Hunter-nin of " + vName2(c.village));
  P(L, "You are one of the hunter-nin of " + vName2(c.village) + " now. People call them " + W.n + ". You were given a mask, " + (HUNTERS[c.village] || HUNTERS.konoha).n.toLowerCase().replace(/masks?/, "").trim() + ", and one rule: “" + W.creed + "”", "e"); newsItem(c, "The hunter-nin of " + vName2(c.village) + " have a new member. The village does not say who it is.", "THE VILLAGES"); return true;
}
export function leaveHunt(c, L) { if (!c.hunter) return; c.hunter0 = { ...c.hunter, out: c.year }; addTitle(c, "Hunter-nin of " + vName2(c.hunter.vid) + " (retired)"); c.hunter = null; P(L, "You gave the mask back to the hunter-nin" + ((c.hunter0.mk && opened(c, "own")) ? ", but not the one that you carved yourself. That one is yours." : "."), "n"); }
export const askHunt = (c) => { if (canHunter(c) && !(c.scenes || []).some((s) => s.k === "hunter:ask") && !queueScene(c, "hunter:ask", {})) (c.scenes = c.scenes || []).unshift({ k: "hunter:ask", y: c.year }); };
/* somebody has been brought back */
provide("broughtBack", (c, L, n) => { c.brought = (c.brought || 0) + 1; if (!c.hunter) return; const was = GEAR.filter((g) => c.hunter.n >= g[0]).length; c.hunter.n += 1; const g = GEAR.filter((q) => c.hunter.n >= q[0]); if (g.length > was) P(L, "The hunter-nin have something new for you after " + n + ": " + g[g.length - 1][2].charAt(0).toLowerCase() + g[g.length - 1][2].slice(1) + ". You find it with your mask.", "e"); });
/* they ask somebody who has brought people back, once in a while */
onYear("the hunters ask", (c) => { if (c.rogue && c.hunter) { c.hunter0 = { ...c.hunter, out: c.year }; c.hunter = null; } if (canHunter(c) && !c.hunterNo && broughtOf(c) >= 1 && roll(26 + broughtOf(c) * 8)) askHunt(c); });
const gives = (c, id) => { const x = (ask("mayTake", c, id) || {}).cost; return x ? " If you say yes, you give up " + x + "." : ""; };
scenes({
  "hunter:ask": { who: false, ok: canHunter, head: "AFTER MIDNIGHT", t: "Somebody has put a mask on your table", line: (c) => "house|night|lamp 700 180 20|me 360 thinking,hunter 640 < guarded|desk 500 396 110|" + c.village,
    d: (c) => { const W = wayOf(c, c.village), b = broughtOf(c), low = postBar(c, "hunter"); return "It looks at you with empty eyes. Next to it sits somebody who is wearing the same one. “" + (b ? "You've brought back " + (b === 1 ? "somebody" : b + " people") + " who had left us. We've noticed." : "We've read your reports.") + " We're looking for people.” In the villages they are called hunter-nin. Yours have a name of their own, " + W.n + ", and they go after those who have left with everything that they know." + (low.low ? " " + low.why : "") + gives(c, "hunter"); },
    a: (c) => [
      { t: "Put on the mask", s: hunterOdds(c) + "% that they take you. " + (hasTime(c, "duty") ? costWord(c, "duty") + "." : "You have no time left this year."), can: hasTime(c, "duty"), lean: { bold: 1, kind: -0.4 }, e: (c2, L) => { joinHunt(c2, L); } },
      { t: "Ask who will come after you, if you ever leave", s: "It is a fair question.", lean: { wait: 0.8 }, e: (c2, L) => { c2.hunterTry = c2.year; P(L, "“I would,” said the voice behind the mask, after a while. “I'd ask for it.” The table was empty in the morning. They may come again next year.", "n"); } },
      { t: "Push it back over the table", s: "You can still go to them yourself, on the Career page.", lean: { trust: 0.5, kind: 0.5 }, e: (c2, L) => { c2.hunterTry = c2.year; c2.hunterNo = c2.year; P(L, "You pushed the mask back over the table. You have known some of the people they are looking for.", "n"); } },
    ] },
});
/* you, in the clothes of a hunter. gear: the pieces that you have changed (modals/hunter.jsx) */
export const myGarb = (c, l) => { const H = c.hunter; return H ? { ...inGarb(l, H.vid, H.kind, H.mk), ...(H.wear2 || {}) } : null; };
provide("myGarb", myGarb); provide("inGarb", inGarb); provide("bestHere", bestHere); provide("headOdds", headOdds); provide("postBar", postBar);
