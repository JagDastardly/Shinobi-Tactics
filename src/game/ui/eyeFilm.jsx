/* The eye that opens, filmed from close by (ui/eyeShots.js). a: c.eyeAwake (powers/eyes.js): what has opened, and for which reason */
import { safe } from "./guard.jsx";
import React from "react";
import { likeOf } from "../core/where.js";
import { Film } from "./film.jsx";
import { lookOf, lookOfLife } from "./figures.js";
import { eyeOf, mindOf } from "./shotOf.js";
import { planEye } from "./awaken.js";
import "./eyeWho.js";
import { heartOf } from "../systems/feelings.js";

const WHY = { loss: "loss", near: "near", kill: "kill", edge: "edge", mastery: "mastery", eternal: "loss", graft: "mastery", sage: "mastery", rinne: "edge", guard: "guard", grief: "loss", feared: "feared" };
export const EYE_FILM = ["t1", "t2", "t3", "mk", "emk", "rin", "rinne", "te"];
/* everything the film has to know. a.seen: who it was about, with the face they had (ui/eyeWho.js) */
const MIND = { loss: "sad", grief: "sad", near: "afraid", guard: "resolved", feared: "afraid", kill: "sad", edge: "resolved", mastery: "rest" };
export function eyeScene(c, a) { const why = WHY[a.k] || "edge", S = a.seen || {}, e = c.eye || {}, M = mindOf(heartOf(c, null, 0.6), MIND[a.k] || "rest"), heart = e.heart || 0; return { cut: "eye", ...eyeOf(a.stage, c), why, how: a.how, plain: ["eternal", "graft", "second", "sage"].includes(a.k) ? 1 : 0, tie: S.look ? S.tie : undefined, then: S.then, kind: M.kind, /* hatred and resolve (systems/eyeHeart.js) say more about it than anything else. In between it is the temper of somebody */ feel: heart >= 25 ? "rage" : heart <= -25 ? "grief" : { cruel: "rage", fire: "rage", sly: "pride", cool: "calm", warm: "guard" }[M.kind] || M.feel, sig: [c.name, a.stage, a.who, a.foe].join("|"), seed: (a.y || 1) % 97 }; }
/* when the words may come: as soon as both eyes have opened */
export const eyeWait = (c, a) => { try { return planEye(eyeScene(c, a)).pre + 4.6; } catch (q) { return 4.6; } };
function EyeFilmIn({ c, a }) {
  return <Film sig={a.stage + a.y} label={a.title} className="eye-film" make={() => { const like = likeOf(c, c.village), far = like === "iwa" ? "konoha" : "iwa"; return { ...eyeScene(c, a), like, place: a.k === "mastery" ? "train" : "wild", tune: { who1: c.name }, who: [{ L: lookOfLife({ ...c, age: a.age || c.age }) }, { L: (a.seen && a.seen.look) || lookOf({ name: a.who || "Aya Mori", vid: c.village, seed: 5 }) }, { L: lookOf({ name: a.foe || "Goro Ito", vid: far, team: "e", lvl: 40 }) }] }; }} />;
}
/* if it cannot be drawn, only its place stays empty (ui/guard.jsx) */
export const EyeFilm = safe(EyeFilmIn);
