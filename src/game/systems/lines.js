/* Which sentence is used for something that happens often. Data is in data/lines/.
     lines(ev, [[id, need, text], ...])   need(f) returns false, or what the text needs; text(f) is the sentence.
     line(c, ev, x)                       the one that fits this life best and has not been used in it, or in the life before,
                                          for ten years. One that has never been said is six times as likely. Falls back on plain(ev), the only kind that may come back sooner
   f has: c, x (whatever the caller passed), and whatever need returned. A more particular line (one with a need) is likelier.
     unlessKage(ev, "id id")              lines that nobody hears who leads the village: a Kage does not stand guard, and nobody writes to the mission desk about one */
import { cap } from "../world/kagelines.js";
import { free } from "../core/leads.js";

const POOL = {}, PLAIN = {}, BELOW = new Set();
export const unlessKage = (ev, ids) => ids.split(" ").forEach((id) => BELOW.add(ev + ":" + id));
export const REST = 10, KEEP = 45;
export function lines(ev, list, plain) { POOL[ev] = (POOL[ev] || []).concat(list.map(([id, n, t, w]) => ({ id: ev + ":" + id, n, t, w: w || (n ? 4 : 1) }))); if (plain) PLAIN[ev] = [].concat(plain); }
export const poolOf = () => POOL;
const put = (t, f) => { const s = typeof t === "function" ? t(f) : t; return cap(String(s)); };
export function line(c, ev, x) {
  const said = (c.said = c.said || {}), l = []; let sum = 0;
  const top = free(c); (POOL[ev] || []).forEach((e) => { if (top && BELOW.has(e.id)) return; if (said[e.id] !== undefined && c.year - said[e.id] < REST) return; let got = null; try { got = e.n ? e.n({ c, x: x || {} }) : {}; } catch (err) { got = null; } if (!got) return; /* what has never been said comes first, and then what is longest ago */
    const w = e.w * (said[e.id] === undefined ? 6 : Math.min(1.5, (c.year - said[e.id]) / 30)); l.push([e, { c, x: x || {}, ...(got === true ? {} : got) }, w]); sum += w; });
  let r = Math.random() * sum; for (const [e, f, w] of l) { r -= w; if (r <= 0) { said[e.id] = c.year; return put(e.t, f); } }
  const p = PLAIN[ev]; if (!p) return ""; c.plain = (c.plain || 0) + 1; return put(p[Math.floor(Math.random() * p.length)], { c, x: x || {} });
}
/* what has been said is remembered by the family, so that an heir does not hear it all again */
export const forget = (c) => { const s = c.said || {}; Object.keys(s).forEach((k) => { if (c.year - s[k] >= KEEP) delete s[k]; }); };
