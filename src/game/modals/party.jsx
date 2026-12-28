/* Who goes with you, and the techniques each of them brings. The rules are systems/party.js */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { grade } from "../core/grades.js";
import { MOVES, NC } from "../data/jutsu.js";
import { ROLES, rolesOf } from "../data/skillRoles.js";
import { ROLES as JOBS } from "../data/cell.js";
import { hasTime } from "../core/time.js";
import { ageOfMate, mindOf, strengthOf } from "../systems/cell.js";
import { GROUPS, answerOf, arsenal, chosen, circle, comingOf, kitOf, kitSlots, lessonOdds, lessons, places, retired } from "../systems/party.js";
import { faceFor } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { Fold, Modal, Row } from "../ui/pieces.jsx";
import { firstName } from "../core/text.js";

const f1 = (n) => firstName(n); const TONE = { yes: () => T.good, slow: () => T.gold, no: () => T.bad };
const btn = (on) => ({ background: on ? T.gold + "22" : T.panel2, border: "1px solid " + (on ? T.gold : T.line), color: T.text });

export function partyModal(game) { const m = String(game.modal || ""); return game.c && m.split(":")[0] === "party" ? <Party game={game} back={m.split(":")[1] || "home"} /> : null; }
function Party({ game, back }) {
  const { c, setModal, accent, partyDo, setMate } = game; const now = chosen(c), names = now.map((m) => m.p.name), max = places(c), auto = !Array.isArray(c.party), all = circle(c), going = comingOf(c).map((p) => p.name); const to = { missions: "mission", bonds: "char:bonds", mate: "mate" }[back] || null; const kit = (n) => { setMate(n); setModal("kit:" + back); };
  const card = (m) => { const { p } = m, w = answerOf(c, m), on = names.includes(p.name), full = !on && names.length >= max; const off = !on && (w.k === "no" || full);
    return <div key={p.name} className="pt-r" data-ally={p.name} data-on={on || undefined} style={{ background: on ? accent + "1c" : T.panel, border: "1px solid " + (on ? accent : T.line) }}>
      <button className="pt-m" aria-pressed={on} disabled={off} onClick={() => partyDo("toggle", p.name)} style={{ color: T.text }}><span className="sq-f"><Figure look={faceFor(c, p)} w={52} h={58} crop="bust" still /></span>
        <span className="sq-t"><b style={{ fontFamily: SERIF }}>{on ? "✓ " : ""}{p.name}</b><span style={{ color: T.soft }}>{m.who} · {JOBS[mindOf(c, p).role][0]} · Power {grade(strengthOf(c, p))}</span><span style={{ color: TONE[w.k]() }}>{w.why}{full && w.k !== "no" ? <span style={{ color: T.dim }}> · no place left</span> : null}</span></span></button>
      {on && <span className="pt-b"><button className="ch-b" data-kit={p.name} onClick={() => kit(p.name)} style={btn()}>Techniques</button>{names[0] === p.name ? <em style={{ color: T.gold }}>First beside you</em> : <button className="ch-b" onClick={() => partyDo("first", p.name)} style={btn()}>Put first</button>}</span>}
    </div>; };
  const old = retired(c); const never = all.filter((m) => answerOf(c, m).k === "no" && !names.includes(m.p.name)); const lost = (c.team || []).concat(c.gone || [], c.kids || []).filter((p) => p.alive === false || p.dead).map((p) => p.name).concat(c.sensei && c.sensei.alive === false ? [c.sensei.name] : []);
  return <Modal wide title="WHO GOES WITH YOU" accent={accent} onClose={() => setModal(to)}>
    <p style={{ color: T.soft, fontSize: 14, lineHeight: 1.5 }} className="mb-3">Choose up to {max} people to fight beside you on missions, patrols, incidents and at the front. {c.students ? "With your students there is room for all three of them. " : ""}On the field all of them come. In a classic duel, the first one does. Exams, trials, feuds and hunts for one person are yours alone.</p>
    <div className="pt-top" data-party style={{ border: "1px solid " + T.line, background: T.panel }}><span><b style={{ color: T.text }}>{going.length ? "Going: " + going.map(f1).join(", ") : "You are going alone"}</b><span style={{ color: T.soft }}>{auto ? (going.length ? "Chosen for you: the ones in your squad most likely to come." : all.some((m) => answerOf(c, m).k !== "no") ? "Nobody is chosen for you without a squad. Press somebody below to take them along." : "Nobody can come this year.") : names.length + " of " + max + " places used." + (names.length > going.length ? " " + now.filter((m) => !going.includes(m.p.name)).map((m) => f1(m.p.name) + ": " + answerOf(c, m).why.toLowerCase()).join(". ") + "." : "")}</span></span>{!auto && <button className="ch-b" data-do="party-auto" onClick={() => partyDo("auto")} style={btn()}>Choose for me</button>}</div>
    {GROUPS.map(([k, n, kinds]) => { const l = all.filter((m) => kinds.includes(m.k) && (names.includes(m.p.name) || answerOf(c, m).k !== "no")); return l.length ? <React.Fragment key={k}><div className="ch-sub" style={{ color: T.dim }}>{n}</div><div className="pt-l">{l.map(card)}</div></React.Fragment> : null; })}
    {never.length + old.length > 0 && <details className="pt-no"><summary style={{ color: T.soft }}>Cannot come this year ({never.length + old.length})</summary>{never.map((m) => <p key={m.p.name} className="ch-note" style={{ color: T.soft }}><b style={{ color: T.text }}>{m.p.name}</b>, {m.who.toLowerCase()}: {answerOf(c, m).why.toLowerCase()}.</p>)}{old.map(({ p, why }) => <p key={p.name} className="ch-note" style={{ color: T.soft }}><b style={{ color: T.text }}>{p.name}</b>, once of your squad: {why}.</p>)}</details>}
    {!all.length && <p style={{ color: T.soft }}>{c.rank < 2 && !c.rogue ? "There is nobody to ask yet. You are given a squad when you become a Genin." : "There is nobody to ask at the moment. Friends, a husband or wife, grown children and former students can all come once you have them."}</p>}
    {lost.length > 0 && <p className="ch-note" style={{ color: T.dim }}>No longer with you: {lost.slice(-8).join(", ")}.</p>}
  </Modal>;
}

