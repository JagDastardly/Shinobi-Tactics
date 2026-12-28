/* What the Villages Have Learned: eight fields, what a village has found out in each, and the question that it is working on now. Whoever lives there can work on it too.
   The rules are systems/discover.js. Opened from the world page */
import { useLost } from "../ui/canvases.js";
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { hasTime } from "../core/time.js";
import { caresOf } from "../core/ethos.js";
import { ANSWER, FIELDS, YEARS } from "../data/discoveries.js";
import { VILLAGES } from "../data/villages.js";
import { blockedBy, chanceOf, eta, open, stateOf, support, workOn } from "../systems/discover.js";
import { villageExists } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { ON, Crest } from "../ui/art.jsx";
import { icon } from "../ui/stepIcon.js";
import { Modal } from "../ui/pieces.jsx";

export function discoverModal(game) { return game.c && game.modal === "discover" ? <Discover game={game} /> : null; }
const HUE = { Medicine: "#5f9a80", Sealing: "#9a6f5f", Weapons: "#76808c", Intelligence: "#6f6a94", Teaching: "#8a7a5f", Building: "#a07a5a", Travel: "#5f8794", Chakra: "#4a7f9c" }, AGE = ["The time of the clans", "The first villages", "The middle years", "After the great wars", "The new era"];
export function Pic({ n, bg, size }) { const lost = useLost(); const cv = useRef(null); useEffect(() => { const el = cv.current; if (!el) return; const d = Math.min(2, window.devicePixelRatio || 1), px = Math.round(size * d); el.width = el.height = px; el.getContext("2d").drawImage(icon(n, px, { w: "T", bg }), 0, 0, px, px); }, [n, bg, size, lost]); return <canvas ref={cv} aria-hidden style={{ width: size, height: size, display: "block", flex: "0 0 auto" }} />; }
const HOW = { stolen: "stolen", traded: "bought", defection: "brought along", hand: "found out here", time: "found out here", you: "your proposal", council: "chosen by the council", age: "taken over from others" };
function Discover({ game }) {
  const { c, setModal, commit, accent } = game, l = VILLAGES.filter((v) => v.id === c.village || villageExists(c, v.id)), [at, setAt] = useState(c.village), [f, setF] = useState((c.disc && c.disc.work && c.disc.work.f) || 0), V = l.find((v) => v.id === at) || l[0], mine = at === c.village;
  if (!c.disc || !c.disc.V) return <Modal wide title="WHAT THE VILLAGES HAVE LEARNED" accent={accent} onClose={() => setModal(null)}><p style={{ color: T.soft, fontSize: 15 }}>Nobody has written it down yet. Look here again next year.</p></Modal>;
  const S = stateOf(c, at), F = FIELDS[f], q = S.q[f] < 5 ? F.q[S.q[f]] : null, can = q && open(S, f), D = c.disc, now = D.workY === c.year, W = D.work, cares = caresOf(c, at), got = (g) => Object.keys(S.got).filter((n) => ANSWER[n].f === g).sort((a, b) => ANSWER[a].q - ANSWER[b].q), soon = mine && can ? eta(c, f) : null, sooner = mine && can ? eta(c, f, true) : null;
  return <Modal wide title="WHAT THE VILLAGES HAVE LEARNED" accent={accent} onClose={() => setModal(null)}>
    <div className="cu-pick" role="tablist" aria-label="Village">{l.map((v) => <button key={v.id} role="tab" aria-selected={v.id === at} data-village={v.id} onClick={() => setAt(v.id)} style={{ color: v.id === at ? T.text : T.soft, background: v.id === at ? v.accent + "26" : T.panel, borderColor: v.id === at ? v.accent : T.line }}><Crest vid={v.id} size={18} color="currentColor" />{v.name}</button>)}</div>
    <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.5, margin: "10px 0 12px" }}>Every age asks a village the same eight questions, and each village answers them in its own way. {V.name} cares about {cares.slice(0, -1).join(", ").toLowerCase()} and {cares[cares.length - 1].toLowerCase()}.</p>
    <div className="dc-fields" role="tablist" aria-label="Field">{FIELDS.map((x, i) => { const g = got(i), last = g[g.length - 1]; return <button key={x.n} role="tab" data-field={x.n} aria-selected={i === f} onClick={() => setF(i)} style={{ borderColor: i === f ? accent : T.line, background: i === f ? accent + "22" : T.panel, color: T.text }}>{last ? <Pic n={last} bg={HUE[x.n]} size={46} /> : <span style={{ width: 46 }} />}<span><b style={{ fontFamily: SERIF }}>{x.n}</b><i style={{ color: T.soft }}>{last || "Nothing yet"}</i><i style={{ color: T.dim }}>{S.q[i]} of 5{mine && W && W.f === i ? ", you work on it" : ""}</i></span></button>; })}</div>
    <h3 style={{ fontFamily: SERIF, fontSize: 21, fontWeight: 700, color: T.text, margin: "16px 0 2px" }}>{F.n}</h3><p style={{ color: T.dim, fontSize: 14, margin: "0 0 8px" }}>{F.d}</p>
    {got(f).map((n) => { const a = ANSWER[n], g = S.got[n]; return <div key={n} className="dc-got" data-got={n} style={{ borderColor: T.line }}><Pic n={n} bg={HUE[F.n]} size={52} /><div><b style={{ fontFamily: SERIF, color: T.text }}>{n}</b> <span style={{ color: T.dim, fontSize: 13 }}>{AGE[a.q]}, {g.y}, {g.how === "you" && g.by && g.by !== c.name ? "proposed by " + g.by : g.from ? HOW[g.how] + (g.who ? " by " + g.who : "") + " from " + vName2(g.from) : g.how === "hand" && g.by ? "the work of " + g.by : HOW[g.how] || HOW.time}</span><p style={{ color: T.soft }}>{a.d}</p></div></div>; })}
    {!q ? <p style={{ color: T.soft, fontSize: 15 }}>This field has answered all of its questions.</p> : <>
      <h4 style={{ fontFamily: SERIF, fontSize: 17, fontWeight: 700, color: T.text, margin: "14px 0 2px" }}>{q.t}</h4>
      <p style={{ color: T.dim, fontSize: 14, margin: "0 0 8px" }}>{!can ? "First the other fields have to catch up." : mine ? "The village will answer this in about " + soon + (soon === 1 ? " year" : " years") + (sooner < soon ? ", or in about " + sooner + " if you work on it every year." : ".") : "Nobody has answered this here yet. It usually happens around the year " + YEARS[S.q[f]] + "."}</p>
      <div className="ct-ops">{q.a.map((a, i) => { const no = blockedBy(S, a.n), on = mine && W && W.f === f && W.i === i, ch = mine ? chanceOf(c, a) : 0; return <div key={a.n} data-answer={a.n} className="dc-a" style={{ borderColor: on ? accent : T.line, background: on ? accent + "22" : T.panel }}><div className="dc-h"><Pic n={a.n} bg={HUE[F.n]} size={52} /><b style={{ fontFamily: SERIF, color: T.text }}>{a.n}</b></div><p style={{ color: T.soft }}>{a.d}</p>
        {no ? <p style={{ color: T.gold }}>Not possible together with {no}.</p> : mine && can ? <><ul>{support(c, a).map(([v, t]) => <li key={t} style={{ color: v > 0 ? T.good : T.bad }}>{v > 0 ? "+ " : "− "}{t}</li>)}</ul><p style={{ color: T.text }}>The council would agree in {ch} of 100 cases.</p>
          <button type="button" className="ch-b is-big" data-work={i} disabled={now || !hasTime(c, "people") || c.rogue || c.age < 14} onClick={() => commit((x, L) => { workOn(x, L, f, i); })} style={now || !hasTime(c, "people") || c.age < 14 ? { background: "transparent", color: T.dim, border: "1px solid " + T.line } : { background: accent, color: ON(), border: "1px solid " + accent }}>{now ? (on ? "You work on it this year" : "You work on something else this year") : c.age < 14 ? "You are too young" : hasTime(c, "people") ? "Work on it this year" : "No action left"}</button></> : null}</div>; })}</div></>}
  </Modal>;
}
