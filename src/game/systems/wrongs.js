/* What is done to the people who are close to you, and by whom. When it happens there is always somebody behind it who has a name, a page and a reason of their own, and it becomes a story like the ones that
   people had behind them before you were born (data/starters.js): you can ask about it, and you can go after whoever did it (systems/threads.js). It is also written down between the two villages (world/friction.js).
     wrong(c, L, x, o)    something happens to x, one of around(c) in systems/roots.js. o: { by, hurt: 1 }. Returns the story
     ages(c, L)           parents, brothers, sisters and your teacher grow old, fall ill, or do not come back from a mission. The chance comes from their age, from what they do and from a war
     grievance(c)         who has done something to your family, for the Way of Vengeance (systems/nindo.js) */
import { P, clanName, cl, loss, pick, roll, rr } from "../core/helpers.js";
import { fill, first, knowsPart, learn, linksOf, partKey, tie, web, webPerson } from "../core/web.js";
import { leanOf } from "../core/lean.js";
import { wider } from "../core/kin.js";
import "../core/facts.js";
import { NEWS, WRONGS } from "../data/wrongs.js";
import { eraOf, newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { pairsOf, press } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { atWarWith } from "../world/lands.js";
import { remember } from "../world/memory.js";
import { liveClans } from "../world/village.js";
import { liveFoes } from "../war/greatwars.js";
import { onYear, provide } from "./registry.js";
import { around, give, nowOf, person, stray, taken, tell } from "./roots.js";
import { queueScene, scenes } from "./scenes.js";
import { begin, callOf } from "./threads.js";

const up = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1), alive = (p) => !!p && p.alive !== false && !p.dead, wild = (c) => !!eraOf(c).hideVillages;
const storyIn = (c, id) => ((c.web || {}).s || []).find((s) => s.id === id) || null, temperIn = (p) => (p && ((p.mind || {}).temper || p.adult || p.temper)) || "patient", lean = (p) => leanOf({ temper: temperIn(p) });
const some = (c, n) => { const x = around(c).find((q) => q.n === n); return x ? x.p : webPerson(c, n); }, G = (c, n) => { const x = around(c).find((q) => q.n === n), w = webPerson(c, n); return x ? x.g : w ? w.g : "m"; };
const enemies = (c) => (c.war && !c.rogue ? liveFoes(c.war).filter((f) => f.kind === "village" && f.key).map((f) => f.key) : []).concat(atWarWith(c, c.village)).filter((v, i, l) => v && v !== c.village && l.indexOf(v) === i);

/* ---------- who did it ---------- */
/* { T, of: what one says about them, foe: the village behind it } or null */
function culprit(c, by, no) {
  const born = c.year - rr(20, 47), new1 = (o) => person(c, { b: born, keep: 1, clan: null, ...o }, no);
  if (by === "war") { const l = enemies(c); if (!l.length) return null; const v = pick(l), T = new1({ vid: v }); Object.assign(T, { rank: 4, lvl: rr(40, 74), serves: v, at: "serves in " + vName2(v) }); return { T, of: " from " + vName2(v), foe: v }; }
  if (by === "hired") { const q = pairsOf(c, c.village)[0]; if (!q || q.F.n < 38) return null; const v = q.v.id, T = new1({ vid: v }); Object.assign(T, { rank: 4, lvl: rr(44, 76), serves: v, at: "serves in " + vName2(v) }); return { T, of: " from " + vName2(v), foe: v }; }
  if (by === "rogue") { const l = (c.strays || []).filter((p) => p.alive !== false && p.rogue && !p.st && p.lvl >= 30 && !(webPerson(c, p.name) || {}).kin && !around(c).some((x) => x.n === p.name)); let T; if (l.length && roll(75)) { const p = pick(l); T = webPerson(c, p.name) || (web(c).p[p.name] = { name: p.name, g: p.g || "m", gender: p.g || "m", b: p.b || c.year - 34, vid: p.vid, clan: p.clan || null, temper: temperIn(p), rank: 4, lvl: p.lvl, alive: true, rel: 10, left: p.left }); } else { const v = pick(pairsOf(c, c.village).map((q) => q.v.id).concat(c.village)); T = new1({ vid: v }); Object.assign(T, { rank: 4, lvl: rr(36, 66), left: c.year - rr(1, 9) }); }
    Object.assign(T, { st: "rogue", rogue: true, at: "nobody knows where" }); stray(c, T, "took money for robbery and murder"); return { T, of: T.left ? ", who had left " + vName2(T.vid) + " in " + T.left : ", who belongs to no village anymore", foe: null }; }
  if (by === "clan") { const l = liveClans(c).filter((n) => n !== c.clan); if (!l.length) return null; const n = pick(l), g = roll(80) ? "m" : "f", T = new1({ g, clan: n, n: clanName(g, n) }); Object.assign(T, { rank: 4, lvl: rr(36, 72), serves: "clan", at: "fights for the " + n }); return { T, of: "", foe: null }; }
  const T = new1({}); Object.assign(T, { rank: 2, lvl: rr(18, 36), st: "rogue", rogue: true, job: null, at: "nobody knows where" }); stray(c, T, "robs people on the roads"); return { T, of: "", foe: null };
}
/* who was there. An old friend from the squad if there is one */
function witness(c, x, no) { const l = linksOf(c, x.n).filter((q) => (x.shin ? q.k === "squad" : q.k === "friend")).map((q) => webPerson(c, q.o)).filter((w) => alive(w) && !w.st && w.vid === x.vid && c.year - w.b < 66 && c.year - w.b > 13); return l.length ? pick(l) : person(c, { b: x.b + rr(-7, 7), vid: x.vid, civ: !x.shin, keep: 1 }, no); }
const family = (c, x) => { const l = around(c).filter((q) => q.n !== x.n && alive(q.p)), w = linksOf(c, x.n).find((q) => q.k === "wed"); return x.as === "par" || x.as === "sib" ? (l.find((q) => q.as === "par") || l.find((q) => q.as === "sib") || {}).n || null : w && alive(some(c, w.o)) ? w.o : null; };

