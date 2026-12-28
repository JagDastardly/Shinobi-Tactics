/* node tools/banner23.mjs: draws docs/screens/the-cleansed-meridians.jpg, the picture for Update 23: the Inner Mind, as the game draws it.
     node tools/banner23.mjs [where to save it]   needs Playwright, as the tests do (docs/DEVELOPING.md) */
import path from "path"; import fs from "fs"; import { createRequire } from "module"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2] || path.join(here, "../docs/screens/the-cleansed-meridians.jpg"), { build } = await import("esbuild");
const art = String.raw`
import { mindPaint } from "./ui/mindArt.js";
const W = 1280, H = 640, Z = 1.5, X = 366, el = document.getElementById("c"); el.width = W * Z; el.height = H * Z; const g = el.getContext("2d"); g.scale(Z, Z);
/* the same sky goes on to the left of the picture that the game draws */
{ const q = g.createLinearGradient(0, 0, 0, H); [[0, "#141129"], [0.5, "#2b2350"], [0.82, "#5a4170"], [1, "#8a5f7c"]].forEach(([t, c]) => q.addColorStop(t, c)); g.fillStyle = q; g.fillRect(0, 0, W, H); }
const mind = document.createElement("canvas"); mind.width = 960 * Z; mind.height = H * Z; const m = mind.getContext("2d"); m.scale(Z, Z); mindPaint(m, [{ v: 6, on: 1 }, { v: -3 }, { v: 5, on: 1 }, { v: -6 }, { v: 7, on: 1 }, { v: 3 }], { hair: "#4a2f3a", long: true });
/* its left edge fades into the sky */
m.globalCompositeOperation = "destination-in"; { const q = m.createLinearGradient(0, 0, 190, 0); q.addColorStop(0, "rgba(0,0,0,0)"); q.addColorStop(1, "#000"); m.fillStyle = q; m.fillRect(0, 0, 960, H); } g.drawImage(mind, X, 0, 960, H);
for (let i = 0; i < 46; i++) { const r = (n) => { const v = Math.sin(i * 91.7 + n * 47.3) * 43758.5; return v - Math.floor(v); }; g.fillStyle = "rgba(255,241,218," + (0.14 + r(4) * 0.45) + ")"; g.beginPath(); g.arc(r(1) * 420, r(2) * 420, 0.6 + r(3) * 1.1, 0, 7); g.fill(); }
{ const q = g.createLinearGradient(0, 0, W * 0.56, 0); q.addColorStop(0, "rgba(16,12,38,.62)"); q.addColorStop(1, "rgba(16,12,38,0)"); g.fillStyle = q; g.fillRect(0, 0, W, H); }
/* the name, cut out as well */
const words = (t, X, Y, font, col, sp) => { g.save(); g.font = font; g.letterSpacing = (sp || 0) + "px"; g.shadowColor = "rgba(10,6,26,.7)"; g.shadowBlur = 9 * Z; g.shadowOffsetX = 2.5 * Z; g.shadowOffsetY = 4 * Z; g.fillStyle = col; g.fillText(t, X, Y); g.shadowColor = "transparent"; g.lineWidth = 0.8; g.strokeStyle = "rgba(255,246,222,.5)"; g.strokeText(t, X, Y); g.restore(); };
document.fonts.ready.then(() => { const F = "Georgia, Gelasio, serif";
  words("SHINOBI TACTICS", 68, 132, "700 27px " + F, "#ffd98a", 7.5); words("The Cleansed", 62, 222, "700 71px " + F, "#fff4da", -2.2); words("Meridians", 62, 304, "700 71px " + F, "#fff4da", -2.2); words("UPDATE 23", 68, 354, "700 24px Cambria, Caladea, " + F, "#9fe0f4", 6);
  document.title = "done"; });
`;
const r = await build({ stdin: { contents: art, resolveDir: path.join(here, "../src/game"), loader: "js" }, bundle: true, format: "iife", write: false, logLevel: "error", loader: { ".js": "jsx" } });
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const b = await chromium.launch(fs.existsSync(process.env.SL_CHROMIUM || "/opt/pw-browsers/chromium") ? { executablePath: process.env.SL_CHROMIUM || "/opt/pw-browsers/chromium" } : {}); const page = await b.newPage(); page.on("pageerror", (e) => { console.log("error: " + e.message); process.exitCode = 1; });
await page.setContent('<body><canvas id="c"></canvas></body>'); await page.addScriptTag({ content: r.outputFiles[0].text }); await page.waitForFunction(() => document.title === "done", null, { timeout: 60000 });
const url = await page.evaluate(() => document.getElementById("c").toDataURL("image/jpeg", 0.9)); fs.writeFileSync(out, Buffer.from(url.split(",")[1], "base64")); await b.close(); console.log(out + ", " + Math.round(fs.statSync(out).size / 1024) + " KB");
