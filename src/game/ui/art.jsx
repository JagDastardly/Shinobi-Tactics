/* Icons, era art, crests, village scenery */
import "../clans/founding.js"; /* load order: keep this line first */
import React from "react";
import { T, THEME } from "../core/theme.js";
import { cl } from "../core/helpers.js";


/* ============================ SHARED UI PIECES ============================ */
/* getters, so spreading {...card} reads the CURRENT theme rather than the one that
   happened to be loaded when the module was evaluated */
export const card = {
  get background() { return T.panel; },
  get border() { return "1px solid " + T.line; },
  get color() { return T.text; },
  borderRadius: 10,
};

/* text that sits ON an accent colour — dark ink on light themes, near-black on dark ones */
export const ON = () => (THEME.light ? "#f6f0e0" : "#08090d");

/* glass: layered translucent panel material used across the play screen */
export const glass = (key) => {
  if (THEME.light) {
    /* ink on paper: opaque card, warm border, soft drop — no white-on-white wash */
    return {
      background: "linear-gradient(158deg, " + T.ink + " 0%, " + T.panel + " 100%)",
      border: "1px solid " + T.line,
      boxShadow: "0 1px 0 rgba(255,255,255,.6) inset, 0 6px 18px " + T.shadow + (key ? ", 0 0 26px " + key + "22" : ""),
      borderRadius: 14,
    };
  }
  if (THEME.flat) {
    return { background: T.panel, border: "1px solid " + T.line, borderRadius: 12 };
  }
  return {
    background: "linear-gradient(158deg, rgba(255,255,255,.055) 0%, rgba(255,255,255,.018) 30%, rgba(0,0,0,.30) 100%)",
    border: "1px solid rgba(255,255,255,.09)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,.10), inset 0 -1px 0 rgba(0,0,0,.5), 0 10px 30px rgba(0,0,0,.45)" + (key ? ", 0 0 44px " + key + "18" : ""),
    borderRadius: 16,
    backdropFilter: "blur(10px)",
  };
};


/* ---------- iconography: drawn, not typed ---------- */
export const ICONS = {
  train: "M6 18 18 6M6 6l12 12M4 12h2M18 12h2",
  mission: "M7 3h7l4 4v14H7zM14 3v5h5M9.5 13h6M9.5 16.5h4",
  jutsu: "M12 3c2.6 2.4 4 4.9 4 7.4 0 2.6-1.8 4.6-4 4.6s-4-2-4-4.6C8 7.9 9.4 5.4 12 3ZM8 20h8",
  shop: "M4 8h16l-1.4 11.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8ZM9 8V6a3 3 0 0 1 6 0v2",
  powers: "M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 2a10 10 0 0 1 0 20M12 2a10 10 0 0 0 0 20M3.5 7l17 10M20.5 7l-17 10",
  path: "M6 20V9l6-5 6 5v11M9.5 20v-5h5v5",
  rule: "M4 18h16M5 18l1-8 3.5 3L12 6l2.5 7L18 10l1 8",
  war: "M4 4l9 9M4 4v4M4 4h4M20 4l-9 9M20 4v4M20 4h-4M9 15l-3 3 2 2 3-3M15 15l3 3-2 2-3-3",
  bingo: "M12 3a6 6 0 0 1 6 6c0 2.6-1.6 3.6-1.6 5.4H7.6C7.6 12.6 6 11.6 6 9a6 6 0 0 1 6-6ZM8.5 18h7M10 21h4M10 9.5h.01M14 9.5h.01",
  clans: "M12 3l2.4 5.2 5.6.7-4.2 3.9 1.2 5.6L12 15.6 7 18.4l1.2-5.6L4 8.9l5.6-.7Z",
  records: "M5 4h11l3 3v13H5zM8 9h8M8 12.5h8M8 16h5",
  bounty: "M12 3 2.5 20h19ZM12 10v4.5M12 17.5h.01",
  people: "M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11ZM2.5 20c0-3.6 2.9-5.6 6.5-5.6s6.5 2 6.5 5.6M16.5 5.4a3 3 0 0 1 0 5.9M18 14.8c2.2.6 3.5 2.2 3.5 5.2",
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 21c0-4.2 3.4-6.4 7.5-6.4s7.5 2.2 7.5 6.4",
  times: "M4 5h13v15H6a2 2 0 0 1-2-2ZM17 9h3v9a2 2 0 0 1-2 2M7 8.5h7M7 12h7M7 15.5h4",
  age: "M12 4v8l5 3M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18Z",
  live: "M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6.5 6.5a8 8 0 0 0 0 11M17.5 6.5a8 8 0 0 1 0 11",
  home: "M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM15.5 8.5l-2 5-5 2 2-5Z",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.5 12h17M12 3c2.4 2.6 3.6 5.6 3.6 9s-1.2 6.4-3.6 9M12 3c-2.4 2.6-3.6 5.6-3.6 9s1.2 6.4 3.6 9",
  scroll: "M7 4h10.5a2.5 2.5 0 0 1 0 5H7ZM7 4a2.5 2.5 0 0 0 0 5v9.5A1.5 1.5 0 0 0 8.5 20H17V9M10 12.5h5M10 15.5h4",
  menu: "M4 7h16M4 12h16M4 17h16",
  chev: "M9.5 6l6 6-6 6",
};

