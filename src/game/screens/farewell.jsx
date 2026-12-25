/* The end of a life: who they were, what they would remember, and who remembers them. systems/lookback.js chooses the words.
   Everything that was only counted is in record.jsx, closed */
import React, { useMemo } from "react";
import { SERIF, T } from "../core/theme.js";
import { AH } from "../world/calendar.js";
import { grade } from "../core/grades.js";
import { faceFor, lookOfLife } from "../ui/figures.js";
import { Dog, Face, Figure } from "../ui/look.jsx";
import { falkorAge } from "../data/worn.js";
import { lookBack, near } from "../systems/lookback.js";

const Lab = ({ children }) => <h2 className="fw-lab" style={{ color: T.gold }}>{children}</h2>;
export function Farewell({ game }) {
  const { c, accent, V } = game; const b = useMemo(() => lookBack(c), [c.name, c.year, (c.marks || []).length]); // eslint-disable-line react-hooks/exhaustive-deps
  const at = (m) => { try { return lookOfLife({ ...c, age: Math.max(1, m.a), rank: m.r === undefined ? c.rank : m.r, rogue: c.rogue && !(c.marks || []).some((q) => q.k === "left" && q.y > m.y) }); } catch (e) { return null; } };
  /* a moment that is about somebody shows them, at the age they were. Every other one shows you */
  const them = near(c), seen = (m) => { const o = ["wed", "born", "lost", "friend", "student"].includes(m.k) && (them[m.n] || {}).p; if (!o) return at(m); try { return m.k === "born" ? { ...faceFor(c, o), kid: 2, hat: "none", neck: "none", mask: "none", carry: "none" } : { ...faceFor({ ...c, age: m.a }, o), ...(m.a < 13 ? { kid: m.a < 8 ? 2 : 1, hat: "none", mask: "none", carry: "none", beard: "none" } : {}) }; } catch (e) { return at(m); } };
  const place = c.founded ? c.founded.name : c.rogue ? null : V && V.name;
  return <>
    <header className="fw-top">
      <div className="fw-me" style={{ borderColor: accent }}><Figure look={lookOfLife(c)} w={132} h={168} crop="bust" label={c.name + ", at " + c.age} /></div>
      <div><div className="fw-end" style={{ color: accent }}>{(c.rank || 0) >= 2 ? "THE MISSION ENDS" : "THE END OF A LIFE"}</div><h1 style={{ fontFamily: SERIF }}>{c.name}</h1><div style={{ color: T.dim, fontSize: 14 }}>{AH(c.birthYear)} to {AH(c.year)}{place ? ", " + place : ""}</div>
        <p data-line style={{ fontFamily: SERIF, color: T.text }}>{b.line}</p><p style={{ fontFamily: SERIF, color: T.soft, fontSize: 15 }}>{c.name.split(" ")[0]} {c.cause}, at {c.age}.</p></div>
    </header>
    {b.moments.length > 0 && <section><Lab>What you remember</Lab><ol className="fw-moments">{b.moments.map((m, i) => { const l = seen(m); return <li key={i} data-moment={m.k} style={{ background: T.panel, borderColor: T.line }}><span className="fw-then" style={{ background: T.panel2 }}>{l && <Figure look={l} w={64} h={78} crop={l.kid ? "body" : "bust"} />}<i style={{ color: T.gold }}>{m.a}</i></span><div><b style={{ fontFamily: SERIF }}>{m.h}</b><p style={{ color: T.soft, fontFamily: SERIF }}>{m.t}</p></div></li>; })}</ol></section>}
    {b.character.length > 0 && <section><Lab>Who you were</Lab><p data-character className="fw-who" style={{ fontFamily: SERIF, color: T.text, borderColor: accent }}>{b.character.join(" ")}</p></section>}
    {(b.people.length > 0 || c.falkor) && <section><Lab>Who remembers you</Lab><div className="fw-people">{b.people.map((p) => <div key={p.n} data-remembers={p.rel} style={{ background: T.panel, borderColor: p.bad ? T.bad + "88" : T.line }}><Face look={faceFor(c, (them[p.n] || p).p)} size={52} ring={T.line} /><div><b>{p.n}</b><span style={{ color: T.dim }}>{p.who}{p.p.pw && p.rel === "child" && p.p.age > 11 ? ", " + p.p.age + ", power " + grade(p.p.pw) : ""}</span><p style={{ color: T.soft, fontFamily: SERIF }}>{p.q ? "“" + p.t.replace(/[.]$/, "") + ".”" : p.t}</p></div></div>)}{c.falkor && <div data-remembers="falkor" style={{ background: T.panel, borderColor: T.line }}><Dog stage={falkorAge(c)} down w={92} h={64} label="Falkor, asleep" /><div><b>Falkor</b><span style={{ color: T.dim }}>Your friend</span><p style={{ color: T.soft, fontFamily: SERIF }}>Slept on your feet.</p></div></div>}</div></section>}
  </>;
}
