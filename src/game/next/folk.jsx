/* The people in the streets of a village (ui/stroll.js), moving.
     Folk({ c, w, h, q, pad, seed })     w, h: how large the picture is. q: how wide an ordinary house is (ui/plan.js). pad: what is hidden behind a page on the left
   Everybody is drawn once, as a strip of pictures for one whole step, while there is nothing else to do. After that they are only moved.
   How far somebody goes from one picture to the next follows from their size, so a foot that stands on the ground stays where it is.
   They stop, look around, turn and go on. Two who meet may talk for a while, and children run now and then */
import { safe } from "../ui/guard.jsx";
import React, { useEffect, useRef } from "react";
import { onLost, useLost } from "../ui/canvases.js";
import { REACH, STEP, crowdOf, strip } from "../ui/stroll.js";
import { FOOT } from "../ui/plan.js";
import { rnd } from "../ui/paper.js";

const dens = () => Math.min(2, window.devicePixelRatio || 1), RATE = { walk: 0.92, run: 1.75 };
/* the strips of the last people that somebody has seen. Whoever goes to another page and comes back finds the same street */
const strips = new Map(), MOST = 48; let heard = 0; const kept = (key, pic) => { if (!heard) { heard = 1; onLost(() => strips.clear()); } if (pic) { strips.set(key, pic); if (strips.size > MOST) strips.delete(strips.keys().next().value); } return strips.get(key); };
const calm = () => document.body.classList.contains("sl-motion-off") || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

function FolkIn({ c, w, h, q, pad = 0, seed = 0, n }) {
  const box = useRef(null), lost = useLost(), W = w - pad, size = Math.max(22, q * 0.25), many = n || Math.max(6, Math.min(16, Math.round(W / 150))), band = Math.ceil(size * 1.75), sig = [c.village, c.year, c.name, many, seed].join();
  useEffect(() => {
    if (!box.current || W < 200) return undefined; const z = dens(), cvs = [...box.current.querySelectorAll("canvas")], gs = cvs.map((cv) => { cv.width = Math.round(w * z); cv.height = Math.round(band * z); const g = cv.getContext("2d"); g.setTransform(z, 0, 0, z, 0, 0); g.imageSmoothingQuality = "high"; return g; });
    let dead = false, raf = 0, idle = 0, was = 0, at = 0, cur = null; const all = [], R = (i, k) => rnd(i + seed * 13, k), still = calm();
    const line = crowdOf(c, many, seed).map((p, i) => ({ ...p, i, s: Math.round(size * (p.kid ? 0.72 : 0.95 + R(i, 3) * 0.1)), t: 1 + (i % 4), x: pad + W * ((i * 0.37 + R(i, 5) * 0.2) % 1), y: size * 1.55 + size * [0, 0.07, 0.14][i % 3], dir: R(i, 7) < 0.5 ? -1 : 1, far: R(i, 9) * 9, go: "walk", rate: (p.slow ? 0.72 : 1) * (0.92 + R(i, 11) * 0.18), left: 4 + R(i, 13) * 16, k: 0, see: 0 }));
    const paint = () => { gs.forEach((g) => g.clearRect(0, 0, w, band)); all.sort((a, b) => a.y - b.y).forEach((p) => { const g = gs[p.t - 1], f = p.pic, step = Math.floor(p.far) % STEP, cv = p.go === "walk" ? f.walk[step] : p.go === "run" ? (f.run.length ? f.run : f.walk)[step] : p.go === "talk" && Math.floor(p.see / 1.9) % 2 === p.first ? f.talk[Math.floor(p.see / 0.95) % 2] : f.stand[p.see % 3.4 < 0.14 && p.see > 1 ? 1 : 0]; if (!cv) return; g.save(); g.translate(Math.round(p.x * z) / z, Math.round(p.y * z) / z); if (p.dir < 0) g.scale(-1, 1); g.drawImage(cv, -f.w / 2, -f.h + p.s * 0.05, f.w, f.h); g.restore(); }); };
    /* drawn a few pictures at a time, so that the page never waits for them */
    const work = () => { if (dead) return; const t0 = performance.now(); while (performance.now() - t0 < 7) { if (!cur) { const p = line[at++]; if (!p) return; const key = [p.id, p.s, z].join("|"), had = kept(key); if (had) { p.pic = had; all.push(p); if (still) paint(); continue; } const o = strip(p, p.s, z); cur = { p, key, jobs: o.jobs, pic: { w: o.w, h: o.h, walk: [], run: [], stand: [], talk: [] } }; } const [k, i, f] = cur.jobs.shift(); try { cur.pic[k][i] = f(); } catch (e) { cur.jobs = []; cur.bad = 1; } if (!cur.jobs.length) { if (!cur.bad) { cur.p.pic = kept(cur.key, cur.pic); all.push(cur.p); if (still) paint(); } cur = null; } } idle = setTimeout(work, 12); };
    const next = (p) => { p.k += 1; return R(p.i * 3 + p.k, 19); };
    const move = (p, dt) => {
      p.left -= dt; if (p.go === "stand" || p.go === "talk") { p.see += dt; if (p.left <= 0) { p.go = "walk"; p.left = 7 + next(p) * 18; if (p.turn) p.dir *= -1; p.turn = 0; } return; }
      const d = dt * RATE[p.go] * p.rate * REACH[p.go] * p.s; p.x += p.dir * d; p.far += (d / (REACH[p.go] * p.s)) * STEP; if (p.x < pad - p.s) { p.x = pad - p.s; p.dir = 1; } if (p.x > w + p.s) { p.x = w + p.s; p.dir = -1; }
      if (p.left <= 0) { const u = next(p); if (p.kid && u < 0.55) { p.go = p.go === "run" ? "walk" : "run"; p.left = p.go === "run" ? 3 + u * 5 : 5 + u * 9; } else { p.go = "stand"; p.see = 0; p.turn = u > 0.62 ? 1 : 0; p.left = 2.5 + u * 4; } return; }
      if (p.go === "walk" && p.x > pad + size && p.x < w - size) { const o = all.find((e) => e !== p && e.t === p.t && e.go === "walk" && e.dir !== p.dir && (e.x - p.x) * p.dir > 0 && Math.abs(e.x - p.x) < size * 0.62 && p.met !== e.i); if (o) { p.met = o.i; o.met = p.i; if (next(p) < 0.6) { const long = 5 + next(o) * 6; [p, o].forEach((e, m) => { e.go = "talk"; e.first = m; e.left = long; e.see = 0; e.turn = 0; }); } } }
    };
    const loop = (now) => { if (dead) return; raf = requestAnimationFrame(loop); if (now - was < 30) return; const dt = Math.min(0.1, (now - was) / 1000); was = now; if (!all.length || !cvs[0].isConnected) return; all.forEach((p) => move(p, dt)); paint(); };
    idle = setTimeout(work, 60); if (!still) raf = requestAnimationFrame(loop); return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(idle); };
  }, [w, h, pad, band, sig, lost]); // eslint-disable-line
  return <div ref={box} aria-hidden style={{ display: "contents" }}>{[1, 2, 3, 4].map((t) => <canvas key={t} className="tn-w" style={{ left: 0, top: Math.round(h * FOOT[t] - size * 1.52), width: w, height: band, zIndex: t * 2 + 1 }} />)}</div>;
}
/* if it cannot be drawn, only its place stays empty (ui/guard.jsx) */
export const Folk = safe(FolkIn);
