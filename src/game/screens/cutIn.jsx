/* For a moment the fight stops: somebody has stopped holding back (combat/boss.js, b.cut). A strip of paper across the screen, with a face, what wakes up, and what they say.
   One click and it is gone, and it goes by itself after a while */
import { fearIn } from "../systems/nerve.js";
import React, { useEffect } from "react";
import { SERIF, T } from "../core/theme.js";
import { firstName } from "../core/text.js";
import { canRest } from "../ui/eyeArt.js";
import { lookOf, lookOfLife, wearing } from "../ui/figures.js";
import { Film } from "../ui/film.jsx";
import { pics } from "../ui/decisionPic.jsx";
import { facesFor } from "../ui/moves.js";
import { mindOf, signOn } from "../ui/shotOf.js";
import { ask } from "../systems/registry.js";
import { big } from "../systems/bynames.js";
import { spikeOf } from "../systems/spike.js";
import { heartOf } from "../systems/feelings.js";
import { likeOf } from "../core/where.js";
import { Figure } from "../ui/look.jsx";
import { natureFx } from "../battle/engine.jsx";
import { CloakCut, cloakWait } from "./cloakCut.jsx";
import { GateCut, gateTime } from "./gateCut.jsx";

export function CutIn({ game }) {
  const { bt, setBt, c } = game, x = bt && !bt.over && !bt.showIntro ? bt.cut : null, key = x ? x.side + x.st + (x.gate || "") + (x.cloak || "") + (x.who || "") : "", go = () => setBt((b) => (b && b.cut ? { ...b, cut: null } : b));
  useEffect(() => { if (!x) return undefined; const t = setTimeout(go, x.gate || x.cloak ? (pics.get() === "all" ? (x.gate ? gateTime(c, x) : cloakWait(x)) * 1000 : 2600) : pics.get() === "all" ? 7600 : 4200); return () => clearTimeout(t); }, [key]);
  if (!x) return null; if (x.gate) return <GateCut game={game} x={x} go={go} />; if (x.cloak) return <CloakCut game={game} x={x} go={go} />; const me = x.side === "p", e = bt.e, by = me ? null : ask("bynameOf", c, e.name), look = me ? lookOfLife(c, true) : lookOf(e.look ? e : { ...e, team: "e", look: e.key }), col = me ? T.gold : natureFx(e.nature) || T.bad, who = me ? c.name : e.name;
  /* nobody smiles by accident in a moment like this */ const M = mindOf(heartOf(c, me ? null : { name: e.name, temper: e.temper, rogue: true, lvl: e.lvl }, 0.5), x.st > 2 ? "angry" : me ? "brave" : "cold");
  /* the first time it is what their clan can do, and the second time what they have found on the road. You: what has woken up in you */
  const film = pics.get() === "all" && (me || big(e.lvl)) ? () => { const p = { name: e.name, clan: e.clan, kg: e.kg, nature: e.nature, temper: e.temper, rogue: true, lvl: e.lvl }, own = x.k || (me ? (c.spike || {}).k : spikeOf(c, { ...p, id: e.id })), first = signOn(c, me ? null : p, null, "fight"), S = me || x.st > 2 || first.sign === "Civilian-born" ? signOn(c, me ? null : p, own, "fight") : first; return { cut: "sign", short: 1, mode: "hold", like: likeOf(c, (bt.ctx || {}).vid || c.village), time: x.st > 2 ? "night" : "evening", ...S, ...mindOf(heartOf(c, me ? null : p, 0.5), ["friend", "kin", "pupil", "sensei"].includes((e.stages || {}).tie) ? (x.st > 2 ? "grief" : "sad") : x.st > 2 ? "angry" : me ? "brave" : null), seed: (c.year || 0) + x.st, tune: { sign: S.sign, who1: me ? c.name : e.name }, wear: me ? wearing(c) : undefined, host: me && c.beast ? c.beast.id : undefined, who: [{ L: look }], foes: [me ? lookOf(e.look ? e : { ...e, team: "e", look: e.key }) : lookOfLife(c, true)], hearts: [me ? { ...heartOf(c, p, 0.5), fear: fearIn(c, p) } : { ...heartOf(c, null, 0.5), fear: fearIn(c, null, null, p) }] }; } : null;
  return <div className="ci" data-cut={x.side} data-st={x.st} role="alertdialog" aria-label={x.t} onClick={go} style={{ "--ci": col }}>
    {film && <div className="ci-film" aria-hidden><Film sig={key} make={film} w={1200} h={430} /></div>}
    <div className="ci-s"><span className="ci-f" aria-hidden><Figure look={{ ...look, feel: facesFor(M.kind, M.feel)[1] }} left={!me} w={300} h={330} crop="bust" /></span>
      <div className="ci-t"><small>{x.st > 2 ? "Last stand" : me ? "Your last reserve" : x.known ? "You were ready for this" : firstName(who) + " stops holding back"}</small><h3 style={{ fontFamily: SERIF }}>{x.n}</h3>{by && <h4 style={{ fontFamily: SERIF }}>{e.name}, {by.n}</h4>}<p style={{ fontFamily: SERIF }}>{x.t}</p>{x.say && <q style={{ fontFamily: SERIF }}>{x.say.replace(/[“”]/g, "")}</q>}</div></div>
  </div>;
}
