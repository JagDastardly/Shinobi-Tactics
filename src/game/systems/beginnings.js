/* Everybody has a past. The people of your year, your clan, your children, brothers and sisters live through their years one by one and have them written down (systems/peers.js, clanlife.js, lived.js, siblings.js). Everybody else, an uncle, the smith, the Jonin of
   another squad, the wife of a classmate, somebody whom you only know through a friend, gets theirs from here: how they came to be a shinobi or a baker, who taught them, who was in their squad, and what has happened to them since.
     pastOf(c, x, A)    [{ y, t }], their years. It is worked out from who they are and never stored: the same person has the same past every time, and it goes on as the years do
     weave(c, x, A)     who was in whose squad, who taught whom, who is whose friend. This is stored (c.web), and is made when somebody looks at them for the first time. People who exist already are put together before anybody new is made, so the web becomes closer and not larger
     startOf(c, o)      how somebody began, from talent, the Academy of those years, a war, the clan and the family. It is used for students and classmates as well
   Being overlooked is uncommon and has a reason (WAYS and LATER in data/beginnings.js). For somebody of your own year or among your students it changes their life: systems/peers.js */
import { dice } from "../data/looks.js";
import { DECLINED, EVENTS, LATER, ORPHAN, SLATE_WAY, TRADE, WAR_WAY, WAYS } from "../data/beginnings.js";
import { F_FIRST, M_FIRST } from "../data/names.js";
import { VILLAGE_FOUNDED } from "../data/founded.js";
import { earlyAt } from "../core/oldwords.js";
import { CLANS } from "../data/villages.js";
import { PLACES, TOWNS } from "../core/facts.js";
import { talentOf } from "../core/grown.js";
import { linksOf, tie, web, webPerson } from "../core/web.js";
import { logsOf } from "../core/records.js";
import { partnerOf } from "../core/drawn.js";
import { firstName } from "../core/text.js";
import { vName2 } from "../world/incidents.js";
import { greatWarAt } from "../world/kagelines.js";
import { ORDINALS } from "../world/village.js";
import { classOf } from "./school.js";
import { everyPeer } from "./peers.js";
import { slateHangs } from "./register.js";
import { person, reasonFor, taken } from "./roots.js";

