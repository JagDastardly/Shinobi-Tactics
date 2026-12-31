/* Your room: a large picture of it with its five places, and beside it what can stand there. The rules are systems/room.js, the things data/furniture.js, and the pictures ui/furniture.js */
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { money } from "../core/helpers.js";
import { early } from "../core/oldwords.js";
import { builtOf } from "../core/building.js";
import { FURNITURE, SPOTS, VISITORS } from "../data/furniture.js";
import { VILLAGES } from "../data/villages.js";
import { buy, canBuy, here, howOf, landOf, livesAt, local, owned, priceOfThing, put, sell, spotsFor, takeAway, thingsIn } from "../systems/room.js";
import { drawThing } from "../ui/furniture.js";
import { scissors } from "../ui/paper.js";
import { useLost } from "../ui/canvases.js";
import { TownPicture } from "../ui/places.jsx";
import { Crest, ON } from "../ui/art.jsx";
import { Modal } from "../ui/pieces.jsx";

export function roomModal(game) { return game.modal === "room" && game.c ? <Room game={game} /> : null; }
/* one thing by itself, for the list */
export function ThingPicture({ id, size }) {
  const ref = useRef(null), lost = useLost(), s = size || 74; useEffect(() => { const cv = ref.current; if (!cv) return; const z = Math.min(2, window.devicePixelRatio || 1); cv.width = s * z; cv.height = s * z; const g = cv.getContext("2d"); g.setTransform(z, 0, 0, z, 0, 0); const f = FURNITURE[id], C = scissors(g, s * 4, { edge: 0.6 }); drawThing(C, g, f.art, s / 2, f.at === "floor" ? s * 0.94 : f.at === "rug" ? s * 0.56 : s * 0.16, s * (f.at === "rug" ? 0.42 : f.at === "floor" ? 0.6 : 0.62)); }, [id, s, lost]);
  return <canvas ref={ref} aria-hidden style={{ width: s, height: s, display: "block" }} />;
}
/* where the five places are in the picture, in percent */
const AT = { wall: [29, 33], hang: [42.5, 24], rug: [62, 88], left: [36, 68], right: [88, 70] };
function Room({ game }) {
  const { c, commit, setModal, accent } = game, things = thingsIn(c), on = Object.fromEntries(things.map((q) => [q.spot, q.id])), road = livesAt(c) === "road", [spot, setSpot] = useState(() => Object.keys(SPOTS).find((s) => !on[s]) || "rug"), [view, setView] = useState("near"), act = (fn) => commit((x, L) => { fn(x, L); });
  const fits = Object.keys(FURNITURE).filter((id) => spotsFor(id).includes(spot)), mine = fits.filter((id) => owned(c).includes(id) && here(c, id)), away = owned(c).filter((id) => !here(c, id)), sold = fits.filter((id) => !owned(c).includes(id)), near = sold.filter((id) => local(c, id)), far = sold.filter((id) => !local(c, id)), word = VISITORS.filter(([n]) => things.length >= n).pop();
  const B = ({ k, l, f, off, main }) => <button type="button" className="ch-b" data-do={k} disabled={!!off} onClick={f} style={main && !off ? { background: accent, color: ON(), border: "1px solid " + accent } : { background: "transparent", color: off ? T.dim : T.text, border: "1px solid " + T.line }}>{l}</button>;
  const Item = ({ id }) => { const f = FURNITURE[id], have = mine.includes(id), stands = on[spot] === id, no = have ? null : canBuy(c, id), p = priceOfThing(c, id); return <article className="rm-i" data-thing={id} style={{ border: "1px solid " + (stands ? T.gold : T.line), background: T.panel }}>
    <ThingPicture id={id} /><div><h4 style={{ fontFamily: SERIF, color: T.text }}>{early(c, f.n)}</h4><p style={{ color: T.soft }}>{early(c, f.d)}</p><small style={{ color: T.dim }}><Crest vid={f.v} size={14} color="currentColor" />{landOf(id)}{have ? ". " + howOf(c, id) : ""}</small>
      <div className="rm-b">{have ? <>{stands ? <B k="away" l="Put It Away" f={() => act((x) => takeAway(x, spot))} /> : <B k="put" main l="Put It Here" f={() => act((x) => put(x, spot, id))} />}{((c.room || {}).own[id] || {}).how !== "gift" && <B k="sell" l={"Sell for " + money(Math.round(f.p * 0.4 / 500) * 500)} f={() => act((x, L) => sell(x, L, id))} />}</> : <><B k="buy" main l={"Buy for " + money(p)} off={no} f={() => act((x, L) => { if (buy(x, L, id)) put(x, spot, id); })} />{no && <em style={{ color: T.gold }}>{no}</em>}</>}</div></div></article>; };
  const list = view === "near" ? near : far, lands = [...new Set(far.map((id) => FURNITURE[id].v))];
  return <Modal huge wide title="YOUR ROOM" accent={accent} onClose={() => setModal(null)}><div className="rm" data-room={things.length}>
    <div className="rm-p"><div className="rm-f" style={{ border: "1px solid " + T.line }}><TownPicture room built={{ ...builtOf(c), things }} />{!road && Object.keys(SPOTS).map((s) => <button key={s} type="button" data-spot={s} aria-pressed={spot === s} onClick={() => setSpot(s)} title={SPOTS[s]} style={{ left: AT[s][0] + "%", top: AT[s][1] + "%" }}><i>{on[s] ? "" : "+"}</i><span>{SPOTS[s]}</span></button>)}</div>
      <p style={{ color: T.soft }}>{road ? "On the road you have no room of your own. What you had is still standing in " + ((VILLAGES.find((v) => v.id === (c.homeland || c.village)) || {}).name || "your village") + "." : word ? word[1] + (things.length >= 2 ? " You recover a little better at home." : "") : "It is a room like every other one in this street. Choose a place in the picture, and see what could stand there."}</p>
      {away.length > 0 && !road && <p style={{ color: T.dim }}>{away.length === 1 ? "One thing" : away.length + " things"} of yours are somewhere else.</p>}</div>
    {!road && <div className="rm-l"><div className="rm-h"><h3 style={{ fontFamily: SERIF, color: T.text }}>{SPOTS[spot]}</h3><span style={{ color: T.soft }}>{money(c.ryo || 0)}</span></div>
      {mine.length > 0 && <><h5 style={{ color: T.gold }}>What You Have</h5>{mine.map((id) => <Item key={id} id={id} />)}</>}
      <div className="rm-t" role="tablist">{[["near", "From Here", near.length], ["far", "From Abroad", far.length]].map(([k, l, n]) => <button key={k} type="button" role="tab" aria-selected={view === k} data-view={k} onClick={() => setView(k)} style={{ color: view === k ? T.text : T.soft, borderBottom: "3px solid " + (view === k ? accent : "transparent") }}>{l} <small>{n}</small></button>)}</div>
      {view === "far" && far.length > 0 && <p style={{ color: T.dim, fontSize: 13.5 }}>Merchants bring them across the border, and that costs half as much again.</p>}
      {view === "near" ? list.map((id) => <Item key={id} id={id} />) : lands.map((v) => <React.Fragment key={v}><h5 style={{ color: T.gold }}>{(VILLAGES.find((x) => x.id === v) || {}).land}</h5>{far.filter((id) => FURNITURE[id].v === v).map((id) => <Item key={id} id={id} />)}</React.Fragment>)}
      {!list.length && <p style={{ color: T.soft }}>{view === "near" ? "Nobody here makes anything for this place that you do not have already. Look at what comes from abroad." : "You have everything that comes across the border."}</p>}</div>}
  </div></Modal>;
}
