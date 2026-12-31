/* Ruling a country (modals/ruling.jsx is the page, data/officeDays.js has the laws and the days in the hall).
     c.daimyoSeat = { land, vid, since, how: "named" or "seized", rn: what they were in the village, years, last: what the country brought in last year,
                      tax: 0 to 3, unrest: 0 to 100, stipend: "generous", "lean" or nothing, army, laws: { id: year }, did: { act: year }, kage: whom the village had when anybody looked last }
     acts(c)        what can be decided this year: [{ id, n, d, now, no, opts: [{ k, t, s, no }] }]
     decide(c, L, id, k)   does it. Everything can be decided once a year
     ruleYear(c, L)        what the country does by itself. It is the only place in which it earns money or loses patience
     mood(n), taxWord(n)   what unrest and taxes are called
   What people think of whoever rules comes from taxes, from how the country is doing, and from what was decided. Nothing of it is a coin that somebody throws */
import { P, cl, money, roll, rr } from "../core/helpers.js";
import { LAWS, WANTS, doesOf } from "../data/officeDays.js";
import { COURTIERS } from "../data/court.js";
import { newsItem } from "../data/shinobi.js";
import { leaderOf, pairsOf, press } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { landAt } from "../world/lands.js";
import { remember } from "../world/memory.js";
import { chron } from "../world/chronicle.js";
import { ensureCourt } from "./daimyoCourt.js";
import { apply, noteOf, openDay, words } from "./officeDays.js";
import { everyPeer, living } from "./peers.js";
import { ask, provide } from "./registry.js";

