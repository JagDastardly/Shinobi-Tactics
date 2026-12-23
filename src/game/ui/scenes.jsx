/* The eye, Madara and Tsukuyomi scenes */
import "./art.jsx"; /* load order: keep this line first */
import React, { useState, useRef } from "react";
import { SERIF } from "../core/theme.js";
import { NATURES, NC } from "../data/jutsu.js";
import { AH } from "../world/calendar.js";
import { madaraBeat } from "../story/madara.js";

/* ============================ THE EYE, DRAWN ============================
   One eye, every stage: dormant, one to three tomoe that burn in and spin up, the seven
   Mangekyo patterns, the Eternal (two patterns locked together) and the Rinnegan. The
   awakening screen opens it like an eyelid; everywhere else it just turns, slowly. */
export const EYE_TOMOE_PATH = "M0 -9.5 A9.5 9.5 0 1 1 -7.6 5.7 Q-17 7.5 -28 7 Q-18 -9.5 0 -9.5 Z";

export const EYE_GOLD = "#e2b553";

export function eyeTomoeNodes(n, burn) {
  const angs = n === 1 ? [0] : n === 2 ? [0, 180] : [0, 120, 240];
  return angs.map((a, i) => (
    <g key={i} transform={"rotate(" + a + ") translate(0 -58)"}>
      {i === burn && <circle r="17" fill="#ff5a48" className="eye-burnglow" opacity="0" />}
      <g className={i === burn ? "eye-burn" : undefined}><path d={EYE_TOMOE_PATH} fill="#0a0203" /></g>
    </g>
  ));
}

export function eyePatternNodes(id) {
  const k = "#080103";
  const rot = (n, fn) => Array.from({ length: n }, (_, i) => <g key={i} transform={"rotate(" + (i * 360) / n + ")"}>{fn(i)}</g>);
  if (id === "avatar") return (<g>{rot(3, () => <ellipse rx="15" ry="82" fill={k} />)}<circle r="24" fill="#c3121c" /><circle r="11" fill={k} /></g>);
  if (id === "warp") return (<g>{rot(3, () => <path d="M10 -24 C34 -30 58 -46 64 -76 C50 -60 30 -52 2 -50 C-4 -40 0 -30 10 -24 Z" fill={k} />)}<circle r="33" fill="none" stroke={k} strokeWidth="9" /><circle r="13" fill={k} /></g>);
  if (id === "bind") return (<g>{rot(4, () => <path d="M0 -6 C28 -14 40 -52 18 -88 C8 -56 -12 -36 0 -6 Z" fill={k} />)}<circle r="15" fill={k} /></g>);
  if (id === "chain") return (<g><circle r="36" fill="none" stroke={k} strokeWidth="8" />{rot(3, () => <path d="M-11 -32 L0 -90 L11 -32 Z" fill={k} />)}<circle r="13" fill={k} /></g>);
  if (id === "loop") return (<g><circle r="64" fill="none" stroke={k} strokeWidth="3" />{rot(3, () => <ellipse cy="-44" rx="15" ry="32" fill={k} />)}<circle r="16" fill={k} /></g>);
  if (id === "dream") return (<g><circle r="84" fill="none" stroke={k} strokeWidth="4" />{rot(3, () => <path d="M0 -15 C20 -26 26 -54 6 -82 C40 -64 44 -28 13 -6 Z" fill={k} />)}<circle r="19" fill={k} /></g>);
  /* black / Amaterasu, and the default for an eye whose power was never recorded */
  return (<g>{rot(3, () => <path d="M0 -14 C24 -30 32 -58 14 -86 C48 -64 50 -26 12 -5 Z" fill={k} />)}<circle r="19" fill={k} /></g>);
}

