/* Who is that? Every name on every page, in stories, lists and news, says who it belongs to when the mouse rests on it.
   Nothing has to be done where a text is written: this looks through the page for names of people of this life, and underlines them with dots.
     - a whole name is one person (core/ids.js), and so is a first name with a number that nobody can see
     - a first name that two people share is the one the text is about (data-of on a page), then whoever is closer to you. The card says so, and names the other one
   A click on it opens the page of that person, except where the name is part of a button */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SERIF, T } from "../core/theme.js";
import { calledAs, firstName } from "../core/text.js";
import { plain } from "../core/ids.js";
import { everybody, readOf } from "../systems/people.js";
import { faceOf } from "../modals/person.jsx";
import { relState } from "../life/starts.js";
import { vName2 } from "../world/incidents.js";
import { tips } from "./tips.jsx";
import { Figure } from "./look.jsx";
import { faceInView } from "./decisionPic.jsx";

const WORD = /[A-Z\u00c0-\u00de][\p{L}'\u2019]*[\u2060-\u2063]*(?: [A-Z][\p{L}]+)?/gu, OFF = "input,textarea,select,canvas,svg,script,style,[data-noname],.nm-card,.sl-tip,[role=tooltip]";
/* words that begin a sentence or are something else, and that somebody could be called as well */
const NOT = new Set(["Sand", "Stone", "Rain", "Fire", "Water", "Wind", "Earth", "Lightning", "Snow", "Tea", "Will", "May", "An", "The", "You"]);
const close = (x) => (x.fam ? 80 : 0) + ((x.p || {}).rel || (x.p || {}).bond || 0) + (x.alive ? 30 : 0) + (x.id && !(x.p || {}).rel ? -40 : 0);
const made = new WeakMap();
export function indexOf(c) { let I = made.get(c); if (I) return I; const all = everybody(c), first = new Map(); Object.values(all).forEach((x) => { if (x.line && !x.alive && !x.age) return; const f = firstName(x.n); if (!f || /^the /.test(f) || NOT.has(plain(f))) return; if (!first.has(f)) first.set(f, []); first.get(f).push(x); }); first.forEach((l) => l.sort((a, b) => close(b) - close(a))); I = { all, first }; made.set(c, I); return I; }
/* the one a piece of text means. of: the name of whoever the page is about */
const TITLE = /(?:^|[^\p{L}])(?:Lady|Lord|Old|Elder|Captain|Uncle|Aunt|Master|Dear|Daimyo|\p{Lu}\p{Ll}*kage|Genin|Chunin|Jonin|Sensei|And|But|With|From|For|To|Of|If|When|Because|Then|That|Only|Even|What|Tell|Ask|Talk|Meet|Visit|Help|Stand|Thank|Give)$/u;
/* before: what stands in front of the word. A first name counts only by itself: "Hayato Nishimura" is somebody whom you do not know, and "Neji Mode" and "Night Guy" are not people */
export function whoIs(c, word, of, before) {
  const I = indexOf(c), [a0, b0] = word.split(" "), cut = (t) => (t || "").replace(/['\u2019]s?$/, ""), a = cut(a0), b = b0 && cut(b0), whole = b && a0 === a ? a + " " + b : null; if (whole && I.all[whole]) return { x: I.all[whole], n: whole.length };
  if (word === c.name || a === firstName(c.name) || plain(a).length < 2 || (b && a0 === a)) return null; const l = I.first.get(a), w = (before || "").replace(/\s+$/, ""), prev = /(\p{L}+)$/u.exec(w); if (!l || /[-\u2010-\u2013]$/.test(before || "")) return null;
  if (prev && /^\p{Lu}/u.test(prev[1]) && /\s$/.test(before) && !TITLE.test(w)) return null; return { x: l.find((q) => q.n === of) || l[0], n: a.length };
}
/* everybody else you could think of */
const others = (c, x) => { const f = calledAs(x.n), l = Object.values(indexOf(c).all).filter((q) => q !== x && calledAs(q.n) === f && close(q) > 34).sort((a, b) => close(b) - close(a)); return l.slice(0, 2); };
const spots = new WeakMap();
function scan(c, root) {
  const out = [], w = document.createTreeWalker(root, window.NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.length > 2 && n.nodeValue.length < 4000 && n.parentElement && !n.parentElement.closest(OFF) ? window.NodeFilter.FILTER_ACCEPT : window.NodeFilter.FILTER_REJECT) }); let n, count = 0;
  while ((n = w.nextNode()) && count < 6000) { count += 1; const t = n.nodeValue, L = []; WORD.lastIndex = 0; let m, of; while ((m = WORD.exec(t))) { if (of === undefined) { const q = n.parentElement.closest("[data-of]"); of = q ? q.dataset.of : null; } const q0 = whoIs(c, m[0], of, t.slice(0, m.index)), r = q0 && !(q0.x.n === of) && t[m.index + q0.n] !== "-" ? q0 : null; if (!r) { if (m[0].includes(" ")) WORD.lastIndex = m.index + m[0].indexOf(" ") + 1; continue; } L.push([m.index, m.index + r.n, r.x.n]); WORD.lastIndex = m.index + r.n; } if (L.length) { spots.set(n, L); L.forEach(([a, b]) => { const g = document.createRange(); g.setStart(n, a); g.setEnd(n, b); out.push(g); }); } else spots.delete(n); }
  return out;
}
const at = (x, y) => { if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); return p && { n: p.offsetNode, o: p.offset }; } if (document.caretRangeFromPoint) { const p = document.caretRangeFromPoint(x, y); return p && { n: p.startContainer, o: p.startOffset }; } return null; };

