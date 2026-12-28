/* What the blood of an animal does for the one who has it: a little more of this and less of that, a release that hurts more, and techniques that nobody else can learn.
   What they are is data/beasts.js. In a life from before Update 23 it is only something to look at, as it was then */
import { BEASTS, beastOfLook, isBeast } from "../data/beasts.js";
import { FAMILY } from "../data/cultures.js";

export const beastIn = (c) => (c && (c.art || 0) >= 3 ? beastOfLook(c.look) : null);
export const beastFx = (c) => { const b = beastIn(c); return b ? BEASTS[b.k].fx[b.much] : null; };
/* a release that hurts them more, and how much more: [release, times, who they are] */
const HURTS = [1.07, 1.15], tender = (b) => (b && BEASTS[b.k].frail ? [BEASTS[b.k].frail, HURTS[b.much], BEASTS[b.k].n] : null);
export const tenderIn = (c) => tender(beastIn(c));
/* the same for somebody who is only a name and a clan. In a family where it shows clearly, it does so in about four out of five */
export const beastOfClan = (clan) => { const b = clan && FAMILY[clan] && FAMILY[clan].beast; return b && isBeast(b.k) ? b : null; };
export const poolOfClan = (clan) => { const b = beastOfClan(clan); return b ? BEASTS[b.k].pool : null; }, tenderOfClan = (clan) => tender(beastOfClan(clan));
/* how far somebody gets with the techniques of their blood: all of them if it shows clearly, the first one if it shows a little */
export const beastTier = (b, cap) => (b.much ? cap : Math.min(cap, 2));