export function wrong(c, L, x, o) {
  const O = o || {}, no = taken(c), by = O.by || (wild(c) ? "clan" : !x.shin ? "robbers" : enemies(c).length && roll(82) ? "war" : roll(frictionTop(c) >= 38 ? 40 : 0) ? "hired" : "rogue"), C = culprit(c, by, no) || culprit(c, "rogue", no); if (!C) return null; const as = C.foe ? (enemies(c).includes(C.foe) ? "war" : "hired") : by === "clan" ? "clan" : by === "robbers" ? "robbers" : "rogue";
  const used = (c.web.wr = c.web.wr || []), l = WRONGS.filter((w) => !!w.hurt === !!O.hurt && (w.by === as || w.by === "any") && (!w.only || (w.only === "shin") === !!x.shin) && (!w.home || C.T.vid === c.village)), W = pick(l.filter((w) => !used.includes(w.n)).length ? l.filter((w) => !used.includes(w.n)) : l); if (!W) { if (O.again) return null; const w = c.web.p[C.T.name]; if (w && !w.left && !w.serves) delete c.web.p[C.T.name]; return wrong(c, L, x, { ...O, by: x.shin ? "rogue" : "robbers", again: 1 }); } used.push(W.n); if (used.length > 6) used.shift();
  const D = witness(c, x, no), X = family(c, x), S = { k: O.hurt ? "struck" : "slain", n: W.n, v: [], civ: 1, ask: O.hurt ? "the day {V.he} was hurt" : "the death of {V}", parts: W.parts, ties: [["X", "T", "grudge", 1, O.hurt ? "{t} crippled {v}" : "{t} killed {v}"]].concat(O.hurt ? [["V", "T", "grudge", 1, "{t} crippled {V.him}"]] : []), go: [["after", "T", "V", 1]] };
  const s = give(c, x, S, no, { y: c.year, foe: C.foe, who: { T: C.T.name, D: D.name, ...(X ? { X } : {}) }, words: { of: C.of } }); if (!s) return null; s.real = 1; s.by = as; const p = x.p, call = callOf(c, x.n), war = as === "war", p0 = s.parts[0].t;
  if (O.hurt) { p.hurt = W.hurt; p.trade = pick(W.trade); /* no more missions, and no promotions for them */ if (!p.st) { p.st = "out"; p.job = p.trade; } if (typeof p.health === "number") p.health = Math.min(p.health, 60); } else { p.alive = false; p.dead = p.dead === undefined ? undefined : true; p.diedY = c.year; if (x.as === "sib") p.diedAt = c.age; p.how = "was killed near " + s.pl; }
  if (as === "hired") { press(c, c.village, C.foe, 9, (O.hurt ? "the attack on " : "the death of ") + x.n + " near " + s.pl, { grave: 1 }); newsItem(c, x.n + (O.hurt ? " has been attacked near " : " has been killed near ") + s.pl + ". " + vName2(c.village) + " has asked " + vName2(C.foe) + " for an answer.", "THE VILLAGES"); }
  chron(c, { cat: "people", line: c.name, big: !O.hurt && ["par", "sib"].includes(x.as), txt: p0 }); P(L, up(call) + " " + (O.hurt ? "was badly wounded" : "was killed") + (as === "robbers" ? " by robbers on the road" : "") + " near " + s.pl + (war ? " in the war" : "") + ". " + (O.hurt ? up(x.g === "f" ? "she" : "he") + " will never be able to use " + (x.g === "f" ? "her " : "his ") + W.hurt.replace(/^the /, "") + " again, and cannot go on missions anymore." : D.name + " brought the news."), "b"); if (!O.hurt) loss(c, L, call, { g: x.g, how: "away" });
  if (c.age >= 5) queueScene(c, "wrong:news", { sid: s.id, v: x.n, dn: D.name, h: O.hurt ? 1 : 0, i: rr(0, 2) }); return s;
}
const frictionTop = (c) => { const q = pairsOf(c, c.village)[0]; return q ? q.F.n : 0; };
provide("wrong", wrong);

