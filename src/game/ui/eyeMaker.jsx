/* Designing the eyes of a clan. On the left is what people will see: the iris large, the same eye in a face, and what it becomes as the bloodline grows.
   On the right somebody can take a finished one and be done, or go on and change every part of it (data/ownEyes.js) */
import { useLost } from "./canvases.js";
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { AROUND, COLOR_NAMES, EYE_COLORS, INKS, MARK_GROUPS, MARK_NAMES, PUPILS, READY, SPANS, TILTS, WHITE_NAMES, mendEye, someEye } from "../data/ownEyes.js";
import { mend } from "../data/looks.js";
import { drawMade } from "./ownEye.js";
import { Figure } from "./look.jsx";

const dpr = () => Math.min(2, window.devicePixelRatio || 1);
/* the iris alone, on paper. grow: what has happened to it since */
export function MadeIris({ eye, size = 64, grow }) { const lost = useLost();
  const cv = useRef(null), e = mendEye(eye), key = JSON.stringify([e, size, grow]); useEffect(() => { const el = cv.current; if (!el || !e) return; const px = Math.round(size * dpr()); el.width = el.height = px; const g = el.getContext("2d"); drawMade(g, px / 2, px / 2, px / 2 - 2, { ...e, grow: grow || [] }, 0); }, [key, lost]); return <canvas ref={cv} aria-hidden style={{ width: size, height: size, display: "block" }} />;
}
const Line = ({ n, children }) => <div className="ey-l"><b style={{ color: T.soft }}>{n}</b><div>{children}</div></div>;
/* the picture after the bloodline has grown: once deeper, once wider, and as far as it can go */
const LATER = [["now", "Now", []], ["deep", "Deeper", ["deep"]], ["wide", "Wider", ["wide"]], ["both", "At the End", ["deep", "wide", "deep"]]];
/* look: whose face it is shown in */
export function EyeMaker({ eye, put, look, col }) {
  const e = mendEye(eye), key = JSON.stringify(e), [later, setLater] = useState("now"), [tab, setTab] = useState("ready"), [group, setGroup] = useState(() => Object.keys(MARK_GROUPS).find((g) => MARK_GROUPS[g][e.mark]) || "Plants"), to = (p) => { const x = { ...e, ...p }; if (p.only === null) delete x.only; put(x); }, grow = LATER.find((l) => l[0] === later)[2], pick = (on) => ({ background: on ? col + "2e" : T.panel, border: "1px solid " + (on ? col : T.line), color: T.text });
  const face = { ...mend(look || {}), ...(look && look.fin ? { fin: look.fin, eyeArt: look.eyeArt } : {}), glasses: "none", mask: "none", hat: "none" }, seen = (p, on) => ({ ...face, eyeKind: { k: "made", ...e, grow, on: on !== false, ...p } });
  const Chips = ({ of, k, v, num }) => Object.entries(of).map(([id, n]) => <button key={id} type="button" data-eye={k + ":" + id} aria-pressed={String(v) === id} onClick={() => to({ [k]: num ? +id : id })} style={pick(String(v) === id)}>{n}</button>), Dots = ({ k, v }) => EYE_COLORS.map((h, i) => <button key={h} type="button" className="ey-c" data-eye={k + ":" + i} aria-pressed={v === h} aria-label={COLOR_NAMES[h]} title={COLOR_NAMES[h]} onClick={() => to({ [k]: h })} style={{ background: h, boxShadow: v === h ? "0 0 0 2px " + T.bg + ", 0 0 0 4px " + T.text : "none" }} />);
  const Views = ({ of, k, v }) => <div className="ey-w">{Object.entries(of).map(([id, n]) => <button key={id} type="button" data-eye={k + ":" + id} aria-pressed={v === id} onClick={() => to({ [k]: id })} style={pick(v === id)}><Figure look={seen({ [k]: id })} w={150} h={62} crop="eyes" /><span>{n}</span></button>)}</div>;
  const TABS = [["ready", "Finished Eyes"], ["pattern", "Pattern"], ["colors", "Colors"], ["eye", "The Eye"]];
  return <div className="ey" data-eyemaker>
    <div className="ey-v" style={{ background: T.panel, border: "1px solid " + T.line }}><MadeIris eye={e} size={132} grow={grow} /><Figure look={seen({})} w={200} h={86} crop="eyes" />
      <div className="ey-g" role="group" aria-label="How it changes as the bloodline grows">{LATER.map(([k, n, g]) => <button key={k} type="button" data-later={k} aria-pressed={later === k} onClick={() => setLater(k)} style={pick(later === k)}><MadeIris eye={e} size={36} grow={g} /><span>{n}</span></button>)}</div><p style={{ color: T.dim }}>It changes as the bloodline grows.</p></div>
    <div className="ey-o">
      <div className="ey-t" role="tablist" aria-label="Eyes">{TABS.map(([k, n]) => <button key={k} type="button" role="tab" data-eyetab={k} aria-selected={tab === k} onClick={() => setTab(k)} style={{ color: tab === k ? T.text : T.soft, borderBottom: "2px solid " + (tab === k ? col : "transparent") }}>{n}</button>)}</div>
      {tab === "ready" && <div className="ey-m is-ready">{Object.entries(READY).map(([k, [n, x]]) => { const on = JSON.stringify(mendEye(x)) === key; return <button key={k} type="button" data-ready={k} aria-pressed={on} onClick={() => put({ ...x })} style={pick(on)}><MadeIris eye={x} size={62} /><span>{n}</span></button>; })}<button type="button" data-do="some-eye" onClick={() => put(someEye())} style={{ ...pick(false), borderStyle: "dashed" }}><b style={{ color: T.gold, fontFamily: SERIF }}>Surprise me</b></button></div>}
      {tab === "pattern" && <><div className="ey-t is-in" role="tablist" aria-label="Kinds of marks">{Object.keys(MARK_GROUPS).map((g) => <button key={g} type="button" role="tab" data-marks={g} aria-selected={group === g} onClick={() => setGroup(g)} style={{ color: group === g ? T.text : T.soft, borderBottom: "2px solid " + (group === g ? col : "transparent") }}>{g}</button>)}</div>
        <div className="ey-m is-ready">{Object.entries(MARK_GROUPS[group]).map(([k, n]) => <button key={k} type="button" data-eye={"mark:" + k} aria-pressed={e.mark === k} onClick={() => to({ mark: k })} style={pick(e.mark === k)}><MadeIris eye={{ ...e, mark: k }} size={56} /><span>{n}</span></button>)}</div>
        {e.mark !== "none" && <><Line n="How many"><Chips of={{ 1: "1", 2: "2", 3: "3", 4: "4", 5: "5", 6: "6", 7: "7", 8: "8" }} k="n" v={e.n} num /></Line><Line n="Direction"><Chips of={TILTS} k="tilt" v={e.tilt} num /></Line></>}
        <Line n="Pupil"><Chips of={PUPILS} k="pupil" v={e.pupil} /></Line><Line n="Rings"><Chips of={{ 0: "None", 1: "One", 2: "Two", 3: "Three" }} k="rings" v={e.rings} num /></Line></>}
      {tab === "colors" && <><Line n="Iris"><Dots k="c" v={e.c} /></Line><Line n="Second Color"><Dots k="c2" v={e.c2} /></Line><Line n="Marks"><Chips of={INKS} k="ink" v={e.ink} /></Line>{e.span !== "whole" && <Line n="White of the Eye"><Chips of={WHITE_NAMES} k="white" v={e.white} /></Line>}</>}
      {tab === "eye" && <><h5 style={{ color: T.text, fontFamily: SERIF }}>How much of the eye does it change?</h5><Views of={SPANS} k="span" v={e.span} /><h5 style={{ color: T.text, fontFamily: SERIF }}>What shows around the eyes while they are used?</h5><Views of={AROUND} k="round" v={e.round} /><h5 style={{ color: T.text, fontFamily: SERIF }}>Is it in both eyes?</h5><div className="ey-w">{[[null, "In Both Eyes"], ["R", "In One Eye"]].map(([v, n]) => <button key={n} type="button" data-eye={"only:" + (v || "both")} aria-pressed={(e.only || null) === v} onClick={() => to({ only: v })} style={pick((e.only || null) === v)}><Figure look={seen({ only: v || undefined })} w={150} h={62} crop="eyes" /><span>{n}</span></button>)}</div></>}
      <p className="ey-n" style={{ color: T.dim }}>{MARK_NAMES[e.mark]}{e.mark !== "none" ? ", " + e.n : ""}. {SPANS[e.span]}.</p>
    </div></div>;
}
