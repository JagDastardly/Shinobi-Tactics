/* The sounds of the paper. No files: each one is made of a little noise, which is paper, and a short knock, which is wood.
     sound("learn")      play one now. During a click it takes the place of the ordinary tap. sound("skill", 3): the third of a row
     entered(modal)      another page has opened: what it is made of decides how that sounds. null: back again
     heard(a, b)         a life before and after a change: which sound belongs to that, or null
     listen()            taps for everything that can be pressed, once for the whole page
     setSound(0..3)      off, quiet, normal, louder. Kept with the person who plays, not with a life
   Rules, from what sound designers say about menus and from what large games do:
   - one general sound for nearly everything, short and soft, so that the hundredth is still pleasant. Only what matters has its own: a skill, a technique that grows, money, a page of another kind
   - never the same one twice. Each has several takes that are dealt like cards, and none comes back before the others have been heard
   - whoever presses a lot hears less: it becomes softer the longer it goes on, and after a few quiet seconds it is as before
   - it comes from the side where you have pressed, but only a little
   - up means yes or forward, down means back, a dull knock means no. Nothing happens when the mouse only passes over
   A page of a new kind: one line in PLACE. A new sound: one line in PLAY. More about it: docs/SOUND.md */
import { levelOf } from "../core/practice.js";

const KEY = "shinobiLife.sound.v1", LOUD = [0, 0.36, 0.72, 1.25];
export const LEVELS = ["Off", "Quiet", "Normal", "Louder"];
let level = (() => { try { const v = JSON.parse(localStorage.getItem(KEY)); return typeof v === "number" && v >= 0 && v <= 3 ? v : 2; } catch (e) { return 2; } })();
let ctx = null, out = null, paper = null, last = 0, quick = 0, claimed = 0, force = 1, side = 0, tired = 0;
export const soundLevel = () => level;
export function setSound(n) { level = Math.max(0, Math.min(3, Math.round(n) || 0)); try { localStorage.setItem(KEY, String(level)); } catch (e) { /* for this visit only */ } if (out) out.gain.value = LOUD[level]; }

