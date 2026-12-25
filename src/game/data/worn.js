/* Things you wear that do something. The first of a kind: more will come, and all of them go through here.
     WORN["slot:piece"] = { fx: (c) => what it adds, in the same words as a trait, say: (c) => what the button says, or nothing if it is a secret }
   wornFx(c) is read by core/growth.js along with traits, rooms and perks, so anything a trait can change, this can change. */
/* how old he is, in the way that shows: 0 for three years, 1 for five more, 2 after that */
export const AGES_OF = [0, 3, 8];
export const falkorAge = (c) => { const n = c && c.falkor ? (c.year || 0) - c.falkor.y : 0; return n >= AGES_OF[2] ? 2 : n >= AGES_OF[1] ? 1 : 0; };
const LUCK = [10, 20, 30];
export const WORN = { "pet:falkor": { fx: (c) => (c.falkor ? { luck: LUCK[falkorAge(c)] } : null) } };
export const wornFx = (c) => Object.keys(WORN).map((k) => { const [slot, id] = k.split(":"); return (c.look || {})[slot] === id ? WORN[k].fx(c) : null; }).filter(Boolean);
export const wornSay = (c, slot, id) => { const w = WORN[slot + ":" + id]; return w && w.say && c ? w.say(c) : null; };