const hash = (s) => { let h = 7; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; };
const warIn = (vid, y) => { const g = greatWarAt(y); return g && g.sides.flat().includes(vid) && y > (VILLAGE_FOUNDED[vid] || 0) ? "the " + ORDINALS[g.no - 1] + " Great Ninja War" : null; };
const surOf = (n) => String(n || "").split(" ").slice(1).join(" ");
const SOLDIERS = ["veteran", "teacher", "guard"];
/* everything that is already known about somebody, so that the past fits it */
export function known(c, x, A) {
  const p = x.p || {}, n = x.n, b = typeof p.b === "number" ? p.b : typeof p.by === "number" ? p.by : typeof x.age === "number" ? c.year - x.age : typeof p.age === "number" ? c.year - p.age : null; if (b === null) return null; const as = x.as[0] || "", vid = x.vid || c.village, clan = x.clan && x.clan !== "Civilian-born" ? x.clan : null;
  const mate = /^Married to /.test(as) ? everyPeer(c).find((q) => q.wed === n) : null, wl = mate && (mate.log || []).find((q) => q.k === "wed"), job = p.trade || (p.job && !p.role ? p.job : null) || (wl && (/^married [^,]+, (.+)$/.exec(wl.t) || [])[1]) || null, of = CLANS.some((q) => q.n === (clan || surOf(n)));
  const leads = /Jonin of another squad/.test(as), shin = p.role ? SOLDIERS.includes(p.role) || (p.rank || 0) >= 2 : typeof p.rank === "number" ? p.rank >= 1 : leads ? true : job ? false : p.pw !== undefined || p.lvl !== undefined ? true : hash(n + "s") % 100 < (x.fam ? (of ? 82 : 34) : mate ? 40 : of ? 80 : 45);
  const links = linksOf(c, n, 1), teach = links.filter((q) => q.k === "teacher" && q.side === 1), squad = links.filter((q) => q.k === "squad"), wed = [], kids = [], end = x.alive ? c.year : x.died || (typeof x.age === "number" ? b + x.age : c.year);
  links.filter((q) => q.k === "wed").forEach((q) => wed.push([q.o, q.y])); if (mate) { wed.push([mate.name, wl ? wl.y : null]); (mate.log || []).filter((q) => q.k === "child").forEach((q) => kids.push([null, null, q.y])); }
  const put = (q) => { if (q && q.name && !kids.some((k) => k[0] === q.name)) kids.push([q.name, (q.g || q.gender) === "f" ? "f" : "m", q.b || q.by || (typeof q.age === "number" ? c.year - q.age : c.birthYear)]); }, P0 = c.parents || {}, brood = [{ name: c.name, g: c.gender, b: c.birthYear }].concat(c.sibling || [], c.sibs || []);
  if (/^Your (mother|father)$/.test(as)) { brood.forEach(put); const o = /mother/.test(as) ? P0.f : P0.m; if (o && o.name && !wed.length) wed.push([o.name, Math.min(...kids.map((k) => k[2] || c.birthYear)) - 1 - (hash(o.name + n) % 3)]); }
  const kin = Array.isArray(c.kinW) ? c.kinW : [], me = kin.find((w) => w.name === n); if (me && me.gen === -2 && me.side) { put(me.side === "mother" ? { ...P0.m, g: "f" } : { ...P0.f, g: "m" }); kin.filter((w) => w.gen === -1 && w.side === me.side).forEach(put); const o = kin.find((w) => w.gen === -2 && w.side === me.side && w.name !== n); if (o && !wed.length) wed.push([o.name, Math.min(...kids.map((k) => k[2])) - 2]); } if (me) kin.filter((w) => w.par === n).forEach(put);
  kids.sort((q, r) => q[2] - r[2]); return { n, b, g: x.g === "f" ? "f" : "m", vid, clan: clan || (of ? surOf(n) : null), shin, rank: typeof p.rank === "number" ? p.rank : leads ? 4 : null, job, wed, kids, teach, squad, end, alive: x.alive, fam: !!x.fam, leads, far: x.far || leads || Math.abs(b - (c.birthYear || b)) > 12, host: !!p.host, A };
}
/* how somebody began. o: { name, b, vid, clan, host, orphan, doubt }. D: dice of their own */
export function startOf(c, o, D) {
  const q = o.q !== undefined ? o.q : talentOf({ name: o.name }), y0 = o.b + 12, wild = y0 < (VILLAGE_FOUNDED[o.vid] || 0), F = { q, school: classOf(c, o.vid, o.b), war: warIn(o.vid, y0), clan: !!o.clan, orphan: !!o.orphan, doubt: !!o.doubt, host: !!o.host, wild, slate: o.vid === "kiri" && !wild && slateHangs({ ...c, year: y0 }) }; if (wild || F.slate) return { F, k: wild ? "wild" : "slate", a: 11 + D.n(3), n: 0 };
  const l = WAYS.map((w) => [w, Math.max(0, w.w(F))]), all = l.reduce((s, w) => s + w[1], 0); let r = D.f() * all, W = WAYS[0]; for (const [w, m] of l) { r -= m; if (r < 0) { W = w; break; } } const n = typeof W.more === "function" ? W.more(F) : W.more || 0; return { F, k: W.k, W, over: !!W.over, a: Math.max(5, 12 - (F.war && n >= 0 ? D.n(3) : 0) + n), n };
}
const REL = ["an uncle", "an aunt", "a grandfather", "an older cousin"];
/* their years, up to now or up to their death */
export function pastOf(c, x, A) {
  if (!x || x.id || x.line || x.me || x.court || (x.p || {}).canon) return []; const own = logsOf(c, x.n); if (own.some((q) => ["rank", "wed", "school"].includes(q.k)) || own.length > 3) return []; const K = known(c, x, A); if (!K) return [];
  const D = dice("life:" + K.n + K.b), out = [], first = firstName, add = (y, t, k) => { if (t && y <= K.end && y >= K.b) out.push({ y, t: earlyAt(K.vid, y, t), k: k || "past" }); }, she = K.g === "f", pl = () => D.of(PLACES[K.vid] || ["the river road", "the old crossing", "the upper pass"]), base = { he: she ? "she" : "he", him: she ? "her" : "him", his: she ? "her" : "his", self: she ? "herself" : "himself", v: vName2(K.vid), kin: D.of(REL), of: (l) => D.of(l) }, P = (y, o) => ({ ...base, y, a: y - K.b, war: warIn(K.vid, y), pl: pl(), town: D.of(TOWNS[K.vid] || ["the market town", "the border village"]), n: 2 + D.n(5), ...(o || {}) });
  const kinly = K.fam || linksOf(c, K.n, 1).some((q) => q.k === "family"), wars = []; for (let y = K.b; y <= Math.min(K.end, K.b + 60); y++) if (warIn(K.vid, y)) wars.push(y); const young = wars.find((y) => y - K.b >= 2 && y - K.b <= 9), orphan = !kinly && !K.clan && K.b > (VILLAGE_FOUNDED[K.vid] || 0) && D.p(young ? 18 : 3); if (orphan) { const y = young || K.b + 2 + D.n(6), l = !young && D.p(40) ? ORPHAN[1] : ORPHAN[0]; add(y, l(P(y, { a: y - K.b })), "orphan"); }
  let last = null;
  if (K.shin) {
    const S = startOf(c, { name: K.n, b: K.b, vid: K.vid, clan: K.clan, host: K.host, orphan }, D), t = K.teach.filter((q) => q.y <= K.b + S.a + 1)[0], m = K.teach.find((q) => q.y > K.b + S.a + 1), mate = K.squad[0], y0 = K.b + S.a, Sx = t && A[t.o], p = P(y0, { a: S.a, n: S.n, S: t ? t.o : "", SH: Sx && Sx.g === "f" ? "She" : "He", T: mate ? first(mate.o) : "" }); last = S.over;
    add(y0, S.k === "wild" ? WAR_WAY(p) : S.k === "slate" ? SLATE_WAY(p) : S.W.t(p, S.F), "school"); const R = K.rank, exam = S.k !== "wild", now = Math.min(K.end, c.year);
    if (S.over) { const l = LATER.filter((q) => (q.k === "found" ? !!m : true) && (!q.low || (R === null || R < 3))).map((q) => [q, q.w(S.F) + (q.k === "found" && m ? 90 : 0)]); let r = D.f() * l.reduce((s, q) => s + q[1], 0), L = l[0][0]; for (const [q, w] of l) { r -= w; if (r < 0) { L = q; break; } } const y = L.k === "found" ? m.y : K.b + L.a[0] + D.n(L.a[1] - L.a[0] + 1); add(y, L.t(P(y, { M: m ? m.o : "", n: 3 + D.n(6) }), S.F), "late"); }
    const slow = Math.round((1 - S.F.q) * 6) + (S.over ? 3 : 0), yC = Math.min(R >= 3 ? now - 1 : 9999, y0 + 2 + slow + D.n(2)), yJ = Math.min(R >= 4 ? now : 9999, Math.max(yC + 3, K.b + 21 + Math.round((1 - S.F.q) * 20))), war0 = (y) => y < (VILLAGE_FOUNDED[K.vid] || 0);
    if (R >= 3 || (R === null && S.F.q > 0.1 && !(S.over && S.F.q < 0.35))) { if (exam && yC - y0 >= 6 && !war0(y0 + 3)) add(y0 + 3, "failed the Chunin Exams", "rank"); add(yC, war0(yC) ? "was named a Warrior by the head of the clan" : "was made a Chunin", "rank"); } else if (R === 2 && exam && K.end - y0 >= 5) add(y0 + 3 + D.n(3), "failed the Chunin Exams", "rank");
    const lost = K.squad.map((q) => webPerson(c, q.o)).find((w) => w && w.alive === false && w.diedY > yC); if (R >= 4 || (R === null && S.F.q > 0.55 && !S.over)) { if (R === null && lost && D.p(60)) add(Math.max(yJ, lost.diedY + 1), DECLINED(P(yJ, { T: lost.name })), "late"); else add(yJ, war0(yJ) ? "became one of the Clan Elite" : "was made a Jonin", "rank"); }
  } else if (K.end - K.b >= 11) { const F = { q: talentOf({ name: K.n }), war: warIn(K.vid, K.b + 14) }, l = TRADE.filter((t) => !t.vil || K.b + 9 > (VILLAGE_FOUNDED[K.vid] || 0)).map((t) => [t, t.w(F)]); let r = D.f() * l.reduce((s, t) => s + t[1], 0), T = TRADE[0]; for (const [t, w] of l) { r -= w; if (r < 0) { T = t; break; } } const y = K.b + 11 + D.n(5); add(y, T.t(P(y)), "school"); }
  /* a family. Somebody whom you could still fall in love with is not married to anybody whom you have never heard of */
  K.wed.forEach(([n, y]) => add(y === null ? K.b + 24 : y, "married " + n, "wed")); let wed = K.wed.length > 0; if (!wed && (K.kids.length || (K.far && K.end - K.b >= 28 && !last && D.p(62)))) { const y = K.kids.length ? K.kids[0][2] - 1 - D.n(3) : K.b + 21 + D.n(11), g = partnerOf(K.n, K.g); add(y, "married " + D.of(g === "f" ? F_FIRST : M_FIRST) + ", " + D.of(g === "f" ? ["a weaver", "a teacher", y > (VILLAGE_FOUNDED[K.vid] || 0) ? "a medic from the hospital" : "a healer", "the daughter of an innkeeper"] : ["a carpenter", "a cook", "a boatman", y > (VILLAGE_FOUNDED[K.vid] || 0) ? "a clerk from the Kage's office" : "a farmer"]), "wed"); wed = true; }
  K.kids.slice(0, 5).forEach(([n, g, y], i) => add(y, n ? "had a " + (g === "f" ? "daughter" : "son") + ", " + first(n) : i ? "had another child" : "had a first child", "child"));
  /* and what else there was */
  const span = K.end - K.b, want = span < 14 ? 0 : Math.min(4, 1 + Math.floor((span - 12) / 13)), used = {}; for (let i = 0, got = 0; i < 24 && got < want; i++) {
    const E = EVENTS[D.n(EVENTS.length)], a = E.a[0] + D.n(E.a[1] - E.a[0] + 1), wy = E.war ? wars.filter((y) => y - K.b >= E.a[0] && y - K.b <= E.a[1]) : null; if (!!E.sh !== K.shin || used[EVENTS.indexOf(E)] || (E.war && !wy.length)) continue; const y = E.war ? wy[D.n(wy.length)] : K.b + a; if (out.some((q) => q.y === y) || (E.vil && y < (VILLAGE_FOUNDED[K.vid] || 0))) continue; used[EVENTS.indexOf(E)] = 1; got += 1; add(y, E.t(P(y)), "past");
  }
  if (!out.length && span >= 6) add(K.b + 6, K.shin ? "started at the Academy" : "started school", "school"); if (!out.length) add(K.b, "was born", "born"); return out.sort((a, b) => a.y - b.y);
}

