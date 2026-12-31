/* Eyes that see what is really there: a Byakugan, a Sharingan with two tomoe or more, a Rinnegan, a Tenseigan. Mist does not stop them, and most illusions do not work on them. Mist that is thick is full of the chakra of whoever made it, and a Sharingan sees only that chakra. A Byakugan and a Rinnegan see through it all the same.
     eyesOf(u)                 "byakugan", "sharingan", "rinnegan" or null
     tomoeOf(u)                1 to 3 for a Sharingan. Somebody who has no life of their own has as many as their level says
     clearEyes(u)              true if they see through ordinary mist
     seesMist(u, th)           the same for mist of a certain thickness. 3 is the thick one
     seesThrough(d, a, m)      true if d is not taken in by the illusion m of a. Three things still work: the illusions of a Mangekyo, forbidden ones, and somebody who is far better at it than they are */
import { deedOf } from "../data/deeds.js";

/* whoever has a life of their own (ownEyes) has the eyes that stand in it. Of everybody else only the name is known, and the name of a clan says enough */
export const eyesOf = (u) => { const t = typeof u.doujutsu === "string" ? u.doujutsu : "", clan = (re) => !u.ownEyes && re.test(u.name || ""); return /Byakugan|Tenseigan/.test(t) || clan(/ Hyuga$|Hyuga /) || (u.kit || []).some((m) => /Byakugan/.test(m.name)) ? "byakugan" : /Rinnegan/.test(t) ? "rinnegan" : /Sharingan/.test(t) || clan(/ Uchiha$/) ? "sharingan" : null; };
export const tomoeOf = (u) => (eyesOf(u) !== "sharingan" ? 0 : u.tomoe !== undefined ? u.tomoe : (u.lvl || 40) >= 45 ? 3 : (u.lvl || 40) >= 30 ? 2 : 1);
export const clearEyes = (u) => { const e = eyesOf(u); return e === "byakugan" || e === "rinnegan" || (e === "sharingan" && tomoeOf(u) >= 2); };
export const seesMist = (u, th) => clearEyes(u) && !(th >= 3 && eyesOf(u) === "sharingan");
const DEEP = 40;
export function seesThrough(d, a, m) {
  if (!m || m.kind !== "gen" || !d || !a || !clearEyes(d) || (m.fitted && /shadow/i.test(m.name))) return false; const D = deedOf(m); if ((D && D.fam === "moon") || (m.tier || 0) >= 6 || /Tsukuyomi|Kotoamatsukami|Izanami/.test(m.name)) return false; return (a.gen || 0) < (d.gen || 0) + DEEP;
}
