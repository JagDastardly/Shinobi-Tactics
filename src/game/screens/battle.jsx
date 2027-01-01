/* The battle screen */
import React from "react";
import { REACTIONS } from "../combat/effects.js";
import { FS, SERIF, T, THEME, inkOf } from "../core/theme.js";
import { NAMED } from "../data/shinobi.js";
import { matchLine, partsOf, weakTo } from "../data/natures.js";
import { CutIn } from "./cutIn.jsx";
import { RANGE_LABEL, natureFx } from "../battle/engine.jsx";
import { LEVELS, known, knowsNature, statusOf } from "../combat/insight.js";
import { GROUND } from "../combat/rules.js";
import { intentText } from "../combat/foe.js";
import { Bar, Chip, EraArt, ON, glass } from "../ui/art.jsx";
import { SealQTEPanel } from "../ui/pieces.jsx";
import { lookOf, lookOfLife } from "../ui/figures.js";
import { canRest } from "../ui/eyeArt.js";
import { Face, Figure } from "../ui/look.jsx";
import { DuelScene } from "../ui/duelScene.jsx";
import { BattleMenu } from "./battleMenu.jsx";
import { Tactics } from "./tactics.jsx";
import { BeastFace, BeastPicture, FxStage, nineOf } from "../ui/fxStage.jsx";
import { firstName } from "../core/text.js";


/* one side of the fight: who, how hurt, how much is left, and what is on them */
function Fighter({ side, f, name, title, col, hpCol, fx, cinema, mark, extra, lv, onLook }) {
  const nat = f.nature ? natureFx(f.nature) : col;
  const hp = Math.max(0, f.hp);
  /* what is on them, from combat/insight.js, so the words are the same everywhere */
  const chips = statusOf(f).map((q) => [q.n, q.good === (side === "p") ? T.good : T.bad, q.n + "|" + q.d + (q.left ? " " + q.left + " left." : "")]);
  (extra || []).forEach((x) => chips.push(x));
  return (
    <div key={side + (fx.shake || 0)} className={"bt-fighter is-" + side + (fx.shake ? " sl-hit" : "")} style={{ ...glass(col), borderTop: "2px solid " + col }}>
      {fx.flash && <div key={"f" + fx.shake} className="sl-flash" style={{ position: "absolute", inset: 0, background: fx.flash, pointerEvents: "none", opacity: 0 }} />}
      {fx.shake ? (
        <div key={"burst" + fx.shake} className="hit-burst" aria-hidden>
          {cinema && <div className="cinema-shock" style={{ position: "absolute", left: 0, top: 0, width: 44, height: 44, marginLeft: -22, marginTop: -22, borderRadius: "50%", border: "2px solid " + (fx.flash || T.blood) }} />}
        </div>
      ) : null}
      {fx.pop ? (
        <div key={"p" + fx.shake} className={"sl-float bt-pop" + (fx.crit ? " hit-crit" : "")} style={{ color: fx.crit ? "#ffd23f" : T.blood, fontSize: fx.crit ? 30 : 21, textShadow: "0 2px 12px rgba(0,0,0,.8), 0 0 18px " + (fx.flash || T.blood) + "aa" }}>
          {fx.crit && <span style={{ fontSize: 12, letterSpacing: ".2em", display: "block" }}>CRITICAL</span>}{fx.word && REACTIONS[fx.word] && <span style={{ fontSize: 12, letterSpacing: ".16em", display: "block", color: REACTIONS[fx.word].col }}>{REACTIONS[fx.word].n}</span>}−{fx.pop}
        </div>
      ) : null}
      <div className="bt-who">
        <button className="bt-mark" onClick={onLook} data-do={"inspect-" + side} aria-label={"Inspect " + name} data-hint={"Inspect|Look properly at " + (side === "p" ? "yourself" : "them") + "."} style={{ color: nat, borderColor: nat, background: "radial-gradient(circle at 35% 30%, " + nat + "44, rgba(0,0,0,.55))", fontFamily: SERIF }}>{mark}</button>
        <span className="min-w-0"><b className="truncate">{name}</b><i className="truncate" style={{ color: T.dim }}>{title}</i></span>
      </div>
      <div className={f.hp < f.max * 0.25 ? "sl-lowhp" : ""}><Bar v={hp} max={f.max} col={hpCol} h={9} /></div>
      <div className="bt-nums" style={{ color: T.soft }}><span>{lv === 0 ? (hp > f.max * 0.7 ? "Hardly hurt" : hp > f.max * 0.35 ? "Hurt" : "Badly hurt") : "HP " + hp + "/" + f.max}</span>{side === "p" && <span style={{ color: T.ck }}>Chakra {f.ck}/{f.ckMax}</span>}</div>
      {side === "p" && <Bar v={f.ck} max={f.ckMax} col={T.ck} h={6} />}
      <div className="bt-poise" tabIndex={0} data-hint={"Composure|Hits wear it down. When it is gone they lose a turn and everything hits them harder. Then it cannot be broken again for a while."}><span style={{ color: T.dim }}>Composure</span><Bar v={(f.poiseMax || 1) - (f.poise || 0)} max={f.poiseMax || 1} col={T.gold} h={5} /></div>
      {chips.length > 0 && <div className="bt-chips">{chips.map(([t, cl, h]) => <span key={t} data-hint={h || undefined}><Chip col={cl}>{t}</Chip></span>)}</div>}
    </div>
  );
}