/* browsers allow sound only after somebody has pressed something, so this is made with the first click */
function ready() {
  if (!level) return null; const C = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext); if (!C) return null;
  try {
    if (!ctx) {
      ctx = new C(); out = ctx.createGain(); out.gain.value = LOUD[level]; const soft = ctx.createBiquadFilter(); soft.type = "lowpass"; soft.frequency.value = 5200; const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -18; lim.ratio.value = 6; out.connect(soft); soft.connect(lim); lim.connect(ctx.destination);
      /* two seconds of noise, a little darker than white, so that it sounds like paper and not like a radio */
      paper = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = paper.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * 0.72 + (Math.random() * 2 - 1) * 0.28; d[i] = b * 2.4; }
    }
    if (ctx.state === "suspended") ctx.resume(); return ctx;
  } catch (e) { return null; }
}
/* for a sound that goes on as long as somebody holds something, and is not one of the short ones (ui/scrape.js) */ export const air = () => (ready() ? { ctx, out, noise: paper } : null);
const vary = (x, k) => x * (1 + (Math.random() * 2 - 1) * k);
/* takes are dealt like cards: 0 to n - 1, and the last one of a round is never the first of the next */
const decks = {};
export function deal(k, n) { let d = decks[k]; if (!d || !d.l.length) { const l = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } if (d && l[l.length - 1] === d.was && n > 1) l.reverse(); d = decks[k] = { l, was: d ? d.was : -1 }; } d.was = d.l.pop(); return d.was; }
const to = (g) => { if (ctx.createStereoPanner && side) { const p = ctx.createStereoPanner(); p.pan.value = side; g.connect(p); p.connect(out); } else g.connect(out); };
/* paper: from one brightness to another. d: how long, v: how loud, at: when */
function rustle(at, d, from, till, v, q) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at; s.buffer = paper; f.type = "bandpass"; f.Q.value = q || 0.8; f.frequency.setValueAtTime(vary(from, 0.12), t); f.frequency.exponentialRampToValueAtTime(vary(till, 0.12), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * force, t + Math.min(0.006, d * 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); to(g); s.start(t, Math.random() * 1.6, d + 0.02); }
/* air that comes, passes and goes. lo, hi: how dark it is far away, and how bright when it is close. a, b: from which side to which, -1 to 1 */
function breeze(at, d, lo, hi, v, a, b) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at, m = t + d * 0.46, e = t + d; s.buffer = paper; s.loop = true; f.type = "bandpass"; f.Q.value = 0.65; f.frequency.setValueAtTime(lo, t); f.frequency.exponentialRampToValueAtTime(hi, m); f.frequency.exponentialRampToValueAtTime(lo * 0.8, e); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * force), m); g.gain.exponentialRampToValueAtTime(0.0001, e); s.connect(f); f.connect(g); if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.setValueAtTime(a, t); p.pan.linearRampToValueAtTime(b, e); g.connect(p); p.connect(out); } else g.connect(out); s.start(t, Math.random()); s.stop(e + 0.05); }
/* a tone that drops a little and is gone at once */
function knock(at, hz, d, v, drop, kind) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = kind || "sine"; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * (drop || 0.8), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * force, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); to(g); o.start(t); o.stop(t + d + 0.02); }
/* a piece of wood: three tones that do not belong together, the higher the shorter. size: 1 is a small box */
function wood(at, hz, d, v) { [[1, 1, 1], [2.57, 0.34, 0.55], [4.3, 0.13, 0.3]].forEach(([m, k, l]) => knock(at, hz * m, d * l, v * k, 0.93)); }
/* a plucked string, for the moments that count. With a second, higher one, so that it does not sound like a telephone */
function pluck(at, hz, d, v) { knock(at, hz, d, v, 0.995, "triangle"); knock(at, hz * 2.01, d * 0.45, v * 0.35, 0.99); rustle(at, 0.012, 1800, 900, v * 0.7); }
/* a small bowl of bronze. Two tones that are nearly the same make it swing, and the higher ones are gone first. That is what makes it ring */
function bowl(at, hz, d, v) { [[1, 1, 1], [1.0035, 0.75, 0.96], [2.71, 0.42, 0.5], [2.724, 0.25, 0.46], [5.15, 0.16, 0.24]].forEach(([m, k, l]) => knock(at, hz * m, d * l, v * k, 1)); rustle(at, 0.008, 3200, 2400, v * 0.3); }
/* notes of a Japanese scale: D, E flat, G, A, B flat */
const D = 293.7, N = { d: D, e: D * 1.059, g: D * 1.335, a: D * 1.498, b: D * 1.587, D: D * 2, G: D * 2.67 }, ROW = [N.d, N.e, N.g, N.a, N.b, N.D, N.D * 1.059, N.G];

