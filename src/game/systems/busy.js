/* Whether something is on the screen that wants an answer, or a film. Whatever can wait asks this first, so that two windows never lie on top of each other.
   game: the object that every screen gets (ShinobiLife.jsx) */
import { currentScene } from "./scenes.js";

export function busy(game) {
  const c = game.c || {}, some = (l) => (l || []).length > 0;
  return !!(c.last || some(c.films9) || game.bt || game.quest || game.arrival || game.film || game.wayAsk || game.attackAsk || (game.yearFlash !== null && game.yearFlash !== undefined)
    || c.contractRun || c.hunt || c.trial || c.raid || c.hit || c.chunin || c.dilemma || c.scene || c.sceneOut || currentScene(c) || some(c.cuts)
    || c.investiture || c.eyeAwake || c.tsuku || c.bornAsk || some(c.temperAsk) || c.tourAsk);
}
