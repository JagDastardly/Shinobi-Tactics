/* Feuds, and what the clans think of you. What you can do about either is systems/feud.js and systems/blame.js */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { cap } from "../world/kagelines.js";
import { relOf } from "../world/chronicle.js";
import { hasTime } from "../core/time.js";
import { FEUD_ACTS, feudsOf, heatWord } from "../systems/feud.js";
import { regardWord } from "../systems/blame.js";
import { Modal, Row } from "../ui/pieces.jsx";

export function feudsModal(game) {
  const { modal, c, setModal, feudDo } = game; if (modal !== "feuds") return null; const list = feudsOf(c), was = (c.vendettas || []).filter((v) => v.ended).slice(-6).reverse(), reg = Object.entries(c.regard || {}).filter(([, v]) => Math.abs(v) >= 10).sort((a, b) => a[1] - b[1]);
  return <Modal wide title="FEUDS" accent={T.blood} onClose={() => setModal(null)}>
    <p style={{ color: T.soft, fontSize: 14, lineHeight: 1.5 }} className="mb-3">Somebody has sworn to make your family pay for something. A feud ends when they no longer want it. You can talk them out of it, pay, ask for help, or fight, in any year you like.</p>
    {!list.length && <p style={{ color: T.soft }} data-nofeud>Nobody has sworn anything against you.</p>}
    {list.map((v) => <section key={v.fam} className="fd" data-feud={v.fam} style={{ border: "1px solid " + T.blood + "66", background: T.panel }}>
      <h2 style={{ fontFamily: SERIF, color: T.text }}>{cap(v.fam)}</h2><p style={{ color: T.soft }}>Over {v.why}, since {v.since}.{v.by && v.by !== c.name ? " It was your " + (relOf(c, v.by) || "family") + " who began it." : ""}{v.friends ? " The " + v.friends + " are with them." : ""}{v.dead ? " " + v.dead + " of them dead." : ""}</p>
      <div className="sq-bar" data-term="feudheat" tabIndex={0}><span style={{ color: T.soft }}>Will to go on</span><i style={{ background: T.line }}><b style={{ width: Math.max(2, v.heat) + "%", background: T.blood }} /></i><em style={{ color: T.text }}>{heatWord(v.heat)}</em></div>
      <div className="mt-2">{Object.entries(FEUD_ACTS).map(([k, A]) => { const no = A.no(c, v) || (A.time && !hasTime(c, A.time) ? "No actions left this year" : null); return <Row key={k} label={A.n} sub={A.s(c, v)} right={no || (A.r ? A.r(c, v) : "Fight")} disabled={!!no} onClick={() => feudDo(k, v.fam)} tone={A.fight ? T.blood : null} />; })}</div></section>)}
    {reg.length > 0 && <><div className="ch-sub" style={{ color: T.dim }}>What the clans think of you</div>{reg.map(([n, v]) => <p key={n} className="ch-note" style={{ color: v < -25 ? T.bad : v < 0 ? T.gold : T.good }}>The {n}: {regardWord(v).toLowerCase()}{(c.clanOwes || []).includes(n) ? ", and they owe you a favour" : ""}.</p>)}</>}
    {was.length > 0 && <><div className="ch-sub" style={{ color: T.dim }}>Over</div>{was.map((v, i) => <p key={i} className="ch-note" style={{ color: T.dim }}>{cap(v.fam)}, {v.since} to {v.ended}{v.how ? ": " + ({ force: "they gave up", talk: "talked out", mercy: "ended by mercy", mediated: "settled with witnesses", price: "paid for", marriage: "ended by a wedding", faded: "faded away", settled: "never should have been" }[v.how] || v.how) : ""}</p>)}</>}
  </Modal>;
}
