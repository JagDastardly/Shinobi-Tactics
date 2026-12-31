/* A walk through your village: three places, each with a large picture, the people who live there, and something that happens on the way (life/folk.js, data/street.js) */
import React, { useEffect, useState } from "react";
import { grade } from "../core/grades.js";
import { STAT_KEYS } from "../core/helpers.js";
import { SERIF, T } from "../core/theme.js";
import { hasTime } from "../core/time.js";
import { patrolOdds } from "../adventure/patrol.js";
import { PLACES } from "../data/street.js";
import { folkCalled, FAME_WORD, FOLK_ROLES, fameTier, folkReq, folkText, folkVillageName, isHer, meetAt, meetText } from "../life/folk.js";
import { preVillage } from "../war/warroom.js";
import { Bar } from "../ui/art.jsx";
import { Figure } from "../ui/look.jsx";
import { Modal, Row } from "../ui/pieces.jsx";
import { SceneView, folkLook } from "../ui/sceneView.jsx";
import { aboutFolk, streetNews, streetOf, workLine } from "../systems/streetFolk.js";

const Lab = ({ children }) => <div className="in-lab" style={{ color: T.text, marginTop: 16 }}>{children}</div>, up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const bond = (b) => (b >= 80 ? "Like family" : b >= 60 ? "Close to you" : b >= 35 ? "Friendly" : b >= 15 ? "Knows you" : "Hardly knows you");
const stat = (k) => (STAT_KEYS.find((x) => x[0] === k) || [k, k])[1];
/* where to begin: where somebody needs you, or where nobody has seen you yet this year */
const first = (c) => { const l = Object.entries(PLACES), at = (f) => (l.find(([, p]) => p.roles.some((r) => f(((c.folk || {}).list || []).find((q) => q.role === r) || {}))) || [])[0]; return at((f) => folkReq(f)) || at((f) => f.seen !== c.year) || "market"; };
/* somebody of the street on a card: who they are, how close you are, what they do for you, and what they ask */
function Neighbor({ game, f, mine }) {
  const { c, accent, folkUi, look } = game, S = c.folk, R = FOLK_ROLES[f.role], r = c.rogue ? null : folkReq(f), seen = f.seen === c.year, close = f.bond >= R.perk, time = hasTime(c, "people"), about = c.rogue ? "" : aboutFolk(c, f);
  return <div className="wk-p sl-folk" data-folk={f.role} style={{ background: T.panel, border: (mine ? "2px solid " + T.gold : "1px solid " + (close ? T.gold + "66" : T.line)) }}>
    <button type="button" className="wk-f" onClick={() => look({ n: f.name, back: "folk" })} aria-label={"Look at " + f.name}><Figure look={folkLook(c, f)} w={86} h={118} still /></button>
    <div className="wk-t"><div className="wk-h"><span><b style={{ color: T.text }}>{f.name}</b><i style={{ color: T.dim }}>{folkCalled(c, f)}, {f.age}</i></span><button type="button" className="ch-b sl-folk-visit" data-do={"visit-" + f.role} disabled={seen} onClick={() => folkUi("visit", f.id)} style={{ border: "1px solid " + (seen ? T.line : accent), color: seen ? T.dim : accent }}>{seen ? "Seen This Year" : c.rogue ? "Visit after Dark" : "Stop By"}</button></div>
      <p style={{ color: T.soft }}>{workLine(c, f, preVillage(c) ? R.pre : null)}{about ? " " + about : ""}</p>{!r && f.missed === c.year && !c.rogue && <p data-missed style={{ color: T.dim, fontSize: 13 }}>Had asked you for help. Somebody else has done it now.</p>}
      <div className="wk-b"><Bar v={f.bond} max={100} col={close ? T.gold : accent} h={5} /><i style={{ color: close ? T.gold : T.dim }}>{bond(f.bond)}</i></div>
      <p style={{ color: close ? T.gold : T.dim, fontSize: 13 }}>{(close ? "" : "Once you are close: ") + folkText(c, f, R.pd)}</p>
      {r && <Row time="people" label={folkText(c, f, r.n)} sub={folkText(c, f, r.d) + (r.stat ? " It depends on your " + stat(r.stat) + ", which is " + grade(c.stats[r.stat]) + ": about " + Math.round(patrolOdds(c, r.stat, r.dc)) + "%." : r.fight ? " It ends in a fight." : "")} right={"Help " + (isHer(f) ? "Her" : "Him")} onClick={() => folkUi("help", f.id)} disabled={!time} tone={r.min >= 3 ? T.gold : accent} />}
      {S.fresh && S.fresh.id === f.id && S.fresh.y >= c.year - 1 && f.since >= c.year - 1 && <p data-fresh style={{ color: T.good, fontSize: 13 }}>New here.</p>}
    </div></div>;
}
/* who: whoever you came for. The walk begins where they are, and their card is marked */
function Walk({ game, who }) {
  const { c, accent, setModal, folkUi } = game; streetOf(c); const mine = who && ((c.folk || {}).list || []).find((f) => f.id === who), [at, setAt] = useState(() => (mine && (Object.entries(PLACES).find(([, p]) => p.roles.includes(mine.role)) || [])[0]) || first(c)), P = PLACES[at], S = c.folk, V = folkVillageName(c), meet = c.rogue ? null : meetAt(c, at), was = ((S.now || {})[at] || {}).y === c.year && S.now[at].done ? S.now[at] : null, people = P.roles.map((r) => S.list.find((f) => f.role === r)).filter(Boolean), news = c.rogue ? [] : streetNews(c);
  const asks = (k) => PLACES[k].roles.filter((r) => { const f = S.list.find((q) => q.role === r); return f && folkReq(f); }).length;
  useEffect(() => { if (!mine) return undefined; const id = setTimeout(() => { const e = document.querySelector('[data-folk="' + mine.role + '"]'); if (e) e.scrollIntoView({ block: "center" }); }, 260); return () => clearTimeout(id); }, []); // eslint-disable-line
  return <Modal wide title={(c.rogue ? "The People You Left" : V.replace(/^the /, "The ")).toUpperCase()} accent={accent} onClose={() => setModal(null)}>
    <p style={{ color: T.soft, fontFamily: SERIF, fontSize: 15, lineHeight: 1.5, margin: "0 0 10px" }}>{c.rogue ? "You cannot walk here in daylight anymore. After dark you can still see people for a few minutes, if nobody recognizes you." : "Here you are " + FAME_WORD[fameTier(c)] + ". Walking and stopping by costs no time. Helping somebody takes one People action."}</p>
    <div className="wk-tabs" role="tablist" aria-label="Where you go">{Object.entries(PLACES).map(([k, p]) => { const n = c.rogue ? 0 : asks(k), m = !c.rogue && !!meetAt(c, k); return <button key={k} type="button" role="tab" data-walk={k} aria-selected={k === at} onClick={() => setAt(k)} style={{ background: k === at ? accent + "22" : T.panel, border: "1px solid " + (k === at ? accent : T.line), color: k === at ? T.text : T.soft }}><b>{p.n}</b><i style={{ color: n ? T.gold : m ? T.good : T.dim }}>{n ? n + (n === 1 ? " person needs" : " people need") + " your help" : m ? "Something is going on" : "Quiet this year"}</i></button>; })}</div>
    <SceneView c={c} scene={c.rogue ? { ...P.pic, time: "night" } : P.pic} host={c.village} team={[]} rivals={{ v: c.village, names: [] }} seed={"walk" + at + c.village} label={P.n + ", with " + people.map((f) => f.name).join(", ")} />
    <p style={{ color: T.dim, fontSize: 13.5, margin: "6px 0 0" }}>{P.d}</p>
    {meet && <div style={{ marginTop: 10 }} data-meet={meet.id}><Row label={meet.t} sub={meetText(c, meet.d)} right="Go There" onClick={() => folkUi("meet", at)} tone={T.gold} /></div>}
    {was && <div className="wk-meet" data-met style={{ background: T.panel, border: "1px solid " + T.line }}><p style={{ color: T.dim, margin: 0, fontSize: 13.5 }}>{was.t}</p><p style={{ color: T.text, fontFamily: SERIF, margin: "4px 0 0" }}>{was.r}</p></div>}
    <Lab>The People Here</Lab>
    <div className="wk-l">{people.map((f) => <Neighbor key={f.id} game={game} f={f} mine={!!mine && f.id === mine.id} />)}</div>
    {news.length > 0 && <><Lab>What Has Changed in Your Street</Lab><ul data-street-news style={{ listStyle: "none", padding: 0, margin: "6px 0 0", color: T.soft, fontSize: 14, lineHeight: 1.6 }}>{news.map((x, i) => <li key={i}><b style={{ color: T.dim, fontWeight: 600, marginRight: 8 }}>{x.y}</b>{x.t}</li>)}</ul></>}
  </Modal>;
}
export function folkModal(game) { const m = String(game.modal || ""); if (m !== "folk" && !m.startsWith("folk:")) return null; return game.c.folk ? <Walk key={m} game={game} who={m.slice(5)} /> : <Modal title="THE STREETS" accent={game.accent} onClose={() => game.setModal(null)}><p style={{ color: T.soft }}>You do not know anybody here yet.</p></Modal>; }
