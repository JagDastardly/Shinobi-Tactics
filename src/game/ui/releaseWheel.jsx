/* The five releases as a wheel cut out of paper. Going round, each one beats the next. Two that are chosen are tied together, and the
   tag on the string says what they make when a bloodline joins them. Yin and Yang are in the middle. Used on the creation screen,
   where it is pressed, and on the character page, where it is only looked at */
import React from "react";
import { T, THEME, halo, inkOf, onGold, plate } from "../core/theme.js";
import { NC } from "../data/jutsu.js";
import { NATURES, partsOf, releaseOf } from "../data/natures.js";

const C = 180, CY = 172, R = 116; const AT = Object.fromEntries(NATURES.map((n, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [n, [C + Math.cos(a) * R, CY + Math.sin(a) * R, a]]; }));
const ICON = {
  Fire: ["M0 -18 C5 -10 13 -5 12 6 C11 14 6 18 0 18 C-7 18 -12 13 -12 6 C-12 0 -8 -2 -7 -8 C-5 -5 -3 -3 -2 -3 C-3 -9 -2 -14 0 -18 Z", "M0 3 C3 6 5 8 5 12 C5 15 3 17 0 17 C-3 17 -5 15 -5 12 C-5 9 -2 7 0 3 Z"],
  Wind: null, Lightning: ["M5 -18 L-10 3 H-2 L-6 18 L11 -4 H2 Z", null], Earth: ["M-19 13 L-7 -11 L1 3 L6 -4 L19 13 Z", "M-7 -11 L-11 -3 L-7 -5 L-4 -2 L-2.6 -3 Z"],
  Water: ["M0 -18 C7 -8 13 -3 13 5 A13 13 0 0 1 -13 5 C-13 -3 -7 -8 0 -18 Z", "M-7 6 A8 8 0 0 0 1 13 A11 11 0 0 1 -7 6 Z"],
};
/* the color of a release as a line: on paper it has to be darker */
const INK = (n) => inkOf(NC[n] || T.gold);
const shade = (h, k) => { const n = parseInt(h.slice(1), 16), f = (x) => Math.max(0, Math.min(255, Math.round(x * k))); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((x) => f(x).toString(16).padStart(2, "0")).join(""); };
const Icon = ({ n, ink, cut }) => (n === "Wind" ? <g fill="none" stroke={ink} strokeWidth="3.6" strokeLinecap="round"><path d="M-17 -5 H4 C12 -5 12 -15 4 -15 C0 -15 -1 -12 0 -10" /><path d="M-17 3 H10 C19 3 19 15 10 15 C5 15 4 11 6 9" /><path d="M-12 11 H-2" /></g> : <><path d={ICON[n][0]} fill={ink} />{ICON[n][1] && <path d={ICON[n][1]} fill={cut} />}</>);
/* one is a little larger than the other, if you lean to it */
export function YinYang({ r, lean }) { const k = lean === "yin" ? -r * 0.36 : lean === "yang" ? r * 0.36 : 0, a = (r + k) / 2, b = (r - k) / 2; return <g><circle r={r} fill="#efe6d2" /><path d={"M0 " + -r + " A" + r + " " + r + " 0 0 0 0 " + r + " A" + b + " " + b + " 0 0 0 0 " + k + " A" + a + " " + a + " 0 0 1 0 " + -r + " Z"} fill="#20222e" /><circle cy={-r + a} r={r * 0.14} fill="#20222e" /><circle cy={r - b} r={r * 0.14} fill="#efe6d2" /><circle r={r} fill="none" stroke="#0007" /></g>; }