/* ---------- the news ---------- */
const words = (c, s, st) => { const R = {}; Object.entries(st.who).forEach(([k, n]) => { R[k] = { n, g: G(c, n) }; }); return (t) => fill(t, R, { pa: (st.parts[0].t.startsWith(s.v) ? up(callOf(c, s.v)) + st.parts[0].t.slice(s.v.length) : st.parts[0].t).replace(" in " + st.y, "").replace(" since " + st.y, " since that day"), pb: st.parts[1].t, pl: st.pl, kin: callOf(c, s.v), Kin: up(callOf(c, s.v)) }); };
const warm = (p, n) => { if (!p) return; const r = typeof p.rel === "number" ? p.rel : typeof p.bond === "number" ? p.bond : 30; if (typeof p.bond === "number" && p.rel === undefined) p.bond = cl(r + n); else p.rel = cl(Math.max(r, 20) + n); };
scenes({
  "wrong:news": {
    head: "AT YOUR DOOR", who: false, once: true, faces: (c, s) => [s.dn, s.h ? s.v : null], ok: (c, s) => !!storyIn(c, s.sid), t: (c, s) => up(callOf(c, s.v)) + (s.h ? " has been hurt" : " is dead"), d: (c, s) => { const st = storyIn(c, s.sid), l = s.h ? NEWS.hurt : st.by === "robbers" ? NEWS.civ : wild(c) ? NEWS.clan : NEWS.dead; return words(c, s, st)(l[s.i % l.length]); },
    a: (c, s) => { const st = storyIn(c, s.sid), W = words(c, s, st), D = webPerson(c, s.dn) || some(c, s.dn), l = lean(D), open = (l.trust || 0) + (l.kind || 0) >= 1, small = c.age < 12, X = st.who.X && some(c, st.who.X), V = some(c, s.v); if (small && !s.h) return [
      { t: W("“When is {V.he} coming back?”"), e: (c2, L) => { warm(D, 14); P(L, W("{d} sat down next to you, and explained to you that {v} is dead and will not come back. You trust {D.him} more now."), "b"); } },
      { t: "“Who was it?”", lean: { bold: 1 }, e: (c2, L) => { P(L, W("“I'll tell you when you're older,” said {d}. You can ask again later, on the page of {kin}."), "n"); } },
      { t: W("Hold on to {d}'s sleeve"), lean: { trust: 1 }, e: (c2, L) => { warm(D, 24); P(L, W("{d} stayed with you until you had fallen asleep. You have trusted {D.him} completely since that night."), "n"); } } ];
      return s.h ? [
        { t: "Stay at the hospital", lean: { kind: 1 }, e: (c2, L) => { warm(V, 12); c2.health = cl(c2.health - 3); remember(c2, s.v, "You slept on a chair next to my bed", 8); P(L, W("You stayed at the hospital for nine days, until {v} was better. {V.He} will not forget it. You are tired, and have lost some health."), "g"); } },
        { t: "“Who was it?”", lean: { bold: 1 }, e: (c2, L) => { if (!knowsPart(c2, st, 1)) learn(c2, partKey(st, 1), s.v); const i = st.parts.findIndex((p, j) => j > 1 && p.from.includes(s.v) && !knowsPart(c2, st, j)); if (i > 0 && (lean(V).trust || 0) >= 1) tell(c2, L, st, i, s.v, true); else P(L, W("{v} told you that it was {T}. You can go after {T.him} if you want to: it is on the page of {kin}."), "n"); } },
        { t: W("Look for work that {V.he} can still do"), lean: { wait: 1 }, e: (c2, L) => { warm(V, 9); remember(c2, s.v, "You found me work when I could not go on missions anymore", 7); P(L, W("You found something: {v} " + (V && V.trade ? V.trade : "works at the mission desk") + " now, and is grateful to you."), "g"); } },
      ] : [
        { t: "“Who was it?”", lean: { bold: 1 }, e: (c2, L) => { tell(c2, L, st, 1, s.dn, true); P(L, W("You can go after {T.him} if you want to. It is on the page of {kin}, and on {T.his} own."), "n"); } },
        { t: "“How did it happen?”", lean: { wonder: 1 }, e: (c2, L) => { if (open) { learn(c2, partKey(st, 1), s.dn); tell(c2, L, st, 2, s.dn, true); } else P(L, W("{d} only said that it had been quick. {D.He} knows more than that, and you can ask again later, on the page of {kin}."), "n"); warm(D, 6); } },
        { t: W("“Come in, {d}. You're freezing.”"), lean: { kind: 1 }, e: (c2, L) => { warm(D, 30); tie(c2, c2.name, s.dn, "friend", W("{D.He} brought you the news of the death of {v}, and stayed until it was light"), {}); remember(c2, s.dn, "You asked me to come in, on a day like that", 7); P(L, W("{d} stayed until the morning, and told you stories about {v} that you had never heard. The two of you are friends now."), "g"); } },
        X && alive(X) && st.who.X !== c.name ? { t: "Go to " + callOf(c, st.who.X) + " before somebody else does", lean: { trust: 1 }, e: (c2, L) => { warm(X, 14); remember(c2, st.who.X, "You came yourself to tell me that " + first(s.v) + " was dead", 9); P(L, up(callOf(c2, st.who.X)) + " heard it from you and not from a stranger, and is grateful that you came yourself.", "b"); } } : null,
      ].filter(Boolean); },
  },
});

