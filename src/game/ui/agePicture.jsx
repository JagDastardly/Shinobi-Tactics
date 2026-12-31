/* One of the six pictures in ui/ages.js on a page. It is drawn once for every size, and kept, because a page often asks for it again.
   under: what hangs in front of its left side, as a selector. The people in the picture stand in the middle of what is left */
import React, { useEffect, useRef } from "react";
import { AGES, drawAge } from "./ages.js";
import { useLost } from "./canvases.js";
export { AGES };
const kept = new Map(), MOST = 8;
export function AgePicture({ age, under }) {
  const ref = useRef(null), lost = useLost();
  useEffect(() => {
    const cv = ref.current; if (!cv) return undefined; let last = "", wait = 0;
    const go = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w < 8 || h < 8) return; const z = Math.min(1.5, window.devicePixelRatio || 1), e = under && document.querySelector(under), pad = e ? Math.max(0, Math.round(e.getBoundingClientRect().right - cv.getBoundingClientRect().left)) : 0, key = [age, w, h, z, pad].join(); if (key === last) return; last = key; let c = kept.get(key);
      if (!c || lost) { c = document.createElement("canvas"); c.width = Math.round(w * z); c.height = Math.round(h * z); const g = c.getContext("2d"); g.setTransform(z, 0, 0, z, 0, 0); drawAge(g, w, h, age, pad); kept.set(key, c); if (kept.size > MOST) kept.delete(kept.keys().next().value); }
      cv.width = c.width; cv.height = c.height; cv.getContext("2d").drawImage(c, 0, 0); };
    go(); if (typeof ResizeObserver === "undefined") return undefined; const R = new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(go, last ? 120 : 0); }); R.observe(cv); return () => { clearTimeout(wait); R.disconnect(); };
  }, [age, under, lost]);
  return <canvas ref={ref} aria-hidden data-age={age} style={{ display: "block", width: "100%", height: "100%" }} />;
}