/* the takes of the general tap: wood of slightly different sizes, on slightly different paper */
const TAPS = [[205, 0.036, 1900], [221, 0.034, 1700], [193, 0.04, 2100], [212, 0.03, 1500], [232, 0.032, 2000], [186, 0.042, 1650]];
/* v: how loud the ordinary ones are now. x: what sound() was given */
const PLAY = {
  tap: (v) => { const [hz, d, p] = TAPS[deal("tap", TAPS.length)]; rustle(0, 0.02, p, p * 0.6, 0.4 * v); wood(0, vary(hz, 0.025), d, 0.36 * v); },
  pick: (v) => { const k = deal("pick", 4); rustle(0, 0.014, 2300 + k * 160, 1700, 0.28 * v); wood(0, vary([318, 336, 302, 350][k], 0.02), 0.026, 0.27 * v); },
  page: (v) => { const k = deal("page", 4); rustle(0, 0.075 + k * 0.008, 800 + k * 70, 2100, 0.36 * v, 0.6); wood(0.004, vary(178, 0.05), 0.026, 0.14 * v); },
  open: (v) => { deal("open", 3); rustle(0, 0.07, 700, 1700, 0.34 * v, 0.6); wood(0, vary(196, 0.05), 0.04, 0.24 * v); },
  back: (v) => { const k = deal("back", 3); rustle(0, 0.055, 1700 - k * 120, 700, 0.32 * v, 0.6); knock(0, vary(190, 0.05), 0.05, 0.28 * v, 0.68); },
  no: () => { knock(0, vary(118, 0.04), 0.075, 0.5, 0.78); rustle(0, 0.03, 500, 300, 0.26); },
  /* pages of another kind. The rest of the game is paper */
  door: () => { rustle(0, 0.13, 420, 780, 0.17, 0.9); rustle(0.03, 0.1, 900, 600, 0.08, 1.4); wood(0.12, vary(156, 0.04), 0.05, 0.24); },
  map: () => { rustle(0, 0.09, 600, 1500, 0.24, 0.5); rustle(0.07, 0.12, 900, 2300, 0.2, 0.5); wood(0.17, vary(168, 0.04), 0.03, 0.14); },
  cloth: () => { rustle(0, 0.11, 520, 900, 0.34, 0.5); rustle(0.05, 0.08, 1200, 700, 0.14, 0.6); },
  iron: () => { rustle(0, 0.04, 900, 600, 0.22); [2640, 3910].forEach((hz, i) => knock(0.012, vary(hz, 0.02), 0.07 - i * 0.02, 0.055 - i * 0.02, 0.998)); wood(0, 210, 0.03, 0.2); },
  coin: () => { rustle(0, 0.03, 1400, 900, 0.22); [0, 0.045].forEach((t, i) => knock(t, vary(i ? 2093 : 1865, 0.015), 0.06, 0.1, 0.998, "triangle")); },
  string: () => { rustle(0, 0.05, 800, 1500, 0.24, 0.6); knock(0.01, vary(N.d / 2, 0.004), 0.3, 0.17, 0.997, "triangle"); },
  dark: () => { rustle(0, 0.1, 500, 300, 0.3, 0.6); knock(0, vary(92, 0.03), 0.16, 0.42, 0.7); },
  /* a step of a skill tree: a soft string, higher for what is farther out */
  skill: (v, n) => { const hz = ROW[Math.max(0, Math.min(ROW.length - 1, Math.round(n) || 0))]; rustle(0, 0.018, 1900, 1200, 0.2 * v); knock(0, vary(hz, 0.002), 0.2, 0.17 * v, 0.997, "triangle"); knock(0, hz * 2.003, 0.08, 0.05 * v, 0.998); },
  /* a seal on a decision */
  seal: () => { knock(0, vary(132, 0.04), 0.07, 0.46, 0.72); rustle(0, 0.035, 900, 500, 0.3); rustle(0.07, 0.03, 1500, 1100, 0.1); },
  buy: () => { rustle(0, 0.03, 1500, 900, 0.32); [[0.02, 1760], [0.075, 2093]].forEach(([t, hz]) => { knock(t, vary(hz, 0.012), 0.11, 0.11, 0.998, "triangle"); knock(t, vary(hz * 1.51, 0.012), 0.05, 0.04, 0.998); }); },
  gain: () => { rustle(0, 0.03, 1300, 1900, 0.26); pluck(0.015, N.a, 0.16, 0.17); },
  learn: () => { wood(0, 160, 0.05, 0.36); rustle(0, 0.05, 900, 1900, 0.3); [[N.d, N.g, N.a], [N.g, N.a, N.D], [N.d, N.a, N.D]][deal("learn", 3)].forEach((hz, i) => pluck(0.05 + i * 0.075, hz, 0.34, 0.22)); bowl(0.21, N.D * 1.498, 0.9, 0.07); },
  /* a technique has grown: struck once, and it rings */
  ring: () => { const r = [N.a, N.g, N.b][deal("ring", 3)]; wood(0, 175, 0.05, 0.34); bowl(0.02, r * 2, 1.5, 0.2); pluck(0.02, r, 0.4, 0.16); bowl(0.15, r * 3, 1.1, 0.085); },
  master: () => { knock(0, 98, 0.16, 0.5, 0.7); rustle(0, 0.09, 600, 1900, 0.32); [N.d, N.g, N.a, N.D].forEach((hz, i) => pluck(0.07 + i * 0.085, hz, 0.5, 0.19)); bowl(0.41, N.D * 1.498, 2.0, 0.19); bowl(0.44, N.D * 2, 1.5, 0.08); },
  rank: () => { knock(0, 88, 0.22, 0.68, 0.68); rustle(0.01, 0.05, 700, 400, 0.36); [N.a, N.D].forEach((hz, i) => pluck(0.13 + i * 0.1, hz, 0.5, 0.19)); bowl(0.24, N.D, 1.4, 0.11); },
  year: () => { rustle(0, 0.15, 600, 1900, 0.4, 0.55); knock(0.1, 110, 0.12, 0.38, 0.72); },
  loss: () => { knock(0, 98, 0.26, 0.45, 0.8); pluck(0.09, N.d / 2, 0.6, 0.15); },
  /* something large and soft flies past (ui/luck.jsx). x: how close, and below zero from right to left */
  wing: (v, x) => { const k = Math.min(1, Math.abs(x || 0.5)), d = 1.1 + k * 1.3, m = x < 0 ? 1 : -1; breeze(0, d, 170, 520 + k * 520, 0.16 + 0.5 * k, m * 0.7, -m * 0.7); breeze(d * 0.12, d * 0.8, 700, 2100 + k * 600, 0.05 + 0.12 * k, m * 0.6, -m * 0.6); if (k > 0.6) knock(d * 0.3, 64, d * 0.5, 0.2 * k, 0.74); /* the gold that falls from him */ [0, 1, 2, 3].forEach((i) => bowl(d * (0.4 + i * 0.13), N.D * [2.67, 3, 4, 3.56][(i + (k > 0.5 ? 1 : 0)) % 4], 0.6, 0.01 + 0.014 * k)); },
  /* a golden bell: one deep stroke, and small ones that climb after it */
  luck: () => { knock(0, N.d / 2, 1.6, 0.34, 0.998); bowl(0, N.d, 4.6, 0.34); bowl(0.012, N.a, 4.0, 0.2); bowl(0.02, N.D, 3.6, 0.17); [N.d, N.g, N.a, N.D, N.G, N.D * 1.498, N.D * 2].forEach((hz, i) => { bowl(0.34 + i * 0.105, hz * 2, 2.2 - i * 0.1, 0.105 - i * 0.008); pluck(0.34 + i * 0.105, hz, 0.7, 0.09); }); bowl(1.22, N.D * 2, 4.2, 0.13); bowl(1.24, N.D * 2.996, 3.4, 0.07); },
};
export const SOUNDS = Object.keys(PLAY);
const SMALL = ["tap", "pick", "page", "open", "back", "skill"], CALM = { learn: 0.55, master: 0.5, rank: 0.55, year: 0.5, ring: 0.6, luck: 0.6 }; /* several notes at once are louder than one */
/* what the pages are made of */
const PLACE = {
  door: ["room", "compound", "hub", "school", "home", "owner"], map: ["map", "lands", "realm", "newhome", "war", "warroom", "settlement"], cloth: ["people", "family", "mate", "inspect", "villageroll", "look", "theirlook", "mirror", "affair", "life"],
  iron: ["things", "vault", "train", "field", "body", "strike", "raid", "patrol"], coin: ["shop", "bounty", "spoils", "contract"], string: ["study", "mind", "special", "path", "scrolls", "discover", "invent", "skills", "sealing", "rituals"], dark: ["hostile", "terror", "anbu", "akatsuki", "akhunt", "hunt", "beast", "madara", "otsu", "reanim", "indict"],
};
const OF = {}; Object.keys(PLACE).forEach((k) => PLACE[k].forEach((m) => { OF[m] = k; }));
export const madeOf = (m) => (m ? OF[String(m).split(":")[0]] || "page" : "back");
let was = null;
export function entered(m) { if (m === was) return; const first = was === null && !m; was = m; if (first) return; const k = madeOf(m), now = clock(); if (now - pressed > 400) return; /* nobody has pressed anything: it opened by itself */ sound(k); claimed = now; }
const clock = () => (typeof performance === "undefined" ? 0 : performance.now());
let pressed = -1e9;
export function sound(k, x) {
  if (!PLAY[k]) return; const small = SMALL.includes(k), now = clock(); if (!small || k === "skill") claimed = now; if (!ready()) return;
  if (small) { if (now - last < 45) return; const gap = now - last; quick = gap < 380 ? Math.min(6, quick + 1) : 0; tired = Math.max(0, Math.min(1, tired + 0.07 - gap / 26000)); last = now; }
  try { force = CALM[k] || 1; PLAY[k](small ? Math.max(0.4, (1 - quick * 0.09) * (1 - tired * 0.35)) : 1, x); } catch (e) { /* a game without sound is still a game */ }
}

