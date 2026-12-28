/* A bloodline of your own: what each power does in a fight, what it asks for, how it looks, and the two ways it
   can go each time it grows. The kinds and powers themselves are in clans/founding.js. */
import { EMBLEMS, crestPath } from "./emblems.js";
export const POWER_ROLES = {
  read: ["first"], pierce: ["crack"], bind: ["pin"], burn: ["rattle"], copy: ["leech"], warp: ["blind"], gravity: ["push", "rattle"], sever: ["seal"], foresee: ["snap"], command: ["fear", "rattle"],
  crush: ["crack", "rattle"], corrode: ["bleed"], freeze: ["pin"], shield: ["ward"], blade: ["bleed", "crack"], harden: ["ward"], surge: ["flurry"], regrow: ["drain"], track: ["finish"], invade: ["fear"], drain: ["leech", "seal"],
  shapes: ["echo"], ground: ["pin"], grow: ["crack", "push"], loose: ["blind"], beast: ["flurry"], feel: ["fear"], voice: ["numb", "rattle"], swarm: ["poison"], partner: ["rattle"], second: ["echo"], plants: ["pin"], seals: ["seal"], thread: ["pull"], puppet: ["bleed"], ink: ["blind"], brew: ["poison"], arms: ["flurry", "bleed"],
};
/* the more it asks, the more it does */
export const PRICES = {
  sight:  { t: "Sight", pow: 1.16, cost: 1, d: "It hits hardest. Each time the bloodline grows, you lose some of your sight for good." },
  health: { t: "Health", pow: 1.12, cost: 0.85, self: 7, d: "It hits hard and costs less chakra. Each attack takes a little of your health." },
  temper: { t: "Temper", pow: 1.12, cost: 0.95, d: "It hits hard. Whoever uses it in many fights gets sterner and more impulsive over the years." },
  weak:   { t: "A Weakness", pow: 1.1, cost: 0.9, d: "It hits hard and costs less chakra. One chakra release hurts everybody in the family much more." },
  strain: { t: "More Chakra", pow: 1.05, cost: 1.2, d: "It hits a little harder, and costs more chakra than other techniques." },
  chakra: { t: "Nothing Special", pow: 1, cost: 1, d: "It costs what every technique costs, and nothing else." },
};
export const pricesFor = (kind) => Object.keys(PRICES).filter((k) => k !== "sight" || kind === "dojutsu");
/* each time it grows, you choose. Two families who began alike do not end alike */
export const WAYS = {
  deep: { n: "Deeper", d: "Every technique of the blood hits harder." },
  mixed: { n: "Together", d: "It takes on something of the clan you married into. Every technique of the blood leaves what they are known for." },
  more: { n: "Another Calling", d: "The family begins to use its blood for something else as well. Its tree gets two more steps." },
  wide: { n: "Wider", d: "It costs less, and the children are born better at what the clan is good at." },
};
/* what it takes to grow: breakthroughs, the shrine, and generations behind you */
export const GROW = [{ bt: 3, shrine: 1, heirs: 0 }, { bt: 5, shrine: 2, heirs: 1 }, { bt: 8, shrine: 3, heirs: 2 }];
export const BLOOD_COLORS = ["#c0392b", "#d9772f", "#d9a92f", "#5d9a4a", "#2f8f7d", "#3f7fc4", "#5a4fae", "#9a4fae", "#c4547d", "#b9c3cc"];
/* crests, on a 100 by 100 square, cut in one piece */
export const CRESTS = {
  moon: ["Moon", "M62 14 A38 38 0 1 0 86 66 A30 30 0 1 1 62 14 Z"], peak: ["Two peaks", "M8 80 L36 26 L50 52 L62 34 L92 80 Z"], wave: ["Wave", "M8 62 C22 20 62 14 78 40 C64 34 54 42 56 54 C70 46 84 52 92 66 L92 82 L8 82 Z"], leaf: ["Three leaves", "M50 48 C30 38 34 14 50 6 C66 14 70 38 50 48 Z M46 54 C44 76 22 84 8 74 C8 56 26 44 46 54 Z M54 54 C74 44 92 56 92 74 C78 84 56 76 54 54 Z"],
  eye: ["Open eye", "M6 50 C26 18 74 18 94 50 C74 82 26 82 6 50 Z M50 34 A16 16 0 1 0 50 66 A16 16 0 1 0 50 34 Z"], fang: ["Fangs", "M14 14 L42 22 L30 88 Z M86 14 L58 22 L70 88 Z"], star: ["Cut star", "M50 4 L60 38 L96 50 L60 62 L50 96 L40 62 L4 50 L40 38 Z"], gate: ["Gate", "M6 22 C30 30 70 30 94 22 L92 36 L80 36 L80 90 L68 90 L68 50 L32 50 L32 90 L20 90 L20 36 L8 36 Z"],
  coil: ["Coil", "M50 8 A42 42 0 1 1 10 62 L24 58 A28 28 0 1 0 50 22 A20 20 0 1 0 68 50 L56 50 A9 9 0 1 1 50 36 Z"], crow: ["Bird", "M4 34 C22 30 36 38 48 50 C58 30 76 22 96 24 C86 36 82 48 70 58 C66 74 56 82 40 88 C46 78 46 70 42 64 C28 62 12 52 4 34 Z"],
};
/* and the newer ones, in groups (data/emblems.js) */
Object.entries(EMBLEMS).forEach(([k, [n, , e]]) => { CRESTS[k] = [n, crestPath(e)]; });
/* the iris, for blood that lives in the eyes */
export const IRISES = { petal: "Petals", cross: "Cross", slit: "Slit", rings: "Rings", star: "Star", hook: "Hooks", hex: "Lattice", drop: "Falling drops" };

/* A crest is written as one word: the emblem, how it is arranged, what is behind it, and the color of that. "fox", or "fox.three.shield.4".
   The first part alone is what it always was */
export const LAYS = { one: "One", two: "Two", three: "Three", five: "Five", ring: "In a Ring" }, BACKS = { round: "Round", square: "Square", shield: "Shield", banner: "Banner", drop: "Leaf", none: "None" }, CLOTHS = ["#f3e8cf", "#1d2233", "#2b1a22", "#5b2430", "#24483f", "#2a4468", "#4b3a6b", "#8b929c"];
export function crestOf(k) { const [id, lay, back, cloth] = String(k || "moon").split("."); const own = (o, x) => Object.prototype.hasOwnProperty.call(o, x); return { id: own(CRESTS, id) ? id : "moon", lay: own(LAYS, lay || "") ? lay : "one", back: own(BACKS, back || "") ? back : "round", cloth: CLOTHS[+cloth] ? +cloth : 0 }; }
export const crestWord = (o) => [o.id, o.lay, o.back, o.cloth].join(".").replace(/\.one\.round\.0$/, "");