/* ---------- era key art: original vector scenes, one per age ----------
   drawn here rather than sourced, so nothing is lifted from anyone's artwork.
   each scene is a composition of silhouettes evoking the moment the era turns on. */
export const ERA_ART = {
  warring:  { sky: ["#3a1410", "#0a0507"], sun: "#e0573c", far: "#1d0b09", mid: "#140707", near: "#0a0405" },
  founding: { sky: ["#0e3122", "#040a08"], sun: "#5fbf86", far: "#0a1a12", mid: "#07130d", near: "#040806" },
  sannin:   { sky: ["#33260a", "#0a0803"], sun: "#e8b950", far: "#1c1507", mid: "#131005", near: "#0a0703" },
  third:    { sky: ["#0d2038", "#03070d"], sun: "#6ea6e0", far: "#0a1524", mid: "#071018", near: "#04070b" },
  naruto:   { sky: ["#38200a", "#0a0603"], sun: "#f0a04b", far: "#1f1206", mid: "#150c04", near: "#0a0603" },
  boruto:   { sky: ["#231640", "#06040c"], sun: "#b394f0", far: "#150d28", mid: "#0f0920", near: "#06040c" },
};

/* a standing figure in silhouette, seen from a distance */
export const Figure = ({ x, y, h, fill, cloak, arm }) => (
  <g fill={fill} transform={"translate(" + x + "," + y + ") scale(" + h / 100 + ")"}>
    <circle cx="0" cy="-86" r="9" />
    <path d={cloak
      ? "M-13 -76 L13 -76 L22 -6 L14 0 L-14 0 L-22 -6 Z"
      : "M-9 -77 L9 -77 L12 -34 L7 0 L-7 0 L-12 -34 Z"} />
    {arm === "raised" && <path d="M9 -70 L26 -92 L30 -87 L14 -64 Z" />}
    {arm === "out" && <path d="M9 -68 L30 -62 L30 -56 L9 -58 Z" />}
    {!arm && <path d="M-9 -70 L-14 -34 L-9 -32 L-5 -66 Z" />}
  </g>
);

