/* The tutorial on screen: one small card, and a frame round the thing it is talking about. The page stays usable under it.
   What it says is data/tour.js, and how far it has got is ui/tourState.js. */
import { named } from "../next/nav.js";
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T, THEME } from "../core/theme.js";
import { TOUR, start } from "../data/tour.js";
import { hasTime } from "../core/time.js";
import { peopleRows } from "../screens/character.jsx";
import { Modal } from "./pieces.jsx";
import { playChapter, put, setTour, useTour } from "./tourState.js";

const under = (e) => { const top = [...document.querySelectorAll(".sl-modal-sheet")].pop(); return !!top && !top.contains(e); }; /* behind a window that is open: the step has to close it first */
const visible = (e) => { if (under(e)) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && window.getComputedStyle(e).visibility !== "hidden"; };
const find = (sel) => { if (!sel) return null; for (const s of sel.split(",")) { const e = [...document.querySelectorAll(s.trim())].find(visible); if (e) return e; } return null; };

export function Tour({ game }) {
  const s = useTour(); const { c, bt, ui } = game; const [box, setBox] = useState(null); const was = useRef(null), at = useRef(""), moved = useRef({});
  const g = { ...game, hasOwn: hasTime(c, "own"), canPeople: hasTime(c, "people") && peopleRows(game).some((r) => !r.dis) };
  const busy = c.alive === false || ui !== "life" || !!(game.quest || c.contractRun || game.arrival || game.yearFlash != null || game.film || game.wayAsk || c.bornAsk || (c.temperAsk || []).length || (c.nindoAsk && c.rank >= 2 && !c.pending) || (c.scenes || []).length || c.sceneOut || c.dilemma || c.scene || c.investiture || c.eyeAwake || c.chunin || c.trial || c.pending || c.tourAsk);
  const ch = s.cur && TOUR.find((x) => x.id === s.cur.id), step = ch && ch.steps[s.cur.i];
  /* the next chapter this life has reached */
  useEffect(() => { if (busy || s.cur || s.mode === "off" || bt) return; const n = TOUR.find((x) => !s.done.includes(x.id) && (s.mode === "all" || x.basic) && (x.where ? x.where(g) : !game.modal) && x.when(g)); if (n) put({ cur: { id: n.id, i: 0 } }); });
  const next = () => { if (!ch) return; if (s.cur.i + 1 < ch.steps.length) put({ cur: { id: ch.id, i: s.cur.i + 1 } }); else put({ cur: null, done: s.done.concat(ch.id) }); };
  const place = ch ? ch.id + ":" + s.cur.i : "";
  if (step && !busy && at.current !== place) { at.current = place; was.current = start(g); }
  const away = !!step && ((step.in === "fight") !== !!bt) && !(ch.id === "fight" && s.cur.i === 0);
  useEffect(() => {
    if (!step || busy) return undefined;
    /* a fight that ended early takes the rest of its chapter with it */
    if (step.in === "fight" && !bt) { put({ cur: null, done: s.done.concat(ch.id) }); return undefined; }
    if (step.done && step.done(g, was.current || start(g))) { const id = setTimeout(next, 60); return () => clearTimeout(id); }
    return undefined;
  });
  useEffect(() => {
    if (!step || busy || away) { setBox(null); return undefined; }
    /* the page is opened for the player when a step begins, and never again after the thing has been on the screen: whoever presses it, or goes somewhere else, is not pulled back. The card has a button for that */
    const look = () => {
      const e = find(step.at), m = moved.current.p === place ? moved.current : (moved.current = { p: place, n: 0, at: 0, ok: false });
      if (!e) { if (step.at && step.go && !m.ok && m.n < 4 && Date.now() - m.at > 1100 && !(step.done && step.done(g, was.current || start(g)))) { m.n += 1; m.at = Date.now(); step.go(g); return; } setBox(null); return; }
      m.ok = true; const z = Number(window.getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1, r = e.getBoundingClientRect(); const b = [Math.round(r.left / z), Math.round(r.top / z), Math.round(r.width / z), Math.round(Math.min(r.height, window.innerHeight * 0.7) / z)]; setBox((o) => (o && o.join() === b.join() ? o : b)); };
    look(); const e0 = find(step.at); if (e0 && !step.at.includes("sheet")) { const r = e0.getBoundingClientRect(); if (r.top < 70 || r.bottom > window.innerHeight - 40) e0.scrollIntoView({ block: "center" }); }
    const id = setInterval(look, 160); return () => clearInterval(id);
  }, [place, busy, away, game.modal, game.dest, game.charTab]); // eslint-disable-line
  const show = !!step && !busy && !away; useEffect(() => { document.body.classList.toggle("sl-tour", show); return () => document.body.classList.remove("sl-tour"); }, [show]);
  if (!show) return null;
  /* what comes after the last card, and when. A chapter that waits inside a window is only named if nothing else is left */
  const last = s.cur.i + 1 === ch.steps.length, rest = last ? TOUR.filter((x) => x.id !== ch.id && x.needs && !s.done.includes(x.id) && (s.mode === "all" || x.basic)) : [], then = rest.find((x) => !x.where) || rest[0], from = !then ? "" : then.where ? then.opens || "" : then.can(g) ? "" : then.needs;
  const low = !box || box[1] + box[3] / 2 < window.innerHeight * 0.5; const btn = (main) => (main ? { background: T.gold, color: THEME.light ? "#f6f0e0" : "#1a1208" } : { background: "transparent", color: T.soft, border: "1px solid " + T.line });
  return <>
    {box && <div className="to-box" aria-hidden style={{ left: box[0] - 5, top: box[1] - 5, width: box[2] + 10, height: box[3] + 10, borderColor: T.gold }} />}
    <aside className={"to-card" + (low ? " is-low" : " is-high")} role="status" aria-live="polite" data-tour={ch.id} data-step={s.cur.i} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line, borderTop: "3px solid " + T.gold, boxShadow: "0 18px 44px " + T.shadow }}>
      <div className="to-h"><span style={{ color: T.gold }}>{ch.n} · {s.cur.i + 1} of {ch.steps.length}</span><button data-do="tour-end" onClick={() => put({ mode: "off", cur: null })} style={{ color: T.soft }}>Stop the tutorial</button></div>
      <b style={{ fontFamily: SERIF }}>{step.t}</b><p style={{ color: T.soft }}>{named(typeof step.d === "function" ? step.d(g) : step.d)}</p>
      {/* why there is no button to go on, and what comes after the last card of a chapter */}
      {step.done && <small className="to-wait" style={{ color: T.gold }}>{last ? "The chapter ends when you have done this." : "The next step comes when you have done this."}</small>}{last && then && <small className="to-wait" data-tour-then style={{ color: T.dim }}>Next chapter: {then.n}.{from ? " " + from : ""}</small>}
      <div className="to-f">{!box && step.at && step.go && moved.current.p === place && moved.current.ok && <button data-do="tour-back" onClick={() => step.go(g)} style={btn(true)}>Show Me</button>}{step.act && <button data-do="tour-act" onClick={() => step.act[1](g)} style={btn(true)}>{step.act[0]}</button>}{!step.done && <button data-do="tour-next" onClick={next} style={btn(true)}>{s.cur.i + 1 < ch.steps.length ? "Next" : "Done"}</button>}{step.done && <button data-do="tour-skip" onClick={next} style={btn(false)}>Skip this step</button>}<button data-do="tour-skip-chapter" onClick={() => put({ cur: null, done: s.done.concat(ch.id) })} style={btn(false)}>Skip chapter</button></div>
    </aside></>;
}

