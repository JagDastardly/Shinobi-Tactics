/* The end of a life: who they were, what they would remember, and who remembers them. systems/lookback.js chooses the words.
   Everything that was only counted is in record.jsx, closed */
import React, { useMemo } from "react";
import { SERIF, T } from "../core/theme.js";
import { AH } from "../world/calendar.js";
import { faceFor, lookOfLife } from "../ui/figures.js";
import { Dog, Face, Figure } from "../ui/look.jsx";
import { falkorAge } from "../data/worn.js";
import { lookBack, near } from "../systems/lookback.js";
import { story } from "../systems/ending.js";

/* the plain facts, for somebody who only looks for a moment */
const n1 = (n, a, b) => n + " " + (n === 1 ? a : b);
const inShort = (c) => [c.rankName, c.clan && c.clan !== "Civilian-born" ? "the " + c.clan : null, (c.natures || []).length ? c.natures.slice(0, 3).map((n) => n.replace(/ Release$/, "")).join(", ") + " Release" : null, c.missions ? n1(c.missions, "mission", "missions") : null, c.wins ? n1(c.wins, "fight won", "fights won") : null, c.kills ? n1(c.kills, "person killed", "people killed") : null].filter(Boolean);
export const Lab = ({ children }) => <h2 className="fw-lab" style={{ color: T.gold }}>{children}</h2>;
const HOW = { young: "What you did with it", quiet: "What people still talk about" };
export function Farewell({ game }) {
  const { c, accent, V } = game; const b = useMemo(() => ({ line: lookBack(c).line, ...story(c) }), [c.name, c.year, (c.marks || []).length, (c.turns || []).length]); // eslint-disable-line react-hooks/exhaustive-deps
  const them = near(c), M = c.marks || [], rankAt = (a) => { const l = M.filter((m) => m.k === "rank" && m.a <= a); return l.length ? l[l.length - 1].to : a < 6 ? 0 : a >= c.age ? c.rank : 1; };
  const at = (x) => { try { return lookOfLife({ ...c, age: Math.max(1, x.a), rank: rankAt(x.a), rogue: c.rogue && !M.some((q) => q.k === "left" && q.a > x.a) }); } catch (e) { return null; } };
  /* a chapter about somebody shows them. Every other one shows you, at the age you were */
  const seen = (x) => { const o = x.n && (them[x.n] || {}).p; if (!o) return at(x); try { return faceFor({ ...c, age: x.a }, o); } catch (e) { return at(x); } };
  const place = c.founded ? c.founded.name : c.rogue ? null : V && V.name, W = b.way, years = (r) => (r.a !== undefined ? "At " + r.a : "All your life");
  return <>
    <header className="fw-top">
      <div className="fw-me" style={{ borderColor: accent }}><Figure look={lookOfLife(c)} w={132} h={168} crop="bust" label={c.name + ", at " + c.age} /></div>
      <div><div className="fw-end" style={{ color: accent }}>THE END OF A LIFE</div><h1 style={{ fontFamily: SERIF }}>{c.name}</h1><div style={{ color: T.dim, fontSize: 14 }}>{AH(c.birthYear)} to {AH(c.year)}{place ? ", " + place : ""}</div>
        <p data-line style={{ fontFamily: SERIF, color: T.text }}>{b.line}</p><p data-facts className="fw-facts" style={{ color: T.soft }}>{inShort(c).map((x) => <span key={x} style={{ borderColor: T.line }}>{x}</span>)}</p></div>
    </header>
    <section data-story><Lab>The story</Lab><ol className="fw-moments">{b.chapters.map((m, i) => { const l = seen(m); return <li key={i} data-moment={m.k} style={{ background: T.panel, borderColor: m.k === "end" ? accent + "88" : T.line }}><span className="fw-then" style={{ background: T.panel2 }}>{l && <Figure look={l} w={64} h={78} crop={l.kid ? "body" : "bust"} />}<i style={{ color: "#f0cf8a" }}>{m.a}</i></span><div><b style={{ fontFamily: SERIF }}>{m.h}</b><p style={{ color: T.soft, fontFamily: SERIF }}>{m.t}</p></div></li>; })}</ol></section>
    <section data-way={W.id}><Lab>What it was about</Lab><div className="fw-way" style={{ background: T.panel, borderColor: accent + "88" }}><h3 style={{ fontFamily: SERIF, color: T.text }}>{W.n}</h3><p style={{ color: T.soft, fontFamily: SERIF }}>{W.d}</p>
      {W.why.length > 0 && <><b className="fw-why" style={{ color: T.dim }}>{HOW[W.id] || "What made it so"}</b><ul>{W.why.map((r) => <li key={r.t}><i style={{ color: T.gold }}>{years(r)}</i><span style={{ color: T.text }}>{r.t.charAt(0).toUpperCase() + r.t.slice(1)}.</span></li>)}</ul></>}
      {W.but && <><b className="fw-why" style={{ color: T.dim }}>And what does not fit</b><ul><li><i style={{ color: T.bad }}>{years(W.but)}</i><span style={{ color: T.text }}>{W.but.t.charAt(0).toUpperCase() + W.but.t.slice(1)}.</span></li></ul></>}
      {W.also && <p className="fw-also" style={{ color: T.soft, borderColor: T.line }}>It could also be called {W.also.n}: {W.also.d.charAt(0).toLowerCase() + W.also.d.slice(1)}</p>}</div></section>
    {(b.voices.length > 0 || c.falkor) && <section><Lab>What people say</Lab><div className="fw-people">{b.voices.map((p) => <div key={p.n} data-remembers={p.bad ? "bad" : "good"} style={{ background: T.panel, borderColor: p.bad ? T.bad + "88" : T.line }}>{p.p ? <Face look={faceFor(c, p.p)} size={52} ring={T.line} /> : <span className="fw-noface" aria-hidden style={{ borderColor: T.line, color: T.dim }}>{p.n.replace(/^(In|Somebody called|The) /, "").charAt(0)}</span>}<div><b>{p.n}</b><span style={{ color: T.dim }}>{p.who}</span><p style={{ color: T.soft, fontFamily: SERIF }}>{/^What the/.test(p.who) ? p.t : "“" + p.t + "”"}</p></div></div>)}{c.falkor && <div data-remembers="falkor" style={{ background: T.panel, borderColor: T.line }}><Dog stage={falkorAge(c)} down w={92} h={64} label="Falkor, asleep" /><div><b>Falkor</b><span style={{ color: T.dim }}>Your friend</span><p style={{ color: T.soft, fontFamily: SERIF }}>Slept on your feet.</p></div></div>}</div></section>}
    {b.left.length > 0 && <section data-left><Lab>What is still there</Lab><ul className="fw-left">{b.left.map((x) => <li key={x} style={{ color: T.text, borderColor: T.line, fontFamily: SERIF }}>{x}</li>)}</ul></section>}
  </>;
}
