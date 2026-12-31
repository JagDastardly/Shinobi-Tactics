/* The wheel: every tree that somebody can learn from, on a seal of three rings with the person in the middle. What they were born with is inside, the skills are around it, the
   professions outside. On a narrow screen the same emblems stand in three groups. The drawing is treeLooks.js */
import { useLost } from "./canvases.js";
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { AREAS } from "../data/stepAreas.js";
import { Figure } from "./look.jsx";
import { lookOfLife } from "./figures.js";
import { EMBLEM, icon, tintOfTree } from "./stepIcon.js";
import { setRings, useTips } from "./tips.jsx";
import { ringPaint, ringPlace, RINGS } from "./treeLooks.js";
const dpr = () => Math.min(2, window.devicePixelRatio || 1), AT = (x, y) => ({ left: (x / 860) * 100 + "%", top: (y / 850) * 100 + "%" });
/* one picture out of stepIcon.js. o: as there */
export function Icon({ n, size, o, dim, style }) { const lost = useLost(); const cv = useRef(null), key = JSON.stringify([n, size, o, !!dim]); useEffect(() => { const el = cv.current; if (!el) return; const px = Math.round(size * dpr()); el.width = el.height = px; const g = el.getContext("2d"); g.globalAlpha = dim ? 0.5 : 1; g.drawImage(icon(n, px, o), 0, 0, px, px); }, [key, lost]); return <canvas ref={cv} aria-hidden style={{ width: size, height: size, display: "block", ...style }} />; }
Object.entries(AREAS).forEach(([k, a]) => { EMBLEM["area " + k] = a.sign; });
export const AREA_PIC = (k) => "area " + k;
/* true while there is room for the wheel */
export function useRoom(px) { const f = () => window.innerWidth >= px, [v, set] = useState(f); useEffect(() => { const go = () => set(f()); window.addEventListener("resize", go); return () => window.removeEventListener("resize", go); }, []); return v; }
/* groups: three lists of trees. note(t): a few words under the name. mark(t): a number beside the picture, "+" for a tree to go on with, or 0. dim(t): it has nothing to do with what was asked for */
export function Wheel({ c, groups, note, mark, dim, count, go, still }) { const lost = useLost();
  const tips = useTips(), rings = !still && !!tips.rings, cv = useRef(null), wide = useRoom(680) || !!still, names = groups.map((l) => l.map((t) => t.n)), at = ringPlace(...names), lit = names.flat().filter((n) => count(n)).join(), clan = (groups[0].find((t) => t.clan) || {}).n;
  useEffect(() => { const el = cv.current; if (!wide || !el) return undefined; const paint = () => { const w = el.clientWidth; if (!w) return; const z = (w / 860) * dpr(); el.width = Math.round(860 * z); el.height = Math.round(850 * z); const g = el.getContext("2d"); g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, 860, 850); ringPaint(g, at, names, { tree: clan, count, rings }); }; paint(); const ro = new ResizeObserver(() => { if (Math.abs(el.width / dpr() - el.clientWidth) > 30) paint(); }); ro.observe(el); return () => ro.disconnect(); }, [wide, names.join("|"), lit, rings, lost]);
  const One = (t, r) => { if (still) return <span key={t.n} className="tw-n" style={AT(...at[t.n])}><Icon n={t.n} size={84} o={{ w: "T", bg: tintOfTree(t.n), tree: t.n }} /></span>; const m = mark(t), s = note(t); return <button key={t.n} type="button" className={"tw-n r" + r + (dim(t) ? " is-dim" : "")} data-tree={t.n} data-mark={m || undefined} onClick={() => go(t.n)} title={t.d} aria-label={t.n + (s ? ", " + s : "") + (m === "+" ? ", you can learn something here" : m ? ", " + m + " steps" : "")} style={wide ? AT(...at[t.n]) : { color: T.text }}><Icon n={t.n} size={84} o={{ w: "T", bg: tintOfTree(t.n), tree: t.n }} /><b>{t.n}</b>{s ? <small style={wide ? null : { color: T.dim }}>{s}</small> : null}</button>; };
  if (!wide) return <div className="tw-flat">{groups.map((l, r) => (l.length ? <React.Fragment key={r}><h4 style={{ color: T.soft }}>{["What You Were Born With", "Skills, for Everybody", "Professions"][r]}</h4>{l.map((t) => One(t, r))}</React.Fragment> : null))}</div>;
  return <div className="tw" data-wheel><canvas ref={cv} aria-hidden />
    {!still && <button type="button" className="tw-q" data-do="rings" aria-pressed={rings} onClick={() => setRings(!rings)} style={{ color: T.gold, border: "1px solid " + (rings ? T.gold : T.line), background: T.panel }}>{rings ? "Hide the labels" : "What are the rings?"}</button>}
    {rings && RINGS.map(([a, b, x, y]) => <p key={a} className="tw-r" style={{ ...AT(x, y), color: T.soft }}><b style={{ color: T.gold, fontFamily: SERIF }}>{a}</b>{b}</p>)}
    <span className="tw-me"><Figure look={lookOfLife(c)} w={170} h={170} crop="bust" /></span>
    {groups.map((l, r) => l.map((t) => One(t, r)))}</div>;
}
