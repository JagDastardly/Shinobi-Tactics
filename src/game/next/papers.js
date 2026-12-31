/* The paper everything is written on. A page that is almost white is hard on the eyes after an hour, so the pages of the day are an old scroll. Whoever wants another paper finds it under Options.
     PAPERS      { id: { n, d, paper: the page, card: what lies on it, line, ink: the colors of words that would be too pale on it (names as in core/theme.js), grain: how it is made, worn: how dark the edges are } }
     usePaper(id)   this one, from now on. It writes one rule into the page, and core/theme.js asks tintOf() for the colors of everything that is painted by hand
   Fibers and clouds are drawn once on two small canvases of different size and repeated, so that nobody sees where they begin again, and nothing has to be drawn while the game runs.
   At night the paper is dark, and none of this is used. tests/qol.cjs checks that every color can be read on every paper */
export const PAPERS = {
  old: { n: "Old Scroll", d: "Yellow, with fibers, clouds and worn edges. This is the normal paper.", paper: "#e9dcbf", card: "#ddcca8", line: "#b7a277", ink: { soft: "#2f3b33", dim: "#4a554d", gold: "#6a4b0c", blood: "#9a2718", good: "#205b35", bad: "#942b1e", ck: "#21557b", epic: "#553a80" }, grain: { fibers: 190, dark: 0.1, light: 0.24, cloud: 0.074, specks: 90 }, worn: 0.2 },
  parchment: { n: "Parchment", d: "Lighter, with fine fibers.", paper: "#f1e8d3", card: "#e6dbc0", line: "#c4b48f", ink: { dim: "#525e55", gold: "#75530e", blood: "#ab2c1c", good: "#24683d" }, grain: { fibers: 150, dark: 0.075, light: 0.26, cloud: 0.036, specks: 46 }, worn: 0.1 },
  soft: { n: "Soft", d: "Almost white, and almost smooth.", paper: "#f6f0e1", card: "#ebe4d1", line: "#cdc4a8", ink: {}, grain: { fibers: 70, dark: 0.045, light: 0.16, cloud: 0.015, specks: 14 }, worn: 0.04 },
  linen: { n: "Linen", d: "Gray instead of yellow, with a fine weave.", paper: "#ece9df", card: "#e0dccd", line: "#bdb8a6", ink: { dim: "#525e55", gold: "#75530e", blood: "#ab2c1c", good: "#24683d" }, grain: { weave: 0.05, fibers: 40, dark: 0.04, light: 0.16, cloud: 0.016, specks: 10 }, worn: 0.05 },
  white: { n: "White", d: "Bright and smooth, as it was before.", paper: "#fbf9f0", card: "#efeede", line: "#cfcfb6", ink: {} },
};
export const PAPER = "old";
let now = null; const made = {}, FIBER = 420, CLOUD = [1180, 940];
export const paperNow = () => now;
/* a small random number that is always the same, so that the page does not look different every time */
const dice = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
/* draws something at a place, and again on the other side of the sheet if it hangs over the edge */
const sheet = (w, h, k) => { const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext("2d"); g.scale(k, k); return { c, g, put: (x, y, m, f) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (x + i * w > -m && x + i * w < w + m && y + j * h > -m && y + j * h < h + m) { g.save(); g.translate(x + i * w, y + j * h); f(g); g.restore(); } } }; };
function grainOf(id) {
  if (made[id]) return made[id]; const G = PAPERS[id].grain, r = dice(7919), N = FIBER, a = sheet(N, N, 1), [W, H] = CLOUD, b = sheet(W, H, 0.5); b.g.fillStyle = PAPERS[id].paper; b.g.fillRect(0, 0, W, H);
  /* clouds: where the pulp was thicker or thinner. They are painted on the paper itself, because thin layers that are only laid over it would show steps */
  for (let i = 0; i < 158; i++) { const R = 52 + r() * 140, dark = r() < 0.6; b.put(r() * W, r() * H, R, (g) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, dark ? `rgba(120,86,34,${G.cloud * (0.7 + r() * 0.5)})` : `rgba(255,250,232,${G.cloud * 1.7})`); q.addColorStop(1, dark ? "rgba(120,86,34,0)" : "rgba(255,250,232,0)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); }); }
  if (G.weave) for (let i = 0; i < N; i += 3) { a.g.fillStyle = `rgba(70,64,48,${G.weave * (0.5 + r() * 0.5)})`; a.g.fillRect(i, 0, 1, N); a.g.fillStyle = `rgba(70,64,48,${G.weave * (0.4 + r() * 0.5)})`; a.g.fillRect(0, i, N, 1); }
  /* fibers, some of them lighter than the paper, and specks */
  for (let i = 0; i < G.fibers; i++) { const t = r() * 6.28, l = 12 + r() * 38, s = (r() - 0.5) * 20, light = r() < 0.45, w = 0.5 + r() * 0.7, o = (light ? G.light : G.dark) * (0.5 + r() * 0.5); a.put(r() * N, r() * N, 60, (g) => { g.rotate(t); g.strokeStyle = light ? `rgba(255,253,244,${o})` : `rgba(96,68,26,${o})`; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(-l / 2, 0); g.quadraticCurveTo(0, s, l / 2, s * 0.2); g.stroke(); }); }
  for (let i = 0; i < G.specks; i++) { const R = 0.4 + r() * 0.8, o = G.dark * (0.8 + r()); a.put(r() * N, r() * N, 3, (g) => { g.fillStyle = `rgba(96,68,26,${o})`; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); }); }
  return (made[id] = { fiber: "url(" + a.c.toDataURL("image/png") + ")", cloud: "url(" + b.c.toDataURL("image/png") + ")" });
}
const mix = (a, b, k) => { const h = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), p = h(a), q = h(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
/* the colors of core/theme.js on this paper, or null if they are the usual ones */
export function tintOf(id) { const P = PAPERS[id || now || PAPER]; if (!P || !P.grain) return null; return { bg: mix(P.paper, P.line, 0.42), ink: P.paper, panel: mix(P.paper, P.card, 0.62), panel2: P.card, line: P.line, ...P.ink, edge: "rgba(80,60,20,.2)", edgeHi: "rgba(255,252,240,.6)" }; }
export function usePaper(id) {
  if (!PAPERS[id] || id === now) return; now = id; if (typeof document === "undefined" || !document.head) return; let s = document.getElementById("nx-paper"); if (!s) { s = document.createElement("style"); s.id = "nx-paper"; document.head.appendChild(s); } const P = PAPERS[id]; if (!P.grain) { s.textContent = ""; return; }
  let G; try { G = grainOf(id); } catch (e) { G = { fiber: "none", cloud: "none" }; } const I = P.ink, day = "body[data-skin=roll][data-skin][data-skin]", V = `--paper: ${P.paper}; --card: ${P.card}; --line: ${P.line}; --grain: ${G.fiber}; --cloud: ${G.cloud}; --worn: rgba(110,76,24,${P.worn}); ${I.soft ? `--soft: ${I.soft}; ` : ""}${I.dim ? `--dim: ${I.dim}; ` : ""}${I.gold ? `--gold: ${I.gold}; ` : ""}${I.blood ? `--red: ${I.blood}; ` : ""}`;
  /* a sheet: worn edges, fibers, clouds, the paper, and around it the cloth of the village */
  const tile = (box) => `var(--grain) 0 0 / ${FIBER}px ${FIBER}px ${box}, var(--cloud) 0 0 / ${CLOUD[0]}px ${CLOUD[1]}px ${box}`, page = `radial-gradient(130% 125% at 50% 46%, #0000 58%, var(--worn)) padding-box, ${tile("padding-box")}, linear-gradient(var(--paper), var(--paper)) padding-box, var(--weave) border-box, linear-gradient(var(--cloth, #2f5d4a), var(--cloth, #2f5d4a)) border-box`, bits = `${tile("")}, linear-gradient(var(--paper), var(--paper))`;
  s.textContent = `${day}, body:not([data-skin=night]) .pre-new.pre-new { ${V} }
${day} :is(.nx-home, .nx-side, .nx-one, .nx-news, .nx-sheet:not(.is-trees):not(.is-mind):not(.is-forms)), ${day}.nx-on :is(.sl-scene, .is-roll) > div, body:not([data-skin=night]) .pre-new :is(.pr-page, .pr-hang), body:not([data-skin=night]) .pre-end > .fw-page { background: ${page} !important; }
${day} :is(.nx-p, .nx-menu, .nx-tip, .tc-side), body:not([data-skin=night]) .pre-new :is(.tm-card, .tm-menu) { background: ${bits} !important; }`;
}
