/* What sort of person you are, as far as it can change. Ground for the Inner Mind (systems/mind.js, modals/mind.jsx).
   Six leanings from core/lean.js, each from -10 to 10. Neither end is good or bad. They begin with your temperament and move because of what you do.
     c.mind = { v: { kind: 3.5, ... }, log: [{ y, k, n, t }], sum: { y, k... }, work, done: [], step }
     leaning(c)              the six numbers
     moved(c, k, n, why)     something you did has moved one. At most 1.5 a year for each, so that no single year makes a person
     shift(c, by, why)       the exception: something so large that it makes one after all (systems/heart.js). At most once in twelve years
     wordOf(k, all)          what a leaning is called, in somebody with these leanings
     near(c, temper)         whether you have become somebody like that, even though you were not born so */
import { LEANS, TEMPER_LEAN, leanOf, wordIn } from "./lean.js";
import { TRAITS } from "../data/gifts.js";

const YEAR = 1.5, KEEP = 60;
const tempers = (c) => (c.traits || []).filter((t) => TRAITS[t.id] && TRAITS[t.id].temper);
export function mind(c) {
  if (!c.mind) { const l = tempers(c), first = l.find((t) => t.from !== "second"), two = l.find((t) => t.from === "second"), v = leanOf({ temper: first && first.id }), w = leanOf({ temper: two && two.id }); c.mind = { v: {}, log: [], done: [], seed: [first && first.id, two && two.id].filter(Boolean) }; Object.keys(LEANS).forEach((k) => { c.mind.v[k] = (v[k] || 0) * 1.6 + (w[k] || 0) * 0.9; }); if ((c.kills || 0) > 3) c.mind.v.kind -= Math.min(3, Math.log2(c.kills)); }
  /* a temperament that shows later moves them once, when it does */
  tempers(c).forEach((t) => { if (c.mind.seed.includes(t.id)) return; c.mind.seed.push(t.id); if (t.from === "mind") return; Object.entries(leanOf({ temper: t.id })).forEach(([k, n]) => { c.mind.v[k] = clamp((c.mind.v[k] || 0) + n * 1.2); }); });
  return c.mind;
}
const clamp = (n) => Math.max(-10, Math.min(10, Math.round(n * 10) / 10));
export const leaning = (c) => mind(c).v;
export function moved(c, k, n, why) {
  if (!LEANS[k] || !n || c.watching || (c.age || 0) < 4) return 0; const M = mind(c); if (!M.sum || M.sum.y !== c.year) M.sum = { y: c.year }; const had = M.sum[k] || 0, now = Math.max(-YEAR, Math.min(YEAR, had + n)), by = Math.round((now - had) * 10) / 10; M.sum[k] = now; if (!by) return 0;
  M.v[k] = clamp((M.v[k] || 0) + by); const last = why && M.log.find((x) => x.k === k && x.t === why && x.y === c.year); if (last) last.n = Math.round((last.n + by) * 10) / 10; else if (why) { M.log.push({ y: c.year, k, n: by, t: why }); if (M.log.length > KEEP) M.log.splice(0, M.log.length - KEEP); } return by;
}
export function shift(c, by, why) { const M = mind(c); Object.entries(by).forEach(([k, n]) => { if (!LEANS[k]) return; const was = M.v[k] || 0; M.v[k] = clamp(was + n); M.log.push({ y: c.year, k, n: Math.round((M.v[k] - was) * 10) / 10, t: why }); }); if (M.log.length > KEEP) M.log.splice(0, M.log.length - KEEP); M.shiftY = c.year; }
export const wordOf = (k, all) => { const x = wordIn(all, k), a = Math.abs((all || {})[k] || 0); return x.even ? x.w : (a < 4 ? "a little " : a < 7.5 ? "" : "very ") + x.w; };
/* how far somebody's leanings agree with a temperament: about 5 is somebody like that */
export const agree = (v, temper) => { const L = TEMPER_LEAN[temper] || {}, s = Object.values(L).reduce((a, n) => a + Math.abs(n), 0); return s ? Object.entries(L).reduce((a, [k, n]) => a + n * ((v || {})[k] || 0), 0) / s : 0; };
export const near = (c, temper) => !!TEMPER_LEAN[temper] && agree(leaning(c), temper) >= 4.6;
/* how well somebody else gets on with the person you have become: about -3 to 3 */
export const chimes = (c, lean) => { const v = leaning(c); return Math.round((Object.entries(lean || {}).reduce((a, [k, n]) => a + n * Math.max(-1, Math.min(1, (v[k] || 0) / 5)), 0)) * 10) / 10; };