/* ---------- who belongs to whom ---------- */
const story = (x) => !!x.id || !!x.line || !!x.court || !!(x.p || {}).canon;
export const woven = (c, n) => !!((c.web || {}).wove || {})[n];
export function weave(c, x, A) {
  if (!x || x.me || story(x) || !c.stats || c.watching || woven(c, x.n)) return false; const K = known(c, x, A); if (!K) return false; const W = web(c); (W.wove = W.wove || {})[x.n] = 1; const D = dice("weave:" + x.n + K.b), age = K.end - K.b, no = taken(c); let did = false;
  const peer = everyPeer(c).some((q) => q.name === x.n), all = Object.values(A).filter((q) => q.n !== x.n && !story(q) && !q.me && q.n !== c.name && (q.vid || c.village) === K.vid && !(x.fam && q.fam && x.far !== q.far)), near = (d) => all.map((q) => [q, known(c, q, A)]).filter(([, k]) => k && Math.abs(k.b - K.b) <= d);
  const S = startOf(c, { name: x.n, b: K.b, vid: K.vid, clan: K.clan, host: K.host }, dice("life:" + x.n + K.b)), y0 = K.b + S.a, inSquad = (n) => linksOf(c, n, 1).some((q) => q.k === "squad"), learned = K.teach.length > 0;
  if (K.shin && age >= S.a + 1 && !peer && !K.leads && !(c.team || []).some((t) => t.name === x.n) && S.k !== "wild") {
    if (S.k !== "alone" && !inSquad(x.n)) {
      const l = near(1).filter(([q, k]) => k.shin && k.end > y0 && !inSquad(q.n) && !everyPeer(c).some((z) => z.name === q.n) && !(c.team || []).some((t) => t.name === q.n)).sort(() => D.f() - 0.5).slice(0, 2).map(([q]) => q.n); if (!l.length || (l.length < 2 && !x.far && D.p(45))) l.push(person(c, { b: K.b + D.n(3) - 1, vid: K.vid }, no).name); const m = [x.n].concat(l); m.forEach((a, i) => m.slice(i + 1).forEach((b) => tie(c, a, b, "squad", "They were in the same squad when they were young", { y: y0 }))); did = true;
      if (!learned && S.k !== "slate") { const T = teacherFor(c, K, y0, all, A, D, no); m.forEach((a) => tie(c, T, a, "teacher", "Taught them when they were Genin", { y: y0 })); }
    } else if (S.k === "alone" && !learned && (S.F.q > 0.12 ? D.p(55) : D.p(25)) && age >= 18) { const y = K.b + 15 + D.n(Math.max(1, Math.min(9, age - 16))); tie(c, teacherFor(c, K, y, all, A, D, no), x.n, "teacher", "Saw " + (K.g === "f" ? "her" : "him") + " training alone, and took " + (K.g === "f" ? "her" : "him") + " as a student", { y }); did = true; }
  }
  /* a friend, and now and then somebody they cannot stand. From the people who are there, if there is anybody of that age */
  const mine = { n: x.n, g: K.g, b: K.b, shin: K.shin }, bond = (k, h) => { const l = near(6).filter(([q, k2]) => k2.end - k2.b >= 10 && !linksOf(c, x.n, 1).some((z) => z.o === q.n) && !(q.fam && !q.far)), hit = l.length && D.p(76) ? l[D.n(l.length)] : null, o = hit ? { n: hit[0].n, g: hit[1].g, b: hit[1].b, shin: hit[1].shin } : null, w = o ? null : person(c, { b: K.b + D.n(7) - 3, vid: K.vid, civ: !K.shin || D.p(35), keep: 1 }, no), y = Math.max(Math.max(K.b, (o || w).b) + 7, Math.min(K.end - 1, K.b + 8 + D.n(Math.max(1, Math.min(24, age - 9))))), why = y < K.end ? reasonFor(c, k, mine, o || { n: w.name, g: w.g, b: w.b, shin: w.rank > 0 }, y) : null; if (!why) { if (w) delete W.p[w.name]; return; } tie(c, x.n, (o || { n: w.name }).n, k, why, { y, h }); did = true; };
  const has = (k) => linksOf(c, x.n, 1).some((q) => q.k === k); if (age >= 12 && !has("friend")) bond("friend", 0); if (age >= 16 && !has("grudge") && D.p(S.over ? 40 : 15)) bond("grudge", 1); return did || true;
}
/* a Jonin who is there already, or somebody new. Nobody teaches two squads in the same years */
function teacherFor(c, K, y, all, A, D, no) {
  const l = all.map((q) => [q, known(c, q, A)]).filter(([q, k]) => k && k.shin && !q.web && (k.rank === null ? talentOf({ name: q.n }) > 0.5 : k.rank >= 4) && y - k.b >= 23 && y - k.b <= 54 && k.end > y + 2 && !linksOf(c, q.n, 1).some((z) => z.k === "teacher" && z.side === 0 && Math.abs(z.y - y) < 5) && !(q.fam && K.fam && !q.far)); if (l.length && D.p(80)) return l[D.n(l.length)][0].n;
  const w = person(c, { b: y - 26 - D.n(14), vid: K.vid }, no); w.rank = Math.max(4, w.rank); if (w.alive === false && w.diedY < y + 3) { w.alive = true; delete w.diedY; delete w.how; } return w.name;
}
