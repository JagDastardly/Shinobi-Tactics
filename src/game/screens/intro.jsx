/* screens/intro */
import React from "react";
import { describe, randomLook } from "../data/looks.js";
import { TRAITS } from "../data/gifts.js";
import { Figure } from "../ui/look.jsx";
import { Studio } from "./creator.jsx";
import { HintLayer } from "../ui/hints.jsx";
import { NewStyles } from "../ui/styles.jsx";
import { ERA_SKIN, SERIF, T, UI } from "../core/theme.js";
import { BEASTS, CLANS, VILLAGES } from "../data/villages.js";
import { ERAS, NAMED } from "../data/shinobi.js";
import { joinList } from "../war/greatwars.js";
import { STAT_KEYS, fullName } from "../core/helpers.js";
import { CANON_STARTS, SQUADS } from "../life/starts.js";
import { COMBAT, CombatMark } from "../modals/loadout.jsx";
import { Crest, EraArt, glass } from "../ui/art.jsx";
import { Gifts, giftsOk } from "./gifts.jsx";
import { StatWeb } from "../ui/web.jsx";
import { potential } from "../core/growth.js";

/* the front page is dark whatever the theme is */
const ON_DARK = "#f4efe4", SOFT_DARK = "#cfc8b8", DIM_DARK = "#a9a294";


