/* Day and night: one button, everywhere in the same place. The whole screen turns over at once */
import React from "react";
import { flushSync } from "react-dom";
export function turn(game) {
  const to = game.dress === "night" ? "roll" : "night", go = () => flushSync(() => game.setDress(to)), calm = document.body.classList.contains("sl-motion-off") || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (document.startViewTransition && !calm) { try { document.startViewTransition(go); return; } catch (e) { /* then without */ } } game.setDress(to);
}
export function Lamp({ game }) {
  const dark = game.dress === "night"; return <button type="button" className="nx-lamp" data-do="lamp" aria-pressed={dark} onClick={() => turn(game)} aria-label={dark ? "Switch to day" : "Switch to night"} data-hint={dark ? "By Day|Light paper." : "By Night|Dark paper, for tired eyes."}>
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>{dark ? <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4.4" fill="currentColor" /><path d="M12 2.200v2.600M12 19.200v2.600M2.200 12h2.600M19.200 12h2.600M5 5l1.900 1.900M17.100 17.100L19 19M19 5l-1.900 1.900M6.900 17.100L5 19" /></g> : <path d="M20 14.600A8.600 8.600 0 0 1 9.400 4 8.600 8.600 0 1 0 20 14.600z" fill="currentColor" />}</svg></button>;
}
