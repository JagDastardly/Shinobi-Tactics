/* The prison: everybody there whom you know or have brought there, how they are, and what you can do for them. The rules are in systems/second.js */
import React from "react";
import { SERIF, T, readable } from "../core/theme.js";
import { firstName } from "../core/text.js";
import { Modal, Row } from "../ui/pieces.jsx";
import { SceneView } from "../ui/sceneView.jsx";
import { READY, STATE, prisoners, speakBlock, speakFor, speakOdds, stateOf, visitBlock, visitCell } from "../systems/second.js";
import { vName2 } from "../world/incidents.js";
import { grade } from "../core/grades.js";
import { Mug, mugOf } from "./person.jsx";
import { NO_GEAR } from "../data/accessories.js";

const up = (t) => t.charAt(0).toUpperCase() + t.slice(1), TONE = () => [T.blood, T.bad, T.gold, T.good, T.good];
function Cell({ game, q, known }) {
  const { c, commit, look } = game, s = stateOf(q.r), at = STATE.indexOf(s), him = q.g === "f" ? "her" : "him", he = q.g === "f" ? "she" : "he", no = visitBlock(c, q), no2 = speakBlock(c, q), why = String(q.why || "").replace(/[.]$/, "");
  return <article className="pr-c" data-cell={q.n} data-state={at} style={{ background: T.panel, border: "1px solid " + T.line }}>
    <Mug c={c} n={q.n} h={{ age: q.age, vid: q.vid, id: q.id, g: q.g, rogue: 1 }} size={64} />
    <div className="pr-in"><h3 style={{ fontFamily: SERIF, color: T.text }}>{known ? <button type="button" data-person={q.n} onClick={() => look({ n: q.n, back: "prison" })} style={{ color: T.text }}>{q.n}</button> : q.n}</h3>
      <p style={{ color: T.dim }}>{[q.age ? q.age + " years old" : "", q.vid ? "from " + vName2(q.vid) : "", "in prison since " + q.since, "power " + grade(q.lvl)].filter(Boolean).join(", ")}</p>
      {why && <p style={{ color: T.soft }}>{up(why)}.</p>}
      <div className="pr-s" role="img" aria-label={s[1] + ", step " + (at + 1) + " of " + STATE.length}>{STATE.map(([, t], i) => <span key={t} style={{ background: i <= at ? TONE()[at] : T.line }} />)}<b style={{ color: readable(TONE()[at]) }}>{s[1]}</b></div>
      <div className="pr-b">
        <Row time="people" label={"Visit " + firstName(q.n)} sub={no || (q.seen ? "You have been there " + (q.seen === 1 ? "once" : q.seen === 2 ? "twice" : q.seen + " times") + ". What you talk about is up to you." : "You have an hour, and what you talk about is up to you.")} right="Visit" onClick={() => commit((x) => { visitCell(x, q.n); })} disabled={!!no} />
        <Row time="duty" label={"Speak for " + him} sub={no2 || "You tell the council that " + he + " has changed, and give your word for " + him + " for three years. If " + he + " runs away, it falls back on you."} right={no2 && q.r < READY ? "" : speakOdds(c, q) + "%"} onClick={() => { commit((x, L) => { speakFor(x, L, q.n); }); }} disabled={!!no2} tone={no2 ? null : T.good} />
      </div></div>
  </article>;
}
export function prisonModal(game) {
  const { modal, c, setModal, accent } = game; if (modal !== "prison" || !c) return null;
  const l = prisoners(c).sort((a, b) => b.r - a.r), v = (c.vouch || []), known = (q) => !q.x || !!q.id || !!q.p;
  return <Modal wide title="PRISON" accent={accent} onClose={() => setModal(null)}>
    <div className="pr-pic is-wide"><SceneView c={c} scene={{ feel: { in0: "tired", in1: "guarded", in2: "sad" }, stage: "cell", time: "night", back: "", front: "candle 640 372 34", who: [] }} host={c.village} seed={3} band={312} who={l.slice(0, 3).map((q, i) => ({ id: "in" + i, x: 330 + i * 130, tall: 245, left: false, look: { ...(mugOf(c, q.n, { age: q.age, vid: q.vid, id: q.id, g: q.g, rogue: 1 }) || {}), hat: "none", ...NO_GEAR, band: null }, k: q.n })).filter((q) => q.look.head).concat([{ id: "guard1", x: 860, tall: 255, left: true }])} label="The prison" /></div>
    <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.5 }} className="mb-3">People you know, or have brought here. You can visit each of them once a year. Whoever is sorry for what has happened can be let out, if you speak for them.</p>
    {l.map((q) => <Cell key={q.n} game={game} q={q} known={known(q)} />)}
    {!l.length && <p style={{ color: T.dim, fontSize: 14.5 }}>Nobody you know is in prison.</p>}
    {v.length > 0 && <><div className="in-lab" style={{ color: T.text }}>Out on Your Word</div><ul className="pr-v">{v.map((x) => <li key={x.n} style={{ color: T.soft }}><b style={{ color: T.text }}>{x.n}</b>, since {x.y}. You answer for {x.g === "f" ? "her" : "him"} until {x.y + 3}.</li>)}</ul></>}
  </Modal>;
}
