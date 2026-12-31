/* Themes, era skins and type */
import { tintOf } from "../next/papers.js";


/* ============================ THEME ============================ */
/* ---------- themes: the palette is swappable at runtime ---------- */
export const THEMES = [
  { id: "deep", n: "Deep Field", d: "The current one. Layered glass over near-black, era light bleeding through.", flat: false,
    p: { bg: "#05060a", ink: "#0b0e14", panel: "#11151d", panel2: "#171d27", line: "#232b38",
         text: "#f0ece2", dim: "#8d97a7", soft: "#b3bcc9", gold: "#e2b24a", blood: "#d9503f",
         good: "#6cc47c", bad: "#e06a55", epic: "#bd88ec", ck: "#4f97e0",
         s0: "rgba(255,255,255,.030)", s1: "rgba(255,255,255,.055)", s2: "rgba(255,255,255,.085)",
         edge: "rgba(255,255,255,.10)", edgeHi: "rgba(255,255,255,.20)", shadow: "rgba(0,0,0,.55)" } },
  { id: "classic", n: "Classic", d: "The original flat build. No glass, no lift, no bloom: just panels and rules.", flat: true,
    p: { bg: "#07080c", ink: "#0d1015", panel: "#12161d", panel2: "#181d26", line: "#242b36",
         text: "#ece8de", dim: "#8a94a4", soft: "#adb6c3", gold: "#d9a441", blood: "#d04a3a",
         good: "#63b972", bad: "#d8624f", epic: "#b47fe0", ck: "#4a8fd6",
         s0: "rgba(255,255,255,.02)", s1: "rgba(255,255,255,.03)", s2: "rgba(255,255,255,.04)",
         edge: "rgba(255,255,255,.06)", edgeHi: "rgba(255,255,255,.08)", shadow: "rgba(0,0,0,.35)" } },
  { id: "scroll", n: "Old Scroll", d: "Ink on aged paper. Dark text, warm card stock, nothing translucent.", flat: false, light: true,
    p: { bg: "#ddd2b6", ink: "#f6f0e0", panel: "#f2ecda", panel2: "#e9e0c8", line: "#b3a17c",
         text: "#161009", dim: "#5f5540", soft: "#33291b", gold: "#6f4a0f", blood: "#7d2418",
         good: "#2f5a2b", bad: "#8a3320", epic: "#553a70", ck: "#1f4a6d",
         s0: "rgba(0,0,0,.030)", s1: "rgba(0,0,0,.050)", s2: "rgba(0,0,0,.075)",
         edge: "rgba(0,0,0,.18)", edgeHi: "rgba(255,255,255,.70)", shadow: "rgba(90,70,40,.25)" } },
  { id: "paper", n: "Paper", d: "The paper of the new front.", flat: true, light: true, own: true,
    p: { bg: "#e9dfc8", ink: "#fcf8ee", panel: "#f4ecda", panel2: "#ebe1c9", line: "#cdbd99",
         text: "#241f2c", dim: "#6a5f55", soft: "#43394a", gold: "#87560c", blood: "#a8321f",
         good: "#2c6a3c", bad: "#a5382a", epic: "#5b3d86", ck: "#28558a",
         s0: "rgba(80,60,20,.035)", s1: "rgba(80,60,20,.055)", s2: "rgba(80,60,20,.08)",
         edge: "rgba(60,40,10,.16)", edgeHi: "rgba(255,255,255,.7)", shadow: "rgba(60,40,20,.25)" } },
  { id: "rice", n: "Rice Paper", d: "The paper of the Long Scroll.", flat: true, light: true, own: true, key: "#b5301f", key2: "#2f5d4a",
    p: { bg: "#e9e6d2", ink: "#fbf9f0", panel: "#f3f1e2", panel2: "#e9e7d3", line: "#cbc9ac", text: "#1d2621", dim: "#56635a", soft: "#37453c", gold: "#7d5a12", blood: "#b5301f", good: "#256b3f", bad: "#a83224", epic: "#5a3f86", ck: "#25608a", s0: "rgba(80,70,30,.03)", s1: "rgba(80,70,30,.05)", s2: "rgba(80,70,30,.08)", edge: "rgba(80,70,30,.18)", edgeHi: "rgba(255,255,255,.7)", shadow: "rgba(40,40,20,.25)" } },
  { id: "lamp", n: "By Night", d: "Dark paper, for tired eyes.", flat: true, own: true, key: "#e27058", key2: "#9ccfb4",
    p: { bg: "#1a211f", ink: "#161c1a", panel: "#2a3431", panel2: "#33403c", line: "#48554f", text: "#edeee4", dim: "#a5afa2", soft: "#cdd3c6", gold: "#e6bd69", blood: "#e27058", good: "#8fd3a0", bad: "#ee8a74", epic: "#c6a8ec", ck: "#8fc3f0", s0: "rgba(255,255,255,.03)", s1: "rgba(255,255,255,.055)", s2: "rgba(255,255,255,.09)", edge: "rgba(255,255,255,.12)", edgeHi: "rgba(255,255,255,.2)", shadow: "rgba(0,0,0,.45)" } },  { id: "blood", n: "Blood Moon", d: "For a life that has gone a certain way. Red light, hard edges.", flat: false,
    p: { bg: "#0a0406", ink: "#12070a", panel: "#1a0a0e", panel2: "#230d13", line: "#3a161d",
         text: "#f4e7e4", dim: "#b08a8f", soft: "#d0b2b2", gold: "#d98a3a", blood: "#e2402c",
         good: "#7fb06a", bad: "#ff5a45", epic: "#c471e8", ck: "#5c86c4",
         s0: "rgba(255,120,110,.035)", s1: "rgba(255,120,110,.06)", s2: "rgba(255,120,110,.09)",
         edge: "rgba(255,150,140,.14)", edgeHi: "rgba(255,190,180,.24)", shadow: "rgba(0,0,0,.65)" } },
  { id: "mist", n: "Cold Mist", d: "Gray water and steel. Kirigakure weather, permanently.", flat: false,
    p: { bg: "#070b0e", ink: "#0c1319", panel: "#111b22", panel2: "#16242d", line: "#22343f",
         text: "#e8f0f4", dim: "#7d94a1", soft: "#a8bcc7", gold: "#9fc6d8", blood: "#c25a4a",
         good: "#68b8a4", bad: "#d97a63", epic: "#96a8e0", ck: "#5fb6d8",
         s0: "rgba(180,220,240,.035)", s1: "rgba(180,220,240,.06)", s2: "rgba(180,220,240,.09)",
         edge: "rgba(190,225,245,.13)", edgeHi: "rgba(220,240,255,.24)", shadow: "rgba(0,0,0,.55)" } },
  { id: "high", n: "High Contrast", d: "Maximum legibility. Bigger type, brighter edges, no ambience.", flat: true,
    p: { bg: "#000000", ink: "#0a0a0a", panel: "#151515", panel2: "#1e1e1e", line: "#3a3a3a",
         text: "#ffffff", dim: "#9a9a9a", soft: "#d4d4d4", gold: "#ffc83d", blood: "#ff4a35",
         good: "#4ee06a", bad: "#ff6a52", epic: "#cf8dff", ck: "#4aa6ff",
         s0: "rgba(255,255,255,.05)", s1: "rgba(255,255,255,.08)", s2: "rgba(255,255,255,.12)",
         edge: "rgba(255,255,255,.24)", edgeHi: "rgba(255,255,255,.40)", shadow: "rgba(0,0,0,.8)" } },
];

