/* One of the clan's animals on a small stage of its own */
import { useLost } from "./canvases.js";
import React, { useEffect, useRef } from "react";
import { drawAnimal } from "./animals.js";
export function AnimalPic({ sp, coat, stage, tag, w = 150, h = 130, label }) { const lost = useLost();
  const cv = useRef(null);
  useEffect(() => { const x = cv.current && cv.current.getContext("2d"); if (!x) return; const R = 2, u = Math.min(h * 0.82, w * 0.74); x.setTransform(R, 0, 0, R, 0, 0); x.clearRect(0, 0, w, h); x.save(); x.translate(w * 0.5, h * 0.94); drawAnimal(x, u, { sp, coat, stage, tag }); x.restore(); }, [sp, coat, stage, tag, w, h, lost]);
  return <canvas ref={cv} width={w * 2} height={h * 2} style={{ width: w, height: h, display: "block" }} role="img" aria-label={label || "A " + sp} />;
}
