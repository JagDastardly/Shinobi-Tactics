/* The Chunin Exams on screen */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { vName2 } from "../world/incidents.js";
import { FOREST, PAPER, PAPER_ACTS, PASS_MARK, ROUND, chuninFight, closeChunin, forestAct, forestRest, mercy, opponent, paperAct, tenth, verdict } from "../systems/exams.js";
import { val } from "../systems/scenes.js";
import { Bar, ON, glass } from "../ui/art.jsx";
import { Row } from "../ui/pieces.jsx";

export function chuninModal(game) {
  const { c, accent, commit, bt, startBattle, finishExam } = game;
  if (!c || !c.chunin || bt || c.alive === false) return null;
  const E = c.chunin;
  const part = ["brief", "paper", "tenth"].includes(E.stage) ? 0 : E.stage === "forest" ? 1 : E.stage === "result" ? 3 : 2;
  const act = (fn) => () => commit((c2, L) => fn(c2, L));
  const fight = () => { const f = chuninFight(c); startBattle(f.key, { type: "chunin" }, f.adv, f.line, { name: f.who, title: f.title }); };
  const H = ({ children }) => <h2 style={{ fontFamily: SERIF, fontSize: 25, lineHeight: 1.12 }} className="font-bold mb-2">{children}</h2>;
  const Txt = ({ children }) => <p style={{ fontFamily: SERIF, color: T.soft, fontSize: 15.5, lineHeight: 1.55 }} className="mb-4">{children}</p>;
  let body = null;
  if (E.stage === "brief") body = (<>
    <H>{vName2(E.host)} is hosting this year</H>
    <Txt>You go in as three: you, {E.mates[0].name} and {E.mates[1].name}{E.mates.some((m) => m.lent) ? " (borrowed, because the rules say three)" : ""}. There is a paper, then five days in a forest, then a ring with a great many people watching it. The judges mark all of it. Nobody will tell you what they are looking for.</Txt>
    <Row label="Begin the written test" sub="The whole exam takes one Duty action." tone={accent} onClick={act((c2) => { c2.chunin.stage = "paper"; })} />
    <Row label="Not this year" sub="You can still enter later in the year." onClick={act((c2) => { c2.chunin = null; })} />
  </>);
  if (E.stage === "paper") { const q = PAPER[E.qs[E.q]]; body = (<>
    <H>{q.t}</H><Txt>{q.d}</Txt>
    {PAPER_ACTS.map((a, i) => <Row key={i} label={a.t} sub={val(a.s, c)} onClick={act((c2) => paperAct(c2, i))} />)}
    <div style={{ color: E.caught ? T.bad : T.dim, fontSize: 12.5 }} className="mt-2">Question {E.q + 1} of 3 · caught {E.caught} of 3</div>
  </>); }
  if (E.stage === "tenth") body = (<>
    <H>The tenth question</H>
    <Txt>“Before I ask it,” the examiner says, “you may leave, and come back next year. If you stay and get it wrong, you will be a genin until you die.” Hands are going up all over the room. {E.mates[0].name.split(" ")[0]} is looking straight ahead, very hard.</Txt>
    <Row label="Stay" onClick={act((c2) => tenth(c2, true))} tone={accent} /><Row label="Put your hand up" sub="All three of you go home." onClick={act((c2) => tenth(c2, false))} />
  </>);
  if (E.stage === "forest") { if (!E.card) return <Deal game={game} />; const f = FOREST[E.card]; body = (<>
    <div className="cx-stats">
      <div><span style={{ color: T.dim }}>Day</span><b>{E.day} of 5</b></div>
      <div><span style={{ color: T.dim }}>Scrolls</span><b style={{ color: E.got ? T.good : T.text }}>{E.got ? "Both" : E.own + " only"}</b></div>
      <div><span style={{ color: T.dim }}>To the tower</span><b style={{ color: E.near >= 3 ? T.good : T.text }}>{E.near >= 3 ? "In sight" : 3 - E.near + (3 - E.near === 1 ? " push" : " pushes")}</b></div>
      <div style={{ flex: 2 }}><span style={{ color: T.dim }}>Your squad</span><Bar v={E.cond} max={100} col={E.cond < 35 ? T.bad : T.good} h={6} /></div>
    </div>
    <H>{f.t}</H><Txt>{val(f.d, c, E)}</Txt>
    {f.a.map((a, i) => <Row key={i} label={a.t} sub={val(a.s, c, E)} tone={a.fight ? T.blood : null} onClick={a.fight ? fight : act((c2) => forestAct(c2, i))} />)}
    <Row label="Lie up for the day" sub="Everybody recovers. The day is gone." onClick={act((c2) => forestRest(c2))} />
  </>); }
  if (E.stage === "ring") { const o = opponent(E); body = (<>
    <H>{ROUND[E.round]}: {o.name}</H>
    <Txt>{vName2(o.v)}. {o.rival ? "You have been waiting for this since you were children. So has " + o.name.split(" ")[0] + "." : o.mate ? "You have eaten out of the same pot for five days. There is nothing in the rules about that." : o.name.split(" ")[0] + " " + o.st + "."}</Txt>
    <Bracket E={E} me={c.name} />
    <Row label="Step into the ring" tone={T.blood} onClick={fight} />
  </>); }
  if (E.stage === "mercy") body = (<>
    <H>It is not over until he says so</H>
    <Txt>{opponent(E).name} is trying to stand, and cannot. The proctor is looking at you. So are four thousand people, and a row of judges who have not written anything down for some time.</Txt>
    <Row label="Step back" onClick={act((c2) => mercy(c2, true))} /><Row label="Hit them again" onClick={act((c2) => mercy(c2, false))} />
  </>);
  if (E.stage === "result") { const pass = verdict(E); body = (<>
    <H>{E.champ === c.name ? "You won it" : pass ? "They read out your name" : "Not this year"}</H>
    <Txt>{E.failed ? "It is a long walk home, with people who have decided to be cheerful about it." : pass ? "The judges were looking for somebody who could be trusted with other people's lives. You marked " + Math.max(0, E.score) + ", and they wanted " + PASS_MARK + "." : "The judges talked for a long time. You marked " + Math.max(0, E.score) + ", and they wanted " + PASS_MARK + "."}</Txt>
    {E.line && E.line.length > 0 && <Bracket E={E} me={c.name} />}
    <button onClick={act((c2, L) => { const ok = closeChunin(c2, L); finishExam(c2, L, "chunin", ok ? 3 : 0, 3); })} style={{ background: accent, color: ON(), borderRadius: 10 }} className="w-full py-3 font-bold">{pass ? "Take the vest" : "Go home"}</button>
  </>); }
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 cx-root" style={{ background: T.bg + "f2" }}>
      <div role="dialog" aria-modal="true" style={{ ...glass(accent), maxWidth: 640, width: "100%", maxHeight: "94dvh", overflowY: "auto", background: "linear-gradient(170deg," + T.panel2 + "," + T.ink + ")" }} className="p-5 sl-rise">
        <div style={{ color: accent, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-2">THE CHUNIN EXAMS</div>
        <div className="cx-parts">{["The paper", "The forest", "The ring"].map((n, i) => <span key={n} style={{ color: i === part ? T.text : T.dim, borderTop: "3px solid " + (i < part ? accent : i === part ? accent + "aa" : T.line) }}>{n}</span>)}</div>
        {(E.last || []).map((l, i) => <p key={i} style={{ fontFamily: SERIF, fontSize: 15.5, lineHeight: 1.5, color: l.k === "b" ? T.bad : l.k === "e" ? T.epic : l.k === "g" ? T.good : T.text, borderLeft: "2px solid " + T.line, paddingLeft: 12 }} className="mb-4">{l.txt}</p>)}
        {body}
      </div>
    </div>
  );
}

/* deals the first card of the forest, once, as a saved change */
function Deal({ game }) { const { commit } = game; React.useEffect(() => { commit((c2) => { if (c2.chunin && !c2.chunin.card) { const left = Object.keys(FOREST).filter((k) => !c2.chunin.seen.includes(k)); const k = left[Math.floor(Math.random() * left.length)]; c2.chunin.card = k; c2.chunin.seen.push(k); } }); }, []); return null; }

function Bracket({ E, me }) {
  const now = E.stage === "result" ? [] : E.alive;
  return (
    <div className="cx-br mb-4" style={{ fontSize: 13 }}>
      {(E.line || []).map((x, i) => <div key={i} style={{ color: x.me ? T.text : T.dim }}><span style={{ color: T.dim, fontSize: 12 }}>{ROUND[x.r]}</span><span><b style={{ color: x.w === me ? T.good : undefined }}>{x.w}</b> beat {x.l}</span></div>)}
      {now.map((x, i) => (i % 2 ? null : <div key={"n" + i} style={{ color: x.me || now[i + 1].me ? T.text : T.soft }}><span style={{ color: T.dim, fontSize: 12 }}>{ROUND[E.round]}</span><span>{x.name} and {now[i + 1].name}</span></div>))}
    </div>
  );
}
