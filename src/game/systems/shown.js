/* Techniques you have been shown, and do not know yet. Winning a fight teaches nobody a technique, and killing somebody takes
   it with them. What you get from other people is a beginning: you may study it, however far it is above what your rank opens,
   and it goes a little faster than working from nothing. It comes from somebody who spared time for you, somebody you made
   talk, or from seeing the same thing done often enough.  c.shown: { technique: { from, y } }   c.saw: { technique: times } */
import { P, learn, pick } from "../core/helpers.js";
import { fit } from "../core/know.js";
import { lucky } from "../core/luck.js";
import { MOVES } from "../data/jutsu.js";
import { NAMED } from "../data/shinobi.js";
import { EYE_COPY_TIER, copyable } from "../powers/eyes.js";
import { provide } from "./registry.js";

export const SEEN = 4; /* how many fights it takes to work out how something begins */
export const canShow = (c, n) => !!MOVES[n] && !(c.jutsu || []).includes(n) && !(c.shown || {})[n];
export function show(c, L, n, from, why) {
  if (!canShow(c, n)) return false; if (!fit(c, n)) { learn(c, L, n); return false; } /* somebody else's blood: learn() turns it into knowing how it starts */
  c.shown = { ...(c.shown || {}), [n]: { from, y: c.year } }; if (L) P(L, (why ? why + " " : "") + "You can study " + n + " now.", "g"); return true;
}
/* what the famous are famous for. Their own story is the one place where it simply comes to them */
export function sigOf(c, L, id, from, chance) { const n = NAMED[id]; if (!n || !n.sig) return; if (c.canonId) { learn(c, L, n.sig); return; } if (chance && lucky(c, chance)) show(c, L, n.sig, from || n.name, (from || n.name) + " showed you the part that everybody gets wrong."); }
/* after any fight you won: only what they really did in it, once a fight for each technique */
export function witness(c, L, b) {
  if (!b || !b.win || !b.e || c.alive === false || ["proving", "exam", "chunin", "incidentSpar"].includes((b.ctx || {}).type)) return; const did = [...new Set((b.units ? b.units.filter((u) => u.team === "e") : [b.e]).flatMap((u) => u.shown || []))]; const seen = did.filter((n) => MOVES[n] && (MOVES[n].tier || 2) >= 2 && canShow(c, n) && fit(c, n)); if (!seen.length) return;
  c.yr = c.yr || {}; const e = c.eye || {}, sharing = e.t === "Sharingan" && (e.lv || 0) >= 1, copy = c.copyNin || sharing;
  /* an eye that copies takes what it saw, once in a year, or twice for somebody who does nothing else. Never the very top */
  if (copy && (c.yr.copied || 0) < (c.copyNin ? 2 : 1)) { const top = e.mangekyo || e.rinnegan ? 5 : c.copyNin ? 4 : Math.min(4, EYE_COPY_TIER[Math.min(3, e.lv || 0)] || 2), can = seen.filter((n) => copyable(n) && (MOVES[n].tier || 2) <= top); const odds = (c.copyNin ? 30 : 6 + (e.lv || 0) * 6) + (e.mangekyo ? 8 : 0) + (e.bent === "copy" ? 14 : 0);
    if (can.length && lucky(c, odds)) { const got = pick(can); c.yr.copied = (c.yr.copied || 0) + 1; c.copied = (c.copied || 0) + 1; learn(c, L, got, (c.copyNin ? "You watched them do it once. " : "Your Sharingan followed every seal of it. ") + "You have copied " + got + "."); ask25(c); return; } }
  c.saw = c.saw || {};
  seen.forEach((n) => { c.saw[n] = (c.saw[n] || 0) + 1; if (c.saw[n] >= SEEN) { delete c.saw[n]; show(c, L, n, "watching", "You have been on the wrong end of " + n + " often enough to see how it begins."); } else if (c.saw[n] === SEEN - 1) P(L, "That was the third fight in which you have seen " + n + ". One more, and you could work out how to study it.", "n"); });
}
const ask25 = (c) => { c.copyMark = c.copied; };
provide("show", show);
