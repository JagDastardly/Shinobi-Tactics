/* The years as a Genin: once a year, one day with the sensei and the team (data/geninDays.js), with a picture of all of you.
   The sensei writes one line about it: c.reports = [{ y, t, n, k }] (n: the name of the day, k: what you showed most). At the Chunin Exams the sensei reads
   them out, so that these years count (systems/chuninExam.js). Whoever has no sensei or no team has none of these days */
import { P } from "../core/helpers.js";
import { fit, leanOf } from "../core/lean.js";
import { caresOf } from "../core/ethos.js";
import { DAYS, REPORT } from "../data/geninDays.js";
import { eraOf } from "../data/shinobi.js";
import { onYear } from "./registry.js";
import { bond } from "./arcs.js";
import { queueScene, sceneSource } from "./scenes.js";
import { firstName } from "../core/text.js";

const first = (p) => firstName((p || {}).name || ""), mates = (c) => (c.team || []).filter((t) => t.alive !== false).slice(0, 2);
export const canHaveDays = (c) => c.rank === 2 && !c.rogue && !c.akatsuki && c.age <= 24 && !!(c.sensei && c.sensei.alive) && mates(c).length === 2 && !eraOf(c).hideVillages;
const words = (c, t) => { const [a, b] = mates(c); return t.replace(/\{a\}/g, first(a)).replace(/\{b\}/g, first(b)).replace(/\{s\}/g, first(c.sensei)); };
/* which day it is: the first one begins, then the days of the village and those that fit everywhere, and now and then one from elsewhere. None comes twice */
export function dayFor(c, r) {
  const had = (c.reports || []).map((x) => x.id), own = caresOf(c, c.village), left = DAYS.filter((d) => !had.includes(d.id)); if (!had.length) return DAYS[0]; if (!left.length) return null;
  const n = (r === undefined ? Math.random() : r), near = left.filter((d) => own.includes(d.value)), any = left.filter((d) => d.value === "Any"), far = left.filter((d) => d.value !== "Any" && !own.includes(d.value)), l = n < 0.5 && near.length ? near : n < 0.85 && any.length ? any : far.length ? far : near.length ? near : any; return l[Math.floor(((n * 97) % 1) * l.length)];
}
export function report(c, d, a) {
  const [k, n] = Object.entries(a.ask).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]))[0], t = REPORT[k][n > 0 ? 0 : 1]; c.reports = (c.reports || []).concat([{ y: c.year, id: d.id, n: d.t, t, k, ask: a.ask }]).slice(-10); return t;
}
/* what the sensei thinks of these years: 0 to 1, compared with what the village wants to see in a Chunin */
export function senseiShare(c) { const l = (c.reports || []).slice(-6); if (l.length < 2) return null; const L = leanOf({ cares: caresOf(c, c.village) }); const s = l.reduce((a, r) => a + Math.max(-2, Math.min(3, fit(L, r.ask || {}))), 0) / l.length; return Math.max(0, Math.min(1, 0.45 + s * 0.3 + (((c.sensei || {}).rel || 50) - 50) / 250)); }
sceneSource((key) => {
  if (!String(key).startsWith("gy:")) return null; const d = DAYS.find((x) => x.id === key.slice(3)); if (!d) return null;
  return { who: false, ok: canHaveDays, head: "YOUR TEAM", t: d.t, d: (c) => words(c, d.d), scene: d.pic, a: d.a.map((a) => ({ /* whoever will remember it shows it */ felt: ["me " + (a.less ? "ashamed" : "content")].concat(a.who.map((w) => ({ s: a.less ? "sensei guarded" : "sensei content", a: a.less ? "a sad" : "a glad", b: a.less ? "b sad" : "b glad" })[w])).filter(Boolean).join(","), t: (c) => words(c, a.t), e: (c, L) => { const [x, y] = mates(c), by = { s: c.sensei, a: x, b: y }; a.who.forEach((w) => { if (by[w]) bond(by[w], a.less ? -5 : 5); }); P(L, words(c, a.r), "n"); P(L, first(c.sensei) + " wrote in the report: “" + report(c, d, a) + "”", "n"); } })) };
});
onYear("geninDays", (c) => { if (!canHaveDays(c) || (c.scenes || []).length || (c.reports || []).some((r) => r.y === c.year)) return; const d = dayFor(c); if (d) queueScene(c, "gy:" + d.id, {}); });
