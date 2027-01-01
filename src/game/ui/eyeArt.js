/* Every eye there is, drawn on a canvas at any size. The shapes are the ones the awakening screens use
   (ui/scenes.jsx), so the eye in the mirror is the eye you saw open.
     { k: "sharingan", n: 1-3 } { k: "mangekyo", p: pattern, e: eternal } { k: "rinnegan", n: tomoe } { k: "rinne" }
     { k: "byakugan" } { k: "tenseigan" } { k: "jogan" } { k: "sage" } { k: "beast" } { k: "baryon" }
   only: "R" for somebody with it in one eye. on: in use, so that what shows only then shows. blind: 0-100. */
const TOMOE = "M0 -9.5 A9.5 9.5 0 1 1 -7.6 5.7 Q-17 7.5 -28 7 Q-18 -9.5 0 -9.5 Z";
const FAN = { black: "M0 -14 C24 -30 32 -58 14 -86 C48 -64 50 -26 12 -5 Z", warp: "M10 -24 C34 -30 58 -46 64 -76 C50 -60 30 -52 2 -50 C-4 -40 0 -30 10 -24 Z", bind: "M0 -6 C28 -14 40 -52 18 -88 C8 -56 -12 -36 0 -6 Z", chain: "M-11 -32 L0 -90 L11 -32 Z", dream: "M0 -15 C20 -26 26 -54 6 -82 C40 -64 44 -28 13 -6 Z" };
const K = "#080103"; const cut = {}; const path = (d) => cut[d] || (cut[d] = new Path2D(d));
export const PATTERNS = ["black", "dream", "avatar", "warp", "bind", "chain", "loop", "shape", "phase", "sun", "steel", "cross", "storm", "frost", "mirror", "dance", "mend", "crow"];
/* what 19 added. They are all made the way a Mangekyo is: what three tomoe turn into when they run together. Curved blades
   round a pupil, nearly always three of them, heavy black, and the red showing through where they part. Never a picture of
   something. Bent blades come in threes, fives or sixes and not in fours, which would make another sign altogether.
   d: a blade. d2: a second one between them. n: how many. ring, dot: around it, and in the middle */
