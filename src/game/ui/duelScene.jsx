/* What a fight of one against one looks like: the place where it happens and the two of you. The field (screens/tactics.jsx) draws all of this itself.
     bt.where   the map on which it would be fought (tactics/maps.js), which says what kind of place it is
   It is drawn again when somebody falls, or changes, and not with every blow */
import React from "react";
import { gateOf } from "../combat/gates.js";
import { lookOf, lookOfLife } from "./figures.js";
import { gateLook, gateTop } from "./gateLook.js";
import { nineOf } from "./fxStage.jsx";
import { SceneView } from "./sceneView.jsx";

/* map: stage and place|time|things behind|weather */
const PLACES = Object.fromEntries(`
forest|land forest|day
bridge|land gorge|day||fog
street|land village|evening|stall 180 404 70
roofs|land village|night
canyon|land gorge|day
desert|land dunes|day
snow|land snow|day
marsh|land marsh|day||fog
harbor|land harbor|evening
compound|land village|night|hut 150 404 200
arena|arena|day
tower|hall|evening
trench|land fields|evening|smokes 520 300
yard|land village|day|pole 90 404 100,pole 910 404 100
shrine|land shrine|day
crater|land wild|evening|smokes 500 300
graves|land wild|night
gate|land village|evening|arch 500 404 120
festival|land village|night|light 150 300 16,light 850 300 16
bamboo|land bamboo|day
ford|land river|day
teahouse|land inn|night
alley|land village|night
ferry|land river|evening
temple|land shrine|day
lake|land snow|day
valley|land pass|day
square|land village|evening|well 500 404 80
lines|land fields|day|smokes 520 300
ruins|land pass|evening
estate|land village|night|hut 150 404 220
gorge|land gorge|day
wasted|land wild|evening|smokes 500 300
drylake|land dunes|evening
fallen|land forest|evening|smokes 500 300
dam|land river|evening
fort|land post|evening
port|land harbor|night
terraces|land fields|day
mill|land river|day
mine|land mine|day
orchard|land fields|day
`.trim().split("\n").map((l) => { const [k, at, time, back, weather] = l.split("|"), [stage, place] = at.split(" "); return [k, { stage, place, time, back: back || "", front: "", weather: weather || undefined }]; }));
export const placesOfFights = () => PLACES;
/* whoever stands in a fire as high as a house needs room over the head, and then the other one is drawn smaller as well */
const roomFor = (f) => (!f || !f.form ? 1 : gateOf(f) ? Math.min(1, 1.22 / gateTop(gateOf(f))) : { susanoo: 0.4, tbm: 0.52, v1: 0.72, v2: 0.68, baryon: 0.66 }[f.form] || 1);
export function DuelScene({ game }) {
  const { c, bt } = game, base = PLACES[bt.where] || PLACES.forest, nine = nineOf(bt.e), lost = bt.over && !bt.win && !bt.fled, won = bt.over && bt.win, pose = (down) => (down ? { down: true } : bt.over ? {} : { guard: true });
  /* how it is going can be seen in both faces */ const low = (q) => q && q.max && q.hp / q.max < 0.35, feel = { me: lost ? "pain" : won ? "tired" : low(bt.p) ? "pain" : "resolved", foe: won ? "pain" : lost ? "content" : low(bt.e) ? "angry" : "resolved" };
  const scene0 = nine ? { ...base, back: [base.back, "tailed 700 400 210 0 " + nine].filter(Boolean).join(",") } : base, scene = { ...scene0, feel }, e = bt.e.look ? bt.e : { ...bt.e, team: "e", look: bt.e.key }, look = nine ? null : lookOf(e);
  /* the Transformation Jutsu: you look like the one you are fighting, until it ends */ const other = bt.p.guise && bt.p.fx.guise > 0 && !lost ? lookOf(bt.p) : null;
  /* what somebody has turned into can be seen: a Gate that is open, a cloak of chakra, a giant */ const z = bt.over ? 1 : Math.max(0.4, Math.min(roomFor(bt.p), roomFor(bt.e))), mine = !other && bt.p.form && !bt.over ? { look: { ...gateLook(lookOfLife(c, true, bt.p.form), gateOf(bt.p)), tails: bt.p.tails || 1 }, form: bt.p.form } : null, theirs = bt.e.form && !bt.over ? { form: bt.e.form } : null;
  const who = [{ id: "me", x: 300, tall: 285 * z, left: false, pose: pose(lost), k: "me" + (lost ? 1 : 0) + (other ? "x" : "") + (mine ? bt.p.form + (bt.p.gate || "") + (bt.p.tails || "") : "") + z, ...(other ? { look: other } : mine || {}) }].concat(nine ? [] : [{ id: "foe", x: 700, tall: 285 * z * (["yard", "first"].includes((bt.ctx || {}).trial) ? (c.age < 14 ? 0.86 : c.age < 17 ? 0.92 : 0.98) : 1), left: true, look, pose: pose(won), k: "foe" + bt.e.name + (won ? 1 : 0) + (bt.e.awake ? "a" : "") + (theirs ? bt.e.form + (bt.e.gate || "") + (bt.e.tails || "") : "") + z, ...(theirs || {}) }]);
  return <div className="bt-pic" data-where={bt.where || ""}><SceneView c={c} scene={scene} host={(bt.ctx || {}).vid || (c.chunin && (bt.ctx || {}).type === "chunin" ? c.chunin.host : c.village)} seed={(String(bt.e.name).length * 37) % 97} who={who} band={340} label={c.name + " and " + bt.e.name} /></div>;
}
