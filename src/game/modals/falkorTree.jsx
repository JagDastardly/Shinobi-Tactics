/* Falkor's tree: a page that is kept free for him. He has a Hidden Technique and a story of his own, and both come later. Until then the page shows that it is there, and nothing on it can be learned.
   When it opens: his steps go into data/trees.js like everybody else's, and this page shows them on the places of ui/luckTree.js. What a step gives has to be kept in c.falkor */
import React, { useRef } from "react";
import { SERIF, T } from "../core/theme.js";
import { falkorAge } from "../data/worn.js";
import { useMoving } from "../ui/sceneView.jsx";
import { drawFalkor } from "../ui/falkor.js";
import { drawLuckTree } from "../ui/luckTree.js";
import { Modal } from "../ui/pieces.jsx";

/* does somebody know that he is more than a dog? */
export const hasLuckTree = (c) => !!(c && c.falkor && c.falkor.seen);
const Portrait = ({ c, size }) => { const ref = useRef(null), k = falkorAge(c); useMoving(ref, size, size, (g, t) => { g.save(); g.translate(size * 0.48, size * 0.94); drawFalkor(g, size * 0.8, { stage: k, t }); g.restore(); }, [k]); return <canvas ref={ref} aria-hidden style={{ width: size, height: size, display: "block" }} />; };
/* the way to it, beside the wheel */
export function LuckDoor({ c, go }) { return hasLuckTree(c) ? <button type="button" className="tr-luck" data-do="luck-tree" onClick={go} style={{ background: T.panel, border: "1px solid " + T.gold, color: T.text }}><Portrait c={c} size={64} /><span><b style={{ fontFamily: SERIF }}>Falkor</b><i style={{ color: T.soft }}>He has a tree of his own. It is still closed.</i></span></button> : null; }
export function LuckTree({ game }) {
  const { c, accent, setModal } = game, ref = useRef(null), years = Math.max(0, (c.year || 0) - ((c.falkor || {}).y || 0)); useMoving(ref, 620, 820, (g, t, keep) => drawLuckTree(g, 620, 820, t, keep), []);
  return <Modal huge wide title="FALKOR'S TREE" accent={accent} onClose={() => setModal("trees")}>
    <div className="lt-two"><canvas ref={ref} role="img" aria-label="A scroll of dark silk. A dragon winds up on it to a closed gate. Only the end of his tail is in color." data-luck-tree />
      <div className="lt-side"><div className="lt-head"><Portrait c={c} size={132} /><div><h3 style={{ fontFamily: SERIF, color: T.text }}>Falkor</h3><p style={{ color: T.soft }}>{c.falkor.born ? "With you since you were born" : years < 1 ? "With you since this year" : "With your family for " + years + (years === 1 ? " year" : " years")}</p></div></div>
        <p style={{ color: T.text }}>This is the tree of the Luck Dragon. It has eight steps, and at the top there is a gate with a Hidden Technique behind it.</p>
        <p style={{ color: T.text }}>The first pearl shines because he has chosen you. The others are dark, and nothing here can be learned yet.</p>
        <p className="lt-soon" style={{ color: T.gold, borderColor: T.gold }}>The tree opens in a later update, together with a story of his own.</p></div></div>
  </Modal>;
}