export function NameLayer({ game }) {
  const { c } = game, [on, setOn] = useState(null), now = useRef(c), shown = useRef(null), quiet = useRef(0); now.current = c;
  useEffect(() => {
    if (!c) return undefined; let timer = 0, wait = 0, stop = false; const css = window.CSS && window.CSS.highlights && window.Highlight ? window.CSS.highlights : null, root = document.getElementById("root") || document.body;
    const look = () => { timer = 0; if (stop || !tips().labels) { if (css) css.delete("names"); return; } try { const l = scan(now.current, root); if (css) css.set("names", new window.Highlight(...l)); } catch (e) { console.error("names", e); stop = true; } };
    const soon = () => { if (!timer) timer = setTimeout(look, 160); }; look(); const M = new window.MutationObserver(soon); M.observe(root, { childList: true, subtree: true, characterData: true });
    const find = (e) => { if (e.pointerType === "touch" || !tips().labels) return null; const p = at(e.clientX, e.clientY); if (!p || !p.n || p.n.nodeType !== 3) return null; const l = spots.get(p.n), h = l && l.find(([a, b]) => p.o >= a && p.o <= b && b <= p.n.nodeValue.length); if (!h) return null; const r = document.createRange(); r.setStart(p.n, h[0]); r.setEnd(p.n, h[1]); const b = [...r.getClientRects()].find((q) => e.clientX >= q.left - 2 && e.clientX <= q.right + 2 && e.clientY >= q.top - 2 && e.clientY <= q.bottom + 2); return b ? { n: h[2], b, el: p.n.parentElement, k: h[2] + Math.round(b.left) + "," + Math.round(b.top) } : null; };
    const hide = () => { clearTimeout(wait); if (shown.current) { shown.current = null; setOn(null); } };
    const move = (e) => { if (e.target.closest && e.target.closest(".nm-card")) return; const f = find(e); if (!f) { hide(); return; } if (shown.current === f.k || quiet.current === f.k) return; clearTimeout(wait); wait = setTimeout(() => { shown.current = f.k; setOn(f); }, 130); };
    const click = (e) => { const f = find(e); quiet.current = f ? f.k : 0; hide(); if (!f || (f.el.closest && f.el.closest("button,a,[role=button],[role=tab],[data-person],label"))) return; const s = window.getSelection && String(window.getSelection()); if (s) return; e.preventDefault(); game.look({ n: f.n }); };
    const out = (e) => { if (!e.relatedTarget) hide(); }; document.addEventListener("mouseout", out);
    window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("click", click, true); window.addEventListener("scroll", hide, true); window.addEventListener("keydown", hide);
    return () => { clearTimeout(timer); clearTimeout(wait); M.disconnect(); if (css) css.delete("names"); window.removeEventListener("pointermove", move); window.removeEventListener("click", click, true); window.removeEventListener("scroll", hide, true); window.removeEventListener("keydown", hide); document.removeEventListener("mouseout", out); };
  }, [c, !!c]); // eslint-disable-line
  useEffect(() => { shown.current = null; setOn(null); }, [game.modal, c]);
  return on && c && indexOf(c).all[on.n] ? createPortal(<WhoCard c={c} x={indexOf(c).all[on.n]} b={on.b} />, document.body) : null;
}
const RANKS = ["Academy student", "Genin", "Chunin", "Jonin", "Jonin"];
/* a short look at somebody: who they are to you, how close the two of you are, and the thing that counts at the moment */
function WhoCard({ c, x, b }) {
  const box = useRef(null), [at2, setAt] = useState(null), p = x.p || {}, look = useMemo(() => { const l = faceOf(c, x), f = faceInView(x.n); return l && f ? { ...l, feel: f } : l; }, [c, x]), also = others(c, x), rel = typeof p.rel === "number" ? p.rel : typeof p.bond === "number" ? p.bond : null;
  useLayoutEffect(() => { const r = box.current.getBoundingClientRect(), up = b.top > r.height + 10; /* above the line if there is room, because what comes next is still to be read */ setAt({ left: Math.max(10, Math.min(window.innerWidth - r.width - 10, b.left - 14)), top: up ? b.top - r.height - 7 : b.bottom + 7 }); }, [x, b]);
  const facts = useMemo(() => { try { return readOf(c, x).filter((q) => q.text); } catch (e) { return []; } }, [c, x]), of = (k) => (facts.find((q) => q.k === k) || {}).text, last = (p.log || []).filter((q) => q.t && !["born"].includes(q.k)).slice(-1)[0], up = (t0) => { const t = t0.replace(/\b(genin|chunin|jonin|kage)\b/g, (m) => m.charAt(0).toUpperCase() + m.slice(1)); return t.charAt(0).toUpperCase() + t.slice(1).replace(/[.]$/, "") + "."; }, nin = typeof p.rank === "number" && !p.plain && p.path !== "civilian" ? RANKS[Math.min(4, p.rank - 1)] || RANKS[0] : null;
  const rows = [["Age", x.alive ? (typeof x.age === "number" ? x.age : null) : x.died ? "Died in " + x.died : x.p ? "Dead" : null], ["Rank", x.alive ? of("work") || nin : null], ["Clan", x.clan && x.clan !== "Civilian-born" ? x.clan : null], ["From", x.vid && x.vid !== c.village ? vName2(x.vid) : null], ["Character", of("character")], ["Closeness", rel !== null && x.alive ? relState(rel).n.replace(/^./, (q) => q.toUpperCase()) : null], ["Power", of("strength")]].filter(([, v]) => v !== null && v !== undefined && v !== "");
  return <aside ref={box} className="nm-card" role="tooltip" style={{ left: at2 ? at2.left : -9999, top: at2 ? at2.top : 0, background: T.panel2, color: T.text, border: "1px solid " + T.line, visibility: at2 ? "visible" : "hidden" }}>
    <span className="nm-f" style={{ background: T.panel, borderColor: T.line, filter: x.alive ? undefined : "grayscale(.85)" }}>{look && <Figure look={look} w={92} h={108} crop="bust" still />}</span>
    <div><b style={{ fontFamily: SERIF }}>{x.n}</b><i style={{ color: T.soft }}>{x.as.filter(Boolean)[0] || (x.id ? "Known in the whole country" : "Somebody you know")}</i><dl>{rows.slice(0, 5).map(([k, v]) => <React.Fragment key={k}><dt style={{ color: T.dim }}>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl></div>
    {last && last.t.length < 150 && <p style={{ color: T.soft }}>{last.y ? "In " + last.y + ": " : ""}{up(last.t)}</p>}
    {also.length > 0 && <p className="nm-a" style={{ color: T.soft, borderColor: T.line }}>You also know {also.map((q) => q.n + (q.as[0] ? ", " + q.as[0].replace(/^./, (m) => m.toLowerCase()) : "")).join(", and ")}. {also.length > 1 ? "They are" : "That is"} somebody else.</p>}
  </aside>;
}
