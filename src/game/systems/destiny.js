/* Neji Mode and Naruto Mode. In the first, Destiny is what it was at birth. In the second it can climb, one point at a time
   and only while it is below twenty, for standing up again. It never says so: a message would tell somebody that they
   were below twenty. The Life Summary shows both numbers. tools/paths.mjs checks how far a life usually climbs */
import { onHeir, onYear } from "./registry.js";

export const FATES = { neji: ["Neji Mode", "Destiny is decided at birth and never changes."], naruto: ["Naruto Mode", "Destiny can rise a little over a hard life, if it began very low. You are not told when."] };
export const FATE_TOP = 20;
export const fateMode = (c) => (c.fateMode === "naruto" ? "naruto" : "neji");
const sum = (o) => Object.values(o || {}).reduce((a, n) => a + (+n || 0), 0);
onYear("destiny", (c) => {
  if (fateMode(c) !== "naruto" || c.alive === false || c.age < 6) return; const now = { l: c.lostSomeone || 0, t: sum((c.trails || {}).tries), b: (c.bt || {}).used || 0, u: c.upsets || 0 }, was = c.stood || now; c.stood = now;
  if ((c.destiny || 50) >= FATE_TOP) return; const p = (now.l > was.l ? 0.35 : 0) + (now.t > was.t ? 0.3 : 0) + (now.b > was.b ? 0.16 : 0) + (now.u > was.u ? 0.35 : 0) + (c.health < 35 ? 0.2 : 0) + 0.05; if (Math.random() < Math.min(0.7, p)) c.destiny += 1;
});
onHeir("destiny mode", (old, nc) => { nc.fateMode = old.nextFate || fateMode(old); nc.destiny0 = nc.destiny; });
