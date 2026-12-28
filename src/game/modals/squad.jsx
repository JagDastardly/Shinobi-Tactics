/* Your squad: the card on the Character page, one teammate in full, and the line on the mission board that says who is
   coming. What it all means is systems/cell.js. */
import React, { useState } from "react";
import { NAME_MAX, firstName } from "../core/text.js";
import { SERIF, T } from "../core/theme.js";
import { grade } from "../core/grades.js";
import { TT, rankLabel } from "../data/shinobi.js";
import { TRAITS } from "../data/gifts.js";
import { NINDO } from "../data/nindo.js";
import { CAUSES, POSTS, ROLES } from "../data/cell.js";
import { hasTime } from "../core/time.js";
import { arcWant } from "../systems/arcs.js";
import { askBlock, newSquad } from "../systems/oldsquad.js";
import { INFLUENCE, said, PAIR_NAMES, cellOf,  ensureCell, mindOf, pairBlock, rankOfMate, respectOf, senseiComes, signOf, strengthOf, willing } from "../systems/cell.js";
import { answerOf, chosen, circle, comingOf, kitOf, others, places } from "../systems/party.js";
import { mateLook } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { NatureTag } from "../ui/natures.jsx";
import { Fold, Modal, Row } from "../ui/pieces.jsx";

const first = (l) => l.map((m) => firstName(m.p.name));
/* others who could come, in one sentence, or nothing */
const could = (c) => { const n = first(others(c)); return n.length ? (n.length > 3 ? n.slice(0, 3).join(", ") + " and " + (n.length - 3) + " more" : n.length > 1 ? n.slice(0, -1).join(", ") + " and " + n[n.length - 1] : n[0]) + " would go on a mission with you, if you ask." : ""; };
const TONE = { yes: () => T.good, slow: () => T.gold, no: () => T.bad }; const WORD = { yes: "Will come", slow: "Reluctant", no: "Will not come" };
function Bar({ n, v, term, col }) { return <div className="sq-bar" data-term={term} tabIndex={0}><span style={{ color: T.soft }}>{n}</span><i style={{ background: T.line }}><b style={{ width: Math.max(2, v) + "%", background: col }} /></i><em style={{ color: T.text }}>{Math.round(v)}</em></div>; }
function Come({ c, p }) { if (p === c.sensei) return <span className="sq-come" style={{ color: T.soft }}>{senseiComes(c) ? "Goes on missions with you for now" : "No longer goes on missions with you"}</span>; const w = willing(c, p); return <span className="sq-come" data-come={w.k} style={{ color: TONE[w.k]() }}><b>{w.k === "yes" ? "✓ " : w.k === "slow" ? "~ " : "✕ "}{WORD[w.k]}</b>{w.why && w.why !== WORD[w.k] ? <span style={{ color: T.soft }}>{w.why}</span> : null}</span>; }

/* on the Relationships tab */
export function SquadCard({ game }) {
  const { c, setMate, setModal, commit } = game; const all = cellOf(c); if (c.rank < 2 && !c.rogue && !all.length && !(c.team || []).length) return null; ensureCell(c); const lost = (c.team || []).filter((p) => p.alive === false), C = c.cell, on = C && !C.over;
  const card = (p, sen) => { const m = mindOf(c, p), s = signOf(c, p); return <button key={p.name} className="sq-m" data-mate={p.name} onClick={() => { setMate(p.name); setModal("mate"); }} style={{ background: T.panel, border: "1px solid " + (s && s.hot ? T.bad : T.line), color: T.text }}>
    <span className="sq-f"><Figure look={mateLook(c, p)} w={58} h={64} crop="bust" still /></span>
    <span className="sq-t"><b style={{ fontFamily: SERIF }}>{p.name}</b><span style={{ color: T.soft }}>{sen ? "Your " + TT(c, "sensei") : rankLabel(c, rankOfMate(p))} · {ROLES[m.role][0]} · Power {grade(strengthOf(c, p))}</span><Come c={c} p={p} /></span>
    <span className="sq-b"><Bar n="Trust" term="trustmate" v={p.rel || 0} col={T.good} /><Bar n="Respect" term="respect" v={respectOf(p)} col={T.gold} />{s && <span style={{ color: s.hot ? T.bad : T.gold }}>{s.t}</span>}</span>
  </button>; };
  return <div className="sq" data-squad>
    <p className="ch-note" style={{ color: T.soft }}>{!all.length ? "You have no squad at the moment. " + could(c) : on ? "Together since " + C.since + ". A squad usually lasts four to six years." : C && C.over ? "Your squad ended in " + C.over.y + ". They still come when they can get away." : ""}</p>
    {all.map((p) => card(p))}{on && c.sensei && c.sensei.alive !== false && card(c.sensei, true)}
    {!all.length && askBlock(c) !== "no" && <button type="button" className="ch-b" data-do="new-squad" disabled={!!askBlock(c)} onClick={() => commit((d, L) => { newSquad(d, L); })} style={{ background: T.panel, border: "1px solid " + (askBlock(c) ? T.line : T.gold), color: askBlock(c) ? T.dim : T.text }}>Ask for a new squad{askBlock(c) ? ". " + askBlock(c) : ". It takes People time"}</button>}
    <button className="ch-b" data-do="party" onClick={() => setModal("party:bonds")} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>Choose who goes with you</button>
    {lost.map((p) => <p key={p.name} className="ch-note" style={{ color: T.dim }}>{p.name}{p.diedY ? ", died in " + p.diedY : ", died"}</p>)}
  </div>;
}

