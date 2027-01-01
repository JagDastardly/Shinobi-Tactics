/* A person, on the page: a whole figure, the head and shoulders, or just the face */
import { useLost } from "./canvases.js";
import React, { useEffect, useRef } from "react";
import { safe } from "./guard.jsx";
import { drawLook, headOf, heightOf, homeBand } from "./figures.js";
import { stageFor } from "./stage.js";
import { personLook } from "../data/looks.js";
import { drawFalkor } from "./falkor.js";

/* crop: body | bust | face | eyes, or two heights such as [0.75, 0.1]: everything between them, with the ground at 0 and somebody of average height 1 tall. live: they breathe and blink */
function FigureIn({ look: L0, scene, w, h, crop, up, left, live, pose, label, className, style }) { const lost = useLost();
  /* the plate of a headband says where somebody is from. Whoever comes without a village is from yours */
  const look = L0.band === undefined ? { ...L0, band: homeBand() } : L0;
  const cv = useRef(null); const now = useRef({}); now.current = { look, scene, up, left, pose, crop, w, h };
  const paint = (t) => {
    const el = cv.current; if (!el) return; const P = now.current; const dpr = Math.min(2, window.devicePixelRatio || 1); const W = Math.round(P.w * dpr), H = Math.round(P.h * dpr); if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
    const x = el.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); const face = P.crop === "face", bust = P.crop === "bust", cut = Array.isArray(P.crop) ? P.crop : null;
    const eyes = P.crop === "eyes"; const hd = headOf(P.look), one = heightOf(face || bust || eyes ? P.look : { ...P.look, height: "mid" }, 1); /* s that makes somebody one unit tall is 1 / one. A whole figure keeps its height, so that somebody tall is taller on the page as well */
    const u = cut ? H / (cut[0] - cut[1]) : eyes ? W / (0.98 * hd) : face ? H / (1.42 * hd) : bust ? H / (2.15 * hd) : Math.min(H / 1.42, W / 0.78) * (P.look.kid >= 2 ? 0.8 : P.look.kid ? 0.9 : 1); const mid = 1 - hd / 2, pet = P.look.pet === "falkor" && !(eyes || face || bust || cut);
    if (P.scene) stageFor(x, W, H, P.scene);
    x.translate(W / 2 - (eyes ? 0.03 * hd * u : face || bust ? 0.02 * hd * u : pet ? (P.left ? -0.13 : 0.13) * u : 0), cut ? H + cut[1] * u : eyes ? H * 0.5 + (mid - 0.075 * hd) * u : face ? H * 0.54 + mid * u : bust ? H * 0.45 + mid * u : H - (P.scene ? 0.075 : 0.05) * H); if (!(face || bust || eyes || (cut && cut[1] > 0.05))) { x.fillStyle = "rgba(18,8,28,.3)"; x.beginPath(); x.ellipse(0, 0, u * 0.15, u * 0.022, 0, 0, 7); x.fill(); if (t) x.rotate(Math.sin(t * 1.3) * 0.012); }
    drawLook(x, P.look, (pet ? 0.93 : 1) * u / one, { up: !!P.up, right: !P.left }, { t: t || 0, blink: !!t && Math.sin(t * 0.9) > 0.985, bust: bust || face || eyes, ...(P.pose || {}) });
  };
  const sig = JSON.stringify([look, scene, up, left, pose, crop, w, h]);
  useEffect(() => { if (!live) paint(0); }, [sig, live, lost]);
  useEffect(() => { if (!live) return undefined; let id = 0; let last = 0; /* twelve to the second, like paper being moved by hand */ const go = (ts) => { if (ts - last > 80) { last = ts; paint(ts / 1000 + 0.001); } id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); return () => cancelAnimationFrame(id); }, [live]);
  return <canvas ref={cv} className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ width: w, height: h, display: "block", ...(style || {}) }} />;
}
/* a round likeness. who: a look, or a name */
export function Face({ look, name, size, ring, bg, className }) { const n = size || 44; return <span className={"lk-face " + (className || "")} aria-hidden style={{ width: n, height: n, borderColor: ring, ...(bg ? { background: bg } : {}) }}><Figure look={look || personLook(name)} w={n - 4} h={n - 4} crop="face" /></span>; }
/* Falkor by himself. stage: 0 to 2, down: asleep */
export function Dog({ stage, down, w, h, live, label }) { const lost = useLost();
  const cv = useRef(null);
  useEffect(() => { const el = cv.current; if (!el) return undefined; const d = Math.min(2, window.devicePixelRatio || 1); el.width = w * d; el.height = h * d; const g = el.getContext("2d"), u = h * (down ? 0.71 : 0.76); let id = 0, last = 0;
    const paint = (t) => { g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.translate(w / 2 + u * (down ? (stage ? 0 : 0.07) : -0.05), h * 0.925); /* the ears of the older two need the whole width */ g.fillStyle = "rgba(18,8,28,.3)"; g.beginPath(); g.ellipse(u * (down ? -0.05 : 0.04), 1, u * (down ? 0.86 : 0.58), u * 0.032, 0, 0, 7); g.fill(); drawFalkor(g, u, { stage, asleep: down, t, blink: !!t && Math.sin(t * 0.8) > 0.985 }); };
    if (!live) { paint(0); return undefined; } const go = (ts) => { if (ts - last > 80) { last = ts; paint(ts / 1000 + 0.001); } id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); return () => cancelAnimationFrame(id); }, [stage, down, w, h, live, lost]);
  return <canvas ref={cv} role="img" aria-label={label} style={{ width: w, height: h, maxWidth: "100%", display: "block" }} />;
}
/* somebody whose look is broken leaves an empty place, and not an empty page */
export const Figure = safe(FigureIn);
