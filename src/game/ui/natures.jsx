/* Chakra natures, wherever they are shown */
import React from "react";
import { T, inkOf } from "../core/theme.js";
import { NC } from "../data/jutsu.js";
import { LEAN, LATE } from "../core/affinity.js";
import { natureBlock, natureOdds } from "../core/helpers.js";
import { ReleaseWheel } from "./releaseWheel.jsx";
import { DEPTHS, DEPTH_POW, MOST, bloodRels, depthOf } from "../core/relblood.js";
import { NEED, STEPS_IN, bindRel, canJoin, deepBlock, deepen, joinBlock, joinOdds, joinWork, mineToDeepen, showsYou } from "../systems/releases.js";
import { JOINED, MADE_OF, NATURES, matchLine, natMult, partsOf, weakTo } from "../data/natures.js";

/* ▲ or ▼ beside a technique, when natures matter against whoever is in front of you */
export function Versus({ m, e }) { if (!m || !m.nature || !e || !e.nature) return null; const n = natMult(m.nature, e.nature, e.natures); return n > 1.15 ? <b className="nat-v" style={{ color: T.good }}> · beats {e.nature.replace(" Release", "")}</b> : n < 0.85 ? <b className="nat-v" style={{ color: T.bad }}> · weak here</b> : null; }
/* somebody's nature, with what it beats and what beats it */
export function NatureTag({ n }) { if (!n || !partsOf(n).length) return null; const w = weakTo(n); return <span className="nat-t" tabIndex={0} data-hint={n + "|" + matchLine(n)} style={{ color: (NC[n] ? inkOf(NC[n]) : T.gold), border: "1px solid " + (NC[n] || T.gold) + "88" }}>{n.replace(" Release", "")}{w.length ? <i style={{ color: T.soft }}>weak to {w.join(", ")}</i> : null}</span>; }
/* everything your chakra can turn into: what you were born with, what you learned, and what you could learn next */
export function Releases({ c, onAim, act }) {
  const l = c.natures || [], late = c.lateNats || []; if (!l.length) return <p className="ch-note" data-term="natures" tabIndex={0} style={{ color: T.soft }}>You will find out at eight, when chakra paper is given out at the Academy. It was decided on the day you were born.</p>;
  const born = l.filter((n) => NATURES.includes(n) && !late.includes(n)), joined = l.filter((n) => !NATURES.includes(n)), no = natureBlock(c), left = NATURES.filter((n) => !l.includes(n)), aim = left.includes(c.relAim) ? c.relAim : null, lean = LEAN[c.yy || "even"];
  const row = (k, t, what) => <div key={k} data-rel={k} style={{ border: "1px solid " + T.line, background: T.panel }}><NatureTag n={k} /><span style={{ color: T.soft }}>{t}</span>{what}</div>;
  return <><p className="ch-note" style={{ color: T.soft }} data-term="natures" tabIndex={0}>What your chakra can turn into. Techniques of these releases are yours to learn.</p>
    <div className="rel-both"><ReleaseWheel picks={born} late={late} locked={late} made={joined.find((n) => MADE_OF[n] && MADE_OF[n].length > 1) || null} lean={c.yy || "even"} label="Your releases" /><div className="rel-list">{born.map((n, i) => row(n, i === 0 ? (born.length > 1 ? "Born with it. Your strongest" : "Born with it") : "Born with it"))}{joined.map((n) => row(n, MADE_OF[n] && JOINED.includes(n) ? (bloodRels(c)[n] !== undefined ? "Kekkei genkai. " : "Practiced, not in the blood. ") + DEPTHS[depthOf(c, n)][0] : "In your blood"))}{late.map((n) => row(n, "Learned. " + Math.round((1 - LATE) * 100) + "% weaker than one you were born with"))}
      <div data-rel="yinyang" style={{ border: "1px solid " + T.line, background: T.panel }}><span className="nat-t" style={{ color: T.text, border: "1px solid " + T.line }}>Yin and Yang</span><span style={{ color: T.soft }}>{lean[1]}</span></div></div></div>
    {left.length > 0 && <><p className="ch-note" style={{ color: T.soft }}>{no ? "Learning one that you were not born with: " + no.charAt(0).toLowerCase() + no.slice(1) + "." : "You can learn one that you were not born with, by training Nature Transformation. A try takes a Training action and works about " + natureOdds(c) + " times in 100. Which one?"}</p>{!no && onAim && <div className="cp-chips">{left.map((n) => <button key={n} data-aim={n} aria-pressed={aim === n} onClick={() => onAim(n)} style={{ background: aim === n ? T.gold + "22" : T.panel, border: "1px solid " + (aim === n ? T.gold : T.line), color: T.text }}><i className="nt-dot" style={{ background: NC[n] }} />{n}</button>)}</div>}</>}
    {act && <Joining c={c} act={act} />}
  </>;
}
/* releases that are made of others: the ones that could be found, and the ones in the blood that can be developed */
function Joining({ c, act }) {
  const l = canJoin(c), mine = mineToDeepen(c), loose = (c.natures || []).filter((n) => JOINED.includes(n) && bloodRels(c)[n] === undefined && c.found && c.found[n]), no = joinBlock(c), J = c.join; if (c.age < 8 || !(c.natures || []).length) return null;
  const Dots = ({ n, of }) => <span className="rj-d" aria-label={n + " of " + of}>{Array.from({ length: of }, (_, i) => <i key={i} style={{ background: i < n ? T.gold : "transparent", borderColor: T.gold }} />)}</span>;
  return <div className="rj" data-joining>
    {(mine.length > 0 || loose.length > 0) && <><h4 style={{ color: T.text }}>Kekkei Genkai</h4><p className="ch-note" style={{ color: T.soft }}>A release in the blood grows stronger over generations, most of all when both parents have it.</p></>}
    {mine.map((n) => { const d = depthOf(c, n), D = (c.deep || {})[n] || {}, b = deepBlock(c, n); return <div key={n} className="rj-r" data-deepen={n} style={{ border: "1px solid " + T.line, background: T.panel }}><NatureTag n={n} /><span><b style={{ color: T.text }}>{DEPTHS[d][0]}</b><Dots n={d} of={MOST} /><em style={{ color: T.soft }}>{DEPTHS[d][1]} {DEPTH_POW[d] === 1 ? "" : Math.abs(Math.round((DEPTH_POW[d] - 1) * 100)) + "% " + (DEPTH_POW[d] > 1 ? "stronger" : "weaker") + " than in an old clan."}</em></span><button type="button" className="ch-b" disabled={!!b} onClick={() => act((x, L) => deepen(x, L, n))} style={{ background: T.panel2, border: "1px solid " + T.line, color: b ? T.dim : T.text }}>{b || "Develop it · 1 Training"}{!b && D.got ? " (" + D.got + " of " + STEPS_IN[d] + ")" : ""}</button></div>; })}
    {loose.map((n) => <div key={n} className="rj-r" data-bind={n} style={{ border: "1px solid " + T.line, background: T.panel }}><NatureTag n={n} /><span><b style={{ color: T.text }}>Not in the blood</b><em style={{ color: T.soft }}>You found it. Your children cannot be born with it yet.</em></span><button type="button" className="ch-b" onClick={() => act((x, L) => bindRel(x, L, n))} style={{ background: T.panel2, border: "1px solid " + T.gold, color: T.text }}>Bring it into the family</button></div>)}
    {l.length > 0 ? <><h4 style={{ color: T.text }}>Joining Two Releases</h4><p className="ch-note" style={{ color: T.soft }}>You have both parts of these. Clans have needed generations for it. Alone, it takes six good years, and what you find is weaker than theirs.{no ? " " + no + "." : ""}</p>
      {l.map((n) => { const on = J && J.n === n, w = showsYou(c, n); return <div key={n} className="rj-r" data-join={n} style={{ border: "1px solid " + (on ? T.gold : T.line), background: T.panel }}><NatureTag n={n} /><span><b style={{ color: T.text }}>{partsOf(n).join(" and ")}</b>{on && <Dots n={J.got} of={NEED} />}{w && <em style={{ color: T.good }}>{w.name} can show you.</em>}</span><button type="button" className="ch-b" disabled={!!no} onClick={() => act((x, L) => joinWork(x, L, n))} style={{ background: T.panel2, border: "1px solid " + (on ? T.gold : T.line), color: no ? T.dim : T.text }}>{on ? "Go on" : "Work on it"} · {joinOdds(c, n)}%</button></div>; })}</>
      : <p className="ch-note" style={{ color: T.dim }}>With two base releases you could look for a way to join them.</p>}
  </div>;
}
