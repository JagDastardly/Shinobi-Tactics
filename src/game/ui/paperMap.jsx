/* The world, cut out of paper: a sea of strips, a coast of stacked card, and one sheet for each country.
   Everything here is only scenery; what the colours mean is decided in modals/world.jsx. */
import React from "react";
import { cloud, rnd, smooth } from "./paper.js";

const f1 = (n) => Math.round(n * 10) / 10; const d = (p) => "M" + p.map(([a, b]) => f1(a) + "," + f1(b)).join("L") + "Z";
/* a country's outline: the same one every time */
const seedOf = (id) => String(id).split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 997;
export const landShape = (id, x, y, r, sq) => { const s = seedOf(id), n = 13, p = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = r * (0.93 + rnd(s, i) * 0.2); p.push([x + Math.cos(a) * q * 1.12, y + Math.sin(a) * q * (sq || 0.92)]); } return d(smooth(p)); };
const wave = (y, n, h, k) => { const p = [[-20, 640, 1], [-20, y, 1]]; for (let i = 0; i <= n * 2; i++) p.push([(1000 * i) / (n * 2), y + (i % 2 ? h : -h) + Math.sin(i * 0.7 + k) * h * 0.6]); p.push([1020, y, 1], [1020, 640, 1]); return d(smooth(p)); };
const SEA = [[-10, "#5f9fb4"], [90, "#5897ae"], [200, "#4f8ea7"], [310, "#46849f"], [420, "#3d7996"], [520, "#356d8b"]].map(([y, c], i) => [wave(y, 7 + i, 5 + i, i * 2), c]);
/* what each country is known for, in one small cut-out */
const PEAK = (x, y, s, c) => <g key={"m" + x + y}><path d={d([[x - 13 * s, y], [x, y - 21 * s], [x + 13 * s, y]])} fill={c} /><path d={d([[x - 5 * s, y - 13 * s], [x, y - 21 * s], [x + 5 * s, y - 13 * s], [x + 1.6 * s, y - 10.5 * s], [x - 1.6 * s, y - 13 * s]])} fill="#fbf6e8" /></g>;
const PINE = (x, y, s, c) => <g key={"p" + x + y}><path d={d([[x - 6 * s, y], [x, y - 11 * s], [x + 6 * s, y]])} fill={c} /><path d={d([[x - 4.6 * s, y - 6 * s], [x, y - 16 * s], [x + 4.6 * s, y - 6 * s]])} fill={c} /></g>;
const DUNE = (x, y, s, c) => <path key={"d" + x + y} d={d(smooth([[x - 16 * s, y, 1], [x - 4 * s, y - 9 * s], [x + 3 * s, y - 6 * s], [x + 16 * s, y, 1]]))} fill={c} />;
const CLOUD = (x, y, s, c) => <path key={"c" + x + y} d={d(cloud(x, y - 6 * s, 14 * s, 5.4 * s, 8, 0.28))} fill={c} />;
export const SIGN = { iwa: [PEAK, "#a5806a"], iron: [PEAK, "#8c9bb0"], kumo: [CLOUD, "#fdf8ea"], suna: [DUNE, "#d99c5a"], ame: [CLOUD, "#a9bccb"], konoha: [PINE, "#4d8a52"], kusa: [PINE, "#7aa651"], taki: [PINE, "#3f8a78"], yu: [CLOUD, "#fbeee0"], kiri: [CLOUD, "#dfeaec"], oto: [PEAK, "#8a7a9c"], yuki: [PEAK, "#dfe8ee"], uzu: [DUNE, "#6aa9bd"], wave: [DUNE, "#6aa9bd"] };

