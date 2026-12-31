/* The luck dragon flies past: over everything that is on the screen, and nothing on it is closed or stopped for him (the picture is ui/luckFlight.js).
     <LuckFlight done />     from the first beat to the last letter. done() when it is over
   Whatever window is open sways in his wind. Escape, or a press on the words, ends it early.
   With Reduced motion he does not fly: the bell rings, and the words are there.
   A slow computer gets a smaller picture, and simpler paper on him, after the first few frames */
import React, { useEffect, useRef, useState } from "react";
import { BELL, END, PLAN, drawFlight, gust } from "./luckFlight.js";
import { still } from "./sceneView.jsx";
import { sound } from "./sounds.js";

export function LuckFlight({ done }) {
  const cv = useRef(null), over = useRef(false), [said, setSaid] = useState(false), stop = () => { if (!over.current) { over.current = true; done(); } };
  useEffect(() => {
    const e = cv.current, g = e.getContext("2d"), calm = still(), K = {}, W = () => window.innerWidth, H = () => window.innerHeight; let z = Math.min(1.25, window.devicePixelRatio || 1), raf = 0, t0 = 0, last = -1, was = 0, slow = 0, frames = 0;
    const fit = () => { z = Math.min(z, 1900 / W()); e.width = Math.round(W() * z); e.height = Math.round(H() * z); }; fit(); window.addEventListener("resize", fit);
    /* the window that is open, whatever kind it is */
    const panel = () => { const l = [...document.querySelectorAll('[role="dialog"]')].filter((q) => !q.closest(".luck")), d = l[l.length - 1]; return !d ? document.querySelector(".fn-w") : /nx-sheet|sl-modal-sheet/.test(d.className) ? d : d.querySelector(".sl-rise") || d.firstElementChild || d; }; let P = panel(), old = P ? [P.style.translate, P.style.rotate] : null;
    const sway = (v) => { if (!P || !P.isConnected) return; P.style.translate = v ? (v * 13).toFixed(2) + "px " + (Math.abs(v) * -4).toFixed(2) + "px" : old[0]; P.style.rotate = v ? (v * 0.55).toFixed(3) + "deg" : old[1]; };
    const cues = PLAN(W(), H()).map((f, i) => [f.at + f.d * (i === 4 ? 0.02 : 0.12), "wing", [0.22, 0.36, 0.5, 0.75, 1][i] * (i % 2 ? -1 : 1)]).concat([[BELL, "luck", 1]]).filter(([a]) => !calm || a >= BELL);
    const tick = (now) => {
      raf = requestAnimationFrame(tick); if (!t0) t0 = now - (calm ? BELL * 1000 : 0); const t = (now - t0) / 1000; if (was) { frames += 1; if (now - was > 42) slow += 1; if (frames === 40 && slow > 14 && !K.slow) { K.slow = 1; z = Math.min(z, 0.75); fit(); } } was = now;
      while (cues.length && t >= cues[0][0]) { const [, k, v] = cues.shift(); sound(k, v); if (k === "luck") setSaid(true); }
      if (t >= END) { stop(); return; } if (t - last < 1 / 62) return; last = t; g.setTransform(z, 0, 0, z, 0, 0); try { drawFlight(g, W(), H(), t, K); } catch (err) { console.error("luck", err); stop(); } if (!calm) sway(gust(t));
    };
    raf = requestAnimationFrame(tick); const key = (ev) => { if (ev.key === "Escape") { ev.stopPropagation(); ev.preventDefault(); stop(); } }; window.addEventListener("keydown", key, true);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", fit); window.removeEventListener("keydown", key, true); sway(0); P = null; };
  }, []); // eslint-disable-line
  return <div className="luck" data-luck={said ? "words" : "flight"} onClick={said ? stop : undefined} style={{ position: "fixed", inset: 0, zIndex: 120, pointerEvents: said ? "auto" : "none" }}><canvas ref={cv} aria-hidden style={{ width: "100%", height: "100%", display: "block" }} /><p role="status" className="sr-only" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{said ? "The Luck Dragon has chosen you." : ""}</p></div>;
}
