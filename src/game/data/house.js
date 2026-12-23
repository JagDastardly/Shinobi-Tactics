/* The compound. Nine rooms, three levels each. It belongs to the line, not to one person: whoever is born
   in it gets what is in it. fx uses the same words as a trait (see data/gifts.js); the odd ones out are read
   where they matter: kin (children inherit more), points (legacy points), keep (money for the heir), warm (bonds). */
export const WORKS = 3; /* that one life can have done */
export const PRICE = [60000, 220000, 600000], PLOT = 40000;
export const ROOMS = {
  hearth:  { n: "The Main Hall", x: 0.8, d: "Everybody ends up in here.", say: ["The bonds of everybody under the roof grow by themselves, a little.", "They grow faster, and you are ill less.", "Nobody who has eaten here has ever quite left."], fx: (l) => ({ warm: l, heal: l * 0.7 }) },
  dojo:    { n: "The Dojo", x: 1, d: "The floor is worn into two shallow dips, a fighting stance apart.", say: ["Taijutsu, speed and strength come a little faster.", "Faster again.", "Faster still. People ask to see the floor."], fx: (l) => ({ learn: { tai: 0.05 * l, spd: 0.05 * l, str: 0.05 * l } }) },
  library: { n: "The Library", x: 1.1, d: "Four generations of handwriting, arguing in the margins.", say: ["Techniques are learned faster, and so are ninjutsu and intellect.", "Faster again.", "Faster still. There is a ladder now."], fx: (l) => ({ study: 0.08 * l, learn: { nin: 0.04 * l, int: 0.05 * l } }) },
  pond:    { n: "The Still Pond", x: 1, d: "You stand on it every morning until you stop falling in.", say: ["Chakra, control and genjutsu come a little faster.", "Faster again, and you are steadier.", "Faster still. The carp are not impressed."], fx: (l) => ({ learn: { cha: 0.05 * l, con: 0.05 * l, gen: 0.05 * l }, poise: l * 2 }) },
  nursery: { n: "The Nursery", x: 1.2, d: "Heights cut into the doorframe, with names.", say: ["Children are likelier to take after the family.", "Likelier again.", "Likelier still, and what they are given, they are given clearly."], fx: (l) => ({ kin: l }) },
  baths:   { n: "The Bath House", x: 0.9, d: "Cedar, steam, and no conversation.", say: ["You mend a little every year.", "You mend well.", "You mend, and you age more slowly."], fx: (l) => ({ heal: l, hp: l * 5 }) },
  shrine:  { n: "The Shrine", x: 1.3, d: "A name on a strip of wood for each of you, and room for more.", say: ["Every life in this house leaves one more legacy point.", "Two more.", "Three more."], fx: (l) => ({ points: l }) },
  strong:  { n: "The Strongroom", x: 0.9, d: "The door is older than the village.", say: ["Half your money reaches whoever is next, in place of a third.", "Two thirds of it.", "Nearly all of it."], fx: (l) => ({ keep: [0, 0.15, 0.31, 0.5][l] }) },
  wall:    { n: "The Outer Wall", x: 1, d: "Nobody in this family has ever been surprised at home.", say: ["You learned to stand your ground here. A little more defence.", "More defence.", "A good deal more defence, and you see things coming."], fx: (l) => ({ def: l * 2, read: l * 2 }) },
};
export const levelOf = (c, id) => ((c.house && c.house.rooms) || {})[id] || 0;
export const levels = (c) => Object.keys(ROOMS).reduce((a, id) => a + levelOf(c, id), 0);
export const costOf = (c, id) => Math.round((PRICE[levelOf(c, id)] || 0) * ROOMS[id].x / 1000) * 1000;
/* can you still go in at the front door? Your own land is yours whoever you have fallen out with */
export const atHome = (c) => !!c.house && (!c.rogue || !!c.house.own || !!c.founded);
/* a clan that was there before you has walls already. The elders decide the rest */
const FOR = { nin: "library", int: "library", tai: "dojo", spd: "dojo", str: "dojo", gen: "pond", cha: "pond", con: "pond" };
/* p: how well the clan is doing in the year you are born into it */
export function bornHouse(b, p) { const top = Object.keys(b || {}).sort((x, y) => b[y] - b[x])[0]; const main = FOR[top] || "library", q = p === undefined ? 60 : p; const rooms = { [main]: q >= 42 ? 2 : 1 }; if (q >= 7) rooms.hearth = 1; if (q >= 24) rooms.wall = 1; if (q >= 42) rooms.nursery = 1; if (q >= 60) rooms.shrine = 1; if (q >= 76) rooms.strong = 1; return { rooms, log: [], gen: 0 }; }
export const houseFx = (c) => (atHome(c) ? Object.keys(ROOMS).filter((id) => levelOf(c, id) && !(c.house.hurt || {})[id]).map((id) => ROOMS[id].fx(levelOf(c, id))) : []);
export const houseSum = (c, k) => houseFx(c).reduce((a, f) => a + (typeof f[k] === "number" ? f[k] : 0), 0);
/* what people call it */
export const houseWord = (n) => (n >= 24 ? "There is nothing like it in five countries." : n >= 16 ? "People slow down when they walk past it." : n >= 9 ? "A compound with a name of its own." : n >= 4 ? "A good house, and getting better." : n >= 1 ? "A house, with one room somebody cared about." : "A plot of land, a stove and a gate that sticks.");
