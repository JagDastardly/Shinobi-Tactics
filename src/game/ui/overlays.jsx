/* Full-screen moments: year turn, arrivals, eyes, kills */
import React from "react";
import { FS, SERIF, T, THEME } from "../core/theme.js";
import { VILLAGES } from "../data/villages.js";
import { AH } from "../world/calendar.js";
import { villageExists } from "../world/kagelines.js";
import { money } from "../core/helpers.js";
import { EraArt, ON, VILLAGE_ART, VillageArt } from "./art.jsx";

export function bgModeOverlay(game) {
  const { bgMode, engineOn, theme, c } = game;
  return (bgMode !== "none" && !engineOn && (
    <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, opacity: theme.light ? .5 : .92 }}>
        {bgMode === "village" && villageExists(c, c.village)
          ? <VillageArt vid={c.village} c={c} height="100%" />
          : <EraArt era={c.era} height="100%" />}
      </div>
      {/* just enough scrim to keep text legible over it, and no more */}
      <div style={{ position: "absolute", inset: 0, background: theme.light
        ? "linear-gradient(180deg, rgba(221,210,182,.40), rgba(221,210,182,.72))"
        : "linear-gradient(180deg, rgba(4,5,10,.30) 0%, rgba(4,5,10,.52) 60%, rgba(4,5,10,.68) 100%)" }} />
    </div>
  ));
}

export function investitureOverlay(game) {
  const { c, commit } = game;
  return (c.investiture && (() => {
    const iv = c.investiture;
    const line = iv.how === "seized" ? "You took the office by force, and nobody voted." : iv.how === "founded" ? "You founded the village yourself." : iv.how === "histories" ? "The council elected you, as it says in the histories." : "The council named you, and nobody in the room objected.";
    return (
      <div style={{ position: "fixed", inset: 0, zIndex: 70, background: "radial-gradient(120% 90% at 50% 45%, rgba(12,10,6,.93), rgba(3,4,7,.985))", backdropFilter: "blur(6px)" }}
        className="flex items-center justify-center px-6">
        <div style={{ position: "absolute", width: 340, height: 340, borderRadius: 99, background: "radial-gradient(circle, " + T.gold + "44, transparent 62%)" }} className="inv-bloom" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <span key={i} className="inv-ray" aria-hidden
            style={{ "--a": (i * 45) + "deg", position: "absolute", width: 2, height: 260, bottom: "50%",
              background: "linear-gradient(180deg, transparent, " + T.gold + "88)", animationDelay: (i * 0.06) + "s" }} />
        ))}
        <div style={{ position: "relative", textAlign: "center", maxWidth: 620 }}>
          <div className="inv-hat" style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
            <svg width="92" height="76" viewBox="0 0 92 76" aria-hidden>
              <ellipse cx="46" cy="62" rx="40" ry="9" fill={T.gold} opacity=".16" />
              <path d="M14 56 L14 34 Q14 12 46 12 Q78 12 78 34 L78 56 Z" fill="#efe6d2" stroke={T.gold} strokeWidth="1.5" />
              <rect x="10" y="54" width="72" height="9" rx="3" fill={T.gold} />
              <circle cx="46" cy="34" r="15" fill="#c0392b" opacity=".92" />
              <path d="M46 25 L46 43 M39 30 L53 38 M53 30 L39 38" stroke="#efe6d2" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </div>
          <div className="inv-title" style={{ color: T.gold, fontSize: 12, fontWeight: 800 }}>{iv.title.toUpperCase()}</div>
          <div className="inv-name" style={{ fontFamily: SERIF, fontSize: "clamp(34px,7vw,60px)", lineHeight: 1.02, marginTop: 8, textShadow: "0 0 60px " + T.gold + "55" }}>
            {c.name}
          </div>
          <div className="inv-sub" style={{ color: T.soft, fontFamily: SERIF, fontSize: 15, marginTop: 10, lineHeight: 1.5 }}>
            of {iv.seat}, in {AH(iv.year)}, aged {iv.age}. {line}
          </div>
          <button className="inv-btn sl-ab" onClick={() => commit((c2) => { c2.investiture = null; })}
            style={{ marginTop: 26, background: "linear-gradient(140deg," + T.gold + ",#6d4d17)", color: ON(), border: "1px solid " + T.gold, borderRadius: "var(--rad, 12px)", padding: "13px 34px", fontWeight: 800, fontSize: 14, boxShadow: "0 10px 34px " + T.gold + "44" }}>
            Take the hat
          </button>
        </div>
      </div>
    );
  })());
}

