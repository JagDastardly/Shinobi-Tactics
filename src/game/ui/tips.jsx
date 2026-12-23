/* Hints that come up by themselves, the lines that say a thing once, and the switches for both.
   Kept apart from saves: they belong to the person playing, not to a life. */
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T, THEME } from "../core/theme.js";
import { HINTS } from "../data/hints.js";
import { taught } from "./tourState.js";
import { NUDGE } from "./nudge.js";

const KEY = "shinobiLife.tips.v1", EV = "shinobi-tips";
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "null") || {}; return { hints: v.hints !== false, labels: v.labels !== false, off: Array.isArray(v.off) ? v.off : [] }; } catch (e) { return { hints: true, labels: true, off: [] }; } };
let state = read(); const seen = new Set(); /* closed without the box ticked: not again until the game is opened again */
const put = (v) => { state = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* kept for this visit only */ } window.dispatchEvent(new CustomEvent(EV)); };
export const tips = () => state;
/* turning hints off or on brings every one of them back, the same as resetting */
export const setHints = (on) => { seen.clear(); put({ ...state, hints: on, off: [] }); };
export const setLabels = (on) => put({ ...state, labels: on });
export const resetTips = () => { seen.clear(); put({ hints: state.hints, labels: state.labels, off: [] }); };
export function useTips() { const [, f] = useState(0); useEffect(() => { const h = () => f((n) => n + 1); window.addEventListener(EV, h); return () => window.removeEventListener(EV, h); }, []); return state; }

export const nextHint = (g) => HINTS.find((h) => { if (state.off.includes(h.id) || seen.has(h.id) || (h.ch && taught(h.ch))) return false; try { return !!h.when(g); } catch (e) { return false; } }) || null;

/* one at a time, never over a scene, and never two in a row on the same screen */
const QUIET = ["sceneOut", "chunin", "arrive", "killFlash"];
export function HintPop({ c, modal, dest, bt, busy }) {
  const s = useTips(); const [cur, setCur] = useState(null); const [never, setNever] = useState(false); const place = (bt ? "fight" + (bt.turn || 0) : "life" + (c ? c.year + "." + c.actions : "")) + "|" + (modal || "") + "|" + (dest || ""); const last = useRef(null);
  const blocked = !s.hints || !c || busy || QUIET.some((k) => c[k]) || (c.scenes || []).length > 0;
  useEffect(() => { if (blocked) { setCur(null); return undefined; } if (cur) { try { if (HINTS.find((h) => h.id === cur.id).when({ c, modal, dest, bt })) return undefined; } catch (e) { /* no longer true */ } setCur(null); } if (last.current === place) return undefined; const id = setTimeout(() => { const h = nextHint({ c, modal, dest, bt }); if (h) { last.current = place; setNever(false); setCur(h); } }, 650); return () => clearTimeout(id); }, [place, blocked, s]); // eslint-disable-line
  if (!cur || blocked) return null;
  const close = () => { if (never) put({ ...state, off: state.off.concat(cur.id) }); else seen.add(cur.id); setCur(null); };
  return (
    <aside className={"hp" + (bt ? " in-fight" : "")} role="status" aria-live="polite" data-tip={cur.id} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line, borderTop: "3px solid " + T.gold, boxShadow: "0 18px 44px " + T.shadow }}>
      <b style={{ fontFamily: SERIF }}>{cur.t}</b><p style={{ color: T.soft }}>{cur.d}</p>
      <div className="hp-f"><label style={{ color: T.soft }}><input type="checkbox" checked={never} onChange={(e) => setNever(e.target.checked)} style={{ accentColor: T.gold }} />Do not show this message again</label><button onClick={close} data-do="hint-ok" style={{ background: T.gold, color: (THEME.light ? "#f6f0e0" : "#1a1208") }}>Got it</button></div>
    </aside>);
}
export function NudgeLayer() {
  const [t, setT] = useState(null); const id = useRef(null);
  useEffect(() => { const h = (e) => { setT(e.detail); clearTimeout(id.current); id.current = setTimeout(() => setT(null), 4200); }; window.addEventListener(NUDGE, h); return () => { window.removeEventListener(NUDGE, h); clearTimeout(id.current); }; }, []);
  return <div className="ng-w" role="status" aria-live="polite">{t && <div className="ng" onClick={() => setT(null)} style={{ background: THEME.light ? T.ink : "#14161c", color: T.text, border: "1px solid " + T.gold }}>{t}</div>}</div>;
}

const Switch = ({ on, n, d, set, id }) => <button className="ts" role="switch" aria-checked={on} data-switch={id} onClick={() => set(!on)} style={{ background: T.panel, border: "1px solid " + (on ? T.gold : T.line), color: T.text }}><span><b>{n}</b><span style={{ color: T.soft }}>{d}</span></span><i style={{ background: on ? T.gold : T.panel2, borderColor: on ? T.gold : T.line }}><em style={{ background: on ? (THEME.light ? "#f6f0e0" : "#1a1208") : T.dim }} /></i></button>;
export function TipOptions() {
  const s = useTips(); const [did, setDid] = useState(false);
  return <div className="ts-l">
    <Switch id="hints" on={s.hints} n="Hints" d="Short messages about things that are easy to miss, when they matter. Turning this off and on brings back the ones you have put away." set={setHints} />
    <Switch id="labels" on={s.labels} n="Labels" d="What something does, when you point at it or press and hold." set={setLabels} />
    <button className="ts-r" data-do="reset-tips" onClick={() => { resetTips(); setDid(true); setTimeout(() => setDid(false), 1800); }} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>{did ? "Done. They will all come up again." : "Reset tooltips" + (s.off.length ? " (" + s.off.length + " put away)" : "")}</button>
  </div>;
}
