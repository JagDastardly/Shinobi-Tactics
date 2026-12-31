/* Plays what choose.js has chosen. A clip is unpacked when it is needed for the first time, and the last few stay unpacked */
import { CLIPS } from "./clips.js";

let live = null; const have = new Map();
const C = () => window.AudioContext || window.webkitAudioContext;
export const context = () => { try { if (!live) live = new (C())(); if (live.state === "suspended") live.resume(); return live; } catch (e) { return null; } };
export const bytes = (k) => { const s = window.atob(CLIPS[k]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
export function clip(ac, k) { if (have.has(k)) { const p = have.get(k); have.delete(k); have.set(k, p); return p; } const p = ac.decodeAudioData(bytes(k)); have.set(k, p); p.catch(() => have.delete(k)); if (have.size > 6) have.delete(have.keys().next().value); return p; }
/* list: from choose.js. o: { at: the second in which the scene is now, volume }. It gives back { volume(v), stop(s) } */
export function play(list, o) {
  const ac = context(); if (!ac) return null; const out = ac.createGain(), zero = ac.currentTime - (o.at || 0) + 0.02, on = []; let over = false, timer = 0; out.gain.value = o.volume; out.connect(ac.destination);
  const one = (q, b, begin) => { const now = ac.currentTime, g = ac.createGain(), s = ac.createBufferSource(), v = q.v || 1, t = Math.max(now + 0.005, zero + begin), from = t - zero - begin; if (from > b.duration - 0.05 || (q.till !== undefined && t > zero + q.till)) return false; let ends = 0; s.buffer = b; g.gain.setValueAtTime(from > 0.05 ? 0.0001 : v, t); if (from > 0.05) g.gain.linearRampToValueAtTime(v, t + 0.04); if (q.till !== undefined) { const e = Math.max(t + 0.05, zero + q.till); g.gain.setValueAtTime(v, e); g.gain.setTargetAtTime(0.0001, e, (q.fade || 0.4) / 3); ends = e + (q.fade || 0.4) * 2; } s.connect(g); g.connect(out); s.start(t, Math.max(0, from)); if (ends) s.stop(ends); on.push(s); return true; };
  Promise.all(list.map((q) => clip(ac, q.k).then((b) => { if (over) return; if (!q.loop) { one(q, b, q.at); return; } let n = 0; const next = () => { if (over) return; while (zero + q.at + n * q.loop < ac.currentTime + 2) { one(q, b, q.at + n * q.loop); n += 1; } timer = window.setTimeout(next, 700); }; next(); }))).catch((e) => { console.warn("music", e); /* the picture goes on without it */ });
  return { volume: (v) => { out.gain.setTargetAtTime(v, ac.currentTime, 0.1); }, stop: (s) => { if (over) return; over = true; window.clearTimeout(timer); const d = s || 0.3; out.gain.setTargetAtTime(0.0001, ac.currentTime, d / 3); window.setTimeout(() => { on.forEach((q) => { try { q.stop(); } catch (e) { /* it has ended */ } }); out.disconnect(); }, d * 2000); } };
}