export function eyeFlashOverlay(game) {
  const { c } = game;
  return (c.eyeFlash && (
    <div style={{ position: "fixed", inset: 0, zIndex: 65, pointerEvents: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span className="sl-eye" style={{ position: "absolute" }}>
        <svg width="240" height="240" viewBox="0 0 100 100" aria-hidden>
          <circle cx="50" cy="50" r="46" fill="none" stroke={T.blood} strokeWidth="2" opacity=".8" />
          <circle cx="50" cy="50" r="26" fill={T.blood} opacity=".22" />
          <circle cx="50" cy="50" r="9" fill={T.blood} />
          {[0, 120, 240].map((a) => (
            <path key={a} d="M50 24 q9 5 5 14 q-9 -3 -5 -14z" fill={T.blood} transform={"rotate(" + a + " 50 50)"} />
          ))}
        </svg>
      </span>
      <div className="sl-pop" style={{ position: "relative", textAlign: "center" }}>
        <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".06em", fontWeight: 700 }}>MANGEKYO SHARINGAN</div>
        <div style={{ fontFamily: SERIF, fontSize: 40, lineHeight: 1.05, textShadow: "0 0 40px " + T.blood + "88" }} className="font-bold">{c.eyeFlash}</div>
      </div>
    </div>
  ));
}

