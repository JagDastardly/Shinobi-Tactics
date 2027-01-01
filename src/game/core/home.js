/* Where strangers come from (Update 21). In a life that began with cultures (c.cult), somebody whose looks nobody has chosen gets the clothes, hair and
   skin that are usual where they live. Older lives have no c.cult, so everybody in them keeps the face they have always had.
     world(c)       which life the names on the screen belong to. ShinobiLife.jsx calls it before it draws anything
     cultured(c)    whether that life has cultures */
import { ART } from "../data/art.js";
import { asHuman, wearMore } from "./genesMore.js";
import { DRESS, cultureLook } from "../data/cultures.js";
import { drawn, lines, plainLines } from "../data/forms.js";
import { M_BY, F_BY } from "../data/cultureNames.js";
import { CULTURE, VALUES } from "../data/customs.js";
import { caresOf } from "./ethos.js";
import { isWoman, lookFor, setCulture, setStyle, unclanned } from "../data/looks.js";
import { WHITES } from "../data/kaguya.js";

let vid = null, elder = {}, art = 1, year = 0;
/* c.art: 2 for the faces of Update 22. A life from before has none, and everybody in it keeps the face they had. A player can change it for the whole life (setArt) */
export const world = (c) => { year = (c && c.year) || 0; art = (c && c.art) || 1; vid = (c && c.cult && c.cult.vid) || null; elder = {}; ((c && c.cult && c.cult.was) || []).forEach((w) => (w.n || []).forEach((n) => { if (!elder[n]) elder[n] = w.vid; })); };
/* a family lives in another country from now on, for example because it has founded a village there. Whoever is known already keeps their face:
   c.cult.was = [{ vid, n: [names] }]. Everybody who is met later looks as people do there */
export function moveHome(c, to) {
  if (!c.cult || c.cult.vid === to || !DRESS[to]) return; if (!c.look) c.look = lookFor(c); const names = new Set(), skip = ["news", "chron", "log", "facts", "ag", "madeWorld", "risen"];
  (function walk(x, d) { if (!x || typeof x !== "object" || d > 6 || names.size > 700) return; if (Array.isArray(x)) { x.forEach((y) => walk(y, d + 1)); return; } if (typeof x.name === "string" && x.name.length < 40) names.add(x.name); Object.keys(x).forEach((k) => { if (!(d === 0 && skip.includes(k))) walk(x[k], d + 1); }); })(c, 0);
  c.cult = { ...c.cult, vid: to, was: (c.cult.was || []).concat([{ vid: c.cult.vid, n: [...names] }]) }; world(c);
}
export const cultured = (c) => !!(c && c.cult);
export const homeNow = () => vid; export const artNow = () => art; export const yearNow = () => year;
/* the names that are usual here come up in six of ten cases */
export const namesHere = (g) => (vid && M_BY[vid] ? (g === "f" ? F_BY : M_BY)[vid] : null);
/* somebody by name. at: the village of a life that is not on the screen, such as in the list of lives */
setCulture((name, o, at) => {
  const home = elder[name] || at || vid; if (!home) return null; const v = o && DRESS[o.vid] ? o.vid : DRESS[home] ? home : "konoha", last = String(name).split(" ").pop();
  const { band, ...l } = cultureLook(String(name), { ...o, art, vid: v, clan: (o && o.clan) || last, gender: (o && o.gender) || (isWoman(name) ? "f" : "m") }); void band; return l;
});

setStyle((l, o, was) => ((was === undefined ? art : was) >= 2 && !l.fin ? drawn(l, { gender: (o.gender || (isWoman(o.name) ? "f" : "m")) === "f" ? "f" : "m", name: o.name, age: o.age || (o.rank >= 3 ? 36 : 25), land: o.vid || o.land || vid, art: was === undefined ? art : was }) : l));
/* somebody new for the creation screen and the button for a random look */
export const freshLook = (seed, o) => drawn(cultureLook(seed, { vid: DRESS[o.vid] ? o.vid : "konoha", clan: o.clan, gender: o.gender, rank: o.rank, art: ART }), { gender: o.gender, name: seed, age: o.age || 25, land: o.vid, art: ART });
/* a face that was made for another family: the blood of an animal goes, or comes, and everything else that somebody has chosen stays */
export function fitBlood(look, o) { const like = freshLook(o.name || "you", o), l = unclanned(look.beast || look.folk || look.toad ? asHuman(look) : look, o.clan, like); return hairOf(like.beast ? wearMore(l, { art: o.art || ART, beast: like.beast }, l.skin, o.name || "you") : l, o.clan === "Kaguya", like); }
/* white hair comes with the Kaguya, and goes when somebody is made for another clan after all */
const hairOf = (l, white, like) => { const was = !!(l.grows && l.grows.g >= 120), is = WHITES.includes(l.hairC); return white ? (is && was ? l : { ...l, ...(is ? {} : { hairC: like.hairC, hairM: "none" }), born: like.born, grows: { ...(l.grows || like.grows), g: 120 } }) : was ? { ...l, ...(is ? { hairC: like.hairC } : {}), born: like.born, grows: { ...l.grows, g: (like.grows || {}).g || 47 } } : l; };
/* the style of a whole life. Only the lines of a face that is written down change, never the face */
export function setArt(c, n) {
  const f = n >= 2 ? lines : (l) => plainLines(l), on = (p, g) => { if (p && p.look) p.look = f(p.look, g || p.gender || p.g || (isWoman(p.name) ? "f" : "m")); }; if (!c.look) c.look = lookFor({ ...c, art: 1 }); c.look = f(c.look, c.gender); c.art = n;
  on(c.spouse); on(c.sibling); on(c.sensei); on((c.parents || {}).m, "f"); on((c.parents || {}).f, "m"); [c.kids, c.sibs, c.team, c.gone, c.students, c.formerStudents, c.wards].forEach((l) => (Array.isArray(l) ? l : []).forEach((p) => on(p))); world(c);
}

/* the temperaments that go with what a village cares about */
export const usualTempers = (c) => (c && c.cult && CULTURE[c.village] ? [...new Set(caresOf(c, c.village).flatMap((v) => VALUES[v].kids))] : []);
