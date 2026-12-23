/* How far the tutorial has got. It belongs to the person playing, not to a life */
import { useEffect, useState } from "react";

const KEY = "shinobiLife.tour.v1", EV = "shinobi-tour";
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "null") || {}; return { mode: v.mode || "off", done: Array.isArray(v.done) ? v.done : [], cur: v.cur || null }; } catch (e) { return { mode: "off", done: [], cur: null }; } };
let state = read();
export const put = (v) => { state = { ...state, ...v }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* this visit only */ } window.dispatchEvent(new CustomEvent(EV)); };
export const tour = () => state;
/* mode: "all", "basic" or "off". Choosing one starts from the first chapter again */
export const setTour = (mode) => put({ mode, done: [], cur: null });
export const playChapter = (id) => put({ cur: { id, i: 0 }, done: state.done.filter((x) => x !== id) });
export function useTour() { const [, f] = useState(0); useEffect(() => { const h = () => f((n) => n + 1); window.addEventListener(EV, h); return () => window.removeEventListener(EV, h); }, []); return state; }
/* has this chapter been taught? The hints ask, so that nothing is said twice */
export const taught = (id) => state.done.includes(id);
