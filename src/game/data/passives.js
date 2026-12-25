/* Habits: things you no longer have to think about. They are always on, and you keep a few at a time.
   need: [words, (c) => true when you have earned it]. spec: only that speciality can use it.
   fx: anything gearVal understands. gp: a gear perk (data/gear.js). Anything else is read by combat/passives.js. */
import { power } from "../core/helpers.js";
const st = (c, k, n) => ((c.stats || {})[k] || 0) >= n;
const S = (id, n, d, rank, stat, at, words, rest) => ({ id: id, n, d, spec: id.split("_")[0], need: [words, (c) => c.specialty === id.split("_")[0] && (c.rank >= rank || c.rogue && power(c) >= rank * 15) && st(c, stat, at)], ...rest });
export const PASSIVES = [
  /* anybody's */
  { id: "hands", n: "Calloused Hands", d: "Fists and weapons hit a little harder.", need: ["Win 3 fights", (c) => (c.wins || 0) >= 3], fx: { atk: 4 } },
  { id: "breath", n: "Better Focus", d: "Focus gives back 20 more chakra.", need: ["Chakra at C", (c) => st(c, "cha", 30)], gp: { breath: 2 } },
  { id: "feet", n: "Steady Stance", d: "Your composure takes more to break.", need: ["Win 10 fights", (c) => (c.wins || 0) >= 10], fx: { poise: 11 } },
  { id: "sleeper", n: "Reads Opponents", d: "You read what they are about to do much more often.", need: ["10 missions", (c) => (c.missions || 0) >= 10], fx: { read: 14 } },
  { id: "fresh", n: "Unpredictable", d: "You can use a technique twice running before they start to read it.", need: ["Know 12 techniques", (c) => (c.jutsu || []).length >= 12] },
  { id: "skin", n: "Thick Skin", d: "Burns, poison and the rest leave you a turn sooner.", need: ["Win a fight you were dying in", (c) => (c.brinks || 0) >= 1], fx: { tough: 1 } },
  { id: "patience", n: "Finisher", d: "15% more against anybody below a third of their health.", need: ["Win 15 fights", (c) => (c.wins || 0) >= 15] },
  { id: "opening", n: "Strong Start", d: "18% more while their composure is untouched.", need: ["Beat 3 people at your level or above", (c) => (c.upsets || 0) >= 3] },
  { id: "pouch", n: "Quick Items", d: "Your first item each turn is free.", need: ["30 missions", (c) => (c.missions || 0) >= 30], gp: { quick: 1 } },
  { id: "wheel", n: "Nature Expert", d: "Beating their nature is worth 8% more.", need: ["Ninjutsu at C", (c) => st(c, "nin", 30)] },
  { id: "second", n: "Second Nature Expert", d: "Techniques of any release but your strongest hit 12% harder.", need: ["Two chakra releases", (c) => (c.natures || []).length >= 2] },
  { id: "stubborn", n: "Hard to Fool", d: "You break out of illusions much more easily.", need: ["Intellect at C", (c) => st(c, "int", 30)] },
  { id: "old", n: "Second Wind", d: "Once a fight, below a quarter health, you find a breath of chakra and speed.", need: ["35 years old, and 20 fights won", (c) => c.age >= 35 && (c.wins || 0) >= 20], fx: { second: 1 } },
  /* the specialities, two each */
  S("nin_short", "Short Seals", "Ninjutsu costs a tenth less chakra.", 2, "nin", 30, "Ninjutsu at C"),
  S("nin_over", "Stronger Big Techniques", "Whatever takes you a turn to form lands 15% harder.", 4, "nin", 60, "Jonin, and Ninjutsu at A"),
  S("tai_shins", "Iron Shins", "Your hits cost them more composure.", 2, "tai", 30, "Taijutsu at C", { gp: { weight: 1 } }),
  S("tai_space", "Close Fighter", "At close range, fists hit 10% harder.", 4, "tai", 60, "Jonin, and Taijutsu at A"),
  S("gen_voice", "Quiet Illusions", "Your illusions are harder to miss with, and harder to notice.", 2, "gen", 30, "Genjutsu at C"),
  S("gen_layers", "Layered Illusions", "Every layer they are under makes your illusions hit harder.", 4, "gen", 60, "Jonin, and Genjutsu at A"),
  S("med_pulse", "Heals in Combat", "You get back 2% of your health every turn.", 2, "con", 30, "Control at C"),
  S("med_where", "Anatomy Knowledge", "Fists and weapons hit 15% harder.", 4, "con", 60, "Jonin, and Control at A"),
  S("sen_lean", "Hard to Hit", "You are harder to hit.", 2, "int", 30, "Intellect at C", { fx: { eva: 7 } }),
  S("sen_gap", "Finds Openings", "More of your hits are critical.", 4, "int", 60, "Jonin, and Intellect at A", { gp: { keen: 1 } }),
  S("sum_pact", "Summon's Protection", "More health in a fight. Something is looking after you.", 2, "cha", 30, "Chakra at C", { fx: { hp: 26 } }),
  S("sum_blood", "Stronger Summons", "Whatever you call comes a fifth stronger.", 4, "cha", 60, "Jonin, and Chakra at A"),
  S("fuin_skin", "Shield Seals", "You start every fight behind a thicker shield.", 2, "nin", 30, "Ninjutsu at C", { gp: { ward: 1 } }),
  S("fuin_tight", "Lasting Seals", "What you do to them lasts a turn longer.", 4, "nin", 60, "Jonin, and Ninjutsu at A", { fx: { long: 1 } }),
  S("ken_draw", "First Strike", "The first technique you use in a fight hits a third harder.", 2, "tai", 30, "Taijutsu at C"),
  S("ken_edge", "Punish Bleeding", "Everything hits harder while they are bleeding.", 4, "tai", 60, "Jonin, and Taijutsu at A", { gp: { edge: 1 } }),
  S("pup_joint", "Poisoned Weapons", "Your physical hits may poison.", 2, "con", 30, "Control at C", { gp: { venom: 1 } }),
  S("pup_string", "Stronger Puppet", "Your puppet is stronger.", 4, "con", 60, "Jonin, and Control at A"),
  S("wep_edge", "Sharp Edges", "Your physical hits may open a wound.", 2, "tai", 30, "Taijutsu at C", { gp: { serrated: 1 } }),
  S("wep_arc", "Ranged Expert", "At mid and long range, weapons and fists hit 12% harder.", 4, "tai", 60, "Jonin, and Taijutsu at A"),
];
export const PAS = Object.fromEntries(PASSIVES.map((p) => [p.id, p]));

/* what can be done to a technique to make it yours. One technique at a time, and never a legendary one */
export const TWISTS = {
  light: { n: "Cheaper", d: "Costs a third less chakra.", f: (m) => { m.cost = Math.max(1, Math.round((m.cost || 0) * 0.67)); } },
  heavy: { n: "Stronger", d: "Hits 15% harder.", f: (m) => { m.pow = Math.round((m.pow || 0) * 1.15); } },
  unseen: { n: "Hard to Read", d: "They never get used to it, however often you use it.", f: (m) => { m.unseen = true; } },
  crack: { n: "Guard Breaker", d: "Also breaks guards.", role: "crack" },
  snap: { n: "Interrupting", d: "Also interrupts whatever they are forming.", role: "snap" },
  sure: { n: "Cannot Be Dodged", d: "It cannot be dodged. It hits 10% softer.", f: (m) => { m.sure = true; m.pow = Math.round((m.pow || 0) * 0.9); } },
};
