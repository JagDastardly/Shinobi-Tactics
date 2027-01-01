/* The creation screen: the picture behind it, the steps on top, one step at a time, and the bar at the bottom. What a step looks like is
   in create/, one file each, and the talents are in gifts.jsx. Every step can be left as it is */
import { makersModal } from "../modals/makers.jsx";
import React from "react";
import { fitBlood, freshLook } from "../core/home.js";
import { boneless } from "../systems/openings.js";
import { withSword } from "../data/kaguya.js";
import { GEAR } from "../data/accessories.js";
import { Studio } from "./creator.jsx";
import { HintLayer } from "../ui/hints.jsx";
import { NewStyles } from "../ui/styles.jsx";
import { ERA_SKIN, SERIF, T, UI } from "../core/theme.js";
import { fullName } from "../core/helpers.js";
import { Lamp } from "../next/lamp.jsx";
import { AgeScene, PreStyle, Scenery } from "../next/pre.jsx";
import { AtMenu } from "../next/sheet.jsx";
import { eraSpan } from "../world/kagelines.js";
import { EraArt, glass } from "../ui/art.jsx";
import { Gifts, giftsOk } from "./gifts.jsx";
import { DARK, STEPS, eraOfDraft, startOf, villageOfDraft } from "./create/parts.jsx";
import { StartAs } from "./create/start.jsx";
import { Era } from "./create/era.jsx";
import { Home } from "./create/home.jsx";
import { SafePage } from "../ui/guard.jsx";
import { Clan } from "./create/clan.jsx";
import { Ready } from "./create/ready.jsx";

