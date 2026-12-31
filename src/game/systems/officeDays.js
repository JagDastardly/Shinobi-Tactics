/* The days of somebody who has an office (data/officeDays.js): about one in three years, and never two at once.
     apply(c, L, l, s)     does what a list says, [["unrest", -8], ["t", 6]], and gives back the sentence that tells it
     noteOf(c, l, s)       the same list as a note under a button, before anybody presses it
     words(c, s, t)        a text with everybody's name in it
     dayFor(c, of)         one day of an office that fits this life now: { k, s }, or null
   Whoever has the office is "you", and everybody else in a day is somebody else. FIND makes sure of it: the Kage who asks a daimyo for money is never the player */
import { P, cl, money, pick, roll, rr } from "../core/helpers.js";
import { leads } from "../core/leads.js";
import { leanOf } from "../core/lean.js";
import { folkOf } from "../core/clanfolk.js";
import { firstName } from "../core/text.js";
import { OFFICE_DAYS } from "../data/officeDays.js";
import { COURTIERS } from "../data/court.js";
import { isWoman } from "../data/looks.js";
import { eraOf, newsItem } from "../data/shinobi.js";
import { VILLAGES } from "../data/villages.js";
import { chron } from "../world/chronicle.js";
import { fighting, leaderOf, pairsOf, press } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { landAt, landOf } from "../world/lands.js";
import { remember } from "../world/memory.js";
import { bond } from "./arcs.js";
import { ensureCourt, rulerOf } from "./daimyoCourt.js";
import { officesOf } from "./offices.js";
import { everyPeer, jot, living } from "./peers.js";
import { ask, onYear, provide } from "./registry.js";
import { odds, oddsWord, personOf, queueScene, sceneSource, tryOdds } from "./scenes.js";