/* what a change was. a: before, b: after */
const size = (x) => (Array.isArray(x) ? x.length : x && typeof x === "object" ? Object.keys(x).length : 0);
const finished = (l) => (l || []).filter((x) => x && x.done).length; /* techniques of their own that are finished */
const mastered = (c) => Object.values(c.mast || {}).filter((x) => x && x.lv >= 5).length; /* perfected */
const steps = (m) => Object.values(m || {}).reduce((s, x) => s + ((x && x.lv) || 0), 0);
export function heard(a, b) {
  if (!a || !b || a.name !== b.name || a.year - a.age !== b.year - b.age) return null; if (b.alive === false && a.alive !== false) return "loss"; if ((b.rank || 0) > (a.rank || 0)) return "rank"; if (mastered(b) > mastered(a) || finished(b.own) > finished(a.own)) return "master"; if (steps(b.mast) > steps(a.mast)) return "ring";
  if (size(b.tree) > size(a.tree) || size(b.jutsu) > size(a.jutsu)) return "learn"; if ((b.year || 0) > (a.year || 0)) return "year"; if (b.jl !== a.jl) { const n = Object.keys(b.jl || {}).filter((k) => (b.jutsu || []).includes(k) && b.jl[k] !== (a.jl || {})[k]); if (n.some((k) => levelOf(b, k) >= 5 && levelOf(a, k) < 5)) return "master"; if (n.some((k) => levelOf(b, k) > levelOf(a, k) || size(b.jl[k].u) > size(((a.jl || {})[k] || {}).u))) return "ring"; } if ((b.ryo || 0) < (a.ryo || 0)) return "buy"; if ((b.ryo || 0) > (a.ryo || 0)) return "gain"; return null;
}

