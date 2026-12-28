/* Where You Stand: who is on your side and who is against you, each with the reason, and what people around you want to do with their lives as far as it touches yours.
   The lists come from systems/stand.js, the plans from systems/plansDone.js. Everything can be pressed and leads to the page of the person */
import React, { useMemo, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { costWord } from "../core/time.js";
import { firstName } from "../core/text.js";
import { toDo } from "../data/plans.js";
import { NAMED } from "../data/shinobi.js";
import { AGENDAS } from "../world/consequences.js";
import { planTraj } from "../world/minds.js";
import { everybody } from "../systems/people.js";
import { lifelong, plansNear, thenOf } from "../systems/plansDone.js";
import { countOf, sides } from "../systems/stand.js";
import { Figure } from "../ui/look.jsx";
import { Row } from "../ui/pieces.jsx";
import { Mug, faceOf } from "./person.jsx";

const low = (t) => t.charAt(0).toLowerCase() + t.slice(1), SHOW = 5;
/* the sentence goes on after a colon: only a name keeps its capital letter */
const low2 = (t) => (/^(The|Every|All|In|People|Somebody|Something|Fewer|There|Everybody) /.test(t) ? low(t) : t);
const Lab = ({ children, sub }) => <><div className="in-lab" style={{ color: T.text }}>{children}</div>{sub && <p className="st-p" style={{ color: T.soft }}>{sub}</p>}</>;
const Face = ({ c, x, n, w, h }) => { const l = x ? faceOf(c, x) : null; return l ? <Figure look={l} w={w || 52} h={h || 58} crop="bust" still /> : <Mug c={c} n={n} size={w || 52} />; };
/* the reason, in their own words if they are the ones who remember it */
const Why = ({ e }) => (e.why ? <span style={{ color: T.soft }}>{e.said ? "“" + e.why + ".”" : e.why + "."}{e.y ? <i style={{ color: T.dim }}> {e.y}</i> : null}{e.by ? <i style={{ color: T.dim }}> {e.by}.</i> : null}</span> : null);
function Side({ game, l, bad, none }) {
  const [all, setAll] = useState(false), col = bad ? T.blood : T.good; if (!l.length) return <p className="st-p" style={{ color: T.soft }}>{none}</p>;
  return <><ul className="st-l">{(all ? l : l.slice(0, SHOW)).map((e) => <li key={e.n}><button type="button" data-stands={bad ? "against" : "for"} data-person={e.n} onClick={() => game.look({ n: e.n, back: "hub" })} style={{ background: T.panel, border: "1px solid " + T.line, borderLeft: "3px solid " + col, color: T.text }}><Face c={game.c} x={e.x} n={e.n} /><span><b style={{ fontFamily: SERIF }}>{e.n}</b><i style={{ color: T.dim }}>{e.as}</i>{e.does && <em style={{ color: col }}>{e.does}.</em>}{e.owes && <em style={{ color: T.gold }}>Has owed you something since {e.owes}.</em>}<Why e={e} /></span></button></li>)}</ul>
    {l.length > SHOW && <button type="button" className="v13-link" data-do={bad ? "all-against" : "all-for"} onClick={() => setAll(!all)} style={{ color: T.gold }}>{all ? "Show fewer" : "Show all " + l.length}</button>}</>;
}
const GOES = { rising: "It is going well.", falling: "It is going badly.", steady: "" };
const far = (p) => (p.prog >= 90 ? "Nearly there" : p.prog >= 65 ? "Most of it is done" : p.prog >= 35 ? "About half of it is done" : p.prog >= 12 ? "It has begun" : "It has hardly begun");
/* what will be different, and the two things that you can do about it. Also on the page of the person */
export function PlanDo({ game, p }) {
  const { c, v12Act } = game, n = firstName(p.name), then = thenOf(c, p), long = lifelong(c, p), me = p.rival === c.name, no = c.rogue ? "You have no village to do it from" : (c.age || 0) < 8 ? "You are too young for this" : c.actions < 1 ? "No actions left this year" : null, Y = p.you || {}, b = (k, t, s, on, col) => <button type="button" className="ch-b" data-plan={k} disabled={!!no} onClick={on} style={{ background: "transparent", border: "1px solid " + (no ? T.line : col), color: no ? T.dim : T.text }}><b>{t}</b><span style={{ color: T.soft }}>{no || s}</span></button>;
  if (p.status !== "active") return null; return <><p className="st-p" style={{ color: T.text }}>{then && (long ? "What it does: " : "If it works: ") + low2(then)}</p>{(Y.help || Y.seen) && <p className="st-p" style={{ color: Y.seen ? T.bad : T.good }}>{Y.help ? "You have helped with it" + (Y.help > 1 ? " " + (Y.help === 2 ? "twice" : Y.help + " times") : "") + ". " : ""}{Y.seen ? n + " knows that you have worked against it." : ""}</p>}
    <div className="st-b">{b("help", me ? "Train with " + n : "Help " + n, me ? n + " gets there sooner." : long ? (((Y.help || 0) + 1) % 2 === 0 ? n + " will owe you something." : "Whoever helps twice is owed something.") : n + " owes you something if it works.", () => v12Act("plan", p.key, 1), T.good)}{b("against", "Work against " + n, n + " may find out.", () => v12Act("plan", p.key, -1), T.blood)}</div></>;
}
function Plan({ game, e }) {
  const { c, look } = game, p = e.p, go = planTraj(p);
  return <article className="st-c" data-plan-of={p.name} style={{ background: T.panel2, border: "1px solid " + T.line }}><button type="button" className="st-w" data-person={p.name} onClick={() => look({ n: p.name, back: "hub" })} style={{ color: T.text }}><Face c={c} x={e.x} n={p.name} w={60} h={66} /><span><b style={{ fontFamily: SERIF }}>{p.name}</b><i style={{ color: T.dim }}>{e.why}</i></span></button>
    <p className="st-p" style={{ color: T.text }}>Wants to {p.rival === c.name ? toDo(p.t).replace(c.name, "you") : toDo(p.t)}. <span style={{ color: T.soft }}>{lifelong(c, p) ? (p.open ? "It is something for a whole life." : "It will take some years yet.") : far(p) + ". " + (GOES[go] || "")}</span></p>{!lifelong(c, p) && <div className="pn-bar" role="img" aria-label={far(p)} style={{ background: T.line }}><i style={{ width: Math.max(3, p.prog) + "%", background: go === "falling" ? T.bad : T.gold }} /></div>}<PlanDo game={game} p={p} /></article>;
}
export function Stand({ game, hides }) {
  const { c, setModal, v11Act } = game, A = useMemo(() => everybody(c), [c]), S = useMemo(() => sides(c, A), [c, A]), P = useMemo(() => plansNear(c, A), [c, A]);
  return <div className="st" data-stand><h3 style={{ fontFamily: SERIF, color: T.text }}>{countOf(S)}</h3><p className="st-p" style={{ color: T.soft }}>People remember what you did, and act on it. Press somebody to see everything between you.</p>
    <div className="st-2"><section data-side="for"><Lab>On Your Side</Lab><Side game={game} l={S.good} none="People who trust you, owe you something or would come when you call are listed here. Help somebody, keep a promise, or spend an evening with somebody you like." /></section><section data-side="against"><Lab>Against You</Lab><Side game={game} l={S.bad} bad none="Nobody you know of holds anything against you." /></section></div>
    {P.length > 0 && <section data-plans><Lab sub={"What people around you are working for. It happens with you or without you. Helping somebody, or working against them, takes a season: " + costWord(c, "duty") + "."}>What They Want</Lab><div className="st-g">{P.map((e) => <Plan key={e.p.key} game={game} e={e} />)}</div></section>}
    {hides.length > 0 && <section data-hides><Lab sub="Somebody has noticed something about them.">Secrets</Lab>{hides.map(([id, a]) => { const D = AGENDAS.find((x) => x.k === a.k) || AGENDAS[0], n = NAMED[id].name, f = firstName(n); return <div key={id} className="st-c" style={{ background: T.panel2, border: "1px solid " + T.line }}><button type="button" className="st-w" onClick={() => game.look({ n, back: "hub" })} style={{ color: T.text }}><Face c={c} x={A[n]} n={n} /><span><b style={{ fontFamily: SERIF }}>{n}</b><i style={{ color: T.soft }}>{a.known >= 2 ? "You are sure: " + low(D.n) + "." : "People say that " + f + " " + D.tell + "."}</i></span></button>
      {a.known < 2 ? <Row label={"Watch " + f} sub="You watch for a season to find out more." right={costWord(c, "duty")} onClick={() => v11Act("watch", id)} disabled={c.actions < 1} /> : <Row label="Tell everybody" sub="You make it public. People will know that it was you." right={costWord(c, "duty")} onClick={() => v11Act("expose", id)} disabled={c.actions < 1} tone={T.blood} />}</div>; })}</section>}
    <div className="ch-acts" style={{ marginTop: 18 }}>{[["people", "People You Know"], ["villageroll", "The Village Roll"], ["bingo", "The Bingo Book"]].filter(([k]) => k !== "bingo" || c.rank >= 2 || c.rogue).map(([k, n]) => <button key={k} type="button" className="ch-b" data-to={k} onClick={() => setModal(k)} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}>{n}</button>)}</div></div>;
}
