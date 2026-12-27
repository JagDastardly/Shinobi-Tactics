/* Which houses, streets and rooms somebody sees, in their village and their year. The table is data/builds.js.
     builtOf(c, vid)   everything ui/town.js and ui/rooms.js need. Without vid: where this life lives
     livesAs(c)        the ways of life that somebody can bring to a village of their own: their own, that of the country, and those of the clans that come along */
import { builtFor, stageFor } from "../data/builds.js";
import { VILLAGE_FOUNDED } from "../data/founded.js";
import { CLANS, VILLAGES } from "../data/villages.js";
import { lifeIn, placeIn, spotFor } from "./made.js";

const GREAT = ["konoha", "suna", "kiri", "kumo", "iwa", "ame"], RAIN = { ame: "rain", yuki: "snow" };
/* the weather in a picture belongs to the country and changes from year to year */
const weather = (air, y) => RAIN[air] || (["konoha", "kusa", "yu", "taki"].includes(air) && y % 5 === 0 ? "leaves" : ["kiri", "taki", "uzu", "konoha"].includes(air) && y % 7 === 3 ? "rain" : "");
const done = (o, year, since, x) => ({ ...o, stage: stageFor(year, since), weather: weather(o.air, year), seed: 1, ...x });
export function builtOf(c, vid) {
  const v = vid || (c || {}).village || "konoha", year = (c || {}).year || 996, f = (c || {}).founded;
  if (f && v === c.village) return done(builtFor(f.like || (c.cult || {}).vid || c.homeland || "konoha", f.spot || spotFor(f.land), f.built || {}), year, f.y || year, { small: 1 });
  const m = c && placeIn(c, v); if (m) return done(builtFor(m.like, m.spot, m.built || {}), year, VILLAGE_FOUNDED[v] || m.y || 893, { small: 1, flag: m.colour });
  return done(builtFor(v), year, VILLAGE_FOUNDED[v] || 890, { small: GREAT.includes(v) ? 0 : 1 });
}
export function livesAs(c, spot) {
  const l = [[lifeIn(spot), "the people of this country"], [(c.cult || {}).vid || c.homeland || c.village, "you and your family"]].concat((c.coalition || []).map((n) => [(CLANS.find((k) => k.n === n) || {}).v, "the " + n])), out = [];
  l.forEach(([v, who]) => { const m = v && placeIn(c, v), k = m ? m.like : v; if (!k || !VILLAGES.some((x) => x.id === k)) return; const was = out.find((q) => q.v === k); if (was) was.who.push(who); else out.push({ v: k, who: [who] }); }); return out;
}
