/* Whose faces are on the mountain over Konohagakure: everybody who has worn the hat, in order, once each. They look the
   way they look when you meet them. If you wore it, it is your face, and it is still there in your grandchildren's time */
import { mend, personLook, randomLook, shave } from "../data/looks.js";
import { lookOfLife } from "./figures.js";
import { VILLAGE_FOUNDED } from "../data/founded.js";

const NOBODY = ["Ishida of the hill", "Morino the older", "Kasumi of the bridge", "Aoki the lamplighter"]; const MOST = 10;
/* the wildest hair lies flatter in stone */
const FLAT = { bolt: "part", peaks: "slick", pomp: "sweep", flame: "tufts", mohawk: "short" };
/* The first face on the mountain is that of the Senju who stands in front of everybody else in the picture of the Warring States (ui/ages.js), unless you or somebody of your family were the First */
const BARE = ["hat", "glasses", "beard", "mask", "ears", "mark", "scar", "hairM", "carry", "tie", "under", "over", "coat", "neck", "side", "thigh", "sling", "bit", "waist", "belt", "hands", "band"];
export const FIRST = { ...mend({ ...randomLook("senju 0", { gender: "f" }), ...Object.fromEntries(BARE.map((k) => [k, "none"])), height: "tall", build: "slim", top: "armor", topC: "#7b3e44", trimC: "#d9bf8a", legs: "wide", legsC: "#343a47", hairF: "part", hairB: "floor", hairC: "#17151c", skin: "#f3d3b4", head: "oval", nose: "fine", eyes: "almond", eyeL: "#2b2024", eyeR: "#2b2024", brow: "plain", mouth: "flat" }), fin: "m" };
const first = () => ({ ...FIRST, hairB: "long" });
const face = (name, look) => { const l = look ? mend(look) : personLook(name); return shave(look ? l : { ...l, hairF: FLAT[l.hairF] || l.hairF }, { age: 45 }); };
export function carvedOf(c) {
  if (c && c.year < VILLAGE_FOUNDED.konoha) return []; /* nobody has worn the hat yet: the mountain is only a mountain */
  const ln = c && c.line && c.line.konoha, seats = ln ? (ln.past || []).concat(ln.current ? [ln.current] : []) : []; const seen = [], out = [];
  seats.forEach((s) => { if (!s || s.caretaker || !s.name || seen.includes(s.name)) return; seen.push(s.name); out.push({ kin: !!(s.kin || s.look || s.player), l: s.player && s.name === c.name ? lookOfLife(c) : !out.length && !s.player && !s.kin ? first() : face(s.name, s.look) }); });
  if (!out.length) { const y = (c || {}).year || 990; return NOBODY.slice(0, y < 905 ? 1 : y < 925 ? 2 : y < 975 ? 3 : 4).map((n, i) => (i ? face(n) : first())); }
  /* there is only so much rock. The First stays, and so does anybody of yours, and after that the latest */
  if (out.length > MOST) { const keep = new Set([0]); const add = (f) => { for (let i = out.length - 1; i > 0 && keep.size < MOST; i--) if (!keep.has(i) && f(out[i])) keep.add(i); }; add((x) => x.kin); add(() => true); return out.filter((x, i) => keep.has(i)).map((x) => x.l); }
  return out.map((x) => x.l);
}
