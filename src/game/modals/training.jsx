/* modals/training */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { BEASTS, BEAST_STAGES, GREAT_VILLAGES, VILLAGES } from "../data/villages.js";
import { MOVES, SPECIALTIES } from "../data/jutsu.js";
import { regimensFor, small, trainGain, trainMult } from "../data/training.js";
import { NAMED, TT } from "../data/shinobi.js";
import { AH, lvlOf } from "../world/calendar.js";
import { villageExists } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { GATES, LEGENDS, canPursue } from "../data/lore.js";
import { cl, money, power } from "../core/helpers.js";
import { DOJUTSU_PATHS, otsuAvailable } from "../life/starts.js";
import { FORBIDDEN, KIN_COST, RITUALS, forbiddenOpen } from "../battle/forms.js";
import { EYE_DRILLS, EYE_GEN_AT, KEKKEI_TOTA, MANGEKYO_POWERS, RINNEGAN_PATHS, TOMOE, beastsHeld, eyeHeartWord,
  eyeNext, natureLine, rinCellOdds, rinneReady, totaOdds, totaTeacher } from "../powers/eyes.js";
import { BEAST_ACTS, BEAST_BOND, SCROLL_PRICE, SCROLL_TABS, beastStageName, scrollList, scrollTag } from "../powers/arts.js";
import { Bar, glass } from "../ui/art.jsx";
import { SharinganEye } from "../ui/scenes.jsx";
import { BENTS } from "../data/mangekyo.js";
import { BYAKUGAN, stepOf } from "../systems/byakugan.js";
import { eyePower, sidesOf } from "../systems/mangekyo.js";
import { Modal, Row } from "../ui/pieces.jsx";
import { gainWord, tired } from "../data/training.js";
import { studyPace } from "../core/growth.js";
import { grade } from "../core/grades.js";
import { hasTime } from "../core/time.js";
import { TimeLeft } from "../ui/timebar.jsx";
import { BeastPicture } from "../ui/fxStage.jsx";
import { houseTier, whoLine } from "../core/know.js";
import { CLAN_ARTS, WHO } from "../data/who.js";
import { there } from "../world/incidents.js";

