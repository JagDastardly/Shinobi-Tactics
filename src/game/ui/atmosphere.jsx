/* All of the game's own CSS */
import React from "react";
import { T, THEME } from "../core/theme.js";

export function atmosphere(game) {
  const { accent } = game;
  return (
    <style>{`
      @keyframes slIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
      @keyframes slPulse { 0%,100% { opacity: 1; } 50% { opacity: .35; } }
      @keyframes slSheen { 0% { background-position: -180% 0; } 100% { background-position: 280% 0; } }
      @keyframes slRise { from { opacity: 0; transform: translateY(14px) scale(.99); } to { opacity: 1; transform: none; } }
      .sl-in { animation: slIn .34s cubic-bezier(.2,.7,.3,1) both; }
      .sl-rise { animation: slRise .4s cubic-bezier(.2,.7,.3,1) both; }
      .sl-live { animation: slPulse 1.5s ease-in-out infinite; }
      .sl-bar { position: relative; overflow: hidden; }
      .sl-bar::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,.22), transparent); background-size: 220% 100%; animation: slSheen 2.8s linear infinite; }
      .sl-card { transition: transform .16s ease, border-color .16s ease, background .16s ease; }
      .sl-card:hover { transform: translateY(-1px); }
      .sl-card:active { transform: translateY(0) scale(.995); }
      .sl-row:not(:disabled):hover { border-color: ${accent}aa !important; background: linear-gradient(180deg, ${T.panel2} 0%, ${T.panel} 100%) !important; box-shadow: 0 1px 0 rgba(255,255,255,.04) inset, 0 6px 18px rgba(0,0,0,.45), 0 0 0 1px ${accent}22 !important; }
      .sl-row:not(:disabled):hover .sl-chev { transform: translateX(2px); opacity: 1; }
      @keyframes slDrift { 0% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(0,-14px,0) scale(1.04); } 100% { transform: translate3d(0,0,0) scale(1); } }
      @keyframes slYear { 0% { opacity: 0; transform: scale(.94); letter-spacing: .5em; } 22% { opacity: 1; } 74% { opacity: 1; transform: scale(1); letter-spacing: .18em; } 100% { opacity: 0; transform: scale(1.02); } }
      /* ---------- the year turn, in full ---------- */
      @keyframes yrVeil { 0% { opacity: 0; } 12% { opacity: 1; } 78% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes yrRing { 0% { transform: scale(.15) rotate(0deg); opacity: 0; } 18% { opacity: .9; } 100% { transform: scale(2.6) rotate(140deg); opacity: 0; } }
      @keyframes yrSeal { 0% { transform: scale(.55) rotate(-90deg); opacity: 0; } 30% { opacity: .85; } 70% { opacity: .55; } 100% { transform: scale(1.5) rotate(90deg); opacity: 0; } }
      @keyframes yrRise { 0% { transform: translateY(26px) scale(.92); opacity: 0; filter: blur(7px); } 40% { opacity: 1; filter: blur(0); } 82% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(-12px) scale(1.03); } }
      @keyframes yrSweep { 0% { transform: translateX(-140%) skewX(-14deg); } 100% { transform: translateX(240%) skewX(-14deg); } }
      @keyframes yrEmber { 0% { transform: translate(0,0) scale(1); opacity: 0; } 15% { opacity: .95; } 100% { transform: translate(var(--dx), -62vh) scale(.3); opacity: 0; } }
      @keyframes yrTick { 0% { opacity: 0; transform: translateY(8px); } 30% { opacity: 1; transform: none; } 80% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes yrLine { 0% { transform: scaleX(0); opacity: 0; } 25% { opacity: 1; } 70% { transform: scaleX(1); opacity: 1; } 100% { opacity: 0; } }
      /* the year turning over: the old number leaves, the new one arrives */
      @keyframes yrOut { 0% { transform: translateY(0); opacity: .75; } 55%,100% { transform: translateY(-115%); opacity: 0; } }
      @keyframes yrIn  { 0%,14% { transform: translateY(115%); opacity: 0; } 62% { transform: translateY(0); opacity: 1; } 84% { opacity: 1; } 100% { opacity: 0; transform: translateY(-9%); } }
      @keyframes yrBand { 0% { transform: scaleX(0); opacity: 0; } 22% { opacity: 1; } 76% { transform: scaleX(1); opacity: 1; } 100% { opacity: 0; } }
      @keyframes yrRace { 0% { transform: translateX(-60vw); opacity: 0; } 18% { opacity: 1; } 82% { opacity: .5; } 100% { transform: translateX(60vw); opacity: 0; } }
      .yr-veil { animation: yrVeil 1.25s ease-in-out both; }
      .yr-ring { animation: yrRing 1.6s cubic-bezier(.16,.8,.3,1) both; }
      .yr-seal { animation: yrSeal 2s cubic-bezier(.2,.7,.3,1) both; }
      .yr-rise { animation: yrRise 1.6s cubic-bezier(.16,.85,.3,1) both; }
      .yr-sweep { animation: yrSweep 1.5s cubic-bezier(.4,0,.2,1) .25s both; }
      .yr-ember { animation: yrEmber 1.7s ease-out both; }
      .yr-tick { animation: yrTick 1.25s ease-out both; }
      .yr-line { animation: yrLine 1.5s cubic-bezier(.2,.8,.3,1) both; transform-origin: center; }
      .yr-out { animation: yrOut 1.25s cubic-bezier(.5,0,.2,1) both; }
      .yr-in { animation: yrIn 1.25s cubic-bezier(.2,.85,.25,1) both; }
      .yr-band { animation: yrBand 1.25s cubic-bezier(.2,.8,.3,1) both; transform-origin: center; }
      .yr-race { animation: yrRace 1.1s cubic-bezier(.4,0,.3,1) .1s both; }
      @keyframes slFill { from { width: 0; } }

      @keyframes slGlowPulse { 0%,100% { box-shadow: 0 0 0 0 ${accent}00; } 50% { box-shadow: 0 0 22px 2px ${accent}55; } }
      .sl-atmos { animation: slDrift 26s ease-in-out infinite; will-change: transform; }
      .sl-year { animation: slYear 1.25s cubic-bezier(.2,.7,.3,1) both; }
      .sl-fill { transition: width .55s cubic-bezier(.2,.7,.3,1); }
      .sl-hero { animation: slGlowPulse 2.6s ease-in-out infinite; }
      .sl-grain { background-image: radial-gradient(rgba(255,255,255,.028) 1px, transparent 1px); background-size: 3px 3px; }

      /* ================= VILLAGE ART: ambient life in the backdrop ================= */
      @keyframes vDriftA { 0% { transform: translateX(-4%); } 50% { transform: translateX(4%); } 100% { transform: translateX(-4%); } }
      @keyframes vDriftB { 0% { transform: translateX(6%); } 50% { transform: translateX(-6%); } 100% { transform: translateX(6%); } }
      @keyframes vTwinkle { 0%, 100% { opacity: .18; } 50% { opacity: .95; } }
      @keyframes vFlicker { 0%, 92%, 100% { opacity: 0; } 93% { opacity: .85; } 94.5% { opacity: .15; } 96% { opacity: .7; } 97% { opacity: 0; } }
      @keyframes vRain { 0% { transform: translateY(-14%); } 100% { transform: translateY(14%); } }
      @keyframes vMote { 0% { transform: translate(0,0); opacity: 0; } 10% { opacity: .34; } 88% { opacity: .18; } 100% { transform: translate(var(--mx,10px),-120px); opacity: 0; } }
      @keyframes vShimmer { 0%, 100% { transform: scaleY(1) translateY(0); } 50% { transform: scaleY(1.015) translateY(-1px); } }
      @keyframes vSweepSlow { 0% { transform: translateX(-140%) skewX(-10deg); opacity: 0; } 12% { opacity: .5; } 45% { opacity: 0; } 100% { transform: translateX(240%) skewX(-10deg); opacity: 0; } }
      @keyframes vSunPulse { 0%, 100% { opacity: .45; } 50% { opacity: .75; } }
      .v-cloudA { animation: vDriftA 24s ease-in-out infinite; will-change: transform; }
      .v-cloudB { animation: vDriftB 34s ease-in-out infinite; will-change: transform; }
      .v-twinkle { animation: vTwinkle 3.2s ease-in-out infinite; }
      .v-flicker { animation: vFlicker 8s ease-in-out infinite; }
      .v-rain { animation: vRain .65s linear infinite; }
      .v-mote { animation: vMote linear infinite; will-change: transform, opacity; }
      .v-shimmer { animation: vShimmer 6s ease-in-out infinite; transform-origin: center bottom; }
      .v-sweep { animation: vSweepSlow 9s ease-in-out infinite; }
      .v-sun { animation: vSunPulse 5s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) {
        .v-cloudA, .v-cloudB, .v-twinkle, .v-flicker, .v-rain, .v-mote, .v-shimmer, .v-sweep, .v-sun { animation: none !important; }
      }
      body.sl-motion-off .v-cloudA, body.sl-motion-off .v-cloudB, body.sl-motion-off .v-twinkle,
      body.sl-motion-off .v-flicker, body.sl-motion-off .v-rain, body.sl-motion-off .v-mote,
      body.sl-motion-off .v-shimmer, body.sl-motion-off .v-sweep, body.sl-motion-off .v-sun { animation: none !important; }

      /* ================= ARRIVAL: the first sight of a place ================= */
      @keyframes arrFade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes arrOut { from { opacity: 1; } to { opacity: 0; } }
      @keyframes arrArt { 0% { transform: scale(1.18); filter: blur(3px) saturate(.6) brightness(.7); opacity: .3; } 100% { transform: scale(1); filter: blur(0) saturate(1) brightness(1); opacity: 1; } }
      @keyframes arrVeil { 0% { opacity: 0; } 35% { opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes arrSweep { 0% { transform: translateX(-130%) skewX(-12deg); opacity: 0; } 10% { opacity: .55; } 42% { opacity: 0; } 100% { transform: translateX(230%) skewX(-12deg); opacity: 0; } }
      @keyframes arrTick { 0% { opacity: 0; transform: translateY(10px); } 35% { opacity: 1; transform: none; } 82% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes arrTitle { 0% { opacity: 0; transform: translateY(26px) scale(.96); letter-spacing: .8em; filter: blur(6px); } 45% { opacity: 1; filter: blur(0); } 85% { opacity: 1; transform: none; letter-spacing: .02em; } 100% { opacity: 0; transform: translateY(-8px); } }
      @keyframes arrLine { 0% { transform: scaleX(0); opacity: 0; } 30% { opacity: 1; } 78% { transform: scaleX(1); opacity: 1; } 100% { opacity: 0; } }
      @keyframes arrSub { 0% { opacity: 0; transform: translateY(14px); } 45% { opacity: 1; transform: none; } 85% { opacity: 1; } 100% { opacity: 0; } }
      .arr-wrap { animation: arrFade .5s ease both; }
      .arr-wrap.arr-leave { animation: arrOut .45s ease both; }
      .arr-art { animation: arrArt 4.4s cubic-bezier(.16,.8,.3,1) both; }
      .arr-veil { animation: arrVeil 4.4s ease both; }
      .arr-sweep { animation: arrSweep 2.6s ease-out .7s both; }
      .arr-tick { animation: arrTick 4.4s ease both; }
      .arr-title { animation: arrTitle 4.4s cubic-bezier(.2,.7,.3,1) .15s both; }
      .arr-line { animation: arrLine 4.4s ease .3s both; transform-origin: center; }
      .arr-sub { animation: arrSub 4.4s ease .4s both; }
      @media (prefers-reduced-motion: reduce) {
        .arr-art, .arr-veil, .arr-sweep, .arr-tick, .arr-title, .arr-line, .arr-sub { animation-duration: .01s !important; }
      }
      body.sl-motion-off .arr-art, body.sl-motion-off .arr-veil, body.sl-motion-off .arr-sweep,
      body.sl-motion-off .arr-tick, body.sl-motion-off .arr-title, body.sl-motion-off .arr-line,
      body.sl-motion-off .arr-sub { animation-duration: .01s !important; }

      /* ================= DEPTH: real 3D surfaces ================= */
      /* perspective creates a containing block for fixed elements, so it must never sit on an
         ancestor of a modal or overlay — it lives on the tile decks and nothing else. */
      .sl-3d, .sl-deck { perspective: 1200px; perspective-origin: 50% 20%; }
      .sl-card3 {
        position: relative; transform-style: preserve-3d;
        transition: transform .22s cubic-bezier(.2,.8,.3,1), box-shadow .22s ease, border-color .18s ease;
        will-change: transform;
      }
      .sl-card3::before {
        content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
        background: linear-gradient(160deg, rgba(255,255,255,.12), rgba(255,255,255,0) 42%);
        opacity: .85;
      }
      .sl-card3::after {
        content: ""; position: absolute; left: 6%; right: 6%; bottom: -10px; height: 16px; border-radius: 50%;
        background: radial-gradient(ellipse at center, rgba(0,0,0,.55), transparent 72%);
        filter: blur(6px); opacity: 0; transition: opacity .22s ease; pointer-events: none; z-index: -1;
      }
      @media (hover: hover) {
        .sl-card3:not(:disabled):hover { transform: translateY(-3px) rotateX(4deg) scale(1.012); }
        .sl-card3:not(:disabled):hover::after { opacity: 1; }
      }
      .sl-card3:not(:disabled):active { transform: translateY(1px) rotateX(-2deg) scale(.985); transition-duration: .09s; }

      /* ================= CLICK: ripple + press ================= */
      @keyframes slRipple { from { transform: scale(0); opacity: .48; } to { transform: scale(2.6); opacity: 0; } }
      .sl-ripple { position: absolute; border-radius: 50%; pointer-events: none; width: 120px; height: 120px;
        margin-left: -60px; margin-top: -60px; background: radial-gradient(circle, currentColor 0%, transparent 68%);
        animation: slRipple .55s cubic-bezier(.2,.7,.3,1) forwards; }
      @keyframes slPressGlow { 0% { box-shadow: 0 0 0 0 currentColor; opacity: .5; } 100% { box-shadow: 0 0 0 14px transparent; opacity: 0; } }
      .sl-press { animation: slPressGlow .5s ease-out forwards; }

      /* ================= 4K / high-DPI ================= */
      @media (min-width: 1900px) {
        .sl-wrap { max-width: 1720px !important; }
        .sl-deck { gap: 14px !important; }
        .sl-scale { font-size: 17px; }
      }
      @media (min-width: 2600px) {
        .sl-wrap { max-width: 2200px !important; }
        .sl-scale { font-size: 19px; }
      }
      @media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
        .sl-grain { background-size: 2px 2px; opacity: .38; }
      }

      /* ================= MOBILE SHELL ================= */
      .sl-safe-b { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .sl-safe-t { padding-top: env(safe-area-inset-top, 0px); }
      @media (max-width: 640px) {
        .sl-card3:not(:disabled):hover { transform: none; }
        .sl-card3:not(:disabled):active { transform: scale(.975); }
        .sl-dock { position: sticky; bottom: 0; z-index: 30; }
        .sl-feed-sm { max-height: 42vh !important; }
      }

      /* ---------- motion ---------- */
      @keyframes slHit { 0% { transform: translate(0,0); } 20% { transform: translate(-6px,3px); } 40% { transform: translate(5px,-3px); } 60% { transform: translate(-3px,-2px); } 80% { transform: translate(3px,2px); } 100% { transform: translate(0,0); } }
      @keyframes slFlash { 0% { opacity: .55; } 100% { opacity: 0; } }
      @keyframes slPop { 0% { transform: scale(.7); opacity: 0; } 45% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
      @keyframes slFloat { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(-34px); opacity: 0; } }
      @keyframes slBarPulse { 0%,100% { filter: brightness(1); } 50% { filter: brightness(1.5); } }
      @keyframes slEye { 0% { transform: scale(.4) rotate(-40deg); opacity: 0; } 40% { opacity: .9; } 100% { transform: scale(1.9) rotate(20deg); opacity: 0; } }
      @keyframes slSlideUp { from { transform: translateY(14px); opacity: 0; } to { transform: none; opacity: 1; } }
      .sl-hit { animation: slHit .34s cubic-bezier(.36,.07,.19,.97); }
      .sl-flash { opacity: 0; animation: slFlash .45s ease-out forwards; }
      .sl-pop { animation: slPop .3s cubic-bezier(.2,.8,.3,1) both; }
      .sl-float { animation: slFloat 1s ease-out forwards; }
      .sl-eye { animation: slEye 1.1s ease-out both; }
      .sl-slide { animation: slSlideUp .34s cubic-bezier(.2,.8,.3,1) both; }
      .sl-lowhp { animation: slBarPulse 1.1s ease-in-out infinite; }
      /* ---------- Infinite Tsukuyomi ---------- */
      @keyframes tskRise { from { transform: translate(-50%, 40%); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }
      @keyframes tskEye { 0% { opacity: 0; transform: scale(.4) rotate(-90deg); } 100% { opacity: 1; transform: scale(1) rotate(0deg); } }
      @keyframes tskSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes tskFlash { 0% { opacity: 0; } 20% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes tskRed { from { opacity: 0; } to { opacity: 1; } }
      @keyframes tskRoot { from { stroke-dashoffset: 400; } to { stroke-dashoffset: 0; } }
      @keyframes tskCocoon { from { opacity: 0; transform: scaleY(.2); } to { opacity: .95; transform: scaleY(1); } }
      @keyframes tskLook { from { transform: translateY(0); } to { transform: translateY(-4px); } }
      @keyframes tskLine { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
      @keyframes tskOut { 0%, 82% { opacity: 1; } 100% { opacity: 0; } }
      .tsk-moon { animation: tskRise 1.6s cubic-bezier(.2,.7,.3,1) both; }
      .tsk-eye { transform-box: fill-box; transform-origin: center; animation: tskEye 1.3s cubic-bezier(.2,.8,.3,1) 1.4s both, tskSpin 40s linear 2.7s infinite; }
      .tsk-flash { opacity: 0; animation: tskFlash 1.6s ease-out 2.6s both; }
      .tsk-red { animation: tskRed 2.4s ease-in 2.8s both; }
      .tsk-root { stroke-dasharray: 400; animation: tskRoot 2.6s ease-out 4.4s both; }
      .tsk-cocoon { transform-box: fill-box; transform-origin: bottom; animation: tskCocoon .9s ease-out both; }
      .tsk-person { animation: tskLook .8s ease-out both; }
      .tsk-line { animation: tskLine .8s ease-out both; }
      .tsk-short { animation: tskOut 4.2s linear both; }
      .tsk-short .tsk-moon { animation-duration: .9s; }
      .tsk-short .tsk-eye { animation-delay: .5s, 1.8s; }
      .tsk-short .tsk-flash { animation-delay: 1.2s; }
      .tsk-short .tsk-red { animation-delay: 1.1s; animation-duration: 1s; }
      .tsk-short .tsk-root, .tsk-short .tsk-cocoon { display: none; }
      .tsk-skip .tsk-moon, .tsk-skip .tsk-eye, .tsk-skip .tsk-red, .tsk-skip .tsk-root, .tsk-skip .tsk-cocoon, .tsk-skip .tsk-person, .tsk-skip .tsk-line { animation: none !important; }
      .tsk-skip .tsk-flash { display: none; }
      @keyframes mdArt { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: none; } }
      @keyframes mdArc { from { stroke-dashoffset: 120; } to { stroke-dashoffset: 0; } }
      .md-art { animation: mdArt 1s ease-out .2s both; }
      .sa-arc { animation: mdArc 2.2s linear infinite; }
      body.sl-motion-off .md-art, body.sl-motion-off .sa-arc { animation: none !important; }
      .md-choice2:hover { background: rgba(255,255,255,.08) !important; }
      body.sl-motion-off .tsk *, body.sl-motion-off .tsk { animation: none !important; }
      body.sl-motion-off .tsk-flash, body.sl-motion-off .tsk-short { display: none !important; }
      @media (prefers-reduced-motion: reduce) {
        .tsk *, .tsk { animation: none !important; }
        .tsk-flash, .tsk-short { display: none !important; }
      }
      /* ---------- the eye opening ---------- */
      @keyframes eyeOpen { 0% { clip-path: ellipse(52% 0.6% at 50% 50%); } 100% { clip-path: ellipse(52% 52% at 50% 50%); } }
      @keyframes eyeSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes eyeSpinIn { 0% { transform: rotate(-200deg); } 100% { transform: rotate(520deg); } }
      @keyframes eyeBurn { 0% { transform: scale(2.8); opacity: 0; } 55% { transform: scale(.82); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
      @keyframes eyeBurnGlow { 0% { opacity: 0; transform: scale(.4); } 30% { opacity: .9; } 100% { opacity: 0; transform: scale(1.9); } }
      @keyframes eyePulse { 0%, 100% { opacity: .55; transform: scale(.95); } 50% { opacity: 1; transform: scale(1.06); } }
      @keyframes eyeFuse { 0% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes eyeBloom { 0% { opacity: 0; transform: scale(1.6) rotate(-120deg); } 100% { opacity: 1; transform: scale(1) rotate(0deg); } }
      @keyframes eyeRed { 0% { opacity: 0; } 16% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes eyeTxt { from { opacity: 0; transform: translateY(9px); } to { opacity: 1; transform: none; } }
      .eye-glow { animation: eyePulse 2.8s ease-in-out infinite; }
      .eye-intro .eye-lids { animation: eyeOpen 1.05s cubic-bezier(.3,.6,.2,1) .25s both; }
      .eye-spin { animation: eyeSpin 16s linear infinite; }
      .eye-spin-slow { animation: eyeSpin 40s linear infinite; }
      .eye-spinin { animation: eyeSpinIn 1.9s cubic-bezier(.12,.7,.22,1) .9s both, eyeSpin 16s linear 2.8s infinite; }
      .eye-merge { animation: eyeSpinIn 1.5s cubic-bezier(.55,0,.85,.5) .7s both, eyeFuse .45s ease-in 1.85s both; }
      .eye-bloom { animation: eyeBloom 1.2s cubic-bezier(.2,.8,.3,1) 1.95s both, eyeSpin 40s linear 3.15s infinite; }
      .eye-bloom.eye-bloom-now { animation-delay: .9s, 2.1s; }
      .eye-burn { transform-box: fill-box; transform-origin: center; animation: eyeBurn .95s cubic-bezier(.2,.8,.3,1) 1.15s both; }
      .eye-burnglow { transform-box: fill-box; transform-origin: center; animation: eyeBurnGlow 1.1s ease-out 1.15s both; }
      .eye-flash { position: fixed; inset: 0; pointer-events: none; opacity: 0; animation: eyeRed 1.3s ease-out 1.15s both; }
      .eye-aw .eye-t { animation: eyeTxt .7s ease-out both; }
      .eye-btn { transition: transform .15s, filter .15s; }
      .eye-btn:hover { filter: brightness(1.12); transform: translateY(-1px); }
      .eye-skip .eye-t, .eye-skip .eye-lids, .eye-skip .eye-burn { animation: none !important; }
      .eye-skip .eye-burnglow, .eye-skip .eye-flash, .eye-skip .eye-merge { display: none !important; }
      .eye-skip .eye-spinin { animation: eyeSpin 16s linear infinite !important; }
      .eye-skip .eye-bloom { animation: eyeSpin 40s linear infinite !important; }
      body.sl-motion-off .eye-root *, body.sl-motion-off .eye-aw .eye-t { animation: none !important; }
      body.sl-motion-off .eye-burnglow, body.sl-motion-off .eye-flash, body.sl-motion-off .eye-merge { display: none !important; }
      @media (prefers-reduced-motion: reduce) {
        .eye-root *, .eye-aw .eye-t { animation: none !important; }
        .eye-burnglow, .eye-flash, .eye-merge { display: none !important; }
      }
      /* ---------- combat: elemental impact burst ---------- */
      @keyframes hitRay { 0% { transform: translate(-50%,-50%) rotate(var(--ang)) translateX(2px) scaleX(.3); opacity: 1; } 65% { opacity: .85; } 100% { transform: translate(-50%,-50%) rotate(var(--ang)) translateX(42px) scaleX(1); opacity: 0; } }
      @keyframes hitCore { 0% { transform: translate(-50%,-50%) scale(.15); opacity: .95; } 100% { transform: translate(-50%,-50%) scale(2.6); opacity: 0; } }
      @keyframes hitCrit { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.14); } }
      .hit-burst { position: absolute; left: 50%; top: 44%; width: 0; height: 0; pointer-events: none; z-index: 2; }
      .hit-core { position: absolute; left: 0; top: 0; width: 30px; height: 30px; border-radius: 50%; animation: hitCore .55s ease-out both; }
      .hit-ray { position: absolute; left: 0; top: 0; width: 24px; height: 2.5px; border-radius: 2px; transform-origin: 0 50%; animation: hitRay .48s cubic-bezier(.2,.7,.3,1) both; }
      .hit-crit { animation: slFloat 1.2s ease-out forwards, hitCrit .5s ease-in-out .05s; }
      @media (prefers-reduced-motion: reduce) {
        .hit-burst, .hit-core, .hit-ray { display: none !important; }
        .hit-crit { animation: slFloat 1.2s ease-out forwards; }
      }
      body.sl-motion-off .hit-burst, body.sl-motion-off .hit-core, body.sl-motion-off .hit-ray { display: none !important; }
      body.sl-motion-off .hit-crit { animation: slFloat 1.2s ease-out forwards; }
      /* the face-off before a fight worth remembering, and the frame that keeps reminding you of it */
      @keyframes vsVeil { 0% { opacity: 0; } 14% { opacity: 1; } 84% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes vsRing { 0% { transform: scale(.2) rotate(-30deg); opacity: 0; } 25% { opacity: .8; } 100% { transform: scale(2.3) rotate(65deg); opacity: 0; } }
      @keyframes vsSlideL { 0% { transform: translateX(-46px); opacity: 0; } 45% { opacity: 1; } 100% { transform: translateX(0); opacity: 1; } }
      @keyframes vsSlideR { 0% { transform: translateX(46px); opacity: 0; } 45% { opacity: 1; } 100% { transform: translateX(0); opacity: 1; } }
      @keyframes vsClash { 0% { transform: scale(.3) rotate(-14deg); opacity: 0; } 55% { transform: scale(1.3) rotate(5deg); opacity: 1; } 74% { transform: scale(.92) rotate(-2deg); } 100% { transform: scale(1) rotate(0deg); opacity: 1; } }
      @keyframes vsTier { 0% { opacity: 0; letter-spacing: .7em; } 35% { opacity: 1; } 88% { opacity: 1; } 100% { opacity: 0; letter-spacing: .4em; } }
      @keyframes vsSweep { 0% { transform: translateX(-140%); } 100% { transform: translateX(340%); } }
      @keyframes vsSpark { 0% { transform: translate(0,0) scale(1); opacity: 0; } 15% { opacity: .9; } 100% { transform: translate(var(--sx,0), -62vh) scale(.3); opacity: 0; } }
      @keyframes legendPulse { 0%,100% { box-shadow: inset 0 0 0 1px var(--lc), inset 0 0 50px -22px var(--lc); } 50% { box-shadow: inset 0 0 0 1px var(--lc), inset 0 0 80px -14px var(--lc); } }
      @keyframes legendDrift { 0% { transform: translate(-3%,-2%) scale(1.06); } 50% { transform: translate(3%,2%) scale(1.12); } 100% { transform: translate(-3%,-2%) scale(1.06); } }
      .hn-s { display: flex; gap: 8px; margin: 2px 0 12px; } .hn-s i { flex: 1; font-style: normal; font-size: 12.5px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .hn-s em { display: block; height: 5px; margin-bottom: 4px; border-radius: 3px; }
      .sc-band:has(.nc) { position: relative; } .nc.gone { animation: ncIn .7s var(--nw) both cubic-bezier(.2,.8,.2,1), ncOut .3s var(--ng) forwards !important; } @keyframes ncOut { to { opacity: 0; transform: translateX(-14px); visibility: hidden; } } .nc { position: absolute; left: 22px; bottom: 26px; color: #fbf3df; pointer-events: none; line-height: 1.12; padding: 10px 60px 12px 18px; background: linear-gradient(90deg, rgba(10,6,10,.86), rgba(10,6,10,.62) 62%, transparent); border-left: 4px solid #c8392c; animation: ncIn .7s var(--nw) both cubic-bezier(.2,.8,.2,1); max-width: 78%; } .nc b { display: block; font-size: 27px; } .nc i { display: block; font-size: 20px; color: #f0c86a; margin-top: 1px; animation: ncIn .7s calc(var(--nw) + .55s) both cubic-bezier(.2,.8,.2,1); } .nc small { display: flex; align-items: center; gap: 6px; font-size: 13.5px; margin-top: 5px; color: #d9cdb4; } .nc.mid { left: 50%; bottom: 20px; margin-left: -190px; width: 380px; text-align: center; padding: 8px 20px 10px; border-left: 0; border-bottom: 3px solid #c8392c; background: radial-gradient(60% 120% at 50% 60%, rgba(10,6,10,.92), rgba(10,6,10,.62) 60%, transparent); } .nc.mid small { justify-content: center; } @keyframes ncIn { from { opacity: 0; transform: translateX(-26px); } to { opacity: 1; transform: none; } } @media (prefers-reduced-motion: reduce) { .nc, .nc i { animation: none; } }
      .hn-k { display: flex; gap: 14px; align-items: center; padding: 8px 14px 8px 8px; margin-bottom: 12px; border-radius: var(--rad, 10px); } .hn-k b { font-size: 18px; display: flex; gap: 6px; align-items: center; } .hn-k p { font-size: 14px; line-height: 1.4; margin: 2px 0 0; } .hn-c { display: flex; flex-wrap: wrap; gap: 6px; } .hn-c i { font-style: normal; font-size: 12.5px; padding: 1px 9px; border-radius: 99px; }
      .ci { position: fixed; inset: 0; z-index: 61; display: flex; align-items: center; cursor: pointer; background: rgba(6,5,9,.62); animation: ciIn .25s ease both; }
      .ci { flex-direction: column; justify-content: center; } .ci-film { width: 100%; max-width: 1500px; max-height: 54vh; overflow: hidden; display: flex; align-items: center; background: #07050a; }
      .ci-s { position: relative; width: 100%; min-height: 268px; display: flex; align-items: center; justify-content: center; gap: 34px; padding: 26px 40px; color: #2a1d16; background: linear-gradient(90deg, #d9c49a, #efe2c4 30%, #efe2c4 70%, #d9c49a); border-block: 10px solid #2a1712; outline: 3px solid var(--ci); outline-offset: -16px; box-shadow: 0 18px 60px rgba(0,0,0,.6); animation: ciStrip .38s cubic-bezier(.2,.9,.3,1) both; }
      .ci-f { flex: none; width: 300px; height: 300px; overflow: hidden; margin: -44px 0 -26px; background: radial-gradient(circle at 50% 46%, var(--ci), transparent 68%); } .ci[data-cut="p"] .ci-s { flex-direction: row-reverse; }
      .ci-t { max-width: 620px; } .ci-t small { font-size: 14px; font-weight: 700; color: #7a3b22; } .ci-t h3 { font-size: 40px; line-height: 1.05; margin: 4px 0 10px; } .ci-t h4 { font-size: 19px; color: #7a3b22; margin: -4px 0 8px; } .ci-t p { font-size: 20px; line-height: 1.4; } .ci-t q { display: block; margin-top: 12px; font-size: 23px; font-style: italic; line-height: 1.3; quotes: "“" "”"; }
      .ci.is-gate { background: rgba(4,3,7,.78); } .gt-film { position: relative; width: 100%; max-width: 1900px; } .gt-cap { position: absolute; top: 50%; left: 56%; right: 6%; transform: translateY(-50%); color: #fdf6e6; text-align: left; text-shadow: 0 2px 14px rgba(0,0,0,.95), 0 0 4px rgba(0,0,0,.8); animation: gtCap .4s .72s both cubic-bezier(.2,.9,.3,1); } .gt-cap.is-left { left: 6%; right: 56%; } .is-cloak[data-cloak=tbm] .gt-cap { top: auto; bottom: 12%; left: 5%; right: 54%; transform: none; } .is-cloak[data-cloak=tbm] .gt-cap.is-left { left: 54%; right: 5%; } .is-cloak[data-cloak=tbm] .gt-cap h3 { font-size: clamp(30px, 3.6vw, 68px); margin: 2px 0 6px; } .gt-cap small { font-size: clamp(14px, 1.1vw, 20px); font-weight: 700; } .gt-cap h3 { font-size: clamp(34px, 4.6vw, 88px); line-height: 1; margin: 6px 0 12px; } .gt-cap p { font-size: clamp(16px, 1.45vw, 27px); line-height: 1.35; } @keyframes gtCap { from { opacity: 0; transform: translate(-28px, -50%); } } @media (prefers-reduced-motion: reduce) { .gt-cap { animation: none; } }
      @media (max-width: 760px) { .ci-s { flex-direction: column !important; gap: 8px; padding: 18px; text-align: center; } .ci-f { height: 190px; margin: 0; } .ci-t h3 { font-size: 27px; } .ci-t p, .ci-t q { font-size: 16px; } }
      @keyframes ciIn { from { opacity: 0 } } @keyframes ciStrip { from { transform: scaleY(.1); opacity: .2 } }
      .vs-veil { animation: vsVeil 2.5s ease both; }
      .vs-ring { animation: vsRing 2.2s cubic-bezier(.2,.7,.3,1) both; }
      .vs-name-p { animation: vsSlideL .55s ease-out .2s both; }
      .vs-name-e { animation: vsSlideR .55s ease-out .2s both; }
      .vs-clash { animation: vsClash .6s cubic-bezier(.2,.8,.3,1) .5s both; }
      .vs-tier { animation: vsTier 2.5s ease both; }
      .vs-sweep { animation: vsSweep 1.5s ease-out .75s both; }
      .vs-spark { animation: vsSpark 1.9s ease-out infinite; }
      .legend-frame { animation: legendPulse 2.8s ease-in-out infinite; }
      .legend-bg { animation: legendDrift 15s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) {
        .ci, .ci-s, .vs-veil, .vs-ring, .vs-name-p, .vs-name-e, .vs-clash, .vs-tier, .vs-sweep, .legend-frame, .legend-bg { animation: none !important; opacity: 1 !important; transform: none !important; }
        .vs-spark { display: none !important; }
      }
      body.sl-motion-off .ci, body.sl-motion-off .ci-s, body.sl-motion-off .vs-veil, body.sl-motion-off .vs-ring, body.sl-motion-off .vs-name-p, body.sl-motion-off .vs-name-e,
      body.sl-motion-off .vs-clash, body.sl-motion-off .vs-tier, body.sl-motion-off .vs-sweep,
      body.sl-motion-off .legend-frame, body.sl-motion-off .legend-bg { animation: none !important; opacity: 1 !important; transform: none !important; }
      body.sl-motion-off .vs-spark { display: none !important; }

      /* ================= CINEMA MODE: everything, always ================= */
      /* perspective lives inside each transform value, never as a bare property on an ancestor —
         a real perspective property up there would become the containing block for every
         position:fixed descendant (every modal, every overlay) and break them all at once. */
      @keyframes cinemaSheen { 0%, 55% { transform: translateX(-160%) skewX(-10deg); } 100% { transform: translateX(160%) skewX(-10deg); } }
      @keyframes cinemaRingSpin { 0% { transform: perspective(600px) rotateY(0deg) rotateX(58deg); } 100% { transform: perspective(600px) rotateY(360deg) rotateX(58deg); } }
      @keyframes cinemaRingSpinRev { 0% { transform: perspective(600px) rotateY(360deg) rotateX(62deg); } 100% { transform: perspective(600px) rotateY(0deg) rotateX(62deg); } }
      @keyframes cinemaModalIn { 0% { opacity: 0; transform: perspective(1000px) rotateX(-20deg) translateY(36px) scale(.95); } 60% { opacity: 1; } 100% { opacity: 1; transform: perspective(1000px) rotateX(0deg) translateY(0) scale(1); } }
      @keyframes cinemaShock { 0% { transform: perspective(400px) rotateX(64deg) scale(.2); opacity: .8; } 100% { transform: perspective(400px) rotateX(64deg) scale(2.4); opacity: 0; } }
      @keyframes cinemaFloat { 0%,100% { transform: translateY(0) rotateZ(0deg); } 50% { transform: translateY(-5px) rotateZ(.6deg); } }

      body.sl-cinema:not(.sl-motion-off) button:not(:disabled) {
        position: relative; overflow: hidden; transform-style: preserve-3d;
        transition: transform .15s cubic-bezier(.2,.8,.3,1), filter .15s ease, box-shadow .15s ease;
      }
      body.sl-cinema:not(.sl-motion-off) button:not(:disabled):active {
        transform: perspective(480px) rotateX(11deg) scale(.955) translateZ(2px);
        filter: brightness(1.18) saturate(1.12);
      }
      body.sl-cinema:not(.sl-motion-off) button:not(:disabled)::after {
        content: ""; position: absolute; inset: -20% -60%; pointer-events: none;
        background: linear-gradient(115deg, transparent 38%, rgba(255,255,255,.38) 50%, transparent 62%);
        transform: translateX(-160%) skewX(-10deg);
        animation: cinemaSheen 2.8s ease-in-out infinite;
      }
      /* The press, stamped on by JS and left there for 620ms. This is the whole
         difference between Cinema Mode reading as "on" and reading as "nothing":
         :active is gone before the eye registers it, this is not. */
      @keyframes cinemaPunch {
        0%   { transform: perspective(520px) rotateX(16deg) scale(.93) translateZ(0); filter: brightness(1.5) saturate(1.3); }
        38%  { transform: perspective(520px) rotateX(-7deg) scale(1.035); filter: brightness(1.22) saturate(1.15); }
        68%  { transform: perspective(520px) rotateX(3deg) scale(.988); filter: brightness(1.06); }
        100% { transform: none; filter: none; }
      }
      @keyframes cinemaPunchRing {
        0%   { opacity: .85; transform: scale(.72); }
        100% { opacity: 0; transform: scale(1.5); }
      }
      /* :not(:disabled) is carried here purely for weight — the breathing rule below
         is one class heavier than this one would otherwise be, and would win the
         animation shorthand outright, leaving the press doing nothing at all. */
      body.sl-cinema:not(.sl-motion-off) button.sl-punch:not(:disabled) {
        animation: cinemaPunch .62s cubic-bezier(.22,.9,.28,1) both;
        z-index: 1;
      }
      body.sl-cinema:not(.sl-motion-off) button.sl-punch::before {
        content: ""; position: absolute; inset: -1px; pointer-events: none; border-radius: inherit;
        border: 2px solid currentColor;
        animation: cinemaPunchRing .62s cubic-bezier(.2,.8,.3,1) both;
      }
      /* A slow breathing edge, so the interface is alive at rest and not only at the
         moment you touch it. Deliberately on filter and not on box-shadow: a CSS
         animation outranks an inline style for as long as it runs, and animating the
         shadow would flatten the depth every row is drawn with. */
      @keyframes cinemaBreathe {
        0%,100% { filter: brightness(1) saturate(1); }
        50%     { filter: brightness(1.13) saturate(1.12); }
      }
      body.sl-cinema:not(.sl-motion-off) .sl-row:not(:disabled) {
        animation: cinemaBreathe 4.2s ease-in-out infinite;
      }
      body.sl-cinema:not(.sl-motion-off) .sl-row:not(:disabled):nth-of-type(2n) { animation-delay: .9s; }
      body.sl-cinema:not(.sl-motion-off) .sl-row:not(:disabled):nth-of-type(3n) { animation-delay: 1.9s; }
      body.sl-cinema:not(.sl-motion-off) button:not(:disabled):nth-of-type(2n)::after { animation-delay: .7s; }
      body.sl-cinema:not(.sl-motion-off) button:not(:disabled):nth-of-type(3n)::after { animation-delay: 1.5s; }
      body.sl-cinema:not(.sl-motion-off) button:not(:disabled):nth-of-type(5n)::after { animation-delay: 2.3s; }
      @media (hover: hover) {
        body.sl-cinema:not(.sl-motion-off) button:not(:disabled):hover { filter: brightness(1.08); }
      }

      /* the existing tilt cards get more of the same treatment, and it survives on touch too */
      body.sl-cinema:not(.sl-motion-off) .sl-card3:not(:disabled):active {
        transform: translateY(2px) perspective(700px) rotateX(-12deg) rotateY(4deg) scale(.96) translateZ(-4px) !important;
        transition-duration: .12s;
      }
      @media (hover: hover) {
        body.sl-cinema:not(.sl-motion-off) .sl-card3:not(:disabled):hover {
          transform: translateY(-6px) perspective(700px) rotateX(9deg) rotateY(-4deg) scale(1.035) translateZ(8px) !important;
          box-shadow: 0 20px 38px -12px rgba(0,0,0,.6) !important;
        }
      }
      body.sl-cinema:not(.sl-motion-off) .sl-modal-sheet { animation: cinemaModalIn .48s cubic-bezier(.2,.8,.3,1) both !important; }
      body.sl-cinema:not(.sl-motion-off) .cinema-idle { animation: cinemaFloat 3.4s ease-in-out infinite; }
      .cinema-ring { animation: cinemaRingSpin 6s linear infinite; transform-style: preserve-3d; }
      .cinema-ring2 { animation: cinemaRingSpinRev 8s linear infinite; transform-style: preserve-3d; }
      .cinema-shock { animation: cinemaShock .7s cubic-bezier(.2,.7,.3,1) both; }
      @media (prefers-reduced-motion: reduce) {
        button::after, .sl-card3:active, .sl-card3:hover, .sl-modal-sheet, .cinema-idle, .cinema-ring, .cinema-ring2, .cinema-shock { animation: none !important; }
      }
      body.sl-motion-off button::after, body.sl-cinema.sl-motion-off .sl-card3:not(:disabled):active, body.sl-cinema.sl-motion-off .sl-card3:not(:disabled):hover,
      body.sl-motion-off .sl-modal-sheet, body.sl-motion-off .cinema-idle, body.sl-motion-off .cinema-ring, body.sl-motion-off .cinema-ring2, body.sl-motion-off .cinema-shock {
        animation: none !important; transform: none !important;
      }
      body.sl-motion-off .cinema-ring, body.sl-motion-off .cinema-ring2 { display: none !important; }

      @keyframes slCount { from { opacity: .35; transform: translateY(-4px) scale(1.16); } to { opacity: 1; transform: none; } }
      .sl-count { animation: slCount .45s cubic-bezier(.2,.8,.3,1) both; }
      @keyframes slPanelIn { from { opacity: 0; transform: translateY(10px) scale(.995); } to { opacity: 1; transform: none; } }
      .sl-panel-in { animation: slPanelIn .4s cubic-bezier(.2,.8,.3,1) both; }
      .sl-stagger > * { animation: slPanelIn .42s cubic-bezier(.2,.8,.3,1) both; }
      .sl-stagger > *:nth-child(1) { animation-delay: .02s; }
      .sl-stagger > *:nth-child(2) { animation-delay: .07s; }
      .sl-stagger > *:nth-child(3) { animation-delay: .12s; }
      .sl-stagger > *:nth-child(4) { animation-delay: .17s; }
      .sl-stagger > *:nth-child(5) { animation-delay: .22s; }
      @keyframes slStatBar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
      .sl-statbar { animation: slStatBar .55s cubic-bezier(.2,.8,.3,1) both; transform-origin: left center; }

      /* ================= THE SHELL =================
         One grid with named areas. Every layout is a different template on the same
         markup, so nothing fights with anything and sizes stay predictable. */
      .sl-shell {
        display: grid; gap: 12px; width: 100%;
        grid-template-columns: 1fr;
        grid-template-areas: "main" "aside" "news";
        align-items: start;
      }
      .sl-a-main { grid-area: main; min-width: 0; }
      .sl-a-aside { grid-area: aside; min-width: 0; }
      .sl-a-news { grid-area: news; min-width: 0; }
      @media (min-width: 900px) {
        .lay-columns .sl-a-news, .lay-classic .sl-a-news, .lay-wide .sl-a-news {
          position: sticky; top: 96px; max-height: calc(100dvh - 112px); overflow-y: auto;
        }
        .lay-columns .sl-a-aside, .lay-classic .sl-a-aside, .lay-wide .sl-a-aside {
          position: sticky; top: 96px; max-height: calc(100dvh - 112px); overflow-y: auto;
        }
      }
      /* small controls: ripple and press, but never a tile's minimum height */
      /* the floating age-up: phones only, since the header carries one everywhere else */
      .sl-fab { display: none; transition: transform .16s cubic-bezier(.2,.8,.3,1), box-shadow .16s ease; }
      .sl-fab:active { transform: scale(.93); }
      @media (max-width: 720px) { .sl-fab { display: flex; } }

      .sl-tap { position: relative; overflow: hidden; transition: transform .12s ease, border-color .15s ease, background .15s ease; }
      .sl-tap:active { transform: scale(.96); }
      @media (hover: hover) { .sl-tap:hover { background: rgba(128,128,128,.10); } }
      .sl-quick { -ms-overflow-style: none; scrollbar-width: none; }
      @media (max-width: 900px) { .sl-quick .sl-qlabel { display: none; } .sl-quick .sl-tap { padding: 0 9px !important; } }
      .sl-quick::-webkit-scrollbar { display: none; }
      .sl-a-news::-webkit-scrollbar, .sl-a-aside::-webkit-scrollbar { width: 6px; }
      .sl-a-news::-webkit-scrollbar-thumb, .sl-a-aside::-webkit-scrollbar-thumb { background: rgba(128,128,128,.28); border-radius: 99px; }
      .sl-deck { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); }

      /* stacked — one wide column, everything else beneath it */
      .lay-stacked .sl-shell { max-width: 1080px; margin: 0 auto; }
      .lay-stacked .sl-deck { grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
      .lay-stacked .sl-deck .sl-ab { min-height: 92px; }

      /* columns / classic — main in the middle, aside left, news right */
      @media (min-width: 900px) {
        .lay-columns .sl-shell, .lay-classic .sl-shell, .lay-wide .sl-shell, .lay-dense .sl-shell, .lay-fit .sl-shell {
          grid-template-columns: minmax(230px, 300px) minmax(0, 1.35fr) minmax(300px, 1.05fr);
          grid-template-areas: "aside main news";
        }
      }
      @media (min-width: 1500px) {
        .lay-columns .sl-shell, .lay-classic .sl-shell, .lay-wide .sl-shell, .lay-fit .sl-shell {
          grid-template-columns: minmax(260px, 320px) minmax(0, 1.3fr) minmax(340px, 1fr);
        }
      }
      .lay-classic .sl-deck .sl-ab { min-height: 88px; }
      .lay-classic .sl-feed { max-height: 46vh; }

      /* dense — tighter everything */
      .lay-dense .sl-deck .sl-ab { min-height: 62px; padding: 9px 10px 8px; border-radius: var(--rad, 12px); }
      .lay-dense .sl-deck .sl-ab .sl-mark { display: none; }
      .lay-dense .sl-row { min-height: 42px; padding-top: 7px; padding-bottom: 7px; }
      .lay-dense .sl-deck { grid-template-columns: repeat(auto-fit, minmax(155px, 1fr)); gap: 7px; }
      .lay-dense .sl-feed { max-height: 26vh; }
      .lay-dense .sl-pad { padding: 9px; }

      /* fit — the page itself never scrolls */
      .lay-fit, .lay-fit body { overflow: hidden; }
      .lay-fit .sl-shell { height: calc(100dvh - var(--chrome, 132px)); }
      .lay-fit .sl-a-main, .lay-fit .sl-a-aside, .lay-fit .sl-a-news { height: 100%; overflow-y: auto; min-height: 0; }
      .lay-fit .sl-feed { max-height: none; }
      .lay-fit .sl-deck .sl-ab { min-height: 66px; }
      .lay-fit .sl-deck .sl-ab .sl-mark { display: none; }

      /* focus — just the life */
      .lay-focus .sl-shell { max-width: 860px; margin: 0 auto; grid-template-areas: "main"; }
      .lay-focus .sl-a-aside, .lay-focus .sl-a-news { display: none; }
      .lay-focus .sl-deck { grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); }

      /* wide — fill the monitor */
      .lay-wide .sl-wrap { max-width: 100% !important; }

      /* ---------- THE SCROLL interface ----------
         One column, no cards. Everything here is its own layout rather than a
         restyle of the dossier's: the seals are a dense icon grid read by mark
         instead of by label, the record runs unboxed, and the year is turned
         from a disc that floats over the page wherever you have scrolled to. */
      .sc-root { max-width: 940px; margin: 0 auto; padding: 14px 16px 230px; }
      .sc-band { display: flex; align-items: center; gap: 14px; padding: 6px 2px 16px; }
      .sc-sigil { position: relative; width: 62px; height: 62px; flex-shrink: 0; background: none; border: 0; padding: 0; cursor: pointer; }
      .sc-sigil-n { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
        font-size: 19px; font-weight: 800; font-variant-numeric: tabular-nums; }
      .sc-who { min-width: 0; flex: 1; }
      .sc-name { font-size: 27px; line-height: 1.04; font-weight: 700; letter-spacing: -.02em;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sc-sub { font-size: 12px; margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sc-year { text-align: right; flex-shrink: 0; }

      /* a hairline with the section name sitting on it, instead of a card header */
      .sc-rule { display: flex; align-items: center; gap: 10px; margin: 20px 0 11px; }
      .sc-rule > span { font-size: 12px; letter-spacing: .3em; font-weight: 800; opacity: .62; white-space: nowrap; }
      .sc-hr { flex: 1; height: 1px; background: linear-gradient(90deg, currentColor, transparent); opacity: .18; }
      .sc-rule > button { font-size: 12px; font-weight: 700; background: none; border: 0; cursor: pointer; white-space: nowrap; }

      .sc-seals { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 8px; }
      .sc-seal { position: relative; aspect-ratio: 1 / 1; display: flex; flex-direction: column; align-items: center;
        justify-content: center; gap: 7px; border: 1px solid; border-radius: var(--rad, 15px); cursor: pointer;
        background: linear-gradient(162deg, rgba(255,255,255,.055), rgba(0,0,0,.34));
        transition: transform .16s cubic-bezier(.2,.8,.3,1), box-shadow .16s, background .16s; }
      .sc-seal-ring { position: absolute; inset: 7px; border: 1px dashed; border-radius: var(--rad, 11px); opacity: .5; pointer-events: none; }
      .sc-seal-l { font-size: 12px; font-weight: 700; letter-spacing: .02em; text-align: center; line-height: 1.15;
        padding: 0 4px; max-width: 100%; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical;
        -webkit-line-clamp: 2; overflow-wrap: anywhere; }
      .sc-seal-b { position: absolute; top: 5px; right: 5px; font-size: 12px; font-weight: 800; border-radius: 99px; padding: 0 5px; line-height: 15px; }
      .sc-seal.is-off { opacity: .4; cursor: not-allowed; background: rgba(255,255,255,.02); }
      .sc-seal:not(.is-off):hover { transform: translateY(-2px); background: linear-gradient(162deg, rgba(255,255,255,.09), rgba(0,0,0,.3)); }
      .sc-seal:not(.is-off):active { transform: translateY(1px) scale(.97); }

      .sc-log { max-height: 46vh; overflow-y: auto; padding-left: 13px; position: relative; }
      .sc-log::before { content: ""; position: absolute; left: 2px; top: 4px; bottom: 4px; width: 1px;
        background: linear-gradient(180deg, transparent, currentColor 14%, currentColor 86%, transparent); opacity: .16; }
      .sc-wire { padding-left: 13px; border-left: 2px solid currentColor; border-left-color: rgba(127,127,127,.42); }

      .sc-body { display: flex; align-items: flex-end; gap: 6px; }
      .sc-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }
      .sc-col-t { width: 100%; height: 74px; border-radius: 5px; background: rgba(0,0,0,.4); display: flex; align-items: flex-end; overflow: hidden; }
      .sc-col-f { width: 100%; border-radius: 5px; transition: height .5s cubic-bezier(.2,.8,.3,1); }
      .sc-col > b { font-size: 12px; font-variant-numeric: tabular-nums; }
      .sc-col > span { font-size: 12px; letter-spacing: .1em; opacity: .5; }
      .sc-vitals { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 12px; font-size: 12px; letter-spacing: .16em; opacity: .62; padding-right: 116px; }
      .sc-vitals b { letter-spacing: 0; font-size: 12px; margin-left: 4px; opacity: 1; }

      .sc-tail { display: flex; gap: 8px; margin-top: 22px; }
      .sc-tail button { flex: 1; padding: 9px; font-size: 12px; font-weight: 700; border: 1px solid; border-radius: var(--rad, 9px);
        background: rgba(255,255,255,.03); cursor: pointer; }
      .sc-live { width: 100%; margin-top: 12px; padding: 10px; border-radius: var(--rad, 10px); font-size: 12px; font-weight: 800;
        letter-spacing: .14em; cursor: pointer; }

      /* the seal that turns the year rides above the page at all times */
      .sc-float { position: fixed; right: 16px; bottom: 16px; z-index: 30; display: flex; flex-direction: column;
        align-items: center; gap: 8px; }
      .sc-mini { width: 42px; height: 42px; border-radius: 99px; display: flex; align-items: center; justify-content: center;
        border: 1px solid rgba(255,255,255,.14); cursor: pointer;
        /* glass, not a near-opaque disc: at .88 these read as black holes
           punched into a lit background */
        background: linear-gradient(158deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,.03) 34%, rgba(0,0,0,.40) 100%);
        box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 6px 18px rgba(0,0,0,.4);
        backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
      .sc-age { position: relative; width: 96px; height: 96px; border-radius: 99px; border: 1px solid; cursor: pointer;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; }
      .sc-age-n { font-size: 30px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
      .sc-age-l { font-size: 12px; font-weight: 800; letter-spacing: .22em; opacity: .8; }
      .sc-age-p { display: flex; gap: 3px; margin-top: 3px; }
      .sc-age-p i { width: 5px; height: 5px; border-radius: 99px; border: 1px solid; opacity: .85; }

      body.sl-motion-off .sc-seal, body.sl-motion-off .sc-col-f { transition: none !important; }
      body.sl-motion-off .sc-seal:not(.is-off):hover { transform: none; }

      @media (max-width: 560px) {
        .sc-root { padding: 12px 13px 240px; }
        .sc-seals { grid-template-columns: repeat(auto-fill, minmax(74px, 1fr)); gap: 7px; }
        .sc-name { font-size: 23px; }
        .sc-age { width: 84px; height: 84px; }
        .sc-age-n { font-size: 26px; }
        .sc-mini { width: 38px; height: 38px; }
        .sc-col-t { height: 60px; }
      }

      .lay-wide .sl-deck { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); }

      @media (min-width: 1900px) { .lay-stacked .sl-shell { max-width: 1240px; } }
      /* ---------- V13: A Life Worth Living ---------- */
      .v13-top { position: sticky; top: 0; z-index: 20; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
      .v13-top-in { max-width: 1180px; margin: 0 auto; display: flex; align-items: center; gap: 12px; padding: 8px 16px; }
      .v13-id { min-width: 0; flex: 0 1 230px; }
      .v13-id-n { font-family: var(--serif, Georgia),'Times New Roman',serif; font-weight: 700; font-size: 17px; line-height: 1.1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .v13-id-s { font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; }
      .v13-tabs { display: flex; gap: 2px; flex: 1 1 auto; justify-content: center; min-width: 0; }
      .v13-tab { display: inline-flex; align-items: center; gap: 6px; padding: 9px 12px 8px; font-size: 13px; font-weight: 700; border-bottom: 2px solid transparent; background: none; white-space: nowrap; transition: color .15s ease, border-color .15s ease; }
      .v13-when { display: flex; flex-direction: column; align-items: flex-end; line-height: 1; flex-shrink: 0; }
      .v13-when b { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 20px; font-variant-numeric: tabular-nums; }
      .v13-when span { font-size: 12px; letter-spacing: .2em; font-weight: 800; margin-top: 3px; }
      .v13-adv { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: var(--rad, 10px); font-size: 12px; font-weight: 800; white-space: nowrap; flex-shrink: 0; }
      .v13-adv:disabled { opacity: .4; cursor: not-allowed; }
      .v13-adv-n { display: inline-flex; align-items: center; justify-content: center; min-width: 17px; height: 17px; border-radius: 99px; font-size: 12px; font-weight: 800; padding: 0 4px; }
      .v13-more { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 10px; border-radius: var(--rad, 10px); font-size: 12px; font-weight: 700; background: rgba(255,255,255,.03); flex-shrink: 0; }
      .v13-main { max-width: 1180px; margin: 0 auto; padding: 16px 16px 48px; }
      .v13-kick { font-size: 12px; letter-spacing: .26em; font-weight: 800; }
      .v13-hero { position: relative; border-radius: 22px; overflow: hidden; min-height: clamp(240px, 32vw, 390px); border: 1px solid rgba(255,255,255,.09); box-shadow: 0 24px 60px rgba(0,0,0,.45); margin-bottom: 16px; isolation: isolate; }
      .v13-hero-img { position: absolute; inset: -3%; animation: v13-drift 28s ease-in-out infinite alternate; will-change: transform; }
      @keyframes v13-drift { from { transform: scale(1.06) translate3d(-1%, 0, 0); } to { transform: scale(1) translate3d(1%, -1%, 0); } }
      .v13-hero-you { position: absolute; right: 5%; bottom: -13%; width: auto !important; height: 88% !important; filter: drop-shadow(0 6px 10px rgba(0,0,0,.35)); }
      .v13-hero-veil { pointer-events: none; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(6,7,11,.08) 0%, rgba(6,7,11,.26) 42%, rgba(6,7,11,.90) 100%), linear-gradient(90deg, rgba(6,7,11,.62) 0%, rgba(6,7,11,0) 64%); }
      .v13-hero-in { position: absolute; left: 0; right: 0; bottom: 0; padding: 22px 24px 20px; }
      .v13-hero-name { font-family: var(--serif, Georgia),'Times New Roman',serif; font-weight: 700; font-size: clamp(32px, 5.4vw, 56px); line-height: 1.02; letter-spacing: -.02em; margin: 8px 0 0; text-shadow: 0 2px 24px rgba(0,0,0,.6); }
      .v13-hero-ep { display: block; font-size: .36em; letter-spacing: 0; font-weight: 400; font-style: italic; margin-top: 4px; opacity: .85; }
      .v13-hero-sub { font-size: 14px; margin-top: 6px; text-shadow: 0 1px 12px rgba(0,0,0,.7); }
      .v13-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
      .v13-chip { border: 1px solid; border-radius: 99px; padding: 3px 11px; font-size: 12px; font-weight: 700; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
      .v13-cols { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 16px; align-items: start; }
      .v13-col { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
      .v13-chapter, .v13-review, .v13-advance, .v13-card { padding: 18px 18px 16px; }
      .v13-ch-t { font-family: var(--serif, Georgia),'Times New Roman',serif; font-weight: 700; font-size: clamp(22px, 2.6vw, 28px); line-height: 1.12; margin: 6px 0 0; letter-spacing: -.01em; }
      .v13-ch-p { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 15px; line-height: 1.5; margin-top: 8px; }
      .v13-ch-acts, .v13-row-acts, .v13-place-acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
      .v13-btn { border-radius: var(--rad, 11px); padding: 10px 16px; font-size: 13.5px; font-weight: 800; line-height: 1.1; transition: transform .12s ease, filter .12s ease; }
      .v13-btn:not(:disabled):hover { filter: brightness(1.08); }
      .v13-btn:not(:disabled):active { transform: translateY(1px); }
      .v13-btn:disabled { cursor: not-allowed; }
      .v13-btn.is-primary { padding: 12px 20px; font-size: 14.5px; }
      .v13-sect-h { display: flex; align-items: center; gap: 10px; font-size: 12px; letter-spacing: .24em; font-weight: 800; margin-bottom: 8px; }
      .v13-rule { flex: 1; height: 1px; }
      .v13-link { font-size: 12px; font-weight: 700; letter-spacing: 0; white-space: nowrap; } @media (max-width: 640px) { .v13-link, .sl-panel-in button { min-height: 32px; } }
      .v13-sugs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
      .v13-sug { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; text-align: left; padding: 14px 13px; border-radius: var(--rad, 14px); min-height: 104px; transition: transform .14s ease; }
      .v13-sug:not(:disabled):hover { transform: translateY(-2px); }
      .v13-sug:disabled { cursor: not-allowed; }
      .v13-sug-l { font-weight: 800; font-size: 14px; line-height: 1.15; }
      .v13-sug-s { font-size: 12px; line-height: 1.35; }
      .v13-adv-big { width: 100%; border-radius: var(--rad, 14px); padding: 14px 18px; display: flex; flex-direction: column; align-items: center; gap: 3px; }
      .v13-adv-big:disabled { opacity: .5; cursor: not-allowed; }
      .v13-adv-big-l { font-size: 17px; font-weight: 800; }
      .v13-adv-big-s { font-size: 12px; letter-spacing: .16em; text-transform: uppercase; opacity: .8; font-weight: 700; }
      .v13-notes { font-size: 12px; line-height: 1.45; margin-top: 10px; text-align: center; }
      .v13-p { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 13.5px; line-height: 1.5; margin-top: 4px; }
      .v13-rv { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 14px; line-height: 1.45; border-left: 2px solid; padding: 2px 0 2px 10px; margin-top: 8px; }
      .v13-rv-w { font-size: 12px; line-height: 1.45; margin-top: 10px; font-family: var(--serif, Georgia),'Times New Roman',serif; }
      .v13-pend { width: 100%; display: flex; align-items: flex-start; gap: 10px; text-align: left; border: 1px solid; border-radius: var(--rad, 11px); padding: 9px 11px; margin-bottom: 7px; }
      .v13-pend-tx { display: flex; flex-direction: column; gap: 1px; font-size: 13px; font-weight: 700; min-width: 0; }
      .v13-pend-tx span:last-child { font-size: 12px; font-weight: 500; }
      .v13-dot { width: 8px; height: 8px; border-radius: 99px; margin-top: 5px; flex-shrink: 0; }
      .v13-recent { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 13px; line-height: 1.45; border-left: 2px solid; padding: 1px 0 1px 10px; margin-bottom: 8px; }
      .v13-headline { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 14.5px; line-height: 1.38; font-weight: 700; }
      .v13-banner { position: relative; border-radius: 20px; overflow: hidden; height: clamp(170px, 22vw, 240px); margin-bottom: 16px; border: 1px solid rgba(255,255,255,.08); }
      .v13-banner-art { position: absolute; inset: 0; }
      .v13-banner-veil { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(6,7,11,0) 30%, rgba(6,7,11,.8) 100%); }
      .v13-panel { padding: 16px 16px 8px; gap: 18px; }
      .v13-chapter, .v13-review, .v13-advance, .v13-card, .v13-sug, .v13-door, .v13-place, .v13-panel { position: relative; isolation: isolate; backdrop-filter: blur(12px) saturate(1.05); -webkit-backdrop-filter: blur(12px) saturate(1.05); }
      .v13-chapter::before, .v13-review::before, .v13-advance::before, .v13-card::before, .v13-sug::before, .v13-door::before, .v13-place::before, .v13-panel::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--v13-base); z-index: -1; pointer-events: none; }
      .v13-banner-in { position: absolute; left: 0; right: 0; bottom: 0; padding: 18px 22px; }
      .v13-banner-t { font-family: var(--serif, Georgia),'Times New Roman',serif; font-weight: 700; font-size: clamp(28px, 4vw, 42px); line-height: 1.05; margin: 6px 0 0; }
      .v13-places { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); grid-auto-flow: row dense; gap: 12px; }
      .v13-place { padding: 15px 16px 14px; display: flex; flex-direction: column; }
      .v13-place-h { display: flex; align-items: center; gap: 10px; }
      .v13-place-n { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 17px; font-weight: 700; line-height: 1.15; margin: 0; }
      .v13-place-d { font-size: 12.5px; line-height: 1.45; margin-top: 8px; flex: 1; }
      .v13-place-acts { margin-top: 12px; }
      .v13-place-acts .v13-btn { padding: 8px 13px; font-size: 12.5px; }
      .v13-foot { font-size: 12px; text-align: center; margin-top: 18px; }
      .v13-door-ic { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: var(--rad, 10px); border: 1px solid; flex-shrink: 0; }
      .v13-door { width: 100%; display: flex; align-items: center; gap: 12px; text-align: left; padding: 12px 13px; margin-bottom: 8px; transition: transform .14s ease; }
      .v13-door:not(:disabled):hover { transform: translateX(2px); }
      .v13-door:disabled { cursor: not-allowed; }
      .v13-door-tx { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
      .v13-door-n { font-family: var(--serif, Georgia),'Times New Roman',serif; font-weight: 700; font-size: 15px; display: flex; align-items: center; gap: 8px; }
      .v13-door-d { font-size: 12px; line-height: 1.4; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
      .v13-badge { font-family: 'Trebuchet MS',system-ui,sans-serif; font-size: 12px; font-weight: 800; border-radius: 99px; padding: 1px 7px; }
      .v13-grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; align-items: start; }
      .v13-nums { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 14px; }
      .v13-num { background: ${THEME.light ? "rgba(90,70,40,.08)" : "rgba(0,0,0,.24)"}; border-radius: var(--rad, 10px); padding: 8px 10px; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      .v13-num b { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 18px; line-height: 1; font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .v13-num span { font-size: 12px; letter-spacing: .08em; }
      .v13-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px 14px; margin-top: 10px; }
      .v13-track { height: 5px; background: rgba(0,0,0,.45); border-radius: 99px; overflow: hidden; margin-top: 4px; }
      .v13-track > div { height: 100%; border-radius: 99px; }
      .v13-kv { display: flex; justify-content: space-between; gap: 12px; font-size: 12.5px; padding: 5px 0; border-bottom: 1px solid rgba(255,255,255,.05); }
      .v13-kv span:last-child { text-align: right; }
      .v13-world-h { margin-bottom: 16px; }
      .v13-sect + .v13-sect { margin-top: 16px; }
      .v13-place.is-open { grid-column: 1 / -1; }
      .v13-irows { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 7px; margin-top: 12px; }
      .v13-irows.is-tight { grid-template-columns: minmax(0, 1fr); gap: 6px; margin-top: 10px; }
      .v13-irow { width: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; text-align: left; border: 1px solid; border-radius: var(--rad, 10px); padding: 8px 11px; background: rgba(255,255,255,.025); transition: background .14s ease, transform .14s ease; }
      .v13-irow:not(:disabled):hover { background: rgba(255,255,255,.06); transform: translateY(-1px); }
      .v13-irow-tx { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 165px; }
      .v13-irow-l { font-size: 13px; font-weight: 700; line-height: 1.3; }
      .v13-irow-s { font-size: 12px; line-height: 1.35; }
      .v13-irow-r { font-size: 12px; font-weight: 800; white-space: nowrap; flex-shrink: 0; font-variant-numeric: tabular-nums; }
      .v13-did { border: 1px solid; border-radius: var(--rad, 10px); padding: 8px 11px; margin-top: 10px; }
      .v13-did-l { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 13px; line-height: 1.45; margin-top: 3px; }
      .v13-because { width: 100%; display: flex; flex-direction: column; gap: 3px; text-align: left; border-left: 2px solid; padding: 3px 0 3px 10px; margin-bottom: 9px; background: none; }
      .v13-because-t { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 13.5px; line-height: 1.45; }
      .v13-because-w { font-size: 12px; line-height: 1.4; }
      .v13-rv-because { margin-top: 12px; }
      .v13-rv-because .v13-because { margin-top: 6px; }
      .v13-motion { padding: 11px 13px; border-radius: var(--rad, 12px); margin-bottom: 9px; }
      .v13-motion-root { display: flex; flex-direction: column; gap: 3px; text-align: left; font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 14px; line-height: 1.45; background: none; width: 100%; }
      .v13-motion-x { display: block; width: 100%; text-align: left; border-left: 2px solid; padding: 2px 0 2px 10px; margin-top: 7px; font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 13px; line-height: 1.45; background: none; }
      .v13-switch { display: flex; gap: 6px; margin-bottom: 12px; }
      .v13-switch-b { flex: 1; border: 1px solid; border-radius: 99px; padding: 7px 12px; font-size: 12px; font-weight: 800; }
      .rd-head { display: grid; grid-template-columns: minmax(0, 660px) minmax(0, 1fr); gap: 26px; align-items: center; margin-bottom: 20px; }
      .rd-poster { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 18px; align-items: center; padding: 22px 150px 22px 22px; color: #2a1a0b; filter: drop-shadow(0 14px 24px rgba(0,0,0,.55)); }
      .rd-poster::before, .rd-poster::after { content: ""; position: absolute; inset: 0; clip-path: polygon(0 3%, 4% 0, 21% 2%, 39% 0, 61% 1.6%, 80% 0, 97% 1.2%, 100% 4%, 99.2% 34%, 100% 66%, 99% 97%, 96% 100%, 72% 98%, 47% 100%, 22% 98.4%, 3% 100%, 0 96%, .8% 64%, 0 31%); }
      .rd-poster::before { background: radial-gradient(ellipse at 22% 18%, #f1e1ba 0%, #dcc08a 42%, #b8925a 78%, #8a6436 100%); box-shadow: inset 0 0 46px rgba(70,40,12,.6); }
      .rd-poster::after { background: repeating-radial-gradient(circle at 30% 40%, rgba(60,35,10,.07) 0 1px, transparent 1px 3px), linear-gradient(115deg, transparent 55%, rgba(70,40,12,.18) 56%, transparent 62%); pointer-events: none; }
      .rd-pic, .rd-ptx { position: relative; z-index: 1; }
      .rd-likeness { width: 132px; height: 124px; border: 3px solid #4a3218; border-radius: 2px; }
      .rd-nolike { display: flex; align-items: center; justify-content: center; text-align: center; font: 800 10px/1.5 system-ui, sans-serif; letter-spacing: .2em; color: #6a4a26; background: repeating-linear-gradient(45deg, rgba(80,50,20,.12) 0 6px, transparent 6px 12px); }
      .rd-wanted { font-family: var(--serif, Georgia),'Times New Roman',serif; font-weight: 900; font-size: 46px; line-height: .92; color: #2a1508; }
      .rd-pname { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 22px; font-weight: 700; margin-top: 8px; }
      .rd-pep { font-weight: 400; font-style: italic; font-size: 16px; }
      .rd-prank { font-size: 13px; color: #4a3218; margin-top: 2px; }
      .rd-pbounty { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 17px; color: #8f2318; margin-top: 6px; }
      .rd-pbounty b { font-weight: 800; }
      .rd-pline { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 13.5px; line-height: 1.45; color: #3a2612; margin-top: 8px; max-width: 360px; }
      .rd-seal { position: absolute; right: 28px; top: 18px; z-index: 2; writing-mode: vertical-rl; font-family: serif; font-weight: 900; font-size: 26px; letter-spacing: .1em; color: #a5231a; border: 3px solid #a5231a; padding: 6px 4px; transform: rotate(5deg); opacity: .82; }
      .rd-band { position: absolute; right: 18px; bottom: 18px; z-index: 2; transform: rotate(-12deg); filter: drop-shadow(0 4px 6px rgba(0,0,0,.45)); }
      .rd-tag { font-family: var(--serif, Georgia),'Times New Roman',serif; font-style: italic; font-size: 22px; line-height: 1.45; }
      .rd-heard { border-top: 1px solid; margin-top: 16px; padding-top: 10px; }
      .rd-heard p { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 13.5px; line-height: 1.45; margin-top: 4px; }
      .rd-sub { font-size: 12px; letter-spacing: 0; font-weight: 500; white-space: nowrap; }
      .rd-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 10px; }
      .rd-card { display: flex; flex-direction: column; text-align: left; border: 1px solid; border-radius: var(--rad, 12px); overflow: hidden; background: var(--v13-base); padding: 0; transition: transform .14s ease, box-shadow .14s ease; }
      .rd-card:not(:disabled):hover { transform: translateY(-2px); }
      .rd-art { display: block; height: 92px; background-size: cover; background-position: center; }
      .rd-card.is-locked .rd-art { filter: grayscale(1) brightness(.55); }
      .rd-card-b { display: flex; flex-direction: column; gap: 4px; padding: 9px 11px 11px; }
      .rd-card-n { display: flex; align-items: center; gap: 7px; font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 15px; font-weight: 700; line-height: 1.2; }
      .rd-card-f { font-size: 12px; line-height: 1.35; }
      .rd-panel, .rd-person, .rd-way { position: relative; isolation: isolate; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
      .rd-panel::before, .rd-person::before, .rd-way::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--v13-base); z-index: -1; pointer-events: none; }
      .rd-panel { margin-top: 12px; padding: 14px 16px; border-radius: var(--rad, 14px); }
      .rd-panel-h { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
      .rd-panel-h h3 { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 18px; font-weight: 700; margin: 0; }
      .rd-panel-h span { font-size: 12.5px; }
      .rd-people { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
      .rd-person { display: flex; flex-direction: column; border-radius: var(--rad, 12px); overflow: hidden; }
      .rd-person-top { display: flex; gap: 11px; padding: 11px; flex: 1; }
      .rd-mono { width: 54px; height: 54px; flex-shrink: 0; border-radius: 50%; display: flex; align-items: center; justify-content: center; font: 700 20px/1 Georgia,'Times New Roman',serif; border: 1px solid; }
      .rd-mono.rd-likeness { width: 132px; height: 124px; border-radius: 2px; border: 3px solid #4a3218; font-size: 40px; background: rgba(80,50,20,.18) !important; color: #4a3218 !important; }
      .rd-person-t { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 15px; font-weight: 700; }
      .rd-person-w { font-size: 12px; margin-top: 1px; }
      .rd-person-l { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 13px; line-height: 1.4; margin-top: 5px; }
      .rd-person-a { border-top: 1px solid; padding: 9px; font-size: 12.5px; font-weight: 800; background: rgba(255,255,255,.02); }
      .rd-person-a:not(:disabled):hover { background: rgba(255,255,255,.06); }
      .rd-way { margin-top: 18px; border-radius: var(--rad, 16px); padding: 16px; display: grid; grid-template-columns: minmax(220px, 1.1fr) minmax(0, 2.6fr) minmax(210px, 1fr); gap: 16px; align-items: stretch; }
      .rd-way .v13-did { grid-column: 1 / -1; margin-top: 0; }
      .rd-way-l h2 { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 20px; font-weight: 700; margin: 6px 0 0; line-height: 1.25; }
      .rd-way-l p { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 13.5px; line-height: 1.5; margin-top: 8px; }
      .rd-paths { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
      .rd-path { border: 1px solid; border-radius: var(--rad, 12px); padding: 11px 12px; display: flex; flex-direction: column; gap: 6px; background: rgba(255,255,255,.02); }
      .rd-path-n { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 15px; font-weight: 700; }
      .rd-path-v { font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
      .rd-bar { height: 6px; border-radius: 99px; background: rgba(0,0,0,.45); overflow: hidden; }
      .rd-bar span { display: block; height: 100%; border-radius: 99px; }
      .rd-path-s { font-size: 12px; line-height: 1.4; flex: 1; }
      .rd-path-b { border: 1px solid; border-radius: 99px; padding: 6px 10px; font-size: 12px; font-weight: 800; background: none; }
      .rd-return { border: 1px solid; border-radius: var(--rad, 12px); padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; justify-content: center; }
      .rd-return p:first-child { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 15px; line-height: 1.35; }
      .rd-return p { font-size: 12.5px; line-height: 1.4; }
      .rd-return .v13-btn { margin-top: 4px; }
      @media (max-width: 1000px) { .rd-head, .rd-way { grid-template-columns: minmax(0, 1fr); } }
      @media (max-width: 720px) { .rd-poster { grid-template-columns: minmax(0, 1fr); padding: 20px; } .rd-seal, .rd-band { display: none; } .rd-paths { grid-template-columns: minmax(0, 1fr); } .rd-wanted { font-size: 36px; } }
      .v13-toast-wrap { position: fixed; left: 0; right: 0; bottom: 22px; z-index: 66; display: flex; justify-content: flex-end; padding: 0 22px; pointer-events: none; }
      body:has([role="dialog"]) .v13-toast-wrap { visibility: hidden; }
      .v13-toast { position: relative; width: 100%; max-width: 460px; border: 1px solid; border-radius: var(--rad, 14px); padding: 11px 16px 12px 20px; overflow: hidden; }
      .v13-toast-bar { position: absolute; left: 0; top: 0; bottom: 0; width: 4px; }
      .v13-toast-k { font-size: 12.5px; letter-spacing: .03em; font-weight: 700; }
      .v13-toast-t { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 18px; font-weight: 700; line-height: 1.2; margin-top: 3px; }
      .v13-toast-s { font-family: var(--serif, Georgia),'Times New Roman',serif; font-size: 13px; line-height: 1.4; margin-top: 3px; }
      .v13-feed { position: relative; padding: 0 12px 12px; max-height: 64vh; overflow-y: auto; }
      .v13-bottom { display: none; }
      .v13-bt { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 8px 2px 7px; font-size: 12px; font-weight: 700; background: none; }
      body.sl-motion-off .v13-hero-img { animation: none; transform: none; }
      body.sl-motion-off .v13-sug, body.sl-motion-off .v13-door, body.sl-motion-off .v13-btn { transition: none; }
      @media (prefers-reduced-motion: reduce) { .v13-hero-img { animation: none; transform: none; } .v13-sug, .v13-door, .v13-btn { transition: none; } }
      @media (max-width: 1000px) {
        .v13-cols { grid-template-columns: minmax(0, 1fr); }
        .v13-tab span { display: none; }
        .v13-tab { padding: 9px 10px 8px; }
      }
      @media (max-width: 720px) {
        .v13-tabs { display: none; }
        .v13-bottom { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); position: fixed; left: 0; right: 0; bottom: 0; z-index: 30; padding-bottom: env(safe-area-inset-bottom); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
        .v13-main { padding: 12px 12px 104px; }
        .v13-top-in { padding: 8px 12px; gap: 9px; }
        .v13-id { flex: 1 1 auto; }
        .v13-adv-l, .v13-more-l { display: none; }
        .v13-adv { padding: 0 10px; }
        .v13-sugs { grid-template-columns: minmax(0, 1fr); }
        .v13-sug { min-height: 0; flex-direction: row; align-items: center; flex-wrap: wrap; }
        .v13-sug-s { flex-basis: 100%; padding-left: 26px; margin-top: -4px; }
        .v13-grid2 { grid-template-columns: minmax(0, 1fr); }
        .v13-hero { border-radius: var(--rad, 18px); min-height: 300px; } .v13-hero-you { right: -9%; bottom: -3%; height: 62% !important; } .v13-hero-in .v13-kick { max-width: 72%; }
        .v13-hero-in { padding: 18px 16px 16px; }
        .v13-places { grid-template-columns: minmax(0, 1fr); }
        .v13-irows { grid-template-columns: minmax(0, 1fr); }
        .v13-toast-wrap { top: auto; bottom: 78px; }
        .v13-nums { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .v13-stats { grid-template-columns: minmax(0, 1fr); }
      }

      /* ---------- mobile ---------- */
      html, body { overflow-x: hidden; background: #04050a; min-height: 100%; }
      #root { background: #04050a; min-height: 100%; }
      * { -webkit-tap-highlight-color: transparent; }
      @media (max-width: 640px) {
        .sl-row, .sl-deck .sl-ab { min-height: 52px; }        /* thumb-sized targets */
        .sl-row .sl-right { white-space: normal; max-width: 36%; text-align: right; flex-shrink: 0; }
        .sl-deck { gap: 8px !important; }
        .sl-scroll { -webkit-overflow-scrolling: touch; }
        .sl-modal-sheet { max-height: 92vh !important; border-radius: 18px 18px 0 0 !important; }
        .sl-hide-sm { display: none !important; }
        .sl-stack-sm { flex-direction: column !important; align-items: stretch !important; }
        .sl-tight-sm { padding-left: 10px !important; padding-right: 10px !important; }
        .sl-fs-sm { font-size: 12.5px !important; }
      }
      @media (max-width: 400px) {
      }
      @keyframes slStagger { from { opacity: 0; transform: translateY(10px) scale(.985); } to { opacity: 1; transform: none; } }
      .sl-deck > * { animation: slStagger .38s cubic-bezier(.2,.7,.3,1) both; }
      .sl-deck > *:nth-child(1) { animation-delay: .02s } .sl-deck > *:nth-child(2) { animation-delay: .05s }
      .sl-deck > *:nth-child(3) { animation-delay: .08s } .sl-deck > *:nth-child(4) { animation-delay: .11s }
      .sl-deck > *:nth-child(5) { animation-delay: .14s } .sl-deck > *:nth-child(6) { animation-delay: .17s }
      .sl-deck > *:nth-child(7) { animation-delay: .20s } .sl-deck > *:nth-child(8) { animation-delay: .23s }
      .sl-deck > *:nth-child(9) { animation-delay: .26s } .sl-deck > *:nth-child(10) { animation-delay: .29s }
      .sl-deck > *:nth-child(11) { animation-delay: .32s } .sl-deck > *:nth-child(12) { animation-delay: .35s }
      @keyframes slSweep { 0% { transform: translateX(-120%); } 55%,100% { transform: translateX(320%); } }
      .sl-hero::before { content: ""; position: absolute; top: 0; bottom: 0; width: 40%; pointer-events: none;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent); animation: slSweep 3.4s ease-in-out infinite; }
      @keyframes slRing { from { transform: scale(.6); opacity: .9; } to { transform: scale(2.2); opacity: 0; } }
      @keyframes invBloom { 0% { opacity: 0; transform: scale(.4); } 40% { opacity: .85; } 100% { opacity: 0; transform: scale(2.6); } }
      @keyframes invHat { 0% { opacity: 0; transform: translateY(34px) scale(.86); } 55% { opacity: 1; transform: translateY(-6px) scale(1.04); } 100% { opacity: 1; transform: none; } }
      @keyframes invTitle { 0% { opacity: 0; letter-spacing: .7em; transform: translateY(14px); } 100% { opacity: 1; letter-spacing: .28em; transform: none; } }
      @keyframes invName { 0% { opacity: 0; transform: translateY(18px) scale(.97); } 100% { opacity: 1; transform: none; } }
      @keyframes invRay { 0% { opacity: 0; transform: rotate(var(--a)) scaleY(.2); } 45% { opacity: .5; } 100% { opacity: 0; transform: rotate(var(--a)) scaleY(1.5); } }
      @keyframes invSweep { 0% { transform: translateX(-130%); } 100% { transform: translateX(130%); } }
      .inv-bloom { animation: invBloom 2.1s ease-out both; }
      .inv-hat { animation: invHat 1.1s cubic-bezier(.2,.8,.3,1) both; }
      .inv-title { animation: invTitle 1.1s cubic-bezier(.2,.8,.3,1) .35s both; }
      .inv-name { animation: invName .9s cubic-bezier(.2,.8,.3,1) .6s both; }
      .inv-sub { animation: invName .9s cubic-bezier(.2,.8,.3,1) .9s both; }
      .inv-btn { animation: invName .8s cubic-bezier(.2,.8,.3,1) 1.35s both; }
      .inv-ray { animation: invRay 2.4s ease-out both; transform-origin: 50% 100%; }
      .news-kage { position: relative; overflow: hidden; }
      .news-kage::after { content: ""; position: absolute; inset: 0; pointer-events: none;
        background: linear-gradient(90deg, transparent, rgba(226,178,74,.20), transparent);
        animation: invSweep 3.6s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) {
        .inv-bloom,.inv-hat,.inv-title,.inv-name,.inv-sub,.inv-btn,.inv-ray { animation: none !important; opacity: 1 !important; transform: none !important; }
        .news-kage::after { animation: none !important; }
      }
      .sl-ring { animation: slRing 1.2s cubic-bezier(.2,.7,.3,1) both; }
      .yr-veil, .yr-ring, .yr-seal, .yr-rise, .yr-sweep, .yr-ember, .yr-tick, .yr-line { will-change: transform, opacity; }
      .sl-ab { position: relative; overflow: hidden; transition: transform .16s ease, border-color .16s ease, box-shadow .16s ease, background .16s ease; }
      .sl-ab:not(:disabled):hover { transform: translateY(-2px); border-color: ${accent}99 !important; box-shadow: 0 8px 22px rgba(0,0,0,.5), 0 0 0 1px ${accent}22, inset 0 1px 0 rgba(255,255,255,.05) !important; }
      .sl-ab:not(:disabled):active { transform: translateY(0) scale(.99); }
      .sl-ab .sl-mark { transition: opacity .16s ease, transform .16s ease; }
      .sl-ab:not(:disabled):hover .sl-mark { opacity: .5; transform: translate(2px,-2px) rotate(4deg); }
      .sl-scroll::-webkit-scrollbar { width: 7px; }
      .sl-scroll::-webkit-scrollbar-thumb { background: ${T.line}; border-radius: 99px; }
      .sl-scroll::-webkit-scrollbar-track { background: transparent; }
      button:focus-visible, [tabindex]:focus-visible { outline: 2px solid ${accent}; outline-offset: 2px; }
      @media (prefers-reduced-motion: reduce) {
        .sl-in, .sl-rise, .sl-live, .sl-atmos, .sl-year, .sl-hero, .sl-ring, .sl-hit, .sl-pop, .sl-slide, .sl-lowhp, .sl-ripple { animation: none !important; }
        /* these exist only while animating — with motion off they must not be painted at all */
        .sl-flash, .sl-float, .sl-eye, .sl-ripple { display: none !important; }
        .sl-card3, .sl-card3:hover, .sl-card3:active { transform: none !important; transition: none !important; }
        .sl-count, .sl-panel-in, .sl-stagger > *, .sl-statbar { animation: none !important; opacity: 1 !important; transform: none !important; }
        .yr-veil, .yr-ring, .yr-seal, .yr-rise, .yr-sweep, .yr-ember, .yr-tick, .yr-line, .yr-out, .yr-in, .yr-band, .yr-race { animation-duration: .01s !important; }
        .sl-deck > *, .sl-hero::before { animation: none !important; opacity: 1 !important; transform: none !important; }
        .sl-ab, .sl-fill { transition: none !important; }
        .sl-bar::after { animation: none; display: none; }
        .sl-card { transition: none; }
      }
    `}</style>
  );
}