export function EraArt({ era, height = 190, dim }) {
  const a = ERA_ART[era] || ERA_ART.naruto;
  const o = dim ? 0.5 : 1;
  const uid = era + (dim ? "d" : "l");
  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" style={{ width: "100%", height, display: "block", opacity: o }}>
      <defs>
        <linearGradient id={"sky" + uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={a.sky[0]} /><stop offset="100%" stopColor={a.sky[1]} />
        </linearGradient>
        <radialGradient id={"sun" + uid} cx="50%" cy="50%">
          <stop offset="0%" stopColor={a.sun} stopOpacity=".9" /><stop offset="100%" stopColor={a.sun} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={"haze" + uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={a.sun} stopOpacity=".14" /><stop offset="100%" stopColor={a.sun} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill={"url(#sky" + uid + ")"} />

      {era === "warring" && (<>
        {/* two clans across a valley, before there was anything else */}
        <circle cx="200" cy="96" r="74" fill={"url(#sun" + uid + ")"} />
        <circle cx="200" cy="96" r="21" fill={a.sun} opacity=".8" />
        <path d="M0 132 L48 96 L92 124 L140 88 L188 128 L236 92 L292 130 L340 104 L400 136 L400 200 L0 200 Z" fill={a.far} />
        <path d="M0 200 L0 150 L74 122 L120 150 L120 200 Z" fill={a.mid} />
        <path d="M400 200 L400 150 L326 122 L280 150 L280 200 Z" fill={a.mid} />
        <Figure x={74} y={122} h={40} fill={a.near} cloak arm="out" />
        <Figure x={326} y={122} h={40} fill={a.near} cloak arm="raised" />
        {[0, 1, 2].map((i) => <path key={i} d={"M" + (30 + i * 22) + " 200 L" + (30 + i * 22) + " 148 L" + (44 + i * 22) + " 154 L" + (30 + i * 22) + " 160 Z"} fill={a.sun} opacity=".35" />)}
        {[0, 1, 2].map((i) => <path key={i} d={"M" + (348 - i * 22) + " 200 L" + (348 - i * 22) + " 148 L" + (334 - i * 22) + " 154 L" + (348 - i * 22) + " 160 Z"} fill={a.sun} opacity=".35" />)}
      </>)}

      {era === "founding" && (<>
        {/* the first gate, and the forest that grew where the fighting stopped */}
        <circle cx="300" cy="70" r="60" fill={"url(#sun" + uid + ")"} />
        <path d="M0 140 L60 106 L108 132 L160 100 L214 138 L268 108 L330 140 L400 118 L400 200 L0 200 Z" fill={a.far} />
        {[24, 58, 92, 300, 340, 372].map((x, i) => (
          <g key={i} fill={a.mid}>
            <rect x={x} y={132 - (i % 3) * 8} width="5" height="68" />
            <ellipse cx={x + 2.5} cy={130 - (i % 3) * 8} rx="19" ry="13" />
          </g>
        ))}
        <g fill={a.near}>
          <rect x="166" y="126" width="8" height="74" /><rect x="226" y="126" width="8" height="74" />
          <path d="M152 118 L248 118 L244 126 L156 126 Z" /><rect x="162" y="134" width="76" height="6" />
        </g>
        <Figure x={200} y={200} h={44} fill={a.near} />
        <rect y="150" width="400" height="50" fill={"url(#haze" + uid + ")"} />
      </>)}

      {era === "sannin" && (<>
        {/* three who walked out of the same war and never agreed again */}
        <circle cx="200" cy="64" r="52" fill={"url(#sun" + uid + ")"} />
        <circle cx="200" cy="64" r="26" fill={a.sun} opacity=".9" />
        <circle cx="212" cy="58" r="26" fill={a.sky[1]} opacity=".85" />
        <path d="M0 148 L70 118 L128 142 L190 112 L252 144 L312 116 L400 146 L400 200 L0 200 Z" fill={a.far} />
        <path d="M0 200 L0 168 L400 156 L400 200 Z" fill={a.mid} />
        <Figure x={140} y={172} h={42} fill={a.near} cloak />
        <Figure x={200} y={168} h={48} fill={a.near} arm="out" />
        <Figure x={260} y={172} h={42} fill={a.near} cloak arm="raised" />
      </>)}

      {era === "third" && (<>
        {/* a bridge in the rain, which is where most of that war actually happened */}
        <path d="M0 150 L64 120 L120 146 L180 116 L244 148 L308 120 L400 150 L400 200 L0 200 Z" fill={a.far} />
        <g stroke={a.sun} strokeWidth="1" opacity=".28">
          {Array.from({ length: 26 }).map((_, i) => <line key={i} x1={i * 16} y1="-10" x2={i * 16 - 22} y2="210" />)}
        </g>
        <g fill={a.mid}>
          <rect x="0" y="148" width="400" height="7" />
          {[40, 120, 200, 280, 360].map((x) => <rect key={x} x={x} y="155" width="7" height="45" />)}
          <rect x="0" y="142" width="400" height="4" opacity=".7" />
        </g>
        <Figure x={150} y={148} h={38} fill={a.near} cloak />
        <Figure x={252} y={148} h={38} fill={a.near} cloak arm="out" />
        <rect y="150" width="400" height="50" fill={"url(#haze" + uid + ")"} />
      </>)}

      {era === "naruto" && (<>
        {/* the cliff above the village, and something enormous behind the hill */}
        <circle cx="86" cy="68" r="64" fill={"url(#sun" + uid + ")"} />
        <path d="M0 128 L70 100 L140 126 L210 96 L280 128 L350 104 L400 130 L400 200 L0 200 Z" fill={a.far} />
        <g fill={a.mid}>
          {[236, 276, 316, 356].map((x, i) => (
            <g key={x}>
              <rect x={x} y={112 + (i % 2) * 6} width="30" height="88" rx="3" />
              <circle cx={x + 15} cy={110 + (i % 2) * 6} r="9" />
            </g>
          ))}
        </g>
        <g fill={a.near}>
          {[30, 62, 94, 126, 158, 190].map((x, i) => <rect key={x} x={x} y={158 + (i % 3) * 6} width="22" height="42" rx="2" />)}
          <path d="M0 200 L0 176 L400 168 L400 200 Z" />
        </g>
        <Figure x={210} y={200} h={40} fill={a.near} arm="raised" />
      </>)}

      {era === "boruto" && (<>
        {/* the same village, taller, wired, and watched */}
        <circle cx="320" cy="56" r="50" fill={"url(#sun" + uid + ")"} />
        <path d="M0 140 L80 116 L150 140 L220 110 L300 142 L400 118 L400 200 L0 200 Z" fill={a.far} />
        <g fill={a.mid}>
          {[36, 78, 120, 168, 214, 262, 310, 356].map((x, i) => (
            <rect key={x} x={x} y={96 + ((i * 37) % 54)} width="26" height="110" rx="3" />
          ))}
        </g>
        <g fill={a.sun} opacity=".55">
          {[46, 130, 224, 320].map((x, i) => <rect key={x} x={x} y={110 + ((i * 29) % 40)} width="4" height="4" />)}
        </g>
        <path d="M0 200 L0 182 L400 174 L400 200 Z" fill={a.near} />
        <Figure x={196} y={182} h={38} fill={a.near} arm="out" />
      </>)}
      <rect y="120" width="400" height="80" fill={"url(#haze" + uid + ")"} />
    </svg>
  );
}

/* ---------- village crests ---------- */
export const CRESTS = {
  konoha: "M12 3c3 3.5 4.5 6.4 4.5 8.8 0 3-2 5.2-4.5 5.2s-4.5-2.2-4.5-5.2C7.5 9.4 9 6.5 12 3ZM12 9v11",
  suna:   "M6 3h12L6 21h12M6 3l6 7 6-7",
  kiri:   "M4 8h16M6 12h13M4 16h11M9 20h10",
  kumo:   "M6 15a3.6 3.6 0 0 1 .5-7.1A5 5 0 0 1 16 8.4 3.4 3.4 0 0 1 18 15ZM9 18l-1.5 3M13 18l-1.5 3M17 18l-1.5 3",
  iwa:    "M12 3 3 10l3.5 10h11L21 10ZM12 3v17M3 10h18",
  ame:    "M12 3s6 6.6 6 10.4A6 6 0 0 1 6 13.4C6 9.6 12 3 12 3Z",
  taki:   "M7 3v9a5 5 0 0 0 10 0V3M7 12c0 5 2 7 5 9 3-2 5-4 5-9",
  kusa:   "M12 21c0-7 3-11 8-13-1 8-4 11-8 13ZM12 21c0-7-3-11-8-13 1 8 4 11 8 13Z",
  uzu:    "M12 12a3 3 0 1 1 3 3c-3 0-5-2-5-5a6 6 0 0 1 11-3",
  yu:     "M8 4v5M12 3v6M16 4v5M5 12h14a7 7 0 0 1-14 0Z",
};

export function Crest({ vid, size = 22, color }) {
  const d = CRESTS[vid] || CRESTS.konoha;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {d.split("M").filter(Boolean).map((seg, i) => <path key={i} d={"M" + seg} />)}
    </svg>
  );
}

