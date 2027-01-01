/* What people wear in other times. No face changes here, and nothing that is written down does either: a piece that nobody has made yet is drawn as what people wore in its place.
     attire(l, st, o)   l: a look (data/looks.js), st: the years (STAGES in data/builds.js)
        o.own           somebody has chosen these clothes, so only what cannot exist is exchanged: the headband of a village and the vest of its shinobi
        o.fighter       somebody who fights for a clan. In the Warring States most of them wear a piece of armor
        o.year          in the first forty years of the villages nobody has a flak vest
     madeLater(st, slot, id)   whether a piece has not been made yet. The page Appearance does not offer it */
import { BANDS } from "./looks.js";

const BEFORE = {
  top: { vest: "armor", tee: "gi", track: "gi", hoodie: "collar", blazer: "gi", suit: "robe", shirt: "gi", stripes: "collar" },
  over: { vest: "armor", hoodie: "open", blazer: "open", waist: "woven", scrolls: "straps", strapvest: "shoulder" },
  under: { tee: "long", shirt: "long", stripes: "long" }, legs: { shorts: "wrapped", cargo: "wrapped", crop: "wrapped", skirt: "leggings" }, feet: { boots: "tall", shoes: "sandals" },
  hat: { beanie: "hood", clip: "ribbon", ears: "none" }, glasses: { round: "none", square: "none", shades: "none", goggles: "none", mono: "none" }, coat: { trench: "cloak", medic: "haori", toggle: "poncho" }, mask: { filter: "cloth" },
};
/* the first generations of the villages: no zippers, no sunglasses */
const EARLY = { top: { track: "tunic", hoodie: "collar", blazer: "gi", suit: "robe" }, over: { hoodie: "open", blazer: "open" }, feet: { shoes: "sandals" }, hat: { beanie: "hood" }, glasses: { shades: "none", goggles: "none" }, coat: { trench: "cloak", toggle: "cape" } };
const swap = (l, M) => { const o = { ...l }; Object.keys(M).forEach((k) => { const to = M[k][o[k]]; if (to) o[k] = to; }); return o; };
const plate = (l, armor) => ({ ...l, ...(BANDS.includes(l.hat) ? { hat: "none" } : {}), ...(l.neck === "band" ? { neck: "none" } : {}), tie: "none", ...(l.top === "vest" ? { top: armor } : {}), ...(l.over === "vest" ? { over: l.top === "vest" || l.top === "armor" ? "none" : "armor" } : {}) });
export function attire(l, st, o) {
  if (!l || (l.body && l.body !== "ninja")) return l; const x = o || {};
  if (st === "camp") {
    const q = plate(l, "armor"); if (x.own) return { ...q, band: null }; const w = swap(q, BEFORE); if (w.top === "armor" && w.over === "armor") w.over = "shoulder";
    /* who goes to war has something of iron on */
    if (x.fighter && !w.kid && w.top !== "armor" && w.over === "none" && !["robe", "bare", "bind"].includes(w.top) && !/^kg-/.test(w.top || "")) { const n = [...String(w.topC || "") + (w.hairF || "") + (w.hairB || "")].reduce((a, c) => a + c.charCodeAt(0), 0) % 4; if (n < 3) w.over = n === 1 ? "shoulder" : "armor"; } return { ...w, band: null };
  }
  /* until the New Era the world walks on sandals */
  if (!x.own && st !== "now" && l.feet === "shoes") l = { ...l, feet: "sandals" };
  if (x.own || (st !== "young" && st !== "old")) return l; const w = swap(l, EARLY); if ((x.year || 999) < 927) { if (w.top === "vest") { w.top = "collar"; if (w.over === "none" || w.over === "vest") w.over = "armor"; } else if (w.over === "vest") w.over = "armor"; } return w;
}
export const madeLater = (st, slot, id) => st === "camp" && (((slot === "hat" || slot === "neck") && BANDS.includes(id)) || ((slot === "top" || slot === "over") && id === "vest"));
