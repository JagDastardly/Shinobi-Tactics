/* The head of a tailed beast from the front, in the light of its own chakra (ui/beastFace.js), for a list.
     <BeastHead id h asleep />     asleep: its eyes are shut, because nobody can meet it right now */
import { safe } from "./guard.jsx";
import React, { useEffect, useRef } from "react";
import { light } from "./gateShots.js";
import { TONE, faceOf, putFace } from "./beastFace.js";
import { useLost } from "./canvases.js";
import { mix } from "./paper.js";

const UP = { 5: 0.6, 6: 0.8, 7: 0.6 }, SIZE = { 5: 0.38, 6: 0.34 };
function BeastHeadIn({ id, h = 120, asleep }) {
  const ref = useRef(null), lost = useLost();
  useEffect(() => { const cv = ref.current; if (!cv) return undefined; const t = setTimeout(() => { const z = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth || 200; cv.width = Math.round(w * z); cv.height = Math.round(h * z); const g = cv.getContext("2d"), c = TONE[id]; g.setTransform(z, 0, 0, z, 0, 0);
    const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, "#0b0910"); G.addColorStop(1, mix(c.deep, "#0b0910", asleep ? 0.72 : 0.25)); g.fillStyle = G; g.fillRect(0, 0, w, h); if (!asleep) light(g, w * 0.5, h * 1.05, h * 1.1, c.glow, 0.5);
    const s = h * (SIZE[id] || 0.42); putFace(g, faceOf({}, id, s, asleep ? "behind" : "below", { lid: asleep ? 0 : 1, open: 0 }), w * 0.5, h * (UP[id] || 0.56), 1, asleep ? 0 : 1); }, 20 + id * 12); return () => clearTimeout(t); }, [id, h, asleep, lost]);
  return <canvas ref={ref} aria-hidden style={{ display: "block", width: "100%", height: h }} />;
}
/* if it cannot be drawn, only its place stays empty (ui/guard.jsx) */
export const BeastHead = safe(BeastHeadIn);
