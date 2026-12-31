/* What somebody remembers, over the picture of today: first it is everything one sees, brown and a little faded, and then it becomes a small photograph in the corner. Whoever presses it sees it again.
     <PastView year label>the picture of what was</PastView>
   With Reduced motion it is the small photograph from the beginning. The picture itself is an ordinary one, drawn as the life was then (core/backThen.js) */
import React, { useEffect, useState } from "react";
import { still } from "./sceneView.jsx";
const FULL = 5600;
export function PastView({ year, label, children }) {
  const calm = still(), [open, setOpen] = useState(!calm), [n, setN] = useState(0);
  useEffect(() => { if (!open || calm) return undefined; const id = setTimeout(() => setOpen(false), FULL); return () => clearTimeout(id); }, [open, n]); // eslint-disable-line
  return <button type="button" className={"pv" + (open ? " pv-open" : "") + (calm ? " pv-calm" : "")} data-past={year} aria-label={(open ? "Back to today: " : "See the memory again: ") + label} title={open ? "" : "See it again"} onClick={() => { setN(n + 1); setOpen(!open); }}>
    <span className="pv-in" key={n}>{children}</span><i className="pv-old" aria-hidden /><b className="pv-y">{year}</b>
  </button>;
}