/* ---------- village scenery: the place you actually live ---------- */
export const VILLAGE_ART = {
  konoha: { sky: ["#0e2417", "#050a07"], sun: "#63b972", far: "#0a1a11", near: "#050c08", motif: "faces" },
  suna:   { sky: ["#33220c", "#0a0703"], sun: "#e0b45a", far: "#1d1408", near: "#0d0904", motif: "dunes" },
  kiri:   { sky: ["#0b1a22", "#04090c"], sun: "#7fb6cc", far: "#08131a", near: "#040a0d", motif: "mist" },
  kumo:   { sky: ["#181a30", "#05060c"], sun: "#8f9ee0", far: "#0f1120", near: "#07080f", motif: "peaks" },
  iwa:    { sky: ["#2a1f14", "#080604"], sun: "#c99a5c", far: "#18110a", near: "#0a0705", motif: "cliffs" },
  ame:    { sky: ["#101822", "#04070a"], sun: "#6f8ba8", far: "#0b111a", near: "#05080c", motif: "towers" },
  taki:   { sky: ["#0a2020", "#040c0c"], sun: "#4fd0c0", far: "#08181a", near: "#040c0d", motif: "mist" },
  kusa:   { sky: ["#16230e", "#060a04"], sun: "#8fcf5a", far: "#101c0a", near: "#080f05", motif: "dunes", veg: "grass" },
  oto:    { sky: ["#1c1226", "#07040c"], sun: "#b083e0", far: "#12091c", near: "#08050e", motif: "towers" },
  uzu:    { sky: ["#2a1210", "#0a0403"], sun: "#e07850", far: "#1a0c0a", near: "#0c0504", motif: "mist" },
  yu:     { sky: ["#241420", "#08040a"], sun: "#e0a0c0", far: "#180d16", near: "#0a060a", motif: "peaks" },
};