export const T = { ...THEMES[0].p };

export let THEME = THEMES[0];

export function applyTheme(id) {
  const th = THEMES.find((x) => x.id === id) || THEMES[0];
  THEME = th;
  Object.assign(T, th.p); /* the paper of the day can be another one (next/papers.js) */ if (th.id === "rice") { const t = tintOf(); if (t) Object.assign(T, t); }
  return th;
}


/* fluid sizing: one scale that holds together from a 360px phone to a 4K monitor */
export const FS = (min, max, vw) => "clamp(" + min + "px," + (vw || 1.1) + "vw," + max + "px)";

/* each age of the world carries its own light. the whole interface shifts with the era you are living in. */
export const ERA_SKIN = {
  warring:  { key: "#c1442f", key2: "#7a1f18", glow: "rgba(193,68,47,.20)",  label: "WARRING STATES", mark: "\u2694" },
  founding: { key: "#4e9e6a", key2: "#1d4a33", glow: "rgba(78,158,106,.18)", label: "THE FOUNDING",   mark: "\u26E9" },
  sannin:   { key: "#d9a441", key2: "#6d4d17", glow: "rgba(217,164,65,.18)", label: "THE SANNIN",     mark: "\u2618" },
  third:    { key: "#5b8fc9", key2: "#1f3c5c", glow: "rgba(91,143,201,.18)", label: "THE THIRD WAR",  mark: "\u2726" },
  naruto:   { key: "#e08a3c", key2: "#7a4415", glow: "rgba(224,138,60,.20)", label: "THE LEAF",       mark: "\u268A" },
  boruto:   { key: "#9b7fe0", key2: "#452f78", glow: "rgba(155,127,224,.18)",mark: "\u25C8", label: "THE NEW ERA" },
};

