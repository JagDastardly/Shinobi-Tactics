/* A scene on screen: the choice, then what came of it */
import { WorkWay } from "./mind.jsx";
import { SceneView } from "../ui/sceneView.jsx";
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { AH } from "../world/calendar.js";
import { sceneOf, answerScene, currentScene, personOf, say, val } from "../systems/scenes.js";
import { relState } from "../life/starts.js";
import { glass } from "../ui/art.jsx";
import { Option, Row, useDialog, Lbl } from "../ui/pieces.jsx";
import { faceFor } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { optionNote, suits } from "../systems/temper.js";
import { ChakraPaper } from "../ui/releaseWheel.jsx";
import { Mug } from "./person.jsx";
import { DecisionPic, picOf, pics } from "../ui/decisionPic.jsx";

/* a note under an answer is made of short pieces, and each of them begins with a capital letter: "The village pays. Likely · 61%" */
const begin = (t) => (typeof t === "string" ? t.replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase()) : t);
/* keeps the keyboard and a screen reader inside whatever is being asked. There is no way out but an answer */
export function Moment({ label, children }) { const ref = useDialog(null); return <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div>; }
export function sceneModal(game) {
  const { c, accent, commit, bt, quest, yearFlash } = game;
  if (!c || c.alive === false || bt || quest || c.dilemma || c.scene || c.investiture || c.eyeAwake || c.chunin || c.raid || c.hit || yearFlash != null) return null;
  const shell = (kids, wide) => (
    <Moment label="A moment"><div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sl-scene" style={{ background: T.bg + "ee" }}>
      <div style={{ ...glass(accent), maxWidth: wide || 580, width: "100%", maxHeight: "94dvh", overflowY: "auto", background: "linear-gradient(170deg," + T.panel2 + "," + T.ink + ")" }} className="p-5 sl-rise" >{kids}</div>
    </div></Moment>
  );
  if (c.sceneOut) {
    return shell(
      <>
        <Lbl c={accent}>{String(c.sceneOut.t)}</Lbl>
        {c.sceneOut.did && <p style={{ color: T.dim, fontSize: 13.5 }} className="mb-2">You chose: {String(c.sceneOut.did).replace(/[.]$/, "")}</p>}{c.sceneOut.lines.map((l, i) => <p key={i} style={{ fontFamily: SERIF, fontSize: 16, lineHeight: 1.5, color: l.k === "b" ? T.bad : l.k === "e" ? T.epic : l.k === "g" ? T.good : T.text }} className="mb-3">{l.txt}</p>)}
        <Row label={c.fightCall ? "To the fight" : "Continue"} onClick={() => { const call = c.feudCall, fc = c.fightCall; commit((c2) => { c2.sceneOut = null; c2.feudCall = null; c2.fightCall = null; }); if (fc) setTimeout(() => game.startBattle(fc.key, fc.ctx, fc.adv, fc.text, fc.forced), 0); else if (call) setTimeout(() => game.feudDo(call.act, call.fam), 0); }} tone={accent} />
      </>
    );
  }
  const s = currentScene(c);
  if (!s) return null;
  const d = sceneOf(s.k); const p = personOf(c, s.name);
  const bond = p && (p.rel !== undefined ? p.rel : p.bond), faces = (d.faces ? d.faces(c, s).filter((n, i, l) => n && l.indexOf(n) === i).map((n) => (typeof n === "string" ? personOf(c, n) : personOf(c, n.n) || { name: n.n, new: n })) : [p]).filter(Boolean).slice(0, 3);
  const show = pics.get(), pic = !d.scene && !d.pic ? picOf(c, s, p) : null;
  return shell(
    <>
      {pic && <div className="sc-band"><DecisionPic c={c} pic={pic} label={String(val(d.t, c, s, p) || "")} /></div>}
      {d.scene && show !== "none" && <div className="mb-3"><SceneView c={c} scene={val(d.scene, c, s, p)} host={c.village} team={d.team ? d.team(c) : (c.team || []).filter((t) => t.alive !== false).slice(0, 2)} rivals={{ v: c.village, names: s.pn ? [{ n: s.pn, g: s.g }] : [] }} seed={(s.y || 0) + String(s.k).length} label={val(d.t, c, s, p)} /></div>}
      <div className="flex items-center gap-3 mb-3">
        {!pic && faces.map((q) => <span key={q.name} aria-hidden className="sc-face" style={{ border: "1px solid " + accent, filter: q.alive === false ? "grayscale(.85)" : undefined }}>{q.new ? <Mug c={c} n={q.name} h={q.new} size={64} /> : <Figure look={faceFor(c, q)} w={64} h={70} crop="bust" still />}</span>)}
        <div className="min-w-0">
          <div style={{ color: accent, letterSpacing: ".18em", fontSize: 12 }} className="font-bold">{val(d.head, c, s, p) || "A MOMENT"} · {AH(c.year)}</div>
          {p && <div style={{ color: T.dim, fontSize: 12.5 }}>{p.name}{p.f && p.mind ? " · Trust " + Math.round(p.rel || 0) + " · Respect " + Math.round(p.f.r) : bond !== undefined ? " · " + relState(bond).n : ""}</div>}
        </div>
      </div>
      <div className={d.pic === "paper" ? "sc-pic" : undefined}>{d.pic === "mind" && (c.mind || {}).work && <WorkWay c={c} />}{d.pic === "paper" && <ChakraPaper nats={c.inborn || []} h={190} />}<div><h2 style={{ fontFamily: SERIF, fontSize: 25, lineHeight: 1.12 }} className="font-bold mb-2">{say(d.t, c, s, p)}</h2>
      <p style={{ fontFamily: SERIF, color: T.soft, lineHeight: 1.55, fontSize: 15.5 }} className="mb-4">{say(d.d, c, s, p)}</p></div></div>
      {val(d.a, c, s, p).map((o, i) => {
        if (!suits(c, o)) return null;
        const go = () => commit((c2, L2) => answerScene(c2, L2, s, i));
        const can = o.can == null || !!val(o.can, c, s, p);
        return <Option key={i} note={optionNote(c, o)} label={say(o.t, c, s, p)} sub={begin(say(o.s, c, s, p))} disabled={!can} onClick={() => (o.breaks ? game.guard(o.breaks, go) : go())} />;
      })}
    </>, d.scene && show !== "none" ? 860 : pic ? 640 : 580
  );
}
