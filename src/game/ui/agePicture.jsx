/* One of the six pictures in ui/ages.js on a page. It is drawn once for every size, and kept, because a page often asks for it again.
     under   what hangs in front of its left side, as a selector. The people in the picture stand in the middle of what is left
     fade    how many seconds a new picture takes to come up over the old one. Without it the new one is simply there, and it is drawn at once
     next    the one that will be asked for after this one. onNext(age): it is ready
   With fade the page never waits for a drawing: it is made in small steps, and until it is ready the old picture stays, or the same one that was drawn for another page */
import { safe } from "./guard.jsx";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AGES, agePainter } from "./ages.js";
import { onLost, useLost } from "./canvases.js";
export { AGES };
const kept = new Map(), MOST = 8; let listens = false;
/* size: [how wide, how high, how fine, how much of the left side is covered] */
const keyOf = (age, size) => [age, ...size].join();
const keep = (key, c) => { if (!listens) { listens = true; onLost(() => kept.clear()); } kept.delete(key); kept.set(key, c); if (kept.size > MOST) kept.delete(kept.keys().next().value); return c; };
const begin = (age, [w, h, z, pad]) => { const c = document.createElement("canvas"); c.width = Math.round(w * z); c.height = Math.round(h * z); const g = c.getContext("2d"); g.setTransform(z, 0, 0, z, 0, 0); return { c, step: agePainter(g, w, h, age, pad) }; };
const atOnce = (age, size) => { const key = keyOf(age, size); if (kept.has(key)) return kept.get(key); const q = begin(age, size); while (!q.step()); return keep(key, q.c); };
/* in steps, with everything else in between. calm: only when the page has nothing else to do, because nobody is waiting for it. Gives back how to stop it */
function bySteps(age, size, done, calm) {
  const key = keyOf(age, size); if (kept.has(key)) { done(kept.get(key)); return () => 0; } const q = begin(age, size), idle = calm && window.requestIdleCallback; let id = 0, over = false;
  const go = () => { if (over) return; const t = performance.now(); let end = false; do end = q.step(); while (!end && performance.now() - t < 9); if (end) done(keep(key, q.c)); else id = idle ? window.requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, calm ? 60 : 4); };
  id = idle ? window.requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 4); return () => { over = true; if (idle) window.cancelIdleCallback(id); else clearTimeout(id); };
}
/* the same picture for another page: nearly the same one, until the right one is there */
const alike = (age, [w, h, z]) => { const k = [...kept.keys()].find((x) => x.startsWith([age, w, h, z].join() + ",")); return k ? kept.get(k) : null; };
function Sheet({ q }) {
  const ref = useRef(null); useLayoutEffect(() => { const cv = ref.current; cv.width = q.c.width; cv.height = q.c.height; cv.getContext("2d").drawImage(q.c, 0, 0); }, [q.c]);
  return <canvas ref={ref} aria-hidden data-age={q.age} className={q.fade ? "ag-in" : undefined} style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%", ...(q.fade ? { animationDuration: q.fade + "s" } : {}) }} />;
}
function AgePictureIn({ age, under, fade, next, onNext }) {
  const box = useRef(null), lost = useLost(), n = useRef(0), had = useRef(""), [size, setSize] = useState(null), [list, setList] = useState([]);
  useLayoutEffect(() => {
    const e = box.current; if (!e) return undefined; let wait = 0, seen = false;
    const go = () => { const w = e.clientWidth, h = e.clientHeight; if (w < 8 || h < 8) return; const z = Math.min(1.5, window.devicePixelRatio || 1), x = under && document.querySelector(under), pad = x ? Math.max(0, Math.round(x.getBoundingClientRect().right - e.getBoundingClientRect().left)) : 0; seen = true; setSize((o) => (o && o.join() === [w, h, z, pad].join() ? o : [w, h, z, pad])); };
    go(); if (typeof ResizeObserver === "undefined") return undefined; const R = new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(go, seen ? 120 : 0); }); R.observe(e); return () => { clearTimeout(wait); R.disconnect(); };
  }, [under]);
  /* the new one is laid over the old one, and the old one is taken away when nothing of it can be seen anymore */
  useLayoutEffect(() => {
    if (!size) return undefined; const other = had.current !== age; had.current = age;
    const put = (c, s) => setList((o) => [...(s ? o.slice(-1) : []), { age, c, n: (n.current += 1), fade: s }]);
    if (!fade) { put(atOnce(age, size), 0); return undefined; }
    const first = !n.current, exact = kept.get(keyOf(age, size)), near = exact || alike(age, size), how = first ? 0 : other ? fade : 0.35;
    /* a page with nothing on its left side takes the one from the menu as it is: the same people a little further to the left would only be seen twice while one goes over into the other */ if (exact || (near && !size[3])) { put(near, how); return undefined; }
    if (first && near) put(near, 0); return bySteps(age, size, (c) => put(c, how || 0.6));
  }, [age, size, lost]); // eslint-disable-line
  useEffect(() => { if (list.length < 2) return undefined; const id = setTimeout(() => setList((o) => o.slice(-1)), list[list.length - 1].fade * 1000 + 120); return () => clearTimeout(id); }, [list]);
  /* the one after it, as soon as this one has settled */
  useEffect(() => { if (!next || !size) return undefined; let stop = () => 0; const id = setTimeout(() => { stop = bySteps(next, size, () => onNext && onNext(next), true); }, 4000); return () => { clearTimeout(id); stop(); }; }, [next, size, lost]); // eslint-disable-line
  return <div ref={box} aria-hidden style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>{list.map((q) => <Sheet key={q.n} q={q} />)}</div>;
}
/* if it cannot be drawn, only its place stays empty (ui/guard.jsx) */
export const AgePicture = safe(AgePictureIn);
