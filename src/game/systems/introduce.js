/* Nobody in your story is only a name (Update 23). "Daichi Mori was killed on a mission" says nothing to somebody who has forgotten who that was.
   Whoever has not been introduced for a while is introduced by what they are to you: "Your classmate Daichi Mori was killed on a mission".
     introduce(who, c, L)   goes through the new lines of the story (ShinobiLife.jsx, commit).  who() gives everybody as they were before it happened: a line about a wedding is not about "your wife" yet
     c.intro                the year in which somebody was last introduced. Bad news always says it
   It leaves alone what you did yourself (You …), what people say in quotes, whoever is famous, and names that are explained in the line already. The words are in data/callings.js */
import { within } from "../data/callings.js";
import { firstName } from "../core/text.js";
import { everybody } from "./people.js";
import { provide } from "./registry.js";

const AGAIN = 4, KEEP = 90;
const CLOSE = /^Your (mother|father|brother|sister|wife|husband|son|daughter|grandmother|grandfather)$/, JOB = /^(Noodle cook|Academy teacher|Weaponsmith|Old soldier|Medic|Merchant|Gate guard)$/;
const NOT = /^(Your crush|Your daimyo|From your village|Served under you)$|\bowes? |^(Saved|Owes|In love|Together|At odds) /;
/* a word in front of the name says already who it is */
const SAID = /(?:[A-Z][\w'’-]*|friends?|teammates?|classmates?|rivals?|nemesis|sensei|teacher|students?|apprentice|opponent|enemy|neighbor|cousins?|uncle|aunt|niece|nephew|wife|husband|brothers?|sisters?|mother|father|son|daughter|child|in-law|shinobi|man|woman|boy|girl|captain|leader|head|cook|smith|soldier|medic|merchant|guard|named|called|is|of name) $/;
/* a sentence may begin with a small word and then the name */
const OPEN = /(?:^|[.?!:] )(?:Before|After|When|Whenever|While|If|Since|For|With|Without|Because|Once|Then|Today|Now|And|But|Against|Only|Even|Both) $/;
const PLURAL = /^your ([a-z' -]*)(classmate|teammate|student|friend|rival|cousin|brother|sister|son|daughter|uncle|aunt|neighbor|opponent)$/;

/* "your father's friend" is "his friend" once your father has been named in the line */
const HIS = /^your ((?:grand)?(?:father|mother|son|daughter)|brother|sister|husband|wife|uncle|aunt|nephew|niece)'s /, MEN = /father|son|brother|husband|uncle|nephew/;
/* { a: what stands before the name, z: what stands after it }, in the middle of a sentence */
export function wordFor(as) {
  const t = String(as || ""); if (!t || NOT.test(t)) return null;
  if (t === "Grew up with you") return { a: "", z: ", who grew up with you," }; if (t === "From your clan") return { a: "", z: " from your clan" };
  const m = /^(.+) of your clan$/.exec(t); if (m) return { a: "", z: ", " + (/^(War Captain|Head)$/.test(m[1]) ? "the " + (m[1] === "Head" ? "head" : m[1]) : (/^[AEIO]/.test(m[1]) ? "an " : "a ") + m[1].toLowerCase()) + " of your clan," };
  if (JOB.test(t)) return { a: "the " + (/^Academy/.test(t) ? t : t.toLowerCase()) + " ", z: "" };
  if (/^Your [a-z]/.test(t)) return { a: within(t) + " ", z: "" };
  return null;
}
/* "your classmate Daichi Mori", for a scene that names somebody for the first time */
provide("calledAs", (c, n) => { const x = everybody(c)[n], w = x && wordFor(x.as[0]); return w && w.a ? w.a + n : n; });
/* "Honoka Hatake and your father do not talk to each other": whoever you know comes first */
const PAIR = /^(\S+ \S+) and (\S+ \S+) ((?:do not talk to each other|are friends now|have made up|have married|are together)\b.*)$/;
const rank = (x) => { const t = x && x.as[0]; return !t ? 3 : CLOSE.test(t) ? 0 : wordFor(t) ? (/'s /.test(t) ? 2 : 1) : 3; };
export function introduce(who, c, L) {
  let A = null; (L || []).forEach((e) => {
    let t0 = String((e && e.txt) || ""); if (!/[A-Z][\w'’-]+ [A-Z]/.test(t0) || /^[“"]/.test(t0)) return; if (!A) A = who() || {};
    const two = PAIR.exec(t0); if (two && rank(A[two[2]]) < rank(A[two[1]])) t0 = two[2] + " and " + two[1] + " " + two[3];
    const hits = []; Object.keys(A).forEach((n) => { if (!n.includes(" ") || n === c.name || A[n].id) return; const i = t0.indexOf(n); if (i >= 0 && !/^[\w’-]/.test(t0.slice(i + n.length)) && !/[\w’-]$/.test(t0.slice(0, i))) hits.push({ i, n }); }); if (!hits.length) return;
    const out = []; let last = null; hits.sort((a, b) => a.i - b.i).forEach(({ i, n }) => {
      const as = A[n].as[0] || "", front = t0.slice(0, i), rest = t0.slice(i + n.length), s = Math.max(...[". ", "? ", "! "].map((q) => front.lastIndexOf(q))) + 2, from = s === 1 ? 0 : s, start = i === from, F = firstName(n);
      if ((front.match(/“/g) || []).length > (front.match(/”/g) || []).length) return;
      /* "Your mother Honoka told you something. Before Honoka Ota was married": the first name is enough now */
      if (new RegExp("[Yy]our [a-z' -]+ " + F + "\\b").test(front)) { out.push({ i, n, a: "", z: "", put: F }); return; }
      if (/^You\b/.test(front.slice(from))) return; if (!start && SAID.test(front) && !OPEN.test(front)) return; if (/^(, (?:your|a|an|the|who|whose|from|\d)|\s\(|\s(?:of|from) [A-Z])/.test(rest)) return;
      const w = wordFor(as); if (w && HIS.test(w.a)) { const o = HIS.exec(w.a)[1]; if (new RegExp("[Yy]our " + o + "\\b(?!')").test(front) || out.some((h) => h.w === "your " + o + " ")) w.a = w.a.replace(HIS, MEN.test(o) && !/mother/.test(o) ? "his " : "her "); } if (!w || (/teammate/.test(w.a) && /same squad/.test(t0)) || t0.toLowerCase().includes(within(as).toLowerCase())) return; const seen = (c.intro || {})[n]; if (seen !== undefined && c.year - seen < AGAIN && e.k !== "b" && !CLOSE.test(as)) return; if (w.z && /^('|’)/.test(rest)) return;
      const near = last && /^(, | and |, and )$/.test(t0.slice(last.i + last.n.length, i)), many = near && w.a === last.w && PLURAL.test(w.a.trim()); if (many) last.many = true;
      const h = { i, n, w: w.a, a: many ? "" : w.a, z: w.z && /^[.,;:!?]/.test(rest) ? w.z.replace(/,$/, "") : w.z, put: CLOSE.test(as) ? F : n, start, many: false, lead: many ? last.lead : null }; h.lead = h.lead || h; if (many) h.lead.many = true; out.push(h); last = h; (c.intro = c.intro || {})[n] = c.year;
    });
    if (!out.length) return; let t = t0; out.slice().reverse().forEach((h) => { let a = h.a || ""; if (a && h.many) a = a.trim().replace(PLURAL, "your $1$2s") + " "; if (a && h.start) a = a.charAt(0).toUpperCase() + a.slice(1); const back = t.slice(h.i + h.n.length), F = firstName(h.n), alone = hits.filter((q) => firstName(q.n) === F).length < 2; t = t.slice(0, h.i) + a + h.put + h.z + (alone ? back.split(h.n).join(F) : back); }); e.txt = t;
  });
  const k = Object.keys(c.intro || {}); if (k.length > KEEP) k.sort((a, b) => c.intro[a] - c.intro[b]).slice(0, k.length - KEEP).forEach((n) => delete c.intro[n]);
}
/* a line that cannot be read must not cost anybody the whole action */
provide("introduce", (base, c, L) => { try { introduce(() => everybody(base), c, L); } catch (e) { console.warn("introduce tick failed", e); } });
