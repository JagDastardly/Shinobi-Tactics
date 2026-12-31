/* Appearance: a haircut, other clothes, and whether to do anything about the gray */
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { P } from "../core/helpers.js";
import { describe, earned, shave, lookFor, mend, noteEarned, ownBeard } from "../data/looks.js";
import { Studio } from "../screens/creator.jsx";
import { Modal } from "../ui/pieces.jsx";
import { ON } from "../ui/art.jsx";
import { lookOfLife } from "../ui/figures.js";
import { setArt } from "../core/home.js";
import { TECH, YOUNGEST, canHide, hides } from "../core/youth.js";
import { hasPlate } from "../core/cut.js";
import { lines, plainLines } from "../data/forms.js";
import { EYE_NAMES, canRest, eyesOf } from "../ui/eyeArt.js";

function Mirror({ game }) {
  const { c, commit, setModal, accent, motion } = game; useState(() => { noteEarned(c); return 0; }); const was = lookFor(c); const [l, setL] = useState(was); const [dye, setDye] = useState(!!was.dye); const [asking, setAsking] = useState(false); useEffect(() => { setL(lookFor(c)); }, [c.name]);
  /* a new scratch, made by hand (modals/cut.jsx): the plate is not whole anymore, whatever was chosen here before */ const cutNow = JSON.stringify(c.cut || 0), cutWas = useRef(cutNow); useEffect(() => { if (cutWas.current === cutNow) return; cutWas.current = cutNow; setL(({ scratch, ...r }) => { void scratch; return r; }); }, [cutNow]);
  const same = JSON.stringify(mend(l)) === JSON.stringify(mend(was)) && dye === !!was.dye; const next = { ...l, dye: dye || undefined }; const shown = lookOfLife({ ...c, look: next });
  const done = () => { commit((x, L) => { const b = lookFor(x); const n = { ...mend(shave(l, { gender: x.gender })), born: b.born || b.hairC, dye: dye || l.hairC !== b.hairC || undefined }; const cut = ["hairF", "hairB", "hairC", "hairM", "beard"].some((k) => n[k] !== b[k]); x.look = n.beard !== b.beard ? ownBeard(n) : n; P(L, cut ? "You sat down in the barber's chair and got up somebody slightly different." : "You bought new clothes, and spent a day getting used to them.", "n"); }); setModal(null); };
  return (
    <Modal wide title="APPEARANCE" accent={accent} onClose={() => (same ? setModal(null) : asking ? setAsking(false) : setAsking(true))}>
      {asking && !same && <div className="lk-ask" role="alertdialog" aria-label="Unsaved changes" style={{ background: T.panel2, border: "1px solid " + accent, color: T.text }}><b style={{ fontFamily: SERIF }}>You have not saved this look</b><span><button data-do="wear-ask" onClick={done} style={{ background: accent, color: ON() }}>Save and close</button><button data-do="wear-drop" onClick={() => setModal(null)} style={{ border: "1px solid " + T.line }}>Leave without saving</button><button onClick={() => setAsking(false)} style={{ border: "1px solid " + T.line }}>Keep looking</button></span></div>}
      <p style={{ color: T.soft, fontFamily: SERIF, fontSize: 14, marginBottom: 10 }}>{describe(shown)}{(c.lineage || []).length > 0 ? " Your coloring came from your parents. The rest is up to you." : ""}</p>
      {(() => { /* the switch shows the eye as it is now: one, two or three tomoe, or the pattern of a Mangekyo */
        const rests = canRest(c), now = eyesOf({ ...c, look: { ...l, eyesOn: true, eyesOff: undefined } }), stuck = !rests && c.eye && c.eye.t === "Sharingan" && (c.eye.lv > 0 || c.eye.rinnegan); if (!now || (!rests && !stuck)) return null; const n = now.k === "sharingan" ? "Sharingan, " + ["", "one tomoe", "two tomoe", "three tomoe"][now.n] : EYE_NAMES[now.k];
        return <label className="lk-dye" style={{ color: T.text }}><input type="checkbox" data-do="eyes" checked={rests ? !!l.eyesOn : !l.eyesOff} onChange={(e) => setL({ ...l, ...(rests ? { eyesOn: e.target.checked || undefined, eyesOff: undefined } : { eyesOff: e.target.checked ? undefined : true }) })} /> {rests ? "Show my eyes when they are active (" + n + "). In a fight they open with the first technique that needs them" : "Show the eye that you were given (" + n + "). You cannot close it in a fight"}</label>; })()}
      {canHide(c) && <div className="lk-dye is-row" style={{ color: T.text, flexWrap: "wrap", gap: 10 }}><label><input type="checkbox" data-do="youth" checked={!!(c.youth && c.youth.on)} onChange={(e) => { const on = e.target.checked; commit((x) => { x.youth = { as: Math.min(x.age - 1, 25), ...(x.youth || {}), on }; }); }} /> Use {TECH} to look younger than I am. It takes a little of my chakra in every fight, and it breaks when I am badly hurt</label>{c.youth && c.youth.on && <label>I look <input type="range" data-do="youth-as" min={YOUNGEST} max={c.age - 1} value={Math.min(c.youth.as || 25, c.age - 1)} onChange={(e) => { const as = +e.target.value; commit((x) => { x.youth = { ...x.youth, as }; }); }} aria-label="How old you look" /> {Math.min(c.youth.as || 25, c.age - 1)}{hides(c) ? "" : ". You are too badly hurt to keep it up at the moment"}</label>}</div>}
      {(c.art || 1) < 3 && <label className="lk-dye" style={{ color: T.text }}><input type="checkbox" data-do="art" checked={(c.art || 1) >= 2} onChange={(e) => { const n = e.target.checked ? 2 : 1; commit((x) => { setArt(x, n); }); setL(n >= 2 ? lines(l, c.gender) : plainLines(l)); }} /> Draw everybody in this life in the style of Update 22. You can go back at any time</label>}
      <Studio rescratch={c.rogue && hasPlate(c) ? () => game.setCut({ mode: "again" }) : null} art={c.art || 1} vid={(c.cult || {}).vid || c.village} look={{ ...l, shown }} onChange={(n) => { const { shown: s, ...r } = n; void s; setL(r); }} mirror c={c} got={earned(c)} save={<button className="lk-save" data-do="wear" disabled={same} onClick={done} style={{ background: same ? T.panel2 : accent, color: same ? T.soft : ON() }}>{same ? "No changes" : "Save"}</button>} accent={accent} gender={c.gender} age={c.age} heir={(c.lineage || []).length > 0} still={motion === "reduced"} />
      {c.age >= (l.grows ? l.grows.g : 45) && <label className="lk-dye" style={{ color: T.text }}><input type="checkbox" checked={dye} onChange={(e) => setDye(e.target.checked)} /> Keep the gray out of my hair</label>}
    </Modal>
  );
}
export function mirrorModal(game) { return game.modal === "mirror" && game.c ? <Mirror game={game} /> : null; }
