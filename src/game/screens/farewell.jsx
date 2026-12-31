/* The end of a life: who they were, what happened, what it was about, and everything that is on record about them.
   systems/ending.js tells the story, systems/record.js gathers the rest, and nothing here is folded away. On a wide screen the story is on
   the left and the record on the right; on a narrow one they follow each other. A part with nothing in it is not shown */
import React, { useMemo } from "react";
import { SERIF, T } from "../core/theme.js";
import { AH } from "../world/calendar.js";
import { faceFor, lookOfLife } from "../ui/figures.js";
import { Dog, Face, Figure } from "../ui/look.jsx";
import { falkorAge } from "../data/worn.js";
import { character, lookBack, near } from "../systems/lookback.js";
import { story } from "../systems/ending.js";
import { alsoThen, built, family, motion, written } from "../systems/record.js";
import { PHIL_AX, philOf } from "../world/legacy.js";
import { lifeRecord } from "../world/chronicle.js";
import { commandDoctrine } from "../war/warroom.js";
import { money, power } from "../core/helpers.js";
import { Chip } from "../ui/art.jsx";
import { StatWeb } from "../ui/web.jsx";
import { grade } from "../core/grades.js";
import { destinyOf } from "../core/growth.js";
import { fateName, fateSay } from "../systems/destiny.js";
import { talesOf } from "../systems/sagas.js";
import { TRAITS } from "../data/gifts.js";
import { traitTone } from "../modals/self.jsx";
import { firstName } from "../core/text.js";
import { mourners } from "../systems/mourners.js";
import { DecisionPic, funeralPic } from "../ui/decisionPic.jsx";

