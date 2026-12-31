/* Hints that come up by themselves, the lines that say a thing once, and the switches for both.
   Kept apart from saves: they belong to the person playing, not to a life. */
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T, THEME, onGold } from "../core/theme.js";
import { HINTS } from "../data/hints.js";
import { taught } from "./tourState.js";
import { NUDGE } from "./nudge.js";
import { named } from "../next/nav.js";

const KEY = "shinobiLife.tips.v1", EV = "shinobi-tips";
const read = () => { let v = {}; try { v = JSON.parse(localStorage.getItem(KEY) || "null") || {}; } catch (e) { /* the usual settings */ } return { hints: v.hints !== false, labels: v.labels !== false, open: v.open === true, rings: v.rings === true, flag: v.flag !== false, off: Array.isArray(v.off) ? v.off : [] }; };
let state = read();
const put = (v) => { state = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* kept for this visit only */ } window.dispatchEvent(new CustomEvent(EV)); };
export const tips = () => state;
/* turning hints off or on brings every one of them back, the same as resetting */
export const setHints = (on) => put({ ...state, hints: on, off: [] });
/* open: a hint shows its whole text at once. Otherwise it is a small line in the corner until somebody presses it */
export const setOpen = (on) => put({ ...state, open: on });
/* the words around the wheel of the trees */
export const setRings = (on) => put({ ...state, rings: on });
/* the tab on the left edge that opens a report */
export const setFlag = (on) => put({ ...state, flag: on });
export const setLabels = (on) => put({ ...state, labels: on });
export const resetTips = () => put({ ...state, off: [] });
export function useTips() { const [, f] = useState(0); useEffect(() => { const h = () => f((n) => n + 1); window.addEventListener(EV, h); return () => window.removeEventListener(EV, h); }, []); return state; }

export const nextHint = (g) => HINTS.find((h) => { if (state.off.includes(h.id) || (h.ch && taught(h.ch))) return false; try { return !!h.when(g); } catch (e) { return false; } }) || null;

/* One at a time, never over a scene, and outside a fight not more than one a year. It is a small line in the corner that waits. Closing it is enough: it does not come again */
const QUIET = ["sceneOut", "chunin", "trial", "arrive", "killFlash"];
export function HintPop({ c, modal, dest, bt, busy }) {
  const s = useTips(); const [cur, setCur] = useState(null), [wide, setWide] = useState(false); const last = useRef(null), since = useRef({}), place = bt ? "fight" + (bt.turn || 0) : (c ? c.name + c.year : "") + "|" + (modal || "") + "|" + (dest || ""), when = bt ? "fight" + (bt.turn || 0) : c ? c.name + c.year : "";
  const blocked = !s.hints || !c || busy || QUIET.some((k) => c[k]) || (c.scenes || []).length > 0;
  useEffect(() => { if (blocked) { setCur(null); return undefined; } if (cur && !wide && !bt && since.current.p !== place && Date.now() - since.current.t > 2500) { /* it has been there, and whoever goes on has seen it */ put({ ...state, off: state.off.concat(cur.id) }); setCur(null); return undefined; } if (cur) { try { if (HINTS.find((h) => h.id === cur.id).when({ c, modal, dest, bt })) return undefined; } catch (e) { /* no longer true */ } setCur(null); } if (last.current === when) return undefined; const id = setTimeout(() => { const h = nextHint({ c, modal, dest, bt }); if (h) { last.current = when; setWide(state.open); since.current = { p: place, t: Date.now() }; setCur(h); } }, 650); return () => clearTimeout(id); }, [place, blocked, s]); // eslint-disable-line
  if (!cur || blocked) return null;
  const close = () => { put({ ...state, off: state.off.concat(cur.id) }); setCur(null); }, look = { background: T.panel2, color: T.text, border: "1px solid " + T.line, boxShadow: "0 18px 44px " + T.shadow };
  if (!wide) return <aside className={"hp is-small" + (bt ? " in-fight" : "")} role="status" aria-live="polite" data-tip={cur.id} style={{ ...look, borderLeft: "3px solid " + T.gold }}><button onClick={() => setWide(true)} data-do="hint-open" aria-label={"Hint: " + cur.t} style={{ color: T.text }}><b style={{ color: T.gold }}>?</b>{cur.t}</button><button onClick={close} data-do="hint-ok" aria-label="Close" style={{ color: T.dim }}>{"\u00d7"}</button></aside>;
  return (
    <aside className={"hp" + (bt ? " in-fight" : "")} role="status" aria-live="polite" data-tip={cur.id} style={{ ...look, borderTop: "3px solid " + T.gold }}>
      <b style={{ fontFamily: SERIF }}>{cur.t}</b><p style={{ color: T.soft }}>{named(cur.d)}</p>
      <div className="hp-f"><button onClick={() => { put({ ...state, hints: false }); setCur(null); }} data-do="hints-off" className="hp-q" style={{ color: T.dim }}>Turn hints off</button><button onClick={close} data-do="hint-ok" style={{ background: T.gold, color: (THEME.light ? "#f6f0e0" : onGold()) }}>Got it</button></div>
    </aside>);
}
export function NudgeLayer() {
  const [t, setT] = useState(null); const id = useRef(null);
  useEffect(() => { const h = (e) => { setT(e.detail); clearTimeout(id.current); id.current = setTimeout(() => setT(null), 4200); }; window.addEventListener(NUDGE, h); return () => { window.removeEventListener(NUDGE, h); clearTimeout(id.current); }; }, []);
  return <div className="ng-w" role="status" aria-live="polite">{t && <div className="ng" style={{ background: THEME.light ? T.ink : "#14161c", color: T.text, border: "1px solid " + T.gold }}>{t}</div>}</div>;
}

export const Switch = ({ on, n, d, set, id }) => <button className="ts" role="switch" aria-checked={on} data-switch={id} onClick={() => set(!on)} style={{ background: T.panel, border: "1px solid " + (on ? T.gold : T.line), color: T.text }}><span><b>{n}</b><span style={{ color: T.soft }}>{d}</span></span><i style={{ background: on ? T.gold : T.panel2, borderColor: on ? T.gold : T.line }}><em style={{ background: on ? (THEME.light ? "#f6f0e0" : "#1a1208") : T.dim }} /></i></button>;
export function TipOptions() {
  const s = useTips(); const [did, setDid] = useState(false);
  return <div className="ts-l">
    <Switch id="hints" on={s.hints} n="Hints" d="A small line in the corner about something that is easy to miss, once a year at most outside a fight. Each comes only once." set={setHints} />
    {s.hints && <Switch id="open" on={s.open} n="Open Hints" d="Show the whole text at once, and not only the title." set={setOpen} />}
    <Switch id="labels" on={s.labels} n="Labels" d="What something does, when you point at it or press and hold." set={setLabels} />

    <Switch id="flag" on={s.flag} n="Report Tab" d={named("The small tab on the left edge. Without it you can still report something under More, or with the key F8.")} set={setFlag} />
    <button className="ts-r" data-do="reset-tips" onClick={() => { resetTips(); setDid(true); setTimeout(() => setDid(false), 1800); }} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>{did ? "Done. They will all come up again." : "Show all hints again" + (s.off.length ? " (" + s.off.length + " seen)" : "")}</button>
  </div>;
}
