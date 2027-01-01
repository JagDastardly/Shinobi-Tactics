/* The Eight Gates, one by one. Whoever opens the fifth has the first four open as well, and all of them stay open until they are closed, or until the body cannot hold them anymore (combat/gates.js).
     g      its name, which is also the name of the technique: opening it is practiced like any other
     word   how it is counted           mark   the old sign for it. The eight gates are much older than any ninja: fortune tellers used them
     atk    how much harder hands and feet hit. Blades and thrown things get two thirds of that, ninjutsu a third, illusions nothing
     slip   how much harder they are to hit     move   tiles more on the field     pace   how much sooner they act again there
     cost   what opening it takes at once, as a part of all their health      turn   what it takes at the beginning of every turn
     shut   what is lost when it closes: [a part of their health, turns of weakness]
     years  what it takes off a life for good, each time (core/years.js)
     body   what you feel of it          new    what comes with it, as it stands on its button           arts   the techniques that need it
   The eighth is opened once in a life, and hardly anybody lives through it (systems/toll.js) */
export const GATE = [
  null,
  { g: "Gate of Opening", word: "first", mark: "開", atk: 1.2, slip: 2, move: 0, pace: 0, cost: 0.02, turn: 0.015, shut: [0.02, 1], arts: ["Front Lotus"],
    body: "Your muscles stop holding back.", new: "" },
  { g: "Gate of Healing", word: "second", mark: "休", atk: 1.3, slip: 2, move: 0, pace: 1, cost: 0, turn: 0.02, shut: [0.03, 1], rest: 0.15, arts: [],
    body: "You do not feel tired anymore.", new: "Once a fight you get 15% of your health and all of your Composure back." },
  { g: "Gate of Life", word: "third", mark: "生", atk: 1.5, slip: 5, move: 1, pace: 2, cost: 0.03, turn: 0.04, shut: [0.05, 2], arts: ["Reverse Lotus"],
    body: "Your blood runs faster, and your skin turns red.", new: "You move one tile further, and you are harder to hit." },
  { g: "Gate of Pain", word: "fourth", mark: "傷", atk: 1.7, slip: 7, move: 1, pace: 3, cost: 0.04, turn: 0.055, shut: [0.07, 2], breaks: 1, arts: [],
    body: "You are so fast that your muscles tear.", new: "No guard stops your hands and feet." },
  { g: "Gate of Limit", word: "fifth", mark: "杜", atk: 1.95, slip: 10, move: 1, pace: 5, cost: 0.05, turn: 0.075, shut: [0.1, 3], breaks: 1, arts: [],
    body: "You are faster and stronger than a body should be.", new: "You are much harder to hit, and on the field you act sooner." },
  { g: "Gate of View", word: "sixth", mark: "景", atk: 2.3, slip: 13, move: 2, pace: 6, cost: 0.06, turn: 0.095, shut: [0.13, 3], breaks: 1, burns: 1, wave: 1, years: 0.25, arts: ["Morning Peacock"],
    body: "Your fists are so fast that the air begins to burn.", new: "Everybody you hit burns. When you open it, whoever stands next to you is thrown back." },
  { g: "Gate of Wonder", word: "seventh", mark: "驚", atk: 2.8, slip: 16, move: 2, pace: 8, cost: 0.07, turn: 0.12, shut: [0.17, 4], breaks: 1, burns: 1, wave: 2, firm: 1, years: 0.5, arts: ["Daytime Tiger"],
    body: "The sweat on your skin turns to blue steam.", new: "Nothing makes you lose a turn. When you open it, whoever stands next to you is thrown back." },
  { g: "Gate of Death", word: "eighth", mark: "死", atk: 4.2, def: 1.9, slip: 20, move: 3, pace: 12, cost: 0, turn: 0, shut: [1, 9], breaks: 1, burns: 1, wave: 3, firm: 1, last: 1, turns: 4, arts: ["Evening Elephant", "Night Guy"],
    body: "Your blood turns to red steam, and nothing hurts anymore.", new: "All of your health and chakra come back, and for four turns nothing can bring you down. Then your body gives out." },
];
export const GATE_NAMES = GATE.slice(1).map((q) => q.g);
/* which Gate a technique belongs to: itself (Gate of Life: 3), or the one that has to be open for it (Reverse Lotus: 3). 0 for everything else */
const NO = Object.fromEntries(GATE_NAMES.map((n, i) => [n, i + 1])), NEEDS = Object.fromEntries(GATE.flatMap((q, i) => (q ? q.arts.map((n) => [n, i]) : [])));
export const gateNo = (n) => NO[n] || 0;
export const gateFor = (n) => NEEDS[n] || 0;
/* everything that somebody can no longer do when their Gates are shut for good. Whoever knew the Lotus before they opened a Gate keeps it */
export const GATE_ARTS = GATE_NAMES.concat("Daytime Tiger", "Evening Elephant", "Night Guy");
/* the chance to live through the eighth, in a hundred: 10 for anybody, and up to 50 for somebody with the highest Destiny. It is never shown: it would say what their Destiny is */
export const gateOdds = (destiny) => Math.round(10 + 40 * Math.max(0, Math.min(1, ((destiny || 1) - 1) / 99)));
/* how many Gates people from the histories open, and everybody else who can do it (combat/foes.js) */
export const GATES_OF = { guy: 7, guyYoung: 6, lee: 5, gates4: 4, gates6: 6 };
