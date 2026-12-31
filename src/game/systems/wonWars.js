/* What was demanded after a war, and what really comes of it (world/pulse.js, settleFoe): the land that was taken pays every year, as long as you lead whoever has taken it,
   and a jinchuriki who is handed over is somebody with a name, and lives in your village from then on.
     hostOf(c, vid)   the tailed beast that somebody of that village carries, or null: { b, h } */
import { P, money } from "../core/helpers.js";
import { BEASTS } from "../data/villages.js";
import { chron } from "../world/chronicle.js";
import { onYear } from "./registry.js";
import { vNameOf } from "../powers/eyes.js";

export function hostOf(c, vid) { const H = (c.world || {}).hosts || {}, b = BEASTS.find((x) => H[x.id] && H[x.id].alive && !H[x.id].you && H[x.id].village === vid); return b ? { b, h: H[b.id] } : null; }
export function handOver(c, vid) { const x = hostOf(c, vid); if (!x) return null; x.h.village = c.village; x.h.from = vid; x.h.takenY = c.year; chron(c, { cat: "war", line: c.name, txt: (x.h.name || "The jinchuriki of " + x.b.name) + " has to leave home, and lives in " + vNameOf(c.village) + " now." }); return x; }
onYear("what taken land pays", (c, L) => { if (!c.annexIncome || c.alive === false || c.watching || !(c.rank >= 6 || c.founded) || c.retired) return; const n = Math.round(c.annexIncome * (0.8 + Math.random() * 0.4)), half = Math.round(n / 2); c.ryo = (c.ryo || 0) + n - half; if (c.vil) c.vil.treasury = (c.vil.treasury || 0) + half; P(L, "The land that you took has paid its taxes: " + money(n) + ". Half of it goes into the treasury of the village.", "g"); });
