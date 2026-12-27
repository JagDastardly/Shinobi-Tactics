/* node tools/banner22.mjs: draws docs/screens/earning-your-place.jpg, the picture for Update 22, with the paper that the game itself is cut from.
     node tools/banner22.mjs [where to save it]   needs Playwright, as the tests do (docs/DEVELOPING.md) */
import path from "path"; import fs from "fs"; import { createRequire } from "module"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2] || path.join(here, "../docs/screens/earning-your-place.jpg"), { build } = await import("esbuild");
const art = String.raw`
import "./systems/index.js";
import { drawScene } from "./ui/sceneMaker.js";
import { oval, scissors } from "./ui/paper.js";
import { builtOf } from "./core/building.js";
import { newChar } from "./core/helpers.js";
import { drawLook, heightOf } from "./ui/figures.js";
import { cultureLook } from "./data/cultures.js";
const W = 1280, H = 640, Z = 1.5, el = document.getElementById("c"); el.width = W * Z; el.height = H * Z; const g = el.getContext("2d"); g.scale(Z, Z);
const c = newChar("Aki Mori", "f", "yuki", "Civilian-born", "founding"); c.year = 912; c.village = "yuki";
/* a teacher and three children on the way home, in the snow */
const cast = [["kin1", "f", 3, 742, 408, 0], ["kin7", "f", 1, 884, 300, 0], ["kin6", "m", 1, 1006, 318, 0], ["kin9", "f", 1, 1130, 296, 1]];
drawScene(g, W, H, { stage: "town", place: "village", time: "evening", air: "yuki", seed: "earning", town: builtOf(c, "yuki"), weather: "snow", back: "", front: "" }, () => cast.forEach(([seed, sex, rank, x, tall, left]) => { const L = { ...cultureLook(seed, { vid: "yuki", gender: sex, rank, art: 2 }), band: "yuki", mask: "none", scar: "none", mark: "none", ...(rank < 2 ? { kid: 1, beard: "none" } : {}) }, y = H * 0.955, S = scissors(g, W, { edge: 0.6 }); S.cut(oval(x, y + 2, tall * 0.17, tall * 0.03), "rgba(20,10,30,.24)", { flat: 1, plain: 1 }); g.save(); g.translate(x, y); drawLook(g, L, tall / heightOf({}, 1), { up: false, right: !left, t: 1 }, {}); g.restore(); }));
{ const q = g.createLinearGradient(0, 0, W * 0.62, 0); q.addColorStop(0, "rgba(24,20,52,.78)"); q.addColorStop(1, "rgba(24,20,52,0)"); g.fillStyle = q; g.fillRect(0, 0, W, H); }
/* the name, cut out as well */
const words = (t, X, Y, font, col, sp) => { g.save(); g.font = font; g.letterSpacing = (sp || 0) + "px"; g.shadowColor = "rgba(18,8,28,.6)"; g.shadowBlur = 9 * Z; g.shadowOffsetX = 2.5 * Z; g.shadowOffsetY = 4 * Z; g.fillStyle = col; g.fillText(t, X, Y); g.shadowColor = "transparent"; g.lineWidth = 0.8; g.strokeStyle = "rgba(255,246,222,.55)"; g.strokeText(t, X, Y); g.restore(); };
document.fonts.ready.then(() => { const F = "Georgia, Gelasio, serif";
  /* darker toward the edges */ const v = g.createRadialGradient(W * 0.6, H * 0.52, 330, W * 0.55, H * 0.5, 820); v.addColorStop(0, "rgba(16,6,26,0)"); v.addColorStop(1, "rgba(16,6,26,.5)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
  words("SHINOBI TACTICS", 68, 122, "700 27px " + F, "#ffd98a", 7.5); words("Earning", 60, 226, "700 98px " + F, "#fff4da", -2.5); words("Your Place", 60, 322, "700 98px " + F, "#fff4da", -2.5); words("UPDATE 22", 68, 370, "700 24px Cambria, Caladea, " + F, "#ffc890", 6);
  document.title = "done"; });
`;
const r = await build({ stdin: { contents: art, resolveDir: path.join(here, "../src/game"), loader: "js" }, bundle: true, format: "iife", write: false, logLevel: "error", loader: { ".js": "jsx" } });
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const b = await chromium.launch(fs.existsSync(process.env.SL_CHROMIUM || "/opt/pw-browsers/chromium") ? { executablePath: process.env.SL_CHROMIUM || "/opt/pw-browsers/chromium" } : {}); const page = await b.newPage(); page.on("pageerror", (e) => { console.log("error: " + e.message); process.exitCode = 1; });
await page.setContent('<body><canvas id="c"></canvas></body>'); await page.addScriptTag({ content: r.outputFiles[0].text }); await page.waitForFunction(() => document.title === "done", null, { timeout: 60000 });
const url = await page.evaluate(() => document.getElementById("c").toDataURL("image/jpeg", 0.9)); fs.writeFileSync(out, Buffer.from(url.split(",")[1], "base64")); await b.close(); console.log(out + ", " + Math.round(fs.statSync(out).size / 1024) + " KB");
