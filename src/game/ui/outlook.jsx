/* What a life stands for so far: its name, where it comes from, and the five questions behind it (core/outlook.js). Shown on Your Nindo and on the page about you, and linked with the Inner Mind */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { PHIL_AX, philName } from "../world/legacy.js";

export function Outlook({ c, open }) {
  const w = philName(c), none = w.n === "No philosophy";
  return <div className="nd-out" data-outlook style={{ border: "1px solid " + T.line, background: T.panel }}><b style={{ fontFamily: SERIF, color: T.text }}>{none ? "Nothing yet" : w.n}</b>
    <span style={{ color: T.soft }}>{w.d} It is named after what you have done, and it can still change until the end of your life.</span>
    {(w.why || []).length > 0 && <ul className="nd-why">{w.why.map((r) => <li key={r.t} style={{ color: T.soft }}><i style={{ color: T.gold }}>{r.a === undefined ? "So far" : "At " + r.a}</i>{r.t.charAt(0).toUpperCase() + r.t.slice(1)}.</li>)}</ul>}
    {PHIL_AX.map(([k, a, z]) => { const v = w.p[k] || 0; return <div key={k} className="nd-ax" data-axis={k}><span style={{ color: v < 0 ? T.text : T.dim }}>{z}</span><div style={{ background: T.line }}><i style={{ left: v >= 0 ? "50%" : 50 + v / 2 + "%", width: Math.abs(v) / 2 + "%", background: T.gold }} /></div><span style={{ color: v > 0 ? T.text : T.dim }}>{a}</span></div>; })}
    <span style={{ color: T.dim }}>It begins with the kind of person you are. What you decide for others, as a leader or in a council, moves it, and changes you a little as well.</span>
    {open && c.age >= 5 && <button type="button" className="ch-b" data-do="to-mind" onClick={open} style={{ color: T.text, border: "1px solid " + T.line, background: "transparent", justifySelf: "start" }}>Open your Inner Mind</button>}</div>;
}