/* what one of them brings */
export function kitModal(game) { const m = String(game.modal || ""); return game.c && m.split(":")[0] === "kit" ? <Kit game={game} back={m.split(":")[1]} /> : null; }
function Kit({ game, back }) {
  const { c, mate, setModal, accent, partyDo, log } = game; const [sel, setSel] = useState(null), [mark] = useState((log || []).length); const M = circle(c).find((m) => m.p.name === mate); const to = back === "mate" ? "mate" : "party:" + (back || "home"); if (!M) return <Modal title="THEIR TECHNIQUES" accent={accent} onClose={() => setModal(to)}><p style={{ color: T.soft }}>{mate} cannot go with you anymore.</p></Modal>;
  const p = M.p, f = f1(p.name), kit = kitOf(c, p), all = arsenal(c, p), spare = all.filter((n) => !kit.includes(n)), teach = lessons(c, p), n = kitSlots(c, p), fresh = (log || []).slice(mark).filter((e) => e && e.txt).slice(-2); const busy = p.teachY === c.year ? "You have taught " + f + " something this year" : !hasTime(c, "own") ? "No Training actions left this year" : null;
  const row = (x) => { const m = MOVES[x], on = kit.includes(x), col = m.nature ? NC[m.nature] || T.gold : accent, hot = sel === x; return <button key={x} className="ld-row" data-skill={x} data-kitload={on ? "in" : "out"} aria-pressed={on} disabled={!on && !sel} onClick={() => { if (on) setSel(hot ? null : x); else if (sel) { partyDo("swap", p.name, sel, x); setSel(null); } }} style={{ background: hot ? T.gold + "26" : on ? col + "20" : T.panel, border: "1px solid " + (hot ? T.gold : on ? col + "88" : T.line), color: T.text, opacity: on || sel ? 1 : 0.7 }}><b>{x}</b><span style={{ color: T.soft }}>{m.cost} ck{m.pow && m.kind !== "buff" ? " · power " + m.pow : ""}{rolesOf(m).length ? " · " + rolesOf(m).map((r) => ROLES[r].t).join(", ") : ""}{(p.learned || []).includes(x) ? " · you taught this" : ""}</span></button>; };
  return <Modal wide title="THEIR TECHNIQUES" accent={accent} onClose={() => setModal(to)}>
    <div className="pt-top" style={{ border: "1px solid " + T.line, background: T.panel }}><span className="sq-f"><Figure look={faceFor(c, p)} w={52} h={58} crop="bust" still /></span><span><b style={{ color: T.text }}>{p.name}</b><span style={{ color: T.soft }}>{M.who} · {JOBS[mindOf(c, p).role][0]} · {mindOf(c, p).nature} · Power {grade(strengthOf(c, p))} · age {ageOfMate(c, p)}</span></span></div>
    <p style={{ color: T.soft, fontSize: 14, lineHeight: 1.5 }} className="mb-3">{f} brings {n} techniques, and more as {f} gets stronger. {sel ? "Now choose what replaces " + sel + "." : spare.length ? "Press one that is coming, then the one to replace it with." : "That is everything " + f + " knows."} On the field you use them on their turn. In a classic duel, {f} uses the one that suits the opponent best.</p>
    {fresh.length > 0 && <div className="v13-did" role="status" style={{ borderColor: accent + "55", background: accent + "0d" }}><div className="v13-kick" style={{ color: accent }}>JUST NOW</div>{fresh.map((e, j) => <p key={j} className="v13-did-l" style={{ color: e.k === "b" ? T.bad : T.text }}>{e.txt}</p>)}</div>}
    <div className="bt-lab" style={{ color: T.text }}>Coming {kit.length}/{n}</div><div className="ld-grid">{kit.map(row)}</div>
    {p.load && <div className="ar-acts" style={{ margin: "10px 0" }}><button className="ar-b" data-do="kit-auto" onClick={() => { partyDo("usual", p.name); setSel(null); }} style={btn()}>Let {f} choose</button></div>}
    {spare.length > 0 && <><div className="bt-lab" style={{ color: T.text, marginTop: 12 }}>Also Knows</div><div className="ld-grid">{spare.map(row)}</div></>}
    <div className="ch-sub" style={{ color: T.dim }}>Teach {f} one of yours</div>
    {teach.length ? <Fold>{teach.map((x) => <Row key={x} label={x} sub={busy || "If it works, " + f + " keeps it for good."} right={busy ? null : lessonOdds(c, p, x) + "% · 1 Training"} disabled={!!busy} onClick={() => partyDo("lesson", p.name, x)} />)}</Fold> : <p className="ch-note" style={{ color: T.soft }}>You know nothing that {f} could learn. It has to fit their nature, or need none, and must not be too hard for them.</p>}
  </Modal>;
}
