/* The village you can press: every place is a building of its own (ui/plan.js), with its name on it. The country and the terraces are drawn behind them */
import { safe } from "../ui/guard.jsx";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLost } from "../ui/canvases.js";
import { scissors } from "../ui/paper.js";
import { FOOT, SLOTS, backdrop, closeUp, drawPlace, drawn, terrace } from "../ui/plan.js";
import { ClanMark } from "../ui/clanMarks.jsx";
import { schoolOf } from "../systems/school.js";
import { doorLine } from "../systems/townSigns.js";
import { livingIn } from "../ui/stroll.js";
import { Folk } from "./folk.jsx";
const dens = () => Math.min(1.5, window.devicePixelRatio || 1);
const paint = (cv, w, h, f) => { const z = dens(); cv.width = Math.round(w * z); cv.height = Math.round(h * z); const g = cv.getContext("2d"); g.setTransform(z, 0, 0, z, 0, 0); f(g); };
/* one building. It is drawn when its size, its country or its age changes. Without on, nobody can press it */
function Building({ k, n, d, w, h, q, o, sig, on, hot, style, marks }) {
  const cv = useRef(null), lost = useLost(); useEffect(() => { if (cv.current) paint(cv.current, w, h, (g) => drawPlace(g, w, h, k, q, o)); }, [k, w, h, q, sig, lost]); // eslint-disable-line
  if (!on) return <span className="nx-bld is-still" style={style}><canvas ref={cv} aria-hidden style={{ width: w, height: h }} />{marks}</span>;
  return <button type="button" className={"nx-bld" + (hot ? " is-hot" : "")} data-sign={k} style={style} onClick={on} aria-label={n} data-hint={n + "|" + d}><canvas ref={cv} aria-hidden style={{ width: w, height: h }} />{marks}</button>;
}
/* c: the life, or only { village, year }. places: systems/townSigns.js. go: what happens when somebody presses a building. Without it, this is a picture. mute: no names on it (the pages before and after a life) */
function TownIn({ c, built, faces, places, open, win, bare, hot, go, me, mute }) {
  const box = useRef(null), layers = useRef([]), lost = useLost(), [S, setS] = useState(null);
  useLayoutEffect(() => { const e = box.current; if (!e) return undefined; const f = () => { const r = e.getBoundingClientRect(), all = [...document.querySelectorAll(go ? ".nx-page > .nx-side, .nx-page > .nx-one, .nx-sheet" : ".pr-hang")].filter((x) => x.offsetWidth), p = all.reduce((a, x) => { const b = x.getBoundingClientRect(); return b.left < r.right - 60 && b.top < r.top + r.height * 0.5 && b.bottom > r.top + r.height * (open ? 0.55 : 0.4) ? Math.max(a, b.right - r.left + 6) : a; }, 0); setS((o) => (o && o.w === r.width && o.h === r.height && o.pad === Math.round(p) ? o : { w: r.width, h: r.height, pad: Math.round(p) })); }; f(); const R = new ResizeObserver(f); R.observe(e); const t = setTimeout(f, 80); return () => { R.disconnect(); clearTimeout(t); }; }, [open, win, bare, built.stage]);
  const is = useMemo(() => livingIn(c), [c.name, c.village, c.clan, c.year, (c.students || []).length, !!c.war]), mine = is.clan, others = is.names, o = { ...built, faces: faces || [], is: { ...is, school: c.rank === undefined ? 60 : schoolOf(c) } }, sig = JSON.stringify([built, o.is, faces || 0]);
  const W = S ? S.w - S.pad : 0, small = W < 620, near = !!open && W > 200 && drawn(open), q = S ? Math.min(W * 0.124, S.h * 0.176) : 0, at = S && !small && !near ? places.filter((p) => SLOTS[p.k]).map((p) => { const [t, x, a, b] = SLOTS[p.k], z = q * [0.62, 0.86, 0.94, 1, 1.02][t], w = Math.round(z * a * 1.12), h = Math.round(z * b); return { ...p, t, z, w, h, x: S.pad + W * x, y: S.h * FOOT[t] + z * 0.09 }; }) : [];
  useEffect(() => { if (!S) return; layers.current.forEach((cv, k) => { if (!cv) return; if (near) { paint(cv, S.w, S.h, (g) => { if (!k) closeUp(g, S.w, S.h, open, { ...o, pad: S.pad }); }); return; } paint(cv, S.w, S.h, (g) => (k ? terrace(g, S.w, S.h, k, q || S.h * 0.15, o, at.filter((p) => p.t === k).map((p) => [p.x, p.z * Math.min(1.35, SLOTS[p.k][2]) * 0.52]), S.pad) : backdrop(g, S.w, S.h, { ...o, pad: S.pad }))); }); }, [S, sig, near, open, places.map((p) => p.k).join(), lost]); // eslint-disable-line
  const B = (t) => at.filter((p) => p.t === t).map((p) => <Building key={p.k} k={p.k} n={p.n} d={p.closed ? p.d + " " + doorLine(p) : p.d} w={p.w} h={p.h} q={p.z} o={o} sig={sig} hot={hot === p.k || open === p.k} on={go ? () => go(p.k) : null} style={{ left: Math.round(p.x - p.w / 2), top: Math.round(p.y - p.h), width: p.w, height: p.h, zIndex: t * 2 + 1 }}
    marks={p.k === "clan" && mine ? <i className="bl-m" style={{ left: "50%", bottom: p.z * 0.61, transform: "translate(-50%, 50%)" }}><ClanMark n={mine} size={p.z * 0.2} dye /></i> : p.k === "realm" ? others.map((n, i) => <i key={n} className="bl-m" style={{ left: p.w / 2 + (i - 1) * p.z * 0.44, bottom: p.z * 0.37, transform: "translate(-50%, 50%)" }}><ClanMark n={n} size={p.z * 0.17} dye /></i>) : null} />);
  return <div ref={box} className={"nx-town" + (W < 900 ? " is-tight" : "")} data-age={built.stage}>{[0, 1, 2, 3, 4].map((t) => <React.Fragment key={t}><canvas ref={(e) => { layers.current[t] = e; }} aria-hidden className="tn-l" style={{ zIndex: t * 2 }} />{B(t)}</React.Fragment>)}{at.length && !near ? <Folk c={c} w={S.w} h={S.h} q={q} pad={S.pad} /> : null}{near && places.some((p) => p.k === open) ? <b aria-hidden className="tn-n is-hot" style={{ left: Math.round(S.pad + W * 0.46), top: Math.round(S.h * 0.8 + Math.min(W / 1.7, S.h * 0.42) * 0.12) }}>{places.find((p) => p.k === open).n}</b> : null}{near && W > 260 ? <div className="tn-me" style={{ right: Math.max(6, W * 0.04) }}>{me}</div> : null}{!mute && at.map((p) => <b key={p.k} aria-hidden className={"tn-n" + (hot === p.k || open === p.k ? " is-hot" : "") + (p.closed && go ? " is-shut" : "")} style={{ left: Math.round(p.x), top: Math.round(p.y) }}>{p.n}</b>)}</div>;
}
/* if it cannot be drawn, only its place stays empty (ui/guard.jsx) */
export const Town = safe(TownIn);