/* who is coming, for the mission board */
export function Coming({ game }) {
  const { c, setModal } = game; if (c.rank < 2 && !c.rogue) return null; const go = comingOf(c), out = chosen(c).filter((m) => !go.includes(m.p));
  return <div className="pt-top" data-coming style={{ border: "1px solid " + T.line, background: T.panel }}><span><b style={{ color: T.text }}>With you: {go.length ? go.map((p) => firstName(p.name) + (answerOf(c, circle(c).find((m) => m.p === p)).k === "slow" ? " (reluctant)" : "")).join(", ") : "nobody"}</b>{!go.length && could(c) ? <span style={{ color: T.soft }}>{could(c)}</span> : null}{out.map((m) => <span key={m.p.name} style={{ color: T.soft }}>{firstName(m.p.name)}: {answerOf(c, m).why.toLowerCase()}</span>)}</span><button className="ch-b" data-do="party" onClick={() => setModal("party:missions")} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>Change</button></div>;
}

export function mateModal(game) { return game.modal === "mate" && game.c ? <Mate game={game} /> : null; }
function Mate({ game }) {
  const { c, mate, setModal, accent, squadDo, partyDo, socialize, look, log } = game; const [mark] = useState((log || []).length); const [nm, setNm] = useState(""), [naming, setNaming] = useState(false); const i = (c.team || []).findIndex((x) => x.name === mate), p = i >= 0 ? c.team[i] : c.sensei && c.sensei.name === mate ? c.sensei : null; if (!p || p.alive === false) return <Modal title="SQUADMATE" accent={accent} onClose={() => setModal("char:bonds")}><p style={{ color: T.soft }}>{mate} is no longer with your squad.</p></Modal>;
  const fresh = (log || []).slice(mark).filter((e) => e && e.txt).slice(-3); ensureCell(c); const names = chosen(c).map((x) => x.p.name), m = mindOf(c, p), s = signOf(c, p), sen = p === c.sensei, want = arcWant(p), known = (p.rel || 0) >= 45, pr = (c.pairs || []).find((x) => x.who === p.name), pb = pairBlock(c, p), f = firstName(p.name);
  const act = ([k, A]) => { const no = A.can(c, p) || (A.time && !hasTime(c, A.time) ? "No actions left this year" : null); return <Row key={k} label={A.n} sub={no || (typeof A.s === "function" ? A.s(c, p) : A.s)} right={no ? null : (A.o ? A.o(c, p) + "%" : "") + (A.time ? " · 1 " + (A.time === "own" ? "Training" : "People") : "")} disabled={!!no} onClick={() => squadDo(k, p.name)} />; };
  return <Modal wide title="SQUADMATE" accent={accent} onClose={() => setModal("char:bonds")}>
    <div className="sq-top"><span className="sq-f is-big"><Figure look={mateLook(c, p)} w={120} h={176} scene="dusk" still /></span><div>
      <h2 style={{ fontFamily: SERIF, color: T.text }}>{p.name}</h2><p style={{ color: T.soft }}>{sen ? "Your " + TT(c, "sensei") : rankLabel(c, rankOfMate(p))}{m.clan !== "Civilian-born" ? " of the " + m.clan : ""} · Power {grade(strengthOf(c, p))}{c.cell && c.cell.over && p.post ? " · with " + (POSTS.find((x) => x[0] === p.post) || POSTS[7])[1] : ""}</p>
      <div className="sq-tags"><span data-hint={ROLES[m.role].join("|")} tabIndex={0} style={{ border: "1px solid " + T.line, color: T.text }}>{ROLES[m.role][0]}</span><NatureTag n={m.nature} /><span data-hint={TRAITS[m.temper].n + "|" + TRAITS[m.temper].d} tabIndex={0} style={{ border: "1px solid " + T.gold, color: T.gold }}>● {TRAITS[m.temper].n}</span>{m.also ? <span data-hint={TRAITS[m.also].n + "|" + TRAITS[m.also].d} tabIndex={0} style={{ border: "1px solid " + T.line, color: T.gold }}>{TRAITS[m.also].n}</span> : null}{known ? <span data-hint={NINDO[m.way].n + "|" + NINDO[m.way].d} tabIndex={0} style={{ border: "1px solid " + T.line, color: T.text }}>{NINDO[m.way].n}</span> : <span style={{ border: "1px dashed " + T.line, color: T.dim }} data-hint="Ninja Way|They have not told you yet. It takes some trust." tabIndex={0}>Ninja Way: not told yet</span>}</div>
      <Bar n="Trust" term="trustmate" v={p.rel || 0} col={T.good} /><Bar n="Respect" term="respect" v={respectOf(p)} col={T.gold} /><Come c={c} p={p} /></div></div>
    {fresh.length > 0 && <div className="v13-did" role="status" style={{ borderColor: accent + "55", background: accent + "0d" }}><div className="v13-kick" style={{ color: accent }}>JUST NOW</div>{fresh.map((e, j) => <p key={j} className="v13-did-l" style={{ color: e.k === "b" ? T.bad : e.k === "e" ? T.text : T.soft }}>{e.txt}</p>)}</div>}
    {want && <p className="ch-note" style={{ color: T.soft }}>{f} wants {want}.</p>}
    {s && <div className="sq-sign" data-sign style={{ border: "1px solid " + (s.hot ? T.bad : T.gold), background: T.panel }}><b style={{ color: s.hot ? T.bad : T.gold }}>{s.t}</b><span style={{ color: T.soft }}>{s.why ? "Because of this: " + s.why.toLowerCase() + "." : s.hint}{s.hot ? " If you leave it, they may act on it within a year or two." : ""}</span></div>}
    <div className="ch-sub" style={{ color: T.dim }}>What you can do</div>
    <Fold>{[!sen && <Row key="time" label={(p.rel || 0) >= 60 ? "Confide in " + f : "Spar with " + f} sub={(p.rel || 0) >= 60 ? "Raises Trust." : "Raises Trust, and one of your fighting stats a little."} right="1 People action" disabled={!hasTime(c, "people")} onClick={() => socialize((p.rel || 0) >= 60 ? "confide" : "spar", i)} />].concat(Object.entries(INFLUENCE).filter(([k]) => !sen || ["advise", "ask", "amends"].includes(k)).map(act)).filter(Boolean)}</Fold>
    {!sen && <><div className="ch-sub" style={{ color: T.dim }}>On missions</div>
      <Row label={names.includes(p.name) ? "Leave " + f + " behind" : "Take " + f + " with you"} sub={names.includes(p.name) ? f + " is coming on your next mission." : willing(c, p).k === "no" ? willing(c, p).why : names.length >= places(c) ? "There is no place left. Choose who gives theirs up." : f + " is not coming at the moment."} disabled={!names.includes(p.name) && willing(c, p).k === "no"} onClick={() => (names.includes(p.name) || names.length < places(c) ? partyDo("toggle", p.name) : setModal("party:mate"))} />
      <Row label={f + "'s techniques"} sub={kitOf(c, p).join(", ")} right="Change" onClick={() => setModal("kit:mate")} />
      {(() => { const w = willing(c, p); return w.k === "no" && w.sore && c.cell && !c.cell.over ? <Row label={"Insist that " + f + " comes"} sub="They come this year, and hang back. They will hold it against you." onClick={() => squadDo("made", p.name)} tone={T.blood} /> : null; })()}
      {pr ? <div className="sq-sign" style={{ border: "1px solid " + T.gold, background: T.panel }}><b style={{ color: T.gold }}>{pr.n}</b><span style={{ color: T.soft }}>The technique you made together, in {pr.y}. In a duel, it is your joint technique. On the field, {f} joins in by themselves once a fight, when you hit somebody they can reach.</span></div>
        : naming ? <div className="sq-sign" style={{ border: "1px solid " + T.gold, background: T.panel }}><label style={{ color: T.soft }}>What will you call it?<input value={nm} maxLength={NAME_MAX} data-pair-name onChange={(e) => setNm(e.target.value)} placeholder={PAIR_NAMES[m.role][0]} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }} /></label><Row label="Work it out together" right="1 Training" disabled={!hasTime(c, "own")} onClick={() => { squadDo("pair", p.name, nm); setNaming(false); }} tone={T.gold} /></div>
          : <Row label="Make a technique together" sub={pb || "It is named by you, and only works with " + f + "."} disabled={!!pb} onClick={() => setNaming(true)} tone={T.gold} />}</>}
    {(p.causes || []).length > 0 && s && s.why && <><div className="ch-sub" style={{ color: T.dim }}>What is between you</div>{p.causes.slice().sort((a, b) => b.w - a.w).map((x, j) => <p key={j} className="ch-note" style={{ color: T.soft }}>{x.y}. {said(p, CAUSES[x.k][0])}.</p>)}</>}
    <div className="ch-acts"><button className="ch-b" onClick={() => look({ p, who: sen ? "Your " + TT(c, "sensei") : "Your teammate", back: "mate" })} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>History together</button></div>
  </Modal>;
}