const F = (n) => firstName(n || ""), up = (t) => t.charAt(0).toUpperCase() + t.slice(1), list = (l) => (l.length < 2 ? l[0] || "" : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
const homeV = (c) => (c.daimyoSeat && c.daimyoSeat.vid) || c.village, court = (c) => (c.court || {}).folk || {}, kageOf = (c, v) => eraOf(c).kage || (VILLAGES.find((q) => q.id === v) || {}).kage || "Kage";
/* somebody of the village whom you know, and who is free to do things */
const near = (c, least, f) => everyPeer(c).filter((p) => living(p) && p.name && !p.st && !p.rogue && !p.id && (p.vid || c.village) === homeV(c) && (p.rel === undefined ? 50 : p.rel) >= least && (!f || f(p)));
const other = (c) => { const l = pairsOf(c, homeV(c)); return l.length ? pick(l.slice(0, 3)).v.id : null; };
const kage = (c, v) => { const l = leaderOf(c, v || c.village); return l && !l.me && l.n !== c.name ? l.n : null; };

/* ---------- who or what a day needs ---------- */
const FIND = {
  kage: (c) => { const n = kage(c, homeV(c)); return n ? { n } : null; },
  poor: (c) => { const l = landAt(c, homeV(c)); return l && (l.prosper < 58 || l.shortage) ? {} : null; },
  heir: (c) => (court(c).h && c.daimyoSeat ? { how: c.daimyoSeat.how === "seized" ? "then you took the country by force" : "then the court chose you instead" } : null),
  match: (c) => { const h = court(c).h, v = other(c), o = v && (c.daimyo || {})[v]; return h && !h.wed && (h.age || 20) >= 18 && o && o.name && o.name !== c.name && !fighting(c, homeV(c), v) ? { vid: v, o: o.name, g: o.g } : null; },
  angry: (c) => { if ((c.daimyoSeat || {}).unrest < 52) return null; const x = Object.entries(court(c)).sort((a, b) => (a[1].trust || 0) - (b[1].trust || 0))[0]; return x ? { x: x[0], flag: roll(x[1].trust < 22 ? 72 : x[1].trust < 40 ? 46 : 18) ? 1 : 0 } : null; },
  chosen: () => null, /* comes by itself, when a village has somebody new: chosen() below */
  old: (c) => { const p = pick((c.team || []).filter((q) => living(q) && (q.rel || 0) >= 50 && (q.age || c.age) >= 16 && !q.rogue).concat(near(c, 52))); return p ? { name: p.name } : null; },
  war: (c) => { const v = homeV(c), w = pairsOf(c, v).find((q) => fighting(c, v, q.v.id)), n = kage(c, v), o = w && (c.daimyo || {})[w.v.id]; return w && n && o && o.name !== c.name ? { vid: w.v.id, n, o: o.name } : null; },
  ruler: (c) => { const n = rulerOf(c); return n && n !== c.name ? { n, g: (c.daimyo[c.village] || {}).g } : null; },
  watched: (c) => { const p = pick(near(c, 42, (q) => (q.rank || 0) >= 2 && (c.year - (q.b || 0) >= 17 || q.age >= 17))), v = other(c); return p && v ? { name: p.name, vid: v, why: pick(["an old friend from the Chunin Exams", "a smith who is making {him} a blade", "somebody who teaches {him} how seals work"]), flag: (p.rel || 50) < 78 && roll(leanOf({ temper: p.temper }).trust > 0 ? 9 : 24) ? 1 : 0 } : null; },
  fallen: (c) => { const p = pick(everyPeer(c).filter((q) => !living(q) && q.diedY === c.year && !q.rogue && (q.vid || c.village) === c.village && (q.rank || 0) >= 2)); return p ? { d: p.name, dg: p.g } : null; },
  jonin: (c) => { const p = pick(near(c, 20, (q) => q.rank === 4 && c.year - (q.b || 0) >= 24)); return p ? { name: p.name } : null; },
  two: (c) => { const l = near(c, 25, (q) => (q.rank || 0) >= 3), a = pick(l), b = pick(l.filter((q) => q !== a)); return a && b ? { name: a.name, o: b.name } : null; },
  tired: (c) => { const p = pick(near(c, 30, (q) => (q.rank || 0) >= 3)); return p ? { name: p.name } : null; },
  plan: (c) => { const n = kage(c), v = other(c); return n && v ? { n, vid: v } : null; },
  close: (c) => { const p = pick(near(c, 50, (q) => (q.rank || 0) >= 2)); return p ? { name: p.name } : null; },
  young: (c) => { const at = (q) => (typeof q.b === "number" ? c.year - q.b : q.age || 30), p = pick(near(c, 30).concat(folkOf(c).filter((q) => q.shin !== 0 && (q.rel || 0) >= 30)).filter((q) => (q.rank || 0) >= 3 && at(q) >= 16 && at(q) <= 27 && q.rel !== undefined)); return p ? { name: p.name } : null; },
  order: (c) => { const n = kage(c), v = other(c); return n && v ? { n, vid: v } : null; },
};

/* ---------- names in a text ---------- */
const three = (n, g) => ((g || (isWoman(n || "") ? "f" : "m")) === "f" ? ["she", "her", "her"] : ["he", "him", "his"]);
export function words(c, s, t0) {
  const ct = court(c), v = homeV(c), nm = (k) => F((ct[k] || {}).name) || (COURTIERS[k] || {}).n || "", code = ((c.anbu || {}).code || "fox").toLowerCase(), M = { n: s.n, N: F(s.n), o: s.o, O: F(s.o), d: s.d, D: F(s.d), a: s.as || s.name, A: F(s.name), H: vName2(v), V: s.vid ? vName2(s.vid) : "", L: landOf(v), K: s.vid ? landOf(s.vid) : "", W: kageOf(c, v), x: s.x ? nm(s.x) : "", how: s.how, why: s.why, beast: (/^[aeiou]/.test(code) ? "an " : "a ") + code };
  let t = String(t0 || ""); if (t.includes("{why}")) t = t.replace("{why}", s.why || ""); [["o", s.o], ["n", s.n]].forEach(([k, n]) => { const w = three(n, k === "n" ? s.g : null); t = t.replace(new RegExp("\\{" + k + "(he|him|his)\\}", "g"), (m, q) => w[["he", "him", "his"].indexOf(q)]); });
  t = t.replace(/\{([tchmp])\}/g, (m, k) => nm(k)).replace(/\{(\w+)\}/g, (m, k) => (M[k] === undefined ? m : M[k])); return t.replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase());
}

