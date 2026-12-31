/* The page of somebody who rules a country: how people are doing, who is at court, and what can be decided this year (systems/ruling.js) */
import React, { useEffect } from "react";
import { SERIF, T, readable } from "../core/theme.js";
import { money } from "../core/helpers.js";
import { hasTime } from "../core/time.js";
import { COURTIERS } from "../data/court.js";
import { trustWord } from "../systems/daimyoCourt.js";
import { acts, mood, taxWord } from "../systems/ruling.js";
import { firstName } from "../core/text.js";
import { Figure } from "../ui/look.jsx";
import { lookOfLife } from "../ui/figures.js";
import { Modal, Row } from "../ui/pieces.jsx";
import { SceneView, courtLook, ruled } from "../ui/sceneView.jsx";

const Lab = ({ children, s }) => <div className="in-lab" style={{ color: T.text, marginTop: 18 }}>{children}{s ? <small style={{ color: T.dim, display: "block", fontWeight: 400 }}>{s}</small> : null}</div>;
const AT = [["ct:p", 130, 222], ["ct:m", 262, 230], ["me", 480, 252], ["ct:h", 640, 215, 1], ["ct:t", 762, 228, 1], ["ct:c", 890, 250, 1]];
/* one thing that can be decided, and its answers next to each other */
function Act({ a, off, act }) {
  const no = a.no || off;
  return <section className="ru-act" data-act={a.id} style={{ background: T.panel, border: "1px solid " + T.line, opacity: no ? 0.72 : 1 }}>
    <header><b style={{ color: T.text, fontFamily: SERIF }}>{a.n}</b>{a.now ? <span style={{ color: T.gold }}>{a.now}</span> : null}</header>
    <p style={{ color: T.soft }}>{a.d}{no ? <i style={{ color: T.dim }}> {no}.</i> : null}</p>
    <div>{a.opts.map((o) => <button key={o.k} type="button" data-do={"rule-" + a.id + "-" + o.k} disabled={!!no || !!o.no} title={o.no || no || ""} onClick={() => act(a.id, o.k)} style={{ background: T.panel2, border: "1px solid " + (no || o.no ? T.line : T.gold + "77"), color: no || o.no ? T.dim : T.text }}><b>{o.t}</b>{o.s || o.no ? <span style={{ color: no || o.no ? T.dim : T.soft }}>{o.no ? o.no + "." : o.s}</span> : null}</button>)}</div>
  </section>;
}
export function Ruling({ game }) {
  const { c, setModal, daimyoAct, courtAct, look } = game; useEffect(() => { courtAct("look"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ds = c.daimyoSeat, folk = (c.court || {}).folk; if (!ds) return null; if (!folk || !folk.t) return <Modal wide title={("Daimyo of the " + ds.land).toUpperCase()} accent={T.gold} onClose={() => setModal(null)}><p style={{ color: T.soft }}>The gates are being opened.</p></Modal>;
  const u = ds.unrest === undefined ? 20 : ds.unrest, duty = hasTime(c, "duty"), people = hasTime(c, "people"), off = duty ? "" : "You have no time for duties left this year", col = u >= 60 ? T.bad : u >= 40 ? T.gold : T.good, l = acts(c), law = l.find((a) => a.id === "law"), me = ruled(lookOfLife(c));
  const scene = { stage: "hall", time: "day", back: "lamp 80 100 14,lamp 920 100 14", front: "", feel: { me: "rest", "ct:c": "guarded", "ct:h": "thinking" }, who: AT.map(([id, x, tall, left]) => ({ id, x, tall, y: 0, left: !!left, ...(id === "me" ? { look: me } : {}) })) }, years = ds.years || 0;
  return <Modal wide title={("Daimyo of the " + ds.land).toUpperCase()} accent={T.gold} onClose={() => setModal(null)}>
    <SceneView c={c} scene={scene} host={c.village} team={[]} rivals={{ v: c.village, names: [] }} seed={"court" + c.village} label={"Your hall, with you and the people of the court"} />
    <p style={{ color: T.soft, fontFamily: SERIF, fontSize: 15, lineHeight: 1.5, margin: "10px 0 0" }}>You have ruled the {ds.land} {ds.how === "seized" ? "since you took the residence by force in " + ds.since : "since the court chose you in " + ds.since}. You pay for {l.some((a) => a.id === "money") ? "its village" : "everything in it"}, and nobody leads it without your signature. The village sends people for you, and nobody sends you.</p>
    <div data-mood style={{ background: T.panel, border: "1px solid " + T.line, borderRadius: "var(--rad, 11px)", padding: "10px 13px", marginTop: 11 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 14 }}><b style={{ color: T.text }}>The Country</b><span style={{ color: readable(col) }}>{mood(u)}</span></div>
      <div style={{ height: 6, background: T.line, borderRadius: 99, overflow: "hidden", margin: "7px 0" }}><div style={{ width: Math.max(3, 100 - u) + "%", height: "100%", background: col, borderRadius: 99 }} /></div>
      <p style={{ color: T.dim, fontSize: 13, margin: 0 }}>{ds.last ? "Last year it brought in " + money(ds.last) + ". " : ""}The taxes are {taxWord(ds.tax).toLowerCase()}{ds.army ? ", and " + (ds.army * 1200).toLocaleString("en-US") + " samurai are under arms" : ""}. {u >= 60 ? "If it stays like this, somebody will try to get rid of you." : years ? "You have been here for " + years + (years === 1 ? " year." : " years.") : "It is your first year."}</p></div>
    <Lab>Your Court</Lab>
    <div className="ct-folk">{Object.entries(COURTIERS).map(([k, r]) => { const p = folk[k]; if (!p) return null; const no = !people || p.talked === c.year; return <div key={k} data-courtier={k} style={{ background: T.panel, border: "1px solid " + T.line }}>
      <button type="button" className="ct-who" onClick={() => look({ n: p.name, back: "court" })} aria-label={"Look at " + p.name}><Figure look={courtLook(c, { ...p, office: k })} w={54} h={58} crop="bust" still /><span><b style={{ color: T.text }}>{p.name}</b><i style={{ color: T.soft }}>{r.n}</i><i style={{ color: p.trust >= 55 ? T.good : p.trust < 18 ? T.bad : T.dim }}>{trustWord(p.trust)}</i></span></button>
      <button type="button" className="ch-b" data-do={"talk-" + k} disabled={no} title={p.talked === c.year ? "You have already spent an evening with " + firstName(p.name) + " this year" : !people ? "You have no time for people left this year" : ""} onClick={() => daimyoAct("talk", k)} style={{ border: "1px solid " + T.line, color: no ? T.dim : T.gold }}>{p.talked === c.year ? "Talked" : "Talk"}</button></div>; })}</div>
    <Lab s="Each of these can be decided once a year.">This Year</Lab>
    {l.filter((a) => a.id !== "law").map((a) => <Act key={a.id} a={a} off={off} act={daimyoAct} />)}
    {law && <details className="sp-later" data-later="law"><summary style={{ color: T.soft }}>{law.n}{law.now ? " (" + law.now + " so far)" : ""}</summary><div style={{ marginTop: 8 }}><Act a={{ ...law, now: "" }} off={off} act={daimyoAct} /></div></details>}
    <Lab>Your Seat</Lab>
    <Row sure={"Then " + (folk.h ? folk.h.name : "the heir") + " rules the country, and you cannot take it back."} label="Give Up the Seat" sub={(folk.h ? folk.h.name + ", the heir, " : "The heir ") + "would rule the country then. You would live in the village again, and could have another office there."} right="Give Up" onClick={() => daimyoAct("leave")} />
  </Modal>;
}
