/* npm run banner: draws docs/screens/will-of-fire.jpg, the picture for Update 20, with the paper that the game itself is cut from.
     node tools/banner.mjs [where to save it]   needs Playwright, as the tests do (docs/DEVELOPING.md) */
import path from "path"; import fs from "fs"; import { createRequire } from "module"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2] || path.join(here, "../docs/screens/will-of-fire.jpg"), { build } = await import("esbuild");
const art = String.raw`
import { cloud, dk, lock, lt, mix, oval, rnd, scissors, smooth } from "./ui/paper.js";
import { drawLook, heightOf } from "./ui/figures.js";
import { mend, randomLook } from "./data/looks.js";
const W = 1280, H = 640, Z = 1.5, el = document.getElementById("c"); el.width = W * Z; el.height = H * Z; const g = el.getContext("2d"); g.scale(Z, Z);
const layer = (fn) => { const c = document.createElement("canvas"); c.width = W * Z; c.height = H * Z; const x = c.getContext("2d"); x.scale(Z, Z); fn(x); return c; }, put = (c) => g.drawImage(c, 0, 0, W, H);
const glow = (x, X, Y, r, col, a) => { const q = x.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, col + a); q.addColorStop(1, col + "00"); x.fillStyle = q; x.fillRect(X - r, Y - r, r * 2, r * 2); };
const FX = 906, FY = 566;
/* the evening, the sun and the far hills */
const S = scissors(g, 520, { edge: 0.5 });
{ const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "#2a2350"); q.addColorStop(0.55, "#a4506a"); q.addColorStop(1, "#f0955a"); g.fillStyle = q; g.fillRect(0, 0, W, H); S.cut([[-20, -20], [W + 20, -20], [W + 20, H + 20], [-20, H + 20]], "rgba(0,0,0,0)", { flat: 1 }); }
glow(g, 906, 232, 420, "#ffd08a", "88"); [[176, "#e98a5c"], [148, "#f7b56c"], [120, "#ffe0a0"]].forEach(([q, c]) => S.cut(smooth(oval(906, 232, q)), c));
[[60, 40, 60], [560, 46, 50], [1160, 84, 80], [1030, 42, 38]].forEach(([x, y, r]) => { S.cut(cloud(x, y, r * 1.7, r * 0.5, 9, 0.3), "#8a5478"); S.cut(cloud(x - r * 0.3, y + r * 0.16, r * 1.1, r * 0.33, 7, 0.3), "#b9727f", { hold: 0.6 }); });
const ridge = (p, col) => S.cut(smooth([[-40, H + 40, 1], [-40, p[0][1], 1]].concat(p, [[W + 40, p[p.length - 1][1], 1], [W + 40, H + 40, 1]])), col);
ridge([[0, 330], [150, 286], [300, 330], [470, 292], [640, 352], [800, 372], [960, 352], [1110, 300], [1240, 338]], "#a04a5c");
/* those who came before: along the ridge, each with a flame, larger the nearer they are to now */
const flame = (x, X, Y, s, k) => { const T = scissors(x, s * 5, { hold: 0.7 }); T.cut(lock(X, Y + s * 0.5, X + s * 0.12, Y - s * 1.5, s * 1.1, 0.12), "#e2602f"); T.cut(lock(X, Y + s * 0.42, X - s * 0.05, Y - s * 0.8, s * 0.66, -0.1), "#ffb84a", { hold: 0.4 }); if (k) T.cut(lock(X, Y + s * 0.35, X, Y - s * 0.25, s * 0.34, 0), "#fff0bc", { flat: 1 }); };
const line = (c) => [[0, 452], [90, 432], [250, 412], [430, 422], [590, 444], [720, 470], [900, 486], [1100, 470], [1280, 436]];
const old = [[112, 430, 78, { hat: "straw", coat: "cape", carry: "staff", build: "mid" }], [214, 418, 92, { hairB: "long", hairF: "part", coat: "haori", carry: "sword", build: "slim" }], [326, 418, 106, { hairF: "slick", hairB: "knot", coat: "haori", carry: "hip", build: "broad" }], [452, 427, 122, { hairB: "high", hairF: "curtain", coat: "cloak", carry: "scroll", build: "mid" }], [590, 446, 140, { hairF: "curtain", hairB: "long", coat: "none", over: "armour", carry: "sword", build: "mid", height: "tall" }]];
const PLAIN = { skin: "#f7d7bd", hairC: "#2d2320", mask: "none", glasses: "none", beard: "none", scar: "none", mark: "none", pet: "none", over: "none", under: "none", coat: "none", carry: "none", neck: "none", tie: "none", hands: "none", hairM: "none", hat: "none", band: "konoha", height: "mid", coatP: "none", legs: "trousers", feet: "sandals", top: "gi", nose: "line", mouth: "flat", eyes: "soft", brow: "plain" };
const person = (o) => mend({ ...randomLook("Will of Fire", { gender: o.g || "m" }), ...PLAIN, ...o });
const stand = (x, L, X, Y, h, right, pose) => { x.save(); x.fillStyle = "rgba(24,8,26,.34)"; x.beginPath(); x.ellipse(X, Y + 1, h * 0.2, h * 0.026, 0, 0, 7); x.fill(); x.translate(X, Y); drawLook(x, { band: "konoha", ...L }, h / heightOf(L, 1), { up: false, right }, pose || {}); x.restore(); };
ridge(line(), "#6d3350");
old.forEach(([X, Y, h, o], i) => { put(layer((x) => { stand(x, person(o), X, Y, h, true, {}); x.globalCompositeOperation = "source-atop"; x.globalAlpha = 0.93 - i * 0.045; x.fillStyle = mix("#7d3b58", "#43203f", i / 4); x.fillRect(0, 0, W, H); })); const hx = X + h * 0.2, hy = Y - h * 0.34, fx = X + h * 0.27, fy = Y - h * 0.66; const T = scissors(g, h); T.cut([[hx - h * 0.028, hy + h * 0.09], [hx + h * 0.012, hy + h * 0.1], [fx + h * 0.028, fy + h * 0.04], [fx - h * 0.024, fy + h * 0.03]], "#4a2836", { hold: 0.6 }); glow(g, fx, fy, h * 0.62, "#ffb050", "80"); flame(g, fx, fy, h * 0.1, 1); });
/* the roofs of the village, and the hill they stand on now */
const house = (x, y, w, up, col, i) => { for (let k = 0; k <= up; k++) { const q = w * (1 - k * 0.16), b = y - k * w * 0.5; S.cut([[x - q * 0.4, b - w * 0.34, 1], [x + q * 0.4, b - w * 0.34, 1], [x + q * 0.4, b + w * 0.4, 1], [x - q * 0.4, b + w * 0.4, 1]], lt(col, 0.07), { hold: 0.5 }); [-0.2, 0.06].forEach((d, n) => { if (rnd(i * 3 + n, k + 2) > 0.36) { const wx = x + q * d, wy = b - w * 0.17; glow(g, wx + w * 0.07, wy + w * 0.08, w * 0.34, "#ffc25a", "44"); S.cut([[wx, wy], [wx + w * 0.14, wy], [wx + w * 0.14, wy + w * 0.16], [wx, wy + w * 0.16]], "#ffd98a", { flat: 1, plain: 1 }); } }); S.cut(smooth([[x - q * 0.66, b - w * 0.28, 1], [x - q * 0.3, b - w * 0.4], [x, b - w * 0.62, 1], [x + q * 0.3, b - w * 0.4], [x + q * 0.66, b - w * 0.28, 1], [x, b - w * 0.31]]), dk(col, 0.16), { hold: 0.6 }); } };
for (let i = 0; i < 25; i++) house(-20 + i * 54 + (rnd(i, 1) - 0.5) * 22, 528 + (rnd(i, 2) - 0.5) * 14 + (i > 12 ? 8 : 0), 50 + rnd(i, 3) * 20, i % 5 === 2 ? 2 : i % 3 === 0 ? 1 : 0, "#57304f", i);
ridge([[0, 546], [180, 552], [420, 548], [640, 552], [900, 556], [1280, 548]], "#452645");
for (let i = 0; i < 19; i++) house(8 + i * 71 + (rnd(i, 4) - 0.5) * 26, 576 + (rnd(i, 5) - 0.5) * 10, 62 + rnd(i, 6) * 22, i % 4 === 1 ? 1 : 0, "#3e2444", i + 40);
ridge([[0, 612], [260, 604], [520, 592], [760, 560], [1010, 554], [1180, 550], [1280, 554]], "#2f1b39"); ridge([[0, 640], [420, 630], [760, 604], [1000, 604], [1280, 596]], "#241530");
glow(g, FX, FY - 30, 400, "#ff9a3c", "70");
/* three who are alive */
const people = [
  [person({ skin: "#f0c7a2", hairC: "#dcd8d0", hairF: "part", hairB: "long", eyeL: "#3a2a22", eyeR: "#3a2a22", beard: "goatee", beardC: "#dcd8d0", brow: "plain", eyes: "narrow", mouth: "smile", top: "tunic", topC: "#6b3a34", trimC: "#d9b06a", coat: "haori", coatC: "#7c3b30", coatP: "hem", patC: "#d9a441", legs: "wide", legsC: "#3a2c34", neckC: "#d9a441", build: "mid", height: "tall", age: 66 }), 768, 580, 318, true],
  [person({ skin: "#f7d7bd", hairC: "#2d2320", hairF: "part", hairB: "long", eyeL: "#3a2a22", eyeR: "#3a2a22", eyes: "almond", mouth: "smile", hat: "band", top: "vest", topC: "#4d6a50", trimC: "#c9b98a", under: "long", underC: "#26304a", legsC: "#26304a", hands: "fingerless", neckC: "#26304a", build: "mid", height: "tall", age: 36 }), 1046, 580, 318, false],
  [person({ g: "f", skin: "#f7d7bd", hairC: "#17151c", hairF: "bowl", hairB: "bob", eyeL: "#3a2a22", eyeR: "#3a2a22", eyes: "soft", mouth: "smile", mark: "blush", top: "gi", topC: "#2f7f86", trimC: "#f2e2bc", under: "tee", underC: "#f2e2bc", legs: "shorts", legsC: "#4a2f45", neck: "scarf", neckC: "#b5402c", build: "mid", kid: 2, age: 8 }), 1172, 602, 206, false]];
people.forEach(([L, X, Y, h, r]) => { put(layer((x) => { stand(x, L, X, Y, h, r, {}); x.globalCompositeOperation = "source-atop"; const q = x.createRadialGradient(FX, FY - 70, 20, FX, FY - 70, 330); q.addColorStop(0, "rgba(255,170,80,.40)"); q.addColorStop(0.5, "rgba(255,130,60,.12)"); q.addColorStop(1, "rgba(40,14,50,.36)"); x.fillStyle = q; x.fillRect(0, 0, W, H); })); });
/* the fire */
{ const T = scissors(g, 300); [[-46, 20, 52, 6, "#5b3a2a"], [48, 22, -50, 4, "#6e4732"], [-30, 26, 34, 24, "#7d543a"]].forEach(([a, b, c, d, col]) => { const w = 9, n = Math.hypot(c - a, d - b), u = [-(d - b) / n * w, (c - a) / n * w]; T.cut([[FX + a + u[0], FY + b + u[1]], [FX + c + u[0], FY + d + u[1]], [FX + c - u[0], FY + d - u[1]], [FX + a - u[0], FY + b - u[1]]], col); T.cut(oval(FX + c, FY + d, 5, w), lt(col, 0.35), { hold: 0.4 }); });
  const tongues = [[-44, 74, 26, 0.10, "#a82e2a"], [46, 82, 26, -0.10, "#a82e2a"], [-24, 124, 34, -0.08, "#c9402c"], [28, 112, 32, 0.08, "#c9402c"], [2, 168, 40, 0.06, "#d9532c"], [-34, 62, 24, 0.08, "#ee7a2f"], [36, 66, 24, -0.08, "#ee7a2f"], [-12, 104, 32, 0.08, "#f0892f"], [16, 92, 30, -0.08, "#f0892f"], [-20, 52, 20, -0.06, "#ffb84a"], [22, 54, 20, 0.06, "#ffb84a"], [0, 80, 28, 0.05, "#ffc45a"], [0, 52, 20, 0, "#ffe08a"], [0, 30, 12, 0, "#fff6d2"]];
  tongues.forEach(([a, h, w, b, col], i) => T.cut(lock(FX + a, FY + 16, FX + a * 0.62 + (i % 2 ? 5 : -5), FY + 8 - h, w, b), col, { hold: i > 8 ? 0.4 : 0.8 }));
  g.save(); g.globalCompositeOperation = "screen"; glow(g, FX, FY - 40, 190, "#ffa040", "55"); g.restore();
  for (let i = 0; i < 34; i++) { const k = rnd(i, 3), x = FX + (rnd(i, 1) - 0.5) * (70 + k * 210) - k * 30, y = FY - 150 - k * 360, s = 2.2 + rnd(i, 5) * 3.6 * (1.1 - k * 0.5); if (y < 26) continue; glow(g, x, y, s * 4, "#ffb050", "55"); T.cut(lock(x, y + s, x + (rnd(i, 6) - 0.5) * s * 1.6, y - s * 1.5, s * 1.1, 0.14), i % 3 ? "#ffb84a" : "#f0742f", { hold: 0.3, plain: 1 }); } }
/* the name, cut out as well */
const words = (t, X, Y, font, col, sp) => { g.save(); g.font = font; g.letterSpacing = (sp || 0) + "px"; g.shadowColor = "rgba(18,8,28,.6)"; g.shadowBlur = 9 * Z; g.shadowOffsetX = 2.5 * Z; g.shadowOffsetY = 4 * Z; g.fillStyle = col; g.fillText(t, X, Y); g.shadowColor = "transparent"; g.lineWidth = 0.8; g.strokeStyle = "rgba(255,246,222,.55)"; g.strokeText(t, X, Y); g.restore(); };
document.fonts.ready.then(() => { const F = "Georgia, Gelasio, serif";
  /* darker toward the edges */ const v = g.createRadialGradient(W * 0.6, H * 0.52, 330, W * 0.55, H * 0.5, 820); v.addColorStop(0, "rgba(16,6,26,0)"); v.addColorStop(1, "rgba(16,6,26,.5)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
  words("SHINOBI TACTICS", 68, 122, "700 27px " + F, "#ffd98a", 7.5); words("Will of Fire", 60, 226, "700 104px " + F, "#fff4da", -2.5); words("UPDATE 20", 68, 272, "700 24px Cambria, Caladea, " + F, "#ffc890", 6);
  document.title = "done"; });
`;
const r = await build({ stdin: { contents: art, resolveDir: path.join(here, "../src/game"), loader: "js" }, bundle: true, format: "iife", write: false, logLevel: "error", loader: { ".js": "jsx" } });
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const b = await chromium.launch(fs.existsSync(process.env.SL_CHROMIUM || "/opt/pw-browsers/chromium") ? { executablePath: process.env.SL_CHROMIUM || "/opt/pw-browsers/chromium" } : {}); const page = await b.newPage(); page.on("pageerror", (e) => { console.log("error: " + e.message); process.exitCode = 1; });
await page.setContent('<body><canvas id="c"></canvas></body>'); await page.addScriptTag({ content: r.outputFiles[0].text }); await page.waitForFunction(() => document.title === "done", null, { timeout: 60000 });
const url = await page.evaluate(() => document.getElementById("c").toDataURL("image/jpeg", 0.9)); fs.writeFileSync(out, Buffer.from(url.split(",")[1], "base64")); await b.close(); console.log(out + ", " + Math.round(fs.statSync(out).size / 1024) + " KB");
