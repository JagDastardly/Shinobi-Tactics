/* A life's skills as one shape: eight threads from the middle, a ring for every grade, and the shape cut out of paper
   and pinned over them. The dashed line is how far they could come. */
import React from "react";
import { SERIF, T, THEME } from "../core/theme.js";
import { STAT_KEYS } from "../core/helpers.js";
import { GRADES, grade } from "../core/grades.js";

/* round the shape: the hands, the eyes, the head, the chakra, and back */
const ORDER = ["tai", "str", "spd", "int", "gen", "con", "cha", "nin"]; const NAME = Object.fromEntries(STAT_KEYS);
const RINGS = GRADES.map((g) => g[1]).filter((n) => n > 0);
/* the same scrap of paper every time: the torn edge belongs to the numbers, not to chance */
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const at = (i, r, cx, cy) => { const a = -Math.PI / 2 + (i / 8) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
const path = (p) => "M" + p.map(([x, y]) => x.toFixed(1) + " " + y.toFixed(1)).join("L") + "Z";
function torn(pts, amount, seed) { const o = []; pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; const L = Math.hypot(u - x, v - y), n = Math.max(2, Math.round(L / 9)); for (let k = 0; k < n; k++) { const t = k / n, j = k ? (rnd(seed + i * 37 + k) - 0.5) * amount : 0; o.push([x + (u - x) * t + ((v - y) / (L || 1)) * j, y + (v - y) * t - ((u - x) / (L || 1)) * j]); } }); return o; }

export function StatWeb({ stats, could, col, size = 300, label }) {
  const W = 320, H = 292, cx = W / 2, cy = H / 2 + 1, R = 98; const r = (n) => 7 + (Math.max(0, Math.min(100, n || 0)) / 100) * (R - 7); const tone = col || T.gold; const id = "sw" + React.useId().replace(/[^a-z0-9]/gi, "");
  const pts = ORDER.map((k, i) => at(i, r(stats[k]), cx, cy)); const say = (label ? label + ". " : "") + ORDER.map((k) => NAME[k] + " " + grade(stats[k])).join(", ") + ".";
  const paper = THEME.light ? "#fffaf0" : "#e9dfca", ink = THEME.light ? "#4b3f2c" : T.soft;
  return (
    <svg className="sw" viewBox={"0 0 " + W + " " + H} role="img" aria-label={say} style={{ maxWidth: size }}>
      <defs>
        <filter id={id + "s"} x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" floodColor="#000" floodOpacity={THEME.light ? 0.28 : 0.5} /></filter>
        <pattern id={id + "p"} width="26" height="26" patternUnits="userSpaceOnUse"><path d="M3 5l5 1M15 3l3 4M8 17l6-1M21 14l2 5M4 23l4 1" stroke={paper} strokeOpacity=".32" strokeWidth=".9" fill="none" strokeLinecap="round" /></pattern>
      </defs>
      <path d={path(torn(ORDER.map((_, i) => at(i, R + 9, cx, cy)), 3.4, 5))} fill={THEME.light ? "#efe4cc" : T.panel2} filter={"url(#" + id + "s)"} />
      {RINGS.concat([100]).map((n, i) => <path key={n} d={path(ORDER.map((_, k) => at(k, r(n), cx, cy)))} fill={i % 2 ? "none" : THEME.light ? "rgba(255,255,255,.28)" : "rgba(255,255,255,.022)"} stroke={ink} strokeOpacity={n === 100 ? 0.4 : 0.2} strokeWidth={n === 100 ? 1.1 : 0.8} />)}
      {ORDER.map((k, i) => { const [x, y] = at(i, R, cx, cy); return <line key={k} x1={cx} y1={cy} x2={x} y2={y} stroke={ink} strokeOpacity=".24" strokeWidth=".8" />; })}
      {could && <path d={path(ORDER.map((k, i) => at(i, r(could[k]), cx, cy)))} fill="none" stroke={ink} strokeOpacity=".62" strokeWidth="1.1" strokeDasharray="3 4" strokeLinejoin="round" />}
      <g filter={"url(#" + id + "s)"}><path d={path(torn(pts.map(([x, y]) => [cx + (x - cx) * 1.045, cy + (y - cy) * 1.045]), 2.6, 91))} fill={paper} /><path d={path(torn(pts, 1.6, 23))} fill={tone} fillOpacity=".9" /><path d={path(pts)} fill={"url(#" + id + "p)"} /></g>
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.7" fill={paper} stroke={tone} strokeWidth="1.3" />)}
      {ORDER.map((k, i) => { const [x, y] = at(i, R + 21, cx, cy); const c = Math.cos(-Math.PI / 2 + (i / 8) * Math.PI * 2); const a = Math.abs(c) < 0.2 ? "middle" : c > 0 ? "start" : "end"; return (
        <g key={k} data-stat={k}><rect x={a === "start" ? x - 4 : a === "end" ? x - 62 : x - 33} y={y - 13} width="66" height="29" fill="transparent" /><text x={x} y={y - 1} textAnchor={a} fill={T.soft} fontSize="12" fontFamily="inherit">{NAME[k]}</text><text x={x} y={y + 12} textAnchor={a} fill={THEME.light ? T.text : tone} fontSize="14" fontWeight="700" fontFamily={SERIF}>{grade(stats[k])}</text></g>); })}
    </svg>
  );
}
