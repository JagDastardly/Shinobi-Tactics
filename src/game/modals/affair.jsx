/* An affair, or a contested seat: what it is about, where it is going, what you can do about it, and how it got here.
   game.affair is { id } for a chain, or { seat } for a village without a settled Kage */
import React from "react";
import { DecisionPic, picAt } from "../ui/decisionPic.jsx";
import { SERIF, T } from "../core/theme.js";
import { Modal } from "../ui/pieces.jsx";
import { CRISIS_BACKERS, chronById } from "../world/chronicle.js";
import { CHAIN_STAGES } from "../world/consequences.js";
import { vName2 } from "../world/incidents.js";
import { cap } from "../world/kagelines.js";
import { oddsWord } from "../systems/scenes.js";
import { TIME } from "../core/time.js";
import { ENEMIES } from "../data/shinobi.js";
import { grade } from "../core/grades.js";
import { ahead, chainOf, doable, near, yours } from "../systems/affairs.js";
import { firstName } from "../core/text.js";

const Lab = ({ children }) => <div className="in-lab" style={{ color: T.text }}>{children}</div>;
const Act = ({ t, s, on, off, id, col }) => <button data-act={id} className="rl-act" disabled={!!off} onClick={on} style={{ border: "1px solid " + (off ? T.line : col || T.gold), background: T.panel, color: off ? T.dim : T.text }}><b>{t}</b><span style={{ color: off ? T.gold : T.soft }}>{off || s}</span></button>;
const para = { get color() { return T.soft; }, fontFamily: SERIF, fontSize: 14.5, lineHeight: 1.5 };

