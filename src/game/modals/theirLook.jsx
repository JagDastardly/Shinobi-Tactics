/* How somebody else looks. The same wardrobe as for yourself, and all of it is open: it is only a picture, and changes nothing about who they are */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { UNLOCKS, mend, shave } from "../data/looks.js";
import { keepEverywhere, ownFace } from "../core/faces.js";
import { everybody } from "../systems/people.js";
import { firstName } from "../core/text.js";
import { ON } from "../ui/art.jsx";
import { Modal } from "../ui/pieces.jsx";
import { Studio } from "../screens/creator.jsx";
import { faceOf } from "./person.jsx";
const bare = (l) => { const { kid, band, slash, stance, shown, fight, ...r } = mend(l); void kid; void band; void slash; void stance; void shown; void fight; return r; };
function Theirs({ game }) {
  const { c, commit, setModal, accent, motion, inspect } = game, n = (inspect || {}).n, x = everybody(c)[n], face = x && faceOf(c, x), [was] = useState(() => (face ? bare(face) : null)), [l, setL] = useState(was), [ever, setEver] = useState(true), back = () => setModal("inspect"); if (!x || !was) return null;
  const F = firstName(n), same = JSON.stringify(l) === JSON.stringify(was), g = x.g || "m", own = !!ownFace(x.id, n), save = (look) => { if (x.id) keepEverywhere(x.id, ever ? look : null); commit((d) => { const f = { ...(d.faces || {}) }; if (look && !(x.id && ever)) f[n] = look; else delete f[n]; d.faces = f; }); back(); };
  return <Modal huge title="HOW THEY LOOK" accent={accent} onClose={back}><p style={{ color: T.soft, fontFamily: SERIF, fontSize: 15.5, margin: "0 0 10px" }}>This is {n}. You decide how {F} looks in your game. It is only the picture: nothing else about {F} changes, and {F} still gets older.</p>
    <Studio art={c.art || 1} vid={x.vid || c.village} look={l} onChange={(q) => { const { shown: s, ...r } = q; void s; setL(shave(r, { gender: g })); }} c={c} clan={x.clan} got={Object.keys(UNLOCKS).filter((k) => !UNLOCKS[k].clan || UNLOCKS[k].clan === x.clan)} gender={g} age={x.age || 30} still={motion === "reduced"} accent={accent}
      save={<button type="button" className="lk-save" data-do="their-save" disabled={same} onClick={() => save(l)} style={{ background: same ? T.panel2 : accent, color: same ? T.soft : ON() }}>{same ? "No changes" : "Save"}</button>} />
    {x.id && <label className="lk-dye" style={{ color: T.text }}><input type="checkbox" data-do="their-ever" checked={ever} onChange={(e) => setEver(e.target.checked)} /> {F} looks like this in every life, and not only in this one</label>}
    {own && <div className="ch-acts"><button type="button" className="ch-b" data-do="their-reset" onClick={() => save(null)} style={{ border: "1px solid " + T.line, color: T.text }}>As {F} Looked Before</button></div>}
  </Modal>;
}
export function theirLookModal(game) { return game.modal === "theirlook" && game.c ? <Theirs game={game} /> : null; }