/* ---------- what an answer does ---------- */
const calm = (c, v, n) => { if (c.world && c.world.stability) c.world.stability[v] = cl((c.world.stability[v] || 50) + n); };
/* key: [what it changes, the note under a button, the sentence afterward]. A note or a sentence that is empty is left out */
const DOES = {
  money: [(c, n) => { c.ryo = Math.max(0, (c.ryo || 0) + n); }, (c, n) => (n < 0 ? "Costs " + money(-n) : "+" + money(n)), (c, n) => (n < 0 ? "It cost you " + money(-n) + "." : "It has brought you " + money(n) + ".")],
  treas: [(c, n) => { if (c.vil) c.vil.treasury = Math.max(0, (c.vil.treasury || 0) + n); }, (c, n) => (n < 0 ? money(-n) + " from the treasury" : money(n) + " for the treasury"), (c, n) => (n < 0 ? "The treasury has " + money(-n) + " less." : "The treasury has " + money(n) + " more.")],
  unrest: [(c, n) => { if (c.daimyoSeat) c.daimyoSeat.unrest = cl((c.daimyoSeat.unrest || 20) + n); }, (c, n) => (n < 0 ? "People will be happier with you" : "People will be angry with you"), (c, n) => (n <= -10 ? "People in the country are much less angry with you." : n < 0 ? "People in the country are a little less angry with you." : n >= 10 ? "Many people in the country are angry with you for it." : "Some people in the country are angry with you for it.")],
  tax: [(c, n) => { if (c.daimyoSeat) c.daimyoSeat.tax = Math.max(0, Math.min(3, (c.daimyoSeat.tax || 0) + n)); }, () => "You earn less every year", () => ""],
  stand: [(c, n) => { c.standing = cl((c.standing || 0) + n); }, (c, n) => "Standing " + (n > 0 ? "+" : "−") + Math.abs(n), (c, n) => (n > 0 ? "Your standing has improved." : "Your standing has suffered.")],
  health: [(c, n) => { c.health = cl((c.health || 0) + n, 5); }, (c, n) => "−" + Math.abs(n) + " health", (c, n) => "−" + Math.abs(n) + " health."],
  village: [(c, n) => calm(c, homeV(c), n), (c, n) => vName2(homeV(c)) + (n > 0 ? " will like it" : " will not like it"), (c, n) => vName2(homeV(c)) + (n > 0 ? " trusts you more." : " trusts you less.")],
  prosper: [(c, n) => { const l = landAt(c, homeV(c)); if (l) l.prosper = cl((l.prosper || 50) + n); }, (c, n) => (n > 0 ? "The country gets a little richer" : "The country gets a little poorer"), (c, n) => (n > 0 ? "The country is a little richer for it." : "The country is a little poorer for it.")],
  morale: [(c, n) => { if (c.vil) c.vil.morale = cl((c.vil.morale || 50) + n); }, (c, n) => (n > 0 ? "People in the village will be happier" : "People in the village will be less happy"), (c, n) => (n > 0 ? "People in the village are happier." : "People in the village are less happy.")],
  defense: [(c, n) => { if (c.vil) c.vil.defense = cl((c.vil.defense || 50) + n); }, () => "", () => "The walls have to be guarded in another way now, and are weaker until then."],
  front: [(c, n) => { if (c.war) c.war.momentum = cl((c.war.momentum || 50) + n); }, () => "", () => ""],
  press: [(c, n, s) => { if (s.vid) press(c, homeV(c), s.vid, n, n < 0 ? "the two countries have made an agreement" : "somebody from " + vName2(homeV(c)) + " had gone too far", { by: c.name, keep: 1 }); }, (c, n, s) => vName2(s.vid) + (n < 0 ? " will like your village more" : " will be angry with your village"), (c, n, s) => vName2(s.vid) + (n < 0 ? " gets on better with your village now." : " is angrier with your village than before.")],
  dark: [(c, n) => { c.darkDeeds = (c.darkDeeds || 0) + n; }, () => "Nobody may ever hear of it", () => ""],
  rel: [(c, n, s) => { const p = personOf(c, s.name); if (p) { bond(p, n); remember(c, p.name, s.mem || "What you decided", n > 0 ? 6 : -6); } }, (c, n, s) => F(s.name) + (n > 0 ? " will like you more" : " may be angry with you"), () => ""],
  rel2: [(c, n, s) => { const p = personOf(c, s.o); if (p) { bond(p, n); remember(c, p.name, s.mem || "What you decided", n > 0 ? 6 : -6); } }, (c, n, s) => F(s.o) + (n > 0 ? " will like you more" : " may be angry with you"), () => ""],
  xt: [(c, n, s) => { const f = court(c)[s.x]; if (f) f.trust = cl((f.trust || 0) + n); }, (c, n, s) => F((court(c)[s.x] || {}).name) + (n > 0 ? " will trust you more" : " will not forgive you"), (c, n, s) => F((court(c)[s.x] || {}).name) + (n > 0 ? " trusts you more now." : " will not forgive you for it soon.")],
  do: [(c, n, s) => DO[n] && DO[n](c, s), () => "", () => ""],
};
const COURT = Object.keys(COURTIERS);
/* things that happen to people */
const DO = {
  /* whoever was behind it has to leave the court, and somebody else gets the post */
  jail: (c, s) => { const ct = c.court; if (!ct || !ct.folk || !ct.folk[s.x]) return; const was = ct.folk[s.x].name; delete ct.folk[s.x]; ensureCourt(c, null); chron(c, { cat: "villages", line: c.name, txt: was + ", " + (COURTIERS[s.x].n || "").toLowerCase() + " of the " + landOf(homeV(c)) + ", is caught in a plot against the daimyo." }); },
  wed: (c, s) => { const h = court(c).h; if (h) { h.wed = c.year; h.wedTo = s.vid; } newsItem(c, "The heir of the " + landOf(homeV(c)) + " has married into the family of " + s.o + ", the daimyo of the " + landOf(s.vid) + ".", "THE COURTS", true); },
  /* the village has to take somebody else, and the one it had chosen goes back */
  seat: (c, s) => {
    const v = homeV(c), ln = c.line && c.line[v]; if (!ln || !ln.current || ln.current.player) return; const p = everyPeer(c).find((q) => q.name === s.o); ln.past.push({ ...ln.current, to: c.year, left: "was not confirmed by the daimyo" }); ln.current = { id: null, name: s.o, from: c.year, term: rr(12, 22), player: false, installed: true };
    c.kages[v] = { named: null, name: s.o, title: (c.kages[v] || {}).title || kageOf(c, v) }; if (p) { p.rank = 6; jot(c, p, "became " + kageOf(c, v) + ", because the daimyo wanted it", "rank"); } if (c.daimyoSeat) c.daimyoSeat.kage = s.o; newsItem(c, s.o + " leads " + vName2(v) + " now, by order of the daimyo of the " + landOf(v) + ".", "THE COURTS", true); },
  flee: (c, s) => { const p = everyPeer(c).find((q) => q.name === s.name); if (!p) return; p.st = "rogue"; p.rogue = true; p.stY = c.year; jot(c, p, "left " + vName2(c.village) + " with the plans of the walls", "rogue"); chron(c, { cat: "people", line: c.name, txt: p.name + " leaves " + vName2(c.village) + " with the plans of the walls." }); },
  hurt: (c, s) => { const p = everyPeer(c).find((q) => q.name === s.name); if (p) jot(c, p, "came home from a mission with a broken arm", "hurt"); },
};
const likes = (c, l) => { const g = l.filter(([k, n]) => COURT.includes(k) && n > 0).map(([k]) => F((court(c)[k] || {}).name)).filter(Boolean), x = l.filter(([k, n]) => COURT.includes(k) && n < 0).map(([k]) => F((court(c)[k] || {}).name)).filter(Boolean); return { g, x }; };
export function apply(c, L, l, s) {
  const x = s || {}, said = []; l.forEach(([k, n]) => { if (COURT.includes(k)) { const f = court(c)[k]; if (f) f.trust = cl((f.trust || 0) + n); } });
  const w = likes(c, l); l.forEach(([k, n]) => { const D = DOES[k]; if (!D) return; D[0](c, n, x); const t = D[2](c, n, x); if (t) said.push(t); });
  if (w.g.length || w.x.length) said.push(w.g.length ? list(w.g) + (w.g.length > 1 ? " think" : " thinks") + " better of you for it" + (w.x.length ? ", and " + list(w.x) + (w.x.length > 1 ? " do not" : " does not") : "") + "." : list(w.x) + (w.x.length > 1 ? " do" : " does") + " not like it.");
  return said.join(" ");
}
export function noteOf(c, l, s) {
  const w = likes(c, l), o = l.map(([k, n]) => (DOES[k] ? DOES[k][1](c, n, s || {}) : "")).filter(Boolean); if (w.g.length || w.x.length) o.push(w.g.length ? list(w.g) + (w.g.length > 1 ? " like" : " likes") + " it" + (w.x.length ? ", and " + list(w.x) + (w.x.length > 1 ? " do not" : " does not") : "") : list(w.x) + (w.x.length > 1 ? " do" : " does") + " not like it"); return o.map((t) => up(t) + ".").join(" ");
}

