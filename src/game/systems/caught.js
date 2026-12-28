/* People of your village who are held by another one (Update 23). While two villages are hostile or at war it happens to somebody who really lives and serves, and it ends in one of four ways:
   an exchange of prisoners, somebody who gets them out, peace, or a death in prison.
     caughtOf(c)              everybody who is held somewhere: [{ p, n, g, v: village, y: since }]
     comeHome(c, p, how)      they are back, and serve again
     p.st is "away" and p.caught = { v, y }, so every page and every other system knows that they are not at home
   Somebody you are close to: you are asked what you want to do (scene op:caught). ANBU can be sent to get anybody out (systems/ops.js, cell). */
import { P, cl, pick, roll } from "../core/helpers.js";
import { folkOf } from "../core/clanfolk.js";
import { placeOf } from "../core/facts.js";
import { firstName } from "../core/text.js";
import { newsItem } from "../data/shinobi.js";
import { fighting, pairsOf, press } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { remember } from "../world/memory.js";
import { bond } from "./arcs.js";
import { everyPeer, jot, living, matesOf, shake } from "./peers.js";
import { onYear, provide } from "./registry.js";
import { leads } from "../core/leads.js";
import { prisoners, setFree } from "./second.js";
import { oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";

const F = (n) => firstName(n || ""), PRO = [{ he: "he", him: "him", his: "his" }, { he: "she", him: "her", his: "her" }], W = (g) => PRO[g === "f" ? 1 : 0];
const say = (t, x) => t.replace(/\{(\w+)\}/g, (m, k) => { if (k === "F") return F(x.name); if (k === "N") return x.name; if (k === "V") return vName2(x.vid); const w = W(x.g)[k.toLowerCase()]; return w ? (k[0] === "H" ? w[0].toUpperCase() + w.slice(1) : w) : x[k] === undefined ? m : String(x[k]); });
const relOf = (p) => (typeof p.rel === "number" ? p.rel : typeof p.bond === "number" ? p.bond : 0), sex = (p) => p.g || p.gender || "m";
const all = (c) => everyPeer(c).concat(folkOf(c)).filter((p, i, a) => p && !p.id && a.findIndex((q) => q.name === p.name) === i);
export const caughtOf = (c) => all(c).filter((p) => p.caught && living(p)).map((p) => ({ p, n: p.name, g: sex(p), v: p.caught.v, y: p.caught.y }));
const find = (c, n) => all(c).find((p) => p.name === n && p.caught) || null;
export function comeHome(c, p, how) { const v = (p.caught || {}).v; delete p.caught; delete p.loc; p.st = null; jot(c, p, how || "came home from the prison of " + vName2(v), "back"); return p; }
export function takeAway(c, L, p, v) {
  const pl = placeOf(c), x = { name: p.name, g: sex(p), vid: v, pl }; p.st = "away"; p.caught = { v, y: c.year }; p.loc = "a prisoner in " + vName2(v); jot(c, p, "was taken prisoner near " + pl + " by shinobi from " + vName2(v), "away"); matesOf(c, p).forEach((q) => { if (!q.id && living(q) && roll(40)) shake(c, q, "loss", "lost " + p.name + ", who was taken prisoner by shinobi from " + vName2(v)); });
  if (relOf(p) >= 45 && !c.rogue && (c.age || 0) >= 13) { if (!queueScene(c, "op:caught", { name: p.name, vid: v, pl, g: x.g })) P(L, say("{N} was taken prisoner near {pl} by shinobi from {V}.", x), "b"); } else if (relOf(p) >= 30) P(L, say("{N} was taken prisoner near {pl} by shinobi from {V}.", x), "b"); return true;
}
onYear("people who are held by another village", (c, L) => {
  if (c.watching || !c.village) return;
  caughtOf(c).forEach(({ p, v, y, g }) => {
    if (y === c.year) return; const x = { name: p.name, g, vid: v }, war = fighting(c, c.village, v), calm = !war && (pairsOf(c, c.village).find((q) => q.v.id === v) || { F: { n: 0 } }).F.n < 34;
    if (calm || roll(war ? 9 : 22)) { comeHome(c, p); if (relOf(p) >= 30) P(L, say(calm ? "{N} has come home from the prison of {V}. The two villages have let their prisoners go." : "{N} has come home from the prison of {V}. {He} was exchanged for a prisoner of your village.", x), "g"); }
    else if (roll(5)) { p.alive = false; p.diedY = c.year; p.how = "died in the prison of " + vName2(v); delete p.caught; jot(c, p, p.how, "death"); if (relOf(p) >= 30 && ![c.spouse, c.crush].some((q) => q && q.name === p.name)) P(L, say("{N} has died in the prison of {V}.", x), "b"); press(c, c.village, v, 9, p.name + " died in the prison of " + vName2(v)); }
  });
  if (c.rogue || caughtOf(c).length >= 3) return;
  for (const { v, F: fr } of pairsOf(c, c.village).slice(0, 3)) {
    const war = fighting(c, c.village, v.id); if (!war && fr.n < 52) continue; if (!roll(war ? 20 : 8)) continue;
    const l = all(c).filter((p) => living(p) && !p.st && !p.rogue && !p.pupil && (p.rank || 0) >= 2 && (p.age || 0) >= 14 && (p.age || 0) < 60 && (!p.clanf || p.shin !== 0) && !(p.log || []).some((x) => x.k === "away" && c.year - x.y < 20) /* it happens to nobody twice in a short time */ && !(c.spouse && c.spouse.name === p.name) && !(c.crush && c.crush.name === p.name)); if (!l.length) return; takeAway(c, L, pick(l), v.id); return;
  }
});
const trade = (c, vid) => prisoners(c).filter((q) => q.vid === vid && !q.iron)[0] || null;
scenes({
  "op:caught": {
    who: false, head: "A MESSAGE FROM THE BORDER", faces: (c, s) => [s.name], ok: (c, s) => !!find(c, s.name), t: (c, s) => s.name + " has been taken prisoner",
    d: (c, s) => say("{F} was on the way home from a mission near {pl} when shinobi from {V} took {him} prisoner. {He} is alive. {V} has not asked for anything yet.", s),
    a: (c, s) => {
      const w = W(s.g), T = trade(c, s.vid), lvl = Math.round(Math.min(86, 34 + (c.year % 7) * 3 + (c.rank || 1) * 5)), o = Math.round(cl(16 + (c.standing || 50) * 0.55 + ((c.rank || 0) >= 6 ? 30 : (c.rank || 0) * 3), 8, 92)), oT = Math.min(95, o + 30); return [
        ...((c.rank || 0) >= 2 ? [{ t: "Get " + w.him + " out yourself", s: "You would have to fight a guard. If somebody sees you, " + vName2(s.vid) + " will be angry.", lean: { bold: 1 }, e: (c2, L, q) => { c2.fightCall = { key: lvl >= 60 ? "jonin" : lvl >= 46 ? "hunter" : "chunin", ctx: { type: "op", k: "free", name: q.name, vid: q.vid, g: q.g, lvl }, adv: 0, text: "The prison of " + vName2(q.vid) + " lies under a hill outside the village. One guard is awake." }; P(L, say("You left the same night for {V}, and told nobody.", q), "n"); } }] : []),
        ...(T ? [{ t: "Offer " + F(T.n) + " for " + w.him, s: T.n + " is from " + vName2(s.vid) + " and sits in the prison of your village. " + oddsWord(oT), lean: { trust: 1 }, e: (c2, L, q) => { const p = find(c2, q.name), z = trade(c2, q.vid); if (p && z && tryOdds(oT)) { setFree(c2, z.n); comeHome(c2, p, "came home from the prison of " + vName2(q.vid) + ", in exchange for " + z.n); bond(p, 26); remember(c2, p.name, "You got me out of the prison of " + vName2(q.vid), 9, 1); press(c2, c2.village, q.vid, -8, "the two villages exchanged prisoners"); P(L, say("{N} is home again. ", q) + z.n + " went the other way over the same bridge.", "e"); } else P(L, say((leads(c2) ? "{V} did not agree to the exchange." : "The Kage's office did not agree to the exchange.") + " {N} is still a prisoner in {V}.", q), "b"); } }] : []),
        { t: leads(c) ? "Write to their Kage" : "Ask the Kage to talk to them", s: oddsWord(o), lean: { wait: 1 }, e: (c2, L, q) => { const p = find(c2, q.name); if (p && tryOdds(o)) { comeHome(c2, p); bond(p, 18); remember(c2, p.name, leads(c2) ? "You paid for it, and got me home" : "You asked the Kage to get me home", 6); P(L, say((leads(c2) ? "You wrote to {V}, and paid for it." : "The Kage wrote to {V}, and paid for it.") + " {N} is home again.", q), "e"); } else P(L, say(leads(c2) ? "{V} asked for more than your village can give. {N} is still a prisoner there." : "The Kage said that the village cannot do anything for {him} at the moment. {N} is still a prisoner in {V}.", q), "b"); } },
        { t: "Write to " + w.him, s: "The guards will read it first.", lean: { kind: 0.5 }, e: (c2, L, q) => { const p = find(c2, q.name); if (p) { bond(p, 8); remember(c2, p.name, "You wrote to me when I was in prison", 5); } P(L, say("You wrote to {F}. An answer came after two months, and half of it had been crossed out.", q), "n"); } },
      ]; },
  },
});
/* you went there yourself, or ANBU sent you */
export function freed(c, n, seen) { const p = find(c, n); if (!p) return null; const v = p.caught.v; comeHome(c, p, "was brought home from the prison of " + vName2(v) + (seen === "anbu" ? " by ANBU" : " by " + c.name)); bond(p, 34); if (seen !== "anbu") remember(c, p.name, "You came for me when I was in prison in " + vName2(v), 10, 1); return p; }
export const heldNews = (c, n, v) => newsItem(c, "Somebody has opened the prison of " + vName2(v) + " at night. " + n + " is not there anymore.", "THE VILLAGES");
provide("caught", caughtOf);
