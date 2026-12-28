/* The sounds of the paper. No files: each one is made of a little noise, which is paper, and a short knock, which is wood.
     sound("learn")      play one now. During a click it takes the place of the ordinary tap
     heard(a, b)         a life before and after a change: which sound belongs to that, or null
     listen()            taps for everything that can be pressed, once for the whole page
     setSound(0..3)      off, quiet, normal, louder. Kept with the person who plays, not with a life
   Rules, from what sound designers say about menus: short and soft, so that the hundredth is still pleasant. Never exactly the same twice, and softer
   when somebody clicks quickly. Up means yes or forward, down means back, a dull knock means no. Nothing happens when the mouse only passes over.
   The important moments are longer: buying, learning, a new rank. */
const KEY = "shinobiLife.sound.v1", LOUD = [0, 0.36, 0.72, 1.25];
export const LEVELS = ["Off", "Quiet", "Normal", "Louder"];
let level = (() => { try { const v = JSON.parse(localStorage.getItem(KEY)); return v >= 0 && v <= 3 ? v : 2; } catch (e) { return 2; } })();
let ctx = null, out = null, paper = null, last = 0, quick = 0, claimed = 0, force = 1;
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
const vary = (x, k) => x * (1 + (Math.random() * 2 - 1) * k);
/* paper: from one brightness to another. d: how long, v: how loud, at: when */
function rustle(at, d, from, to, v, q) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at; s.buffer = paper; f.type = "bandpass"; f.Q.value = q || 0.8; f.frequency.setValueAtTime(vary(from, 0.12), t); f.frequency.exponentialRampToValueAtTime(vary(to, 0.12), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * force, t + Math.min(0.006, d * 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 1.6, d + 0.02); }
/* wood: a tone that drops a little and is gone at once */
function knock(at, hz, d, v, drop, kind) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = kind || "sine"; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * (drop || 0.8), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * force, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02); }
/* a plucked string, for the moments that count. With a second, higher one, so that it does not sound like a telephone */
function pluck(at, hz, d, v) { knock(at, hz, d, v, 0.995, "triangle"); knock(at, hz * 2.01, d * 0.45, v * 0.35, 0.99); rustle(at, 0.012, 1800, 900, v * 0.7); }
/* notes of a Japanese scale: D, E flat, G, A, B flat */
const D = 293.7, N = { d: D, e: D * 1.059, g: D * 1.335, a: D * 1.498, b: D * 1.587, D: D * 2, G: D * 2.67 };

/* v: how loud the ordinary ones are now. Quick clicks are softer */
const PLAY = {
  tap: (v) => { rustle(0, 0.022, 1900, 1100, 0.5 * v); knock(0, vary(205, 0.07), 0.04, 0.42 * v, 0.7); },
  pick: (v) => { rustle(0, 0.016, 2500, 1700, 0.36 * v); knock(0, vary(330, 0.05), 0.035, 0.34 * v, 0.86); },
  page: (v) => { rustle(0, 0.085, 850, 2100, 0.42 * v, 0.6); knock(0.004, vary(180, 0.06), 0.03, 0.2 * v, 0.8); },
  open: (v) => { rustle(0, 0.07, 700, 1700, 0.38 * v, 0.6); knock(0, vary(196, 0.04), 0.045, 0.3 * v, 1.12); },
  back: (v) => { rustle(0, 0.06, 1700, 700, 0.36 * v, 0.6); knock(0, vary(196, 0.04), 0.05, 0.32 * v, 0.68); },
  no: () => { knock(0, vary(118, 0.04), 0.075, 0.6, 0.78); rustle(0, 0.03, 500, 300, 0.3); },
  buy: () => { rustle(0, 0.03, 1500, 900, 0.36); [[0.02, 1760], [0.075, 2093]].forEach(([t, hz]) => { knock(t, vary(hz, 0.012), 0.11, 0.13, 0.998, "triangle"); knock(t, vary(hz * 1.51, 0.012), 0.05, 0.05, 0.998); }); },
  gain: () => { rustle(0, 0.03, 1300, 1900, 0.3); pluck(0.015, N.a, 0.16, 0.2); },
  learn: () => { knock(0, 160, 0.06, 0.42, 0.75); rustle(0, 0.05, 900, 1900, 0.32); [N.d, N.g, N.a].forEach((hz, i) => pluck(0.05 + i * 0.075, hz, 0.34, 0.23)); },
  master: () => { knock(0, 98, 0.16, 0.6, 0.7); rustle(0, 0.09, 600, 1900, 0.34); [N.d, N.g, N.a, N.D, N.G].forEach((hz, i) => pluck(0.07 + i * 0.085, hz, 0.55, 0.21)); },
  rank: () => { knock(0, 88, 0.22, 0.75, 0.68); rustle(0.01, 0.05, 700, 400, 0.4); [N.a, N.D].forEach((hz, i) => pluck(0.13 + i * 0.1, hz, 0.5, 0.21)); },
  year: () => { rustle(0, 0.15, 600, 1900, 0.44, 0.55); knock(0.1, 110, 0.12, 0.4, 0.72); },
  loss: () => { knock(0, 98, 0.26, 0.5, 0.8); pluck(0.09, N.d / 2, 0.6, 0.16); },
};
export const SOUNDS = Object.keys(PLAY);
const SMALL = ["tap", "pick", "page", "open", "back"], CALM = { learn: 0.5, master: 0.45, rank: 0.52, year: 0.5 }; /* several notes at once are louder than one */
export function sound(k, o) {
  if (!PLAY[k]) return; const small = SMALL.includes(k), now = typeof performance === "undefined" ? 0 : performance.now(); if (!small) claimed = now; if (!ready()) return;
  if (small) { if (now - last < 45) return; quick = now - last < 380 ? Math.min(6, quick + 1) : 0; last = now; }
  try { force = CALM[k] || 1; PLAY[k](small ? Math.max(0.45, 1 - quick * 0.1) : 1, o); } catch (e) { /* a game without sound is still a game */ }
}