/* ---------- the years ---------- */
const OLD = ["{Kin}, {n}, died of old age in the winter. {He} was {a}.", "{Kin}, {n}, died of old age at {a}. {He} had fallen asleep in front of the house, in the sun.", "{Kin}, {n}, died of old age at {a}. The whole street came to the funeral.", "{Kin}, {n}, died of old age at {a}. {He} had already written down who should get which of {his} things.", "{Kin}, {n}, died of a weak heart at {a}, three days after {his} birthday.", "{Kin}, {n}, died at {a}. {He} had been getting weaker since the summer."];
const ILL = ["{Kin}, {n}, died of a fever in the spring, at {a}. The medics could not help {him}.", "{Kin}, {n}, fell ill in the autumn, and died before the first snow. {He} was {a}.", "{Kin}, {n}, died at {a}. {He} had known for a year that {he} was ill, and had asked the medic not to tell you."];
function passes(c, L, x, l) { const p = x.p, a = c.year - x.b, used = (c.web.wo = c.web.wo || []), t = pick(l.filter((q) => !used.includes(q)).length ? l.filter((q) => !used.includes(q)) : l), she = x.g === "f", W = { Kin: up(callOf(c, x.n)), n: first(x.n), a, he: she ? "she" : "he", He: she ? "She" : "He", him: she ? "her" : "him", his: she ? "her" : "his" }; used.push(t); if (used.length > 4) used.shift(); p.alive = false; p.diedY = c.year; if (x.as === "sib") p.diedAt = c.age; p.how = "died at " + a; const txt = t.replace(/\{(\w+)\}/g, (m, k) => W[k]); P(L, txt, "b"); chron(c, { cat: "people", line: c.name, txt: x.n + " has died at " + a + "." }); loss(c, L, callOf(c, x.n), { g: x.g, how: "natural" }); }
export function ages(c, L) {
  const war = enemies(c).length > 0 || wild(c), l = around(c).filter((x) => ["par", "sib", "sen"].includes(x.as) && alive(x.p) && !x.p.elder && !x.p.canon && !x.p.id && !(x.p.st === "rogue"));
  for (const x of l) { const a = c.year - x.b; if (a < 1) continue;
    if (a > 60 && roll((a - 59) * 0.6)) { passes(c, L, x, OLD); continue; } if (a > 38 && roll(0.18)) { passes(c, L, x, ILL); continue; }
    /* a mother is at home while there is a small child */ if (x.as === "par" && x.g === "f" && [c.sibling].concat(c.sibs || []).some((s) => s && s.by >= c.year - 1)) continue;
    /* one such thing in a year is enough for one family */
    if (c.web.hit === c.year || c.year - (c.web.hit || -9) < 3 || c.canonId) continue; const duty = x.shin && !x.p.trade && !x.p.hurt && a >= 14 && a <= 57 ? (x.as === "par" ? 0.5 : 0.8) * (war ? 4 : 1) : 0.08; if (!roll(duty)) continue; c.web.hit = c.year; wrong(c, L, x, { hurt: x.shin && x.as !== "sen" && roll(34) ? 1 : 0 });
  }
}
/* Grandparents, aunts and uncles, and the family you married into, grow old as well (core/kin.js). It is one line, because you do not live with them */
const KIN_END = ["{Rel}, {n}, has died at the age of {a}. The whole family came to the funeral.", "{Rel}, {n}, has died at home at the age of {a}.", "{Rel}, {n}, has died at the age of {a} after a short illness."];
export function kinAges(c, L) {
  const law = (c.spouse || {}).name; (Array.isArray(c.kinW) ? c.kinW : []).forEach((w, i) => { if (w.y || c.year - w.b < w.to) return; w.y = w.b + w.to; if (!w.how) w.how = "died at " + w.to; if (w.y !== c.year || (c.age || 0) < 4 || (w.gen === "law" && w.law !== law)) return; P(L, KIN_END[(w.b + i) % 3].replace("{Rel}", w.rel).replace("{n}", w.name).replace("{a}", w.to), "n"); });
}
/* somebody has a bad conscience and never says why */
const DOOR = ["Somebody has left an envelope with ¥20,000 at your door, without a name. You do not know who it was.", "There was an envelope with ¥20,000 at your door again, without a name. It comes on the day {v} died.", "The envelope with ¥20,000 came again. Somebody who knew how {v} died may know who sends it."];
function doorstep(c, L) { const s = (c.web.s || []).find((q) => q.n === "The Wrong Name" && c.year > q.y && around(c).some((x) => x.n === q.who.V || x.n === q.who.X)), T = s && nowOf(c, s.who.T); if (!s || T.dead || T.st === "held" || c.age < 7 || !roll(30)) return; s.env = (s.env || 0) + 1; c.ryo = (c.ryo || 0) + 20000; P(L, DOOR[Math.min(2, s.env - 1)].replace(/\{v\}/g, first(s.who.V)), "n"); }
onYear("the people closest to you", (c, L) => { if (c.watching || c.alive === false || c.rogue === "gone" || !c.web || c.canonId === "madara" || typeof c.year !== "number") return; ages(c, L); kinAges(c, L); doorstep(c, L); });

