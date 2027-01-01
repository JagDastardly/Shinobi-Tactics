/* The small game that belongs to a training, over the whole page: first what it is about and who is there, then three rounds, then what it was worth.
   game.drill: { id: the training }. It is opened by game.train (ShinobiLife.jsx) when mini-games are switched on. The Training action is only spent at the end, in doTrain.
     train/list.js   the games, and who says what     train/people.js   the people of this life     train/kit.js   what every game can do
   A game that cannot start never keeps anybody from training: then it is the usual amount */
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { carvedOf } from "../ui/mountain.js";
import { builtOf } from "../core/building.js";
import { luckOf } from "../core/luck.js";
import { base } from "../core/where.js";
import { REGIMENS, gainWord, gameOf, shareOf, trainGain } from "../data/training.js";
import { FONTS } from "../next/fonts.js";
import { EYE_DRILLS } from "../powers/eyes.js";
import { H, ROUNDS, W, Z, face, forget, lastLine, round } from "../train/kit.js";
import { GAMES, withWhom } from "../train/list.js";
import { mountOf } from "../train/mounts.js";
import { castOf, kindOf, levelOf, regionOf } from "../train/people.js";
import { LAND, setLife } from "../train/region.js";
import { useDialog } from "../ui/pieces.jsx";
import { still } from "../ui/sceneView.jsx";
import { sound } from "../ui/sounds.js";

export const regOf = (id) => REGIMENS.find((r) => r.id === id) || EYE_DRILLS.find((r) => r.id === id) || null;
const FIVE = { fire: "fire", water: "water", wind: "wind", earth: "earth", lightning: "lightning", ice: "water", snow: "water", wood: "earth", lava: "fire", boil: "water", storm: "lightning", dust: "earth", magnet: "wind", explosion: "earth", scorch: "fire", swift: "wind", steel: "earth", crystal: "earth" };
export const releaseOf = (c) => { const l = (c.natures || []).map((n) => String(n).toLowerCase()); return l.find((n) => ["fire", "water", "wind", "earth", "lightning"].includes(n)) || l.map((n) => FIVE[n.split(" ")[0]]).find(Boolean) || null; };
/* everything that one game has to know about this life */
export function setUp(c, reg) {
  const g = GAMES[gameOf(reg, c.drills || 0)]; if (!g) return null; const lv = levelOf(c), v = regionOf(c), where = kindOf(c), cast = castOf(c, (c.drills || 0) + reg.id), W0 = withWhom(g, cast, lv, c.drills || 0), home = base(c);
  setLife({ v, town: (({ stage, age, pad, is, weather, ...t }) => { void age; void pad; void is; void weather; return stage && stage !== "now" ? { ...t, stage } : t; })(builtOf(c, home)), faces: v === "konoha" && where === "village" ? carvedOf(c) : null, mark: where === "village" && !!LAND[home], out: where === "rogue" ? 1 : 0 });
  return { g, lv, v, pal: W0.id, person: W0.p, line: W0.line, make: () => round(g.make, { still: still(), lv, v, people: cast, pal: W0.id, line: W0.line, title: reg.n, seed: c.drills || 0, el: releaseOf(c), mount: c.summon ? mountOf(c.summon, null) : null, eye: !!(c.eye && c.eye.lv), where }) };
}
const Head = ({ L, size }) => { const ref = useRef(null); useEffect(() => { const s = face(L, 40), e = ref.current; if (!e) return; e.width = s.c.width; e.height = s.c.height; e.getContext("2d").drawImage(s.c, 0, 0); }, [L]); return <canvas ref={ref} aria-hidden style={{ width: size || 72, height: size || 72, flex: "none" }} />; };
const WON = [["Not Your Day", "You learned much less than usual."], ["All Right", "You learned a little less than usual."], ["Well Done", "You learned more than usual."], ["Excellent", "You learned much more than usual."]];

