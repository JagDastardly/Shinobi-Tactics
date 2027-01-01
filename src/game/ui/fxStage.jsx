/* The effects engine on a page: one picture of a technique, and the stage laid over a duel */
import { useLost } from "./canvases.js";
import React, { useEffect, useRef } from "react";
import { AWAY } from "./actsGates.js";
import { paint, specOf } from "./jutsuFx.js";
import { drawBeast } from "./beasts.js";
import { FORMS_OF } from "./jutsuForms.js";
import { dk, lt, scissors } from "./paper.js";
import { SERIF, T } from "../core/theme.js";
import { BEASTS } from "../data/villages.js";
import { PlacePicture } from "./places.jsx";

const quiet = () => document.body.classList.contains("sl-motion-off") || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const fit = (cv) => { const r = cv.getBoundingClientRect(), z = Math.min(2, window.devicePixelRatio || 1); const w = Math.max(1, Math.round(r.width * z)), h = Math.max(1, Math.round(r.height * z)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const g = cv.getContext("2d"); g.setTransform(z, 0, 0, z, 0, 0); return { g, w: r.width, h: r.height }; };

/* a technique, played over and over. With less motion asked for it is a picture of the moment it lands */
export function FxPicture({ move, h }) {
  const ref = useRef(null), mv = useRef(move); mv.current = move;
  useEffect(() => {
    let raf = 0, dead = false; const t0 = performance.now(), LOOP = 1900, RUN = 1300; let last = 0;
    const draw = (now) => { if (dead) return; if (now - last < 30 && !quiet()) { raf = requestAnimationFrame(draw); return; } last = now; const cv = ref.current; if (!cv) return; const { g, w, h: H } = fit(cv); g.clearRect(0, 0, w, H); const sp = specOf(mv.current), s = Math.min(H * 0.42, w * 0.14); const self = sp.sh === "self" || sp.sh === "ring"; const X = self ? w * 0.5 : w * 0.7, y = H * 0.6; const many = { burst: [[X, y, 0.2], [X - s, y - s * 0.3, 0.5], [X + s, y - s * 0.3, 0.5], [X, y + s * 0.5, 0.6]], cone: [[w * 0.5, y, 0.1], [w * 0.68, y - s * 0.4, 0.4], [w * 0.68, y + s * 0.4, 0.4], [w * 0.86, y, 0.8]], line: [[w * 0.42, y, 0.1], [w * 0.6, y, 0.45], [w * 0.78, y, 0.8], [w * 0.94, y, 1]], ring: [[X - s, y, 0.2], [X + s, y, 0.2], [X, y - s * 0.6, 0.2], [X, y + s * 0.5, 0.2]] }[sp.sh] || [[X, y, 0]]; const p = quiet() ? 0.5 : ((now - t0) % LOOP) / RUN; if (p < 1) paint(g, sp, self ? null : [w * 0.16, y - s * 0.3], many, p, s * (many.length > 1 ? 0.72 : 1), { still: quiet() }); if (!quiet()) raf = requestAnimationFrame(draw); };
    raf = requestAnimationFrame(draw); return () => { dead = true; cancelAnimationFrame(raf); };
  }, [move && move.name, move && move.kind, move && move.nature, move && move.tint, move && move.aim && move.aim.a, move && move.eff, move && (move.lv || 0) + (move.ups || []).join(), move && move.look && [move.look.el, move.look.form, move.look.tint2, move.look.size].join()]);
  return <div className="fx-pic fx-set" style={{ height: h || 120, border: "1px solid " + T.line }}><PlacePicture place="floor" sky="night" /><canvas ref={ref} role="img" aria-label={"How " + (move.name || "it") + " looks"} /></div>;
}

/* one form, standing still, to choose from */
export function FormPicture({ form, col, col2 }) { const lost = useLost();
  const ref = useRef(null); useEffect(() => { const cv = ref.current; if (!cv || !FORMS_OF[form]) return; const { g, w, h } = fit(cv); g.clearRect(0, 0, w, h); FORMS_OF[form].draw(scissors(g, h, { rough: 1 }), w * 0.5 + (FORMS_OF[form].flat || FORMS_OF[form].still ? 0 : h * 0.14), h * (FORMS_OF[form].still ? 0.62 : 0.54), h * 0.38, FORMS_OF[form].flat ? 0 : -0.12, 0.6, [col, col2 || lt(col, 0.45), dk(col, 0.3)], 1); }, [form, col, col2, lost]);
  return <canvas ref={ref} aria-hidden className="iv-fp" />;
}

/* a tailed beast, breathing a little. small: only as a picture, with nothing behind it */
export function BeastPicture({ id, h, held, bare, flip }) { const lost = useLost();
  const ref = useRef(null);
  useEffect(() => { let raf = 0, dead = false, last = 0; const draw = (now) => { if (dead) return; if (now - last > 110 || quiet()) { last = now; const cv = ref.current; if (!cv) return; const { g, w, h: H } = fit(cv); g.clearRect(0, 0, w, H); const s = Math.min(H * 0.76, w * 0.43); if (held) paint(g, specOf({ name: "Seal", kind: "nin", roles: [] }), null, [[w / 2, H * 0.86, 0]], 0.5, s * 0.62, { still: true }); drawBeast(g, id, w / 2, H * 0.93, s, quiet() ? 1 : now / 1000, bare ? { ground: false, flip } : { flip }); } if (!quiet()) raf = requestAnimationFrame(draw); }; raf = requestAnimationFrame(draw); return () => { dead = true; cancelAnimationFrame(raf); }; }, [id, held, lost]);
  return <canvas ref={ref} className={bare ? "fx-bare" : "fx-pic"} aria-hidden style={{ height: h || 170, ...(bare ? { width: "100%", display: "block" } : { border: "1px solid " + T.line }) }} />;
}

/* which of the nine this is, if it is one of them loose in the world */
export const nineOf = (u) => (u && (u.look === "beastRaw" || u.key === "beastRaw") ? (BEASTS.find((q) => q.name === u.name) || {}).id || null : null);
/* only its face, in a circle the size of a person's */
const FACES = { 1: [0.5, -0.76], 2: [0.52, -0.74], 3: [0.6, -0.56], 4: [0.64, -0.76], 5: [0.56, -0.86], 6: [0.34, -0.84], 7: [0.42, -0.62], 8: [0.54, -0.72], 9: [0.58, -0.74] };
export function BeastFace({ id, size }) { const lost = useLost();
  const ref = useRef(null), n = size || 32; useEffect(() => { const cv = ref.current; if (!cv) return; const { g, w, h } = fit(cv), s = w * (id === 6 ? 1.35 : 1.75), [a, b] = FACES[id] || FACES[9]; g.clearRect(0, 0, w, h); drawBeast(g, id, w / 2 - a * s, h / 2 - b * s, s, 1, { ground: false, edge: false, air: false }); }, [id, n, lost]);
  return <canvas ref={ref} aria-hidden style={{ width: n, height: n, borderRadius: "50%" }} />;
}

/* over the top of a duel. shows: the last few things that were done, numbered */
export function FxStage({ shows }) {
  const ref = useRef(null), seen = useRef(null), live = useRef([]), raf = useRef(0); const list = shows || [];
  useEffect(() => {
    const newest = list.length ? list[list.length - 1].n : 0; if (seen.current === null) { seen.current = newest; return; }
    const fresh = list.filter((q) => q.n > seen.current); if (!fresh.length) return; seen.current = newest; const now = performance.now(); fresh.slice(-2).forEach((q, i) => live.current.push({ ...q, t: now + i * 420, sp: specOf(q.m), run: specOf(q.m).sign ? 1900 : AWAY[(specOf(q.m).act || {}).k] ? specOf(q.m).run : q.m.tier >= 6 ? 1500 : q.m.tier >= 5 ? 1150 : 850 }));
    const frame = (t) => {
      const cv = ref.current; if (!cv) return; const { g, w, h } = fit(cv); g.clearRect(0, 0, w, h); live.current = live.current.filter((q) => t - q.t < q.run);
      const box = (side) => { const el = cv.parentElement && cv.parentElement.querySelector(".bt-fighter.is-" + side); if (!el) return [side === "p" ? w * 0.25 : w * 0.75, h * 0.4]; const a = el.getBoundingClientRect(), b = cv.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height * 0.5]; };
      live.current.forEach((q) => { const p = (t - q.t) / q.run; if (p < 0) return; const me = box(q.side), it = box(q.side === "p" ? "e" : "p"), self = q.sp.sh === "self"; const s = Math.min(90, w * 0.1) * (q.sp.big ? 1.15 : 1); if (q.m.tier >= 6 && !quiet()) { g.save(); g.globalAlpha = 0.5 * Math.sin(Math.min(1, p * 1.2) * Math.PI); g.fillStyle = "#0c0612"; g.fillRect(0, 0, w, h); g.restore(); } g.save(); if (q.miss) g.globalAlpha = 0.45; paint(g, q.sp, self ? null : me, self ? [[me[0], me[1], 0]] : [[it[0] + (q.miss ? s * 0.9 : 0), it[1] + (q.miss ? -s * 0.5 : 0), 0]], quiet() ? 0.5 : p, s, { still: quiet() }); g.restore(); });
      if (live.current.length) raf.current = requestAnimationFrame(frame); else g.clearRect(0, 0, w, h);
    };
    cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(frame);
  }, [list.length ? list[list.length - 1].n : 0]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const top = list.length && list[list.length - 1].m.tier >= 6 ? list[list.length - 1] : null;
  return <><canvas ref={ref} className="fx-stage" aria-hidden />{top && <div key={top.n} className="fx-title" aria-hidden style={{ fontFamily: SERIF, borderColor: specOf(top.m).c }}>{top.m.name}</div>}</>;
}
