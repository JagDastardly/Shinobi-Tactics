/* The step "Opening" of a clan that somebody is making (modals/clan.jsx): what its part of the opening film shows. What there is to choose: data/clanFilm.js.
     <Opening d={the design} put={(what changes) => …} vid={a village} />
   The two pictures at the top are the film itself, each at one moment. They are drawn again after every choice, and "Play it" shows them as they move. Only what somebody has chosen is written into the design: everything else goes on following the family, so that another power also gets another look */
import { safe } from "./guard.jsx";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SERIF, T } from "../core/theme.js";
import { VILLAGES } from "../data/villages.js";
import { ANIMALS, DOES, HOURS, LOOKS, PLACES, SAY_MOST, fits, mendFilm } from "../data/clanFilm.js";
import { useLost } from "./canvases.js";
import { tryFilm } from "./clanFilm.js";
import { drawFilm, tryPlan } from "./villageFilm.js";
import { Ask, Card } from "./makerFrame.jsx";
import { Film } from "../modals/villageFilm.jsx";

/* at which second a picture is stopped: when everybody is in sight, and when the power has just broken loose */
const AT = [6.2, 3.95], W = 560, H = 295;
function StillIn({ o, plan, i, sig, label }) {
  const lost = useLost(), ref = useRef(null);
  useEffect(() => { const cv = ref.current; if (!cv) return undefined; const wait = setTimeout(() => { try { const z = Math.min(1.5, window.devicePixelRatio || 1), g = cv.getContext("2d"), K = {}; cv.width = W * z; cv.height = H * z; g.setTransform(z, 0, 0, z, 0, 0); drawFilm(g, W, H, o, K, plan, i, AT[i]); cv.dataset.done = sig; } catch (e) { console.error("the opening of a clan", e); } }, 40 + i * 50); return () => clearTimeout(wait); }, [sig, lost]); // eslint-disable-line
  return <canvas ref={ref} role="img" aria-label={label} style={{ display: "block", width: "100%", aspectRatio: W + " / " + H, background: "#0b0910", borderRadius: 4 }} />;
}
const Still = safe(StillIn);
export function Opening({ d, put, vid }) {
  const homes = VILLAGES.filter((v) => !v.made), [at, setAt] = useState(homes.some((v) => v.id === vid) ? vid : "konoha"), [on, setOn] = useState(false), F = mendFilm(d.film, d), K = { ...d, name: (d.name || "").trim() || "Your Clan", blood: (d.blood || "").trim() || ((d.name || "").trim() || "Your Clan") + " Art", film: F }, pick = (p) => put({ film: { ...(d.film || {}), ...p } }), chip = (a) => ({ background: a ? d.color + "2e" : T.panel, border: "1px solid " + (a ? d.color : T.line), color: T.text });
  const sig = JSON.stringify([at, F.place, F.hour, F.does, F.look, F.animal, d.color, d.crest, d.kin, d.kind, d.eye, d.old]), o = useMemo(() => tryFilm(K, at, d.id || d.name || "new"), [sig]), plan = tryPlan(K); // eslint-disable-line
  return <div data-opening>
    <p style={{ color: T.soft, margin: "0 0 12px" }}>A new life in this clan begins with a film. Two of its pictures belong to the family: its home, and its power.</p>
    <div className="co-two" style={{ background: T.panel, border: "1px solid " + T.line }}>{plan.map((p, i) => <figure key={p.k} data-pic={p.k}><Still o={o} plan={plan} i={i} sig={sig} label={i ? "Their power" : "Their home"} /><figcaption style={{ color: T.soft, fontFamily: SERIF }}>{p.say.map(([t]) => t).join(" ")}</figcaption></figure>)}</div>
    <div className="cp-chips" style={{ alignItems: "center", margin: "12px 0 18px" }}><button type="button" data-do="play-opening" onClick={() => setOn(true)} style={{ ...chip(true), fontWeight: 700 }}>Play it</button><label style={{ color: T.soft, display: "inline-flex", alignItems: "center", gap: 8 }}>Shown in<select value={at} onChange={(e) => setAt(e.target.value)} data-opening-at style={{ background: T.ink, color: T.text, border: "1px solid " + T.line, borderRadius: 6, padding: "8px 10px", font: "inherit" }}>{homes.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label></div>
    <Ask t="What are they doing?"><div className="cp-grid">{Object.entries(DOES).map(([k, x]) => <Card key={k} data-does={k} on={F.does === k} col={d.color} onClick={() => pick({ does: k, ...(d.film && d.film.place && !fits(d.film.place, k) ? { place: undefined } : {}) })} t={x.n} s={x.say} />)}</div></Ask>
    <Ask t="Where are they?"><div className="cp-grid">{Object.entries(PLACES).map(([k, x]) => { const no = !fits(k, F.does); return <Card key={k} data-place={k} on={F.place === k && !no} col={d.color} disabled={no} data-hint={no ? "Nobody travels through a room|Choose something else that they do, and they can be here." : undefined} onClick={() => pick({ place: k })} t={x.n} s={x.d} />; })}</div></Ask>
    <Ask t="What time is it?"><div className="cp-chips">{Object.entries(HOURS).map(([k, n]) => <button key={k} type="button" data-hour={k} aria-pressed={F.hour === k} onClick={() => pick({ hour: k })} style={chip(F.hour === k)}>{n}</button>)}</div></Ask>
    <Ask t="What does their power look like?" s="It looks like this in the large scenes of a life as well."><div className="cp-grid">{Object.entries(LOOKS).map(([k, [n, t]]) => <Card key={k} data-powerlook={k} on={F.look === k} col={d.color} onClick={() => pick({ look: k })} t={n} s={t} />)}</div></Ask>
    {(F.look === "beast" || F.does === "animals") && <Ask t="Which animal?"><div className="cp-chips">{Object.entries(ANIMALS).map(([k, [n]]) => <button key={k} type="button" data-animal={k} aria-pressed={F.animal === k} onClick={() => pick({ animal: k })} style={chip(F.animal === k)}>{n}</button>)}</div></Ask>}
    <Ask t="What is said about them?" s={"One sentence under the first picture. It can have up to " + SAY_MOST + " letters. Leave it empty to keep the one that is there."}><div className="cp-names"><input value={(d.film || {}).say || ""} maxLength={SAY_MOST} onChange={(e) => pick({ say: e.target.value })} placeholder={DOES[F.does].say} aria-label="What is said about them" style={{ background: T.ink, border: "1px solid " + T.line, color: T.text, fontFamily: SERIF }} /></div></Ask>
    {on && createPortal(<Film c={{ name: K.name }} kind="try" plan={plan} made={o} done={() => setOn(false)} />, document.body)}
  </div>;
}
