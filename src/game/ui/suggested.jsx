/* Suggested actions on the main page, and what takes the player to them.
     Suggested   what somebody wants from their life, and up to three things they could do for it this year, each with a reason that is true (core/suggest.js)
     Lead        opens the pages on the way, one after another, so that the player sees where they are, and puts a frame around the very thing. It never does the last thing
                 by itself: that costs something or decides something, and is up to the player
   c.sug keeps the wish and what was done or left alone */
import { named } from "../next/nav.js";
import { costWord } from "../core/time.js";
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { STEPS, WISHES, wishesFor } from "../data/wishes.js";
import { TIME, hasTime, timeOf } from "../core/time.js";
import { Modal } from "./pieces.jsx";
import { nowShown, suggest, wasDone } from "../core/suggest.js";
import { factsOf } from "../systems/suggestFacts.js";
import { destsOf } from "../life/destinations.js";
import { peopleRows } from "../screens/character.jsx";
import { useTour } from "./tourState.js";
import { firstName } from "../core/text.js";

const EV = "shinobi-lead", KINDS = { duty: [1, "#c0604c"], own: [1, "#5b8fc4"], people: [1, "#6fa56a"], any: [1, "#c39a3c"] };
let lead = null; const setLead = (v) => { lead = v; window.dispatchEvent(new CustomEvent(EV)); };
const useLead = () => { const [, f] = useState(0); useEffect(() => { const h = () => f((n) => n + 1); window.addEventListener(EV, h); return () => window.removeEventListener(EV, h); }, []); return lead; };
/* the way to a person on the page Relationships: a teammate has a window of their own, everybody else a row. Without one there is nothing to suggest */
const quo = (n) => String(n || "").replace(/["\\]/g, ""), MEND = '[data-name="Make amends"]:not([disabled]),[data-name="Ask what is wrong"]:not([disabled])';
function withRow(game, s0, F) {
  /* the page has another name for somebody without a village */
  const page = destsOf(game.c).find((d) => d[0] === "explore")[1], s = { ...s0, way: s0.way.map((w) => (w[0] === "Explore" ? [page, w[1]] : w)) }, to = (l) => ({ ...s, way: s.way.slice(0, 2).concat(l) });
  if (s.id === "sore") return to([["", `[data-mate="${quo(F.soreFull)}"]`], ["", MEND]]); if (s.id === "bond" && F.bond.mate) return to([["", `[data-mate="${quo(F.bond.full)}"]`], ["", `[data-name="Spar with ${quo(F.bond.n)}"]:not([disabled]),[data-name="Confide in ${quo(F.bond.n)}"]:not([disabled])`]]);
  const who = { bond: F.bond && F.bond.n, child: F.child && F.child.n }[s.id]; if (!who) return s; const first = firstName(who), r = peopleRows(game).find((q) => !q.dis && !q.mate && new RegExp("\\b" + first.replace(/[^A-Za-z]/g, "") + "\\b").test(q.l)); return r ? to([["", `[data-row="${r.k}"]`]]) : null;
}
/* the pages and buttons on the way, as they are named on the screen. The very thing itself has no name here, because the title says it */
const wayText = (s) => named(s.way.map((w) => w[0]).filter(Boolean).join(" › ")), begin = (s, c) => setLead({ id: s.id, t: s.t, way: s.way, cost: s.cost, note: s.note, y: c.year });
const Wish = ({ game, F }) => { const { c, commit } = game, l = wishesFor(F), wish = l.includes((c.sug || {}).wish) ? c.sug.wish : "any"; return <label style={{ color: T.soft }}>Your Focus<select data-do="wish" value={wish} onChange={(e) => { const v = e.target.value; commit((z) => { z.sug = { ...(z.sug || {}), wish: v }; }); }} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }}>{l.map((k) => <option key={k} value={k}>{WISHES[k][0]}</option>)}</select></label>; };
/* one thing that somebody could do: what, why, where it is, what it takes, and the button that goes there. The same card on the main page and in the window with all of them */
function Act({ s, c, accent, on, go, big }) {
  const k = KINDS[s.cost]; return <article data-sug={big ? undefined : s.id} data-timefor={big ? s.id : undefined} style={{ background: T.panel, border: "1px solid " + (on ? T.gold : T.line) }}>
    <h3 style={{ fontFamily: SERIF, color: T.text }}>{s.t}</h3><p style={{ color: T.soft }}>{s.why}</p>
    <p className="sg-w" style={{ color: T.dim }}>{wayText(s)}</p>
    <div className="sg-f"><span style={{ color: k ? T.text : T.soft, borderColor: k ? k[1] : T.line }}>{k ? costWord(c, s.cost) : s.note || "Takes no time"}</span><button data-do={big ? "time-go" : "sug-go"} aria-label={"Take me there: " + s.t} title={wayText(s) || undefined} onClick={go} style={{ background: accent + "22", border: "1px solid " + accent, color: T.text }}>Take Me There</button></div>
  </article>;
}
export function Suggested({ game, o, skip }) {
  knowsFacts(o); const { c, accent, setModal } = game, F = factsOf(c, o), wishes = wishesFor(F), wish = wishes.includes((c.sug || {}).wish) ? c.sug.wish : "any", on = useLead();
  const l = suggest(F, { ...(c.sug || {}), wish }, 7).map((s) => withRow(game, s, F)).filter((s) => s && (wish !== "any" || !(skip || []).includes(s.id))).slice(0, 3), more = everything(game, F).length - l.length; nowShown(l.map((s) => s.id));
  if (c.age < 4 || c.alive === false) return null;
  return <section data-suggested className="sg" aria-label="Suggested actions">
    <div className="sg-h"><h2 style={{ fontFamily: SERIF, color: T.text }}>Suggested Actions</h2><Wish game={game} F={F} /></div>
    {l.length ? <div className="sg-l">{l.map((s) => <Act key={s.id} s={s} c={c} accent={accent} on={on && on.id === s.id} go={() => begin(s, c)} />)}</div> : <p style={{ color: T.dim }}>{c.actions > 0 ? "There is nothing special to suggest right now. Everything that you can do is under " + destsOf(c)[1][1] + " and Character." : "You have used all of your time for this year."}</p>}
    {more > 0 && <button type="button" className="v13-link sg-more" data-do="sug-all" onClick={() => setModal("time:all")} style={{ color: accent }}>More Suggestions ({more})</button>}
  </section>;
}
const under = (e) => { const top = [...document.querySelectorAll(".sl-modal-sheet")].pop(); return !!top && !top.contains(e); };
const seen = (e) => { if (under(e)) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && window.getComputedStyle(e).visibility !== "hidden" && !e.disabled; };
const find = (sel) => { for (const s of sel.split(",")) { const e = [...document.querySelectorAll(s.trim())].find(seen); if (e) return e; } return null; };
export function Lead({ game }) {
  const s = useLead(), tour = useTour(), { c, bt, ui, commit } = game, [at, setAt] = useState(null), pressed = useRef({ i: -1, t: 0, n: 0 }), here = useRef(false);
  const off = !s || !c || c.alive === false || !!bt || !!game.film || ui !== "life" || !!tour.cur || s.y !== c.year; useEffect(() => { if (s && c && s.y !== c.year) setLead(null); });
  useEffect(() => { pressed.current = { i: -1, t: 0, n: 0 }; here.current = false; }, [s]);
  useEffect(() => {
    if (off) { setAt(null); return undefined; } const last = s.way.length - 1, done = () => { setLead(null); commit((z) => { z.sug = wasDone(z.sug, s.id); }); };
    const look = () => { let i = last, e = null; for (; i >= 0; i--) { e = find(s.way[i][1]); if (e) break; }
      /* whoever goes somewhere else after that is not brought back */
      if (here.current && i < last) { setLead(null); return; } if (!e) { setAt((o) => (o ? null : o)); return; }
      if (i < last) { const P = pressed.current, now = Date.now(); if (now - P.t < 380) return; if (P.i === i && P.n >= 3) { setAt(-1); return; } pressed.current = { i, t: now, n: P.i === i ? P.n + 1 : 1 }; e.click(); return; }
      const z = Number(window.getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1, r = e.getBoundingClientRect(), b = [i, Math.round(r.left / z), Math.round(r.top / z), Math.round(r.width / z), Math.round(Math.min(r.height, window.innerHeight * 0.7) / z)];
      if (!here.current) { here.current = true; if (r.top < 90 || r.bottom > window.innerHeight - 90) { e.scrollIntoView({ block: "center" }); return; } } setAt((o) => (o && o !== -1 && o.join() === b.join() ? o : b)); };
    const press = (ev) => { const e = find(s.way[last][1]); if (e && e.contains(ev.target)) setTimeout(done, 30); };
    look(); const id = setInterval(look, 140); document.addEventListener("click", press, true); return () => { clearInterval(id); document.removeEventListener("click", press, true); };
  }, [s, off]); // eslint-disable-line
  if (off || !at) return null; const lost = at === -1, low = lost || at[2] + at[4] / 2 < window.innerHeight * 0.5, way = wayText(s);
  return <>
    {!lost && <div className="to-box sg-box" aria-hidden style={{ left: at[1] - 5, top: at[2] - 5, width: at[3] + 10, height: at[4] + 10, borderColor: T.gold }} />}
    <aside data-lead={s.id} className={"to-card" + (low ? " is-low" : " is-high")} role="status" aria-live="polite" style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line, borderTop: "3px solid " + T.gold, boxShadow: "0 18px 44px " + T.shadow }}>
      <b style={{ fontFamily: SERIF }}>{s.t}</b>
      <p style={{ color: T.soft }}>{lost ? "It is not possible anymore this year." : (s.cost ? "It is in the golden frame, and takes " + costWord(c, s.cost) + "." : s.note ? "It is in the golden frame. What it takes depends on the choice." : "It is in the golden frame, and takes no time.") + " You decide whether to do it."}</p>
      {way && <p className="sg-w" style={{ color: T.dim, marginTop: 5 }}>{way}</p>}
      <div className="to-f"><button data-do="lead-stop" onClick={() => setLead(null)} style={{ background: "transparent", color: T.soft, border: "1px solid " + T.line }}>Close</button></div>
    </aside></>;
}
/* Everything that somebody could do this year, with the reason and the way there, sorted by what they want from their life. It opens from the suggestions, and from the bar at the top
   with one kind of time chosen. facts: what only the screen knows */
