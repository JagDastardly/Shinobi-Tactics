/* The players. Every note is a short recording (bank.json) that is tuned to the note it has to be. The electric guitar is recorded clean, and goes through an amplifier that is built here. */
const midiRate = (m, n) => Math.pow(2, (m - n) / 12);
export const BANK = { raw: null, buf: {}, ready: null };
export function loadBank(json, ac) { if (BANK.ready) return BANK.ready; BANK.raw = json; BANK.ready = Promise.all(Object.keys(json).map(async (k) => { BANK.buf[k] = await Promise.all(json[k].map(async (x) => { const s = atob(x.d), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return { n: x.n, b: await ac.decodeAudioData(u.buffer) }; })); })); return BANK.ready; }
const turn = {};
function pick(k, m, seed) { const l = BANK.buf[k]; if (!l) return null; if (m === undefined || l[0].n === undefined) return l[seed === undefined ? (turn[k] = ((turn[k] || 0) + 1)) % l.length : seed % l.length]; let d = 99; l.forEach((x) => { d = Math.min(d, Math.abs(x.n - m)); }); const near = l.filter((x) => Math.abs(x.n - m) < d + 0.6); return near[seed === undefined ? (turn[k] = ((turn[k] || 0) + 1)) % near.length : seed % near.length]; }

/* how loud, which side, how much of the room and of the hall. cut: a high pass in hertz */
export const MIX = {
  kick: [1.15, 0, 0.03], snare: [0.95, 0.04, 0.1], snareS: [0.4, 0.04, 0.08], tom1: [0.7, -0.35, 0.12], tom2: [0.7, -0.1, 0.12], tom3: [0.75, 0.15, 0.12], tom4: [0.8, 0.35, 0.12], hat: [0.34, 0.32, 0.03], hatO: [0.32, 0.32, 0.04], crash: [0.55, -0.3, 0.1], china: [0.36, 0.4, 0.1],
  taiko: [0.85, -0.22, 0.2], taikoS: [0.6, 0.3, 0.2], taikoF: [0.8, 0, 0.18], odaiko: [0.7, 0, 0.25], rim: [0.4, 0.45, 0.2], clave: [0.5, -0.1, 0.35], gong: [0.4, 0, 0.3], hbell: [0.3, 0.1, 0.5], swell: [0.5, 0, 0.2],
  bass: [0.72, 0, 0.0], shami: [0.6, -0.28, 0.1], banjo: [0.3, -0.24, 0.08], shaku: [0.74, 0.06, 0.32], koto: [0.5, 0.35, 0.25], nylon: [0.5, -0.2, 0.2], piano: [0.5, 0.1, 0.25], choir: [0.4, 0, 0.45], celSpic: [0.5, 0.25, 0.22], vlnSpic: [0.42, -0.35, 0.25], celSus: [0.3, 0.3, 0.35], vlnSus: [0.3, -0.3, 0.4], vlnTrem: [0.34, -0.3, 0.4], tbn: [0.5, 0.2, 0.25],
};
const CUT = { shami: 180, banjo: 220, shaku: 260, vlnSus: 220, vlnSpic: 220, vlnTrem: 220, choir: 180, celSus: 90, celSpic: 90, hat: 400, crash: 250, koto: 150, clave: 400 };

