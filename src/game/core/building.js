/* Which houses, streets and rooms somebody sees, in their village and their year. The table is data/builds.js.
     builtOf(c, vid)   everything ui/town.js and ui/rooms.js need. Without vid: where this life lives
     livesAs(c)        the ways of life that somebody can bring to a village of their own: their own, that of the country, and those of the clans that come along */
import { builtFor, dyeOf, stageFor } from "../data/builds.js";
import { VILLAGE_FOUNDED } from "../data/founded.js";
import { CLANS, VILLAGES } from "../data/villages.js";
import { lifeIn, placeIn, spotFor } from "./made.js";

const GREAT = ["konoha", "suna", "kiri", "kumo", "iwa", "ame"], RAIN = { ame: "rain", yuki: "snow" };
/* the weather in a picture belongs to the country and changes from year to year */
const weather = (air, y) => RAIN[air] || (["konoha", "kusa", "yu", "taki"].includes(air) && y % 5 === 0 ? "leaves" : ["kiri", "taki", "uzu", "konoha"].includes(air) && y % 7 === 3 ? "rain" : "");
/* The look of the New Era can be switched off, in the Options and in the first step of a new life. Then a village keeps the look of the years before. Only pictures change, and nothing that happens */
let CITY = true; export const setCity = (on) => { CITY = on !== false; }; export const cityOn = () => CITY;
const stageNow = (year, since) => { const s = stageFor(year, since); return s === "now" && !CITY ? "late" : s; };
/* only the years: STAGES in data/builds.js */
export const yearsOf = (c, vid) => { const v = vid || (c || {}).village || "konoha", y = (c || {}).year || 996, f = (c || {}).founded; return stageNow(y, f && v === c.village ? f.y || y : VILLAGE_FOUNDED[v] || (c && (placeIn(c, v) || {}).y) || 890); };
/* grown: how much of a city a village of the New Era already is. The first tall houses stand in 1002, and twelve years later it is one */
const done = (o, year, since, x) => ({ ...o, stage: stageNow(year, since), ...(stageNow(year, since) === "now" ? { grown: Math.round(Math.min(1, Math.max(0, (year - 1001) / 12)) * 100) / 100 } : {}), weather: weather(o.air, year), seed: 1, ...x });
export function builtOf(c, vid) {
  const v = vid || (c || {}).village || "konoha", year = (c || {}).year || 996, f = (c || {}).founded;
  if (f && v === c.village) return done(builtFor(f.like || (c.cult || {}).vid || c.homeland || "konoha", f.spot || spotFor(f.land), f.built || {}), year, f.y || year, { small: 1 });
  const m = c && placeIn(c, v); if (m) return done(builtFor(m.like, m.spot, m.built || {}), year, VILLAGE_FOUNDED[v] || m.y || 893, { small: 1, flag: m.color });
  /* before a village is founded, the land belongs to a clan, and its banners stand there */
  const since = VILLAGE_FOUNDED[v] || 890, home = c && v === c.village, clan = home && c.clan && c.clan !== "Civilian-born" ? c.clan : (CLANS.find((k) => k.v === v) || {}).n;
  return done(builtFor(v), year, since, { small: GREAT.includes(v) ? 0 : 1, ...(year < since ? { flag: (home && c.myClan && c.myClan.kg && c.myClan.kg.color) || dyeOf(clan), ...(home && c.clan === "Civilian-born" ? { plain: 1 } : {}) } : {}) });
}
export function livesAs(c, spot) {
  const l = [[lifeIn(spot), "the people of this country"], [(c.cult || {}).vid || c.homeland || c.village, "you and your family"]].concat((c.coalition || []).map((n) => [(CLANS.find((k) => k.n === n) || {}).v, "the " + n])), out = [];
  l.forEach(([v, who]) => { const m = v && placeIn(c, v), k = m ? m.like : v; if (!k || !VILLAGES.some((x) => x.id === k)) return; const was = out.find((q) => q.v === k); if (was) was.who.push(who); else out.push({ v: k, who: [who] }); }); return out;
}