const ARMS = {
  shape: { d: "M0 -12 C30 -20 48 -54 30 -87 C29 -67 17 -57 1 -55 C12 -44 9 -27 0 -12 Z", n: [3, 3, 5], dot: 17 },
  phase: { d: "M-10 -24 C-34 -30 -58 -46 -64 -76 C-50 -60 -30 -52 -2 -50 C4 -40 0 -30 -10 -24 Z", n: [3], ring: 33, w: 9, dot: 13 },
  sun: { d: "M-14 -34 A37 37 0 0 1 31 -20 C52 -42 44 -72 12 -88 C22 -66 8 -50 -14 -50 Z", n: [3, 3, 5], ring: 30, w: 11, dot: 9 },
  steel: { d: "M-25 -21 C-13 -42 -7 -64 0 -89 C7 -64 13 -42 25 -21 C9 -33 -9 -33 -25 -21 Z", n: [3, 4], ring: 28, w: 6, dot: 11 },
  cross: { d: "M0 -10 C-37 -30 -37 -70 0 -89 C37 -70 37 -30 0 -10 Z M0 -32 C-17 -44 -17 -60 0 -72 C17 -60 17 -44 0 -32 Z", n: [3], ring: 24, w: 6, dot: 10 },
  storm: { d: "M-8 -14 C8 -24 14 -36 13 -50 L-4 -46 C-2 -66 12 -82 38 -84 C28 -70 26 -58 30 -46 L42 -50 C36 -28 16 -12 -8 -14 Z", n: [3, 3, 5], dot: 13 },
  frost: { d: "M0 -14 C13 -38 10 -66 0 -89 C-10 -66 -13 -38 0 -14 Z", d2: "M-46 -30 C-32 -66 32 -66 46 -30 C24 -50 -24 -50 -46 -30 Z", n: [3, 3, 4], dot: 16 },
  mirror: { d: "M-47 -38 A60 60 0 0 1 47 -38 A56 37 0 0 0 -47 -38 Z", d2: "M0 -26 C10 -46 8 -70 0 -89 C-8 -70 -10 -46 0 -26 Z", n: [3], ring: 22, w: 6, dot: 9 },
  dance: { d: "M0 -10 C44 -8 58 -52 26 -87 C28 -68 12 -63 -2 -58 C-22 -50 -20 -22 0 -10 Z M19 -40 A9.5 9.5 0 1 0 0 -40 A9.5 9.5 0 1 0 19 -40 Z", n: [3, 3, 5], dot: 12 },
  mend: { d: "M-6 -12 C-44 -18 -58 -56 -26 -86 C-34 -58 -18 -44 4 -46 C22 -48 26 -66 14 -80 C44 -66 40 -28 12 -20 C6 -18 0 -14 -6 -12 Z", n: [3, 3, 5], dot: 13 },
  crow: { d: "M-4 -12 C26 -18 46 -44 41 -80 C35 -66 26 -58 17 -57 C22 -68 19 -80 7 -89 C9 -66 -2 -52 -14 -43 C-19 -31 -14 -18 -4 -12 Z", n: [3, 3, 6], dot: 15 },
};
/* center, then the color going out; ring: the dark edge */
const IRIS = {
  sharingan: ["#ff5a48", "#d3141d", "#7b070d"], mangekyo: ["#ff4b3e", "#d3141d", "#6a060c"], rinnegan: ["#ece5fb", "#b4a3dd", "#75639f"], rinne: ["#ff5a48", "#c3121c", "#6a060c"],
  byakugan: ["#f8f6fe", "#e6e1f5", "#c3b9de"], tenseigan: ["#eafcff", "#58c7f0", "#1b5f9e"], jogan: ["#f2fbff", "#7fd0ee", "#2c6f9f"], sage: ["#fff2a0", "#f0bf3a", "#b5771c"], beast: ["#ffb14a", "#e2401f", "#7d1210"], baryon: ["#fff0c0", "#f0633a", "#8f1f17"],
};
import { dk, lt } from "./paper.js";
import { drawMade, whiteOf } from "./ownEye.js";
import { eyesOfClan } from "../data/ownEyes.js";
/* How much of an eye it changes. Most of them only change the iris, and it is no larger than any other iris: a Sharingan sits in a white eye.
     iris    the iris. The white stays what it was
     large   a wide, pale iris that nearly fills the eye: the Byakugan
     whole   the white as well: the rings of a Rinnegan go over the whole eyeball
   Eyes that a family has made say it themselves (e.span) */