/* what they mean to do, as far as you can read it */
const INTENT_COL = () => ({ tai: T.blood, nin: T.ck, gen: T.epic, guard: T.good, buff: T.gold, weave: T.bad, evade: T.good, heal: T.good, reel: T.good, none: T.dim });
function Intent({ bt }) {
  const i = bt.over ? null : intentText(bt); if (!i) return null;
  const col = INTENT_COL()[i.icon] || T.gold;
  return (
    <div className="bt-intent" key={bt.turn} data-lv={i.lv} style={{ background: T.panel, border: "1px solid " + col + "66", borderLeft: "4px solid " + col }} tabIndex={0} data-hint={"What they are about to do|" + ["You cannot read this one.", "You can tell what kind of thing is coming, and no more. Intellect, a dojutsu, sensing or good eyes would show you which technique.", "You can tell which technique is coming. A little better and you would know how hard.", "You read them completely."][i.lv]}>
      <span style={{ color: T.dim }}>{firstName(bt.e.name)} next</span><b style={{ color: T.text }}>{i.head}</b><i style={{ color: T.soft }}>{i.sub}</i>
    </div>
  );
}

/* the breath before a fight that matters */
export function FaceOff({ game }) {
  const { bt, setBt, c, accent } = game;
  if (!bt.showIntro) return <CutIn game={game} />; const small = typeof window !== "undefined" && window.innerWidth < 640;
        const nCol = natureFx(bt.e.nature);
        const tierLabel = bt.e.stages ? { nemesis: "YOUR NEMESIS", rival: "YOUR RIVAL", pupil: "YOUR STUDENT", sensei: "YOUR TEACHER", friend: "SOMEBODY YOU KNOW", kin: "YOUR OWN BLOOD", home: "ONCE OF YOUR VILLAGE", hunter: "THE HUNTER", stranger: "MISSING-NIN", strong: "A DANGEROUS OPPONENT" }[bt.e.stages.tie] || "THE ENGAGEMENT" : bt.legendTier >= 3 ? "LEGENDARY BOUT" : bt.legendTier >= 2 ? "S-RANK BOUT" : bt.legendTier >= 1 ? "NAMED BOUT" : "THE ENGAGEMENT";
        const tierCol = bt.legendTier >= 3 ? T.gold : bt.legendTier >= 2 ? T.epic : bt.legendTier >= 1 ? T.blood : accent;
        return (
          <div className="vs-wrap" onClick={() => setBt((prev) => (prev ? { ...prev, showIntro: false } : prev))}
            style={{ position: "fixed", inset: 0, zIndex: 62, overflow: "hidden", cursor: "pointer" }}>
            <div aria-hidden className="vs-veil" style={{ position: "absolute", inset: 0,
              background: "radial-gradient(120% 90% at 50% 42%, rgba(8,10,16,.90), rgba(2,3,6,.98) 72%), radial-gradient(70% 50% at 50% 30%, " + nCol + "33, transparent 70%)" }} />
            <div aria-hidden style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg className="vs-ring" width="min(70vmin,480px)" height="min(70vmin,480px)" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="94" fill="none" stroke={nCol} strokeWidth=".6" opacity=".4" />
                <circle cx="100" cy="100" r="76" fill="none" stroke={nCol} strokeWidth="1" strokeDasharray="2 11" opacity=".6" />
              </svg>
            </div>
            {Array.from({ length: 14 }).map((_, i2) => (
              <span key={i2} aria-hidden className="vs-spark" style={{ position: "absolute", left: (6 + i2 * 6.8) + "%", bottom: "8%",
                width: 2, height: 2, borderRadius: 99, background: nCol, opacity: .6,
                "--sx": ((i2 % 5) - 2) * 18 + "px", animationDelay: (i2 * 0.11) + "s" }} />
            ))}
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 16px" }}>
              <div className="vs-tier" style={{ color: tierCol, fontSize: FS(12, 12), letterSpacing: ".5em", fontWeight: 800, textAlign: "center" }}>{tierLabel}</div>
              <div className="flex items-end justify-center gap-3 sm:gap-6 mt-4" style={{ width: "100%", maxWidth: nineOf(bt.e) ? 820 : 640 }}>
                <div className="vs-name-p" style={{ flex: 1, textAlign: "right", minWidth: 0 }}><div style={{ display: "flex", justifyContent: "flex-end" }}><Figure look={lookOfLife({ ...c, look: c.look ? { ...c.look, eyesOn: undefined } : c.look }, !canRest(c))} w={small ? 104 : 150} h={small ? 156 : 224} /></div>
                  <div style={{ fontFamily: SERIF, fontSize: FS(19, 28), fontWeight: 700, color: "#f4f2ea", lineHeight: 1.1, textShadow: "0 2px 18px rgba(0,0,0,.7)" }} className="truncate">{c.name}</div>
                  <div style={{ color: T.dim, fontSize: FS(12, 12), marginTop: 2 }}>{c.rankName}</div>
                </div>
                <div className="vs-clash" style={{ alignSelf: "center", fontFamily: SERIF, fontSize: FS(22, 32), fontWeight: 800, color: tierCol, textShadow: "0 0 30px " + tierCol + "99", flexShrink: 0 }}>VS</div>
                <div className="vs-name-e" style={{ flex: 1, textAlign: "left", minWidth: 0 }}>{nineOf(bt.e) ? <div style={{ margin: small ? "0 -14px 0 -22px" : "0 -20px 0 -40px" }}><BeastPicture id={nineOf(bt.e)} h={small ? 160 : 290} bare flip /></div> : <Figure look={lookOf(bt.e.look ? bt.e : { ...bt.e, team: "e", look: bt.e.key })} left w={small ? 104 : 150} h={small ? 156 : 224} />}
                  <div style={{ fontFamily: SERIF, fontSize: FS(19, 28), fontWeight: 700, color: nCol, lineHeight: 1.1, textShadow: "0 0 24px " + nCol + "88, 0 2px 18px rgba(0,0,0,.7)" }} className="truncate">{bt.e.name}</div>
                  <div style={{ color: T.dim, fontSize: FS(12, 12), marginTop: 2 }}>{bt.e.title}</div>
                </div>
              </div>
              <div style={{ position: "relative", width: "min(60vmin,340px)", height: 1, marginTop: 20, overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, " + tierCol + ", transparent)" }} />
                <div className="vs-sweep" aria-hidden style={{ position: "absolute", top: -6, bottom: -6, width: "30%",
                  background: "linear-gradient(90deg, transparent, rgba(255,255,255,.7), transparent)" }} />
              </div>
              {bt.e.stages && <p style={{ fontFamily: SERIF, fontStyle: "italic", color: "#efe6d2", fontSize: FS(17, 21), marginTop: 18, textAlign: "center" }}>{bt.e.stages.open}</p>}
              <div style={{ color: "#8b8f9a", fontSize: FS(12, 12), marginTop: 14, letterSpacing: ".1em" }}>tap anywhere to begin</div>
            </div>
          </div>
        );
}

/* how it ended */
export function Result({ game }) {
  const { bt, accent, finishBattle } = game;
          const big = bt.legendTier > 0 || bt.cinemaOn;
          const tierLabel = bt.legendTier >= 3 ? "LEGENDARY BOUT" : bt.legendTier >= 2 ? "S-RANK BOUT" : bt.legendTier >= 1 ? "NAMED BOUT" : "THE ENGAGEMENT";
          const tierCol = bt.legendTier >= 3 ? T.gold : bt.legendTier >= 2 ? T.epic : bt.legendTier >= 1 ? T.blood : accent;
          return (
            <div className="sl-rise" style={{ position: "relative", textAlign: "center", padding: big ? "18px 0 4px" : "10px 0 4px" }}>
              <div aria-hidden style={{ position: "absolute", left: "50%", top: "38%", width: big ? 320 : 220, height: big ? 320 : 220, transform: "translate(-50%,-50%)",
                background: "radial-gradient(circle, " + (bt.win ? T.good : T.bad) + (big ? "44" : "33") + ", transparent 68%)", pointerEvents: "none" }} className={bt.win ? "sl-hero" : ""} />
              {big && (
                <div className="vs-tier" style={{ color: tierCol, fontSize: FS(12, 12), letterSpacing: ".5em", fontWeight: 800, position: "relative", marginBottom: 6 }}>
                  {tierLabel}
                </div>
              )}
              <div style={{ color: bt.win ? T.good : T.bad, letterSpacing: ".35em", position: "relative", textShadow: "0 0 " + (big ? "44px" : "30px") + " " + (bt.win ? T.good : T.bad) + "77" }}
                className={(big ? "vs-clash " : "") + "font-bold mb-2 " + (big ? "text-4xl" : "text-2xl")}>{bt.win ? "VICTORY" : bt.fled ? "WITHDREW" : "DEFEAT"}</div>
              {(big || bt.mode === "grid") && (
                <div style={{ color: T.dim, fontFamily: SERIF, fontSize: FS(12, 13.5), position: "relative", marginBottom: 8 }}>
                  {(bt.win ? "You beat " : bt.fled ? "You got away from " : "You lost to ") + bt.e.name + (bt.turn > 1 ? " in " + bt.turn + " turns" : "") + ". " + (bt.win ? "You have " + Math.max(1, Math.round(bt.p.hp)) + " of " + bt.p.max + " health left." : bt.fled ? "" : firstName(bt.e.name) + " had " + Math.max(1, Math.round((bt.e.hp / bt.e.max) * 100)) + "% health left.")}
                </div>
              )}
              <button onClick={finishBattle} style={{ background: accent, color: ON(), borderRadius: "var(--rad, 10px)", position: "relative" }} className="w-full py-3 font-bold">Continue</button>
            </div>
          );
}

export function battleScreen(game) {
  if (game.bt && game.bt.mode === "grid") return <Tactics game={game} />;
  const { bt, accent, setBt, c, btRef, sealQTE, answerSealQTE, closeSealQTE, bgMode } = game;
  const eye = bt ? known(bt.p, bt.e, c, bt) : null;
  return (bt && (
    <div className="fixed inset-0 z-50 flex flex-col bt-root" style={{ background: THEME.light ? T.bg : "rgba(4,5,8,.97)",
      "--lc": bt.legendTier > 0 ? (bt.legendTier >= 3 ? T.gold : bt.legendTier >= 2 ? T.epic : T.blood) : bt.cinemaOn ? accent : "transparent" }}>
      {(bt.legendTier > 0 || bt.cinemaOn) && (
        <div aria-hidden className="legend-bg" style={{ position: "absolute", inset: "-10%", pointerEvents: "none",
          background: "radial-gradient(60% 50% at 50% 0%, " + natureFx(bt.e.nature) + "22, transparent 70%)" }} />
      )}
      {(bt.legendTier > 0 || bt.cinemaOn) && <div aria-hidden className="legend-frame" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }} />}
      {bt.cinemaOn && (
        <div aria-hidden style={{ position: "absolute", left: "50%", top: "14%", width: 0, height: 0, pointerEvents: "none", zIndex: 1 }}>
          <svg className="cinema-ring" width="220" height="220" viewBox="0 0 200 200" style={{ position: "absolute", left: -110, top: -110, opacity: .28 }}>
            <circle cx="100" cy="100" r="90" fill="none" stroke={natureFx(bt.e.nature)} strokeWidth="1.5" strokeDasharray="3 9" />
          </svg>
          <svg className="cinema-ring2" width="170" height="170" viewBox="0 0 200 200" style={{ position: "absolute", left: -85, top: -85, opacity: .22 }}>
            <circle cx="100" cy="100" r="88" fill="none" stroke={bt.legendTier > 0 ? (bt.legendTier >= 3 ? T.gold : bt.legendTier >= 2 ? T.epic : T.blood) : accent} strokeWidth="1" />
          </svg>
        </div>
      )}
      <FaceOff game={game} />
      {bgMode !== "none" && <div aria-hidden className="bt-scene"><EraArt era={c.era} height="100%" dim /></div>}
      <div className={"bt-stage" + (bt.over ? " is-over" : "")}>
        <div className="bt-fighters">
          <FxStage shows={bt.shows} />
          <Fighter side="p" lv={4} onLook={() => game.look({ u: "hero" })} f={bt.p} name={c.name} title={c.rankName} col={accent} hpCol={T.good} fx={{ shake: bt.shakeP, flash: bt.flashP, crit: bt.critP, pop: bt.popP, word: bt.wordP }} cinema={bt.cinemaOn} mark={<Face look={lookOfLife({ ...c, look: c.look ? { ...c.look, eyesOn: undefined } : c.look }, !canRest(c) || !!bt.p.awake, bt.p.form)} size={44} />} extra={[...(c.reanimated || []).filter((id) => NAMED[id]).map((id) => [NAMED[id].name, T.epic])]} />
          <div className="bt-mid" style={{ color: T.dim }}>
            <b style={{ color: accent, fontFamily: SERIF }}>Turn {bt.turn}{bt.rules && bt.rules.turns ? " of " + bt.rules.turns : ""}</b>
            <span>{RANGE_LABEL[bt.p.range] || "Mid range"}</span><button type="button" className="bt-help" data-do="fighthelp" onClick={() => game.setModal("fighthelp")} style={{ color: T.soft, borderColor: T.line }}>How it works</button>
            {bt.field && <span className="bt-ground" tabIndex={0} data-hint={GROUND[bt.field.k].n + "|" + GROUND[bt.field.k].d + (bt.field.left > 20 ? "" : " It fades in " + bt.field.left + " turn" + (bt.field.left === 1 ? "" : "s") + ".")} style={{ color: THEME.light ? T.text : GROUND[bt.field.k].col, borderColor: GROUND[bt.field.k].col }}>{GROUND[bt.field.k].n}{bt.field.left > 20 ? "" : " · " + bt.field.left}</span>}
          </div>
          <Fighter side="e" f={bt.e} name={bt.e.name} title={bt.e.title} col={T.blood} hpCol={T.blood} fx={{ shake: bt.shake, flash: bt.flash, crit: bt.crit, pop: bt.pop, word: bt.word }} cinema={bt.cinemaOn} mark={nineOf(bt.e) ? <BeastFace id={nineOf(bt.e)} size={52} /> : <Face look={lookOf(bt.e.look ? bt.e : { ...bt.e, team: "e", look: bt.e.key })} size={44} />} lv={eye.lv} onLook={() => game.look({ u: "boss" })} extra={(knowsNature(bt.p, bt.e, c, bt) && partsOf(bt.e.nature).length ? [[bt.e.nature.replace(" Release", "") + (weakTo(bt.e.nature).length ? ", weak to " + weakTo(bt.e.nature).join(" and ") : ""), inkOf(natureFx(bt.e.nature)), bt.e.nature + "|" + matchLine(bt.e.nature)]] : []).concat(eye.style ? [[eye.style.n, T.soft, eye.style.n + "|" + eye.style.d]] : [], eye.traits.map((t) => [t.n, T.blood, t.n + "|" + t.d]), bt.e.doujutsu && eye.lv >= 1 ? [["Sees through illusions", T.blood, "Dojutsu|Illusions do half as much, and seldom last."]] : [], eye.lv < 2 ? [["Hard to read", T.dim, "Hard to read|" + LEVELS[eye.lv] + " Intellect, a sensor's training and the right eyes all tell you more."]] : [])} />
          <Intent bt={bt} />
        </div>

        <div className="bt-left"><DuelScene game={game} /><div ref={btRef} className="bt-log" role="log" aria-live="polite" style={{ ...glass() }}>
          {bt.log.map((l, i) => <div key={i} style={{ fontFamily: SERIF, color: l.k === "g" ? T.good : l.k === "b" ? T.bad : l.k === "e" ? T.epic : T.text, opacity: i < bt.log.length - 8 ? .62 : 1 }} className="text-sm py-1 leading-snug">{l.t}</div>)}
        </div></div>

        <div className="bt-side">
        {bt.over ? <Result game={game} /> : sealQTE ? (
          <SealQTEPanel qte={sealQTE} answer={answerSealQTE} cancel={closeSealQTE} game={game} accent={accent} />
        ) : <BattleMenu game={game} />}
        </div>
      </div>
    </div>
  ));
}