/* picks: what is chosen, the strongest first. late: learned later. locked: what the blood gives anyway. made: what the blood makes */
export function ReleaseWheel({ picks, locked = [], made, late = [], off = [], lean, onPick, onLean, label }) {
  const on = [...new Set(picks.concat(locked))], press = (fn) => (fn ? { role: "button", tabIndex: 0, onClick: fn, onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } } } : {});
  /* two releases can become more than one thing. The string shows what they have become here, or what they usually become */
  const real2 = (a, b) => made && partsOf(made).length === 2 && [a, b].every((x) => partsOf(made).includes(x)), ties = on.flatMap((a, i) => on.slice(i + 1).map((b) => [a, b, real2(a, b) ? made : releaseOf([a, b])])).filter((x) => x[2]), all3 = made && partsOf(made).length === 3 ? made : null;
  return <svg className="rw" viewBox="0 0 360 346" role="group" aria-label={label || "The five releases"}>
    <defs><filter id="rw-s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" floodColor="#000" floodOpacity=".5" /></filter>{["dim"].concat(NATURES).map((n) => <marker key={n} id={"rw-" + n} viewBox="0 0 8 8" refX="5" refY="4" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M0 0 L8 4 L0 8 L2 4 Z" fill={n === "dim" ? T.dim : INK(n)} /></marker>)}</defs>
    <circle cx={C} cy={CY} r={R + 45} fill={THEME.light ? T.panel2 : "#0a0d16"} fillOpacity={THEME.light ? 0.85 : 0.5} /><circle cx={C} cy={CY} r={R + 45} fill="none" stroke={T.line} />
    {NATURES.map((n, i) => { const a = AT[n][2] + (n === "Wind" ? 0.55 : 0.36), b = AT[n][2] + Math.PI * 2 / 5 - (n === "Earth" ? 0.57 : 0.38), P = (t) => (C + Math.cos(t) * R).toFixed(1) + " " + (CY + Math.sin(t) * R).toFixed(1); return <path key={n} d={"M" + P(a) + " A" + R + " " + R + " 0 0 1 " + P(b)} fill="none" stroke={on.includes(n) ? INK(n) : T.dim} strokeOpacity={on.includes(n) ? 1 : 0.55} strokeWidth={on.includes(n) ? 2.6 : 1.6} markerEnd={"url(#rw-" + (on.includes(n) ? n : "dim") + ")"} strokeDasharray={on.includes(n) ? "none" : "3 4"}><title>{n + " beats " + NATURES[(i + 1) % 5]}</title></path>; })}
    {ties.map(([a, b, m]) => { const real = m === made || (all3 && [a, b].every((x) => partsOf(all3).includes(x))), [x1, y1] = AT[a], [x2, y2] = AT[b]; return <path key={m} d={"M" + x1 + " " + y1 + " L" + x2 + " " + y2} stroke={real ? (NC[m] ? INK(m) : T.gold) : T.soft} strokeOpacity={real ? 0.95 : 0.4} strokeWidth={real ? 3 : 1.5} strokeDasharray={real ? "none" : "2 5"} />; })}
    <g transform={"translate(" + C + " " + CY + ")"} filter="url(#rw-s)" {...press(onLean)} {...(onLean ? { "aria-label": "Yin and Yang: " + (lean || "by chance"), "data-yy-disc": lean || "any" } : {})}><YinYang r={27} lean={lean} />{all3 ? <g data-three={all3}><rect x={-(all3.replace(" Release", "").length * 4 + 10)} y="-12" width={all3.replace(" Release", "").length * 8 + 20} height="24" rx="5" fill={NC[all3] || T.gold} /><text y="5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0b0d14">{all3.replace(" Release", "")}</text></g> : null}{lean === null && onLean ? <text y="6" textAnchor="middle" fontSize="19" fontWeight="800" fill={THEME.light ? "#e2b24a" : T.gold} stroke="#0008" strokeWidth=".6">?</text> : null}</g>
    {ties.map(([a, b, m]) => { const real = m === made, [x1, y1] = AT[a], [x2, y2] = AT[b], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = mx - C, dy = my - CY, d = Math.hypot(dx, dy) || 1, k = d < 46 ? 50 / d : 1, w = m.replace(" Release", "").length * 7.4 + 16; return <g key={m} transform={"translate(" + (C + dx * k).toFixed(1) + " " + (CY + dy * k).toFixed(1) + ")"} filter="url(#rw-s)"><rect x={-w / 2} y="-10" width={w} height="20" rx="4" fill={real ? NC[m] || T.gold : THEME.light ? T.ink : "#1a2030"} stroke={real ? "none" : T.line} /><text y="4.2" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={real ? "#0b0d14" : T.soft}>{m.replace(" Release", "")}</text><title>{real ? "Your blood joins them into " + m : "A bloodline that joins these two has " + m}</title></g>; })}
    {NATURES.map((n) => { const [x, y] = AT[n], is = on.includes(n), i = picks.indexOf(n), lk = locked.includes(n), lt = late.includes(n), col = NC[n]; return <g key={n} transform={"translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")"} className="rw-n" opacity={off.includes(n) ? 0.35 : 1} {...press(onPick && !off.includes(n) && (() => onPick(n)))} {...(onPick ? { "data-main": n, "aria-disabled": off.includes(n) || undefined, "aria-pressed": is, "aria-label": n + " Release" + (i === 0 ? ", your strongest" : is ? ", chosen" : "") } : { "data-has": is || undefined })}>
      <circle r="39" fill="transparent" /><g filter="url(#rw-s)"><circle r={is ? 34 : 30} fill={is ? shade(col, 0.62) : plate()} stroke={is ? "none" : INK(n)} strokeOpacity={THEME.light ? 0.7 : 0.45} strokeWidth="1.4" />{is && <circle r="29" fill={col} />}</g>
      <g transform={"scale(" + (is ? 1 : 0.86) + ")"} opacity={is ? 1 : THEME.light ? 0.9 : 0.75}><Icon n={n} ink={is ? "#fff8ea" : INK(n)} cut={is ? shade(col, 0.8) : plate()} /></g>
      {is && (i >= 0 || lk || lt) && <g transform="translate(25 -25)"><circle r="11" fill={lt ? T.soft : T.gold} stroke={halo()} strokeWidth="2" /><text y="4.4" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={onGold()}>{lt ? "+" : i >= 0 ? i + 1 : "•"}</text></g>}
      <text y="52" textAnchor="middle" fontSize="13" fontWeight="700" fill={is ? T.text : T.soft} stroke={halo()} strokeWidth="3.5" strokeLinejoin="round" paintOrder="stroke">{n}</text></g>; })}
  </svg>;
}

/* a slip of chakra paper. Fire burns it, Wind splits it, Lightning crumples it, Earth makes it crumble, Water soaks it. Each does it to a
   part of its own, so that several can be seen at once */
export function ChakraPaper({ nats, h = 150 }) {
  const has = (n) => nats.includes(n), base = "#efe6d2", id = "cp" + nats.join("");
  const slip = <g><path d={has("Earth") ? "M27 6 L94 6 L94 144 L6 144 L6 34 L12 29 L15 33 L20 22 L25 25 Z" : "M6 6 L94 6 L94 144 L6 144 Z"} fill={base} />
    {has("Lightning") && <g><path d="M6 60 L38 42 L58 70 L94 48 L94 6 L30 6 Z" fill="#fff" opacity=".35" /><path d="M38 42 L58 70 L40 98 L6 84 L6 60 Z" fill="#b9ac90" opacity=".55" /><path d="M58 70 L94 48 L94 92 L70 100 Z" fill="#cfc3a6" opacity=".8" /><path d="M6 60 L38 42 L58 70 L94 48 M38 42 L30 6 M58 70 L40 98 L6 84 M58 70 L70 100 L94 92" fill="none" stroke="#8d8063" strokeWidth="1.1" /></g>}
    {has("Water") && <g><path d="M6 96 C24 86 36 104 54 95 C70 88 82 100 94 92 L94 144 L6 144 Z" fill="#5b87a8" opacity=".5" /><path d="M6 96 C24 86 36 104 54 95 C70 88 82 100 94 92" fill="none" stroke="#3f6b8c" strokeOpacity=".6" /></g>}
    {has("Fire") && <g><path d="M94 88 L86 92 L89 100 L78 104 L82 113 L70 117 L73 127 L61 130 L64 144 L94 144 Z" fill="#17120f" /><path d="M94 88 L86 92 L89 100 L78 104 L82 113 L70 117 L73 127 L61 130 L64 144" fill="none" stroke="#e8762c" strokeWidth="2.6" strokeLinejoin="round" /><path d="M94 80 L84 86 L84 96 L74 100 L76 110 L64 114 L66 125 L55 129 L57 144" fill="none" stroke="#8a5a2e" strokeOpacity=".55" strokeWidth="4" /></g>}</g>;
  return <svg className="rw-paper" viewBox="-8 -4 124 172" height={h} role="img" aria-label={nats.length ? "Chakra paper reacting to " + nats.join(", ") : "Chakra paper that has not been used yet"}>
    <defs><filter id={id + "s"} x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#000" floodOpacity=".55" /></filter><clipPath id={id + "l"}><path d="M-4 -4 L52 -4 L47 40 L53 80 L46 118 L51 150 L-4 150 Z" /></clipPath><clipPath id={id + "r"}><path d="M52 -4 L104 -4 L104 150 L51 150 L46 118 L53 80 L47 40 Z" /></clipPath></defs>
    <g transform="rotate(3 50 75)">{has("Wind") ? <><g filter={"url(#" + id + "s)"} transform="translate(-5 2) rotate(-4 25 144)"><g clipPath={"url(#" + id + "l)"}>{slip}</g></g><g filter={"url(#" + id + "s)"} transform="translate(8 -1) rotate(5 75 144)"><g clipPath={"url(#" + id + "r)"}>{slip}</g></g></> : <g filter={"url(#" + id + "s)"}>{slip}</g>}
      {has("Earth") && <g fill="#cdbf9f">{[[3, 20, 3.4], [12, 14, 2.6], [-2, 30, 2.2], [20, 9, 2], [6, 6, 1.7], [-4, 12, 1.5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>}
      {has("Water") && <g fill="#7fb0d0">{[[24, 152, 3.2], [47, 157, 2.4], [70, 151, 2.8]].map(([x, y, r]) => <path key={x} d={"M" + x + " " + (y - r * 2.4) + " C" + (x + r) + " " + (y - r) + " " + (x + r * 1.2) + " " + y + " " + x + " " + (y + r) + " C" + (x - r * 1.2) + " " + y + " " + (x - r) + " " + (y - r) + " " + x + " " + (y - r * 2.4) + " Z"} />)}</g>}
      {!nats.length && <text x="50" y="92" textAnchor="middle" fontSize="44" fontWeight="700" fill="#b9ac90" fontFamily="Georgia, serif">?</text>}</g>
  </svg>;
}
