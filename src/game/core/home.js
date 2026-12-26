/* Where strangers come from (Update 21). In a life that began with cultures (c.cult), somebody whose looks nobody has chosen gets the clothes, hair and
   skin that are usual where they live. Older lives have no c.cult, so everybody in them keeps the face they have always had.
     world(c)       which life the names on the screen belong to. ShinobiLife.jsx calls it before it draws anything
     cultured(c)    whether that life has cultures */
import { DRESS, cultureLook } from "../data/cultures.js";
import { M_BY, F_BY } from "../data/cultureNames.js";
import { CULTURE, VALUES } from "../data/customs.js";
import { caresOf } from "./ethos.js";
import { isWoman, setCulture } from "../data/looks.js";

let vid = null;
export const world = (c) => { vid = (c && c.cult && c.cult.vid) || null; };
export const cultured = (c) => !!(c && c.cult);
export const homeNow = () => vid;
/* the names that are usual here come up in six of ten cases */
export const namesHere = (g) => (vid && M_BY[vid] ? (g === "f" ? F_BY : M_BY)[vid] : null);
/* somebody by name. at: the village of a life that is not on the screen, such as in the list of lives */
setCulture((name, o, at) => {
  const home = at || vid; if (!home) return null; const v = o && DRESS[o.vid] ? o.vid : DRESS[home] ? home : "konoha", last = String(name).split(" ").pop();
  const { band, ...l } = cultureLook(String(name), { ...o, vid: v, clan: (o && o.clan) || last, gender: (o && o.gender) || (isWoman(name) ? "f" : "m") }); void band; return l;
});

/* the temperaments that go with what a village cares about */
export const usualTempers = (c) => (c && c.cult && CULTURE[c.village] ? [...new Set(caresOf(c, c.village).flatMap((v) => VALUES[v].kids))] : []);
