/* Whoever chose Reduced motion gets pictures that stand still, from the first one on (ui/sceneView.jsx still(), ShinobiLife.jsx) */
const { build } = require("esbuild"), fs = require("fs"), os = require("os"), path = require("path"), root = path.join(__dirname, "..");
(async () => {
  let ok = 0, no = 0; const say = (n, v) => { if (v) ok += 1; else no += 1; console.log(n + ": " + (v ? "PASS" : "FAIL")); };
  const out = path.join(os.tmpdir(), "calm-" + process.pid + ".cjs"); await build({ stdin: { contents: 'import "./systems/index.js"; export { still } from "./ui/sceneView.jsx"; export { drawChase } from "./ui/chase.js"; export { LEAP } from "./ui/leap.js";', resolveDir: path.join(root, "src/game"), loader: "js" }, bundle: true, platform: "node", format: "cjs", outfile: out, logLevel: "error", loader: { ".js": "jsx" } });
  const cls = new Set(); global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; global.document = { body: { classList: { contains: (x) => cls.has(x) } }, createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} }; const g = require(out); fs.unlinkSync(out);
  say("CA1 full motion: the pictures move", !g.still()); cls.add("sl-motion-off"); say("CA2 Reduced motion: they stand still", g.still());
  cls.clear(); global.matchMedia = (q) => ({ matches: /reduce\)/.test(q) }); say("CA3 the computer asks for less motion: they stand still", g.still());
  const main = fs.readFileSync(path.join(root, "src/ShinobiLife.jsx"), "utf8"), i = main.indexOf("[motion, setMotion] = useState("); say("CA4 the page knows it before the first picture is drawn", main.slice(i, i + 300).includes('toggle("sl-motion-off"'));
  const own = [], walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((f) => { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.jsx?$/.test(f.name)) fs.readFileSync(p, "utf8").split("\n").forEach((l, n) => { if (l.includes("matchMedia(\"(prefers-reduced-motion") && !l.includes("sl-motion-off") && !l.includes('motion === "reduced"')) own.push(f.name + ":" + (n + 1)); }); }); walk(path.join(root, "src")); say("CA5 nobody asks the computer alone " + own.join(), !own.length);
  say("CA6 a chase ends before 10 seconds", g.LEAP.at + g.LEAP.still < 10);
  console.log(ok + " passed, " + no + " failed"); process.exit(no ? 1 : 0);
})();
