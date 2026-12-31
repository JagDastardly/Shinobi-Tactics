/* Somebody leaves their village. A window over everything else: the headband lies on the ground, and the player pulls a kunai across the mark with their own hand. How the line runs is kept (core/cut.js), and every picture of this person shows it from then on (gash in ui/figureBand.js).
     cutOverlay(game)   game.cut = { mode, go, then }      mode "choice": they have chosen it, and can turn back until the line is across. On that moment go() makes it happen, and there is no way back
                                                           mode "after": it has happened to them (c.cutAsk), and the headband is still whole      mode "again": a new line for the same headband, from the wardrobe
     <CutBand />        the headband and the kunai       <Worn />   and then they put it on
   It is finished as soon as a line goes across the mark. Shorter ones stay where they are, and count together. Nobody has to be able to pull a mouse: "Scratch It Now" does it alone.
   The drawing and the feel of it are in ui/cutPlate.js, the sound in ui/scrape.js, what it means in systems/leaving.js */
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { bring, pack, taken } from "../core/cut.js";
import { SERIF, UI } from "../core/theme.js";
import { table } from "../ui/cutPlate.js";
import { worn } from "../ui/cutWorn.js";
import { scraper } from "../ui/scrape.js";
import { still } from "../ui/sceneView.jsx";
import { bandOf, lookOfLife } from "../ui/figures.js";
import { hidden } from "../data/looks.js";
import { OPEN, OVER, wear, whole } from "../systems/leaving.js";
import { likeOf } from "../core/where.js";
import { vName2 } from "../world/incidents.js";
import { villageExists } from "../world/kagelines.js";
import { useDialog } from "../ui/pieces.jsx";

