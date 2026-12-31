/* A technique on a small practice field: where you can aim it, and who is hit. It asks the rules of a real fight (tactics/shapes.js), so it can never say anything else */
import React from "react";
import { covers, inRange, shapeText } from "../tactics/shapes.js";
const flat = (w, h) => ({ w, h, units: [], tiles: Array.from({ length: w * h }, () => ({ k: "g", h: 1 })) }), S = 30;
/* what is worth a picture: it is aimed at somebody or something, and does not fill the whole field */
export const drawable = (m) => !!m && typeof m === "object" && !!m.aim && !(m.aim.a === "one" && m.aim.r === 0) && m.aim.s < 9;
function Field({ aim, label }) {
  const ring = aim.a === "ring", ext = ring ? aim.s : aim.r + (aim.a === "burst" ? aim.s : 0), W = Math.max(5, Math.min(9, ring ? aim.s * 2 + 3 : aim.a === "line" || aim.a === "cone" ? 5 : 7)), H = Math.max(ring ? W : 4, ext + (ring ? aim.s : 1) + 2), b = flat(W, H), me = { x: Math.floor(W / 2), y: ring ? Math.floor(H / 2) : H - 2 }, to = ring ? me : { x: me.x, y: me.y - Math.max(1, aim.r) }, hit = new Set(covers(b, me, to.x, to.y, aim).map((p) => p.join())), kind = aim.on === "friend" ? "is-help" : aim.on === "tile" ? "is-tile" : "is-hit";
  return <figure className="re-f"><svg viewBox={"0 0 " + W * S + " " + H * S} width={W * S} height={H * S} role="img" aria-label={(label ? label + ": " : "") + shapeText(aim)}>
    {b.tiles.map((t, i) => { const x = i % W, y = Math.floor(i / W), h = hit.has(x + "," + y), can = !ring && inRange(b, me, x, y, aim); return <rect key={i} x={x * S + 1} y={y * S + 1} width={S - 2} height={S - 2} rx="2" className={h ? kind : can ? "is-can" : "is-off"} />; })}
    {[...hit].map((k) => { const [x, y] = k.split(",").map(Number); return x === me.x && y === me.y ? null : <path key={k} d={"M" + (x * S + 10) + " " + (y * S + 10) + "l10 10m0 -10l-10 10"} className="re-x" />; })}
    <circle cx={me.x * S + S / 2} cy={me.y * S + S / 2} r="8.500" className="re-me" /></svg>{label ? <figcaption>{label}</figcaption> : null}</figure>;
}
const ONE = (r) => ({ r, a: "one", s: 0, sight: true, on: "foe" });
export function Reach({ s }) {
  const edge = s.how === "always:edge", m = s.how; if (!edge && !drawable(m)) return null; const help = !edge && m.aim.on === "friend", tile = !edge && m.aim.on === "tile", ring = !edge && m.aim.a === "ring";
  return <section className="re" data-reach={s.id}><h4>On the Field</h4><div className="re-row">{edge ? <><Field aim={ONE(1)} label="Without it" /><Field aim={ONE(2)} label="With it" /></> : <Field aim={m.aim} />}
    <div className="re-say"><p>{edge ? "Every blow with your hands or a blade reaches one tile further." : shapeText(m.aim)}</p><ul><li><i className="re-dot" />You</li>{ring ? null : <li><i className="is-can" />{"You can aim here"}</li>}<li><i className={help ? "is-help" : tile ? "is-tile" : "is-hit"} />{help ? "Is helped" : tile ? "Changes" : "Is hit"}</li></ul></div></div></section>;
}