let lastFacts = {}; export const knowsFacts = (o) => { lastFacts = o || {}; };
function everything(game, F) {
  const { c } = game, wish = (c.sug || {}).wish; return Object.entries(STEPS).filter(([, S]) => S.can(F)).map(([id, S]) => ({ id, t: S.t(F), why: S.why(F), cost: (typeof S.cost === "function" ? S.cost(F) : S.cost) || null, note: S.note ? S.note(F) : "", way: S.way.map(([n, q]) => [n, typeof q === "function" ? q(F) : q]), p: S.w(F) + (wish && wish !== "any" ? (S.for[wish] || 0) * 1.4 : 0) })).map((s) => withRow(game, s, F)).filter(Boolean).sort((a, b) => b.p - a.p);
}
/* what one kind of time can go on, for the drop-down of that kind (next/menu.jsx) */
export function forTime(game, kind) { const { c } = game, l = everything(game, factsOf(c, lastFacts)).filter((x) => (kind === "any" ? x.cost : x.cost === kind)); return l.map((s) => ({ id: s.id, n: s.t, d: s.why, go: () => { game.setModal(null); begin(s, c); } })); }
export function timeModal(game) {
  const { modal, setModal, c, accent } = game; if (!c || typeof modal !== "string" || !modal.startsWith("time:")) return null; const kind = modal.slice(5); if (kind !== "all" && kind !== "free" && !TIME[kind]) return null;
  const F = factsOf(c, lastFacts), all = everything(game, F), t = timeOf(c), f = c.timeFull || t, tabs = [["all", "Everything"]].concat(Object.keys(TIME).filter((k) => (f[k] || 0) > 0 || t[k] > 0).map((k) => [k, TIME[k][0] + " (" + t[k] + ")"]), [["free", "Takes no time"]]), l = kind === "all" ? all : kind === "free" ? all.filter((x) => !x.cost) : kind === "any" ? all.filter((x) => x.cost) : all.filter((x) => x.cost === kind), has = kind === "all" || kind === "free" || hasTime(c, kind === "any" ? "duty" : kind);
  return <Modal huge title="SUGGESTIONS" accent={accent} onClose={() => setModal(null)}>
    <div className="sg-h"><div className="ar-tabs" role="tablist" aria-label="By the time it takes">{tabs.map(([k, n]) => <button key={k} role="tab" data-time-tab={k} aria-selected={kind === k} onClick={() => setModal("time:" + k)} style={{ color: kind === k ? T.text : T.soft, background: kind === k ? accent + "2e" : "transparent", border: "1px solid " + (kind === k ? accent : T.line) }}>{n}</button>)}</div><Wish game={game} F={F} /></div>
    {TIME[kind] && <p style={{ color: T.soft, fontFamily: SERIF }}>{TIME[kind][1]}{kind === "any" ? " It can go on everything in this list." : ""}</p>}{!has && <p style={{ color: T.gold }}>You have none of it left this year.</p>}
    <div className="sg-l is-all" data-timelist={kind} style={{ marginTop: 12 }}>{l.map((s) => <Act key={s.id} big s={s} c={c} accent={accent} go={() => { setModal(null); begin(s, c); }} />)}</div>
    {!l.length && <p style={{ color: T.dim }}>There is nothing special that needs this kind of time right now. Everything that you can do is under {destsOf(c)[1][1]} and Character.</p>}
  </Modal>;
}
