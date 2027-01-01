/* For a moment the fight stops, because somebody has opened a Gate (combat/gates.js, gateCut): who it is, and which one. The film is ui/gateShots.js. One click and it is gone, and it goes by itself after a while.
   Without films it is a strip of paper with the person on it, like every other moment of that kind (screens/cutIn.jsx) */
import React, { useMemo } from "react";
import { SERIF, T } from "../core/theme.js";
import { GATE } from "../data/gates.js";
import { lookOf, lookOfLife } from "../ui/figures.js";
import { gateColor } from "../ui/gateLadder.jsx";
import { gateLook } from "../ui/gateLook.js";
import { Film } from "../ui/film.jsx";
import { pics } from "../ui/decisionPic.jsx";
import { Figure } from "../ui/look.jsx";
import { likeOf } from "../core/where.js";
import { OPENS } from "../ui/gateShots.js";
import { LEAD } from "../ui/lastShots.js";
import { openCast } from "../ui/lastWho.js";

const THEIRS = { 3: "Their skin turns red, and their eyes turn white.", 4: "The ground breaks under their feet.", 5: "Nobody should be able to move like that.", 6: "The air around them begins to burn.", 7: "Blue steam comes off their skin.", 8: "Their blood turns to red steam." };
/* whoever opens the last one thinks of somebody first, and that takes longer. In seconds */
const mine = (x) => x.gate === 8 && x.side === "p"; export const gateTime = (c, x) => { try { return (mine(x) ? LEAD(openCast(c)) + 1.4 : 0) + OPENS(x.gate) + 0.7; } catch (e) { return 5; } };
export function GateCut({ game, x, go }) {
  const { bt, c } = game, n = x.gate, G = GATE[n], u = x.who && bt.units ? bt.units.find((q) => q.id === x.who) : x.side === "p" ? bt.p : bt.e, me = !!u && (u.hero || u === bt.p), other = u && !me ? lookOf({ ...(u.look || !u.key ? u : { ...u, team: "e", look: u.key }), form: null, gate: 0 }) : null, look = me || !u ? lookOfLife(c, true) : other, left = x.side !== "p", col = gateColor(n), all = pics.get() === "all", last = useMemo(() => (mine(x) ? openCast(c) : null), [x.gate, x.side]), wait = last ? { animationDelay: LEAD(last) + 0.74 + "s" } : undefined; // eslint-disable-line
  const words = <div className={"gt-cap" + (left ? " is-left" : "")} style={wait}><small>The {G.word} Gate{me || !u ? "" : ", " + u.name}</small><h3 style={{ fontFamily: SERIF }}>{G.g}</h3><p style={{ fontFamily: SERIF }}>{me || !u ? G.body : THEIRS[n] || ""}{n === 8 && (me || !u) ? " You have four turns." : ""}</p></div>;
  return <div className="ci is-gate" data-cut={x.side} data-gate={n} role="alertdialog" aria-label={G.g} onClick={go} style={{ "--ci": col }}>
    {all ? <div className="gt-film"><Film sig={"gate" + n + x.side + (x.who || "")} make={() => ({ cut: "gate", n, was: x.was || 0, left, like: likeOf(c, (bt.ctx || {}).vid || c.village), time: "evening", who: [{ L: look }], ...(last || {}) })} w={1200} h={430} />{words}</div>
      : <div className="ci-s"><span className="ci-f" aria-hidden><Figure look={gateLook(look, n)} left={left} w={300} h={330} crop="bust" /></span><div className="ci-t"><small>The {G.word} Gate</small><h3 style={{ fontFamily: SERIF, color: T.ink }}>{G.g}</h3><p style={{ fontFamily: SERIF }}>{me || !u ? G.body : u.name + ". " + (THEIRS[n] || "")}</p></div></div>}
  </div>;
}