/* an era accent that is legible on the current theme — the founding green that reads
   on near-black is a smear on paper, so light themes get a darkened version */
export const skinFor = (era) => {
  const base = ERA_SKIN[era] || ERA_SKIN.naruto;
  if (THEME.own) return { ...base, key: THEME.key || "#b23a26", key2: THEME.key2 || "#2b3a74", glow: "rgba(0,0,0,.05)" };
  if (!THEME.light) return base;
  const dark = (hex, amt) => {
    const h = hex.replace("#", "");
    const c2 = [0, 2, 4].map((i) => Math.max(0, Math.round(parseInt(h.slice(i, i + 2), 16) * amt)));
    return "#" + c2.map((x) => x.toString(16).padStart(2, "0")).join("");
  };
  return { ...base, key: dark(base.key, 0.55), key2: dark(base.key2 || base.key, 0.5), glow: dark(base.key, 0.4) + "22" };
};

/* the shared UI pieces read the live era skin from here so every panel lights the same way */
export let SKIN = ERA_SKIN.naruto;

export const setSkin = (c) => { SKIN = skinFor(c && c.era); return SKIN; };

export const UI = "'Trebuchet MS','Segoe UI',system-ui,sans-serif";

export const SERIF = "var(--serif, Georgia),'Times New Roman',serif";

/* pictures that are drawn for a dark page and also have to work on a light one: the round plate behind an icon, the soft edge behind a name, and what is written on gold */
export const plate = () => (THEME.light ? "#fbf5e6" : "#141a28"), halo = () => (THEME.light ? "#f6efdc" : "#0a0d16"), onGold = () => (THEME.light ? "#fdf7e8" : "#0b0d14");
/* a color as it is if it can be read on this page, and darker or lighter if it cannot. For every color that comes from the data and is used for words */
export const readable = (c) => { if (typeof c !== "string" || !/^#[0-9a-f]{6}/i.test(c)) return c; const n = parseInt(c.slice(1, 7), 16), f = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }, l = 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); return THEME.light ? (l > 0.2 ? inkOf(c) : c) : l < 0.1 ? "color-mix(in srgb, " + c + " 50%, #f0ece2)" : c; };
/* a color that was chosen for a dark page, made dark enough to read on a light one */
export const inkOf = (c) => (THEME.light ? "color-mix(in srgb, " + c + " 52%, #1c120a)" : THEME.id === "lamp" ? "color-mix(in srgb, " + c + " 66%, #ffffff)" : c);
