/* Lives and saves: the slots, a life as a file, and bringing one back */
import React, { useRef, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { vName2 } from "../world/incidents.js";
import { SLOTS, clearSave, downloadSave, loadSave, putInSlot, readSaveText, slotList } from "../core/save.js";
import { Modal, Row } from "../ui/pieces.jsx";

const line = (s) => (s.damaged ? "This one could not be read" : s.empty ? "Nobody has lived here yet"
  : (s.alive ? "Age " + s.age : "Died at " + s.age) + " · " + s.rank + (s.rogue ? "" : ", " + vName2(s.village)) + " · " + s.year + " AH" + (s.gens > 1 ? " · generation " + s.gens : ""));

/* the slots themselves, shared by the Lives screen and character creation */
export function SlotList({ openSlot, newLifeIn, hideActive }) {
  const [ver, setVer] = useState(0);
  const [sure, setSure] = useState(null);
  const [msg, setMsg] = useState(null);
  const file = useRef(null);
  const target = useRef(null);
  const all = slotList();
  const free = all.find((s) => s.empty);
  const bring = (f) => {
    if (!f) return;
    const r = new FileReader();
    r.onerror = () => setMsg({ bad: true, t: "That file could not be opened." });
    r.onload = () => {
      const save = readSaveText(String(r.result));
      if (!save) { setMsg({ bad: true, t: "That file is not a Shinobi Tactics save. Nothing was changed." }); return; }
      const n = target.current || (free && free.n);
      if (!n) { setMsg({ bad: true, t: "Every slot is full. Delete one first." }); return; }
      if (!putInSlot(n, save)) { setMsg({ bad: true, t: "There is no room in this browser's storage for that life. Nothing was changed." }); return; }
      setMsg({ t: save.c.name + " is in slot " + n + "." }); setVer(ver + 1);
    };
    r.readAsText(f);
  };
  return (
    <div className="sl-slots">
      <input ref={file} type="file" accept=".json,application/json" style={{ display: "none" }} aria-label="A saved life"
        onChange={(e) => { bring(e.target.files && e.target.files[0]); e.target.value = ""; }} />
      {msg && <div role="status" style={{ color: msg.bad ? T.bad : T.good, fontFamily: SERIF }} className="text-sm mb-2">{msg.t}</div>}
      {all.filter((s) => !(hideActive && s.active && s.empty)).map((s) => (
        <div key={s.n} className="sl-slot">
          <Row label={"Slot " + s.n + " · " + (s.empty ? "Empty" : s.damaged ? "Damaged" : s.name)} sub={line(s)}
            right={s.active && !hideActive ? "Playing" : s.empty ? "New life" : s.damaged ? "" : "Continue"}
            tone={s.active && !hideActive ? T.gold : s.empty ? T.line : null}
            disabled={(s.active && !hideActive) || s.damaged}
            onClick={() => (s.empty ? newLifeIn(s.n) : openSlot(s.n, loadSave(s.n)))} />
          {!s.empty && !(s.active && !hideActive) && (
            <button className="sl-linkbtn" style={{ color: sure === s.n ? T.bad : T.dim }}
              onClick={() => { if (sure === s.n) { clearSave(s.n); setSure(null); setVer(ver + 1); } else { setSure(s.n); setTimeout(() => setSure((v) => (v === s.n ? null : v)), 4000); } }}>
              {sure === s.n ? "Tap again to delete it for good" : "Delete"}
            </button>
          )}
        </div>
      ))}
      <Row label="Bring in a life from a file" sub={free ? "It goes in slot " + free.n + ". Nothing you have is replaced." : "All " + SLOTS.length + " slots are full. Delete one first."}
        right="Choose file" disabled={!free} onClick={() => { target.current = free.n; file.current.click(); }} />
    </div>
  );
}

export function savesModal(game) {
  const { modal, setModal, accent, c, log, openSlot, newLifeIn, toTitle } = game;
  return (modal === "saves" && (
    <Modal title="LIVES AND SAVES" accent={accent} onClose={() => setModal(null)}>
      <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">
        The game saves after everything you do, in this browser only. Clearing your browser's data erases it, so keep a file of any life you would miss.
      </p>
      <Row label={"Save " + c.name + " as a file"} sub="Opens on any computer or phone that has the game." right="Download" tone={T.gold} onClick={() => downloadSave(c, log)} />
      <Row label="Main menu" sub="All of your lives, side by side." right="Go" onClick={toTitle} />
      <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">YOUR LIVES</div>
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
