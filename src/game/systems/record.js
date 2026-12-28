/* What a finished life left in the records, for the end screen (screens/farewell.jsx). The story itself is told by ending.js; this is
   everything around it:
     motion(c)      what they did that others wrote down, and what followed from it
     family(c)      who outlived them, and whom they buried
     alsoThen(c)    the years that the story has no room for
     written(c)     what the village, the other villages and the family have on paper
   Nothing here is made up or rounded up. A part with nothing in it is left out by the screen */
import { chronChain, impactOf } from "../world/consequences.js";
import { FAMILY_TAGS, lifeRecord } from "../world/chronicle.js";
import { PROJECTS, ROOMS } from "../data/house.js";
import { TELL, near, older } from "./lookback.js";
import { money } from "../core/helpers.js";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n || ""), gone = (p) => !p || p.dead || p.alive === false, up = (t) => t.charAt(0).toUpperCase() + t.slice(1), list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
/* lines the Chronicle keeps for itself: a prize, a wound, a wedding that the story tells already */
const SMALL = /^A deed of the age|Negotiations continue| meet, at \d|: [a-z -]+, \d+\.$|\bmarr(y|ies|ied)\b|\bis born\b|\bwas born\b|tomoe|has been raised to|makes (genin|chunin|jonin)/i;
/* the Chronicle notes why as well; here the reason stands right above */
const plain = (t) => t.replace(/\s*Because: .*$/, "").replace(/, out of the tower's decision on [^.]*\./, ".").replace(/ → /g, ", ");
export function motion(c, most) {
  const im = impactOf(c, c.name), born = c.birthYear === undefined ? c.year - c.age : c.birthYear, used = {};
  const rows = (c.chron || []).filter((x) => x.line === c.name && x.txt && x.y >= born && !SMALL.test(x.txt)).map((x) => ({ x, down: chronChain(c, x.id).down.filter((d) => d.txt && d.y >= x.y) })).filter((r) => r.x.big || r.down.length);
  const top = rows.sort((a, b) => b.down.length * 2 + (b.x.big ? 3 : 0) - (a.down.length * 2 + (a.x.big ? 3 : 0)) || a.x.y - b.x.y).filter((r) => { if (used[r.x.id]) return false; used[r.x.id] = 1; r.down.forEach((d) => { used[d.id] = 1; }); return true; }).slice(0, most || 7).sort((a, b) => a.x.y - b.x.y);
  return { total: im.total, direct: im.direct, led: im.led, rows: top.map((r) => ({ id: r.x.id, y: r.x.y, a: r.x.y - born, t: plain(r.x.txt), then: r.down.sort((a, b) => a.y - b.y).slice(0, 3).map((d) => ({ y: d.y, t: plain(d.txt) })), more: Math.max(0, r.down.length - 3) })) };
}
const REL = { spouse: ["husband", "wife", "spouse"], child: ["son", "daughter", "child"], mate: ["squad", "squad", "squad"], teacher: ["teacher", "teacher", "teacher"], sibling: ["brother", "sister", "sibling"], rival: ["rival", "rival", "rival"], father: ["father", "father", "father"], mother: ["mother", "mother", "mother"], friend: ["friend", "friend", "friend"], student: ["student", "student", "student"] };
export function family(c) {
  const o = near(c), M = older(c); (c.formerStudents || []).forEach((p) => { if (p && p.name && !o[p.name]) o[p.name] = { p, rel: "student" }; }); const word = (rel, p) => { const g = (p || {}).gender || (p || {}).g; const w = (REL[rel] || REL.friend)[g === "m" ? 0 : g === "f" ? 1 : 2]; return rel === "mate" ? "On your squad" : "Your " + w; };
  const ORDER = ["spouse", "child", "sibling", "mother", "father", "mate", "teacher", "student", "rival", "friend"], by = (a, b) => ORDER.indexOf(a.rel) - ORDER.indexOf(b.rel);
  const left = Object.entries(o).filter(([n, { p, rel }]) => n !== c.name && !gone(p) && !(["father", "mother"].includes(rel) && c.age > 60) && !(rel === "teacher" && c.age > 65)).map(([n, { p, rel }]) => ({ n, p, rel, who: word(rel, p), age: rel === "child" ? p.age : undefined, pw: p.pw })).sort(by);
  const lost = M.filter((m) => m.k === "lost" && m.n !== c.name).map((m) => ({ n: m.n, rel: m.rel, p: (o[m.n] || {}).p || null, who: word(m.rel, (o[m.n] || {}).p), a: m.a, at: m.at }));
  (c.kids || []).filter((k) => k.dead && !k.relative && !lost.some((l) => l.n === k.name)).forEach((k) => lost.push({ n: k.name, rel: "child", p: k, who: word("child", k), at: k.diedAt, a: k.diedY ? c.age - (c.year - k.diedY) : undefined }));
  return { left, lost: lost.sort((a, b) => (a.a === undefined ? 999 : a.a) - (b.a === undefined ? 999 : b.a)) };
}
/* what the story always tells already */
const TOLD = ["wed", "born", "friend", "vow", "broke", "left", "village", "clan", "akatsuki", "night", "lost", "page"];
export function alsoThen(c, told) {
  const said = (told || []).map((x) => x.t).join(" "), seen = {};
  /* several close calls are one line */
  const close = older(c).filter((m) => m.k === "brink").map((m) => m.a), many = close.length > 1 ? [{ a: close[0], y: 0, k: "brink", t: "At " + list(close.map(String)) + " you won fights that you should have lost." }] : [];
  return many.concat(older(c).filter((m) => TELL[m.k] && !(many.length && m.k === "brink") && !TOLD.includes(m.k) && !(m.k === "rank" && (m.to === 2 || m.to >= 6 || said.includes("You became " + (/^[aeiou]/i.test(m.n) ? "an " : "a ") + m.n + " at ")))).map((m) => { const t = TELL[m.k](m, c); return t && { a: m.a, y: m.y, k: m.k, t: t[1] }; })).filter((x) => x && !said.includes(x.t) && !seen[x.t] && (seen[x.t] = 1)).sort((a, b) => a.a - b.a || a.y - b.y);
}
export function written(c) {
  const r = lifeRecord(c), o = [], sp = (c.spared || []).length; const PLACE = { Legendary: "People who never met you will know your name.", Major: "You are in the history books of more than one village.", Notable: "The village's history has a page about you.", Minor: "You are in the lists of the village, and in no history book." };
  o.push(["Known for", up(String(r.knownFor)) + "."]); o.push(["Place in history", r.impact + ". " + (PLACE[r.impact] || "")]);
  if (c.bingo || (c.bounty || 0) > 0) o.push(["In the Bingo Book", (c.bingo ? "Grade " + c.bingo : "Listed") + (c.bounty ? ", with " + money(c.bounty) + " on your head" : "") + "."]);
  if (sp || c.kills) o.push(["Your enemies", (c.kills ? "You killed " + c.kills + (c.kills === 1 ? " person" : " people") : "You killed nobody") + (sp ? ", and let " + sp + " go" : "") + "."]);
  const v = (c.vendettas || []).filter((x) => !x.ended).map((x) => x.fam); if (v.length) o.push(["Not forgiven by", up(list(v.slice(0, 4))) + "."]);
  const tags = r.tags.map((t) => FAMILY_TAGS[t]).filter(Boolean); if (tags.length) o.push(["What the family name means now", tags.map((t) => t.n + ". " + t.d).join(" ")]); return o;
}
/* rooms and projects with their hand in them */
export function built(c) {
  const h = c.house || {}, o = [], rooms = [...new Set((h.log || []).filter((x) => x.by === c.name && ROOMS[x.id]).map((x) => ROOMS[x.id].n.replace(/^The /, "").toLowerCase()))]; if (rooms.length) o.push("At home you built the " + list(rooms) + ".");
  Object.entries(c.built || {}).forEach(([id, n]) => { const D = PROJECTS[id], d = ((h.proj || {}).done || {})[id]; if (D) o.push(up(D.n) + (d ? (d.by === c.name ? ", which you finished." : ", which the family finished.") : ", which is not finished. " + Math.round((n / D.need) * 100) + "% of it is your work.")); }); return o;
}
/* asked for by the pages that show the record */
export { firstName };
