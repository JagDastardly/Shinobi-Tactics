/* Bringing in a file, wherever it is asked for: one life goes to a free place, and a file with everything asks what to do with it.
     const b = useBring(done, slots)   slots: say which one it went into   b.pick() opens the file window, b.view is what has to be on the page */
import React, { useRef, useState } from "react";
import { SERIF, T, onGold } from "../core/theme.js";
import { SLOTS, putInSlot, readSaveText, slotList } from "../core/save.js";
import { addAll, readAll, replaceAll } from "../core/backup.js";
import { joinList } from "../war/greatwars.js";

/* a report that was saved as a file has a life in it, if the player wanted that (core/reportText.js) */
const lifeIn = (txt) => { try { const o = JSON.parse(txt); return o && o.kind === "report" ? (o.life ? JSON.stringify(o.life) : "") : txt; } catch (e) { return txt; } };
const count = (n, w) => n + " " + (n === 1 ? w : w === "life" ? "lives" : w + "s"); const FULL = "There is no room left to save that here. Nothing was changed.";
export function useBring(done, slots) {
  const file = useRef(null), [msg, setMsg] = useState(null), [all, setAll] = useState(null); const say = (t, bad) => setMsg({ t, bad });
  const read = (f) => { if (!f) return; setAll(null); setMsg(null); const r = new FileReader(); r.onerror = () => say("That file could not be opened.", 1); r.onload = () => { const txt = String(r.result), b = readAll(txt); if (b) { setAll(b); return; }
    const v = readSaveText(lifeIn(txt)); if (!v) { say("That file is not from Shinobi Tactics. Nothing was changed.", 1); return; } const free = slotList().find((s) => s.empty); if (!free) { say("All " + SLOTS.length + " places are taken. Delete a life first.", 1); return; }
    if (!putInSlot(free.n, v)) { say(FULL, 1); return; } say(v.c.name + (slots ? " is in slot " + free.n + "." : " is here.")); done && done(); }; r.readAsText(f); };
  const add = () => { const r = addAll(all); setAll(null); say([r.put ? count(r.put, "life") + " added." : "No life was added.", r.had ? count(r.had, "life") + " from the file " + (r.had === 1 ? "is" : "are") + " here already." : "", r.left ? "There was no free place for " + count(r.left, "life") + "." : "", "Legacy points, unlocked clothes and finished clan goals have been added to yours."].filter(Boolean).join(" ")); done && done(); };
  const swap = () => { if (!replaceAll(all)) { setAll(null); say(FULL, 1); return; } window.location.reload(); };
  const here = all ? slotList().filter((s) => !s.empty).length : 0;
  const view = <>
    <input ref={file} type="file" accept=".json,application/json" hidden aria-label="A saved life, or everything" onChange={(e) => { read(e.target.files && e.target.files[0]); e.target.value = ""; }} />
    {msg && <p role="status" className="tm-msg" data-bad={msg.bad ? 1 : undefined} style={{ color: msg.bad ? T.bad : T.good, fontFamily: SERIF }}>{msg.t}</p>}
    {all && <div className="br-box" role="group" aria-label="What to do with this file" style={{ background: T.panel, border: "1px solid " + T.gold, color: T.text }}>
      <b>{count(all.lives.length, "life")} in this file{all.at ? ", saved on " + new Date(all.at).toLocaleDateString() : ""}</b>
      <p style={{ color: T.soft }}>{all.lives.length ? joinList(all.lives.map((x) => x.name + " (" + x.age + ")")) + "." : "It only has legacy points, clothes and options."}</p>
      <div className="br-row"><button data-do="add" onClick={add} style={{ background: T.gold, color: onGold() }}><b>Add to what is here</b><span>Nothing here is replaced</span></button>
        <button data-do="swap" onClick={swap} style={{ border: "1px solid " + T.line, color: T.text }}><b>Replace everything here</b><span>{here ? "The " + (here === 1 ? "life" : here + " lives") + " in this game " + (here === 1 ? "is" : "are") + " deleted" : "There are no lives here yet"}</span></button><button data-do="stop" onClick={() => setAll(null)} style={{ color: T.soft }}>Cancel</button></div></div>}
  </>;
  return { pick: () => file.current && file.current.click(), view };
}
