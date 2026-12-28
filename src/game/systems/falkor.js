/* Falkor. He comes home with the first person a family brings back, and he stays with that family.
     c.falkor = { y: the year he came, by: who brought him, told: the last age that was mentioned }
   He is chosen under Appearance, in Accessories, and drawn by ui/falkor.js. */
import { P, cl, pick } from "../core/helpers.js";
import { AGES_OF, falkorAge } from "../data/worn.js";
import { lookFor, noteEarned } from "../data/looks.js";
import { talentOf } from "../core/grown.js";
import { onHeir, onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n);
const TAG = "Nobody had told you his name. You said the first one that came to you, and he looked up: Falkor.";
function stays(c, L, say, by) { if (!c.falkor) c.falkor = { y: c.year, by: by || null, told: 0 }; noteEarned(c); c.look = { ...lookFor(c), pet: "falkor" }; c.health = cl(c.health + 10); P(L, say + " " + TAG, "e"); P(L, "Falkor will go where you go. He is under Appearance, in Accessories.", "n"); }
scenes({
  "falkor:gate": { who: false, head: "AT THE GATE", t: "A puppy", d: (c, s) => (s.by ? F(s.by) + " walked the last mile with both arms folded. At the gate they came unfolded, and there was a puppy in there." : "He is sitting in the exact middle of your step, and there is nobody else in the street.") + " He is white, with ears the color of toast. He looked at everybody who was there, one at a time, and then he looked at you.",
    a: [
      { t: "Pick him up", e: (c, L, s) => stays(c, L, "He put his chin on your arm and was asleep before you had finished standing up.", s.by) },
      { t: "Sit down next to him", e: (c, L, s) => stays(c, L, "He thought about it. Then he climbed into your lap, turned around three times, and sighed.", s.by) },
      { t: "“I can't keep a dog.”", e: (c, L, s) => stays(c, L, "He followed you home, four steps behind. When you opened the door he went in first.", s.by) },
    ] },
});
provide("someoneHome", (c, p) => { if (!c.falkor && !(c.fam || {}).falkor) queueScene(c, "falkor:gate", { by: p.name }); });
/* for somebody who knows where to press */
export const whistle = (c) => { if (c.falkor || c.canonId || c.alive === false) return false; c.scenes = (c.scenes || []).slice(0, 1); return queueScene(c, "falkor:gate", {}); };

/* and there is somebody he has always known. He finds them when they are old enough to lift him */
const KNOWN = 473356759;
onYear("falkor finds somebody", (c) => {
  if (c.falkor || c.age < 4 || c.canonId || c.watching || c.alive === false || (c.legacy && c.legacy.from) || (c.scenes || []).some((s) => s.k === "falkor:gate")) return;
  if (Math.round(talentOf({ name: F(String(c.name || "").trim()).toLowerCase() }) * 1e9) === KNOWN) { c.scenes = (c.scenes || []).slice(0, 1); queueScene(c, "falkor:gate", {}); }
});

/* one line now and then, and never the same one twice in a life */
const DAYS = [
  "Falkor sleeps on his back with all four feet in the air. He does it in the middle of the hall, where people walk.",
  "You came home from the border and Falkor was on the step. The neighbor says that he has been there since you left, and that he goes in to eat.",
  "Falkor does not like the postman. He does like the postman's sandwiches.",
  "Falkor fell asleep on your mission report. You handed it in with the hair on it.",
  "It thundered all night. Falkor slept on your feet, and neither of you mentioned it.",
  "Falkor has learned which floorboard is outside the kitchen, and what it means when somebody stands on it.",
  "You trained until it was dark. Falkor watched all of it from under the bench, with one eye.",
  "A little girl stopped you in the street to ask what your dog was called. Then she told Falkor her own name, so that it was fair.",
  "Falkor got into the river after a duck. The duck was fine. The bath was not.",
  "You had a bad week, and did not tell anybody. Falkor brought you one of your own sandals.",
  "Falkor has a place on the wall in the evening sun. A cat used to have it. They have come to an arrangement.",
  "There was snow. Falkor went out into it and could not be found until he opened his eyes.",
];
const GROWN = [null, "Falkor has stopped being a puppy. Most of what there is now is hair, and one eye looks out of it.", "Falkor has been to the groomer in the capital. He came back walking differently. Two people have asked whether he belongs to the daimyo."];
onYear("falkor", (c, L) => {
  const f = c.falkor; if (!f || c.watching || c.alive === false) return; const a = falkorAge(c); if (a > (f.told || 0)) { f.told = a; P(L, GROWN[a], "e"); return; }
  if (Math.random() > 0.34) return; const had = (f.days = f.days || []), left = DAYS.map((x, i) => i).filter((i) => !had.includes(i)); if (!left.length) return; const i = pick(left); had.push(i); c.health = cl(c.health + 2); P(L, DAYS[i], "g");
});
onHeir("falkor", (old, nc) => { if (!old.falkor) return; nc.falkor = { ...old.falkor, days: [] }; if ((old.look || {}).pet === "falkor") nc.look = { ...lookFor(nc), pet: "falkor" }; });
export { AGES_OF };