export function SharinganEye({ lv = 1, mk = null, stage = "", size = 280, intro = false, uchiha = false }) {
  const uid = useRef("se" + Math.random().toString(36).slice(2, 8)).current;
  const rin = stage === "rin", rinne = stage === "rinne", ringed = rin || rinne;
  const dormant = !ringed && !mk && !lv && stage !== "mk" && stage !== "emk";
  const isMk = !ringed && (stage === "mk" || stage === "emk" || stage === "sus" || !!mk);
  const fresh = intro && /^t[123]$/.test(stage);
  const burn = fresh ? lv - 1 : -1;
  const iris = rin ? ["#e9e1fb", "#b4a3dd", "#7a69a8", "#3e3260"] : dormant ? ["#4a2a22", "#2a1712", "#170b08", "#0b0504"] : ["#ff4b3e", "#d3141d", "#7b070d", "#3c0306"];
  const tomoeN = isMk ? (intro && stage === "mk" ? 3 : 0) : ringed || dormant ? 0 : Math.min(3, lv);
  return (
    <div className={"eye-root" + (intro ? " eye-intro" : "")} style={{ position: "relative", width: size, height: size }} data-stage={stage || "t" + lv}>
      <div className="eye-glow" aria-hidden style={{ position: "absolute", inset: "-22%", borderRadius: "50%", background: "radial-gradient(circle, " + (rin ? "rgba(167,139,250,.5)" : dormant ? "rgba(120,40,30,.22)" : "rgba(225,25,35,.5)") + " 0%, " + (rin ? "rgba(120,90,200,.18)" : "rgba(150,8,18,.2)") + " 40%, transparent 68%)" }} />
      <div className="eye-lids" style={{ position: "absolute", inset: 0 }}>
        <svg viewBox="-100 -100 200 200" width="100%" height="100%" style={{ position: "absolute", inset: 0 }} aria-hidden>
          <defs>
            <radialGradient id={uid} cx="0" cy="0" r="88" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={iris[0]} /><stop offset=".55" stopColor={iris[1]} /><stop offset=".9" stopColor={iris[2]} /><stop offset="1" stopColor={iris[3]} />
            </radialGradient>
          </defs>
          <circle r="97" fill="#0b0203" stroke={rin ? "#2b2140" : "#2a0507"} strokeWidth="3" />
          <circle r="88" fill={"url(#" + uid + ")"} />
          {ringed ? [16, 31, 46, 61, 76].map((r) => <circle key={r} r={r} fill="none" stroke={rinne ? "#2a0507" : "#2b2140"} strokeWidth="2.4" />)
            : !isMk && <circle r="58" fill="none" stroke={dormant ? "rgba(0,0,0,.35)" : "rgba(25,0,2,.55)"} strokeWidth="1.6" />}
          <circle r={ringed ? 7 : 17} fill="#060203" />
          <ellipse cx="-34" cy="-40" rx="17" ry="8" fill="rgba(255,255,255,.16)" transform="rotate(-32 -34 -40)" />
        </svg>
        {tomoeN > 0 && (
          <div className={"eye-ring " + (stage === "mk" && intro ? "eye-merge" : intro ? "eye-spinin" : "eye-spin")} style={{ position: "absolute", inset: 0 }}>
            <svg viewBox="-100 -100 200 200" width="100%" height="100%" aria-hidden>{eyeTomoeNodes(tomoeN, burn)}</svg>
          </div>
        )}
        {(rinne || (rin && uchiha)) && (
          <div className={"eye-ring " + (intro ? "eye-bloom eye-bloom-now" : "eye-spin-slow")} style={{ position: "absolute", inset: 0 }}>
            <svg viewBox="-100 -100 200 200" width="100%" height="100%" aria-hidden>
              {rinne ? [eyeTomoeRing(3, 31, 0.5, 0, "a"), eyeTomoeRing(3, 46, 0.55, 40, "b"), eyeTomoeRing(3, 61, 0.6, 80, "c")] : [eyeTomoeRing(3, 31, 0.5, 0, "a"), eyeTomoeRing(3, 46, 0.55, 60, "b")]}
            </svg>
          </div>
        )}
        {isMk && (
          <div className={"eye-ring " + (intro ? (stage === "mk" ? "eye-bloom" : "eye-bloom eye-bloom-now") : "eye-spin-slow")} style={{ position: "absolute", inset: 0 }}>
            <svg viewBox="-100 -100 200 200" width="100%" height="100%" aria-hidden>
              {stage === "emk" && <g opacity=".55" transform="rotate(60) scale(.86)">{eyePatternNodes(mk === "avatar" ? "black" : "avatar")}</g>}
              {eyePatternNodes(mk || "black")}
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

/* tomoe at any radius: the Uchiha Rinnegan carries six, the Rinne Sharingan nine */
export function eyeTomoeRing(n, r, scale, offset, key) {
  return Array.from({ length: n }, (_, i) => (
    <g key={key + i} transform={"rotate(" + (offset + (i * 360) / n) + ") translate(0 " + -r + ") scale(" + scale + ")"}>
      <path d={EYE_TOMOE_PATH} fill="#0a0203" />
    </g>
  ));
}

/* the centrepiece for a moment that is not an eye: three natures made one, all five held, or the top of a Way */
export function PowerEmblem({ stage, nat, way, size = 280, intro = false }) {
  const col = (n) => NC[n] || "#c9c2a8";
  const glow = stage === "way" ? (way === "rogue" ? "rgba(224,49,58,.5)" : "rgba(226,181,83,.5)") : stage === "five" ? "rgba(140,190,255,.42)" : "rgba(215,205,170,.45)";
  let body = null;
  if (stage === "tota") {
    const three = nat && nat.length ? nat : ["Fire", "Wind", "Earth"];
    body = (
      <>
        <div className={"eye-ring " + (intro ? "eye-spinin" : "eye-spin")} style={{ position: "absolute", inset: 0 }}>
          <svg viewBox="-100 -100 200 200" width="100%" height="100%" aria-hidden>
            {three.map((n, i) => (
              <g key={n} transform={"rotate(" + i * 120 + ")"}>
                <circle cy="-62" r="15" fill={col(n)} opacity=".9" />
                <circle cy="-62" r="23" fill="none" stroke={col(n)} strokeWidth="1.5" opacity=".5" />
              </g>
            ))}
            <circle r="62" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1" strokeDasharray="3 5" />
          </svg>
        </div>
        <div className={"eye-ring " + (intro ? "eye-bloom eye-bloom-now" : "eye-spin-slow")} style={{ position: "absolute", inset: 0 }}>
          <svg viewBox="-100 -100 200 200" width="100%" height="100%" aria-hidden>
            <polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="rgba(245,240,225,.16)" stroke="#f3eedf" strokeWidth="2" />
            <polygon points="0,-30 26,-15 0,0 -26,-15" fill="rgba(255,255,255,.32)" />
            <polygon points="0,0 26,-15 26,15 0,30" fill="rgba(255,255,255,.12)" />
            <line x1="0" y1="0" x2="0" y2="30" stroke="#f3eedf" strokeWidth="1.4" />
            <line x1="0" y1="0" x2="-26" y2="-15" stroke="#f3eedf" strokeWidth="1.4" />
            <line x1="0" y1="0" x2="26" y2="-15" stroke="#f3eedf" strokeWidth="1.4" />
          </svg>
        </div>
      </>
    );
  } else if (stage === "five") {
    const pts = NATURES.map((n, i) => { const a = (-90 + i * 72) * Math.PI / 180; return [Math.cos(a) * 64, Math.sin(a) * 64, n]; });
    const star = [0, 2, 4, 1, 3, 0].map((i) => pts[i][0].toFixed(1) + "," + pts[i][1].toFixed(1)).join(" ");
    body = (
      <div className={"eye-ring " + (intro ? "eye-spinin" : "eye-spin-slow")} style={{ position: "absolute", inset: 0 }}>
        <svg viewBox="-100 -100 200 200" width="100%" height="100%" aria-hidden>
          <circle r="80" fill="rgba(10,14,26,.85)" stroke="rgba(255,255,255,.14)" strokeWidth="2" />
          <polyline points={star} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.6" />
          {pts.map(([x, y, n]) => <g key={n}><circle cx={x} cy={y} r="15" fill={col(n)} /><circle cx={x} cy={y} r="21" fill="none" stroke={col(n)} strokeWidth="1.2" opacity=".55" /></g>)}
          <circle r="9" fill="#f3eedf" />
        </svg>
      </div>
    );
  } else {
    const rogue = way === "rogue";
    body = (
      <div className={"eye-ring " + (intro ? "eye-bloom eye-bloom-now" : "eye-spin-slow")} style={{ position: "absolute", inset: 0 }}>
        <svg viewBox="-100 -100 200 200" width="100%" height="100%" aria-hidden>
          {rogue ? (
            <g>
              <rect x="-74" y="-30" width="148" height="60" rx="9" fill="#8d96a3" stroke="#3a3f47" strokeWidth="3" />
              <rect x="-66" y="-22" width="132" height="44" rx="6" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.2" />
              <circle r="15" fill="none" stroke="#3a3f47" strokeWidth="4" />
              <line x1="-82" y1="-8" x2="82" y2="10" stroke="#e0313a" strokeWidth="6" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -86 L11 -30 L0 -22 L-11 -30 Z" fill="#e2b553" transform={"rotate(" + i * 45 + ")"} />)}
              <circle r="34" fill="#160f05" stroke="#e2b553" strokeWidth="4" />
              <circle r="20" fill="none" stroke="#e2b553" strokeWidth="2" opacity=".7" />
              <circle r="7" fill="#e2b553" />
            </g>
          )}
        </svg>
      </div>
    );
  }
  return (
    <div className={"eye-root" + (intro ? " eye-intro" : "")} style={{ position: "relative", width: size, height: size }} data-stage={stage}>
      <div className="eye-glow" aria-hidden style={{ position: "absolute", inset: "-22%", borderRadius: "50%", background: "radial-gradient(circle, " + glow + " 0%, transparent 66%)" }} />
      <div className="eye-lids" style={{ position: "absolute", inset: 0 }}>{body}</div>
    </div>
  );
}

/* ---- Madara's chapters, drawn ---- */
export const MADARA_DEATH = { id: "death", head: "MADARA UCHIHA IS DEAD", art: "graves", n: "Dead",
  story: (c) => "Madara Uchiha " + ((c.madara && c.madara.died && c.madara.died.cause) || "is dead") + ". The world goes on without him. Somewhere a boy who will grow up to be Kabuto Yakushi is learning to read, and in the Fourth Great Ninja War he is going to open a coffin with your name on it.",
  choices: [{ id: "wait", t: "WAIT FOR THE WAR", sub: "The years pass. The world keeps going.", resurrect: true }] };

export const madaraScene = (id) => (id === "death" ? MADARA_DEATH : madaraBeat(id));

export function SceneArt({ art, size }) {
  const box = { width: size, height: "auto", aspectRatio: "3 / 2", display: "block" };
  const k = "#0a0507";
  if (art === "eye") return <SharinganEye lv={3} mk="chain" stage="mk" size={"min(250px, 58vw)"} intro />;
  if (art === "eye2") return <SharinganEye lv={3} mk="chain" stage="emk" size={"min(250px, 58vw)"} intro />;
  if (art === "eye3") return <SharinganEye lv={3} stage="rin" uchiha size={"min(250px, 58vw)"} intro />;
  if (art === "tentails") return <SharinganEye lv={3} stage="rinne" size={"min(250px, 58vw)"} intro />;
  const svg = (children, bg) => (
    <div className="md-art" style={{ position: "relative", width: size, aspectRatio: "3 / 2", borderRadius: 14, boxShadow: "0 18px 50px rgba(0,0,0,.6)" }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <svg viewBox="0 0 300 200" style={box} aria-hidden>
          <defs><linearGradient id={"sa-" + art} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={bg[0]} /><stop offset="1" stopColor={bg[1]} /></linearGradient></defs>
          <rect x="0" y="0" width="300" height="200" rx="14" fill={"url(#sa-" + art + ")"} />
          {children}
        </svg>
      </div>
    </div>
  );
  if (art === "river") return svg(<>
    <rect x="0" y="112" width="300" height="56" fill="#1d3a5c" />
    {[124, 138, 152].map((y) => <path key={y} d={"M0 " + y + " Q75 " + (y - 5) + " 150 " + y + " T300 " + y} stroke="#4f7fa8" strokeWidth="1.4" fill="none" opacity=".7" />)}
    <path d="M52 108 Q100 70 150 112 Q190 84 222 112 Q246 96 262 110" stroke="#e8e0cf" strokeWidth="1.6" strokeDasharray="3 5" fill="none" className="sa-arc" />
    {[150, 222].map((x) => <ellipse key={x} cx={x} cy="114" rx="9" ry="2.6" fill="none" stroke="#bcd4ea" strokeWidth="1.2" />)}
    <g fill={k}><circle cx="40" cy="92" r="7" /><rect x="35" y="99" width="10" height="16" rx="3" /><circle cx="272" cy="92" r="7" /><rect x="267" y="99" width="10" height="16" rx="3" /></g>
    <rect x="0" y="168" width="300" height="32" fill="#22301c" />
  </>, ["#f2b37a", "#7a4a5e"]);
  if (art === "graves") return svg(<>
    <rect x="0" y="150" width="300" height="50" fill="#1a1414" />
    {[70, 120, 170, 220].map((x, i) => <g key={x}><rect x={x - 4} y={96 + i * 3} width="8" height={58 - i * 3} fill="#5a4334" /><rect x={x - 14} y={108 + i * 3} width="28" height="6" fill="#5a4334" /></g>)}
    <circle cx="250" cy="44" r="16" fill="#d9d2c4" opacity=".85" />
  </>, ["#2a2f45", "#120c14"]);
  if (art === "stone") return svg(<>
    <rect x="0" y="130" width="300" height="70" fill="#1d3a5c" />
    <ellipse cx="150" cy="104" rx="56" ry="38" fill="#6f6a66" stroke="#2a2725" strokeWidth="3" />
    <path d="M118 100 L134 96 M140 108 L168 100 M172 96 L184 104" stroke="#1d1a18" strokeWidth="3" strokeLinecap="round" />
  </>, ["#3a4256", "#141822"]);
  if (art === "crest") return svg(<>
    <circle cx="150" cy="86" r="52" fill="#c3121c" />
    <path d="M98 86 A52 52 0 0 0 202 86 Z" fill="#efe9dc" />
    <rect x="144" y="136" width="12" height="44" rx="4" fill="#efe9dc" />
  </>, ["#1a1416", "#060406"]);
  if (art === "hands") return svg(<>
    <g transform="translate(150 104) rotate(-18)"><rect x="-24" y="-56" width="14" height="70" rx="7" fill="#e8c4a0" stroke="#5a3b28" strokeWidth="2" /><rect x="-9" y="-62" width="14" height="76" rx="7" fill="#e8c4a0" stroke="#5a3b28" strokeWidth="2" /></g>
    <g transform="translate(150 104) rotate(162)"><rect x="-24" y="-56" width="14" height="70" rx="7" fill="#d9ad86" stroke="#5a3b28" strokeWidth="2" /><rect x="-9" y="-62" width="14" height="76" rx="7" fill="#d9ad86" stroke="#5a3b28" strokeWidth="2" /></g>
    <circle cx="150" cy="104" r="62" fill="none" stroke="#e2b553" strokeWidth="1.5" opacity=".6" />
  </>, ["#24301e", "#0c100a"]);
  if (art === "leaf") return svg(<>
    <path d="M150 34 C206 52 214 128 150 168 C86 128 94 52 150 34 Z" fill="#5f9a4a" stroke="#203a18" strokeWidth="3" />
    <path d="M150 168 L150 186" stroke="#203a18" strokeWidth="4" />
    <path d="M150 74 C178 76 178 112 150 112 C130 112 130 90 146 90" fill="none" stroke="#203a18" strokeWidth="5" strokeLinecap="round" />
  </>, ["#2f4a26", "#0d150a"]);
  if (art === "hat") return svg(<>
    <path d="M70 140 Q150 20 230 140 Z" fill="#efe9dc" stroke="#7a1414" strokeWidth="3" />
    <path d="M60 140 L240 140" stroke="#7a1414" strokeWidth="6" strokeLinecap="round" />
    <text x="150" y="122" textAnchor="middle" fontSize="40" fill="#b3121b" fontWeight="700">{"火"}</text>
  </>, ["#3a2a1e", "#110b07"]);
  if (art === "tablet") return svg(<>
    <rect x="96" y="30" width="108" height="150" rx="6" fill="#55504a" stroke="#1f1c19" strokeWidth="3" />
    <circle cx="150" cy="70" r="20" fill="none" stroke="#c3121c" strokeWidth="3" />
    {[106, 118, 130, 142, 154, 166].map((y) => <line key={y} x1="112" x2="188" y1={y} y2={y} stroke="#2a2622" strokeWidth="3" strokeDasharray={y % 24 ? "10 4" : "6 6"} />)}
  </>, ["#20160f", "#070504"]);
  if (art === "road") return svg(<>
    <path d="M120 200 L146 110 L154 110 L180 200 Z" fill="#6d5a42" />
    <g fill="#e07a2c" opacity=".92">
      <ellipse cx="150" cy="80" rx="34" ry="26" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={"M150 80 Q" + (60 + i * 22) + " 20 " + (40 + i * 27) + " " + (14 + (i % 2) * 10)} stroke="#e07a2c" strokeWidth="9" fill="none" strokeLinecap="round" />)}
    </g>
    <circle cx="140" cy="76" r="3" fill="#c3121c" /><circle cx="160" cy="76" r="3" fill="#c3121c" />
  </>, ["#2a1406", "#0b0502"]);
  if (art === "valley") return svg(<>
    <rect x="132" y="40" width="36" height="140" fill="#9fc4de" opacity=".8" />
    <rect x="0" y="170" width="300" height="30" fill="#2c4b66" />
    <path d="M40 180 L40 70 Q60 40 84 70 L84 180 Z" fill="#4c4a46" /><path d="M216 180 L216 70 Q240 40 262 70 L262 180 Z" fill="#4c4a46" />
    <circle cx="62" cy="60" r="12" fill="#4c4a46" /><circle cx="239" cy="60" r="12" fill="#4c4a46" />
  </>, ["#4a5568", "#161b24"]);
  if (art === "statue") return svg(<>
    <path d="M70 190 Q60 90 110 60 Q150 36 190 60 Q240 90 230 190 Z" fill="#6d6670" stroke="#2c2830" strokeWidth="3" />
    {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={98 + i * 13} cy={84 + Math.abs(4 - i) * 3} rx="4.5" ry="2" fill="#2c2830" />)}
    <path d="M110 150 Q150 136 190 150" stroke="#2c2830" strokeWidth="4" fill="none" />
  </>, ["#1e1622", "#07050a"]);
  if (art === "rock") return svg(<>
    <path d="M60 170 Q70 70 170 80 Q250 90 250 170 Z" fill="#5f5850" stroke="#221f1c" strokeWidth="3" />
    <path d="M60 170 L40 170 L40 150 Q52 146 62 152" fill="#e8c4a0" stroke="#5a3b28" strokeWidth="2" />
    <circle cx="72" cy="140" r="9" fill="#c3121c" /><circle cx="72" cy="140" r="3" fill={k} />
  </>, ["#3a3226", "#100d0a"]);
  if (art === "edo") return svg(<>
    <ellipse cx="150" cy="100" rx="52" ry="64" fill="#d9cfc0" />
    <path d="M118 66 L136 92 L128 118 M182 60 L166 96 L178 130 M150 140 L144 160" stroke="#3b2e26" strokeWidth="2.4" fill="none" />
    <ellipse cx="130" cy="96" rx="8" ry="5" fill="#11080a" /><ellipse cx="170" cy="96" rx="8" ry="5" fill="#11080a" />
    {[[60, 50], [240, 70], [220, 160], [80, 150], [250, 120]].map(([x, y], i) => <rect key={i} x={x} y={y} width="10" height="6" fill="#d9cfc0" opacity=".6" transform={"rotate(" + i * 30 + " " + x + " " + y + ")"} />)}
  </>, ["#3a2e2a", "#0d0a09"]);
  if (art === "kage") return svg(<>
    {["火", "風", "雷", "土", "水"].map((ch, i) => (
      <g key={ch} transform={"translate(" + (38 + i * 56) + " 0)"}>
        <path d="M-22 128 Q0 64 22 128 Z" fill="#efe9dc" stroke="#2a2a2a" strokeWidth="2" />
        <text x="0" y="118" textAnchor="middle" fontSize="18" fill="#7a1414" fontWeight="700">{ch}</text>
      </g>
    ))}
    <rect x="0" y="146" width="300" height="54" fill="#2a2016" />
  </>, ["#55402a", "#120d08"]);
  if (art === "gate") return svg(<>
    {[80, 62, 44, 28].map((r, i) => <circle key={r} cx="150" cy="104" r={r} fill="none" stroke={i % 2 ? "#ff5a3c" : "#c3121c"} strokeWidth={6 - i} opacity={0.4 + i * 0.15} />)}
    <text x="150" y="118" textAnchor="middle" fontSize="40" fill="#ffd9c8" fontWeight="800">{"死"}</text>
  </>, ["#3a0a08", "#0a0202"]);
  if (art === "moon") return svg(<>
    <circle cx="150" cy="96" r="62" fill="#e9e3d2" />
    {[16, 30, 44, 58].map((r) => <circle key={r} cx="150" cy="96" r={r} fill="none" stroke="#b3121b" strokeWidth="2.2" opacity=".85" />)}
    <circle cx="150" cy="96" r="5" fill="#b3121b" />
    <rect x="0" y="170" width="300" height="30" fill="#0c0a10" />
  </>, ["#120a1e", "#030207"]);
  if (art === "zetsu") return svg(<>
    <path d="M90 200 Q100 120 150 110 Q200 120 210 200 Z" fill="#0c0b0b" />
    <path d="M150 110 Q140 70 150 40 Q156 72 160 40 Q170 70 160 110" fill="#0c0b0b" />
    <circle cx="150" cy="140" r="6" fill="#f5d34a" /><circle cx="150" cy="140" r="2" fill="#0c0b0b" />
  </>, ["#2a1f33", "#09060c"]);
  /* end */
  return svg(<>
    <circle cx="230" cy="120" r="30" fill="#f2a65a" opacity=".85" />
    <rect x="0" y="140" width="300" height="60" fill="#2b1d16" />
    <g fill={k}><circle cx="122" cy="118" r="8" /><path d="M110 152 Q112 126 122 126 Q132 126 134 152 Z" /><circle cx="160" cy="120" r="8" /><path d="M148 152 Q150 128 160 128 Q170 128 172 152 Z" /></g>
  </>, ["#8a4a3a", "#1e0f12"]);
}

export function MadaraScene({ s, c, onChoose }) {
  const [skip, setSkip] = useState(false);
  const b = madaraScene(s.beat);
  if (!b) return null;
  const story = typeof b.story === "function" ? b.story(c) : b.story;
  const choices = (b.choices || []).filter((x) => !x.need || x.need(c));
  const d = (t) => ({ animationDelay: t + "s" });
  return (
    <div className={"fixed inset-0 z-50 eye-aw md-scene" + (skip ? " eye-skip" : "")} role="dialog" aria-modal="true" aria-label={b.n} data-beat={b.id}
      onClick={(ev) => { if (!ev.target.closest || !ev.target.closest("button")) setSkip(true); }}
      style={{ zIndex: 92, overflowY: "auto", display: "flex", flexDirection: "column", alignItems: "center", padding: "max(26px, env(safe-area-inset-top)) 16px 28px",
        background: "radial-gradient(ellipse at 50% 30%, #1c0306 0%, #050102 55%, #000 100%)" }}>
      <div style={{ margin: "auto 0", width: "100%", maxWidth: 560, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div className="eye-t" style={{ color: "#e0313a", fontSize: 12, letterSpacing: ".4em", fontWeight: 800, ...d(0.1) }}>{b.part === 2 ? "MADARA UCHIHA · THE SECOND LIFE" : b.id === "death" ? "MADARA UCHIHA" : "MADARA UCHIHA · " + AH(s.y)}</div>
        <div className="eye-t" style={{ color: "#8f837a", fontSize: 12, letterSpacing: ".3em", fontWeight: 700, marginTop: 4, ...d(0.2) }}>{b.head}</div>
        <div style={{ margin: "18px 0 14px" }}><SceneArt art={b.art} size="min(320px, 80vw)" /></div>
        <div className="eye-t" style={{ fontFamily: SERIF, fontSize: "clamp(26px, 6vw, 38px)", lineHeight: 1.1, fontWeight: 700, color: "#f4ede6", ...d(0.9) }}>{b.n}</div>
        <div className="eye-t" style={{ color: "#cbc1b8", fontFamily: SERIF, fontSize: 15.5, lineHeight: 1.6, marginTop: 12, ...d(1.3) }}>{story}</div>
        <div className="eye-t" style={{ marginTop: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: "100%", ...d(1.9) }}>
          {choices.map((ch, i) => (
            <button key={ch.id} onClick={() => onChoose(ch.id)} className={i === 0 ? "eye-btn md-choice" : "md-choice md-choice2"} data-choice={ch.id}
              style={i === 0
                ? { background: "linear-gradient(180deg,#e3343d,#a3111b)", color: "#fff", border: "1px solid #ff6a6a", borderRadius: 10, padding: "12px 34px", fontWeight: 800, fontSize: 14.5, letterSpacing: ".08em", boxShadow: "0 10px 34px rgba(224,49,58,.35)", maxWidth: "100%" }
                : { color: "#d4c8bd", fontSize: 13.5, padding: "8px 16px", border: "1px solid rgba(255,255,255,.14)", borderRadius: 10, background: "rgba(255,255,255,.03)", maxWidth: "100%" }}>
              {ch.t}{ch.sub ? <span style={{ display: "block", fontSize: 12, fontWeight: 500, letterSpacing: 0, opacity: 0.8, marginTop: 2 }}>{ch.sub}</span> : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* the moon, the eye, and everybody looking up */
export function TsukuyomiScene({ full, onDone }) {
  const [skip, setSkip] = useState(false);
  const rings = [18, 34, 50, 66];
  const people = Array.from({ length: 22 }, (_, i) => 30 + i * 44 + ((i * 37) % 13));
  return (
    <div className={"fixed inset-0 tsk" + (full ? " z-50 tsk-full" : " tsk-short") + (skip ? " tsk-skip" : "")} role={full ? "dialog" : undefined} aria-label="Infinite Tsukuyomi"
      onClick={(ev) => { if (full && (!ev.target.closest || !ev.target.closest("button"))) setSkip(true); }}
      style={{ zIndex: 96, overflow: "hidden", pointerEvents: full ? "auto" : "none", background: "#02030a" }}>
      <div className="tsk-red" aria-hidden style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 26%, #5a0610 0%, #24020a 45%, #050106 100%)" }} />
      <svg aria-hidden viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 97) % 1000} cy={(i * 53) % 330} r={i % 5 === 0 ? 1.6 : 0.9} fill="#e8e6f0" opacity=".55" className="tsk-star" />)}
      </svg>
      <div className="tsk-moon" style={{ position: "absolute", left: "50%", top: full ? "7%" : "16%", width: "min(44vw, 320px)", aspectRatio: "1 / 1", transform: "translateX(-50%)" }}>
        <svg viewBox="-100 -100 200 200" width="100%" height="100%" aria-hidden>
          <defs><radialGradient id="tskm" cx="-20" cy="-20" r="110" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#fbf6e6" /><stop offset="1" stopColor="#c9c0a8" /></radialGradient></defs>
          <circle r="92" fill="url(#tskm)" />
          {[[-30, -20, 14], [24, 30, 10], [40, -36, 8], [-44, 40, 9]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#b8ae94" opacity=".55" />)}
          <g className="tsk-eye">
            <circle r="92" fill="#c3121c" opacity=".88" />
            {rings.map((r) => <circle key={r} r={r} fill="none" stroke="#3a0408" strokeWidth="3" />)}
            <circle r="7" fill="#1a0204" />
            {eyeTomoeRing(3, 34, 0.55, 0, "a")}{eyeTomoeRing(3, 50, 0.6, 40, "b")}{eyeTomoeRing(3, 66, 0.66, 80, "c")}
          </g>
        </svg>
      </div>
      <div className="tsk-flash" aria-hidden style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 22%, rgba(255,70,70,.85), rgba(255,0,0,.25) 40%, transparent 70%)" }} />
      <svg aria-hidden viewBox="0 0 1000 260" preserveAspectRatio="none" style={{ position: "absolute", left: 0, right: 0, bottom: 0, width: "100%", height: "34%" }}>
        <path d="M0 120 Q200 70 420 110 T1000 90 L1000 260 L0 260 Z" fill="#090408" />
        {people.map((x, i) => (
          <g key={i} className="tsk-person" style={{ animationDelay: (3.2 + (i % 7) * 0.12) + "s" }}>
            <circle cx={x} cy={150 + (i % 3) * 14} r="7" fill="#1b0d12" />
            <rect x={x - 6} y={157 + (i % 3) * 14} width="12" height="24" rx="5" fill="#1b0d12" />
            <ellipse className="tsk-cocoon" cx={x} cy={166 + (i % 3) * 14} rx="11" ry="22" fill="#efe7d6" style={{ animationDelay: (5 + (i % 5) * 0.2) + "s" }} />
          </g>
        ))}
        {[120, 330, 560, 780, 930].map((x, i) => <path key={i} className="tsk-root" d={"M" + x + " 260 Q" + (x - 40) + " 200 " + (x + 20) + " 150 T" + (x - 10) + " 60"} stroke="#d8cdb6" strokeWidth="9" fill="none" strokeLinecap="round" />)}
      </svg>
      {full ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: "44%", padding: "0 18px", textAlign: "center" }}>
          {["The moon catches the light of the eye.", "Everyone on the surface of the world looks up at the same moment.", "Every one of them is asleep now, and dreaming the life they wanted.", "The God Tree comes up through the roads and takes them, one by one."].map((t, i) => (
            <div key={i} className="tsk-line" style={{ color: "#f1e6dc", fontFamily: SERIF, fontSize: "clamp(14px, 3.6vw, 18px)", marginTop: 6, textShadow: "0 2px 12px #000", animationDelay: (1.2 + i * 1.6) + "s" }}>{t}</div>
          ))}
          <div className="tsk-line" style={{ color: "#ff5a5a", fontSize: 12, letterSpacing: ".46em", fontWeight: 800, marginTop: 18, animationDelay: "7.6s" }}>THE MOON'S EYE PLAN</div>
          <div className="tsk-line" style={{ color: "#fff", fontFamily: SERIF, fontWeight: 700, fontSize: "clamp(30px, 7vw, 48px)", textShadow: "0 0 40px #e0313a", animationDelay: "7.9s" }}>Infinite Tsukuyomi</div>
          <button onClick={onDone} className="tsk-line eye-btn tsk-btn" style={{ marginTop: 18, animationDelay: "8.6s", background: "linear-gradient(180deg,#e3343d,#a3111b)", color: "#fff", border: "1px solid #ff6a6a", borderRadius: 10, padding: "12px 34px", fontWeight: 800, letterSpacing: ".08em" }}>LOOK AT WHAT YOU MADE</button>
        </div>
      ) : (
        <div className="tsk-line" style={{ position: "absolute", left: 0, right: 0, top: "62%", textAlign: "center", color: "#fff", fontFamily: SERIF, fontWeight: 700, fontSize: "clamp(26px, 6vw, 40px)", textShadow: "0 0 40px #e0313a", animationDelay: "1.4s" }}>Infinite Tsukuyomi</div>
      )}
    </div>
  );
}

export function EyeAwakening({ a, onChoose }) {
  const [skip, setSkip] = useState(false);
  const rin = a.stage === "rin";
  const emblem = a.stage === "tota" || a.stage === "five" || a.stage === "way";
  const gold = a.stage === "tota" || (a.stage === "way" && a.way !== "rogue");
  const col = rin ? "#b49bff" : gold ? "#e2b553" : a.stage === "five" ? "#8cbfff" : "#e0313a";
  const btnBg = rin ? "linear-gradient(180deg,#8b6fe0,#5b43a8)" : gold ? "linear-gradient(180deg,#e2b553,#9a7420)" : a.stage === "five" ? "linear-gradient(180deg,#5b8de0,#2f5aa8)" : "linear-gradient(180deg,#e3343d,#a3111b)";
  const gains = (a.gains || []).map(([w, n]) => "+" + n + " " + w).join(", ");
  const d = (s) => ({ animationDelay: s + "s" });
  return (
    <div className={"fixed inset-0 z-50 eye-aw" + (skip ? " eye-skip" : "")} role="dialog" aria-modal="true" aria-label={a.title} data-stage={a.stage}
      onClick={(ev) => { if (!ev.target.closest || !ev.target.closest("button")) setSkip(true); }}
      style={{ zIndex: 90, overflowY: "auto", display: "flex", flexDirection: "column", alignItems: "center", padding: "max(28px, env(safe-area-inset-top)) 16px 30px",
        background: "radial-gradient(ellipse at 50% 34%, " + (rin ? "#120b22" : gold ? "#1a1305" : a.stage === "five" ? "#0a1222" : "#1c0306") + " 0%, #050102 52%, #000 100%)" }}>
      <div className="eye-flash" aria-hidden style={{ background: "radial-gradient(circle at 50% 36%, " + (rin ? "rgba(170,140,255,.45)" : "rgba(255,40,40,.5)") + ", transparent 62%)" }} />
      <div style={{ margin: "auto 0", width: "100%", maxWidth: 540, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
        <div className="eye-t" style={{ color: col, fontSize: 12, letterSpacing: ".42em", fontWeight: 800, ...d(0.1) }}>{a.head}</div>
        <div style={{ margin: "22px 0 18px" }}>
          {emblem ? <PowerEmblem stage={a.stage} nat={a.nat} way={a.way} size="min(300px, 66vw)" intro />
            : <SharinganEye lv={a.lv} mk={a.mk} stage={a.stage} uchiha={!!a.uchiha} size="min(300px, 66vw)" intro />}
        </div>
        <div className="eye-t eye-title" style={{ fontFamily: SERIF, fontSize: "clamp(27px, 6.4vw, 40px)", lineHeight: 1.1, fontWeight: 700, color: "#f4ede6", textShadow: "0 0 34px " + col + "66", ...d(1.7) }}>{a.title}</div>
        <div className="eye-t" style={{ color: "#cbc1b8", fontFamily: SERIF, fontSize: 15.5, lineHeight: 1.6, marginTop: 12, ...d(2.05) }}>
          {a.story}{gains ? " Your body answers: " + gains + "." : ""}
        </div>
        {a.unlock && a.unlock.length > 0 && (
          <div className="eye-t eye-unlock" style={{ color: EYE_GOLD, marginTop: 18, fontSize: 13.5, lineHeight: 1.5, ...d(2.45) }}>
            <b style={{ letterSpacing: ".1em" }}>UNLOCKED:</b>{" "}{a.unlock.join("  ·  ")}
          </div>
        )}
        {a.next && <div className="eye-t" style={{ color: EYE_GOLD, opacity: .88, marginTop: 8, fontSize: 13, lineHeight: 1.5, ...d(2.75) }}><b style={{ letterSpacing: ".1em" }}>NEXT:</b>{" "}{a.next}</div>}
        {a.replay && a.choice && <div className="eye-t" style={{ color: "#8f837a", marginTop: 8, fontSize: 12, ...d(2.9) }}>Age {a.age}. You chose: {a.choice}.</div>}
        <div className="eye-t" style={{ marginTop: 26, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, ...d(3.05) }}>
          <button onClick={() => onChoose("main")} className="eye-btn"
            style={{ background: btnBg, color: "#fff", border: "1px solid " + col, borderRadius: 10, padding: "13px 38px", fontWeight: 800, fontSize: 14.5, letterSpacing: ".08em", boxShadow: "0 10px 34px " + col + "55" }}>
            {a.replay ? "CLOSE" : a.btn}
          </button>
          {!a.replay && a.btn2 && (
            <>
              <button onClick={() => onChoose("calm")} className="eye-btn2" style={{ color: "#c2b6ab", fontSize: 13.5, padding: "4px 10px", textDecoration: "underline", textUnderlineOffset: 3 }}>{a.btn2}</button>
              <div style={{ color: "#7c7068", fontSize: 12 }}>What you choose here tips the eye toward hatred or resolve.</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
