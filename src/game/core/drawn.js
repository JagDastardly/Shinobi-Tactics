/* Whom somebody could fall in love with. It follows from the name, stays the same for a whole life, and is not written anywhere a player can read it: it only shows in what somebody does, and in how they answer.
     couldLove(name, g, to)   whether this person, who is g, could love somebody who is `to`
     partnerOf(name, g)       the gender of somebody they would be together with
   About one in twenty people is not drawn to the other gender alone, half of them to both. The people of the story keep to their story */
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
export const drawnTo = (n) => { const h = hash("heart of " + n) % 1000; return h < 25 ? "same" : h < 50 ? "both" : "other"; };
export const other = (g) => (g === "f" ? "m" : "f");
export const couldLove = (n, g, to) => { const d = drawnTo(n); return d === "both" || (d === "same") === ((g === "f") === (to === "f")); };
export const partnerOf = (n, g) => { const d = drawnTo(n); return d === "same" || (d === "both" && hash("with " + n) % 2 === 0) ? (g === "f" ? "f" : "m") : other(g); };