/* what a change was. a: before, b: after */
const size = (x) => (Array.isArray(x) ? x.length : x && typeof x === "object" ? Object.keys(x).length : 0);
const finished = (l) => (l || []).filter((x) => x && x.done).length; /* techniques of their own that are finished */
const steps = (m) => Object.values(m || {}).reduce((s, x) => s + ((x && x.lv) || 0), 0);
export function heard(a, b) {
  if (!a || !b || a.name !== b.name || a.year - a.age !== b.year - b.age) return null; if (b.alive === false && a.alive !== false) return "loss"; if ((b.rank || 0) > (a.rank || 0)) return "rank"; if (steps(b.mast) > steps(a.mast) || finished(b.own) > finished(a.own)) return "master";
  if (size(b.tree) > size(a.tree) || size(b.jutsu) > size(a.jutsu)) return "learn"; if ((b.year || 0) > (a.year || 0)) return "year"; if ((b.ryo || 0) < (a.ryo || 0)) return "buy"; if ((b.ryo || 0) > (a.ryo || 0)) return "gain"; return null;
}

/* which tap belongs to what has been pressed. data-snd on the element decides, or "" for none */
function kindOf(e) {
  const own = e.closest("[data-snd]"); if (own) return own.dataset.snd; const l = ((e.getAttribute("aria-label") || "") + " " + (e.textContent || "")).trim().slice(0, 40);
  if (/^(back|close|cancel|not now|leave|done|×|x|✕)\b/i.test(l) || l === "×" || l === "✕") return "back"; if (e.matches('[role="tab"], [aria-selected], nav button, nav a')) return "page"; if (e.matches('summary, [aria-expanded], [aria-haspopup]')) return "open"; if (e.matches('select, input, label, [role="radio"], [role="checkbox"], [role="switch"], [aria-pressed], [aria-checked]')) return "pick"; return "tap";
}
/* the tap waits for a moment: if what was pressed does something bigger, that one is heard instead */
export function listen(root) {
  const R = root || document, on = (ev) => { const e = ev.target && ev.target.closest && ev.target.closest('button, a[href], summary, select, label, input[type="checkbox"], input[type="radio"], input[type="range"], [role="button"], [role="tab"], [role="radio"], [role="switch"], [data-snd]'); if (!e || (e.tagName === "LABEL" && e.control) || !ev.isTrusted) return; const off = e.disabled || e.getAttribute("aria-disabled") === "true", k = off ? "no" : kindOf(e), t = performance.now(); if (!k) return; ready(); setTimeout(() => { if (claimed < t) sound(k); }, 0); };
  R.addEventListener("click", on, true); return () => R.removeEventListener("click", on, true);
}
