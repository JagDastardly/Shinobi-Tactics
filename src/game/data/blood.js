/* A bloodline of your own: what each power does in a fight, what it asks for, how it looks, and the two ways it
   can go each time it grows. The kinds and powers themselves are in clans/founding.js. */
export const POWER_ROLES = {
  read: ["first"], pierce: ["crack"], bind: ["pin"], burn: ["rattle"], copy: ["leech"], warp: ["blind"], gravity: ["push", "rattle"], sever: ["seal"], foresee: ["snap"], command: ["fear", "rattle"],
  crush: ["crack", "rattle"], corrode: ["bleed"], freeze: ["pin"], shield: ["ward"], blade: ["bleed", "crack"], harden: ["ward"], surge: ["flurry"], regrow: ["drain"], track: ["finish"], invade: ["fear"], drain: ["leech", "seal"],
};
/* the more it asks, the more it does */
export const PRICES = {
  sight:  { pow: 1.16, cost: 1, d: "Hits hardest. Every time it grows, you lose some of your sight for good." },
  health: { pow: 1.12, cost: 0.85, self: 7, d: "Hits hard and is cheap to use. Each use takes a little of your health." },
  strain: { pow: 1.04, cost: 1.2, d: "Costs more chakra than it should." },
  chakra: { pow: 1, cost: 1, d: "Nothing but the chakra. The safest, and the plainest." },
};
/* each time it grows, you choose. Two families who began alike do not end alike */
export const WAYS = {
  deep: { n: "Deeper", d: "Every technique of the blood hits harder." },
  mixed: { n: "Together", d: "It takes on something of the clan you married into. Every technique of the blood leaves what they are known for." },
  wide: { n: "Wider", d: "It costs less, and the children are born better at what the clan is good at." },
};
/* what it takes to grow: breakthroughs, the shrine, and generations behind you */
export const GROW = [{ bt: 3, shrine: 1, heirs: 0 }, { bt: 5, shrine: 2, heirs: 1 }, { bt: 8, shrine: 3, heirs: 2 }];
export const BLOOD_COLOURS = ["#c0392b", "#d9772f", "#d9a92f", "#5d9a4a", "#2f8f7d", "#3f7fc4", "#5a4fae", "#9a4fae", "#c4547d", "#b9c3cc"];
/* crests, on a 100 by 100 square, cut in one piece */
export const CRESTS = {
  moon: ["Moon", "M62 14 A38 38 0 1 0 86 66 A30 30 0 1 1 62 14 Z"], peak: ["Two peaks", "M8 80 L36 26 L50 52 L62 34 L92 80 Z"], wave: ["Wave", "M8 62 C22 20 62 14 78 40 C64 34 54 42 56 54 C70 46 84 52 92 66 L92 82 L8 82 Z"], leaf: ["Three leaves", "M50 48 C30 38 34 14 50 6 C66 14 70 38 50 48 Z M46 54 C44 76 22 84 8 74 C8 56 26 44 46 54 Z M54 54 C74 44 92 56 92 74 C78 84 56 76 54 54 Z"],
  eye: ["Open eye", "M6 50 C26 18 74 18 94 50 C74 82 26 82 6 50 Z M50 34 A16 16 0 1 0 50 66 A16 16 0 1 0 50 34 Z"], fang: ["Fangs", "M14 14 L42 22 L30 88 Z M86 14 L58 22 L70 88 Z"], star: ["Cut star", "M50 4 L60 38 L96 50 L60 62 L50 96 L40 62 L4 50 L40 38 Z"], gate: ["Gate", "M6 22 C30 30 70 30 94 22 L92 36 L80 36 L80 90 L68 90 L68 50 L32 50 L32 90 L20 90 L20 36 L8 36 Z"],
  coil: ["Coil", "M50 8 A42 42 0 1 1 10 62 L24 58 A28 28 0 1 0 50 22 A20 20 0 1 0 68 50 L56 50 A9 9 0 1 1 50 36 Z"], crow: ["Bird", "M4 34 C22 30 36 38 48 50 C58 30 76 22 96 24 C86 36 82 48 70 58 C66 74 56 82 40 88 C46 78 46 70 42 64 C28 62 12 52 4 34 Z"],
};
/* the iris, for blood that lives in the eyes */
export const IRISES = { petal: "Petals", cross: "Cross", slit: "Slit", rings: "Rings", star: "Star", hook: "Hooks", hex: "Lattice", drop: "Falling drops" };