/* "If it works: people will be happier with you". A name, a sum and a number stay as they are */
const keep = (t, low) => (/^(People|Nobody|You|Costs|Standing)\b/.test(t) ? low(t) : t);
/* ---------- a day as a scene ---------- */
const HEAD = { lord: "IN YOUR HALL", case: "A DAY IN COURT", kage: "IN YOUR OFFICE", head: "THE COMMAND OF THE JONIN", mask: "ANBU" }, HAS = { lord: "daimyo", case: "daimyo", kage: "kage", head: "head", mask: "anbu" };
export const inOffice = (c, of) => { const o = HAS[of]; return !!o && officesOf(c).includes(o) && (of !== "mask" || !!(c.anbu.captain || c.anbu.commander)) && (of !== "kage" || (leads(c) && !!c.vil && !eraOf(c).hideVillages)); };
const days = Object.fromEntries(OFFICE_DAYS.map((d) => ["od:" + d.k, d]));
sceneSource((key) => {
  const d = days[key]; if (!d) return null; const who = d.t.includes("{A}") || d.t.includes("{a}") || d.d.includes("{a}");
  return { who: who ? undefined : false, ok: (c, s) => inOffice(c, d.of) && s.n !== c.name && s.o !== c.name && s.name !== c.name, head: HEAD[d.of], t: (c, s) => words(c, s, d.t), d: (c, s) => words(c, s, d.d), line: (c, s) => (s.x ? d.pic.replace("{x}", s.x) : d.pic), a: (c, s) => d.a.map((a) => {
    const m = a.how ? a.how.split(" ") : null, o = !m ? null : m[0] === "chance" ? +m[1] : m[0] === "flag" ? null : odds(c, m[0], +m[1], 0), all = a.fx.length > 1 ? a.both.concat(a.fx[0].filter(([k, n]) => ["money", "health", "treas"].includes(k) && n < 0 && a.fx[1].some(([q]) => q === k))) : a.both.concat(a.fx[0]), n = noteOf(c, all, s), cost = -(a.both.concat(a.fx[0]).find(([k, q]) => k === "money" && q < 0) || [0, 0])[1], tr = -(a.both.concat(a.fx[0]).find(([k, q]) => k === "treas" && q < 0) || [0, 0])[1];
    const lessOf = (l) => l.filter(([k, q]) => !(q < 0 && ["money", "health", "treas"].includes(k) && all.some(([z]) => z === k))), if1 = m && m[0] !== "flag" ? [noteOf(c, lessOf(a.fx[0]), s), noteOf(c, lessOf(a.fx[1] || []), s)] : null, low = (x) => x.charAt(0).toLowerCase() + x.slice(1);
    return { t: words(c, s, a.t), s: [o === null ? (m ? words(c, s, m.slice(1).join(" ")) : "") : up(oddsWord(o)) + ".", n, if1 && if1[0] ? "If it works: " + keep(if1[0], low) : "", if1 && if1[1] ? "If not: " + keep(if1[1], low) : ""].filter(Boolean).join(" "), lean: a.lean, can: !(cost > 0 && (c.ryo || 0) < cost) && !(tr > 0 && !a.how && c.vil && (c.vil.treasury || 0) < tr), e: (c2, L) => {
      const i = !m ? 0 : m[0] === "flag" ? (s.flag ? 0 : 1) : tryOdds(o) ? 0 : 1, r = a.r[i] || a.r[0], s2 = { ...s, mem: MEM[d.k] || "What you decided" }, txt = words(c2, s, r.t), after = apply(c2, L, a.both.concat(a.fx[i] || a.fx[0]), s2); P(L, own(c2, s, txt), r.k); if (after) P(L, after, "n"); } }; }) };
});
/* {he} and {his} belong to whoever the day is about. The window does the same with the question itself (systems/scenes.js) */
const own = (c, s, t) => { const p = s.name ? personOf(c, s.name) : null, w = three(s.name, p && (p.g || p.gender)); return t.replace(/\{(he|him|his|He|His|Him)\}/g, (m, k) => { const q = w[["he", "him", "his"].indexOf(k.toLowerCase())]; return k[0] === "H" ? up(q) : q; }); };
/* what somebody remembers of it */
const MEM = { "lord:friend": "You were the daimyo, and I came to see you", "kage:night": "ANBU had seen me at the river, and it was up to you what to do about it", "head:team": "You wanted me to teach three Genin", "head:two": "Two of us told different stories about one night, and you had to decide", "head:rest": "I had been away for nine months, and you had to decide whether I go again", "mask:friend": "Somebody was watching me for a month", "mask:new": "You were on the roof after my first mission for ANBU" };

