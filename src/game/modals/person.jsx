/* The page of a person, and the list of everybody. From one person you can go on to everybody who belongs to them, living or dead, and back again.
   What can be told about them, and why, comes from systems/people.js. Opened with game.look({ n: name }) or game.look({ all: 1 }) */
import React, { useMemo, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { everybody, readOf, storyOf, tiesOf } from "../systems/people.js";
import { agedLook, describe } from "../data/looks.js";
import { faceFor, lookOf, lookOfLife } from "../ui/figures.js";
import { FOLK_ROLES as WORKERS } from "../life/folk.js";
import { courtLook, folkLook } from "../ui/sceneView.jsx";
import { homeOf } from "../world/homes.js";
import { NAMED } from "../data/shinobi.js";
import { lvlOf } from "../world/calendar.js";
import { dossier } from "../world/court.js";
import { HOW, canTell, knownBy, pastsFor, tellAbout } from "../systems/pasts.js";
import { Figure } from "../ui/look.jsx";
import { Modal } from "../ui/pieces.jsx";
import { vName2 } from "../world/incidents.js";

const F = (n) => String(n || "").split(" ")[0], Lab = ({ children }) => <div className="in-lab" style={{ color: T.dim }}>{children}</div>;
export function faceOf(c, x) {
  try { if (x.court) return courtLook(c, { ...x.p, office: x.court === "d" ? null : x.court, ruler: x.court === "d" }); if (x.p && x.p.role && WORKERS[x.p.role]) return folkLook(c, x.p); if (x.me) return lookOfLife(c); if (x.id) return lookOf({ name: x.n, ...homeOf(c, x.id), team: "e", key: x.id, look: x.id, named: true, boss: true, lvl: lvlOf(c, x.id) }); if (x.look) return agedLook(x.look, x.age || 40); return faceFor(c, { ...x.p, gender: x.g, ...(x.age ? { age: x.age } : {}) }); } catch (e) { return null; }
}
/* the reason that explains the most, so that it stands there once */
const mostOf = (l) => { const n = {}; l.forEach((q) => { n[q] = (n[q] || 0) + 1; }); return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || ""; };
const Face = ({ c, x, w, h }) => { const l = faceOf(c, x); return <span aria-hidden style={{ display: "grid", placeItems: "center", filter: x.alive || x.me ? undefined : "grayscale(.85)", opacity: x.alive || x.me ? 1 : 0.72 }}>{l ? <Figure look={l} w={w} h={h} crop="bust" still /> : null}</span>; };
const Chip = ({ c, x, as, on }) => <button type="button" className="pp-chip" data-person={x.n} onClick={on} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}><Face c={c} x={x} w={44} h={46} /><span><b>{x.n}</b><i style={{ color: T.soft }}>{as}{x.alive || x.me ? "" : (as ? ", " : "") + "dead"}</i></span></button>;

