/* The board of an investigation: every explanation is a card, and what you have found out about it stands on that card. The rules: systems/inquiry.js */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { investigateOdds, leftOf, low, payOf, provedOf } from "../systems/inquiry.js";
import { vName2 } from "../world/incidents.js";
import { relOf } from "../world/chronicle.js";

const MARK = { "✗": ["Ruled out", () => T.dim], "?": ["A clue", () => T.gold], "✓": ["Proved", () => T.good] };
const stateOf = (cs, o) => { const e = (cs.ev || []).filter((x) => x.o === o); return cs.ruled.includes(o) ? "✗" : e.some((x) => x.s === "✓") ? "✓" : e.length ? "?" : null; };
function Case({ cs, game }) {
  const { c, lifeUi } = game, [pick, setPick] = useState(null), left = leftOf(cs), proof = provedOf(cs), g = left.includes(pick) ? pick : proof || (left.length === 1 ? left[0] : null), off = c.actions < 1, pay = g ? payOf(cs, g) : 0, to = c.rogue ? "whoever pays you" : "ANBU";
  const B = ({ k, t, s, no, tone, on }) => <button type="button" className="iq-b" data-do={k} disabled={no} onClick={on} style={{ border: "1px solid " + (tone || T.line), background: T.panel2, color: T.text }}><b>{t}</b><span style={{ color: T.soft }}>{s}</span></button>;
  return <article className="iq" data-case={cs.kind} style={{ background: T.panel, border: "1px solid " + T.line, borderTop: "3px solid " + T.gold }}>
    <h3 style={{ fontFamily: SERIF, color: T.text }}>{cs.t}</h3><p className="iq-w" style={{ color: T.dim }}>{vName2(cs.where)}, {cs.year}{cs.reopened ? ", opened again in " + cs.reopened : ""}{cs.by && cs.by !== c.name ? ". Your " + (relOf(c, cs.by) || "family") + " worked on it first" : ""}</p>
    {cs.d && <p style={{ color: T.soft }}>{cs.d}</p>}
    <div className="iq-g" role="radiogroup" aria-label="Explanations">{cs.options.map((o) => { const s = stateOf(cs, o), m = s && MARK[s], on = g === o, out = s === "✗", col = m ? m[1]() : T.dim; return <button type="button" key={o} role="radio" aria-checked={on} disabled={out} data-suspect={o} data-state={s || "open"} onClick={() => setPick(o)} style={{ border: "1.5px solid " + (on ? T.gold : T.line), background: on ? T.gold + "1a" : T.panel2, color: out ? T.dim : T.text, opacity: out ? 0.72 : 1 }}>
      <span className="iq-n"><b style={{ fontFamily: SERIF }}>{o}</b><em style={{ color: col, borderColor: col }}>{m ? m[0] : "Open"}</em></span>
      {(cs.ev || []).filter((e) => e.o === o).map((e, i) => <span key={i} className="iq-e" style={{ color: out ? T.dim : T.soft }}>{e.t}</span>)}
    </button>; })}</div>
    <div className="iq-a">
      <B k="look" t="Look into it" s={proof ? "You have your proof." : "Takes time. " + Math.round(investigateOdds(c)) + "% that you find something."} no={off || !!proof} tone={T.gold} on={() => lifeUi("investigate", cs.id)} />
      <B k="tell" t="Tell everybody" s={!g ? "Choose an explanation first." : proof ? "Nobody can deny it, because you have proof." : "You have no proof of " + low(g) + ". Sooner or later it will turn out whether you were right."} no={!g} on={() => lifeUi("close", cs.id, { how: "expose", guess: g })} />
      <B k="quiet" t={"Tell " + to} s={!g ? "Choose an explanation first." : "They find out whether you are right, and settle it in secret. If you are wrong, the case stays open."} no={!g} on={() => lifeUi("close", cs.id, { how: "report", guess: g })} />
      <B k="money" t="Ask for money" s={!g ? "Choose an explanation first." : !pay ? "There is nobody who could pay you for this." : "The guilty pay you to keep quiet. Somebody who has done nothing tells everybody that you asked."} no={!g || !pay} on={() => lifeUi("close", cs.id, { how: "bury", guess: g })} />
      <B k="leave" t="Give it back" s="You stop working on it. The file is put away." on={() => lifeUi("close", cs.id, { how: "leave" })} />
    </div>
  </article>;
}
const ENDED = { expose: "you told everybody", report: "settled in secret", bury: "you were paid to keep quiet" };
export function Inquiries({ game }) {
  const { c, v11Act } = game, l = c.cases || [], open = l.filter((x) => !x.done && !x.cold), cold = l.filter((x) => !x.done && x.cold), closed = l.filter((x) => x.done).slice(-6).reverse();
  return <div data-inquiries>
    <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-2">Find out what has happened. Every clue is about one of the explanations. You can act before you have proof, but then you may be wrong.</p>
    {!open.length && <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>You have no case at the moment. Chunin and higher ranks are asked now and then, and more often if they are with ANBU or work as an interrogator, an intelligence officer or a journalist.</p>}
    {open.map((cs) => <Case key={cs.id} cs={cs} game={game} />)}
    {cold.length > 0 && <><h3 className="iq-h" style={{ fontFamily: SERIF, color: T.text }}>Old Files</h3>{cold.map((cs) => <button type="button" key={cs.id} className="iq-b" data-old={cs.id} disabled={c.actions < 1} onClick={() => v11Act("reopen", cs.id)} style={{ border: "1px solid " + T.line, background: T.panel2, color: T.text }}><b>{cs.t}, {vName2(cs.where)}</b><span style={{ color: T.soft }}>From {cs.year}. {leftOf(cs).length} explanations are left. Take it out again.</span></button>)}</>}
    {closed.length > 0 && <><h3 className="iq-h" style={{ fontFamily: SERIF, color: T.text }}>Closed</h3>{closed.map((cs) => <p key={cs.id} className="iq-c" style={{ color: T.soft }}><b style={{ color: T.text }}>{cs.t}</b>, {vName2(cs.where)}, {cs.done}: {ENDED[cs.how] || "closed"}{cs.guess ? ". You said that it was " + low(cs.guess) : ""}{cs.late ? ". It has not been proved yet" : cs.how === "expose" && cs.guess !== cs.truth ? ", but it was " + low(cs.truth) : ""}.</p>)}</>}
  </div>;
}
