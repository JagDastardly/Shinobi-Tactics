/* What somebody and the people of their squad have been through together, for whoever is already grown when you play on as them (systems/oldsquad.js).
     who   "mate" or "sensei"
     t     in the words of the other person, as in every memory (world/memory.js). {pl} is a place near the village
     rel   what it did to their Trust. r: to their Respect
     k     a reason from CAUSES in data/cell.js, if they held it against you
     at    how many years after the squad was put together: [from, to]
     off   how many years after you were made a Chunin, for what has to do with that year
     ok    (c, p) when it fits. exam: there have to be Chunin Exams where you live
   To add something: a line here */
export const SHARED = [
  { who: "mate", at: [0, 3], rel: 10, r: 5, t: "You carried me home from a mission near {pl} after I had broken my ankle" },
  { who: "mate", at: [0, 1], rel: 7, t: "You shared your food with me for a whole week after I had lost my pack in the river" },
  { who: "mate", at: [1, 4], rel: 7, t: "You took my watch three nights in a row when I was ill on the road to {pl}" },
  { who: "mate", at: [1, 5], rel: 9, t: "You came to my grandmother's funeral, and stayed until everybody else had gone home" },
  { who: "mate", at: [0, 4], rel: 5, r: 6, t: "You told everybody that the plan near {pl} had been mine, because it was" },
  { who: "mate", at: [2, 5], rel: 8, r: 6, exam: 1, ok: (c, p) => c.rank >= 3 && p.rank >= 3, t: "You trained with me every evening for a month before I passed the Chunin Exams" },
  { who: "mate", at: [1, 4], off: -1, rel: 8, exam: 1, ok: (c, p) => c.rank >= 3 && p.rank >= 3, t: "You failed your first Chunin Exams together with me, and we passed the next ones together" },
  { who: "mate", at: [2, 6], rel: 6, t: "You lent me the money for my first good sword, and never asked for it" },
  { who: "mate", at: [0, 1], rel: 3, t: "You fell into the river on our first mission, and I still tell people about it" },
  { who: "mate", at: [0, 2], rel: 6, t: "You and I painted a mustache on a statue in front of the main gate, and nobody ever found out" },
  { who: "mate", at: [1, 4], rel: 4, r: 8, t: "You held the road near {pl} alone until the client was safe" },
  { who: "mate", at: [0, 3], rel: -5, r: -2, k: "told", t: "You reported me for falling asleep on watch near {pl}" },
  { who: "mate", at: [1, 4], rel: -5, k: "credit", t: "You told our sensei that the plan near {pl} had been yours. It was mine" },
  { who: "mate", at: [2, 6], rel: -4, k: "alone", t: "You promised to come to my sister's wedding, and took a mission instead" },
  { who: "mate", at: [1, 4], rel: -5, k: "lied", t: "You told me that the mission near {pl} had failed because of the weather. That was not true" },
  { who: "mate", at: [2, 6], off: 0, rel: -3, k: "passed", exam: 1, ok: (c, p) => c.rank >= 3 && c.rank >= p.rank, t: "You were made a Chunin before me" },

  { who: "sensei", at: [0, 0], rel: 4, r: 8, t: "You were the first of the three to walk up a tree without using your hands" },
  { who: "sensei", at: [0, 2], rel: 5, r: 3, t: "You came to training with a fever, and fell asleep standing up" },
  { who: "sensei", at: [1, 4], rel: 1, r: 9, t: "You told me near {pl} that my plan would not work, and you were right" },
  { who: "sensei", at: [1, 4], rel: 9, r: 9, t: "You brought the other two home from a mission near {pl} after I had been wounded" },
  { who: "sensei", at: [0, 3], rel: 5, r: 2, t: "You asked me more questions than the other two together" },
  { who: "sensei", at: [1, 4], rel: 4, r: 5, t: "You ignored an order near {pl} and went back for one of your teammates" },
  { who: "sensei", at: [0, 2], rel: -4, r: -3, t: "You ran ahead on your own near {pl}, and I had to come and find you" },
  { who: "sensei", at: [0, 3], rel: -3, t: "You argued with me in front of a client near {pl}" },
];
