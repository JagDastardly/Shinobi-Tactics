/* Labels on hover, for anything in the game.
   Put data-skill="Rasengan", data-form="sage", data-stat="nin" or data-hint="Title|What it does"
   on an element and it is labeled: on hover with a mouse, on focus with a keyboard, and on
   press-and-hold with a finger. Nothing else is needed at the call site. */
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SERIF, T, THEME } from "../core/theme.js";
import { tips } from "./tips.jsx";
import { TERMS } from "../data/terms.js";
import { STAT_TEXT, formFacts, skillFacts } from "../battle/skills.js";

const SEL = "[data-skill],[data-form],[data-stat],[data-hint],[data-term]";

export function factsOf(ds, bt) {
  if (ds.skill) {
    let mv = null;
    if (ds.move) { try { mv = JSON.parse(ds.move); } catch (e) { mv = null; } }
    return skillFacts(ds.skill, mv, bt ? { p: bt.p, e: bt.e, b: bt } : null);
  }
  if (ds.form) return formFacts(ds.form, ds.bond);
  if (ds.stat && STAT_TEXT[ds.stat]) return { name: STAT_TEXT[ds.stat][0], text: STAT_TEXT[ds.stat][1], does: ["F, D, C, B, A, S, SS, SSS. Training takes it up to the next wall; what you do with your life takes it through."], warn: [] };
  if (ds.term && TERMS[ds.term]) { const t = TERMS[ds.term]; return { name: t.n, text: t.d, does: [t.up && "Goes up with: " + t.up, t.down && "Goes down with: " + t.down].filter(Boolean), warn: [] }; }
  if (ds.hint) { const [t, ...d] = ds.hint.split("|"); return { name: t, text: d.join("|"), does: [], warn: [] }; }
  return null;
}

export function FactCard({ f, onClose }) {
  if (!f) return null;
  return (
    <>
      <div className="sl-tip-h">
        <b>{f.name}</b>
        {f.cat && <span style={{ color: THEME.light ? T.dim : f.col || T.dim }}>{f.nature ? f.nature + " · " : ""}{f.cat.n}{f.tier ? " · tier " + f.tier : ""}</span>}
      </div>
      {f.text && <p className="sl-tip-t" style={{ fontFamily: SERIF }}>{f.text}</p>}
      {f.does.length > 0 && <ul className="sl-tip-d">{f.does.map((x, i) => <li key={i}>{x}</li>)}</ul>}
      {f.warn.length > 0 && <ul className="sl-tip-w" style={{ color: T.bad }}>{f.warn.map((x, i) => <li key={i}>{x}</li>)}</ul>}
      {f.cost && <div className="sl-tip-c" style={{ color: T.ck }}>{f.cost}</div>}
      {onClose && <button className="sl-tip-x" onClick={onClose} style={{ color: T.gold }}>Close</button>}
    </>
  );
}

export function HintLayer({ bt }) {
  const [tip, setTip] = useState(null);
  const box = useRef(null);
  const [pos, setPos] = useState(null);
  const btRef = useRef(bt); btRef.current = bt;
  useEffect(() => {
    let hold = null, swallow = false, shown = null;
    const show = (el, how) => { if (!tips().labels && !el.dataset.time) return; const f = factsOf(el.dataset, btRef.current); if (!f) return; shown = el; setPos(null); setTip({ f, how, r: el.getBoundingClientRect() }); };
    const hide = () => { if (shown) { shown = null; setTip(null); } };
    const near = (t) => (t && t.closest ? t.closest(SEL) : null);
    const over = (e) => { if (e.pointerType === "touch") return; const el = near(e.target); if (el !== shown) { if (el) show(el, "hover"); else hide(); } };
    const out = (e) => { if (e.pointerType !== "touch" && !e.relatedTarget) hide(); };
    const focus = (e) => { const el = near(e.target); if (el && e.target.matches && e.target.matches(":focus-visible")) show(el, "focus"); };
    const down = (e) => {
      clearTimeout(hold); swallow = false;
      if (e.pointerType !== "touch") { hide(); return; }
      if (e.target.closest && e.target.closest(".sl-tip")) return;
      hide();
      const el = near(e.target); if (!el) return;
      hold = setTimeout(() => { swallow = true; show(el, "hold"); }, 420);
    };
    const up = () => clearTimeout(hold);
    /* a press that opened a label must not also use the skill */
    const click = (e) => { if (swallow) { swallow = false; e.preventDefault(); e.stopPropagation(); } };
    const key = (e) => { if (e.key === "Escape") hide(); };
    /* the thing being described can leave the page underneath the label */
    const gone = setInterval(() => { if (shown && !shown.isConnected) hide(); }, 250);
    const scroll = () => { clearTimeout(hold); hide(); };
    const on = (n, f, o) => document.addEventListener(n, f, o);
    on("pointerover", over); on("pointerout", out); on("focusin", focus); on("focusout", hide); on("pointerdown", down); on("pointerup", up); on("pointercancel", up); on("click", click, true); on("keydown", key); on("scroll", scroll, true);
    return () => { clearInterval(gone); clearTimeout(hold); [["pointerover", over], ["pointerout", out], ["focusin", focus], ["focusout", hide], ["pointerdown", down], ["pointerup", up], ["pointercancel", up], ["keydown", key]].forEach(([n, f]) => document.removeEventListener(n, f)); document.removeEventListener("click", click, true); document.removeEventListener("scroll", scroll, true); };
  }, []);
  /* beside the thing it describes, never over it and never off the screen */
  useLayoutEffect(() => {
    if (!tip || !box.current) return;
    const b = box.current.getBoundingClientRect(), r = tip.r, W = window.innerWidth, H = window.innerHeight, g = 8;
    let x, y;
    if (r.left - b.width - g >= 8) { x = r.left - b.width - g; y = r.top; }
    else if (r.right + b.width + g <= W - 8) { x = r.right + g; y = r.top; }
    else { x = r.left; y = r.top - b.height - g >= 8 ? r.top - b.height - g : r.bottom + g; }
    setPos({ x: Math.max(8, Math.min(x, W - b.width - 8)), y: Math.max(8, Math.min(y, H - b.height - 8)) });
  }, [tip]);
  if (!tip) return null;
  return (
    <div ref={box} role="tooltip" className="sl-tip" style={{ left: pos ? pos.x : -9999, top: pos ? pos.y : 0, visibility: pos ? "visible" : "hidden", background: T.panel2, color: T.text, border: "1px solid " + T.line, borderTop: "2px solid " + (tip.f.col || T.gold), pointerEvents: tip.how === "hold" ? "auto" : "none" }}>
      <FactCard f={tip.f} onClose={tip.how === "hold" ? () => setTip(null) : null} />
    </div>
  );
}
