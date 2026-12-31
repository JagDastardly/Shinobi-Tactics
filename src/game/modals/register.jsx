/* The slate at the harbor of Kirigakure: where you stand, whom you can challenge, and what nobody writes down (systems/register.js) */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { chanceWord } from "../systems/daimyoCourt.js";
import { hasTime } from "../core/time.js";
import { KINDS, PICS, SIZE, TEACHERS, TERMS } from "../data/register.js";
import { bandOf, covered, duelBlock, helpBlock, nearOf, needOf, onSlate, quick, signs, slateOf, strong, tellBlock } from "../systems/register.js";
import { Fold, Modal, Row } from "../ui/pieces.jsx";
import { SceneView } from "../ui/sceneView.jsx";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n || ""), Lab = ({ children }) => <div className="in-lab" style={{ color: T.text, marginTop: 18 }}>{children}</div>;
const WHERE = { arm: "forearm", neck: "neck", face: "cheek" };
export function Register({ game }) {
  const { c, setModal, regAct } = game, near = nearOf(c), [who, setWho] = useState(null), x = near.find((q) => q.n === who) || near.find((q) => q.place < c.reg.place) || near[0], r = c.reg, b = bandOf(r.place), own = hasTime(c, "own"), ppl = hasTime(c, "people"), need = needOf(c), db = duelBlock(c);
  const known = r.know || (r.sign ? Object.entries(r.w).sort((a, z) => z[1] - a[1])[0][0] : null);
  return <Modal wide title="THE REGISTER" accent={T.gold} onClose={() => setModal(null)}>
    <SceneView c={c} scene={PICS.slate} host="kiri" team={[]} rivals={{ v: "kiri", names: [] }} seed="slate" label="The slate at the harbor of Kirigakure" />
    <p style={{ color: T.soft, fontFamily: SERIF, fontSize: 15, lineHeight: 1.5, margin: "10px 0 0" }}>Every Genin of Kirigakure has a place on this slate, and everybody can read it. Missions, won fights and useful information bring you up. Lost or refused fights bring you down.</p>
    <div data-slate-place style={{ background: T.panel, border: "1px solid " + T.line, borderRadius: "var(--rad, 11px)", padding: "10px 13px", marginTop: 11 }}><div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 15 }}><b style={{ color: T.text }}>Place {r.place} of {SIZE}</b><span style={{ color: b.health < 0 ? T.bad : T.gold }}>{b.n}</span></div><p style={{ color: T.dim, fontSize: 13.5, margin: "4px 0 0" }}>{b.d}</p></div>
    <ol className="rg-slate" aria-label="The slate">{slateOf(c).map((q) => { const can = near.some((z) => z.n === q.n), on = can && x && x.n === q.n; return <li key={q.n} className={(q.me ? "me" : "") + (on ? " on" : "")}>{can ? <button type="button" data-slate={q.n} aria-pressed={on} onClick={() => setWho(q.n)}><i>{q.place}</i>{q.n}</button> : <span><i>{q.place}</i>{q.n}</span>}</li>; })}</ol>
    <p style={{ color: T.dim, fontSize: 13, margin: "6px 0 0" }}>You can challenge whoever stands up to three places away from you, once a year. Press a name.</p>
    {x && <><Lab>{"Challenge " + x.n}</Lab>
      <p style={{ color: T.soft, fontSize: 14, margin: "4px 0 8px" }}>{F(x.n)} is {x.a}, holds place {x.place}, and comes from a family that {KINDS[x.f][0]}.</p>
      {Object.entries(TERMS).map(([k, t]) => { const bl = duelBlock(c, k) || (k === "death" && !signs(c, x) ? F(x.n) + " would not sign that" : null); return <Row key={k} time="own" label={t.n} sub={t.d + (bl ? " " + bl + "." : "")} right={bl ? "" : chanceWord(k === "hit" ? quick(c, x) : strong(c, x))} tone={k === "death" ? T.bad : T.gold} disabled={!!bl || !own} onClick={() => regAct("fight", { n: x.n, t: k })} />; })}
      {!db && own && <p style={{ color: T.dim, fontSize: 13, margin: "4px 0 0" }}>Would you rather not fight on the field? <button type="button" data-do="regquick" className="rg-link" style={{ color: T.gold }} onClick={() => regAct("quick", { n: x.n, t: "yield" })}>Settle it at once</button></p>}</>}
    <Lab>What nobody writes down</Lab>
    <Row time="people" label={"Help " + need.x.n + " in Secret"} sub={need.d + (helpBlock(c) ? " You have helped somebody this year." : " If somebody sees you, you fall two places.")} right={r.owe ? r.owe + (r.owe === 1 ? " owes you" : " owe you") : ""} disabled={!!helpBlock(c) || !ppl} onClick={() => regAct("help")} tone={T.good} />
    <p style={{ color: T.dim, fontSize: 13, margin: "4px 0 12px" }}>{r.owe ? "Whoever owes you something can keep you out of a fight, or see it differently when the knife comes out." : "Genin who help each other in secret owe each other something. It does not raise your place, and it can save your skin."}</p>
    {x && <Fold k="tell" n="What you cannot do now"><Row label={"Tell the Office about " + x.n} sub={"You rise five places. " + F(x.n) + " is gone the next morning, and nobody will owe you anything anymore."} right={tellBlock(c) ? "Done" : ""} disabled={!!tellBlock(c)} onClick={() => regAct("tell", x.n)} tone={T.bad} /></Fold>}
    <Lab>Who Teaches You</Lab>
    <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.5, margin: "4px 0 0" }}>{r.teacher ? c.sensei && c.sensei.alive !== false ? c.sensei.name + " is your teacher. " + TEACHERS[r.teacher].with : "Your teacher is dead. " + TEACHERS[r.teacher].n + " had taken you." : r.alone ? "You are taught by nobody." : known ? (r.know ? TEACHERS[known].n.replace("of Her Own", "of her own") + " is watching you" : "Somebody is watching you") + ", and looks for a student who " + TEACHERS[known].want + "." : "Nobody has taken you yet. The teachers of Kirigakure watch the slate, and each of them looks for something else."}</p>
    {r.marks.length > 0 && <><Lab>Your Marks</Lab>{r.marks.map((m, i) => <p key={i} style={{ color: T.soft, fontSize: 14.5, margin: "3px 0" }}>A cross on your {WHERE[m.at]}, from {m.by}, in {m.y} AH.</p>)}
      <Row label={covered(c) ? "Take the Bandage Off" : "Cover It"} sub={covered(c) ? "People see it, and some of them know what it means." : "With bandages or a scarf. You can change it again in Appearance."} onClick={() => regAct("cover", !covered(c))} /></>}
  </Modal>;
}
export function registerModal(game) { return game.modal === "register" && onSlate(game.c) && <Register game={game} />; }