export function trainModal(game) {
  const { modal, c, accent, setModal, doTrain, totaUi } = game;
  return (modal === "train" && (() => {
    const avail = regimensFor(c).filter((r) => (!r.team || (c.team && c.team.some((t) => t.alive))));
    const mine = avail.filter((r) => r.spec && r.spec === c.specialty);
    const core = avail.filter((r) => !r.spec);
    const other = avail.filter((r) => r.spec && r.spec !== c.specialty);
    const sp = c.specialty ? SPECIALTIES.find((x) => x.id === c.specialty) : null;
    const line = (r) => Object.keys(r.s).map((k) => gainWord(c, k, trainGain(c, r, k))).join(" · ") + (tired(c, r) < 1 ? " · less each time this year" : "");
    return (
      <Modal title={small(c) ? "PLAY" : "TRAINING"} accent={accent} onClose={() => setModal(null)}>
        <TimeLeft />
        <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-4">
          Each regimen takes one session. The closer a skill is to its limit, the less it moves.{trainMult(c, { s: {} }) > 1 ? " Gear bonus: +" + Math.round((trainMult(c, { s: {} }) - 1) * 100) + "%." : ""}
        </p>
        {sp && mine.length > 0 && (
          <>
            <div style={{ color: accent, letterSpacing: ".2em", fontSize: 12 }} className="mb-1 font-bold">YOUR PATH · {sp.n.toUpperCase()}</div>
            <div style={{ color: T.dim }} className="text-xs mb-2">Training on your own path is 70% more effective.</div>
            {mine.map((r) => <Row key={r.id} label={r.n} sub={r.d} right={line(r)} time="own" onClick={() => doTrain(r)} tone={accent} />)}
          </>
        )}
        {c.eye && c.eye.t === "Sharingan" && !c.eye.blindDone && (() => {
          const dr = EYE_DRILLS.filter((r) => c.rank >= r.min && (r.eye === 0 ? !c.eye.lv : (c.eye.lv || 0) >= r.eye));
          if (!dr.length) return null;
          return (
            <div className="sl-eyedrills">
              <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="mt-1 mb-1 font-bold">YOUR EYES {"\u00b7"} SHARINGAN</div>
              <div style={{ color: T.dim }} className="text-xs mb-2">{eyeNext(c)}</div>
              {dr.map((r) => <Row key={r.id} label={r.n} sub={r.d} right={line(r)} time="own" onClick={() => doTrain(r)} tone={T.blood} />)}
            </div>
          );
        })()}
        {!c.specialty && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">You have not chosen a specialty yet. Pass {TT(c, "grad")} and you will be asked.</div>}
        <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">CORE TRAINING</div>
        {core.map((r) => <Row key={r.id} label={r.n} sub={r.nature ? r.d + " " + natureLine(c) : r.d} right={line(r)} time="own" onClick={() => doTrain(r)} />)}
        {c.tota && <div className="sl-tota">
          <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">KEKKEI TOTA {"\u00b7"} THREE NATURES AT ONCE</div>
          {KEKKEI_TOTA.map((k) => {
            const has = (c.natures || []).includes(k.n);
            const miss = k.of.filter((x) => !(c.natures || []).includes(x));
            const t = totaTeacher(c, k);
            return <Row key={k.n} label={(has ? "" : "Forge ") + k.n} tone={T.gold}
              sub={has ? "Yours. " + k.d : k.d + (miss.length ? " Needs " + joinList(k.of) + ", you are missing " + joinList(miss) + "." : " Ninjutsu, Chakra and Control at A or better make it likely" + (t ? ", and " + NAMED[t].name + " will stand over you while you try" : "") + ". Every failed try gets you closer.")}
              right={has ? "Held" : miss.length ? miss.length + " missing" : "~" + totaOdds(c, k) + "%"} onClick={() => totaUi(k.n)} time="own" disabled={has || miss.length > 0} />;
          })}
        </div>}
        {other.length > 0 && (
          <>
            <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">CROSS-TRAINING</div>
            <div style={{ color: T.dim }} className="text-xs mb-2">Another specialty's drills. You will crawl, not run — 60% less effective.</div>
            <div style={{ opacity: .55 }}>
              {other.map((r) => <Row key={r.id} label={r.n} sub={SPECIALTIES.find((x) => x.id === r.spec).n} right={line(r)} time="own" onClick={() => doTrain(r)} />)}
            </div>
          </>
        )}
      </Modal>
    );
  })());
}

export function scrollsModal(game) {
  const { modal, c, scrollTab, accent, setModal, setScrollTab, buyScroll, sealsNeeded } = game;
  return (modal === "scrolls" && (() => {
    const list = scrollList(c, scrollTab);
    const tabName = (SCROLL_TABS.find((x) => x[0] === scrollTab) || SCROLL_TABS[0])[1];
    const nat = (c.natures || []);
    return (
      <Modal wide title="SCROLL SHOP" accent={accent} onClose={() => setModal("shop")}>
        <div className="flex justify-between items-center mb-2 gap-2">
          <span style={{ color: T.gold }} className="font-bold">{money(c.ryo)}</span>
          <span style={{ color: T.dim }} className="text-xs">{nat.length ? "Your natures: " + joinList(nat) : "No nature yet"}</span>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-3 sl-scroll-tabs">
          {SCROLL_TABS.map(([k, n]) => {
            const on = scrollTab === k, ct = scrollList(c, k).length;
            return <button key={k} data-tab={k} onClick={() => setScrollTab(k)} style={{ fontSize: 12, fontWeight: 700, padding: "5px 10px", borderRadius: 99, border: "1px solid " + (on ? accent : T.line), background: on ? accent + "22" : "transparent", color: on ? T.text : T.dim }}>{n} <span style={{ opacity: .7 }}>{ct}</span></button>;
          })}
        </div>
        {list.length ? (
          <>
            <Row label="Surprise me" sub={"A random scroll from this section only (" + tabName.toLowerCase() + "). Cheaper than choosing."} right={money(30000)} onClick={() => buyScroll(null)} disabled={c.ryo < 30000} />
            {list.map((n) => {
              const m = MOVES[n], p = SCROLL_PRICE[m.tier || 1] || 30000;
              return <Row key={n} label={n} sub={scrollTag(m) + (m.pow ? " \u00b7 power " + m.pow : "") + " \u00b7 " + (m.cost || 0) + " chakra" + (sealsNeeded(m) ? " \u00b7 " + sealsNeeded(m) + " seals" : " \u00b7 no seals") + (whoLine(c, n) ? " \u00b7 " + whoLine(c, n) : "")} right={money(p)} onClick={() => buyScroll(n)} disabled={c.ryo < p} />;
            })}
          </>
        ) : (
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">
            {scrollTab === "nature" ? "Nothing left for your natures at your rank. Higher tiers open with rank, or take another nature on the training ground." : "Nothing in this section you can learn at your rank."}
          </div>
        )}
      </Modal>
    );
  })());
}

/* what can be done about each rare power, by the part of Hidden Arts it is shown in (modals/special.jsx). null where
   somebody has nothing to do with it */
export function artParts(game) {
  const { accent, setModal, c, enterSeal, reanimUpkeep, pw, openGate, setEyeReplay, eyeAction, learnForbidden } = game; void accent;
  const grown = c.rank >= 2 || c.rogue; const E = c.eye || {};
  return {
    beast: !c.beast ? null : <React.Fragment key="beast">
      {c.beast && (() => {
        const bd = BEASTS.find((x) => x.id === c.beast.id);
        return (
          <>
            <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 8 }} className="p-3 mb-3">
              <BeastPicture id={c.beast.id} h={190} />
              <div className="text-sm font-bold" style={{ color: T.epic }}>{c.beast.name} · {c.beast.tails}-Tails</div>
              <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-1">{bd.t}</div>
              <div className="mt-2"><Bar v={c.beast.rel} max={100} col={T.epic} h={5} /></div>
              <div style={{ color: T.dim }} className="text-xs mt-1">{BEAST_STAGES[c.beast.stage].n}: {BEAST_STAGES[c.beast.stage].d}</div>
            </div>
            <Row label="Enter the seal" sub="Face it. Build the bond, or lose control." right={"Stage " + c.beast.stage + "/5"} onClick={enterSeal} disabled={c.age < 8 || c.beast.stage >= 5} />
          </>
        );
      })()}
      <Row label="Talk to the beast" sub="What is sealed inside you, and how the two of you are getting on." right="Go in" onClick={() => setModal("beast")} tone={T.epic} />
    </React.Fragment>,
    curse: !c.curse ? null : <React.Fragment key="curse">
      <Row label={"Curse Mark, " + (c.curse > 1 ? "second" : "first") + " state"} sub={c.curse > 1 ? "It covers you when you let it, and it is always asking." : "A mark on your shoulder that burns when you are losing."} disabled plain tone={T.epic} />
      {c.curse === 1 && <Row label="Embrace the Curse Mark" sub="Second state. More power, less of you." onClick={() => eyeAction("curse2")} />}
    </React.Fragment>,
    gates: !((c.gates || 0) > 0) ? null : <React.Fragment key="gates">
      <Row label={c.gates >= 8 ? "All eight gates opened" : c.gates === 7 ? "Open the " + GATES[7] : c.gates + " of 8 Gates open"} sub={c.gates === 7 ? "The Eighth Gate will kill you. It will also make you unbeatable for a moment." : "The body's own limits, taken off for a short time."} onClick={c.gates === 7 ? openGate : undefined} disabled={c.gates !== 7} plain={c.gates !== 7} tone={T.epic} />
    </React.Fragment>,
    eyes: !c.eye ? null : <React.Fragment key="eyes">
      {E.t === "Byakugan" && <Row label={E.tenseigan ? "Tenseigan" : "Byakugan, " + BYAKUGAN[stepOf(c) - 1].n.toLowerCase()} right={E.tenseigan ? undefined : stepOf(c) + " of 3"} sub={E.tenseigan ? "The eyes of the moon clan." : BYAKUGAN[stepOf(c) - 1].d + " " + BYAKUGAN[stepOf(c) - 1].s + "." + (BYAKUGAN[stepOf(c)] ? " The next step needs Control " + grade(BYAKUGAN[stepOf(c)].con) + " and age " + BYAKUGAN[stepOf(c)].age + "." : "")} disabled plain tone={T.ck} />}
      {c.eye && c.eye.t === "Sharingan" && (() => {
        const e = c.eye;
        const lv = e.lv || 0;
        const mk = e.power ? MANGEKYO_POWERS.find((x) => x.id === e.power) : null;
        const paths = e.paths || [];
        const h = e.heart || 0;
        const hist = e.hist || [];
        const st = e.rinne ? "rinne" : e.rinnegan ? "rin" : e.eternal ? "emk" : e.mangekyo ? "mk" : "t" + lv;
        const at = EYE_GEN_AT[Math.min(lv, 2)];
        const replay = (x) => setEyeReplay({ ...x, replay: true, next: x === hist[hist.length - 1] ? eyeNext(c) : null });
        const bar = (pct, colr) => (
          <div style={{ height: 5, background: "rgba(0,0,0,.5)", borderRadius: 99, overflow: "hidden", marginTop: 3 }}>
            <div className="sl-fill" style={{ width: cl(pct) + "%", height: "100%", background: "linear-gradient(90deg," + colr + "88," + colr + ")", borderRadius: 99 }} />
          </div>
        );
        return (
          <div style={{ ...glass(T.blood) }} className="p-3.5 mb-3 sl-eyepanel">
            <div className="flex gap-3 items-center">
              <button onClick={() => hist.length && replay(hist[hist.length - 1])} aria-label="Look into your eyes" title={hist.length ? "Look into your eyes" : undefined}
                style={{ flexShrink: 0, cursor: hist.length ? "pointer" : "default", borderRadius: "50%" }} className="sl-eyebtn">
                <SharinganEye lv={lv} mk={e.rinnegan ? null : e.mangekyo ? e.pattern || e.power || "black" : null} stage={st} seed={e.seed} mk2={e.power2} uchiha size={76} />
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <div style={{ color: e.rinnegan ? T.epic : T.blood, fontSize: 12, letterSpacing: ".22em" }} className="font-bold">
                    {e.rinne ? "RINNE SHARINGAN" : e.rinnegan ? "RINNEGAN" : e.eternal ? "ETERNAL MANGEKYO" : e.mangekyo ? "MANGEKYO SHARINGAN" : lv ? "SHARINGAN" : "SHARINGAN · DORMANT"}
                  </div>
                  <div style={{ color: T.dim, fontSize: 12 }}>{e.rinnegan ? paths.length + " of 7 paths" : e.mangekyo ? "blindness " + (e.blind || 0) + "%" : lv ? TOMOE[Math.min(lv, 3) - 1].n : "not yet open"}</div>
                </div>
                <div style={{ color: T.soft, fontFamily: SERIF }} className="text-xs mt-1">
                  {e.mangekyo && !e.rinnegan ? (e.power2 ? "Both eyes are open." : "One eye is open. The other opens later.") + (e.glow && c.jutsu.includes("Susanoo") ? " Your Susanoo is " + e.glow + "." : "") : e.rinnegan ? (mk ? <><b style={{ color: T.blood }}>{mk.n}</b> {mk.d}</> : "The pattern is yours and nobody else's.")
                    : lv ? TOMOE[Math.min(lv, 3) - 1].d + (lv >= 3 ? " The next thing that happens to these eyes will not be training." : "")
                    : "Your blood carries it. It has not opened yet."}
                </div>
                {hist.length > 0 && <div style={{ color: T.dim, fontSize: 12 }} className="mt-1">Tap the eye to look into it again.</div>}
              </div>
            </div>
            {e.bent && <p style={{ color: T.soft }} className="text-xs mt-2" data-bent={e.bent}><b style={{ color: T.text }}>Best at: {BENTS[e.bent].n}.</b> {BENTS[e.bent].d}</p>}
            {e.mangekyo && !e.rinnegan && <div className="grid gap-2 sm:grid-cols-2 mt-3">{sidesOf(c).map(({ id, side }) => { const p = eyePower(id); return <div key={side} data-eye={side} data-power={id || ""} style={{ border: "1px solid " + (p ? T.blood + "66" : T.line), background: "rgba(0,0,0,.25)", borderRadius: 10, padding: "9px 11px", fontSize: 13 }}><div style={{ color: T.dim, fontSize: 12 }}>{side === "left" ? "Left eye" : "Right eye"}</div>{p ? <><b style={{ color: T.text, fontFamily: SERIF, fontSize: 16 }}>{p.n}</b><p style={{ color: T.soft }}>{p.d}</p>{p.j2 && <p style={{ color: T.dim, fontSize: 12, marginTop: 3 }}>{c.jutsu.includes(p.j2) ? "Second technique: " + p.j2 : "Second technique: not learned yet"}</p>}</> : <p style={{ color: T.dim }}>Not open yet</p>}</div>; })}</div>}
            {!e.mangekyo && !e.rinnegan && (
              <>
                <div className="flex gap-1.5 mt-3 mb-2">
                  {TOMOE.map((t, i) => (
                    <div key={t.n} style={{ flex: 1, textAlign: "center", padding: "4px 2px", borderRadius: 7, fontSize: 12, fontWeight: 700,
                      background: i < lv ? T.blood + "22" : "rgba(255,255,255,.03)",
                      border: "1px solid " + (i === lv - 1 ? T.blood : i < lv ? T.blood + "44" : "rgba(255,255,255,.07)"),
                      color: i < lv ? T.text : T.dim }}>{t.n}</div>
                  ))}
                </div>
                {lv < 3 && (
                  <div className="grid gap-2 sm:grid-cols-2 sl-eyeprog">
                    <div style={{ fontSize: 12, color: T.soft }}>
                      <div className="flex justify-between"><span>Genjutsu mastery</span><span style={{ color: T.dim }}>{grade(c.stats.gen)}, needs {grade(at)}</span></div>
                      {bar((c.stats.gen / at) * 100, T.gold)}
                      <div style={{ color: T.dim, fontSize: 12 }} className="mt-0.5">Train genjutsu and the {lv ? "next tomoe" : "eye"} comes on its own.</div>
                    </div>
                    <div style={{ fontSize: 12, color: T.soft }}>
                      <div className="flex justify-between"><span>Danger</span><span style={{ color: T.dim }}>{e.edge || 0} / 100</span></div>
                      {bar(e.edge || 0, T.blood)}
                      <div style={{ color: T.dim, fontSize: 12 }} className="mt-0.5">Fights you nearly lose, wars, and losing people force it early.</div>
                    </div>
                  </div>
                )}
              </>
            )}
            {(lv > 0 || e.mangekyo) && !e.rinnegan && (
              <div className="mt-3 sl-eyeheart">
                <div className="flex justify-between" style={{ fontSize: 12, color: T.dim }}>
                  <span style={{ color: h <= -25 ? T.good : T.dim, fontWeight: h <= -25 ? 700 : 400 }}>RESOLVE</span>
                  <span style={{ color: T.soft, fontWeight: 700 }}>{eyeHeartWord(h)}{h ? " (" + (h > 0 ? "+" : "") + h + ")" : ""}</span>
                  <span style={{ color: h >= 25 ? T.blood : T.dim, fontWeight: h >= 25 ? 700 : 400 }}>HATRED</span>
                </div>
                <div style={{ position: "relative", height: 6, borderRadius: 99, marginTop: 3, background: "linear-gradient(90deg," + T.good + "55, rgba(255,255,255,.06) 50%," + T.blood + "66)" }}>
                  <div style={{ position: "absolute", top: -3, left: "calc(" + (h + 100) / 2 + "% - 6px)", width: 12, height: 12, borderRadius: 99, background: T.text, border: "2px solid " + (h >= 25 ? T.blood : h <= -25 ? T.good : T.line) }} />
                </div>
                <div style={{ color: T.dim, fontSize: 12 }} className="mt-1">
                  {e.mangekyo ? (h >= 25 ? "Hatred is making you go blind faster." : h <= -25 ? "Resolve is slowing your blindness." : "Neither one affects your sight yet.")
                    : "Hatred makes attack powers more likely, and the Mangekyo takes your sight faster. Resolve makes space and control powers more likely, and the eyes last longer."}
                </div>
              </div>
            )}
            {e.mangekyo && !e.eternal && !e.rinnegan && bar(e.blind || 0, T.blood)}
            {e.rinnegan && (
              <div className="flex flex-wrap gap-1 mt-2">
                {RINNEGAN_PATHS.map((r) => (
                  <span key={r.id} style={{ fontSize: 12, padding: "2px 7px", borderRadius: 99,
                    background: paths.includes(r.id) ? T.epic + "26" : "rgba(255,255,255,.04)",
                    border: "1px solid " + (paths.includes(r.id) ? T.epic : "rgba(255,255,255,.08)"),
                    color: paths.includes(r.id) ? T.text : T.dim }}>{r.n}</span>
                ))}
              </div>
            )}
            {hist.length > 0 && (
              <div className="mt-3 sl-eyehist">
                <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".2em" }} className="font-bold mb-1">HISTORY OF YOUR EYES</div>
                {hist.slice().reverse().map((x, i) => (
                  <button key={i} onClick={() => replay(x)} className="w-full text-left flex gap-2 items-baseline py-1"
                    style={{ borderTop: i ? "1px solid " + T.line : "none", fontSize: 12 }}>
                    <span style={{ color: T.dim, flexShrink: 0, width: 46 }}>Age {x.age}</span>
                    <span style={{ color: T.text, flexShrink: 0 }} className="font-semibold">{x.title.replace(/^Sharingan \((.+)\)$/, "$1")}</span>
                    <span style={{ color: T.dim }} className="truncate">{x.choice ? "— " + x.choice : ""}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })()}
      {c.eye && c.eye.rinnegan && (c.eye.paths || []).length < 7 && <Row label="Open another path" sub="Seven of them and each one is a different way of being unanswerable. They get harder as you go." right={(c.eye.paths || []).length + "/7"} onClick={() => eyeAction("path")} time="own" tone={T.epic} />}
      {c.eye && c.eye.mangekyo && !c.eye.eternal && c.sibling && c.sibling.alive && <Row label="Take your sibling's eyes" sub={c.sibling.name + " has offered. It stops the blindness forever."} right={"Blindness " + c.eye.blind} onClick={() => eyeAction("eternal")} />}
      {c.eye && c.eye.t === "Sharingan" && c.eye.rinnegan && !c.eye.rinne && <Row label="Become the Ten-Tails' jinchuriki" sub={"The Rinne Sharingan. All nine tailed beasts in you at once (" + beastsHeld(c) + " of 9" + (c.akatsuki ? ", counting the Akatsuki's statue" : "") + "), or the God Tree's fruit."} right={rinneReady(c) ? "Ready" : beastsHeld(c) + "/9"} onClick={() => eyeAction("rinne")} time="own" disabled={!rinneReady(c)} tone={T.blood} />}
    </React.Fragment>,
    edo: !c.jutsu.includes("Edo Tensei") ? null : <React.Fragment key="edo">
      {c.jutsu.includes("Edo Tensei") && <Row label="Edo Tensei: raise the dead" sub={c.reanimated.length ? "Currently commanding " + c.reanimated.map((id) => NAMED[id].name).join(", ") : "Pull dead shinobi back out of the ground to fight for you."} right={c.reanimated.length ? c.reanimated.length + " bound · " + reanimUpkeep(c) + " ck/turn" : "Raise"} onClick={() => setModal("reanim")} tone={T.epic} />}
    </React.Fragment>,
    scroll: !forbiddenOpen(c) ? null : <React.Fragment key="scroll">
      {forbiddenOpen(c) && (
        <>
          <details className="sp-later" data-later="scroll"><summary style={{ color: T.soft }}>The Forbidden Scroll: {FORBIDDEN.filter((f) => !c.jutsu.includes(f.n)).length} techniques you could learn</summary>
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-3">
            What each one takes from you is written under it, and is taken whether it works or not.
            {(c.forbidden || []).length ? " You have " + c.forbidden.length + " of them." : ""}
          </div>
          {FORBIDDEN.filter((f) => !c.jutsu.includes(f.n)).map((f) => {
            const got = c.jutsu.includes(f.n);
            const kc = KIN_COST[f.cost] || {};
            const locked = !got && f.req && !f.req(c);
            return <Row key={f.n} label={f.n} sub={(locked ? "Locked: " + f.reqTxt + ". " : "") + f.d + " " + kc.n + ": " + kc.d}
              right={got ? "Learned" : locked ? "Locked" : "Tier " + f.t} onClick={() => learnForbidden(f.n)}
              time="own" disabled={got || locked} tone={got ? null : T.blood} />;
          })}
          </details>
        </>
      )}
    </React.Fragment>,
    hunt: !grown || pw < 70 ? null : <React.Fragment key="hunt">
      {pw >= 70 && c.year >= 900 && <Row label="Hunt a tailed beast" sub="Find one, beat it in a real fight, seal it." right={c.beastsSealed.length + "/9 held"} onClick={() => setModal("hunt")} />}
      {pw >= 70 && c.year < 900 && <Row label="Hunt a tailed beast" sub="The nine are still wild and nobody has worked out how to bind one to a person. Not until the Kage divide them in 900 AH." right="Not yet" disabled />}
    </React.Fragment>,
    celestial: !otsuAvailable(c) ? null : <Row key="celestial" label="The Celestial" sub="What came down from the moon, and what it left in you." right="Open" onClick={() => setModal("otsu")} tone={T.epic} />,
    legends: !grown ? null : <Legends key="legends" game={game} />,
  };
}
function Legends({ game }) {
  const { c, pursue } = game; const can = (l) => c.jutsu.includes(l.j) || canPursue(c, l); const row = (list) => <>
      {list.map((l) => {
        const known = c.jutsu.includes(l.j);
        const open = canPursue(c, l);
        const prog = c.mastery[l.j] || 0;
        const mv = MOVES[l.j];
        return (
          <div key={l.j} data-skill={l.j} style={{ background: known ? "#1d1808" : T.panel, border: "1px solid " + (known ? T.gold + "88" : open ? T.line : T.line), opacity: open || known ? 1 : .45, borderRadius: 8 }} className="p-3 mb-2">
            <div className="flex justify-between items-start gap-3">
              <div className="min-w-0">
                <div className="text-sm font-bold" style={{ color: known ? T.gold : T.text }}>{l.j}</div>
                <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-0.5">{l.d}</div>
              </div>
              <div style={{ color: T.gold }} className="text-xs font-bold whitespace-nowrap">{mv && mv.pow ? mv.pow + " pow" : "support"}</div>
            </div>
            {known ? <div style={{ color: T.gold }} className="text-xs mt-2 font-bold">Mastered.</div> : (
              <>
                <div style={{ color: open ? T.soft : T.bad }} className="text-xs mt-2">Requires: {l.rq}</div>
                {prog > 0 && <div className="mt-2"><Bar v={prog} max={100} col={T.gold} h={5} /></div>}
                <button onClick={() => pursue(l)} disabled={!open || !hasTime(c, "own")}
                  style={{ background: open ? T.panel2 : T.panel, border: "1px solid " + (open ? T.gold + "66" : T.line), color: open ? T.gold : T.dim, borderRadius: 8, opacity: open && c.actions > 0 ? 1 : .5 }}
                  className="w-full mt-2 py-2 text-xs font-bold">
                  {open ? (prog > 0 ? "Keep training: " + prog + "% mastered" : "Begin the pursuit") : "Locked"}
                </button>
              </>
            )}
          </div>
        );
      })}
  </>; const later = LEGENDS.filter((l) => !can(l));
  return <>
    <div style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3 mt-3">Techniques that no scroll can teach. Each takes several years, and something has to be earned first.</div>
    {row(LEGENDS.filter(can))}
    {later.length > 0 && <details className="sp-later" data-later="legends"><summary style={{ color: T.soft }}>Not available yet ({later.length})</summary><div style={{ marginTop: 8 }}>{row(later)}</div></details>}
  </>;
}

export function otsuModal(game) {
  const { modal, setModal, c, otsuAct, pw } = game;
  return (modal === "otsu" && (
    <Modal wide title="THE CELESTIAL" accent={T.epic} onClose={() => setModal(null)}>
      <div style={{ ...glass(T.epic) }} className="p-4 mb-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div style={{ fontFamily: SERIF, fontSize: 20, lineHeight: 1 }} className="font-bold">
              {c.clan === "Otsutsuki" ? "Otsutsuki" : "Something in your blood is not from here"}
            </div>
            <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}>
              Celestial chakra {c.otsu || 0}{c.fruit ? " · you ate the fruit" : c.treePlanted ? " · the tree is in the ground" : ""}
            </div>
          </div>
          {c.eye && <div style={{ color: T.epic, fontSize: 12, textAlign: "right" }}><b>{c.eye.t}</b></div>}
        </div>
        <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mt-2">
          They are not shinobi. They are what shinobi are made out of, and they came back for it. Chakra builds in you every year without training and does not run out the way other people's does.
        </p>
      </div>

      <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2">THE EYES · TAKE WHICHEVER YOU CAN OPEN</div>
      {DOJUTSU_PATHS.map((d2) => {
        const have = (c.eyePaths || []).includes(d2.id);
        let ok = false; try { ok = d2.needs(c); } catch (e2) { ok = false; }
        return (
          <Row key={d2.id} label={d2.n + (have ? " · open" : "")} 
            sub={d2.d + (have ? "" : ok ? " You can open this now." : d2.id === "tenseigan" ? " Needs the Byakugan and 30 celestial chakra."
              : d2.id === "rinnegan" ? " Needs a Mangekyo, or 45 celestial chakra."
              : d2.id === "rinnesharingan" ? " Needs 70 celestial chakra and the fruit."
              : d2.id === "jogan" ? " Needs Otsutsuki blood (or the mark) and 20 celestial chakra." : "")}
            right={have ? "Open" : ok ? "Awaken" : "Locked"}
            onClick={() => otsuAct("awaken", d2.id)} time="own" disabled={have || !ok}
            tone={have ? null : ok ? T.epic : null} />
        );
      })}

      <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">THE TREE</div>
      {!c.fruit && (
        <Row label={c.treePlanted ? "Harvest the fruit" : "Plant the god tree"}
          sub={c.treePlanted ? "It has drunk the country dry. Take it off the branch and eat it in front of them. Everything goes up and the country does not come back."
            : "It comes up through the road overnight and drinks everything around it. You need 45 celestial chakra. You have " + (c.otsu || 0) + "."}
          right={c.treePlanted ? "Harvest" : "Plant"}
          onClick={() => otsuAct(c.treePlanted ? "harvest" : "tree", c.village)}
          time="own" disabled={(!c.treePlanted && (c.otsu || 0) < 45)} tone={T.epic} />
      )}
      <Row label={c.karma ? "Your mark is on " + c.karma : "Brand a vessel"}
        sub={c.karma ? "If this body stops you will finish in theirs." : "Put the mark on somebody close to you. If this body stops, you go on in that one, and they do not get a say."}
        right={c.karma ? "Marked" : "Brand"} onClick={() => otsuAct("karma")} time="own" disabled={!!c.karma} tone={T.blood} />

      <div style={{ color: T.blood, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-1">COME DOWN ON A VILLAGE</div>
      <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
        No war, no declaration, no side. You land in the middle of it and work through the gate, then the jonin, then whoever is wearing the hat. Three fights, one afternoon.
      </div>
      {VILLAGES.filter((v) => there(c, v.id) && !c.razed.includes(v.name)).map((v) => (
        <Row key={v.id} label={v.name} sub={v.hidden + " · " + v.land + (v.id === c.village ? " · your own village" : "")}
          right="Descend" onClick={() => otsuAct("descend", v.id)} time="own" disabled={power(c) < 70}
          tone={T.blood} />
      ))}
      {power(c) < 70 && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-1">You need power A to come down on anybody. You are {grade(pw)}.</div>}

      {(() => {
        const remaining = GREAT_VILLAGES.filter((vid2) => there(c, vid2) && !c.razed.includes((VILLAGES.find((v) => v.id === vid2) || {}).name));
        const ready = c.fruit && power(c) >= 85 && !c.warpath;
        return (
          <>
            <div style={{ color: T.blood, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-1">DECLARE WAR ON THE FIVE GREAT NATIONS</div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
              Not one village. Every hidden village with a Kage and a seat on the Summit, one after another, gate to jonin to Kage, until none of them are standing or you are. There is no council to ask, and being a missing-nin does not stop this: nothing does.
            </div>
            {c.warpath && <div style={{ color: T.blood, fontFamily: SERIF }} className="text-xs mb-2">The war is already declared. {c.warpath.name} is the front, with {(c.warpath.queue || []).length} left after it.</div>}
            {!remaining.length && !c.warpath && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">There is nothing left standing to declare it against. You have already ended this.</div>}
            {remaining.length > 0 && (
              <Row label={"Declare it: " + remaining.length + " nation" + (remaining.length === 1 ? "" : "s") + " left standing"}
                sub={!c.fruit ? "Requires the fruit off the god tree." : power(c) < 85 ? "Requires power S. You are " + grade(pw) + "." : "There is no version of this you walk back from."}
                right={ready ? "Declare War" : "Locked"} onClick={() => otsuAct("warpath")}
                time="own" disabled={!ready} tone={ready ? T.blood : null} />
            )}
          </>
        );
      })()}
    </Modal>
  ));
}

export function ritualsModal(game) {
  const { modal, setModal, c, ritual } = game;
  return (modal === "rituals" && (
    <Modal wide title="RITUALS" accent={T.blood} onClose={() => setModal(null)}>
      <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">
        Some techniques were never attacks and never belonged on a battle screen. They are done deliberately, out of the field, and every one takes something you do not get back.
      </p>
      {RITUALS.filter((r2) => r2.needs(c)).length === 0 && (
        <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">You know none of them. They are not taught and they are not on any list you have access to.</div>
      )}
      {RITUALS.filter((r2) => r2.needs(c)).map((r2) => (
        <Row key={r2.id} label={r2.n} sub={r2.d + " " + r2.warn} right="Perform" onClick={() => ritual(r2.id)} time="own" tone={T.blood} />
      ))}
      {(c.reanimated || []).length > 0 && (
        <>
          <div style={{ color: T.epic, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">REANIMATED</div>
          {(c.reanimated || []).map((id) => NAMED[id] ? (
            <div key={id} className="flex justify-between items-center py-1.5" style={{ borderBottom: "1px solid rgba(255,255,255,.05)", fontSize: 12 }}>
              <span style={{ fontFamily: SERIF }}>{NAMED[id].name}</span>
              <span style={{ color: T.dim }}>{NAMED[id].title} · level {grade(lvlOf(c, id))}</span>
            </div>
          ) : null)}
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-2">They fight beside you and none of them chose to.</div>
        </>
      )}
    </Modal>
  ));
}

export function beastModal(game) {
  const { modal, c, setModal, beastAct } = game;
  return (modal === "beast" && c.beast && (() => {
    const b = c.beast;
    const bd = BEASTS.find((x) => x.id === b.id);
    const st = Math.min(b.stage || 0, 4);
    return (
      <Modal wide title={(b.named && bd ? bd.name.toUpperCase() : "THE " + (bd ? bd.tails : "?") + "-TAILS")} accent={T.epic} onClose={() => setModal(null)}>
        <div style={{ ...glass(T.epic) }} className="p-4 mb-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <div style={{ fontFamily: SERIF, fontSize: 24, lineHeight: 1 }} className="font-bold">{b.named && bd ? bd.name : "the " + (bd ? bd.tails : "?") + "-Tails"}</div>
              <div style={{ color: T.epic, fontSize: 12, letterSpacing: ".2em", marginTop: 4, fontWeight: 700 }}>{beastStageName(c).toUpperCase()}</div>
            </div>
            <div className="text-right">
              <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }}>BOND</div>
              <b style={{ color: b.rel >= 60 ? T.good : b.rel >= 25 ? T.gold : T.bad, fontSize: 18 }}>{b.rel}</b>
            </div>
          </div>
          <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mt-2">{(BEAST_BOND[st] || BEAST_BOND[0]).d}</p>
          <div className="flex gap-1.5 mt-3">
            {BEAST_BOND.map((sg, i) => (
              <div key={sg.n} style={{ flex: 1, textAlign: "center", padding: "5px 2px", borderRadius: 8, fontSize: 12, fontWeight: 700,
                background: i <= st ? T.epic + "22" : "rgba(255,255,255,.03)",
                border: "1px solid " + (i === st ? T.epic : i < st ? T.epic + "44" : "rgba(255,255,255,.07)"),
                color: i <= st ? T.text : T.dim }}>{sg.n}</div>
            ))}
          </div>
          {b.rel <= 15 && <div style={{ color: T.bad, fontFamily: SERIF }} className="text-xs mt-2">At this bond it takes the body when it wants to, and people near you die when it does.</div>}
        </div>
        {BEAST_ACTS.map((a) => {
          const locked = a.needs !== undefined && st < a.needs;
          return <Row key={a.id} label={a.n} sub={locked ? "Not until you are further along than " + BEAST_BOND[st].n + "." : a.d}
            right={a.rel[0] < 0 ? a.rel[0] + " bond" : "+" + a.rel[0] + " to " + a.rel[1]}
            onClick={() => beastAct(a.id)} time="own" disabled={locked}
            tone={a.rel[0] < 0 ? T.blood : locked ? null : T.epic} />;
        })}
      </Modal>
    );
  })());
}

/* what the house teaches, and what it is still keeping back. The rest of the window offers what is open */
const PLACE = ["", "", "Untested", "Blooded", "Warrior", "War Captain"];
function ClanArts({ c, accent }) {
  const list = c.clan && c.clan !== "Civilian-born" && !c.myClan ? CLAN_ARTS[c.clan] || [] : []; if (!list.length || c.age < 8) return null; const have = (n) => (c.jutsu || []).includes(n), top = houseTier(c);
  return <details className="sp-later mb-3" data-clan-arts={c.clan}><summary style={{ color: accent }}>The arts of the {c.clan}: {list.filter(have).length} of {list.length} known</summary><div className="ld-grid" style={{ marginTop: 8 }}>{list.map((n) => { const t = (MOVES[n] || {}).tier || 2; return <div key={n} className="ld-row" data-art={n} style={{ background: "transparent", border: "1px dashed " + T.line, color: have(n) ? T.text : T.soft }}><b>{n}</b><span style={{ color: T.dim }}>{have(n) ? "Known" : t > top ? "Taught to a " + PLACE[t] + " of the house" : "Open to you below"}</span></div>; })}</div></details>;
}

export function studyModal(game) {
  const { modal, c, availableJutsu, accent, setModal, studyPick } = game;
  return (modal === "study" && (() => {
    /* c.specialty holds the id ("gen"), not the display name — this was matching
       against the wrong thing, so the filter never did anything */
    const SPEC_KIND = { nin: ["nin"], tai: ["tai"], gen: ["gen"], med: ["heal"], sen: ["buff"],
      sum: ["nin", "buff"], fuin: ["buff", "nin"], ken: ["ken", "wep", "tai"], pup: ["wep", "nin"], wep: ["wep", "ken", "tai"] };
    const myKinds = SPEC_KIND[c.specialty] || null;
    const all2 = availableJutsu(c).map((n) => ({ n, m: MOVES[n] || {} }));
    /* a ninjutsu specialist is offered ninjutsu. support techniques stay for everybody. */
    /* your path decides what the archive puts in front of you. support is always
       available; everything else has to belong to the discipline you chose. */
    const opts = (myKinds
      ? all2.filter((o) => o.m.house || o.m.made || (WHO[o.n] && WHO[o.n].only) || myKinds.includes(o.m.kind) || (o.m.kind === "buff" && !myKinds.includes("wep")) || (o.m.tier || 0) >= 6)
      : all2).slice(0, 40);
    const cur = c.study;
    const byTier = {};
    opts.forEach((o) => { const t = o.m.tier || 2; (byTier[t] = byTier[t] || []).push(o); });
    const effort = Math.round((6 + c.stats.int * 0.16 + c.stats.con * 0.20) * studyPace(c));
    const RK = c.rank >= 4 ? 4 : c.rank >= 3 ? 3 : c.rank >= 2 ? 2 : 1;
    return (
      <Modal wide title="STUDY TECHNIQUES" accent={accent} onClose={() => setModal(null)}>
        <TimeLeft />
        {(c.rank >= 3 || c.rogue) && <Row label={(c.own || []).some((x) => !x.done) ? "Your own jutsu: " + c.own.find((x) => !x.done).m.name : "Create a jutsu"} sub={(c.own || []).some((x) => !x.done) ? "Not finished yet." : (c.own || []).length ? (c.own || []).length + " invented. Improve one, or begin another." : "Invent a technique nobody else has. How strong it is depends on you."} right="Open" onClick={() => setModal("invent")} />}
        <ClanArts c={c} accent={accent} />
        <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">
          {c.specialty ? "You walk the " + ((SPECIALTIES.find((x) => x.id === c.specialty) || {}).n || c.specialty) + " path, so this is what the archive puts in front of you. " : ""}
          Nobody learns a technique by deciding to. Pick what you are working on and put years into it: roughly {effort} of progress a year at your control and intellect, and the higher tiers need a great deal more than that.
        </p>
        {cur && MOVES[cur.name] && (() => {
          const need = 18 + (MOVES[cur.name].tier || 2) * 16;
          const pct = Math.min(99, Math.round((cur.put / need) * 100));
          return (
            <div style={{ ...glass(accent) }} className="p-3.5 mb-3">
              <div style={{ color: accent, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1">STUDYING NOW</div>
              <div style={{ fontFamily: SERIF, fontSize: 18 }} className="font-bold">{cur.name}</div>
              <div style={{ height: 6, background: "rgba(0,0,0,.5)", borderRadius: 99, overflow: "hidden", marginTop: 8 }}>
                <div className="sl-fill" style={{ width: pct + "%", height: "100%", background: "linear-gradient(90deg," + accent + "88," + accent + ")", borderRadius: 99 }} />
              </div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 5 }}>{pct}% · started {AH(cur.since)} · about {Math.max(1, Math.ceil((need - cur.put) / Math.max(1, effort)))} more year{Math.ceil((need - cur.put) / Math.max(1, effort)) === 1 ? "" : "s"} at this rate</div>
              <Row label={"Keep working on " + cur.name} sub="Another year on the same technique." right="Continue" onClick={() => studyPick(cur.name)} time="own" tone={accent} />
            </div>
          );
        })()}
        {!opts.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">There is nothing left to study at your rank. Higher ranks open harder techniques, up to Jonin, and so does each new chakra nature.</div>}
        {Object.keys(byTier).sort().map((t) => (
          <div key={t} className="mb-3">
            <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1.5">
              TIER {t} · {["", "academy work", "standard field technique", "jonin-level", "a technique people are known for", "the kind that ends fights", "almost nobody alive can do this"][t] || ""}
            </div>
            {byTier[t].map((o) => (
              <Row key={o.n} label={o.n}
                sub={(o.m.nature ? o.m.nature + " · " : "") + (o.m.kind === "buff" ? "support" : o.m.kind === "heal" ? "healing" : o.m.kind || "") + (o.m.cost ? " · " + o.m.cost + " chakra to use" : "") + " · about " + Math.max(1, Math.ceil((18 + (o.m.tier || 2) * 16) / Math.max(1, effort))) + " years"}
                right={cur && cur.name === o.n ? "In progress" : "Begin"}
                onClick={() => studyPick(o.n)} time="own"
                tone={c.natures.includes(o.m.nature) ? accent : null} />
            ))}
          </div>
        ))}
      </Modal>
    );
  })());
}
