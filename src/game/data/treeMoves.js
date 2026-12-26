/* The steps that are done in a fight, as techniques: they are brought along like any other, and need a place */
import "./techniques.js"; /* load order: keep this line first */
import { MOVES } from "./jutsu.js";
import { SKILL_TEXT } from "./skillText.js";
import { STEPS, quietly } from "./trees.js";

Object.values(STEPS).forEach((s) => { if (!s.how || quietly(s)) return; MOVES[s.n] = { name: s.n, nature: null, eff: null, ...s.how }; SKILL_TEXT[s.n] = s.d; });
/* the step behind a technique, or null */
export const stepOf = (n) => (MOVES[n] && MOVES[n].step ? STEPS[MOVES[n].step] : null);