export function personModal(game) { const { modal, inspect, c } = game; if (modal !== "inspect" || !inspect || !c || inspect.u) return null; if (inspect.all) return <Index game={game} />; const n = inspect.n || (inspect.p && inspect.p.name); return n ? <Person key={n} game={game} start={n} /> : null; }
function Person({ game, start }) {
  const { c, setModal, inspect, accent, fileBody } = game, A = useMemo(() => everybody(c), [c.name, c.year, c.log && c.log.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const [way, setWay] = useState([start]), [whole, setWhole] = useState(false), n = way[way.length - 1], me = n === c.name, x = me ? { me: 1, n: c.name, as: ["You"], alive: true, age: c.age, clan: c.clan, vid: c.village } : A[n] || (inspect.p && inspect.p.name === n ? { n, p: inspect.p, as: [inspect.who || ""], alive: true, g: inspect.p.gender || "m", age: inspect.p.age || null, clan: inspect.p.clan } : null), go = (q) => { setWhole(false); setWay(way.concat([q]).slice(-12)); };
  if (!x) return <Modal wide title="LOOK AT SOMEBODY" accent={accent} onClose={() => setModal(inspect.back || null)}><p style={{ color: T.soft }}>Nobody in this life remembers {n}.</p></Modal>;
  const pasts = me ? pastsFor(c, A) : [], known2 = me ? [] : knownBy(c, x), tells = me ? [] : canTell(c, x), facts = me ? [] : readOf(c, x), known = facts.filter((f) => f.text), not = facts.filter((f) => !f.text), how = mostOf(known.map((f) => f.by).filter(Boolean)), ties = tiesOf(c, n, A), story = storyOf(c, n), short = whole ? story : story.slice(-7), file = x.id ? (() => { try { return dossier(c, x.id); } catch (e) { return null; } })() : null, face = faceOf(c, x);
  const years = x.alive || me ? "" : x.died ? "Died in " + x.died + " AH" : x.line && x.age ? "Died at " + x.age : "Dead";
  return <Modal wide title={me ? "YOU" : "LOOK AT SOMEBODY"} accent={accent} onClose={() => (way.length > 1 ? setWay(way.slice(0, -1)) : setModal(inspect.back || null))}>
    {way.length > 1 && <nav className="pp-way" aria-label="The way you came">{way.map((q, i) => <React.Fragment key={i}>{i > 0 && <i aria-hidden style={{ color: T.dim }}>→</i>}<button type="button" aria-current={i === way.length - 1 ? "page" : undefined} onClick={() => setWay(way.slice(0, i + 1))} style={{ color: i === way.length - 1 ? T.text : T.gold }}>{F(q)}</button></React.Fragment>)}<button type="button" data-do="person-close" onClick={() => setModal(inspect.back || null)} style={{ color: T.soft, marginLeft: "auto" }}>Close all</button></nav>}
    <div className="in-top" data-person-page={n}><div className="in-pic" style={{ borderColor: T.line, filter: x.alive || me ? undefined : "grayscale(.8)" }}>{face && <Figure look={face} w={150} h={190} scene={x.alive || me ? "day" : "dusk"} label={n} />}</div>
      <div className="in-who"><h3 style={{ fontFamily: SERIF, color: T.text }}>{n}</h3><p style={{ color: T.soft }}>{x.as.filter(Boolean).join(". ")}</p><p style={{ color: T.dim }}>{[x.clan && x.clan !== "Civilian-born" ? "Of the " + x.clan : "", x.vid ? "From " + vName2(x.vid) : "", years].filter(Boolean).join(". ")}{x.clan || x.vid || years ? "." : ""}</p>{face && !me && <p style={{ color: T.dim }}>{describe(face)}</p>}</div></div>
    {!me && <><Lab>WHAT YOU CAN TELL</Lab><dl className="in-rows pp-facts">{known.map((f) => <div key={f.k} data-fact={f.k}><dt style={{ color: T.dim }}>{f.name}</dt><dd style={{ color: T.text }}>{f.text}{f.by && f.by !== how && <i style={{ color: T.dim }}>{f.by.replace(/^./, (q) => q.toUpperCase())}.</i>}</dd></div>)}</dl>{how && <p className="in-p" style={{ color: T.dim }}>You can tell {known.some((f) => f.by && f.by !== how) ? "the rest " : "this "}{how}.</p>}{!known.length && <p className="in-p" style={{ color: T.dim }}>You cannot tell anything about them yet.</p>}
      {not.length > 0 && <details className="pp-not"><summary style={{ color: T.gold }}>What you do not know ({not.length})</summary><ul>{not.map((f) => <li key={f.k} style={{ color: T.soft }}><b style={{ color: T.text }}>{f.name}.</b> {f.tip}</li>)}</ul></details>}</>}
    {me && pasts.length > 0 && <><Lab>WHAT HAS MADE YOU WHO YOU ARE</Lab><ul className="pp-pasts">{pasts.map((q) => <li key={q.id} data-past={q.id} style={{ background: T.panel, border: "1px solid " + T.line }}><b style={{ color: T.gold }}>{q.n}</b><span style={{ color: T.text }}>{q.t}</span><i style={{ color: T.dim }}>{q.who.length ? (q.who.length > 4 ? q.who.length + " people around you know about it" : q.who.map((w) => F(w.n)).join(", ") + (q.who.length === 1 ? " knows" : " know") + " about it") + "." : "Nobody around you knows about it."}</i></li>)}</ul></>}
    {!me && (known2.length > 0 || tells.length > 0) && <><Lab>WHAT {F(n).toUpperCase()} KNOWS ABOUT YOU</Lab>{known2.length > 0 && <ul className="pp-know">{known2.map((k) => <li key={k.past.id} style={{ color: T.soft }}><b style={{ color: T.text }}>{k.past.n}.</b> {F(n)} {HOW[k.how]}{k.sure ? "" : ", but not all of it is true"}.</li>)}</ul>}{tells.length > 0 && <div className="tq-acts">{tells.slice(0, 5).map((q) => <button key={q.id} type="button" className="ch-b" data-tell={q.id} onClick={() => game.commit((d, L) => { tellAbout(d, L, everybody(d)[n], q.id); })} style={{ border: "1px solid " + T.line, color: T.gold }}>Tell {F(n)}: {q.n}</button>)}</div>}{tells.length > 0 && <p className="in-p" style={{ color: T.dim }}>Telling somebody costs no time, and you can do it once a year. It brings the two of you closer, and they may pass it on.</p>}</>}
    {ties.length > 0 && <><Lab>{me ? "YOUR PEOPLE" : "THEIR PEOPLE"}</Lab>{ties.map((g) => <div key={g.t} className="pp-g"><small style={{ color: T.dim }}>{g.t}</small><div>{g.l.map((q) => <Chip key={q.n} c={c} x={q.n === c.name ? { me: 1, n: c.name, alive: true } : A[q.n]} as={q.as} on={() => go(q.n)} />)}</div></div>)}</>}
    {story.length > 0 && <><Lab>WHAT HAPPENED</Lab><ol className="pp-story">{short.map((s, i) => <li key={i} style={{ borderLeft: "3px solid " + (s.mine ? accent : T.line), color: s.mine ? T.text : T.soft }}><b style={{ color: T.dim }}>{s.y} AH</b> {s.t}</li>)}</ol>{story.length > 7 && <button type="button" className="v13-link" onClick={() => setWhole(!whole)} style={{ color: T.gold }}>{whole ? "Show less" : "Show all " + story.length}</button>}</>}
    {file && fileBody && <><Lab>THEIR FILE</Lab>{fileBody(file)}</>}
  </Modal>;
}
const SORT = [["all", "Everybody", () => true], ["fam", "Family", (x) => x.fam], ["near", "People you know", (x) => !x.fam && !x.id], ["hist", "From the histories", (x) => !!x.id], ["dead", "The dead", (x) => !x.alive]];
function Index({ game }) {
  const { c, setModal, inspect, accent, look } = game, A = useMemo(() => everybody(c), [c.name, c.year]), [k, setK] = useState("near"), [q, setQ] = useState(""), f = SORT.find((s) => s[0] === k)[2], w = q.trim().toLowerCase(), all = Object.values(A), l = all.filter((x) => (w ? (x.n + " " + x.as.join(" ") + " " + (x.clan || "")).toLowerCase().includes(w) : f(x))); // eslint-disable-line react-hooks/exhaustive-deps
  return <Modal wide title="EVERYBODY" accent={accent} onClose={() => setModal(inspect.back || null)}>
    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for a name, a clan, or who they are to you" aria-label="Search" className="w-full px-3 py-2 outline-none" style={{ background: T.ink, border: "1px solid " + T.line, color: T.text, borderRadius: 8 }} />
    <div role="group" aria-label="Whom to show" style={{ display: "flex", flexWrap: "wrap", gap: 7, margin: "10px 0" }}>{SORT.map(([id, n, g]) => <button key={id} data-sort={id} aria-pressed={!w && k === id} onClick={() => { setQ(""); setK(id); }} style={{ background: !w && k === id ? accent + "2e" : T.panel, border: "1px solid " + (!w && k === id ? accent : T.line), color: T.text, borderRadius: 99, padding: "5px 12px", fontSize: 13 }}>{n} <span style={{ color: T.dim }}>{all.filter(g).length}</span></button>)}</div>
    <div className="pp-g"><div>{l.slice(0, 90).map((x) => <Chip key={x.n} c={c} x={x} as={x.as[0] || ""} on={() => look({ n: x.n, back: inspect.back })} />)}</div></div>{!l.length && <p style={{ color: T.dim }}>Nobody.</p>}
  </Modal>;
}
