/* Somebody in the middle, and threads to the people they are tied to. The color and the kind of thread say what it is: a red one for love, a torn one for a grudge, one that ends in the air for somebody who is lost.
   There are never more than ten faces at once. In a long life there are many more people than that, so everybody belongs to a group, the first ten are those who say the most, and the others are one press away
     circle: what circleOf in systems/people.js returns    faceOf(n): how somebody looks    on, setOn: which group is shown, "" for all of them */
import { whenWord } from "../data/callings.js";
import React, { useState } from "react";
import { SERIF, T, THEME } from "../core/theme.js";
import { CIRCLES, firstOf } from "../systems/people.js";
import { Figure } from "./look.jsx";
import { firstName } from "../core/text.js";

/* the same colors for a dark page and for paper */
const TONE = { love: ["#e0728f", "#a2355a"], squad: ["#7fa6d6", "#2d5c90"], family: ["#c9b48a", "#7b5d26"] };
export const toneOf = (g) => (TONE[g] ? TONE[g][THEME.light ? 1 : 0] : { friends: T.good, odds: T.bad, owed: T.gold }[g] || T.soft);
const F = (n) => firstName(n || ""), W = 540, H = 326, X = [54, 190, 350, 486], Y = [36, 146, 254], MID = 270, CY = 142;
/* where they sit, for every number of them. No name may lie on a face, and nobody sits above the one in the middle, because the thread would be hidden behind the name */
const row = (y) => X.map((x) => [x, y]), SPOTS = { 1: [[486, 146]], 2: [[54, 146], [486, 146]], 3: [[82, 70], [458, 70], [MID, 258]], 4: [[82, 60], [458, 60], [82, 230], [458, 230]], 5: [[82, 48], [458, 48], [82, 200], [458, 200], [MID, 262]], 6: [54, 486].flatMap((x) => Y.map((y) => [x, y])) };
SPOTS[7] = SPOTS[6].concat([[MID, 262]]); SPOTS[8] = row(Y[0]).concat(row(Y[2])); SPOTS[9] = row(Y[0]).concat([[54, Y[1]], [486, Y[1]], [54, Y[2]], [MID, 262], [486, Y[2]]]); SPOTS[10] = row(Y[0]).concat([[54, Y[1]], [486, Y[1]]], row(Y[2]));
/* once around, from the top left, so that people of one group sit next to each other */
Object.keys(SPOTS).forEach((k) => { const a = ([x, y]) => (Math.atan2(y - CY, x - MID) + Math.PI * 2 + 2.75) % (Math.PI * 2); SPOTS[k].sort((p, q) => a(p) - a(q)); });
const ORDER = CIRCLES.map((q) => q[0]);
/* a line may run behind a name: the ground around the letters keeps it readable */
const HALO = () => ["0 0 2px", "0 0 2px", "0 0 3px", "0 0 4px", "1px 1px 1px", "-1px -1px 1px"].map((q) => q + " " + T.ink).join(", ");
export function WebPic({ me, circle, faceOf, onGo, name, on, setOn }) {
  const [hot, setHot] = useState(null), [page, setPage] = useState(0), size = circle.more ? 9 : 10, all0 = on ? circle.l.filter((q) => q.g === on) : firstOf(circle.l, size), pages = Math.max(1, Math.ceil(all0.length / size)), at0 = Math.min(page, pages - 1), left = all0.length - (at0 + 1) * size;
  const now = all0.slice(at0 * size, (at0 + 1) * size).slice().sort((a, b) => ORDER.indexOf(a.g) - ORDER.indexOf(b.g) || b.w - a.w), all = circle.more && !on && !at0 ? now.concat([{ q: 1, n: "?", g: "x" }]) : now, at = SPOTS[all.length] || [], h = hot !== null ? all[hot] : null, go = (k) => { setOn(k); setPage(0); setHot(null); };
  const thread = (i) => { const [x, y] = at[i], n = all[i], col = n.q ? T.dim : toneOf(n.g), dx = x - MID, dy = y - CY, bend = (i % 2 ? 1 : -1) * 14, len = Math.hypot(dx, dy) || 1, mx = MID + dx * 0.52 - (dy / len) * bend, my = CY + dy * 0.52 + (dx / len) * bend + 6, lit = hot === i, p = "M" + MID + " " + CY + " Q" + mx + " " + my + " " + x + " " + y, w = lit ? 4 : 2.4;
    return <g key={i} style={{ opacity: hot === null || lit ? 1 : 0.28, transition: "opacity .15s" }}>
      <path d={p} fill="none" stroke="#000" strokeOpacity={THEME.light ? 0.14 : 0.35} strokeWidth={w + 2} transform="translate(1.5 2.5)" />
      <path d={p} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={n.q ? "2 9" : n.g === "odds" ? "13 7 3 7" : n.g === "lost" ? "60 26 400" : n.g === "owed" ? "7 6" : undefined} />
      {n.g === "love" && <g transform={"translate(" + (mx * 0.5 + (MID + x) * 0.25) + " " + (my * 0.5 + (CY + y) * 0.25) + ")"} fill={col}><circle r="4.4" /><path d="M-3 0C-14-11-16 4-3 1Zm6 0C14-11 16 4 3 1Z" /></g>}
    </g>; };
  return <figure className="wb" data-web={circle.l.length} data-shown={all.length} aria-label={"The people " + name + " is tied to"}>
    {circle.l.length > 5 && circle.groups.length > 1 && <div role="group" aria-label="Who to show" className="wb-g">{[["", "All", circle.l.length]].concat(circle.groups).map(([k, t, n]) => <button key={k || "all"} type="button" data-circle={k || "all"} aria-pressed={on === k} onClick={() => go(k)} style={{ color: on === k ? T.text : T.soft, borderColor: on === k ? (k ? toneOf(k) : T.gold) : T.line, background: on === k ? (k ? toneOf(k) : T.gold) + "2b" : "transparent" }}>{k && <i aria-hidden style={{ background: toneOf(k) }} />}{t} <span style={{ color: T.dim }}>{n}</span></button>)}</div>}
    <div className="wb-in" style={{ aspectRatio: W + "/" + H }}>
      <svg viewBox={"0 0 " + W + " " + H} preserveAspectRatio="none" aria-hidden>{all.map((_, i) => thread(i))}</svg>
      <span className="wb-me" style={{ left: "50%", top: (CY / H) * 100 + "%", borderColor: T.gold, background: T.panel2 }}>{me && <Figure look={me} w={92} h={98} crop="bust" still />}</span>
      {all.map((n, i) => { const [x, y] = at[i], col = n.q ? T.dim : toneOf(n.g), set = () => setHot(i), off = () => setHot(null), l = n.q ? null : faceOf(n.n); return <button type="button" key={n.n} className="wb-n" data-tie={n.n} data-kind={n.g} disabled={!!n.q} onClick={() => !n.q && onGo(n.n)} onMouseEnter={set} onMouseLeave={off} onFocus={set} onBlur={off} style={{ left: (x / W) * 100 + "%", top: (y / H) * 100 + "%", color: T.text }}>
        <span className="wb-f" style={{ borderColor: col, borderStyle: n.q || n.g === "lost" ? "dashed" : "solid", background: T.panel2, filter: n.dead ? "grayscale(.9)" : undefined }}>{n.q ? <em style={{ fontFamily: SERIF, color: T.dim }}>?</em> : l ? <Figure look={l} w={56} h={60} crop="bust" still /> : null}</span>
        <b style={{ textShadow: HALO() }}>{n.q ? circle.more + " more" : F(n.n)}</b><i style={{ color: col, textShadow: HALO(), background: T.ink + "d8" }}>{n.q ? "Not known to you" : n.as}</i></button>; })}
    </div>
    <figcaption style={{ color: h ? T.text : T.dim }}><span>{h ? (h.q ? "There is more between " + name + " and others than you know. Get closer, or ask." : h.n + ": " + h.as.charAt(0).toLowerCase() + h.as.slice(1) + whenWord(h.k, h.y) + (h.why ? ". " + h.why : "") + ".") : all.length ? "Point at a face to see what ties them together. Press it to go there." : "You do not know of anybody who is close to " + name + "."}</span>{pages > 1 && <button type="button" className="v13-link" data-do="web-next" onClick={() => { setPage(at0 + 1 < pages ? at0 + 1 : 0); setHot(null); }} style={{ color: T.gold }}>{left > 0 ? "Next " + Math.min(left, size) : "Back to the first"}</button>}</figcaption>
  </figure>;
}
