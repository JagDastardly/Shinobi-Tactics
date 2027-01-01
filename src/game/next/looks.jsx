/* Villages and Clans: what each of them looks like, in every age, and two of them side by side. The pictures are ui/plan.js, the yards ui/yards.js, the people
   data/cultures.js, and the facts data/customs.js and data/villages.js */
import { safe } from "../ui/guard.jsx";
import { ART } from "../data/art.js";
import React, { useEffect, useRef, useState } from "react";
import { CLANS, VILLAGES } from "../data/villages.js";
import { cultureLook } from "../data/cultures.js";
import { STAGES } from "../data/builds.js";
import { M_BY, F_BY } from "../data/cultureNames.js";
import { attire } from "../data/attire.js";
import { builtOf, yearsOf } from "../core/building.js";
import { compound, village } from "../ui/plan.js";
import { signsOf } from "../systems/townSigns.js";
import { yardOf } from "../ui/yards.js";
import { factsOf, hasCulture } from "../ui/culture.jsx";
import { ClanMark, DYE } from "../ui/clanMarks.jsx";
import { livingIn } from "../ui/stroll.js";
import { Crest } from "../ui/art.jsx";
import { Figure } from "../ui/look.jsx";
import { landUrl } from "../ui/lands.js";
import { mix } from "../ui/paper.js";
import { useLost } from "../ui/canvases.js";
import { Modal } from "../ui/pieces.jsx";
import { FRONT } from "./nav.js";
const AGES = [["camp", "Warring States"], ["young", "First Houses"], ["old", "Old Days"], ["late", "Later"], ["now", "New Era"]], PLACES = VILLAGES.filter((v) => hasCulture(v.id)), KIN = CLANS.filter((k) => yardOf(k.n)), V = (id) => PLACES.find((v) => v.id === id) || PLACES[0], K = (n) => KIN.find((k) => k.n === n) || KIN[0], seat = (k) => (k.v === "any" ? "konoha" : k.v);
const view = (c, vid, age) => { const { grown, ...b } = builtOf(c, vid); return { ...b, stage: age, ...(age === "now" ? { grown: 1 } : {}), is: {} }; };
/* a picture draws itself when somebody can see it */
function Pic({ draw, sig, ratio, framed, children }) {
  const box = useRef(null), cv = useRef(null), [S, setS] = useState(null), lost = useLost();
  useEffect(() => { const e = box.current; let seen = false; const size = () => { if (seen && e.clientWidth) setS((o) => (o && o[0] === e.clientWidth ? o : [e.clientWidth, Math.round(e.clientWidth / ratio)])); }; const R = new ResizeObserver(size), I = new window.IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { seen = true; size(); } }, { rootMargin: "200px" }); R.observe(e); I.observe(e); return () => { R.disconnect(); I.disconnect(); }; }, [ratio]);
  useEffect(() => { const e = cv.current; if (!e || !S) return; const z = Math.min(2, window.devicePixelRatio || 1); e.width = Math.round(S[0] * z); e.height = Math.round(S[1] * z); const g = e.getContext("2d"); g.setTransform(z, 0, 0, z, 0, 0); draw(g, S[0], S[1]); }, [S, sig, lost]); // eslint-disable-line
  return <span ref={box} className={"lo-pic" + (framed ? " is-framed" : "")} style={{ aspectRatio: String(ratio) }}><canvas ref={cv} aria-hidden />{S && children ? children(S[0], S[1]) : null}</span>;
}
const signs = (id, age) => signsOf({ village: id, year: age === "camp" ? 860 : 990, stage: age }).map((p) => ({ k: p.k, n: p.n }));
const TownIn = ({ c, id, age, ratio, framed }) => <Pic framed={framed} ratio={ratio} sig={id + age} draw={(g, w, h) => village(g, w, h, { ...view(c, id, age), is: livingIn({ village: id, year: age === "camp" ? 860 : 990 }), signs: signs(id, age) })} />;
const Town = safe(TownIn);
/* four of them: a man, a woman, somebody old and a child */
const kin = {};
export const family = (k, age) => { const at = k.n + (age === "camp" ? age : ""), v = seat(k); if (!kin[at]) kin[at] = [["f", 0], ["m", 1], ["f", 2], ["m", 3]].map(([g, i]) => { const l = (g === "f" ? F_BY : M_BY)[v] || ["Aki"], own = cultureLook(l[(i * 5 + k.n.length) % l.length] + " " + k.n, { vid: v, gender: g, clan: k.n, civil: i > 1, art: ART }), [tops, a, b, c] = (yardOf(k.n) || {}).wear || [[own.top || "tunic"], own.topC || "#ece6d6", own.trimC || "#8a7a5c", own.legsC || "#4a3a30"], dress = { ...own, top: tops.filter((x) => g === "f" || x !== "dress")[i % Math.max(1, tops.length - (g === "f" || !tops.includes("dress") ? 0 : 1))] || "tunic", topC: i === 1 ? mix(a, "#000000", 0.16) : i === 3 ? mix(a, "#ffffff", 0.16) : a, trimC: b, legsC: c, coat: "none", over: "none", under: i > 1 ? "none" : own.under, ...(i === 3 ? { kid: 1, beard: "none" } : {}) }; return attire(dress, age, { fighter: i < 2 }); }); return kin[at]; };
const HomeIn = ({ c, k, age, ratio, kinToo }) => <Pic framed={kinToo} ratio={ratio} sig={k.n + age} draw={(g, w, h) => compound(g, w, h, { ...view(c, seat(k), age), is: { clan: k.n, color: (DYE[k.n] || [k.col])[0] } })}>{(w, h) => { const q = Math.min(w * 0.2, h * 0.4), f = h * 0.46; return <><i className="lo-gate" style={{ left: w / 2, top: h * 0.74 - q * 0.77 }}><ClanMark n={k.n} size={q * 0.26} dye /></i>{kinToo ? <span className="lo-kin">{family(k, age).map((l, i) => <Figure key={i} look={l} w={Math.round(f * 0.62)} h={Math.round(f * (i === 3 ? 0.8 : 1))} left={i > 1} />)}</span> : null}</>; }}</Pic>;
export const Home = safe(HomeIn);
/* seven people of a village, in what they really wear in that age */
const crowd = {};
const folk = (id, age) => { const at = id + age; if (!crowd[at]) crowd[at] = Array.from({ length: 7 }, (_, i) => { const g = i % 2 ? "m" : "f", l = (g === "f" ? F_BY : M_BY)[id] || ["Aki"], civil = i === 2 || i === 5; return attire(cultureLook(l[(i * 3 + 1) % l.length] + " " + i, { vid: id, gender: g, civil, art: ART }), age, { fighter: !civil }); }); return crowd[at]; };
const Row = ({ c, id, age, n }) => <div className="lo-row" style={{ backgroundImage: "url(" + landUrl(id, view(c, id, age)) + ")" }}>{folk(id, age).slice(0, n).map((x, i) => <Figure key={i} look={x} w={112} h={162} left={i % 2 === 1} />)}</div>;
const where = (k) => (k.v === "any" ? "No village of their own" : V(k.v).name), kfacts = (k) => [["At home", yardOf(k.n).says + "."], ["Known for", k.s + "."], ["In the blood", k.kg || "Nothing that shows. They learn everything."], ["How they fight", (k.how || []).join(", ") + "."], ["Their story", k.d]];
const Facts = ({ all }) => <dl className={"lo-facts" + (all.length > 1 ? " is-two" : "")}>{all[0].map(([n], r) => <div key={n}><dt>{n}</dt>{all.map((l, i) => <dd key={i}>{l[r][1]}</dd>)}</div>)}</dl>;
export function Looks({ game }) {
  const { c, setModal, accent } = game, was = FRONT.looks || {}, [tab, setTab] = useState(was.tab || "v"), [at, setAt] = useState(was.at || null), [two, setTwo] = useState(was.two || null), [age, setAge] = useState(was.age || yearsOf(c));
  FRONT.looks = { tab, at, two, age }; const clans = tab === "c", go = (x) => { setAt(x); setTwo(null); }, l = clans ? KIN.map((k) => [k.n, k.n]) : PLACES.map((v) => [v.id, v.name]), ids = [at, two].filter(Boolean), pair = ids.length > 1;
  return <Modal huge title="VILLAGES AND CLANS" accent={accent} onClose={() => setModal(null)}>
    <div className="lo-bar"><div className="lo-tabs is-main" role="tablist" aria-label="What to look at">{[["v", "Villages"], ["c", "Clans"]].map(([k, n]) => <button key={k} type="button" role="tab" data-looks={k} aria-selected={tab === k} onClick={() => { setTab(k); go(null); }}>{n}</button>)}</div>
      <div className="lo-tabs" role="tablist" aria-label="Age">{AGES.map(([k, n]) => <button key={k} type="button" role="tab" data-age-pick={k} aria-selected={age === k} data-hint={n + "|" + STAGES[k]} onClick={() => setAge(k)}>{n}</button>)}</div>
      {at ? <label>Compare with<select data-do="compare" value={two || ""} onChange={(e) => setTwo(e.target.value || null)}><option value="">Nobody</option>{l.filter((x) => x[0] !== at).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label> : null}</div>
    {at ? <p style={{ margin: "0 0 12px" }}><button type="button" className="nx-back" data-do="looks-all" onClick={() => go(null)}>{"\u2190"} {clans ? "All clans" : "All villages"}</button></p> : null}
    {!at && !clans ? <div className="lo-grid">{PLACES.map((v) => <button key={v.id} type="button" className="lo-card" data-look={v.id} onClick={() => go(v.id)}><Town c={c} id={v.id} age={age} ratio={1.55} /><span><b><Crest vid={v.id} size={20} color="currentColor" />{v.name}</b><i>{v.land}{v.id === c.village ? ", where you live" : ""}</i></span></button>)}</div> : null}
    {!at && clans ? [...PLACES.map((v) => v.id), "any"].map((v) => { const own = KIN.filter((k) => k.v === v); return own.length ? <section key={v}><h3 className="lo-of">{v === "any" ? "From Nowhere in Particular" : <><Crest vid={v} size={20} color="currentColor" />{V(v).name}</>}</h3><div className="lo-grid">{own.map((k) => <button key={k.n} type="button" className="lo-card" data-look={k.n} onClick={() => go(k.n)}><Home c={c} k={k} age={age} ratio={1.6} /><span><b><ClanMark n={k.n} size={22} />{k.n}</b><i>{k.s}</i></span></button>)}</div></section> : null; }) : null}
    {at ? <div className={pair ? "" : "lo-big"}><div className={pair ? "lo-two" : ""}>{ids.map((id) => <div key={id} className="lo-one">{clans ? <Home c={c} k={K(id)} age={age} ratio={1.5} kinToo /> : <Town c={c} id={id} age={age} ratio={1.6} framed />}
        <h3>{clans ? <ClanMark n={id} size={28} /> : <Crest vid={id} size={26} color="currentColor" />}{clans ? id : V(id).name}</h3><p>{clans ? where(K(id)) : V(id).land}{!clans && id === c.village ? ", where you live" : ""}.{clans ? "" : " " + STAGES[age] + "."}</p>{clans ? null : <Row c={c} id={id} age={age} n={5} />}</div>)}</div>
      <Facts all={ids.map((id) => (clans ? kfacts(K(id)) : factsOf(c, id, age)))} /></div> : null}
  </Modal>;
}