export const Lab = ({ children, id }) => <h2 className="fw-lab" id={id} style={{ color: T.gold }}>{children}</h2>;
const Part = ({ t, k, note, children }) => <section className="fw-part" data-part-of={k} style={{ background: T.panel, borderColor: T.line }}><h3 style={{ color: T.gold }}>{t}</h3>{note && <p className="fw-note" style={{ color: T.dim }}>{note}</p>}{children}</section>;
const some = (rows) => rows.filter(([, v]) => v && v !== "None" && !/^0( |$)/.test(String(v)));
const Rows = ({ l }) => <dl className="fw-rows">{some(l).map(([k, v]) => <div key={k} style={{ borderColor: T.line }}><dt style={{ color: T.soft }}>{k}</dt><dd style={{ color: T.text }}>{v}</dd></div>)}</dl>;
const HOW = { young: "What you did with it", quiet: "What people still talk about" }, cut = (n) => String(n).replace(/ Release$/, ""), big = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export function Farewell({ game }) {
  const { c, accent, V } = game; const b = useMemo(() => { const s = story(c); return { line: lookBack(c).line, ...s, who: character(c), move: motion(c), fam: family(c), also: alsoThen(c, s.chapters), paper: written(c), built: built(c) }; }, [c.name, c.year, (c.marks || []).length, (c.turns || []).length]); // eslint-disable-line react-hooks/exhaustive-deps
  const came = useMemo(() => { if (c.age < 5) return null; try { const m = mourners(c); return { ...m, pic: funeralPic(c, m) }; } catch (e) { return null; } }, [c.name, c.year]); // eslint-disable-line react-hooks/exhaustive-deps
  const them = near(c), M = c.marks || [], rankAt = (a) => { const l = M.filter((m) => m.k === "rank" && m.a <= a); return l.length ? l[l.length - 1].to : a < 6 ? 0 : a >= c.age ? c.rank : 1; };
  const at = (x) => { try { return lookOfLife({ ...c, age: Math.max(1, x.a), rank: rankAt(x.a), rogue: c.rogue && !M.some((q) => q.k === "left" && q.a > x.a) }); } catch (e) { return null; } };
  /* a chapter about somebody shows them. Every other one shows you, at the age you were */
  const seen = (x) => { const o = x.n && (them[x.n] || {}).p; if (!o) return at(x); try { return faceFor({ ...c, age: x.a }, o); } catch (e) { return at(x); } }, face = (p) => { try { return p && faceFor(c, p); } catch (e) { return null; } };
  const place = c.founded ? c.founded.name : c.rogue ? null : V && V.name, W = b.way, years = (r) => (r.a !== undefined ? "At " + r.a : "All your life"), rec = lifeRecord(c), C = c.command, dct = C && C.wars > 0 && commandDoctrine(C), ax = philOf(c), leans = PHIL_AX.filter(([k]) => Math.abs(ax[k] || 0) >= 4), left = b.left.concat(b.built);
  const Person = ({ x, sub, dim }) => { const f = face(x.p); return <li data-kin={x.rel} style={{ opacity: dim ? 0.85 : 1 }}>{f ? <Face look={f} size={46} ring={T.line} /> : <span className="fw-noface is-s" aria-hidden style={{ borderColor: T.line, color: T.dim }}>{x.n.charAt(0)}</span>}<div><b style={{ color: T.text }}>{x.n}</b><span style={{ color: T.soft }}>{sub}</span></div></li>; };
  const tiles = some([["Last rank", c.rankName], ["Power at the end", grade(power(c))], ["Destiny", grade(destinyOf(c))], ["Missions", c.missions], ["Fights won", c.wins], ["People killed", c.kills], ["Wars fought in", rec.wars], ["Techniques", (c.jutsu || []).length], [(c.natures || []).length > 1 ? "Releases" : "Release", (c.natures || []).map(cut).join(", ")], ["Clan", c.clan === "Civilian-born" ? null : c.clan], ["Children", rec.children], ["Students", rec.students], ["Rulings", rec.rulings], ["Money", money(c.ryo)]]);
  return <div className="fw">
    <header className="fw-top" style={{ background: T.panel, borderColor: accent + "66" }}>
      <div className="fw-me" style={{ borderColor: accent }}><Figure look={lookOfLife(c)} w={168} h={214} crop="bust" label={c.name + ", at " + c.age} /></div>
      <div className="fw-name"><div className="fw-end" style={{ color: accent }}>THE END OF A LIFE</div><h1 style={{ fontFamily: SERIF }}>{c.name}</h1><div style={{ color: T.soft, fontSize: 15 }}>{AH(c.birthYear)} to {AH(c.year)}{place ? ", " + place : ""}</div>
        <p data-line style={{ fontFamily: SERIF, color: T.text }}>{b.line} {firstName(c.name)} {c.cause}, at {c.age}.</p>
        {(c.titles || []).length > 0 && <div className="fw-titles" data-titles>{c.titles.map((t, i) => <Chip key={i} col={T.gold}>{t}</Chip>)}</div>}
        <button className="fw-jump" data-do="next-life" onClick={() => { const e = document.getElementById("fw-next"); if (e) e.scrollIntoView({ block: "start" }); }} style={{ background: T.panel2, border: "1px solid " + accent, color: T.text }}>Who comes next ↓</button></div>
      <dl className="fw-tiles" data-facts>{tiles.map(([k, v]) => <div key={k} style={{ background: T.panel2, borderColor: T.line }}><dt style={{ color: T.soft }}>{k}</dt><dd style={{ color: T.text, fontFamily: SERIF }}>{v}</dd></div>)}</dl>
    </header>
    <div className="fw-two"><div className="fw-main">
      {came && <section data-came={came.n}><Lab>Who Came</Lab><div className="fw-way" style={{ background: T.panel, borderColor: T.line }}>{came.pic && <DecisionPic c={c} pic={came.pic} label={came.t} />}<p style={{ color: T.soft, fontFamily: SERIF }}>{came.t}</p></div></section>}
      <section data-story><Lab>The Story</Lab><ol className="fw-moments">{b.chapters.map((m, i) => { const l = seen(m); return <li key={i} data-moment={m.k} style={{ background: T.panel, borderColor: m.k === "end" ? accent + "88" : T.line }}><span className="fw-then" style={{ background: T.panel2 }}>{l && <Figure look={l} w={76} h={92} crop={l.kid ? "body" : "bust"} />}<i style={{ color: "#f0cf8a" }}>{m.a}</i></span><div><b style={{ fontFamily: SERIF }}>{m.h}</b><p style={{ color: T.soft, fontFamily: SERIF }}>{m.t}</p></div></li>; })}</ol></section>
      <section data-way={W.id}><Lab>What Your Life Was About</Lab><div className="fw-way" style={{ background: T.panel, borderColor: accent + "88" }}><h3 style={{ fontFamily: SERIF, color: T.text }}>{W.n}</h3><p style={{ color: T.soft, fontFamily: SERIF }}>{W.d}</p>
        {W.why.length > 0 && <><b className="fw-why" style={{ color: T.dim }}>{HOW[W.id] || "What made it so"}</b><ul>{W.why.map((r) => <li key={r.t}><i style={{ color: T.gold }}>{years(r)}</i><span style={{ color: T.text }}>{big(r.t)}.</span></li>)}</ul></>}
        {W.but && <><b className="fw-why" style={{ color: T.dim }}>What does not fit</b><ul><li><i style={{ color: T.bad }}>{years(W.but)}</i><span style={{ color: T.text }}>{big(W.but.t)}.</span></li></ul></>}
        {leans.length > 0 && <div className="fw-leans"><b className="fw-why" style={{ color: T.dim }}>What you were like</b>{leans.map(([k, a, z]) => { const v = Math.max(-100, Math.min(100, ax[k])); return <div key={k} className="nd-ax" role="img" aria-label={(v < 0 ? z : a) + " more than " + (v < 0 ? a : z).toLowerCase()}><span style={{ color: v < 0 ? T.text : T.dim }}>{z}</span><div style={{ background: T.line }}><i style={{ left: v >= 0 ? "50%" : 50 + v / 2 + "%", width: Math.abs(v) / 2 + "%", background: T.gold }} /></div><span style={{ color: v > 0 ? T.text : T.dim }}>{a}</span></div>; })}</div>}
        {W.also && <p className="fw-also" style={{ color: T.soft, borderColor: T.line }}>It could also be called {W.also.n}: {W.also.d.charAt(0).toLowerCase() + W.also.d.slice(1)}</p>}</div></section>
      {c.age >= 6 && <section data-destiny={destinyOf(c)}><Lab>Destiny</Lab><div className="fw-way" style={{ background: T.panel, borderColor: T.line }}><h3 style={{ fontFamily: SERIF, color: T.text }}>{fateName(destinyOf(c))}, {grade(destinyOf(c))}</h3><p style={{ color: T.soft, fontFamily: SERIF }}>{fateSay(c, destinyOf(c))}</p>
        {talesOf(c).length > 0 && <><b className="fw-why" style={{ color: T.dim }}>The powers you found</b><ul>{talesOf(c).map((x) => <li key={x.id} data-tale={x.id}><i style={{ color: T.gold }}>{x.n}</i><span style={{ color: T.text }}>{x.t}</span></li>)}</ul></>}</div></section>}
      {b.move.rows.length > 0 && <section data-motion><Lab>What Came of Your Life</Lab><p className="fw-note" style={{ color: T.soft }}>{b.move.total === 1 ? "One event in the Chronicle goes back to you." : b.move.total + " events in the Chronicle go back to you. " + (b.move.led ? b.move.direct + " you did yourself, and " + b.move.led + " followed from them." : "You did all of them yourself.")} These mattered most.</p>
        <ol className="fw-motion">{b.move.rows.map((r) => <li key={r.id} style={{ background: T.panel, borderColor: T.line }}><i style={{ color: T.gold }}>{r.y}<span style={{ color: T.dim }}>at {r.a}</span></i><div><p style={{ color: T.text, fontFamily: SERIF }}>{r.t}</p>{r.then.length > 0 && <ul style={{ borderColor: T.gold + "66" }}>{r.then.map((d, i) => <li key={i} style={{ color: T.soft, fontFamily: SERIF }}><em style={{ color: T.dim }}>{d.y}</em> {d.t}</li>)}{r.more > 0 && <li style={{ color: T.dim }}>and {r.more} more</li>}</ul>}</div></li>)}</ol></section>}
      {dct && <section data-command><Lab>As a Commander</Lab><div className="fw-way" style={{ background: T.panel, borderColor: T.line }}><h3 style={{ fontFamily: SERIF, color: T.text }}>{dct.n}</h3><p style={{ color: T.soft, fontFamily: SERIF }}>{dct.you}</p><Rows l={[["Wars commanded", C.wars], ["Battles", C.battles], ["Battles won", C.wins], ["Battles lost", C.defeats], ["Wars ended by talking", C.peaces], ["Generals lost", C.lost], ["Major operations", C.ops]]} /></div></section>}
    </div>
    <aside className="fw-side" data-record>
      {(b.voices.length > 0 || c.falkor) && <section><Lab>What People Say</Lab><div className="fw-people">{b.voices.map((p) => <div key={p.n} data-remembers={p.bad ? "bad" : "good"} style={{ background: T.panel, borderColor: p.bad ? T.bad + "88" : T.line }}>{p.p ? <Face look={faceFor(c, p.p)} size={52} ring={T.line} /> : <span className="fw-noface" aria-hidden style={{ borderColor: T.line, color: T.dim }}>{p.n.replace(/^(In|Somebody called|The) /, "").charAt(0)}</span>}<div><b>{p.n}</b><span style={{ color: T.dim }}>{p.who}</span><p style={{ color: T.soft, fontFamily: SERIF }}>{/^What the/.test(p.who) ? p.t : "“" + p.t + "”"}</p></div></div>)}{c.falkor && <div data-remembers="falkor" style={{ background: T.panel, borderColor: T.line }}><Dog stage={falkorAge(c)} down w={92} h={64} label="Falkor, asleep" /><div><b>Falkor</b><span style={{ color: T.dim }}>Your friend</span><p style={{ color: T.soft, fontFamily: SERIF }}>Slept on your feet.</p></div></div>}</div></section>}
      <Lab>On Record</Lab>
      {(b.who.length > 0 || (c.traits || []).length > 0) && <Part t="Who you were" k="who">{b.who.length > 0 && <p data-character style={{ color: T.text, fontFamily: SERIF }}>{b.who.join(" ")}</p>}{(c.traits || []).length > 0 && <div className="fw-chips">{c.traits.filter((q) => TRAITS[q.id]).map((q) => <span key={q.id} data-hint={TRAITS[q.id].n + "|" + TRAITS[q.id].d}><Chip col={traitTone(q.id)}>{TRAITS[q.id].n}</Chip></span>)}</div>}</Part>}
      {b.fam.left.length > 0 && <Part t="Who outlived you" k="left"><ul className="fw-kin">{b.fam.left.slice(0, 12).map((x) => <Person key={x.n} x={x} sub={x.who + (x.age !== undefined ? ", " + x.age : "") + (x.rel === "child" && x.age > 11 && x.pw ? ", power " + grade(x.pw) : "")} />)}</ul>{b.fam.left.length > 12 && <p className="fw-note" style={{ color: T.dim }}>and {b.fam.left.length - 12} more</p>}</Part>}
      {b.fam.lost.length > 0 && <Part t="People you buried" k="lost"><ul className="fw-kin">{b.fam.lost.slice(0, 12).map((x, i) => <Person key={x.n + i} x={x} dim sub={x.who + (x.a !== undefined ? ", when you were " + x.a : "")} />)}</ul></Part>}
      <Part t="What is written about you" k="written"><dl className="fw-paper">{b.paper.map(([k, v]) => <div key={k}><dt style={{ color: T.dim }}>{k}</dt><dd style={{ color: T.text, fontFamily: SERIF }}>{v}</dd></div>)}</dl></Part>
      {b.also.length > 0 && <Part t="Also in those years" k="also"><ul className="fw-also-l" data-also>{b.also.map((x, i) => <li key={i}><i style={{ color: T.gold }}>{x.a}</i><span style={{ color: T.text }}>{x.t}</span></li>)}</ul></Part>}
      {left.length > 0 && <Part t="What is still there" k="still"><ul className="fw-left" data-left>{left.map((x) => <li key={x} style={{ color: T.text, borderColor: T.line, fontFamily: SERIF }}>{x}</li>)}</ul></Part>}
      {c.age >= 6 && <Part t="What you could do" k="skills"><StatWeb stats={c.stats} col={accent} />{(c.jutsu || []).length > 0 && <><p style={{ color: T.soft }}>You knew {c.jutsu.length === 1 ? "one technique" : c.jutsu.length + " techniques"}. {c.jutsu.length === 1 ? "Whoever plays on is taught it." : c.jutsu.length <= 4 ? "Whoever plays on is taught all of them." : "Whoever plays on is taught the four best of them, and can study the rest from your notes in about half the time."}</p><div className="fw-chips">{c.jutsu.slice(0, 30).map((j, i) => <span key={i} data-skill={j}><Chip col={T.soft}>{j}</Chip></span>)}{c.jutsu.length > 30 && <Chip col={T.dim}>and {c.jutsu.length - 30} more</Chip>}</div></>}</Part>}
      {c.lineage && c.lineage.length > 0 && <Part t="The family line" k="line"><ol className="fw-line">{c.lineage.map((h, i) => <li key={i} style={{ color: T.soft, fontFamily: SERIF, borderColor: T.line }}><b style={{ color: T.text }}>{h.name}</b>{h.title}{h.living ? "" : ", died at " + h.died}</li>)}<li style={{ color: T.soft, fontFamily: SERIF, borderColor: accent }}><b style={{ color: accent }}>{c.name}</b>{c.rankName}, died at {c.age}</li></ol></Part>}
    </aside></div>
  </div>;
}