/* lands: [{ id, x, y, r, on }] */
export function PaperWorld({ lands }) {
  const main = lands.filter((l) => !["kiri", "wave", "uzu"].includes(l.id)), isles = lands.filter((l) => ["kiri", "wave", "uzu"].includes(l.id)); const inland = ["iwa", "kusa", "oto", "taki", "kumo", "yu", "konoha", "ame", "suna"].map((id) => lands.find((l) => l.id === id)).filter(Boolean); const coast = (k, sq) => main.map((l) => <path key={l.id} d={landShape(l.id + "c", l.x, l.y, 26 + l.r * 0.5 + k, sq)} />).concat(ROADS.filter(([a, b]) => lands.some((l) => l.id === a) && lands.some((l) => l.id === b)).map(([a, b]) => { const p = lands.find((l) => l.id === a), q = lands.find((l) => l.id === b); return <line key={a + b} x1={p.x} y1={p.y} x2={q.x} y2={q.y} strokeWidth={62 + k * 1.8} strokeLinecap="round" />; }), isles.map((l) => <path key={l.id} d={landShape(l.id + "c", l.x, l.y, l.r + k * 0.42, sq)} />), <path key="in" d={d(inland.map((l) => [l.x, l.y]))} strokeWidth={50 + k} strokeLinejoin="round" />);
  return (
    <g className="pw" aria-hidden>
      <defs>
        <filter id="pwLow" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="3" dy="5" stdDeviation="4" floodColor="#120a22" floodOpacity=".45" /></filter>
        <filter id="pwTop" x="-30%" y="-30%" width="170%" height="180%"><feDropShadow dx="1.6" dy="2.8" stdDeviation="1.8" floodColor="#120a22" floodOpacity=".42" /></filter>
        <filter id="pwGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="4" /><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .9 0 0 0 -.36" /></filter>
      </defs>
      <rect x="0" y="0" width="1000" height="600" fill="#69a9bb" />
      {SEA.map(([p, c], i) => <path key={i} d={p} fill={c} filter="url(#pwLow)" />)}
      <g filter="url(#pwLow)" fill="#e9d8ae" stroke="#e9d8ae">{coast(24, 0.94)}</g>
      <g filter="url(#pwTop)" fill="#a9b878" stroke="#a9b878">{coast(8, 0.92)}</g>
      <g filter="url(#pwTop)" style={{ pointerEvents: "none" }}>{WILD.map(([fn, x, y, k, c]) => fn(x, y, k, c))}</g>
      <g filter="url(#pwTop)" style={{ pointerEvents: "none" }}>{[[120, 250], [900, 330], [480, 520]].map(([x, y]) => <g key={x}><path d={d(smooth([[x - 13, y, 1], [x + 13, y, 1], [x + 8, y + 7], [x - 8, y + 7]]))} fill="#8a4a34" /><path d={d([[x - 1, y - 2], [x - 1, y - 21], [x + 12, y - 3]])} fill="#fbf3de" /></g>)}</g>
    </g>
  );
}
const WILD = [[PEAK, 232, 262, 1, "#a5806a"], [PEAK, 252, 270, 0.8, "#94705e"], [PEAK, 288, 252, 0.7, "#a5806a"], [PINE, 442, 350, 1.1, "#4d8a52"], [PINE, 456, 356, 0.9, "#5d9a58"], [PINE, 470, 348, 1, "#4d8a52"], [PINE, 612, 330, 1.1, "#4d8a52"], [PINE, 626, 338, 0.9, "#5d9a58"], [PINE, 598, 340, 0.9, "#437c4a"], [PEAK, 722, 226, 0.9, "#8c7f96"], [PEAK, 742, 234, 0.7, "#7d7188"], [DUNE, 272, 352, 0.9, "#d9a870"], [DUNE, 258, 330, 0.7, "#e2b680"], [PINE, 556, 288, 0.8, "#5d9a58"], [PINE, 568, 294, 0.9, "#4d8a52"]];
const ROADS = [["iwa", "kusa"], ["iwa", "suna"], ["iwa", "iron"], ["iron", "kusa"], ["kusa", "oto"], ["kusa", "ame"], ["suna", "ame"], ["ame", "konoha"], ["oto", "konoha"], ["oto", "taki"], ["taki", "konoha"], ["taki", "kumo"], ["taki", "yu"], ["konoha", "yu"], ["kumo", "yu"], ["yuki", "kumo"], ["yuki", "taki"]];
export function LandSign({ id, x, y, r }) { const S = SIGN[id]; if (!S) return null; const [fn, c] = S, k = Math.min(1.15, r / 50); return <g filter="url(#pwTop)" style={{ pointerEvents: "none" }}>{fn(x - 10 * k, y - r * 0.4, k * 0.85, c)}{fn(x + 9 * k, y - r * 0.33, k * 0.66, c)}</g>; }
/* the grain of the paper, over all of it */
export const PaperGrain = () => <rect x="0" y="0" width="1000" height="600" filter="url(#pwGrain)" opacity=".16" style={{ pointerEvents: "none", mixBlendMode: "multiply" }} />;
