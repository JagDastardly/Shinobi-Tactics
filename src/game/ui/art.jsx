/* Icons, era art, crests, village scenery */
import "../clans/founding.js"; /* load order: keep this line first */
import { AGES, AgePicture } from "./agePicture.jsx";
import { carvedOf } from "./mountain.js";
import { cityOn } from "../core/building.js";
import { PlacePicture, TownPicture } from "./places.jsx";
import { builtOf } from "../core/building.js";
import React from "react";
import { T, THEME } from "../core/theme.js";
import { MARKS, markPath } from "../data/marks.js";
import { cl } from "../core/helpers.js";


/* ============================ SHARED UI PIECES ============================ */
/* getters, so spreading {...card} reads the CURRENT theme rather than the one that
   happened to be loaded when the module was evaluated */
export const card = {
  get background() { return T.panel; },
  get border() { return "1px solid " + T.line; },
  get color() { return T.text; },
  borderRadius: "var(--rad, 10px)",
};

/* text that sits ON an accent color — dark ink on light themes, near-black on dark ones */
export const ON = () => (THEME.light ? "#f6f0e0" : "#08090d");

/* glass: layered translucent panel material used across the play screen */
export const glass = (key) => {
  /* the new front: a flat card with a rule around it. Nothing on a page throws a shadow */
  if (THEME.own) return { background: T.panel, border: "1px solid " + T.line, borderRadius: "var(--rad, 12px)" };
  if (THEME.light) {
    /* ink on paper: opaque card, warm border, soft drop — no white-on-white wash */
    return {
      background: "linear-gradient(158deg, " + T.ink + " 0%, " + T.panel + " 100%)",
      border: "1px solid " + T.line,
      boxShadow: "0 1px 0 rgba(255,255,255,.6) inset, 0 6px 18px " + T.shadow + (key ? ", 0 0 26px " + key + "22" : ""),
      borderRadius: "var(--rad, 14px)",
    };
  }
  if (THEME.flat) {
    return { background: T.panel, border: "1px solid " + T.line, borderRadius: "var(--rad, 12px)" };
  }
  return {
    background: "linear-gradient(158deg, rgba(255,255,255,.055) 0%, rgba(255,255,255,.018) 30%, rgba(0,0,0,.30) 100%)",
    border: "1px solid rgba(255,255,255,.09)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,.10), inset 0 -1px 0 rgba(0,0,0,.5), 0 10px 30px rgba(0,0,0,.45)" + (key ? ", 0 0 44px " + key + "18" : ""),
    borderRadius: "var(--rad, 16px)",
    backdropFilter: "blur(10px)",
  };
};


/* ---------- iconography: drawn, not typed ---------- */
export const ICONS = {
  hospital: "M5 21V6h14v15M9.5 21v-4h5v4M12 8.5v5.5M9.2 11.2h5.6",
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

/* ---------- the six ages: ui/ages.js ---------- */
export function EraArt({ era: e0, height = 190, dim, under, fade, next, onNext }) { const era = e0 === "boruto" && !cityOn() ? "naruto" : e0; return <div style={{ height, width: "100%", opacity: dim ? 0.5 : 1 }}><AgePicture age={AGES[era] ? era : "naruto"} under={under} fade={fade} next={next} onNext={onNext} /></div>; }

/* ---------- village marks: the same shapes as on the headbands in the pictures, see data/marks.js ---------- */
export function Mark({ band, color }) { const M = MARKS[band]; return M ? <g fill="none" stroke={color} strokeWidth={M.w} strokeLinecap="round" strokeLinejoin="round">{(M.l || []).map((l, i) => <path key={i} d={markPath(l)} />)}{(M.f || []).map((l, i) => <path key={"f" + i} d={markPath(l) + "Z"} fill={color} stroke="none" />)}</g> : null; }
export function Crest({ vid, size = 22, color }) { return <svg width={size} height={size} viewBox="-1.2 -1.2 2.4 2.4" aria-hidden><Mark band={vid} color={color} /></svg>; }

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
  yuki:   { sky: ["#1c2a38", "#060a10"], sun: "#cfe0ee", far: "#121c28", near: "#070b11", motif: "peaks" },
  yu:     { sky: ["#241420", "#08040a"], sun: "#e0a0c0", far: "#180d16", near: "#0a060a", motif: "peaks" },
};

/* a village seen from the road in: the same paper as everything else. c: whose life it is, so that the mountain over
   Konohagakure has the right faces on it */
export function VillageArt({ vid, height = 190, c }) { const built = builtOf(c, vid); return <div style={{ height, width: "100%" }}><TownPicture built={built} faces={built.middle === "faces" ? carvedOf(c) : undefined} /></div>; }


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
