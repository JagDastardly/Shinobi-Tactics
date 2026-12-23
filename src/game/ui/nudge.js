/* A line at the bottom of the screen that goes away by itself. Anything can say something with it, a window open or not. */
export const NUDGE = "shinobi-nudge";
export function nudge(text) { try { if (typeof window !== "undefined" && text) window.dispatchEvent(new CustomEvent(NUDGE, { detail: text })); } catch (e) { /* only a courtesy */ } }
