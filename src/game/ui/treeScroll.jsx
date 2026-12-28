/* One tree, on a scroll that lies open between two rods. The first step is on the left, the styles run to the right in ink, and the mastery is at the end. What somebody has learned is
   joined in red. What the clan does and its lost style hang below. Where the page is too narrow for all of it, the scroll is wound on from one rod to the other. The drawing is treeLooks.js */
import { useLost } from "./canvases.js";
import React, { useEffect, useRef } from "react";
import { SERIF, T } from "../core/theme.js";
import { STEPS } from "../data/trees.js";
import { tintOfTree } from "./stepIcon.js";
import { paintScroll, placeScroll, rod } from "./treeLooks.js";
import { Icon } from "./treeWheel.jsx";
const dpr = () => Math.min(2, window.devicePixelRatio || 1), up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/* state(step): mine, ready, on, open or locked. word(step): what the button says to somebody who does not see it. price(step): a number */
export function TreeScroll({ t, home, sel, state, word, price, pick }) { const lost = useLost();
  const has = (p) => STEPS[t.n + ":" + p], q = placeScroll({ styles: t.styles.length, two: !!has("N"), work: !!has("1") }), sw = useRef(null), st = useRef(null), cv = useRef(null), rl = useRef(null), rr = useRef(null), ids = Object.keys(q.at).filter(has), mine = ids.filter((p) => state(has(p)) === "mine").join();
  const pct = ([x, y]) => ({ left: (x / q.w) * 100 + "%", top: (y / q.h) * 100 + "%" });
  const rods = () => { const s = sw.current, b = st.current; if (!s || !b) return; const max = s.scrollWidth - s.clientWidth, at = max > 2 ? s.scrollLeft / max : 0, k = b.clientHeight / q.h, h = Math.round((q.foot + 6) * k) + 12; [rl.current, rr.current].forEach((el, i) => { if (!el) return; const z = dpr(), a = max > 2 ? (i ? 1 - at : at) : 0; el.style.height = h + "px"; el.width = Math.round(44 * z); el.height = Math.round(h * z); const g = el.getContext("2d"); g.scale(z, z); rod(g, 44, h, t.n, a * Math.min(1, max / 500) + (max > 2 ? 0.05 : 0), s.scrollLeft); }); };
  useEffect(() => { const el = cv.current; if (!el) return undefined; let was = 0; const paint = () => { const w = el.clientWidth; if (w > 40 && Math.abs(w - was) > 24) { was = w; const z = (w / q.w) * dpr(); el.width = Math.round(q.w * z); el.height = Math.round(q.h * z); const g = el.getContext("2d"); g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, q.w, q.h); paintScroll(g, q, { tree: t.n, home, on: (p) => state(has(p)) === "mine" }); } rods(); }; paint(); const ro = new ResizeObserver(paint); ro.observe(el); return () => ro.disconnect(); }, [t.n, mine, lost]);
  const Lab = ({ at, big, children }) => <i className={"wsc-l" + (big ? " is-big" : "")} style={{ ...pct(at), fontFamily: SERIF, ...(big ? { color: T.text } : {}) }}>{children}</i>;
  return <div className="tr-sc" key={t.n} data-scroll={t.n} style={{ "--u": 1 }}>
    <canvas ref={rl} className="wsc-rod is-l" aria-hidden /><canvas ref={rr} className="wsc-rod is-r" aria-hidden />
    <div className="wsc-w" ref={sw} onScroll={rods} role="group" aria-label={"The tree of " + t.n} tabIndex={-1}><div className="wsc-p" ref={st} style={{ aspectRatio: q.w + "/" + q.h }}><canvas ref={cv} aria-hidden />
      {Object.entries(q.names).map(([k, at]) => <Lab key={k} at={at}>{t.styles["ABC".indexOf(k)]}</Lab>)}
      {q.at[1] && <><Lab big at={[(q.at[1][0] + q.at[2][0]) / 2, q.at[1][1] - 88]}>What the clan does</Lab><Lab big at={[(q.at.L1[0] + q.at.L2[0]) / 2, q.at[1][1] - 88]}>{up(t.lost)}</Lab></>}
      {ids.map((p) => { const s = has(p), S = state(s), big = p === "M" || p === "N", n = price(s); return <button key={p} type="button" className={"wsc-n" + (big ? " is-big" : "")} data-step={s.id} data-state={S} data-p={S === "mine" ? "\u2713" : S === "locked" ? "" : n} aria-pressed={sel === s.id} aria-label={s.n + ", " + word(s)} onClick={() => pick(s.id)} style={pct(q.at[p])}><Icon n={s.n} size={big ? 128 : 104} o={{ w: s.w, bg: tintOfTree(t.n), big, tree: t.n }} style={{ width: "var(--i)", height: "var(--i)" }} /><b style={/^[12L]/.test(p) && sel !== s.id ? { color: T.text } : null}>{s.n}</b></button>; })}
    </div></div></div>;
}
