/* Who is in the films of the eighth Gate and of the Reaper (ui/lastShots.js), and what is said about it.
     openCast(c)       what the film needs when the eighth Gate opens: you, and whoever you think of then
     lastCast(c, X)    the same for the end of it. X: c.last (systems/toll.js)
     lastSay(c, X)     { top, t, l: [lines], go } the words that belong to it
   It follows from the life: whoever was there and is close to you comes, and if nobody is close to you, nobody does */
import { AH } from "../world/calendar.js";
import { likeOf } from "../core/where.js";
import { cameFor } from "../systems/gateLife.js";
import { mourners } from "../systems/mourners.js";
import { eyeWho } from "./eyeWho.js";
import { faceFor, lookOf, lookOfLife } from "./figures.js";
import { nineOf } from "./fxStage.jsx";
import { someLook } from "./sceneView.jsx";

const list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]), safe = (f, or) => { try { return f(); } catch (e) { return or; } };
const near = (c) => safe(() => mourners(c).l.map((x) => x.p).filter((p) => p && p.name), []);
const grown = (p) => (p.age === undefined || p.age === null ? 20 : p.age) >= 15;
export function openCast(c) { const p = near(c)[0], W = p ? eyeWho(c, p.name) : null, me = { L: lookOfLife({ ...c }) }; return { cut: "last", step: "open", k: "gate8", tie: W ? W.tie : undefined, then: W ? W.then : undefined, seed: (c.birthYear || 0) % 97, who: W ? [me, { L: W.look }] : [me] }; }
export function lastCast(c, X) {
  const nine = X.foe ? nineOf(X.foe.u || {}) : null, l = cameFor(c, X), close = near(c).slice(0, 2).map((p) => p.name), by = l.find(grown) || (c.rogue ? null : 0);
  return { cut: "last", step: "after", k: X.k, won: X.won, lives: X.lives, seed: X.i || 0, nine, leaf: likeOf(c, c.village), who: [{ L: lookOfLife(c) }], foe: X.foe && !nine ? safe(() => lookOf({ name: X.foe.n, team: "e", ...(X.foe.u || {}) }), null) : null,
    came: l.slice(0, 5).map((p) => { const L = faceFor(c, p); return { L, kid: L.kid ? 1 : 0, close: close.includes(p.name) }; }), by: by ? { L: faceFor(c, by), n: by.name } : by === 0 ? { L: someLook(c, c.village, "medic who came", { nin: 1, age: 30 }) } : null };
}
export function lastSay(c, X) {
  const foe = X.foe ? X.foe.n : null, on = foe ? " against " + foe : "", gate = X.k === "gate8", l = cameFor(c, X), by = l.find(grown), years = (c.birthYear !== undefined ? AH(c.birthYear) + " to " : "") + AH(c.year), first = l.slice(0, 3).map((p) => p.name);
  if (X.lives) return { top: "The eighth Gate", t: "You Are Alive", l: [X.won ? "You opened the eighth Gate" + on + ", and you won. Hardly anybody has ever lived through that." : "You opened the eighth Gate" + on + ", and it was not enough to win. You are alive all the same. Hardly anybody has ever lived through that.", by ? by.name + (X.won ? " brings you home." : " gets you out of there.") : c.rogue ? "You are on your own, and you walk until your legs give way." : "A medic of your village finds you, and brings you home."], go: "Go On" };
  return { top: gate ? "The eighth Gate" : "The Reaper", t: c.name, sub: years, l: [gate ? (X.won ? "You opened the eighth Gate" + on + ", and you won. It took your life." : "You opened the eighth Gate" + on + ". It took your life, and it was not enough to win.") : X.won ? "You called the Reaper. It took the soul of " + (foe || "your enemy") + ", and then it took yours." : "You called the Reaper" + on + ", and it took your soul. " + (foe || "Your enemy") + " is still alive.", X.won || !foe ? (first.length ? list(first) + (first.length === 1 ? " comes" : " come") + " to the place in the morning." : "Nobody comes to the place in the morning.") : nineOf((X.foe || {}).u || {}) ? foe + " goes away, and nobody follows." : foe + " stays there for a while before leaving."], go: "Look Back on This Life" };
}