const SPAN = { byakugan: "large", rinnegan: "whole", rinne: "whole" };
export const spanOf = (e) => (!e ? "iris" : e.k === "made" ? (["large", "whole"].includes(e.span) ? e.span : "iris") : SPAN[e.k] || "iris");
export const WIDER = { iris: 1, large: 1.24, whole: 1 };
/* the white of the eye. A Jogan darkens it while it is in use */
/* what shows on the skin around an eye: [color, how strong]. A sage has it all the time */
export const rimOf = (e) => (!e ? null : e.k === "sage" ? "#d9651f" : e.k === "made" && e.on && e.round === "paint" ? e.c2 : e.k === "made" && e.on && e.round === "shade" ? "#1d1220" : null);
/* veins stand out beside the eyes while they are used */
export const veined = (e) => !!e && !!e.on && (["byakugan", "tenseigan", "blank"].includes(e.k) || (e.k === "made" && e.round === "veins"));
export const scleraOf = (e) => (!e ? null : e.k === "made" ? whiteOf(e) : e.k === "byakugan" ? "#fdfcff" : e.k === "blank" ? "#fffdf6" : e.k === "jogan" && e.on ? "#39435a" : null);
/* an eye that is something else from corner to corner. R: half of its width */
export function drawWhole(x, cx, cy, R, e, t) {
  const made = e.k === "made", red = e.k === "rinne", C = red ? ["#f4493c", "#c8141d", "#8a0a12", "#2a0507"] : made ? [lt(e.c, 0.42), lt(e.c, 0.08), dk(e.c, 0.3), e.c2 || dk(e.c, 0.6)] : ["#e8e1fa", "#bdb0e4", "#9484c4", "#3d2f60"], small = R < 9; x.save(); x.translate(cx, cy);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, R * 1.2); g.addColorStop(0, C[0]); g.addColorStop(0.5, C[1]); g.addColorStop(1, C[2]); x.fillStyle = g; x.fillRect(-R * 1.7, -R * 1.7, R * 3.4, R * 3.4);
  const n = made ? (e.rings || 0) + 2 : small ? 3 : 5, step = (R * 1.12) / n, from = made ? 2 : 1; x.strokeStyle = C[3]; x.lineWidth = Math.max(0.8, R * (small ? 0.07 : 0.036)); if (!made || e.rings) for (let i = from; i <= n; i++) { x.beginPath(); x.arc(0, 0, step * i, 0, 7); x.stroke(); }
  if (made) { x.restore(); drawMade(x, cx, cy, R * 0.62, { ...e, rings: 0, open: 1 }, t); return; }
  x.fillStyle = C[3]; x.beginPath(); x.arc(0, 0, Math.max(0.9, R * (small ? 0.12 : 0.075)), 0, 7); x.fill();
  /* nine commas on the inner rings, or six for an eye that has been both */
  if (!small && (red || e.n)) { x.rotate(-(t || 0) * 0.3); (red ? [1, 2, 3] : [1, 2]).forEach((k, j) => { for (let i = 0; i < 3; i++) { x.save(); x.rotate(j * 1.05 + (i * 2 * Math.PI) / 3); x.translate(0, -step * k); const z = (R / 88) * (0.44 + j * 0.1); x.scale(z, z); x.fillStyle = K; x.fill(path(TOMOE)); x.restore(); } }); }
  if (e.blind > 45) { x.globalAlpha *= Math.min(0.62, (e.blind - 40) / 95); x.fillStyle = "#d9d3d0"; x.fillRect(-R * 1.7, -R * 1.7, R * 3.4, R * 3.4); } x.restore();
}
export function drawIris(x, cx, cy, r, e, t) {
  if (e.k === "made") { drawMade(x, cx, cy, r, e, t); return; }
  /* somebody with a Gate open: the pupil is so small that nobody can see it (ui/gateLook.js) */ if (e.k === "blank") { x.save(); x.fillStyle = (e.n || 3) > 7 ? "rgba(220,60,40,.34)" : "rgba(150,120,104,.2)"; x.beginPath(); x.arc(cx, cy, r * 0.74, 0, 7); x.fill(); x.fillStyle = "#fffdf6"; x.beginPath(); x.arc(cx, cy, r * 0.56, 0, 7); x.fill(); x.restore(); return; }
  const c = e.k === "own" ? [lt(e.c, 0.45), e.c, dk(e.c, 0.5)] : IRIS[e.k]; const s = r / 88; x.save(); x.translate(cx, cy); x.scale(s, s); const spin = (t || 0) * 0.35; const small = r < 5;
  /* bare: only the pattern, for the awakening screens, which have an iris of their own */
  if (!e.bare) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 90); g.addColorStop(0, c[0]); g.addColorStop(0.55, c[1]); g.addColorStop(1, c[2]); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 90, 0, 7); x.fill(); }
  const ring = (q, w, col) => { x.lineWidth = w; x.strokeStyle = col || K; x.beginPath(); x.arc(0, 0, q, 0, 7); x.stroke(); }, dot = (q, col) => { x.fillStyle = col || K; x.beginPath(); x.arc(0, 0, q, 0, 7); x.fill(); };
  const turn = (n, fn, off) => { for (let i = 0; i < n; i++) { x.save(); x.rotate((off || 0) + (i * 2 * Math.PI) / n); fn(i); x.restore(); } }; const tomoe = (n, q, z, off) => turn(n, () => { x.translate(0, -q); x.scale(z, z); x.fillStyle = K; x.fill(path(TOMOE)); }, off); const oval = (rx, ry, y) => { x.fillStyle = K; x.beginPath(); x.ellipse(0, y || 0, rx, ry, 0, 0, 7); x.fill(); };
  const pattern = (p, sd) => { const A = ARMS[p], q = sd || 0; /* q: whose it is. Two people with the same power do not have the same eyes */
    if (A) { const n = A.n[q % A.n.length], k = 1 - ((q >> 3) % 3) * 0.05, F = q % 5 === 1 ? -1 : 1; if (A.ring) ring(A.ring, small ? A.w + 3 : A.w); if (q % 4 === 3 && !small) ring(80, 3); turn(n, () => { x.scale(F * k * (n > 4 ? 0.86 : 1), k); x.fillStyle = K; x.fill(path(A.d), "evenodd"); }); if (A.d2) turn(n, () => { x.scale(F * k, k); x.fillStyle = K; x.fill(path(A.d2), "evenodd"); }, Math.PI / n); dot(A.dot); if (q % 3 === 2 && !small) { dot(A.dot * 0.42, "#c3121c"); } return; }
    if (p === "avatar") { turn(3, () => oval(15, 82)); dot(24, "#c3121c"); dot(11); } else if (p === "loop") { ring(64, small ? 8 : 3); turn(3, () => oval(15, 32, -44)); dot(16); } else { if (p === "warp") ring(33, 9); if (p === "chain") ring(36, 8); if (p === "dream") ring(60, small ? 9 : 5); turn(p === "bind" ? 5 : 3, () => { x.fillStyle = K; x.fill(path(FAN[p] || FAN.black)); }); dot(p === "warp" || p === "chain" ? 13 : 18); } if (q && !small) { if (q % 4 === 1) ring(80, 3); if (q % 3 === 2) dot(7, "#c3121c"); } };
  const tri = (a, b, w) => { x.fillStyle = K; x.beginPath(); x.moveTo(-w, -a); x.quadraticCurveTo(0, -b, w, -a); x.fill(); };
  if (e.k === "own") { /* a clan somebody founded: data/blood.js has the names */
    const p = e.p; if (p === "petal") { turn(5, () => oval(14, 26, -46)); dot(15); } else if (p === "cross") { turn(4, () => { x.fillStyle = K; x.fillRect(-7, -76, 14, 62); x.fillRect(-19, -60, 38, 10); }); dot(17); } else if (p === "slit") { oval(small ? 17 : 12, 74); turn(2, () => { x.fillStyle = K; x.fillRect(38, -5, 34, 10); }); }
    else if (p === "rings") { [28, 50, 72].forEach((q) => ring(q, small ? 9 : 6)); dot(11); turn(3, () => { x.translate(0, -50); dot(11); }); } else if (p === "star") { turn(6, () => tri(16, 142, 13)); dot(21); dot(8, c[0]); } else if (p === "hook") { ring(34, 7); turn(4, () => { x.fillStyle = K; x.beginPath(); x.moveTo(-5, -34); x.quadraticCurveTo(2, -72, 38, -70); x.quadraticCurveTo(12, -58, 9, -34); x.fill(); }); dot(12); }
    else if (p === "hex") { x.lineWidth = small ? 9 : 6; x.strokeStyle = K; x.lineJoin = "round"; [74, 40].forEach((q) => { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(Math.cos(i * 1.047) * q, Math.sin(i * 1.047) * q); x.closePath(); x.stroke(); }); turn(6, () => { x.beginPath(); x.moveTo(40, 0); x.lineTo(74, 0); x.stroke(); }); dot(14); } else { turn(7, () => { x.fillStyle = K; x.beginPath(); x.moveTo(0, -78); x.quadraticCurveTo(15, -42, 0, -34); x.quadraticCurveTo(-15, -42, 0, -78); x.fill(); }); dot(18); }
  } else if (e.k === "sharingan") { if (!small) ring(58, 2, "rgba(25,0,2,.6)"); dot(small ? 22 : 17); x.rotate(-spin); tomoe(e.n || 1, e.bold ? 55 : 58, small ? (e.bold ? 1.7 : 1.45) : e.bold ? 1.32 : 1.05, e.bold && (e.n || 1) === 1 ? 2.3 : 0); }
  else if (e.k === "mangekyo") { x.beginPath(); x.arc(0, 0, 87, 0, 7); x.clip(); x.rotate(-spin * 0.6); if (e.e) { x.save(); x.globalAlpha *= 0.5; x.rotate(1.05); x.scale(0.86, 0.86); pattern(e.p2 && e.p2 !== e.p ? e.p2 : e.p === "avatar" ? "black" : "avatar", e.sd); x.restore(); } pattern(e.p, e.sd); }
  else if (e.k === "rinnegan" || e.k === "rinne") { const col = e.k === "rinne" ? "#2a0507" : "#352852"; (small ? [30, 60, 88] : [18, 35, 52, 69, 86]).forEach((q) => ring(q, small ? 8 : 4.5, col)); dot(small ? 12 : 8); if (e.k === "rinne") { tomoe(3, 35, 0.6); tomoe(3, 52, 0.65, 0.7); tomoe(3, 69, 0.7, 1.4); } else if (e.n) { tomoe(3, 35, 0.6); tomoe(3, 60, 0.7, 1.05); } }
  else if (e.k === "byakugan") { /* no pupil at all. Only while it is used, the outline of one comes through */ if (e.on) { ring(30, small ? 7 : 3, "rgba(112,102,152,.5)"); if (!small) turn(16, () => { x.strokeStyle = "rgba(140,130,180,.3)"; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, -37); x.lineTo(0, -74); x.stroke(); }); } }
  else if (e.k === "tenseigan") { turn(8, () => { x.fillStyle = "#f4fdff"; x.beginPath(); x.moveTo(-9, -30); x.quadraticCurveTo(0, -92, 9, -30); x.fill(); }); ring(30, 5, "#14497c"); dot(17, "#0d2c4f"); dot(7, "#dff8ff"); }
  else if (e.k === "jogan") { ring(62, 4, "rgba(20,70,110,.55)"); dot(26, "#123a59"); dot(9, "#eefaff"); if (!small) turn(12, () => { x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, -30); x.lineTo(0, -56); x.stroke(); }); }
  else if (e.k === "sage") { x.fillStyle = K; x.beginPath(); x.rect(-46, -14, 92, 28); x.fill(); } else if (e.k === "beast" || e.k === "baryon") { oval(small ? 17 : 13, 66); if (e.k === "baryon") { x.fillStyle = K; x.beginPath(); x.ellipse(0, 0, 60, 11, 0, 0, 7); x.fill(); } }
  if (e.bare) { x.restore(); return; } if (e.k === "mangekyo") { x.restore(); x.save(); x.translate(cx, cy); x.scale(s, s); } x.lineWidth = e.k === "byakugan" ? 5 : 9; x.strokeStyle = e.k === "byakugan" ? "#978cbb" : "rgba(12,4,8,.85)"; x.beginPath(); x.arc(0, 0, 88, 0, 7); x.stroke();
  if (e.blind > 45) { x.globalAlpha *= Math.min(0.62, (e.blind - 40) / 95); dot(88, "#d9d3d0"); } x.restore();
}
/* which eyes somebody has. fight: they are in use.
   Whoever was born with a Sharingan has ordinary eyes until they use it, and so has a clan with a dojutsu of its own. In a portrait it shows if
   look.eyesOn says so (the switch in the wardrobe). Somebody who carries the eye of another person cannot close it, so there it always shows,
   unless look.eyesOff hides it. A Byakugan, a Rinnegan and the like never look like ordinary eyes */