function Seat({ game }) {
  const { c, setModal, affairDo, affair } = game; const k = (c.crises || []).find((x) => x.vid === affair.seat && !x.done) || (c.crises || []).filter((x) => x.vid === affair.seat).pop(); if (!k) return null; const mine = c.village === k.vid && !c.rogue; const no = k.done ? "It is settled" : k.backed ? "You have declared" : !mine ? "It is not your village" : c.age < 16 ? "You have to be 16" : null;
  return <Modal wide title="A NEW KAGE" accent={T.blood} onClose={() => setModal(null)}>
    <AffairPic c={c} k="seat" s={{ vid: k.vid }} label={"The seat of " + vName2(k.vid)} />
    <h3 style={{ fontFamily: SERIF, fontSize: 25, color: T.text }}>Who is Kage of {vName2(k.vid)}</h3><p style={{ ...para, marginTop: 6 }}>{k.holder} is the Kage now, and {k.cands.length} people want the office. It will be decided within the year.{mine ? " You can support one of them. The one who wins will remember whether you did." : ""}</p>
    <Lab>{k.backed ? "You are for" : "Who do you support"}</Lab><div className="rl-acts">{k.cands.map((x) => <Act key={x.k} id={"back-" + x.k} t={x.n} s={k.backed === x.k ? "You have said so in public." : "Has " + CRISIS_BACKERS[x.k] + "."} off={k.backed === x.k ? null : no} on={k.backed ? undefined : () => affairDo("back", x.k)} col={k.backed === x.k ? T.good : T.gold} />)}</div>
  </Modal>;
}
function AffairPic({ c, k, s, label }) { const pic = React.useMemo(() => picAt(c, "aff:" + k, s), [k, c.year]); return pic ? <div className="mb-3" data-pic={"aff:" + k}><DecisionPic c={c} pic={pic} label={label} /></div> : null; }
function Affair({ game }) {
  const { c, setModal, affair, affairDo, setEventId } = game; const ch = chainOf(c, affair.id); if (!ch) return null; const d = ch.data || {}, n = (CHAIN_STAGES[ch.kind] || []).length, list = doable(c, ch), mine = yours(c, ch), past = (ch.ids || []).map((id) => chronById(c, id)).filter(Boolean).reverse(), calm = Math.min(2, ch.calm || 0);
  const what = ch.kind === "vendetta" ? (d.killer === c.name ? "You killed " + d.victim + "." : mine ? "Your family killed " + d.victim + "." : d.killer + " killed " + d.victim + ".") + " " + d.rel + ", " + firstName(d.victim) + "'s " + d.relWord + ", wants revenge." : ch.kind === "hunger" ? "It began with the " + d.what + " in " + vName2(d.vid) + ". Many people there have nothing to eat, and have left for the border of " + vName2(d.to) + "." : d.org + " has broken in two. " + d.split + " left, and took half of the people and half of the money.";
  return <Modal wide title="AN AFFAIR" accent={mine ? T.blood : T.gold} onClose={() => setModal(null)}>
    <AffairPic c={c} k={ch.kind} s={{ n: d.rel, vid: d.vid, pl: d.org, out: !mine && !near(c, ch) }} label={ch.name} />
    <h3 style={{ fontFamily: SERIF, fontSize: 25, color: T.text }} data-affair={ch.kind}>{ch.name}</h3><p style={{ ...para, marginTop: 6 }}>{what}</p>
    <div className="af-pips" role="img" aria-label={"Stage " + Math.min(n, ch.stage + 1) + " of " + n}>{Array.from({ length: n }, (_, i) => <i key={i} style={{ background: i < ch.stage || ch.done ? (ch.peace ? T.good : T.blood) : i === ch.stage ? T.gold : T.line }} />)}<span style={{ color: T.dim }}>{ch.done ? "Over since " + ch.done : "Stage " + (ch.stage + 1) + " of " + n + (ch.stage + 1 >= n ? ", the last one" : ". Every stage is worse than the one before")}</span></div>
    {!ch.done && ahead(ch) && <p style={{ ...para, marginTop: 8 }}><b style={{ color: T.text }}>If nobody does anything: </b>{ahead(ch)}</p>}
    {!ch.done && calm > 0 && <p style={{ ...para, marginTop: 4, color: T.good }}>{ch.kind === "hunger" ? (calm >= 2 ? "The people in the camps have enough to eat now. It should end without anybody being killed." : "The people in the camps have a little more to eat than before.") : "One more talk like the last one, and it is over."}</p>}
    {ch.said && ch.said.y === c.year && ch.said.t && <p role="status" className="af-said" style={{ borderLeft: "3px solid " + (ch.said.k === "b" ? T.bad : T.good), color: T.text, fontFamily: SERIF }}>{ch.said.t}</p>}
    {!ch.done && <><Lab>Your Options</Lab>{list.length ? <div className="rl-acts">{list.map((x) => <Act key={x.id} id={x.id} t={x.n} s={x.d + (x.odds != null ? " " + cap(oddsWord(x.odds)) + "." : "") + (x.fight ? " They have somebody of about " + grade(ENEMIES[x.fight].lvl) + " with them." : "") + " Takes " + (x.time === "people" ? "time for people" : TIME[x.time][0].toLowerCase()) + "."} off={x.no} col={x.fight ? T.blood : T.gold} on={() => affairDo(x.fight ? "fight" : "act", x.id)} />)}</div> : <p style={para}>{near(c, ch) ? "There is nothing that you can do about it this year." : "You can do nothing about it, because it does not concern you, your village or a group that you belong to. The paper will report how it ends."}</p>}</>}
    {past.length > 0 && <><Lab>Background</Lab><ul className="af-past">{past.map((x) => <li key={x.id}><button onClick={() => { setEventId(x.id); setModal("event"); }} style={{ color: T.soft }}><b style={{ color: T.gold }}>{x.y}</b>{x.txt}</button></li>)}</ul></>}
  </Modal>;
}
export function affairModal(game) { return game.modal === "affair" && game.affair && game.c ? game.affair.seat ? <Seat game={game} /> : <Affair game={game} /> : null; }
