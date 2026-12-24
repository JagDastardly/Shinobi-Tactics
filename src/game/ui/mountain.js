/* Whose faces are on the mountain over Konohagakure: everybody who has worn the hat, in order, once each. They look the
   way they look when you meet them. If you wore it, it is your face, and it is still there in your grandchildren's time */
import { mend, personLook, shave } from "../data/looks.js";
import { lookOfLife } from "./figures.js";

const NOBODY = ["Ishida of the hill", "Morino the older", "Kasumi of the bridge", "Aoki the lamplighter"]; const MOST = 10;
/* the wildest hair lies flatter in stone */
const FLAT = { bolt: "part", peaks: "slick", pomp: "sweep", flame: "tufts", mohawk: "short" };
const face = (name, look) => { const l = look ? mend(look) : personLook(name); return shave(look ? l : { ...l, hairF: FLAT[l.hairF] || l.hairF }, { age: 45 }); };
export function carvedOf(c) {
  const ln = c && c.line && c.line.konoha, seats = ln ? (ln.past || []).concat(ln.current ? [ln.current] : []) : []; const seen = [], out = [];
  seats.forEach((s) => { if (!s || s.caretaker || !s.name || seen.includes(s.name)) return; seen.push(s.name); out.push(s.player && s.name === c.name ? lookOfLife(c) : face(s.name, s.look)); });
  return out.length ? out.slice(-MOST) : NOBODY.map((n) => face(n));
}