/* which tap belongs to what has been pressed. data-snd on the element decides, or "" for none */
function kindOf(e) {
  const own = e.closest("[data-snd]"); if (own) return own.dataset.snd; const l = ((e.getAttribute("aria-label") || "") + " " + (e.textContent || "")).trim().slice(0, 40);
  if (/^(back|close|cancel|not now|leave|done|×|x|✕)\b/i.test(l) || l === "×" || l === "✕") return "back"; if (e.matches('[role="tab"], [aria-selected], nav button, nav a')) return "page"; if (e.matches('summary, [aria-expanded], [aria-haspopup]')) return "open"; if (e.matches('select, input, label, [role="radio"], [role="checkbox"], [role="switch"], [aria-pressed], [aria-checked]')) return "pick"; return "tap";
}
/* the tap waits for a moment: if what was pressed does something bigger, that one is heard instead */
export function listen(root) {
  const R = root || document, on = (ev) => { const e = ev.target && ev.target.closest && ev.target.closest('button, a[href], summary, select, label, input[type="checkbox"], input[type="radio"], input[type="range"], [role="button"], [role="tab"], [role="radio"], [role="switch"], [data-snd]'); if (!e || (e.tagName === "LABEL" && e.control) || !ev.isTrusted) return; const off = e.disabled || e.getAttribute("aria-disabled") === "true", k = off ? "no" : kindOf(e), t = performance.now(), r = e.getBoundingClientRect(); pressed = t; side = Math.round((((r.left + r.width / 2) / Math.max(1, window.innerWidth)) * 2 - 1) * 28) / 100; if (!k) return; ready(); setTimeout(() => { if (claimed < t) sound(k); }, 0); };
  R.addEventListener("click", on, true); return () => R.removeEventListener("click", on, true);
}