export function VillageArt({ vid, height = 260, dim, animated = true }) {
  const a = VILLAGE_ART[vid] || VILLAGE_ART.konoha;
  const uid = "v" + vid;
  const cls = (c) => (animated ? c : "");
  /* small drifting motes shared across every scene — leaves, sand, sparks, whatever the
     palette implies. kept cheap: transform + opacity only, ~6 of them, no layout thrash. */
  const motes = Array.from({ length: 7 }).map((_, i) => {
    const cx = 18 + ((i * 53) % 364);
    const cy = 150 + ((i * 37) % 60);
    const dur = 5 + (i % 4) * 1.6;
    const delay = -(i * 1.3);
    const mx = ((i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 6));
    return (
      <circle key={"m" + i} className={cls("v-mote")} cx={cx} cy={cy} r={.5 + (i % 3) * .22} fill={a.sun}
        style={{ opacity: 0, animationDuration: dur + "s", animationDelay: delay + "s", "--mx": mx + "px" }} />
    );
  });
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" style={{ width: "100%", height, display: "block", opacity: dim ? .5 : 1, overflow: "hidden" }}>
      <defs>
        <linearGradient id={"vs" + uid} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={a.sky[0]} /><stop offset="100%" stopColor={a.sky[1]} /></linearGradient>
        <radialGradient id={"vg" + uid} cx="50%" cy="50%"><stop offset="0%" stopColor={a.sun} stopOpacity=".55" /><stop offset="100%" stopColor={a.sun} stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="400" height="220" fill={"url(#vs" + uid + ")"} />
      <circle className={cls("v-sun")} cx="300" cy="66" r="72" fill={"url(#vg" + uid + ")"} />

      {a.motif === "faces" && (<>
        {/* two soft cloud bands drifting past the monument at different speeds */}
        <g className={cls("v-cloudA")} opacity=".22" fill={a.sky[0]}><ellipse cx="90" cy="58" rx="70" ry="14" /><ellipse cx="180" cy="44" rx="50" ry="10" /></g>
        <g className={cls("v-cloudB")} opacity=".16" fill={a.sky[0]}><ellipse cx="300" cy="36" rx="60" ry="11" /></g>
        {/* the cliff, and the faces cut into it */}
        <path d="M0 96 L400 82 L400 220 L0 220 Z" fill={a.far} />
        <path d="M0 96 L400 82 L400 96 L0 110 Z" fill={a.sun} opacity=".12" />
        {/* a slow beam of light sweeping across the carved faces */}
        <clipPath id={"faceclip" + uid}><path d="M0 96 L400 82 L400 220 L0 220 Z" /></clipPath>
        <g clipPath={"url(#faceclip" + uid + ")"}>
          <rect className={cls("v-sweep")} x="-60" y="70" width="90" height="160" fill={a.sun} opacity=".14" />
        </g>
        {[46, 122, 198, 274].map((x, i) => (
          <g key={x} opacity={.5 - i * 0.04} fill={a.near}>
            <ellipse cx={x} cy={128 - i * 2} rx="30" ry="34" />
            <rect x={x - 30} y={150 - i * 2} width="60" height="16" />
            <ellipse cx={x - 11} cy={124 - i * 2} rx="4" ry="3" fill={a.sun} opacity=".35" />
            <ellipse cx={x + 11} cy={124 - i * 2} rx="4" ry="3" fill={a.sun} opacity=".35" />
            <rect x={x - 26} y={104 - i * 2} width="52" height="9" rx="3" fill={a.sun} opacity=".18" />
          </g>
        ))}
        {/* rooftops below, a handful of windows lit and flickering */}
        <g fill={a.near}>
          {[10, 44, 78, 112, 150, 190, 230, 268, 306, 344, 376].map((x, i) => (
            <g key={x}><rect x={x} y={182 + (i % 3) * 5} width="26" height="40" rx="2" />
              <circle className={i % 3 === 0 ? cls("v-twinkle") : ""} style={i % 3 === 0 ? { animationDelay: (i * 0.35) + "s" } : undefined}
                cx={x + 13} cy={180 + (i % 3) * 5} r="8" opacity=".8" fill={i % 3 === 0 ? a.sun : a.near} /></g>
          ))}
        </g>
        <g stroke={a.sun} strokeWidth="1" opacity=".25">{[70, 160, 250, 330].map((x) => <line key={x} x1={x} y1="196" x2={x} y2="220" />)}</g>
        {motes}
      </>)}

      {a.motif === "dunes" && (<>
        <g className={cls("v-cloudA")} opacity=".14" fill={a.sky[0]}><ellipse cx="140" cy="40" rx="90" ry="9" /></g>
        <path className={cls("v-shimmer")} d="M0 140 Q80 108 160 138 T400 128 L400 220 L0 220 Z" fill={a.far} />
        <path d="M0 172 Q100 148 200 176 T400 166 L400 220 L0 220 Z" fill={a.near} />
        <g fill={a.near}>{[60, 96, 132, 300, 340].map((x, i) => a.veg === "grass"
          ? <rect key={x} x={x} y={140 - (i % 3) * 10} width="6" height="70" rx="3" transform={"rotate(" + ((i % 2 === 0 ? 1 : -1) * 6) + " " + (x + 3) + " 210)"} />
          : <rect key={x} x={x} y={132 - (i % 3) * 8} width="22" height="60" rx="11" />)}</g>
        {a.veg !== "grass" && <path d="M186 190 L186 120 Q200 104 214 120 L214 190 Z" fill={a.near} />}
        {/* low sand haze drifting across the dunes */}
        <rect className={cls("v-cloudB")} y="150" width="400" height="18" fill={a.sun} opacity=".07" />
        {motes}
      </>)}

      {a.motif === "mist" && (<>
        <path d="M0 130 L60 104 L120 132 L180 100 L240 134 L300 106 L360 136 L400 118 L400 220 L0 220 Z" fill={a.far} />
        {/* fog bands drifting opposite directions past each other — real parallax */}
        {[150, 168, 186, 204].map((y, i) => (
          <rect key={y} className={cls(i % 2 === 0 ? "v-cloudA" : "v-cloudB")} y={y} width="400" height="7" fill={a.sun} opacity={.10 - i * 0.02} />
        ))}
        <g fill={a.near}>{[40, 96, 152, 250, 320].map((x, i) => <rect key={x} x={x} y={150 + (i % 2) * 10} width="30" height="70" rx="3" />)}</g>
        <rect y="120" width="400" height="100" fill={a.sun} opacity=".07" />
        {/* sparks of light on the water */}
        {[70, 130, 210, 280, 340].map((x, i) => (
          <circle key={x} className={cls("v-twinkle")} style={{ animationDelay: (i * 0.5) + "s" }} cx={x} cy={196 + (i % 2) * 6} r="1.6" fill={a.sun} opacity=".6" />
        ))}
        {motes}
      </>)}

      {a.motif === "peaks" && (<>
        {/* a sea of cloud drifting through the mountains */}
        <g className={cls("v-cloudA")} opacity=".24" fill={a.sky[0]}><ellipse cx="80" cy="118" rx="90" ry="12" /><ellipse cx="230" cy="128" rx="70" ry="10" /></g>
        <g className={cls("v-cloudB")} opacity=".18" fill={a.sky[0]}><ellipse cx="330" cy="110" rx="60" ry="9" /></g>
        <path d="M0 150 L70 70 L120 132 L190 54 L260 138 L330 84 L400 150 L400 220 L0 220 Z" fill={a.far} />
        <path d="M190 54 L215 86 L165 86 Z" fill={a.sun} opacity=".35" />
        <path d="M70 70 L92 100 L48 100 Z" fill={a.sun} opacity=".28" />
        <g fill={a.near}>{[110, 150, 230, 270].map((x, i) => <rect key={x} x={x} y={146 + (i % 2) * 12} width="24" height="74" rx="3" />)}</g>
        {/* distant stars, and the odd flash of lightning through the storm clouds */}
        <g stroke={a.sun} strokeWidth="1" opacity=".3">{[0, 1, 2].map((i) => <line key={i} x1={60 + i * 120} y1="30" x2={90 + i * 120} y2="52" />)}</g>
        {[30, 90, 150, 250, 310, 360].map((x, i) => (
          <circle key={x} className={cls("v-twinkle")} style={{ animationDelay: (i * 0.6) + "s" }} cx={x} cy={20 + (i % 3) * 10} r="1.2" fill="#fff" opacity=".7" />
        ))}
        <rect className={cls("v-flicker")} width="400" height="150" fill="#dfe6ff" opacity="0" />
        {motes}
      </>)}

      {a.motif === "cliffs" && (<>
        <path d="M0 120 L110 96 L110 220 L0 220 Z" fill={a.far} />
        <path d="M400 112 L290 88 L290 220 L400 220 Z" fill={a.far} />
        <path d="M110 150 L290 150 L290 220 L110 220 Z" fill={a.near} />
        <g fill={a.near}>{[130, 170, 210, 250].map((x, i) => <rect key={x} x={x} y={158 + (i % 2) * 8} width="26" height="62" rx="2" />)}</g>
        <g stroke={a.sun} strokeWidth="1.2" opacity=".22">{[128, 168, 208, 248, 288].map((y, i) => <line key={y} x1="110" y1={y} x2="290" y2={y - 4} />)}</g>
        {/* dust drifting through the canyon gap, and a ray of light down it */}
        <clipPath id={"canyonclip" + uid}><path d="M110 96 L290 88 L290 220 L110 220 Z" /></clipPath>
        <g clipPath={"url(#canyonclip" + uid + ")"}>
          <rect className={cls("v-sweep")} x="60" y="80" width="60" height="150" fill={a.sun} opacity=".16" />
        </g>
        {motes}
      </>)}

      {a.motif === "towers" && (<>
        {/* rain, streaking — the same grid, just given motion */}
        <g className={cls("v-rain")} stroke={a.sun} strokeWidth="1" opacity=".26">{Array.from({ length: 30 }).map((_, i) => <line key={i} x1={i * 14} y1="0" x2={i * 14 - 20} y2="220" />)}</g>
        <g fill={a.far}>{[30, 74, 118, 168, 214, 260, 308, 356].map((x, i) => <rect key={x} x={x} y={70 + ((i * 31) % 70)} width="30" height="150" rx="2" />)}</g>
        <g fill={a.sun} opacity=".4">
          {[40, 128, 224, 318].map((x, i) => (
            <rect key={x} className={cls("v-twinkle")} style={{ animationDelay: (i * 0.45) + "s" }} x={x} y={90 + ((i * 27) % 50)} width="4" height="4" />
          ))}
        </g>
        {/* lightning behind the towers, rare and brief */}
        <rect className={cls("v-flicker")} width="400" height="220" fill="#dfe6ff" opacity="0" style={{ animationDelay: "3.2s" }} />
        {motes}
      </>)}
      <rect y="130" width="400" height="90" fill="url(#none)" />
    </svg>
  );
}


