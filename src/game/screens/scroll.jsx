/* screens/scroll */
import React from "react";
import { SERIF, T, THEME } from "../core/theme.js";
import { IRON } from "../law/scales.js";
import { villageExists } from "../world/kagelines.js";
import { CAT_COL } from "../world/news.js";
import { CHANGELOG } from "../data/changelog.js";
import { StatWeb } from "../ui/web.jsx";
import { potential } from "../core/growth.js";
import { STAT_KEYS, cl, maxCK, maxHP, money } from "../core/helpers.js";
import { Icon, ON } from "../ui/art.jsx";
import { grade } from "../core/grades.js";

import { TimeBar } from "../ui/timebar.jsx";

export function scrollScreen(game) {
  const { ui, c, owner, setModal, taps, setTaps, setOwner, accent, pw, V, ironTaps, openIron, acts, ripple, feedRef,
    feed, recent, ageUp, skin } = game;
  return (ui === "scroll" && (() => {
    const arc = (r2, v, col, w2) => {
      const cc = 2 * Math.PI * r2;
      return <circle cx="50" cy="50" r={r2} fill="none" stroke={col} strokeWidth={w2} strokeLinecap="round"
        strokeDasharray={cc} strokeDashoffset={cc * (1 - cl(v) / 100)} transform="rotate(-90 50 50)" opacity=".95" />;
    };
    const lead = c.news.length ? (c.news.find((n) => n.big) || c.news[0]) : null;
    return (
      <div className="sc-root sl-wrap" style={{ position: "relative", zIndex: 1 }}>
        {/* There are no cards here to sit the text on, so the column itself
            carries one soft scrim. Without it the record is unreadable over
            a chakra field that is busy by design. */}
        <div aria-hidden style={{ position: "absolute", inset: "0 -1px", zIndex: -1,
          background: THEME.light
            ? "linear-gradient(180deg, rgba(232,224,201,.80), rgba(232,224,201,.92))"
            : "linear-gradient(180deg, rgba(6,8,13,.72), rgba(6,8,13,.88))",
          backdropFilter: "blur(7px)", WebkitBackdropFilter: "blur(7px)",
          borderLeft: "1px solid " + T.line, borderRight: "1px solid " + T.line }} />

        {/* the band: everything the old header said, in one strip */}
        <div className="sc-band">
          <button className="sc-sigil" onClick={() => { if (owner) { setModal("owner"); return; } const n = taps + 1; setTaps(n); if (n >= 5) { setOwner(true); setModal("owner"); } }}
            aria-label="Vitals" style={{ color: accent }}>
            <svg viewBox="0 0 100 100" width="62" height="62">
              <circle cx="50" cy="50" r="46" fill="none" stroke={T.line} strokeWidth="3" />
              <circle cx="50" cy="50" r="37" fill="none" stroke={T.line} strokeWidth="3" />
              <circle cx="50" cy="50" r="28" fill="none" stroke={T.line} strokeWidth="3" />
              {arc(46, c.health, c.health > 60 ? T.good : c.health > 30 ? T.gold : T.bad, 3)}
              {arc(37, c.rogue ? c.infamy : c.standing, c.rogue ? T.blood : T.gold, 3)}
              {arc(28, (pw / 120) * 100, accent, 3)}
            </svg>
            <span className="sc-sigil-n" style={{ color: T.text }}>{c.age}</span>
          </button>

          <div className="sc-who">
            <div className="sc-name" style={{ fontFamily: SERIF }}>{c.name}</div>
            <div className="sc-sub">
              <span style={{ color: accent, fontWeight: 800 }}>{c.rankName}</span>
              <span style={{ color: T.dim }}> · {c.founded ? c.founded.name : c.rogue ? "no village" : villageExists(c, c.village) ? V.name : "the " + c.land}</span>
              {c.clan !== "Civilian-born" ? <span style={{ color: T.dim }}> · {c.clan}</span> : null}
            </div>
          </div>

          <div className="sc-year" style={{ userSelect: "none" }}
            onClick={() => { const now = Date.now(), tp = ironTaps.current; tp.n = now - tp.t < 700 ? tp.n + 1 : 1; tp.t = now; if (tp.n >= 3) { tp.n = 0; openIron(); } }}>
            <div style={{ fontFamily: SERIF, fontSize: 26, lineHeight: 1, color: T.text }}>
              {c.iron && c.iron.seated ? <span title="Tetsu" onClick={(e) => { e.stopPropagation(); openIron(); }} style={{ color: IRON, fontSize: 14, marginRight: 6, cursor: "pointer", verticalAlign: "middle", opacity: .8 }}>{"\u2696"}</span> : null}
              {c.year}
            </div>
            <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".2em" }}>AH</div>
            <div style={{ color: T.gold, fontSize: 12, marginTop: 3, fontVariantNumeric: "tabular-nums" }}>{money(c.ryo)}</div>
          </div>
        </div>

        {/* the seals */}
        <div className="sc-rule"><span>THE SEALS</span><span className="sc-hr" /></div>
        <div className="sc-seals">
          {acts.map((a) => {
            const key = a.tone || accent;
            return (
              <button key={a.id} className={"sc-seal" + (a.disabled ? " is-off" : "")} disabled={a.disabled}
                onClick={(e) => { if (!a.disabled) { ripple(e); a.onClick && a.onClick(e); } }}
                title={a.label + ": " + a.sub}
                style={{ "--k": key, borderColor: a.disabled ? "rgba(255,255,255,.06)" : key + "4d" }}>
                <span className="sc-seal-ring" aria-hidden style={{ borderColor: a.disabled ? "transparent" : key + "33" }} />
                <Icon name={a.icon || "records"} size={22} color={a.disabled ? T.dim : key} />
                <span className="sc-seal-l" style={{ color: a.disabled ? T.dim : T.soft }}>{a.label}</span>
                {a.badge ? <span className="sc-seal-b" style={{ background: key, color: ON() }}>{a.badge}</span> : null}
              </button>
            );
          })}
        </div>

        {/* the record: no card, just the life */}
        <div className="sc-rule">
          <span>THE RECORD</span><span className="sc-hr" />
          <button onClick={() => setModal("history")} style={{ color: accent }}>all of it →</button>
        </div>
        <div ref={feedRef} className="sc-log sl-scroll">{feed(recent)}</div>

        {/* one wire story, the rest behind the link */}
        {lead && (
          <>
            <div className="sc-rule"><span>THE WIRE</span><span className="sc-hr" /><button onClick={() => setModal("news")} style={{ color: accent }}>{c.news.length} stories →</button></div>
            <div className="sc-wire">
              <div style={{ color: CAT_COL[lead.cat] || T.dim, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1">{lead.cat}</div>
              <div style={{ fontFamily: SERIF, fontSize: 15, lineHeight: 1.25 }}>{lead.txt}</div>
            </div>
          </>
        )}

        {/* the body, as columns rather than a stack of bars */}
        <div className="sc-rule"><span>SHINOBI OVERVIEW</span><span className="sc-hr" /><button data-do="self" onClick={() => setModal("self")} style={{ color: accent }}>skills →</button></div>
        <StatWeb stats={c.stats} could={Object.fromEntries(STAT_KEYS.map(([k]) => [k, potential(c, k)]))} col={accent} size={340} />
        <TimeBar c={c} />
        <div className="sc-vitals">
          <span>BATTLE HP <b style={{ color: T.text }}>{maxHP(c)}</b></span>
          <span>CHAKRA <b style={{ color: T.ck }}>{maxCK(c)}</b></span>
          <span>POWER <b style={{ color: accent }}>{grade(pw)}</b></span>
          <span>{c.rogue ? "INFAMY" : "STANDING"} <b style={{ color: c.rogue ? T.blood : T.gold }}>{c.rogue ? c.infamy : c.standing}</b></span>
        </div>

        <div className="sc-tail">
          <button onClick={(e) => { ripple(e); setModal("look"); }} style={{ color: accent, borderColor: accent + "55" }}>Options</button>
          <button onClick={() => setModal("changelog")} style={{ color: T.soft, borderColor: T.line }}>v{CHANGELOG[0].v}</button>
          {owner && <button onClick={() => setModal("owner")} style={{ color: T.epic, borderColor: T.epic + "77" }}>◆ Owner</button>}
        </div>

        {c.broadcast && !c.broadcast.answered && (
          <button onClick={() => setModal("broadcast")} className="sc-live">
            <span className="sl-live" style={{ display: "inline-flex", verticalAlign: "-2px", marginRight: 6 }}><Icon name="live" size={13} color={T.blood} /></span>
            LIVE — {c.broadcast.org.toUpperCase()} AT {c.broadcast.targetName.toUpperCase()}
          </button>
        )}

        {/* the year turns from a seal that follows you down the page */}
        <div className="sc-float sl-safe-b">
          <button className="sc-mini" onClick={() => setModal("people")} aria-label="People" style={{ color: T.soft }}><Icon name="people" size={18} color={T.soft} /></button>
          <button className="sc-mini" onClick={() => setModal("profile")} aria-label="Profile" style={{ color: T.soft }}><Icon name="profile" size={18} color={T.soft} /></button>
          <button onClick={ageUp} className={"sc-age" + (c.actions === 0 ? " sl-hero" : "")}
            style={{ background: "radial-gradient(70% 70% at 30% 24%, " + skin.key2 + ", " + accent + " 70%)", color: ON(), borderColor: accent, boxShadow: "0 10px 30px " + skin.glow }}>
            <span className="sc-age-n">{c.age + 1}</span>
            <span className="sc-age-l">ADVANCE YEAR</span>
            <span className="sc-age-p">{[0, 1, 2, 3].map((i) => <i key={i} style={{ background: i < c.actions ? ON() : "transparent", borderColor: ON() }} />)}</span>
          </button>
        </div>
      </div>
    );
  })());
}
