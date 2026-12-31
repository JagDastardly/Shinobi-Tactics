/* A technique as it looks when you use it: yourself, whoever it is aimed at, and what happens between you. The same act as in a fight (ui/jutsuFx.js), with
   everything that this level and these forms change about it */
import React, { useEffect, useMemo, useRef } from "react";
import { drawScene } from "../ui/sceneMaker.js";
import { drawLook, heightOf, lookOfLife } from "../ui/figures.js";
import { someLook } from "../ui/sceneView.jsx";
import { paint, specOf } from "../ui/jutsuFx.js";
import { aimOf } from "../tactics/shapes.js";
import { deedOf } from "../data/deeds.js";
import { still } from "../ui/sceneView.jsx";
import { air, holding, mound, zone } from "../ui/boardLayers.js";
function player(cv, get) {
  let raf = 0, dead = false, bg = null, key = "", t0 = 0, last = 0; const quiet = still();
  const go = (now) => { if (dead) return; raf = requestAnimationFrame(go); if (now - last < 28) return; last = now; const t = get(); if (!t || !t.m) return; const w = cv.clientWidth, h = cv.clientHeight, z = Math.min(1.5, window.devicePixelRatio || 1); if (w < 20) return; const pw = Math.round(w * z), ph = Math.round(h * z); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; bg = null; }
    const g = cv.getContext("2d"), H = 430, k = ph / H, W = pw / k, K2 = [t.m.name, t.m.lv, (t.m.ups || []).join("+"), t.scene && t.scene.place].join();
    if (K2 !== key) { key = K2; t0 = now; bg = null; } if (!bg) { bg = document.createElement("canvas"); bg.width = pw; bg.height = ph; const q = bg.getContext("2d"); q.setTransform(k, 0, 0, k, 0, 0); drawScene(q, W, H, { stage: "land", place: "forest", time: "day", ...(t.scene || {}), air: "konoha", seed: 5, age: "late", back: "", front: "", weather: "" }, () => {}); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(k, 0, 0, k, 0, 0); const base = H * 0.88, tall = t.small ? 150 : 178, x0 = t.small ? 0.2 : 0.35, me = [W * x0, base], foes = t.foes || [[W * 0.76, base - 6]];
    const man = (p, x, y, left, pose) => { g.save(); g.translate(x, y); drawLook(g, p, tall / heightOf({}, 1), { up: false, right: !left, t: 1 }, pose || {}); g.restore(); };
    const sp = { ...specOf(t.m), sign: null }, run = sp.run || 1500, D = t.D || {}, rest = D.air || D.zone || D.grip || D.copies || D.call || D.dig || D.guise ? 2600 : 700, p0 = (now - t0) / run, p = quiet ? (D.guise ? 0.93 : 0.55) /* the smoke is nearly gone, and there are two of them */ : p0 % (1 + rest / run), ms = p * run, cl = (v) => Math.max(0, Math.min(1, v)), stay = quiet ? 1 : cl((ms - run * 0.5) / 500) * (1 - cl((ms - run - rest + 450) / 450)), clock = now / 1000, bk = 2.6;
    /* what is still there afterward: the mist, the ground, whoever is held, clones and creatures */
    const bank = (l, low) => { if (!D.air || stay <= 0) return; g.save(); g.globalAlpha = stay; const c0 = D.on === "foe" ? W * 0.76 : me[0]; l.forEach(([dx, dy], i) => air(g, c0 + dx, base + dy, bk, { ...D.air, th: Math.max(1, D.air.th || 1) }, clock, i * 7 + (low ? 1 : 0), { left: stay, mine: false, r: 2, low: 0 })); g.restore(); };
    const front = () => { bank([[-150, 20], [-40, 34], [80, 26], [190, 18]], 1); if (D.grip && D.grip.n && stay > 0) F.slice(0, 1).forEach(([x, y]) => { g.save(); g.globalAlpha = stay; holding(g, x, y, bk, { grip: { ...D.grip, m: D.grip.m, lv: t.lv, seen: clock - 2 } }, clock); g.restore(); }); };
    bank([[-120, -50], [0, -62], [120, -52], [220, -40]], 0); if (D.zone && D.zone.k && stay > 0) { g.save(); g.globalAlpha = stay; [[W * 0.62, base - 14], [W * 0.76, base + 4], [W * 0.9, base - 10]].forEach(([x, y], i) => zone(g, x, y, bk, D.zone, clock, i * 5 + 2, { left: stay })); g.restore(); }
    const F = (t.targets || 1) > 1 ? [[W * 0.64, base - 30], [W * 0.77, base + 8], [W * 0.9, base - 22]] : foes; F.forEach(([x, y], i) => man(t.foe[i % t.foe.length], x, y, true, { guard: true })); if (D.dig && stay > 0.5) mound(g, me[0], me[1], bk, clock); else man(/* in the shape of the other one */ D.guise && ms > run * 0.42 ? t.foe[0] : t.me, me[0], me[1], false, {}); if (D.copies && stay > 0) { g.save(); g.globalAlpha = stay; [[-92, -26], [96, -30], [-150, 8]].slice(0, Math.min(3, D.copies + (D.plus || 0))).forEach(([dx, dy]) => man(t.me, me[0] + dx, me[1] + dy, false, {})); g.restore(); }
    front(); /* nobody sees how a shape changes: the smoke is as high as the person */ const s = tall * (D.guise ? 0.72 : 0.5); if (p >= 1) return; const cy = (y) => y - tall * (D.guise ? 0.42 : 0.24); let to;
    if (t.sh === "ring") { const r = 0.55 + t.lv * 0.17; to = []; for (let i = 0; i < 6 + t.lv * 3; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / (6 + t.lv * 3)) * r; to.push([me[0] + Math.cos(a) * W * 0.34 * q + W * 0.14, cy(base) + Math.sin(a) * 74 * q, q / r]); } }
    else if (t.sh === "self") to = [[me[0], cy(base), 0]]; else if (t.sh === "line") to = [0.46, 0.56, 0.66, 0.76, 0.86].map((f, i) => [W * f, cy(base), i / 4]); else if (t.sh === "cone") to = [[0.48, 0], [0.62, -20], [0.62, 18], [0.76, -26], [0.76, 0], [0.76, 26]].map(([f, d], i) => [W * f, cy(base) + d, i / 5]); else if (t.sh === "burst" && F.length > 1) to = F.map(([x, y], i) => [x, cy(y), i / 3]); else if (t.sh === "burst") { const [x, y] = F[0]; to = [[x, cy(y), 0], [x - s * 1.3, cy(y) - 14, 0.4], [x + s * 1.3, cy(y) - 14, 0.4], [x, cy(y) + 24, 0.6]]; } else to = F.slice(0, 1).map(([x, y]) => [x, cy(y), 0]);
    try { paint(g, sp, t.sh === "ring" || t.sh === "self" ? null : [me[0] + 14, me[1] - tall * 0.44], to, p, s, { foot: tall * 0.24, clock: now / 1000 }); } catch (e) { if (!window.__fx) { window.__fx = String(e.stack).slice(0, 300); } } };
  raf = requestAnimationFrame(go); return () => { dead = true; cancelAnimationFrame(raf); };
}
const MATE = { mend: 1 };
export function TechStage({ c, move, h = 300 }) {
  const cv = useRef(null), now = useRef(null), who = useMemo(() => [lookOfLife(c), ["one", "two", "three"].map((k, i) => someLook(c, "iwa", "forms " + k, { nin: 1, age: 27 + i * 6, g: i === 1 ? "f" : "m" }))], [c.name, c.year]); // eslint-disable-line
  const a = aimOf(move), D = deedOf(move) || {}, self = a.on === "self" || a.r === 0 || move.kind === "buff" || !!D.guise, many = ["burst", "ring", "cone"].includes(a.a) || D.jump > 0 || D.splash || D.splashme; now.current = { D: { ...D, on: a.on }, lv: move.lv || 3, m: { ...move, aim: a }, sh: self && !(a.a === "ring") ? "self" : a.a === "wall" ? "one" : a.a, targets: many ? 3 : 1, me: who[0], foe: who[1], help: MATE[D.fam], scene: { time: /Moon|Night|Dark|Shadow|Kirin|Silent/.test(move.name) ? "evening" : "day", place: /Water|Mist|Sea|Shark/.test(move.name) ? "river" : "forest" } };
  useEffect(() => player(cv.current, () => now.current), []); return <canvas ref={cv} className="tq-stage" aria-label={move.name} style={{ width: "100%", height: h, display: "block" }} />;
}
