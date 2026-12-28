/* The frame in which clans, villages and worlds are made: what you have so far on the left, always in sight, and one step at a time beside it.
     steps  [{ k, n, no: what is still missing here, or nothing, body }]    side: the picture    foot(missing, goTo): the buttons at the bottom
   Every step can be opened at any time. Nothing has to be decided in this order */
import { COLOR_NAMES } from "../data/ownEyes.js";
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T } from "../core/theme.js";

export function MakerFrame({ steps, side, foot, col, start, onStep }) {
  const [at, set0] = useState(start && steps.some((s) => s.k === start) ? start : steps[0].k), set = (k) => { set0(k); if (onStep) onStep(k); }, top = useRef(null), i = Math.max(0, steps.findIndex((s) => s.k === at)), S = steps[i], first = useRef(true), miss = steps.filter((s) => s.no);
  useEffect(() => { if (first.current) { first.current = false; return; } if (top.current && top.current.scrollIntoView) top.current.scrollIntoView({ block: "nearest" }); }, [at]);
  return <div className="mf" ref={top} data-maker={S.k}>
    <aside className="mf-s" style={{ background: T.panel, border: "1px solid " + T.line }}>{side}</aside>
    <div className="mf-m"><div className="mf-t" role="tablist" aria-label="Steps">{steps.map((s) => <button key={s.k} type="button" role="tab" data-step={s.k} aria-selected={s.k === S.k} onClick={() => set(s.k)} style={{ color: s.k === S.k ? T.text : T.soft, borderBottom: "2px solid " + (s.k === S.k ? col || T.gold : "transparent") }}>{s.n}{s.no ? <i style={{ background: T.gold }} aria-label="Something is missing here" /> : null}</button>)}</div>
      <div className="mf-b">{S.body}</div>
      <div className="mf-n">{i > 0 && <button type="button" className="ch-b" data-do="step-back" onClick={() => set(steps[i - 1].k)} style={{ background: "transparent", border: "1px solid " + T.line, color: T.soft }}>{"\u2190"} {steps[i - 1].n}</button>}{i < steps.length - 1 && <button type="button" className="ch-b" data-do="step-on" onClick={() => set(steps[i + 1].k)} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>{steps[i + 1].n}</button>}</div>
      {foot && <div className="mf-f" style={{ borderTop: "1px solid " + T.line }}>{foot(miss, set)}</div>}
    </div></div>;
}
/* a heading inside a step, with one line under it */
export const Ask = ({ t, s, children }) => <section className="mf-q"><h4 style={{ fontFamily: SERIF, color: T.text }}>{t}</h4>{s && <p style={{ color: T.soft }}>{s}</p>}{children}</section>;
export const Card = ({ on, col, t, s, x, ...p }) => <button type="button" aria-pressed={!!on} {...p} style={{ background: on ? (col || T.gold) + "2e" : T.panel, border: "1px solid " + (on ? col || T.gold : T.line), color: T.text }}><b>{t}</b>{x && <em style={{ color: T.gold }}>{x}</em>}{s && <span style={{ color: T.soft }}>{s}</span>}</button>;
export const Dots = ({ of, value, put, label, k }) => <div className="lk-dots" role="radiogroup" aria-label={label}>{of.map((h, i) => <button key={h} type="button" role="radio" data-color={(k || "color") + ":" + i} aria-checked={value === h} aria-label={COLOR_NAMES[h] || label + " " + (i + 1)} title={COLOR_NAMES[h]} onClick={() => put(h, i)} style={{ background: h, boxShadow: value === h ? "0 0 0 2px " + T.bg + ", 0 0 0 4px " + T.text : "none" }} />)}</div>;
