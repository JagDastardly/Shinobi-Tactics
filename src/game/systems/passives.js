/* Habits over a life: their numbers count everywhere gear does, and the record says when a new one has come. */
import { P } from "../core/helpers.js";
import { PAS } from "../data/passives.js";
import { earned, habitFx } from "../combat/passives.js";
import { giftFx } from "../combat/clanGifts.js";
import { habitSlots } from "../core/slots.js";
import { GEAR_BONUS, onHeir, onYear } from "./registry.js";

GEAR_BONUS.push(habitFx);
GEAR_BONUS.push(giftFx);
onYear("habits", (c, L) => {
  if (!habitSlots(c)) return; const now = earned(c).map((p) => p.id), was = c.habitsSeen; c.habitsSeen = now; if (!was) return;
  const got = now.filter((id) => !was.includes(id)); if (got.length) P(L, got.length === 1 ? "There is something that you do without thinking about it now: " + PAS[got[0]].n + "." : "You have picked up new habits: " + got.map((id) => PAS[id].n).join(", ") + ".", "g");
});
onHeir("habits", (old, nc) => { nc.habits = null; nc.sig = null; nc.habitsSeen = null; });