export function momentOverlay(game) {
  const { c, bt, ui } = game;
  return (c.moment && !c.killFlash && !bt && ui !== "life" && (() => {
    const col = c.moment.tone === "blood" ? T.blood : c.moment.tone === "good" ? T.good : T.gold;
    return (
      <div style={{ position: "fixed", inset: 0, zIndex: 65, pointerEvents: "none", display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(ellipse at center, rgba(4,5,10,.72), rgba(4,5,10,.2) 70%)" }} className="sl-moment">
        <div className="sl-pop" style={{ textAlign: "center", padding: "0 24px", maxWidth: 640 }}>
          <div style={{ width: 120, height: 1, background: "linear-gradient(90deg, transparent, " + col + ", transparent)", margin: "0 auto 12px" }} />
          <div style={{ color: col, fontSize: 12, letterSpacing: ".06em", fontWeight: 700 }}>{AH(c.moment.y)}</div>
          <div style={{ fontFamily: SERIF, fontSize: "clamp(24px,4.6vw,40px)", lineHeight: 1.1, marginTop: 6, textShadow: "0 0 40px " + col + "88" }} className="font-bold">{c.moment.t}</div>
          <div style={{ color: T.soft, fontSize: 13.5, marginTop: 8, fontFamily: SERIF }}>{c.moment.sub}</div>
          <div style={{ width: 120, height: 1, background: "linear-gradient(90deg, transparent, " + col + ", transparent)", margin: "14px auto 0" }} />
        </div>
      </div>
    );
  })());
}

export function uiOverlay(game) {
  const { ui, c, bt } = game;
  return (ui === "life" && (() => {
    const k = c.killFlash && c.killFlash.tier < 3 ? c.killFlash : null;
    const m = !c.killFlash && !bt ? c.moment : null;
    if (!k && !m) return null;
    const col = k ? T.blood : m.tone === "blood" ? T.blood : m.tone === "good" ? T.good : T.gold;
    return (
      <div className="v13-toast-wrap">
        <div className="v13-toast sl-pop" role="status" aria-live="polite" style={{ borderColor: col + "88", background: THEME.light ? T.ink + "f7" : "rgba(10,12,17,.95)", boxShadow: "0 14px 36px rgba(0,0,0,.45)" }}>
          <span className="v13-toast-bar" style={{ background: col }} />
          <div className="v13-toast-k" style={{ color: col }}>{k ? (k.tier >= 2 ? "Somebody well known is dead" : "Crossed out in the Bingo Book") : AH(m.y)}</div>
          <div className="v13-toast-t" style={{ color: T.text }}>{k ? k.name : m.t}</div>
          <div className="v13-toast-s" style={{ color: T.soft }}>{k ? k.title + " · +" + money(k.ryo) + (k.count > 1 ? " · kill no. " + k.count : "") : m.sub}</div>
        </div>
      </div>
    );
  })());
}

export function killFlashOverlay(game) {
  const { c, ui } = game;
  return (c.killFlash && (ui !== "life" || c.killFlash.tier >= 3) && (
    <div style={{ position: "fixed", inset: 0, zIndex: 66, pointerEvents: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="sl-pop" style={{ position: "relative", textAlign: "center", padding: "0 24px" }}>
        <div style={{ color: c.killFlash.tier >= 4 ? T.gold : c.killFlash.tier >= 3 ? T.epic : T.blood, fontSize: 12, letterSpacing: ".06em", fontWeight: 700 }}>
          {c.killFlash.tier >= 4 ? "A legend is dead" : c.killFlash.tier >= 3 ? "An S-rank shinobi is dead" : c.killFlash.tier >= 2 ? "Somebody well known is dead" : "Crossed out in the Bingo Book"}
        </div>
        <div style={{ fontFamily: SERIF, fontSize: "clamp(26px,5vw,44px)", lineHeight: 1.1, marginTop: 4,
          textShadow: "0 0 40px " + (c.killFlash.tier >= 3 ? T.gold : T.blood) + "88" }} className="font-bold">
          {c.killFlash.name}
        </div>
        <div style={{ color: T.dim, fontSize: 12, marginTop: 6, fontFamily: SERIF }}>{c.killFlash.title}</div>
        <div style={{ color: T.good, fontSize: 13, marginTop: 10, fontWeight: 700 }}>
          +{money(c.killFlash.ryo)}{c.killFlash.count > 1 ? " · Kill No. " + c.killFlash.count : ""}
        </div>
      </div>
    </div>
  ));
}

export function arrivalOverlay(game) {
  const { arrival, arrivalLeaving, dismissArrival } = game;
  return (arrival != null && (() => {
    const av = VILLAGES.find((v) => v.id === arrival);
    const ainfo = VILLAGE_ART[arrival] || VILLAGE_ART.konoha;
    return (
      <div className={"arr-wrap" + (arrivalLeaving ? " arr-leave" : "")} onClick={dismissArrival}
        style={{ position: "fixed", inset: 0, zIndex: 68, overflow: "hidden", cursor: "pointer" }}>
        <div className="arr-art" style={{ position: "absolute", inset: 0 }}>
          <VillageArt vid={arrival} c={game.c} height="100%" />
        </div>
        <div className="arr-veil" style={{ position: "absolute", inset: 0,
          background: "linear-gradient(180deg, rgba(4,5,10,.10) 0%, rgba(4,5,10,.42) 46%, rgba(4,5,10,.88) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div className="arr-sweep" style={{ position: "absolute", inset: "-20% 0", width: "40%",
            background: "linear-gradient(100deg, transparent 35%, rgba(255,255,255,.5), transparent 65%)" }} />
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", paddingBottom: "12vh", padding: "0 20px 12vh" }}>
          <div className="arr-tick" style={{ color: ainfo.sun, fontSize: FS(12, 12), letterSpacing: ".5em", fontWeight: 800, textAlign: "center" }}>
            YOU ARE BORN IN
          </div>
          <div className="arr-title" style={{ fontFamily: SERIF, fontSize: "clamp(30px,6.4vw,64px)", lineHeight: 1.05, fontWeight: 700, color: "#f4f2ea",
            textShadow: "0 0 60px " + ainfo.sun + "99, 0 2px 24px rgba(0,0,0,.6)", marginTop: 10, textAlign: "center" }}>
            {av ? av.name : "an unknown place"}
          </div>
          <div className="arr-line" style={{ width: "min(40vmin,320px)", height: 1, marginTop: 16,
            background: "linear-gradient(90deg, transparent, " + ainfo.sun + ", transparent)" }} />
          <div className="arr-sub" style={{ color: "#cdd0d8", fontSize: FS(12, 14), marginTop: 14, maxWidth: 480, textAlign: "center", lineHeight: 1.5 }}>
            {av ? av.hidden.replace(/^./, (q) => q.toUpperCase()) + (av.hidden.includes(av.land) ? "" : ", " + av.land) + "." : ""}
          </div>
          <div className="arr-sub" style={{ color: "#8b8f9a", fontSize: FS(12, 12), marginTop: 18, letterSpacing: ".08em" }}>
            tap anywhere to continue
          </div>
        </div>
      </div>
    );
  })());
}

export function yearFlashOverlay(game) {
  const { yearFlash, accent, skin, c } = game;
  return (yearFlash != null && (
    <div style={{ position: "fixed", inset: 0, zIndex: 60, pointerEvents: "none", overflow: "hidden",
      display: "flex", alignItems: "center", justifyContent: "center" }}>
      {/* Only a band, not a blackout. The old version covered the whole page for a
          second and a half every single year, which is a lot of waiting to be told
          a number went up by one. This shows the number actually going up. */}
      <div className="yr-veil" aria-hidden style={{ position: "absolute", inset: 0,
        background: THEME.light
          ? "linear-gradient(180deg, transparent 28%, " + T.ink + "cc 42%, " + T.ink + "cc 58%, transparent 72%)"
          : "linear-gradient(180deg, transparent 28%, rgba(5,6,11,.90) 42%, rgba(5,6,11,.90) 58%, transparent 72%)" }} />
      <div className="yr-band" aria-hidden style={{ position: "absolute", left: 0, right: 0, height: 1,
        background: "linear-gradient(90deg, transparent, " + accent + ", transparent)", marginTop: -74 }} />
      <div className="yr-band" aria-hidden style={{ position: "absolute", left: 0, right: 0, height: 1,
        background: "linear-gradient(90deg, transparent, " + accent + ", transparent)", marginTop: 74, animationDelay: ".05s" }} />
      {/* a light racing along the band */}
      <div className="yr-race" aria-hidden style={{ position: "absolute", top: "50%", marginTop: -75, width: "22%", height: 3,
        background: "linear-gradient(90deg, transparent, " + accent + ", transparent)", filter: "blur(1px)" }} />

      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div className="yr-tick" style={{ color: accent, fontSize: FS(12, 12), letterSpacing: ".44em", fontWeight: 800 }}>
          {skin.label}
        </div>
        {/* the odometer: last year leaves upward, this year arrives from below */}
        <div style={{ position: "relative", height: "clamp(52px,11vw,132px)", overflow: "hidden", marginTop: 8,
          display: "flex", alignItems: "center", justifyContent: "center", minWidth: "min(52vw,420px)" }}>
          <div className="yr-out" style={{ position: "absolute", fontFamily: SERIF, fontSize: "clamp(46px,9.4vw,128px)",
            lineHeight: 1, fontWeight: 700, letterSpacing: "-.02em", color: T.dim }}>
            {yearFlash - 1}
          </div>
          <div className="yr-in" style={{ position: "absolute", fontFamily: SERIF, fontSize: "clamp(46px,9.4vw,128px)",
            lineHeight: 1, fontWeight: 700, letterSpacing: "-.02em", color: T.text,
            textShadow: THEME.light ? "none" : "0 0 54px " + skin.glow }}>
            {yearFlash}
          </div>
        </div>
        <div className="yr-tick" style={{ color: T.soft, fontSize: FS(12, 12), letterSpacing: ".26em", marginTop: 10, animationDelay: ".12s" }}>
          AH · YOU ARE <span style={{ color: accent, fontWeight: 800 }}>{c.age}</span>
        </div>
      </div>
    </div>
  ));
}