function Drill({ game, c, reg }) {
  const box = useRef(null), cv = useRef(null), X = useRef(null), S = useRef(null), [at, setAt] = useState("card"), live = useRef("card"), go = (p) => { live.current = p; setAt(p); }, left = useRef(false);
  const leave = (play) => { if (left.current) return; left.current = true; game.setDrill(null); if (play !== undefined) game.doTrain(reg, play || undefined); };
  /* Escape stops for a moment while it is running, and is the same as the second button everywhere else */
  const ref = useDialog(() => { const p = live.current; if (p === "play") go("stop"); else if (p === "stop") go("play"); else if (p === "done") leave({ n: S.current.over.n }); else leave(); });
  if (X.current === null) { try { X.current = setUp(c, reg) || false; } catch (e) { console.error("drill", e); X.current = false; } }
  const V = X.current, size = () => { const r = box.current.getBoundingClientRect(); if (!r.width) return; const k = Math.max(0.5, Math.min(2.2, (r.width / W) * Math.min(2, window.devicePixelRatio || 1))); if (Math.abs(k - Z.k) > 0.04) { Z.k = k; forget(); } const w = Math.round(W * Z.k), h = Math.round(H * Z.k), e = cv.current; if (e.width !== w || e.height !== h) { e.width = w; e.height = h; } };
  const paint = () => { size(); const g = cv.current.getContext("2d"); g.setTransform(Z.k, 0, 0, Z.k, 0, 0); g.clearRect(0, 0, W, H); S.current.draw(g); };
  const fail = (e) => { if (left.current) return; console.error("drill", e); leave(null); };
  useEffect(() => () => { left.current = true; forget(); }, []);
  useLayoutEffect(() => { if (!V) { leave(null); return undefined; } const first = () => { try { S.current = V.make(); paint(); } catch (e) { fail(e); } }; first(); let on = true; if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 30px "NX Head"'), document.fonts.load('600 20px "NX Text"')]).then(() => { if (on && live.current === "card") { forget(); first(); } }, () => {}); const R = new ResizeObserver(() => { if (S.current && live.current !== "play" && !left.current) try { paint(); } catch (e) { fail(e); } }); R.observe(box.current); return () => { on = false; R.disconnect(); }; }, []); // eslint-disable-line
  useEffect(() => {
    if (at !== "play") return undefined; let raf = 0, was = 0; const tick = (ts) => { if (left.current || !box.current) return; raf = requestAnimationFrame(tick); const d = was ? Math.min(0.05, (ts - was) / 1000) : 0.016; was = ts; try { const end = S.current.step(d); paint(); if (end) { const n = S.current.over.n; sound(n === 3 ? "master" : n === 2 ? "learn" : "page"); go("done"); } } catch (e) { cancelAnimationFrame(raf); fail(e); } }; raf = requestAnimationFrame(tick);
    const key = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key), down = (e) => { if (e.key === "Escape" || e.key === "Tab" || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; const k = key(e), s = S.current; s.keys[k] = true; if (k === " " && V.g.space) s.down(s.mx, s.my); else s.key(k); }, up = (e) => { const k = key(e), s = S.current; s.keys[k] = false; if (k === " " && V.g.space) s.up(); }, off = () => { const s = S.current; if (s.held) s.up(); s.keys = {}; }, let0 = () => { if (S.current.held) S.current.up(); };
    window.addEventListener("keydown", down, true); window.addEventListener("keyup", up, true); window.addEventListener("blur", off); window.addEventListener("pointerup", let0); return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", down, true); window.removeEventListener("keyup", up, true); window.removeEventListener("blur", off); window.removeEventListener("pointerup", let0); off(); };
  }, [at]); // eslint-disable-line
  if (!V) return null;
  const spot = (e) => { const r = cv.current.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; }, start = () => { try { S.current = V.make(); go("play"); } catch (e) { fail(e); } }, rows = (n) => Object.keys(reg.s).map((k) => gainWord(c, k, trainGain(c, reg, k, shareOf(n, luckOf(c))))).join(" · "), over = S.current && S.current.over, n = over ? over.n : 0, p = V.person;
  const who = (words) => <div className="dr-who"><Head L={p.L} /><div><b>{p.n}</b>{words ? <q>{words}</q> : <span>{p.role}</span>}</div></div>;
  return <div className="dr" role="dialog" aria-modal="true" aria-label={reg.n} tabIndex={-1} ref={ref} data-drill={reg.id} data-game={V.g.id} data-at={at}><style>{FONTS + CSS}</style>
    <div className="dr-s" ref={box}><canvas ref={cv} role="img" aria-label={V.g.rule} onPointerDown={(e) => { if (at !== "play") return; e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* fine without */ } S.current.down(...spot(e)); }} onPointerMove={(e) => { if (at === "play") S.current.move(...spot(e)); }} />
      {at === "card" && <div className="dr-c"><h2>{reg.n}</h2><p>{V.g.rule}</p><p className="is-how">{V.g.how}</p>{who()}<p className="is-how">The better it goes, the more you learn.</p><div className="dr-r"><button className="is-main" data-do="drill-start" autoFocus onClick={start}>Start</button><button data-do="drill-plain" title="You learn the usual amount" onClick={() => leave(null)}>Without the Game</button><button data-do="drill-no" onClick={() => leave()}>Not Now</button></div></div>}
      {at === "stop" && <div className="dr-c"><h2>Stop Here?</h2><p>The rounds that have already worked count, and the other ones do not.</p><div className="dr-r"><button className="is-main" autoFocus onClick={() => go("play")}>Keep Going</button><button data-do="drill-stop" onClick={() => leave({ n: S.current.toks.filter(Boolean).length })}>Stop Here</button></div></div>}
      {at === "done" && <div className="dr-c"><h2>{WON[n][0]}</h2><div className="dr-k" role="img" aria-label={n + " of " + ROUNDS + " rounds worked"}>{[0, 1, 2].map((i) => <i key={i} data-on={S.current.toks[i] ? 1 : undefined}>{S.current.toks[i] ? "✓" : "–"}</i>)}</div><p>{WON[n][1]}</p><p className="is-how">{rows(n)}</p>{who(lastLine(p, n))}<div className="dr-r"><button className="is-main" data-do="drill-end" autoFocus onClick={() => leave({ n })}>Go On</button></div></div>}
    </div>
    <div className="dr-b"><b>{reg.n}</b><span>{V.g.how}</span>{at === "play" && <button data-do="drill-pause" onClick={() => go("stop")}>Stop</button>}</div>
  </div>;
}
const CSS = `.dr { position: fixed; inset: 0; z-index: 900; background: #0c0812; color: #f5ecd9; outline: 0; display: grid; grid-template-rows: minmax(0, 1fr) 56px; justify-items: center; font-family: "NX Text", "Segoe UI", sans-serif; font-size: 17px; line-height: 1.45; animation: drIn .3s both; } @keyframes drIn { from { opacity: 0; } }
.dr-s { position: relative; align-self: center; width: min(100vw, calc((100vh - 56px) * 1.66667)); aspect-ratio: 5 / 3; overflow: hidden; } .dr-s > canvas { display: block; width: 100%; height: 100%; touch-action: none; }
.dr-b { display: flex; align-items: center; gap: 18px; width: min(100vw, calc((100vh - 56px) * 1.66667)); box-sizing: border-box; padding: 0 20px; } .dr-b b { font-family: "NX Head", Georgia, serif; font-size: 19px; } .dr-b span { color: #c4b8c6; margin-right: auto; } .dr-b button { min-height: 40px; padding: 0 18px; border-radius: 5px; border: 1px solid #ffffff3a; background: #1c1526; color: inherit; font: inherit; cursor: pointer; } .dr-b button:hover { border-color: #e6bd55; }
.dr-c { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(600px, 92%); max-height: 96%; overflow: auto; box-sizing: border-box; padding: 24px 32px 26px; background: #f3e8cf; color: #2a2030; border-radius: 4px; box-shadow: 0 16px 48px rgba(8, 4, 14, .6); text-align: center; } .dr-c h2 { margin: 0; font-family: "NX Head", Georgia, serif; font-weight: 700; font-size: 32px; line-height: 1.15; } .dr-c p { margin: 10px 0 0; font-size: 18.5px; } .dr-c p.is-how { color: #6a5868; font-size: 16.5px; }
.dr-who { display: flex; align-items: center; gap: 14px; margin-top: 16px; padding: 10px 14px; background: #fbf4e2; border-radius: 4px; text-align: left; } .dr-who b, .dr-who span, .dr-who q { display: block; } .dr-who span { color: #6a5868; } .dr-who q { quotes: none; font-size: 18.5px; }
.dr-r { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 18px; } .dr-r button { min-height: 46px; padding: 0 20px; border-radius: 5px; border: 1px solid #c9b894; background: #fbf4e2; color: inherit; font: inherit; cursor: pointer; } .dr-r button:hover { border-color: #2a2030; } .dr-r button.is-main { background: #c0402f; border-color: #c0402f; color: #fff6ea; font-weight: 700; } .dr button:focus-visible { outline: 3px solid #e6bd55; outline-offset: 2px; }
.dr-k { display: flex; justify-content: center; gap: 10px; margin-top: 14px; } .dr-k i { width: 38px; height: 38px; border-radius: 50%; background: #b9b2be; color: #fff6ea; display: grid; place-items: center; font: 700 21px "NX Head", Georgia, serif; } .dr-k i[data-on] { background: #c0402f; } .sl-motion-off .dr { animation: none; }
/* on a large screen the scene is large, and so are the words in front of it */ @media (min-width: 1800px) and (min-height: 940px) { .dr-c { zoom: 1.16; } } @media (min-width: 2300px) and (min-height: 1180px) { .dr-c { zoom: 1.42; } .dr-b > * { zoom: 1.2; } }
@media (max-height: 640px) { .dr-c { padding: 14px 22px 16px; } .dr-c h2 { font-size: 25px; } .dr-c p { font-size: 16px; margin-top: 7px; } .dr-who { margin-top: 10px; } .dr-r { margin-top: 12px; } }`;
export function drillPage(game) { const { c, drill } = game; if (!drill || !c) return null; const reg = regOf(drill.id); return reg ? <Drill key={reg.id + (c.drills || 0)} game={game} c={c} reg={reg} /> : null; }
