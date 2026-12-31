/* What the world calls somebody who has left their village and is dangerous enough to be talked about: A Rank and above (core/grades.js, tierOf). The deeds and the names are in data/bynames.js.
     big(lvl)          A Rank or above. Only for them are there large cutscenes, a name, and stages in a fight with a shot of their own
     nameOf(c, p)      { n: "the Mask Collector", why: "keeps the masks of six hunter-nin", y } or null. Kept on the person: p.by, and older ones in p.byOld
     called(c, p)      "Goro Mori, the Mask Collector", or only the name
     deedsOf(p)        what they have done, the newest first: [{ k, y, pl, num, v }]
     deedText(c, p, d) as a sentence without the subject        seenOf(c, p)   what you see of it when they stand in front of you
     softer(p)         how much what they did speaks for them: added to the odds of talking to them
   Every year some of them do something new (onYear). It is in the news, their price rises, and sometimes people find a new name for it.
   Your own names, if you have left as well: ownNames, asked by powers/arts.js, checkEpithet */
import { DEEDS, OF_CLAN, OF_SPIKE, OF_YOU } from "../data/bynames.js";
import { SPIKES } from "../data/spikes.js";
import { kindOf } from "../data/runFaces.js";
import { VILLAGES } from "../data/villages.js";
import { newsItem } from "../data/shinobi.js";
import { isWoman } from "../data/looks.js";
import { tierOf } from "../core/grades.js";
import { PLACES, placeOf } from "../core/facts.js";
import { power, roll, rr } from "../core/helpers.js";
import { early } from "../core/oldwords.js";
import { hasDied } from "../core/records.js";
import { firstName } from "../core/text.js";
import { villageExists } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { cruelTo } from "../data/runFaces.js";
import { heartOf } from "./feelings.js";
import { everyPeer, jot, leanP, living } from "./peers.js";
import { ask, onYear, provide } from "./registry.js";

