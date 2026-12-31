/* Hints of the new front. Point at something and a card comes. After a moment it stays, so you can go into it: words in it open cards of their own */
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { factsOf } from "../ui/hints.jsx";
import { tips } from "../ui/tips.jsx";
import { TERMS } from "../data/terms.js";
import { LINKS } from "../data/about.js";
const SEL = "[data-skill],[data-form],[data-stat],[data-hint],[data-term]", STAY = 550;
/* a text in which the words of the game can be pointed at. Each word once, and never the one that the text is about */
export function Linked({ t, not }) {
  if (typeof t !== "string") return t || null;
  let parts = [t]; const used = new Set([not]);
  for (const [id, re] of LINKS) { if (used.has(id) || !TERMS[id]) continue; for (let i = 0; i < parts.length; i++) { if (typeof parts[i] !== "string") continue; const m = re.exec(parts[i]); if (!m) continue; used.add(id); parts.splice(i, 1, parts[i].slice(0, m.index), { id, w: m[0] }, parts[i].slice(m.index + m[0].length)); break; } }
  return parts.map((p, i) => (typeof p === "string" ? p : <u key={i} className="nx-word" data-term={p.id} tabIndex={0}>{p.w}</u>));
}
function Card({ h, i, last }) {
  const box = useRef(null), [pos, setPos] = useState(null), [stay, setStay] = useState(false), f = h.f;
  useLayoutEffect(() => { const b = box.current.getBoundingClientRect(), r = h.r, W = window.innerWidth, H = window.innerHeight, g = 9; let x, y; if (i) { x = r.left - 14; y = r.bottom + 6 + b.height > H - 8 ? r.top - b.height - 6 : r.bottom + 6; } else if (r.width > W * 0.4) { x = r.left + 20; y = r.bottom + g + b.height > H - 8 ? Math.max(8, r.top - b.height - g) : r.bottom + g; } else if (r.top > H - 100) { x = r.left; y = r.top - b.height - g; } else if (r.top < 90) { x = r.left; y = r.bottom + g; } else if (r.right + b.width + g <= W - 8) { x = r.right + g; y = r.top - 4; } else if (r.left - b.width - g >= 8) { x = r.left - b.width - g; y = r.top - 4; } else { x = r.left; y = r.top - b.height - g >= 8 ? r.top - b.height - g : r.bottom + g; } setPos([Math.max(8, Math.min(x, W - b.width - 8)), Math.max(8, Math.min(y, H - b.height - 8))]); const k = setTimeout(() => setStay(true), i ? 60 : STAY); return () => clearTimeout(k); }, []);
  const id = h.id;
  return <div ref={box} role="tooltip" className={"nx-tip" + (stay ? " is-in" : "") + (last ? "" : " is-under")} data-tip={i} style={{ left: pos ? pos[0] : -999, top: pos ? pos[1] : 0, visibility: pos ? "visible" : "hidden", zIndex: 400 + i }}>
    <b>{f.name}</b>{f.cat && <small>{[f.nature, f.cat.n, f.tier ? "tier " + f.tier : ""].filter(Boolean).join(", ")}</small>}{f.text && <p><Linked t={f.text} not={id} /></p>}
    {f.does.length > 0 && <ul>{f.does.map((x, k) => <li key={k}><Linked t={x} not={id} /></li>)}</ul>}{f.warn.length > 0 && <ul className="is-w">{f.warn.map((x, k) => <li key={k}>{x}</li>)}</ul>}{f.cost && <p className="nx-tc">{f.cost}</p>}<i className="nx-ti" aria-hidden /></div>;
}
export function NextHints({ bt }) {
  const [l, setL] = useState([]), at = useRef([]), btr = useRef(bt); btr.current = bt; at.current = l;
  useEffect(() => {
    let wait = 0, gone = 0, moved = 0; const set = (v) => { at.current = v; setL(v); }, lvl = (t) => { const e = t && t.closest && t.closest("[data-tip]"); return e ? +e.dataset.tip : -1; };
    const open = (el, i) => { if (!tips().labels && !el.dataset.time && !el.classList.contains("nx-word")) return; /* a line that already says it needs no hint */ if (el.classList.contains("nx-line") && el.lastChild && el.lastChild.offsetHeight > 0 && !el.querySelector("em")) return; const f = factsOf(el.dataset, btr.current); if (!f) return; set(at.current.slice(0, i).concat({ el, f, id: el.dataset.term, r: el.getBoundingClientRect(), k: Math.random() })); };
    const move = (t) => { clearTimeout(gone); const i = lvl(t), el = t && t.closest ? t.closest(SEL) : null, now = at.current;
      if (el && (i < 0 || el.classList.contains("nx-word"))) { if (now[i + 1] && now[i + 1].el === el) { if (now.length > i + 2) gone = setTimeout(() => set(at.current.slice(0, i + 2)), 260); return; } clearTimeout(wait); const next = i + 1; if (now.length > next) gone = setTimeout(() => { if (at.current.length > next && at.current[next].el !== el) set(at.current.slice(0, next)); }, 240); wait = setTimeout(() => { if (el.isConnected) open(el, next); }, now.length > next ? 260 : i < 0 ? 110 : 180); return; }
      clearTimeout(wait); if (now.length > i + 1) gone = setTimeout(() => set(at.current.slice(0, i + 1)), 260); };
    /* what a hint belongs to can go away while it is open */ const still = setInterval(() => { const h = at.current[0]; if (h && !(h.el.isConnected && h.el.getClientRects().length && window.getComputedStyle(h.el).visibility !== "hidden")) set([]); }, 250);
    /* a page that opens under a pointer that rests is not somebody pointing at something */ const go = (e) => { const still0 = performance.now() - moved > 400; moved = performance.now(); if (still0 && e.pointerType !== "touch") move(e.target); }, over = (e) => { if (e.pointerType !== "touch" && performance.now() - moved < 400) move(e.target); }, out = (e) => { if (!e.relatedTarget) move(null); }, focus = (e) => { const el = e.target.closest && e.target.closest(SEL); if (el && e.target.matches(":focus-visible")) open(el, lvl(e.target) + 1); }, blur = (e) => { if (lvl(e.relatedTarget) < 0) set([]); }, down = (e) => { if (lvl(e.target) < 0) { clearTimeout(wait); set([]); } }, key = (e) => { if (e.key === "Escape" && at.current.length) { e.stopPropagation(); set([]); } }, scroll = (e) => { if (lvl(e.target) < 0) set([]); };
    const dead = setInterval(() => { const i = at.current.findIndex((h) => !h.el.isConnected); if (i >= 0) set(at.current.slice(0, i)); }, 250);
    const E = [["pointermove", go], ["pointerover", over], ["pointerout", out], ["focusin", focus], ["focusout", blur], ["pointerdown", down], ["keydown", key, true], ["scroll", scroll, true]]; E.forEach(([n, f, o]) => document.addEventListener(n, f, o));
    return () => { clearInterval(still);  clearInterval(dead); clearTimeout(wait); clearTimeout(gone); E.forEach(([n, f, o]) => document.removeEventListener(n, f, o)); };
  }, []);
  return <div className="nx-tips">{l.map((h, i) => <Card key={h.k} h={h} i={i} last={i === l.length - 1} />)}</div>;
}