const S = (c) => c.daimyoSeat, at = (c) => S(c).vid || c.village, un = (c) => (S(c).unrest === undefined ? 20 : S(c).unrest);
export const mood = (n0) => { const n = n0 === undefined ? 20 : n0; return n >= 80 ? "Many people want you gone" : n >= 60 ? "People are angry with you" : n >= 40 ? "People complain about you" : n >= 18 ? "Most people are content" : "People are glad that you rule"; };
export const taxWord = (n) => ["Ordinary", "High", "Very High", "As High as It Gets"][n || 0];
export const RAISE = 400000, KEEP = 40000, MORE = 150000, LESS = 100000;
/* two people of the village who could lead it instead of the one it has */
export function couldLead(c) { const v = at(c), now = ((c.kages || {})[v] || {}).name, l = everyPeer(c).filter((p) => living(p) && !p.st && !p.rogue && !p.id && (p.vid || c.village) === v && (p.rank || 0) >= 4 && p.name !== now && c.year - (p.b || 0) >= 24).map((p) => [p.name, p.pw || 0]).concat(((c.notable || {})[v] || []).filter((p) => p && p.name && p.alive !== false && p.name !== now).map((p) => [p.name, p.lvl || 0])); return l.sort((a, b) => b[1] - a[1]).map(([n]) => n).filter((n, i, a) => a.indexOf(n) === i).slice(0, 2); }
const FX = {
  money: { more: [["village", 7], ["t", -4]], same: [], less: [["village", -8], ["t", 5]] },
  tax: { up: [["tax", 1], ["unrest", 11], ["prosper", -2], ["t", 4], ["m", -4]], down: [["tax", -1], ["unrest", -11], ["prosper", 2], ["m", 4], ["t", -4]] },
  army: { up: [["money", -RAISE], ["c", 9], ["t", -5]], down: [["c", -9], ["t", 4], ["unrest", -3]] },
  kage: () => [["village", -13], ["unrest", 6], ["do", "seat"]],
};
const done = (c, id) => ((S(c).did || {})[id] === c.year ? "You have already decided about it this year" : "");
export function acts(c) {
  const ds = S(c), v = at(c), H = vName2(v), k = leaderOf(c, v), lead = couldLead(c), n = (l) => noteOf(c, l, {}), laws = ds.laws || {}, taken = (id) => (done(c, id) ? done(c, id) : "");
  return [
    { id: "court", n: "Hold Court", d: "For one day you listen to people who want something from you, and you decide about one of them. People like you more for it.", no: taken("court"), opts: [{ k: "go", t: "Open the Doors", s: "" }] },
    { id: "money", n: "The Money for " + H, d: H + " lives on what you pay. " + (ds.stipend === "generous" ? "You pay more than you have to." : ds.stipend === "lean" ? "You pay less than the village needs." : "You pay what it needs.") + " It stays like that until you change it.", now: ds.stipend === "generous" ? "More" : ds.stipend === "lean" ? "Less" : "Ordinary", no: taken("money"), opts: [ds.stipend !== "generous" && { k: "more", t: "Pay More", s: "About " + money(MORE) + " a year. " + n(FX.money.more) }, ds.stipend && { k: "same", t: "Pay the Usual", s: "The village gets what it needs." }, ds.stipend !== "lean" && { k: "less", t: "Pay Less", s: "You keep about " + money(LESS) + " a year. " + n(FX.money.less) }].filter(Boolean) },
    { id: "tax", n: "The Land Tax", d: "Every farmer and every merchant pays it. The country earns about a third more with every step, and people like you less every year for as long as it is high.", now: taxWord(ds.tax), no: taken("tax"), opts: [(ds.tax || 0) < 3 && { k: "up", t: "Raise It", s: n(FX.tax.up.filter(([q]) => q !== "tax")) }, (ds.tax || 0) > 0 && { k: "down", t: "Lower It", s: n(FX.tax.down) }].filter(Boolean) },
    { id: "army", n: "The Samurai", d: "They only obey you, and not a village. They guard the residence, and every other country counts them." + (ds.army ? " Each year they cost you " + money(KEEP * ds.army) + "." : ""), now: ds.army ? (ds.army * 1200).toLocaleString("en-US") : "Only the guards", no: taken("army"), opts: [{ k: "up", t: "Call Up 1,200", s: n(FX.army.up), no: (c.ryo || 0) < RAISE ? "You do not have " + money(RAISE) : "" }, ds.army > 0 && { k: "down", t: "Send 1,200 Home", s: n(FX.army.down) }].filter(Boolean) },
    { id: "law", n: "A New Law", d: "It counts in the whole country, for shinobi as well. You can make one a year, and nobody can take it back.", now: Object.keys(laws).length ? Object.keys(laws).length + (Object.keys(laws).length === 1 ? " law" : " laws") : "", no: taken("law"), opts: Object.entries(LAWS).filter(([id]) => !laws[id]).map(([id, l]) => ({ k: id, t: l.n, s: l.d + " " + noteOf(c, doesOf(l.fx), {}), no: doesOf(l.fx).some(([q, m]) => q === "money" && m < 0 && (c.ryo || 0) < -m) ? "You do not have enough money for it" : "" })) },
    k && !k.me ? { id: "kage", n: "Who Leads " + H, d: k.n + " leads the village. You can put somebody else in charge, because nobody leads it without your signature. The village will not like it.", now: k.n, no: taken("kage"), opts: lead.map((q) => ({ k: q, t: "Name " + q, s: n([["village", -13], ["unrest", 6]]) })) } : null,
  ].filter((a) => a && a.opts.length);
}
export function decide(c, L, id, k) {
  const ds = S(c); if (!ds) return false; const a = acts(c).find((x) => x.id === id), o = a && a.opts.find((x) => x.k === k); if (!o || a.no || o.no) return false; ensureCourt(c, L); ds.did = { ...(ds.did || {}), [id]: c.year }; const v = at(c), H = vName2(v), lead = leaderOf(c, v), told = (t, fx, s, kind) => { const w = apply(c, L, fx, s || {}); P(L, t, kind || "n"); if (w) P(L, w, "n"); };
  if (id === "court") { ds.unrest = cl(un(c) - 5); if (openDay(c, "case")) return true; told("You listened to people for a whole day, and settled two quarrels about land and one about a dowry.", [["unrest", -6]], {}, "g"); return true; }
  if (id === "money") { ds.stipend = k === "more" ? "generous" : k === "less" ? "lean" : null; if (lead && !lead.me && k !== "same") remember(c, lead.n, k === "more" ? "You paid my village more than you had to" : "You cut the money for my village", k === "more" ? 6 : -7); told(k === "more" ? H + " gets more money from you from now on, every year." : k === "less" ? H + " gets less money from you from now on. Everybody in the village knows who decided it." : H + " gets what it needs again, and not more.", FX.money[k], {}, k === "less" ? "b" : k === "more" ? "g" : "n"); return true; }
  if (id === "tax") { told(k === "up" ? "Everybody in the " + ds.land + " pays more taxes from now on." : "Everybody in the " + ds.land + " pays less taxes from now on.", FX.tax[k], {}, k === "down" ? "g" : "n"); newsItem(c, "The taxes in the " + ds.land + " are " + (k === "up" ? "higher" : "lower") + " from this year on, by order of " + c.name + ".", "THE MARKETS"); return true; }
  if (id === "army") { ds.army = Math.max(0, (ds.army || 0) + (k === "up" ? 1 : -1)); if (k === "up") pairsOf(c, v).slice(0, 4).forEach((q) => press(c, v, q.v.id, 4, "the daimyo of the " + ds.land + " had called up samurai")); told(k === "up" ? "You have called up 1,200 samurai. All of the neighbors want to know what they are for." : "You have sent 1,200 samurai home. They are farmers again.", FX.army[k]); newsItem(c, k === "up" ? "The daimyo of the " + ds.land + " has called up 1,200 samurai. The neighbors want to know what they are for." : "The daimyo of the " + ds.land + " has sent 1,200 samurai home.", "THE COURTS", k === "up"); return true; }
  if (id === "law") { const l = LAWS[k]; ds.laws = { ...(ds.laws || {}), [k]: c.year }; told(words(c, {}, l.r), doesOf(l.fx), {}, "e"); newsItem(c, "There is a new law in the " + ds.land + ". " + words(c, {}, l.r), "THE COURTS", true); chron(c, { cat: "villages", line: c.name, txt: c.name + " makes a law for the whole " + ds.land + ": “" + l.n.toLowerCase() + "”." }); return true; }
  if (id === "kage") { const was = lead ? lead.n : null; if (was) remember(c, was, "You put somebody else in my place", -14); told(k + " leads " + H + " now, because you wanted it." + (was ? " " + was + " had to give up the office within one day." : ""), FX.kage(c), { o: k }, "e"); return true; }
  return false;
}
/* what one of them talks about in the evening */
export function talkRuler(c, L, k) { const p = ensureCourt(c, L).folk[k]; if (!p || p.talked === c.year) return false; p.talked = c.year; p.trust = cl((p.trust || 0) + rr(7, 12)); P(L, "You spent an evening with " + p.name + ", the " + COURTIERS[k].n.toLowerCase().replace("samurai", "samurai") + ". " + p.name.split(" ")[0] + " " + WANTS[k] + ".", "g"); return true; }
export function ruleYear(c, L) {
  const ds = S(c); if (!ds || c.watching) return; const F = ensureCourt(c, L).folk, v = at(c), H = vName2(v), land = landAt(c, v) || { prosper: 50 }, cap = F.c.name; if (ds.kage === undefined) ds.kage = ((c.kages || {})[v] || {}).name;
  const got = Math.max(20000, Math.round((rr(180000, 420000) * (1 + (ds.tax || 0) * 0.35) * (0.55 + (land.prosper || 50) / 110) - (ds.stipend === "generous" ? MORE : ds.stipend === "lean" ? -LESS : 0) - KEEP * (ds.army || 0)) / 1000) * 1000); c.ryo += got; ds.last = got; ds.years = (ds.years || 0) + 1;
  /* taxes, a poor country and a war make people angry by and by. A year in which nobody takes anything from them makes them forget */
  ds.unrest = cl(un(c) + (ds.tax || 0) * 3 + (land.prosper < 40 ? 4 : land.prosper > 60 ? -4 : 0) + (c.war ? 2 : 0) - 3); if (c.world && c.world.stability && ds.stipend) c.world.stability[v] = cl((c.world.stability[v] || 50) + (ds.stipend === "generous" ? 2 : -3));
  if (roll(20)) {
    const sour = Object.entries(F).filter(([, p]) => (p.trust || 0) < 26).sort((a, b) => a[1].trust - b[1].trust)[0], bad = [(ds.tax || 0) > 0 && F.m.name + ", who speaks for the merchants, has written to you about the taxes. Some of the trading houses will move to another country if they stay this high.", ((ds.tax || 0) > 1 || land.prosper < 42) && "One of the provinces has not paid its taxes this year. Its people say that the harvest was too small.", sour && sour[1].name + " has been telling people at court for months that you rule badly. A servant told you about it.", ds.stipend === "lean" && "Shinobi of " + H + " have been taking work from other countries, because you pay too little."].filter(Boolean);
    if (bad.length && roll(un(c) > 30 ? 75 : 40)) { ds.unrest = cl(un(c) + rr(4, 9)); P(L, bad[Math.floor(Math.random() * bad.length)], "b"); } else if (land.prosper >= 50) { ds.unrest = cl(un(c) - rr(4, 9)); P(L, "The harvest in the " + ds.land + " was good, and it was quiet at the border. People are content with you.", "g"); }
  }
  if (un(c) >= 95 && ds.years > 2 && roll(34)) { const out = ask("quit", c, "daimyo", "given") || {}; P(L, "People from three provinces stood in front of the residence, and the samurai opened the gates for them. You had to leave the country's hall in the same night. " + (out.who || ""), "b"); newsItem(c, "The people of the " + ds.land + " have driven " + c.name + " out of the residence.", "THE COURTS", true); return; }
  if (un(c) >= 78 && roll(ds.army ? 14 : 26)) { const hurt = ds.army ? 0 : rr(8, 20); ds.unrest = cl(un(c) - 14); c.health = cl(c.health - hurt, 5); P(L, "Four people with knives got into the residence at night, because too many people are angry with you. " + cap + " and the samurai stopped them" + (hurt ? ", but you were wounded. −" + hurt + " health." : " at your door."), "b"); newsItem(c, "Somebody has tried to kill the daimyo of the " + ds.land + ". The court does not say who it was.", "THE COURTS", true); }
}
provide("ruleYear", ruleYear);
