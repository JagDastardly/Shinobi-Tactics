/* Appearance: a haircut, other clothes, and whether to do anything about the grey */
import React, { useEffect, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { P } from "../core/helpers.js";
import { describe, earned, shave, lookFor, mend, noteEarned } from "../data/looks.js";
import { Studio } from "../screens/creator.jsx";
import { Modal } from "../ui/pieces.jsx";
import { ON } from "../ui/art.jsx";
import { lookOfLife } from "../ui/figures.js";

function Mirror({ game }) {
  const { c, commit, setModal, accent, motion } = game; useState(() => { noteEarned(c); return 0; }); const was = lookFor(c); const [l, setL] = useState(was); const [dye, setDye] = useState(!!was.dye); const [asking, setAsking] = useState(false); useEffect(() => { setL(lookFor(c)); }, [c.name]);
  const same = JSON.stringify(mend(l)) === JSON.stringify(mend(was)) && dye === !!was.dye; const next = { ...l, dye: dye || undefined }; const shown = lookOfLife({ ...c, look: next });
  const done = () => { commit((x, L) => { const b = lookFor(x); const n = { ...mend(shave(l, { gender: x.gender })), born: b.born || b.hairC, dye: dye || l.hairC !== b.hairC || undefined }; const cut = ["hairF", "hairB", "hairC", "hairM", "beard"].some((k) => n[k] !== b[k]); x.look = n; P(L, cut ? "You sat down in the barber's chair and got up somebody slightly different." : "You bought new clothes, and spent a day getting used to them.", "n"); }); setModal(null); };
  return (
    <Modal wide title="APPEARANCE" accent={accent} onClose={() => (same ? setModal(null) : asking ? setAsking(false) : setAsking(true))}>
      {asking && !same && <div className="lk-ask" role="alertdialog" aria-label="Unsaved changes" style={{ background: T.panel2, border: "1px solid " + accent, color: T.text }}><b style={{ fontFamily: SERIF }}>You have not saved this look</b><span><button data-do="wear-ask" onClick={done} style={{ background: accent, color: ON() }}>Save and close</button><button data-do="wear-drop" onClick={() => setModal(null)} style={{ border: "1px solid " + T.line }}>Leave without saving</button><button onClick={() => setAsking(false)} style={{ border: "1px solid " + T.line }}>Keep looking</button></span></div>}
      <p style={{ color: T.soft, fontFamily: SERIF, fontSize: 14, marginBottom: 10 }}>{describe(shown)}{(c.lineage || []).length > 0 ? " Your colouring came from your parents. The rest is up to you." : ""}</p>
      <Studio look={{ ...l, shown }} onChange={(n) => { const { shown: s, ...r } = n; void s; setL(r); }} mirror c={c} got={earned(c)} save={<button className="lk-save" data-do="wear" disabled={same} onClick={done} style={{ background: same ? T.panel2 : accent, color: same ? T.soft : ON() }}>{same ? "No changes" : "Save"}</button>} accent={accent} gender={c.gender} age={c.age} heir={(c.lineage || []).length > 0} still={motion === "reduced"} />
      {c.age >= 45 && <label className="lk-dye" style={{ color: T.text }}><input type="checkbox" checked={dye} onChange={(e) => setDye(e.target.checked)} /> Keep the grey out of my hair</label>}
      {c.eye && c.eye.t === "Sharingan" && (c.eye.lv > 0 || c.eye.rinnegan) && <label className="lk-dye" style={{ color: T.text }}><input type="checkbox" checked={!l.eyesOff} onChange={(e) => setL({ ...l, eyesOff: e.target.checked ? undefined : true })} /> Keep my eyes open. In a fight they always are</label>}
    </Modal>
  );
}
export function mirrorModal(game) { return game.modal === "mirror" && game.c ? <Mirror game={game} /> : null; }