const REST = 9;
export function dayFor(c, of, only) {
  const had = c.offDays || {}, l = OFFICE_DAYS.filter((d) => d.of === of && (!only || d.k === only) && (only || had[d.k] === undefined || c.year - had[d.k] >= REST)).sort(() => Math.random() - 0.5);
  for (const d of l) { const s = d.find ? (FIND[d.find] ? FIND[d.find](c) : null) : {}; if (s) return { k: "od:" + d.k, s, d }; } return null;
}
/* only: the key of the one day that it has to be */
export function openDay(c, of, only) { if (!inOffice(c, of)) return false; if (of === "lord" || of === "case") ensureCourt(c, null); const x = dayFor(c, of, only); if (!x || !queueScene(c, x.k, x.s.name ? { ...x.s, as: ask("calledAs", c, x.s.name) } : x.s)) return false; c.offDays = { ...(c.offDays || {}), [x.d.k]: c.year }; return true; }
/* the village of a daimyo has somebody new, and nobody can lead it without a signature */
function chosen(c) {
  const ds = c.daimyoSeat; if (!ds) return false; const v = ds.vid || c.village, n = ((c.kages || {})[v] || {}).name; if (!n) return false; const was = ds.kage; ds.kage = n; if (!was || was === n || n === c.name) return false;
  const l = near(c, 0, (p) => (p.rank || 0) >= 4 && p.name !== n && c.year - (p.b || 0) >= 24).sort((a, b) => (b.pw || 0) - (a.pw || 0)), o = l[0] ? l[0].name : (((c.notable || {})[v] || []).find((q) => q && q.name && q.alive !== false && q.name !== n) || {}).name; if (!o) return false; ensureCourt(c, null); return queueScene(c, "od:lord:seat", { n, o });
}
onYear("office days", (c) => {
  if (c.watching || c.alive === false || c.rogue) return; if (chosen(c) || (c.scenes || []).length) return; const of = ["lord", "kage", "head", "mask"].find((k) => inOffice(c, k)); if (!of || c.year - ((c.offDays || {}).last || -9) < 2 || !roll(of === "lord" ? 46 : 36)) return; if (openDay(c, of)) c.offDays.last = c.year;
});
provide("officeDay", openDay);