/* ---------- somebody to swear revenge on ---------- */
/* somebody who has done something to your family and is still free. If there is nobody, it is the one who killed a relative before you were old enough to understand it */
export function grievance(c, L) {
  if (!c.web) return null; const free = (n) => { const q = nowOf(c, n), w = webPerson(c, n); return w && !q.dead && !q.back && (q.st === "rogue" || w.serves); }, mine = new Set(around(c).filter((x) => ["par", "sib", "sen", "love"].includes(x.as)).map((x) => x.n)); let s = c.web.s.filter((q) => ["slain", "struck", "hand"].includes(q.k) && mine.has(q.who.V) && free(q.who.T)).sort((a, b) => b.y - a.y)[0] || null;
  if (!s) { const dead = wider(c).filter((w) => w.dead && w.gen === -1), kin = dead.length ? pick(dead) : null, W = Object.values(c.web.p).find((w) => w.alive === false && /killed/.test(w.how || "") && c.year - (w.diedY || 0) < 22 && linksOf(c, w.name, 1).some((q) => mine.has(q.o))), v0 = kin ? { n: kin.name, g: kin.g, b: kin.b || c.year - (kin.age || 44) - 4, vid: c.village, clan: c.clan, shin: true, p: {}, as: "kin" } : W ? { n: W.name, g: W.g, b: W.b, vid: W.vid, shin: W.rank > 0, p: W, as: "kin" } : null;
    /* somebody from your first years, if nobody of the family has died like that */
    const no = taken(c); let v = v0; if (!v) { const role = pick(["your first teacher", "your neighbor", "your father's oldest friend"]), w = person(c, { b: c.year - rr(40, 62), g: role === "your first teacher" && roll(60) ? "f" : undefined, keep: 1 }, no), par = around(c).find((q) => q.as === "par"); w.role = role; if (role === "your first teacher") tie(c, w.name, c.name, "teacher", "Taught the smaller children to read", { y: (c.birthYear || c.year - 15) + 5 }); else if (par) tie(c, par.n, w.name, "friend", role === "your neighbor" ? "Lived in the house next door" : "They had known each other since they were six", { y: (c.birthYear || c.year - 15) - 8 }); v = { n: w.name, g: w.g, b: w.b, vid: w.vid, shin: w.rank > 0, p: w, as: "kin", role }; w.alive = false; }
    const C = culprit(c, wild(c) ? "clan" : "rogue", no); if (!C) return null; const D = witness(c, v, no), l = WRONGS.filter((w) => !w.hurt && w.by === (C.T.serves === "clan" ? "clan" : "rogue") && w.only !== (v.shin ? "civ" : "shin") && (!w.home || C.T.vid === c.village)), Q = pick(l), y = c.year - Math.min(9, Math.max(1, (c.age || 14) - 4)); C.T.left = C.T.left && C.T.left > y ? y - 2 : C.T.left;
    s = give(c, v, { k: "slain", n: Q.n, v: [], civ: 1, ask: "the death of {V}", parts: Q.parts, ties: [], go: [["after", "T", "V", 1]] }, no, { y, foe: null, who: { T: C.T.name, D: D.name }, words: { of: C.T.left ? ", who had left " + vName2(C.T.vid) + " in " + C.T.left : C.of } }); if (!s) return null; if (v.p && v.p.name) { v.p.diedY = y; v.p.alive = false; v.p.how = "was killed near " + s.pl; } }
  if (!knowsPart(c, s, 0)) learn(c, partKey(s, 0), c.name); if (!knowsPart(c, s, 1)) learn(c, partKey(s, 1), c.name); const T = webPerson(c, s.who.T), V = s.who.V, kin = around(c).find((x) => x.n === V) ? callOf(c, V) + ", " + V : wider(c).some((w) => w.name === V) ? (wider(c).find((w) => w.name === V).rel || "").replace(/^Your/, "your") + " " + V : (webPerson(c, V) || {}).role ? webPerson(c, V).role + ", " + V + "," : V; let g = (c.web.g || []).find((q) => q.s === s.id && q.k === "after" && !q.done); if (!g && c.rank >= 2) g = begin(c, L || [], s.id, "after", s.who.T); if (g) g.vow = 1;
  return { name: s.who.T, g: T.g, what: (s.k === "slain" ? "killed " : "crippled ") + kin, who: kin, sid: s.id, seen: 0 };
}
provide("grievance", grievance);
/* the search for the one you have sworn to find is the same search as every other one (systems/threads.js), and a trail that somebody else has found helps with it */
const vowGoal = (c) => { const t = (c.nindo || {}).t || {}, s = t.sid && storyIn(c, t.sid); if (!s) return null; let g = (c.web.g || []).find((q) => q.s === s.id && q.k === "after" && !q.done); if (!g && !(c.web.g || []).some((q) => q.s === s.id && q.k === "after") && c.rank >= 2) g = begin(c, [], s.id, "after", s.who.T); if (g) g.vow = 1; return g || null; };
provide("vowReady", (c) => { const g = vowGoal(c), q = nowOf(c, ((c.nindo || {}).t || {}).name); if (!g && (q.dead || q.st === "held")) { c.nindo.t.done = q.dead ? "dead" : "held"; return true; } return !!g && g.step === 1; });
provide("vowLead", (c, n) => { const g = vowGoal(c); if (!g || g.step) return; g.tries += n; if (c.nindo.t.seen >= 4) { g.step = 1; const s = storyIn(c, g.s); g.place = "a hut in the woods near " + s.pl; } });
provide("vowDone", (c, L, g) => { const t = (c.nindo || {}).t; if (!t || t.sid !== g.s || t.done) return; if (g.how === "rest") return; t.done = g.how === "killed" ? "killed" : g.how === "let" ? "forgiven" : g.how; if (g.how === "killed") { c.bt = c.bt || {}; c.bt.n = (c.bt.n || 0) + 3; } if (["let", "back"].includes(g.how)) c.forgave = c.year; });
