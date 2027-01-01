/* The Eight Gates, one by one. What each of them does in a fight:
     n     which one it is                       word   how it is counted
     atk   how much harder you hit. It is 30 in a hundred for each point, and one point goes away every turn
     hp    what it takes from your health at once       heal   what it gives back, as a part of all of it
     more  what else it gives, as turns of an effect (combat/effects.js): quick is harder to hit, and one more tile
   The first five hurt, and that is all. What the sixth and the seventh take off a life for good stands in ULT_RULES (battle/forms.js), and what it means in core/years.js.
   The eighth is not a technique but a form (FORMS.gate8 in battle/forms.js): it is opened once, in a fight that matters, and hardly anybody lives through it (systems/toll.js) */
/* The eighth Gate and the Reaper wait for their last scenes. Until those are finished nobody can open it, and nothing about the Reaper has changed */
export const EIGHTH = false;
export const GATE_FX = {
  "Gate of Opening": { n: 1, word: "first", atk: 3, hp: 6 },
  "Gate of Healing": { n: 2, word: "second", atk: 3, hp: 0, heal: 0.12 },
  "Gate of Life": { n: 3, word: "third", atk: 4, hp: 10 },
  "Gate of Pain": { n: 4, word: "fourth", atk: 4, hp: 14, more: { quick: 2 } },
  "Gate of Limit": { n: 5, word: "fifth", atk: 5, hp: 20, more: { quick: 3 } },
  "Gate of View": { n: 6, word: "sixth", atk: 6, hp: 26, more: { quick: 4 } },
  "Gate of Wonder": { n: 7, word: "seventh", atk: 7, hp: 32, more: { quick: 4, def: 2 } },
  "Gate of Death": { n: 8, word: "eighth", atk: 7, hp: 32, more: { quick: 4, def: 2 } },
};
/* everything that somebody can no longer do when their Gates are shut for good */
export const GATE_ARTS = Object.keys(GATE_FX).concat("Night Guy");
/* the chance to live through the eighth, in a hundred: 10 for anybody, and up to 50 for somebody with the highest Destiny. It is never shown: it would say what their Destiny is */
export const gateOdds = (destiny) => Math.round(10 + 40 * Math.max(0, Math.min(1, ((destiny || 1) - 1) / 99)));
