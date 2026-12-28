/* Villages and Lands: how it is between your village and every other one, and why; and how the people of each land see you. A land and its village are two different things:
   the village is where the shinobi live, and the land has a daimyo, farmers and merchants of its own. The rules: world/friction.js */
import React, { useState } from "react";
import { SERIF, T, readable } from "../core/theme.js";
import { cap } from "../world/kagelines.js";
import { caresOf } from "../core/ethos.js";
import { TRAITS } from "../data/gifts.js";
import { GOODS } from "../data/disputes.js";
import { VILLAGES } from "../data/villages.js";
import { eraOf } from "../data/shinobi.js";
import { LEVELS, alive, fighting, folkOf, frictionOf, leaderOf, levelOf, minds, pairsOf, reasonsFor } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { landAt } from "../world/lands.js";
import { Crest } from "../ui/art.jsx";
import { Modal } from "../ui/pieces.jsx";

const tone = (n, at) => (at ? T.blood : n >= 80 ? T.bad : n >= 60 ? readable("#e08a4f") : n >= 40 ? T.gold : n >= 20 ? T.soft : T.good), rich = (L) => (!L ? null : L.shortage ? "There is not enough " + L.shortage : L.prosper >= 66 ? "It is doing well" : L.prosper >= 44 ? "It gets by" : "It is a hard time there");
function Scale({ n, at }) { return <div className="ld-s" role="img" aria-label={at ? "At war" : levelOf(n)[1]}>{LEVELS.map((l, i) => { const on = at || n >= l[0], next = LEVELS[i + 1] ? LEVELS[i + 1][0] : 100, part = at ? 1 : Math.max(0, Math.min(1, (n - l[0]) / (next - l[0]))); return <i key={l[1]} style={{ background: T.line }}><b style={{ width: on ? part * 100 + "%" : 0, background: tone(at ? 90 : l[0] + 1, at) }} /></i>; })}</div>; }
export function landsModal(game) { return game.modal === "friction" && game.c ? <Lands game={game} /> : null; }
function Lands({ game }) {
  const { c, setModal, accent } = game, home = c.village, [on, setOn] = useState(null), P = pairsOf(c, home), others = eraOf(c).hideVillages, V = VILLAGES.find((v) => v.id === home), mineL = landAt(c, home), me = folkOf(c, home), rest = [];
  if (!others) { const l = alive(c).filter((v) => v.id !== home); l.forEach((a, i) => l.slice(i + 1).forEach((b) => { const F = frictionOf(c, a.id, b.id), at = fighting(c, a.id, b.id); if (at || F.n >= 50) rest.push({ a, b, F, at }); })); rest.sort((x, y) => (y.at ? 200 : y.F.n) - (x.at ? 200 : x.F.n)); }
  return <Modal huge wide title="VILLAGES AND LANDS" accent={accent} onClose={() => setModal(null)}>
    {others ? <p style={{ color: T.soft }}>There are no hidden villages yet. The clans fight each other, and the lands pay them for it.</p> : <>
      <p className="ch-note" style={{ color: T.soft }}>A village is where the shinobi live. The land around it has a daimyo, farmers and merchants, who pay for most of what shinobi do. {c.rogue ? "You belong to none of them now." : "What your missions do to another village is remembered there, and much of it is forgotten again. Whoever keeps on doing it can start a war."}</p>
      <section className="ld-home" style={{ border: "1px solid " + T.line, background: T.panel }}><Crest vid={home} size={42} color={V.accent} /><div><h3 style={{ fontFamily: SERIF, color: T.text }}>{c.rogue ? "Once your home: " : ""}{V.name}, in the {V.land}</h3><p style={{ color: T.soft }}>The land has {(GOODS[home] || {}).has} and needs {(GOODS[home] || {}).needs}. {rich(mineL)}{mineL ? "." : ""} The people of the land: {me.word.charAt(0).toLowerCase() + me.word.slice(1)}.</p></div></section>
      <div className="ld-g">{P.map(({ v, F }) => { const at = fighting(c, home, v.id), l = levelOf(F.n), R = reasonsFor(c, home, v.id, on === v.id ? 6 : 2), K = leaderOf(c, v.id), f = folkOf(c, v.id), L = landAt(c, v.id), m = minds(c, v.id); return <article key={v.id} className="ld-v" data-land={v.id} style={{ background: T.panel, border: "1px solid " + T.line, borderTop: "3px solid " + tone(F.n, at) }}>
        <header><Crest vid={v.id} size={34} color={v.accent} /><div><h4 style={{ fontFamily: SERIF, color: T.text }}>{v.name}</h4><p style={{ color: T.dim }}>{K ? (K.title ? K.title + ": " : "") + K.n + (K.temper ? ", " + TRAITS[K.temper].n.toLowerCase() : "") : "Nobody leads it now"}</p></div><b style={{ color: tone(F.n, at) }}>{at ? "At war" : l[1]}</b></header>
        <Scale n={F.n} at={at} /><p style={{ color: T.soft }}>{at ? "The two villages are at war." : F.st === "demand" ? "Its envoy has come with a demand." : F.st === "watched" ? "It has called its envoy home." : l[2]}{!c.rogue && !at ? " " + (m >= 1.18 ? "It takes every incident very seriously." : m <= 0.86 ? "It forgives a good deal." : "") : ""}</p>
        {R.length > 0 && <ul>{R.map((x) => <li key={x.t} style={{ color: T.soft }}><span style={{ color: T.dim }}>{x.y}</span> {cap(x.t)}{x.poor ? ", and the " + x.poor + " has had a bad year" : ""}{x.by === c.name ? <em style={{ color: T.gold }}> That was you</em> : null}</li>)}</ul>}{(c.spied || {})[v.id] && c.year - c.spied[v.id].y < 10 ? <p data-spied style={{ color: T.gold }}>What you found out in {c.spied[v.id].y}: {c.spied[v.id].t}</p> : null}
        <div className="ld-l" style={{ borderTop: "1px solid " + T.line }}><b style={{ color: T.text }}>The {v.land}</b><p style={{ color: T.soft }}>It has {(GOODS[v.id] || {}).has} and needs {(GOODS[v.id] || {}).needs}. {rich(L)}{L ? "." : ""}</p><p style={{ color: f.n >= 15 ? T.good : f.n <= -45 ? T.bad : T.soft }}>{f.word}.</p>{on === v.id && <><p style={{ color: T.dim }}>The village cares most about {caresOf(c, v.id).slice(0, 3).join(", ").toLowerCase()}.</p>{f.log.slice(-4).reverse().map((x, i) => <p key={i} style={{ color: T.soft }}><span style={{ color: T.dim }}>{x.y}</span> {x.t}</p>)}</>}</div>
        <button type="button" onClick={() => setOn(on === v.id ? null : v.id)} aria-expanded={on === v.id} style={{ color: T.gold }}>{on === v.id ? "Show less" : "Show more"}</button></article>; })}</div>
      {rest.length > 0 && <><div className="in-lab" style={{ color: T.text }}>Between Others</div><ul className="ld-r">{rest.slice(0, 8).map((x) => <li key={x.a.id + x.b.id} style={{ color: T.soft }}><b style={{ color: tone(x.F.n, x.at) }}>{x.at ? "At war" : levelOf(x.F.n)[1]}</b> {vName2(x.a.id)} and {vName2(x.b.id)}{(() => { const R = reasonsFor(c, x.a.id, x.b.id, 1)[0]; return R ? ": " + R.t : ""; })()}</li>)}</ul></>}
    </>}
  </Modal>;
}
