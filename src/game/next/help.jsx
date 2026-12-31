/* The question mark: what this page is for, which words matter here, and a look at its parts one by one */
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ABOUT } from "../data/about.js";
import { TERMS } from "../data/terms.js";
import { Linked } from "./hints.jsx";
import { FRONT } from "./nav.js";
const seen = (s) => [...document.querySelectorAll(s)].find((e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && window.getComputedStyle(e).visibility !== "hidden"; });
export const helpFor = (k) => ABOUT[k] || null;
export function Ask({ k, name }) {
  const h = ABOUT[k], [on, setOn] = useState(false), [step, setStep] = useState(-1), b = useRef(null), p = useRef(null), [pos, setPos] = useState(null);
  useEffect(() => { setOn(false); setStep(-1); }, [k]);
  useLayoutEffect(() => { if (!on || !b.current) return; const r = b.current.getBoundingClientRect(), w = 430; setPos([Math.max(10, Math.min(r.right - w, window.innerWidth - w - 10)), Math.min(r.bottom + 10, window.innerHeight - 330)]); }, [on]);
  useEffect(() => { if (!on && step < 0) return; const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); setOn(false); setStep(-1); } if (step >= 0 && e.key === "ArrowRight") setStep((s) => s + 1); if (step > 0 && e.key === "ArrowLeft") setStep((s) => s - 1); }; const out = (e) => { if (on && !(p.current && p.current.contains(e.target)) && !(b.current && b.current.contains(e.target)) && !e.target.closest("[data-tip]")) setOn(false); }; document.addEventListener("keydown", key, true); document.addEventListener("pointerdown", out); return () => { document.removeEventListener("keydown", key, true); document.removeEventListener("pointerdown", out); }; }, [on, step]);
  if (!h) return null;
  const see = (h.see || []).filter(([s]) => typeof document !== "undefined" && (on || step >= 0) && seen(s));
  return <><button ref={b} type="button" className="nx-q" data-do="ask" data-ask={k} aria-label={"What is this? " + (name || "")} aria-expanded={on} data-hint="What is this?|Explains this page and the words that matter here." onClick={() => { setOn(!on); setStep(-1); }}>?</button>
    {on && pos && createPortal(<div ref={p} className="nx-ex" role="dialog" aria-label={"About: " + name} style={{ left: pos[0], top: pos[1] }}><h3>{name}</h3><p><Linked t={h.d} /></p>
      {h.w.length > 0 && <><h4>Words that matter here</h4><div className="nx-ws">{h.w.filter((w) => TERMS[w]).map((w) => <button key={w} type="button" className="nx-word" data-term={w}>{TERMS[w].n}</button>)}</div></>}
      {see.length > 0 && <button type="button" className="nx-b is-main" data-do="show-me" onClick={() => { setOn(false); setStep(0); }}>Show me around</button>}</div>, document.body)}
    {step >= 0 && step < see.length && createPortal(<Spot s={see[step]} n={step} of={see.length} go={setStep} />, document.body)}</>;
}
function Spot({ s, n, of, go }) {
  const [r, setR] = useState(null); useEffect(() => { const f = () => { const e = seen(s[0]); if (e) { const q = e.getBoundingClientRect(); setR({ x: q.left - 6, y: q.top - 6, w: q.width + 12, h: q.height + 12 }); } }; f(); const i = setInterval(f, 200); return () => clearInterval(i); }, [s[0]]);
  if (!r) return null; const W = window.innerWidth, H = window.innerHeight, cw = 340, x = r.x + r.w + 16 + cw < W ? r.x + r.w + 16 : r.x - cw - 16 > 0 ? r.x - cw - 16 : Math.min(Math.max(12, r.x + r.w / 2 - cw / 2), W - cw - 12), side = r.x + r.w + 16 + cw < W || r.x - cw - 16 > 0, y = side ? Math.min(Math.max(12, r.y + 10), H - 190) : r.y + r.h + 180 < H ? r.y + r.h + 14 : Math.max(12, Math.min(r.y - 170, H - 190));
  return <div className="nx-spot" role="dialog" aria-label="Show me around"><i style={{ left: r.x, top: r.y, width: r.w, height: r.h }} /><div style={{ left: x, top: y, width: cw }}><p><Linked t={s[1]} /></p><footer><span>{n + 1} of {of}</span>{n > 0 && <button type="button" className="nx-b" onClick={() => go(n - 1)}>Back</button>}<button type="button" className="nx-b is-main" data-do="spot-next" autoFocus onClick={() => go(n + 1 < of ? n + 1 : -1)}>{n + 1 < of ? "Next" : "Done"}</button></footer></div></div>;
}
FRONT.Ask = Ask;
