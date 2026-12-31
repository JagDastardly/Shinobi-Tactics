/* A family portrait for a clan that somebody is making: two grandparents, a son or daughter of theirs, whoever married in, and their children. They are worked out with the
   same rules as every family in a life (genes.js, genesMore.js), so that what is seen here is what will come out later. seed: another portrait for another number */
import { ART } from "../data/art.js";
import { cultureLook, setFamily } from "../data/cultures.js";
import { familyOf } from "../data/kinLooks.js";
import { drawn } from "../data/forms.js";
import { agedLook, dice } from "../data/looks.js";
import { cross, express, founder, lookFrom } from "./genes.js";
import { crossMore, expressMore, founderMore, wearMore } from "./genesMore.js";
import { NO_GEAR } from "../data/accessories.js";

const NAME = "The Portrait";
export function portrait(kin, seed, o) {
  const vid = (o || {}).vid || "konoha", r = dice("portrait:" + seed), style = (l, g, age, n, m, tx) => { const d = drawn(l, { gender: g, name: n, age, land: vid, art: ART, ...(m ? { grow: m.grow, gray: m.gray, tx } : {}) }); return { ...agedLook({ ...d, hat: d.hat === "hood" || ["kage", "straw"].includes(d.hat) ? "none" : d.hat, ...NO_GEAR, mask: "none", band: (o || {}).band || vid }, age), kid: age < 8 ? 2 : age < 13 ? 1 : 0 }; };
  setFamily(NAME, familyOf(kin)); let out;
  try {
    const own = (n, g) => cultureLook(n + seed, { vid, clan: NAME, gender: g, art: ART }), other = (n, g) => cultureLook(n + seed, { vid, gender: g, art: ART }), G = (l, n) => { const g = founder(l, n + seed, {}); g.x = founderMore(l, n + seed, { land: vid }); return g; }, pair = (a, b, n) => { const g = cross(a, b, n + seed); g.x = crossMore(a.x, b.x, n + seed); return g; };
    const show = (g, n, sex, age) => { const m = expressMore(g.x, n + seed), l = lookFrom(g, n + seed, { gender: sex, grown: age > 15 ? 1 : 0 }, []), like = own(n + " clothes", sex); ["top", "under", "over", "legs", "waist", "feet", "coat", "topC", "trimC", "legsC", "neckC", "overC", "overT", "underC", "neck", "hands"].forEach((k) => { l[k] = like[k]; }); return style(wearMore(l, { ...m, art: ART }, l.skin, n + seed), sex, age, n + seed, m, express(g, n + seed).tx); };
    const gm = own("grandmother", "f"), gf = own("grandfather", "m"), a = G(gm, "gm"), b = G(gf, "gf"), s1 = r.p(50) ? "m" : "f", p1 = pair(a, b, "parent"), in1 = other("married in", s1 === "m" ? "f" : "m"), q = G(in1, "in"), k1 = r.p(50) ? "f" : "m", c1 = pair(s1 === "f" ? p1 : q, s1 === "f" ? q : p1, "first"), c2 = pair(s1 === "f" ? p1 : q, s1 === "f" ? q : p1, "second");
    out = [[s1 === "m" ? "Grandmother" : "Grandmother", style(gm, "f", 54, "grandmother" + seed)], ["Grandfather", style(gf, "m", 56, "grandfather" + seed)], [s1 === "m" ? "Their son" : "Their daughter", show(p1, "parent", s1, 33)], [s1 === "m" ? "His wife" : "Her husband", style(in1, s1 === "m" ? "f" : "m", 34, "married in" + seed), 1], [k1 === "f" ? "A daughter" : "A son", show(c1, "first", k1, 14)], [k1 === "f" ? "A son" : "A daughter", show(c2, "second", k1 === "f" ? "m" : "f", 7)]];
  } finally { setFamily(NAME, null); } return out;
}
