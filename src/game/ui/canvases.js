/* Pictures that are drawn once and kept.
   A browser can lose every one of them at any moment: when the graphics driver starts again, when a computer wakes up, or when graphics memory runs out.
   Whatever was drawn before is empty then. People, faces and the ground vanish, and only what is drawn anew every time can still be seen. So
     store(most)   keeps drawn pictures: get(key, make), where make() gives { c: a canvas, ... }. It holds at most so many bytes. What has not been
                   used for the longest time goes first, and everything goes when the browser has lost it
     useLost()     for a component with a picture of its own: a number that changes when it has to be drawn again. Put it among what the drawing depends on
     onLost(f)     the same for everything that is not a component. Gives back a function that stops it */
import { useEffect, useState } from "react";

const stores = [], hear = new Set(); let guard = null, probe = null, due = 0, times = 0;
/* everything is gone: forget what was kept, and have everything drawn again */
export function lost() { stores.forEach((s) => s.clear()); clearTimeout(due); due = setTimeout(() => { times += 1; mark(); hear.forEach((f) => f(times)); }, 90); }
function mark() { const g = guard && guard.getContext("2d"); if (g) { g.fillStyle = "#fff"; g.fillRect(0, 0, guard.width, guard.height); } }
/* One canvas that nobody sees. When it is empty, all the others are as well. Newer browsers say so by themselves; for the others somebody looks now and then */
function look() { if (!guard || document.hidden) return; try { const p = probe.getContext("2d", { willReadFrequently: true }); p.clearRect(0, 0, 1, 1); p.drawImage(guard, 0, 0, 1, 1); if (p.getImageData(0, 0, 1, 1).data[3] === 0) lost(); } catch (e) { /* a browser that does not let anybody look */ guard = guard || null; } }
export function watch() {
  if (guard || typeof document === "undefined" || !document.addEventListener) return; guard = document.createElement("canvas"); guard.width = guard.height = 300; probe = document.createElement("canvas"); probe.width = probe.height = 1; mark();
  ["contextlost", "contextrestored"].forEach((k) => guard.addEventListener(k, lost)); document.addEventListener("visibilitychange", look); window.addEventListener("focus", look); window.addEventListener("resize", look); setInterval(look, 4000);
}
export function store(most) {
  const m = new Map(); let sum = 0;
  const s = { clear() { m.clear(); sum = 0; }, size: () => [m.size, sum], get(key, make) { const had = m.get(key); if (had) { m.delete(key); m.set(key, had); return had; } watch(); const q = make(); q.bytes = q.c.width * q.c.height * 4; sum += q.bytes; m.set(key, q); for (const [k, x] of m) { if (sum <= most || k === key) break; m.delete(k); sum -= x.bytes; } return q; } };
  stores.push(s); return s;
}
export function onLost(f) { watch(); hear.add(f); return () => { hear.delete(f); }; }
export function useLost() { const [n, set] = useState(times); useEffect(() => onLost(set), []); return n; }