const touch = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
/* say: { before, done: [title, text], back: what the way out is called }. onDone: the line is across. onNext: go on. onBack: out of here, as long as it is not. again: they may begin once more, because nothing hangs on it */
export function CutBand({ band, cloth, place, year, seed, say, onDone, onNext, onBack, again: more }) {
  const box = useRef(null), cv = useRef(null), T = useRef(null), snd = useRef(undefined), calm = still(), [S, setS] = useState(null), [done, setDone] = useState(false), [miss, setMiss] = useState(0), [begun, setBegun] = useState(false), next = useRef(null), last = useRef(null); last.current = onDone;
  /* a sound is only possible after somebody has pressed something */ const sound = () => (snd.current === undefined ? null : snd.current), wake = () => { if (!snd.current) snd.current = scraper(); };
  useLayoutEffect(() => { const e = box.current, f = () => { const w = e.clientWidth, h = e.clientHeight; setS((q) => (q && q[0] === w && q[1] === h ? q : [w, h])); }; f(); const R = new ResizeObserver(f); R.observe(e); return () => R.disconnect(); }, []);
  useEffect(() => {
    if (!S || !S[0] || !S[1]) return undefined; const e = cv.current, z = Math.min(1.6, window.devicePixelRatio || 1, 2900 / S[0]), g = e.getContext("2d"), had = T.current ? T.current.lines() : null, over = T.current && T.current.state.done !== null; e.width = Math.round(S[0] * z); e.height = Math.round(S[1] * z);
    const t = (T.current = table({ w: S[0], h: S[1], z, band, cloth, seed: seed || 7, calm, sound, onStart: () => setBegun(true), onMiss: (n) => setMiss(n), onDone: (l) => { setDone(true); if (last.current) last.current(pack(l, year)); } })); if (had && had.length) { t.put(had); Object.assign(t.state, { t: 9, landed: true, touched: true, ...(over ? { done: 0, cross: 0 } : {}) }); }
    let raf = 0, was = 0; const tick = (now) => { raf = requestAnimationFrame(tick); const d = was ? Math.min(0.1, (now - was) / 1000) : 0; was = now; t.step(d); t.draw(g); }; raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [S, band, cloth]); // eslint-disable-line
  useEffect(() => () => { if (snd.current) snd.current.stop(); }, []); useEffect(() => { if (done && next.current) next.current.focus({ preventScroll: true }); }, [done]);
  const at = (e) => { const r = cv.current.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pointerType === "mouse" ? 0 : e.pressure || 0]; }, hand = useRef(null);
  const down = (e) => { if (e.button || !T.current) return; wake(); if (!T.current.down(...at(e))) return; hand.current = e.pointerId; try { cv.current.setPointerCapture(e.pointerId); } catch (x) { /* a pointer that is already gone */ } if (e.pointerType !== "mouse" && navigator.vibrate) navigator.vibrate(12); };
  const move = (e) => { if (!T.current) return; const l = e.nativeEvent.getCoalescedEvents ? e.nativeEvent.getCoalescedEvents() : []; (l.length ? l : [e]).forEach((q) => T.current.move(...at(q))); if (e.pointerType !== "mouse" && hand.current !== null && T.current.state.metal && navigator.vibrate) navigator.vibrate(6); };
  const up = () => { if (hand.current === null) return; hand.current = null; if (T.current) T.current.up(); };
  const again = () => { setDone(false); setMiss(0); setBegun(false); T.current.again(); };
  const ref = useDialog(done || !onBack || say.stay ? null : onBack);
  return <div className="cutb" role="dialog" aria-modal="true" aria-label={done ? say.done[0] : "Scratch Through the Mark"} tabIndex={-1} ref={(e) => { box.current = e; ref.current = e; }} data-done={done || undefined} data-begun={begun || undefined} style={{ fontFamily: UI }}>
    <style>{CSS}</style><canvas ref={cv} role="img" aria-label={"Your headband with the mark of " + place + (done ? ". It is scratched through." : " and a kunai.")} style={S ? { width: S[0], height: S[1] } : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
    <header className="cutb-t" aria-live="polite"><h2 style={{ fontFamily: SERIF }}>{done ? say.done[0] : "Scratch Through the Mark"}</h2><p>{done ? say.done[1] : miss ? "The line has to go all the way across the mark. What you have scratched so far stays." : (touch() ? "Put your finger on the plate and pull the kunai across the mark of " : "Hold the mouse button down and pull the kunai across the mark of ") + place + "." + (say.before ? " " + say.before : "")}</p></header>
    <footer className="cutb-b">{done ? <><button type="button" className="is-main" ref={next} data-do="cut-on" onClick={onNext}>Put It On</button>{more && <button type="button" data-do="cut-again" onClick={again}>Start Over</button>}</> : <><button type="button" data-do="cut-auto" onClick={() => { wake(); T.current.auto(); }}>Scratch It Now</button>{onBack && <button type="button" data-do="cut-back" onClick={onBack}>{say.back}</button>}</>}</footer>
  </div>;
}
/* and then they put it on. children: whatever a page wants to have beside them */
export function Worn({ look, band, like, title, text, label = "Go On", onDone, at, children }) { const ref = useDialog(null), go = useRef(null); useEffect(() => { if (go.current) go.current.focus({ preventScroll: true }); }, []);
  const box = useRef(null), cv = useRef(null), calm = still(), [S, setS] = useState(null), sig = JSON.stringify(look);
  useLayoutEffect(() => { const e = box.current, f = () => { const w = e.clientWidth, h = e.clientHeight; setS((q) => (q && q[0] === w && q[1] === h ? q : [w, h])); }; f(); const R = new ResizeObserver(f); R.observe(e); return () => R.disconnect(); }, []);
  useEffect(() => { if (!S || !S[0] || !S[1]) return undefined; const e = cv.current, z = Math.min(1.5, window.devicePixelRatio || 1, 2700 / S[0]), g = e.getContext("2d"); e.width = Math.round(S[0] * z); e.height = Math.round(S[1] * z); const W = worn({ w: S[0], h: S[1], z, look, band, like, calm, at }); let raf = 0, was = 0; const tick = (now) => { if (!calm) raf = requestAnimationFrame(tick); const d = was ? Math.min(0.1, (now - was) / 1000) : 0; was = now; W.step(d); W.draw(g); }; raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [S, sig, band]); // eslint-disable-line
  return <div className="cutb is-worn" role="dialog" aria-modal="true" aria-label={title || "Your headband"} tabIndex={-1} ref={(e) => { box.current = e; ref.current = e; }} style={{ fontFamily: UI }}><style>{CSS}</style><canvas ref={cv} aria-hidden style={S ? { width: S[0], height: S[1] } : undefined} />{children}
    <footer className="cutb-b is-high" style={at && at !== 0.5 ? { right: "auto", width: at * 200 + "%" } : undefined}>{title && <div className="cutb-t is-low"><h2 style={{ fontFamily: SERIF }}>{title}</h2>{text && <p>{text}</p>}</div>}<div><button type="button" className="is-main" ref={go} data-do="cut-go" onClick={onDone}>{label}</button></div></footer></div>;
}
/* ---------- in the game ---------- */
const ON = ["band", "tilt", "tiltL", "side", "hair", "long", "cap", "guard"];
/* for this picture the headband is on the head, wherever it is worn otherwise, and nothing covers the face */
const facing = (c) => { const L = lookOfLife(c); return { ...L, hat: ON.includes(L.hat) ? L.hat : "band", ...(hidden(L) ? { mask: "none" } : {}), pet: "none" }; };
function Leaving({ game, mode }) {
  const { c, commit, cut, setCut } = game, [step, setStep] = useState("cut"), place = villageExists(c, c.village) || c.rogue ? vName2(c.village) : "the " + c.land, first = useRef({ band: c.cutAsk || !c.rogue || mode === "again" ? bandOf(c) : "blank", cloth: lookOfLife(c).bandC }), free = mode === "again", wide = typeof window !== "undefined" && window.innerWidth > 1080;
  /* what should have happened may not work (commit in src/ShinobiLife.jsx leaves the life as it was then). Nobody is told that they have left if they have not */ const over = useRef(false); useEffect(() => { if (over.current && mode === "choice" && !c.rogue) setCut(null); });
  /* the line is across: now it is true */ const done = (x) => { over.current = true; if (mode === "choice") { bring(x); cut.go(); taken(); } else { if (!cut) setCut({ mode }); commit((c2) => { c2.cut = x; delete c2.cutAsk; whole(c2, false); }); } }, close = () => { const t = cut && cut.then; setCut(null); if (t) setTimeout(t, 0); };
  if (step === "cut") return <CutBand {...first.current} place={place} year={c.year} seed={7 + (c.birthYear % 90)} again={free} onDone={done} onNext={() => { if (!free) commit((c2) => wear(c2)); setStep("worn"); }} onBack={mode === "after" ? () => commit((c2) => { delete c2.cutAsk; whole(c2, true); }) : () => setCut(null)}
    say={{ before: mode === "choice" ? "When the line is across, you are a missing-nin, and you cannot take it back." : mode === "after" ? "You do not have a village anymore." : "", back: mode === "after" ? "Keep It Whole" : "Turn Back", /* a key that closes windows does not decide that */ stay: mode === "after", done: free ? ["The Mark Is Scratched Through", "Your headband stays the way you have scratched it."] : ["You Are a Missing-nin", "Everybody who sees this headband knows that you have left " + place + ". You cannot take it back, and it stays the way you have scratched it."] }} />;
  return <Worn look={facing(c)} band={first.current.band} like={likeOf(c, c.village)} at={!free && wide ? 0.35 : 0.5} title={c.name} text={free ? "Every picture of you shows this scratch from now on." : "Missing-nin from " + place + ". " + OVER} onDone={close}>{!free && <section className="cutw-new" aria-label="Open to you now"><h3 style={{ fontFamily: SERIF }}>Open to You Now</h3><ul>{OPEN.map(([n, d]) => <li key={n}><b>{n}</b><span>{d}</span></li>)}</ul></section>}</Worn>;
}
/* nothing else may be open when it comes by itself: a fight that has just ended, and what a scene has to say, go first */
export function cutOverlay(game) {
  const { c, cut, screen, bt, quest, arrival, yearFlash, film } = game; if (!c || screen !== "play" || c.alive === false) return null; if (cut) return <Leaving key={c.name + cut.mode} game={game} mode={cut.mode} />;
  if (!c.cutAsk || bt || quest || arrival || yearFlash != null || film || c.sceneOut || c.dilemma || c.scene || c.trial || c.raid || c.hit || c.pending) return null; return <Leaving key={c.name + "after"} game={game} mode="after" />;
}
const CSS = `.cutb { position: fixed; inset: 0; z-index: 900; background: #07060f; color: #f6f1e4; overflow: hidden; } .cutb canvas { position: absolute; inset: 0; display: block; cursor: none; touch-action: none; user-select: none; -webkit-user-select: none; } .cutb[data-done] canvas { cursor: default; }
.cutb-t { position: absolute; left: 0; right: 0; top: 5.5%; padding: 0 24px; text-align: center; pointer-events: none; text-shadow: 0 2px 18px #05040c, 0 1px 3px #05040c; } .cutb-t h2 { margin: 0; font-size: clamp(27px, 2.7vw, 54px); font-weight: 700; line-height: 1.08; } .cutb-t p { margin: 10px auto 0; max-width: 40em; font-size: clamp(16px, 1.05vw, 21px); line-height: 1.45; text-wrap: balance; }
.cutb-b { position: absolute; left: 0; right: 0; bottom: 4.5%; display: flex; justify-content: center; gap: 12px; pointer-events: none; } .cutb-b button { pointer-events: auto; min-height: 44px; padding: 0 20px; border-radius: 5px; border: 1px solid #ffffff42; background: #0b0916e0; color: #f6f1e4; font: inherit; font-size: 16px; cursor: pointer; } .cutb-b button.is-main { background: #b5301f; border-color: #d0523f; } .cutb-b button:hover { filter: brightness(1.2); } .cutb-b button:focus-visible { outline: 2px solid #f2d9a0; outline-offset: 2px; }
.cutb.is-worn canvas { cursor: default; } .cutb-b.is-high { flex-direction: column; align-items: center; gap: 16px; } .cutb-t.is-low { position: static; }
.cutw-new { position: absolute; right: 5.5%; top: 50%; transform: translateY(-50%); width: min(480px, 34vw); padding: 24px 28px 26px; background: #0b0916d0; border: 1px solid #ffffff2e; border-radius: 6px; } .cutw-new h3 { margin: 0 0 6px; font-size: clamp(22px, 1.6vw, 30px); line-height: 1.15; } .cutw-new ul { list-style: none; margin: 0; padding: 0; } .cutw-new li { padding: 12px 0; border-top: 1px solid #ffffff24; } .cutw-new li:first-child { border-top: 0; } .cutw-new b { display: block; font-size: 18px; } .cutw-new span { display: block; margin-top: 2px; font-size: 16px; line-height: 1.4; color: #ddd6c6; }
@media (max-width: 1080px) { .cutb.is-worn { overflow-y: auto; } .cutw-new { position: relative; right: auto; top: auto; transform: none; width: auto; margin: 16px 16px 0; } .cutb.is-worn .cutb-b { position: relative; bottom: auto; margin: 14px 0 20px; } }`;
