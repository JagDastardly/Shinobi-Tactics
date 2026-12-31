/* Music for the large moments. It listens to the pictures (ui/cue.js), and begins, follows and ends with them.
   To take it out: the line in addons.js. How it is made: docs/SOUND.md */
import React from "react";
import { provide } from "../systems/registry.js";
import { listenIn } from "../ui/cue.js";
import { scoreOf } from "./choose.js";
import { play } from "./player.js";

const KEY = "shinobiLife.music.v1", LOUD = [0, 0.22, 0.42, 0.7];
export const MUSIC_LEVELS = ["Off", "Quiet", "Normal", "Louder"];
let level = (() => { try { const v = JSON.parse(localStorage.getItem(KEY)); return typeof v === "number" && v >= 0 && v <= 3 ? v : 2; } catch (e) { return 2; } })();
let now = null; /* { keep, piece, seen, sig } */
export const musicLevel = () => level;
export function setMusic(n) { level = Math.max(0, Math.min(3, Math.round(n) || 0)); try { localStorage.setItem(KEY, String(level)); } catch (e) { /* for this visit only */ } if (now && now.piece) { if (level) now.piece.volume(LOUD[level]); else quiet(0.3); } }
export function quiet(s) { if (now && now.piece) now.piece.stop(s); now = null; }
export const partsOf = (o) => ({ ...o, ...(o.tune || {}) });
const clock = () => performance.now();

listenIn((o, keep) => {
  const t = o.t || 0; if (now && now.keep === keep) { now.seen = clock(); return; }
  if (!level || t > 1.2) return; /* somebody looks at the end of a film: there is nothing to begin anymore */
  if (now && clock() - now.seen < 300 && now.o && now.o === o.tune && now.cut === o.cut) { now.keep = keep; now.seen = clock(); return; } /* the window has another size now */
  quiet(0.35); const S = scoreOf(partsOf(o)); if (!S) return; now = { keep, cut: o.cut, o: o.tune, seen: clock(), piece: play(S, { at: t, volume: LOUD[level] }) };
});
/* the picture is gone: the music goes as well, without a cut */
if (typeof window !== "undefined") window.setInterval(() => { if (now && clock() - now.seen > 500) quiet(0.9); }, 250);

provide("musicChoice", (Choice, Lbl) => <MusicChoice key="music" Choice={Choice} Lbl={Lbl} />);
function MusicChoice({ Choice, Lbl }) { const [n, set] = React.useState(level); return <><Lbl>Music in Cutscenes</Lbl>{MUSIC_LEVELS.map((l, i) => <Choice key={l} label={l} sub={["Cutscenes have no music.", "It stays in the background.", "It grows with the picture. There is one kind for a fight, and one for grief.", "As loud as in a theater."][i]} on={n === i} onClick={() => { setMusic(i); set(i); }} />)}</>; }
