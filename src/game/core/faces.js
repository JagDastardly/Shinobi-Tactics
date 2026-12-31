/* Looks that the player has given to other people. Nobody comes with one: it is the player who makes it, with the same tools as for themselves (modals/theirLook.jsx).
     c.faces[name]        for somebody in this life
     every life           for people of history, by their id, kept with the person who plays and not with a life
   wearFaces(c) comes before anything is drawn. ownFace(id, name) is asked by everything that draws somebody (ui/figures.js) */
const KEY = "shinobiLife.faces.v1"; let ever = null, here = {}, count = 0;
const read = () => { if (ever) return ever; try { ever = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { ever = {}; } return ever; };
export function wearFaces(c) { const f = (c && c.faces) || {}; if (f !== here) { here = f; count += 1; } }
export const facesNow = () => count;
export const ownFace = (id, name) => (name && here[name]) || (id && read()[id]) || null;
export function keepEverywhere(id, look) { const f = { ...read() }; if (look) f[id] = look; else delete f[id]; ever = f; count += 1; try { localStorage.setItem(KEY, JSON.stringify(f)); } catch (e) { /* it lasts until the page is closed */ } }
