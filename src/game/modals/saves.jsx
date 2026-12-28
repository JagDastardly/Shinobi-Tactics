/* Lives and saves: the slots, a life as a file, and bringing one back */
import React, { useState } from "react";
import { T } from "../core/theme.js";
import { vName2 } from "../world/incidents.js";
import { SLOTS, clearSave, downloadSave, loadSave, slotList } from "../core/save.js";
import { downloadAll, launcher } from "../core/backup.js";
import { useBring } from "../ui/bring.jsx";
import { Modal, Row, Lbl, useSure } from "../ui/pieces.jsx";

const line = (s) => (s.damaged ? "This one could not be read" : s.empty ? "Nobody has lived here yet"
  : (s.alive ? "Age " + s.age : "Died at " + s.age) + " · " + s.rank + (s.rogue ? "" : ", " + vName2(s.village)) + " · " + s.year + " AH" + (s.gens > 1 ? " · generation " + s.gens : ""));

/* the slots themselves, shared by the Lives screen and character creation */
export function SlotList({ openSlot, newLifeIn, hideActive }) {
  const [ver, setVer] = useState(0);
  const [sure, press] = useSure();
  const file = useBring(() => setVer((v) => v + 1), true);
  const all = slotList();
  const free = all.find((s) => s.empty);
  return (
    <div className="sl-slots">
      {file.view}
      {all.filter((s) => !(hideActive && s.active && s.empty)).map((s) => (
        <div key={s.n} className="sl-slot">
          <Row label={"Slot " + s.n + " · " + (s.empty ? "Empty" : s.damaged ? "Damaged" : s.name)} sub={line(s)}
            right={s.active && !hideActive ? "Playing" : s.empty ? "New life" : s.damaged ? "" : "Continue"}
            tone={s.active && !hideActive ? T.gold : s.empty ? T.line : null}
            disabled={(s.active && !hideActive) || s.damaged}
            onClick={() => (s.empty ? newLifeIn(s.n) : openSlot(s.n, loadSave(s.n)))} />
          {!s.empty && !(s.active && !hideActive) && (
            <button className="sl-linkbtn" style={{ color: sure === s.n ? T.bad : T.dim }}
              onClick={press(s.n, () => { clearSave(s.n); setVer(ver + 1); })}>
              {sure === s.n ? "Tap again to delete it for good" : "Delete"}
            </button>
          )}
        </div>
      ))}
      <Row label="Bring in a file" sub={"One life, or everything. " + (free ? "A life goes in slot " + free.n + "." : "All " + SLOTS.length + " slots are full.") + " You are asked before anything is replaced."} right="Choose file" onClick={file.pick} />
    </div>
  );
}

export function savesModal(game) {
  const { modal, setModal, accent, c, log, openSlot, newLifeIn, toTitle } = game;
  return (modal === "saves" && (
    <Modal title="LIVES AND SAVES" accent={accent} onClose={() => setModal(null)}>
      <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">
        {launcher() ? "The game saves after everything you do, as files on this computer." : "The game saves after everything you do, in this browser only. Clearing your browser's data erases it, so keep a file of what you would miss."}
      </p>
      <Row label={"Save " + c.name + " as a file"} sub="Opens on any computer or phone that has the game." right="Download" tone={T.gold} onClick={() => downloadSave(c, log)} />
      <Row label="Save everything as a file" sub="All of your lives, legacy points, clothes and options, in one file." right="Download" onClick={downloadAll} />
      <Row label="Main menu" sub="All of your lives, side by side." right="Go" onClick={toTitle} />
      <Lbl>Your Lives</Lbl>
      <SlotList openSlot={openSlot} newLifeIn={newLifeIn} />
    </Modal>
  ));
}

export function saveBanner(game) {
  const { saveTrouble, setSaveTrouble, setModal, c } = game;
  if (!saveTrouble) return null;
  return (
    <div role="alert" className="sl-save-banner" style={{ background: T.panel2, border: "1px solid " + T.bad, color: T.text }}>
      <span>{saveTrouble.t}</span>
      <span className="sl-save-banner-b">
        {c && <button onClick={() => setModal("saves")} style={{ color: T.gold }}>Lives and saves</button>}
        <button onClick={() => setSaveTrouble(null)} style={{ color: T.soft }}>Dismiss</button>
      </span>
    </div>
  );
}
