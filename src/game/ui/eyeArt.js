/* Every eye there is, drawn on a canvas at any size. The shapes are the ones the awakening screens use
   (ui/scenes.jsx), so the eye in the mirror is the eye you saw open.
     { k: "sharingan", n: 1-3 } { k: "mangekyo", p: pattern, e: eternal } { k: "rinnegan", n: tomoe } { k: "rinne" }
     { k: "byakugan" } { k: "tenseigan" } { k: "jogan" } { k: "sage" } { k: "beast" } { k: "baryon" }
   only: "R" for somebody with it in one eye. on: in use, so that what shows only then shows. blind: 0-100. */
const TOMOE = "M0 -9.5 A9.5 9.5 0 1 1 -7.6 5.7 Q-17 7.5 -28 7 Q-18 -9.5 0 -9.5 Z";
const FAN = { black: "M0 -14 C24 -30 32 -58 14 -86 C48 -64 50 -26 12 -5 Z", warp: "M10 -24 C34 -30 58 -46 64 -76 C50 -60 30 -52 2 -50 C-4 -40 0 -30 10 -24 Z", bind: "M0 -6 C28 -14 40 -52 18 -88 C8 -56 -12 -36 0 -6 Z", chain: "M-11 -32 L0 -90 L11 -32 Z", dream: "M0 -15 C20 -26 26 -54 6 -82 C40 -64 44 -28 13 -6 Z" };
const K = "#080103"; const cut = {}; const path = (d) => cut[d] || (cut[d] = new Path2D(d));
export const PATTERNS = ["black", "dream", "avatar", "warp", "bind", "chain", "loop"];
/* centre, then the colour going out; ring: the dark edge */
const IRIS = {
  sharingan: ["#ff5a48", "#d3141d", "#7b070d"], mangekyo: ["#ff4b3e", "#d3141d", "#6a060c"], rinnegan: ["#ece5fb", "#b4a3dd", "#75639f"], rinne: ["#ff5a48", "#c3121c", "#6a060c"],
  byakugan: ["#ffffff", "#e9e4f6", "#b9b1d2"], tenseigan: ["#eafcff", "#58c7f0", "#1b5f9e"], jogan: ["#f2fbff", "#7fd0ee", "#2c6f9f"], sage: ["#fff2a0", "#f0bf3a", "#b5771c"], beast: ["#ffb14a", "#e2401f", "#7d1210"], baryon: ["#fff0c0", "#f0633a", "#8f1f17"],
};
import { dk, lt } from "./paper.js";
export function drawIris(x, cx, cy, r, e, t) {
  const c = e.k === "own" ? [lt(e.c, 0.45), e.c, dk(e.c, 0.5)] : IRIS[e.k]; const s = r / 88; x.save(); x.translate(cx, cy); x.scale(s, s); const spin = (t || 0) * 0.35; const small = r < 5;
  const g = x.createRadialGradient(0, 0, 0, 0, 0, 90); g.addColorStop(0, c[0]); g.addColorStop(0.55, c[1]); g.addColorStop(1, c[2]); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 90, 0, 7); x.fill();
  const ring = (q, w, col) => { x.lineWidth = w; x.strokeStyle = col || K; x.beginPath(); x.arc(0, 0, q, 0, 7); x.stroke(); }, dot = (q, col) => { x.fillStyle = col || K; x.beginPath(); x.arc(0, 0, q, 0, 7); x.fill(); };
  const turn = (n, fn, off) => { for (let i = 0; i < n; i++) { x.save(); x.rotate((off || 0) + (i * 2 * Math.PI) / n); fn(i); x.restore(); } }; const tomoe = (n, q, z, off) => turn(n, () => { x.translate(0, -q); x.scale(z, z); x.fillStyle = K; x.fill(path(TOMOE)); }, off); const oval = (rx, ry, y) => { x.fillStyle = K; x.beginPath(); x.ellipse(0, y || 0, rx, ry, 0, 0, 7); x.fill(); };
  const pattern = (p) => { if (p === "avatar") { turn(3, () => oval(15, 82)); dot(24, "#c3121c"); dot(11); } else if (p === "loop") { ring(64, small ? 8 : 3); turn(3, () => oval(15, 32, -44)); dot(16); } else { if (p === "warp") ring(33, 9); if (p === "chain") ring(36, 8); if (p === "dream") ring(84, small ? 10 : 4); turn(p === "bind" ? 4 : 3, () => { x.fillStyle = K; x.fill(path(FAN[p] || FAN.black)); }); dot(p === "warp" || p === "chain" ? 13 : 18); } };
  const tri = (a, b, w) => { x.fillStyle = K; x.beginPath(); x.moveTo(-w, -a); x.quadraticCurveTo(0, -b, w, -a); x.fill(); };
  if (e.k === "own") { /* a clan somebody founded: data/blood.js has the names */
    const p = e.p; if (p === "petal") { turn(5, () => oval(14, 26, -46)); dot(15); } else if (p === "cross") { turn(4, () => { x.fillStyle = K; x.fillRect(-7, -76, 14, 62); x.fillRect(-19, -60, 38, 10); }); dot(17); } else if (p === "slit") { oval(small ? 17 : 12, 74); turn(2, () => { x.fillStyle = K; x.fillRect(38, -5, 34, 10); }); }
    else if (p === "rings") { [28, 50, 72].forEach((q) => ring(q, small ? 9 : 6)); dot(11); turn(3, () => { x.translate(0, -50); dot(11); }); } else if (p === "star") { turn(6, () => tri(16, 142, 13)); dot(21); dot(8, c[0]); } else if (p === "hook") { ring(34, 7); turn(4, () => { x.fillStyle = K; x.beginPath(); x.moveTo(-5, -34); x.quadraticCurveTo(2, -72, 38, -70); x.quadraticCurveTo(12, -58, 9, -34); x.fill(); }); dot(12); }
    else if (p === "hex") { x.lineWidth = small ? 9 : 6; x.strokeStyle = K; x.lineJoin = "round"; [74, 40].forEach((q) => { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(Math.cos(i * 1.047) * q, Math.sin(i * 1.047) * q); x.closePath(); x.stroke(); }); turn(6, () => { x.beginPath(); x.moveTo(40, 0); x.lineTo(74, 0); x.stroke(); }); dot(14); } else { turn(7, () => { x.fillStyle = K; x.beginPath(); x.moveTo(0, -78); x.quadraticCurveTo(15, -42, 0, -34); x.quadraticCurveTo(-15, -42, 0, -78); x.fill(); }); dot(18); }
  } else if (e.k === "sharingan") { if (!small) ring(58, 2, "rgba(25,0,2,.6)"); dot(small ? 22 : 17); x.rotate(-spin); tomoe(e.n || 1, 58, small ? 1.45 : 1.05); }
  else if (e.k === "mangekyo") { x.rotate(-spin * 0.6); if (e.e) { x.save(); x.globalAlpha *= 0.5; x.rotate(1.05); x.scale(0.86, 0.86); pattern(e.p === "avatar" ? "black" : "avatar"); x.restore(); } pattern(e.p); }
  else if (e.k === "rinnegan" || e.k === "rinne") { const col = e.k === "rinne" ? "#2a0507" : "#352852"; (small ? [30, 60, 88] : [18, 35, 52, 69, 86]).forEach((q) => ring(q, small ? 8 : 4.5, col)); dot(small ? 12 : 8); if (e.k === "rinne") { tomoe(3, 35, 0.6); tomoe(3, 52, 0.65, 0.7); tomoe(3, 69, 0.7, 1.4); } else if (e.n) { tomoe(3, 35, 0.6); tomoe(3, 60, 0.7, 1.05); } }
  else if (e.k === "byakugan") { dot(30, "rgba(150,140,185,.35)"); ring(31, 3, "rgba(120,110,160,.55)"); if (!small) turn(16, () => { x.strokeStyle = "rgba(150,140,190,.35)"; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, -36); x.lineTo(0, -74); x.stroke(); }); }
  else if (e.k === "tenseigan") { turn(8, () => { x.fillStyle = "#f4fdff"; x.beginPath(); x.moveTo(-9, -30); x.quadraticCurveTo(0, -92, 9, -30); x.fill(); }); ring(30, 5, "#14497c"); dot(17, "#0d2c4f"); dot(7, "#dff8ff"); }
  else if (e.k === "jogan") { ring(62, 4, "rgba(20,70,110,.55)"); dot(26, "#123a59"); dot(9, "#eefaff"); if (!small) turn(12, () => { x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, -30); x.lineTo(0, -56); x.stroke(); }); }
  else if (e.k === "sage") { x.fillStyle = K; x.beginPath(); x.rect(-46, -14, 92, 28); x.fill(); } else if (e.k === "beast" || e.k === "baryon") { oval(small ? 17 : 13, 66); if (e.k === "baryon") { x.fillStyle = K; x.beginPath(); x.ellipse(0, 0, 60, 11, 0, 0, 7); x.fill(); } }
  x.lineWidth = 9; x.strokeStyle = e.k === "byakugan" ? "#8b82ad" : "rgba(12,4,8,.85)"; x.beginPath(); x.arc(0, 0, 88, 0, 7); x.stroke();
  if (e.blind > 45) { x.globalAlpha *= Math.min(0.62, (e.blind - 40) / 95); dot(88, "#d9d3d0"); } x.restore();
}
/* which eyes somebody has. fight: they are in use */
export function eyesOf(c, fight, form) {
  if (form === "sage") return { k: "sage", on: true }; if (form === "baryon") return { k: "baryon", on: true };
  const e = c.eye || {}, t = e.t || ""; const o = { blind: e.blind || 0, on: !!fight, only: c.copyNin && t === "Sharingan" && !e.rinnegan ? "R" : undefined };
  if (form && /^(v1|v2|tbm|cloak|kcm|beast|tail)/i.test(form)) return { k: "beast", on: true };
  if (c.look && c.look.eyesOff && !fight && !/Byakugan|Tenseigan|Jogan/.test(t)) return null;
  if (t === "Rinne Sharingan") return { ...o, k: "byakugan", third: true }; if (e.rinne) return { ...o, k: "rinne", only: undefined }; if (e.rinnegan || t === "Rinnegan") return { ...o, k: "rinnegan", n: t === "Sharingan" ? 6 : 0 };
  if (t === "Sharingan") return e.mangekyo ? { ...o, k: "mangekyo", p: e.pattern || e.power || "black", e: !!e.eternal } : e.lv ? { ...o, k: "sharingan", n: Math.min(3, e.lv) } : null;
  if (e.tenseigan || t === "Tenseigan") return { ...o, k: "tenseigan" }; if (t === "Jogan") return { ...o, k: "jogan", only: "R" }; if (t === "Byakugan") return { ...o, k: "byakugan" };
  const own = c.myClan && c.clan === c.myClan.name && c.myClan.kg; if (own && own.kind === "dojutsu" && !(c.look && c.look.eyesOff && !fight)) return { ...o, k: "own", p: own.iris || "petal", c: own.colour }; return null;
}
/* people you only know by name wear what their clan is known for */
export const clanEyes = (name, lvl) => { const w = String(name || "").split(" ").pop(); return w === "Hyuga" ? { k: "byakugan", on: lvl > 0 } : w === "Uchiha" && lvl >= 30 ? (lvl >= 85 ? { k: "mangekyo", p: PATTERNS[String(name).length % 7], on: true } : { k: "sharingan", n: lvl >= 60 ? 3 : 2, on: true }) : null; };
export const EYE_NAMES = { own: "The eyes of your clan", sharingan: "Sharingan", mangekyo: "Mangekyo Sharingan", rinnegan: "Rinnegan", rinne: "Rinne Sharingan", byakugan: "Byakugan", tenseigan: "Tenseigan", jogan: "Jogan", sage: "Sage eyes", beast: "The beast's eyes", baryon: "The beast's eyes" };
