/* Chakra natures, wherever they are shown */
import React from "react";
import { T } from "../core/theme.js";
import { NC } from "../data/jutsu.js";
import { LEAN, LATE } from "../core/affinity.js";
import { natureBlock, natureOdds } from "../core/helpers.js";
import { ReleaseWheel } from "./releaseWheel.jsx";
import { MADE_OF, NATURES, matchLine, natMult, partsOf, weakTo } from "../data/natures.js";

/* ▲ or ▼ beside a technique, when natures matter against whoever is in front of you */
export function Versus({ m, e }) { if (!m || !m.nature || !e || !e.nature) return null; const n = natMult(m.nature, e.nature, e.natures); return n > 1.15 ? <b className="nat-v" style={{ color: T.good }}> · beats {e.nature.replace(" Release", "")}</b> : n < 0.85 ? <b className="nat-v" style={{ color: T.bad }}> · weak here</b> : null; }
/* somebody's nature, with what it beats and what beats it */
export function NatureTag({ n }) { if (!n || !partsOf(n).length) return null; const w = weakTo(n); return <span className="nat-t" tabIndex={0} data-hint={n + "|" + matchLine(n)} style={{ color: NC[n] || T.gold, border: "1px solid " + (NC[n] || T.gold) + "88" }}>{n.replace(" Release", "")}{w.length ? <i style={{ color: T.soft }}>weak to {w.join(", ")}</i> : null}</span>; }
/* everything your chakra can turn into: what you were born with, what you learned, and what you could learn next */
export function Releases({ c, onAim }) {
  const l = c.natures || [], late = c.lateNats || []; if (!l.length) return <p className="ch-note" data-term="natures" tabIndex={0} style={{ color: T.soft }}>You will find out at eight, when chakra paper is given out at the Academy. It was decided on the day you were born.</p>;
  const born = l.filter((n) => NATURES.includes(n) && !late.includes(n)), joined = l.filter((n) => !NATURES.includes(n)), no = natureBlock(c), left = NATURES.filter((n) => !l.includes(n)), aim = left.includes(c.relAim) ? c.relAim : null, lean = LEAN[c.yy || "even"];
  const row = (k, t, what) => <div key={k} data-rel={k} style={{ border: "1px solid " + T.line, background: T.panel }}><NatureTag n={k} /><span style={{ color: T.soft }}>{t}</span>{what}</div>;
  return <><p className="ch-note" style={{ color: T.soft }} data-term="natures" tabIndex={0}>What your chakra can turn into. Techniques of these releases are yours to learn.</p>
    <div className="rel-both"><ReleaseWheel picks={born} late={late} locked={late} made={joined.find((n) => MADE_OF[n] && MADE_OF[n].length > 1) || null} lean={c.yy || "even"} label="Your releases" /><div className="rel-list">{born.map((n, i) => row(n, i === 0 ? (born.length > 1 ? "Born with it. Your strongest" : "Born with it") : "Born with it"))}{joined.map((n) => row(n, "In your blood"))}{late.map((n) => row(n, "Learned. " + Math.round((1 - LATE) * 100) + "% weaker than one you were born with"))}
      <div data-rel="yinyang" style={{ border: "1px solid " + T.line, background: T.panel }}><span className="nat-t" style={{ color: T.text, border: "1px solid " + T.line }}>Yin and Yang</span><span style={{ color: T.soft }}>{lean[1]}</span></div></div></div>
    {left.length > 0 && <><p className="ch-note" style={{ color: T.soft }}>{no ? "Learning one that you were not born with: " + no.charAt(0).toLowerCase() + no.slice(1) + "." : "You can learn one that you were not born with, by training Nature Transformation. A try takes a Training action and works about " + natureOdds(c) + " times in 100. Which one?"}</p>{!no && onAim && <div className="cp-chips">{left.map((n) => <button key={n} data-aim={n} aria-pressed={aim === n} onClick={() => onAim(n)} style={{ background: aim === n ? T.gold + "22" : T.panel, border: "1px solid " + (aim === n ? T.gold : T.line), color: T.text }}><i className="nt-dot" style={{ background: NC[n] }} />{n}</button>)}</div>}</>}
  </>;
}
