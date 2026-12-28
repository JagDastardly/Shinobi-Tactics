/* The day of the chakra paper. Everybody is eight, everybody is given a slip of it, and what it does was decided on the day they were
   born (core/affinity.js). It is said once, with a picture of the paper, and a child decides what to do with the news */
import { P, cl } from "../core/helpers.js";
import { paperLine } from "../core/affinity.js";
import { note } from "../core/facts.js";
import { provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";
import { firstName } from "../core/text.js";

const parent = (c) => { const p = c.parents || {}, l = [p.m, p.f].filter((x) => x && x.alive !== false); return l[0] || null; }, F = (n) => firstName(n || "");
provide("paperDay", (c) => { note(c, "paper", { what: (c.inborn || []).join(" and ") }); return queueScene(c, "paper:day", {}); });
scenes({
  "paper:day": { who: false, pic: "paper", head: "AT THE ACADEMY", ok: (c) => (c.inborn || []).length > 0 && c.age < 13, t: "The chakra paper", d: (c) => "Today everybody in the class was given a slip of paper that is made from a tree fed with chakra. You hold it, and it shows what your chakra is. " + paperLine(c),
    a: (c) => { const p = parent(c), n = c.inborn.length, one = c.inborn[0]; return [
      { t: "Practice with it until it is dark", s: "Ninjutsu +2.", e: (c2, L) => { c2.stats.nin = cl(c2.stats.nin + 2); P(L, "You practiced until it was dark. " + { Fire: "You can warm a cup of tea now, and you have burned one sleeve.", Wind: "You can cut a leaf halfway through.", Lightning: "You can make the hair on your arm stand up.", Earth: "You can make a hole in the garden that is as deep as your hand.", Water: "You can hold a drop of water in the air for as long as you hold your breath." }[one], "g"); } },
      p ? { t: "Run home and show " + F(p.name), s: "Control +1, Intellect +1.", e: (c2, L) => { c2.stats.con = cl(c2.stats.con + 1); c2.stats.int = cl(c2.stats.int + 1); P(L, "You ran home and showed " + F(p.name) + " what was left of the paper. " + (n >= 3 ? F(p.name) + " looked at it for a long time, and asked you not to tell everybody." : F(p.name) + " had kept a slip like it since the Academy, and looked for it in every drawer until dinner."), "g"); } } : null,
      { t: "Ask the teacher what beats it", s: "Intellect +2.", e: (c2, L) => { c2.stats.int = cl(c2.stats.int + 2); P(L, "You asked the teacher what is stronger than " + one + ". " + { Fire: "Water is", Wind: "Fire is", Lightning: "Wind is", Earth: "Lightning is", Water: "Earth is" }[one] + ". You wrote down everybody in your class who has it.", "g"); } },
    ].filter(Boolean); } },
});
