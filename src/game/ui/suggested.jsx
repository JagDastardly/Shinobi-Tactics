/* Suggested actions on the main page, and the frame that shows where they are.
     Suggested   what somebody wants from their life, and up to three things they could do for it this year, each with a reason that is true (core/suggest.js)
     Lead        goes along with the player from button to button. It never does the last thing by itself: that is the player's decision
   After two times the button opens the place at once. c.sug keeps the wish and what was done or left alone */
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T, THEME } from "../core/theme.js";
import { STEPS, WISHES, wishesFor } from "../data/wishes.js";
import { TIME, hasTime } from "../core/time.js";
import { Modal } from "./pieces.jsx";
import { nowShown, suggest, wasDone } from "../core/suggest.js";
import { factsOf } from "../systems/suggestFacts.js";
import { peopleRows } from "../screens/character.jsx";
import { useTour } from "./tourState.js";

const EV = "shinobi-lead", KINDS = { duty: ["1 Duty action", "#c0604c"], own: ["1 Training action", "#5b8fc4"], people: ["1 People action", "#6fa56a"], any: ["1 Spare action", "#c39a3c"] };
let lead = null; const setLead = (v) => { lead = v; window.dispatchEvent(new CustomEvent(EV)); };
const useLead = () => { const [, f] = useState(0); useEffect(() => { const h = () => f((n) => n + 1); window.addEventListener(EV, h); return () => window.removeEventListener(EV, h); }, []); return lead; };
/* the row of a person on the page Relationships. Without one there is nothing to suggest */
function withRow(game, s, F) {
  const who = { sore: F.sore, bond: F.bond && F.bond.n, child: F.child && F.child.n }[s.id]; if (!who) return s; const first = String(who).split(" ")[0], r = peopleRows(game).find((q) => !q.dis && new RegExp("\\b" + first.replace(/[^A-Za-z]/g, "") + "\\b").test(q.l)); if (!r) return null;
  return { ...s, way: s.way.slice(0, 2).concat([[r.l, `[data-row="${r.k}"]`]]) };
}
export function Suggested({ game, o, skip }) {
  knowsFacts(o); const { c, commit, accent } = game, F = factsOf(c, o), wishes = wishesFor(F), wish = wishes.includes((c.sug || {}).wish) ? c.sug.wish : "any", on = useLead();
  const l = suggest(F, { ...(c.sug || {}), wish }, 7).map((s) => withRow(game, s, F)).filter((s) => s && (wish !== "any" || !(skip || []).includes(s.id))).slice(0, 3); nowShown(l.map((s) => s.id));
  if (c.age < 4 || c.alive === false) return null;
  return <section data-suggested className="sg" aria-label="Suggested actions">
    <div className="sg-h"><h2 style={{ fontFamily: SERIF, color: T.text }}>Suggested Actions</h2><label style={{ color: T.soft }}>What you want from your life<select data-do="wish" value={wish} onChange={(e) => { const v = e.target.value; commit((z) => { z.sug = { ...(z.sug || {}), wish: v }; }); }} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }}>{wishes.map((k) => <option key={k} value={k}>{WISHES[k][0]}</option>)}</select></label></div>
    {l.length ? <div className="sg-l">{l.map((s) => { const k = KINDS[s.cost]; return <article key={s.id} data-sug={s.id} style={{ background: T.panel, border: "1px solid " + (on && on.id === s.id ? T.gold : T.line) }}>
      <h3 style={{ fontFamily: SERIF, color: T.text }}>{s.t}</h3><p style={{ color: T.soft }}>{s.why}</p>
      <p className="sg-w" style={{ color: T.dim }}>{s.way.map((w) => w[0]).join(" → ")}</p>
      <div className="sg-f"><span style={{ color: k ? T.text : T.soft, borderColor: k ? k[1] : T.line }}>{k ? k[0] : "Takes no time"}</span><button data-do="sug-go" onClick={() => setLead({ id: s.id, t: s.t, way: s.way, y: c.year, auto: s.knows })} style={{ background: accent + "22", border: "1px solid " + accent, color: T.text }}>{s.knows ? "Go There" : "Show Me the Way"}</button></div>
    </article>; })}</div> : <p style={{ color: T.dim }}>{c.actions > 0 ? "There is nothing special to suggest right now. Everything that you can do is under Explore and Character." : "You have used all of your time for this year."}</p>}
  </section>;
}
const under = (e) => { const top = [...document.querySelectorAll(".sl-modal-sheet")].pop(); return !!top && !top.contains(e); };
const seen = (e) => { if (under(e)) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && e.offsetParent !== null && !e.disabled; };
const find = (sel) => { for (const s of sel.split(",")) { const e = [...document.querySelectorAll(s.trim())].find(seen); if (e) return e; } return null; };
export function Lead({ game }) {
  const s = useLead(), tour = useTour(), { c, bt, ui, commit } = game, [at, setAt] = useState(null), pressed = useRef(0);
  const off = !s || !c || c.alive === false || !!bt || ui !== "life" || !!tour.cur || s.y !== c.year; useEffect(() => { if (s && c && s.y !== c.year) setLead(null); });
  useEffect(() => {
    if (off) { setAt(null); return undefined; } const last = s.way.length - 1, done = () => { setLead(null); commit((z) => { z.sug = wasDone(z.sug, s.id); }); };
    const look = () => { let i = last, e = null; for (; i >= 0; i--) { e = find(s.way[i][1]); if (e) break; } if (!e) { setAt((o) => (o ? null : o)); return; }
      if (s.auto && i < last && Date.now() - pressed.current > 420) { pressed.current = Date.now(); e.click(); return; }
      const z = Number(window.getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1, r = e.getBoundingClientRect(), b = [i, Math.round(r.left / z), Math.round(r.top / z), Math.round(r.width / z), Math.round(Math.min(r.height, window.innerHeight * 0.7) / z)];
      setAt((o) => { if (!o || o[0] !== i) { if (r.top < 70 || r.bottom > window.innerHeight - 60) e.scrollIntoView({ block: "center" }); } return o && o.join() === b.join() ? o : b; }); };
    const press = (ev) => { const e = find(s.way[last][1]); if (e && e.contains(ev.target) && ev.isTrusted !== undefined) setTimeout(done, 30); };
    look(); const id = setInterval(look, 160); document.addEventListener("click", press, true); return () => { clearInterval(id); document.removeEventListener("click", press, true); };
  }, [s, off]); // eslint-disable-line
  if (off) return null; const i = at ? at[0] : 0, low = !at || at[2] + at[4] / 2 < window.innerHeight * 0.5, b = { background: "transparent", color: T.soft, border: "1px solid " + T.line };
  return <>
    {at && <div className="to-box sg-box" aria-hidden style={{ left: at[1] - 5, top: at[2] - 5, width: at[3] + 10, height: at[4] + 10, borderColor: T.gold }} />}
    <aside data-lead={s.id} className={"to-card" + (low ? " is-low" : " is-high")} role="status" aria-live="polite" style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line, borderTop: "3px solid " + T.gold, boxShadow: "0 18px 44px " + T.shadow }}>
      <div className="to-h"><span style={{ color: T.gold }}>Step {i + 1} of {s.way.length}</span></div><b style={{ fontFamily: SERIF }}>{s.t}</b>
      <p style={{ color: T.soft }}>{!at ? "Close what is open, and you will see the next button." : i === s.way.length - 1 ? "Here it is: " + s.way[i][0] + ". What you do is up to you." : "Press " + s.way[i][0] + ". The golden frame shows you where it is."}</p>
      <div className="to-f">{i < s.way.length - 1 && !s.auto && <button data-do="lead-go" onClick={() => setLead({ ...s, auto: true })} style={{ background: T.gold, color: THEME.light ? "#f6f0e0" : "#1a1208" }}>Take Me There</button>}<button data-do="lead-stop" onClick={() => setLead(null)} style={b}>I Will Find It Myself</button></div>
    </aside></>;
}
/* Everything that one kind of time can be spent on this year, with the reason and the way there. It opens from the bar at the top. facts: what only the screen knows */
let lastFacts = {}; export const knowsFacts = (o) => { lastFacts = o || {}; };
export function timeModal(game) {
  const { modal, setModal, c, accent } = game; if (!c || typeof modal !== "string" || !modal.startsWith("time:")) return null; const kind = modal.slice(5); if (!TIME[kind]) return null; const F = factsOf(c, lastFacts);
  const all = Object.entries(STEPS).filter(([, S]) => S.can(F)).map(([id, S]) => ({ id, S, cost: (typeof S.cost === "function" ? S.cost(F) : S.cost) || null })).filter((x) => (kind === "any" ? !!x.cost : x.cost === kind)).map((x) => withRow(game, { id: x.id, t: x.S.t(F), why: x.S.why(F), cost: x.cost, way: x.S.way.map(([n, q]) => [n, typeof q === "function" ? q(F) : q]) }, F)).filter(Boolean), has = hasTime(c, kind === "any" ? "duty" : kind);
  return <Modal wide title={TIME[kind][0].toUpperCase() + " TIME"} accent={accent} onClose={() => setModal(null)}>
    <p style={{ color: T.soft, fontFamily: SERIF }}>{TIME[kind][1]}{kind === "any" ? " It can go on everything in this list." : ""}</p>{!has && <p style={{ color: T.gold }}>You have none of it left this year.</p>}
    <div className="sg-l" data-timelist={kind} style={{ marginTop: 12 }}>{all.map((s) => <article key={s.id} data-timefor={s.id} style={{ background: T.panel, border: "1px solid " + T.line }}><h3 style={{ fontFamily: SERIF, color: T.text }}>{s.t}</h3><p style={{ color: T.soft }}>{s.why}</p><p className="sg-w" style={{ color: T.dim }}>{s.way.map((w) => w[0]).join(" → ")}</p><div className="sg-f"><button data-do="time-go" onClick={() => { setModal(null); setLead({ id: s.id, t: s.t, way: s.way, y: c.year, auto: false }); }} style={{ background: accent + "22", border: "1px solid " + accent, color: T.text }}>Show Me the Way</button></div></article>)}</div>
    {!all.length && <p style={{ color: T.dim }}>There is nothing that needs this kind of time right now.</p>}
  </Modal>;
}