const D = Object.fromEntries(DEEDS.map((d) => [d.k, d])), NUM = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const words = (n) => NUM[n] || (n < 100 ? ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"][Math.floor(n / 10)] + (n % 10 ? "-" + NUM[n % 10] : "") : String(n)), up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const hash = (t) => { let h = 5; for (const x of String(t)) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h; };
export const big = (lvl) => ["A", "S"].includes(tierOf(lvl || 0));
const lvlOfP = (p) => Math.max(p.lvl || 0, p.pw || 0), woman = (p) => (p.g || p.gender ? (p.g || p.gender) === "f" : isWoman(p.name)), clanOf = (p) => p.clan || String(p.name || "").split(" ").pop();
const FIVE = ["konoha", "suna", "kiri", "kumo", "iwa"];
const kindP = (c, p) => { const h = heartOf(c, p, 0); return kindOf({ ...h, cruel: cruelTo(c, p, leanP({ temper: h.temper })) || (!p.temper && hash(p.name) % 5 === 0) }); };
const factsOf = (c, p) => { const h = heartOf(c, p, 0); return { kind: kindP(c, p), temper: p.temper || h.temper, lvl: lvlOfP(p), nature: p.nature || (p.fights || {}).nature || ["Fire", "Water", "Earth", "Wind", "Lightning"][hash(p.name + "n") % 5] }; };
/* a place that can stand in a name: "the Salt Road", but not "the quarry at Doto" */
const short = (pl) => { const w = String(pl || "").replace(/^the /, "").split(" "); return w.length <= 2 && !/\b(at|on)\b/.test(pl) ? (/^the /.test(pl) ? "the " : "") + w.map(up).join(" ") : null; };
const nearBy = (vid) => { const l = (PLACES[vid] || PLACES.konoha).filter(short); return l[Math.floor(Math.random() * l.length)]; };
const sameThing = (t, pl) => String(pl).toLowerCase().split(/\W+/).some((w) => w.length > 3 && new RegExp("\\b" + w + "\\b", "i").test(String(t).replace(/\{\w+\}/g, "")));
const fill = (c, p, d, t) => { const w = woman(p); return early(c, String(t || "").replace(/\{(\w+)\}/g, (m, k) => ({ /* a mill near the old mill, a bridge near the long bridge: then it is the border */ pl: d.pl && !(k === "pl" && sameThing(t, d.pl)) ? d.pl : "the border", num: words(d.num || 3), Num: up(words(d.num || 3)), V: d.v ? vName2(d.v) : "another village", home: p.vid ? vName2(p.vid) : "the border", me: c.name, they: w ? "she" : "he", They: w ? "She" : "He", them: w ? "her" : "him", their: w ? "her" : "his" }[k] || m))); };
export const deedsOf = (p) => ((p || {}).deeds || []).filter((d) => D[d.k]).slice().sort((a, b) => b.y - a.y);
export const deedText = (c, p, d) => fill(c, p, d, D[d.k].t);
export const softer = (p) => Math.max(-12, Math.min(14, deedsOf(p).reduce((a, d) => a + (D[d.k].kind || 0) * 5, 0)));
export const seenOf = (c, p) => { const d = deedsOf(p).filter((q) => D[q.k].seen).sort((a, b) => D[b.k].z - D[a.k].z)[0]; return d ? fill(c, p, d, D[d.k].seen) : ""; };

/* one more thing that they have done. o: { y, k } */
function act(c, p, y) {
  const x = factsOf(c, p), had = (p.deeds || []).map((d) => d.k), l = DEEDS.filter((d) => !d.first && !had.includes(d.k) && (!d.lvl || x.lvl >= d.lvl) && (!d.after || had.length >= d.after) && (!d.five || FIVE.some((v) => v !== p.vid && villageExists(c, v))) && (!d.el || d.el === x.nature)).map((d) => [d, d.w(x) * (d.kind === 1 && x.kind === "cruel" ? 0 : d.kind === -1 && x.kind === "warm" ? 0.12 : 1)]).filter(([, w]) => w > 0); if (!l.length) return null;
  let t = Math.random() * l.reduce((a, [, w]) => a + w, 0); const d = (l.find(([, w]) => (t -= w) <= 0) || l[0])[0], land = VILLAGES.filter((v) => villageExists(c, v.id)), far = land.filter((v) => v.id !== p.vid && (!d.five || FIVE.includes(v.id))), v = (far.length ? far : land)[Math.floor(Math.random() * Math.max(1, (far.length ? far : land).length))] || { id: "konoha" };
  const e = { k: d.k, y, v: v.id, pl: nearBy(roll(60) && p.vid ? p.vid : v.id), num: d.k === "blades" ? rr(12, 40) : rr(3, 9) }; (p.deeds = p.deeds || []).push(e); return e;
}
/* what people could call them, and how much speaks for it */
export function choices(c, p) {
  const x = factsOf(c, p), out = [], seed = hash(p.name); deedsOf(p).forEach((d, i) => { const E = D[d.k], pool = (E.by[x.kind] || E.by.all).filter((n) => !/\{pl\}/.test(n) || (short(d.pl) && !short(d.pl).split(" ").some((w) => w.length > 3 && n.includes(w)))); if (!pool.length) return; const n = pool[(seed + i) % pool.length].replace("{pl}", short(d.pl) || ""); out.push({ n: fill(c, p, d, n), why: fill(c, p, d, E.as), z: E.z, k: d.k }); });
  if (p.sp && OF_SPIKE[p.sp.k]) { const [n, why] = OF_SPIKE[p.sp.k]; out.push({ n: fill(c, p, {}, n), why: fill(c, p, {}, why), z: 2.3, k: "spike" }); } const cl2 = OF_CLAN[clanOf(p)]; if (cl2) out.push({ n: fill(c, p, {}, cl2[0]), why: fill(c, p, {}, cl2[1]), z: 2.5, k: "clan" });
  const mine = (k) => { const [n, why, z] = OF_YOU[k]; out.push({ n: fill(c, p, {}, n), why: fill(c, p, {}, why), z, k }); }; if ((c.rank || 0) >= 4) { if (p.pupil) mine("pupil"); if (c.sensei && c.sensei.name === p.name) mine("sensei"); if (p.rv && (p.rv.l || 0) > (p.rv.w || 0)) mine("beat"); if (p.scar) mine("scar"); }
  return out.filter((q) => q.n && !/\{/.test(q.n)).map((q) => ({ ...q, z: q.z + (hash(p.name + q.k) % 10) / 10 })).sort((a, b) => b.z - a.z);
}
const all = (c) => [...new Set([].concat(c.wantedL || [], c.strays || [], c.foes || [], everyPeer(c), c.gone || []))].filter((p) => p && p.name && !p.id && (p.rogue || (c.wantedL || []).includes(p)) && living(p) && !["held", "down"].includes(p.st)), taken = (c, p) => all(c).filter((q) => q !== p && q.by).map((q) => q.by.n);
function name(c, p) { const no = taken(c, p); let l = choices(c, p).filter((q) => !no.includes(q.n)); /* somebody else has that name already: they are known for something else as well */ for (let i = 0; i < 4 && !l.length && !p.by && act(c, p, c.year); i++) l = choices(c, p).filter((q) => !no.includes(q.n)); const best = l[0] || (p.by ? null : choices(c, p)[0]); if (!best) return p.by || null; if (p.by && best.n !== p.by.n && best.z < (p.by.z || 0) + 0.7) return p.by; if (p.by && best.n === p.by.n) return p.by; if (p.by) (p.byOld = p.byOld || []).push(p.by.n); p.by = { n: best.n, why: best.why, z: best.z, k: best.k, y: c.year }; return p.by; }
export function nameOf(c, p) {
  if (!p || p.id || !p.name) return null; const lvl = lvlOfP(p); if (p.by) return p.by; if (!big(lvl) || !(p.rogue || (c.wantedL || []).includes(p))) return null;
  const since = (p.left > 100 && p.left) || p.y || (p.sp || {}).y || c.year - 1; if (p.d0 && !(p.deeds || []).length) (p.deeds = p.deeds || []).push({ ...p.d0 }); for (let i = (p.deeds || []).filter((d) => !D[d.k] || !D[d.k].first).length; i < (tierOf(lvl) === "S" ? 2 : 1); i++) act(c, p, Math.max(since, c.year - rr(0, 3))); return name(c, p);
}
export const joined = (n, by) => (!by ? n : /^(of|from|who) /.test(by) ? n + " " + by : n + ", " + by);
export const called = (c, p) => joined(p.name, (nameOf(c, p) || {}).n);
/* once a year */
export function namesYear(c) {
  let told = 0; all(c).filter((p) => big(lvlOfP(p)) && !hasDied(c, p.name)).forEach((p) => { /* the same person can stand in several lists, and has died if one of them says so */
    const was = p.by ? p.by.n : null; if (!was) { const b = nameOf(c, p); if (b && p.log) jot(c, p, "is called " + b.n + " now", "name"); return; } if (!roll(p.org ? 10 : 20)) return; const d = act(c, p, c.year); if (!d) return; const by = name(c, p), t = deedText(c, p, d); if (p.log) jot(c, p, t, "deed");
    if (told < 2) { told += 1; newsItem(c, joined(p.name, was) + (/^(of|from|who) /.test(was) ? " " : ", ") + t + "." + (by && by.n !== was ? " People have a new name for " + (woman(p) ? "her" : "him") + ": " + by.n + "." : ""), "BINGO BOOK", tierOf(lvlOfP(p)) === "S"); }
  });
}
onYear("bynames", (c) => { if (!c.watching) namesYear(c); });
/* yours. Only what you have really done, and only while you have no village */
export function ownNames(c) {
  if (!c.rogue || !big(power(c))) return []; const out = [], n = c.huntersBeaten || 0, put = (t, why, pri) => out.push({ n: t.replace("{home}", vName2(c.homeland || c.village)), why, pri }), spared = (c.facts || []).filter((f) => f.k === "spared").length;
  if (n >= 3) put(spared >= 3 ? "the Bloodless Blade" : (c.karma || 0) < -25 ? "the Mask Collector" : "the Hunter's Grave", "has beaten " + words(n) + " groups of hunters", 6.6); if (spared >= 5) put("the Sheathed Sword", "has let " + words(spared) + " beaten people go", 6.4);
  const s = c.spike && OF_SPIKE[c.spike.k]; if (s && SPIKES[c.spike.k]) put(s[0], s[1], 6.2); const k = OF_CLAN[c.clan]; if (k && c.wins >= 20) put(k[0], k[1], 5.8); return out;
}
provide("ownNames", ownNames); provide("byname", (c, p) => nameOf(c, p)); provide("bynameOf", (c, n) => { const p = all(c).find((q) => q.name === n); return p ? nameOf(c, p) : null; });
export const shortName = (c, p) => { const b = nameOf(c, p); return b && !/^of /.test(b.n) ? b.n : firstName(p.name); }; void ask; void placeOf;