export function Icon({ name, size = 18, color = "currentColor", w = 1.6, style }) {
  const d = ICONS[name] || ICONS.records;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden style={style}
      stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      {d.split("M").filter(Boolean).map((seg, i) => <path key={i} d={"M" + seg} />)}
    </svg>
  );
}


export function Bar({ v, max, col, h = 6 }) {
  const pct = cl((v / max) * 100);
  return (
    <div style={{ background: THEME.light ? "rgba(0,0,0,.14)" : "#0b0e13", height: h, borderRadius: 99, overflow: "hidden",
      boxShadow: THEME.flat ? "none" : "inset 0 1px 2px rgba(0,0,0,.5)" }}>
      <div className="sl-statbar" style={{ width: pct + "%", height: "100%", borderRadius: 99,
        background: THEME.flat ? col : "linear-gradient(90deg," + col + "cc," + col + ")",
        boxShadow: THEME.flat ? "none" : "0 0 10px " + col + "66",
        transition: "width .4s cubic-bezier(.2,.8,.3,1)" }} />
    </div>
  );
}

export function Chip({ children, col }) {
  return <span className="sl-pop" style={{ background: T.panel2, border: "1px solid " + (col ? col + "66" : T.line), color: col || T.soft, padding: "3px 8px", borderRadius: 99, fontSize: 12, whiteSpace: "nowrap" }}>{children}</span>;
}

/* the hand-seal panel. no clock: the technique always takes the same seals, and you form
   them one by one from the twelve. while you are still learning it you read them off the
   scroll; once you have cast it cleanly twice you can form it from memory, and a clean
   sequence from memory hits harder. a wrong seal still costs the cast some strength. */
export const SEAL_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="];