/* the list of chapters, under Options and More */
export function tourModal(game) { return game.modal === "tour" ? <Chapters game={game} /> : null; }
function Chapters({ game }) {
  const s = useTour(); const { c, accent, setModal, ui, tourAsk, setTourAsk } = game; const live = c && c.alive !== false && ui === "life"; const g = c ? { ...game, hasOwn: hasTime(c, "own") } : null;
  const mode = (m, n, d) => <button key={m} role="radio" aria-checked={s.mode === m} data-tour-mode={m} onClick={() => (s.mode === m ? null : setTour(m))} style={{ border: "1px solid " + (s.mode === m ? T.gold : T.line), background: s.mode === m ? T.gold + "22" : T.panel, color: T.text }}><b style={{ fontFamily: SERIF }}>{n}</b><span style={{ color: T.soft }}>{d}</span></button>;
  return <Modal wide title="TUTORIAL" accent={accent} onClose={() => setModal(null)}>
    <p style={{ color: T.soft, fontSize: 14, lineHeight: 1.5 }} className="mb-3">Short chapters that open when they are useful in your life. You learn everything by doing it, and it costs you nothing.</p>
    <div className="nd-grid is-3" role="radiogroup" aria-label="Tutorial">{mode("all", "Everything", "All " + ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][TOUR.length] + " chapters.")}{mode("basic", "Only the basics", "Your shinobi, a year, and a fight.")}{mode("off", "Off", "Nothing opens by itself.")}</div>
    <label className="lk-dye" style={{ color: T.text, marginTop: 12 }}><input type="checkbox" checked={tourAsk !== "never"} onChange={(e) => setTourAsk(e.target.checked ? "ask" : "never")} /> Offer it when a new life begins</label>
    <div className="ch-sub" style={{ color: T.dim }}>Play a chapter now</div>
    {!live && <p style={{ color: T.soft, fontSize: 13.5 }}>{c ? "The tutorial needs the interface called A Life Worth Living, under Options, Display." : "Open a life first."}</p>}
    <div className="mm-l">{TOUR.map((x) => { const ok = live && x.can(g); return <button key={x.id} data-chapter={x.id} disabled={!ok} onClick={() => { setModal(null); playChapter(x.id); }} style={{ border: "1px solid " + T.line, background: T.panel, color: ok ? T.text : T.dim }}><b>{x.n}{s.done.includes(x.id) ? " ✓" : ""}</b><span style={{ color: ok ? T.soft : T.dim }}>{ok || !live ? x.steps.length + " steps" : x.needs}</span></button>; })}</div>
  </Modal>;
}
/* asked once when somebody is born */
export function TourAsk({ game, Ask, Say, Go }) {
  const { commit, setTourAsk } = game; const [never, setNever] = useState(false); const go = (m) => { if (never) setTourAsk("never"); setTour(m); commit((c2) => { c2.tourAsk = null; }); };
  return <Ask k="tour" head="BEFORE YOU BEGIN" title="Would you like to be shown around?" tone={T.gold}>
    <Say>The tutorial is a few short steps at a time, when they matter. You can stop it whenever you like, and play any part again from Options.</Say>
    <div className="ch-acts"><Go k="tour-all" l="Guide me" tone={T.gold} on={() => go("all")} /><Go k="tour-basic" l="Only the basics" quiet on={() => go("basic")} /><Go k="tour-off" l="No thanks" quiet on={() => go("off")} /></div>
    <label className="lk-dye" style={{ color: T.soft }}><input type="checkbox" data-tour-never checked={never} onChange={(e) => setNever(e.target.checked)} /> Do not show this again</label>
  </Ask>;
}