const ON_DARK = DARK.on, SOFT_DARK = DARK.soft, DIM_DARK = DARK.dim;
export function introScreen(game) {
  const { draft, setupStep: step, chakraCanvas, dropSheet, engineOn, setSetupStep, setDraft, setPreview, clanOptions, begin, motion } = game;
  const dEra = eraOfDraft(draft), dSkin = game.next ? (game.dress === "night" ? { key: "#e27058", key2: "#a8442f" } : { key: "#b5301f", key2: "#8a2416" }) : ERA_SKIN[draft.era] || ERA_SKIN.naruto, dV = villageOfDraft(draft), cs = startOf(draft), canon = !!cs.era;
  const LAST = STEPS.length - 1, okay = giftsOk(draft), ORDER = canon ? [0, LAST] : STEPS.map((x, i) => i); /* somebody from the story has made most of these choices already */
  /* what a step changes. Starting skills are rolled again, unless this has nothing to do with them */
  const set = (p, keep) => { setDraft((d) => ({ ...d, ...p })); if (!keep) setPreview(null); };
  /* the face belongs to a clan, a village and a gender. If one of them has changed since, a new one is drawn, or the one that somebody has worked on is fitted to the family */
  const whose = [draft.clan, draft.village, draft.gender].join(), who = { vid: draft.village, clan: draft.clan, gender: draft.gender, name: draft.name.trim() };
  const faced = () => (draft.look && draft.lookOf === whose ? {} : { lookOf: whose, look: ((l) => (boneless(draft) ? withSword(l, "kg-sword", (id) => !!(GEAR[id] || {}).arm) : l))(draft.look && draft.touched ? fitBlood(draft.look, who) : freshLook(draft.name.trim() || "face" + Math.random(), who)) });
  const goFace = () => { const n = faced(); if (n.look) setDraft({ ...draft, ...n }); setSetupStep(5); };
  const goTo = (i) => { window.scrollTo(0, 0); if (i > 5 && draft.look && draft.lookOf !== whose) setDraft({ ...draft, ...faced() }); return i === 5 ? goFace() : i > 4 && !okay && !canon ? setSetupStep(4) : setSetupStep(i); };
  const next = () => goTo(ORDER[ORDER.indexOf(step) + 1] || LAST), stuck = step === 4 && !okay, [, ask, why] = STEPS[step];
  const soFar = [canon ? cs.n : null, dEra.n, dEra.hideVillages ? dV.land : dV.name, draft.clan === "__random" ? null : draft.clan === "Civilian-born" ? "No clan" : draft.clan, canon ? null : fullName(draft.name, draft.clan, draft.single)].filter(Boolean).join(", ");
  const back = <button className="in-back" data-do="title" onClick={() => game.toTitle()}>← Main menu</button>;
  const rail = <nav className="cr-rail" aria-label="Steps">{STEPS.map(([lb], i) => ORDER.includes(i) && <button key={lb} type="button" onClick={() => goTo(i)} data-step={i} aria-current={i === step ? "step" : undefined} aria-label={lb} style={{ color: i === step ? ON_DARK : DIM_DARK }}>
            <i style={{ background: i === step ? dSkin.key : i < step ? dSkin.key + "33" : "var(--pr-line, rgba(255,255,255,.06))", color: i === step ? "var(--pr-inkey, #06070c)" : i < step ? dSkin.key : DIM_DARK, borderColor: i <= step ? dSkin.key + "88" : "var(--pr-line, rgba(255,255,255,.14))" }}>{i < step ? "✓" : ORDER.indexOf(i) + 1}</i><span>{lb}</span></button>)}</nav>;
  const head = <header className="cr-ask-top" key={step}><h1 style={{ fontFamily: SERIF, color: ON_DARK }}>{ask}</h1><p style={{ color: SOFT_DARK }}>{why}</p></header>;
  const steps = <SafePage at={[step, draft.clan, draft.village, draft.era].join()} say="Go back one step, or choose something else there.">
          {step === 0 && <StartAs draft={draft} set={set} accent={dSkin.key} />}
          {step === 1 && <Era draft={draft} set={set} accent={dSkin.key} city={game.city} setCityLook={game.setCityLook} />}
          {step === 2 && <Home draft={draft} set={set} accent={dSkin.key} />}
          {step === 3 && <Clan front={game.next} draft={draft} set={set} accent={dSkin.key} options={clanOptions} open={(k) => game.setModal("makers:born" + (k ? ":" + k : ""))} />}
          {step === 4 && <div className="in-rise"><Gifts draft={draft} setDraft={setDraft} accent={dSkin.key} canon={canon} /></div>}
          {step === 5 && draft.look && <div className="in-rise" style={{ color: T.text, ...glass(dSkin.key), padding: 14 }}><Studio art={3} vid={draft.village} look={draft.look} onChange={(look) => setDraft((d) => ({ ...d, look, touched: true }))} accent={dSkin.key} clan={draft.clan} boneless={boneless(draft)} firstEye={draft.otsuEye || "byakugan"} gender={draft.gender} still={motion === "reduced"} /></div>}
          {step === LAST && <Ready draft={draft} set={set} accent={dSkin.key} goTo={goTo} game={game} okay={okay} />}</SafePage>;
  const bar = <>
          {step > 0 && <button data-do="back" onClick={() => goTo(ORDER[ORDER.indexOf(step) - 1] || 0)} style={{ color: SOFT_DARK }}>Back</button>}
          <span className="cr-sofar" style={{ color: DIM_DARK }}>{soFar}</span>
          {step < LAST && step > 1 && !canon && <button className="cr-rest" data-do="rest" onClick={() => goTo(LAST)} style={{ color: SOFT_DARK }}>Choose the rest for me</button>}
          {step < LAST ? <button className="cr-go" onClick={next} data-do="next" disabled={stuck} style={{ background: stuck ? "var(--pr-line, rgba(255,255,255,.08))" : "linear-gradient(140deg," + dSkin.key + "," + dSkin.key2 + ")", color: stuck ? SOFT_DARK : "var(--pr-inkey, #06070c)", borderColor: dSkin.key }}>{stuck ? "Too many points" : "Continue →"}</button>
            : <button className="cr-go" onClick={() => (okay || canon ? begin() : setSetupStep(4))} data-do="begin" style={{ background: "linear-gradient(140deg," + dSkin.key + "," + dSkin.key2 + ")", color: "var(--pr-inkey, #06070c)", borderColor: dSkin.key }}>Begin life</button>}</>;
  /* the new front: the village of your choice in the age of your choice, and one page of paper in front of it */
  if (game.next) return <div className="pre pre-new" style={{ fontFamily: UI }}>{dropSheet}<NewStyles accent={T.gold} /><PreStyle /><HintLayer /><AtMenu.Provider value="New Life">{makersModal(game)}</AtMenu.Provider>{step < 2 && !canon ? <AgeScene era={step ? draft.era : undefined} /> : <Scenery c={{ village: draft.village, year: canon && cs.year ? cs.year : eraSpan(draft.era).from + 8 }} />}
    <div className="pr-roof">{back}{rail}<Lamp game={game} /></div><main className={"pr-page" + (step === 3 ? " is-broad" : "")}><i className="nx-rod" aria-hidden /><div className="pr-in sl-scroll" key={step}>{head}{steps}</div><div className="cr-bar"><div className="cr-bar-in">{bar}</div></div></main></div>;
  return (
    <div style={{ background: "#04050a", color: ON_DARK, minHeight: "100dvh", fontFamily: UI, position: "relative", overflow: "clip" }}>
      <style>{`
        @keyframes introRise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        @keyframes ember { 0% { transform: translateY(0) translateX(0); opacity: 0; } 12% { opacity: .8; } 100% { transform: translateY(-88vh) translateX(28px); opacity: 0; } }
        .in-rise { animation: introRise .35s cubic-bezier(.2,.7,.3,1) both; }
        .ember { position: absolute; bottom: -12px; border-radius: 99px; pointer-events: none; animation: ember linear infinite; }
        .in-card { transition: transform .2s cubic-bezier(.2,.7,.3,1), border-color .2s ease, box-shadow .2s ease; }
        .in-card:hover { transform: translateY(-3px); }
        @media (prefers-reduced-motion: reduce) { .in-rise,.ember { animation: none !important; opacity: 1 !important; transform: none !important; } .in-card { transition: none; } }
      `}</style>

      {/* cinematic backdrop */}
      {chakraCanvas}
      {dropSheet}
      <NewStyles accent={T.gold} />
      <HintLayer />{makersModal(game)}
      {!engineOn && (
        <div style={{ position: "fixed", inset: 0, zIndex: 0 }}>
          <div style={{ position: "absolute", inset: 0 }}><EraArt era={draft.era} height="100%" /></div>
        </div>
      )}
      {!engineOn && <div style={{ position: "fixed", inset: 0, zIndex: 0, background: "linear-gradient(180deg, rgba(4,5,10,.55) 0%, rgba(4,5,10,.86) 46%, #04050a 88%)" }} />}
      <div className="sl-grain" style={{ position: "fixed", inset: 0, zIndex: 0, opacity: .6 }} />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none" }}>
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} className="ember" style={{
            left: (7 + i * 6.6) + "%", width: 2 + (i % 3), height: 2 + (i % 3),
            background: dSkin.key, boxShadow: "0 0 8px " + dSkin.key,
            animationDuration: (13 + (i % 6) * 3.5) + "s", animationDelay: (i * 1.35) + "s", opacity: 0,
          }} />
        ))}
      </div>

      <div style={{ position: "relative", zIndex: 1 }} className="min-h-screen flex flex-col">
        <div className={"px-5 sm:px-10 pt-4 mx-auto w-full " + (step === 3 ? "cr-broad" : "max-w-5xl")}>
          {back}
          {rail}
          {head}
        </div>

        <div className={"px-5 sm:px-10 pb-6 mx-auto w-full flex-1 " + (step === 3 ? "cr-broad" : "max-w-5xl")}>
          {steps}
        </div>

        {/* the way back, what is chosen so far, and the way on. The gold button goes one step on, and a life only begins from the last one */}
        <div className="cr-bar"><div className={"mx-auto cr-bar-in " + (step === 3 ? "cr-broad" : "max-w-5xl")}>
          {bar}
        </div></div>
      </div>
    </div>
  );
}
