/* For a moment the fight stops, because somebody has let out the beast that is sealed in them (combat/cloak.js, cloakCut): who it is, and how much of it. The film is ui/cloakShots.js. One click and it is gone, and it goes by itself after a while.
   Without films it is a strip of paper with the person on it (screens/cutIn.jsx) */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { BEASTS, tailed } from "../data/villages.js";
import { likeOf } from "../core/where.js";
import { beastKnown } from "../world/incidents.js";
import { TONE } from "../ui/beastFace.js";
import { cloakTime } from "../ui/cloakShots.js";
import { lookOf, lookOfLife } from "../ui/figures.js";
import { Film } from "../ui/film.jsx";
import { pics } from "../ui/decisionPic.jsx";
import { Figure } from "../ui/look.jsx";

export const cloakWait = (x) => cloakTime({ form: x.cloak, n: x.tails }) + 2.2;
/* what one sees. The One-Tail is made of sand, and its host wears sand as well */
const SEEN = {
  v1: (me, id) => (id === 1 ? (me ? "Sand covers your arm and half of your face." : "Sand covers their arm and half of their face.") : me ? "Red chakra boils around you, and it has the shape of the beast." : "Red chakra boils around them, and it has the shape of the beast."),
  v2: (me) => (me ? "Nothing can be seen of you anymore. You are as large as before, and you are the beast." : "Nothing can be seen of them anymore. What stands there is the beast, as large as a person."),
  tbm: (me) => (me ? "It stands here in its full size, and you stand on its head." : "It stands there in its full size, and they stand on its head."),
};
export function CloakCut({ game, x, go }) {
  const { bt, c } = game, id = x.host, b = BEASTS.find((q) => q.id === id) || {}, u = x.who && bt.units ? bt.units.find((q) => q.id === x.who) : x.side === "p" ? bt.p : bt.e, me = !u || u.hero || u === bt.p, look = me ? lookOfLife(c, true) : lookOf({ ...(u.look || !u.key ? u : { ...u, team: "e", look: u.key }), form: null, gate: 0 }), left = x.side !== "p", col = TONE[id].glow, all = pics.get() === "all";
  const name = x.cloak === "tbm" ? (me || beastKnown(c, b) ? b.name : "The " + tailed(b.tails)) : x.n, top = "The " + tailed(b.tails) + (me ? "" : ", " + u.name), say = SEEN[x.cloak](me, id);
  return <div className="ci is-gate is-cloak" data-cut={x.side} data-cloak={x.cloak} role="alertdialog" aria-label={name} onClick={go} style={{ "--ci": col }}>
    {all ? <div className="gt-film"><Film sig={"cloak" + x.cloak + x.side + (x.who || "")} make={() => ({ cut: "cloak", form: x.cloak, id, n: x.tails, left, like: likeOf(c, (bt.ctx || {}).vid || c.village), time: "night", who: [{ L: look }] })} w={1200} h={430} /><div className={"gt-cap" + (left ? " is-left" : "")} style={{ animationDelay: cloakTime({ form: x.cloak, n: x.tails }) - 0.4 + "s" }}><small>{top}</small><h3 style={{ fontFamily: SERIF }}>{name}</h3><p style={{ fontFamily: SERIF }}>{say}</p></div></div>
      : <div className="ci-s"><span className="ci-f" aria-hidden><Figure look={look} left={left} w={300} h={330} crop="bust" /></span><div className="ci-t"><small>{top}</small><h3 style={{ fontFamily: SERIF, color: T.ink }}>{name}</h3><p style={{ fontFamily: SERIF }}>{say}</p></div></div>}
  </div>;
}
