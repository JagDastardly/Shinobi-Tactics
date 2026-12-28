/* The compound. Nine rooms, three levels each. It belongs to the line, not to one person: whoever is born
   in it gets what is in it. fx uses the same words as a trait (see data/gifts.js); the odd ones out are read
   where they matter: kin (children inherit more), points (legacy points), keep (money for the heir), warm (bonds). */
export const WORKS = 3; /* that one life can have done */
export const PRICE = [60000, 220000, 600000], PLOT = 40000;
export const ROOMS = {
  hearth:  { n: "The Main Hall", x: 0.8, d: "The room where everybody meets.", say: ["Everybody in the house gets on a little better every year, and you recover a little health.", "More of both.", "Much more of both."], fx: (l) => ({ warm: l, heal: l * 0.7 }) },
  dojo:    { n: "The Dojo", x: 1, d: "The room where the family trains.", say: ["Taijutsu, speed and strength come a little faster.", "Faster again.", "Much faster."], fx: (l) => ({ learn: { tai: 0.05 * l, spd: 0.05 * l, str: 0.05 * l } }) },
  library: { n: "The Library", x: 1.1, d: "Books and scrolls from four generations, with notes in the margins.", say: ["Techniques are learned faster, and so are ninjutsu and intellect.", "Faster again.", "Much faster."], fx: (l) => ({ study: 0.08 * l, learn: { nin: 0.04 * l, int: 0.05 * l } }) },
  pond:    { n: "The Still Pond", x: 1, d: "You stand on the water every morning, until you do not fall in anymore.", say: ["Chakra, control and genjutsu come a little faster.", "Faster again, and you are steadier.", "Much faster, and you are steadier."], fx: (l) => ({ learn: { cha: 0.05 * l, con: 0.05 * l, gen: 0.05 * l }, poise: l * 2 }) },
  nursery: { n: "The Nursery", x: 1.2, d: "The room of the children, with their heights cut into the door frame.", say: ["Children are likelier to take after the family.", "Likelier again.", "Much likelier, and their talents are stronger."], fx: (l) => ({ kin: l }) },
  baths:   { n: "The Bath House", x: 0.9, d: "A bath house made of cedar wood.", say: ["You recover a little health every year, and have a little more HP in a fight.", "More of both.", "Much more of both."], fx: (l) => ({ heal: l, hp: l * 5 }) },
  shrine:  { n: "The Shrine", x: 1.3, d: "A name on a strip of wood for each of you, and room for more.", say: ["Every life in this house leaves one more legacy point.", "Two more.", "Three more."], fx: (l) => ({ points: l }) },
  strong:  { n: "The Strongroom", x: 0.9, d: "The door is older than the village.", say: ["Half your money reaches whoever is next, in place of a third.", "Two thirds of it.", "Nearly all of it."], fx: (l) => ({ keep: [0, 0.15, 0.31, 0.5][l] }) },
  wall:    { n: "The Outer Wall", x: 1, d: "A wall around the house, with a gate that can be locked.", say: ["A little more defense in every fight, because you have learned to hold out here.", "More defense.", "Much more defense, and you are surprised less often."], fx: (l) => ({ def: l * 2, read: l * 2 }) },
};
export const levelOf = (c, id) => ((c.house && c.house.rooms) || {})[id] || 0;
export const levels = (c) => Object.keys(ROOMS).reduce((a, id) => a + levelOf(c, id), 0);
/* what the family's builders take off the price: the Architect perk */
export const archOf = (c) => ((((c || {}).kin || {}).perks) || {}).arch || 0;
export const thrift = (c) => 1 - archOf(c) * 0.12 - strLevel(c, "wealth") * 0.02;
export const costOf = (c, id) => Math.round((PRICE[levelOf(c, id)] || 0) * ROOMS[id].x * thrift(c) / 1000) * 1000;
export const worksOf = (c) => WORKS + (archOf(c) >= 3 ? 1 : 0);
/* can you still go in at the front door? Your own land is yours whoever you have fallen out with */
export const atHome = (c) => !!c.house && (!c.rogue || !!c.house.own || !!c.founded);
/* a clan that was there before you has walls already. The elders decide the rest */
const FOR = { nin: "library", int: "library", tai: "dojo", spd: "dojo", str: "dojo", gen: "pond", cha: "pond", con: "pond" };
/* p: how well the clan is doing in the year you are born into it */
export function bornHouse(b, p) { const top = Object.keys(b || {}).sort((x, y) => b[y] - b[x])[0]; const main = FOR[top] || "library", q = p === undefined ? 60 : p; const rooms = { [main]: q >= 42 ? 2 : 1 }; if (q >= 7) rooms.hearth = 1; if (q >= 24) rooms.wall = 1; if (q >= 42) rooms.nursery = 1; if (q >= 60) rooms.shrine = 1; if (q >= 76) rooms.strong = 1; return { rooms, log: [], gen: 0 }; }
export const houseFx = (c) => (atHome(c) ? [HOUSE_POWER(c)].concat(Object.keys(ROOMS).filter((id) => levelOf(c, id) && !(c.house.hurt || {})[id]).map((id) => ROOMS[id].fx(levelOf(c, id)))) : []);
export const houseSum = (c, k) => houseFx(c).reduce((a, f) => a + (typeof f[k] === "number" ? f[k] : 0), 0);
/* what people call it */
export const houseWord = (n) => (n >= 24 ? "There is nothing like it in five countries." : n >= 16 ? "People slow down when they walk past it." : n >= 9 ? "A compound with a name of its own." : n >= 4 ? "A good house, and getting better." : n >= 1 ? "A house, with one room somebody cared about." : "A plot of land, a stove and a gate that sticks.");
/* ---- what a family is made of ---- systems/strength.js. STEPS: what it takes to reach each of ten levels */
export const STEPS = [8, 20, 40, 70, 110, 160, 225, 300, 390, 500];
export const strLevel = (c, k) => { const n = ((((c || {}).house || {}).str) || {})[k] || 0; let l = 0; while (l < STEPS.length && n >= STEPS[l]) l += 1; return l; };
export const STRENGTHS = {
  people: { n: "People", d: "The size of the family and how well its children are raised.", how: "Marriages, children, students, and training the young.", does: (l) => "Children learn " + Math.round(l * 1.2) + "% faster until sixteen.", up: ["There are enough of you now to need a bigger table.", "Somebody had to ask which cousin you meant.", "The young ones have started training each other, and arguing about who won.", "There is a rota for the bath."] },
  wealth: { n: "Wealth", d: "Yearly income and cheaper building.", how: "Trade, contracts, and building.", does: (l) => money0(l * 5000) + " a year, and building costs " + l * 2 + "% less.", up: ["The family has a shop. It sells rope.", "The rope is quite well known.", "There is an office, and somebody in it who will not let you see the books.", "You have been asked for a loan by somebody who has a castle."] },
  arts: { n: "Arts", d: "The techniques the family knows and how well it teaches them.", how: "Learning techniques, inventing them, and copying out the library.", does: (l) => "Techniques are learned " + Math.round(l * 1.5) + "% faster." + (l >= 5 ? " One more point when you invent a jutsu." : "") + (l >= 8 ? " One more invention in a lifetime." : ""), up: ["There are enough scrolls to need a shelf.", "The shelf has been given a name.", "Somebody from the Academy came to ask whether they could copy a page.", "You have had to put a lock on it."] },
  name: { n: "Name", d: "The family's reputation.", how: "Rank, fights won, and being good company.", does: (l) => "Your standing recovers by itself up to " + (40 + l * 3) + ", and children start with " + l + " more.", up: ["The man at the gate knows your surname.", "They spelled it right on the invitation.", "Somebody has named a noodle dish after you. It is all right.", "Children you have never met are playing at being you."] },
  blood: { n: "Blood", d: "How strongly talent and bloodline pass to children.", how: "Breakthroughs, and keeping the shrine.", does: (l) => "What the family is good at goes " + (l * 0.6).toFixed(1).replace(".0", "") + " further. Children make stronger vessels.", up: ["The baby has your grandfather's frown.", "Three of you sneezed at the same moment, in different rooms.", "The medics have asked for a sample. You said no.", "People can tell which family it is from the back."] },
};
const money0 = (n) => "¥" + n.toLocaleString("en-US");
/* one at a time, and it goes on until somebody changes it. gives: a year */
export const ORDERS = {
  young: { n: "Train the Young", d: "Teach the children every morning.", main: "people", gives: { people: 4 } }, adopt: { n: "Take People In", d: "Give orphans and outsiders a home.", main: "people", gives: { people: 3, name: 2 }, cost: 20000 },
  trade: { n: "Open a Trade", d: "Run a shop for steady income.", main: "wealth", gives: { wealth: 4 } }, contract: { n: "Take on Contracts", d: "Do guard and delivery work for pay.", main: "wealth", gives: { wealth: 3, name: 1.5 } },
  copy: { n: "Copy the Library", d: "Write down every technique the family knows.", main: "arts", gives: { arts: 4 }, cost: 10000 }, teach: { n: "Teach Each Other", d: "Each person teaches the others one skill.", main: "arts", gives: { arts: 2.5, people: 2 } },
  court: { n: "Court an Ally", d: "Build ties with another family.", main: "name", gives: { name: 4 }, cost: 15000 }, honor: { n: "Take the Hard Missions", d: "Accept the dangerous jobs that others refuse.", main: "name", gives: { name: 3.5, blood: 1 } },
  shrine: { n: "Keep the Shrine", d: "Honor the ancestors to strengthen the bloodline.", main: "blood", gives: { blood: 4 } }, match: { n: "Arrange Matches", d: "Choose partners who make the bloodline stronger.", main: "blood", gives: { blood: 3, people: 1.5 } },
};
/* things that take more than one life. need: sessions, roughly six to a session. fx: as for a room */
export const PROJECTS = {
  school: { n: "The School", d: "Children of the family learn faster.", need: 150, fx: { young: 0.05 }, say: "Children learn 5% faster until sixteen.", start: "There are six chairs, and none of them has the right height for a child.", work: ["You taught the small ones to count, and then to stand still. Counting was easier.", "You fixed the roof, and gave a lesson from up there."], end: "The school has a bell now. You can hear it from the river." },
  wing: { n: "The Library Wing", d: "Techniques are learned faster.", need: 130, fx: { study: 0.08 }, say: "Techniques are learned 8% faster.", start: "You have started by carrying everything out into the yard. It has started to rain.", work: ["You read more than you carried.", "You found a scroll that everybody had thought was lost, and it was not very good."], end: "The library wing is finished. There is one empty shelf, on purpose." },
  orchard: { n: "The Orchard", d: "Pays the family every year.", need: 120, fx: {}, say: "¥20,000 a year.", start: "You planted two hundred trees. They are as thin as sticks.", work: ["You dug a ditch, and it was in the right place.", "You watered the trees every evening for a month."], end: "All of the trees flowered in the same week, and people came to look at them." },
  spring: { n: "The Hot Spring", d: "Everyone in the family heals better.", need: 140, fx: { heal: 1.5 }, say: "Everybody in the family heals faster and ages later.", start: "Your uncle says that there is hot water under the vegetable patch. He is standing on the vegetable patch.", work: ["You dug all day, and hit a pipe that belongs to next door.", "It was warm at the bottom. You kept your feet there for an hour."], end: "The bath is open. Your uncle has hardly come out for two days." },
  bridge: { n: "The Bridge", d: "A gift to the village. Children start with better standing.", need: 110, fx: {}, say: "Every child of the family starts with better standing.", start: "You told the council that you would build it. They asked what you wanted. You had not thought about that.", work: ["You carried stones all day, and your hands hurt.", "An old woman has been bringing you soup. She has been waiting for this bridge for forty years."], end: "The old woman went over it first. She went back again, and then she went over it once more." },
  bell: { n: "The Bell for the Dead", d: "Carries the name of every family member who has died. Each life leaves one more legacy point.", need: 170, fx: { points: 1 }, say: "Every life in the family leaves one more legacy point.", start: "You wrote out the list. It took longer than you had thought it would.", work: ["You went to see a cousin about a name. You stayed for supper.", "They poured it, and it cracked. You will do it again."], end: "The bell is rung once a year, for everybody who has died." },
};
export const projFx = (c) => { const d = ((((c || {}).house || {}).proj) || {}).done || {}; return Object.keys(d).filter((id) => PROJECTS[id]).map((id) => PROJECTS[id].fx); };
/* what all of it adds up to, in the words a trait uses. young: only until sixteen. good: the skills the family is known for */
export function HOUSE_POWER(c) {
  if (!c || !c.house || !atHome(c)) return {}; const P = projFx(c), sum = (k) => P.reduce((a, f) => a + (f[k] || 0), 0), l = (k) => strLevel(c, k); const young = (c.age || 0) <= 16 ? l("people") * 0.012 + sum("young") : 0, o = { study: l("arts") * 0.015 + sum("study"), heal: sum("heal"), points: sum("points"), learn: young ? { all: young } : {}, pot: {} };
  const b = l("blood") * 0.6; if (b) ((c.myClan || {}).good || c.house.good || []).forEach((k) => { o.pot[k] = (o.pot[k] || 0) + b; }); return o;
}
