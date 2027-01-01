/* A large moment on its own, outside of a scene: an eye that opens, a break in a fight.
     <Film make={() => o} sig={what it depends on} label />       <ShotStill make sig label /> only its last picture, for a page
       o: as in ui/shots.js, without back and tint; o.like: whose country, o.place, o.time */
import { safe } from "./guard.jsx";
import React, { useEffect, useMemo, useRef } from "react";
import { useLost } from "./canvases.js";
import { TINTS } from "./chase.js";
import { mix } from "./paper.js";
import { drawScene } from "./sceneMaker.js";
import { still, useMoving } from "./sceneView.jsx";
import { drawShot } from "./shots.js";
import { planOf } from "./signature.js";
import { mindOf, signOn } from "./shotOf.js";
import { lookOfLife, wearing } from "./figures.js";
import { heartOf } from "../systems/feelings.js";
import { likeOf } from "../core/where.js";

/* one picture of a power, for a page: you, with what it does. id: a key of SIGNS, or what ui/shotOf.js knows. at: how far it has grown, in seconds before it breaks loose */
function PowerStillIn({ c, id, w = 620, h = 250, className }) {
  const lost = useLost(), ref = useRef(null), sig = [id, c.name, c.year, w].join();
  useEffect(() => { const cv = ref.current; if (!cv) return undefined; const wait = setTimeout(() => { try { const like = likeOf(c, c.village), T = TINTS[like] || TINTS.konoha, back = document.createElement("canvas"); back.width = 1000; back.height = 430; drawScene(back.getContext("2d"), 1000, 430, { stage: "land", place: "wild", time: "evening", air: like, seed: 5, age: "old", back: "", front: "", part: "back", loose: 1 }); const S = signOn(c, null, id, "page"), o = { ...T, ...S, ...mindOf(heartOf(c, null, 0.5), "brave"), cut: "sign", short: 1, mode: "solo", quiet: 1, seed: 4, back, who: [{ L: lookOfLife(c, true) }], foes: [], wear: wearing(c), host: c.beast ? c.beast.id : undefined, t: planOf({ short: 1, who: [{}] }).hit - 0.1 }; const z = Math.min(1.5, window.devicePixelRatio || 1); cv.width = w * z; cv.height = h * z; const g = cv.getContext("2d"); g.setTransform(z, 0, 0, z, 0, 0); drawShot(g, w, h, o, {}); } catch (e) { cv.style.display = "none"; } }, 60); return () => clearTimeout(wait); }, [sig, lost]); // eslint-disable-line
  return <canvas ref={ref} aria-hidden className={className} style={{ display: "block", width: "100%", aspectRatio: w + " / " + h }} />;
}
/* the country behind a shot, and its light */
const staged = (x) => { const T = TINTS[x.like] || TINTS.konoha, back = document.createElement("canvas"); back.width = 1000; back.height = 430; drawScene(back.getContext("2d"), 1000, 430, { stage: "land", place: x.place || "wild", time: x.time || "evening", air: x.like || "konoha", seed: x.seed || 1, age: "old", back: "", front: "", part: "back", loose: 1 }); return { ...T, ...(x.time === "night" ? { tint: [mix(T.tint[0], "#0a0d22", 0.62), mix(T.tint[1], "#3a4a86", 0.5)] } : {}), ...x, back }; };
/* the last picture of a shot, for a page. It stands still */
function ShotStillIn({ make, sig, label, w = 900, h = 380, className }) {
  const lost = useLost(), ref = useRef(null); useEffect(() => { const cv = ref.current; if (!cv) return undefined; const wait = setTimeout(() => { let x = {}; try { x = make() || {}; const z = Math.min(1.5, window.devicePixelRatio || 1); cv.width = w * z; cv.height = h * z; const g = cv.getContext("2d"); g.setTransform(z, 0, 0, z, 0, 0); drawShot(g, w, h, { ...staged(x), t: 60, still: true }, {}); cv.dataset.done = sig; } catch (e) { /* which one it was, so that a report says it */ console.error("a picture of a shot: " + [x.cut, x.step || x.form, x.id, sig].join(" "), e); cv.style.display = "none"; } }, 30); return () => clearTimeout(wait); }, [sig, lost]); // eslint-disable-line
  return <canvas ref={ref} role="img" aria-label={label} className={className} style={{ display: "block", width: "100%", aspectRatio: w + " / " + h, background: "#0b0910" }} />;
}
function FilmIn({ make, sig, label, w = 960, h = 400, className }) {
  const lost = useLost(), ref = useRef(null), o = useMemo(() => staged(make()), [sig, lost]); // eslint-disable-line
  useMoving(ref, w, h, (g, t, keep) => { if (!keep.t0 && t !== 1) keep.t0 = t; drawShot(g, w, h, { ...o, t: keep.t0 ? Math.max(0, t - keep.t0) : 0, still: still() }, keep.shot || (keep.shot = {})); }, [sig, lost], true);
  return <canvas ref={ref} role="img" aria-label={label} className={className} style={{ display: "block", width: "100%", aspectRatio: w + " / " + h }} />;
}
/* if it cannot be drawn, only its place stays empty (ui/guard.jsx) */
export const PowerStill = safe(PowerStillIn), ShotStill = safe(ShotStillIn), Film = safe(FilmIn);
