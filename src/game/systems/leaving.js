/* Leaving your village. The mark on the headband is the last step, and it is done by hand (modals/cut.jsx). Until the line is across, somebody who has chosen to leave can still turn back. After that they are a missing-nin.
     c.cut      how the line runs (core/cut.js). It stays for as long as somebody is a missing-nin. Whoever is taken back gets a new headband
     c.cutAsk   somebody has become a missing-nin without choosing it. The headband is still whole, and the window comes as soon as nothing else is open
   Every way out ends in a commit of src/ShinobiLife.jsx, which asks "bandNow". So nobody who writes a new way out has to think of it. Whoever writes an answer in a scene that leads out marks it with out: 1, and the window comes before it happens */
import { hasPlate, taken } from "../core/cut.js";
import { BANDS, lookFor } from "../data/looks.js";
import { provide } from "./registry.js";

provide("bandNow", (was, c) => {
  if (!!was.rogue === !!c.rogue) return; if (!c.rogue) { delete c.cut; delete c.cutAsk; return; } const x = taken();
  if (x) { c.cut = x; delete c.cutAsk; whole(c, false); } else if (hasPlate(was) && !c.watching && c.alive !== false) c.cutAsk = 1;
});
/* the wardrobe has a switch for it as well: a missing-nin can wear a plate that is not scratched */
export const whole = (c, yes) => { if (!c.look) return; if (yes) c.look.scratch = "no"; else if (c.look.scratch === "no") delete c.look.scratch; };
/* "Put It On": whoever has gone without a headband until now wears it from here on. Somebody who wears a hat keeps it, and has the headband round the arm */
export const wear = (c) => { const l = lookFor(c); if (BANDS.includes(l.hat) || l.neck === "band" || (l.tie || "none") !== "none") return; c.look = { ...l, ...(l.hat && l.hat !== "none" ? { tie: "arm" } : { hat: "band" }) }; };
/* what is over, and what is open to a missing-nin and to nobody else. All of it is on the page that was called Places (screens/life.jsx) */
export const OVER = "You have no squad, no rank and no missions anymore. Your name is in the Bingo Book, and hunters will come for you.";
export const OPEN = [["The Underworld", "Contracts that no village would allow."], ["Your Hideout", "Plan your own attacks, on whoever you want."], ["The Black Market", "Weapons, medicine and scrolls, and nobody asks who you are."], ["Clothes of the Road", "Outfits and masks that only missing-nin wear. You find them in your wardrobe."]];