export const canRest = (c) => { const e = c.eye || {}, own = c.myClan && c.clan === c.myClan.name && c.myClan.kg; return e.t === "Sharingan" ? !(e.rinnegan || e.rinne || c.copyNin || (e.graft && !e.graft.born)) : !!(own && own.kind === "dojutsu"); };
export function eyesOf(c, fight, form) {
  if (form === "sage") return { k: "sage", on: true }; if (form === "baryon") return { k: "baryon", on: true };
  const e = c.eye || {}, t = e.t || ""; const o = { blind: e.blind || 0, on: !!fight, only: (c.copyNin && t === "Sharingan" && !e.rinnegan) || (e.graft && !e.graft.born) ? "R" : undefined };
  if (form && /^(v1|v2|tbm|cloak|kcm|beast|tail)/i.test(form)) return { k: "beast", on: true };
  if (!fight && canRest(c)) { if (!(c.look && c.look.eyesOn)) return null; o.on = true; }
  if (c.look && c.look.eyesOff && !fight && !/Byakugan|Tenseigan|Jogan/.test(t)) return null;
  if (t === "Rinne Sharingan") return { ...o, k: "byakugan", third: true }; if (e.rinne) return { ...o, k: "rinne", only: undefined }; if (e.rinnegan || t === "Rinnegan") return { ...o, k: "rinnegan", n: t === "Sharingan" ? 6 : 0 };
  if (t === "Sharingan") return e.mangekyo ? { ...o, k: "mangekyo", p: e.pattern || e.power || "black", p2: e.power2, sd: e.seed, e: !!e.eternal } : e.lv ? { ...o, k: "sharingan", n: Math.min(3, e.lv) } : null;
  if (e.tenseigan || t === "Tenseigan") return { ...o, k: "tenseigan" }; if (t === "Jogan") return { ...o, k: "jogan", only: "R" }; if (t === "Byakugan") return { ...o, k: "byakugan" };
  const own = c.myClan && c.clan === c.myClan.name && c.myClan.kg; if (own && own.kind === "dojutsu" && own.eye) return { ...o, k: "made", ...own.eye, grow: (own.ways || []).slice() }; if (own && own.kind === "dojutsu") return { ...o, k: "own", p: own.iris || "petal", c: own.color }; return null;
}
/* people you only know by name wear what their clan is known for */
export const clanEyes = (name, lvl) => { const w = String(name || "").split(" ").pop(), O = eyesOfClan(w); if (O && lvl >= 25) return { k: "made", ...O.eye, grow: O.grow, on: true }; return w === "Hyuga" ? { k: "byakugan", on: lvl > 0 } : w === "Uchiha" && lvl >= 30 ? (lvl >= 85 ? { k: "mangekyo", p: PATTERNS[(String(name).length * 7 + String(name).charCodeAt(0)) % PATTERNS.length], sd: String(name).length * 31 + String(name).charCodeAt(1), on: true } : { k: "sharingan", n: lvl >= 60 ? 3 : 2, on: true }) : null; };
/* techniques that need the eye. The first one that somebody uses in a fight opens it, and it stays open */
const NEEDS = /Sharingan|Copy Wheel|Mirror Heaven|Susanoo|Izanagi|Izanami|Amaterasu|Tsukuyomi|Kamui|Kotoamatsukami/;
export const opensEye = (m, extra) => !!m && (NEEDS.test(m.name || "") || (extra || []).includes(m.name));
export const EYE_NAMES = { own: "The eyes of your clan", made: "The eyes of your clan", sharingan: "Sharingan", mangekyo: "Mangekyo Sharingan", rinnegan: "Rinnegan", rinne: "Rinne Sharingan", byakugan: "Byakugan", tenseigan: "Tenseigan", jogan: "Jogan", blank: "Eyes with a Gate open", sage: "Sage eyes", beast: "The beast's eyes", baryon: "The beast's eyes" };
