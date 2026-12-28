/* On the death screen: what you leave to whoever comes next */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { KEEPSAKES, OATHS, keepsakesFor, oathsFor, willOf, wordsFor } from "../systems/heirlooms.js";
import { glass } from "../ui/art.jsx";

const up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export function LastWords({ game }) {
  const { c, commit } = game;
  const w = willOf(c); const [own, setOwn] = useState("");
  const set = (p) => commit((c2) => { c2.will = { ...willOf(c2), ...p }; });
  const lab = (t) => <div style={{ color: T.dim }} className="fw-sub">{t}</div>;
  const opt = (on, key, title, sub, go) => (
    <button key={key} aria-pressed={on} onClick={go} className="lw-opt" style={{ border: "1px solid " + (on ? T.gold : T.line), background: on ? T.gold + "1f" : T.panel, color: T.text }}>
      <span style={{ fontFamily: SERIF, fontSize: 15 }}>{title}</span>{sub && <span style={{ color: T.soft, fontSize: 12 }}>{sub}</span>}
    </button>
  );
  /* what is chosen already, and the others behind a press */
  const fold = (t, now, k, kids) => <details className="lw-fold" data-will={k} style={{ borderColor: T.line, background: T.panel }}><summary><span style={{ color: T.dim }}>{t}</span><b style={{ fontFamily: SERIF }}>{now}</b><i style={{ color: T.gold }}>Change</i></summary>{kids}</details>;
  const words = wordsFor(c);
  return (
    <div style={{ ...glass(T.gold) }} className="p-4 mb-3 sl-lastwords">
      <h3 className="fw-next" style={{ color: T.gold }}>What you leave to them</h3>
      <p className="fw-say" style={{ color: T.soft }}>Whoever comes next gets these three things. They are chosen for you, and you can change them.</p>
      {fold("One thing you owned", w.keep ? up(KEEPSAKES[w.keep].n(c)) : "Nothing", "keep", <div className="lw-grid">{keepsakesFor(c).map((k) => opt(w.keep === k, k, up(KEEPSAKES[k].n(c)), KEEPSAKES[k].d, () => set({ keep: k })))}</div>)}
      {lab("Your last words")}
      <div className="lw-list">{words.map((t) => opt(w.words === t, t, "“" + t + "”", null, () => set({ words: t })))}
        {!words.includes(w.words) && opt(true, "own", "“" + w.words + "”", null, () => {})}</div>
      <form className="lw-own" onSubmit={(e) => { e.preventDefault(); const t = own.trim(); if (t) { set({ words: t }); setOwn(""); } }}>
        <input value={own} onChange={(e) => setOwn(e.target.value)} maxLength={160} aria-label="Your own last words" placeholder="Or say it in your own words" style={{ background: T.ink, border: "1px solid " + T.line, color: T.text }} />
        <button type="submit" disabled={!own.trim()} data-hint={own.trim() ? undefined : "Say it|Write something into the field first."} style={{ background: T.panel2, border: "1px solid " + T.gold + "88", color: T.gold }}>Say it</button>
      </form>
      {fold("Something unfinished", w.oath ? OATHS[w.oath].t(c) : "You ask them for nothing", "oath", <div className="lw-list">{oathsFor(c).map((k) => opt(w.oath === k, k, OATHS[k].t(c), null, () => set({ oath: k })))}
        {opt(w.oath === null, "none", "Ask them for nothing", null, () => set({ oath: null }))}</div>)}
    </div>
  );
}