export function introScreen(game) {
  const { draft, setupStep, chakraCanvas, dropSheet, engineOn, setSetupStep, setDraft, setPreview, clanOptions,
    preview, rollPreview, begin, motion } = game;
  const selClan = CLANS.find((x) => x.n === draft.clan);
  const dEra = ERAS.find((e) => e.id === draft.era);
  const dSkin = ERA_SKIN[draft.era] || ERA_SKIN.naruto;
  const dV = VILLAGES.find((v) => v.id === draft.village) || VILLAGES[0];
  const step = setupStep;
  const STEPS = ["Start as", "Era", "Name", "Bloodline", "Talents", "Appearance", "Ready"], LAST = STEPS.length - 1, okay = giftsOk(draft);
  const chosenCS = CANON_STARTS.find((x) => x.id === draft.canon) || CANON_STARTS[0], canon = !!chosenCS.era, ORDER = canon ? [0, LAST] : STEPS.map((x, i) => i); /* somebody the histories know has made most of these choices already */
  /* the gold button goes one step on, whatever step this is. A life only begins from the last one */
  const goTo = (i) => { window.scrollTo(0, 0); return (i === 5 ? goFace() : i > 4 && !okay ? setSetupStep(4) : setSetupStep(i)); };
  const oneWord = !!draft.name.trim() && !draft.name.trim().includes(" ");
  const goFace = () => { if (!draft.look) setDraft({ ...draft, look: randomLook(draft.name.trim() || "face" + Math.random(), { clan: draft.clan, gender: draft.gender }) }); setSetupStep(5); };
  return (
    <div style={{ background: "#04050a", color: ON_DARK, minHeight: "100dvh", fontFamily: UI, position: "relative", overflow: "hidden" }}>
      <style>{`
        @keyframes introRise { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
        @keyframes introTitle { from { opacity: 0; transform: translateY(30px) scale(.97); letter-spacing: .12em; } to { opacity: 1; transform: none; letter-spacing: -.03em; } }
        @keyframes ember { 0% { transform: translateY(0) translateX(0); opacity: 0; } 12% { opacity: .8; } 100% { transform: translateY(-88vh) translateX(28px); opacity: 0; } }
        .in-rise { animation: introRise .6s cubic-bezier(.2,.7,.3,1) both; }
        .in-title { animation: introTitle .95s cubic-bezier(.16,.8,.3,1) both; }
        .in-d1 { animation-delay: .10s } .in-d2 { animation-delay: .22s } .in-d3 { animation-delay: .34s } .in-d4 { animation-delay: .46s }
        .ember { position: absolute; bottom: -12px; border-radius: 99px; pointer-events: none; animation: ember linear infinite; }
        .in-card { transition: transform .2s cubic-bezier(.2,.7,.3,1), border-color .2s ease, box-shadow .2s ease; }
        .in-card:hover { transform: translateY(-3px); }
        @media (prefers-reduced-motion: reduce) { .in-rise,.in-title,.ember { animation: none !important; opacity: 1 !important; transform: none !important; } .in-card { transition: none; } }
      `}</style>

      {/* cinematic backdrop */}
      {chakraCanvas}
      {dropSheet}
      <NewStyles accent={T.gold} />
      <HintLayer />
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
        {/* title block */}
        <div className={"px-5 sm:px-10 pb-5 " + (step >= 1 ? "pt-5" : "pt-6 sm:pt-9") + " max-w-5xl mx-auto w-full"}>
          <button className="in-back" data-do="title" onClick={() => game.toTitle()}>← Main menu</button>
          <div className="in-rise in-d1 flex items-center gap-3 mb-3">
            <span style={{ width: 26, height: 1, background: dSkin.key }} />
            <span style={{ color: dSkin.key, letterSpacing: ".46em", fontSize: 12, fontWeight: 700 }}>SHINOBI TACTICS</span>
          </div>
          <h1 className="in-title" style={{
            fontFamily: SERIF, fontSize: step >= 1 ? "clamp(24px,3.4vw,36px)" : "clamp(34px,5vw,54px)", lineHeight: .88, fontWeight: 700,
            letterSpacing: "-.03em", textShadow: "0 0 70px " + dSkin.key + "55, 0 2px 0 rgba(0,0,0,.6)",
          }}>A new life</h1>
          <p hidden={step >= 1} className="in-rise in-d3 mt-5 text-sm sm:text-base max-w-xl" style={{ color: "#cfc8b8", fontFamily: SERIF, lineHeight: 1.6 }}>
            One life, one year at a time. Graduate, take the exams, fight things that fight back, then tame what is sealed inside you, or slash your headband, or build a village of your own and carve your face into the cliff.
          </p>
          
        </div>

        {/* step rail */}
        <div className="in-rise in-d4 px-5 sm:px-10 max-w-5xl mx-auto w-full">
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            {STEPS.map((lb, i) => ORDER.includes(i) && (
              <button key={lb} onClick={() => goTo(i)} data-step={i} aria-current={i === step ? "step" : undefined} className="flex items-center gap-2 in-card" style={{ background: "transparent", border: "none", cursor: "pointer" }}>
                <span style={{
                  width: 22, height: 22, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center",
                  fontSize: 12, fontWeight: 800,
                  background: i === step ? dSkin.key : i < step ? dSkin.key + "33" : "rgba(255,255,255,.06)",
                  color: i === step ? "#06070c" : i < step ? dSkin.key : "#a9a294",
                  border: "1px solid " + (i <= step ? dSkin.key + "88" : "rgba(255,255,255,.1)"),
                  boxShadow: i === step ? "0 0 16px " + dSkin.key + "77" : "none",
                }}>{ORDER.indexOf(i) + 1}</span>
                <span style={{ color: i === step ? ON_DARK : "#a9a294", fontSize: 13, fontWeight: 700 }}>{lb}</span>
                {i < LAST && <span className="hidden sm:block" style={{ width: 14, height: 1, background: "rgba(255,255,255,.12)", marginLeft: 4 }} />}
              </button>
            ))}
          </div>
        </div>

        <div className="px-5 sm:px-10 pb-6 max-w-5xl mx-auto w-full flex-1">
          {/* ---- STEP 0: who you are ---- */}
          {step === 0 && (
            <div className="in-rise">
              <div style={{ color: DIM_DARK, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2">START AS</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                {CANON_STARTS.map((cs) => {
                  const on = (draft.canon || "own") === cs.id;
                  const sk2 = cs.era ? (ERA_SKIN[cs.era] || ERA_SKIN.naruto) : dSkin;
                  return (
                    <button key={cs.id} onClick={() => {
                        setDraft({ ...draft, canon: cs.id, ...(cs.era ? { era: cs.era, village: cs.village, clan: cs.clan } : {}) });
                        setPreview(null);
                      }}
                      className="in-card text-left p-3"
                      style={{ borderRadius: 13, cursor: "pointer",
                        background: on ? "linear-gradient(160deg," + sk2.key + "22, rgba(6,8,14,.75))" : "rgba(255,255,255,.035)",
                        border: "1px solid " + (on ? sk2.key : "rgba(255,255,255,.08)"),
                        boxShadow: on ? "0 10px 28px rgba(0,0,0,.5), 0 0 26px " + sk2.key + "2c" : "none" }}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold" style={{ color: on ? ON_DARK : SOFT_DARK }}>{cs.n}</span>
                        {cs.role && <span style={{ color: sk2.key, fontSize: 12, letterSpacing: ".14em", fontWeight: 800 }}>{cs.role === "kage" ? "TAKES THE SEAT" : "BORN AS"}</span>}
                      </div>
                      <div style={{ color: DIM_DARK, fontSize: 12, lineHeight: 1.35, marginTop: 3 }}>{cs.d}</div>
                      {cs.squad && SQUADS[cs.squad] && (
                        <div style={{ color: sk2.key, fontSize: 12, marginTop: 5 }}>
                          {SQUADS[cs.squad].n} · under {SQUADS[cs.squad].sensei}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              {chosenCS.era && (
                <div style={{ color: T.text, ...glass(dSkin.key) }} className="p-3.5">
                  <div style={{ color: dSkin.key, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1.5">STARTING ADVANTAGES</div>
                  <div style={{ color: T.soft, fontFamily: SERIF }} className="text-sm">
                    {chosenCS.village && (VILLAGES.find((v) => v.id === chosenCS.village) || {}).name}, the {chosenCS.clan} name
                    {chosenCS.kg ? ", the " + chosenCS.kg : ""}
                    {chosenCS.beast ? ", and the " + (BEASTS.find((b) => b.id === chosenCS.beast) || {}).tails + "-Tails already sealed inside you" : ""}.
                    {chosenCS.jutsu && chosenCS.jutsu.length ? " You already know " + joinList(chosenCS.jutsu) + "." : ""}
                    {chosenCS.squad && SQUADS[chosenCS.squad] ? " " + SQUADS[chosenCS.squad].d : ""}
                    {chosenCS.seat ? " The seat comes to you on schedule. You do not have to win it." : ""}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ---- STEP 1: the age ---- */}
          {step === 1 && (
            <div className="in-rise">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                {ERAS.map((e) => {
                  const on = draft.era === e.id;
                  const sk = ERA_SKIN[e.id] || ERA_SKIN.naruto;
                  return (
                    <button key={e.id} onClick={() => { setDraft({ ...draft, era: e.id }); setPreview(null); }}
                      className="in-card text-left overflow-hidden"
                      style={{
                        borderRadius: 16, padding: 0, cursor: "pointer",
                        border: "1px solid " + (on ? sk.key : "rgba(255,255,255,.08)"),
                        boxShadow: on ? "0 12px 40px rgba(0,0,0,.6), 0 0 0 1px " + sk.key + "55, 0 0 50px " + sk.key + "22" : "0 6px 20px rgba(0,0,0,.4)",
                        background: "rgba(6,8,14,.72)", backdropFilter: "blur(8px)",
                      }}>
                      <div style={{ position: "relative" }}>
                        <EraArt era={e.id} height={104} dim={!on} />
                        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 30%, rgba(6,8,14,.92) 100%)" }} />
                        {on && <span style={{ position: "absolute", top: 8, right: 8, background: sk.key, color: "#06070c", fontSize: 12, fontWeight: 800, letterSpacing: ".12em", borderRadius: 99, padding: "2px 7px" }}>CHOSEN</span>}
                      </div>
                      <div className="px-3 pb-3 pt-2">
                        <div className="text-sm font-bold" style={{ color: on ? ON_DARK : SOFT_DARK }}>{e.n}</div>
                        <div style={{ color: on ? sk.key : DIM_DARK, fontSize: 12, letterSpacing: ".14em", marginTop: 2 }}>{e.yr}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div style={{ color: T.text, ...glass(dSkin.key), overflow: "hidden" }}>
                <div style={{ position: "relative" }}>
                  <EraArt era={draft.era} height={150} />
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 40%, rgba(6,8,14,.95) 100%)" }} />
                  <div style={{ position: "absolute", left: 16, bottom: 10 }}>
                    <div style={{ fontFamily: SERIF, fontSize: 26, lineHeight: 1, textShadow: "0 2px 20px rgba(0,0,0,.9)" }} className="font-bold">{dEra.n}</div>
                    <div style={{ color: dSkin.key, fontSize: 12, letterSpacing: ".22em", fontWeight: 700, marginTop: 3 }}>{dEra.yr}</div>
                  </div>
                </div>
                <div className="p-4">
                <div style={{ color: dSkin.key, fontSize: 12, letterSpacing: ".26em" }} className="font-bold mb-2">{dSkin.mark} THE AGE YOU ARE BORN INTO</div>
                <p style={{ color: T.soft, fontFamily: SERIF, lineHeight: 1.55 }} className="text-sm mb-2">{dEra.d}</p>
                <div style={{ color: T.dim }} className="text-xs">
                  <b style={{ color: T.soft }}>Its war:</b> {dEra.war} · <b style={{ color: T.soft }}>Names of the age:</b> {dEra.roster.slice(0, 4).map((r) => NAMED[r].name).join(", ")}
                </div>
                </div>
              </div>
            </div>
          )}

          {/* ---- STEP 2: name and home ---- */}
          {step === 2 && (
            <div className="in-rise">
              <div style={{ color: T.text, ...glass(dSkin.key) }} className="p-4 mb-3">
                <div style={{ color: T.dim, letterSpacing: ".24em", fontSize: 12 }} className="font-bold mb-3">NAME</div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder={draft.clan === "__random" || draft.clan === "Civilian-born" ? "Name (blank for random)" : "Name (blank for a random " + draft.clan + ")"}
                    style={{ background: "rgba(0,0,0,.45)", border: "1px solid rgba(255,255,255,.1)", color: T.text, borderRadius: 12, fontFamily: SERIF, fontSize: 17 }}
                    className="flex-1 px-4 py-3 outline-none" />
                  <div className="flex gap-2">
                    {[["m", "Male"], ["f", "Female"]].map(([g, l]) => (
                      <button key={g} onClick={() => setDraft({ ...draft, gender: g })} className="in-card"
                        style={{ background: draft.gender === g ? dSkin.key : "rgba(255,255,255,.05)", color: draft.gender === g ? "#06070c" : T.soft, border: "1px solid " + (draft.gender === g ? dSkin.key : "rgba(255,255,255,.1)"), borderRadius: 12, boxShadow: draft.gender === g ? "0 0 20px " + dSkin.key + "55" : "none", padding: "13px 26px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>{l}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ color: DIM_DARK, letterSpacing: ".24em", fontSize: 12 }} className="font-bold mb-2 px-1">
                {dEra.hideVillages ? "HOMELAND: NO HIDDEN VILLAGES EXIST YET" : "HOME VILLAGE"}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {VILLAGES.map((v) => {
                  const on = draft.village === v.id;
                  return (
                    <button key={v.id} onClick={() => { setDraft({ ...draft, village: v.id, clan: "__random" }); setPreview(null); }}
                      className="in-card text-left p-3"
                      style={{
                        borderRadius: 14, cursor: "pointer",
                        background: on ? "linear-gradient(160deg," + v.accent + "26, rgba(6,8,14,.75))" : "rgba(255,255,255,.035)",
                        border: "1px solid " + (on ? v.accent : "rgba(255,255,255,.08)"),
                        boxShadow: on ? "0 10px 28px rgba(0,0,0,.5), 0 0 26px " + v.accent + "33" : "none",
                      }}>
                      <div className="flex items-center gap-2 mb-1.5">
                        <Crest vid={v.id} size={20} color={on ? v.accent : DIM_DARK} />
                        {on && <span style={{ width: 5, height: 5, borderRadius: 99, background: v.accent, boxShadow: "0 0 8px " + v.accent }} />}
                      </div>
                      <div className="text-xs font-bold" style={{ color: on ? ON_DARK : SOFT_DARK }}>{dEra.hideVillages ? v.land : v.name}</div>
                      <div style={{ color: DIM_DARK, fontSize: 12 }}>{dEra.hideVillages ? "clan territory" : v.land}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---- STEP 3: blood ---- */}
          {step === 3 && (
            <div className="in-rise">
              <div style={{ color: DIM_DARK, letterSpacing: ".24em", fontSize: 12 }} className="font-bold mb-2 px-1">BLOODLINE</div>
              <div className="flex flex-wrap gap-2 mb-3">
                {clanOptions.map((cn) => {
                  const on = draft.clan === cn.n;
                  return (
                    <button key={cn.n} onClick={() => { setDraft({ ...draft, clan: cn.n }); setPreview(null); }} className="in-card"
                      style={{
                        background: on ? dSkin.key : "rgba(255,255,255,.05)", color: on ? "#06070c" : SOFT_DARK,
                        border: "1px solid " + (on ? dSkin.key : "rgba(255,255,255,.1)"), borderRadius: 99,
                        padding: "8px 15px", fontSize: 12, fontWeight: 700, cursor: "pointer",
                        boxShadow: on ? "0 0 22px " + dSkin.key + "55" : "none",
                      }}>
                      {cn.n === "__random" ? "Random" : cn.n}{cn.kg ? " ✦" : ""}
                    </button>
                  );
                })}
              </div>
              <div style={{ color: T.text, ...glass(dSkin.key) }} className="p-4 mb-3">
                <p style={{ color: T.soft, fontFamily: SERIF, lineHeight: 1.55 }} className="text-sm">
                  {selClan ? selClan.d + (selClan.n === "Otsutsuki"
                      ? " Bloodline: " + ({ byakugan: "Byakugan", sharingan: "Sharingan", rinnegan: "Rinnegan" }[draft.otsuEye || "byakugan"]) + ", you choose which eye opens first."
                      : selClan.kg ? " Bloodline: " + selClan.kg + (selClan.kg === "Wood Release" ? ", even choosing the Senju, it only awakens in about six of ten." : ", choose the clan and it is yours.") : "")
                    + (selClan.n !== "Civilian-born" && !oneWord ? " You will carry the " + selClan.n + " name." : "")
                    : "Chosen for you. Most people are born into no clan."}
                </p>
              </div>
              {oneWord && selClan && selClan.n !== "Civilian-born" && selClan.n !== "__random" && <div className="in-name" data-fullname style={{ color: T.text, ...glass(dSkin.key) }}><b>What are you called?</b>
                {[[false, fullName(draft.name, selClan.n)], [true, "Only " + draft.name.trim()]].map(([v, n]) => <button key={n} data-single={v ? 1 : 0} aria-pressed={!!draft.single === v} onClick={() => setDraft({ ...draft, single: v })} style={{ background: !!draft.single === v ? dSkin.key : "rgba(255,255,255,.05)", color: !!draft.single === v ? "#06070c" : T.text, border: "1px solid " + (!!draft.single === v ? dSkin.key : T.line) }}>{n}</button>)}
                <span style={{ color: T.soft }}>Your children take the {selClan.n} name either way.</span></div>}
              {draft.clan === "Otsutsuki" && (
                <div className="mb-3">
                  <div style={{ color: DIM_DARK, letterSpacing: ".24em", fontSize: 12 }} className="font-bold mb-2 px-1">WHICH EYE OPENS FIRST</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      ["byakugan", "Byakugan", "The standard eye, and the one every one of them carries. Three hundred and sixty degrees, and the Gentle Fist to go with it."],
                      ["sharingan", "Sharingan", "Copied straight into the blood rather than earned in one. You start at three tomoe, fully matured, with no clan and no Uchiha name behind it."],
                      ["rinnegan", "Rinnegan", "The eye at the root of everything. You are born with a path already open, not waiting to earn one."],
                    ].map(([id, n2, d2]) => {
                      const on = (draft.otsuEye || "byakugan") === id;
                      return (
                        <button key={id} onClick={() => { setDraft({ ...draft, otsuEye: id }); setPreview(null); }} className="in-card"
                          style={{
                            background: on ? T.epic : "rgba(255,255,255,.05)", color: on ? "#06070c" : SOFT_DARK,
                            border: "1px solid " + (on ? T.epic : "rgba(255,255,255,.1)"), borderRadius: 12,
                            padding: "10px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer", textAlign: "left",
                            maxWidth: 240, boxShadow: on ? "0 0 22px " + T.epic + "55" : "none",
                          }}>
                          <div>{n2}</div>
                          <div style={{ fontWeight: 500, fontSize: 12, marginTop: 3, opacity: .85, lineHeight: 1.4 }}>{d2}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            <button onClick={rollPreview} data-do="roll" className="in-card mb-3" data-hint="Starting skills|Rolls the skills you are born with. If you keep these choices, what you see is what you get."
              style={{ background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.1)", color: ON_DARK, borderRadius: 12, padding: "13px 20px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>{preview ? "Roll again" : "Roll starting skills"}</button>
              {preview && (
                <div className="in-rise" style={{ color: T.text, ...glass(dSkin.key), borderLeft: "3px solid " + dSkin.key }}>
                  <div className="p-4 flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div style={{ fontFamily: SERIF, fontSize: 22 }} className="font-bold">{preview.name}</div>
                      <div style={{ color: T.dim }} className="text-sm">{preview.clan}{preview.kg ? " · " + preview.kg : ""}</div>
                      {preview.beast && <div style={{ color: T.epic }} className="text-sm mt-1">Jinchuriki of the {preview.beast.tails}-Tails, {preview.beast.name}</div>}
                    </div>
                    <div style={{ width: "min(100%, 270px)" }}><StatWeb stats={preview.stats} could={Object.fromEntries(STAT_KEYS.map(([k]) => [k, potential(preview, k)]))} col={dSkin.key} size={270} /></div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ---- STEPS 4 and 5: talents, and appearance ---- */}
          {step === 4 && <div className="in-rise"><Gifts draft={draft} setDraft={setDraft} accent={dSkin.key} canon={!!chosenCS.era} /></div>}
          {step === 5 && draft.look && <div className="in-rise" style={{ color: T.text, ...glass(dSkin.key), padding: 14 }}><Studio look={draft.look} onChange={(look) => setDraft((d) => ({ ...d, look }))} accent={dSkin.key} clan={draft.clan} firstEye={draft.otsuEye || "byakugan"} gender={draft.gender} still={motion === "reduced"} /></div>}
          {/* ---- the last step: everything chosen, everything left to chance, and a way back to each ---- */}
          {step === LAST && (() => {
            const tr = ((draft.gifts || {}).traits || []).map((id) => TRAITS[id]).filter(Boolean), ap = Object.entries((draft.gifts || {}).apt || {}).filter(([, n]) => n > 0).map(([k2]) => (STAT_KEYS.find((x) => x[0] === k2) || [])[1]), has = (k2) => tr.some((t) => t.kind === k2);
            const rows = [
              [0, "Start as", canon ? chosenCS.n : "Somebody new"], !canon && [1, "Era", dEra.n], !canon && [1, dEra.hideVillages ? "Land" : "Village", dEra.hideVillages ? dV.land : dV.name],
              !canon && [2, "Name", fullName(draft.name, draft.clan, draft.single) || null], !canon && [2, "Gender", draft.gender === "f" ? "Female" : "Male"], !canon && [3, "Bloodline", draft.clan === "__random" ? null : draft.clan],
              !canon && [4, "Talents", tr.length || ap.length ? tr.map((t) => t.n).concat(ap.length ? ["good at " + joinList(ap)] : []).join(", ") + (has("gift") && has("flaw") ? "" : ". A " + [!has("gift") && "gift", !has("flaw") && "flaw"].filter(Boolean).join(" and a ") + " will be left to chance") : null],
              !canon && [5, "Appearance", draft.look ? describe(draft.look) : null],
            ].filter(Boolean);
            return <><div className="in-rise in-sum mb-4" data-summary style={{ color: T.text, ...glass(dSkin.key) }}>
              {draft.look && !canon && <span className="in-sum-f"><Figure look={draft.look} w={150} h={226} scene="dusk" /></span>}
              <div><h2 style={{ fontFamily: SERIF }}>{canon ? chosenCS.n : fullName(draft.name, draft.clan, draft.single) || "Somebody new"}</h2>
                {rows.map(([st, k2, v]) => <div key={k2} className="in-sum-r" style={{ borderTop: "1px solid " + T.line }}><span style={{ color: T.soft }}>{k2}</span><b style={{ color: v ? T.text : T.gold }}>{v || "Random"}</b><button onClick={() => goTo(st)} aria-label={"Change " + k2.toLowerCase()} style={{ color: T.soft, border: "1px solid " + T.line }}>Change</button></div>)}</div>
            </div>
              <div style={{ color: DIM_DARK, letterSpacing: ".24em", fontSize: 12 }} className="font-bold mb-2 px-1">COMBAT STYLE</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3" role="radiogroup" aria-label="How you fight">
                {Object.entries(COMBAT).map(([k, m]) => { const on = (draft.combat || "grid") === k; return (
                  <button key={k} role="radio" aria-checked={on} data-combat={k} onClick={() => setDraft({ ...draft, combat: k })} className="in-card text-left p-3" style={{ borderRadius: 14, cursor: "pointer", display: "flex", gap: 12, alignItems: "center", background: on ? "linear-gradient(160deg," + dSkin.key + "26, rgba(6,8,14,.75))" : "rgba(255,255,255,.035)", border: "1px solid " + (on ? dSkin.key : "rgba(255,255,255,.1)") }}>
                    <CombatMark k={k} col={on ? dSkin.key : DIM_DARK} /><span><b className="text-sm" style={{ color: on ? ON_DARK : SOFT_DARK, display: "block" }}>{m.n}</b><span style={{ color: SOFT_DARK, fontSize: 12, lineHeight: 1.4, display: "block", marginTop: 2 }}>{m.d}</span></span>
                  </button>); })}
              </div>
              {!canon && <>
              <div style={{ color: DIM_DARK, letterSpacing: ".24em", fontSize: 12 }} className="font-bold mb-2 px-1">START AT</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3" role="radiogroup" aria-label="Start at">
                {[["0", "Birth", "The first four years, one moment at a time."], ["4", "Age 4", "Those years are answered for you, and you start by choosing a temperament."]].map(([k, n, d]) => { const on = game.startAge === k; return <button key={k} role="radio" aria-checked={on} data-start={k} onClick={() => game.setStartAge(k)} className="in-card text-left p-3" style={{ borderRadius: 14, cursor: "pointer", background: on ? "linear-gradient(160deg," + dSkin.key + "26, rgba(6,8,14,.75))" : "rgba(255,255,255,.035)", border: "1px solid " + (on ? dSkin.key : "rgba(255,255,255,.1)") }}><b className="text-sm" style={{ color: on ? ON_DARK : SOFT_DARK, display: "block" }}>{n}</b><span style={{ color: SOFT_DARK, fontSize: 12, lineHeight: 1.4 }}>{d}</span></button>; })}
              </div>
              </>}
            </>;
          })()}
        </div>

        {/* command bar */}
        <div style={{ position: "sticky", bottom: 0, background: "linear-gradient(180deg, rgba(4,5,10,0), rgba(4,5,10,.92) 34%)", borderTop: "1px solid rgba(255,255,255,.07)" }} className="px-5 sm:px-10 py-4">
          <div className="max-w-5xl mx-auto flex items-center gap-2.5 flex-wrap">
            {step > 0 && (
              <button onClick={() => goTo(ORDER[ORDER.indexOf(step) - 1] || 0)} className="in-card"
                style={{ background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.1)", color: "#cfc8b8", borderRadius: 12, padding: "13px 20px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Back</button>
            )}
            <div className="flex-1 min-w-0 hidden sm:block">
              <div style={{ color: DIM_DARK, fontSize: 12, letterSpacing: ".16em" }}>
                {chosenCS.era ? chosenCS.n.toUpperCase() + " · " : ""}{dEra.n.toUpperCase()} · {dEra.hideVillages ? dV.land.toUpperCase() : dV.name.toUpperCase()} · {draft.clan === "__random" ? "BLOOD UNDECIDED" : draft.clan.toUpperCase()}
              </div>
            </div>
            {step < LAST && step > 1 && !canon && <button data-do="rest" onClick={() => goTo(LAST)} style={{ background: "none", border: "none", color: "#cfc8b8", textDecoration: "underline", textUnderlineOffset: 3, fontSize: 12.5, minHeight: 44, padding: "0 2px", cursor: "pointer" }}>Leave the rest to chance</button>}
            {step < LAST ? (
              <button onClick={() => goTo(ORDER[ORDER.indexOf(step) + 1] || LAST)} data-do="next" disabled={step === 4 && !okay} className="in-card"
                style={{ marginLeft: "auto", background: step === 4 && !okay ? "rgba(255,255,255,.08)" : "linear-gradient(140deg," + dSkin.key + "," + dSkin.key2 + ")", color: step === 4 && !okay ? "#cfc8b8" : "#06070c", border: "1px solid " + dSkin.key, borderRadius: 12, padding: "13px clamp(16px, 5vw, 30px)", fontWeight: 800, fontSize: 14, cursor: "pointer", boxShadow: "0 8px 26px " + dSkin.key + "44" }}>
                {step === 4 && !okay ? "Too many points" : "Continue →"}
              </button>
            ) : (
              <button onClick={() => (okay ? begin() : setSetupStep(4))} data-do="begin" className="in-card"
                style={{ marginLeft: "auto", background: "linear-gradient(140deg," + dSkin.key + "," + dSkin.key2 + ")", color: "#06070c", border: "1px solid " + dSkin.key, borderRadius: 12, padding: "13px 34px", fontWeight: 800, fontSize: 15, cursor: "pointer", boxShadow: "0 10px 34px " + dSkin.key + "55" }}>
                Begin life
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
