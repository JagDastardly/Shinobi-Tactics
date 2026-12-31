/* What a blade sounds like that is pulled over metal. It goes on as long as the hand moves, and follows it: slow is dark and rough, fast is bright. Made of noise and a few tones, like everything in ui/sounds.js, and as loud as the player has set it there.
     const s = scraper()     null when sounds are off, or before anybody has pressed something
     s.touch() the point comes down   s.set(speed 0 to 1, side -1 to 1)   s.through() the line is across the mark   s.free() the blade comes off   s.land() the headband falls on the ground   s.stop() */
import { air } from "./sounds.js";

export function scraper() {
  const a = air(); if (!a) return null; const { ctx, out, noise } = a, now = () => ctx.currentTime, gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }, made = [];
  const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (pan) pan.connect(out); const main = gain(0, pan || out);
  /* the blade does not glide, it jumps: the loudness trembles, and faster when it is pulled faster */
  const tremble = gain(1, main), rough = ctx.createBufferSource(), low = ctx.createBiquadFilter(), much = gain(3.2, tremble.gain); rough.buffer = noise; rough.loop = true; rough.playbackRate.value = 0.05; low.type = "lowpass"; low.frequency.value = 38; rough.connect(low); low.connect(much); rough.start(now(), 0.3); made.push(rough);
  /* the scratching itself: three bands out of the same noise */
  const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true; const bands = [[760, 1.1, 0.55], [2350, 3.2, 1.15], [3900, 5.5, 0.9]].map(([hz, q, v]) => { const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = hz; f.Q.value = q; src.connect(f); f.connect(gain(v, tremble)); return [f, hz]; }); src.start(now(), 0.9); made.push(src);
  /* the plate rings along, a little out of tune */
  const tones = [[1712, 0.05], [2689, 0.036], [3951, 0.02]].map(([hz, v]) => { const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = hz; o.connect(gain(v, tremble)); o.start(); made.push(o); return [o, hz]; });
  const ring = (at, l, v) => l.forEach(([hz, d, k]) => { const o = ctx.createOscillator(), g = gain(0.0001, pan || out), t = now() + at; o.frequency.setValueAtTime(hz, t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * k, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); o.start(t); o.stop(t + d + 0.03); });
  const puff = (at, d, from, till, v, q) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = gain(0.0001, pan || out), t = now() + at; s.buffer = noise; f.type = "bandpass"; f.Q.value = q || 1; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(till, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); s.start(t, Math.random() * 1.5, d + 0.03); };
  let was = 0, over = false;
  return {
    set(v, side) { if (over) return; const t = now(), x = Math.max(0, Math.min(1, v)); if (pan && side !== undefined) pan.pan.setTargetAtTime(Math.max(-0.6, Math.min(0.6, side * 0.7)), t, 0.05); if (Math.abs(x - was) < 0.01 && x) return; was = x; main.gain.setTargetAtTime(x < 0.01 ? 0 : 0.13 + x * 0.33, t, x < 0.01 ? 0.03 : 0.018); bands.forEach(([f, hz]) => f.frequency.setTargetAtTime(hz * (0.72 + x * 0.55), t, 0.04)); tones.forEach(([o, hz]) => o.frequency.setTargetAtTime(hz * (0.94 + x * 0.1), t, 0.05)); low.frequency.setTargetAtTime(24 + x * 50, t, 0.05); },
    touch() { if (over) return; puff(0, 0.03, 4200, 2600, 0.5, 1.4); ring(0, [[2210, 0.12, 1], [3480, 0.07, 0.6]], 0.09); },
    through() { if (over) return; ring(0, [[1318, 0.9, 1], [1322, 0.86, 0.8], [2637, 0.5, 0.5], [3960, 0.3, 0.28]], 0.13); },
    free() { if (over) return; main.gain.setTargetAtTime(0, now(), 0.02); puff(0, 0.2, 1900, 4600, 0.42, 1.6); ring(0.03, [[1976, 1.3, 1], [1983, 1.2, 0.8], [3951, 0.7, 0.45]], 0.075); },
    land() { if (over) return; puff(0, 0.09, 520, 210, 0.8, 0.8); ring(0, [[118, 0.13, 1.6], [1490, 0.16, 0.2], [2230, 0.1, 0.14]], 0.24); },
    stop() { if (over) return; over = true; const t = now(); main.gain.setTargetAtTime(0, t, 0.02); made.forEach((n) => { try { n.stop(t + 0.2); } catch (e) { /* it has not started */ } }); },
  };
}
