/* The scratch through a headband, as somebody has made it with their own hand (modals/cut.jsx). Only numbers, so that a test can check it and a save can keep it.
   Everything is measured on the plate: u goes from -1 at its left end to 1 at the right one, v from -1 at the upper edge to 1 at the lower one.
     c.cut = { y: the year, l: [[u, v, w, u, v, w, ...], ...] }     one list for every line, in hundredths. w: how wide it is there, in hundredths of half the plate's height
     crossed(p)     has this line gone across the mark? Then the plate counts as scratched through
     allOver(l)     the same for several shorter lines together, or for somebody who scribbles
     pack(l, year)  lines from the screen, thinned out, as they are kept      unpack(cut)  and back again: [[[u, v, w], ...], ...]
     USUAL          the scratch of everybody who has not made their own, and of every life from before */
import { isEarly } from "./oldwords.js";
export const RATIO = 2.68, /* the mark is a circle in the middle, a little smaller than the plate is high */ R = 0.94;
/* how much of the mark has to be crossed: 2 is through the middle from edge to edge */
const ACROSS = 1.5 * R, MOST = 8, POINTS = 18;
export const USUAL = [[[-1.05, 0.3, 0.09], [0, 0, 0.32], [1.05, -0.34, 0.09]]];

const at = (p) => [p[0] * RATIO, p[1]], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), within = ([x, y]) => Math.hypot(x, y) <= R;
/* the line in short steps, so that a fast hand does not jump over the mark */
const steps = (p) => { const o = []; p.forEach((q, i) => { const b = at(q); if (!i) { o.push(b); return; } const a = at(p[i - 1]), n = Math.max(1, Math.ceil(far(a, b) / 0.06)); for (let k = 1; k <= n; k++) o.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); }); return o; };
/* 0 to 1: how far across the mark this line is. Only the way from where it entered counts, not how long it is */
export function across(p) { let from = null, best = 0; steps(p).forEach((q) => { if (!within(q)) { from = null; return; } if (!from) from = q; best = Math.max(best, far(from, q)); }); return Math.min(1, best / ACROSS); }
export const crossed = (p) => p.length > 1 && across(p) >= 1;
export function allOver(l) {
  if (l.some(crossed)) return true; let n = 0; const all = []; l.forEach((p) => { const s = steps(p); s.forEach((q, i) => { if (!within(q)) return; all.push(q); if (i && within(s[i - 1])) n += far(s[i - 1], q); }); }); if (n < 1.7 * R || all.length < 4) return false;
  /* the two points that are farthest from each other. Every fourth one is enough */ const few = all.filter((_, i) => i % 4 === 0 || i === all.length - 1); let d = 0; few.forEach((a, i) => few.slice(i + 1).forEach((b) => { d = Math.max(d, far(a, b)); })); return d >= 1.6 * R || n >= 6 * R;
}

/* only the points that a line needs to keep its shape */
function thin(p, e) { if (p.length < 3) return p; const a = at(p[0]), b = at(p[p.length - 1]), L = far(a, b) || 1e-6; let k = 0, d = 0; for (let i = 1; i < p.length - 1; i++) { const q = at(p[i]), z = L < 1e-5 ? far(a, q) : Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / L; if (z > d) { d = z; k = i; } } if (d <= e) return [p[0], p[p.length - 1]]; return thin(p.slice(0, k + 1), e).slice(0, -1).concat(thin(p.slice(k), e)); }
const lim = (v, m) => Math.max(-m, Math.min(m, v)), long = (p) => p.reduce((n, q, i) => (i ? n + far(at(p[i - 1]), at(q)) : 0), 0);
/* a line that runs over the edge ends a little behind it */
const inPlate = (p) => p.map(([u, v, w]) => [lim(u, 1.06), lim(v, 1.12), w === undefined ? 0.2 : w]);
export function pack(l, year) {
  const k = l.filter((p) => p.length > 1 && long(p) > 0.08).map((p, i) => ({ p, i, n: long(p) + (crossed(p) ? 100 : 0) })).sort((a, b) => b.n - a.n).slice(0, MOST).sort((a, b) => a.i - b.i);
  return { y: year, l: k.map(({ p }) => { let e = 0.03, q = thin(p, e); while (q.length > POINTS && e < 1) q = thin(p, (e *= 1.4)); /* somebody who pulls straight has two points. The width needs one in between */ if (q.length === 2) q = [p[0], p[Math.floor(p.length / 2)], p[p.length - 1]]; return inPlate(q).flatMap(([u, v, w]) => [Math.round(u * 100), Math.round(v * 100), Math.round(w * 100)]); }) };
}
const fine = (n) => typeof n === "number" && Number.isFinite(n);
/* whatever stands in a save, this never draws nonsense: a broken one is the usual scratch */
export function unpack(cut) {
  if (!cut || !Array.isArray(cut.l)) return USUAL; const l = cut.l.slice(0, MOST).map((p) => { if (!Array.isArray(p) || p.length < 6 || !p.every(fine)) return null; const o = []; for (let i = 0; i + 2 < p.length && o.length < POINTS + 2; i += 3) o.push([lim(p[i] / 100, 1.1), lim(p[i + 1] / 100, 1.2), Math.max(0.04, Math.min(0.6, p[i + 2] / 100))]); return o; }).filter(Boolean); return l.length ? l : USUAL;
}

/* ---------- in a life ---------- */
/* whether there is a plate with a mark on it: only shinobi have one, and only since there have been villages. Somebody who leads a village of their own has a new one */
export const hasPlate = (c) => !!c && ((c.rank || 0) >= 2 || !!c.rogue) && !c.founded && !c.madara && !isEarly(c);
/* a scratch that has just been made, on its way into the life: the window hands it over, and whoever notices that somebody has left takes it (systems/leaving.js) */
let made = null; export const bring = (cut) => { made = cut || null; }; export const taken = () => { const x = made; made = null; return x; };
/* for the small headband in the corner: lines on a plate that is w wide and h high, around x and y */
export const asLines = (cut, x, y, w, h) => unpack(cut).map((p) => ({ d: "M" + p.map(([u, v]) => (x + (u * w) / 2).toFixed(1) + " " + (y + (v * h) / 2).toFixed(1)).join("L"), w: Math.max(1.6, Math.min(4.2, Math.max(...p.map((q) => q[2])) * h * 0.72)) }));
