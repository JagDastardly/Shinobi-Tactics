/* What is written down about somebody whom everybody knows by name (world/court.js, dossier). One page without tabs: what nobody knows is left out.
   short: the page around it already says how the two of you stand and what has happened (modals/person.jsx) */
import { PlanDo } from "./stand.jsx";
import React from "react";
import { T } from "../core/theme.js";
import { firstName } from "../core/text.js";
import { costWord } from "../core/time.js";
import { secretOf } from "../data/plans.js";
import { NAMED_ID_BY_NAME } from "../data/shinobi.js";
import { Bar } from "../ui/art.jsx";
import { Row } from "../ui/pieces.jsx";
import { BORN_YEAR } from "../world/calendar.js";
import { relOf } from "../world/chronicle.js";
import { here } from "../world/figures.js";
import { TEMPER_LINE, planTraj, trustOf } from "../world/minds.js";

const cap = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
/* nobody can trust or fear somebody who is a small child or not born yet */
const grown = (c, n) => { const id = NAMED_ID_BY_NAME[n]; return !id || (here(c, id) && c.year - (BORN_YEAR[id] || 0) >= 12); };
const Lab = ({ children }) => <div className="in-lab" style={{ color: T.text }}>{children}</div>, list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
const Facts = ({ rows }) => <dl className="in-rows pp-facts pn-facts">{rows.filter((r) => r && r[1]).map(([k, v], i) => <div key={k + i}><dt style={{ color: T.dim }}>{k}</dt><dd style={{ color: T.text }}>{v}</dd></div>)}</dl>;
const Lines = ({ l }) => <ol className="pp-story">{l.map((x, i) => <li key={i} style={{ borderLeft: "3px solid " + T.line, color: T.soft }}><b style={{ color: T.dim }}>{x.y}</b> {x.t}</li>)}</ol>;
/* how a plan is going, as somebody would say it */
const GOES = { rising: "It is going well", falling: "It is going badly", steady: "Nothing has changed lately", achieved: "It is done", failed: "It has failed", abandoned: "It has been given up" };
/* a secret is known to whoever is trusted completely, or has read the archive about them */
const tellsYou = (c, p) => { const r = ((c.ag || {}).rep || {})[p.name]; return p.status !== "active" || trustOf(c, p.name).v >= 80 || !!(r && r.archive && r.archive.found); };
/* what somebody wants to do with their life. Also on the World page (modals/world.jsx) */
export function PlanBody({ c, p }) {
  const go = planTraj(p), t = (p.trusts || []).filter((n) => grown(c, n));
  return <><p className="in-p" style={{ color: T.text }}>{cap(p.t)}. <span style={{ color: T.soft }}>{GOES[go] || "It has just begun"}.</span></p>{p.status === "active" && <div className="pf-bar"><Bar v={p.prog} max={100} col={go === "falling" ? T.bad : T.gold} h={6} /><span style={{ color: T.dim }}>{p.prog} of 100</span></div>}
    <Facts rows={[["After that", p.long && !p.longDone ? cap(p.long) : null], ["Is afraid of", p.fear ? cap(p.fear) : null], ["Cares about", (p.v || []).length ? cap(list(p.v)) : null], ["Way of working", TEMPER_LINE[p.tm] ? cap(TEMPER_LINE[p.tm].replace(/^and /, "")) : null], ["Trusts", t.length ? list(t) : null], ["Rival", p.rival && grown(c, p.rival) ? p.rival : null], ["Secret", tellsYou(c, p) ? secretOf(p, c.year) : null]]} />{(p.hist || []).length > 0 && <Lines l={p.hist.slice(-5).map((h) => ({ y: h.y, t: h.t }))} />}</>;
}
export function PersonFile({ game, f, short }) {
  const { c, v11Act } = game, n = firstName(f.name), p = f.plan, lines = f.lines.filter((l) => !(short && ["Known for", "Clan", "Died"].includes(l.k))), mem = short ? [] : (f.memory || []).slice(0, 8), t = short ? null : trustOf(c, f.name), D = f.decisions, a = f.agenda, open = a && a.s === "classified";
  return <div className="pf" data-file={f.id}>
    {(lines.length > 0 || (f.life || []).length > 0) && <Facts rows={lines.map((l) => [l.k, l.v]).concat((f.life || []).map((l) => [l.k, l.v]))} />}
    {p && <section data-plan><Lab>What {n} Wants</Lab><PlanBody c={c} p={p} /><PlanDo game={game} p={p} /></section>}
    {(a && (!open || f.agendaOpen)) && <section data-secret><Lab>What {n} Hides</Lab>{!open && <p className="in-p" style={{ color: T.text }}>{a.t}</p>}
      {f.agendaOpen && a.s !== "confirmed" && <Row label={"Watch " + n} sub={open ? "Perhaps there is nothing to find. You watch for a season, and may see something that nobody is supposed to see." : "You watch for another season, until you can be sure of it."} right={costWord(c, "duty")} onClick={() => v11Act("watch", f.agendaId)} disabled={c.actions < 1} />}
      {f.agendaOpen && a.s === "confirmed" && <Row label="Tell everybody" sub={"You make it public, and " + n + " will know that it was you."} right={costWord(c, "duty")} onClick={() => v11Act("expose", f.agendaId)} disabled={c.actions < 1} tone={T.blood} />}</section>}
    {f.death && <section><Lab>How {n} Died</Lab><Facts rows={[["People say", f.death.pub], ["The village says", f.death.off], ["What really happened", f.death.act], ["Later it came out", f.death.later]]} /></section>}
    {(mem.length > 0 || f.grudge || (D && D.list.length > 0)) && <section><Lab>{short ? "What " + n + " Holds against You" : "What " + n + " Remembers"}</Lab>
      {mem.length > 0 && <ul className="pn-why">{mem.map((m, i) => <li key={i} style={{ color: T.soft }}><b style={{ color: m.w >= 0 ? T.good : T.bad }}>{m.w >= 0 ? "+" : "−"}</b>“{m.t}.” <i style={{ color: T.dim }}>{m.y}{m.by && m.by !== c.name ? ", about your " + (relOf(c, m.by) || "family") : ""}</i></li>)}</ul>}{t && mem.length > 0 && <p className="in-p" style={{ color: t.v >= 62 ? T.good : t.v < 45 ? T.bad : T.soft }}>{t.word}.</p>}
      {f.grudge && !f.grudge.settled && <p className="in-p" style={{ color: T.bad }}>{n} has held a grudge against you for {f.grudge.age} year{f.grudge.age === 1 ? "" : "s"}. How bad it is: {f.grudge.lvl} of 10.</p>}
      {D && D.list.length > 0 && <Lines l={D.list.slice(-6).map((d) => ({ y: d.y, t: d.t + "." }))} />}</section>}
    {!short && (f.record || []).length > 0 && <section><Lab>In the Chronicle</Lab><Lines l={f.record.slice().reverse().map((x) => ({ y: x.y, t: x.txt }))} /></section>}
  </div>;
}