/* an amplifier: more in than it can take, and a box with a speaker behind it, which lets neither the lowest nor the highest through */
const drive = (() => { const n = 8193, a = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; a[i] = 0.9 * Math.tanh(x * 1.0) / Math.tanh(1); } return a; })();
function amp(ac, out, pan, hall) {
  const bq = (type, f, q, g) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q || 0.7; if (g) b.gain.value = g; return b; }, G = (v) => { const g = ac.createGain(); g.gain.value = v; return g; }, sh = () => { const s = ac.createWaveShaper(); s.curve = drive; s.oversample = "4x"; return s; }, p = ac.createStereoPanner(), s = G(0.05); p.pan.value = pan;
  const l = [G(1), bq("highpass", 105, 0.8), bq("peaking", 750, 0.8, 5), G(9), sh(), bq("highpass", 70), bq("lowpass", 6500), G(3.2), sh(), /* the box */ bq("highpass", 85, 0.9), bq("peaking", 130, 1.2, 3), bq("peaking", 420, 1, -4.5), bq("peaking", 2400, 0.9, 5), bq("lowpass", 4900, 0.9), bq("lowpass", 5400, 0.7), bq("lowpass", 7000, 0.7), G(0.108), p]; l.reduce((a, b) => { a.connect(b); return b; }); p.connect(out); p.connect(s); s.connect(hall); return l[0];
}
/* X: { ac, dry, hall }. e: { t, k, m: which note, d: how long, v, bend: from how many half tones away, vib, cut: stop it }. */
export function strike(X, e) {
  const { ac } = X, g = ac.createGain(), M = MIX[e.k] || [0.6, 0, 0.1], q = pick(e.k === "power" || e.k === "lead" ? "gtr" : e.k, e.m, e.r); if (!q) return; const src = ac.createBufferSource(); src.buffer = q.b; const rate = e.m === undefined || q.n === undefined ? e.rate || 1 : midiRate(e.m, q.n) * (e.off ? Math.pow(2, e.off / 1200) : 1);
  if (e.bend) { src.playbackRate.setValueAtTime(rate * Math.pow(2, e.bend / 12), e.t); src.playbackRate.exponentialRampToValueAtTime(rate, e.t + (e.bt || 0.07)); } else src.playbackRate.setValueAtTime(rate, e.t);
  if (e.fall) { src.playbackRate.setValueAtTime(rate, e.t + e.d * 0.8); src.playbackRate.exponentialRampToValueAtTime(rate * Math.pow(2, e.fall / 12), e.t + e.d); }
  if (e.vib) { const o = ac.createOscillator(), d = ac.createGain(); o.frequency.value = 5.4; d.gain.setValueAtTime(0, e.t); d.gain.linearRampToValueAtTime(0, e.t + 0.18); d.gain.linearRampToValueAtTime(rate * 0.011 * e.vib, e.t + 0.5); o.connect(d); d.connect(src.playbackRate); o.start(e.t); o.stop(e.t + e.d + 0.3); }
  const v = e.v, len = e.d === undefined ? q.b.duration / rate : Math.min(e.d, q.b.duration / rate), rel = e.rel === undefined ? 0.05 : e.rel; if (e.a) { g.gain.setValueAtTime(0.0001, e.t); g.gain.linearRampToValueAtTime(v, e.t + e.a); } else g.gain.setValueAtTime(v, e.t); if (e.swell) g.gain.linearRampToValueAtTime(v * e.swell, e.t + len); if (e.d !== undefined) { g.gain.setTargetAtTime(0.0001, e.t + len, rel); } src.connect(g); src.start(e.t); src.stop(e.t + len + rel * 6);
  if (e.amp) { const A = X.amps || (X.amps = [amp(ac, X.dry, -0.82, X.hall), amp(ac, X.dry, 0.82, X.hall), amp(ac, X.dry, 0.12, X.hall)]); g.connect(A[e.amp - 1]); return; }
  let z = g; if (CUT[e.k]) { const h = ac.createBiquadFilter(); h.type = "highpass"; h.frequency.value = CUT[e.k]; g.connect(h); z = h; } if (e.dark) { const h = ac.createBiquadFilter(); h.type = "lowpass"; h.frequency.value = e.dark; z.connect(h); z = h; }
  const p = ac.createStereoPanner(), m = ac.createGain(), s = ac.createGain(); m.gain.value = M[0]; p.pan.value = Math.max(-1, Math.min(1, M[1] + (e.p || 0))); s.gain.value = M[2] * (e.w === undefined ? 1 : e.w); z.connect(m); m.connect(p); p.connect(X.dry); m.connect(s); s.connect(X.hall);
}
